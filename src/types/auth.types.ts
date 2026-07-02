/**
 * Role hierarchy for the NMR portal, from least to most privileged:
 *
 *   User              -> Self-registered doctor applicant. Can only see
 *                        their own application/profile until approved.
 *   Admin              -> Can view/create/edit doctor records, approve or
 *                        reject pending applications.
 *   SuperAdmin          -> Everything Admin can do, plus delete records and
 *                        manage user accounts/roles (except NMR Chief's own).
 *   NMRChiefOfficer      -> Full system authority: everything SuperAdmin can
 *                        do, plus managing Super Admins themselves and full
 *                        audit log access.
 */
export type UserRole = 'User' | 'Admin' | 'SuperAdmin' | 'NMRChiefOfficer';

/**
 * Lifecycle status for a self-registered `User` account's doctor
 * application. Staff roles (Admin and above) are always `Approved` and
 * never go through this flow.
 */
export type AccountStatus = 'PendingApproval' | 'Approved' | 'Rejected';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  accountStatus: AccountStatus;
  /** Present only for `User` accounts — links to their Doctor application record. */
  doctorId?: string;
  /** Reason given if the application was rejected. */
  rejectionReason?: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthState {
  user: AuthUser | null;
  isAuthenticated: boolean;
}

/** Human-friendly labels for displaying roles in the UI. */
export const ROLE_LABELS: Record<UserRole, string> = {
  User: 'User',
  Admin: 'Admin',
  SuperAdmin: 'Super Admin',
  NMRChiefOfficer: 'NMR Chief Officer',
};

/** Roles assignable to staff accounts via User Management (excludes 'User'). */
export const STAFF_ROLES: UserRole[] = ['Admin', 'SuperAdmin', 'NMRChiefOfficer'];

/** Relative rank used to compare seniority between roles (higher = more senior). */
export const ROLE_RANK: Record<UserRole, number> = {
  User: 0,
  Admin: 1,
  SuperAdmin: 2,
  NMRChiefOfficer: 3,
};
