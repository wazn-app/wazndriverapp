/**
 * Navigate Button Component Tests
 *
 * @reference Story 3.3: Delivery Detail View - Task 11
 * @reference Story 3.4: Navigation Integration
 */

import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { NavigateButton } from '../NavigateButton';
import { DeliveryStatus } from '../../types';
import type { IDeliveryDetail } from '../../services/deliveryDetailService';
import { NavigationService } from '@/services/navigation';

// Mock @capacitor/browser
jest.mock('@capacitor/browser', () => ({
  Browser: {
    open: jest.fn().mockResolvedValue(undefined),
  },
}));

// Mock NavigationService
jest.mock('@/services/navigation', () => ({
  NavigationService: {
    hasCoordinates: jest.fn(),
    openNavigation: jest.fn(),
  },
}));

describe('NavigateButton', () => {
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

  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  describe('With coordinates', () => {
    beforeEach(() => {
      (NavigationService.hasCoordinates as jest.Mock).mockReturnValue(true);
      (NavigationService.openNavigation as jest.Mock).mockResolvedValue({
        success: true,
        method: 'mobile_deep_link',
        appUsed: 'google_maps',
      });
    });

    it('should render navigate button', () => {
      const delivery = createMockDelivery();
      const { getByText } = render(
        <NavigateButton delivery={delivery} />
      );

      expect(getByText(/Itinéraire/)).toBeTruthy();
    });

    it('should open maps when pressed', async () => {
      const delivery = createMockDelivery();

      const { getByTestId } = render(
        <NavigateButton delivery={delivery} />
      );

      const button = getByTestId('navigate-button');
      fireEvent.press(button);

      await waitFor(() => {
        expect(NavigationService.openNavigation).toHaveBeenCalledWith({
          latitude: 33.5731,
          longitude: -7.5898,
          address: '123 Rue Mohammed V, Casablanca',
        });
      });
    });

    it('should render compact variant', () => {
      const delivery = createMockDelivery();
      const { getByTestId } = render(
        <NavigateButton delivery={delivery} variant="compact" />
      );

      expect(getByTestId('navigate-button-compact')).toBeTruthy();
    });
  });

  describe('Without coordinates', () => {
    beforeEach(() => {
      (NavigationService.hasCoordinates as jest.Mock).mockReturnValue(false);
    });

    it('should show disabled state when no coordinates (full variant)', () => {
      const delivery = createMockDelivery({
        latitude: undefined,
        longitude: undefined,
      });
      const { getByText } = render(
        <NavigateButton delivery={delivery} />
      );

      expect(getByText(/GPS non disponibles/)).toBeTruthy();
    });

    it('should not show anything when no coordinates (compact variant)', () => {
      const delivery = createMockDelivery({
        latitude: undefined,
        longitude: undefined,
      });
      const { queryByTestId } = render(
        <NavigateButton delivery={delivery} variant="compact" />
      );

      expect(queryByTestId('navigate-button-compact')).toBeNull();
    });

    it('should not show navigate button when only latitude is present', () => {
      const delivery = createMockDelivery({
        latitude: 33.5731,
        longitude: undefined,
      });
      const { getByText } = render(
        <NavigateButton delivery={delivery} />
      );

      expect(getByText(/GPS non disponibles/)).toBeTruthy();
    });

    it('should not show navigate button when only longitude is present', () => {
      const delivery = createMockDelivery({
        latitude: undefined,
        longitude: -7.5898,
      });
      const { getByText } = render(
        <NavigateButton delivery={delivery} />
      );

      expect(getByText(/GPS non disponibles/)).toBeTruthy();
    });
  });

  describe('Error handling', () => {
    beforeEach(() => {
      (NavigationService.hasCoordinates as jest.Mock).mockReturnValue(true);
    });

    it('should show error when navigation fails', async () => {
      (NavigationService.openNavigation as jest.Mock).mockResolvedValue({
        success: false,
        method: 'web',
        error: 'Navigation failed',
      });

      const delivery = createMockDelivery();
      const { getByText, getByTestId } = render(
        <NavigateButton delivery={delivery} />
      );

      const button = getByTestId('navigate-button');
      fireEvent.press(button);

      await waitFor(() => {
        expect(getByText(/Failed to open navigation/)).toBeTruthy();
      });
    });

    it('should clear error after 3 seconds', async () => {
      (NavigationService.openNavigation as jest.Mock).mockResolvedValue({
        success: false,
        method: 'web',
        error: 'Navigation failed',
      });

      const delivery = createMockDelivery();
      const { getByText, queryByText, getByTestId } = render(
        <NavigateButton delivery={delivery} />
      );

      const button = getByTestId('navigate-button');
      fireEvent.press(button);

      await waitFor(() => {
        expect(getByText(/Failed to open navigation/)).toBeTruthy();
      });

      // Fast-forward 3 seconds
      jest.advanceTimersByTime(3000);

      await waitFor(() => {
        expect(queryByText(/Failed to open navigation/)).toBeNull();
      });
    });
  });

  describe('Accessibility', () => {
    beforeEach(() => {
      (NavigationService.hasCoordinates as jest.Mock).mockReturnValue(true);
    });

    it('should have correct accessibility properties', () => {
      const delivery = createMockDelivery();
      const { getByRole } = render(
        <NavigateButton delivery={delivery} />
      );

      const button = getByRole('button');
      expect(button).toBeTruthy();
    });

    it('should have accessibilityLabel', () => {
      const delivery = createMockDelivery();
      const { getByLabelText } = render(
        <NavigateButton delivery={delivery} />
      );

      expect(getByLabelText(/Itinéraire/)).toBeTruthy();
    });
  });
});
