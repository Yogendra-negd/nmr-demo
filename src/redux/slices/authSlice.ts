import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit';
import type { AuthUser, LoginCredentials, UserRole } from '../../types/auth.types';
import type { SelfRegistrationCredentials } from '../../types/account.types';
import type { OtpRequestResult } from '../../types/otp.types';
import { authService } from '../../services/authService';
import { auditService } from '../../services/auditService';
import { permissions } from '../../utils/permissions';
import type { RootState } from '../store';

type OtpStage = 'idle' | 'sending' | 'awaitingCode' | 'verifying' | 'error';

interface AuthSliceState {
  user: AuthUser | null;
  status: 'idle' | 'loading' | 'failed';
  error: string | null;
  otp: {
    stage: OtpStage;
    phone: string | null;
    /** Demo-only — the real code, shown in the UI since there's no real SMS gateway. */
    devCode: string | null;
    expiresAt: string | null;
    error: string | null;
  };
}

const initialState: AuthSliceState = {
  user: authService.getCurrentUser(),
  status: 'idle',
  error: null,
  otp: {
    stage: 'idle',
    phone: null,
    devCode: null,
    expiresAt: null,
    error: null,
  },
};

export const login = createAsyncThunk<AuthUser, LoginCredentials, { rejectValue: string }>(
  'auth/login',
  async (credentials, { rejectWithValue }) => {
    try {
      const user = await authService.login(credentials);
      auditService.log({
        action: 'LOGIN',
        entity: 'Session',
        entityId: user.id,
        description: `${user.name} (${user.role}) logged in with password`,
        performedBy: user.name,
      });
      return user;
    } catch (err) {
      return rejectWithValue(err instanceof Error ? err.message : 'Login failed.');
    }
  }
);

/** Step 1 of OTP login — request a code be "sent" to a mobile number. */
export const requestLoginOtp = createAsyncThunk<
  OtpRequestResult,
  string,
  { rejectValue: string }
>('auth/requestLoginOtp', async (phone, { rejectWithValue }) => {
  try {
    return await authService.requestLoginOtp(phone);
  } catch (err) {
    return rejectWithValue(err instanceof Error ? err.message : 'Failed to send OTP.');
  }
});

/** Step 2 of OTP login — verify the code and log in if correct. */
export const verifyLoginOtp = createAsyncThunk<
  AuthUser,
  { phone: string; code: string },
  { rejectValue: string }
>('auth/verifyLoginOtp', async ({ phone, code }, { rejectWithValue }) => {
  try {
    const user = await authService.loginWithOtp(phone, code);
    auditService.log({
      action: 'LOGIN',
      entity: 'Session',
      entityId: user.id,
      description: `${user.name} (${user.role}) logged in via mobile OTP`,
      performedBy: user.name,
    });
    return user;
  } catch (err) {
    return rejectWithValue(err instanceof Error ? err.message : 'OTP verification failed.');
  }
});

export const registerUser = createAsyncThunk<
  AuthUser,
  SelfRegistrationCredentials,
  { rejectValue: string }
>('auth/register', async (values, { rejectWithValue }) => {
  try {
    const user = await authService.register(values);
    auditService.log({
      action: 'CREATE',
      entity: 'Account',
      entityId: user.id,
      description: `${user.name} self-registered and is pending approval`,
      performedBy: user.name,
    });
    return user;
  } catch (err) {
    return rejectWithValue(err instanceof Error ? err.message : 'Registration failed.');
  }
});

/** Re-fetches the current user's account, used after their application is approved/rejected. */
export const refreshSession = createAsyncThunk<AuthUser | null, void, { state: RootState }>(
  'auth/refreshSession',
  async (_, { getState }) => {
    const current = getState().auth.user;
    if (!current) return null;
    return authService.refreshSession(current.id);
  }
);

export const logout = createAsyncThunk<void, void, { state: RootState }>(
  'auth/logout',
  async (_, { getState }) => {
    const user = getState().auth.user;
    await authService.logout();
    if (user) {
      auditService.log({
        action: 'LOGOUT',
        entity: 'Session',
        entityId: user.id,
        description: `${user.name} (${user.role}) logged out`,
        performedBy: user.name,
      });
    }
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearAuthError(state) {
      state.error = null;
    },
    /** Resets the OTP flow back to the phone-entry step (e.g. "use a different number"). */
    resetOtpFlow(state) {
      state.otp = { stage: 'idle', phone: null, devCode: null, expiresAt: null, error: null };
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action: PayloadAction<AuthUser>) => {
        state.status = 'idle';
        state.user = action.payload;
      })
      .addCase(login.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload ?? 'Login failed.';
      })
      // OTP request
      .addCase(requestLoginOtp.pending, (state) => {
        state.otp.stage = 'sending';
        state.otp.error = null;
      })
      .addCase(requestLoginOtp.fulfilled, (state, action: PayloadAction<OtpRequestResult>) => {
        state.otp.stage = 'awaitingCode';
        state.otp.phone = action.payload.phone;
        state.otp.devCode = action.payload.devCode;
        state.otp.expiresAt = action.payload.expiresAt;
      })
      .addCase(requestLoginOtp.rejected, (state, action) => {
        state.otp.stage = 'error';
        state.otp.error = action.payload ?? 'Failed to send OTP.';
      })
      // OTP verify
      .addCase(verifyLoginOtp.pending, (state) => {
        state.otp.stage = 'verifying';
        state.otp.error = null;
      })
      .addCase(verifyLoginOtp.fulfilled, (state, action: PayloadAction<AuthUser>) => {
        state.user = action.payload;
        state.otp = { stage: 'idle', phone: null, devCode: null, expiresAt: null, error: null };
      })
      .addCase(verifyLoginOtp.rejected, (state, action) => {
        state.otp.stage = 'awaitingCode';
        state.otp.error = action.payload ?? 'OTP verification failed.';
      })
      .addCase(registerUser.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action: PayloadAction<AuthUser>) => {
        state.status = 'idle';
        state.user = action.payload;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload ?? 'Registration failed.';
      })
      .addCase(refreshSession.fulfilled, (state, action: PayloadAction<AuthUser | null>) => {
        if (action.payload) state.user = action.payload;
      })
      .addCase(logout.fulfilled, (state) => {
        state.user = null;
        state.status = 'idle';
        state.error = null;
        state.otp = { stage: 'idle', phone: null, devCode: null, expiresAt: null, error: null };
      });
  },
});

export const { clearAuthError, resetOtpFlow } = authSlice.actions;
export default authSlice.reducer;

// ---- Selectors ----
export const selectCurrentUser = (state: RootState): AuthUser | null => state.auth.user;
export const selectIsAuthenticated = (state: RootState): boolean => state.auth.user !== null;
export const selectUserRole = (state: RootState): UserRole | null => state.auth.user?.role ?? null;
export const selectAuthStatus = (state: RootState) => state.auth.status;
export const selectAuthError = (state: RootState) => state.auth.error;
export const selectOtpState = (state: RootState) => state.auth.otp;

/** True once the current user's role grants any staff-level access (Admin or above). */
export const selectIsStaff = (state: RootState): boolean => {
  const role = state.auth.user?.role;
  return role === 'Admin' || role === 'SuperAdmin' || role === 'NMRChiefOfficer';
};

export const selectCanCreateDoctor = (state: RootState): boolean =>
  !!state.auth.user && permissions.canCreateDoctor(state.auth.user.role);
export const selectCanEditDoctor = (state: RootState): boolean =>
  !!state.auth.user && permissions.canEditDoctor(state.auth.user.role);
export const selectCanDeleteDoctor = (state: RootState): boolean =>
  !!state.auth.user && permissions.canDeleteDoctor(state.auth.user.role);
export const selectCanReviewApplications = (state: RootState): boolean =>
  !!state.auth.user && permissions.canReviewApplications(state.auth.user.role);
export const selectCanAccessUserManagement = (state: RootState): boolean =>
  !!state.auth.user && permissions.canAccessUserManagement(state.auth.user.role);
export const selectCanViewAuditLogs = (state: RootState): boolean =>
  !!state.auth.user && permissions.canViewAuditLogs(state.auth.user.role);
export const selectCanExport = (state: RootState): boolean =>
  !!state.auth.user && permissions.canExport(state.auth.user.role);
