import { useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  UserPlus,
  ScrollText,
  X,
  ClipboardCheck,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../redux/hooks';
import {
  selectCurrentUser,
  selectCanCreateDoctor,
  selectCanReviewApplications,
  selectCanAccessUserManagement,
  selectCanViewAuditLogs,
} from '../../redux/slices/authSlice';
import { fetchDoctors, selectPendingApplications, selectDoctorsStatus } from '../../redux/slices/doctorSlice';
import {
  fetchAccounts,
  selectPendingAccountRequests,
  selectAccountsStatus,
} from '../../redux/slices/accountSlice';
import { APP_SHORT_NAME } from '../../utils/constants';
import { ROLE_LABELS } from '../../types/auth.types';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const linkClasses = ({ isActive }: { isActive: boolean }) =>
  `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
    isActive
      ? 'bg-accent-500 text-white shadow-sm'
      : 'text-navy-100 hover:bg-navy-800/70 hover:text-white'
  }`;

/** Primary navigation sidebar. Collapses to an off-canvas drawer on mobile. */
export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectCurrentUser);
  const canCreate = useAppSelector(selectCanCreateDoctor);
  const canReview = useAppSelector(selectCanReviewApplications);
  const canManageUsers = useAppSelector(selectCanAccessUserManagement);
  const canViewAudit = useAppSelector(selectCanViewAuditLogs);
  const doctorsStatus = useAppSelector(selectDoctorsStatus);
  const accountsStatus = useAppSelector(selectAccountsStatus);
  const pendingApplicationsCount = useAppSelector(selectPendingApplications).length;
  const pendingAccountsCount = useAppSelector(selectPendingAccountRequests).length;

  // Both badge counts must be accurate the moment a reviewer logs in,
  // regardless of which page they land on first — don't rely on some
  // other page's effect having already triggered these fetches.
  useEffect(() => {
    if (canReview && doctorsStatus === 'idle') {
      dispatch(fetchDoctors());
    }
    if (canReview && accountsStatus === 'idle') {
      dispatch(fetchAccounts());
    }
  }, [canReview, doctorsStatus, accountsStatus, dispatch]);

  const content = (
    <nav className="flex h-full flex-col gap-1 bg-navy-900 p-4 text-navy-100">
      <div className="mb-4 flex items-center justify-between px-1">
        <span className="text-lg font-bold text-white">{APP_SHORT_NAME} Portal</span>
        <button
          type="button"
          onClick={onClose}
          className="rounded p-1 text-navy-300 hover:text-white lg:hidden"
          aria-label="Close navigation"
        >
          <X size={18} />
        </button>
      </div>

      <NavLink to="/dashboard" className={linkClasses} onClick={onClose}>
        <LayoutDashboard size={18} />
        Dashboard
      </NavLink>
      <NavLink to="/doctors" className={linkClasses} onClick={onClose}>
        <Users size={18} />
        Registered Doctors
      </NavLink>
      {canCreate && (
        <NavLink to="/doctors/new" className={linkClasses} onClick={onClose}>
          <UserPlus size={18} />
          Add Doctor
        </NavLink>
      )}
      {canReview && (
        <NavLink to="/account-requests" className={linkClasses} onClick={onClose}>
          <UserCheck size={18} />
          Account Requests
          {pendingAccountsCount > 0 && (
            <span className="ml-auto rounded-full bg-accent-500 px-2 py-0.5 text-xs font-bold text-white">
              {pendingAccountsCount}
            </span>
          )}
        </NavLink>
      )}
      {canReview && (
        <NavLink to="/approvals" className={linkClasses} onClick={onClose}>
          <ClipboardCheck size={18} />
          Approval Queue
          {pendingApplicationsCount > 0 && (
            <span className="ml-auto rounded-full bg-accent-500 px-2 py-0.5 text-xs font-bold text-white">
              {pendingApplicationsCount}
            </span>
          )}
        </NavLink>
      )}
      {canManageUsers && (
        <NavLink to="/user-management" className={linkClasses} onClick={onClose}>
          <ShieldCheck size={18} />
          User Management
        </NavLink>
      )}
      {canViewAudit && (
        <NavLink to="/audit-logs" className={linkClasses} onClick={onClose}>
          <ScrollText size={18} />
          Audit Logs
        </NavLink>
      )}

      <div className="mt-auto rounded-lg bg-navy-800/60 p-3 text-xs text-navy-300">
        <p className="font-semibold text-navy-100">Signed in as</p>
        <p className="mt-1">{user ? ROLE_LABELS[user.role] : '—'}</p>
      </div>
    </nav>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">{content}</aside>

      {/* Mobile drawer */}
      {isOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div className="w-64 max-w-[80%]">{content}</div>
          <div className="flex-1 bg-navy-950/50" onClick={onClose} aria-hidden="true" />
        </div>
      )}
    </>
  );
}
