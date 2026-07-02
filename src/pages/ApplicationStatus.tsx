import { useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { Clock3, XCircle, LogOut } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import { selectCurrentUser, refreshSession, logout } from '../redux/slices/authSlice';
import { APP_NAME } from '../utils/constants';

const STATUS_CONFIG = {
  PendingApproval: {
    icon: Clock3,
    title: 'Account Request Pending',
    color: 'text-amber-600 bg-amber-50 dark:bg-amber-900/30 dark:text-amber-300',
    message:
      'Your account request is being reviewed by an Admin. Once approved, you will be able to sign in and complete your academic profile.',
  },
  Rejected: {
    icon: XCircle,
    title: 'Account Request Rejected',
    color: 'text-red-600 bg-red-50 dark:bg-red-900/30 dark:text-red-300',
    message: 'Unfortunately your account request was not approved. See the reason below.',
  },
} as const;

/**
 * Landing page for `User`-role accounts whose account request hasn't been
 * approved yet (or was rejected). Once an Admin approves the account,
 * `ProtectedRoute` sends them on to `/complete-profile` automatically —
 * this page never needs to show an "Approved" state itself.
 */
export function ApplicationStatus() {
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectCurrentUser);

  // Pull the freshest account status in case an admin approved/rejected
  // while this tab was open.
  useEffect(() => {
    dispatch(refreshSession());
  }, [dispatch]);

  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== 'User') return <Navigate to="/dashboard" replace />;
  if (user.accountStatus === 'Approved') return <Navigate to="/complete-profile" replace />;

  const config = STATUS_CONFIG[user.accountStatus];
  const Icon = config.icon;

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4 dark:bg-navy-950">
      <div className="w-full max-w-lg rounded-2xl bg-white p-8 text-center shadow-card dark:bg-navy-900">
        <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-navy-400">
          {APP_NAME}
        </p>
        <span className={`mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full ${config.color}`}>
          <Icon size={28} />
        </span>
        <h1 className="text-xl font-bold text-navy-900 dark:text-white">{config.title}</h1>
        <p className="mt-2 text-sm text-navy-500 dark:text-navy-300">{config.message}</p>

        {user.accountStatus === 'Rejected' && user.rejectionReason && (
          <div className="mt-4 rounded-lg border border-red-100 bg-red-50 p-3 text-left text-sm text-red-700 dark:border-red-900/40 dark:bg-red-900/20 dark:text-red-300">
            <span className="font-semibold">Reason: </span>
            {user.rejectionReason}
          </div>
        )}

        <div className="mt-6 flex justify-center">
          <button type="button" className="btn-outline" onClick={() => dispatch(logout())}>
            <LogOut size={15} /> Log out
          </button>
        </div>
      </div>
    </div>
  );
}
