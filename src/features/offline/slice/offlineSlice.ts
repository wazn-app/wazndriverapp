/**
 * Offline Slice
 *
 * Redux slice for connectivity and offline state management.
 * Tracks network status, pending sync counts, and sync progress.
 *
 * @reference Story 2.2: Connectivity Monitoring - Task 2
 */

import { createSlice, PayloadAction } from '@reduxjs/toolkit';

/**
 * Sync error interface
 */
export interface SyncError {
  message: string;
  timestamp: number;
  failedCount: number;
}

/**
 * Offline state interface
 *
 * @property isConnected - Current network connectivity status
 * @property lastChangeTime - Unix timestamp of last connectivity change
 * @property pendingSyncCount - Number of items pending sync
 * @property isSyncing - Whether sync is currently in progress
 * @property syncError - Last sync error (if any)
 */
export interface IOfflineState {
  isConnected: boolean;
  lastChangeTime: number;
  pendingSyncCount: number;
  isSyncing: boolean;
  syncError: SyncError | null;
}

/**
 * Initial state - assumes connected on app launch
 * Connectivity will be checked immediately on app start
 */
const initialState: IOfflineState = {
  isConnected: true, // Optimistic default, updated by ConnectivityMonitor
  lastChangeTime: 0,
  pendingSyncCount: 0,
  isSyncing: false,
  syncError: null,
};

/**
 * Redux slice for offline/connectivity state
 */
const offlineSlice = createSlice({
  name: 'offline',
  initialState,
  reducers: {
    /**
     * Update connectivity status
     * Called when network state changes
     *
     * @param state - Current state
     * @param action - Payload with isConnected boolean
     */
    setConnectivity: (state, action: PayloadAction<{ isConnected: boolean }>) => {
      state.isConnected = action.payload.isConnected;
      state.lastChangeTime = Math.floor(Date.now() / 1000);
    },

    /**
     * Update syncing state
     * Called when sync operation starts or completes
     *
     * @param state - Current state
     * @param action - Payload with isSyncing boolean
     */
    setSyncing: (state, action: PayloadAction<boolean>) => {
      state.isSyncing = action.payload;
    },

    /**
     * Update pending sync count
     * Called when items are added/removed from sync queue
     *
     * @param state - Current state
     * @param action - Payload with pending count number
     */
    updatePendingCount: (state, action: PayloadAction<number>) => {
      state.pendingSyncCount = action.payload;
    },

    /**
     * Set sync error when auto-sync fails
     *
     * @param state - Current state
     * @param action - Payload with sync error details
     */
    setSyncError: (state, action: PayloadAction<SyncError>) => {
      state.syncError = action.payload;
    },

    /**
     * Clear sync error (e.g., after user dismisses it)
     *
     * @param state - Current state
     */
    clearSyncError: (state) => {
      state.syncError = null;
    },
  },
});

export const {
  setConnectivity,
  setSyncing,
  updatePendingCount,
  setSyncError,
  clearSyncError,
} = offlineSlice.actions;

export default offlineSlice.reducer;

// ============================================================================
// Selectors
// ============================================================================

import { RootState } from '@/core/store/store';

/**
 * Select current connectivity status
 *
 * @param state - Redux root state
 * @returns true if connected to network
 */
export const selectIsConnected = (state: RootState): boolean =>
  state.offline.isConnected;

/**
 * Select connectivity status for UI display
 *
 * @param state - Redux root state
 * @returns 'online' | 'offline' | 'syncing' status string
 */
export const selectConnectivityStatus = (
  state: RootState
): 'online' | 'offline' | 'syncing' => {
  if (!state.offline.isConnected) {
    return 'offline';
  }
  if (state.offline.isSyncing) {
    return 'syncing';
  }
  return 'online';
};

/**
 * Select pending sync count
 *
 * @param state - Redux root state
 * @returns number of items pending sync
 */
export const selectPendingCount = (state: RootState): number =>
  state.offline.pendingSyncCount;

/**
 * Select last connectivity change time
 *
 * @param state - Redux root state
 * @returns Unix timestamp of last change
 */
export const selectLastChangeTime = (state: RootState): number =>
  state.offline.lastChangeTime;

/**
 * Select whether sync is currently in progress
 *
 * @param state - Redux root state
 * @returns true if sync is running
 */
export const selectIsSyncing = (state: RootState): boolean =>
  state.offline.isSyncing;

/**
 * Select whether there are pending items to sync
 *
 * @param state - Redux root state
 * @returns true if pending count > 0
 */
export const selectHasPending = (state: RootState): boolean =>
  state.offline.pendingSyncCount > 0;

/**
 * Select current sync error
 *
 * @param state - Redux root state
 * @returns sync error object or null
 */
export const selectSyncError = (state: RootState): SyncError | null =>
  state.offline.syncError;
