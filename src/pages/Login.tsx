import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useNavigate, useLocation, Navigate, Link } from 'react-router-dom';
import { Stethoscope, Info, KeyRound, Smartphone } from 'lucide-react';
import { toast } from 'react-toastify';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import {
  login,
  selectAuthStatus,
  selectAuthError,
  selectIsAuthenticated,
  selectCurrentUser,
  clearAuthError,
  resetOtpFlow,
} from '../redux/slices/authSlice';
import { TextField } from '../components/common/FormField';
import { OtpLoginForm } from '../components/auth/OtpLoginForm';
import { APP_NAME, DEMO_ACCOUNTS } from '../utils/constants';
import { ROLE_LABELS } from '../types/auth.types';
import type { LoginCredentials } from '../types/auth.types';

type LoginTab = 'password' | 'otp';

const loginSchema: yup.ObjectSchema<LoginCredentials> = yup.object({
  email: yup.string().trim().required('Email is required').email('Enter a valid email address'),
  password: yup.string().required('Password is required'),
});

/**
 * Where to send a signed-in user immediately after login. We deliberately
 * keep this simple — just `/dashboard` for everyone — because the real
 * routing decision tree (account pending? needs to complete profile?
 * read-only access?) lives in one place: `ProtectedRoute`. Computing a
 * "smarter" path here too would risk the two diverging and causing
 * redirect loops; `ProtectedRoute` will immediately redirect `User`-role
 * accounts onward to wherever they actually belong.
 */
const POST_LOGIN_LANDING_PATH = '/dashboard';

export function Login() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const currentUser = useAppSelector(selectCurrentUser);
  const status = useAppSelector(selectAuthStatus);
  const error = useAppSelector(selectAuthError);

  const [activeTab, setActiveTab] = useState<LoginTab>('password');

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginCredentials>({
    resolver: yupResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  useEffect(() => {
    if (error) toast.error(error);
    return () => {
      dispatch(clearAuthError());
    };
  }, [error, dispatch]);

  // Switching tabs clears any in-progress OTP flow so stale codes/errors don't linger.
  const handleTabChange = (tab: LoginTab) => {
    setActiveTab(tab);
    if (tab === 'password') dispatch(resetOtpFlow());
  };

  if (isAuthenticated && currentUser) {
    const requestedFrom = (location.state as { from?: string } | null)?.from;
    const redirectTo = requestedFrom ?? POST_LOGIN_LANDING_PATH;
    return <Navigate to={redirectTo} replace />;
  }

  const onSubmit = async (values: LoginCredentials) => {
    const result = await dispatch(login(values));
    if (login.fulfilled.match(result)) {
      toast.success(`Welcome back, ${result.payload.name}!`);
      navigate(POST_LOGIN_LANDING_PATH, { replace: true });
    }
  };

  const fillDemo = (email: string, password: string) => {
    setValue('email', email);
    setValue('password', password);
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
            Sign in to manage the National Medical Register
          </p>
        </div>

        {/* Password / Mobile OTP tab toggle */}
        <div className="mb-5 grid grid-cols-2 gap-1 rounded-lg bg-navy-50 p-1 dark:bg-navy-800/60">
          <button
            type="button"
            onClick={() => handleTabChange('password')}
            className={`flex items-center justify-center gap-1.5 rounded-md py-2 text-sm font-medium transition ${
              activeTab === 'password'
                ? 'bg-white text-navy-900 shadow-sm dark:bg-navy-900 dark:text-white'
                : 'text-navy-500 hover:text-navy-700 dark:text-navy-300'
            }`}
          >
            <KeyRound size={15} /> Password
          </button>
          <button
            type="button"
            onClick={() => handleTabChange('otp')}
            className={`flex items-center justify-center gap-1.5 rounded-md py-2 text-sm font-medium transition ${
              activeTab === 'otp'
                ? 'bg-white text-navy-900 shadow-sm dark:bg-navy-900 dark:text-white'
                : 'text-navy-500 hover:text-navy-700 dark:text-navy-300'
            }`}
          >
            <Smartphone size={15} /> Mobile OTP
          </button>
        </div>

        {activeTab === 'password' ? (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <TextField
              label="Email"
              type="email"
              required
              placeholder="admin@nmc.gov.in"
              registration={register('email')}
              error={errors.email?.message}
            />
            <TextField
              label="Password"
              type="password"
              required
              placeholder="••••••••"
              registration={register('password')}
              error={errors.password?.message}
            />
            <button type="submit" className="btn-primary w-full" disabled={status === 'loading'}>
              {status === 'loading' ? 'Signing in…' : 'Login'}
            </button>
          </form>
        ) : (
          <OtpLoginForm onSuccess={() => navigate(POST_LOGIN_LANDING_PATH, { replace: true })} />
        )}

        <p className="mt-4 text-center text-sm text-navy-500 dark:text-navy-300">
          New doctor?{' '}
          <Link to="/register" className="font-medium text-accent-600 hover:underline">
            Register here
          </Link>
        </p>

        <div className="mt-6 rounded-lg border border-navy-100 bg-navy-50 p-3 text-xs text-navy-500 dark:border-navy-800 dark:bg-navy-800/60 dark:text-navy-300">
          <p className="mb-2 flex items-center gap-1.5 font-medium text-navy-600 dark:text-navy-200">
            <Info size={14} /> Demo accounts (click to autofill)
          </p>
          {DEMO_ACCOUNTS.map((acc) => (
            <button
              key={acc.email}
              type="button"
              onClick={() => fillDemo(acc.email, acc.password)}
              className="mt-1 block w-full rounded px-2 py-1 text-left hover:bg-navy-100 dark:hover:bg-navy-700"
            >
              <span className="font-semibold">{ROLE_LABELS[acc.role]}:</span> {acc.email} /{' '}
              {acc.password} · 📱 {acc.phone}
            </button>
          ))}
          <div className="mt-2 border-t border-navy-200 pt-2 dark:border-navy-700">
            <p className="mb-1 font-medium text-navy-500 dark:text-navy-300">Doctor demo accounts:</p>
            <button
              type="button"
              onClick={() => fillDemo('kabir.malhotra@example.com', 'user123')}
              className="mt-1 block w-full rounded px-2 py-1 text-left hover:bg-navy-100 dark:hover:bg-navy-700"
            >
              <span className="font-semibold">Stage 1 – Account Pending:</span> kabir.malhotra@example.com / user123 · 📱 9900000099
            </button>
            <button
              type="button"
              onClick={() => fillDemo('meera.iyer@example.com', 'user123')}
              className="mt-1 block w-full rounded px-2 py-1 text-left hover:bg-navy-100 dark:hover:bg-navy-700"
            >
              <span className="font-semibold">Stage 2 – Profile Pending:</span> meera.iyer@example.com / user123 · 📱 9900000098
            </button>
          </div>
          <p className="mt-2 text-navy-400">
            For Mobile OTP tab, enter the 📱 number shown above.
          </p>
        </div>
      </div>
    </div>
  );
}
