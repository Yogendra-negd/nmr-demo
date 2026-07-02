import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, XCircle, FileText, ClipboardCheck } from 'lucide-react';
import { toast } from 'react-toastify';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import {
  fetchDoctors,
  approveDoctor,
  rejectDoctor,
  selectPendingApplications,
  selectDoctorsStatus,
} from '../redux/slices/doctorSlice';
import { Spinner } from '../components/common/Spinner';
import { Modal } from '../components/common/Modal';
import type { Doctor } from '../types/doctor.types';

/**
 * Approval queue — lists every doctor application awaiting review.
 * Restricted to Admin and above via the route guard; Admins approve or
 * reject, with rejection requiring a short reason for the applicant.
 */
export function ApprovalQueue() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const pending = useAppSelector(selectPendingApplications);
  const status = useAppSelector(selectDoctorsStatus);

  const [rejectTarget, setRejectTarget] = useState<Doctor | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);

  // Always refetch on mount (not just when idle) — the approval queue must
  // reflect applications submitted since the last fetch, including from
  // other browser tabs/sessions, every time an Admin opens this page.
  useEffect(() => {
    dispatch(fetchDoctors());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleApprove = async (doctor: Doctor) => {
    setBusyId(doctor.id);
    const result = await dispatch(approveDoctor(doctor));
    setBusyId(null);
    if (approveDoctor.fulfilled.match(result)) {
      toast.success(`${doctor.name}'s application was approved.`);
    } else {
      toast.error((result.payload as string) ?? 'Failed to approve application.');
    }
  };

  const openRejectModal = (doctor: Doctor) => {
    setRejectTarget(doctor);
    setRejectionReason('');
  };

  const handleReject = async () => {
    if (!rejectTarget) return;
    if (!rejectionReason.trim()) {
      toast.error('Please provide a reason for rejection.');
      return;
    }
    setBusyId(rejectTarget.id);
    const result = await dispatch(
      rejectDoctor({ doctor: rejectTarget, reason: rejectionReason.trim() })
    );
    setBusyId(null);
    if (rejectDoctor.fulfilled.match(result)) {
      toast.success(`${rejectTarget.name}'s application was rejected.`);
      setRejectTarget(null);
    } else {
      toast.error((result.payload as string) ?? 'Failed to reject application.');
    }
  };

  if (status === 'loading' && pending.length === 0) {
    return <Spinner label="Loading pending applications…" fullHeight />;
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold text-navy-900 dark:text-white">
          <ClipboardCheck size={22} /> Approval Queue
        </h1>
        <p className="mt-1 text-sm text-navy-500 dark:text-navy-300">
          Review self-registered doctor applications and their attached certificates.
        </p>
      </div>

      {pending.length === 0 ? (
        <div className="card text-center text-sm text-navy-400">
          No pending applications. New self-registrations will appear here.
        </div>
      ) : (
        <div className="space-y-3">
          {pending.map((doc) => (
            <div key={doc.id} className="card">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <button
                    type="button"
                    onClick={() => navigate(`/doctors/${doc.id}`)}
                    className="text-left font-semibold text-navy-900 hover:text-accent-600 dark:text-white"
                  >
                    {doc.name}
                  </button>
                  <p className="text-sm text-navy-500 dark:text-navy-300">
                    {doc.qualification} · {doc.specialization}
                  </p>
                  <p className="font-mono text-xs text-navy-400">{doc.registrationNumber}</p>
                  <p className="mt-1 text-xs text-navy-400">
                    {doc.stateMedicalCouncil} · Submitted{' '}
                    {new Date(doc.createdAt).toLocaleDateString()}
                  </p>

                  {doc.certificates.length > 0 && (
                    <ul className="mt-3 flex flex-wrap gap-2">
                      {doc.certificates.map((cert) => (
                        <li
                          key={cert.id}
                          className="flex items-center gap-1.5 rounded-full bg-navy-50 px-3 py-1 text-xs text-navy-600 dark:bg-navy-800 dark:text-navy-200"
                        >
                          <FileText size={12} /> {cert.type}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="flex shrink-0 gap-2">
                  <Link to={`/doctors/${doc.id}`} className="btn-outline">
                    View Full Details
                  </Link>
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => handleApprove(doc)}
                    disabled={busyId === doc.id}
                  >
                    <CheckCircle2 size={15} /> Approve
                  </button>
                  <button
                    type="button"
                    className="btn-danger"
                    onClick={() => openRejectModal(doc)}
                    disabled={busyId === doc.id}
                  >
                    <XCircle size={15} /> Reject
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        isOpen={!!rejectTarget}
        title={`Reject application — ${rejectTarget?.name ?? ''}`}
        onClose={() => setRejectTarget(null)}
      >
        <div className="space-y-3">
          <label className="field-label" htmlFor="rejection-reason">
            Reason for rejection
            <span className="ml-0.5 text-accent-500">*</span>
          </label>
          <textarea
            id="rejection-reason"
            rows={3}
            className="field-input resize-none"
            placeholder="e.g. Submitted certificate does not match registration number."
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
          />
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" className="btn-outline" onClick={() => setRejectTarget(null)}>
              Cancel
            </button>
            <button
              type="button"
              className="btn-danger"
              onClick={handleReject}
              disabled={busyId === rejectTarget?.id}
            >
              {busyId === rejectTarget?.id ? 'Rejecting…' : 'Confirm Rejection'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
