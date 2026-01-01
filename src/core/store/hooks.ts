/**
 * Redux Typed Hooks
 *
 * Provides typed versions of useDispatch and useSelector
 * that are pre-configured with our store types.
 */

import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from './store';

/**
 * Typed useAppDispatch hook
 */
export const useAppDispatch = () => useDispatch<AppDispatch>();

/**
 * Typed useAppSelector hook
 */
export const useAppSelector = <T>(selector: (state: RootState) => T): T =>
  useSelector(selector);
