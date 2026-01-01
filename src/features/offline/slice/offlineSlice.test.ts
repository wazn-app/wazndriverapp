/**
 * Offline Slice Unit Tests
 *
 * Tests the Redux slice for connectivity state management.
 *
 * @reference Story 2.2: Connectivity Monitoring - Task 2
 */

import offlineReducer, {
  setConnectivity,
  setSyncing,
  updatePendingCount,
  setSyncError,
  clearSyncError,
  IOfflineState,
  SyncError,
} from '@/features/offline/slice/offlineSlice';

describe('offlineSlice', () => {
  const initialState: IOfflineState = {
    isConnected: true,
    lastChangeTime: 0,
    pendingSyncCount: 0,
    isSyncing: false,
    syncError: null,
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('initial state', () => {
    it('should return the initial state', () => {
      expect(offlineReducer(undefined, { type: 'unknown' })).toEqual(initialState);
    });

    it('should have isConnected default to true', () => {
      const state = offlineReducer(undefined, { type: 'unknown' });
      expect(state.isConnected).toBe(true);
    });

    it('should have lastChangeTime default to 0', () => {
      const state = offlineReducer(undefined, { type: 'unknown' });
      expect(state.lastChangeTime).toBe(0);
    });

    it('should have pendingSyncCount default to 0', () => {
      const state = offlineReducer(undefined, { type: 'unknown' });
      expect(state.pendingSyncCount).toBe(0);
    });

    it('should have isSyncing default to false', () => {
      const state = offlineReducer(undefined, { type: 'unknown' });
      expect(state.isSyncing).toBe(false);
    });
  });

  describe('setConnectivity', () => {
    it('should update isConnected to true', () => {
      const state = offlineReducer(initialState, setConnectivity({ isConnected: true }));
      expect(state.isConnected).toBe(true);
    });

    it('should update isConnected to false', () => {
      const state = offlineReducer(initialState, setConnectivity({ isConnected: false }));
      expect(state.isConnected).toBe(false);
    });

    it('should update lastChangeTime when connectivity changes', () => {
      const beforeTimestamp = Math.floor(Date.now() / 1000);
      const state = offlineReducer(initialState, setConnectivity({ isConnected: false }));
      const afterTimestamp = Math.floor(Date.now() / 1000);

      expect(state.lastChangeTime).toBeGreaterThanOrEqual(beforeTimestamp);
      expect(state.lastChangeTime).toBeLessThanOrEqual(afterTimestamp);
    });

    it('should preserve other state when connectivity changes', () => {
      const modifiedState: IOfflineState = {
        ...initialState,
        pendingSyncCount: 5,
        isSyncing: true,
      };
      const state = offlineReducer(modifiedState, setConnectivity({ isConnected: false }));

      expect(state.isConnected).toBe(false);
      expect(state.pendingSyncCount).toBe(5);
      expect(state.isSyncing).toBe(true);
    });

    it('should handle transition from online to offline', () => {
      const onlineState: IOfflineState = {
        ...initialState,
        isConnected: true,
      };
      const state = offlineReducer(onlineState, setConnectivity({ isConnected: false }));

      expect(state.isConnected).toBe(false);
      expect(state.lastChangeTime).toBeGreaterThan(0);
    });

    it('should handle transition from offline to online', () => {
      const offlineState: IOfflineState = {
        ...initialState,
        isConnected: false,
      };
      const state = offlineReducer(offlineState, setConnectivity({ isConnected: true }));

      expect(state.isConnected).toBe(true);
      expect(state.lastChangeTime).toBeGreaterThan(0);
    });
  });

  describe('setSyncing', () => {
    it('should set isSyncing to true', () => {
      const state = offlineReducer(initialState, setSyncing(true));
      expect(state.isSyncing).toBe(true);
    });

    it('should set isSyncing to false', () => {
      const syncingState: IOfflineState = {
        ...initialState,
        isSyncing: true,
      };
      const state = offlineReducer(syncingState, setSyncing(false));
      expect(state.isSyncing).toBe(false);
    });

    it('should preserve other state when syncing changes', () => {
      const modifiedState: IOfflineState = {
        ...initialState,
        isConnected: false,
        pendingSyncCount: 3,
      };
      const state = offlineReducer(modifiedState, setSyncing(true));

      expect(state.isSyncing).toBe(true);
      expect(state.isConnected).toBe(false);
      expect(state.pendingSyncCount).toBe(3);
    });
  });

  describe('updatePendingCount', () => {
    it('should update pendingSyncCount to provided value', () => {
      const state = offlineReducer(initialState, updatePendingCount(5));
      expect(state.pendingSyncCount).toBe(5);
    });

    it('should set pendingSyncCount to zero', () => {
      const stateWithPending: IOfflineState = {
        ...initialState,
        pendingSyncCount: 10,
      };
      const state = offlineReducer(stateWithPending, updatePendingCount(0));
      expect(state.pendingSyncCount).toBe(0);
    });

    it('should preserve other state when pending count changes', () => {
      const modifiedState: IOfflineState = {
        ...initialState,
        isConnected: false,
        isSyncing: true,
      };
      const state = offlineReducer(modifiedState, updatePendingCount(7));

      expect(state.pendingSyncCount).toBe(7);
      expect(state.isConnected).toBe(false);
      expect(state.isSyncing).toBe(true);
    });
  });

  describe('state transitions', () => {
    it('should handle offline → syncing → complete transition', () => {
      // Start offline
      let state = offlineReducer(initialState, setConnectivity({ isConnected: false }));
      expect(state.isConnected).toBe(false);

      // Add pending items
      state = offlineReducer(state, updatePendingCount(3));
      expect(state.pendingSyncCount).toBe(3);

      // Go online, start syncing
      state = offlineReducer(state, setConnectivity({ isConnected: true }));
      state = offlineReducer(state, setSyncing(true));
      expect(state.isConnected).toBe(true);
      expect(state.isSyncing).toBe(true);

      // Complete syncing
      state = offlineReducer(state, setSyncing(false));
      state = offlineReducer(state, updatePendingCount(0));
      expect(state.isSyncing).toBe(false);
      expect(state.pendingSyncCount).toBe(0);
    });

    it('should handle online → offline transition with pending items', () => {
      // Start online with no pending
      let state = offlineReducer(initialState, setConnectivity({ isConnected: true }));
      expect(state.isConnected).toBe(true);
      expect(state.pendingSyncCount).toBe(0);

      // Add pending items (simulating offline actions)
      state = offlineReducer(state, updatePendingCount(2));

      // Go offline
      state = offlineReducer(state, setConnectivity({ isConnected: false }));
      expect(state.isConnected).toBe(false);
      expect(state.pendingSyncCount).toBe(2);
    });
  });

  describe('setSyncError', () => {
    it('should set sync error with message and timestamp', () => {
      const error: SyncError = {
        message: 'Sync failed: 2 items',
        timestamp: Math.floor(Date.now() / 1000),
        failedCount: 2,
      };
      const state = offlineReducer(initialState, setSyncError(error));

      expect(state.syncError).toEqual(error);
      expect(state.syncError?.message).toBe('Sync failed: 2 items');
      expect(state.syncError?.failedCount).toBe(2);
    });

    it('should preserve other state when setting error', () => {
      const modifiedState: IOfflineState = {
        ...initialState,
        isConnected: false,
        isSyncing: true,
        pendingSyncCount: 5,
      };
      const error: SyncError = {
        message: 'Network error',
        timestamp: Math.floor(Date.now() / 1000),
        failedCount: 1,
      };
      const state = offlineReducer(modifiedState, setSyncError(error));

      expect(state.syncError).toEqual(error);
      expect(state.isConnected).toBe(false);
      expect(state.isSyncing).toBe(true);
      expect(state.pendingSyncCount).toBe(5);
    });
  });

  describe('clearSyncError', () => {
    it('should clear sync error', () => {
      const errorState: IOfflineState = {
        ...initialState,
        syncError: {
          message: 'Previous error',
          timestamp: Math.floor(Date.now() / 1000),
          failedCount: 1,
        },
      };
      const state = offlineReducer(errorState, clearSyncError());

      expect(state.syncError).toBeNull();
    });

    it('should handle clearing when no error exists', () => {
      const state = offlineReducer(initialState, clearSyncError());
      expect(state.syncError).toBeNull();
    });
  });
});
