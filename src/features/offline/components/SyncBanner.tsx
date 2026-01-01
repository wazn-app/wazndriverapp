/**
 * SyncBanner Component
 *
 * Displays connectivity status banner at the top or bottom of the screen.
 * Shows offline warning, syncing status, and pending item counts.
 *
 * Requirements:
 * - Banner at top of screen when offline (AC: 2.2.1)
 * - Show connectivity status indicator (AC: 2.2.2)
 * - French/Arabic localized messages (AC: 2.2.3)
 * - Dismissible banner option
 *
 * @reference Story 2.2: Connectivity Monitoring - Task 3
 */

import React, { useMemo } from 'react';
import { View, Text, ActivityIndicator, Pressable } from 'react-native';
import { useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import {
  selectConnectivityStatus,
  selectPendingCount,
  selectIsConnected,
  selectIsSyncing,
} from '../slice/offlineSlice';

export type SyncBannerPosition = 'top' | 'bottom';

interface SyncBannerProps {
  /**
   * Position of the banner
   * @default 'top'
   */
  position?: SyncBannerPosition;

  /**
   * Whether the banner can be dismissed by tapping
   * @default false
   */
  dismissible?: boolean;

  /**
   * Callback when banner is dismissed
   */
  onDismiss?: () => void;
}

/**
 * SyncBanner - Connectivity status indicator banner
 *
 * Only renders when offline or syncing to minimize UI intrusion.
 * When online with no pending items, returns null.
 */
export const SyncBanner: React.FC<SyncBannerProps> = ({
  position = 'top',
  dismissible = false,
  onDismiss,
}) => {
  const { t } = useTranslation();
  const isConnected = useSelector(selectIsConnected);
  const isSyncing = useSelector(selectIsSyncing);
  const pendingCount = useSelector(selectPendingCount);
  const connectivityStatus = useSelector(selectConnectivityStatus);

  // Determine if banner should be visible
  const shouldShow = useMemo(() => {
    // Show when offline
    if (!isConnected) return true;
    // Show when syncing
    if (isSyncing) return true;
    // Otherwise hide (online with no sync activity)
    return false;
  }, [isConnected, isSyncing]);

  if (!shouldShow) {
    return null;
  }

  // Determine banner content and styling based on state
  const getBannerContent = () => {
    if (!isConnected) {
      return {
        message: t('offline.banner.offline'),
        backgroundColor: 'bg-warning',
        textColor: 'text-white',
        icon: null,
      };
    }

    if (isSyncing) {
      if (pendingCount > 0) {
        return {
          message: t('offline.banner.syncing_with_count', { count: pendingCount }),
          backgroundColor: 'bg-primary',
          textColor: 'text-white',
          icon: <ActivityIndicator size="small" color="#FFFFFF" />,
        };
      }
      return {
        message: t('offline.banner.syncing'),
        backgroundColor: 'bg-primary',
        textColor: 'text-white',
        icon: <ActivityIndicator size="small" color="#FFFFFF" />,
      };
    }

    return {
      message: '',
      backgroundColor: 'bg-warning',
      textColor: 'text-white',
      icon: null,
    };
  };

  const { message, backgroundColor, textColor, icon } = getBannerContent();

  const positionStyles = position === 'top'
    ? 'top-0 left-0 right-0'
    : 'bottom-0 left-0 right-0';

  const bannerContent = (
    <View
      testID="sync-banner"
      className={`${backgroundColor} ${positionStyles} px-4 py-3 flex-row items-center justify-center z-50`}
    >
      {icon && <View className="ml-0 mr-2">{icon}</View>}
      <Text className={`${textColor} text-center text-sm font-medium`}>
        {message}
      </Text>
      {dismissible && onDismiss && (
        <Pressable
          onPress={onDismiss}
          className="absolute right-3 top-0 bottom-0 justify-center"
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Text className={`${textColor} text-lg font-light`}>✕</Text>
        </Pressable>
      )}
    </View>
  );

  return dismissible ? (
    <Pressable onPress={onDismiss}>{bannerContent}</Pressable>
  ) : (
    bannerContent
  );
};
