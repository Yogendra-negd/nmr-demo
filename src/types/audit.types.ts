export type AuditAction = 'CREATE' | 'UPDATE' | 'DELETE' | 'LOGIN' | 'LOGOUT';

export interface AuditLogEntry {
  id: string;
  action: AuditAction;
  entity: string; // e.g. "Doctor"
  entityId: string;
  description: string;
  performedBy: string; // user name/email
  timestamp: string; // ISO timestamp
}
