import { useDispatch, useSelector, type TypedUseSelectorHook } from 'react-redux';
import type { RootState, AppDispatch } from './store';

/** Typed `useDispatch` — returns thunks-aware dispatch. */
export const useAppDispatch = (): AppDispatch => useDispatch<AppDispatch>();

/** Typed `useSelector` — infers `state` as `RootState`. */
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
