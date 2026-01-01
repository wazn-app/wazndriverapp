import { NativeBiometric, BiometryType } from '@capgo/capacitor-native-biometric';
import { Preferences } from '@capacitor/preferences';

/**
 * BiometricService - Wrapper for @capgo/capacitor-native-biometric
 *
 * Provides a clean interface for biometric authentication (Face ID / Touch ID).
 * Handles platform differences between iOS and Android.
 *
 * Migrated from react-native-biometrics to Capacitor native plugin.
 */
export class BiometricService {
  private readonly BIOMETRIC_ENROLLED_KEY = 'biometric_enrolled';

  /**
   * Check if biometric authentication is available on device
   * @returns Promise<boolean> - true if device supports Face ID / Touch ID / Biometrics
   */
  async isAvailable(): Promise<boolean> {
    try {
      const result = await NativeBiometric.isAvailable();
      return result.isAvailable;
    } catch (error) {
      console.error('[BiometricService] Error checking availability:', error);
      return false;
    }
  }

  /**
   * Get biometric type (Face ID, Touch ID, or Biometrics for Android)
   * @returns Promise<string | null> - 'Face ID', 'Touch ID', 'Biometrics', or null
   */
  async getBiometryType(): Promise<string | null> {
    try {
      const result = await NativeBiometric.isAvailable();

      if (!result.isAvailable) {
        return null;
      }

      // Map BiometryType enum to display strings
      switch (result.biometryType) {
        case BiometryType.FACE_ID:
          return 'Face ID';
        case BiometryType.TOUCH_ID:
          return 'Touch ID';
        case BiometryType.FINGERPRINT:
          return 'Biometrics'; // Android fingerprint
        case BiometryType.FACE_AUTHENTICATION:
          return 'Biometrics'; // Android face authentication
        default:
          return null;
      }
    } catch (error) {
      console.error('[BiometricService] Error getting biometry type:', error);
      return null;
    }
  }

  /**
   * Prompt user for biometric authentication
   * @param promptMessage - Custom message to show in biometric prompt
   * @returns Promise<boolean> - true if successful, false if failed/cancelled
   */
  async authenticate(promptMessage: string = 'Authenticate to login'): Promise<boolean> {
    try {
      await NativeBiometric.verifyIdentity({
        reason: promptMessage,
        title: 'Authentication',
        subtitle: '',
        description: '',
      });
      return true;
    } catch (error) {
      // User cancelled, authentication failed, or biometric unavailable
      // Return false for all error cases
      return false;
    }
  }

  /**
   * Create biometric enrollment flag
   * This replaces the old createKeys() method with a simpler flag-based approach
   * @returns Promise<boolean> - true if flag set successfully
   */
  async createKeys(): Promise<boolean> {
    try {
      await Preferences.set({
        key: this.BIOMETRIC_ENROLLED_KEY,
        value: 'true',
      });
      console.log('[BiometricService] Biometric enrollment flag set');
      return true;
    } catch (error) {
      console.error('[BiometricService] Error setting biometric enrollment:', error);
      return false;
    }
  }

  /**
   * Delete biometric enrollment flag (for logout or security reasons)
   */
  async deleteKeys(): Promise<void> {
    try {
      await Preferences.remove({
        key: this.BIOMETRIC_ENROLLED_KEY,
      });
      console.log('[BiometricService] Biometric enrollment flag removed');
    } catch (error) {
      console.error('[BiometricService] Error removing biometric enrollment:', error);
    }
  }

  /**
   * Check if biometric enrollment flag exists
   * @returns Promise<boolean> - true if enrolled
   */
  async biometricKeysExist(): Promise<boolean> {
    try {
      const { value } = await Preferences.get({
        key: this.BIOMETRIC_ENROLLED_KEY,
      });
      return value === 'true';
    } catch (error) {
      console.error('[BiometricService] Error checking biometric enrollment:', error);
      return false;
    }
  }
}

// Export singleton instance
export const biometricService = new BiometricService();
