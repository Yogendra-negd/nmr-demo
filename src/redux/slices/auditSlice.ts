import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit';
import type { AuditLogEntry } from '../../types/audit.types';
import { auditService } from '../../services/auditService';
import type { RootState } from '../store';

interface AuditState {
  entries: AuditLogEntry[];
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
}

const initialState: AuditState = {
  entries: [],
  status: 'idle',
};

/** Reload audit log entries from storage (call after any logged mutation). */
export const fetchAuditLogs = createAsyncThunk<AuditLogEntry[]>('audit/fetchAll', async () => {
  return auditService.getAll();
});

const auditSlice = createSlice({
  name: 'audit',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchAuditLogs.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchAuditLogs.fulfilled, (state, action: PayloadAction<AuditLogEntry[]>) => {
        state.status = 'succeeded';
        state.entries = action.payload;
      })
      .addCase(fetchAuditLogs.rejected, (state) => {
        state.status = 'failed';
      });
  },
});

export default auditSlice.reducer;

export const selectAuditEntries = (state: RootState): AuditLogEntry[] => state.audit.entries;
export const selectRecentAuditEntries = (limit: number) => (state: RootState) =>
  state.audit.entries.slice(0, limit);
