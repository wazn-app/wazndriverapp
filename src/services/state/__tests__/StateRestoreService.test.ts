/**
 * State Restore Service Tests
 *
 * @reference Story 2.3: Offline Data Storage - Task 3
 */

import { StateRestoreService, IWorkflowState } from '../StateRestoreService';
import { SettingsRepository } from '@/services/database/repositories/SettingsRepository';
import { DeliveryRepository } from '@/services/database/repositories/DeliveryRepository';
import { RouteRepository } from '@/services/database/repositories/RouteRepository';
import type { Delivery } from '@/services/database/types';

jest.mock('@/services/database/repositories/SettingsRepository');
jest.mock('@/services/database/repositories/DeliveryRepository');
jest.mock('@/services/database/repositories/RouteRepository');

describe('StateRestoreService', () => {
  let service: StateRestoreService;
  let mockSettingsRepo: jest.Mocked<SettingsRepository>;
  let mockDeliveryRepo: jest.Mocked<DeliveryRepository>;
  let mockRouteRepo: jest.Mocked<RouteRepository>;

  beforeEach(() => {
    jest.clearAllMocks();
    StateRestoreService.resetInstance();

    mockSettingsRepo = {
      getValue: jest.fn(),
      setValue: jest.fn(),
      getJsonValue: jest.fn(),
      setJsonValue: jest.fn(),
      hasKey: jest.fn(),
      deleteKey: jest.fn(),
    } as any;

    mockDeliveryRepo = {
      findByStatus: jest.fn(),
      findByDeliveryId: jest.fn(),
      findByRouteId: jest.fn(),
      findNextPending: jest.fn(),
    } as any;

    mockRouteRepo = {
      findByDriverId: jest.fn(),
    } as any;

    (SettingsRepository as any).mockImplementation(() => mockSettingsRepo);
    (DeliveryRepository as any).mockImplementation(() => mockDeliveryRepo);
    (RouteRepository as any).mockImplementation(() => mockRouteRepo);

    service = StateRestoreService.getInstance();
  });

  describe('singleton pattern', () => {
    it('should return same instance', () => {
      const instance1 = StateRestoreService.getInstance();
      const instance2 = StateRestoreService.getInstance();
      expect(instance1).toBe(instance2);
    });
  });

  describe('restoreActiveDeliveries', () => {
    it('should return all incomplete deliveries', async () => {
      const mockDeliveries: Delivery[] = [
        {
          id: 1,
          delivery_id: 'del-1',
          route_id: 'route-123',
          customer_name: 'Customer 1',
          address: 'Address 1',
          status: 'pending',
          sequence: 1,
          created_at: 1704067200,
          updated_at: 1704067200,
        },
        {
          id: 2,
          delivery_id: 'del-2',
          route_id: 'route-123',
          customer_name: 'Customer 2',
          address: 'Address 2',
          status: 'arrived',
          sequence: 2,
          created_at: 1704067200,
          updated_at: 1704067200,
        },
      ];

      mockDeliveryRepo.findByStatus.mockImplementation((status) => {
        if (status === 'pending') return [mockDeliveries[0]];
        if (status === 'arrived') return [mockDeliveries[1]];
        return [];
      });

      const result = await service.restoreActiveDeliveries();

      expect(result).toHaveLength(2);
    });
  });

  describe('saveWorkflowState', () => {
    it('should save workflow state to settings', async () => {
      const state: IWorkflowState = {
        deliveryId: 'del-123',
        routeId: 'route-456',
        currentStatus: 'at_customer',
        lastUpdated: Math.floor(Date.now() / 1000),
      };

      await service.saveWorkflowState('del-123', state);

      expect(mockSettingsRepo.setJsonValue).toHaveBeenCalledWith(
        `workflow_del-123`,
        state
      );
    });
  });

  describe('restoreWorkflowState', () => {
    it('should restore workflow state from settings', async () => {
      const state: IWorkflowState = {
        deliveryId: 'del-123',
        routeId: 'route-456',
        currentStatus: 'at_customer',
        lastUpdated: 1704067200,
      };

      mockSettingsRepo.getJsonValue.mockReturnValue(state);

      const result = await service.restoreWorkflowState('del-123');

      expect(result).toEqual(state);
    });

    it('should return null if no state saved', async () => {
      mockSettingsRepo.getJsonValue.mockReturnValue(null);

      const result = await service.restoreWorkflowState('del-123');

      expect(result).toBeNull();
    });
  });

  describe('clearWorkflowState', () => {
    it('should remove workflow state from settings', async () => {
      mockSettingsRepo.deleteKey.mockReturnValue(true);

      await service.clearWorkflowState('del-123');

      expect(mockSettingsRepo.deleteKey).toHaveBeenCalledWith('workflow_del-123');
    });
  });

  describe('hasWorkflowState', () => {
    it('should return true if state exists', async () => {
      mockSettingsRepo.hasKey.mockReturnValue(true);

      const result = await service.hasWorkflowState('del-123');

      expect(result).toBe(true);
    });

    it('should return false if no state', async () => {
      mockSettingsRepo.hasKey.mockReturnValue(false);

      const result = await service.hasWorkflowState('del-123');

      expect(result).toBe(false);
    });
  });

  describe('getActiveRoute', () => {
    it('should return active route with next delivery', async () => {
      const mockRoute = {
        id: 1,
        route_id: 'route-active',
        driver_id: 'driver-123',
        route_date: 1704067200,
        status: 'in_progress' as const,
        delivery_count: 10,
        created_at: 1704067200,
        updated_at: 1704067200,
      };

      const mockDeliveries = [
        {
          id: 1,
          delivery_id: 'del-1',
          route_id: 'route-active',
          customer_name: 'Customer 1',
          address: 'Address 1',
          status: 'completed' as const,
          sequence: 1,
          created_at: 1704067200,
          updated_at: 1704067200,
        },
        {
          id: 2,
          delivery_id: 'del-2',
          route_id: 'route-active',
          customer_name: 'Customer 2',
          address: 'Address 2',
          status: 'pending' as const,
          sequence: 2,
          created_at: 1704067200,
          updated_at: 1704067200,
        },
      ];

      mockRouteRepo.findByDriverId.mockReturnValue([mockRoute]);
      mockDeliveryRepo.findByRouteId.mockReturnValue(mockDeliveries);

      const result = await service.getActiveRoute('driver-123');

      expect(result).toEqual({
        routeId: 'route-active',
        deliveryId: 'del-2',
      });
    });

    it('should return null if no active route', async () => {
      mockRouteRepo.findByDriverId.mockReturnValue([]);

      const result = await service.getActiveRoute('driver-123');

      expect(result).toBeNull();
    });

    it('should return route with null deliveryId if no pending deliveries', async () => {
      const mockRoute = {
        id: 1,
        route_id: 'route-active',
        driver_id: 'driver-123',
        route_date: 1704067200,
        status: 'in_progress' as const,
        delivery_count: 10,
        created_at: 1704067200,
        updated_at: 1704067200,
      };

      mockRouteRepo.findByDriverId.mockReturnValue([mockRoute]);
      mockDeliveryRepo.findByRouteId.mockReturnValue([]);

      const result = await service.getActiveRoute('driver-123');

      expect(result).toEqual({
        routeId: 'route-active',
        deliveryId: null,
      });
    });
  });

  describe('restoreDeliveryWorkflow', () => {
    it('should restore delivery with workflow state', async () => {
      const mockDelivery = {
        id: 1,
        delivery_id: 'del-123',
        route_id: 'route-456',
        customer_name: 'Customer 1',
        address: 'Address 1',
        status: 'at_customer' as const,
        sequence: 1,
        created_at: 1704067200,
        updated_at: 1704067200,
      };

      const mockWorkflowState = {
        deliveryId: 'del-123',
        routeId: 'route-456',
        currentStatus: 'at_customer' as const,
        lastUpdated: 1704067200,
        metadata: { notes: 'At location' },
      };

      mockDeliveryRepo.findByDeliveryId.mockReturnValue(mockDelivery);
      mockSettingsRepo.getJsonValue.mockReturnValue(mockWorkflowState);

      const result = await service.restoreDeliveryWorkflow('del-123');

      expect(result).toEqual({
        delivery: mockDelivery,
        workflowState: mockWorkflowState,
      });
    });

    it('should return null if delivery not found', async () => {
      mockDeliveryRepo.findByDeliveryId.mockReturnValue(null);

      const result = await service.restoreDeliveryWorkflow('del-123');

      expect(result).toBeNull();
    });

    it('should return delivery with null workflow state if none saved', async () => {
      const mockDelivery = {
        id: 1,
        delivery_id: 'del-123',
        route_id: 'route-456',
        customer_name: 'Customer 1',
        address: 'Address 1',
        status: 'pending' as const,
        sequence: 1,
        created_at: 1704067200,
        updated_at: 1704067200,
      };

      mockDeliveryRepo.findByDeliveryId.mockReturnValue(mockDelivery);
      mockSettingsRepo.getJsonValue.mockReturnValue(null);

      const result = await service.restoreDeliveryWorkflow('del-123');

      expect(result).toEqual({
        delivery: mockDelivery,
        workflowState: null,
      });
    });
  });
});
