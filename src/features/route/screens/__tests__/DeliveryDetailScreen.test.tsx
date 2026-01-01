/**
 * Delivery Detail Screen Tests
 *
 * @reference Story 3.3: Delivery Detail View - Task 11
 */

import React from 'react';
import { render, waitFor } from '@testing-library/react-native';
import { DeliveryDetailScreen } from '../DeliveryDetailScreen';
import { DeliveryDetailService } from '../../services/deliveryDetailService';
import { DeliveryStatus } from '../../types';
import type { IDeliveryDetail } from '../../services/deliveryDetailService';

// Mock react-router-dom
jest.mock('react-router-dom', () => ({
  useParams: jest.fn(),
  useNavigate: jest.fn(),
}));

// Mock the service
jest.mock('../../services/deliveryDetailService');

// Mock @capacitor/browser
jest.mock('@capacitor/browser', () => ({
  Browser: {
    open: jest.fn().mockResolvedValue(undefined),
  },
}));

const mockUseParams = require('react-router-dom').useParams as jest.Mock;
const mockUseNavigate = require('react-router-dom').useNavigate as jest.Mock;

describe('DeliveryDetailScreen', () => {
  const mockNavigate = jest.fn();
  const mockDeliveryDetail: IDeliveryDetail = {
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
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockUseNavigate.mockReturnValue(mockNavigate);
    mockUseParams.mockReturnValue({ id: 'del-001' });

    // Mock fetchDelivery to return our mock delivery
    (DeliveryDetailService.fetchDelivery as jest.Mock).mockResolvedValue({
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
    } as any);

    (DeliveryDetailService.toDeliveryDetail as jest.Mock).mockReturnValue(mockDeliveryDetail);
  });

  describe('Loading state', () => {
    it('should show loading indicator when fetching', () => {
      // Override to keep loading true
      (DeliveryDetailService.fetchDelivery as jest.Mock).mockImplementation(
        () => new Promise(() => {}) // Never resolves
      );

      const { getByText } = render(<DeliveryDetailScreen />);

      expect(getByText(/loading/i)).toBeTruthy();
    });
  });

  describe('Error state', () => {
    it('should show error when delivery not found', async () => {
      (DeliveryDetailService.fetchDelivery as jest.Mock).mockResolvedValue(null);

      const { getByText } = render(<DeliveryDetailScreen />);

      await waitFor(() => {
        expect(getByText(/not found/i)).toBeTruthy();
      });
    });

    it('should show error message when fetch fails', async () => {
      (DeliveryDetailService.fetchDelivery as jest.Mock).mockRejectedValue(
        new Error('Database error')
      );

      const { getByText } = render(<DeliveryDetailScreen />);

      await waitFor(() => {
        expect(getByText(/not found/i)).toBeTruthy();
      });
    });

    it('should show back button that navigates to list', async () => {
      (DeliveryDetailService.fetchDelivery as jest.Mock).mockResolvedValue(null);

      const { getByText } = render(<DeliveryDetailScreen />);

      await waitFor(() => {
        const backButton = getByText(/back/i);
        expect(backButton).toBeTruthy();
      });
    });
  });

  describe('Success state', () => {
    it('should render delivery details when data is loaded', async () => {
      const { getByText } = render(<DeliveryDetailScreen />);

      await waitFor(() => {
        expect(getByText('Mohammed Alami')).toBeTruthy();
        expect(getByText('123 Rue Mohammed V, Casablanca')).toBeTruthy();
      });
    });

    it('should render navigate button when coordinates are present', async () => {
      const { getByText } = render(<DeliveryDetailScreen />);

      await waitFor(() => {
        expect(getByText(/navigate/i)).toBeTruthy();
      });
    });

    it('should render status update actions for pending delivery', async () => {
      const { getByText } = render(<DeliveryDetailScreen />);

      await waitFor(() => {
        expect(getByText(/mark in progress/i)).toBeTruthy();
      });
    });

    it('should not render status update actions for completed delivery', async () => {
      const completedDetail = { ...mockDeliveryDetail, deliveryStatus: DeliveryStatus.COMPLETED };
      (DeliveryDetailService.toDeliveryDetail as jest.Mock).mockReturnValue(completedDetail);

      const { queryByText } = render(<DeliveryDetailScreen />);

      await waitFor(() => {
        expect(queryByText(/mark complete/i)).toBeNull();
      });
    });

    it('should show report exception button', async () => {
      const { getByText } = render(<DeliveryDetailScreen />);

      await waitFor(() => {
        expect(getByText(/report exception/i)).toBeTruthy();
      });
    });
  });

  describe('Navigation', () => {
    it('should navigate back to delivery list when back button pressed', async () => {
      (DeliveryDetailService.fetchDelivery as jest.Mock).mockResolvedValue(null);

      const { getByText } = render(<DeliveryDetailScreen />);

      await waitFor(() => {
        const backButton = getByText(/back/i);
        backButton.props.onPress();
        expect(mockNavigate).toHaveBeenCalledWith('/route/deliveries');
      });
    });
  });
});
