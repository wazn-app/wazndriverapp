import React from 'react';
import { View, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { TouchableOpacity } from 'react-native';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

/**
 * ForgotPasswordScreen - Placeholder for password reset functionality
 *
 * This screen will be implemented in a future story.
 * Currently shows a "Coming soon" message.
 */
export const ForgotPasswordScreen = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  return (
    <SafeAreaView className="flex-1 bg-background-light dark:bg-background-dark items-center justify-center p-6">
      <View className="w-full max-w-[400px] items-center">
        {/* Icon */}
        <View className="w-20 h-20 bg-primary/10 rounded-2xl items-center justify-center mb-6">
          <Text className="text-primary text-4xl">🔑</Text>
        </View>

        {/* Title */}
        <Text className="text-gray-900 dark:text-white text-2xl font-bold text-center mb-4">
          {t('forgot_password.title')}
        </Text>

        {/* Coming Soon Message */}
        <Text className="text-gray-600 dark:text-gray-400 text-center text-base mb-8">
          {t('forgot_password.coming_soon')}
        </Text>

        {/* Back to Login Button */}
        <TouchableOpacity
          className="w-full h-[48px] bg-primary rounded-lg flex-row items-center justify-center"
          onPress={() => navigate(-1)}
        >
          <Text className="text-white font-medium text-base">
            {t('common.cancel', 'Back to Login')}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};
