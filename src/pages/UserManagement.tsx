import { useEffect, useState } from 'react';
import { ShieldCheck, Trash2, Pencil, Check, X } from 'lucide-react';
import { toast } from 'react-toastify';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import {
  fetchAccounts,
  changeAccountRole,
  changeAccountPhone,
  removeAccount,
  selectStaffAccounts,
  selectAccountsStatus,
} from '../redux/slices/accountSlice';
import { selectCurrentUser } from '../redux/slices/authSlice';
import { Table, type TableColumn } from '../components/common/Table';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { Spinner } from '../components/common/Spinner';
import { permissions } from '../utils/permissions';
import { ROLE_LABELS, STAFF_ROLES } from '../types/auth.types';
import type { UserRole } from '../types/auth.types';
import type { StoredAccount } from '../types/account.types';

const ROLE_BADGE_STYLES: Record<UserRole, string> = {
  User: 'bg-navy-100 text-navy-600 dark:bg-navy-800 dark:text-navy-300',
  Admin: 'bg-navy-50 text-navy-700 dark:bg-navy-800 dark:text-navy-200',
  SuperAdmin: 'bg-accent-50 text-accent-700 dark:bg-accent-900/30 dark:text-accent-300',
  NMRChiefOfficer: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
};

/**
 * User Management — visible only to Super Admin and NMR Chief Officer.
 * Lets them promote/demote staff roles, update mobile numbers (so staff
 * can use Mobile OTP login), and off-board accounts. The acting user's own
 * permission ceiling (via `permissions.canAssignRole`) decides which roles
 * they're allowed to grant: Super Admins cannot create or modify an NMR
 * Chief Officer; only an NMR Chief Officer can.
 */
export function UserManagement() {
  const dispatch = useAppDispatch();
  const currentUser = useAppSelector(selectCurrentUser);
  const accounts = useAppSelector(selectStaffAccounts);
  const status = useAppSelector(selectAccountsStatus);

  const [removeTarget, setRemoveTarget] = useState<StoredAccount | null>(null);
  const [isRemoving, setIsRemoving] = useState(false);
  const [editingPhoneId, setEditingPhoneId] = useState<string | null>(null);
  const [phoneDraft, setPhoneDraft] = useState('');

  useEffect(() => {
    if (status === 'idle') dispatch(fetchAccounts());
  }, [status, dispatch]);

  if (!currentUser) return null;

  const handleRoleChange = async (account: StoredAccount, newRole: UserRole) => {
    if (newRole === account.role) return;
    const result = await dispatch(
      changeAccountRole({
        accountId: account.id,
        role: newRole,
        previousRole: account.role,
        accountName: account.name,
      })
    );
    if (changeAccountRole.fulfilled.match(result)) {
      toast.success(`${account.name}'s role updated to ${ROLE_LABELS[newRole]}.`);
    } else {
      toast.error((result.payload as string) ?? 'Failed to update role.');
    }
  };

  const startEditingPhone = (account: StoredAccount) => {
    setEditingPhoneId(account.id);
    setPhoneDraft(account.phone);
  };

  const cancelEditingPhone = () => {
    setEditingPhoneId(null);
    setPhoneDraft('');
  };

  const savePhone = async (account: StoredAccount) => {
    if (!/^[0-9]{10}$/.test(phoneDraft.trim())) {
      toast.error('Enter a valid 10-digit mobile number.');
      return;
    }
    const result = await dispatch(
      changeAccountPhone({ accountId: account.id, phone: phoneDraft.trim(), accountName: account.name })
    );
    if (changeAccountPhone.fulfilled.match(result)) {
      toast.success(`${account.name}'s mobile number was updated.`);
      cancelEditingPhone();
    } else {
      toast.error((result.payload as string) ?? 'Failed to update mobile number.');
    }
  };

  const handleRemove = async () => {
    if (!removeTarget) return;
    setIsRemoving(true);
    const result = await dispatch(
      removeAccount({ accountId: removeTarget.id, accountName: removeTarget.name })
    );
    setIsRemoving(false);
    if (removeAccount.fulfilled.match(result)) {
      toast.success(`${removeTarget.name}'s account was removed.`);
      setRemoveTarget(null);
    } else {
      toast.error((result.payload as string) ?? 'Failed to remove account.');
    }
  };

  const columns: TableColumn<StoredAccount>[] = [
    { key: 'name', header: 'Name' },
    { key: 'email', header: 'Email' },
    {
      key: 'phone',
      header: 'Mobile (OTP login)',
      render: (account) => {
        if (editingPhoneId === account.id) {
          return (
            <div className="flex items-center gap-1.5">
              <input
                type="tel"
                className="field-input w-32 py-1"
                value={phoneDraft}
                onChange={(e) => setPhoneDraft(e.target.value)}
                placeholder="10-digit number"
                autoFocus
              />
              <button
                type="button"
                className="rounded p-1 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/30"
                onClick={() => savePhone(account)}
                title="Save"
              >
                <Check size={15} />
              </button>
              <button
                type="button"
                className="rounded p-1 text-navy-400 hover:bg-navy-50 dark:hover:bg-navy-800"
                onClick={cancelEditingPhone}
                title="Cancel"
              >
                <X size={15} />
              </button>
            </div>
          );
        }
        return (
          <div className="flex items-center gap-1.5">
            <span className="font-mono">{account.phone || '—'}</span>
            <button
              type="button"
              className="rounded p-1 text-navy-400 hover:bg-navy-50 dark:hover:bg-navy-800"
              onClick={() => startEditingPhone(account)}
              title="Edit mobile number"
            >
              <Pencil size={13} />
            </button>
          </div>
        );
      },
    },
    {
      key: 'role',
      header: 'Role',
      render: (account) => (
        <span className={`badge ${ROLE_BADGE_STYLES[account.role]}`}>
          {ROLE_LABELS[account.role]}
        </span>
      ),
    },
    {
      key: 'changeRole',
      header: 'Change Role',
      render: (account) => {
        const isSelf = account.id === currentUser.id;

        if (isSelf) {
          return <span className="text-xs text-navy-400">You can't change your own role</span>;
        }

        const canActOnTarget = permissions.canAssignRole(currentUser.role, account.role);

        return (
          <select
            className="field-input w-auto py-1"
            value={account.role}
            disabled={!canActOnTarget}
            onChange={(e) => handleRoleChange(account, e.target.value as UserRole)}
          >
            {STAFF_ROLES.map((role) => (
              <option
                key={role}
                value={role}
                disabled={!permissions.canAssignRole(currentUser.role, role)}
              >
                {ROLE_LABELS[role]}
              </option>
            ))}
          </select>
        );
      },
    },
    {
      key: 'actions',
      header: 'Actions',
      className: 'text-right',
      render: (account) => {
        const isSelf = account.id === currentUser.id;
        const canRemove = !isSelf && permissions.canAssignRole(currentUser.role, account.role);
        return (
          <div className="flex justify-end">
            <button
              type="button"
              className="rounded-lg p-1.5 text-red-500 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-30 dark:hover:bg-red-900/30"
              title={isSelf ? "You can't remove your own account" : 'Remove account'}
              disabled={!canRemove}
              onClick={() => setRemoveTarget(account)}
            >
              <Trash2 size={16} />
            </button>
          </div>
        );
      },
    },
  ];

  if (status === 'loading' && accounts.length === 0) {
    return <Spinner label="Loading accounts…" fullHeight />;
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold text-navy-900 dark:text-white">
          <ShieldCheck size={22} /> User Management
        </h1>
        <p className="mt-1 text-sm text-navy-500 dark:text-navy-300">
          Manage staff accounts, roles, and mobile numbers used for OTP login. Only an
          NMR Chief Officer can grant or revoke the Chief Officer role itself.
        </p>
      </div>

      <div className="card">
        <Table columns={columns} data={accounts} getRowId={(acc) => acc.id} />
      </div>

      <ConfirmDialog
        isOpen={!!removeTarget}
        title="Remove staff account"
        message={`Are you sure you want to remove "${removeTarget?.name}"? They will lose all access immediately.`}
        confirmLabel="Remove"
        tone="danger"
        isLoading={isRemoving}
        onConfirm={handleRemove}
        onCancel={() => setRemoveTarget(null)}
      />
    </div>
  );
}
