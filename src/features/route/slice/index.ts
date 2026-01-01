/**
 * Route Slice Exports
 *
 * @reference Story 3.1: Route Download & Storage
 */

export { default as routeReducer } from './routeSlice';
export type { IRouteState } from './routeSlice';

// Actions
export {
  fetchRouteStart,
  refreshRouteStart,
  fetchRouteSuccess,
  fetchRouteFailure,
  clearError,
  clearRoute,
  updateDeliveryStatus,
  updateRouteStatus,
} from './routeSlice';

// Selectors
export {
  selectCurrentRoute,
  selectRouteLoading,
  selectRouteRefreshing,
  selectRouteError,
  selectRouteOfflineMode,
  selectRouteLastFetchTime,
  selectHasRoute,
  selectDeliveryCount,
  selectCompletedDeliveryCount,
  selectPendingDeliveryCount,
} from './routeSlice';
