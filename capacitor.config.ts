import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.wazndriver.app',
  appName: 'WAZN Driver',
  webDir: 'dist',
  // Live reload configuration for development
  // Set CAPACITOR_LIVE_RELOAD=1 environment variable to enable
  // The app will load from the Vite dev server instead of bundled files
  server: {
    // Use https scheme on Android to match iOS behavior and avoid mixed content issues
    androidScheme: 'https',
    // Allow cleartext (HTTP) for local development and API compatibility
    cleartext: true,
    // Custom scheme for iOS to match app bundle identifier
    iosScheme: 'WaznDriverApp',
    // Allow connections from network devices (for Android emulator/physical device)
    // Set to your machine's local IP for device testing, e.g., '192.168.1.100'
    // When running `npm run dev:android`, the app will connect to your dev server
    hostname: 'localhost',
    // Enable CORS for Capacitor
    allowNavigation: ['*']
  },
  ios: {
    scheme: 'WaznDriverApp'
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 2000,
      launchAutoHide: true,
      splashFullScreen: true,
      splashImmersive: true,
    },
    StatusBar: {
      style: 'DARK',
      overlaysWebView: false,
    },
    Keyboard: {
      resize: 'body',
      style: 'DARK',
      resizeOnFullScreen: true,
    }
  }
};

export default config;
