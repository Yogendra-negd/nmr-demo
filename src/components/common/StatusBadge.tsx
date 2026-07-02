import type { ApprovalStatus, RegistrationStatus } from '../../types/doctor.types';

const STYLES: Record<RegistrationStatus, string> = {
  Active: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
  Suspended: 'bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
  Cancelled: 'bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-300',
  Expired: 'bg-navy-100 text-navy-600 dark:bg-navy-800 dark:text-navy-300',
};

/** Small colour-coded pill reflecting a doctor's registration status. */
export function StatusBadge({ status }: { status: RegistrationStatus }) {
  return <span className={`badge ${STYLES[status]}`}>{status}</span>;
}

const APPROVAL_STYLES: Record<ApprovalStatus, string> = {
  PendingApproval: 'bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
  Approved: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
  Rejected: 'bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-300',
};

const APPROVAL_LABELS: Record<ApprovalStatus, string> = {
  PendingApproval: 'Pending Approval',
  Approved: 'Approved',
  Rejected: 'Rejected',
};

/** Small colour-coded pill reflecting an application's approval status. */
export function ApprovalBadge({ status }: { status: ApprovalStatus }) {
  return <span className={`badge ${APPROVAL_STYLES[status]}`}>{APPROVAL_LABELS[status]}</span>;
}
