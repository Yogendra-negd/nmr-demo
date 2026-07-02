import { createSlice } from '@reduxjs/toolkit';
import { storage, STORAGE_KEYS } from '../../utils/storage';
import type { RootState } from '../store';

export type ThemeMode = 'light' | 'dark';

interface ThemeState {
  mode: ThemeMode;
}

const getInitialMode = (): ThemeMode => {
  const stored = storage.get<ThemeMode | null>(STORAGE_KEYS.THEME, null);
  if (stored === 'light' || stored === 'dark') return stored;
  // Fall back to the user's OS preference on first visit.
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
};

const initialState: ThemeState = {
  mode: getInitialMode(),
};

const themeSlice = createSlice({
  name: 'theme',
  initialState,
  reducers: {
    toggleTheme(state) {
      state.mode = state.mode === 'light' ? 'dark' : 'light';
      storage.set(STORAGE_KEYS.THEME, state.mode);
    },
    setTheme(state, action: { payload: ThemeMode }) {
      state.mode = action.payload;
      storage.set(STORAGE_KEYS.THEME, state.mode);
    },
  },
});

export const { toggleTheme, setTheme } = themeSlice.actions;
export default themeSlice.reducer;

export const selectThemeMode = (state: RootState): ThemeMode => state.theme.mode;
