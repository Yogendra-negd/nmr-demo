import type { StoredAccount } from '../types/account.types';
import type { UserRole } from '../types/auth.types';
import { storage, STORAGE_KEYS } from '../utils/storage';
import { DEMO_ACCOUNTS } from '../utils/constants';

/**
 * Account service — the single place that knows how staff/user accounts
 * (credentials, role, account status) are persisted. Demo staff accounts
 * (Admin / Super Admin / NMR Chief Officer) are seeded on first run;
 * self-registered doctor applicants are appended to the same table.
 */

const generateId = (): string => `acct-${Date.now()}-${Math.floor(Math.random() * 10000)}`;

const delay = (ms = 250) => new Promise((resolve) => setTimeout(resolve, ms));

const normalizePhone = (phone: string | undefined | null): string =>
  (phone ?? '').trim().replace(/\D/g, '');

const buildSeedAccounts = (): StoredAccount[] => {
  const now = new Date().toISOString();
  const staffAccounts: StoredAccount[] = DEMO_ACCOUNTS.map((acc) => ({
    id: `acct-${acc.role.toLowerCase()}`,
    name: acc.name,
    email: acc.email,
    password: acc.password,
    phone: acc.phone,
    role: acc.role,
    accountStatus: 'Approved' as const,
    createdAt: now,
    updatedAt: now,
  }));

  // Two demo applicant accounts, one per onboarding stage, so both the
  // Account Requests queue and the Approval Queue have data on first run:
  //  - acct-demo-pending-user: stage 1 — just self-registered, account
  //    itself still awaiting approval, no doctor profile yet.
  //  - acct-demo-profile-pending: stage 2 — account already approved, has
  //    logged in and submitted their academic profile, which is now
  //    awaiting review (linked to seeded doctor doc-1007).
  const demoStage1Applicant: StoredAccount = {
    id: 'acct-demo-pending-user',
    name: 'Dr. Kabir Malhotra',
    email: 'kabir.malhotra@example.com',
    password: 'user123',
    phone: '9900000099',
    role: 'User',
    accountStatus: 'PendingApproval',
    createdAt: now,
    updatedAt: now,
  };

  const demoStage2Applicant: StoredAccount = {
    id: 'acct-demo-profile-pending',
    name: 'Dr. Meera Iyer',
    email: 'meera.iyer@example.com',
    password: 'user123',
    phone: '9900000098',
    role: 'User',
    accountStatus: 'Approved',
    doctorId: 'doc-1007',
    createdAt: now,
    updatedAt: now,
  };

  return [...staffAccounts, demoStage1Applicant, demoStage2Applicant];
};

/**
 * Deterministically derives a fallback 10-digit phone number for accounts
 * that predate the `phone` field (i.e. were created by an older version of
 * this app and persisted in localStorage before OTP login existed). Keeps
 * the number stable across reloads by hashing the account id, and prefixes
 * with "70" so it can't collide with the "99000000xx" demo/staff range.
 */
const deriveFallbackPhone = (accountId: string): string => {
  let hash = 0;
  for (let i = 0; i < accountId.length; i += 1) {
    hash = (hash * 31 + accountId.charCodeAt(i)) % 100000000;
  }
  return `70${String(hash).padStart(8, '0')}`;
};

/**
 * Migrates accounts loaded from localStorage that are missing newer
 * required fields (currently just `phone`, added when OTP login shipped).
 * Returns the migrated list and whether anything actually changed, so the
 * caller only re-persists when necessary.
 */
const migrateAccounts = (accounts: StoredAccount[]): { accounts: StoredAccount[]; changed: boolean } => {
  let changed = false;
  const migrated = accounts.map((acc) => {
    if (acc.phone && acc.phone.trim().length > 0) return acc;
    changed = true;
    return { ...acc, phone: deriveFallbackPhone(acc.id) };
  });
  return { accounts: migrated, changed };
};

const readAll = (): StoredAccount[] => {
  if (!storage.has(STORAGE_KEYS.ACCOUNTS)) {
    const seeded = buildSeedAccounts();
    storage.set(STORAGE_KEYS.ACCOUNTS, seeded);
    return seeded;
  }
  const stored = storage.get<StoredAccount[]>(STORAGE_KEYS.ACCOUNTS, []);
  const { accounts, changed } = migrateAccounts(stored);
  if (changed) {
    storage.set(STORAGE_KEYS.ACCOUNTS, accounts);
  }
  return accounts;
};

const writeAll = (accounts: StoredAccount[]): void => {
  storage.set(STORAGE_KEYS.ACCOUNTS, accounts);
};

export const accountService = {
  async getAll(): Promise<StoredAccount[]> {
    await delay();
    return readAll();
  },

  async getById(id: string): Promise<StoredAccount | undefined> {
    await delay();
    return readAll().find((acc) => acc.id === id);
  },

  async findByEmail(email: string): Promise<StoredAccount | undefined> {
    await delay(0);
    return readAll().find((acc) => acc.email.toLowerCase() === email.trim().toLowerCase());
  },

  /** Find an account by mobile number — used by the OTP login flow. */
  async findByPhone(phone: string): Promise<StoredAccount | undefined> {
    await delay(0);
    const normalized = normalizePhone(phone);
    return readAll().find((acc) => normalizePhone(acc.phone) === normalized);
  },

  /** Create a new self-registered `User` account. Throws if the email or phone is already taken. */
  async createUserAccount(params: {
    name: string;
    email: string;
    phone: string;
    password: string;
  }): Promise<StoredAccount> {
    await delay();
    const accounts = readAll();
    const emailTaken = accounts.some(
      (acc) => acc.email.toLowerCase() === params.email.trim().toLowerCase()
    );
    if (emailTaken) {
      throw new Error('An account with this email already exists.');
    }
    const phoneTaken = accounts.some(
      (acc) => normalizePhone(acc.phone) === normalizePhone(params.phone)
    );
    if (phoneTaken) {
      throw new Error('An account with this mobile number already exists.');
    }

    const now = new Date().toISOString();
    const account: StoredAccount = {
      id: generateId(),
      name: params.name.trim(),
      email: params.email.trim(),
      phone: normalizePhone(params.phone),
      password: params.password,
      role: 'User',
      accountStatus: 'PendingApproval',
      createdAt: now,
      updatedAt: now,
    };
    writeAll([account, ...accounts]);
    return account;
  },

  /** Link a self-registered account to the Doctor application it submitted. */
  async linkDoctorApplication(accountId: string, doctorId: string): Promise<StoredAccount> {
    await delay(0);
    const accounts = readAll();
    const index = accounts.findIndex((acc) => acc.id === accountId);
    if (index === -1) throw new Error('Account not found.');
    accounts[index] = { ...accounts[index], doctorId, updatedAt: new Date().toISOString() };
    writeAll(accounts);
    return accounts[index];
  },

  /** Update an account's status (Approved/Rejected) after admin review. */
  async setAccountStatus(
    accountId: string,
    status: 'Approved' | 'Rejected',
    rejectionReason?: string
  ): Promise<StoredAccount> {
    await delay();
    const accounts = readAll();
    const index = accounts.findIndex((acc) => acc.id === accountId);
    if (index === -1) throw new Error('Account not found.');
    accounts[index] = {
      ...accounts[index],
      accountStatus: status,
      rejectionReason: status === 'Rejected' ? rejectionReason : undefined,
      updatedAt: new Date().toISOString(),
    };
    writeAll(accounts);
    return accounts[index];
  },

  /** Change a staff account's role (User Management feature). */
  async updateRole(accountId: string, role: UserRole): Promise<StoredAccount> {
    await delay();
    const accounts = readAll();
    const index = accounts.findIndex((acc) => acc.id === accountId);
    if (index === -1) throw new Error('Account not found.');
    accounts[index] = { ...accounts[index], role, updatedAt: new Date().toISOString() };
    writeAll(accounts);
    return accounts[index];
  },

  /** Update a staff account's mobile number (User Management feature, enables OTP login for them). */
  async updatePhone(accountId: string, phone: string): Promise<StoredAccount> {
    await delay();
    const accounts = readAll();
    const index = accounts.findIndex((acc) => acc.id === accountId);
    if (index === -1) throw new Error('Account not found.');
    const normalized = normalizePhone(phone);
    const taken = accounts.some(
      (acc) => acc.id !== accountId && normalizePhone(acc.phone) === normalized
    );
    if (taken) throw new Error('Another account already uses this mobile number.');
    accounts[index] = { ...accounts[index], phone: normalized, updatedAt: new Date().toISOString() };
    writeAll(accounts);
    return accounts[index];
  },

  /** Remove an account entirely (used by User Management for staff off-boarding). */
  async remove(accountId: string): Promise<void> {
    await delay();
    const accounts = readAll();
    writeAll(accounts.filter((acc) => acc.id !== accountId));
  },
};
