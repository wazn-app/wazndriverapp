/**
 * Delivery Data Service
 *
 * Provides offline-first data operations for delivery entities.
 * All data operations write through to SQLite database immediately.
 * Implements automatic save pattern with error handling and retry logic.
 *
 * **ASYNC MIGRATION:** All repository calls now use async/await (Story 0.4).
 *
 * @reference Story 2.3: Offline Data Storage - Task 1
 * @reference Story 0.4: Database Service Migration
 */

import { DeliveryRepository } from '@/services/database/repositories/DeliveryRepository';
import { DatabaseService } from '@/services/database/DatabaseService';
import type { Delivery, InsertResult } from '@/services/database/types';

/**
 * Maximum retry attempts for transient database lock errors
 */
const MAX_RETRY_ATTEMPTS = 3;

/**
 * Delay between retry attempts (ms)
 */
const RETRY_DELAY = 100;

/**
 * Delivery Data Service
 *
 * Singleton service for delivery data operations.
 * All writes go immediately to SQLite (write-through pattern).
 * All reads come from SQLite (read-through pattern).
 */
export class DeliveryDataService {
  private static instance: DeliveryDataService;
  private deliveryRepo: DeliveryRepository;
  private db: DatabaseService;

  private constructor() {
    this.deliveryRepo = new DeliveryRepository();
    this.db = DatabaseService.getInstance();
  }

  /**
   * Get singleton instance
   */
  public static getInstance(): DeliveryDataService {
    if (!DeliveryDataService.instance) {
      DeliveryDataService.instance = new DeliveryDataService();
    }
    return DeliveryDataService.instance;
  }

  /**
   * Reset the singleton instance (useful for testing)
   */
  public static resetInstance(): void {
    DeliveryDataService.instance = null as any;
  }

  /**
   * Get a delivery by delivery_id
   *
   * @param deliveryId - Delivery UUID
   * @returns Delivery or null if not found
   */
  public async getDeliveryById(deliveryId: string): Promise<Delivery | null> {
    try {
      return await this.withRetry(() => this.deliveryRepo.findByDeliveryId(deliveryId));
    } catch (error) {
      this.handleError(error as Error, 'getDeliveryById');
      return null;
    }
  }

  /**
   * Get all deliveries for a route
   *
   * @param routeId - Route UUID
   * @returns Array of deliveries sorted by sequence
   */
  public async getDeliveriesByRoute(routeId: string): Promise<Delivery[]> {
    try {
      return await this.withRetry(() => this.deliveryRepo.findByRouteId(routeId));
    } catch (error) {
      this.handleError(error as Error, 'getDeliveriesByRoute');
      return [];
    }
  }

  /**
   * Update delivery status (write-through to SQLite)
   *
   * Sets updated_at and completed_at (if status is 'completed') automatically.
   *
   * @param deliveryId - Delivery UUID
   * @param newStatus - New status value
   */
  public async updateDeliveryStatus(
    deliveryId: string,
    newStatus: Delivery['status']
  ): Promise<void> {
    await this.withRetry(async () => {
      const delivery = await this.deliveryRepo.findByDeliveryId(deliveryId);
      if (!delivery) {
        throw new Error(`Delivery not found: ${deliveryId}`);
      }

      await this.deliveryRepo.update(delivery.id, {
        status: newStatus,
        updated_at: Math.floor(Date.now() / 1000),
        completed_at: newStatus === 'completed' ? Math.floor(Date.now() / 1000) : undefined,
      });
    });
  }

  /**
   * Create a new delivery with automatic timestamps
   *
   * @param deliveryData - Delivery data (without timestamps)
   * @returns Insert result
   */
  public async createDelivery(
    deliveryData: Omit<Delivery, 'id' | 'created_at' | 'updated_at'>
  ): Promise<InsertResult> {
    return this.withRetry(() => {
      const now = Math.floor(Date.now() / 1000);
      return this.deliveryRepo.insert({
        ...deliveryData,
        created_at: now,
        updated_at: now,
      } as Omit<Delivery, 'id'>);
    });
  }

  /**
   * Update delivery status and create audit event in transaction
   *
   * Uses database transaction to ensure atomic update of both
   * delivery status and delivery event log.
   *
   * @param deliveryId - Delivery UUID
   * @param newStatus - New status value
   * @param previousStatus - Previous status (for event data)
   * @param eventData - Additional event data (location, notes, etc.)
   */
  public async updateDeliveryStatusWithEvent(
    deliveryId: string,
    newStatus: Delivery['status'],
    previousStatus: Delivery['status'],
    eventData: Record<string, unknown> = {}
  ): Promise<void> {
    await this.withRetry(async () => {
      const delivery = await this.deliveryRepo.findByDeliveryId(deliveryId);
      if (!delivery) {
        throw new Error(`Delivery not found: ${deliveryId}`);
      }

      const now = Math.floor(Date.now() / 1000);

      // Build transaction statements
      const statements = [
        {
          sql: `UPDATE deliveries SET status = ?, updated_at = ?, completed_at = ? WHERE id = ?`,
          params: [
            newStatus,
            now,
            newStatus === 'completed' ? now : null,
            delivery.id,
          ],
        },
        {
          sql: `INSERT INTO delivery_events (delivery_id, event_type, event_data, created_at)
                VALUES (?, ?, ?, ?)`,
          params: [
            deliveryId,
            'status_change',
            JSON.stringify({
              from: previousStatus,
              to: newStatus,
              timestamp: now * 1000, // milliseconds
              ...eventData,
            }),
            now,
          ],
        },
      ];

      await this.db.executeInTransaction(statements);
    });
  }

  /**
   * Get count of pending deliveries for a route
   *
   * @param routeId - Route UUID
   * @returns Number of pending deliveries
   */
  public async getPendingCount(routeId: string): Promise<number> {
    try {
      return await this.withRetry(() =>
        this.deliveryRepo.count({
          route_id: routeId,
          status: 'pending',
        })
      );
    } catch (error) {
      this.handleError(error as Error, 'getPendingCount');
      return 0;
    }
  }

  /**
   * Get next pending delivery for a route
   *
   * @param routeId - Route UUID
   * @returns Next pending delivery or null
   */
  public async getNextPending(routeId: string): Promise<Delivery | null> {
    try {
      return await this.withRetry(() => this.deliveryRepo.findNextPending(routeId));
    } catch (error) {
      this.handleError(error as Error, 'getNextPending');
      return null;
    }
  }

  /**
   * Wrapper for operations with retry logic for transient database lock errors
   *
   * @param operation - Function to execute (must return Promise)
   * @param maxAttempts - Maximum retry attempts (default: MAX_RETRY_ATTEMPTS)
   * @returns Result of operation
   * @throws Error if all retry attempts fail
   */
  private async withRetry<T>(
    operation: () => Promise<T>,
    maxAttempts: number = MAX_RETRY_ATTEMPTS
  ): Promise<T> {
    let lastError: Error | undefined;

    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      try {
        return await operation();
      } catch (error) {
        lastError = error as Error;
        const errorCode = (error as any).code;

        // Retry on transient lock errors
        if (
          attempt < maxAttempts - 1 &&
          (errorCode === 'SQLITE_LOCKED' ||
           errorCode === 'SQLITE_BUSY' ||
           lastError.message.includes('locked') ||
           lastError.message.includes('database is locked'))
        ) {
          // Wait before retry
          await new Promise(resolve => setTimeout(resolve, RETRY_DELAY * (attempt + 1)));
          continue;
        }

        throw error;
      }
    }

    throw lastError || new Error('Operation failed after retry attempts');
  }

  /**
   * Handle database errors gracefully
   *
   * Logs error for all errors.
   *
   * @param error - Error object
   * @param operation - Operation name for logging
   */
  private handleError(error: Error, operation: string): void {
    console.error(`[DeliveryDataService] Error in ${operation}:`, {
      message: error.message,
      code: (error as any).code,
    });
  }
}

export default DeliveryDataService;
