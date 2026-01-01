/**
 * Navigation Service Types
 *
 * TypeScript interfaces for navigation functionality.
 * Supports platform-aware navigation to maps apps.
 *
 * @reference Story 3.4: Navigation Integration
 */

/**
 * Supported navigation apps
 */
export type NavigationApp = 'auto' | 'google' | 'apple' | 'waze';

/**
 * Navigation options
 */
export interface NavigationOptions {
  /** Latitude coordinate */
  latitude: number;
  /** Longitude coordinate */
  longitude: number;
  /** Optional address string for search fallback */
  address?: string;
  /** Preferred navigation app (default: 'auto') */
  preferredApp?: NavigationApp;
}

/**
 * Navigation result
 */
export interface NavigationResult {
  /** True if navigation was successfully launched */
  success: boolean;
  /** Method used to launch navigation */
  method: 'web' | 'mobile_deep_link';
  /** The specific app/service that was used */
  appUsed?: 'google_maps' | 'apple_maps' | 'waze' | 'browser';
  /** Error message if navigation failed */
  error?: string;
}

/**
 * Platform detection result
 */
export interface PlatformInfo {
  /** Current platform */
  platform: 'ios' | 'android' | 'web';
  /** True if running on native mobile */
  isNative: boolean;
}
