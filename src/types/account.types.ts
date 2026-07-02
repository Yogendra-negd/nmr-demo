import type { AccountStatus, UserRole } from './auth.types';

/**
 * Persisted account record (stored in localStorage).
 *
 * `AuthUser` (in auth.types.ts) is the *session* shape returned on login —
 * it never carries the password. `StoredAccount` is the full record kept
 * in the accounts "table", which authService checks credentials against.
 */
export interface StoredAccount {
  id: string;
  name: string;
  email: string;
  password: string; // Plaintext only because this is a local-storage demo; never do this with a real backend.
  /** 10-digit mobile number, used for Mobile OTP login. */
  phone: string;
  role: UserRole;
  accountStatus: AccountStatus;
  doctorId?: string;
  rejectionReason?: string;
  createdAt: string;
  updatedAt: string;
}

/** Fields captured on the public self-registration screen (account part only). */
export interface SelfRegistrationCredentials {
  name: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
}
