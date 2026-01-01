/**
 * Capacitor Storage Service
 *
 * Wraps @capacitor/preferences to provide a Redux Persist compatible storage engine.
 * This replaces AsyncStorage for Capacitor (web + native) compatibility.
 *
 * Compatible with Redux Persist storage interface:
 * - getItem(key: string): Promise<string | null>
 * - setItem(key: string, value: string): Promise<void>
 * - removeItem(key: string): Promise<void>
 */

import { Preferences } from '@capacitor/preferences';

/**
 * Capacitor Storage Service
 * Provides Redux Persist compatible storage using Capacitor Preferences
 */
export const capacitorStorage = {
  /**
   * Get item from storage
   * @param key - Storage key
   * @returns Promise<string | null> - Stored value or null if not found
   */
  async getItem(key: string): Promise<string | null> {
    try {
      const { value } = await Preferences.get({ key });
      return value;
    } catch (error) {
      console.error(`[CapacitorStorage] Error getting key "${key}":`, error);
      return null;
    }
  },

  /**
   * Set item in storage
   * @param key - Storage key
   * @param value - Value to store (will be stringified)
   * @returns Promise<void>
   */
  async setItem(key: string, value: string): Promise<void> {
    try {
      await Preferences.set({ key, value });
    } catch (error) {
      console.error(`[CapacitorStorage] Error setting key "${key}":`, error);
      throw error;
    }
  },

  /**
   * Remove item from storage
   * @param key - Storage key to remove
   * @returns Promise<void>
   */
  async removeItem(key: string): Promise<void> {
    try {
      await Preferences.remove({ key });
    } catch (error) {
      console.error(`[CapacitorStorage] Error removing key "${key}":`, error);
      throw error;
    }
  }
};

/**
 * Helper: Clear all stored data
 * Useful for logout or testing
 * @returns Promise<void>
 */
export async function clearStorage(): Promise<void> {
  try {
    await Preferences.clear();
  } catch (error) {
    console.error('[CapacitorStorage] Error clearing storage:', error);
    throw error;
  }
}

/**
 * Helper: Get all keys from storage
 * @returns Promise<string[]> - Array of all stored keys
 */
export async function getAllKeys(): Promise<string[]> {
  try {
    const { keys } = await Preferences.keys();
    return keys;
  } catch (error) {
    console.error('[CapacitorStorage] Error getting keys:', error);
    return [];
  }
}

/**
 * Helper: Check if key exists in storage
 * @param key - Storage key to check
 * @returns Promise<boolean> - True if key exists
 */
export async function hasKey(key: string): Promise<boolean> {
  try {
    const { value } = await Preferences.get({ key });
    return value !== null;
  } catch (error) {
    console.error(`[CapacitorStorage] Error checking key "${key}":`, error);
    return false;
  }
}
