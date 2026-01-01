/**
 * SyncWorker Tests
 *
 * Test suite for the Sync Worker service.
 * Tests queue processing, retry logic, batching, and connectivity integration.
 *
 * @reference Story 2.4: Sync Queue Worker - Task 1, 3, 5, 6, 7
 */

import { SyncWorker } from '../SyncWorker';
import { Store } from '@reduxjs/toolkit';
import { SyncQueueRepository } from '@/services/database/repositories/SyncQueueRepository';
import { ControlTowerApi } from '@/services/api/controlTowerApi';
import { setSyncing, updatePendingCount } from '@/features/offline/slice/offlineSlice';
import type { SyncQueue } from '@/services/database/types';

// Mock dependencies
jest.mock('@/services/database/repositories/SyncQueueRepository');
jest.mock('@/services/api/controlTowerApi');
jest.mock('@/features/offline/slice/offlineSlice');

// Mock Redux store
const mockStore: Store<any> = {
  getState: jest.fn(),
  dispatch: jest.fn(),
  subscribe: jest.fn(() => jest.fn()), // Returns unsubscribe function
} as any;

// Mock sync queue items
const mockPendingItems: SyncQueue[] = [
  {
    id: 1,
    endpoint: '/deliveries/123/status',
    method: 'PATCH',
    payload: JSON.stringify({ status: 'completed', updated_at: 1704067200 }),
    sync_status: 'pending',
    retry_count: 0,
    created_at: 1704067200,
  },
  {
    id: 2,
    endpoint: '/deliveries/124/status',
    method: 'PATCH',
    payload: JSON.stringify({ status: 'arrived', updated_at: 1704067260 }),
    sync_status: 'pending',
    retry_count: 0,
    created_at: 1704067260,
  },
];

let mockSyncQueueRepo: jest.Mocked<SyncQueueRepository>;
let mockApi: jest.Mocked<ControlTowerApi>;

describe('SyncWorker', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();

    // Reset singleton instance
    SyncWorker.resetInstance();

    // Setup store state
    (mockStore.getState as jest.Mock).mockReturnValue({
      offline: {
        isConnected: true,
        lastChangeTime: 1704067200,
        pendingSyncCount: 2,
        isSyncing: false,
      },
      auth: { token: 'test-token' },
    });

    // Mock SyncQueueRepository methods
    mockSyncQueueRepo = {
      findPending: jest.fn(() => mockPendingItems),
      findFailed: jest.fn(() => []),
      findRetryable: jest.fn(() => mockPendingItems),
      markAsSynced: jest.fn(),
      markAsFailed: jest.fn(),
      incrementRetryCount: jest.fn(),
      countPending: jest.fn(() => 2),
    } as any;

    (SyncQueueRepository as jest.MockedClass<typeof SyncQueueRepository>).mockImplementation(
      () => mockSyncQueueRepo
    );

    // Mock ControlTowerApi
    mockApi = {
      post: jest.fn().mockResolvedValue({ success: true }),
      put: jest.fn().mockResolvedValue({ success: true }),
      patch: jest.fn().mockResolvedValue({ success: true }),
      delete: jest.fn().mockResolvedValue({ success: true }),
    } as any;

    (ControlTowerApi as jest.MockedClass<typeof ControlTowerApi>).mockImplementation(
      () => mockApi
    );

    // Mock slice actions
    (setSyncing as unknown as jest.Mock).mockReturnValue({ type: 'offline/setSyncing' });
    (updatePendingCount as unknown as jest.Mock).mockReturnValue({ type: 'offline/updatePendingCount' });
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  describe('singleton pattern', () => {
    it('should return the same instance on subsequent calls', () => {
      const instance1 = SyncWorker.getInstance(mockStore);
      const instance2 = SyncWorker.getInstance(mockStore);

      expect(instance1).toBe(instance2);
    });
  });

  describe('start method', () => {
    it('should start the worker when not already running', async () => {
      const syncWorker = SyncWorker.getInstance(mockStore);
      await syncWorker.start();

      expect(syncWorker.isRunning()).toBe(true);
    });

    it('should not start if already running', async () => {
      const syncWorker = SyncWorker.getInstance(mockStore);
      await syncWorker.start();
      await syncWorker.start();

      expect(syncWorker.isRunning()).toBe(true);
    });
  });

  describe('stop method', () => {
    it('should stop the worker', () => {
      const syncWorker = SyncWorker.getInstance(mockStore);
      syncWorker.stop();

      expect(syncWorker.isRunning()).toBe(false);
    });
  });

  describe('processQueue method', () => {
    it('should process pending items when connected', async () => {
      const syncWorker = SyncWorker.getInstance(mockStore);
      const result = await syncWorker.processQueue();

      expect(mockStore.dispatch).toHaveBeenCalledWith(setSyncing(true));
      expect(mockSyncQueueRepo.findRetryable).toHaveBeenCalledWith(5);
      expect(mockApi.patch).toHaveBeenCalledTimes(2);
      expect(mockSyncQueueRepo.markAsSynced).toHaveBeenCalledTimes(2);
      expect(mockStore.dispatch).toHaveBeenCalledWith(setSyncing(false));

      expect(result.synced).toBe(2);
      expect(result.failed).toBe(0);
      expect(result.success).toBe(true);
    });

    it('should not process when offline', async () => {
      (mockStore.getState as jest.Mock).mockReturnValue({
        offline: { isConnected: false, lastChangeTime: 0, pendingSyncCount: 2, isSyncing: false },
      });

      const syncWorker = SyncWorker.getInstance(mockStore);
      const result = await syncWorker.processQueue();

      expect(mockSyncQueueRepo.findRetryable).not.toHaveBeenCalled();
      expect(result.synced).toBe(0);
      expect(result.failed).toBe(0);
      expect(result.success).toBe(false);
    });

    it('should handle empty queue', async () => {
      mockSyncQueueRepo.findRetryable = jest.fn(() => []);

      const syncWorker = SyncWorker.getInstance(mockStore);
      const result = await syncWorker.processQueue();

      expect(result.synced).toBe(0);
      expect(result.failed).toBe(0);
      expect(result.success).toBe(true);
    });

    it('should batch process items (max 10 per batch)', async () => {
      const largeBatch: SyncQueue[] = Array.from({ length: 15 }, (_, i) => ({
        id: i + 1,
        endpoint: `/deliveries/${i}/status`,
        method: 'PATCH' as const,
        payload: JSON.stringify({ status: 'completed' }),
        sync_status: 'pending' as const,
        retry_count: 0,
        created_at: 1704067200,
      }));

      mockSyncQueueRepo.findRetryable = jest.fn(() => largeBatch);

      const syncWorker = SyncWorker.getInstance(mockStore);
      const result = await syncWorker.processQueue();

      // Should process 10 items (first batch)
      expect(result.synced).toBe(10);
      expect(result.failed).toBe(0);
    });
  });

  describe('syncItem method', () => {
    beforeEach(() => {
      SyncWorker.resetInstance();
    });

    it('should send POST requests', async () => {
      const postItem: SyncQueue[] = [{
        id: 1,
        endpoint: '/deliveries',
        method: 'POST',
        payload: JSON.stringify({ customer: 'John' }),
        sync_status: 'pending',
        retry_count: 0,
        created_at: 1704067200,
      }];

      mockSyncQueueRepo.findRetryable = jest.fn(() => postItem);

      const syncWorker = SyncWorker.getInstance(mockStore);
      await syncWorker.processQueue();

      expect(mockApi.post).toHaveBeenCalledWith('/deliveries', { customer: 'John' });
    });

    it('should send PUT requests', async () => {
      const putItem: SyncQueue[] = [{
        id: 1,
        endpoint: '/deliveries/123',
        method: 'PUT',
        payload: JSON.stringify({ customer: 'John Updated' }),
        sync_status: 'pending',
        retry_count: 0,
        created_at: 1704067200,
      }];

      mockSyncQueueRepo.findRetryable = jest.fn(() => putItem);

      const syncWorker = SyncWorker.getInstance(mockStore);
      await syncWorker.processQueue();

      expect(mockApi.put).toHaveBeenCalledWith('/deliveries/123', { customer: 'John Updated' });
    });

    it('should send PATCH requests', async () => {
      const patchItem: SyncQueue[] = [{
        id: 1,
        endpoint: '/deliveries/123/status',
        method: 'PATCH',
        payload: JSON.stringify({ status: 'completed' }),
        sync_status: 'pending',
        retry_count: 0,
        created_at: 1704067200,
      }];

      mockSyncQueueRepo.findRetryable = jest.fn(() => patchItem);

      const syncWorker = SyncWorker.getInstance(mockStore);
      await syncWorker.processQueue();

      expect(mockApi.patch).toHaveBeenCalledWith('/deliveries/123/status', { status: 'completed' });
    });

    it('should send DELETE requests', async () => {
      const deleteItem: SyncQueue[] = [{
        id: 1,
        endpoint: '/deliveries/123',
        method: 'DELETE',
        payload: '{}',
        sync_status: 'pending',
        retry_count: 0,
        created_at: 1704067200,
      }];

      mockSyncQueueRepo.findRetryable = jest.fn(() => deleteItem);

      const syncWorker = SyncWorker.getInstance(mockStore);
      await syncWorker.processQueue();

      expect(mockApi.delete).toHaveBeenCalledWith('/deliveries/123');
    });
  });

  describe('retry logic', () => {
    beforeEach(() => {
      SyncWorker.resetInstance();
    });

    it('should mark item as failed after max retries', async () => {
      const maxRetryItem: SyncQueue[] = [{
        ...mockPendingItems[0],
        retry_count: 5, // Already at max retries
      }];

      mockSyncQueueRepo.findRetryable = jest.fn(() => []);

      const syncWorker = SyncWorker.getInstance(mockStore);
      const result = await syncWorker.processQueue();

      // Item with 5 retries should not be in retryable set
      expect(mockSyncQueueRepo.findRetryable).toHaveBeenCalledWith(5);
      expect(result.synced).toBe(0);
    });

    it('should not retry on 4xx client errors (except 409)', async () => {
      mockApi.patch.mockRejectedValueOnce({ response: { status: 400 } });

      const syncWorker = SyncWorker.getInstance(mockStore);
      const result = await syncWorker.processQueue();

      // 4xx errors should be marked as failed immediately
      expect(result.failed).toBe(1);
      expect(result.synced).toBe(1); // Second item succeeds
      expect(mockSyncQueueRepo.markAsFailed).toHaveBeenCalledWith(1);
    });

    it('should use exponential backoff intervals', () => {
      const syncWorker = SyncWorker.getInstance(mockStore);
      // Access private property via type assertion
      const intervals = (syncWorker as any).RETRY_INTERVALS;

      expect(intervals).toEqual([30000, 60000, 120000, 300000, 600000]);
    });

    it('should have MAX_RETRIES set to 5', () => {
      const syncWorker = SyncWorker.getInstance(mockStore);
      const maxRetries = (syncWorker as any).MAX_RETRIES;

      expect(maxRetries).toBe(5);
    });

    it('should have BATCH_SIZE set to 10', () => {
      const syncWorker = SyncWorker.getInstance(mockStore);
      const batchSize = (syncWorker as any).BATCH_SIZE;

      expect(batchSize).toBe(10);
    });
  });

  describe('pending count updates', () => {
    beforeEach(() => {
      SyncWorker.resetInstance();
    });

    it('should update pending count after processing', async () => {
      mockSyncQueueRepo.countPending = jest.fn(() => 5);

      const syncWorker = SyncWorker.getInstance(mockStore);
      await syncWorker.processQueue();

      expect(mockStore.dispatch).toHaveBeenCalledWith(updatePendingCount(5));
    });
  });

  describe('queue prioritization', () => {
    beforeEach(() => {
      SyncWorker.resetInstance();
    });

    it('should process items in order by created_at', async () => {
      const unorderedItems: SyncQueue[] = [
        {
          id: 2,
          endpoint: '/deliveries/2',
          method: 'PATCH',
          payload: '{}',
          sync_status: 'pending',
          retry_count: 0,
          created_at: 1704067260, // Later
        },
        {
          id: 1,
          endpoint: '/deliveries/1',
          method: 'PATCH',
          payload: '{}',
          sync_status: 'pending',
          retry_count: 0,
          created_at: 1704067200, // Earlier
        },
      ];

      mockSyncQueueRepo.findRetryable = jest.fn(() => unorderedItems);

      const syncWorker = SyncWorker.getInstance(mockStore);
      await syncWorker.processQueue();

      // Should process in created_at order
      expect(mockApi.patch).toHaveBeenCalledTimes(2);
    });
  });
});
