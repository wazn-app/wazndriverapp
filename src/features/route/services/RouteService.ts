/**
 * Route Service
 *
 * Offline-first service that integrates API and data storage.
 * Implements cache-first pattern with background refresh.
 *
 * @reference Story 3.1: Route Download & Storage - Task 5
 */

import { RouteApiService, RouteApiError, RouteApiErrorCode } from '../api/RouteApiService';
import { RouteDataService } from '../data/RouteDataService';
import type { IRoute, IRouteFetchParams } from '../types';

/**
 * Route fetch result with offline mode indicator
 */
export interface IRouteFetchResult {
  route: IRoute | null;
  isOffline: boolean;
  fromCache: boolean;
  error?: string;
}

/**
 * Route Service
 *
 * Singleton service that orchestrates offline-first route operations.
 * 1. Try to load from cache (SQLite) for instant display
 * 2. Fetch from API if online
 * 3. Update cache with fresh data
 * 4. Return cached data if API fails
 */
export class RouteService {
  private static instance: RouteService;
  private apiService: RouteApiService;
  private dataService: RouteDataService;

  private constructor() {
    this.apiService = RouteApiService.getInstance();
    this.dataService = RouteDataService.getInstance();
  }

  /**
   * Initialize the service
   *
   * @param apiService - RouteApiService instance
   */
  public static initialize(apiService: RouteApiService): RouteService {
    if (!RouteService.instance) {
      RouteService.instance = new RouteService();
      RouteService.instance.apiService = apiService;
      RouteService.instance.dataService = RouteDataService.getInstance();
    }
    return RouteService.instance;
  }

  /**
   * Get the service instance
   *
   * @throws Error if service not initialized
   */
  public static getInstance(): RouteService {
    if (!RouteService.instance) {
      throw new Error('RouteService not initialized. Call initialize() first.');
    }
    return RouteService.instance;
  }

  /**
   * Fetch current route with offline-first pattern
   *
   * Strategy:
   * 1. Load cached route for instant display
   * 2. Fetch from API in parallel if available
   * 3. Return API data if successful, or cached if offline/error
   *
   * @param params - Fetch parameters
   * @param isOnline - Network connectivity status
   * @returns Fetch result with route and offline indicator
   * @reference Story 3.1: Task 5, Subtask 5.1
   */
  public async fetchCurrentRoute(
    params: IRouteFetchParams,
    isOnline: boolean
  ): Promise<IRouteFetchResult> {
    // Step 1: Try to load from cache first (for instant display)
    const cachedRoute = await this.dataService.getCurrentRoute(params.driverId);

    // If offline, return cached data immediately
    if (!isOnline) {
      if (cachedRoute) {
        return {
          route: cachedRoute,
          isOffline: true,
          fromCache: true,
        };
      }
      return {
        route: null,
        isOffline: true,
        fromCache: false,
        error: 'No cached route available. Please connect to internet.',
      };
    }

    // Step 2: Online - fetch from API
    try {
      const apiRoute = await this.apiService.fetchCurrentRoute(params);

      // Step 3: Update cache with fresh data
      await this.dataService.saveRoute(apiRoute);

      return {
        route: apiRoute,
        isOffline: false,
        fromCache: false,
      };
    } catch (error) {
      // API failed - fall back to cached data
      if (cachedRoute) {
        return {
          route: cachedRoute,
          isOffline: false, // Actually online, but using stale data
          fromCache: true,
          error: this.getUserFriendlyErrorMessage(error),
        };
      }

      // No cache and API failed
      return {
        route: null,
        isOffline: false,
        fromCache: false,
        error: this.getUserFriendlyErrorMessage(error),
      };
    }
  }

  /**
   * Refresh route from API (force refresh, ignore cache)
   *
   * @param params - Fetch parameters
   * @returns Fetch result
   * @reference Story 3.1: Task 5, Subtask 5.2
   */
  public async refreshRoute(params: IRouteFetchParams): Promise<IRouteFetchResult> {
    try {
      const apiRoute = await this.apiService.fetchCurrentRoute(params);

      // Update cache
      await this.dataService.saveRoute(apiRoute);

      return {
        route: apiRoute,
        isOffline: false,
        fromCache: false,
      };
    } catch (error) {
      // On refresh error, try to return cached data
      const cachedRoute = await this.dataService.getCurrentRoute(params.driverId);

      if (cachedRoute) {
        return {
          route: cachedRoute,
          isOffline: false,
          fromCache: true,
          error: this.getUserFriendlyErrorMessage(error),
        };
      }

      return {
        route: null,
        isOffline: false,
        fromCache: false,
        error: this.getUserFriendlyErrorMessage(error),
      };
    }
  }

  /**
   * Get cached route without API call
   *
   * @param driverId - Driver UUID
   * @returns Cached route or null
   */
  public async getCachedRoute(driverId: string): Promise<IRoute | null> {
    return await this.dataService.getCurrentRoute(driverId);
  }

  /**
   * Update route status in local storage
   *
   * @param routeId - Route UUID
   * @param status - New status
   */
  public async updateRouteStatus(routeId: string, status: IRoute['routeStatus']): Promise<void> {
    await this.dataService.updateRouteStatus(routeId, status);
  }

  /**
   * Convert API error to user-friendly message
   *
   * @param error - Error object
   * @returns User-friendly error message
   */
  private getUserFriendlyErrorMessage(error: unknown): string {
    if (error instanceof RouteApiError) {
      switch (error.code) {
        case RouteApiErrorCode.NETWORK_ERROR:
          return 'Network error. Please check your connection.';
        case RouteApiErrorCode.UNAUTHORIZED:
          return 'Session expired. Please log in again.';
        case RouteApiErrorCode.ROUTE_NOT_FOUND:
          return 'No route assigned for today.';
        case RouteApiErrorCode.SERVER_ERROR:
          return 'Server error. Please try again later.';
        default:
          return error.message;
      }
    }
    return 'Unable to load route. Please try again.';
  }
}

export default RouteService;
