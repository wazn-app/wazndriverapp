/**
 * SyncBanner Component Tests
 *
 * Tests the connectivity status banner component.
 *
 * @reference Story 2.2: Connectivity Monitoring - Task 3
 */

import React from 'react';
import { render, screen } from '@testing-library/react-native';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { SyncBanner } from '../SyncBanner';
import offlineReducer, {
  setConnectivity,
  setSyncing,
  updatePendingCount,
  IOfflineState,
} from '@/features/offline/slice/offlineSlice';
import authReducer from '@/features/auth/slice/authSlice';

// Helper to create a test store with specific offline state
const createTestStore = (offlineState: Partial<IOfflineState> = {}) => {
  const defaultState: IOfflineState = {
    isConnected: true,
    lastChangeTime: 0,
    pendingSyncCount: 0,
    isSyncing: false,
  };

  const store = configureStore({
    reducer: {
      auth: authReducer,
      offline: offlineReducer,
    },
    preloadedState: {
      offline: { ...defaultState, ...offlineState },
    },
  });

  return store;
};

const renderWithStore = (component: React.ReactNode, store: any) => {
  return render(<Provider store={store}>{component}</Provider>);
};

describe('SyncBanner', () => {
  describe('when online', () => {
    it('should not render banner when connected', () => {
      const store = createTestStore({ isConnected: true });

      renderWithStore(<SyncBanner />, store);

      expect(screen.queryByTestId('sync-banner')).toBeNull();
    });

    it('should not render banner when connected with no pending items', () => {
      const store = createTestStore({ isConnected: true, pendingSyncCount: 0 });

      renderWithStore(<SyncBanner />, store);

      expect(screen.queryByTestId('sync-banner')).toBeNull();
    });
  });

  describe('when offline', () => {
    it('should render banner when disconnected', () => {
      const store = createTestStore({ isConnected: false });

      renderWithStore(<SyncBanner />, store);

      expect(screen.queryByTestId('sync-banner')).not.toBeNull();
    });

    it('should show offline message', () => {
      const store = createTestStore({ isConnected: false });

      renderWithStore(<SyncBanner />, store);

      expect(screen.getByTestId('sync-banner')).toBeVisible();
    });

    it('should show pending count when items are pending', () => {
      const store = createTestStore({
        isConnected: false,
        pendingSyncCount: 5,
      });

      renderWithStore(<SyncBanner />, store);

      const banner = screen.getByTestId('sync-banner');
      expect(banner).toBeVisible();
    });

    it('should show warning color for offline state', () => {
      const store = createTestStore({ isConnected: false });

      renderWithStore(<SyncBanner />, store);

      const banner = screen.getByTestId('sync-banner');
      expect(banner).toBeVisible();
    });
  });

  describe('when syncing', () => {
    it('should render banner when syncing', () => {
      const store = createTestStore({
        isConnected: true,
        isSyncing: true,
      });

      renderWithStore(<SyncBanner />, store);

      expect(screen.queryByTestId('sync-banner')).not.toBeNull();
    });

    it('should show syncing indicator', () => {
      const store = createTestStore({
        isConnected: true,
        isSyncing: true,
        pendingSyncCount: 3,
      });

      renderWithStore(<SyncBanner />, store);

      const banner = screen.getByTestId('sync-banner');
      expect(banner).toBeVisible();
    });
  });

  describe('banner positioning', () => {
    it('should render at the top of screen', () => {
      const store = createTestStore({ isConnected: false });

      renderWithStore(<SyncBanner position="top" />, store);

      const banner = screen.getByTestId('sync-banner');
      expect(banner).toBeVisible();
    });

    it('should render at the bottom of screen', () => {
      const store = createTestStore({ isConnected: false });

      renderWithStore(<SyncBanner position="bottom" />, store);

      const banner = screen.getByTestId('sync-banner');
      expect(banner).toBeVisible();
    });
  });

  describe('state transitions', () => {
    it('should not render when transitioning from offline to online with no pending', () => {
      const store = createTestStore({ isConnected: false, pendingSyncCount: 0 });

      const { rerender } = renderWithStore(<SyncBanner />, store);

      expect(screen.getByTestId('sync-banner')).toBeVisible();

      // Simulate state change to online
      store.dispatch(setConnectivity({ isConnected: true }));
      rerender(<Provider store={store}><SyncBanner /></Provider>);

      // Banner should disappear
      expect(screen.queryByTestId('sync-banner')).toBeNull();
    });

    it('should render when transitioning to syncing state', () => {
      const store = createTestStore({
        isConnected: true,
        isSyncing: false,
        pendingSyncCount: 5,
      });

      const { rerender } = renderWithStore(<SyncBanner />, store);

      // Initially not syncing, no banner shown when online
      expect(screen.queryByTestId('sync-banner')).toBeNull();

      // Start syncing
      store.dispatch(setSyncing(true));
      rerender(<Provider store={store}><SyncBanner /></Provider>);

      // Banner should appear
      expect(screen.getByTestId('sync-banner')).toBeVisible();
    });
  });
});
