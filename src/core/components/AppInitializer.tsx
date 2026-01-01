/**
 * AppInitializer Component
 *
 * Initializes app-wide services when the app starts.
 * Starts connectivity monitoring after Redux store is rehydrated.
 *
 * @reference Story 2.2: Connectivity Monitoring - Integration
 */

import React, { useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';
import { ConnectivityMonitor } from '@/services/offline/ConnectivityMonitor';
import { store } from '@/core/store/store';

// Singleton instance of ConnectivityMonitor
const connectivityMonitor = new ConnectivityMonitor(store);

interface AppInitializerProps {
  children: React.ReactNode;
}

/**
 * AppInitializer - Starts app-wide services
 *
 * - Starts connectivity monitoring when app is rehydrated
 * - Cleans up monitoring on unmount
 */
export const AppInitializer: React.FC<AppInitializerProps> = ({ children }) => {
  const isRehydrated = useSelector((state: any) => state._persist?.rehydrated ?? false);
  const hasStartedMonitoring = useRef(false);

  useEffect(() => {
    // Start connectivity monitoring after rehydration
    if (isRehydrated && !hasStartedMonitoring.current) {
      hasStartedMonitoring.current = true;

      // Start monitoring connectivity
      connectivityMonitor.startMonitoring().catch((error) => {
        console.error('[AppInitializer] Failed to start connectivity monitoring:', error);
      });

      console.log('[AppInitializer] Connectivity monitoring started');

      // Cleanup on unmount
      return () => {
        connectivityMonitor.stopMonitoring();
        console.log('[AppInitializer] Connectivity monitoring stopped');
      };
    }
  }, [isRehydrated]);

  return <>{children}</>;
};
