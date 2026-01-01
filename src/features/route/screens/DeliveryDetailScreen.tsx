/**
 * Delivery Detail Screen
 *
 * Displays detailed information about a specific delivery.
 *
 * Features:
 * - Shows all delivery information (customer, address, packages, status)
 * - Navigate button to open maps
 * - Status update actions (mark in-progress, complete, report exception)
 * - Read-only view for completed deliveries
 * - Loading, error, and empty states
 * - Responsive layout for 4.7" - 6.7" screens + desktop
 *
 * @route /route/deliveries/:id
 * @reference Story 3.3: Delivery Detail View
 */

import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
// Components
import { DeliveryDetailCard } from '../components/DeliveryDetailCard';
import { DeliveryStatusCard } from '../components/DeliveryStatusCard';
import { NavigateButton } from '../components/NavigateButton';
import { StatusUpdateActions } from '../components/StatusUpdateActions';

// Services & Types
import { DeliveryDetailService } from '../services/deliveryDetailService';
import { DeliveryStatus } from '../types';
import type { IDeliveryDetail } from '../services/deliveryDetailService';

/**
 * Delivery Detail Screen Component
 *
 * Fetches and displays delivery details from SQLite.
 * Uses URL parameter :id to identify the delivery.
 */
export const DeliveryDetailScreen: React.FC = () => {
  const { t } = useTranslation();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  // Local state
  const [delivery, setDelivery] = useState<IDeliveryDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * Fetch delivery data from database
   */
  const fetchDelivery = useCallback(async () => {
    if (!id) {
      setError(t('deliveryDetail.empty.message'));
      setLoading(false);
      return;
    }

    try {
      const result = await DeliveryDetailService.fetchDelivery(id);
      if (result) {
        const deliveryDetail = DeliveryDetailService.toDeliveryDetail(result);
        setDelivery(deliveryDetail);
        setError(null);
      } else {
        setError(t('deliveryDetail.empty.message'));
      }
    } catch (err) {
      console.error('Error fetching delivery:', err);
      setError(t('deliveryDetail.errorUpdatingStatus', 'Failed to load delivery'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [id, t]);

  /**
   * Refresh delivery data
   */
  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchDelivery();
  }, [fetchDelivery]);

  /**
   * Handle status update
   */
  const handleStatusUpdate = useCallback(async (newStatus: DeliveryStatus) => {
    if (!delivery?.id) {
      return { success: false, error: 'Delivery ID not found' };
    }

    const result = await DeliveryDetailService.updateStatus(delivery.id, newStatus);
    if (result.success) {
      // Refresh delivery data
      await fetchDelivery();
    }
    return result;
  }, [delivery?.id, fetchDelivery]);

  /**
   * Handle exception report
   */
  const handleExceptionReport = useCallback(async (exceptionType: string, notes?: string) => {
    if (!delivery?.id) {
      return { success: false, error: 'Delivery ID not found' };
    }

    const result = await DeliveryDetailService.reportException(
      delivery.id,
      exceptionType as any,
      notes
    );
    if (result.success) {
      // Refresh delivery data
      await fetchDelivery();
    }
    return result;
  }, [delivery?.id, fetchDelivery]);

  /**
   * Handle note add
   */
  const handleNoteAdd = useCallback(async (note: string) => {
    if (!delivery?.id) {
      return { success: false, error: 'Delivery ID not found' };
    }

    const result = await DeliveryDetailService.addNote(delivery.id, note);
    return result;
  }, [delivery?.id]);

  /**
   * Handle back button press
   */
  const handleBack = useCallback(() => {
    navigate('/route/deliveries');
  }, [navigate]);

  // Fetch delivery on mount
  useEffect(() => {
    fetchDelivery();
  }, [fetchDelivery]);

  /**
   * Render loading state
   */
  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-background-light dark:bg-background-dark" edges={['bottom']}>
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#006233" />
          <Text className="text-gray-600 dark:text-gray-400 mt-4">
            {t('common.loading')}
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  /**
   * Render error state
   */
  if (error || !delivery) {
    return (
      <SafeAreaView className="flex-1 bg-background-light dark:bg-background-dark" edges={['bottom']}>
        {/* Header */}
        <View className="px-4 py-3 border-b border-gray-200 dark:border-gray-700 bg-surface-light dark:bg-surface-dark">
          <View className="flex-row items-center">
            <TouchableOpacity onPress={handleBack} className="p-2 -ml-2">
              <Text className="text-2xl text-gray-700 dark:text-gray-300">←</Text>
            </TouchableOpacity>
            <Text className="text-gray-900 dark:text-white text-xl font-bold flex-1 text-center pr-10">
              {t('deliveryDetail.title')}
            </Text>
          </View>
        </View>

        {/* Error Content */}
        <View className="flex-1 items-center justify-center p-8">
          <View className="w-20 h-20 bg-red-50 dark:bg-red-900/20 rounded-full items-center justify-center mb-4">
            <Text className="text-4xl">⚠️</Text>
          </View>
          <Text className="text-lg font-semibold text-gray-900 dark:text-white text-center">
            {t('deliveryDetail.empty.title')}
          </Text>
          <Text className="text-sm text-gray-600 dark:text-gray-400 text-center mt-2">
            {error || t('deliveryDetail.empty.message')}
          </Text>
          <TouchableOpacity
            onPress={handleBack}
            className="mt-6 px-6 py-3 bg-primary rounded-xl"
          >
            <Text className="text-white font-semibold">
              {t('deliveryDetail.empty.back')}
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  /**
   * Main render
   */
  return (
    <SafeAreaView className="flex-1 bg-background-light dark:bg-background-dark" edges={['bottom']}>
      {/* Header */}
      <View className="px-4 py-3 border-b border-gray-200 dark:border-gray-700 bg-surface-light dark:bg-surface-dark">
        <View className="flex-row items-center">
          <TouchableOpacity
            onPress={handleBack}
            className="p-2 -ml-2"
            accessibilityRole="button"
            accessibilityLabel="Go back"
          >
            <Text className="text-2xl text-gray-700 dark:text-gray-300">←</Text>
          </TouchableOpacity>
          <Text className="text-gray-900 dark:text-white text-xl font-bold flex-1 text-center pr-10">
            {t('deliveryDetail.title')}
          </Text>
        </View>
      </View>

      {/* Scrollable Content */}
      <ScrollView
        className="flex-1"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor="#006233"
            colors={['#006233']}
          />
        }
        testID="delivery-detail-screen"
      >
        {/* Navigate Button */}
        <NavigateButton delivery={delivery} />

        {/* Delivery Detail Card */}
        <DeliveryDetailCard delivery={delivery} />

        {/* Delivery Status Card */}
        <DeliveryStatusCard delivery={delivery} />

        {/* Proof of Delivery (for completed deliveries) */}
        {delivery.deliveryStatus === DeliveryStatus.COMPLETED && (
          <View className="mx-4 mb-4 p-4 bg-surface-light dark:bg-surface-dark rounded-xl border border-gray-200 dark:border-gray-700">
            <Text className="text-base font-medium text-gray-700 dark:text-gray-300 mb-3">
              {t('deliveryDetail.viewOnMap')}
            </Text>
            <View className="flex-row items-center justify-center p-6 bg-gray-50 dark:bg-gray-800 rounded-lg border-2 border-dashed border-gray-300 dark:border-gray-600">
              <Text className="text-4xl mr-3">📸</Text>
              <View className="flex-1">
                <Text className="text-sm text-gray-600 dark:text-gray-400">
                  Proof of delivery will be available here
                </Text>
                <Text className="text-xs text-gray-500 dark:text-gray-500">
                  (Photo & Signature capture - Story 4.4)
                </Text>
              </View>
            </View>
          </View>
        )}

        {/* Status Update Actions (only if modifiable) */}
        <StatusUpdateActions
          delivery={delivery}
          onStatusUpdate={handleStatusUpdate}
          onExceptionReport={handleExceptionReport}
          onNoteAdd={handleNoteAdd}
        />

        {/* Bottom spacing for scroll */}
        <View className="h-6" />
      </ScrollView>
    </SafeAreaView>
  );
};

export default DeliveryDetailScreen;
