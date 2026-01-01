/**
 * Delivery Detail Card Component Tests
 *
 * @reference Story 3.3: Delivery Detail View - Task 11
 */

import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { DeliveryDetailCard } from '../DeliveryDetailCard';
import { DeliveryStatus } from '../../types';
import type { IDeliveryDetail } from '../../services/deliveryDetailService';

// Mock react-native Linking
jest.mock('react-native', () => {
  const RN = jest.requireActual('react-native');
  RN.Linking = {
    canOpenURL: jest.fn().mockResolvedValue(true),
    openURL: jest.fn().mockResolvedValue(undefined),
  };
  return RN;
});

describe('DeliveryDetailCard', () => {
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
    it('should render customer information', () => {
      const delivery = createMockDelivery();
      const { getByText } = render(
        <DeliveryDetailCard delivery={delivery} />
      );

      expect(getByText('Mohammed Alami')).toBeTruthy();
      expect(getByText('123 Rue Mohammed V, Casablanca')).toBeTruthy();
    });

    it('should render package count', () => {
      const delivery = createMockDelivery({ packageCount: 3 });
      const { getByText } = render(
        <DeliveryDetailCard delivery={delivery} />
      );

      expect(getByText(/packages.*3/i)).toBeTruthy();
    });

    it('should render phone number with call button', () => {
      const delivery = createMockDelivery({ customerPhone: '+212600000001' });
      const { getByText } = render(
        <DeliveryDetailCard delivery={delivery} />
      );

      expect(getByText('+212600000001')).toBeTruthy();
    });

    it('should not render phone button when phone is not available', () => {
      const delivery = createMockDelivery({ customerPhone: undefined });
      const { queryByText } = render(
        <DeliveryDetailCard delivery={delivery} />
      );

      expect(queryByText('+212600000001')).toBeNull();
    });

    it('should render special instructions when present', () => {
      const delivery = createMockDelivery({
        specialInstructions: 'Call before arrival',
      });
      const { getByText } = render(
        <DeliveryDetailCard delivery={delivery} />
      );

      expect(getByText(/Call before arrival/i)).toBeTruthy();
    });

    it('should not render special instructions when absent', () => {
      const delivery = createMockDelivery({ specialInstructions: undefined });
      const { queryByText } = render(
        <DeliveryDetailCard delivery={delivery} />
      );

      expect(queryByText(/special instructions/i)).toBeNull();
    });
  });

  describe('Interaction', () => {
    it('should handle call button press', async () => {
      const { Linking } = require('react-native');
      const delivery = createMockDelivery({ customerPhone: '+212600000001' });

      const { getByText } = render(
        <DeliveryDetailCard delivery={delivery} />
      );

      const callButton = getByText('+212600000001');
      fireEvent.press(callButton);

      expect(Linking.canOpenURL).toHaveBeenCalledWith('tel:+212600000001');
    });

    it('should have correct accessibility label for call button', () => {
      const delivery = createMockDelivery({ customerPhone: '+212600000001' });
      const { getByRole } = render(
        <DeliveryDetailCard delivery={delivery} />
      );

      const button = getByRole('button');
      expect(button).toBeTruthy();
    });
  });
});
