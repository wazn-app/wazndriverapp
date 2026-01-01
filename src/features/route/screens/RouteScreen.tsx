/**
 * Route Screen
 *
 * Displays current route with delivery list.
 * Implements offline-first pattern with cache loading and background refresh.
 *
 * Features:
 * - Auto-load route on mount
 * - Pull-to-refresh for manual refresh
 * - Offline mode indicator
 * - Error handling with retry
 * - Loading states
 * - Empty state when no route assigned
 *
 * @reference Story 3.1: Route Download & Storage - Task 3, Task 6
 */

import React, { useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';

// Redux
import {
  fetchRouteStart,
  refreshRouteStart,
  fetchRouteSuccess,
  fetchRouteFailure,
  clearError,
  selectCurrentRoute,
  selectRouteLoading,
  selectRouteRefreshing,
  selectRouteError,
  selectRouteOfflineMode,
  selectHasRoute,
  selectDeliveryCount,
  selectCompletedDeliveryCount,
} from '@/features/route/slice';
import { selectCurrentUser } from '@/features/auth/slice/authSlice';
import { selectIsConnected } from '@/features/offline/slice/offlineSlice';

// Services
import { RouteService } from '@/features/route/services';
import { DeliveryStatus } from '@/features/route/types';

/**
 * Delivery list item component
 */
interface IDeliveryListItemProps {
  sequence: number;
  customerName: string;
  address: string;
  deliveryStatus: DeliveryStatus;
}

const DeliveryListItem: React.FC<IDeliveryListItemProps> = ({
  sequence,
  customerName,
  address,
  deliveryStatus,
}) => {
  const { t } = useTranslation();

  const isCompleted = deliveryStatus === DeliveryStatus.COMPLETED;

  const getStatusColor = () => {
    if (isCompleted) return 'bg-green-100 dark:bg-green-900/30';
    if (deliveryStatus === DeliveryStatus.IN_PROGRESS) return 'bg-blue-100 dark:bg-blue-900/30';
    return 'bg-gray-50 dark:bg-gray-800/50';
  };

  const getStatusText = () => {
    if (isCompleted) return t('route.delivery_status.completed', 'Completed');
    if (deliveryStatus === DeliveryStatus.IN_PROGRESS) return t('route.delivery_status.in_progress', 'In Progress');
    return t('route.delivery_status.pending', 'Pending');
  };

  return (
    <View className={`flex-row items-center p-4 border-b border-gray-200 dark:border-gray-700 ${getStatusColor()}`}>
      {/* Sequence number */}
      <View className="w-10 h-10 rounded-full bg-primary/20 items-center justify-center mr-3">
        <Text className="text-primary font-bold text-sm">{sequence}</Text>
      </View>

      {/* Delivery info */}
      <View className="flex-1">
        <Text className="text-gray-900 dark:text-white font-medium text-base">
          {customerName}
        </Text>
        <Text className="text-gray-600 dark:text-gray-400 text-sm mt-0.5" numberOfLines={1}>
          {address}
        </Text>
      </View>

      {/* Status badge */}
      <View
        className={`px-3 py-1 rounded-full ${
          isCompleted
            ? 'bg-green-500'
            : deliveryStatus === DeliveryStatus.IN_PROGRESS
            ? 'bg-blue-500'
            : 'bg-gray-400'
        }`}
      >
        <Text className="text-white text-xs font-medium">{getStatusText()}</Text>
      </View>
    </View>
  );
};

/**
 * Main Route Screen component
 */
export const RouteScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  // Selectors
  const user = useSelector(selectCurrentUser);
  const currentRoute = useSelector(selectCurrentRoute);
  const loading = useSelector(selectRouteLoading);
  const refreshing = useSelector(selectRouteRefreshing);
  const error = useSelector(selectRouteError);
  const isOfflineMode = useSelector(selectRouteOfflineMode);
  const hasRoute = useSelector(selectHasRoute);
  const isConnected = useSelector(selectIsConnected);
  const deliveryCount = useSelector(selectDeliveryCount);
  const completedCount = useSelector(selectCompletedDeliveryCount);

  /**
   * Load route on mount
   */
  useEffect(() => {
    if (user?.id) {
      loadRoute();
    }
  }, [user?.id]);

  /**
   * Load route from API/Cache
   */
  const loadRoute = async () => {
    if (!user?.id) return;

    dispatch(fetchRouteStart());

    try {
      const routeService = RouteService.getInstance();
      const result = await routeService.fetchCurrentRoute(
        { driverId: user.id },
        isConnected
      );

      if (result.route) {
        dispatch(
          fetchRouteSuccess({
            route: result.route,
            isOffline: result.isOffline || result.fromCache,
          })
        );
      } else {
        dispatch(
          fetchRouteFailure({
            error: result.error || t('route.errors.no_route', 'No route assigned'),
            isOffline: !isConnected,
          })
        );
      }
    } catch (err) {
      dispatch(
        fetchRouteFailure({
          error: t('route.errors.load_failed', 'Failed to load route'),
          isOffline: !isConnected,
        })
      );
    }
  };

  /**
   * Handle pull-to-refresh
   */
  const handleRefresh = useCallback(async () => {
    if (!user?.id) return;

    dispatch(refreshRouteStart());

    try {
      const routeService = RouteService.getInstance();
      const result = await routeService.refreshRoute({ driverId: user.id });

      if (result.route) {
        dispatch(
          fetchRouteSuccess({
            route: result.route,
            isOffline: result.fromCache,
          })
        );
      } else {
        dispatch(
          fetchRouteFailure({
            error: result.error || t('route.errors.no_route', 'No route assigned'),
          })
        );
      }
    } catch (err) {
      dispatch(
        fetchRouteFailure({
          error: t('route.errors.refresh_failed', 'Failed to refresh route'),
        })
      );
    }
  }, [user?.id, dispatch, t]);

  /**
   * Dismiss error banner
   */
  const handleDismissError = () => {
    dispatch(clearError());
  };

  /**
   * Calculate progress percentage
   */
  const getProgressPercentage = () => {
    if (deliveryCount === 0) return 0;
    return Math.round((completedCount / deliveryCount) * 100);
  };

  /**
   * Render loading state
   */
  const renderLoading = () => (
    <View className="flex-1 items-center justify-center bg-background-light dark:bg-background-dark">
      <ActivityIndicator size="large" color="#006233" />
      <Text className="text-gray-600 dark:text-gray-400 mt-4">
        {t('route.loading', 'Loading route...')}
      </Text>
    </View>
  );

  /**
   * Render empty state (no route assigned)
   */
  const renderEmptyState = () => (
    <View className="flex-1 items-center justify-center bg-background-light dark:bg-background-dark px-8">
      <View className="w-20 h-20 bg-gray-100 dark:bg-gray-800 rounded-full items-center justify-center mb-4">
        <Text className="text-4xl">📋</Text>
      </View>
      <Text className="text-gray-900 dark:text-white text-lg font-semibold text-center">
        {t('route.no_route_title', 'No Route Assigned')}
      </Text>
      <Text className="text-gray-600 dark:text-gray-400 text-sm text-center mt-2">
        {t('route.no_route_message', 'You don\'t have any routes assigned for today.')}
      </Text>

      {/* Retry button */}
      <TouchableOpacity
        onPress={handleRefresh}
        className="mt-6 px-6 py-3 bg-primary rounded-lg"
      >
        <Text className="text-white font-medium">
          {t('route.retry', 'Retry')}
        </Text>
      </TouchableOpacity>
    </View>
  );

  /**
   * Render route content
   */
  const renderRoute = () => {
    if (!currentRoute) return null;

    return (
      <ScrollView
        className="flex-1 bg-background-light dark:bg-background-dark"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor="#006233"
            colors={['#006233']}
          />
        }
      >
        {/* Route Header Card */}
        <View className="m-4 p-4 bg-surface-light dark:bg-surface-dark rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
          {/* Date */}
          <Text className="text-gray-500 dark:text-gray-400 text-sm mb-1">
            {t('route.date', 'Date')}: {new Date(currentRoute.routeDate * 1000).toLocaleDateString()}
          </Text>

          {/* Route ID */}
          <Text className="text-gray-900 dark:text-white text-xs font-mono">
            ID: {currentRoute.routeId.slice(0, 8)}...
          </Text>

          {/* Progress bar */}
          <View className="mt-4">
            <View className="flex-row justify-between items-center mb-2">
              <Text className="text-gray-700 dark:text-gray-300 text-sm font-medium">
                {t('route.progress', 'Progress')}
              </Text>
              <Text className="text-gray-700 dark:text-gray-300 text-sm font-medium">
                {completedCount}/{deliveryCount} ({getProgressPercentage()}%)
              </Text>
            </View>

            {/* Progress bar background */}
            <View className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
              {/* Progress fill */}
              <View
                className="h-full bg-primary rounded-full"
                style={{ width: `${getProgressPercentage()}%` }}
              />
            </View>
          </View>
        </View>

        {/* Deliveries Section - Tappable to navigate to DeliveryListScreen */}
        <TouchableOpacity
          onPress={() => navigate('/route/deliveries')}
          activeOpacity={0.7}
          className="px-4 pb-4"
          accessibilityRole="button"
          accessibilityLabel={t('route.viewAllDeliveries', 'View all deliveries')}
          accessibilityHint={t('route.tapToViewList', 'Tap to view full delivery list')}
        >
          <Text className="text-gray-900 dark:text-white font-semibold text-lg mb-3">
            {t('route.deliveries', 'Deliveries')} ({deliveryCount})
          </Text>

          {/* Delivery list preview - show first 3 or all if less */}
          <View className="bg-surface-light dark:bg-surface-dark rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
            {currentRoute.deliveries.slice(0, 3).map((delivery) => (
              <DeliveryListItem
                key={delivery.deliveryId}
                sequence={delivery.sequenceNumber}
                customerName={delivery.customerName}
                address={delivery.address}
                deliveryStatus={delivery.deliveryStatus}
              />
            ))}
            {currentRoute.deliveries.length > 3 && (
              <View className="p-3 bg-gray-50 dark:bg-gray-800/50 items-center justify-center border-t border-gray-200 dark:border-gray-700">
                <Text className="text-primary text-sm font-medium">
                  {t('route.viewAll', 'View all {{count}} deliveries', {
                    count: currentRoute.deliveries.length,
                  })}
                </Text>
              </View>
            )}
          </View>
        </TouchableOpacity>
      </ScrollView>
    );
  };

  /**
   * Render error banner
   */
  const renderErrorBanner = () => {
    if (!error) return null;

    return (
      <View className="mx-4 mt-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg flex-row items-start">
        <View className="flex-1 flex-row items-center">
          <Text className="text-red-700 dark:text-red-400 font-bold mr-2">!</Text>
          <Text className="flex-1 text-red-800 dark:text-red-200 text-sm">
            {error}
          </Text>
        </View>
        <TouchableOpacity onPress={handleDismissError}>
          <Text className="text-red-600 dark:text-red-400 text-sm font-medium ml-2">
            ✕
          </Text>
        </TouchableOpacity>
      </View>
    );
  };

  /**
   * Render offline banner
   */
  const renderOfflineBanner = () => {
    if (!isOfflineMode && isConnected) return null;

    return (
      <View className="mx-4 mt-4 p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg flex-row items-center">
        <Text className="text-yellow-700 dark:text-yellow-400 text-sm mr-2">⚠</Text>
        <Text className="flex-1 text-yellow-800 dark:text-yellow-200 text-sm">
          {isOfflineMode
            ? t('route.offline_mode', 'Showing cached data - offline mode')
            : t('route.stale_data', 'Showing cached data - last sync failed')}
        </Text>
      </View>
    );
  };

  /**
   * Main render
   */
  return (
    <SafeAreaView className="flex-1 bg-background-light dark:bg-background-dark" edges={['bottom']}>
      {/* Screen header */}
      <View className="px-4 py-3 border-b border-gray-200 dark:border-gray-700 bg-surface-light dark:bg-surface-dark">
        <Text className="text-gray-900 dark:text-white text-xl font-bold">
          {t('route.title', 'Today\'s Route')}
        </Text>
      </View>

      {/* Error banner */}
      {renderErrorBanner()}

      {/* Offline banner */}
      {renderOfflineBanner()}

      {/* Content */}
      {loading ? renderLoading() : hasRoute ? renderRoute() : renderEmptyState()}
    </SafeAreaView>
  );
};

export default RouteScreen;
