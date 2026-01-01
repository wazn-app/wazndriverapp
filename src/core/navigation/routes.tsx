/**
 * Route Path Constants
 *
 * Centralized route definitions for React Router navigation.
 * Use these constants throughout the app to avoid hardcoding paths.
 *
 * @example
 * ```tsx
 * import { ROUTES } from '@/core/navigation/routes';
 * navigate(ROUTES.LOGIN);
 * navigate(ROUTES.DELIVERY_DETAIL('123'));
 * ```
 */

/**
 * Authentication Routes
 * Routes accessible to unauthenticated users
 */
export const AUTH_ROUTES = {
  SPLASH: '/splash',
  LOGIN: '/login',
  FORGOT_PASSWORD: '/forgot-password',
  DEVICE_REGISTRATION: '/device-registration',
  BIOMETRIC_SETUP: '/biometric-setup',
} as const;

/**
 * Main App Routes
 * Routes accessible to authenticated users (protected by auth guard)
 */
export const APP_ROUTES = {
  /** Pre-Shift tab (Epic 4) */
  PRE_SHIFT: '/pre-shift',

  /** Route tab and its nested routes (Epic 3) */
  ROUTE_HOME: '/route',
  DELIVERY_LIST: '/route/deliveries',
  /** Returns delivery detail path for a specific delivery ID */
  DELIVERY_DETAIL: (id: string) => `/route/deliveries/${id}`,

  /** Delivery tab (Epic 4) */
  DELIVERY: '/delivery',

  /** Cash tab (Epic 5) */
  CASH: '/cash',

  /** Profile tab (Epic 7) */
  PROFILE: '/profile',
} as const;

/**
 * Combined routes object
 * Includes all auth and app routes for convenience
 */
export const ROUTES = {
  ...AUTH_ROUTES,
  ...APP_ROUTES,
} as const;

/**
 * Route type definitions
 */
export type RoutePath = typeof ROUTES[keyof typeof ROUTES];
export type AuthRoute = typeof AUTH_ROUTES[keyof typeof AUTH_ROUTES];

/**
 * Helper to check if a path is an auth route
 */
export const isAuthRoute = (path: string): boolean => {
  return Object.values(AUTH_ROUTES).some(route => path === route);
};

/**
 * Default route to redirect to after login
 */
export const DEFAULT_POST_AUTH_ROUTE = APP_ROUTES.ROUTE_HOME;

/**
 * Default auth route for unauthenticated users
 */
export const DEFAULT_AUTH_ROUTE = AUTH_ROUTES.LOGIN;
