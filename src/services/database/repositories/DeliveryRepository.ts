/**
 * Delivery Repository
 *
 * Repository for Delivery entity operations.
 * Extends BaseRepository with delivery-specific queries.
 *
 * **ASYNC MIGRATION:** All methods are now async (Story 0.4).
 * Callers must use await/async when calling repository methods.
 *
 * @reference Story 2.1: SQLite Database Schema - Task 4, Subtask 4.4
 * @reference Story 0.4: Database Service Migration
 */

import { BaseRepository, DEFAULT_ALLOWED_ORDER_COLUMNS } from './BaseRepository';
import type { Delivery, InsertResult } from '../types';

/**
 * Allowed order columns for Delivery queries
 */
const DELIVERY_ALLOWED_COLUMNS = [
  ...DEFAULT_ALLOWED_ORDER_COLUMNS,
  'delivery_id',
  'route_id',
  'customer_name',
  'address',
  'sequence',
  'completed_at',
] as const;

/**
 * Delivery Repository
 *
 * Provides data access for Delivery entities.
 *
 * **BREAKING CHANGE:** All methods are now async and return Promises.
 * Callers must use await/async when calling repository methods.
 */
export class DeliveryRepository extends BaseRepository<Delivery> {
  protected readonly allowedOrderColumns = DELIVERY_ALLOWED_COLUMNS;

  constructor() {
    super('deliveries');
  }

  /**
   * Find a delivery by delivery_id (UUID from backend)
   *
   * **ASYNC:** This method is now async. Use await when calling.
   *
   * @param deliveryId - Delivery UUID
   * @returns Delivery or null if not found
   */
  public async findByDeliveryId(deliveryId: string): Promise<Delivery | null> {
    return this.findOneBy('delivery_id', deliveryId);
  }

  /**
   * Find all deliveries for a specific route
   *
   * **ASYNC:** This method is now async. Use await when calling.
   *
   * @param routeId - Route UUID
   * @param options - Optional repository options
   * @returns Array of deliveries
   */
  public async findByRouteId(routeId: string, options?: { status?: Delivery['status'] }): Promise<Delivery[]> {
    const where: any = { route_id: routeId };
    if (options?.status) {
      where.status = options.status;
    }
    return this.findAll({ orderBy: 'sequence', orderDirection: 'ASC' }, where);
  }

  /**
   * Find deliveries by status
   *
   * **ASYNC:** This method is now async. Use await when calling.
   *
   * @param status - Delivery status
   * @returns Array of deliveries
   */
  public async findByStatus(status: Delivery['status']): Promise<Delivery[]> {
    return this.findAll({ orderBy: 'sequence', orderDirection: 'ASC' }, { status });
  }

  /**
   * Find pending deliveries for a route
   *
   * **ASYNC:** This method is now async. Use await when calling.
   *
   * @param routeId - Route UUID
   * @returns Array of pending deliveries
   */
  public async findPendingByRoute(routeId: string): Promise<Delivery[]> {
    return this.findByRouteId(routeId, { status: 'pending' });
  }

  /**
   * Find completed deliveries for a route
   *
   * **ASYNC:** This method is now async. Use await when calling.
   *
   * @param routeId - Route UUID
   * @returns Array of completed deliveries
   */
  public async findCompletedByRoute(routeId: string): Promise<Delivery[]> {
    return this.findByRouteId(routeId, { status: 'completed' });
  }

  /**
   * Count deliveries by status for a route
   *
   * **ASYNC:** This method is now async. Use await when calling.
   *
   * @param routeId - Route UUID
   * @returns Object with counts per status
   */
  public async countByStatusForRoute(routeId: string): Promise<Record<string, number>> {
    const allDeliveries = await this.findByRouteId(routeId);
    const counts: Record<string, number> = {
      pending: 0,
      arrived: 0,
      at_customer: 0,
      completed: 0,
      failed: 0,
    };

    for (const delivery of allDeliveries) {
      counts[delivery.status] = (counts[delivery.status] || 0) + 1;
    }

    return counts;
  }

  /**
   * Get the next delivery in sequence for a route
   *
   * **ASYNC:** This method is now async. Use await when calling.
   *
   * @param routeId - Route UUID
   * @returns Next pending delivery or null if none
   */
  public async findNextPending(routeId: string): Promise<Delivery | null> {
    const pending = await this.findPendingByRoute(routeId);
    return pending.length > 0 ? pending[0] : null;
  }

  /**
   * Update delivery status with timestamp
   *
   * **ASYNC:** This method is now async. Use await when calling.
   *
   * @param id - Delivery ID
   * @param status - New status
   */
  public async updateStatus(id: number, status: Delivery['status']): Promise<void> {
    const now = Math.floor(Date.now() / 1000);
    const updateData: Partial<Delivery> = {
      status,
      updated_at: now,
    };

    if (status === 'completed') {
      updateData.completed_at = now;
    }

    await this.update(id, updateData);
  }

  /**
   * Create a new delivery with timestamps
   *
   * **ASYNC:** This method is now async. Use await when calling.
   *
   * @param deliveryData - Delivery data (without timestamps)
   * @returns Insert result
   */
  public async createWithTimestamps(
    deliveryData: Omit<Delivery, 'id' | 'created_at' | 'updated_at'>
  ): Promise<InsertResult> {
    const now = Math.floor(Date.now() / 1000);
    return this.insert({
      ...deliveryData,
      created_at: now,
      updated_at: now,
    } as Omit<Delivery, 'id'>);
  }
}

/**
 * Singleton instance getter
 */
export const getDeliveryRepository = (): DeliveryRepository => {
  return new DeliveryRepository();
};

export default DeliveryRepository;
