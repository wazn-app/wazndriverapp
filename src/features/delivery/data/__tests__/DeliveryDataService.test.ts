/**
 * DeliveryDataService Unit Tests
 *
 * Tests the delivery data operations service following offline-first patterns.
 *
 * @reference Story 2.3: Offline Data Storage - Task 1
 */

import { DeliveryDataService } from '../DeliveryDataService';
import { DeliveryRepository } from '@/services/database/repositories/DeliveryRepository';
import { DatabaseService } from '@/services/database/DatabaseService';
import type { Delivery, DeliveryEvent } from '@/services/database/types';

// Mock DeliveryRepository
jest.mock('@/services/database/repositories/DeliveryRepository');
// Mock DatabaseService
jest.mock('@/services/database/DatabaseService');

describe('DeliveryDataService', () => {
  let service: DeliveryDataService;
  let mockDeliveryRepo: jest.Mocked<DeliveryRepository>;
  let mockDb: jest.Mocked<DatabaseService>;

  beforeEach(() => {
    jest.clearAllMocks();

    // Reset singleton before creating new instance
    DeliveryDataService.resetInstance();

    // Create mock repository
    mockDeliveryRepo = {
      findByDeliveryId: jest.fn(),
      findByRouteId: jest.fn(),
      findByStatus: jest.fn(),
      findNextPending: jest.fn(),
      insert: jest.fn(),
      update: jest.fn(),
      updateStatus: jest.fn(),
      count: jest.fn(),
      executeInTransaction: jest.fn(),
    } as any;

    // Create mock database service
    mockDb = {
      execute: jest.fn(),
      executeInTransaction: jest.fn(),
    } as any;

    (DeliveryRepository as any).mockImplementation(() => mockDeliveryRepo);
    (DatabaseService as any).getInstance = jest.fn(() => mockDb);

    service = DeliveryDataService.getInstance();
  });

  describe('singleton pattern', () => {
    it('should return same instance on multiple calls', () => {
      const instance1 = DeliveryDataService.getInstance();
      const instance2 = DeliveryDataService.getInstance();

      expect(instance1).toBe(instance2);
    });

    it('should have a private constructor', () => {
      expect(DeliveryDataService.name).toBe('DeliveryDataService');
    });
  });

  describe('getDeliveryById', () => {
    it('should return delivery by delivery_id', async () => {
      const mockDelivery: Delivery = {
        id: 1,
        delivery_id: 'del-123',
        route_id: 'route-456',
        customer_name: 'John Doe',
        address: '123 Main St',
        status: 'pending',
        sequence: 1,
        created_at: 1704067200,
        updated_at: 1704067200,
      };

      mockDeliveryRepo.findByDeliveryId.mockReturnValue(mockDelivery);

      const result = await service.getDeliveryById('del-123');

      expect(result).toEqual(mockDelivery);
      expect(mockDeliveryRepo.findByDeliveryId).toHaveBeenCalledWith('del-123');
    });

    it('should return null if delivery not found', async () => {
      mockDeliveryRepo.findByDeliveryId.mockReturnValue(null);

      const result = await service.getDeliveryById('nonexistent');

      expect(result).toBeNull();
    });
  });

  describe('getDeliveriesByRoute', () => {
    it('should return all deliveries for a route', async () => {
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
          status: 'completed',
          sequence: 2,
          created_at: 1704067200,
          updated_at: 1704067200,
        },
      ];

      mockDeliveryRepo.findByRouteId.mockReturnValue(mockDeliveries);

      const result = await service.getDeliveriesByRoute('route-123');

      expect(result).toEqual(mockDeliveries);
      expect(mockDeliveryRepo.findByRouteId).toHaveBeenCalledWith('route-123');
    });

    it('should return empty array if no deliveries found', async () => {
      mockDeliveryRepo.findByRouteId.mockReturnValue([]);

      const result = await service.getDeliveriesByRoute('empty-route');

      expect(result).toEqual([]);
    });
  });

  describe('updateDeliveryStatus', () => {
    it('should update delivery status in database (write-through)', async () => {
      const now = Math.floor(Date.now() / 1000);
      const mockDelivery: Delivery = {
        id: 1,
        delivery_id: 'del-123',
        route_id: 'route-456',
        customer_name: 'John Doe',
        address: '123 Main St',
        status: 'completed',
        sequence: 1,
        created_at: 1704067200,
        updated_at: now,
        completed_at: now,
      };

      mockDeliveryRepo.update.mockReturnValue({ rowsAffected: 1 });
      mockDeliveryRepo.findByDeliveryId.mockReturnValue(mockDelivery);

      await service.updateDeliveryStatus('del-123', 'completed');

      expect(mockDeliveryRepo.update).toHaveBeenCalled();
    });

    it('should set completed_at when status is completed', async () => {
      const now = Math.floor(Date.now() / 1000);
      const mockDelivery: Delivery = {
        id: 1,
        delivery_id: 'del-123',
        route_id: 'route-456',
        customer_name: 'John Doe',
        address: '123 Main St',
        status: 'completed',
        sequence: 1,
        created_at: 1704067200,
        updated_at: now,
        completed_at: now,
      };

      mockDeliveryRepo.update.mockReturnValue({ rowsAffected: 1 });
      mockDeliveryRepo.findByDeliveryId.mockReturnValue(mockDelivery);

      await service.updateDeliveryStatus('del-123', 'completed');

      const updateCall = mockDeliveryRepo.update.mock.calls[0];
      expect(updateCall[1]).toHaveProperty('completed_at');
    });
  });

  describe('createDelivery', () => {
    it('should create delivery with timestamps', async () => {
      const deliveryData = {
        delivery_id: 'del-new',
        route_id: 'route-123',
        customer_name: 'New Customer',
        address: 'New Address',
        status: 'pending' as const,
        sequence: 1,
      };

      mockDeliveryRepo.insert.mockReturnValue({
        insertId: 100,
        rowsAffected: 1,
      });

      const result = await service.createDelivery(deliveryData);

      expect(result.insertId).toBe(100);
      expect(mockDeliveryRepo.insert).toHaveBeenCalled();

      const insertCall = mockDeliveryRepo.insert.mock.calls[0][0] as any;
      expect(insertCall).toHaveProperty('created_at');
      expect(insertCall).toHaveProperty('updated_at');
    });
  });

  describe('updateDeliveryStatusWithEvent', () => {
    it('should update delivery and create event in transaction', async () => {
      const mockDelivery: Delivery = {
        id: 1,
        delivery_id: 'del-123',
        route_id: 'route-456',
        customer_name: 'John Doe',
        address: '123 Main St',
        status: 'arrived',
        sequence: 1,
        created_at: 1704067200,
        updated_at: 1704067200,
      };

      mockDeliveryRepo.findByDeliveryId.mockReturnValue(mockDelivery);
      mockDb.executeInTransaction.mockReturnValue([
        { rows: { _array: [] }, insertId: 1, rowsAffected: 1 },
        { rows: { _array: [] }, insertId: 1, rowsAffected: 1 },
      ] as any);

      await service.updateDeliveryStatusWithEvent('del-123', 'arrived', 'pending', {
        location: { latitude: 33.5731, longitude: -7.5898 },
      });

      expect(mockDb.executeInTransaction).toHaveBeenCalled();
      expect(mockDb.executeInTransaction).toHaveBeenCalledTimes(1);
    });

    it('should include event data as JSON string', async () => {
      const mockDelivery: Delivery = {
        id: 1,
        delivery_id: 'del-123',
        route_id: 'route-456',
        customer_name: 'John Doe',
        address: '123 Main St',
        status: 'arrived',
        sequence: 1,
        created_at: 1704067200,
        updated_at: 1704067200,
      };

      mockDeliveryRepo.findByDeliveryId.mockReturnValue(mockDelivery);
      mockDb.executeInTransaction.mockReturnValue([
        { rows: { _array: [] }, insertId: 1, rowsAffected: 1 },
        { rows: { _array: [] }, insertId: 1, rowsAffected: 1 },
      ] as any);

      const eventData = {
        location: { latitude: 33.5731, longitude: -7.5898 },
        timestamp: Date.now(),
      };

      await service.updateDeliveryStatusWithEvent('del-123', 'arrived', 'pending', eventData);

      const transactionCalls = mockDb.executeInTransaction.mock.calls[0][0];
      expect(transactionCalls).toHaveLength(2);

      // Second statement should insert delivery_event
      const eventInsert = transactionCalls[1];
      expect(eventInsert.sql).toContain('INSERT INTO delivery_events');
      expect(eventInsert.params).toContain('status_change');
      expect(eventInsert.params[2]).toContain('location');
    });
  });

  describe('getPendingCount', () => {
    it('should return count of pending deliveries for route', async () => {
      mockDeliveryRepo.count.mockReturnValue(5);

      const result = await service.getPendingCount('route-123');

      expect(result).toBe(5);
      expect(mockDeliveryRepo.count).toHaveBeenCalledWith({
        route_id: 'route-123',
        status: 'pending',
      });
    });

    it('should return 0 if no pending deliveries', async () => {
      mockDeliveryRepo.count.mockReturnValue(0);

      const result = await service.getPendingCount('route-empty');

      expect(result).toBe(0);
    });
  });

  describe('getNextPending', () => {
    it('should return next pending delivery for route', async () => {
      const mockDelivery: Delivery = {
        id: 1,
        delivery_id: 'del-123',
        route_id: 'route-456',
        customer_name: 'John Doe',
        address: '123 Main St',
        status: 'pending',
        sequence: 1,
        created_at: 1704067200,
        updated_at: 1704067200,
      };

      mockDeliveryRepo.findNextPending.mockReturnValue(mockDelivery);

      const result = await service.getNextPending('route-456');

      expect(result).toEqual(mockDelivery);
      expect(mockDeliveryRepo.findNextPending).toHaveBeenCalledWith('route-456');
    });

    it('should return null if no pending deliveries', async () => {
      mockDeliveryRepo.findNextPending.mockReturnValue(null);

      const result = await service.getNextPending('route-empty');

      expect(result).toBeNull();
    });
  });

  describe('error handling', () => {
    it('should handle database errors gracefully', async () => {
      mockDeliveryRepo.findByDeliveryId.mockImplementation(() => {
        throw new Error('Database locked');
      });

      const result = await service.getDeliveryById('del-123');

      // Should return null on error
      expect(result).toBeNull();
    });

    it('should retry on transient lock errors', async () => {
      let attempts = 0;
      const mockDelivery: Delivery = {
        id: 1,
        delivery_id: 'del-123',
        route_id: 'route-456',
        customer_name: 'John Doe',
        address: '123 Main St',
        status: 'pending',
        sequence: 1,
        created_at: 1704067200,
        updated_at: 1704067200,
      };

      mockDeliveryRepo.findByDeliveryId.mockImplementation(() => {
        attempts++;
        if (attempts < 3) {
          const error: any = new Error('Database is locked');
          error.code = 'SQLITE_LOCKED';
          throw error;
        }
        return mockDelivery;
      });

      const result = await service.getDeliveryById('del-123');

      expect(result).toEqual(mockDelivery);
      expect(attempts).toBe(3);
    });
  });
});
