/**
 * React Router Configuration
 *
 * Main router setup using React Router DOM v7.
 * Replaces React Navigation for Capacitor web-based navigation.
 *
 * Architecture:
 * - BrowserRouter: Main routing container
 * - AuthLayout: Layout for authentication screens (no tabs)
 * - MainLayout: Layout with bottom tab navigation
 * - ProtectedRoute: Authentication guard component
 */

import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { View, ActivityIndicator, Text, TouchableOpacity } from 'react-native';
import { useSelector } from 'react-redux';
import { selectIsAuthenticated } from '@/features/auth/slice/authSlice';
import { ROUTES, DEFAULT_POST_AUTH_ROUTE, DEFAULT_AUTH_ROUTE } from './routes';

// ============================================================================
// LAZY LOADED SCREENS
// ============================================================================
// Auth screens
const SplashScreen = lazy(() => import('@/features/auth/screens/SplashScreen').then(m => ({ default: m.SplashScreen })));
const LoginScreen = lazy(() => import('@/features/auth/screens/LoginScreen').then(m => ({ default: m.LoginScreen })));
const ForgotPasswordScreen = lazy(() => import('@/features/auth/screens/ForgotPasswordScreen').then(m => ({ default: m.ForgotPasswordScreen })));
const DeviceRegistrationScreen = lazy(() => import('@/features/auth/screens/DeviceRegistrationScreen').then(m => ({ default: m.DeviceRegistrationScreen })));
const BiometricSetupScreen = lazy(() => import('@/features/auth/screens/BiometricSetupScreen').then(m => ({ default: m.BiometricSetupScreen })));

// Route tab screens
const RouteScreen = lazy(() => import('@/features/route/screens/RouteScreen').then(m => ({ default: m.RouteScreen })));
const DeliveryListScreen = lazy(() => import('@/features/route/screens/DeliveryListScreen').then(m => ({ default: m.DeliveryListScreen })));

// Placeholder screens
const DeliveryDetailScreen = lazy(() => import('@/features/route/screens/DeliveryDetailScreen').then(m => ({ default: m.DeliveryDetailScreen })));

// ============================================================================
// DEV MODE CONFIGURATION
// ============================================================================
/**
 * Bypass authentication for development.
 *
 * ⚠️ SECURITY WARNING: Ensure BYPASS_AUTH is ALWAYS false in production builds!
 *
 * To bypass auth in development:
 * 1. Set environment variable: VITE_BYPASS_AUTH=true
 * 2. Or set DEV_MODE below to true (ONLY for local development)
 *
 * Production builds should have:
 * - VITE_BYPASS_AUTH unset or set to "false"
 * - DEV_MODE = false
 */
const ENV_BYPASS_AUTH = import.meta.env.VITE_BYPASS_AUTH === 'true';
const DEV_MODE = __DEV__ || false; // Set to true ONLY for local development
const BYPASS_AUTH = ENV_BYPASS_AUTH || DEV_MODE;

// ============================================================================
// LOADING COMPONENT
// ============================================================================
/**
 * Loading screen shown during lazy loading and initial app load.
 */
const LoadingScreen = () => (
  <View className="flex-1 items-center justify-center bg-white dark:bg-neutral-900">
    <ActivityIndicator size="large" color="#006233" />
    <Text className="mt-4 text-neutral-600 dark:text-neutral-400">Loading...</Text>
  </View>
);

// ============================================================================
// PROTECTED ROUTE COMPONENT
// ============================================================================
/**
 * ProtectedRoute - Authentication Guard
 *
 * Redirects unauthenticated users to login.
 * Saves the intended destination for post-login redirect.
 *
 * @param children - The protected route content to render if authenticated
 */
interface ProtectedRouteProps {
  children: React.ReactNode;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const isAuthenticated = useSelector(selectIsAuthenticated);

  // DEV MODE: Bypass auth
  if (BYPASS_AUTH || isAuthenticated) {
    return <>{children}</>;
  }

  // Redirect to login - the location state is automatically saved by React Router
  return <Navigate to={DEFAULT_AUTH_ROUTE} replace />;
};

// ============================================================================
// AUTH LAYOUT COMPONENT
// ============================================================================
/**
 * AuthLayout - Layout for authentication screens
 *
 * Simple full-screen layout without navigation elements.
 * Used for: Splash, Login, Forgot Password, Device Registration, Biometric Setup
 */
const AuthLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <View className="flex-1 bg-white dark:bg-neutral-900">
      {children}
    </View>
  );
};

// ============================================================================
// TAB CONFIGURATION
// ============================================================================
/**
 * Tab navigation configuration.
 * Defines all main app tabs with icons and labels.
 */
export const TAB_CONFIG = [
  { path: ROUTES.PRE_SHIFT, label: 'Pre-Shift', icon: '📋' },
  { path: ROUTES.ROUTE_HOME, label: 'Route', icon: '🗺️' },
  { path: ROUTES.DELIVERY, label: 'Delivery', icon: '📦' },
  { path: ROUTES.CASH, label: 'Cash', icon: '💵' },
  { path: ROUTES.PROFILE, label: 'Profile', icon: '👤' },
] as const;

export type TabPath = typeof TAB_CONFIG[number]['path'];

// ============================================================================
// MAIN LAYOUT COMPONENT
// ============================================================================
/**
 * MainLayout - Layout with bottom tab navigation
 *
 * Renders:
 * - Main content area with Outlet for nested routes
 * - Bottom tab bar with 5 tabs
 *
 * Tab navigation is implemented manually since React Router doesn't have
 * built-in tab navigation like React Navigation.
 */
import { Outlet, useNavigate, useLocation } from 'react-router-dom';

const TabButton: React.FC<{
  path: string;
  label: string;
  icon: string;
  isActive: boolean;
  onPress: () => void;
}> = ({ path, label, icon, isActive, onPress }) => {
  // Active color: Morocco green #006233, Inactive: #9CA3AF
  const textColor = isActive ? '#006233' : '#9CA3AF';

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      className="flex-1 flex-col items-center justify-center py-2"
      style={{ minHeight: 60 }}
    >
      <Text style={{ fontSize: 20, marginBottom: 4, color: textColor }}>{icon}</Text>
      <Text style={{ fontSize: 12, fontWeight: '500', color: textColor }}>{label}</Text>
    </TouchableOpacity>
  );
};

const MainLayout: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // Determine active tab based on current path
  const activeTabPath = TAB_CONFIG.find(tab =>
    tab.path === ROUTES.ROUTE_HOME
      ? location.pathname.startsWith(tab.path)
      : location.pathname === tab.path
  )?.path || ROUTES.ROUTE_HOME;

  return (
    <View className="flex flex-col h-screen bg-gray-50 dark:bg-neutral-900">
      {/* Main content area - renders child routes */}
      <View className="flex-1 overflow-auto">
        <Outlet />
      </View>

      {/* Bottom Tab Bar */}
      <View
        className="flex flex-row border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-neutral-800"
        style={{ height: 60, paddingBottom: 8, paddingTop: 8 }}
      >
        {TAB_CONFIG.map(tab => (
          <TabButton
            key={tab.path}
            path={tab.path}
            label={tab.label}
            icon={tab.icon}
            isActive={activeTabPath === tab.path || (
              tab.path === ROUTES.ROUTE_HOME && location.pathname.startsWith(ROUTES.ROUTE_HOME)
            )}
            onPress={() => navigate(tab.path)}
          />
        ))}
      </View>
    </View>
  );
};

// ============================================================================
// PLACEHOLDER SCREENS
// ============================================================================
/**
 * Placeholder screens for future epics.
 * These will be replaced with proper implementations in their respective stories.
 */
const PreShiftScreen = () => (
  <View className="flex-1 items-center justify-center bg-surface-light dark:bg-surface-dark">
    <Text className="text-neutral-900 dark:text-white text-center px-4">
      Pre-Shift Tab{'\n'}
      <Text className="text-sm text-gray-500">(Epic 4 - Story 4.1)</Text>
    </Text>
  </View>
);

const DeliveryScreen = () => (
  <View className="flex-1 items-center justify-center bg-surface-light dark:bg-surface-dark">
    <Text className="text-neutral-900 dark:text-white text-center px-4">
      Delivery Tab{'\n'}
      <Text className="text-sm text-gray-500">(Epic 4 - Story 4.3)</Text>
    </Text>
  </View>
);

const CashScreen = () => (
  <View className="flex-1 items-center justify-center bg-surface-light dark:bg-surface-dark">
    <Text className="text-neutral-900 dark:text-white text-center px-4">
      Cash Tab{'\n'}
      <Text className="text-sm text-gray-500">(Epic 5 - Story 5.2)</Text>
    </Text>
  </View>
);

const ProfileScreen = () => (
  <View className="flex-1 items-center justify-center bg-surface-light dark:bg-surface-dark">
    <Text className="text-neutral-900 dark:text-white text-center px-4">
      Profile Tab{'\n'}
      <Text className="text-sm text-gray-500">(Epic 7 - Story 7.1)</Text>
    </Text>
  </View>
);

// ============================================================================
// MAIN ROUTER COMPONENT
// ============================================================================
/**
 * AppRouter - Main application router
 *
 * Configures all routes using React Router DOM:
 * - Auth routes: /splash, /login, /forgot-password, /device-registration, /biometric-setup
 * - Protected app routes with MainLayout: /pre-shift, /route/*, /delivery, /cash, /profile
 * - Nested routes for Route tab: /route, /route/deliveries, /route/deliveries/:id
 */
export const AppRouter: React.FC = () => {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <Routes>
        {/* ================================================================== */}
        {/* AUTHENTICATION ROUTES (public) */}
        {/* ================================================================== */}
        <Route path={ROUTES.SPLASH} element={
          <AuthLayout><SplashScreen /></AuthLayout>
        } />
        <Route path={ROUTES.LOGIN} element={
          <AuthLayout><LoginScreen /></AuthLayout>
        } />
        <Route path={ROUTES.FORGOT_PASSWORD} element={
          <AuthLayout><ForgotPasswordScreen /></AuthLayout>
        } />
        <Route path={ROUTES.DEVICE_REGISTRATION} element={
          <AuthLayout><DeviceRegistrationScreen /></AuthLayout>
        } />
        <Route path={ROUTES.BIOMETRIC_SETUP} element={
          <AuthLayout><BiometricSetupScreen /></AuthLayout>
        } />

        {/* ================================================================== */}
        {/* PROTECTED APP ROUTES (require authentication) */}
        {/* ================================================================== */}
        <Route path={ROUTES.PRE_SHIFT} element={
          <ProtectedRoute>
            <MainLayout />
          </ProtectedRoute>
        }>
          {/* Index route for Pre-Shift tab */}
          <Route index element={<PreShiftScreen />} />
        </Route>

        {/* Route tab with nested navigation */}
        <Route path={ROUTES.ROUTE_HOME} element={
          <ProtectedRoute>
            <MainLayout />
          </ProtectedRoute>
        }>
          {/* Default route for Route tab */}
          <Route index element={<RouteScreen />} />
          {/* Nested delivery list route */}
          <Route path="deliveries" element={<DeliveryListScreen />} />
          {/* Nested delivery detail route with :id parameter */}
          <Route path="deliveries/:id" element={<DeliveryDetailScreen />} />
        </Route>

        <Route path={ROUTES.DELIVERY} element={
          <ProtectedRoute>
            <MainLayout />
          </ProtectedRoute>
        }>
          <Route index element={<DeliveryScreen />} />
        </Route>

        <Route path={ROUTES.CASH} element={
          <ProtectedRoute>
            <MainLayout />
          </ProtectedRoute>
        }>
          <Route index element={<CashScreen />} />
        </Route>

        <Route path={ROUTES.PROFILE} element={
          <ProtectedRoute>
            <MainLayout />
          </ProtectedRoute>
        }>
          <Route index element={<ProfileScreen />} />
        </Route>

        {/* ================================================================== */}
        {/* REDIRECTS */}
        {/* ================================================================== */}
        {/* Root redirect to default route */}
        <Route path="/" element={<Navigate to={DEFAULT_POST_AUTH_ROUTE} replace />} />

        {/* Catch-all redirect to default route */}
        <Route path="*" element={<Navigate to={DEFAULT_POST_AUTH_ROUTE} replace />} />
      </Routes>
    </Suspense>
  );
};

/**
 * Router - BrowserRouter wrapper
 *
 * Wraps children with BrowserRouter for web routing.
 * This replaces NavigationContainer from React Navigation.
 *
 * Note: The children prop is kept for backward compatibility but not used.
 * All routes are defined in AppRouter component.
 */
export const Router: React.FC<{ children?: React.ReactNode }> = () => {
  return (
    <BrowserRouter>
      <AppRouter />
    </BrowserRouter>
  );
};
