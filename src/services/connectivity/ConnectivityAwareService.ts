/**
 * Connectivity Aware Service
 *
 * Integration layer for connectivity monitoring (Story 2.2).
 * Provides hooks for data services to respond to network state changes.
 *
 * @reference Story 2.3: Offline Data Storage - Task 5
 * @reference Story 2.2: Connectivity Monitoring (future implementation)
 */

/**
 * Network connectivity status
 */
export type ConnectivityStatus = 'online' | 'offline' | 'unknown';

/**
 * Connectivity state change event
 */
export interface ConnectivityChangeEvent {
  status: ConnectivityStatus;
  previousStatus: ConnectivityStatus;
  timestamp: number;
}

/**
 * Connectivity change listener
 */
export type ConnectivityListener = (event: ConnectivityChangeEvent) => void;

/**
 * Connectivity monitoring interface
 *
 * This interface will be implemented by Story 2.2.
 * For now, we provide a mock implementation.
 */
export interface IConnectivityMonitor {
  getCurrentStatus(): ConnectivityStatus;
  addListener(listener: ConnectivityListener): () => void;
  removeListener(listener: ConnectivityListener): void;
}

/**
 * Mock connectivity monitor for Story 2.3 development
 * Will be replaced by actual Story 2.2 implementation
 */
class MockConnectivityMonitor implements IConnectivityMonitor {
  private status: ConnectivityStatus = 'unknown';
  private listeners: Set<ConnectivityListener> = new Set();

  getCurrentStatus(): ConnectivityStatus {
    return this.status;
  }

  setStatus(status: ConnectivityStatus): void {
    const event: ConnectivityChangeEvent = {
      status,
      previousStatus: this.status,
      timestamp: Date.now(),
    };
    this.status = status;

    // Notify all listeners
    this.listeners.forEach(listener => {
      try {
        listener(event);
      } catch (error) {
        console.error('[ConnectivityMonitor] Listener error:', error);
      }
    });
  }

  addListener(listener: ConnectivityListener): () => void {
    this.listeners.add(listener);
    return () => this.removeListener(listener);
  }

  removeListener(listener: ConnectivityListener): void {
    this.listeners.delete(listener);
  }
}

/**
 * Connectivity Aware Service
 *
 * Singleton service that manages connectivity state and listeners.
 * Provides automatic cache invalidation on connectivity changes.
 */
export class ConnectivityAwareService {
  private static instance: ConnectivityAwareService;
  private monitor: IConnectivityMonitor;
  private listeners: Map<string, ConnectivityListener> = new Map();

  private constructor(monitor?: IConnectivityMonitor) {
    this.monitor = monitor || new MockConnectivityMonitor();
  }

  public static getInstance(monitor?: IConnectivityMonitor): ConnectivityAwareService {
    if (!ConnectivityAwareService.instance) {
      ConnectivityAwareService.instance = new ConnectivityAwareService(monitor);
    }
    return ConnectivityAwareService.instance;
  }

  public static resetInstance(): void {
    ConnectivityAwareService.instance = null as any;
  }

  /**
   * Get current connectivity status
   */
  public getCurrentStatus(): ConnectivityStatus {
    return this.monitor.getCurrentStatus();
  }

  /**
   * Check if device is online
   */
  public isOnline(): boolean {
    return this.monitor.getCurrentStatus() === 'online';
  }

  /**
   * Check if device is offline
   */
  public isOffline(): boolean {
    return this.monitor.getCurrentStatus() === 'offline';
  }

  /**
   * Add connectivity change listener
   *
   * @param name - Listener name for identification
   * @param listener - Callback function
   * @returns Unsubscribe function
   */
  public addListener(name: string, listener: ConnectivityListener): () => void {
    this.listeners.set(name, listener);
    return this.monitor.addListener(listener);
  }

  /**
   * Remove connectivity change listener by name
   */
  public removeListener(name: string): void {
    const listener = this.listeners.get(name);
    if (listener) {
      this.monitor.removeListener(listener);
      this.listeners.delete(name);
    }
  }

  /**
   * Remove all listeners
   */
  public removeAllListeners(): void {
    this.listeners.forEach((listener) => {
      this.monitor.removeListener(listener);
    });
    this.listeners.clear();
  }

  /**
   * Get underlying monitor (for Story 2.2 integration)
   */
  public getMonitor(): IConnectivityMonitor {
    return this.monitor;
  }

  /**
   * Set monitor (used when Story 2.2 provides real implementation)
   */
  public setMonitor(monitor: IConnectivityMonitor): void {
    this.monitor = monitor;
  }

  /**
   * Execute callback only when online
   *
   * @param callback - Function to execute
   * @returns Promise that resolves when callback executes or rejects if offline
   */
  public async whenOnline<T>(callback: () => T | Promise<T>): Promise<T> {
    if (this.isOnline()) {
      return await callback();
    }

    // Wait for connectivity to come online
    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        unsubscribe();
        reject(new Error('Timeout waiting for connectivity'));
      }, 30000); // 30 second timeout

      // Direct listener registration to avoid key collisions
      const listener: ConnectivityListener = (event) => {
        if (event.status === 'online') {
          clearTimeout(timeout);
          unsubscribe();
          resolve(callback());
        }
      };

      const unsubscribe = this.monitor.addListener(listener);
    });
  }

  /**
   * Execute callback immediately, even if offline
   * Use for operations that should proceed regardless of connectivity
   */
  public async executeAlways<T>(callback: () => T | Promise<T>): Promise<T> {
    return await callback();
  }

  /**
   * Create a cache invalidation listener for a specific entity type
   *
   * @param entityType - Entity type to invalidate on offline->online transition
   * @returns Listener function
   */
  public createCacheInvalidator(
    invalidateFn: (status: ConnectivityStatus) => void
  ): ConnectivityListener {
    return (event: ConnectivityChangeEvent) => {
      // Invalidate cache when coming back online
      if (event.previousStatus === 'offline' && event.status === 'online') {
        invalidateFn(event.status);
      }
    };
  }
}

/**
 * Convenience function to check connectivity status
 */
export const isOnline = (): boolean => {
  return ConnectivityAwareService.getInstance().isOnline();
};

/**
 * Convenience function to wait for online status
 */
export const waitForOnline = async <T>(
  callback: () => T | Promise<T>
): Promise<T> => {
  return ConnectivityAwareService.getInstance().whenOnline(callback);
};

export default ConnectivityAwareService;
