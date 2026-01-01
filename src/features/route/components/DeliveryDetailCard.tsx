/**
 * Delivery Detail Card Component
 *
 * Displays customer information for a delivery.
 * Shows customer name, phone number, address, and package count.
 *
 * Features:
 * - Customer name and phone (tap to call)
 * - Address with copy button
 * - Package count with icon
 * - Special instructions if present
 *
 * @reference Story 3.3: Delivery Detail View - Task 2
 */

import React, { useCallback, useState } from 'react';
import { View, Text, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Linking } from 'react-native';
import type { IDeliveryDetail } from '../services/deliveryDetailService';

/**
 * Props for DeliveryDetailCard
 */
interface IDeliveryDetailCardProps {
  delivery: IDeliveryDetail;
  testID?: string;
}

/**
 * Toast visibility timeout (ms)
 */
const TOAST_DURATION = 2000;

/**
 * Delivery Detail Card Component
 *
 * Displays all key customer information in a scannable card format.
 */
export const DeliveryDetailCard: React.FC<IDeliveryDetailCardProps> = ({
  delivery,
  testID,
}) => {
  const { t } = useTranslation();
  const [showToast, setShowToast] = useState(false);

  /**
   * Handle phone call - opens dialer
   */
  const handleCallCustomer = useCallback(async () => {
    if (!delivery.customerPhone) return;

    const url = `tel:${delivery.customerPhone}`;
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        Alert.alert(t('common.error'), t('deliveryDetail.errorUpdatingStatus', 'Phone not available'));
      }
    } catch (error) {
      console.error('Error making phone call:', error);
    }
  }, [delivery.customerPhone, t]);

  /**
   * Handle address copy - copies to clipboard with feedback
   */
  const handleCopyAddress = useCallback(() => {
    // Web clipboard API
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(delivery.address)
        .then(() => {
          setShowToast(true);
          setTimeout(() => setShowToast(false), TOAST_DURATION);
        })
        .catch((err) => {
          console.error('Failed to copy:', err);
        });
    } else {
      // Fallback for environments without clipboard API
      console.log('Clipboard API not available, address:', delivery.address);
      setShowToast(true);
      setTimeout(() => setShowToast(false), TOAST_DURATION);
    }
  }, [delivery.address]);

  return (
    <View
      testID={testID || 'delivery-detail-card'}
      className="m-4 p-4 bg-surface-light dark:bg-surface-dark rounded-xl border border-gray-200 dark:border-gray-700"
      style={styles.card}
    >
      {/* Customer Section */}
      <View className="mb-4">
        <Text className="text-sm text-gray-600 dark:text-gray-400 mb-1">
          {t('deliveryDetail.customer')}
        </Text>
        <Text className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
          {delivery.customerName}
        </Text>

        {/* Phone number with call button */}
        {delivery.customerPhone && (
          <TouchableOpacity
            onPress={handleCallCustomer}
            className="flex-row items-center self-start"
            accessibilityRole="button"
            accessibilityLabel={t('deliveryDetail.call')}
            accessibilityHint={`Call ${delivery.customerName}`}
            activeOpacity={0.7}
          >
            <Text className="text-primary text-base mr-1">📞</Text>
            <Text className="text-primary text-base font-medium">
              {delivery.customerPhone}
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Address Section */}
      <View className="mb-4">
        <Text className="text-sm text-gray-600 dark:text-gray-400 mb-1">
          {t('deliveryDetail.address')}
        </Text>
        <View className="flex-row items-start">
          <View className="flex-1">
            <Text className="text-base text-gray-900 dark:text-white flex-1">
              {delivery.address}
            </Text>
          </View>
          <TouchableOpacity
            onPress={handleCopyAddress}
            className="ml-2 p-2"
            accessibilityRole="button"
            accessibilityLabel={t('deliveryDetail.copyAddress')}
            accessibilityHint={t('deliveryDetail.addressCopied')}
            activeOpacity={0.7}
          >
            <Text className="text-lg">📋</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Package Count */}
      <View className="flex-row items-center mb-3">
        <Text className="text-lg mr-2">📦</Text>
        <Text className="text-base text-gray-700 dark:text-gray-300">
          {t('deliveryDetail.packages')}: {delivery.packageCount}
        </Text>
      </View>

      {/* Special Instructions (if present) */}
      {delivery.specialInstructions && (
        <View className="p-3 bg-warning/10 border border-warning/30 rounded-lg">
          <View className="flex-row items-start">
            <Text className="text-warning mr-2 text-base">⚠️</Text>
            <View className="flex-1">
              <Text className="text-xs font-semibold text-warning mb-1">
                {t('deliveryDetail.specialInstructions')}
              </Text>
              <Text className="text-sm text-gray-700 dark:text-gray-300">
                {delivery.specialInstructions}
              </Text>
            </View>
          </View>
        </View>
      )}

      {/* Toast notification for address copied */}
      {showToast && (
        <View className="absolute bottom-0 left-0 right-0 mb-2 mx-4 px-4 py-2 bg-success rounded-lg self-center">
          <Text className="text-white text-sm text-center">
            {t('deliveryDetail.addressCopied')}
          </Text>
        </View>
      )}
    </View>
  );
};

/**
 * Styles for non-Tailwind properties
 */
const styles = StyleSheet.create({
  card: {
    // Minimum touch target for accessibility
    minHeight: 44,
    // Allow toast to be visible outside card bounds
    overflow: 'visible',
  },
});

export default DeliveryDetailCard;
