import type { ReactNode } from 'react';
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';

export interface TableColumn<T> {
  /** Unique key, also used for sorting when `sortable` is true. */
  key: string;
  header: string;
  sortable?: boolean;
  /** Custom cell renderer; falls back to `row[key]` when omitted. */
  render?: (row: T) => ReactNode;
  className?: string;
}

interface TableProps<T> {
  columns: TableColumn<T>[];
  data: T[];
  getRowId: (row: T) => string;
  sortField?: string;
  sortDirection?: 'asc' | 'desc';
  onSort?: (key: string) => void;
  emptyMessage?: string;
  isLoading?: boolean;
}

/**
 * Generic, presentational table. Sorting/filtering/pagination logic stays
 * in the parent — this component only renders headers/rows and reports
 * sort-header clicks via `onSort`.
 */
export function Table<T>({
  columns,
  data,
  getRowId,
  sortField,
  sortDirection,
  onSort,
  emptyMessage = 'No records found.',
  isLoading = false,
}: TableProps<T>) {
  return (
    <div className="overflow-x-auto rounded-xl border border-navy-100 dark:border-navy-800">
      <table className="min-w-full divide-y divide-navy-100 text-sm dark:divide-navy-800">
        <thead className="bg-navy-50 dark:bg-navy-800/60">
          <tr>
            {columns.map((col) => {
              const isActive = sortField === col.key;
              return (
                <th
                  key={col.key}
                  scope="col"
                  className={`whitespace-nowrap px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-navy-500 dark:text-navy-300 ${col.className ?? ''}`}
                >
                  {col.sortable ? (
                    <button
                      type="button"
                      className="flex items-center gap-1 hover:text-navy-700 dark:hover:text-white"
                      onClick={() => onSort?.(col.key)}
                    >
                      {col.header}
                      {isActive ? (
                        sortDirection === 'asc' ? (
                          <ArrowUp size={13} />
                        ) : (
                          <ArrowDown size={13} />
                        )
                      ) : (
                        <ArrowUpDown size={13} className="opacity-40" />
                      )}
                    </button>
                  ) : (
                    col.header
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody className="divide-y divide-navy-100 dark:divide-navy-800">
          {isLoading ? (
            <tr>
              <td colSpan={columns.length} className="px-4 py-8 text-center text-navy-400">
                Loading…
              </td>
            </tr>
          ) : data.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="px-4 py-8 text-center text-navy-400">
                {emptyMessage}
              </td>
            </tr>
          ) : (
            data.map((row) => (
              <tr key={getRowId(row)} className="hover:bg-navy-50/60 dark:hover:bg-navy-800/40">
                {columns.map((col) => (
                  <td key={col.key} className={`whitespace-nowrap px-4 py-3 ${col.className ?? ''}`}>
                    {col.render ? col.render(row) : String((row as Record<string, unknown>)[col.key] ?? '')}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
