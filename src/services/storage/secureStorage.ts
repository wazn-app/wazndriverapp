/**
 * Secure Storage Service
 *
 * Uses iOS Keychain and Android Keystore for encrypted storage.
 * Complies with NFR28 - Secure token storage using platform keychain/keystore.
 *
 * Use for:
 * - Device ID (must be encrypted for security)
 * - Auth tokens (if not using Redux Persist)
 * - Sensitive user data
 */

import * as Keychain from 'react-native-keychain';

const SERVICE_PREFIX = 'wazn.driver';

/**
 * Secure Storage Service
 * Provides encrypted storage using iOS Keychain and Android Keystore
 */
export const secureStorage = {
  /**
   * Store device ID securely
   * @param deviceId - Unique device identifier (UUID)
   * @returns Promise<boolean> - true if successful
   */
  async setDeviceId(deviceId: string): Promise<boolean> {
    try {
      await Keychain.setGenericPassword(
        SERVICE_PREFIX,
        deviceId,
        { service: 'device-id' }
      );
      return true;
    } catch (error) {
      console.error('[SecureStorage] Error storing device ID:', error);
      return false;
    }
  },

  /**
   * Retrieve device ID
   * @returns Promise<string | null> - Device ID or null if not found
   */
  async getDeviceId(): Promise<string | null> {
    try {
      const credentials = await Keychain.getGenericPassword({ service: 'device-id' });

      if (credentials) {
        return credentials.password;
      }

      return null;
    } catch (error) {
      console.error('[SecureStorage] Error retrieving device ID:', error);
      return null;
    }
  },

  /**
   * Check if device ID exists
   * @returns Promise<boolean> - true if device ID is stored
   */
  async hasDeviceId(): Promise<boolean> {
    const deviceId = await this.getDeviceId();
    return deviceId !== null;
  },

  /**
   * Delete device ID (for logout or testing)
   * @returns Promise<boolean> - true if successful
   */
  async deleteDeviceId(): Promise<boolean> {
    try {
      return await Keychain.resetGenericPassword({ service: 'device-id' });
    } catch (error) {
      console.error('[SecureStorage] Error deleting device ID:', error);
      return false;
    }
  },

  /**
   * Store access token securely
   * @param accessToken - JWT access token
   * @returns Promise<boolean> - true if successful
   */
  async setAccessToken(accessToken: string): Promise<boolean> {
    try {
      await Keychain.setGenericPassword(
        SERVICE_PREFIX,
        accessToken,
        { service: 'access-token' }
      );
      return true;
    } catch (error) {
      console.error('[SecureStorage] Error storing access token:', error);
      return false;
    }
  },

  /**
   * Retrieve access token
   * @returns Promise<string | null> - Access token or null if not found
   */
  async getAccessToken(): Promise<string | null> {
    try {
      const credentials = await Keychain.getGenericPassword({ service: 'access-token' });

      if (credentials) {
        return credentials.password;
      }

      return null;
    } catch (error) {
      console.error('[SecureStorage] Error retrieving access token:', error);
      return null;
    }
  },

  /**
   * Delete access token (for logout)
   * @returns Promise<boolean> - true if successful
   */
  async deleteAccessToken(): Promise<boolean> {
    try {
      return await Keychain.resetGenericPassword({ service: 'access-token' });
    } catch (error) {
      console.error('[SecureStorage] Error deleting access token:', error);
      return false;
    }
  }
};
