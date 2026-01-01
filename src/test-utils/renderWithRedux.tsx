/**
 * @format
 */

import React, { ReactElement } from 'react';
import { RenderOptions, render } from '@testing-library/react-native';
import { Provider } from 'react-redux';
import { configureStore, Store } from '@reduxjs/toolkit';

// Import root reducer and auth state types
import { RootState, rootReducer } from '@/core/store/store';
import { IAuthState } from '@/features/auth/slice/authSlice';

/**
 * Custom render function that includes Redux Provider
 *
 * @example
 * const { getByText } = renderWithRedux(<LoginScreen />, {
 *   preloadedState: { auth: { isAuthenticated: false } }
 * });
 */
interface CustomRenderOptions extends Omit<RenderOptions, 'wrapper'> {
  preloadedState?: Partial<RootState>;
  store?: Store<RootState>;
}

export function renderWithRedux(
  ui: ReactElement,
  {
    preloadedState = {},
    store = configureStore({
      reducer: rootReducer,
      preloadedState,
    }),
    ...renderOptions
  }: CustomRenderOptions = {}
) {
  function Wrapper({ children }: { children: React.ReactNode }): JSX.Element {
    return <Provider store={store}>{children}</Provider>;
  }

  return {
    store,
    ...render(ui, { wrapper: Wrapper, ...renderOptions }),
  };
}

/**
 * Create a mock Redux store with optional state overrides
 *
 * @example
 * const mockStore = createMockStore({
 *   auth: { isAuthenticated: false, user: null }
 * });
 */
export function createMockStore(overrides?: Partial<RootState>): Store<RootState> {
  const defaultState: RootState = {
    auth: {
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,
      deviceRegistered: false,
      biometricEnabled: false,
      deviceId: null,
    },
  };

  const preloadedState = overrides
    ? { ...defaultState, ...overrides }
    : defaultState;

  return configureStore({
    reducer: rootReducer,
    preloadedState,
  });
}
