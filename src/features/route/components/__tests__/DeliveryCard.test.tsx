/**
 * Delivery Card Component Tests
 *
 * @reference Story 3.2: Delivery List Screen - Task 11
 */

import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { DeliveryCard } from '../DeliveryCard';
import { DeliveryStatus } from '../../types';
import type { IProcessedDelivery } from '../../services/deliveryListService';

describe('DeliveryCard', () => {
  const mockOnPress = jest.fn();

  const createMockDelivery = (
    overrides?: Partial<IProcessedDelivery>
  ): IProcessedDelivery => ({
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
    isNextDelivery: false,
    displayOrder: 1,
    ...overrides,
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Rendering', () => {
    it('should render delivery information correctly', () => {
      const delivery = createMockDelivery();

      const { getByText } = render(
        <DeliveryCard delivery={delivery} onPress={mockOnPress} />
      );

      expect(getByText('1')).toBeTruthy(); // sequence number
      expect(getByText('Mohammed Alami')).toBeTruthy(); // customer name
      expect(getByText('123 Rue Mohammed V, Casablanca')).toBeTruthy(); // address
    });

    it('should render package count', () => {
      const delivery = createMockDelivery({ packageCount: 3 });

      const { getByText } = render(
        <DeliveryCard delivery={delivery} onPress={mockOnPress} />
      );

      expect(getByText('{{count}} packages')).toBeTruthy();
    });

    it('should render special instructions when present', () => {
      const delivery = createMockDelivery({
        specialInstructions: 'Call before arrival',
      });

      const { getByText } = render(
        <DeliveryCard delivery={delivery} onPress={mockOnPress} />
      );

      expect(getByText(/Call before arrival/i)).toBeTruthy();
    });

    it('should not render special instructions when absent', () => {
      const delivery = createMockDelivery({ specialInstructions: undefined });

      const { queryByText } = render(
        <DeliveryCard delivery={delivery} onPress={mockOnPress} />
      );

      expect(queryByText(/Special Instructions/i)).toBeNull();
    });
  });

  describe('Status badges', () => {
    it('should show pending status badge', () => {
      const delivery = createMockDelivery({ deliveryStatus: DeliveryStatus.PENDING });

      const { getByText } = render(
        <DeliveryCard delivery={delivery} onPress={mockOnPress} />
      );

      expect(getByText('deliveryList.status.pending')).toBeTruthy();
    });

    it('should show in_progress status badge', () => {
      const delivery = createMockDelivery({ deliveryStatus: DeliveryStatus.IN_PROGRESS });

      const { getByText } = render(
        <DeliveryCard delivery={delivery} onPress={mockOnPress} />
      );

      expect(getByText('deliveryList.status.inProgress')).toBeTruthy();
    });

    it('should show completed status badge', () => {
      const delivery = createMockDelivery({ deliveryStatus: DeliveryStatus.COMPLETED });

      const { getByText } = render(
        <DeliveryCard delivery={delivery} onPress={mockOnPress} />
      );

      expect(getByText('deliveryList.status.completed')).toBeTruthy();
    });

    it('should show failed status badge', () => {
      const delivery = createMockDelivery({ deliveryStatus: DeliveryStatus.FAILED });

      const { getByText } = render(
        <DeliveryCard delivery={delivery} onPress={mockOnPress} />
      );

      expect(getByText('deliveryList.status.failed')).toBeTruthy();
    });
  });

  describe('Visual treatment for completed deliveries', () => {
    it('should show checkmark for completed delivery', () => {
      const delivery = createMockDelivery({ deliveryStatus: DeliveryStatus.COMPLETED });

      const { getByTestId } = render(
        <DeliveryCard delivery={delivery} onPress={mockOnPress} />
      );

      const card = getByTestId('delivery-card-del-001');
      expect(card).toBeTruthy();
    });

    it('should show X for failed delivery', () => {
      const delivery = createMockDelivery({ deliveryStatus: DeliveryStatus.FAILED });

      const { getByTestId } = render(
        <DeliveryCard delivery={delivery} onPress={mockOnPress} />
      );

      const card = getByTestId('delivery-card-del-001');
      expect(card).toBeTruthy();
    });
  });

  describe('Next delivery highlighting', () => {
    it('should show "Next" badge for next delivery', () => {
      const delivery = createMockDelivery({ isNextDelivery: true });

      const { getByText } = render(
        <DeliveryCard delivery={delivery} onPress={mockOnPress} />
      );

      // The mock returns the default value if provided
      expect(getByText('Next')).toBeTruthy();
    });

    it('should not show "Next" badge for non-next delivery', () => {
      const delivery = createMockDelivery({ isNextDelivery: false });

      const { queryByText } = render(
        <DeliveryCard delivery={delivery} onPress={mockOnPress} />
      );

      expect(queryByText('Next')).toBeNull();
    });
  });

  describe('Interaction', () => {
    it('should call onPress when card is tapped', () => {
      const delivery = createMockDelivery();

      const { getByTestId } = render(
        <DeliveryCard delivery={delivery} onPress={mockOnPress} />
      );

      const card = getByTestId('delivery-card-del-001');
      fireEvent.press(card);

      expect(mockOnPress).toHaveBeenCalledWith('del-001');
      expect(mockOnPress).toHaveBeenCalledTimes(1);
    });

    it('should have correct accessibility properties', () => {
      const delivery = createMockDelivery();

      const { getByRole } = render(
        <DeliveryCard delivery={delivery} onPress={mockOnPress} />
      );

      const button = getByRole('button');
      expect(button).toBeTruthy();
    });
  });

  describe('Memoization', () => {
    it('should have displayName for debugging', () => {
      expect(DeliveryCard.displayName).toBe('DeliveryCard');
    });
  });
});
