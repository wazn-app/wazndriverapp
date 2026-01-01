import React, { useEffect } from 'react';
import { View, Text, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSelector } from 'react-redux';
import { selectIsAuthenticated } from '../slice/authSlice';
import { useTranslation } from 'react-i18next';
import { useDisableBackButton } from '@/core/navigation';

/**
 * SplashScreen - Initial branding screen with session check
 *
 * This screen displays the app logo and branding for 2 seconds.
 * It does NOT navigate manually - RootNavigator handles routing based on auth state.
 *
 * The RootNavigator will automatically switch to MainTabNavigator or stay on AuthStack
 * depending on the isAuthenticated Redux state.
 */
export const SplashScreen = () => {
  const { t } = useTranslation();
  const isAuthenticated = useSelector(selectIsAuthenticated);

  // Disable back button on splash screen
  useDisableBackButton();

  useEffect(() => {
    const checkSession = async () => {
      // Simulate splash delay for branding
      await new Promise<void>(resolve => setTimeout(resolve, 2000));

      // NOTE: No manual navigation needed!
      // RootNavigator checks isAuthenticated and switches automatically:
      // - If authenticated: Shows MainTabNavigator
      // - If not authenticated: Shows AuthStack (stays on this screen)
      console.log('[SplashScreen] Session check complete. isAuthenticated:', isAuthenticated);
    };

    checkSession();
  }, [isAuthenticated]);

  return (
    <SafeAreaView className="flex-1 bg-surface-light dark:bg-surface-dark items-center justify-center relative">
      <View className="flex-1 items-center justify-center w-full max-w-md px-6">
        {/* Logo Container */}
        <View
          className="w-[120px] h-[120px] bg-primary rounded-2xl items-center justify-center shadow-lg mb-8"
          accessibilityLabel="Wazn Driver Logo"
        >
          {/* Placeholder for 'local_shipping' icon */}
          <Text className="text-white text-5xl font-bold">W</Text>
        </View>

        {/* App Title */}
        <Text className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-white">
          Wazn Driver
        </Text>
      </View>

      {/* Spinner */}
      <View className="absolute bottom-16 w-full items-center pb-safe">
        <ActivityIndicator size="large" color="#006132" />
      </View>
    </SafeAreaView>
  );
};