/**
 * Route Slice Tests
 *
 * Tests for Redux route slice state management.
 *
 * @reference Story 3.1: Route Download & Storage - Task 8
 */

import routeReducer from '../routeSlice';
import { fetchRouteStart, fetchRouteSuccess, fetchRouteFailure, updateRouteStatus, updateDeliveryStatus } from '../routeSlice';
import type { IRoute } from '../../types';
import { RouteStatus, DeliveryStatus } from '../../types';

/**
 * Helper to create a mock route
 */
function createMockRoute(overrides?: Partial<IRoute>): IRoute {
  return {
    routeId: 'test-route-123',
    driverId: 'driver-001',
    routeDate: Math.floor(Date.now() / 1000),
    totalDeliveries: 5,
    totalPackages: 10,
    routeStatus: RouteStatus.DOWNLOADED,
    downloadedAt: Math.floor(Date.now() / 1000),
    deliveries: [
      {
        deliveryId: 'delivery-1',
        routeId: 'test-route-123',
        sequenceNumber: 1,
        customerName: 'Test Customer',
        address: '123 Test Street',
        packageCount: 2,
        deliveryStatus: DeliveryStatus.PENDING,
      },
      {
        deliveryId: 'delivery-2',
        routeId: 'test-route-123',
        sequenceNumber: 2,
        customerName: 'Another Customer',
        address: '456 Another Street',
        packageCount: 3,
        deliveryStatus: DeliveryStatus.COMPLETED,
      },
    ],
    ...overrides,
  };
}

describe('routeSlice', () => {
  const initialState = {
    currentRoute: null,
    loading: false,
    refreshing: false,
    error: null,
    isOfflineMode: false,
    lastFetchTime: null,
  };

  it('should return the initial state', () => {
    expect(routeReducer(undefined, { type: 'unknown' })).toEqual(initialState);
  });

  describe('fetchRouteStart', () => {
    it('should set loading to true and clear error', () => {
      const state = { ...initialState, error: 'Previous error' };
      const newState = routeReducer(state, fetchRouteStart());

      expect(newState.loading).toBe(true);
      expect(newState.error).toBe(null);
      expect(newState.isOfflineMode).toBe(false);
    });
  });

  describe('refreshRouteStart', () => {
    it('should set refreshing to true and clear error', () => {
      const state = { ...initialState, error: 'Previous error' };
      const newState = routeReducer(state, { type: 'route/refreshRouteStart' });

      expect(newState.refreshing).toBe(true);
      expect(newState.error).toBe(null);
    });
  });

  describe('fetchRouteSuccess', () => {
    it('should set route and clear loading states', () => {
      const state = { ...initialState, loading: true, refreshing: true };
      const mockRoute = createMockRoute();
      const newState = routeReducer(
        state,
        fetchRouteSuccess({ route: mockRoute, isOffline: false })
      );

      expect(newState.loading).toBe(false);
      expect(newState.refreshing).toBe(false);
      expect(newState.currentRoute).toEqual(mockRoute);
      expect(newState.error).toBe(null);
      expect(newState.isOfflineMode).toBe(false);
      expect(newState.lastFetchTime).toBeDefined();
    });

    it('should set isOfflineMode flag when provided', () => {
      const state = { ...initialState, loading: true };
      const mockRoute = createMockRoute();
      const newState = routeReducer(
        state,
        fetchRouteSuccess({ route: mockRoute, isOffline: true })
      );

      expect(newState.isOfflineMode).toBe(true);
    });
  });

  describe('fetchRouteFailure', () => {
    it('should set error and clear loading states', () => {
      const state = { ...initialState, loading: true, refreshing: true };
      const errorMessage = 'Network error';
      const newState = routeReducer(
        state,
        fetchRouteFailure({ error: errorMessage, isOffline: false })
      );

      expect(newState.loading).toBe(false);
      expect(newState.refreshing).toBe(false);
      expect(newState.error).toBe(errorMessage);
    });

    it('should set isOfflineMode flag when provided', () => {
      const state = { ...initialState, loading: true };
      const newState = routeReducer(
        state,
        fetchRouteFailure({ error: 'Network error', isOffline: true })
      );

      expect(newState.isOfflineMode).toBe(true);
    });
  });

  describe('clearRoute', () => {
    it('should reset all state to initial values', () => {
      const mockRoute = createMockRoute();
      const state: any = {
        currentRoute: mockRoute,
        loading: true,
        refreshing: true,
        error: 'Some error',
        isOfflineMode: true,
        lastFetchTime: 123456,
      };
      const newState = routeReducer(state, { type: 'route/clearRoute' });

      expect(newState).toEqual(initialState);
    });
  });

  describe('updateRouteStatus', () => {
    it('should update route status when route exists', () => {
      const mockRoute = createMockRoute({ routeStatus: RouteStatus.DOWNLOADED });
      const state = { ...initialState, currentRoute: mockRoute };
      const newState = routeReducer(state, updateRouteStatus(RouteStatus.IN_PROGRESS));

      expect(newState.currentRoute?.routeStatus).toBe(RouteStatus.IN_PROGRESS);
    });

    it('should not crash when route is null', () => {
      const state = { ...initialState, currentRoute: null };
      const newState = routeReducer(state, updateRouteStatus(RouteStatus.IN_PROGRESS));

      expect(newState.currentRoute).toBeNull();
    });
  });

  describe('updateDeliveryStatus', () => {
    it('should update delivery status when delivery exists', () => {
      const mockRoute = createMockRoute();
      const state = { ...initialState, currentRoute: mockRoute };
      const newState = routeReducer(
        state,
        updateDeliveryStatus({ deliveryId: 'delivery-1', deliveryStatus: DeliveryStatus.COMPLETED })
      );

      expect(newState.currentRoute?.deliveries[0].deliveryStatus).toBe(DeliveryStatus.COMPLETED);
    });

    it('should not affect other deliveries when updating one', () => {
      const mockRoute = createMockRoute();
      const state = { ...initialState, currentRoute: mockRoute };
      const newState = routeReducer(
        state,
        updateDeliveryStatus({ deliveryId: 'delivery-1', deliveryStatus: DeliveryStatus.COMPLETED })
      );

      expect(newState.currentRoute?.deliveries[1].deliveryStatus).toBe(DeliveryStatus.COMPLETED); // unchanged
    });

    it('should not crash when route is null', () => {
      const state = { ...initialState, currentRoute: null };
      const newState = routeReducer(
        state,
        updateDeliveryStatus({ deliveryId: 'delivery-1', deliveryStatus: DeliveryStatus.COMPLETED })
      );

      expect(newState.currentRoute).toBeNull();
    });
  });
});
