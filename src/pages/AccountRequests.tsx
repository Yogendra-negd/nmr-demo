import { useEffect, useState } from 'react';
import { CheckCircle2, XCircle, UserCheck } from 'lucide-react';
import { toast } from 'react-toastify';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import {
  fetchAccounts,
  approveAccountRequest,
  rejectAccountRequest,
  selectPendingAccountRequests,
  selectAccountsStatus,
} from '../redux/slices/accountSlice';
import { Spinner } from '../components/common/Spinner';
import { Modal } from '../components/common/Modal';
import type { StoredAccount } from '../types/account.types';

/**
 * Stage 1 of the two-stage doctor onboarding approval: a bare account
 * request (name, email, phone — no academic details yet). Approving here
 * only unlocks login; the doctor still needs to submit their profile
 * afterward, which shows up separately in the Approval Queue (stage 2).
 */
export function AccountRequests() {
  const dispatch = useAppDispatch();
  const pending = useAppSelector(selectPendingAccountRequests);
  const status = useAppSelector(selectAccountsStatus);

  const [rejectTarget, setRejectTarget] = useState<StoredAccount | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);

  // Always refetch on mount so newly self-registered accounts show up
  // immediately, even if this page was previously loaded.
  useEffect(() => {
    dispatch(fetchAccounts());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleApprove = async (account: StoredAccount) => {
    setBusyId(account.id);
    const result = await dispatch(approveAccountRequest(account));
    setBusyId(null);
    if (approveAccountRequest.fulfilled.match(result)) {
      toast.success(`${account.name}'s account request was approved.`);
    } else {
      toast.error((result.payload as string) ?? 'Failed to approve account request.');
    }
  };

  const openRejectModal = (account: StoredAccount) => {
    setRejectTarget(account);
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
      rejectAccountRequest({ account: rejectTarget, reason: rejectionReason.trim() })
    );
    setBusyId(null);
    if (rejectAccountRequest.fulfilled.match(result)) {
      toast.success(`${rejectTarget.name}'s account request was rejected.`);
      setRejectTarget(null);
    } else {
      toast.error((result.payload as string) ?? 'Failed to reject account request.');
    }
  };

  if (status === 'loading' && pending.length === 0) {
    return <Spinner label="Loading account requests…" fullHeight />;
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold text-navy-900 dark:text-white">
          <UserCheck size={22} /> Account Requests
        </h1>
        <p className="mt-1 text-sm text-navy-500 dark:text-navy-300">
          New doctor sign-ups awaiting approval to access the portal. Approving here lets
          them log in and complete their academic profile, which is reviewed separately.
        </p>
      </div>

      {pending.length === 0 ? (
        <div className="card text-center text-sm text-navy-400">
          No pending account requests. New self-registrations will appear here.
        </div>
      ) : (
        <div className="space-y-3">
          {pending.map((account) => (
            <div key={account.id} className="card">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="font-semibold text-navy-900 dark:text-white">{account.name}</p>
                  <p className="text-sm text-navy-500 dark:text-navy-300">{account.email}</p>
                  <p className="font-mono text-xs text-navy-400">📱 {account.phone}</p>
                  <p className="mt-1 text-xs text-navy-400">
                    Requested {new Date(account.createdAt).toLocaleDateString()}
                  </p>
                </div>

                <div className="flex shrink-0 gap-2">
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => handleApprove(account)}
                    disabled={busyId === account.id}
                  >
                    <CheckCircle2 size={15} /> Approve
                  </button>
                  <button
                    type="button"
                    className="btn-danger"
                    onClick={() => openRejectModal(account)}
                    disabled={busyId === account.id}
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
        title={`Reject account request — ${rejectTarget?.name ?? ''}`}
        onClose={() => setRejectTarget(null)}
      >
        <div className="space-y-3">
          <label className="field-label" htmlFor="account-rejection-reason">
            Reason for rejection
            <span className="ml-0.5 text-accent-500">*</span>
          </label>
          <textarea
            id="account-rejection-reason"
            rows={3}
            className="field-input resize-none"
            placeholder="e.g. Could not verify identity / duplicate request."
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
