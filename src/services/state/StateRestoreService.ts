/**
 * State Restore Service
 *
 * Handles crash recovery and state restoration for delivery workflows.
 * Saves workflow state to database on each status transition.
 *
 * **ASYNC MIGRATION:** All repository calls now use async/await (Story 0.4).
 *
 * @reference Story 2.3: Offline Data Storage - Task 3
 * @reference Story 0.4: Database Service Migration
 */

import { SettingsRepository } from '@/services/database/repositories/SettingsRepository';
import { DeliveryRepository } from '@/services/database/repositories/DeliveryRepository';
import { RouteRepository } from '@/services/database/repositories/RouteRepository';
import type { Delivery } from '@/services/database/types';

const MAX_RETRY_ATTEMPTS = 3;
const RETRY_DELAY = 100;

/**
 * Workflow state interface
 */
export interface IWorkflowState {
  deliveryId: string;
  routeId: string;
  currentStatus: Delivery['status'];
  lastUpdated: number; // Unix timestamp
  metadata?: Record<string, unknown>;
}

/**
 * State Restore Service
 *
 * Singleton service for managing app state persistence and restoration.
 */
export class StateRestoreService {
  private static instance: StateRestoreService;
  private settingsRepo: SettingsRepository;
  private deliveryRepo: DeliveryRepository;
  private routeRepo: RouteRepository;

  private constructor() {
    this.settingsRepo = new SettingsRepository();
    this.deliveryRepo = new DeliveryRepository();
    this.routeRepo = new RouteRepository();
  }

  public static getInstance(): StateRestoreService {
    if (!StateRestoreService.instance) {
      StateRestoreService.instance = new StateRestoreService();
    }
    return StateRestoreService.instance;
  }

  public static resetInstance(): void {
    StateRestoreService.instance = null as any;
  }

  /**
   * Restore active deliveries on app startup
   *
   * @returns Array of deliveries that were in progress
   */
  public async restoreActiveDeliveries(): Promise<Delivery[]> {
    try {
      return await this.withRetry(async () => {
        const allDeliveries = await this.deliveryRepo.findByStatus('pending');
        const inProgress = await this.deliveryRepo.findByStatus('arrived');
        const atCustomer = await this.deliveryRepo.findByStatus('at_customer');

        return [...allDeliveries, ...inProgress, ...atCustomer];
      });
    } catch (error) {
      console.error('[StateRestoreService] Error restoring active deliveries:', error);
      return [];
    }
  }

  /**
   * Save workflow state for crash recovery
   *
   * @param deliveryId - Delivery UUID
   * @param state - Workflow state to save
   */
  public async saveWorkflowState(deliveryId: string, state: IWorkflowState): Promise<void> {
    try {
      await this.withRetry(async () => {
        await this.settingsRepo.setJsonValue(`workflow_${deliveryId}`, state);
      });
    } catch (error) {
      console.error('[StateRestoreService] Error saving workflow state:', error);
      throw error;
    }
  }

  /**
   * Restore workflow state after crash
   *
   * @param deliveryId - Delivery UUID
   * @returns Workflow state or null
   */
  public async restoreWorkflowState(deliveryId: string): Promise<IWorkflowState | null> {
    try {
      return await this.withRetry(async () => {
        return await this.settingsRepo.getJsonValue<IWorkflowState>(`workflow_${deliveryId}`);
      });
    } catch (error) {
      console.error('[StateRestoreService] Error restoring workflow state:', error);
      return null;
    }
  }

  /**
   * Clear workflow state after completion
   *
   * @param deliveryId - Delivery UUID
   */
  public async clearWorkflowState(deliveryId: string): Promise<void> {
    try {
      await this.withRetry(async () => {
        await this.settingsRepo.deleteKey(`workflow_${deliveryId}`);
      });
    } catch (error) {
      console.error('[StateRestoreService] Error clearing workflow state:', error);
    }
  }

  /**
   * Check if delivery has incomplete workflow
   *
   * @param deliveryId - Delivery UUID
   * @returns true if workflow state exists
   */
  public async hasWorkflowState(deliveryId: string): Promise<boolean> {
    try {
      return await this.withRetry(async () => {
        return await this.settingsRepo.hasKey(`workflow_${deliveryId}`);
      });
    } catch (error) {
      console.error('[StateRestoreService] Error checking workflow state:', error);
      return false;
    }
  }

  /**
   * Get active route for a driver
   *
   * @param driverId - Driver UUID
   * @returns Active route or null
   */
  public async getActiveRoute(driverId: string): Promise<{
    routeId: string;
    deliveryId: string | null;
  } | null> {
    try {
      return await this.withRetry(async () => {
        const routes = await this.routeRepo.findByDriverId(driverId, { status: 'in_progress' });

        if (routes.length === 0) {
          return null;
        }

        const route = routes[0];
        // Find the first pending delivery for this route
        const deliveries = await this.deliveryRepo.findByRouteId(route.route_id);
        const nextDelivery = deliveries.find(d => d.status === 'pending' || d.status === 'arrived');

        return {
          routeId: route.route_id,
          deliveryId: nextDelivery?.delivery_id || null,
        };
      });
    } catch (error) {
      console.error('[StateRestoreService] Error getting active route:', error);
      return null;
    }
  }

  /**
   * Restore delivery workflow state after crash
   *
   * Combines saved workflow state with current delivery state to rebuild
   * the complete workflow context for resuming a delivery.
   *
   * @param deliveryId - Delivery UUID
   * @returns Complete workflow state or null if not found
   */
  public async restoreDeliveryWorkflow(deliveryId: string): Promise<{
    delivery: Delivery;
    workflowState: IWorkflowState | null;
  } | null> {
    try {
      return await this.withRetry(async () => {
        const delivery = await this.deliveryRepo.findByDeliveryId(deliveryId);
        if (!delivery) {
          return null;
        }

        const workflowState = await this.settingsRepo.getJsonValue<IWorkflowState>(
          `workflow_${deliveryId}`
        );

        return {
          delivery,
          workflowState,
        };
      });
    } catch (error) {
      console.error('[StateRestoreService] Error restoring delivery workflow:', error);
      return null;
    }
  }

  private async withRetry<T>(operation: () => Promise<T>): Promise<T> {
    let lastError: Error | undefined;
    for (let attempt = 0; attempt < MAX_RETRY_ATTEMPTS; attempt++) {
      try {
        return await operation();
      } catch (error) {
        lastError = error as Error;
        const errorCode = (error as any).code;
        if (
          attempt < MAX_RETRY_ATTEMPTS - 1 &&
          (errorCode === 'SQLITE_LOCKED' ||
           errorCode === 'SQLITE_BUSY' ||
           lastError.message.includes('locked'))
        ) {
          await new Promise(resolve => setTimeout(resolve, RETRY_DELAY * (attempt + 1)));
          continue;
        }
        throw error;
      }
    }
    throw lastError || new Error('Operation failed');
  }
}

export default StateRestoreService;
