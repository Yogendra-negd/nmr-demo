import { configureStore } from '@reduxjs/toolkit';
import doctorReducer from './slices/doctorSlice';
import authReducer from './slices/authSlice';
import themeReducer from './slices/themeSlice';
import auditReducer from './slices/auditSlice';
import accountReducer from './slices/accountSlice';

export const store = configureStore({
  reducer: {
    doctors: doctorReducer,
    auth: authReducer,
    theme: themeReducer,
    audit: auditReducer,
    accounts: accountReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
