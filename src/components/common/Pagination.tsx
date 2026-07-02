import { ChevronLeft, ChevronRight } from 'lucide-react';
import { PAGE_SIZE_OPTIONS } from '../../utils/constants';

interface PaginationProps {
  page: number;
  totalPages: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}

/** "Server-like" pagination footer used under the doctors table. */
export function Pagination({
  page,
  totalPages,
  totalItems,
  pageSize,
  onPageChange,
  onPageSizeChange,
}: PaginationProps) {
  const start = totalItems === 0 ? 0 : (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, totalItems);

  return (
    <div className="flex flex-col items-center justify-between gap-3 px-1 py-3 sm:flex-row">
      <div className="flex items-center gap-2 text-sm text-navy-500 dark:text-navy-300">
        <span>
          Showing <span className="font-medium text-navy-700 dark:text-navy-100">{start}-{end}</span> of{' '}
          <span className="font-medium text-navy-700 dark:text-navy-100">{totalItems}</span>
        </span>
        <label className="ml-3 flex items-center gap-1.5">
          <span className="hidden sm:inline">Rows per page</span>
          <select
            value={pageSize}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
            className="field-input w-auto py-1"
          >
            {PAGE_SIZE_OPTIONS.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          className="btn-outline px-2.5 py-1.5"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          aria-label="Previous page"
        >
          <ChevronLeft size={16} />
        </button>
        <span className="text-sm text-navy-600 dark:text-navy-300">
          Page <span className="font-medium text-navy-800 dark:text-white">{page}</span> of{' '}
          {totalPages}
        </span>
        <button
          type="button"
          className="btn-outline px-2.5 py-1.5"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          aria-label="Next page"
        >
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}
