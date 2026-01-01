/**
 * @format
 */

import { configureStore, Store } from '@reduxjs/toolkit';
import { IAuthState, IUser } from '@/features/auth/slice/authSlice';
import { RootState, rootReducer } from '@/core/store/store';

/**
 * Mock Redux Store Factory
 *
 * Creates a Redux store with mock state for testing.
 * Use this when you need a store instance but don't need full renderWithRedux wrapper.
 *
 * @example
 * const mockStore = createMockStore({
 *   user: { id: '123', name: 'Test' } as IUser,
 *   isAuthenticated: true
 * });
 */
export function createMockStore(
  overrides?: Partial<IAuthState>
): Store<RootState> {
  const defaultAuthState: IAuthState = {
    user: null,
    token: null,
    isAuthenticated: false,
    isLoading: false,
    error: null,
    deviceRegistered: false,
    biometricEnabled: false,
    deviceId: null,
  };

  const authState = overrides
    ? { ...defaultAuthState, ...overrides }
    : defaultAuthState;

  const preloadedState: RootState = {
    auth: authState,
  };

  return configureStore({
    reducer: rootReducer,
    preloadedState,
  });
}

/**
 * Helper to create mock user object
 */
export function createMockUser(overrides?: Partial<IUser>): IUser {
  const defaultUser: IUser = {
    id: 'mock-user-123',
    name: 'Mock Driver',
    email: 'mock@wazn.ma',
    role: 'driver',
  };

  return overrides ? { ...defaultUser, ...overrides } : defaultUser;
}

/**
 * Helper to create authenticated store state
 */
export function createAuthenticatedStore(overrides?: Partial<IAuthState>): Store<RootState> {
  return createMockStore({
    user: createMockUser(),
    isAuthenticated: true,
    token: 'mock-jwt-token',
    ...overrides,
  });
}
