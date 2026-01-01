/**
 * Delivery Status Card Component
 *
 * Displays delivery status with color-coded badge and status history.
 *
 * Features:
 * - Current status with color-coded badge
 * - Status timeline showing history
 * - Completion timestamp (if completed)
 *
 * @reference Story 3.3: Delivery Detail View - Task 3
 */

import React from 'react';
import { View, Text } from 'react-native';
import { useTranslation } from 'react-i18next';
import { DeliveryStatus } from '../types';
import { DeliveryDetailService } from '../services/deliveryDetailService';
import type { IDeliveryDetail } from '../services/deliveryDetailService';

/**
 * Props for DeliveryStatusCard
 */
interface IDeliveryStatusCardProps {
  delivery: IDeliveryDetail;
  testID?: string;
}

/**
 * Status timeline item
 */
interface IStatusTimelineItem {
  status: DeliveryStatus;
  label: string;
  timestamp?: number;
}

/**
 * Delivery Status Card Component
 *
 * Shows current status badge and status history timeline.
 */
export const DeliveryStatusCard: React.FC<IDeliveryStatusCardProps> = ({
  delivery,
  testID,
}) => {
  const { t } = useTranslation();

  const statusConfig = DeliveryDetailService.getStatusConfig(delivery.deliveryStatus);
  const completionTime = DeliveryDetailService.formatCompletionTime(delivery.completedAt);

  /**
   * Create status timeline
   * In full implementation, this would query delivery_events table
   */
  const createTimeline = (): IStatusTimelineItem[] => {
    const timeline: IStatusTimelineItem[] = [
      {
        status: DeliveryStatus.PENDING,
        label: t('deliveryDetail.status.pending'),
      },
    ];

    if (
      delivery.deliveryStatus === DeliveryStatus.IN_PROGRESS ||
      delivery.deliveryStatus === DeliveryStatus.COMPLETED ||
      delivery.deliveryStatus === DeliveryStatus.FAILED
    ) {
      timeline.push({
        status: DeliveryStatus.IN_PROGRESS,
        label: t('deliveryDetail.status.inProgress'),
      });
    }

    if (delivery.deliveryStatus === DeliveryStatus.COMPLETED) {
      timeline.push({
        status: DeliveryStatus.COMPLETED,
        label: t('deliveryDetail.status.completed'),
        timestamp: delivery.completedAt,
      });
    }

    if (delivery.deliveryStatus === DeliveryStatus.FAILED) {
      timeline.push({
        status: DeliveryStatus.FAILED,
        label: t('deliveryDetail.status.failed'),
      });
    }

    return timeline;
  };

  const timeline = createTimeline();

  return (
    <View
      testID={testID || 'delivery-status-card'}
      className="m-4 p-4 bg-surface-light dark:bg-surface-dark rounded-xl border border-gray-200 dark:border-gray-700"
    >
      {/* Current Status Badge */}
      <View className="flex-row items-center justify-between mb-4">
        <Text className="text-base font-medium text-gray-700 dark:text-gray-300">
          {t('deliveryDetail.status')}
        </Text>
        <View className={`px-3 py-1.5 rounded-full ${statusConfig.badgeColor}`}>
          <Text className="text-white text-sm font-medium">
            {t(statusConfig.label, statusConfig.label)}
          </Text>
        </View>
      </View>

      {/* Completion Time (if completed) */}
      {completionTime && (
        <View className="mb-4 pb-4 border-b border-gray-200 dark:border-gray-700">
          <Text className="text-sm text-gray-600 dark:text-gray-400">
            {t('deliveryDetail.completedAt')} {completionTime}
          </Text>
        </View>
      )}

      {/* Status Timeline */}
      <View>
        <Text className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
          {t('deliveryDetail.statusHistory')}
        </Text>
        {timeline.map((item, index) => {
          const isLast = index === timeline.length - 1;
          const itemConfig = DeliveryDetailService.getStatusConfig(item.status);

          return (
            <View key={item.status} className="flex-row items-start mb-3">
              {/* Timeline indicator */}
              <View className="items-center mr-3">
                <View
                  className={`w-3 h-3 rounded-full ${itemConfig.badgeColor.replace('bg-', 'bg-')}`}
                />
                {!isLast && (
                  <View className="w-0.5 flex-1 bg-gray-300 dark:bg-gray-600 mt-1" style={{ minHeight: 16 }} />
                )}
              </View>

              {/* Timeline content */}
              <View className="flex-1">
                <Text className="text-sm text-gray-900 dark:text-white">
                  {item.label}
                </Text>
                {item.timestamp && (
                  <Text className="text-xs text-gray-500 dark:text-gray-400">
                    {DeliveryDetailService.formatCompletionTime(item.timestamp)}
                  </Text>
                )}
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
};

export default DeliveryStatusCard;
