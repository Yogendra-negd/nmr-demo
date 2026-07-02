/** Lifecycle of an OTP login request, used to drive the Login page's OTP tab UI. */
export type OtpRequestStatus = 'idle' | 'sending' | 'sent' | 'verifying' | 'failed';

export interface OtpRecord {
  phone: string;
  code: string;
  /** ISO timestamp — OTP is invalid after this point. */
  expiresAt: string;
  attemptsRemaining: number;
}

export interface OtpRequestResult {
  phone: string;
  /** Only present because there's no real SMS gateway in this demo — never expose this in production. */
  devCode: string;
  expiresInSeconds: number;
  /** Absolute ISO timestamp the OTP expires at — lets consumers derive a countdown without storing duration + start time separately. */
  expiresAt: string;
}
