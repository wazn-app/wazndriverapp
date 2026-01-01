/**
 * Route Feature Types
 *
 * TypeScript interfaces for Route entities.
 * Matches database schema from Story 2.1.
 *
 * @reference Story 3.1: Route Download & Storage
 */

/**
 * Route status enum
 */
export enum RouteStatus {
  DOWNLOADED = 'downloaded',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
}

/**
 * Delivery status enum
 */
export enum DeliveryStatus {
  PENDING = 'pending',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  FAILED = 'failed',
}

/**
 * Route entity interface (API response format)
 */
export interface IRoute {
  routeId: string;
  driverId: string;
  routeDate: number;
  totalDeliveries: number;
  totalPackages: number;
  routeStatus: RouteStatus;
  downloadedAt?: number;
  deliveries: IDelivery[];
}

/**
 * Delivery entity interface (API response format)
 */
export interface IDelivery {
  deliveryId: string;
  routeId: string;
  sequenceNumber: number;
  customerName: string;
  customerPhone?: string;
  address: string;
  latitude?: number;
  longitude?: number;
  packageCount: number;
  specialInstructions?: string;
  deliveryStatus: DeliveryStatus;
}

/**
 * API response wrapper for route data
 */
export interface IRouteApiResponse {
  success: true;
  data: IRoute;
}

/**
 * API error response
 */
export interface IApiErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

/**
 * Route fetch parameters
 */
export interface IRouteFetchParams {
  driverId: string;
  date?: number; // Unix timestamp, defaults to today
}

/**
 * Route state interface for Redux
 */
export interface IRouteState {
  currentRoute: IRoute | null;
  loading: boolean;
  error: string | null;
  isOfflineMode: boolean; // True when displaying cached data
}

export default IRoute;
