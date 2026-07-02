import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { Smartphone, KeyRound, RotateCcw } from 'lucide-react';
import { toast } from 'react-toastify';
import { useAppDispatch, useAppSelector } from '../../redux/hooks';
import {
  requestLoginOtp,
  verifyLoginOtp,
  resetOtpFlow,
  selectOtpState,
} from '../../redux/slices/authSlice';
import { TextField } from '../common/FormField';
import {
  otpPhoneSchema,
  otpCodeSchema,
  type OtpPhoneFormValues,
  type OtpCodeFormValues,
} from '../../utils/validators/otpSchema';

interface OtpLoginFormProps {
  /** Called once OTP login succeeds — caller decides where to navigate (typically /dashboard; ProtectedRoute handles further redirects). */
  onSuccess: () => void;
}

/**
 * Renders a live "Expires in mm:ss" countdown from an absolute ISO
 * timestamp stored in Redux. Ticking is purely a side-effect (subscribing
 * to the system clock via setInterval); the displayed value re-renders
 * the parent every second through this hook's own local "now" state,
 * which is only ever updated from the interval callback — never
 * synchronously inside the effect body — so it doesn't trip
 * react-hooks/set-state-in-effect.
 */
function useCountdown(expiresAt: string | null): number {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!expiresAt) return;
    const interval = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(interval);
  }, [expiresAt]);

  if (!expiresAt) return 0;
  return Math.max(0, Math.round((new Date(expiresAt).getTime() - now) / 1000));
}

/**
 * Two-step mobile OTP login. Since there is no real SMS gateway, the
 * generated code is surfaced both via a toast and in a clearly-labeled
 * "Demo OTP" panel here, so the flow can be exercised end-to-end without
 * a backend.
 */
export function OtpLoginForm({ onSuccess }: OtpLoginFormProps) {
  const dispatch = useAppDispatch();
  const otp = useAppSelector(selectOtpState);
  const secondsLeft = useCountdown(otp.phone ? otp.expiresAt : null);
  const [isResending, setIsResending] = useState(false);

  const phoneForm = useForm<OtpPhoneFormValues>({
    resolver: yupResolver(otpPhoneSchema),
    defaultValues: { phone: '' },
  });
  const codeForm = useForm<OtpCodeFormValues>({
    resolver: yupResolver(otpCodeSchema),
    defaultValues: { code: '' },
  });

  useEffect(() => {
    if (otp.error) toast.error(otp.error);
  }, [otp.error]);

  const handleRequestOtp = async (values: OtpPhoneFormValues) => {
    const result = await dispatch(requestLoginOtp(values.phone));
    if (requestLoginOtp.fulfilled.match(result)) {
      toast.info(`Demo OTP sent: ${result.payload.devCode} (valid for 2 minutes)`, {
        autoClose: 8000,
      });
      codeForm.reset({ code: '' });
    }
  };

  const handleVerifyOtp = async (values: OtpCodeFormValues) => {
    if (!otp.phone) return;
    const result = await dispatch(verifyLoginOtp({ phone: otp.phone, code: values.code }));
    if (verifyLoginOtp.fulfilled.match(result)) {
      toast.success(`Welcome back, ${result.payload.name}!`);
      onSuccess();
    }
  };

  const handleResendOtp = async () => {
    if (!otp.phone) return;
    setIsResending(true);
    const result = await dispatch(requestLoginOtp(otp.phone));
    setIsResending(false);
    if (requestLoginOtp.fulfilled.match(result)) {
      toast.info(`Demo OTP resent: ${result.payload.devCode} (valid for 2 minutes)`, {
        autoClose: 8000,
      });
      codeForm.reset({ code: '' });
    }
  };

  const handleUseDifferentNumber = () => {
    dispatch(resetOtpFlow());
    phoneForm.reset({ phone: '' });
  };

  if (otp.phone) {
    return (
      <div className="space-y-4">
        <p className="text-sm text-navy-500 dark:text-navy-300">
          Enter the 6-digit code sent to{' '}
          <span className="font-medium text-navy-800 dark:text-white">{otp.phone}</span>
        </p>

        {otp.devCode && (
          <div className="rounded-lg border border-dashed border-accent-300 bg-accent-50 p-3 text-center dark:border-accent-700 dark:bg-accent-900/20">
            <p className="text-xs font-semibold uppercase tracking-wide text-accent-600 dark:text-accent-300">
              Demo OTP (no real SMS gateway configured)
            </p>
            <p className="mt-1 font-mono text-2xl font-bold tracking-widest text-accent-700 dark:text-accent-200">
              {otp.devCode}
            </p>
            {secondsLeft > 0 && (
              <p className="mt-1 text-xs text-accent-500 dark:text-accent-400">
                Expires in {Math.floor(secondsLeft / 60)}:{String(secondsLeft % 60).padStart(2, '0')}
              </p>
            )}
          </div>
        )}

        <form onSubmit={codeForm.handleSubmit(handleVerifyOtp)} className="space-y-4">
          <TextField
            label="6-digit code"
            required
            placeholder="123456"
            registration={codeForm.register('code')}
            error={codeForm.formState.errors.code?.message}
          />
          <button type="submit" className="btn-primary w-full" disabled={otp.stage === 'verifying'}>
            {otp.stage === 'verifying' ? 'Verifying…' : 'Verify & Sign In'}
          </button>
        </form>

        <div className="flex flex-col gap-2 sm:flex-row sm:justify-between">
          <button
            type="button"
            onClick={handleResendOtp}
            disabled={isResending || secondsLeft > 90}
            className="flex items-center justify-center gap-1.5 text-sm text-navy-500 hover:text-accent-600 disabled:cursor-not-allowed disabled:opacity-40 dark:text-navy-300"
            title={secondsLeft > 90 ? 'You can resend once 30s have passed' : 'Resend code'}
          >
            <RotateCcw size={14} /> {isResending ? 'Resending…' : 'Resend code'}
          </button>
          <button
            type="button"
            onClick={handleUseDifferentNumber}
            className="flex items-center justify-center gap-1.5 text-sm text-navy-500 hover:text-accent-600 dark:text-navy-300"
          >
            Use a different number
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={phoneForm.handleSubmit(handleRequestOtp)} className="space-y-4">
      <TextField
        label="Mobile Number"
        type="tel"
        required
        placeholder="10-digit mobile number"
        registration={phoneForm.register('phone')}
        error={phoneForm.formState.errors.phone?.message}
      />
      <button type="submit" className="btn-primary w-full" disabled={otp.stage === 'sending'}>
        <Smartphone size={16} />
        {otp.stage === 'sending' ? 'Sending OTP…' : 'Send OTP'}
      </button>
      <p className="flex items-center justify-center gap-1.5 text-xs text-navy-400">
        <KeyRound size={12} /> We'll text a 6-digit code to verify it's you.
      </p>
    </form>
  );
}
