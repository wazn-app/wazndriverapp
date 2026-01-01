/**
 * Biometric Setup Screen
 *
 * Allows drivers to enable/disable biometric authentication for quick login.
 * Supports both first-time setup and settings-based access.
 *
 * Flow:
 * 1. Check biometric availability (Face ID / Touch ID)
 * 2. Display toggle to enable/disable biometrics
 * 3. If enabled: authenticate and save preference to Redux
 * 4. Navigate appropriately (first-time vs settings)
 *
 * This screen can be accessed in two contexts:
 * - First-time setup: After device registration (DeviceRegistrationScreen)
 * - Settings: From Profile settings (Epic 7) to change preference
 */

import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Switch,
  ActivityIndicator,
  SafeAreaView,
  ScrollView,
  Linking,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';

import { biometricService } from '@/services/biometric/biometricService';
import { setBiometricEnabled, selectBiometricEnabled, selectIsAuthenticated } from '@/features/auth/slice/authSlice';

type BiometricAvailability = {
  isAvailable: boolean;
  biometryType: string | null;
};

export const BiometricSetupScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  const biometricEnabled = useSelector(selectBiometricEnabled);
  const isAuthenticated = useSelector(selectIsAuthenticated);

  const [availability, setAvailability] = useState<BiometricAvailability>({
    isAvailable: false,
    biometryType: null,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [isCheckingAvailability, setIsCheckingAvailability] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Determine if this is first-time setup or settings access
  const isFirstTimeSetup = (location.state as any)?.firstTimeSetup || false;

  /**
   * Check biometric availability on mount
   */
  useEffect(() => {
    checkBiometricAvailability();
  }, []);

  /**
   * Check if device supports biometric authentication
   */
  const checkBiometricAvailability = async () => {
    setIsCheckingAvailability(true);

    try {
      const available = await biometricService.isAvailable();
      let type: string | null = null;

      if (available) {
        type = await biometricService.getBiometryType();
      }

      setAvailability({
        isAvailable: available,
        biometryType: type,
      });
    } catch (err) {
      console.error('[BiometricSetup] Error checking availability:', err);
      setError(t('biometric_setup.not_available', 'Biometric authentication is not available'));
    } finally {
      setIsCheckingAvailability(false);
    }
  };

  /**
   * Handle biometric toggle change
   */
  const handleToggleBiometric = async (enabled: boolean) => {
    setError(null);
    setSuccessMessage(null);

    // Disable biometrics - no authentication needed
    if (!enabled) {
      dispatch(setBiometricEnabled(false));
      setSuccessMessage(t('biometric_setup.disabled_success'));
      setTimeout(() => setSuccessMessage(null), 2000);
      return;
    }

    // Enable biometrics - authenticate first
    setIsLoading(true);

    try {
      const success = await biometricService.authenticate(
        t('biometric_setup.enable_prompt', 'Enable biometric authentication for quick login')
      );

      if (success) {
        dispatch(setBiometricEnabled(true));
        setSuccessMessage(t('biometric_setup.success_message', 'Face ID enabled successfully'));

        // First-time setup: navigate to main app after short delay
        if (isFirstTimeSetup) {
          setTimeout(() => {
            navigate('/route', { replace: true });
          }, 1500);
        }
      } else {
        setError(t('biometric_setup.authentication_failed', 'Biometric authentication failed. Please try again.'));
      }
    } catch (err) {
      console.error('[BiometricSetup] Authentication error:', err);
      setError(t('biometric_setup.authentication_failed', 'Biometric authentication failed. Please try again.'));
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Open device settings
   */
  const handleOpenSettings = async () => {
    try {
      await Linking.openSettings();
    } catch (error) {
      console.error('[BiometricSetup] Failed to open settings:', error);
      // Graceful degradation - user can still manually open settings
    }
  };

  /**
   * Skip biometric setup (first-time setup only)
   */
  const handleSkip = () => {
    navigate('/route', { replace: true });
  };

  /**
   * Get biometric icon based on type
   */
  const getBiometricIcon = () => {
    if (!availability.biometryType) return '🔐';

    if (availability.biometryType === 'Face ID') {
      return '👤'; // Face ID icon
    } else if (availability.biometryType === 'Touch ID') {
      return '🖐️'; // Fingerprint icon
    }
    return '🔐';
  };

  /**
   * Get localized biometry type name
   */
  const getBiometryTypeName = () => {
    if (!availability.biometryType) return '';

    if (availability.biometryType === 'Face ID') {
      return t('biometric_setup.face_id', 'Face ID');
    } else if (availability.biometryType === 'Touch ID') {
      return t('biometric_setup.touch_id', 'Touch ID');
    }
    return t('biometric_setup.biometrics', 'Biometrics');
  };

  /**
   * Render loading state
   */
  if (isCheckingAvailability) {
    return (
      <SafeAreaView className="flex-1 bg-background-light dark:bg-background-dark items-center justify-center">
        <ActivityIndicator size="large" color="#006233" />
        <Text className="text-gray-600 dark:text-gray-400 mt-4">
          {t('common.loading', 'Loading...')}
        </Text>
      </SafeAreaView>
    );
  }

  /**
   * Render content
   */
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
        <View className="w-full max-w-[400px]">
          {/* Biometric Icon */}
          <View className="w-24 h-24 bg-primary/10 rounded-2xl items-center justify-center mb-6 self-center">
            <Text className="text-primary text-5xl">{getBiometricIcon()}</Text>
          </View>

          {/* Title */}
          <Text className="text-gray-900 dark:text-white text-2xl font-bold text-center mb-3">
            {t('biometric_setup.title', 'Biometric Authentication')}
          </Text>

          {/* Description */}
          <Text className="text-gray-600 dark:text-gray-400 text-center text-base mb-8">
            {t('biometric_setup.description', 'Enable Face ID or Touch ID for quick login')}
          </Text>

          {/* Biometric Not Available */}
          {!availability.isAvailable && (
            <View className="bg-red-50 dark:bg-red-900/20 rounded-lg p-4 mb-6">
              <Text className="text-red-900 dark:text-red-300 text-center text-sm mb-3">
                {t('biometric_setup.not_available', 'Biometric authentication is not available on this device')}
              </Text>

              <TouchableOpacity
                className="border border-gray-300 dark:border-gray-600 rounded-lg py-3 px-4 mb-3"
                onPress={handleOpenSettings}
              >
                <Text className="text-gray-900 dark:text-white text-center font-medium">
                  {t('biometric_setup.open_settings', 'Open Settings')}
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Benefits List */}
          {availability.isAvailable && (
            <View className="mb-8">
              <Text className="text-gray-900 dark:text-white text-lg font-semibold mb-3">
                {t('biometric_setup.benefits_title', 'Benefits of biometric authentication')}
              </Text>

              <View className="space-y-3">
                <View className="flex-row items-start">
                  <Text className="text-green-600 text-lg mr-2">✓</Text>
                  <Text className="text-gray-700 dark:text-gray-300 text-sm flex-1">
                    {t('biometric_setup.benefit_1', 'Quick login with Face ID or Touch ID')}
                  </Text>
                </View>

                <View className="flex-row items-start">
                  <Text className="text-green-600 text-lg mr-2">✓</Text>
                  <Text className="text-gray-700 dark:text-gray-300 text-sm flex-1">
                    {t('biometric_setup.benefit_2', 'Secure - your data never leaves the device')}
                  </Text>
                </View>

                <View className="flex-row items-start">
                  <Text className="text-green-600 text-lg mr-2">✓</Text>
                  <Text className="text-gray-700 dark:text-gray-300 text-sm flex-1">
                    {t('biometric_setup.benefit_3', 'No password needed every time')}
                  </Text>
                </View>
              </View>
            </View>
          )}

          {/* Toggle Switch */}
          {availability.isAvailable && (
            <View className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 mb-6">
              <View className="flex-row items-center justify-between">
                <View className="flex-1">
                  <Text className="text-gray-900 dark:text-white text-base font-semibold mb-1">
                    {biometricEnabled
                      ? t('biometric_setup.disable_toggle', 'Disable biometric authentication')
                      : t('biometric_setup.enable_toggle', 'Enable biometric authentication')}
                  </Text>
                  {availability.biometryType && (
                    <Text className="text-gray-600 dark:text-gray-400 text-sm">
                      {getBiometryTypeName()}
                    </Text>
                  )}
                </View>

                <Switch
                  value={biometricEnabled}
                  onValueChange={handleToggleBiometric}
                  disabled={isLoading || !availability.isAvailable}
                  trackColor={{ false: '#D1D5DB', true: '#006233' }}
                  thumbColor="#FFFFFF"
                />
              </View>

              {isLoading && (
                <ActivityIndicator size="small" color="#006233" className="mt-3" />
              )}
            </View>
          )}

          {/* Error Message */}
          {error && (
            <View className="bg-red-50 dark:bg-red-900/20 rounded-lg p-4 mb-6">
              <Text className="text-red-900 dark:text-red-300 text-center text-sm">
                {error}
              </Text>
            </View>
          )}

          {/* Success Message */}
          {successMessage && (
            <View className="bg-green-50 dark:bg-green-900/20 rounded-lg p-4 mb-6">
              <Text className="text-green-900 dark:text-green-300 text-center text-sm">
                {successMessage}
              </Text>
            </View>
          )}

          {/* Skip Button (first-time setup only) */}
          {isFirstTimeSetup && availability.isAvailable && (
            <TouchableOpacity
              className="border border-gray-300 dark:border-gray-600 rounded-lg py-3 px-4 mb-3"
              onPress={handleSkip}
            >
              <Text className="text-gray-900 dark:text-white text-center font-medium">
                {t('biometric_setup.skip_button', 'Skip')}
              </Text>
            </TouchableOpacity>
          )}

          {/* Continue Button (first-time setup when biometric not available) */}
          {isFirstTimeSetup && !availability.isAvailable && (
            <TouchableOpacity
              className="bg-primary rounded-lg py-3 px-4"
              onPress={handleSkip}
            >
              <Text className="text-white text-center font-medium">
                {t('biometric_setup.continue', 'Continue')}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};
