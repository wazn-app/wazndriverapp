/**
 * Sync Queue Repository
 *
 * Repository for SyncQueue entity operations.
 * Extends BaseRepository with sync queue-specific queries.
 *
 * **ASYNC MIGRATION:** All methods are now async (Story 0.4).
 * Callers must use await/async when calling repository methods.
 *
 * @reference Story 2.1: SQLite Database Schema - Task 4, Subtask 4.5
 * @reference Story 0.4: Database Service Migration
 */

import { BaseRepository, DEFAULT_ALLOWED_ORDER_COLUMNS } from './BaseRepository';
import type { SyncQueue, InsertResult } from '../types';

/**
 * Allowed order columns for SyncQueue queries
 */
const SYNC_QUEUE_ALLOWED_COLUMNS = [
  ...DEFAULT_ALLOWED_ORDER_COLUMNS,
  'endpoint',
  'method',
  'sync_status',
  'retry_count',
  'synced_at',
] as const;

/**
 * Sync Queue Repository
 *
 * Provides data access for SyncQueue entities.
 *
 * **BREAKING CHANGE:** All methods are now async and return Promises.
 * Callers must use await/async when calling repository methods.
 */
export class SyncQueueRepository extends BaseRepository<SyncQueue> {
  protected readonly allowedOrderColumns = SYNC_QUEUE_ALLOWED_COLUMNS;

  constructor() {
    super('sync_queue');
  }

  /**
   * Find pending sync items
   *
   * **ASYNC:** This method is now async. Use await when calling.
   *
   * @returns Array of pending sync items
   */
  public async findPending(): Promise<SyncQueue[]> {
    return this.findAll(
      { orderBy: 'created_at', orderDirection: 'ASC' },
      { sync_status: 'pending' }
    );
  }

  /**
   * Find failed sync items
   *
   * **ASYNC:** This method is now async. Use await when calling.
   *
   * @returns Array of failed sync items
   */
  public async findFailed(): Promise<SyncQueue[]> {
    return this.findAll(
      { orderBy: 'created_at', orderDirection: 'ASC' },
      { sync_status: 'failed' }
    );
  }

  /**
   * Find items with retry count below threshold
   *
   * **ASYNC:** This method is now async. Use await when calling.
   *
   * @param maxRetries - Maximum retry count
   * @returns Array of retryable items
   */
  public async findRetryable(maxRetries: number = 3): Promise<SyncQueue[]> {
    const sql = `
      SELECT * FROM ${this.tableName}
      WHERE sync_status IN ('pending', 'failed')
      AND retry_count < ?
      ORDER BY created_at ASC
    `;
    const result = await this.db.execute<SyncQueue>(sql, [maxRetries]);
    return result.rows?._array || [];
  }

  /**
   * Mark item as synced
   *
   * **ASYNC:** This method is now async. Use await when calling.
   *
   * @param id - Sync queue item ID
   */
  public async markAsSynced(id: number): Promise<void> {
    const now = Math.floor(Date.now() / 1000);
    const sql = `
      UPDATE ${this.tableName}
      SET sync_status = 'synced', synced_at = ?
      WHERE id = ?
    `;
    await this.db.execute(sql, [now, id]);
  }

  /**
   * Mark item as failed and increment retry count
   *
   * **ASYNC:** This method is now async. Use await when calling.
   *
   * @param id - Sync queue item ID
   */
  public async markAsFailed(id: number): Promise<void> {
    const sql = `
      UPDATE ${this.tableName}
      SET sync_status = 'failed', retry_count = retry_count + 1
      WHERE id = ?
    `;
    await this.db.execute(sql, [id]);
  }

  /**
   * Increment retry count for an item while keeping status as pending
   * Used for retryable errors (network errors, 5xx server errors)
   *
   * **ASYNC:** This method is now async. Use await when calling.
   *
   * @param id - Sync queue item ID
   */
  public async incrementRetryCount(id: number): Promise<void> {
    const sql = `
      UPDATE ${this.tableName}
      SET retry_count = retry_count + 1
      WHERE id = ?
    `;
    await this.db.execute(sql, [id]);
  }

  /**
   * Reset failed items to pending (for retry)
   *
   * **ASYNC:** This method is now async. Use await when calling.
   *
   * @returns Number of items reset
   */
  public async resetFailedToPending(): Promise<number> {
    const sql = `
      UPDATE ${this.tableName}
      SET sync_status = 'pending'
      WHERE sync_status = 'failed'
    `;
    const result = await this.db.execute(sql);
    return result.rowsAffected;
  }

  /**
   * Delete all synced items (cleanup)
   *
   * **ASYNC:** This method is now async. Use await when calling.
   *
   * @returns Number of items deleted
   */
  public async deleteSynced(): Promise<number> {
    const result = await this.deleteWhere({ sync_status: 'synced' });
    return result.rowsAffected;
  }

  /**
   * Count pending items
   *
   * **ASYNC:** This method is now async. Use await when calling.
   *
   * @returns Number of pending sync items
   */
  public async countPending(): Promise<number> {
    return this.count({ sync_status: 'pending' });
  }

  /**
   * Count failed items
   *
   * **ASYNC:** This method is now async. Use await when calling.
   *
   * @returns Number of failed sync items
   */
  public async countFailed(): Promise<number> {
    return this.count({ sync_status: 'failed' });
  }

  /**
   * Add a new sync queue item
   *
   * **ASYNC:** This method is now async. Use await when calling.
   *
   * @param endpoint - API endpoint
   * @param method - HTTP method
   * @param payload - Request payload (will be JSON stringified)
   * @returns Insert result
   */
  public async enqueue(
    endpoint: string,
    method: SyncQueue['method'],
    payload: Record<string, any>
  ): Promise<InsertResult> {
    const now = Math.floor(Date.now() / 1000);
    return this.insert({
      endpoint,
      method,
      payload: JSON.stringify(payload),
      sync_status: 'pending',
      retry_count: 0,
      created_at: now,
    } as Omit<SyncQueue, 'id'>);
  }

  /**
   * Get the next item to sync
   *
   * **ASYNC:** This method is now async. Use await when calling.
   *
   * @returns Next pending item or null
   */
  public async getNextPending(): Promise<SyncQueue | null> {
    const items = await this.findPending();
    return items.length > 0 ? items[0] : null;
  }
}

/**
 * Singleton instance getter
 */
export const getSyncQueueRepository = (): SyncQueueRepository => {
  return new SyncQueueRepository();
};

export default SyncQueueRepository;
