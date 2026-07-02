import type { OtpRecord, OtpRequestResult } from '../types/otp.types';
import { storage, STORAGE_KEYS } from '../utils/storage';
import { accountService } from './accountService';

/**
 * OTP service — simulates an SMS-based one-time-password gateway.
 *
 * There is no real SMS provider here, so `requestOtp` "sends" the code by
 * simply returning it to the caller (the UI surfaces it in a toast and a
 * dev panel, clearly labeled as a demo). Everything else — expiry,
 * single-use enforcement, attempt limiting, resend cooldown — behaves like
 * a real OTP flow, so swapping in a real gateway (Twilio, MSG91, etc.)
 * later only means changing `requestOtp`'s implementation to call that
 * provider instead of generating the code locally.
 */

const OTP_LENGTH = 6;
const OTP_VALIDITY_SECONDS = 120;
const MAX_VERIFY_ATTEMPTS = 5;
const RESEND_COOLDOWN_SECONDS = 30;

const delay = (ms = 250) => new Promise((resolve) => setTimeout(resolve, ms));

const readAll = (): Record<string, OtpRecord> =>
  storage.get<Record<string, OtpRecord>>(STORAGE_KEYS.OTP_REQUESTS, {});

const writeAll = (records: Record<string, OtpRecord>): void => {
  storage.set(STORAGE_KEYS.OTP_REQUESTS, records);
};

const generateCode = (): string =>
  Math.floor(Math.random() * 10 ** OTP_LENGTH)
    .toString()
    .padStart(OTP_LENGTH, '0');

const normalizePhone = (phone: string | undefined | null): string =>
  (phone ?? '').trim().replace(/\D/g, '');

export const otpService = {
  /**
   * Generates and "sends" a fresh OTP for the given phone number, after
   * confirming an account with that phone exists. Enforces a short resend
   * cooldown to mimic real SMS gateway throttling.
   */
  async requestOtp(phone: string): Promise<OtpRequestResult> {
    await delay();
    const normalized = normalizePhone(phone);

    const account = await accountService.findByPhone(normalized);
    if (!account) {
      throw new Error('No account is registered with this mobile number.');
    }

    const records = readAll();
    const existing = records[normalized];

    // Resend cooldown: if an OTP was issued less than RESEND_COOLDOWN_SECONDS ago, block.
    if (existing) {
      const issuedAt = new Date(existing.expiresAt).getTime() - OTP_VALIDITY_SECONDS * 1000;
      const secondsSinceIssued = (Date.now() - issuedAt) / 1000;
      if (secondsSinceIssued < RESEND_COOLDOWN_SECONDS) {
        const wait = Math.ceil(RESEND_COOLDOWN_SECONDS - secondsSinceIssued);
        throw new Error(`Please wait ${wait}s before requesting another OTP.`);
      }
    }

    const code = generateCode();
    const record: OtpRecord = {
      phone: normalized,
      code,
      expiresAt: new Date(Date.now() + OTP_VALIDITY_SECONDS * 1000).toISOString(),
      attemptsRemaining: MAX_VERIFY_ATTEMPTS,
    };
    records[normalized] = record;
    writeAll(records);

    return {
      phone: normalized,
      devCode: code,
      expiresInSeconds: OTP_VALIDITY_SECONDS,
      expiresAt: record.expiresAt,
    };
  },

  /**
   * Verifies a submitted code against the stored OTP record. Throws with a
   * user-facing message on mismatch, expiry, or exhausted attempts; on
   * success the record is deleted (single-use) and the matching account
   * is returned so the caller can build a session.
   */
  async verifyOtp(phone: string, code: string) {
    await delay();
    const normalized = normalizePhone(phone);
    const records = readAll();
    const record = records[normalized];

    if (!record) {
      throw new Error('No OTP was requested for this number. Please request a new code.');
    }

    if (new Date(record.expiresAt).getTime() < Date.now()) {
      delete records[normalized];
      writeAll(records);
      throw new Error('This OTP has expired. Please request a new code.');
    }

    if (record.code !== code.trim()) {
      record.attemptsRemaining -= 1;
      if (record.attemptsRemaining <= 0) {
        delete records[normalized];
        writeAll(records);
        throw new Error('Too many incorrect attempts. Please request a new code.');
      }
      records[normalized] = record;
      writeAll(records);
      throw new Error(`Incorrect code. ${record.attemptsRemaining} attempt(s) remaining.`);
    }

    // Success — single-use, so clear it immediately.
    delete records[normalized];
    writeAll(records);

    const account = await accountService.findByPhone(normalized);
    if (!account) {
      throw new Error('Account not found for this mobile number.');
    }
    return account;
  },
};
