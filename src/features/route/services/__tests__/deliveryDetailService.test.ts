/**
 * Delivery Detail Service Tests
 *
 * @reference Story 3.3: Delivery Detail View - Task 11
 */

import { DeliveryDetailService } from '../deliveryDetailService';
import { DeliveryStatus } from '../../types';
import type { Delivery } from '@/services/database/types';

// Mock the DeliveryRepository
jest.mock('@/services/database/repositories/DeliveryRepository');

describe('DeliveryDetailService', () => {
  const mockDelivery: Delivery = {
    id: 1,
    delivery_id: 'del-001',
    route_id: 'route-123',
    customer_name: 'Mohammed Alami',
    customer_phone: '+212600000001',
    address: '123 Rue Mohammed V, Casablanca',
    latitude: 33.5731,
    longitude: -7.5898,
    package_count: 2,
    special_instructions: 'Call before arrival',
    status: 'pending',
    sequence: 1,
    created_at: 1704067200,
    updated_at: 1704067200,
  };

  const mockDeliveryCompleted: Delivery = {
    ...mockDelivery,
    id: 2,
    delivery_id: 'del-002',
    status: 'completed',
    completed_at: 1704153600,
  };

  describe('toDeliveryDetail', () => {
    it('should convert database Delivery to IDeliveryDetail', () => {
      const result = DeliveryDetailService.toDeliveryDetail(mockDelivery);

      expect(result).toEqual({
        id: 1,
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
        completedAt: undefined,
      });
    });

    it('should handle null optional fields', () => {
      const deliveryWithoutOptions: Delivery = {
        ...mockDelivery,
        customer_phone: undefined,
        latitude: undefined,
        longitude: undefined,
        package_count: undefined,
        special_instructions: undefined,
      };

      const result = DeliveryDetailService.toDeliveryDetail(deliveryWithoutOptions);

      expect(result.customerPhone).toBeUndefined();
      expect(result.latitude).toBeUndefined();
      expect(result.longitude).toBeUndefined();
      expect(result.packageCount).toBe(0);
      expect(result.specialInstructions).toBeUndefined();
    });

    it('should convert completed_at to completedAt', () => {
      const result = DeliveryDetailService.toDeliveryDetail(mockDeliveryCompleted);

      expect(result.completedAt).toBe(1704153600);
    });
  });

  describe('isModifiable', () => {
    it('should return true for pending status', () => {
      const result = DeliveryDetailService.isModifiable(DeliveryStatus.PENDING);
      expect(result).toBe(true);
    });

    it('should return true for in_progress status', () => {
      const result = DeliveryDetailService.isModifiable(DeliveryStatus.IN_PROGRESS);
      expect(result).toBe(true);
    });

    it('should return false for completed status', () => {
      const result = DeliveryDetailService.isModifiable(DeliveryStatus.COMPLETED);
      expect(result).toBe(false);
    });

    it('should return false for failed status', () => {
      const result = DeliveryDetailService.isModifiable(DeliveryStatus.FAILED);
      expect(result).toBe(false);
    });
  });

  describe('canMarkInProgress', () => {
    it('should return true for pending status', () => {
      const result = DeliveryDetailService.canMarkInProgress(DeliveryStatus.PENDING);
      expect(result).toBe(true);
    });

    it('should return false for in_progress status', () => {
      const result = DeliveryDetailService.canMarkInProgress(DeliveryStatus.IN_PROGRESS);
      expect(result).toBe(false);
    });

    it('should return false for completed status', () => {
      const result = DeliveryDetailService.canMarkInProgress(DeliveryStatus.COMPLETED);
      expect(result).toBe(false);
    });

    it('should return false for failed status', () => {
      const result = DeliveryDetailService.canMarkInProgress(DeliveryStatus.FAILED);
      expect(result).toBe(false);
    });
  });

  describe('canMarkComplete', () => {
    it('should return false for pending status', () => {
      const result = DeliveryDetailService.canMarkComplete(DeliveryStatus.PENDING);
      expect(result).toBe(false);
    });

    it('should return true for in_progress status', () => {
      const result = DeliveryDetailService.canMarkComplete(DeliveryStatus.IN_PROGRESS);
      expect(result).toBe(true);
    });

    it('should return false for completed status', () => {
      const result = DeliveryDetailService.canMarkComplete(DeliveryStatus.COMPLETED);
      expect(result).toBe(false);
    });

    it('should return false for failed status', () => {
      const result = DeliveryDetailService.canMarkComplete(DeliveryStatus.FAILED);
      expect(result).toBe(false);
    });
  });

  describe('hasCoordinates', () => {
    it('should return true when latitude and longitude are present', () => {
      const delivery = DeliveryDetailService.toDeliveryDetail(mockDelivery);
      const result = DeliveryDetailService.hasCoordinates(delivery);
      expect(result).toBe(true);
    });

    it('should return false when latitude is missing', () => {
      const delivery = DeliveryDetailService.toDeliveryDetail({
        ...mockDelivery,
        latitude: undefined,
      });
      const result = DeliveryDetailService.hasCoordinates(delivery);
      expect(result).toBe(false);
    });

    it('should return false when longitude is missing', () => {
      const delivery = DeliveryDetailService.toDeliveryDetail({
        ...mockDelivery,
        longitude: undefined,
      });
      const result = DeliveryDetailService.hasCoordinates(delivery);
      expect(result).toBe(false);
    });

    it('should return false for null delivery', () => {
      const result = DeliveryDetailService.hasCoordinates(null);
      expect(result).toBe(false);
    });
  });

  describe('formatCompletionTime', () => {
    it('should format timestamp correctly', () => {
      // 2024-01-01 14:30:00 UTC = 1704133800
      const timestamp = 1704133800;
      const result = DeliveryDetailService.formatCompletionTime(timestamp);

      expect(result).toBe('14:30');
    });

    it('should return null for undefined timestamp', () => {
      const result = DeliveryDetailService.formatCompletionTime(undefined);
      expect(result).toBeNull();
    });

    it('should return null for null timestamp', () => {
      const result = DeliveryDetailService.formatCompletionTime(null as any);
      expect(result).toBeNull();
    });
  });

  describe('getStatusConfig', () => {
    it('should return correct config for pending status', () => {
      const config = DeliveryDetailService.getStatusConfig(DeliveryStatus.PENDING);

      expect(config.badgeColor).toBe('bg-gray-400');
      expect(config.label).toBe('deliveryDetail.status.pending');
    });

    it('should return correct config for in_progress status', () => {
      const config = DeliveryDetailService.getStatusConfig(DeliveryStatus.IN_PROGRESS);

      expect(config.badgeColor).toBe('bg-blue-500');
      expect(config.label).toBe('deliveryDetail.status.inProgress');
    });

    it('should return correct config for completed status', () => {
      const config = DeliveryDetailService.getStatusConfig(DeliveryStatus.COMPLETED);

      expect(config.badgeColor).toBe('bg-success');
      expect(config.label).toBe('deliveryDetail.status.completed');
    });

    it('should return correct config for failed status', () => {
      const config = DeliveryDetailService.getStatusConfig(DeliveryStatus.FAILED);

      expect(config.badgeColor).toBe('bg-danger');
      expect(config.label).toBe('deliveryDetail.status.failed');
    });
  });

  describe('EXCEPTION_TYPES', () => {
    it('should have all required exception types', () => {
      const { EXCEPTION_TYPES } = require('../deliveryDetailService');

      expect(EXCEPTION_TYPES.notHome).toBe('deliveryDetail.exceptions.notHome');
      expect(EXCEPTION_TYPES.wrongAddress).toBe('deliveryDetail.exceptions.wrongAddress');
      expect(EXCEPTION_TYPES.damaged).toBe('deliveryDetail.exceptions.damaged');
      expect(EXCEPTION_TYPES.refused).toBe('deliveryDetail.exceptions.refused');
      expect(EXCEPTION_TYPES.other).toBe('deliveryDetail.exceptions.other');
    });
  });
});
