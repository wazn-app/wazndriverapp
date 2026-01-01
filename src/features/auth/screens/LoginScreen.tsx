import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import {
  loginStart,
  loginSuccess,
  loginFailure,
  selectAuthLoading,
  selectAuthError,
  selectDeviceRegistered,
  selectBiometricEnabled,
} from '../slice/authSlice';
import { mockAuthService } from '@/services/api/mockAuth';
import { useNavigate } from 'react-router-dom';
import { biometricService } from '@/services/biometric/biometricService';
import { useDisableBackButton } from '@/core/navigation';

/**
 * LoginScreen - Enhanced with biometric authentication and device registration flow
 *
 * Features:
 * - Email/password login
 * - Biometric authentication (Face ID / Touch ID)
 * - Device registration check after login
 * - Localized error messages (French/Arabic)
 * - Forgot password navigation
 */
export const LoginScreen = () => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  // Disable back button on login screen
  useDisableBackButton();

  const isLoading = useSelector(selectAuthLoading);
  const error = useSelector(selectAuthError);
  const deviceRegistered = useSelector(selectDeviceRegistered);
  const biometricEnabled = useSelector(selectBiometricEnabled);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [biometricAvailable, setBiometricAvailable] = useState(false);
  const [biometryType, setBiometryType] = useState<string | null>(null);

  // Check biometric availability on mount
  useEffect(() => {
    const checkBiometricAvailability = async () => {
      const available = await biometricService.isAvailable();
      setBiometricAvailable(available);

      if (available) {
        const type = await biometricService.getBiometryType();
        setBiometryType(type);
      }
    };

    checkBiometricAvailability();
  }, []);

  /**
   * Handle email/password login
   * After successful login, check if device is registered
   */
  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert(t('common.error'), t('auth.login.validation_error'));
      return;
    }

    dispatch(loginStart());
    try {
      const response = await mockAuthService.login(email, password);
      dispatch(loginSuccess(response));

      // Check if device is registered
      // Note: ProtectedRoute handles redirect to main app when isAuthenticated becomes true
      // But we need to manually navigate to device registration if device not registered
      if (!deviceRegistered) {
        // Navigate to device registration
        navigate('/device-registration');
      }
      // If device is registered, RootNavigator will automatically show MainTabNavigator
    } catch (err: any) {
      const errorMessage = err.message || t('auth.errors.unknown_error');
      dispatch(loginFailure(errorMessage));

      // Show localized error
      Alert.alert(
        t('common.error'),
        errorMessage === 'Invalid credentials'
          ? t('auth.errors.invalid_credentials')
          : errorMessage
      );
    }
  };

  /**
   * Handle biometric authentication
   * Shows Face ID / Touch ID prompt and logs in on success
   */
  const handleBiometricLogin = async () => {
    if (!biometricAvailable) {
      Alert.alert(
        t('common.error'),
        t('auth.biometric.not_available')
      );
      return;
    }

    // Prompt for biometric authentication
    const success = await biometricService.authenticate(t('auth.biometric.prompt_message'));

    if (success) {
      // Biometric auth succeeded, login with biometric
      dispatch(loginStart());
      try {
        const response = await mockAuthService.loginWithBiometric();
        dispatch(loginSuccess(response));

        // Check if device is registered
        if (!deviceRegistered) {
          navigate('/device-registration');
        }
      } catch (err: any) {
        const errorMessage = err.message || t('auth.errors.unknown_error');
        dispatch(loginFailure(errorMessage));
        Alert.alert(
          t('common.error'),
          t('auth.errors.biometric_failed')
        );
      }
    } else {
      // Biometric auth failed or was cancelled
      Alert.alert(
        t('common.error'),
        t('auth.biometric.failed'),
        [
          { text: t('common.cancel'), style: 'cancel' },
          {
            text: t('auth.biometric.try_password'),
            onPress: () => {
              // Focus on password field
              // User can manually enter password
            }
          }
        ]
      );
    }
  };

  /**
   * Determine biometric button text based on device capability
   */
  const getBiometricButtonText = () => {
    if (biometryType === 'Face ID') {
      return t('auth.login.biometric_face_id');
    } else if (biometryType === 'Touch ID') {
      return t('auth.login.biometric_touch_id');
    } else {
      return t('auth.login.biometric');
    }
  };

  /**
   * Determine biometric icon based on device capability
   */
  const getBiometricIcon = () => {
    if (biometryType === 'Face ID') {
      return '👤'; // Face ID icon
    } else if (biometryType === 'Touch ID') {
      return '🖐️'; // Fingerprint icon
    } else {
      return '☝️'; // Default
    }
  };

  // Show biometric button only if BOTH conditions are met:
  // 1. Device supports biometric (Face ID / Touch ID)
  // 2. User has enabled biometric in app settings
  const showBiometricButton = biometricAvailable && biometricEnabled;

  return (
    <SafeAreaView className="flex-1 bg-background-light dark:bg-background-dark items-center justify-center p-4">
      {/* Main Card Container */}
      <View className="w-full max-w-[400px] bg-surface-light dark:bg-surface-dark rounded-xl shadow-lg border border-gray-100 dark:border-gray-800 overflow-hidden relative">
        <View className="p-8 flex flex-col items-center w-full">
          
          {/* Brand Header */}
          <View className="mb-6 flex flex-col items-center">
            {/* Logo */}
            <View className="w-20 h-20 bg-primary/10 rounded-2xl items-center justify-center mb-4 overflow-hidden">
               <Text className="text-primary text-4xl font-bold">W</Text>
            </View>
            
            {/* Title */}
            <Text className="text-gray-900 dark:text-white text-[20px] font-bold leading-tight text-center">
              {t('auth.login.title', 'Driver Login')}
            </Text>
            
            {/* Subtitle */}
            <Text className="text-gray-500 dark:text-gray-400 text-xs mt-1 text-center">
              {t('auth.login.subtitle', 'Powered by WAZN Logistics')}
            </Text>
          </View>

          {/* Error Banner */}
          {error && (
            <View className="w-full mb-6 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg flex-row items-start gap-3">
              <Text className="text-red-700 dark:text-red-400 font-bold">!</Text>
              <View className="flex-1">
                <Text className="text-red-800 dark:text-red-200 text-sm font-bold">
                  {t('auth.login.failed', 'Authentication Failed')}
                </Text>
                <Text className="text-red-600 dark:text-red-300 text-xs">
                  {error}
                </Text>
              </View>
            </View>
          )}

          {/* Login Form */}
          <View className="w-full gap-4">
            
            {/* Email Input */}
            <View className="space-y-1.5">
              <Text className="block text-sm font-medium text-gray-700 dark:text-gray-200">
                {t('auth.login.email_label', 'Email or Phone')}
              </Text>
              <View className="relative justify-center">
                <View className="absolute inset-y-0 left-0 pl-3 justify-center z-10">
                  <Text className="text-gray-400">@</Text>
                </View>
                <TextInput
                  className="block w-full pl-10 pr-3 h-12 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-background-dark text-gray-900 dark:text-white"
                  placeholder={t('auth.login.email_placeholder', 'Enter your ID')}
                  value={email}
                  onChangeText={setEmail}
                  autoCapitalize="none"
                  keyboardType="email-address"
                  testID="email-input"
                />
              </View>
            </View>

            {/* Password Input */}
            <View className="space-y-1.5">
              <Text className="block text-sm font-medium text-gray-700 dark:text-gray-200">
                {t('auth.login.password_label', 'Password')}
              </Text>
              <View className="relative justify-center">
                <View className="absolute inset-y-0 left-0 pl-3 justify-center z-10">
                  <Text className="text-gray-400">#</Text>
                </View>
                <TextInput
                  className="block w-full pl-10 pr-10 h-12 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-background-dark text-gray-900 dark:text-white"
                  placeholder={t('auth.login.password_placeholder', 'Enter your password')}
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  testID="password-input"
                />
                <TouchableOpacity
                  className="absolute inset-y-0 right-0 pr-3 justify-center"
                  onPress={() => setShowPassword(!showPassword)}
                >
                  <Text className="text-gray-400 text-xs">
                    {showPassword ? t('common.hide', 'HIDE') : t('common.show', 'SHOW')}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Forgot Password */}
            <View className="flex-row justify-end pt-1">
              <TouchableOpacity onPress={() => navigate('/forgot-password')}>
                <Text className="text-sm font-medium text-primary hover:text-green-700 dark:hover:text-green-400">
                  {t('auth.login.forgot_password', 'Forgot password?')}
                </Text>
              </TouchableOpacity>
            </View>

            {/* Submit Button */}
            <TouchableOpacity
              className={`w-full h-[56px] mt-2 bg-primary rounded-lg shadow-md flex-row items-center justify-center gap-2 ${isLoading ? 'opacity-70' : ''}`}
              onPress={handleLogin}
              disabled={isLoading}
              testID="login-button"
            >
              {isLoading ? (
                <ActivityIndicator color="white" />
              ) : (
                <>
                  <Text className="text-white font-medium text-base">
                    {t('auth.login.submit', 'Log in')}
                  </Text>
                  <Text className="text-white">→</Text>
                </>
              )}
            </TouchableOpacity>
          </View>

          {/* Divider */}
          <View className="relative w-full py-6 flex-row items-center">
            <View className="flex-grow border-t border-gray-200 dark:border-gray-700"></View>
            <Text className="flex-shrink-0 mx-4 text-gray-400 dark:text-gray-500 text-xs font-medium uppercase tracking-wider">
              {t('common.or', 'OR')}
            </Text>
            <View className="flex-grow border-t border-gray-200 dark:border-gray-700"></View>
          </View>

          {/* Biometric Button */}
          {showBiometricButton ? (
            <TouchableOpacity
              className="w-full h-[44px] bg-transparent border border-gray-300 dark:border-gray-600 rounded-lg flex-row items-center justify-center gap-2"
              onPress={handleBiometricLogin}
              testID="biometric-button"
            >
              <Text className="text-primary text-xl">{getBiometricIcon()}</Text>
              <Text className="text-gray-700 dark:text-gray-200 font-medium text-sm">
                {getBiometricButtonText()}
              </Text>
            </TouchableOpacity>
          ) : null}

        </View>

        {/* Decorative footer */}
        <View className="h-1.5 w-full bg-primary/20"></View>
      </View>

      {/* Version Info */}
      <Text className="absolute bottom-6 text-gray-400 dark:text-gray-600 text-xs">
        v2.4.0 (Build 3021)
      </Text>
    </SafeAreaView>
  );
};