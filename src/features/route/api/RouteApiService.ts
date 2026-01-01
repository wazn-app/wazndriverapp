/**
 * Route API Service
 *
 * API client for fetching route data from Control Tower backend.
 * Integrates with ControlTowerApi for HTTP communication.
 *
 * @reference Story 3.1: Route Download & Storage - Task 2
 */

import { ControlTowerApi } from '@/services/api/controlTowerApi';
import type { IRoute, IRouteApiResponse, IRouteFetchParams, IApiErrorResponse } from '../types';

/**
 * Route API endpoints
 */
const ROUTE_ENDPOINTS = {
  GET_CURRENT_ROUTE: '/routes/current',
  GET_ROUTE_BY_DATE: '/routes/by-date',
  GET_ROUTE_BY_ID: '/routes/:routeId',
} as const;

/**
 * Error codes from Control Tower API
 */
export enum RouteApiErrorCode {
  NETWORK_ERROR = 'NETWORK_ERROR',
  UNAUTHORIZED = 'UNAUTHORIZED',
  ROUTE_NOT_FOUND = 'ROUTE_NOT_FOUND',
  SERVER_ERROR = 'SERVER_ERROR',
  UNKNOWN_ERROR = 'UNKNOWN_ERROR',
}

/**
 * Route API error class
 */
export class RouteApiError extends Error {
  constructor(
    public code: RouteApiErrorCode,
    message: string,
    public details?: unknown
  ) {
    super(message);
    this.name = 'RouteApiError';
  }
}

/**
 * Route API Service
 *
 * Singleton service for route API operations.
 * Uses ControlTowerApi for HTTP requests with JWT authentication.
 */
export class RouteApiService {
  private static instance: RouteApiService;
  private apiClient: ControlTowerApi;

  private constructor(apiClient: ControlTowerApi) {
    this.apiClient = apiClient;
  }

  /**
   * Initialize the service with API client
   *
   * @param apiClient - ControlTowerApi instance
   */
  public static initialize(apiClient: ControlTowerApi): RouteApiService {
    if (!RouteApiService.instance) {
      RouteApiService.instance = new RouteApiService(apiClient);
    }
    return RouteApiService.instance;
  }

  /**
   * Get the service instance
   *
   * @throws Error if service not initialized
   */
  public static getInstance(): RouteApiService {
    if (!RouteApiService.instance) {
      throw new Error('RouteApiService not initialized. Call initialize() first.');
    }
    return RouteApiService.instance;
  }

  /**
   * Fetch current route for driver
   *
   * @param params - Fetch parameters (driverId, optional date)
   * @returns Route data
   * @throws RouteApiError on failure
   * @reference Story 3.1: Task 2, Subtask 2.1
   */
  public async fetchCurrentRoute(params: IRouteFetchParams): Promise<IRoute> {
    try {
      const queryParams = params.date
        ? { driverId: params.driverId, date: params.date }
        : { driverId: params.driverId };

      const response = await this.apiClient.get<IRouteApiResponse>(
        ROUTE_ENDPOINTS.GET_CURRENT_ROUTE,
        queryParams
      );

      return response.data;
    } catch (error) {
      throw this.handleError(error, 'fetchCurrentRoute');
    }
  }

  /**
   * Fetch route by route ID
   *
   * @param routeId - Route UUID
   * @returns Route data
   * @throws RouteApiError on failure
   * @reference Story 3.1: Task 2, Subtask 2.2
   */
  public async fetchRouteById(routeId: string): Promise<IRoute> {
    try {
      const endpoint = ROUTE_ENDPOINTS.GET_ROUTE_BY_ID.replace(':routeId', routeId);
      const response = await this.apiClient.get<IRouteApiResponse>(endpoint);

      return response.data;
    } catch (error) {
      throw this.handleError(error, 'fetchRouteById');
    }
  }

  /**
   * Check if API error is a 404 (route not found)
   *
   * @param error - Error object
   * @returns true if 404 error
   */
  public isRouteNotFoundError(error: unknown): boolean {
    if (error instanceof RouteApiError) {
      return error.code === RouteApiErrorCode.ROUTE_NOT_FOUND;
    }
    return false;
  }

  /**
   * Check if API error is network-related
   *
   * @param error - Error object
   * @returns true if network error
   */
  public isNetworkError(error: unknown): boolean {
    if (error instanceof RouteApiError) {
      return error.code === RouteApiErrorCode.NETWORK_ERROR;
    }
    // Also check for raw axios network errors
    if (error instanceof Error) {
      return (
        error.message.includes('Network Error') ||
        error.message.includes('timeout') ||
        error.message.includes('ECONNABORTED')
      );
    }
    return false;
  }

  /**
   * Handle API errors and convert to RouteApiError
   *
   * @param error - Raw error from axios or API
   * @param operation - Operation that failed
   * @returns RouteApiError
   */
  private handleError(error: unknown, operation: string): RouteApiError {
    // Network error (no response)
    if (error instanceof Error && error.message.includes('Network Error')) {
      return new RouteApiError(
        RouteApiErrorCode.NETWORK_ERROR,
        `Network error while fetching route. Please check your connection.`,
        { operation }
      );
    }

    // Axios error with response
    const axiosError = error as any;
    if (axiosError.response) {
      const status = axiosError.response.status;
      const data = axiosError.response.data as IApiErrorResponse;

      switch (status) {
        case 401:
          return new RouteApiError(
            RouteApiErrorCode.UNAUTHORIZED,
            'Session expired. Please log in again.',
            { operation }
          );
        case 404:
          return new RouteApiError(
            RouteApiErrorCode.ROUTE_NOT_FOUND,
            'No route assigned for this date.',
            { operation }
          );
        case 500:
        case 502:
        case 503:
          return new RouteApiError(
            RouteApiErrorCode.SERVER_ERROR,
            'Server error. Please try again later.',
            { operation, status }
          );
        default:
          return new RouteApiError(
            RouteApiErrorCode.UNKNOWN_ERROR,
            data?.error?.message || 'Unknown error occurred',
            { operation, status, details: data?.error?.details }
          );
      }
    }

    // Timeout error
    if (error instanceof Error && error.message.includes('timeout')) {
      return new RouteApiError(
        RouteApiErrorCode.NETWORK_ERROR,
        'Request timed out. Please check your connection.',
        { operation }
      );
    }

    // Unknown error
    return new RouteApiError(
      RouteApiErrorCode.UNKNOWN_ERROR,
      error instanceof Error ? error.message : 'Unknown error occurred',
      { operation }
    );
  }
}

export default RouteApiService;
