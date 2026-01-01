/**
 * Delivery List Service Tests
 *
 * @reference Story 3.2: Delivery List Screen - Task 11
 */

import { DeliveryListService } from '../deliveryListService';
import { DeliveryStatus } from '../../types';
import type { IDelivery } from '../../types';

describe('DeliveryListService', () => {
  const mockDeliveries: IDelivery[] = [
    {
      deliveryId: 'del-001',
      routeId: 'route-123',
      sequenceNumber: 1,
      customerName: 'Mohammed Alami',
      customerPhone: '+212600000001',
      address: '123 Rue Mohammed V, Casablanca',
      latitude: 33.5731,
      longitude: -7.5898,
      packageCount: 2,
      specialInstructions: 'Call before arrival',
      deliveryStatus: DeliveryStatus.PENDING,
    },
    {
      deliveryId: 'del-002',
      routeId: 'route-123',
      sequenceNumber: 2,
      customerName: 'Fatima Zahra',
      customerPhone: '+212600000002',
      address: '456 Avenue Hassan II, Rabat',
      latitude: 34.0209,
      longitude: -6.8416,
      packageCount: 1,
      specialInstructions: undefined,
      deliveryStatus: DeliveryStatus.IN_PROGRESS,
    },
    {
      deliveryId: 'del-003',
      routeId: 'route-123',
      sequenceNumber: 3,
      customerName: 'Ahmed Benali',
      customerPhone: '+212600000003',
      address: '789 Boulevard Zerktouni, Casablanca',
      latitude: 33.5850,
      longitude: -7.6200,
      packageCount: 3,
      specialInstructions: 'Leave at door',
      deliveryStatus: DeliveryStatus.COMPLETED,
    },
    {
      deliveryId: 'del-004',
      routeId: 'route-123',
      sequenceNumber: 4,
      customerName: 'Said Chaoui',
      customerPhone: '+212600000004',
      address: '321 Rue Atlas, Marrakech',
      latitude: 31.6295,
      longitude: -7.9811,
      packageCount: 1,
      specialInstructions: undefined,
      deliveryStatus: DeliveryStatus.FAILED,
    },
    {
      deliveryId: 'del-005',
      routeId: 'route-123',
      sequenceNumber: 5,
      customerName: 'Khadija Idrissi',
      customerPhone: '+212600000005',
      address: '654 Place Jemaa el-Fna, Marrakech',
      latitude: 31.6258,
      longitude: -7.9891,
      packageCount: 2,
      specialInstructions: undefined,
      deliveryStatus: DeliveryStatus.PENDING,
    },
  ];

  describe('calculateStats', () => {
    it('should calculate correct statistics for all deliveries', () => {
      const stats = DeliveryListService.calculateStats(mockDeliveries);

      expect(stats.total).toBe(5);
      expect(stats.completed).toBe(1);
      expect(stats.pending).toBe(2);
      expect(stats.inProgress).toBe(1);
      expect(stats.failed).toBe(1);
      expect(stats.remaining).toBe(4);
      expect(stats.progressPercentage).toBe(20);
    });

    it('should return zero stats for empty array', () => {
      const stats = DeliveryListService.calculateStats([]);

      expect(stats.total).toBe(0);
      expect(stats.completed).toBe(0);
      expect(stats.pending).toBe(0);
      expect(stats.inProgress).toBe(0);
      expect(stats.failed).toBe(0);
      expect(stats.remaining).toBe(0);
      expect(stats.progressPercentage).toBe(0);
    });

    it('should calculate 100% progress when all completed', () => {
      const allCompleted = mockDeliveries.map(d => ({
        ...d,
        deliveryStatus: DeliveryStatus.COMPLETED,
      }));

      const stats = DeliveryListService.calculateStats(allCompleted);

      expect(stats.progressPercentage).toBe(100);
      expect(stats.remaining).toBe(0);
    });

    it('should handle rounding correctly', () => {
      const threeDeliveries = [
        mockDeliveries[0],
        mockDeliveries[1],
        { ...mockDeliveries[2], deliveryStatus: DeliveryStatus.COMPLETED },
      ];

      const stats = DeliveryListService.calculateStats(threeDeliveries);

      expect(stats.total).toBe(3);
      expect(stats.completed).toBe(1);
      expect(stats.progressPercentage).toBe(33); // 1/3 = 33.33% -> 33%
    });
  });

  describe('sortBySequence', () => {
    it('should sort deliveries by sequence number ascending', () => {
      const unsorted = [mockDeliveries[4], mockDeliveries[1], mockDeliveries[3]];
      const sorted = DeliveryListService.sortBySequence(unsorted);

      expect(sorted[0].sequenceNumber).toBe(2);
      expect(sorted[1].sequenceNumber).toBe(4);
      expect(sorted[2].sequenceNumber).toBe(5);
    });

    it('should not mutate original array', () => {
      const original = [...mockDeliveries];
      DeliveryListService.sortBySequence(mockDeliveries);

      expect(mockDeliveries).toEqual(original);
    });
  });

  describe('sortWithCompletedLast', () => {
    it('should sort with completed deliveries at the end', () => {
      const sorted = DeliveryListService.sortWithCompletedLast(mockDeliveries);

      // Last should be completed
      expect(sorted[sorted.length - 1].deliveryStatus).toBe(DeliveryStatus.COMPLETED);

      // First should be pending or in_progress
      expect(sorted[0].deliveryStatus).not.toBe(DeliveryStatus.COMPLETED);
    });

    it('should maintain sequence order within status groups', () => {
      const sorted = DeliveryListService.sortWithCompletedLast(mockDeliveries);

      // Find indices of pending deliveries
      const pendingDeliveries = sorted.filter(d => d.deliveryStatus === DeliveryStatus.PENDING);
      expect(pendingDeliveries[0].sequenceNumber).toBeLessThan(pendingDeliveries[1].sequenceNumber);
    });

    it('should not mutate original array', () => {
      const original = [...mockDeliveries];
      DeliveryListService.sortWithCompletedLast(mockDeliveries);

      expect(mockDeliveries).toEqual(original);
    });
  });

  describe('filterByStatus', () => {
    it('should return all deliveries when filter is "all"', () => {
      const filtered = DeliveryListService.filterByStatus(mockDeliveries, 'all');

      expect(filtered.length).toBe(5);
    });

    it('should return only pending deliveries when filter is "pending"', () => {
      const filtered = DeliveryListService.filterByStatus(mockDeliveries, 'pending');

      expect(filtered.length).toBe(3); // 2 pending + 1 in_progress
      expect(filtered.every(d => d.deliveryStatus === DeliveryStatus.PENDING || d.deliveryStatus === DeliveryStatus.IN_PROGRESS)).toBe(true);
    });

    it('should return only completed deliveries when filter is "completed"', () => {
      const filtered = DeliveryListService.filterByStatus(mockDeliveries, 'completed');

      expect(filtered.length).toBe(1);
      expect(filtered[0].deliveryStatus).toBe(DeliveryStatus.COMPLETED);
    });

    it('should return empty array when no deliveries match filter', () => {
      const onlyPending = mockDeliveries.filter(d => d.deliveryStatus === DeliveryStatus.PENDING);
      const filtered = DeliveryListService.filterByStatus(onlyPending, 'completed');

      expect(filtered.length).toBe(0);
    });
  });

  describe('findNextDelivery', () => {
    it('should return the first pending delivery by sequence', () => {
      const nextDelivery = DeliveryListService.findNextDelivery(mockDeliveries);

      expect(nextDelivery?.deliveryId).toBe('del-001');
      expect(nextDelivery?.sequenceNumber).toBe(1);
    });

    it('should return undefined when all deliveries are completed', () => {
      const allCompleted = mockDeliveries.map(d => ({
        ...d,
        deliveryStatus: DeliveryStatus.COMPLETED,
      }));

      const nextDelivery = DeliveryListService.findNextDelivery(allCompleted);

      expect(nextDelivery).toBeUndefined();
    });

    it('should skip failed deliveries', () => {
      const withFailed = [
        mockDeliveries[3], // failed
        mockDeliveries[0], // pending
      ];

      const nextDelivery = DeliveryListService.findNextDelivery(withFailed);

      expect(nextDelivery?.deliveryStatus).toBe(DeliveryStatus.PENDING);
    });

    it('should return undefined for empty array', () => {
      const nextDelivery = DeliveryListService.findNextDelivery([]);

      expect(nextDelivery).toBeUndefined();
    });
  });

  describe('processDeliveries', () => {
    it('should add computed properties to deliveries', () => {
      const processed = DeliveryListService.processDeliveries(mockDeliveries);

      expect(processed[0]).toHaveProperty('isNextDelivery');
      expect(processed[0]).toHaveProperty('displayOrder');
    });

    it('should mark correct delivery as next', () => {
      const processed = DeliveryListService.processDeliveries(mockDeliveries);

      const nextDelivery = processed.find(d => d.isNextDelivery);
      expect(nextDelivery?.sequenceNumber).toBe(1);
    });

    it('should add displayOrder starting from 1', () => {
      const processed = DeliveryListService.processDeliveries(mockDeliveries);

      expect(processed[0].displayOrder).toBe(1);
      expect(processed[1].displayOrder).toBe(2);
      expect(processed[4].displayOrder).toBe(5);
    });

    it('should sort completed last when sortCompletedLast is true', () => {
      const processed = DeliveryListService.processDeliveries(mockDeliveries, true);

      expect(processed[processed.length - 1].deliveryStatus).toBe(DeliveryStatus.COMPLETED);
    });

    it('should not sort completed last when sortCompletedLast is false', () => {
      const processed = DeliveryListService.processDeliveries(mockDeliveries, false);

      expect(processed[2].deliveryStatus).toBe(DeliveryStatus.COMPLETED); // Keeps sequence order
    });
  });

  describe('getPendingCount', () => {
    it('should count pending and in_progress deliveries', () => {
      const count = DeliveryListService.getPendingCount(mockDeliveries);

      expect(count).toBe(3); // 2 pending + 1 in_progress
    });

    it('should return 0 for empty array', () => {
      const count = DeliveryListService.getPendingCount([]);

      expect(count).toBe(0);
    });
  });

  describe('getCompletedCount', () => {
    it('should count completed deliveries', () => {
      const count = DeliveryListService.getCompletedCount(mockDeliveries);

      expect(count).toBe(1);
    });

    it('should return 0 for empty array', () => {
      const count = DeliveryListService.getCompletedCount([]);

      expect(count).toBe(0);
    });
  });
});
