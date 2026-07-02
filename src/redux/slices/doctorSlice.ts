import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit';
import type { Doctor, DoctorFormValues, DoctorApplicationValues } from '../../types/doctor.types';
import { doctorService } from '../../services/doctorService';
import { accountService } from '../../services/accountService';
import { auditService } from '../../services/auditService';
import type { RootState } from '../store';

interface DoctorState {
  items: Doctor[];
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  mutationStatus: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
}

const initialState: DoctorState = {
  items: [],
  status: 'idle',
  mutationStatus: 'idle',
  error: null,
};

/** Helper to resolve the "performed by" name for audit logs from the auth slice. */
const currentUserName = (state: RootState): string =>
  state.auth.user?.name ?? state.auth.user?.email ?? 'Unknown user';

export const fetchDoctors = createAsyncThunk<Doctor[]>('doctors/fetchAll', async () => {
  return doctorService.getAll();
});

export const addDoctor = createAsyncThunk<Doctor, DoctorFormValues, { state: RootState }>(
  'doctors/add',
  async (values, { getState, rejectWithValue }) => {
    try {
      const created = await doctorService.create(values);
      auditService.log({
        action: 'CREATE',
        entity: 'Doctor',
        entityId: created.id,
        description: `Registered new doctor "${created.name}" (${created.registrationNumber})`,
        performedBy: currentUserName(getState()),
      });
      return created;
    } catch (err) {
      return rejectWithValue(err instanceof Error ? err.message : 'Failed to add doctor.');
    }
  }
);

/** Self-registration: a `User` account submits their own doctor application. */
export const submitDoctorApplication = createAsyncThunk<
  Doctor,
  DoctorApplicationValues,
  { state: RootState }
>('doctors/submitApplication', async (values, { getState, rejectWithValue }) => {
  try {
    const accountId = getState().auth.user?.id;
    if (!accountId) throw new Error('You must be signed in to submit an application.');

    const created = await doctorService.submitApplication(values, accountId);
    await accountService.linkDoctorApplication(accountId, created.id);

    auditService.log({
      action: 'CREATE',
      entity: 'Doctor Application',
      entityId: created.id,
      description: `Submitted self-registration application "${created.name}" (${created.registrationNumber})`,
      performedBy: currentUserName(getState()),
    });
    return created;
  } catch (err) {
    return rejectWithValue(
      err instanceof Error ? err.message : 'Failed to submit application.'
    );
  }
});

export const updateDoctor = createAsyncThunk<
  Doctor,
  { id: string; values: DoctorFormValues },
  { state: RootState }
>('doctors/update', async ({ id, values }, { getState, rejectWithValue }) => {
  try {
    const updated = await doctorService.update(id, values);
    auditService.log({
      action: 'UPDATE',
      entity: 'Doctor',
      entityId: updated.id,
      description: `Updated details for doctor "${updated.name}" (${updated.registrationNumber})`,
      performedBy: currentUserName(getState()),
    });
    return updated;
  } catch (err) {
    return rejectWithValue(err instanceof Error ? err.message : 'Failed to update doctor.');
  }
});

/** Approve a pending application. Also flips the linked account to Approved, if any. */
export const approveDoctor = createAsyncThunk<Doctor, Doctor, { state: RootState }>(
  'doctors/approve',
  async (doctor, { getState, rejectWithValue }) => {
    try {
      const reviewer = currentUserName(getState());
      const approved = await doctorService.approve(doctor.id, reviewer);
      if (doctor.accountId) {
        await accountService.setAccountStatus(doctor.accountId, 'Approved');
      }
      auditService.log({
        action: 'UPDATE',
        entity: 'Doctor Application',
        entityId: approved.id,
        description: `Approved application for "${approved.name}" (${approved.registrationNumber})`,
        performedBy: reviewer,
      });
      return approved;
    } catch (err) {
      return rejectWithValue(err instanceof Error ? err.message : 'Failed to approve application.');
    }
  }
);

/** Reject a pending application with a reason. Also flips the linked account to Rejected. */
export const rejectDoctor = createAsyncThunk<
  Doctor,
  { doctor: Doctor; reason: string },
  { state: RootState }
>('doctors/reject', async ({ doctor, reason }, { getState, rejectWithValue }) => {
  try {
    const reviewer = currentUserName(getState());
    const rejected = await doctorService.reject(doctor.id, reviewer, reason);
    if (doctor.accountId) {
      await accountService.setAccountStatus(doctor.accountId, 'Rejected', reason);
    }
    auditService.log({
      action: 'UPDATE',
      entity: 'Doctor Application',
      entityId: rejected.id,
      description: `Rejected application for "${rejected.name}" (${rejected.registrationNumber}) — ${reason}`,
      performedBy: reviewer,
    });
    return rejected;
  } catch (err) {
    return rejectWithValue(err instanceof Error ? err.message : 'Failed to reject application.');
  }
});

export const deleteDoctor = createAsyncThunk<string, Doctor, { state: RootState }>(
  'doctors/delete',
  async (doctor, { getState, rejectWithValue }) => {
    try {
      await doctorService.remove(doctor.id);
      auditService.log({
        action: 'DELETE',
        entity: 'Doctor',
        entityId: doctor.id,
        description: `Deleted doctor "${doctor.name}" (${doctor.registrationNumber})`,
        performedBy: currentUserName(getState()),
      });
      return doctor.id;
    } catch (err) {
      return rejectWithValue(err instanceof Error ? err.message : 'Failed to delete doctor.');
    }
  }
);

const doctorSlice = createSlice({
  name: 'doctors',
  initialState,
  reducers: {
    clearMutationError(state) {
      state.error = null;
      state.mutationStatus = 'idle';
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch all
      .addCase(fetchDoctors.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchDoctors.fulfilled, (state, action: PayloadAction<Doctor[]>) => {
        state.status = 'succeeded';
        state.items = action.payload;
      })
      .addCase(fetchDoctors.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message ?? 'Failed to load doctors.';
      })
      // Add
      .addCase(addDoctor.pending, (state) => {
        state.mutationStatus = 'loading';
        state.error = null;
      })
      .addCase(addDoctor.fulfilled, (state, action: PayloadAction<Doctor>) => {
        state.mutationStatus = 'succeeded';
        state.items.unshift(action.payload);
      })
      .addCase(addDoctor.rejected, (state, action) => {
        state.mutationStatus = 'failed';
        state.error = (action.payload as string) ?? 'Failed to add doctor.';
      })
      // Submit application (self-registration)
      .addCase(submitDoctorApplication.pending, (state) => {
        state.mutationStatus = 'loading';
        state.error = null;
      })
      .addCase(submitDoctorApplication.fulfilled, (state, action: PayloadAction<Doctor>) => {
        state.mutationStatus = 'succeeded';
        state.items.unshift(action.payload);
      })
      .addCase(submitDoctorApplication.rejected, (state, action) => {
        state.mutationStatus = 'failed';
        state.error = (action.payload as string) ?? 'Failed to submit application.';
      })
      // Update
      .addCase(updateDoctor.pending, (state) => {
        state.mutationStatus = 'loading';
        state.error = null;
      })
      .addCase(updateDoctor.fulfilled, (state, action: PayloadAction<Doctor>) => {
        state.mutationStatus = 'succeeded';
        const index = state.items.findIndex((doc) => doc.id === action.payload.id);
        if (index !== -1) state.items[index] = action.payload;
      })
      .addCase(updateDoctor.rejected, (state, action) => {
        state.mutationStatus = 'failed';
        state.error = (action.payload as string) ?? 'Failed to update doctor.';
      })
      // Approve
      .addCase(approveDoctor.pending, (state) => {
        state.mutationStatus = 'loading';
        state.error = null;
      })
      .addCase(approveDoctor.fulfilled, (state, action: PayloadAction<Doctor>) => {
        state.mutationStatus = 'succeeded';
        const index = state.items.findIndex((doc) => doc.id === action.payload.id);
        if (index !== -1) state.items[index] = action.payload;
      })
      .addCase(approveDoctor.rejected, (state, action) => {
        state.mutationStatus = 'failed';
        state.error = (action.payload as string) ?? 'Failed to approve application.';
      })
      // Reject
      .addCase(rejectDoctor.pending, (state) => {
        state.mutationStatus = 'loading';
        state.error = null;
      })
      .addCase(rejectDoctor.fulfilled, (state, action: PayloadAction<Doctor>) => {
        state.mutationStatus = 'succeeded';
        const index = state.items.findIndex((doc) => doc.id === action.payload.id);
        if (index !== -1) state.items[index] = action.payload;
      })
      .addCase(rejectDoctor.rejected, (state, action) => {
        state.mutationStatus = 'failed';
        state.error = (action.payload as string) ?? 'Failed to reject application.';
      })
      // Delete
      .addCase(deleteDoctor.pending, (state) => {
        state.mutationStatus = 'loading';
        state.error = null;
      })
      .addCase(deleteDoctor.fulfilled, (state, action: PayloadAction<string>) => {
        state.mutationStatus = 'succeeded';
        state.items = state.items.filter((doc) => doc.id !== action.payload);
      })
      .addCase(deleteDoctor.rejected, (state, action) => {
        state.mutationStatus = 'failed';
        state.error = (action.payload as string) ?? 'Failed to delete doctor.';
      });
  },
});

export const { clearMutationError } = doctorSlice.actions;
export default doctorSlice.reducer;

// ---- Selectors ----
export const selectAllDoctors = (state: RootState): Doctor[] => state.doctors.items;
export const selectDoctorsStatus = (state: RootState) => state.doctors.status;
export const selectDoctorsMutationStatus = (state: RootState) => state.doctors.mutationStatus;
export const selectDoctorsError = (state: RootState) => state.doctors.error;
export const selectDoctorById = (id: string) => (state: RootState) =>
  state.doctors.items.find((doc) => doc.id === id);
export const selectPendingApplications = (state: RootState): Doctor[] =>
  state.doctors.items.filter((doc) => doc.approvalStatus === 'PendingApproval');
export const selectDoctorByAccountId = (accountId: string) => (state: RootState) =>
  state.doctors.items.find((doc) => doc.accountId === accountId);
