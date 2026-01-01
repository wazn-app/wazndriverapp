/**
 * Route Slice
 *
 * Redux slice for route state management.
 * Handles current route data, loading states, and error handling.
 *
 * @reference Story 3.1: Route Download & Storage - Task 4
 */

import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { IRoute } from '../types';
import { DeliveryStatus } from '../types';

/**
 * Route state interface
 */
export interface IRouteState {
  currentRoute: IRoute | null;
  loading: boolean;
  refreshing: boolean; // Separate loading state for pull-to-refresh
  error: string | null;
  isOfflineMode: boolean; // True when displaying cached data without network
  lastFetchTime: number | null; // Unix timestamp of last successful fetch
}

/**
 * Initial state
 */
const initialState: IRouteState = {
  currentRoute: null,
  loading: false,
  refreshing: false,
  error: null,
  isOfflineMode: false,
  lastFetchTime: null,
};

/**
 * Redux slice for route state
 */
const routeSlice = createSlice({
  name: 'route',
  initialState,
  reducers: {
    /**
     * Start route fetch operation
     */
    fetchRouteStart: (state) => {
      state.loading = true;
      state.error = null;
      state.isOfflineMode = false;
    },

    /**
     * Start route refresh operation (pull-to-refresh)
     */
    refreshRouteStart: (state) => {
      state.refreshing = true;
      state.error = null;
    },

    /**
     * Handle successful route fetch
     */
    fetchRouteSuccess: (state, action: PayloadAction<{ route: IRoute; isOffline?: boolean }>) => {
      state.loading = false;
      state.refreshing = false;
      state.currentRoute = action.payload.route;
      state.error = null;
      state.isOfflineMode = action.payload.isOffline || false;
      state.lastFetchTime = Math.floor(Date.now() / 1000);
    },

    /**
     * Handle route fetch failure
     */
    fetchRouteFailure: (state, action: PayloadAction<{ error: string; isOffline?: boolean }>) => {
      state.loading = false;
      state.refreshing = false;
      state.error = action.payload.error;
      // If we have cached data and offline mode is true, show it
      state.isOfflineMode = action.payload.isOffline || false;
    },

    /**
     * Clear route error
     */
    clearError: (state) => {
      state.error = null;
    },

    /**
     * Clear current route (e.g., on logout)
     */
    clearRoute: (state) => {
      state.currentRoute = null;
      state.loading = false;
      state.refreshing = false;
      state.error = null;
      state.isOfflineMode = false;
      state.lastFetchTime = null;
    },

    /**
     * Update delivery status in current route
     * Used when delivery status changes during execution
     */
    updateDeliveryStatus: (
      state,
      action: PayloadAction<{ deliveryId: string; deliveryStatus: DeliveryStatus }>
    ) => {
      if (state.currentRoute) {
        const delivery = state.currentRoute.deliveries.find(
          (d) => d.deliveryId === action.payload.deliveryId
        );
        if (delivery) {
          delivery.deliveryStatus = action.payload.deliveryStatus;
        }
      }
    },

    /**
     * Update route status
     */
    updateRouteStatus: (state, action: PayloadAction<IRoute['routeStatus']>) => {
      if (state.currentRoute) {
        state.currentRoute.routeStatus = action.payload;
      }
    },
  },
});

export const {
  fetchRouteStart,
  refreshRouteStart,
  fetchRouteSuccess,
  fetchRouteFailure,
  clearError,
  clearRoute,
  updateDeliveryStatus,
  updateRouteStatus,
} = routeSlice.actions;

export default routeSlice.reducer;

// ============================================================================
// Selectors
// ============================================================================

import { RootState } from '@/core/store/store';

/**
 * Select current route
 */
export const selectCurrentRoute = (state: RootState): IRoute | null =>
  state.route.currentRoute;

/**
 * Select route loading state
 */
export const selectRouteLoading = (state: RootState): boolean =>
  state.route.loading;

/**
 * Select route refreshing state
 */
export const selectRouteRefreshing = (state: RootState): boolean =>
  state.route.refreshing;

/**
 * Select route error
 */
export const selectRouteError = (state: RootState): string | null =>
  state.route.error;

/**
 * Select offline mode flag
 */
export const selectRouteOfflineMode = (state: RootState): boolean =>
  state.route.isOfflineMode;

/**
 * Select last fetch time
 */
export const selectRouteLastFetchTime = (state: RootState): number | null =>
  state.route.lastFetchTime;

/**
 * Select whether route has data
 */
export const selectHasRoute = (state: RootState): boolean =>
  state.route.currentRoute !== null;

/**
 * Select delivery count for current route
 */
export const selectDeliveryCount = (state: RootState): number =>
  state.route.currentRoute?.totalDeliveries || 0;

/**
 * Select completed delivery count
 */
export const selectCompletedDeliveryCount = (state: RootState): number => {
  if (!state.route.currentRoute) return 0;
  return state.route.currentRoute.deliveries.filter(
    (d) => d.deliveryStatus === DeliveryStatus.COMPLETED
  ).length;
};

/**
 * Select pending delivery count
 */
export const selectPendingDeliveryCount = (state: RootState): number => {
  if (!state.route.currentRoute) return 0;
  return state.route.currentRoute.deliveries.filter(
    (d) => d.deliveryStatus === DeliveryStatus.PENDING || d.deliveryStatus === DeliveryStatus.IN_PROGRESS
  ).length;
};
