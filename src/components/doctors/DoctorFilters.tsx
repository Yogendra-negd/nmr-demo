import { SlidersHorizontal, X } from 'lucide-react';
import {
  APPROVAL_STATUSES,
  REGISTRATION_STATUSES,
  SPECIALIZATIONS,
  STATE_MEDICAL_COUNCILS,
  type DoctorFilters as DoctorFiltersType,
} from '../../types/doctor.types';

interface DoctorFiltersProps {
  filters: DoctorFiltersType;
  onChange: (filters: DoctorFiltersType) => void;
}

const APPROVAL_LABELS: Record<string, string> = {
  PendingApproval: 'Pending Approval',
  Approved: 'Approved',
  Rejected: 'Rejected',
};

/** Advanced filter controls (state, specialization, status, approval) for the doctors table. */
export function DoctorFilters({ filters, onChange }: DoctorFiltersProps) {
  const hasActiveFilters =
    filters.state || filters.specialization || filters.status || filters.approvalStatus;

  const reset = () =>
    onChange({ ...filters, state: '', specialization: '', status: '', approvalStatus: '' });

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:gap-4">
      <div className="flex items-center gap-1.5 pb-2 text-sm font-medium text-navy-500 dark:text-navy-300 sm:pb-2.5">
        <SlidersHorizontal size={15} />
        Filters
      </div>

      <div className="flex flex-1 flex-col gap-3 sm:flex-row">
        <select
          className="field-input"
          value={filters.state}
          onChange={(e) => onChange({ ...filters, state: e.target.value })}
          aria-label="Filter by state medical council"
        >
          <option value="">All States</option>
          {STATE_MEDICAL_COUNCILS.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        <select
          className="field-input"
          value={filters.specialization}
          onChange={(e) => onChange({ ...filters, specialization: e.target.value })}
          aria-label="Filter by specialization"
        >
          <option value="">All Specializations</option>
          {SPECIALIZATIONS.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        <select
          className="field-input"
          value={filters.status}
          onChange={(e) =>
            onChange({ ...filters, status: e.target.value as DoctorFiltersType['status'] })
          }
          aria-label="Filter by status"
        >
          <option value="">All Statuses</option>
          {REGISTRATION_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        <select
          className="field-input"
          value={filters.approvalStatus}
          onChange={(e) =>
            onChange({
              ...filters,
              approvalStatus: e.target.value as DoctorFiltersType['approvalStatus'],
            })
          }
          aria-label="Filter by approval status"
        >
          <option value="">All Approval Statuses</option>
          {APPROVAL_STATUSES.map((s) => (
            <option key={s} value={s}>
              {APPROVAL_LABELS[s]}
            </option>
          ))}
        </select>
      </div>

      {hasActiveFilters && (
        <button type="button" onClick={reset} className="btn-outline whitespace-nowrap">
          <X size={14} />
          Clear filters
        </button>
      )}
    </div>
  );
}
