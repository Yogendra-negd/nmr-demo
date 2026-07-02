import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { MainLayout } from '../components/layout/MainLayout';
import { ProtectedRoute } from './ProtectedRoute';
import { Spinner } from '../components/common/Spinner';
import { permissions } from '../utils/permissions';

// Lazy-loaded pages — each page becomes its own chunk for faster initial loads.
const Login = lazy(() => import('../pages/Login').then((m) => ({ default: m.Login })));
const Register = lazy(() => import('../pages/Register').then((m) => ({ default: m.Register })));
const ApplicationStatus = lazy(() =>
  import('../pages/ApplicationStatus').then((m) => ({ default: m.ApplicationStatus }))
);
const CompleteProfile = lazy(() =>
  import('../pages/CompleteProfile').then((m) => ({ default: m.CompleteProfile }))
);
const Dashboard = lazy(() => import('../pages/Dashboard').then((m) => ({ default: m.Dashboard })));
const DoctorsList = lazy(() => import('../pages/DoctorsList').then((m) => ({ default: m.DoctorsList })));
const DoctorAdd = lazy(() => import('../pages/DoctorAdd').then((m) => ({ default: m.DoctorAdd })));
const DoctorEdit = lazy(() => import('../pages/DoctorEdit').then((m) => ({ default: m.DoctorEdit })));
const DoctorDetail = lazy(() => import('../pages/DoctorDetail').then((m) => ({ default: m.DoctorDetail })));
const AccountRequests = lazy(() =>
  import('../pages/AccountRequests').then((m) => ({ default: m.AccountRequests }))
);
const ApprovalQueue = lazy(() =>
  import('../pages/ApprovalQueue').then((m) => ({ default: m.ApprovalQueue }))
);
const UserManagement = lazy(() =>
  import('../pages/UserManagement').then((m) => ({ default: m.UserManagement }))
);
const AuditLogs = lazy(() => import('../pages/AuditLogs').then((m) => ({ default: m.AuditLogs })));
const NotFound = lazy(() => import('../pages/NotFound').then((m) => ({ default: m.NotFound })));

/**
 * Centralised route configuration.
 *  - `/login` and `/register` are public.
 *  - `/application-status` is for `User`-role applicants (handles its own
 *    auth check internally rather than via ProtectedRoute, since it must
 *    be reachable by the `User` role that ProtectedRoute otherwise redirects away from).
 *  - All staff routes require authentication via `ProtectedRoute`, with
 *    granular `require` permission checks from `utils/permissions`.
 */
export function AppRoutes() {
  return (
    <Suspense fallback={<Spinner label="Loading page…" fullHeight />}>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/application-status" element={<ApplicationStatus />} />

        <Route
          element={
            <ProtectedRoute>
              <MainLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/complete-profile" element={<CompleteProfile />} />
          <Route path="/doctors" element={<DoctorsList />} />
          <Route path="/doctors/:id" element={<DoctorDetail />} />
          <Route
            path="/doctors/new"
            element={
              <ProtectedRoute require={permissions.canCreateDoctor}>
                <DoctorAdd />
              </ProtectedRoute>
            }
          />
          <Route
            path="/doctors/:id/edit"
            element={
              <ProtectedRoute require={permissions.canEditDoctor}>
                <DoctorEdit />
              </ProtectedRoute>
            }
          />
          <Route
            path="/account-requests"
            element={
              <ProtectedRoute require={permissions.canReviewApplications}>
                <AccountRequests />
              </ProtectedRoute>
            }
          />
          <Route
            path="/approvals"
            element={
              <ProtectedRoute require={permissions.canReviewApplications}>
                <ApprovalQueue />
              </ProtectedRoute>
            }
          />
          <Route
            path="/user-management"
            element={
              <ProtectedRoute require={permissions.canAccessUserManagement}>
                <UserManagement />
              </ProtectedRoute>
            }
          />
          <Route
            path="/audit-logs"
            element={
              <ProtectedRoute require={permissions.canViewAuditLogs}>
                <AuditLogs />
              </ProtectedRoute>
            }
          />
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
