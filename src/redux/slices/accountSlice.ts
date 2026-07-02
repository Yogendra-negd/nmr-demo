import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit';
import type { StoredAccount } from '../../types/account.types';
import type { UserRole } from '../../types/auth.types';
import { accountService } from '../../services/accountService';
import { auditService } from '../../services/auditService';
import type { RootState } from '../store';

interface AccountState {
  items: StoredAccount[];
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  mutationStatus: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
}

const initialState: AccountState = {
  items: [],
  status: 'idle',
  mutationStatus: 'idle',
  error: null,
};

const currentUserName = (state: RootState): string =>
  state.auth.user?.name ?? state.auth.user?.email ?? 'Unknown user';

export const fetchAccounts = createAsyncThunk<StoredAccount[]>('accounts/fetchAll', async () => {
  return accountService.getAll();
});

export const changeAccountRole = createAsyncThunk<
  StoredAccount,
  { accountId: string; role: UserRole; previousRole: UserRole; accountName: string },
  { state: RootState }
>('accounts/changeRole', async ({ accountId, role, previousRole, accountName }, { getState, rejectWithValue }) => {
  try {
    const updated = await accountService.updateRole(accountId, role);
    auditService.log({
      action: 'UPDATE',
      entity: 'Account',
      entityId: accountId,
      description: `Changed role for "${accountName}" from ${previousRole} to ${role}`,
      performedBy: currentUserName(getState()),
    });
    return updated;
  } catch (err) {
    return rejectWithValue(err instanceof Error ? err.message : 'Failed to update role.');
  }
});

export const changeAccountPhone = createAsyncThunk<
  StoredAccount,
  { accountId: string; phone: string; accountName: string },
  { state: RootState }
>('accounts/changePhone', async ({ accountId, phone, accountName }, { getState, rejectWithValue }) => {
  try {
    const updated = await accountService.updatePhone(accountId, phone);
    auditService.log({
      action: 'UPDATE',
      entity: 'Account',
      entityId: accountId,
      description: `Updated mobile number for "${accountName}"`,
      performedBy: currentUserName(getState()),
    });
    return updated;
  } catch (err) {
    return rejectWithValue(err instanceof Error ? err.message : 'Failed to update mobile number.');
  }
});

export const removeAccount = createAsyncThunk<
  string,
  { accountId: string; accountName: string },
  { state: RootState }
>('accounts/remove', async ({ accountId, accountName }, { getState, rejectWithValue }) => {
  try {
    await accountService.remove(accountId);
    auditService.log({
      action: 'DELETE',
      entity: 'Account',
      entityId: accountId,
      description: `Removed staff account "${accountName}"`,
      performedBy: currentUserName(getState()),
    });
    return accountId;
  } catch (err) {
    return rejectWithValue(err instanceof Error ? err.message : 'Failed to remove account.');
  }
});

/**
 * Approve a pending `User` account request (stage 1). This only flips
 * `accountStatus` — it does NOT create or approve a Doctor profile. The
 * doctor still needs to log in and complete their profile afterward,
 * which is reviewed separately in the Approval Queue (stage 2).
 */
export const approveAccountRequest = createAsyncThunk<
  StoredAccount,
  StoredAccount,
  { state: RootState }
>('accounts/approveRequest', async (account, { getState, rejectWithValue }) => {
  try {
    const updated = await accountService.setAccountStatus(account.id, 'Approved');
    auditService.log({
      action: 'UPDATE',
      entity: 'Account Request',
      entityId: account.id,
      description: `Approved account request for "${account.name}" (${account.email})`,
      performedBy: currentUserName(getState()),
    });
    return updated;
  } catch (err) {
    return rejectWithValue(err instanceof Error ? err.message : 'Failed to approve account request.');
  }
});

/** Reject a pending `User` account request (stage 1) with a reason. */
export const rejectAccountRequest = createAsyncThunk<
  StoredAccount,
  { account: StoredAccount; reason: string },
  { state: RootState }
>('accounts/rejectRequest', async ({ account, reason }, { getState, rejectWithValue }) => {
  try {
    const updated = await accountService.setAccountStatus(account.id, 'Rejected', reason);
    auditService.log({
      action: 'UPDATE',
      entity: 'Account Request',
      entityId: account.id,
      description: `Rejected account request for "${account.name}" (${account.email}) — ${reason}`,
      performedBy: currentUserName(getState()),
    });
    return updated;
  } catch (err) {
    return rejectWithValue(err instanceof Error ? err.message : 'Failed to reject account request.');
  }
});

const accountSlice = createSlice({
  name: 'accounts',
  initialState,
  reducers: {
    clearAccountMutationError(state) {
      state.error = null;
      state.mutationStatus = 'idle';
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAccounts.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchAccounts.fulfilled, (state, action: PayloadAction<StoredAccount[]>) => {
        state.status = 'succeeded';
        state.items = action.payload;
      })
      .addCase(fetchAccounts.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message ?? 'Failed to load accounts.';
      })
      .addCase(changeAccountRole.pending, (state) => {
        state.mutationStatus = 'loading';
        state.error = null;
      })
      .addCase(changeAccountRole.fulfilled, (state, action: PayloadAction<StoredAccount>) => {
        state.mutationStatus = 'succeeded';
        const index = state.items.findIndex((acc) => acc.id === action.payload.id);
        if (index !== -1) state.items[index] = action.payload;
      })
      .addCase(changeAccountRole.rejected, (state, action) => {
        state.mutationStatus = 'failed';
        state.error = (action.payload as string) ?? 'Failed to update role.';
      })
      .addCase(changeAccountPhone.pending, (state) => {
        state.mutationStatus = 'loading';
        state.error = null;
      })
      .addCase(changeAccountPhone.fulfilled, (state, action: PayloadAction<StoredAccount>) => {
        state.mutationStatus = 'succeeded';
        const index = state.items.findIndex((acc) => acc.id === action.payload.id);
        if (index !== -1) state.items[index] = action.payload;
      })
      .addCase(changeAccountPhone.rejected, (state, action) => {
        state.mutationStatus = 'failed';
        state.error = (action.payload as string) ?? 'Failed to update mobile number.';
      })
      .addCase(removeAccount.pending, (state) => {
        state.mutationStatus = 'loading';
        state.error = null;
      })
      .addCase(removeAccount.fulfilled, (state, action: PayloadAction<string>) => {
        state.mutationStatus = 'succeeded';
        state.items = state.items.filter((acc) => acc.id !== action.payload);
      })
      .addCase(removeAccount.rejected, (state, action) => {
        state.mutationStatus = 'failed';
        state.error = (action.payload as string) ?? 'Failed to remove account.';
      })
      .addCase(approveAccountRequest.pending, (state) => {
        state.mutationStatus = 'loading';
        state.error = null;
      })
      .addCase(approveAccountRequest.fulfilled, (state, action: PayloadAction<StoredAccount>) => {
        state.mutationStatus = 'succeeded';
        const index = state.items.findIndex((acc) => acc.id === action.payload.id);
        if (index !== -1) state.items[index] = action.payload;
      })
      .addCase(approveAccountRequest.rejected, (state, action) => {
        state.mutationStatus = 'failed';
        state.error = (action.payload as string) ?? 'Failed to approve account request.';
      })
      .addCase(rejectAccountRequest.pending, (state) => {
        state.mutationStatus = 'loading';
        state.error = null;
      })
      .addCase(rejectAccountRequest.fulfilled, (state, action: PayloadAction<StoredAccount>) => {
        state.mutationStatus = 'succeeded';
        const index = state.items.findIndex((acc) => acc.id === action.payload.id);
        if (index !== -1) state.items[index] = action.payload;
      })
      .addCase(rejectAccountRequest.rejected, (state, action) => {
        state.mutationStatus = 'failed';
        state.error = (action.payload as string) ?? 'Failed to reject account request.';
      });
  },
});

export const { clearAccountMutationError } = accountSlice.actions;
export default accountSlice.reducer;

// ---- Selectors ----
export const selectAllAccounts = (state: RootState): StoredAccount[] => state.accounts.items;
export const selectAccountsStatus = (state: RootState) => state.accounts.status;
export const selectAccountsMutationStatus = (state: RootState) => state.accounts.mutationStatus;
export const selectStaffAccounts = (state: RootState): StoredAccount[] =>
  state.accounts.items.filter((acc) => acc.role !== 'User');
/** `User` accounts still awaiting stage-1 (account-level) admin review. */
export const selectPendingAccountRequests = (state: RootState): StoredAccount[] =>
  state.accounts.items.filter((acc) => acc.role === 'User' && acc.accountStatus === 'PendingApproval');
