/**
 * Delivery Status Card Component Tests
 *
 * @reference Story 3.3: Delivery Detail View - Task 11
 */

import React from 'react';
import { render } from '@testing-library/react-native';
import { DeliveryStatusCard } from '../DeliveryStatusCard';
import { DeliveryStatus } from '../../types';
import type { IDeliveryDetail } from '../../services/deliveryDetailService';

describe('DeliveryStatusCard', () => {
  const createMockDelivery = (
    overrides?: Partial<IDeliveryDetail>
  ): IDeliveryDetail => ({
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
    specialInstructions: undefined,
    deliveryStatus: DeliveryStatus.PENDING,
    ...overrides,
  });

  describe('Rendering', () => {
    it('should render status badge', () => {
      const delivery = createMockDelivery({ deliveryStatus: DeliveryStatus.PENDING });
      const { getByText } = render(
        <DeliveryStatusCard delivery={delivery} />
      );

      expect(getByText(/status/i)).toBeTruthy();
      expect(getByText('deliveryDetail.status.pending')).toBeTruthy();
    });

    it('should render in_progress status badge', () => {
      const delivery = createMockDelivery({ deliveryStatus: DeliveryStatus.IN_PROGRESS });
      const { getByText } = render(
        <DeliveryStatusCard delivery={delivery} />
      );

      expect(getByText('deliveryDetail.status.inProgress')).toBeTruthy();
    });

    it('should render completed status badge', () => {
      const delivery = createMockDelivery({ deliveryStatus: DeliveryStatus.COMPLETED });
      const { getByText } = render(
        <DeliveryStatusCard delivery={delivery} />
      );

      expect(getByText('deliveryDetail.status.completed')).toBeTruthy();
    });

    it('should render failed status badge', () => {
      const delivery = createMockDelivery({ deliveryStatus: DeliveryStatus.FAILED });
      const { getByText } = render(
        <DeliveryStatusCard delivery={delivery} />
      );

      expect(getByText('deliveryDetail.status.failed')).toBeTruthy();
    });
  });

  describe('Completion time', () => {
    it('should render completion time for completed delivery', () => {
      const delivery = createMockDelivery({
        deliveryStatus: DeliveryStatus.COMPLETED,
        completedAt: 1704133800, // 2024-01-01 14:30:00 UTC
      });
      const { getByText } = render(
        <DeliveryStatusCard delivery={delivery} />
      );

      expect(getByText(/14:30/)).toBeTruthy();
    });

    it('should not render completion time for pending delivery', () => {
      const delivery = createMockDelivery({ deliveryStatus: DeliveryStatus.PENDING });
      const { queryByText } = render(
        <DeliveryStatusCard delivery={delivery} />
      );

      expect(queryByText(/completed at/i)).toBeNull();
    });
  });

  describe('Status timeline', () => {
    it('should render status history section', () => {
      const delivery = createMockDelivery();
      const { getByText } = render(
        <DeliveryStatusCard delivery={delivery} />
      );

      expect(getByText(/status history/i)).toBeTruthy();
    });

    it('should show all status steps for completed delivery', () => {
      const delivery = createMockDelivery({ deliveryStatus: DeliveryStatus.COMPLETED });
      const { getByText } = render(
        <DeliveryStatusCard delivery={delivery} />
      );

      expect(getByText('deliveryDetail.status.pending')).toBeTruthy();
      expect(getByText('deliveryDetail.status.inProgress')).toBeTruthy();
      expect(getByText('deliveryDetail.status.completed')).toBeTruthy();
    });
  });
});
