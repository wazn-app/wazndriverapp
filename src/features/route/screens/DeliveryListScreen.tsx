/**
 * Delivery List Screen
 *
 * Displays all deliveries in the current route with optimized rendering.
 *
 * Features:
 * - 60fps scrolling with optimized FlatList
 * - Progress header with completion stats
 * - Status filtering (All, Pending, Completed)
 * - Visual treatment for completed deliveries
 * - Next delivery highlighting
 * - Empty and loading states
 * - Navigation to delivery detail
 * - Responsive layout for 4.7" - 6.7" screens
 *
 * @reference Story 3.2: Delivery List Screen
 */

import React, { useCallback, useEffect, useMemo, useRef } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  ListRenderItemInfo,
  NativeScrollEvent,
  NativeSyntheticEvent,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';

// Redux
import {
  selectCurrentRoute,
  selectRouteLoading,
  selectRouteRefreshing,
  selectRouteError,
  selectHasRoute,
} from '@/features/route/slice';

// Components
import { DeliveryCard, DELIVERY_CARD_HEIGHT } from '../components/DeliveryCard';

// Services & Types
import { DeliveryListService } from '../services';
import type { IProcessedDelivery, DeliveryFilterType } from '../services/deliveryListService';
import { DeliveryStatus } from '../types';

/**
 * Fixed item height for FlatList optimization
 * Includes card height + margin
 */
const ITEM_HEIGHT = DELIVERY_CARD_HEIGHT + 12; // 128 + 12 (margin-bottom)

/**
 * Filter tab configuration
 */
interface IFilterTab {
  key: DeliveryFilterType;
  label: string;
}

/**
 * Delivery List Screen Component
 *
 * Uses FlatList with getItemLayout for 60fps scrolling.
 * Memoized callbacks and selectors prevent unnecessary re-renders.
 */
export const DeliveryListScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  // Redux selectors
  const currentRoute = useSelector(selectCurrentRoute);
  const loading = useSelector(selectRouteLoading);
  const refreshing = useSelector(selectRouteRefreshing);
  const error = useSelector(selectRouteError);
  const hasRoute = useSelector(selectHasRoute);

  // Local state
  const [activeFilter, setActiveFilter] = React.useState<DeliveryFilterType>('all');
  const scrollPosition = useRef<number>(0);

  /**
   * Filter tabs configuration
   */
  const filterTabs: IFilterTab[] = useMemo(
    () => [
      { key: 'all', label: t('deliveryList.filter.all', 'All') },
      { key: 'pending', label: t('deliveryList.filter.pending', 'Pending') },
      { key: 'completed', label: t('deliveryList.filter.completed', 'Completed') },
    ],
    [t]
  );

  /**
   * Process and filter deliveries
   */
  const { processedDeliveries, stats } = useMemo(() => {
    const deliveries = currentRoute?.deliveries || [];

    // Process deliveries with computed properties
    const processed = DeliveryListService.processDeliveries(deliveries, true);

    // Filter by active filter
    const filtered = DeliveryListService.filterByStatus(processed, activeFilter);

    return {
      processedDeliveries: filtered,
      stats: DeliveryListService.calculateStats(deliveries),
    };
  }, [currentRoute?.deliveries, activeFilter]);

  /**
   * Handle filter change
   */
  const handleFilterChange = useCallback((filter: DeliveryFilterType) => {
    setActiveFilter(filter);
  }, []);

  /**
   * Handle delivery card press - navigate to detail screen
   */
  const handleDeliveryPress = useCallback(
    (deliveryId: string) => {
      navigate(`/route/deliveries/${deliveryId}`);
    },
    [navigate]
  );

  /**
   * Render filter tab
   */
  const renderFilterTab = useCallback(
    (tab: IFilterTab) => {
      const isActive = activeFilter === tab.key;
      return (
        <TouchableOpacity
          key={tab.key}
          onPress={() => handleFilterChange(tab.key)}
          className={`flex-1 py-2.5 mx-1 rounded-lg items-center justify-center ${
            isActive
              ? 'bg-primary shadow-sm'
              : 'bg-gray-100 dark:bg-gray-800'
          }`}
          accessibilityRole="button"
          accessibilityState={{ selected: isActive }}
          accessibilityLabel={tab.label}
        >
          <Text
            className={`text-sm font-medium ${
              isActive ? 'text-white' : 'text-gray-700 dark:text-gray-300'
            }`}
          >
            {tab.label}
          </Text>
        </TouchableOpacity>
      );
    },
    [activeFilter, handleFilterChange]
  );

  /**
   * Render delivery list item
   */
  const renderItem = useCallback(
    (info: ListRenderItemInfo<IProcessedDelivery>) => {
      return (
        <DeliveryCard
          delivery={info.item}
          onPress={handleDeliveryPress}
          testID={`delivery-card-${info.index}`}
        />
      );
    },
    [handleDeliveryPress]
  );

  /**
   * Get item layout for FlatList optimization
   */
  const getItemLayout = useCallback(
    (_data: unknown, index: number) => ({
      length: ITEM_HEIGHT,
      offset: ITEM_HEIGHT * index,
      index,
    }),
    []
  );

  /**
   * Key extractor for FlatList
   */
  const keyExtractor = useCallback((item: IProcessedDelivery) => item.deliveryId, []);

  /**
   * List header component with progress and filters
   */
  const ListHeaderComponent = useCallback(
    () => (
      <View className="pb-4">
        {/* Progress Card */}
        <View className="m-4 p-4 bg-surface-light dark:bg-surface-dark rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
          {/* Title and Stats */}
          <View className="flex-row justify-between items-center mb-3">
            <Text className="text-lg font-bold text-gray-900 dark:text-white">
              {t('deliveryList.title', 'Deliveries')}
            </Text>
            <View className="px-2 py-1 bg-primary/10 rounded-full">
              <Text className="text-sm font-semibold text-primary">
                {stats.completed}/{stats.total}
              </Text>
            </View>
          </View>

          {/* Progress text */}
          <Text className="text-sm text-gray-600 dark:text-gray-400 mb-2">
            {t('deliveryList.deliveriesCompleted', '{{completed}} of {{total}} deliveries completed', {
              completed: stats.completed,
              total: stats.total,
            })}
          </Text>

          {/* Remaining count */}
          {stats.remaining > 0 && (
            <Text className="text-xs text-gray-500 dark:text-gray-500 mb-3">
              {t('deliveryList.remaining', '{{count}} remaining', { count: stats.remaining })}
            </Text>
          )}

          {/* Progress bar */}
          <View className="h-2.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
            <View
              className="h-full bg-primary rounded-full transition-all duration-300"
              style={{ width: `${stats.progressPercentage}%` }}
            />
          </View>

          {/* Percentage text */}
          <Text className="text-right text-xs text-gray-500 dark:text-gray-500 mt-1">
            {stats.progressPercentage}%
          </Text>
        </View>

        {/* Filter Tabs */}
        <View className="mx-4 flex-row">
          {filterTabs.map(renderFilterTab)}
        </View>
      </View>
    ),
    [stats, filterTabs, renderFilterTab, t]
  );

  /**
   * Empty state component
   */
  const EmptyStateComponent = useCallback(
    () => (
      <View className="flex-1 items-center justify-center py-16 px-8">
        <View className="w-20 h-20 bg-gray-100 dark:bg-gray-800 rounded-full items-center justify-center mb-4">
          <Text className="text-4xl">📦</Text>
        </View>
        <Text className="text-lg font-semibold text-gray-900 dark:text-white text-center">
          {t('deliveryList.empty.title', 'No Deliveries')}
        </Text>
        <Text className="text-sm text-gray-600 dark:text-gray-400 text-center mt-2">
          {t('deliveryList.empty.message', 'No deliveries found for this route')}
        </Text>
      </View>
    ),
    [t]
  );

  /**
   * Error state component
   */
  const ErrorStateComponent = useCallback(
    () => (
      <View className="flex-1 items-center justify-center py-16 px-8">
        <View className="w-20 h-20 bg-red-50 dark:bg-red-900/20 rounded-full items-center justify-center mb-4">
          <Text className="text-4xl">⚠️</Text>
        </View>
        <Text className="text-lg font-semibold text-gray-900 dark:text-white text-center">
          {t('common.error', 'Error')}
        </Text>
        <Text className="text-sm text-gray-600 dark:text-gray-400 text-center mt-2">
          {error || t('route.errors.load_failed', 'Failed to load route')}
        </Text>
      </View>
    ),
    [error, t]
  );

  /**
   * Render loading state
   */
  if (loading && !currentRoute) {
    return (
      <SafeAreaView className="flex-1 bg-background-light dark:bg-background-dark" edges={['bottom']}>
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#006233" />
          <Text className="text-gray-600 dark:text-gray-400 mt-4">
            {t('common.loading', 'Loading...')}
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  /**
   * Render no route state
   */
  if (!hasRoute && !loading) {
    return (
      <SafeAreaView className="flex-1 bg-background-light dark:bg-background-dark" edges={['bottom']}>
        <EmptyStateComponent />
      </SafeAreaView>
    );
  }

  /**
   * Main render
   */
  return (
    <SafeAreaView className="flex-1 bg-background-light dark:bg-background-dark" edges={['bottom']}>
      {/* Screen header */}
      <View className="px-4 py-3 border-b border-gray-200 dark:border-gray-700 bg-surface-light dark:bg-surface-dark">
        <Text className="text-gray-900 dark:text-white text-xl font-bold">
          {t('deliveryList.title', 'Deliveries')}
        </Text>
      </View>

      {/* Delivery list */}
      <FlatList
        data={processedDeliveries}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        getItemLayout={getItemLayout}
        ListHeaderComponent={ListHeaderComponent}
        ListEmptyComponent={error ? ErrorStateComponent : EmptyStateComponent}
        contentContainerClassName={
          processedDeliveries.length === 0 ? 'flex-1' : 'pb-4'
        }
        removeClippedSubviews={true}
        maxToRenderPerBatch={10}
        updateCellsBatchingPeriod={50}
        windowSize={21}
        initialNumToRender={10}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            tintColor="#006233"
            colors={['#006233']}
          />
        }
        testID="delivery-list"
      />
    </SafeAreaView>
  );
};

export default DeliveryListScreen;
