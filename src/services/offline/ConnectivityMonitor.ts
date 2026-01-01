/**
 * ConnectivityMonitor Service
 *
 * Monitors network connectivity state using @capacitor/network.
 * Dispatches Redux actions to update offline state in the store.
 *
 * Requirements:
 * - Real-time connectivity detection (NFR7: detect changes within 2 seconds)
 * - Automatic updates to Redux store
 * - Graceful handling of network errors
 *
 * @reference Story 0.6: Network Connectivity Migration
 */

import { Capacitor, type PluginListenerHandle } from '@capacitor/core';
import { Store } from '@reduxjs/toolkit';
import { RootState } from '@/core/store/store';
import { setConnectivity, updatePendingCount } from '@/features/offline/slice/offlineSlice';

// Dynamically import Network only on native platforms
let Network: any = null;

if (Capacitor.isNativePlatform()) {
  import('@capacitor/network').then(module => {
    Network = module.Network;
  });
}

// Network status type for when Network API is not available
interface NetworkStatus {
  connected: boolean;
  connectionType: string;
}

/**
 * Connectivity status response type
 * Maintains backward compatibility with code expecting isInternetReachable
 */
export interface ConnectivityStatus {
  isConnected: boolean;
  isInternetReachable: boolean;
  type: string;
}

/**
 * ConnectivityMonitor - Network connectivity monitoring service
 *
 * Provides real-time network status monitoring and updates Redux state.
 * Designed as a singleton service for app-wide connectivity tracking.
 *
 * Platform considerations:
 * - Native: Uses Capacitor Network API for real-time connectivity
 * - Web: Uses navigator.onLine as fallback (basic connectivity only)
 */
export class ConnectivityMonitor {
  private store: Store<RootState>;
  private _isMonitoring: boolean = false;
  private networkListenerHandle: PluginListenerHandle | null = null;

  constructor(store: Store<RootState>) {
    this.store = store;
  }

  /**
   * Check current connectivity status and update Redux store
   *
   * @returns Promise<ConnectivityStatus> - Current network status
   */
  async checkConnectivity(): Promise<ConnectivityStatus> {
    try {
      let isConnected = false;
      let connectionType = 'none';

      if (Capacitor.isNativePlatform() && Network) {
        // Native: Use Capacitor Network API
        const status: NetworkStatus = await Network.getStatus();
        isConnected = status.connected;
        connectionType = status.connectionType;
      } else if (typeof navigator !== 'undefined') {
        // Web: Use navigator.onLine as fallback
        isConnected = navigator.onLine;
        connectionType = isConnected ? 'wifi' : 'none';
      }

      this.store.dispatch(
        setConnectivity({ isConnected })
      );

      return {
        isConnected,
        isInternetReachable: isConnected, // Map connected to isInternetReachable for compatibility
        type: connectionType,
      };
    } catch (error) {
      console.error('[ConnectivityMonitor] Error checking connectivity:', error);
      // On error, assume disconnected to be safe
      this.store.dispatch(setConnectivity({ isConnected: false }));
      return {
        isConnected: false,
        isInternetReachable: false,
        type: 'none',
      };
    }
  }

  /**
   * Start real-time connectivity monitoring
   *
   * Subscribes to platform-specific network change events and dispatches Redux updates.
   * Idempotent - safe to call multiple times.
   *
   * @returns Promise<void>
   */
  async startMonitoring(): Promise<void> {
    if (this._isMonitoring) {
      return; // Already monitoring
    }

    // Do initial check
    await this.checkConnectivity();

    if (Capacitor.isNativePlatform() && Network) {
      // Native: Subscribe to Capacitor Network events
      // Store the listener handle for proper cleanup (not removeAllListeners)
      this.networkListenerHandle = await Network.addListener('networkStatusChange', (status: NetworkStatus) => {
        const isConnected = status.connected;
        this.store.dispatch(setConnectivity({ isConnected }));
      });
    } else if (typeof window !== 'undefined') {
      // Web: Use browser online/offline events
      const handleOnline = () => {
        this.store.dispatch(setConnectivity({ isConnected: true }));
      };
      const handleOffline = () => {
        this.store.dispatch(setConnectivity({ isConnected: false }));
      };

      window.addEventListener('online', handleOnline);
      window.addEventListener('offline', handleOffline);

      // Store cleanup function in listener handle (repurposing the property)
      this.networkListenerHandle = {
        remove: async () => {
          window.removeEventListener('online', handleOnline);
          window.removeEventListener('offline', handleOffline);
        }
      } as any;
    }

    this._isMonitoring = true;
  }

  /**
   * Stop connectivity monitoring
   *
   * Cleans up the specific listener registered by this instance.
   * Safe to call even if not currently monitoring.
   */
  async stopMonitoring(): Promise<void> {
    if (this._isMonitoring && this.networkListenerHandle) {
      // Remove only our specific listener, not all app-wide listeners
      await this.networkListenerHandle.remove();
      this.networkListenerHandle = null;
      this._isMonitoring = false;
    }
  }

  /**
   * Check if currently monitoring connectivity
   *
   * @returns true if monitoring is active
   */
  isMonitoring(): boolean {
    return this._isMonitoring;
  }

  /**
   * Update pending sync count
   *
   * Called when items are added/removed from the sync queue.
   *
   * @param count - Number of items pending sync
   */
  updatePendingCount(count: number): void {
    this.store.dispatch(updatePendingCount(count));
  }

  /**
   * Get current connectivity status without updating Redux
   *
   * Use this for one-off checks that shouldn't affect app state.
   *
   * @returns Promise<ConnectivityStatus> - Current network status
   */
  async getCurrentStatus(): Promise<ConnectivityStatus> {
    try {
      let isConnected = false;
      let connectionType = 'none';

      if (Capacitor.isNativePlatform() && Network) {
        // Native: Use Capacitor Network API
        const status: NetworkStatus = await Network.getStatus();
        isConnected = status.connected;
        connectionType = status.connectionType;
      } else if (typeof navigator !== 'undefined') {
        // Web: Use navigator.onLine as fallback
        isConnected = navigator.onLine;
        connectionType = isConnected ? 'wifi' : 'none';
      }

      return {
        isConnected,
        isInternetReachable: isConnected,
        type: connectionType,
      };
    } catch (error) {
      console.error('[ConnectivityMonitor] Error getting status:', error);
      return {
        isConnected: false,
        isInternetReachable: false,
        type: 'none',
      };
    }
  }
}
