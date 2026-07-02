import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Eye, Pencil, Trash2, Download, FileSpreadsheet } from 'lucide-react';
import { toast } from 'react-toastify';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import {
  fetchDoctors,
  deleteDoctor,
  selectAllDoctors,
  selectDoctorsStatus,
} from '../redux/slices/doctorSlice';
import {
  selectCanCreateDoctor,
  selectCanEditDoctor,
  selectCanDeleteDoctor,
  selectCanExport,
} from '../redux/slices/authSlice';
import { Table, type TableColumn } from '../components/common/Table';
import { SearchBar } from '../components/common/SearchBar';
import { Pagination } from '../components/common/Pagination';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { StatusBadge, ApprovalBadge } from '../components/common/StatusBadge';
import { DoctorFilters } from '../components/doctors/DoctorFilters';
import { useDebounce } from '../hooks/useDebounce';
import { usePagination } from '../hooks/usePagination';
import { exportService } from '../services/exportService';
import { DEFAULT_PAGE_SIZE } from '../utils/constants';
import type { Doctor, DoctorFilters as DoctorFiltersType, SortConfig } from '../types/doctor.types';

const INITIAL_FILTERS: DoctorFiltersType = {
  search: '',
  state: '',
  specialization: '',
  status: '',
  approvalStatus: '',
};

export function DoctorsList() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const doctors = useAppSelector(selectAllDoctors);
  const status = useAppSelector(selectDoctorsStatus);
  const canCreate = useAppSelector(selectCanCreateDoctor);
  const canEdit = useAppSelector(selectCanEditDoctor);
  const canDelete = useAppSelector(selectCanDeleteDoctor);
  const canExport = useAppSelector(selectCanExport);

  const [filters, setFilters] = useState<DoctorFiltersType>(INITIAL_FILTERS);
  const [sort, setSort] = useState<SortConfig>({ field: 'name', direction: 'asc' });
  const [doctorToDelete, setDoctorToDelete] = useState<Doctor | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const debouncedSearch = useDebounce(filters.search, 300);

  // Always refetch on mount so the table reflects the latest data,
  // including records created/updated/approved since the last visit.
  useEffect(() => {
    dispatch(fetchDoctors());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filteredDoctors = useMemo(() => {
    const term = debouncedSearch.trim().toLowerCase();

    let result = doctors.filter((doc) => {
      const matchesSearch =
        !term ||
        doc.name.toLowerCase().includes(term) ||
        doc.registrationNumber.toLowerCase().includes(term) ||
        doc.specialization.toLowerCase().includes(term) ||
        doc.stateMedicalCouncil.toLowerCase().includes(term);

      const matchesState = !filters.state || doc.stateMedicalCouncil === filters.state;
      const matchesSpecialization =
        !filters.specialization || doc.specialization === filters.specialization;
      const matchesStatus = !filters.status || doc.status === filters.status;
      const matchesApproval =
        !filters.approvalStatus || doc.approvalStatus === filters.approvalStatus;

      return matchesSearch && matchesState && matchesSpecialization && matchesStatus && matchesApproval;
    });

    result = [...result].sort((a, b) => {
      const aVal = a[sort.field];
      const bVal = b[sort.field];
      const comparison = String(aVal).localeCompare(String(bVal), undefined, { numeric: true });
      return sort.direction === 'asc' ? comparison : -comparison;
    });

    return result;
  }, [doctors, debouncedSearch, filters, sort]);

  const { page, pageSize, totalItems, totalPages, pageItems, setPage, setPageSize } =
    usePagination(filteredDoctors, DEFAULT_PAGE_SIZE);

  const handleSort = (key: string) => {
    setSort((prev) =>
      prev.field === key
        ? { field: key as SortConfig['field'], direction: prev.direction === 'asc' ? 'desc' : 'asc' }
        : { field: key as SortConfig['field'], direction: 'asc' }
    );
  };

  const handleDelete = async () => {
    if (!doctorToDelete) return;
    setIsDeleting(true);
    const result = await dispatch(deleteDoctor(doctorToDelete));
    setIsDeleting(false);
    if (deleteDoctor.fulfilled.match(result)) {
      toast.success(`${doctorToDelete.name} was removed from the register.`);
      setDoctorToDelete(null);
    } else {
      toast.error((result.payload as string) ?? 'Failed to delete doctor.');
    }
  };

  const columns: TableColumn<Doctor>[] = [
    { key: 'registrationNumber', header: 'Reg. No.', sortable: true },
    {
      key: 'name',
      header: 'Name',
      sortable: true,
      render: (doc) => (
        <Link to={`/doctors/${doc.id}`} className="font-medium text-navy-800 hover:text-accent-600 dark:text-white">
          {doc.name}
        </Link>
      ),
    },
    { key: 'specialization', header: 'Specialization', sortable: true },
    { key: 'stateMedicalCouncil', header: 'State Medical Council', sortable: true },
    { key: 'registrationDate', header: 'Registered On', sortable: true },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      render: (doc) => <StatusBadge status={doc.status} />,
    },
    {
      key: 'approvalStatus',
      header: 'Approval',
      sortable: true,
      render: (doc) => <ApprovalBadge status={doc.approvalStatus} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      className: 'text-right',
      render: (doc) => (
        <div className="flex justify-end gap-1.5">
          <button
            type="button"
            className="rounded-lg p-1.5 text-navy-500 hover:bg-navy-50 dark:hover:bg-navy-800"
            title="View profile"
            onClick={() => navigate(`/doctors/${doc.id}`)}
          >
            <Eye size={16} />
          </button>
          {canEdit && (
            <button
              type="button"
              className="rounded-lg p-1.5 text-navy-500 hover:bg-navy-50 dark:hover:bg-navy-800"
              title="Edit"
              onClick={() => navigate(`/doctors/${doc.id}/edit`)}
            >
              <Pencil size={16} />
            </button>
          )}
          {canDelete && (
            <button
              type="button"
              className="rounded-lg p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30"
              title="Delete"
              onClick={() => setDoctorToDelete(doc)}
            >
              <Trash2 size={16} />
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-navy-900 dark:text-white">Registered Doctors</h1>
          <p className="mt-1 text-sm text-navy-500 dark:text-navy-300">
            {totalItems} record{totalItems !== 1 && 's'} found
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {canExport && (
            <>
              <button
                type="button"
                className="btn-outline"
                onClick={() => exportService.toCsv(filteredDoctors)}
                disabled={filteredDoctors.length === 0}
              >
                <Download size={16} /> CSV
              </button>
              <button
                type="button"
                className="btn-outline"
                onClick={() => exportService.toExcel(filteredDoctors)}
                disabled={filteredDoctors.length === 0}
              >
                <FileSpreadsheet size={16} /> Excel
              </button>
            </>
          )}
          {canCreate && (
            <Link to="/doctors/new" className="btn-primary">
              <Plus size={16} /> Add Doctor
            </Link>
          )}
        </div>
      </div>

      <div className="card space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <SearchBar
            value={filters.search}
            onChange={(value) => setFilters((f) => ({ ...f, search: value }))}
            placeholder="Search by name, reg. number, specialization, state…"
          />
        </div>
        <DoctorFilters filters={filters} onChange={setFilters} />

        <Table
          columns={columns}
          data={pageItems}
          getRowId={(doc) => doc.id}
          sortField={sort.field}
          sortDirection={sort.direction}
          onSort={handleSort}
          isLoading={status === 'loading' && doctors.length === 0}
          emptyMessage="No doctors match your search and filters."
        />

        <Pagination
          page={page}
          totalPages={totalPages}
          totalItems={totalItems}
          pageSize={pageSize}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
        />
      </div>

      <ConfirmDialog
        isOpen={!!doctorToDelete}
        title="Delete doctor record"
        message={`Are you sure you want to delete "${doctorToDelete?.name}"? This action cannot be undone.`}
        confirmLabel="Delete"
        tone="danger"
        isLoading={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => setDoctorToDelete(null)}
      />
    </div>
  );
}
