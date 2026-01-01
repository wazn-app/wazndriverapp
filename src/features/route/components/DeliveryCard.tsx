/**
 * Delivery Card Component
 *
 * Displays a single delivery in a card format.
 * Used in the delivery list FlatList.
 *
 * Features:
 * - Sequence number display
 * - Customer name and address
 * - Package count with icon
 * - Status badge with color coding
 * - Special instructions banner if present
 * - Visual treatment for completed deliveries (reduced opacity)
 * - Checkmark icon for completed items
 * - Highlight for next delivery
 * - Compact navigation button for quick access to maps
 *
 * @reference Story 3.2: Delivery List Screen - Task 3
 * @reference Story 3.4: Navigation Integration
 */

import React, { memo, useCallback, useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  GestureResponderEvent,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { NavigationService } from '@/services/navigation';
import type { IProcessedDelivery } from '../services/deliveryListService';
import { DeliveryStatus } from '../types';

/**
 * Delivery Card Props
 */
interface IDeliveryCardProps {
  delivery: IProcessedDelivery;
  onPress: (deliveryId: string) => void;
  testID?: string;
}

/**
 * Status configuration for badge colors
 */
const STATUS_CONFIG = {
  [DeliveryStatus.PENDING]: {
    bgColor: 'bg-gray-100 dark:bg-gray-800',
    badgeColor: 'bg-gray-400',
    label: 'deliveryList.status.pending',
  },
  [DeliveryStatus.IN_PROGRESS]: {
    bgColor: 'bg-blue-50 dark:bg-blue-900/20',
    badgeColor: 'bg-blue-500',
    label: 'deliveryList.status.inProgress',
  },
  [DeliveryStatus.COMPLETED]: {
    bgColor: 'bg-green-50 dark:bg-green-900/20',
    badgeColor: 'bg-success',
    label: 'deliveryList.status.completed',
  },
  [DeliveryStatus.FAILED]: {
    bgColor: 'bg-red-50 dark:bg-red-900/20',
    badgeColor: 'bg-danger',
    label: 'deliveryList.status.failed',
  },
};

/**
 * Component height constant for getItemLayout optimization
 */
export const DELIVERY_CARD_HEIGHT = 128;

/**
 * Delivery Card Component (memoized for performance)
 *
 * Uses React.memo to prevent unnecessary re-renders.
 * Only re-renders when delivery data or onPress changes.
 */
export const DeliveryCard = memo<IDeliveryCardProps>(({ delivery, onPress, testID }) => {
  const { t } = useTranslation();
  const [isNavigating, setIsNavigating] = useState(false);
  const [navError, setNavError] = useState(false);
  // Use ReturnType<typeof setTimeout> for cross-platform compatibility (number in browser, NodeJS.Timeout in Node)
  const navErrorTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (navErrorTimeoutRef.current) {
        clearTimeout(navErrorTimeoutRef.current);
      }
    };
  }, []);

  const statusConfig = STATUS_CONFIG[delivery.deliveryStatus];
  const isCompleted = delivery.deliveryStatus === DeliveryStatus.COMPLETED;
  const isFailed = delivery.deliveryStatus === DeliveryStatus.FAILED;
  const canNavigate = NavigationService.hasCoordinates(delivery.latitude, delivery.longitude);

  /**
   * Handle press with useCallback to prevent anonymous function creation
   */
  const handlePress = useCallback(() => {
    onPress(delivery.deliveryId);
  }, [delivery.deliveryId, onPress]);

  /**
   * Handle navigation button press
   * Opens maps without opening delivery details
   */
  const handleNavigatePress = useCallback(async (e: GestureResponderEvent) => {
    e.stopPropagation(); // Prevent card press

    if (!canNavigate || !delivery.latitude || !delivery.longitude) return;

    setIsNavigating(true);
    setNavError(false);

    // Clear any existing timeout
    if (navErrorTimeoutRef.current) {
      clearTimeout(navErrorTimeoutRef.current);
      navErrorTimeoutRef.current = null;
    }

    try {
      const result = await NavigationService.openNavigation({
        latitude: delivery.latitude,
        longitude: delivery.longitude,
        address: delivery.address,
      });

      if (!result.success) {
        setNavError(true);
        navErrorTimeoutRef.current = setTimeout(() => setNavError(false), 2000);
      }
    } catch (err) {
      console.error('Error opening navigation:', err);
      setNavError(true);
      navErrorTimeoutRef.current = setTimeout(() => setNavError(false), 2000);
    } finally {
      setIsNavigating(false);
    }
  }, [canNavigate, delivery.latitude, delivery.longitude, delivery.address]);

  return (
    <TouchableOpacity
      onPress={handlePress}
      testID={testID || `delivery-card-${delivery.deliveryId}`}
      accessibilityLabel={`${t('deliveryList.deliveryNumber', {
        current: delivery.sequenceNumber,
        total: 'XX',
      })}: ${delivery.customerName}`}
      accessibilityRole="button"
      accessibilityHint={t('deliveryList.tapForDetails', 'Tap for delivery details')}
      activeOpacity={0.7}
    >
      <View
        className={`mx-4 mb-3 rounded-xl border p-4 ${statusConfig.bgColor} ${
          isCompleted ? 'border-gray-200 dark:border-gray-800' : 'border-gray-200 dark:border-gray-700'
        } ${isCompleted ? 'opacity-60' : 'opacity-100'} ${
          delivery.isNextDelivery ? 'border-l-4 border-l-primary' : ''
        }`}
        style={styles.card}
      >
        {/* Top row: Sequence number + Status badge */}
        <View className="flex-row items-center justify-between mb-2">
          {/* Sequence number */}
          <View className="flex-row items-center">
            <View
              className={`w-8 h-8 rounded-full items-center justify-center mr-2 ${
                isCompleted
                  ? 'bg-success/20'
                  : delivery.isNextDelivery
                  ? 'bg-primary/20'
                  : 'bg-gray-200 dark:bg-gray-700'
              }`}
            >
              <Text
                className={`text-sm font-bold ${
                  isCompleted
                    ? 'text-success'
                    : delivery.isNextDelivery
                    ? 'text-primary'
                    : 'text-gray-600 dark:text-gray-400'
                }`}
              >
                {delivery.sequenceNumber}
              </Text>
            </View>

            {/* Next delivery indicator */}
            {delivery.isNextDelivery && (
              <View className="ml-2 px-2 py-0.5 bg-primary/10 rounded-full">
                <Text className="text-xs font-semibold text-primary">
                  {t('deliveryList.nextDelivery', 'Next')}
                </Text>
              </View>
            )}
          </View>

          {/* Status badge */}
          <View className={`px-2.5 py-1 rounded-full ${statusConfig.badgeColor}`}>
            <Text className="text-white text-xs font-medium">
              {t(statusConfig.label, statusConfig.label)}
            </Text>
          </View>
        </View>

        {/* Customer name and address */}
        <View className="mb-2">
          <Text
            className={`text-base font-semibold mb-0.5 ${
              isCompleted
                ? 'text-gray-500 dark:text-gray-500 line-through'
                : 'text-gray-900 dark:text-white'
            }`}
            numberOfLines={1}
          >
            {delivery.customerName}
          </Text>
          <Text className="text-sm text-gray-600 dark:text-gray-400" numberOfLines={2}>
            {delivery.address}
          </Text>
        </View>

        {/* Bottom row: Package count + navigation + status indicator */}
        <View className="flex-row items-center justify-between">
          {/* Package count */}
          <View className="flex-row items-center">
            <Text className="text-lg mr-1">📦</Text>
            <Text className="text-sm text-gray-600 dark:text-gray-400">
              {t('deliveryList.packages', '{{count}} packages', { count: delivery.packageCount })}
            </Text>
          </View>

          {/* Right side: Navigation button + status indicator */}
          <View className="flex-row items-center">
            {/* Compact navigation button */}
            {canNavigate && (
              <TouchableOpacity
                onPress={handleNavigatePress}
                disabled={isNavigating}
                activeOpacity={0.7}
                accessibilityRole="button"
                accessibilityLabel={t('navigation.navigate')}
                accessibilityHint={t('navigation.openingMaps', 'Open directions in maps app')}
                className={`w-9 h-9 items-center justify-center rounded-full mr-2 ${
                  navError ? 'bg-red-100 dark:bg-red-900/30' : 'bg-primary/10'
                }`}
                testID={`navigate-button-compact-${delivery.deliveryId}`}
              >
                {isNavigating ? (
                  <ActivityIndicator size="small" color="#006233" />
                ) : navError ? (
                  <Text className="text-base">❌</Text>
                ) : (
                  <Text className="text-base">🗺️</Text>
                )}
              </TouchableOpacity>
            )}

            {/* Completed checkmark */}
            {isCompleted && (
              <View className="flex-row items-center">
                <View className="w-5 h-5 rounded-full bg-success items-center justify-center">
                  <Text className="text-white text-xs">✓</Text>
                </View>
              </View>
            )}

            {/* Failed indicator */}
            {isFailed && (
              <View className="flex-row items-center">
                <View className="w-5 h-5 rounded-full bg-danger items-center justify-center">
                  <Text className="text-white text-xs">✕</Text>
                </View>
              </View>
            )}
          </View>
        </View>

        {/* Special instructions banner (if present) */}
        {delivery.specialInstructions && (
          <View className="mt-3 p-2 bg-warning/10 border border-warning/30 rounded-lg">
            <View className="flex-row items-start">
              <Text className="text-warning mr-1 text-sm">⚠</Text>
              <Text className="flex-1 text-xs text-gray-700 dark:text-gray-300">
                {t('deliveryList.specialInstructions', 'Special Instructions')}: {delivery.specialInstructions}
              </Text>
            </View>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
});

DeliveryCard.displayName = 'DeliveryCard';

/**
 * Styles for non-Tailwind properties
 */
const styles = StyleSheet.create({
  card: {
    // Minimum touch target 44pt
    minHeight: 44,
  },
});

export default DeliveryCard;
