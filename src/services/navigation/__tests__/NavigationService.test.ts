/**
 * Navigation Service Tests
 *
 * Unit tests for NavigationService.
 *
 * @reference Story 3.4: Navigation Integration
 */

import { NavigationService } from '../NavigationService';

// Mock Capacitor dependencies
jest.mock('@capacitor/core', () => ({
  Capacitor: {
    getPlatform: jest.fn(),
  },
}));

jest.mock('@capacitor/browser', () => ({
  Browser: {
    open: jest.fn(),
  },
}));

jest.mock('@capacitor/preferences', () => ({
  Preferences: {
    get: jest.fn(),
    set: jest.fn(),
  },
}));

import { Capacitor } from '@capacitor/core';
import { Browser } from '@capacitor/browser';
import { Preferences } from '@capacitor/preferences';

describe('NavigationService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('buildGoogleMapsUrl', () => {
    it('should build Google Maps URL with coordinates', () => {
      const url = NavigationService.buildGoogleMapsUrl(48.8566, 2.3522);
      expect(url).toContain('destination=48.8566,2.3522');
      expect(url).toContain('travelmode=driving');
    });

    it('should build Google Maps URL with address', () => {
      const url = NavigationService.buildGoogleMapsUrl(48.8566, 2.3522, 'Paris, France');
      expect(url).toContain('destination=48.8566,2.3522');
      expect(url).toContain('travelmode=driving');
    });
  });

  describe('buildAppleMapsUrl', () => {
    it('should build Apple Maps URL with coordinates', () => {
      const url = NavigationService.buildAppleMapsUrl(48.8566, 2.3522);
      expect(url).toContain('maps://');
      expect(url).toContain('daddr=48.8566,2.3522');
      expect(url).toContain('dirflg=d');
    });

    it('should build Apple Maps URL with address', () => {
      const url = NavigationService.buildAppleMapsUrl(48.8566, 2.3522, 'Paris, France');
      expect(url).toContain('maps://');
      expect(url).toContain('daddr=');
    });
  });

  describe('buildWazeUrl', () => {
    it('should build Waze URL with coordinates', () => {
      const url = NavigationService.buildWazeUrl(48.8566, 2.3522);
      expect(url).toBe('waze://?ll=48.8566,2.3522&navigate=yes');
    });
  });

  describe('buildWebMapsUrl', () => {
    it('should build web Google Maps URL', () => {
      const url = NavigationService.buildWebMapsUrl(48.8566, 2.3522);
      expect(url).toContain('google.com/maps');
      expect(url).toContain('destination=48.8566,2.3522');
    });
  });

  describe('isValidCoordinates', () => {
    it('should return true for valid coordinates', () => {
      expect(NavigationService.isValidCoordinates(48.8566, 2.3522)).toBe(true);
      expect(NavigationService.isValidCoordinates(-33.8688, 151.2093)).toBe(true);
    });

    it('should return false for zero coordinates', () => {
      expect(NavigationService.isValidCoordinates(0, 0)).toBe(false);
      expect(NavigationService.isValidCoordinates(48.8566, 0)).toBe(false);
      expect(NavigationService.isValidCoordinates(0, 2.3522)).toBe(false);
    });

    it('should return false for NaN coordinates', () => {
      expect(NavigationService.isValidCoordinates(NaN, 2.3522)).toBe(false);
      expect(NavigationService.isValidCoordinates(48.8566, NaN)).toBe(false);
    });

    it('should return false for out of range coordinates', () => {
      expect(NavigationService.isValidCoordinates(91, 0)).toBe(false); // Invalid latitude
      expect(NavigationService.isValidCoordinates(48.8566, 181)).toBe(false); // Invalid longitude
      expect(NavigationService.isValidCoordinates(-91, 0)).toBe(false); // Invalid latitude
      expect(NavigationService.isValidCoordinates(48.8566, -181)).toBe(false); // Invalid longitude
    });

    it('should return true for edge case valid coordinates', () => {
      expect(NavigationService.isValidCoordinates(90, 180)).toBe(true);
      expect(NavigationService.isValidCoordinates(-90, -180)).toBe(true);
    });
  });

  describe('hasCoordinates', () => {
    it('should return true when both coordinates are present and valid', () => {
      expect(NavigationService.hasCoordinates(48.8566, 2.3522)).toBe(true);
    });

    it('should return false when coordinates are undefined', () => {
      expect(NavigationService.hasCoordinates(undefined, undefined)).toBe(false);
      expect(NavigationService.hasCoordinates(48.8566, undefined)).toBe(false);
      expect(NavigationService.hasCoordinates(undefined, 2.3522)).toBe(false);
    });

    it('should return false when coordinates are zero', () => {
      expect(NavigationService.hasCoordinates(0, 0)).toBe(false);
    });
  });

  describe('getAvailableApps', () => {
    it('should return all apps for iOS', () => {
      (Capacitor.getPlatform as jest.Mock).mockReturnValue('ios');
      const apps = NavigationService.getAvailableApps();
      expect(apps).toEqual(['auto', 'google', 'apple', 'waze']);
    });

    it('should return Android apps without Apple Maps for Android', () => {
      (Capacitor.getPlatform as jest.Mock).mockReturnValue('android');
      const apps = NavigationService.getAvailableApps();
      expect(apps).toEqual(['auto', 'google', 'waze']);
    });

    it('should return only Google Maps for web', () => {
      (Capacitor.getPlatform as jest.Mock).mockReturnValue('web');
      const apps = NavigationService.getAvailableApps();
      expect(apps).toEqual(['auto', 'google']);
    });
  });

  describe('getPreferredApp and setPreferredApp', () => {
    it('should get default preferred app as auto', async () => {
      (Preferences.get as jest.Mock).mockResolvedValue({ value: null });
      const app = await NavigationService.getPreferredApp();
      expect(app).toBe('auto');
    });

    it('should get saved preferred app', async () => {
      (Preferences.get as jest.Mock).mockResolvedValue({ value: 'google' });
      const app = await NavigationService.getPreferredApp();
      expect(app).toBe('google');
    });

    it('should set preferred app', async () => {
      (Preferences.set as jest.Mock).mockResolvedValue(undefined);
      await NavigationService.setPreferredApp('waze');
      expect(Preferences.set).toHaveBeenCalledWith({
        key: 'navigation_preferred_app',
        value: 'waze',
      });
    });

    it('should handle errors when getting preferred app', async () => {
      (Preferences.get as jest.Mock).mockRejectedValue(new Error('Storage error'));
      const app = await NavigationService.getPreferredApp();
      expect(app).toBe('auto'); // Should return default on error
    });
  });

  describe('openNavigation - web platform', () => {
    beforeEach(() => {
      (Capacitor.getPlatform as jest.Mock).mockReturnValue('web');
      // Mock window.open
      global.window = {
        open: jest.fn(),
      } as any;
    });

    it('should open Google Maps in new tab on web', async () => {
      const result = await NavigationService.openNavigation({
        latitude: 48.8566,
        longitude: 2.3522,
      });

      expect(result.success).toBe(true);
      expect(result.method).toBe('web');
      expect(result.appUsed).toBe('google_maps');
      expect(global.window.open).toHaveBeenCalledWith(
        expect.stringContaining('google.com/maps'),
        '_blank',
        expect.any(String)
      );
    });

    it('should return error for invalid coordinates on web', async () => {
      const result = await NavigationService.openNavigation({
        latitude: 0,
        longitude: 0,
      });

      expect(result.success).toBe(false);
      expect(result.error).toBe('Invalid GPS coordinates');
    });
  });

  describe('openNavigation - mobile platform', () => {
    beforeEach(() => {
      (Capacitor.getPlatform as jest.Mock).mockReturnValue('ios');
      (Browser.open as jest.Mock).mockResolvedValue(undefined);
    });

    it('should open Apple Maps on iOS by default', async () => {
      (Preferences.get as jest.Mock).mockResolvedValue({ value: null });

      const result = await NavigationService.openNavigation({
        latitude: 48.8566,
        longitude: 2.3522,
      });

      expect(result.success).toBe(true);
      expect(result.method).toBe('mobile_deep_link');
      expect(result.appUsed).toBe('apple_maps');
      expect(Browser.open).toHaveBeenCalledWith({
        url: expect.stringContaining('maps://'),
        presentationStyle: 'popover',
      });
    });

    it('should open Google Maps on Android by default', async () => {
      (Capacitor.getPlatform as jest.Mock).mockReturnValue('android');
      (Preferences.get as jest.Mock).mockResolvedValue({ value: null });

      const result = await NavigationService.openNavigation({
        latitude: 48.8566,
        longitude: 2.3522,
      });

      expect(result.success).toBe(true);
      expect(result.method).toBe('mobile_deep_link');
      expect(result.appUsed).toBe('google_maps');
    });

    it('should use preferred app when set', async () => {
      (Capacitor.getPlatform as jest.Mock).mockReturnValue('ios');
      (Preferences.get as jest.Mock).mockResolvedValue({ value: 'google' });

      const result = await NavigationService.openNavigation({
        latitude: 48.8566,
        longitude: 2.3522,
        preferredApp: 'waze',
      });

      expect(result.success).toBe(true);
      expect(result.appUsed).toBe('waze');
    });
  });
});
