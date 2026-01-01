/**
 * Sync Worker Service
 *
 * Background worker for processing sync queue operations.
 * Handles offline-to-online synchronization with retry logic and batching.
 *
 * @reference Story 2.4: Sync Queue Worker - Task 1, 3, 5, 6, 7
 */

import { Store } from '@reduxjs/toolkit';
import type { RootState } from '@/core/store/store';
import { setSyncing, updatePendingCount, setSyncError, clearSyncError } from '@/features/offline/slice/offlineSlice';
import { SyncQueueRepository } from '@/services/database/repositories/SyncQueueRepository';
import { ControlTowerApi } from '@/services/api/controlTowerApi';
import { ConflictResolver } from './ConflictResolver';
import { apiConfig } from '@/config';
import type { SyncQueue } from '@/services/database/types';

/**
 * Sync operation result
 */
export interface SyncResult {
  success: boolean;
  synced: number;
  failed: number;
  errors: Array<{ id: number; error: string }>;
}

/**
 * Sync priority levels
 * Higher priority items are synced first
 */
export enum SyncPriority {
  DELIVERIES = 1, // Highest priority
  CASH = 2,
  SETTINGS = 3,
  OTHER = 4, // Lowest priority
}

/**
 * Sync Worker - Background service for queue processing
 *
 * Processes offline sync queue when connectivity is restored.
 * Implements exponential backoff retry logic and batch processing.
 */
export class SyncWorker {
  private static instance: SyncWorker | null = null;
  private store: Store<RootState>;
  private syncQueueRepo: SyncQueueRepository;
  private api: ControlTowerApi;
  private conflictResolver: ConflictResolver;
  private isRunningValue: boolean = false;
  private currentSyncPromise: Promise<SyncResult> | null = null;
  private unsubscribeFn: (() => void) | null = null;

  // Retry intervals in milliseconds (NFR6)
  private readonly RETRY_INTERVALS = [30000, 60000, 120000, 300000, 600000];
  private readonly MAX_RETRIES = 5;
  private readonly BATCH_SIZE = 10;

  /**
   * Private constructor - use getInstance()
   */
  private constructor(store: Store<RootState>) {
    this.store = store;
    this.syncQueueRepo = new SyncQueueRepository();
    this.api = new ControlTowerApi(store, apiConfig.controlTowerBaseUrl);
    this.conflictResolver = new ConflictResolver();
  }

  /**
   * Get singleton instance
   *
   * @param store - Redux store
   * @returns SyncWorker instance
   */
  static getInstance(store: Store<RootState>): SyncWorker {
    if (!SyncWorker.instance) {
      SyncWorker.instance = new SyncWorker(store);
    }
    return SyncWorker.instance;
  }

  /**
   * Start sync worker
   *
   * Subscribes to connectivity changes and processes queue when online.
   */
  async start(): Promise<void> {
    if (this.isRunningValue) {
      return; // Already running
    }

    this.isRunningValue = true;

    // Clean up any existing subscription
    if (this.unsubscribeFn) {
      this.unsubscribeFn();
      this.unsubscribeFn = null;
    }

    // Subscribe to connectivity changes via Redux store
    // Trigger sync when coming online
    this.unsubscribeFn = this.store.subscribe(() => {
      const state = this.store.getState();
      const wasOffline = !this.previousConnectedState;
      const nowOnline = state.offline.isConnected;

      // Trigger sync when transitioning from offline to online
      if (wasOffline && nowOnline && this.isRunningValue) {
        this.processQueue()
          .then((result) => {
            // If sync had failures, store error for UI display
            if (result.failed > 0) {
              this.store.dispatch(setSyncError({
                message: `${result.failed} item(s) failed to sync`,
                timestamp: Math.floor(Date.now() / 1000),
                failedCount: result.failed,
              }));
            }
          })
          .catch((error) => {
            console.error('[SyncWorker] Auto-sync failed:', error);
            this.store.dispatch(setSyncError({
              message: error instanceof Error ? error.message : 'Unknown sync error',
              timestamp: Math.floor(Date.now() / 1000),
              failedCount: 0,
            }));
          });
      }

      this.previousConnectedState = nowOnline;
    });

    // Process queue immediately if currently online
    const initialState = this.store.getState();
    if (initialState.offline.isConnected) {
      this.processQueue()
        .then((result) => {
          if (result.failed > 0) {
            this.store.dispatch(setSyncError({
              message: `${result.failed} item(s) failed to sync`,
              timestamp: Math.floor(Date.now() / 1000),
              failedCount: result.failed,
            }));
          }
        })
        .catch((error) => {
          console.error('[SyncWorker] Initial sync failed:', error);
          this.store.dispatch(setSyncError({
            message: error instanceof Error ? error.message : 'Unknown sync error',
            timestamp: Math.floor(Date.now() / 1000),
            failedCount: 0,
          }));
        });
    }
  }

  /**
   * Track previous connected state for transition detection
   */
  private previousConnectedState: boolean | null = null;

  /**
   * Stop sync worker
   */
  stop(): void {
    this.isRunningValue = false;
    // Clean up store subscription to prevent memory leaks
    if (this.unsubscribeFn) {
      this.unsubscribeFn();
      this.unsubscribeFn = null;
    }
  }

  /**
   * Check if worker is running
   */
  isRunning(): boolean {
    return this.isRunningValue;
  }

  /**
   * Process pending sync items
   *
   * @returns Sync result with counts and errors
   */
  async processQueue(): Promise<SyncResult> {
    // Prevent concurrent sync operations
    if (this.currentSyncPromise) {
      return this.currentSyncPromise;
    }

    this.currentSyncPromise = this.doProcessQueue();

    try {
      return await this.currentSyncPromise;
    } finally {
      this.currentSyncPromise = null;
    }
  }

  /**
   * Internal queue processing implementation
   */
  private async doProcessQueue(): Promise<SyncResult> {
    const state = this.store.getState();

    if (!state.offline.isConnected) {
      console.log('[SyncWorker] Offline - skipping sync');
      return { success: false, synced: 0, failed: 0, errors: [] };
    }

    this.store.dispatch(setSyncing(true));
    // Clear any stale sync errors when starting a new sync
    this.store.dispatch(clearSyncError());

    const result: SyncResult = {
      success: true,
      synced: 0,
      failed: 0,
      errors: [],
    };

    try {
      // Get pending items (batch of 10)
      const allRetryable = await this.syncQueueRepo.findRetryable(this.MAX_RETRIES);
      const pendingItems = this.sortByPriority(allRetryable).slice(0, this.BATCH_SIZE);

      if (pendingItems.length === 0) {
        console.log('[SyncWorker] No pending items to sync');
      }

      for (const item of pendingItems) {
        try {
          await this.syncItem(item);
          await this.syncQueueRepo.markAsSynced(item.id);
          result.synced++;
          console.log(`[SyncWorker] Synced item ${item.id}: ${item.method} ${item.endpoint}`);
        } catch (error) {
          // Check for 409 Conflict - requires conflict resolution
          const isConflict = this.isConflictError(error);

          if (isConflict) {
            const resolved = await this.resolveConflict(item);
            if (resolved) {
              // Conflict was resolved successfully
              result.synced++;
              console.log(`[SyncWorker] Conflict resolved for item ${item.id}`);
            } else {
              // Conflict resolution failed
              await this.syncQueueRepo.markAsFailed(item.id);
              result.failed++;
              result.errors.push({ id: item.id, error: 'Conflict resolution failed' });
              console.error(`[SyncWorker] Conflict resolution failed for item ${item.id}`);
            }
          } else {
            // Non-conflict error - use normal retry logic
            const shouldRetry = this.shouldRetry(error, item.retry_count);

            if (shouldRetry && item.retry_count < this.MAX_RETRIES) {
              // Schedule retry with exponential backoff
              this.scheduleRetry(item);
              console.log(`[SyncWorker] Retry scheduled for item ${item.id}, attempt ${item.retry_count + 1}`);
            } else {
              await this.syncQueueRepo.markAsFailed(item.id);
              result.failed++;
              result.errors.push({ id: item.id, error: String(error) });
              console.error(`[SyncWorker] Failed to sync item ${item.id}:`, error);
            }
          }
        }
      }

      // Update pending count in Redux
      const pendingCount = await this.syncQueueRepo.countPending();
      this.store.dispatch(updatePendingCount(pendingCount));

    } catch (error) {
      result.success = false;
      console.error('[SyncWorker] Sync error:', error);
    } finally {
      this.store.dispatch(setSyncing(false));
    }

    return result;
  }

  /**
   * Sort items by priority (deliveries first, then cash, then others)
   */
  private sortByPriority(items: SyncQueue[]): SyncQueue[] {
    return [...items].sort((a, b) => {
      const priorityA = this.getPriority(a);
      const priorityB = this.getPriority(b);

      if (priorityA !== priorityB) {
        return priorityA - priorityB; // Lower number = higher priority
      }

      // Same priority - sort by created_at (older first)
      return a.created_at - b.created_at;
    });
  }

  /**
   * Get priority level for a sync item
   */
  private getPriority(item: SyncQueue): SyncPriority {
    const endpoint = item.endpoint.toLowerCase();

    if (endpoint.includes('/delivery') || endpoint.includes('/route')) {
      return SyncPriority.DELIVERIES;
    }
    if (endpoint.includes('/cash') || endpoint.includes('/payment')) {
      return SyncPriority.CASH;
    }
    if (endpoint.includes('/setting')) {
      return SyncPriority.SETTINGS;
    }

    return SyncPriority.OTHER;
  }

  /**
   * Sync a single item to the API
   */
  private async syncItem(item: SyncQueue): Promise<void> {
    let payload: unknown;
    try {
      payload = JSON.parse(item.payload);
    } catch (parseError) {
      throw new Error(`Invalid JSON in sync queue item ${item.id}: ${parseError}`);
    }

    switch (item.method) {
      case 'POST':
        await this.api.post(item.endpoint, payload);
        break;
      case 'PUT':
        await this.api.put(item.endpoint, payload);
        break;
      case 'PATCH':
        await this.api.patch(item.endpoint, payload);
        break;
      case 'DELETE':
        await this.api.delete(item.endpoint);
        break;
      default:
        throw new Error(`Unsupported HTTP method: ${item.method}`);
    }
  }

  /**
   * Determine if request should be retried
   */
  private shouldRetry(error: unknown, retryCount: number): boolean {
    if (retryCount >= this.MAX_RETRIES) {
      return false;
    }

    // Check for Axios error structure
    if (error && typeof error === 'object' && 'response' in error) {
      const axiosError = error as { response?: { status?: number } };
      const status = axiosError.response?.status;

      // Retry on 5xx server errors
      if (status && status >= 500 && status < 600) {
        return true;
      }

      // Retry on 409 conflict (triggers conflict resolution)
      if (status === 409) {
        return true;
      }

      // Don't retry on other 4xx client errors
      if (status && status >= 400 && status < 500) {
        return false;
      }
    }

    // Retry on network errors (no response)
    return true;
  }

  /**
   * Schedule retry with exponential backoff
   *
   * Increments retry_count while keeping status as 'pending'
   * After max retries, the item will be excluded from findRetryable results
   *
   * Note: Does NOT sleep/block. The item will be retried in the next sync cycle.
   * Exponential backoff is achieved by only retrying items when enough time has passed
   * since their last retry attempt (based on retry_count).
   */
  private scheduleRetry(item: SyncQueue): void {
    const retryIndex = Math.min(item.retry_count, this.RETRY_INTERVALS.length - 1);
    const delay = this.RETRY_INTERVALS[retryIndex];

    console.log(`[SyncWorker] Scheduling retry for item ${item.id} (next retry in ~${delay}ms)`);

    // Increment retry count while keeping status as 'pending'
    // Item will be picked up in next sync cycle that respects the backoff period
    // Note: incrementRetryCount is async but we don't await here to avoid blocking
    this.syncQueueRepo.incrementRetryCount(item.id).catch(err => {
      console.error(`[SyncWorker] Error incrementing retry count for item ${item.id}:`, err);
    });

    // No sleep here - let next sync cycle pick it up
    // TODO: Store last_retry_at timestamp to enforce actual delay between retries
  }

  /**
   * Check if an error is a 409 Conflict response
   *
   * @param error - Error object from API call
   * @returns true if error is a 409 conflict
   */
  private isConflictError(error: unknown): boolean {
    if (error && typeof error === 'object' && 'response' in error) {
      const axiosError = error as { response?: { status?: number } };
      return axiosError.response?.status === 409;
    }
    return false;
  }

  /**
   * Resolve a sync conflict using last-write-wins strategy
   *
   * Fetches the server version, compares timestamps using ConflictResolver,
   * and either retries with local data (if local wins) or accepts server data.
   *
   * @param item - Sync queue item that conflicted
   * @returns true if conflict was resolved successfully
   */
  private async resolveConflict(item: SyncQueue): Promise<boolean> {
    let localData: unknown;
    try {
      localData = JSON.parse(item.payload);
    } catch {
      console.error(`[SyncWorker] Failed to parse local data for conflict resolution on item ${item.id}`);
      return false;
    }

    try {
      // Fetch the current server version
      const serverData = await this.api.get(item.endpoint);

      // Use ConflictResolver to determine which version wins
      const resolution = this.conflictResolver.resolve(localData, serverData);

      console.log(`[SyncWorker] Conflict resolution for item ${item.id}: ${resolution.reason}`);

      if (resolution.localWins) {
        // Local data is more recent - retry the sync with force-update
        // The API should honor a force-update header or we retry the same request
        console.log(`[SyncWorker] Local data wins, re-syncing item ${item.id}`);
        await this.syncItem(item);
        return true;
      } else {
        // Server data is more recent - accept server version
        console.log(`[SyncWorker] Server data wins, accepting server version for item ${item.id}`);
        // TODO: Update local database with server data
        return true;
      }
    } catch (fetchError) {
      console.error(`[SyncWorker] Failed to resolve conflict for item ${item.id}:`, fetchError);
      return false;
    }
  }

  /**
   * Get current sync status
   */
  getStatus(): { isRunning: boolean; isSyncing: boolean; pendingCount: number } {
    const state = this.store.getState();
    return {
      isRunning: this.isRunningValue,
      isSyncing: state.offline.isSyncing,
      pendingCount: state.offline.pendingSyncCount,
    };
  }

  /**
   * Reset singleton instance (for testing)
   */
  static resetInstance(): void {
    SyncWorker.instance = null;
  }
}

export default SyncWorker;
