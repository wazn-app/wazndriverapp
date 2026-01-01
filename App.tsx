/**
 * WAZN Driver App
 * Phase 1: Navigation Structure
 *
 * Migrated from React Navigation to React Router DOM for Capacitor compatibility.
 *
 * @format
 */

import React from 'react';
import { ActivityIndicator, View, Text } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import './src/services/i18n'; // Initialize i18n

import { store, persistor } from '@/core/store/store';
import { Router } from '@/core/navigation';
import { AppInitializer } from '@/core/components/AppInitializer';
import { ErrorBoundary } from '@/core/components/ErrorBoundary';

/**
 * Simple loading component with timeout
 */
const LoadingFallback: React.FC = () => {
  const [hasTimedOut, setHasTimedOut] = React.useState(false);

  React.useEffect(() => {
    const timer = window.setTimeout(() => setHasTimedOut(true), 5000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' }}>
      <ActivityIndicator size="large" color="#006233" />
      <Text style={{ marginTop: 16, color: '#666' }}>Loading WAZN Driver...</Text>
      {hasTimedOut && (
        <Text style={{ marginTop: 8, color: '#999', fontSize: 12 }}>
          Taking longer than expected...
        </Text>
      )}
    </View>
  );
};

/**
 * Main App Component
 *
 * Architecture:
 * - ErrorBoundary: Catches rendering errors and displays debug info
 * - Redux Provider: Global state management
 * - PersistGate: Hydrates persisted state on app load
 * - SafeAreaProvider: Handles device safe areas (notches, home indicators)
 * - AppInitializer: Starts connectivity monitoring after rehydration
 * - Router: React Router DOM with BrowserRouter for web/Capacitor navigation
 *
 * Migration Notes:
 * - Replaced NavigationContainer with Router (React Router DOM)
 * - Removed React Navigation DevTools (not compatible with React Router)
 * - Kept SafeAreaProvider (still needed for Capacitor)
 * - Kept Redux Provider and PersistGate (unchanged)
 */
function App(): React.JSX.Element {
  return (
    <ErrorBoundary>
      <Provider store={store}>
        <PersistGate loading={<LoadingFallback />} persistor={persistor}>
          <SafeAreaProvider>
            <AppInitializer>
              <Router />
            </AppInitializer>
          </SafeAreaProvider>
        </PersistGate>
      </Provider>
    </ErrorBoundary>
  );
}

export default App;
