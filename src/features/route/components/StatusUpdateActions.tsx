/**
 * Status Update Actions Component
 *
 * Action buttons for updating delivery status.
 *
 * Features:
 * - "Mark In Progress" button (when pending)
 * - "Mark Complete" button (when in-progress)
 * - "Report Exception" button
 * - Notes input field
 *
 * @reference Story 3.3: Delivery Detail View - Task 5
 */

import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { DeliveryStatus } from '../types';
import { DeliveryDetailService } from '../services/deliveryDetailService';
import type { IDeliveryDetail } from '../services/deliveryDetailService';
import { ExceptionModal } from './ExceptionModal';

/**
 * Props for StatusUpdateActions
 */
interface IStatusUpdateActionsProps {
  delivery: IDeliveryDetail;
  onStatusUpdate: (newStatus: DeliveryStatus) => Promise<{ success: boolean; error?: string }>;
  onExceptionReport: (exceptionType: string, notes?: string) => Promise<{ success: boolean; error?: string }>;
  onNoteAdd?: (note: string) => Promise<{ success: boolean; error?: string }>;
  testID?: string;
}

/**
 * Status Update Actions Component
 *
 * Shows appropriate action buttons based on delivery status.
 */
export const StatusUpdateActions: React.FC<IStatusUpdateActionsProps> = ({
  delivery,
  onStatusUpdate,
  onExceptionReport,
  onNoteAdd,
  testID,
}) => {
  const { t } = useTranslation();
  const [isUpdating, setIsUpdating] = useState(false);
  const [showExceptionModal, setShowExceptionModal] = useState(false);
  const [showNoteInput, setShowNoteInput] = useState(false);
  const [noteText, setNoteText] = useState('');

  // Check which actions are available
  const canMarkAsInProgress = DeliveryDetailService.canMarkInProgress(delivery.deliveryStatus);
  const canMarkAsComplete = DeliveryDetailService.canMarkComplete(delivery.deliveryStatus);
  const canModify = DeliveryDetailService.isModifiable(delivery.deliveryStatus);

  /**
   * Handle status update with confirmation
   */
  const handleStatusUpdate = useCallback(
    async (newStatus: DeliveryStatus, confirmMessage: string) => {
      Alert.alert(
        t('deliveryDetail.confirmStatusChange'),
        confirmMessage,
        [
          {
            text: t('deliveryDetail.cancel'),
            style: 'cancel',
          },
          {
            text: t('deliveryDetail.confirm'),
            onPress: async () => {
              setIsUpdating(true);
              try {
                const result = await onStatusUpdate(newStatus);
                if (result.success) {
                  // Show success feedback
                  console.info(t('deliveryDetail.statusUpdated'));
                } else {
                  Alert.alert(t('common.error'), result.error || t('deliveryDetail.errorUpdatingStatus'));
                }
              } finally {
                setIsUpdating(false);
              }
            },
          },
        ],
        { cancelable: true }
      );
    },
    [onStatusUpdate, t]
  );

  /**
   * Handle mark in progress
   */
  const handleMarkInProgress = useCallback(() => {
    handleStatusUpdate(DeliveryStatus.IN_PROGRESS, t('deliveryDetail.confirmInProgress'));
  }, [handleStatusUpdate, t]);

  /**
   * Handle mark complete
   */
  const handleMarkComplete = useCallback(() => {
    handleStatusUpdate(DeliveryStatus.COMPLETED, t('deliveryDetail.confirmComplete'));
  }, [handleStatusUpdate, t]);

  /**
   * Handle report exception button press
   */
  const handleReportException = useCallback(() => {
    setShowExceptionModal(true);
  }, []);

  /**
   * Handle exception confirmation
   */
  const handleExceptionConfirm = useCallback(
    async (exceptionType: string, notes?: string) => {
      setShowExceptionModal(false);
      setIsUpdating(true);
      try {
        const result = await onExceptionReport(exceptionType, notes);
        if (result.success) {
          console.info(t('deliveryDetail.statusUpdated'));
        } else {
          Alert.alert(t('common.error'), result.error || t('deliveryDetail.errorUpdatingStatus'));
        }
      } finally {
        setIsUpdating(false);
      }
    },
    [onExceptionReport, t]
  );

  /**
   * Handle exception cancel
   */
  const handleExceptionCancel = useCallback(() => {
    setShowExceptionModal(false);
  }, []);

  /**
   * Handle add note
   */
  const handleAddNote = useCallback(async () => {
    const note = noteText.trim();
    if (!note) return;

    setIsUpdating(true);
    try {
      const result = await onNoteAdd?.(note);
      if (result?.success) {
        setNoteText('');
        setShowNoteInput(false);
      } else {
        Alert.alert(t('common.error'), result?.error || t('deliveryDetail.errorUpdatingStatus'));
      }
    } finally {
      setIsUpdating(false);
    }
  }, [noteText, onNoteAdd, t]);

  // Don't render if delivery is completed/failed (read-only)
  if (!canModify) {
    return null;
  }

  return (
    <View testID={testID || 'status-update-actions'}>
      {/* Status Update Buttons */}
      <View className="mx-4 mb-4">
        {/* Primary Action Button */}
        {(canMarkAsInProgress || canMarkAsComplete) && (
          <TouchableOpacity
            onPress={canMarkAsInProgress ? handleMarkInProgress : handleMarkComplete}
            disabled={isUpdating}
            activeOpacity={0.7}
            className="py-4 bg-success rounded-xl shadow-sm mb-3"
            accessibilityRole="button"
            accessibilityLabel={
              canMarkAsInProgress
                ? t('deliveryDetail.markInProgress')
                : t('deliveryDetail.markComplete')
            }
          >
            <View className="flex-row items-center justify-center">
              {isUpdating ? (
                <Text className="text-white text-base font-medium">...</Text>
              ) : (
                <>
                  <Text className="text-xl mr-2">
                    {canMarkAsInProgress ? '▶️' : '✅'}
                  </Text>
                  <Text className="text-white text-base font-semibold">
                    {canMarkAsInProgress
                      ? t('deliveryDetail.markInProgress')
                      : t('deliveryDetail.markComplete')}
                  </Text>
                </>
              )}
            </View>
          </TouchableOpacity>
        )}

        {/* Secondary Actions */}
        <View className="flex-row space-x-3">
          {/* Add Note Button */}
          <TouchableOpacity
            onPress={() => setShowNoteInput(!showNoteInput)}
            disabled={isUpdating}
            activeOpacity={0.7}
            className="flex-1 py-3 bg-gray-100 dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700"
            accessibilityRole="button"
            accessibilityLabel={t('deliveryDetail.addNote')}
          >
            <View className="flex-row items-center justify-center">
              <Text className="text-lg mr-2">📝</Text>
              <Text className="text-gray-700 dark:text-gray-300 text-sm font-medium">
                {t('deliveryDetail.addNote')}
              </Text>
            </View>
          </TouchableOpacity>

          {/* Report Exception Button */}
          <TouchableOpacity
            onPress={handleReportException}
            disabled={isUpdating}
            activeOpacity={0.7}
            className="flex-1 py-3 bg-red-50 dark:bg-red-900/20 rounded-xl border border-red-200 dark:border-red-800"
            accessibilityRole="button"
            accessibilityLabel={t('deliveryDetail.reportException')}
          >
            <View className="flex-row items-center justify-center">
              <Text className="text-lg mr-2">⚠️</Text>
              <Text className="text-danger text-sm font-medium">
                {t('deliveryDetail.reportException')}
              </Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Note Input (shown when toggled) */}
        {showNoteInput && (
          <View className="mt-3 p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">
            <TextInput
              value={noteText}
              onChangeText={setNoteText}
              placeholder={t('deliveryDetail.notePlaceholder')}
              placeholderTextColor="#9CA3AF"
              className="min-h-[80px] p-3 bg-white dark:bg-gray-700 rounded-lg text-gray-900 dark:text-white text-base"
              multiline
              textAlignVertical="top"
            />
            <View className="flex-row mt-2 space-x-2">
              <TouchableOpacity
                onPress={() => {
                  setShowNoteInput(false);
                  setNoteText('');
                }}
                className="flex-1 py-2 bg-gray-200 dark:bg-gray-600 rounded-lg"
              >
                <Text className="text-center text-gray-700 dark:text-gray-300 text-sm font-medium">
                  {t('deliveryDetail.cancel')}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleAddNote}
                disabled={!noteText.trim() || isUpdating}
                className="flex-1 py-2 bg-primary rounded-lg opacity-100"
              >
                <Text className="text-center text-white text-sm font-medium">
                  {t('deliveryDetail.confirm')}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </View>

      {/* Exception Modal */}
      <ExceptionModal
        visible={showExceptionModal}
        onConfirm={handleExceptionConfirm}
        onCancel={handleExceptionCancel}
      />
    </View>
  );
};

export default StatusUpdateActions;
