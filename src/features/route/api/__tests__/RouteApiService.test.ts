/**
 * Route API Service Tests
 *
 * Tests for route API service with Control Tower integration.
 *
 * @reference Story 3.1: Route Download & Storage - Task 8
 */

import { RouteApiService, RouteApiError, RouteApiErrorCode } from '../RouteApiService';
import { ControlTowerApi } from '@/services/api/controlTowerApi';
import type { IRoute } from '../../types';
import { RouteStatus, DeliveryStatus } from '../../types';

/**
 * Mock ControlTowerApi
 */
class MockControlTowerApi {
  async get<T>(url: string, params?: unknown): Promise<T> {
    // Simulate successful response for current route
    if (url === '/routes/current') {
      return {
        success: true,
        data: createMockRoute(),
      } as T;
    }

    // Simulate successful response for route by ID
    if (url.startsWith('/routes/')) {
      return {
        success: true,
        data: createMockRoute(),
      } as T;
    }

    throw new Error('Not found');
  }
}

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
    ],
    ...overrides,
  };
}

describe('RouteApiService', () => {
  let service: RouteApiService;
  let mockApi: ControlTowerApi;

  beforeEach(() => {
    // Create mock API client
    mockApi = new MockControlTowerApi() as any;
    service = RouteApiService.initialize(mockApi);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('initialization', () => {
    it('should throw error when getInstance called before initialize', () => {
      // Reset instance
      (RouteApiService as any).instance = null;

      expect(() => RouteApiService.getInstance()).toThrow(
        'RouteApiService not initialized'
      );
    });

    it('should return same instance on multiple getInstance calls', () => {
      const instance1 = RouteApiService.getInstance();
      const instance2 = RouteApiService.getInstance();

      expect(instance1).toBe(instance2);
    });
  });

  describe('fetchCurrentRoute', () => {
    it('should fetch route successfully', async () => {
      const result = await service.fetchCurrentRoute({ driverId: 'driver-001' });

      expect(result).toBeDefined();
      expect(result.routeId).toBe('test-route-123');
      expect(result.driverId).toBe('driver-001');
    });
  });

  describe('fetchRouteById', () => {
    it('should fetch route by ID successfully', async () => {
      const result = await service.fetchRouteById('test-route-123');

      expect(result).toBeDefined();
      expect(result.routeId).toBe('test-route-123');
    });
  });

  describe('error handling', () => {
    it('should detect 404 errors', () => {
      const error = new RouteApiError(RouteApiErrorCode.ROUTE_NOT_FOUND, 'Not found');

      expect(service.isRouteNotFoundError(error)).toBe(true);
    });

    it('should detect non-404 errors', () => {
      const error = new RouteApiError(RouteApiErrorCode.NETWORK_ERROR, 'Network error');

      expect(service.isRouteNotFoundError(error)).toBe(false);
    });

    it('should detect network errors', () => {
      const error = new RouteApiError(RouteApiErrorCode.NETWORK_ERROR, 'Network error');

      expect(service.isNetworkError(error)).toBe(true);
    });

    it('should detect raw axios network errors', () => {
      const error = new Error('Network Error');

      expect(service.isNetworkError(error)).toBe(true);
    });

    it('should detect timeout errors', () => {
      const error = new Error('timeout of 10000ms exceeded');

      expect(service.isNetworkError(error)).toBe(true);
    });
  });
});
