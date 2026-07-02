import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { Navigate, Link } from 'react-router-dom';
import { Stethoscope } from 'lucide-react';
import { toast } from 'react-toastify';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import { registerUser, selectIsAuthenticated, selectAuthStatus } from '../redux/slices/authSlice';
import { TextField } from '../components/common/FormField';
import { registrationCredentialsSchema } from '../utils/validators/registrationCredentialsSchema';
import { APP_NAME } from '../utils/constants';
import type { SelfRegistrationCredentials } from '../types/account.types';

/**
 * Public self-registration: account creation ONLY (name, email, mobile,
 * password). This immediately creates a `User` account with
 * `accountStatus: PendingApproval`, which shows up right away in the
 * Admin's Account Requests queue.
 *
 * No academic/professional details are collected here — that happens
 * later, from inside the portal, once an Admin approves this account and
 * the doctor logs in (see `CompleteProfile.tsx`). That second submission
 * is reviewed separately in the Admin's Approval Queue.
 */
export function Register() {
  const dispatch = useAppDispatch();
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const authStatus = useAppSelector(selectAuthStatus);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SelfRegistrationCredentials>({
    resolver: yupResolver(registrationCredentialsSchema),
    defaultValues: { name: '', email: '', phone: '', password: '', confirmPassword: '' },
  });

  if (isAuthenticated) {
    // Already signed in — if User role (just registered) go to status page;
    // otherwise (e.g. staff visiting the URL) go to dashboard.
    return <Navigate to="/application-status" replace />;
  }

  const onSubmit = async (values: SelfRegistrationCredentials) => {
    const result = await dispatch(registerUser(values));
    if (registerUser.fulfilled.match(result)) {
      toast.success('Account created! An Admin will review your request shortly.');
      // The redirect to /application-status happens automatically because
      // `isAuthenticated` flips true and the guard above fires on re-render.
    } else {
      toast.error((result.payload as string) ?? 'Registration failed.');
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-navy-900 via-navy-800 to-navy-700 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-card dark:bg-navy-900">
        <div className="mb-6 flex flex-col items-center text-center">
          <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-500 text-white">
            <Stethoscope size={24} />
          </span>
          <h1 className="text-xl font-bold text-navy-900 dark:text-white">{APP_NAME}</h1>
          <p className="mt-1 text-sm text-navy-500 dark:text-navy-300">
            Doctor Self-Registration
          </p>
        </div>

        <p className="mb-5 rounded-lg bg-navy-50 p-3 text-xs text-navy-500 dark:bg-navy-800/60 dark:text-navy-300">
          Create your account below. Once an Admin approves your request, you'll be
          able to sign in and complete your academic profile.
        </p>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <TextField
            label="Full Name"
            required
            placeholder="Dr. Jane Doe"
            registration={register('name')}
            error={errors.name?.message}
          />
          <TextField
            label="Email"
            type="email"
            required
            placeholder="you@example.com"
            registration={register('email')}
            error={errors.email?.message}
          />
          <TextField
            label="Mobile Number"
            type="tel"
            required
            placeholder="10-digit mobile number"
            hint="Used for Mobile OTP login"
            registration={register('phone')}
            error={errors.phone?.message}
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <TextField
              label="Password"
              type="password"
              required
              placeholder="At least 6 characters"
              registration={register('password')}
              error={errors.password?.message}
            />
            <TextField
              label="Confirm Password"
              type="password"
              required
              placeholder="Re-enter password"
              registration={register('confirmPassword')}
              error={errors.confirmPassword?.message}
            />
          </div>
          <button type="submit" className="btn-primary w-full" disabled={authStatus === 'loading'}>
            {authStatus === 'loading' ? 'Creating account…' : 'Create Account'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-navy-500 dark:text-navy-300">
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-accent-600 hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
