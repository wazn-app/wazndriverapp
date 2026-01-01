/**
 * Delivery Detail Service
 *
 * Business logic for delivery detail screen.
 * Handles data fetching, status updates, and exception reporting.
 *
 * @reference Story 3.3: Delivery Detail View
 */

import type { IDelivery } from '../types';
import { DeliveryStatus } from '../types';
import { DeliveryRepository } from '@/services/database/repositories/DeliveryRepository';
import type { Delivery } from '@/services/database/types';

/**
 * Exception type for delivery failures
 */
export type ExceptionType = 'notHome' | 'wrongAddress' | 'damaged' | 'refused' | 'other';

/**
 * Status update result
 */
export interface IStatusUpdateResult {
  success: boolean;
  error?: string;
}

/**
 * Delivery detail with database properties
 */
export interface IDeliveryDetail extends IDelivery {
  id?: number; // Database ID for updates
  completedAt?: number;
}

/**
 * Exception configuration
 */
export const EXCEPTION_TYPES: Record<ExceptionType, string> = {
  notHome: 'deliveryDetail.exceptions.notHome',
  wrongAddress: 'deliveryDetail.exceptions.wrongAddress',
  damaged: 'deliveryDetail.exceptions.damaged',
  refused: 'deliveryDetail.exceptions.refused',
  other: 'deliveryDetail.exceptions.other',
} as const;

/**
 * Status configuration matching DeliveryCard patterns
 */
export const STATUS_CONFIG = {
  [DeliveryStatus.PENDING]: {
    bgColor: 'bg-gray-100 dark:bg-gray-800',
    badgeColor: 'bg-gray-400',
    label: 'deliveryDetail.status.pending',
  },
  [DeliveryStatus.IN_PROGRESS]: {
    bgColor: 'bg-blue-50 dark:bg-blue-900/20',
    badgeColor: 'bg-blue-500',
    label: 'deliveryDetail.status.inProgress',
  },
  [DeliveryStatus.COMPLETED]: {
    bgColor: 'bg-green-50 dark:bg-green-900/20',
    badgeColor: 'bg-success',
    label: 'deliveryDetail.status.completed',
  },
  [DeliveryStatus.FAILED]: {
    bgColor: 'bg-red-50 dark:bg-red-900/20',
    badgeColor: 'bg-danger',
    label: 'deliveryDetail.status.failed',
  },
} as const;

/**
 * Delivery Detail Service
 *
 * Business logic for delivery detail operations.
 */
export class DeliveryDetailService {
  private static repository = new DeliveryRepository();

  /**
   * Fetch delivery by ID from database
   *
   * @param deliveryId - Delivery UUID
   * @returns Delivery detail or null if not found
   */
  public static async fetchDelivery(deliveryId: string): Promise<Delivery | null> {
    try {
      return await this.repository.findByDeliveryId(deliveryId);
    } catch (error) {
      console.error('Error fetching delivery:', error);
      return null;
    }
  }

  /**
   * Convert database Delivery to IDeliveryDetail (API format)
   *
   * Maps database snake_case to API camelCase properties.
   * Also maps database status values to DeliveryStatus enum.
   *
   * @param delivery - Database delivery entity
   * @returns Delivery detail for display
   */
  public static toDeliveryDetail(delivery: Delivery): IDeliveryDetail {
    // Map database status values to DeliveryStatus enum
    // Database: 'pending' | 'arrived' | 'at_customer' | 'completed' | 'failed'
    // API:      'pending' | 'in_progress' (arrived/at_customer) | 'completed' | 'failed'
    const statusMap: Record<Delivery['status'], DeliveryStatus> = {
      'pending': DeliveryStatus.PENDING,
      'arrived': DeliveryStatus.IN_PROGRESS,
      'at_customer': DeliveryStatus.IN_PROGRESS,
      'completed': DeliveryStatus.COMPLETED,
      'failed': DeliveryStatus.FAILED,
    };

    return {
      id: delivery.id,
      deliveryId: delivery.delivery_id,
      routeId: delivery.route_id,
      sequenceNumber: delivery.sequence,
      customerName: delivery.customer_name,
      customerPhone: delivery.customer_phone,
      address: delivery.address,
      latitude: delivery.latitude,
      longitude: delivery.longitude,
      packageCount: delivery.package_count || 0,
      specialInstructions: delivery.special_instructions,
      deliveryStatus: statusMap[delivery.status],
      completedAt: delivery.completed_at,
    };
  }

  /**
   * Check if delivery can be modified (not completed)
   *
   * @param status - Current delivery status
   * @returns True if delivery can be modified
   */
  public static isModifiable(status: DeliveryStatus): boolean {
    return status === DeliveryStatus.PENDING || status === DeliveryStatus.IN_PROGRESS;
  }

  /**
   * Check if delivery can be marked as in-progress
   *
   * @param status - Current delivery status
   * @returns True if delivery can be marked as in-progress
   */
  public static canMarkInProgress(status: DeliveryStatus): boolean {
    return status === DeliveryStatus.PENDING;
  }

  /**
   * Check if delivery can be marked as complete
   *
   * @param status - Current delivery status
   * @returns True if delivery can be marked as complete
   */
  public static canMarkComplete(status: DeliveryStatus): boolean {
    return status === DeliveryStatus.IN_PROGRESS;
  }

  /**
   * Check if GPS coordinates are available
   *
   * @param delivery - Delivery detail
   * @returns True if latitude and longitude are present
   */
  public static hasCoordinates(delivery: IDeliveryDetail | null): boolean {
    return !!(delivery?.latitude && delivery?.longitude);
  }

  /**
   * Format completion timestamp for display
   *
   * @param timestamp - Unix timestamp
   * @returns Formatted time string (e.g., "14:30")
   */
  public static formatCompletionTime(timestamp: number | undefined): string | null {
    if (!timestamp) return null;
    const date = new Date(timestamp * 1000);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
  }

  /**
   * Update delivery status
   *
   * @param deliveryId - Database delivery ID
   * @param newStatus - New delivery status
   * @returns Status update result
   */
  public static async updateStatus(
    deliveryId: number,
    newStatus: DeliveryStatus
  ): Promise<IStatusUpdateResult> {
    try {
      // Map DeliveryStatus enum to database status string values
      // Note: API uses 'in_progress' but database uses 'arrived' for the same concept
      const statusMap: Record<DeliveryStatus, Delivery['status']> = {
        [DeliveryStatus.PENDING]: 'pending',
        [DeliveryStatus.IN_PROGRESS]: 'arrived', // Map to 'arrived' in database
        [DeliveryStatus.COMPLETED]: 'completed',
        [DeliveryStatus.FAILED]: 'failed',
      };

      await this.repository.updateStatus(deliveryId, statusMap[newStatus]);
      return { success: true };
    } catch (error) {
      console.error('Error updating delivery status:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Report delivery exception
   *
   * Marks delivery as failed with exception reason.
   *
   * ⚠️ LIMITATION: Exception details (type, notes) are logged to console only
   * Full storage implementation deferred to Story 4.6 (delivery_events table)
   * UI shows success but exception notes are NOT persisted across app restarts
   *
   * @param deliveryId - Database delivery ID
   * @param exceptionType - Type of exception
   * @param notes - Optional additional notes
   * @returns Status update result
   */
  public static async reportException(
    deliveryId: number,
    exceptionType: ExceptionType,
    notes?: string
  ): Promise<IStatusUpdateResult> {
    try {
      // Update status to failed (use database status string)
      await this.repository.updateStatus(deliveryId, 'failed');

      // LIMITATION: Exception type and notes logged to console only
      // Full implementation pending Story 4.6 (delivery_events table)
      console.info(`Exception [${exceptionType}] for delivery ${deliveryId}`);
      if (notes) {
        console.info(`  Notes: ${notes}`);
      }

      return { success: true };
    } catch (error) {
      console.error('Error reporting exception:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Add delivery note
   *
   * ⚠️ LIMITATION: Notes are logged to console only
   * Full storage implementation deferred to Story 4.6 (delivery_events table)
   * UI shows success but notes are NOT persisted across app restarts
   *
   * @param deliveryId - Database delivery ID
   * @param note - Note content
   * @returns Status result
   */
  public static async addNote(deliveryId: number, note: string): Promise<IStatusUpdateResult> {
    try {
      // LIMITATION: Note logged to console only
      // Full implementation pending Story 4.6 (delivery_events table)
      console.info(`Note for delivery ${deliveryId}: ${note}`);
      return { success: true };
    } catch (error) {
      console.error('Error adding note:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Get status config for a delivery status
   *
   * @param status - Delivery status
   * @returns Status configuration
   */
  public static getStatusConfig(status: DeliveryStatus) {
    return STATUS_CONFIG[status];
  }
}

export default DeliveryDetailService;
