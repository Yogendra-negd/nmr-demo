import type { UserRole } from '../types/auth.types';
import { ROLE_RANK } from '../types/auth.types';

/**
 * Centralised permission checks. Every place in the app that needs to
 * answer "can this role do X?" should go through here instead of
 * re-implementing role comparisons inline — keeps the rules consistent
 * and makes them easy to audit/change in one place.
 */
export const permissions = {
  /** View the doctor register. Approved `User` accounts get read-only access; pending/rejected do not reach this far. */
  canViewDoctors(role: UserRole): boolean {
    void role;
    return true;
  },

  /** Create new doctor records directly (not via self-registration). */
  canCreateDoctor(role: UserRole): boolean {
    return role === 'Admin' || role === 'SuperAdmin' || role === 'NMRChiefOfficer';
  },

  /** Edit existing doctor records. */
  canEditDoctor(role: UserRole): boolean {
    return role === 'Admin' || role === 'SuperAdmin' || role === 'NMRChiefOfficer';
  },

  /** Delete doctor records — restricted to Super Admin and above. */
  canDeleteDoctor(role: UserRole): boolean {
    return role === 'SuperAdmin' || role === 'NMRChiefOfficer';
  },

  /** Approve or reject pending doctor self-registrations. */
  canReviewApplications(role: UserRole): boolean {
    return role === 'Admin' || role === 'SuperAdmin' || role === 'NMRChiefOfficer';
  },

  /** Access the User Management screen (view staff accounts). */
  canAccessUserManagement(role: UserRole): boolean {
    return role === 'SuperAdmin' || role === 'NMRChiefOfficer';
  },

  /** Change another account's role. Super Admin can promote up to Admin/SuperAdmin;
   *  only the NMR Chief Officer can grant or revoke the NMRChiefOfficer role itself. */
  canAssignRole(actingRole: UserRole, targetRole: UserRole): boolean {
    if (actingRole === 'NMRChiefOfficer') return true;
    if (actingRole === 'SuperAdmin') return targetRole !== 'NMRChiefOfficer';
    return false;
  },

  /** Whether `actingRole` outranks `targetRole` (used to prevent acting on equal/higher accounts). */
  outranks(actingRole: UserRole, targetRole: UserRole): boolean {
    return ROLE_RANK[actingRole] > ROLE_RANK[targetRole];
  },

  /** View full audit logs (Admins see their own actions context; full visibility from Admin up). */
  canViewAuditLogs(role: UserRole): boolean {
    return role === 'Admin' || role === 'SuperAdmin' || role === 'NMRChiefOfficer';
  },

  /** Export doctor data to CSV/Excel. */
  canExport(role: UserRole): boolean {
    return role === 'Admin' || role === 'SuperAdmin' || role === 'NMRChiefOfficer';
  },
};
