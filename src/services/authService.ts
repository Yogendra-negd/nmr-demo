import type { AuthUser, LoginCredentials } from '../types/auth.types';
import type { SelfRegistrationCredentials, StoredAccount } from '../types/account.types';
import { storage, STORAGE_KEYS } from '../utils/storage';
import { accountService } from './accountService';
import { otpService } from './otpService';
import type { OtpRequestResult } from '../types/otp.types';

/**
 * Authentication service.
 *
 * No real backend is available, so this validates credentials against the
 * `accounts` table (managed by accountService) — which holds both seeded
 * staff accounts and self-registered doctor applicants — and persists the
 * active session in localStorage. Supports both email/password login and
 * mobile OTP login (via otpService).
 */

const delay = (ms = 250) => new Promise((resolve) => setTimeout(resolve, ms));

const toAuthUser = (account: StoredAccount): AuthUser => ({
  id: account.id,
  name: account.name,
  email: account.email,
  phone: account.phone,
  role: account.role,
  accountStatus: account.accountStatus,
  doctorId: account.doctorId,
  rejectionReason: account.rejectionReason,
});

export const authService = {
  async login({ email, password }: LoginCredentials): Promise<AuthUser> {
    await delay();
    const account = await accountService.findByEmail(email);

    if (!account || account.password !== password) {
      throw new Error('Invalid email or password.');
    }

    const user = toAuthUser(account);
    storage.set(STORAGE_KEYS.AUTH, user);
    return user;
  },

  /** Step 1 of OTP login: generate and "send" a code to the given mobile number. */
  async requestLoginOtp(phone: string): Promise<OtpRequestResult> {
    return otpService.requestOtp(phone);
  },

  /** Step 2 of OTP login: verify the code and establish a session if correct. */
  async loginWithOtp(phone: string, code: string): Promise<AuthUser> {
    const account = await otpService.verifyOtp(phone, code);
    const user = toAuthUser(account);
    storage.set(STORAGE_KEYS.AUTH, user);
    return user;
  },

  /** Self-registration: creates a new `User` account pending approval. */
  async register(values: SelfRegistrationCredentials): Promise<AuthUser> {
    await delay();
    if (values.password !== values.confirmPassword) {
      throw new Error('Passwords do not match.');
    }
    const account = await accountService.createUserAccount({
      name: values.name,
      email: values.email,
      phone: values.phone,
      password: values.password,
    });
    const user = toAuthUser(account);
    storage.set(STORAGE_KEYS.AUTH, user);
    return user;
  },

  async logout(): Promise<void> {
    await delay(100);
    storage.remove(STORAGE_KEYS.AUTH);
  },

  /** Restore a previously persisted session, if any. Backfills `phone` for sessions saved before OTP login existed. */
  getCurrentUser(): AuthUser | null {
    const user = storage.get<AuthUser | null>(STORAGE_KEYS.AUTH, null);
    if (user && typeof user.phone !== 'string') {
      return { ...user, phone: '' };
    }
    return user;
  },

  /** Refresh the persisted session from the latest account data (e.g. after approval). */
  async refreshSession(accountId: string): Promise<AuthUser | null> {
    const account = await accountService.getById(accountId);
    if (!account) return null;
    const user = toAuthUser(account);
    storage.set(STORAGE_KEYS.AUTH, user);
    return user;
  },
};
