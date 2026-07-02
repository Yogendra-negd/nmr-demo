import type { AuditAction, AuditLogEntry } from '../types/audit.types';
import { storage, STORAGE_KEYS } from '../utils/storage';

const MAX_LOG_ENTRIES = 500;

const generateId = (): string => `audit-${Date.now()}-${Math.floor(Math.random() * 10000)}`;

const readAll = (): AuditLogEntry[] => storage.get<AuditLogEntry[]>(STORAGE_KEYS.AUDIT_LOGS, []);

const writeAll = (entries: AuditLogEntry[]): void => storage.set(STORAGE_KEYS.AUDIT_LOGS, entries);

export const auditService = {
  /** Return all audit log entries, most recent first. */
  getAll(): AuditLogEntry[] {
    return readAll();
  },

  /** Append a new audit entry. Older entries are trimmed beyond MAX_LOG_ENTRIES. */
  log(params: {
    action: AuditAction;
    entity: string;
    entityId: string;
    description: string;
    performedBy: string;
  }): AuditLogEntry {
    const entry: AuditLogEntry = {
      id: generateId(),
      timestamp: new Date().toISOString(),
      ...params,
    };
    const existing = readAll();
    const updated = [entry, ...existing].slice(0, MAX_LOG_ENTRIES);
    writeAll(updated);
    return entry;
  },

  /** Clear all audit history (used for housekeeping/demo resets). */
  clear(): void {
    writeAll([]);
  },
};
