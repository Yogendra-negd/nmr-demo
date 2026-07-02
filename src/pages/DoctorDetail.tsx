import { useEffect, useState } from 'react';
import { useParams, useNavigate, Navigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Pencil,
  Trash2,
  Mail,
  Phone,
  MapPin,
  Calendar,
  BadgeCheck,
  FileText,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { toast } from 'react-toastify';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import {
  fetchDoctors,
  deleteDoctor,
  approveDoctor,
  rejectDoctor,
  selectDoctorById,
  selectDoctorsStatus,
} from '../redux/slices/doctorSlice';
import {
  selectCanEditDoctor,
  selectCanDeleteDoctor,
  selectCanReviewApplications,
} from '../redux/slices/authSlice';
import { Spinner } from '../components/common/Spinner';
import { StatusBadge, ApprovalBadge } from '../components/common/StatusBadge';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { Modal } from '../components/common/Modal';

export function DoctorDetail() {
  const { id } = useParams<{ id: string }>();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const status = useAppSelector(selectDoctorsStatus);
  const canEdit = useAppSelector(selectCanEditDoctor);
  const canDelete = useAppSelector(selectCanDeleteDoctor);
  const canReview = useAppSelector(selectCanReviewApplications);
  const doctor = useAppSelector(selectDoctorById(id ?? ''));

  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isRejectOpen, setIsRejectOpen] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [isReviewing, setIsReviewing] = useState(false);

  // Always refetch on mount/id-change so this page reflects the latest
  // review status, edits, etc., even right after an approval elsewhere.
  useEffect(() => {
    dispatch(fetchDoctors());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (status === 'loading' && !doctor) {
    return <Spinner label="Loading doctor record…" fullHeight />;
  }

  if (!doctor) {
    if (status === 'succeeded') return <Navigate to="/doctors" replace />;
    return <Spinner label="Loading doctor record…" fullHeight />;
  }

  const handleDelete = async () => {
    setIsDeleting(true);
    const result = await dispatch(deleteDoctor(doctor));
    setIsDeleting(false);
    if (deleteDoctor.fulfilled.match(result)) {
      toast.success(`${doctor.name} was removed from the register.`);
      navigate('/doctors');
    } else {
      toast.error((result.payload as string) ?? 'Failed to delete doctor.');
    }
  };

  const handleApprove = async () => {
    setIsReviewing(true);
    const result = await dispatch(approveDoctor(doctor));
    setIsReviewing(false);
    if (approveDoctor.fulfilled.match(result)) {
      toast.success(`${doctor.name}'s application was approved.`);
    } else {
      toast.error((result.payload as string) ?? 'Failed to approve application.');
    }
  };

  const handleReject = async () => {
    if (!rejectionReason.trim()) {
      toast.error('Please provide a reason for rejection.');
      return;
    }
    setIsReviewing(true);
    const result = await dispatch(rejectDoctor({ doctor, reason: rejectionReason.trim() }));
    setIsReviewing(false);
    if (rejectDoctor.fulfilled.match(result)) {
      toast.success(`${doctor.name}'s application was rejected.`);
      setIsRejectOpen(false);
    } else {
      toast.error((result.payload as string) ?? 'Failed to reject application.');
    }
  };

  const detailRows: { icon: typeof Mail; label: string; value: string }[] = [
    { icon: BadgeCheck, label: 'Qualification', value: doctor.qualification },
    { icon: Mail, label: 'Email', value: doctor.email },
    { icon: Phone, label: 'Phone', value: doctor.phone },
    { icon: MapPin, label: 'Address', value: doctor.address },
    { icon: Calendar, label: 'Registration Date', value: doctor.registrationDate },
  ];

  const isPending = doctor.approvalStatus === 'PendingApproval';

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <Link
        to="/doctors"
        className="inline-flex items-center gap-1.5 text-sm text-navy-500 hover:text-accent-600 dark:text-navy-300"
      >
        <ArrowLeft size={15} /> Back to Registered Doctors
      </Link>

      <div className="card">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold text-navy-900 dark:text-white">{doctor.name}</h1>
              <StatusBadge status={doctor.status} />
              <ApprovalBadge status={doctor.approvalStatus} />
            </div>
            <p className="mt-1 text-sm text-navy-500 dark:text-navy-300">
              {doctor.specialization} · {doctor.stateMedicalCouncil}
            </p>
            <p className="mt-1 font-mono text-sm text-navy-400">{doctor.registrationNumber}</p>
          </div>

          <div className="flex flex-wrap gap-2">
            {isPending && canReview && (
              <>
                <button type="button" className="btn-primary" onClick={handleApprove} disabled={isReviewing}>
                  <CheckCircle2 size={16} /> Approve
                </button>
                <button
                  type="button"
                  className="btn-danger"
                  onClick={() => setIsRejectOpen(true)}
                  disabled={isReviewing}
                >
                  <XCircle size={16} /> Reject
                </button>
              </>
            )}
            {canEdit && (
              <button type="button" className="btn-outline" onClick={() => navigate(`/doctors/${doctor.id}/edit`)}>
                <Pencil size={16} /> Edit
              </button>
            )}
            {canDelete && (
              <button type="button" className="btn-danger" onClick={() => setIsDeleteOpen(true)}>
                <Trash2 size={16} /> Delete
              </button>
            )}
          </div>
        </div>

        {doctor.approvalStatus === 'Rejected' && doctor.rejectionReason && (
          <div className="mt-4 rounded-lg border border-red-100 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900/40 dark:bg-red-900/20 dark:text-red-300">
            <span className="font-semibold">Rejection reason: </span>
            {doctor.rejectionReason}
          </div>
        )}

        <dl className="mt-6 grid grid-cols-1 gap-4 border-t border-navy-100 pt-6 sm:grid-cols-2 dark:border-navy-800">
          {detailRows.map(({ icon: Icon, label, value }) => (
            <div key={label} className="flex items-start gap-3">
              <span className="mt-0.5 flex h-8 w-8 items-center justify-center rounded-lg bg-navy-50 text-navy-500 dark:bg-navy-800 dark:text-navy-300">
                <Icon size={15} />
              </span>
              <div>
                <dt className="text-xs uppercase tracking-wide text-navy-400">{label}</dt>
                <dd className="text-sm text-navy-800 dark:text-navy-100">{value}</dd>
              </div>
            </div>
          ))}
        </dl>

        {doctor.certificates.length > 0 && (
          <div className="mt-6 border-t border-navy-100 pt-6 dark:border-navy-800">
            <p className="mb-2 text-xs uppercase tracking-wide text-navy-400">
              Submitted Certificates
            </p>
            <ul className="flex flex-wrap gap-2">
              {doctor.certificates.map((cert) => (
                <li
                  key={cert.id}
                  className="flex items-center gap-1.5 rounded-full bg-navy-50 px-3 py-1 text-xs text-navy-600 dark:bg-navy-800 dark:text-navy-200"
                >
                  <FileText size={12} /> {cert.type}: {cert.name}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-6 grid grid-cols-1 gap-2 border-t border-navy-100 pt-4 text-xs text-navy-400 sm:grid-cols-2 dark:border-navy-800">
          <p>Created: {new Date(doctor.createdAt).toLocaleString()}</p>
          <p>Last updated: {new Date(doctor.updatedAt).toLocaleString()}</p>
          {doctor.reviewedAt && doctor.reviewedBy && (
            <p className="sm:col-span-2">
              Reviewed by {doctor.reviewedBy} on {new Date(doctor.reviewedAt).toLocaleString()}
            </p>
          )}
        </div>
      </div>

      <ConfirmDialog
        isOpen={isDeleteOpen}
        title="Delete doctor record"
        message={`Are you sure you want to delete "${doctor.name}"? This action cannot be undone.`}
        confirmLabel="Delete"
        tone="danger"
        isLoading={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => setIsDeleteOpen(false)}
      />

      <Modal isOpen={isRejectOpen} title={`Reject application — ${doctor.name}`} onClose={() => setIsRejectOpen(false)}>
        <div className="space-y-3">
          <label className="field-label" htmlFor="reject-reason-detail">
            Reason for rejection
            <span className="ml-0.5 text-accent-500">*</span>
          </label>
          <textarea
            id="reject-reason-detail"
            rows={3}
            className="field-input resize-none"
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
            placeholder="Explain what's missing or incorrect…"
          />
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" className="btn-outline" onClick={() => setIsRejectOpen(false)}>
              Cancel
            </button>
            <button type="button" className="btn-danger" onClick={handleReject} disabled={isReviewing}>
              {isReviewing ? 'Rejecting…' : 'Confirm Rejection'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
