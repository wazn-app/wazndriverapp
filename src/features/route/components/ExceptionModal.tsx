/**
 * Exception Modal Component
 *
 * Modal for reporting delivery exceptions.
 *
 * Features:
 * - Predefined exception types with radio buttons
 * - Free-text notes field
 * - Confirm/cancel actions
 *
 * @reference Story 3.3: Delivery Detail View - Task 6
 */

import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  ScrollView,
  TextInput,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import type { ExceptionType } from '../services/deliveryDetailService';
import { EXCEPTION_TYPES } from '../services/deliveryDetailService';

/**
 * Props for ExceptionModal
 */
interface IExceptionModalProps {
  visible: boolean;
  onConfirm: (exceptionType: ExceptionType, notes?: string) => void;
  onCancel: () => void;
  testID?: string;
}

/**
 * Exception options matching available types
 */
const EXCEPTION_OPTIONS: Array<{ type: ExceptionType; icon: string }> = [
  { type: 'notHome', icon: '🏠' },
  { type: 'wrongAddress', icon: '📍' },
  { type: 'damaged', icon: '📦' },
  { type: 'refused', icon: '🙅' },
  { type: 'other', icon: '📝' },
];

/**
 * Exception Modal Component
 *
 * Allows drivers to report delivery issues with categorized exception types.
 */
export const ExceptionModal: React.FC<IExceptionModalProps> = ({
  visible,
  onConfirm,
  onCancel,
  testID,
}) => {
  const { t } = useTranslation();
  const [selectedException, setSelectedException] = useState<ExceptionType>('other');
  const [notes, setNotes] = useState('');

  /**
   * Handle confirm with selected exception and notes
   */
  const handleConfirm = useCallback(() => {
    onConfirm(selectedException, notes.trim() || undefined);
    // Reset state for next use
    setNotes('');
    setSelectedException('other');
  }, [selectedException, notes, onConfirm]);

  /**
   * Handle cancel - close modal without action
   */
  const handleCancel = useCallback(() => {
    onCancel();
    // Reset state
    setNotes('');
    setSelectedException('other');
  }, [onCancel]);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={handleCancel}
      testID={testID || 'exception-modal'}
    >
      {/* Backdrop */}
      <View className="flex-1 bg-black/50 justify-end">
        {/* Modal Content */}
        <View className="bg-white dark:bg-neutral-800 rounded-t-3xl p-6 max-h-[80%]">
          {/* Header */}
          <View className="flex-row items-center justify-between mb-6">
            <Text className="text-xl font-bold text-gray-900 dark:text-white">
              {t('deliveryDetail.reportException')}
            </Text>
            <TouchableOpacity onPress={handleCancel} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
              <Text className="text-2xl text-gray-500 dark:text-gray-400">✕</Text>
            </TouchableOpacity>
          </View>

          {/* Exception Options */}
          <ScrollView className="flex-1 mb-4" showsVerticalScrollIndicator={false}>
            <Text className="text-sm text-gray-600 dark:text-gray-400 mb-3">
              {t('deliveryDetail.reportException')}
            </Text>

            {EXCEPTION_OPTIONS.map((option) => {
              const isSelected = selectedException === option.type;
              return (
                <TouchableOpacity
                  key={option.type}
                  onPress={() => setSelectedException(option.type)}
                  className={`flex-row items-center p-4 mb-2 rounded-xl border-2 ${
                    isSelected
                      ? 'border-primary bg-primary/10'
                      : 'border-gray-200 dark:border-gray-700'
                  }`}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: isSelected }}
                  accessibilityLabel={t(EXCEPTION_TYPES[option.type])}
                >
                  <Text className="text-2xl mr-3">{option.icon}</Text>
                  <Text
                    className={`flex-1 text-base ${
                      isSelected ? 'text-primary font-semibold' : 'text-gray-900 dark:text-white'
                    }`}
                  >
                    {t(EXCEPTION_TYPES[option.type])}
                  </Text>
                  {isSelected && (
                    <View className="w-6 h-6 rounded-full bg-primary items-center justify-center">
                      <Text className="text-white text-xs">✓</Text>
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}

            {/* Notes Input */}
            <View className="mt-4">
              <Text className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                {t('deliveryDetail.addNote')}
              </Text>
              <TextInput
                value={notes}
                onChangeText={setNotes}
                placeholder={t('deliveryDetail.notePlaceholder')}
                placeholderTextColor="#9CA3AF"
                className="min-h-[100px] p-4 bg-gray-100 dark:bg-gray-700 rounded-xl text-gray-900 dark:text-white text-base"
                multiline
                textAlignVertical="top"
                accessibilityLabel={t('deliveryDetail.addNote')}
                accessibilityRole="text"
              />
            </View>
          </ScrollView>

          {/* Action Buttons */}
          <View className="flex-row space-x-3">
            <TouchableOpacity
              onPress={handleCancel}
              className="flex-1 py-4 bg-gray-100 dark:bg-gray-700 rounded-xl items-center"
              accessibilityRole="button"
              accessibilityLabel={t('deliveryDetail.cancel')}
            >
              <Text className="text-base font-semibold text-gray-700 dark:text-gray-300">
                {t('deliveryDetail.cancel')}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleConfirm}
              className="flex-1 py-4 bg-danger rounded-xl items-center"
              accessibilityRole="button"
              accessibilityLabel={t('deliveryDetail.confirm')}
            >
              <Text className="text-base font-semibold text-white">
                {t('deliveryDetail.confirm')}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default ExceptionModal;
