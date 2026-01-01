/**
 * Navigation Module
 *
 * Centralized navigation configuration and exports.
 * Migrated from React Navigation to React Router DOM.
 */

// Main router
export { Router, AppRouter, ProtectedRoute, TAB_CONFIG } from './Router';
export type { TabPath } from './Router';

// Route constants
export {
  ROUTES,
  AUTH_ROUTES,
  APP_ROUTES,
  DEFAULT_POST_AUTH_ROUTE,
  DEFAULT_AUTH_ROUTE,
  isAuthRoute,
} from './routes';
export type { RoutePath, AuthRoute } from './routes';

// Hooks
export { useBackButton, useDisableBackButton } from './hooks/useBackButton';
