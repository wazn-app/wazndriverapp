/**
 * Navigate Button Component
 *
 * Platform-aware navigation button that opens maps with delivery coordinates.
 *
 * Features:
 * - Opens Google Maps in new tab on web (PWA)
 * - Opens platform-specific maps app on mobile (Apple Maps on iOS, Google Maps/Waze on Android)
 * - Uses Capacitor Browser API for deep linking on mobile
 * - Disabled when no GPS coordinates available
 * - Graceful fallback when navigation apps not installed
 *
 * @reference Story 3.4: Navigation Integration
 */

import React, { useCallback, useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { NavigationService } from '@/services/navigation';
import type { IDeliveryDetail } from '../services/deliveryDetailService';

/**
 * Props for NavigateButton
 */
interface INavigateButtonProps {
  delivery: IDeliveryDetail;
  testID?: string;
  variant?: 'full' | 'compact';
}

/**
 * Navigate Button Component
 *
 * Opens platform-appropriate maps with directions to delivery location.
 */
export const NavigateButton: React.FC<INavigateButtonProps> = ({
  delivery,
  testID,
  variant = 'full',
}) => {
  const { t } = useTranslation();
  const [isOpening, setIsOpening] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Use ReturnType<typeof setTimeout> for cross-platform compatibility (number in browser, NodeJS.Timeout in Node)
  const errorTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Cleanup timeout on unmount to prevent memory leak
  useEffect(() => {
    return () => {
      if (errorTimeoutRef.current) {
        clearTimeout(errorTimeoutRef.current);
      }
    };
  }, []);

  const canNavigate = NavigationService.hasCoordinates(
    delivery.latitude,
    delivery.longitude
  );

  /**
   * Handle navigate button press
   * Opens platform-appropriate maps with directions to delivery location
   */
  const handleNavigate = useCallback(async () => {
    if (!canNavigate || !delivery.latitude || !delivery.longitude) return;

    setIsOpening(true);
    setError(null);

    // Clear any existing timeout
    if (errorTimeoutRef.current) {
      clearTimeout(errorTimeoutRef.current);
      errorTimeoutRef.current = null;
    }

    try {
      const result = await NavigationService.openNavigation({
        latitude: delivery.latitude,
        longitude: delivery.longitude,
        address: delivery.address,
      });

      if (!result.success) {
        setError(t('navigation.navigationFailed', 'Failed to open navigation'));
        // Auto-clear error after 3 seconds with cleanup-safe timeout
        errorTimeoutRef.current = setTimeout(() => setError(null), 3000);
      }
    } catch (err) {
      console.error('Error opening navigation:', err);
      setError(t('navigation.navigationFailed', 'Failed to open navigation'));
      errorTimeoutRef.current = setTimeout(() => setError(null), 3000);
    } finally {
      setIsOpening(false);
    }
  }, [canNavigate, delivery.latitude, delivery.longitude, delivery.address, t]);

  // Disabled state - show message that coordinates are not available
  if (!canNavigate) {
    if (variant === 'compact') {
      return null; // Don't show in compact mode if disabled
    }

    return (
      <View
        testID={testID || 'navigate-button'}
        className="mx-4 mb-4 p-4 bg-gray-100 dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700"
        style={styles.button}
      >
        <View className="flex-row items-center justify-center">
          <Text className="text-lg mr-2">📍</Text>
          <Text className="text-sm text-gray-500 dark:text-gray-400 text-center">
            {t('navigation.noCoordinates')}
          </Text>
        </View>
      </View>
    );
  }

  // Error state
  if (error) {
    return (
      <View
        testID={testID || 'navigate-button'}
        className="mx-4 mb-4 p-4 bg-red-50 dark:bg-red-900/20 rounded-xl border border-red-200 dark:border-red-800"
        style={styles.button}
      >
        <View className="flex-row items-center justify-center">
          <Text className="text-lg mr-2">⚠️</Text>
          <Text className="text-sm text-red-600 dark:text-red-400 text-center">
            {error}
          </Text>
        </View>
      </View>
    );
  }

  // Compact variant for card usage
  if (variant === 'compact') {
    return (
      <TouchableOpacity
        testID={testID || 'navigate-button-compact'}
        onPress={handleNavigate}
        disabled={isOpening}
        activeOpacity={0.7}
        accessibilityRole="button"
        accessibilityLabel={t('navigation.navigate')}
        accessibilityHint={t('navigation.openingMaps', 'Open directions in maps app')}
        className="w-10 h-10 items-center justify-center rounded-full bg-primary/10"
      >
        {isOpening ? (
          <ActivityIndicator size="small" color="#006233" />
        ) : (
          <Text className="text-lg">🗺️</Text>
        )}
      </TouchableOpacity>
    );
  }

  // Full variant for detail screen
  return (
    <TouchableOpacity
      testID={testID || 'navigate-button'}
      onPress={handleNavigate}
      disabled={isOpening}
      activeOpacity={0.7}
      accessibilityRole="button"
      accessibilityLabel={t('navigation.navigate')}
      accessibilityHint={t('navigation.openingMaps', 'Open directions in maps app')}
      className="mx-4 mb-4 p-4 bg-primary rounded-xl shadow-sm"
      style={styles.button}
    >
      {isOpening ? (
        <ActivityIndicator size="small" color="#ffffff" />
      ) : (
        <View className="flex-row items-center justify-center">
          <Text className="text-xl mr-2">🗺️</Text>
          <Text className="text-base font-semibold text-white">
            {t('navigation.navigate')}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

/**
 * Styles for non-Tailwind properties
 */
const styles = StyleSheet.create({
  button: {
    // Minimum touch target 44pt
    minHeight: 48,
  },
});

export default NavigateButton;
