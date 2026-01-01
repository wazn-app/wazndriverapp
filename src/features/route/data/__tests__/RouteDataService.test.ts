/**
 * Route DataService Tests
 *
 * @reference Story 2.3: Offline Data Storage - Task 2
 * @reference Story 3.1: Route Download & Storage - Task 8
 */

import { RouteDataService } from '../RouteDataService';
import { RouteRepository } from '@/services/database/repositories/RouteRepository';
import type { Route } from '@/services/database/types';
import type { IRoute } from '../../types';
import { RouteStatus, DeliveryStatus } from '../../types';

jest.mock('@/services/database/repositories/RouteRepository');

/**
 * Helper to create a mock API route
 */
function createMockApiRoute(overrides?: Partial<IRoute>): IRoute {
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

describe('RouteDataService', () => {
  let service: RouteDataService;
  let mockRouteRepo: jest.Mocked<RouteRepository>;

  beforeEach(() => {
    jest.clearAllMocks();
    RouteDataService.resetInstance();

    mockRouteRepo = {
      findByRouteId: jest.fn(),
      findByDriverId: jest.fn(),
      findByStatus: jest.fn(),
      findInProgress: jest.fn(),
      insert: jest.fn(),
      update: jest.fn(),
      updateStatus: jest.fn(),
      findCurrentRoute: jest.fn(),
      findByRouteIdWithDeliveries: jest.fn(),
      saveRoute: jest.fn(),
    } as any;

    (RouteRepository as any).mockImplementation(() => mockRouteRepo);
    service = RouteDataService.getInstance();
  });

  describe('singleton pattern', () => {
    it('should return same instance', () => {
      const instance1 = RouteDataService.getInstance();
      const instance2 = RouteDataService.getInstance();
      expect(instance1).toBe(instance2);
    });
  });

  describe('getRouteById', () => {
    it('should return route by route_id', async () => {
      const mockRoute: Route = {
        id: 1,
        route_id: 'route-123',
        driver_id: 'driver-456',
        route_date: 1704067200,
        status: 'in_progress',
        delivery_count: 10,
        created_at: 1704067200,
        updated_at: 1704067200,
      };
      mockRouteRepo.findByRouteId.mockReturnValue(mockRoute);

      const result = await service.getRouteById('route-123');

      expect(result).toEqual(mockRoute);
    });

    it('should return null if not found', async () => {
      mockRouteRepo.findByRouteId.mockReturnValue(null);

      const result = await service.getRouteById('nonexistent');

      expect(result).toBeNull();
    });
  });

  describe('getRoutesByDriver', () => {
    it('should return all routes for driver', async () => {
      const mockRoutes: Route[] = [
        {
          id: 1,
          route_id: 'route-1',
          driver_id: 'driver-123',
          route_date: 1704067200,
          status: 'downloaded',
          delivery_count: 5,
          created_at: 1704067200,
          updated_at: 1704067200,
        },
      ];
      mockRouteRepo.findByDriverId.mockReturnValue(mockRoutes);

      const result = await service.getRoutesByDriver('driver-123');

      expect(result).toEqual(mockRoutes);
    });
  });

  describe('getInProgressRoute', () => {
    it('should return in-progress route', async () => {
      const mockRoute: Route = {
        id: 1,
        route_id: 'route-123',
        driver_id: 'driver-456',
        route_date: 1704067200,
        status: 'in_progress',
        delivery_count: 10,
        created_at: 1704067200,
        updated_at: 1704067200,
      };
      mockRouteRepo.findByDriverId.mockReturnValue([mockRoute]);

      const result = await service.getInProgressRoute('driver-456');

      expect(result).toEqual(mockRoute);
    });

    it('should return null if no in-progress route', async () => {
      mockRouteRepo.findByDriverId.mockReturnValue([]);

      const result = await service.getInProgressRoute('driver-456');

      expect(result).toBeNull();
    });
  });

  // Story 3.1 tests
  describe('getCurrentRoute (Story 3.1)', () => {
    it('should return current route from repository', async () => {
      const mockApiRoute = createMockApiRoute();
      mockRouteRepo.findCurrentRoute.mockReturnValue(mockApiRoute);

      const result = await service.getCurrentRoute('driver-001');

      expect(result).toEqual(mockApiRoute);
      expect(mockRouteRepo.findCurrentRoute).toHaveBeenCalledWith('driver-001');
    });

    it('should return null when no route exists', async () => {
      mockRouteRepo.findCurrentRoute.mockReturnValue(null);

      const result = await service.getCurrentRoute('driver-001');

      expect(result).toBeNull();
    });

    it('should handle errors gracefully', async () => {
      mockRouteRepo.findCurrentRoute.mockImplementation(() => {
        throw new Error('Database error');
      });

      const result = await service.getCurrentRoute('driver-001');

      expect(result).toBeNull();
    });
  });

  describe('saveRoute (Story 3.1)', () => {
    it('should save route and return result', async () => {
      const mockApiRoute = createMockApiRoute();
      const mockResult = { insertId: 1, rowsAffected: 1 };
      mockRouteRepo.saveRoute.mockReturnValue(mockResult);

      const result = await service.saveRoute(mockApiRoute);

      expect(result).toEqual(mockResult);
      expect(mockRouteRepo.saveRoute).toHaveBeenCalledWith(mockApiRoute);
    });
  });

  describe('getRouteWithDeliveries (Story 3.1)', () => {
    it('should return route with deliveries', async () => {
      const mockApiRoute = createMockApiRoute();
      mockRouteRepo.findByRouteIdWithDeliveries.mockReturnValue(mockApiRoute);

      const result = await service.getRouteWithDeliveries('test-route-123');

      expect(result).toEqual(mockApiRoute);
      expect(mockRouteRepo.findByRouteIdWithDeliveries).toHaveBeenCalledWith('test-route-123');
    });

    it('should return null when route not found', async () => {
      mockRouteRepo.findByRouteIdWithDeliveries.mockReturnValue(null);

      const result = await service.getRouteWithDeliveries('nonexistent');

      expect(result).toBeNull();
    });
  });
});
