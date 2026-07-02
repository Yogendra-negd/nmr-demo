import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAppSelector } from '../redux/hooks';
import { selectIsAuthenticated, selectCurrentUser } from '../redux/slices/authSlice';
import type { UserRole } from '../types/auth.types';

interface ProtectedRouteProps {
  children: ReactNode;
  /** Optional permission check, e.g. `(role) => permissions.canCreateDoctor(role)`. */
  require?: (role: UserRole) => boolean;
}

/**
 * Guards a route behind authentication, and optionally behind a specific
 * permission check from `utils/permissions`. The `User` role goes through
 * a two-stage gate before reaching the normal portal:
 *
 *  1. `accountStatus !== 'Approved'` (still PendingApproval or Rejected at
 *     the account level) -> confined to /application-status.
 *  2. `accountStatus === 'Approved'` but no linked Doctor profile yet
 *     (`!user.doctorId`) -> sent to /complete-profile to fill in academic
 *     details. This is itself a normal portal page (inside MainLayout), so
 *     it falls through to `children` once that check passes.
 *
 * Once a doctor profile exists, the `User` role gets read-only portal
 * access via the normal permission checks below (no create/edit/delete).
 */
export function ProtectedRoute({ children, require }: ProtectedRouteProps) {
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const user = useAppSelector(selectCurrentUser);
  const location = useLocation();

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (user.role === 'User') {
    if (user.accountStatus !== 'Approved') {
      return <Navigate to="/application-status" replace />;
    }
    if (!user.doctorId && location.pathname !== '/complete-profile') {
      return <Navigate to="/complete-profile" replace />;
    }
    // Once they have a profile, a `User` has no real use for the staff
    // dashboard/doctor list — send them straight to their own record.
    if (user.doctorId && location.pathname === '/dashboard') {
      return <Navigate to={`/doctors/${user.doctorId}`} replace />;
    }
  }

  if (require && !require(user.role)) {
    return <Navigate to="/doctors" replace />;
  }

  return children;
}
