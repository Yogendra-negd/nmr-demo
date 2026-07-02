import { useEffect } from 'react';
import { ScrollText } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import { fetchAuditLogs, selectAuditEntries } from '../redux/slices/auditSlice';
import { Table, type TableColumn } from '../components/common/Table';
import type { AuditLogEntry } from '../types/audit.types';

const ACTION_STYLES: Record<AuditLogEntry['action'], string> = {
  CREATE: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
  UPDATE: 'bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
  DELETE: 'bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-300',
  LOGIN: 'bg-navy-50 text-navy-700 dark:bg-navy-800 dark:text-navy-200',
  LOGOUT: 'bg-navy-50 text-navy-700 dark:bg-navy-800 dark:text-navy-200',
};

export function AuditLogs() {
  const dispatch = useAppDispatch();
  const entries = useAppSelector(selectAuditEntries);

  useEffect(() => {
    dispatch(fetchAuditLogs());
  }, [dispatch]);

  const columns: TableColumn<AuditLogEntry>[] = [
    {
      key: 'timestamp',
      header: 'Date & Time',
      render: (entry) => new Date(entry.timestamp).toLocaleString(),
    },
    {
      key: 'action',
      header: 'Action',
      render: (entry) => <span className={`badge ${ACTION_STYLES[entry.action]}`}>{entry.action}</span>,
    },
    { key: 'entity', header: 'Entity' },
    { key: 'description', header: 'Description' },
    { key: 'performedBy', header: 'Performed By' },
  ];

  return (
    <div className="space-y-4">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold text-navy-900 dark:text-white">
          <ScrollText size={22} /> Audit Logs
        </h1>
        <p className="mt-1 text-sm text-navy-500 dark:text-navy-300">
          Record creation, updates and deletions across the register, plus login activity.
        </p>
      </div>

      <div className="card">
        <Table
          columns={columns}
          data={entries}
          getRowId={(entry) => entry.id}
          emptyMessage="No activity has been recorded yet."
        />
      </div>
    </div>
  );
}
