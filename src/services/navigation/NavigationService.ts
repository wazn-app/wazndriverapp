/**
 * Navigation Service
 *
 * Platform-aware navigation service that opens maps with delivery coordinates.
 * Supports Google Maps, Apple Maps, and Waze based on platform and user preference.
 *
 * Features:
 * - Web: Opens Google Maps in new tab
 * - iOS: Apple Maps deep link, fallback to Google Maps
 * - Android: Google Maps or Waze deep link, fallback to web
 * - Graceful fallback when apps not installed
 *
 * @reference Story 3.4: Navigation Integration
 */

import { Capacitor } from '@capacitor/core';
import { Browser } from '@capacitor/browser';
import { Preferences } from '@capacitor/preferences';
import type {
  NavigationOptions,
  NavigationResult,
  NavigationApp,
  PlatformInfo,
} from './types';

const NAVIGATION_APP_KEY = 'navigation_preferred_app';

/**
 * Navigation Service
 *
 * Provides platform-aware navigation functionality.
 */
export class NavigationService {
  /**
   * Get current platform information
   */
  private static getPlatform(): PlatformInfo {
    const platform = Capacitor.getPlatform();
    return {
      platform: platform === 'ios' ? 'ios' : platform === 'android' ? 'android' : 'web',
      isNative: platform === 'ios' || platform === 'android',
    };
  }

  /**
   * Build Google Maps URL
   *
   * Universal URL works on both web and mobile.
   * Opens directions with destination coordinates.
   *
   * @param lat - Latitude
   * @param lng - Longitude
   * @param address - Optional address for search fallback
   * @returns Google Maps URL
   */
  public static buildGoogleMapsUrl(lat: number, lng: number, address?: string): string {
    const baseUrl = 'https://www.google.com/maps/dir/?api=1';
    const params = new URLSearchParams({
      destination: address ? `${lat},${lng} (${encodeURIComponent(address)})` : `${lat},${lng}`,
      travelmode: 'driving',
    });

    return `${baseUrl}&${params.toString()}`;
  }

  /**
   * Build Apple Maps URL (iOS only)
   *
   * Uses iOS deep link scheme for native Apple Maps app.
   *
   * @param lat - Latitude
   * @param lng - Longitude
   * @param address - Optional address for search fallback
   * @returns Apple Maps URL
   */
  public static buildAppleMapsUrl(lat: number, lng: number, address?: string): string {
    const params = new URLSearchParams({
      daddr: address ? `${lat},${lng} (${encodeURIComponent(address)})` : `${lat},${lng}`,
      dirflg: 'd', // Driving directions
    });

    return `maps://?${params.toString()}`;
  }

  /**
   * Build Waze URL
   *
   * Uses Waze deep link scheme for navigation.
   *
   * @param lat - Latitude
   * @param lng - Longitude
   * @returns Waze URL
   */
  public static buildWazeUrl(lat: number, lng: number): string {
    return `waze://?ll=${lat},${lng}&navigate=yes`;
  }

  /**
   * Build web fallback URL
   *
   * Google Maps web version for when native apps aren't available.
   *
   * @param lat - Latitude
   * @param lng - Longitude
   * @returns Google Maps web URL
   */
  public static buildWebMapsUrl(lat: number, lng: number): string {
    return this.buildGoogleMapsUrl(lat, lng);
  }

  /**
   * Get user's preferred navigation app
   *
   * Defaults to 'auto' if not set.
   *
   * @returns Preferred navigation app
   */
  public static async getPreferredApp(): Promise<NavigationApp> {
    try {
      const { value } = await Preferences.get({ key: NAVIGATION_APP_KEY });
      return (value as NavigationApp) || 'auto';
    } catch {
      return 'auto';
    }
  }

  /**
   * Set user's preferred navigation app
   *
   * @param app - Preferred navigation app
   */
  public static async setPreferredApp(app: NavigationApp): Promise<void> {
    try {
      await Preferences.set({ key: NAVIGATION_APP_KEY, value: app });
    } catch (error) {
      console.error('Error saving navigation preference:', error);
    }
  }

  /**
   * Validate coordinates
   *
   * Checks if coordinates are valid (not zero, not NaN, within range).
   *
   * @param lat - Latitude
   * @param lng - Longitude
   * @returns True if coordinates are valid
   */
  public static isValidCoordinates(lat: number, lng: number): boolean {
    return (
      !isNaN(lat) &&
      !isNaN(lng) &&
      lat !== 0 &&
      lng !== 0 &&
      lat >= -90 &&
      lat <= 90 &&
      lng >= -180 &&
      lng <= 180
    );
  }

  /**
   * Get navigation URL for platform and preference
   *
   * Returns the appropriate URL based on platform and user preference.
   *
   * @param options - Navigation options
   * @returns Navigation URL and fallback URL
   */
  private static getNavigationUrls(
    options: NavigationOptions
  ): { primaryUrl: string; fallbackUrl: string; appUsed: NavigationResult['appUsed'] } {
    const { latitude, longitude, preferredApp = 'auto' } = options;
    const { platform, isNative } = this.getPlatform();

    // Web: Always use Google Maps
    if (!isNative) {
      return {
        primaryUrl: this.buildGoogleMapsUrl(latitude, longitude, options.address),
        fallbackUrl: this.buildGoogleMapsUrl(latitude, longitude, options.address),
        appUsed: 'google_maps',
      };
    }

    // iOS platform
    if (platform === 'ios') {
      // User prefers Google Maps or Waze
      if (preferredApp === 'google') {
        return {
          primaryUrl: this.buildGoogleMapsUrl(latitude, longitude, options.address),
          fallbackUrl: this.buildAppleMapsUrl(latitude, longitude, options.address),
          appUsed: 'google_maps',
        };
      }
      if (preferredApp === 'waze') {
        return {
          primaryUrl: this.buildWazeUrl(latitude, longitude),
          fallbackUrl: this.buildGoogleMapsUrl(latitude, longitude, options.address),
          appUsed: 'waze',
        };
      }
      // User prefers Apple Maps or auto (default to Apple Maps on iOS)
      return {
        primaryUrl: this.buildAppleMapsUrl(latitude, longitude, options.address),
        fallbackUrl: this.buildGoogleMapsUrl(latitude, longitude, options.address),
        appUsed: 'apple_maps',
      };
    }

    // Android platform
    if (platform === 'android') {
      // User prefers Apple Maps (unlikely on Android but support it)
      if (preferredApp === 'apple') {
        return {
          primaryUrl: this.buildAppleMapsUrl(latitude, longitude, options.address),
          fallbackUrl: this.buildGoogleMapsUrl(latitude, longitude, options.address),
          appUsed: 'apple_maps',
        };
      }
      // User prefers Waze
      if (preferredApp === 'waze') {
        return {
          primaryUrl: this.buildWazeUrl(latitude, longitude),
          fallbackUrl: this.buildGoogleMapsUrl(latitude, longitude, options.address),
          appUsed: 'waze',
        };
      }
      // User prefers Google Maps or auto (default to Google Maps on Android)
      return {
        primaryUrl: this.buildGoogleMapsUrl(latitude, longitude, options.address),
        fallbackUrl: this.buildWebMapsUrl(latitude, longitude),
        appUsed: 'google_maps',
      };
    }

    // Fallback for any other case
    return {
      primaryUrl: this.buildGoogleMapsUrl(latitude, longitude, options.address),
      fallbackUrl: this.buildGoogleMapsUrl(latitude, longitude, options.address),
      appUsed: 'browser',
    };
  }

  /**
   * Open navigation with the given options
   *
   * Launches platform-appropriate navigation with fallback handling.
   *
   * @param options - Navigation options
   * @returns Navigation result
   */
  public static async openNavigation(options: NavigationOptions): Promise<NavigationResult> {
    const { latitude, longitude } = options;

    // Validate coordinates
    if (!this.isValidCoordinates(latitude, longitude)) {
      return {
        success: false,
        method: 'web',
        error: 'Invalid GPS coordinates',
      };
    }

    const { isNative } = this.getPlatform();

    // Get preferred app or use auto
    const preferredApp = options.preferredApp ?? await this.getPreferredApp();
    const optsWithPreference = { ...options, preferredApp };

    const { primaryUrl, fallbackUrl, appUsed } = this.getNavigationUrls(optsWithPreference);

    try {
      if (isNative) {
        // Mobile: Use Capacitor Browser API for deep linking
        await Browser.open({
          url: primaryUrl,
          presentationStyle: 'popover',
        });

        return {
          success: true,
          method: 'mobile_deep_link',
          appUsed,
        };
      } else {
        // Web: Open in new tab
        if (typeof window !== 'undefined') {
          window.open(primaryUrl, '_blank', 'noopener,noreferrer');
        }

        return {
          success: true,
          method: 'web',
          appUsed: 'google_maps',
        };
      }
    } catch (error) {
      console.error('Error opening navigation, trying fallback:', error);

      // Try fallback URL
      try {
        if (isNative) {
          await Browser.open({
            url: fallbackUrl,
            presentationStyle: 'popover',
          });
        } else if (typeof window !== 'undefined') {
          window.open(fallbackUrl, '_blank', 'noopener,noreferrer');
        }

        return {
          success: true,
          method: isNative ? 'mobile_deep_link' : 'web',
          appUsed: 'browser',
        };
      } catch (fallbackError) {
        console.error('Fallback navigation also failed:', fallbackError);

        return {
          success: false,
          method: isNative ? 'mobile_deep_link' : 'web',
          error: error instanceof Error ? error.message : 'Navigation failed',
        };
      }
    }
  }

  /**
   * Check if delivery has valid coordinates
   *
   * Convenience method for checking if navigation is available.
   *
   * @param latitude - Latitude coordinate
   * @param longitude - Longitude coordinate
   * @returns True if coordinates are valid for navigation
   */
  public static hasCoordinates(latitude: number | undefined, longitude: number | undefined): boolean {
    return !!(latitude && longitude && this.isValidCoordinates(latitude, longitude));
  }

  /**
   * Get available navigation apps for current platform
   *
   * Returns list of apps that can be used for navigation.
   *
   * @returns Array of available navigation apps
   */
  public static getAvailableApps(): NavigationApp[] {
    const { platform } = this.getPlatform();

    if (platform === 'ios') {
      return ['auto', 'google', 'apple', 'waze'];
    }
    if (platform === 'android') {
      return ['auto', 'google', 'waze'];
    }
    // Web - only Google Maps
    return ['auto', 'google'];
  }
}

export default NavigationService;
