/**
 * Route Data Service
 *
 * Provides offline-first data operations for route entities.
 * All data operations write through to SQLite database immediately.
 *
 * **ASYNC MIGRATION:** All repository calls now use async/await (Story 0.4).
 *
 * @reference Story 2.3: Offline Data Storage - Task 2
 * @reference Story 3.1: Route Download & Storage - Task 5
 * @reference Story 0.4: Database Service Migration
 */

import { RouteRepository } from '@/services/database/repositories/RouteRepository';
import type { Route, InsertResult } from '@/services/database/types';
import type { IRoute } from '@/features/route/types';

/**
 * Maximum retry attempts for transient database lock errors
 */
const MAX_RETRY_ATTEMPTS = 3;
const RETRY_DELAY = 100;

/**
 * Route Data Service
 *
 * Singleton service for route data operations.
 * Follows same patterns as DeliveryDataService.
 */
export class RouteDataService {
  private static instance: RouteDataService;
  private routeRepo: RouteRepository;

  private constructor() {
    this.routeRepo = new RouteRepository();
  }

  public static getInstance(): RouteDataService {
    if (!RouteDataService.instance) {
      RouteDataService.instance = new RouteDataService();
    }
    return RouteDataService.instance;
  }

  public static resetInstance(): void {
    RouteDataService.instance = null as any;
  }

  /**
   * Get current (today's) route with deliveries
   *
   * @param driverId - Driver UUID
   * @returns Route with deliveries or null
   * @reference Story 3.1: Task 5, Subtask 5.1
   */
  public async getCurrentRoute(driverId: string): Promise<IRoute | null> {
    try {
      return await this.withRetry(() => this.routeRepo.findCurrentRoute(driverId));
    } catch (error) {
      this.handleError(error as Error, 'getCurrentRoute');
      return null;
    }
  }

  /**
   * Save route with deliveries (for API response data)
   *
   * @param apiRoute - Route data from API
   * @returns Insert result
   * @reference Story 3.1: Task 5, Subtask 5.2
   */
  public async saveRoute(apiRoute: IRoute): Promise<InsertResult> {
    return await this.withRetry(() => this.routeRepo.saveRoute(apiRoute));
  }

  /**
   * Get a route by route_id with deliveries
   *
   * @param routeId - Route UUID
   * @returns Route with deliveries or null
   */
  public async getRouteWithDeliveries(routeId: string): Promise<IRoute | null> {
    try {
      return await this.withRetry(() => this.routeRepo.findByRouteIdWithDeliveries(routeId));
    } catch (error) {
      this.handleError(error as Error, 'getRouteWithDeliveries');
      return null;
    }
  }

  /**
   * Get a route by route_id
   */
  public async getRouteById(routeId: string): Promise<Route | null> {
    try {
      return await this.withRetry(() => this.routeRepo.findByRouteId(routeId));
    } catch (error) {
      this.handleError(error as Error, 'getRouteById');
      return null;
    }
  }

  /**
   * Get all routes for a driver
   */
  public async getRoutesByDriver(driverId: string): Promise<Route[]> {
    try {
      return await this.withRetry(() => this.routeRepo.findByDriverId(driverId));
    } catch (error) {
      this.handleError(error as Error, 'getRoutesByDriver');
      return [];
    }
  }

  /**
   * Get in-progress route for a driver
   */
  public async getInProgressRoute(driverId: string): Promise<Route | null> {
    try {
      const routes = await this.withRetry(() =>
        this.routeRepo.findByDriverId(driverId, { status: 'in_progress' })
      );
      return routes.length > 0 ? routes[0] : null;
    } catch (error) {
      this.handleError(error as Error, 'getInProgressRoute');
      return null;
    }
  }

  /**
   * Update route status
   */
  public async updateRouteStatus(routeId: string, status: Route['status']): Promise<void> {
    await this.withRetry(async () => {
      const route = await this.routeRepo.findByRouteId(routeId);
      if (!route) {
        throw new Error(`Route not found: ${routeId}`);
      }
      await this.routeRepo.updateStatus(route.id, status);
    });
  }

  /**
   * Create a new route
   */
  public async createRoute(
    routeData: Omit<Route, 'id' | 'created_at' | 'updated_at'>
  ): Promise<InsertResult> {
    return await this.withRetry(() => {
      const now = Math.floor(Date.now() / 1000);
      return this.routeRepo.insert({
        ...routeData,
        created_at: now,
        updated_at: now,
      } as Omit<Route, 'id'>);
    });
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

  private handleError(error: Error, operation: string): void {
    console.error(`[RouteDataService] Error in ${operation}:`, {
      message: error.message,
      code: (error as any).code,
    });
  }
}

export default RouteDataService;
