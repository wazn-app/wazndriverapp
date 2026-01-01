/**
 * Delivery List Service
 *
 * Business logic for delivery list screen.
 * Handles sorting, filtering, and progress calculation.
 *
 * @reference Story 3.2: Delivery List Screen - Task 1
 */

import type { IDelivery } from '../types';
import { DeliveryStatus } from '../types';

/**
 * Delivery filter type
 */
export type DeliveryFilterType = 'all' | 'pending' | 'completed';

/**
 * Delivery list statistics
 */
export interface IDeliveryListStats {
  total: number;
  completed: number;
  pending: number;
  inProgress: number;
  failed: number;
  remaining: number;
  progressPercentage: number;
}

/**
 * Processed delivery with computed properties
 */
export interface IProcessedDelivery extends IDelivery {
  isNextDelivery: boolean;
  displayOrder: number;
}

/**
 * Delivery List Service
 *
 * Pure functions for delivery list operations.
 * No side effects, easy to test.
 */
export class DeliveryListService {
  /**
   * Calculate delivery statistics
   *
   * @param deliveries - Array of deliveries
   * @returns Statistics object
   */
  public static calculateStats(deliveries: IDelivery[]): IDeliveryListStats {
    const total = deliveries.length;
    const completed = deliveries.filter(d => d.deliveryStatus === DeliveryStatus.COMPLETED).length;
    const pending = deliveries.filter(d => d.deliveryStatus === DeliveryStatus.PENDING).length;
    const inProgress = deliveries.filter(d => d.deliveryStatus === DeliveryStatus.IN_PROGRESS).length;
    const failed = deliveries.filter(d => d.deliveryStatus === DeliveryStatus.FAILED).length;
    const remaining = total - completed;
    const progressPercentage = total === 0 ? 0 : Math.round((completed / total) * 100);

    return {
      total,
      completed,
      pending,
      inProgress,
      failed,
      remaining,
      progressPercentage,
    };
  }

  /**
   * Sort deliveries by sequence number (optimized route order)
   *
   * @param deliveries - Array of deliveries
   * @returns Sorted deliveries
   */
  public static sortBySequence(deliveries: IDelivery[]): IDelivery[] {
    return [...deliveries].sort((a, b) => a.sequenceNumber - b.sequenceNumber);
  }

  /**
   * Sort deliveries with completed items at bottom
   *
   * @param deliveries - Array of deliveries
   * @returns Sorted deliveries with completed at end
   */
  public static sortWithCompletedLast(deliveries: IDelivery[]): IDelivery[] {
    return [...deliveries].sort((a, b) => {
      // Both completed or both not completed - sort by sequence
      const aCompleted = a.deliveryStatus === DeliveryStatus.COMPLETED;
      const bCompleted = b.deliveryStatus === DeliveryStatus.COMPLETED;

      if (aCompleted === bCompleted) {
        return a.sequenceNumber - b.sequenceNumber;
      }

      // Completed items go last
      return aCompleted ? 1 : -1;
    });
  }

  /**
   * Filter deliveries by status
   *
   * @param deliveries - Array of deliveries (IDelivery or IProcessedDelivery)
   * @param filter - Filter type
   * @returns Filtered deliveries (preserves input type)
   */
  public static filterByStatus<T extends IDelivery>(
    deliveries: T[],
    filter: DeliveryFilterType
  ): T[] {
    switch (filter) {
      case 'pending':
        return deliveries.filter(d =>
          d.deliveryStatus === DeliveryStatus.PENDING ||
          d.deliveryStatus === DeliveryStatus.IN_PROGRESS
        );
      case 'completed':
        return deliveries.filter(d => d.deliveryStatus === DeliveryStatus.COMPLETED);
      case 'all':
      default:
        return deliveries;
    }
  }

  /**
   * Find the next pending delivery
   *
   * @param deliveries - Array of deliveries
   * @returns Next pending delivery or undefined
   */
  public static findNextDelivery(deliveries: IDelivery[]): IDelivery | undefined {
    // Find first non-completed delivery by sequence order
    const sorted = this.sortBySequence(deliveries);
    return sorted.find(d =>
      d.deliveryStatus !== DeliveryStatus.COMPLETED &&
      d.deliveryStatus !== DeliveryStatus.FAILED
    );
  }

  /**
   * Process deliveries with computed properties for display
   *
   * @param deliveries - Array of deliveries
   * @param sortCompletedLast - Whether to sort completed deliveries last
   * @returns Processed deliveries with computed properties
   */
  public static processDeliveries(
    deliveries: IDelivery[],
    sortCompletedLast: boolean = true
  ): IProcessedDelivery[] {
    const sorted = sortCompletedLast
      ? this.sortWithCompletedLast(deliveries)
      : this.sortBySequence(deliveries);

    const nextDelivery = this.findNextDelivery(deliveries);

    return sorted.map((delivery, index) => ({
      ...delivery,
      isNextDelivery: nextDelivery?.deliveryId === delivery.deliveryId,
      displayOrder: index + 1,
    }));
  }

  /**
   * Get the number of pending deliveries (pending + in_progress)
   *
   * @param deliveries - Array of deliveries
   * @returns Count of pending deliveries
   */
  public static getPendingCount(deliveries: IDelivery[]): number {
    return deliveries.filter(d =>
      d.deliveryStatus === DeliveryStatus.PENDING ||
      d.deliveryStatus === DeliveryStatus.IN_PROGRESS
    ).length;
  }

  /**
   * Get the number of completed deliveries
   *
   * @param deliveries - Array of deliveries
   * @returns Count of completed deliveries
   */
  public static getCompletedCount(deliveries: IDelivery[]): number {
    return deliveries.filter(d => d.deliveryStatus === DeliveryStatus.COMPLETED).length;
  }
}

export default DeliveryListService;
