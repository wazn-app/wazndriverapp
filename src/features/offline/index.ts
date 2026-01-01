/**
 * Offline feature exports
 */

// Slice
export {
  setConnectivity,
  setSyncing,
  updatePendingCount,
  selectIsConnected,
  selectConnectivityStatus,
  selectPendingCount,
  selectLastChangeTime,
  selectIsSyncing,
  selectHasPending,
} from './slice/offlineSlice';
export type { IOfflineState } from './slice/offlineSlice';

// Components
export { SyncBanner } from './components/SyncBanner';
export type { SyncBannerPosition } from './components/SyncBanner';
