/**
 * useBackButton Hook
 *
 * Custom hook for handling hardware back button on Android devices.
 * Integrates with Capacitor App API to provide navigation behavior.
 *
 * Platform considerations:
 * - Native (iOS/Android): Uses Capacitor App API for back button handling
 * - Web: No-op (web browsers don't have hardware back buttons)
 *
 * React Router doesn't handle hardware back buttons on mobile.
 * This hook bridges that gap using Capacitor's App plugin.
 *
 * @example
 * ```tsx
 * // In a screen component
 * useBackButton(); // Default: enable back button
 *
 * // Disable back button (for splash, login, etc.)
 * useBackButton(false);
 * ```
 */

import { useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Capacitor } from '@capacitor/core';

// Dynamically import App only on native platforms
let App: any = null;
if (Capacitor.isNativePlatform()) {
  import('@capacitor/app').then(module => {
    App = module.App;
  });
}

// Type for the listener handle returned by Capacitor App API
type ListenerHandle = {
  remove: () => Promise<void>;
};

/**
 * Configuration for back button handling
 */
interface BackButtonConfig {
  /** Whether back button is enabled for this screen */
  canGoBack?: boolean;
  /** Custom handler for back button press */
  handler?: () => void;
}

/**
 * List of routes where back button should be disabled
 */
const DISABLE_BACK_ROUTES = [
  '/splash',
  '/login',
  '/device-registration',
  '/biometric-setup',
  '/route', // Root route tab - no back
];

/**
 * useBackButton - Hardware back button handler for Android
 *
 * On Android, intercepts the hardware back button press and:
 * - Navigates back in React Router history
 * - Or calls custom handler if provided
 * - Or minimizes app if at root of navigation stack
 *
 * On web, this hook is a no-op (browsers handle navigation differently).
 *
 * @param config - Back button configuration
 */
export const useBackButton = (config: BackButtonConfig = {}) => {
  const { canGoBack: canGoBackProp = true, handler: customHandler } = config;
  const navigate = useNavigate();
  const location = useLocation();
  const listenerRef = useRef<ListenerHandle | null>(null);

  useEffect(() => {
    // Skip on web - no hardware back button
    if (!Capacitor.isNativePlatform() || !App) {
      return;
    }

    // Check if back button should be disabled for current route
    const shouldDisableBack = DISABLE_BACK_ROUTES.includes(location.pathname);

    const setupListener = async () => {
      // Remove any existing listener first
      if (listenerRef.current) {
        await listenerRef.current.remove();
        listenerRef.current = null;
      }

      if (shouldDisableBack || !canGoBackProp) {
        // Disable back button - minimize app instead
        listenerRef.current = await App.addListener('backButton', () => {
          App.minimizeApp();
        });
      } else {
        // Enable back button with navigation or custom handler
        listenerRef.current = await App.addListener('backButton', ({ canGoBack: capacitorCanGoBack }) => {
          if (customHandler) {
            // Use custom handler if provided
            customHandler();
          } else if (capacitorCanGoBack) {
            // Navigate back in React Router history
            navigate(-1);
          } else {
            // At root - minimize app
            App.minimizeApp();
          }
        });
      }
    };

    setupListener();

    return () => {
      // Cleanup: remove listener on unmount
      // Note: remove() returns Promise but useEffect cleanup must be synchronous
      // Fire-and-forget pattern with error logging
      if (listenerRef.current) {
        listenerRef.current.remove().catch((err) => {
          console.warn('[useBackButton] Failed to remove listener:', err);
        });
        listenerRef.current = null;
      }
    };
  }, [navigate, location.pathname, canGoBackProp, customHandler]);
};

/**
 * useDisableBackButton - Convenience hook to disable back button
 *
 * Use this in screens like Splash, Login, Device Registration where
 * users shouldn't be able to go back.
 *
 * @example
 * ```tsx
 * export const SplashScreen = () => {
 *   useDisableBackButton();
 *   // ...
 * };
 * ```
 */
export const useDisableBackButton = () => {
  const listenerRef = useRef<ListenerHandle | null>(null);

  useEffect(() => {
    // Skip on web - no hardware back button
    if (!Capacitor.isNativePlatform() || !App) {
      return;
    }

    const setupListener = async () => {
      // Remove any existing listener first
      if (listenerRef.current) {
        await listenerRef.current.remove();
      }

      listenerRef.current = await App.addListener('backButton', () => {
        // Prevent going back - minimize app instead
        App.minimizeApp();
      });
    };

    setupListener();

    return () => {
      // Cleanup: remove listener on unmount
      // Note: remove() returns Promise but useEffect cleanup must be synchronous
      // Fire-and-forget pattern with error logging
      if (listenerRef.current) {
        listenerRef.current.remove().catch((err) => {
          console.warn('[useDisableBackButton] Failed to remove listener:', err);
        });
        listenerRef.current = null;
      }
    };
  }, []);
};

export default useBackButton;
