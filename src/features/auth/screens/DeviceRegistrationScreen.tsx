/**
 * Device Registration Screen
 *
 * First-time device registration flow for new drivers.
 * Implements one-device-per-account security policy.
 *
 * Flow:
 * 1. Generate unique device ID (UUID v4)
 * 2. Store device ID securely in Keychain/Keystore
 * 3. Call device registration API
 * 4. Navigate to next screen on success
 *
 * This screen should only be shown once per device account.
 */

import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  SafeAreaView,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';

import { generateDeviceId, maskDeviceId } from '@/utils/deviceId';
import { secureStorage } from '@/services/storage/secureStorage';
import { mockDeviceService } from '@/services/api/mockDevice';
import { selectCurrentUser, setDeviceRegistered } from '@/features/auth/slice/authSlice';

type RegistrationStatus = 'idle' | 'generating' | 'registering' | 'success' | 'error';

export const DeviceRegistrationScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  const currentUser = useSelector(selectCurrentUser);
  const driverId = currentUser?.id;

  const [status, setStatus] = useState<RegistrationStatus>('idle');
  const [deviceId, setDeviceId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  /**
   * Execute device registration flow
   */
  useEffect(() => {
    executeDeviceRegistration();
  }, []);

  /**
   * Device registration workflow
   */
  const executeDeviceRegistration = async () => {
    try {
      // Step 1: Generate device ID
      setStatus('generating');
      const generatedDeviceId = generateDeviceId();
      setDeviceId(generatedDeviceId);

      // Step 2: Store device ID securely
      const stored = await secureStorage.setDeviceId(generatedDeviceId);
      if (!stored) {
        throw new Error(t('device_registration.errors.storage_failed', 'Failed to store device ID'));
      }

      // Step 3: Register device with API
      setStatus('registering');

      if (!driverId) {
        throw new Error(t('device_registration.errors.unknown_error', 'Driver ID not found'));
      }

      const response = await mockDeviceService.registerDevice(generatedDeviceId, driverId);

      if (!response.success) {
        throw new Error(response.message || t('device_registration.errors.unknown_error', 'Unknown error'));
      }

      // Step 4: Update Redux state with device registration
      dispatch(setDeviceRegistered({
        registered: true,
        deviceId: generatedDeviceId,
      }));

      // Step 5: Success - navigate to biometric setup
      setStatus('success');

      setTimeout(() => {
        navigate('/biometric-setup', { state: { firstTimeSetup: true }, replace: true });
      }, 1500);

    } catch (error: any) {
      console.error('[DeviceRegistration] Registration failed:', error);
      setStatus('error');
      setErrorMessage(error.message || t('device_registration.errors.unknown_error', 'Unknown error'));
    }
  };

  /**
   * Retry registration on error
   */
  const handleRetry = () => {
    setErrorMessage(null);
    setDeviceId(null);
    executeDeviceRegistration();
  };

  /**
   * Render registration status UI
   */
  const renderContent = () => {
    switch (status) {
      case 'generating':
      case 'registering':
        return renderLoading();

      case 'success':
        return renderSuccess();

      case 'error':
        return renderError();

      default:
        return renderLoading();
    }
  };

  /**
   * Render loading state
   */
  const renderLoading = () => (
    <View className="w-full max-w-[400px] items-center">
      {/* Device Icon */}
      <View className="w-24 h-24 bg-primary/10 rounded-2xl items-center justify-center mb-6">
        <Text className="text-primary text-5xl">📱</Text>
      </View>

      {/* Loading Title */}
      <Text className="text-gray-900 dark:text-white text-2xl font-bold text-center mb-3">
        {t('device_registration.title', 'Device Registration')}
      </Text>

      {/* Loading Description */}
      <Text className="text-gray-600 dark:text-gray-400 text-center text-base mb-8">
        {t('device_registration.description', 'For your security, we must register this device to your account')}
      </Text>

      {/* Activity Indicator */}
      <ActivityIndicator size="large" color="#006233" className="mb-4" />

      {/* Status Message */}
      {status === 'generating' && (
        <Text className="text-gray-600 dark:text-gray-400 text-center text-sm">
          {t('device_registration.device_id_generated', 'Generating device ID...')}
        </Text>
      )}

      {status === 'registering' && (
        <Text className="text-gray-600 dark:text-gray-400 text-center text-sm">
          {t('device_registration.registering', 'Registering your device...')}
        </Text>
      )}

      {/* Device ID Display */}
      {deviceId && (
        <View className="mt-6 bg-gray-100 dark:bg-gray-800 rounded-lg p-4 w-full">
          <Text className="text-gray-600 dark:text-gray-400 text-xs mb-1">
            {t('device_registration.device_id_label', 'Device ID')}:
          </Text>
          <Text className="text-gray-900 dark:text-white text-sm font-mono">
            {maskDeviceId(deviceId)}
          </Text>
        </View>
      )}

      {/* Security Notice */}
      <View className="mt-6 bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 w-full">
        <Text className="text-blue-900 dark:text-blue-300 text-xs text-center">
          {t('device_registration.security_notice', 'This security measure ensures only your authorized device can access your driver account')}
        </Text>
      </View>
    </View>
  );

  /**
   * Render success state
   */
  const renderSuccess = () => (
    <View className="w-full max-w-[400px] items-center">
      {/* Success Icon */}
      <View className="w-24 h-24 bg-green-100 dark:bg-green-900/30 rounded-full items-center justify-center mb-6">
        <Text className="text-green-600 dark:text-green-400 text-5xl">✓</Text>
      </View>

      {/* Success Title */}
      <Text className="text-gray-900 dark:text-white text-2xl font-bold text-center mb-3">
        {t('device_registration.success_title', 'Device Registered Successfully')}
      </Text>

      {/* Success Message */}
      <Text className="text-gray-600 dark:text-gray-400 text-center text-base mb-8">
        {t('device_registration.success_message', 'Your device has been registered and is ready to use')}
      </Text>

      {/* Device ID Display */}
      {deviceId && (
        <View className="bg-gray-100 dark:bg-gray-800 rounded-lg p-4 w-full mb-6">
          <Text className="text-gray-600 dark:text-gray-400 text-xs mb-1">
            {t('device_registration.device_id_label', 'Device ID')}:
          </Text>
          <Text className="text-gray-900 dark:text-white text-sm font-mono">
            {maskDeviceId(deviceId)}
          </Text>
        </View>
      )}

      {/* Continue Button */}
      <TouchableOpacity
        className="w-full h-[48px] bg-primary rounded-lg flex-row items-center justify-center"
        onPress={() => navigate('/biometric-setup', { state: { firstTimeSetup: true }, replace: true })}
      >
        <Text className="text-white font-medium text-base">
          {t('device_registration.continue', 'Continue')}
        </Text>
      </TouchableOpacity>
    </View>
  );

  /**
   * Render error state
   */
  const renderError = () => (
    <View className="w-full max-w-[400px] items-center">
      {/* Error Icon */}
      <View className="w-24 h-24 bg-red-100 dark:bg-red-900/30 rounded-full items-center justify-center mb-6">
        <Text className="text-red-600 dark:text-red-400 text-5xl">✕</Text>
      </View>

      {/* Error Title */}
      <Text className="text-gray-900 dark:text-white text-2xl font-bold text-center mb-3">
        {t('device_registration.error_title', 'Registration Failed')}
      </Text>

      {/* Error Message */}
      <Text className="text-gray-600 dark:text-gray-400 text-center text-base mb-8">
        {errorMessage || t('device_registration.error_message', 'Unable to register your device. Please try again.')}
      </Text>

      {/* Retry Button */}
      <TouchableOpacity
        className="w-full h-[48px] bg-primary rounded-lg flex-row items-center justify-center"
        onPress={handleRetry}
      >
        <Text className="text-white font-medium text-base">
          {t('device_registration.retry', 'Retry')}
        </Text>
      </TouchableOpacity>

      {/* Cancel Button */}
      <TouchableOpacity
        className="w-full h-[48px] bg-transparent border border-gray-300 dark:border-gray-600 rounded-lg flex-row items-center justify-center mt-3"
        onPress={() => navigate(-1)}
      >
        <Text className="text-gray-900 dark:text-white font-medium text-base">
          {t('common.cancel', 'Cancel')}
        </Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView className="flex-1 bg-background-light dark:bg-background-dark">
      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: 'center',
          alignItems: 'center',
          padding: 24,
        }}
      >
        {renderContent()}
      </ScrollView>
    </SafeAreaView>
  );
};
