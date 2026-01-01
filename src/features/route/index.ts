/**
 * Route Feature Module
 *
 * Provides route download, storage, and display functionality.
 * Integrates with Control Tower API for route fetching and SQLite for offline storage.
 *
 * @reference Story 3.1: Route Download & Storage
 */

// Types
export type {
  IRoute,
  IDelivery,
  IRouteApiResponse,
  IApiErrorResponse,
  IRouteFetchParams,
  IRouteState,
} from './types';
export { RouteStatus, DeliveryStatus } from './types';

// Data Service (offline-first)
export { RouteDataService } from './data';

// API Service (Control Tower integration)
export { RouteApiService, RouteApiError, RouteApiErrorCode } from './api';

// Redux Slice
export * from './slice';

// Offline-First Service (orchestrates API + Data)
export { RouteService } from './services';
export type { IRouteFetchResult } from './services';
