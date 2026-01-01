/**
 * Unit tests for BiometricService
 *
 * Tests the biometric authentication wrapper for @capgo/capacitor-native-biometric
 */

import { NativeBiometric, BiometryType } from '@capgo/capacitor-native-biometric';
import { Preferences } from '@capacitor/preferences';
import { BiometricService } from '../biometricService';

// Mock the Capacitor plugins
jest.mock('@capgo/capacitor-native-biometric', () => ({
  NativeBiometric: {
    isAvailable: jest.fn(),
    verifyIdentity: jest.fn(),
  },
  BiometryType: {
    NONE: 0,
    TOUCH_ID: 1,
    FACE_ID: 2,
    FINGERPRINT: 3,
    FACE_AUTHENTICATION: 4,
  },
}));

jest.mock('@capacitor/preferences', () => ({
  Preferences: {
    set: jest.fn(),
    get: jest.fn(),
    remove: jest.fn(),
  },
}));

describe('BiometricService', () => {
  let biometricService: BiometricService;

  beforeEach(() => {
    biometricService = new BiometricService();
    jest.clearAllMocks();
  });

  describe('isAvailable()', () => {
    it('should return true when biometric is available', async () => {
      (NativeBiometric.isAvailable as jest.Mock).mockResolvedValue({
        isAvailable: true,
        biometryType: BiometryType.FACE_ID,
      });

      const result = await biometricService.isAvailable();
      expect(result).toBe(true);
      expect(NativeBiometric.isAvailable).toHaveBeenCalledTimes(1);
    });

    it('should return false when biometric is not available', async () => {
      (NativeBiometric.isAvailable as jest.Mock).mockResolvedValue({
        isAvailable: false,
        biometryType: BiometryType.NONE,
      });

      const result = await biometricService.isAvailable();
      expect(result).toBe(false);
    });

    it('should return false when an error occurs', async () => {
      (NativeBiometric.isAvailable as jest.Mock).mockRejectedValue(
        new Error('Biometric not available')
      );

      const result = await biometricService.isAvailable();
      expect(result).toBe(false);
    });
  });

  describe('getBiometryType()', () => {
    it('should return "Face ID" for Face ID devices', async () => {
      (NativeBiometric.isAvailable as jest.Mock).mockResolvedValue({
        isAvailable: true,
        biometryType: BiometryType.FACE_ID,
      });

      const result = await biometricService.getBiometryType();
      expect(result).toBe('Face ID');
    });

    it('should return "Touch ID" for Touch ID devices', async () => {
      (NativeBiometric.isAvailable as jest.Mock).mockResolvedValue({
        isAvailable: true,
        biometryType: BiometryType.TOUCH_ID,
      });

      const result = await biometricService.getBiometryType();
      expect(result).toBe('Touch ID');
    });

    it('should return "Biometrics" for fingerprint devices', async () => {
      (NativeBiometric.isAvailable as jest.Mock).mockResolvedValue({
        isAvailable: true,
        biometryType: BiometryType.FINGERPRINT,
      });

      const result = await biometricService.getBiometryType();
      expect(result).toBe('Biometrics');
    });

    it('should return "Biometrics" for face authentication devices', async () => {
      (NativeBiometric.isAvailable as jest.Mock).mockResolvedValue({
        isAvailable: true,
        biometryType: BiometryType.FACE_AUTHENTICATION,
      });

      const result = await biometricService.getBiometryType();
      expect(result).toBe('Biometrics');
    });

    it('should return null when biometric is not available', async () => {
      (NativeBiometric.isAvailable as jest.Mock).mockResolvedValue({
        isAvailable: false,
        biometryType: BiometryType.NONE,
      });

      const result = await biometricService.getBiometryType();
      expect(result).toBe(null);
    });

    it('should return null when an error occurs', async () => {
      (NativeBiometric.isAvailable as jest.Mock).mockRejectedValue(
        new Error('Error checking biometry')
      );

      const result = await biometricService.getBiometryType();
      expect(result).toBe(null);
    });
  });

  describe('authenticate()', () => {
    it('should return true on successful authentication', async () => {
      (NativeBiometric.verifyIdentity as jest.Mock).mockResolvedValue(undefined);

      const result = await biometricService.authenticate('Authenticate to login');
      expect(result).toBe(true);
      expect(NativeBiometric.verifyIdentity).toHaveBeenCalledWith({
        reason: 'Authenticate to login',
        title: 'Authentication',
        subtitle: '',
        description: '',
      });
    });

    it('should return false when user cancels', async () => {
      const error = new Error('User cancelled');
      error.code = 'USER_CANCEL';
      (NativeBiometric.verifyIdentity as jest.Mock).mockRejectedValue(error);

      const result = await biometricService.authenticate('Authenticate');
      expect(result).toBe(false);
    });

    it('should return false when authentication fails', async () => {
      (NativeBiometric.verifyIdentity as jest.Mock).mockRejectedValue(
        new Error('Authentication failed')
      );

      const result = await biometricService.authenticate('Authenticate');
      expect(result).toBe(false);
    });

    it('should use default message when none provided', async () => {
      (NativeBiometric.verifyIdentity as jest.Mock).mockResolvedValue(undefined);

      await biometricService.authenticate();
      expect(NativeBiometric.verifyIdentity).toHaveBeenCalledWith({
        reason: 'Authenticate to login',
        title: 'Authentication',
        subtitle: '',
        description: '',
      });
    });
  });

  describe('createKeys()', () => {
    it('should set enrollment flag in preferences', async () => {
      (Preferences.set as jest.Mock).mockResolvedValue(undefined);

      const result = await biometricService.createKeys();
      expect(result).toBe(true);
      expect(Preferences.set).toHaveBeenCalledWith({
        key: 'biometric_enrolled',
        value: 'true',
      });
    });

    it('should return false when setting preferences fails', async () => {
      (Preferences.set as jest.Mock).mockRejectedValue(new Error('Storage error'));

      const result = await biometricService.createKeys();
      expect(result).toBe(false);
    });
  });

  describe('deleteKeys()', () => {
    it('should remove enrollment flag from preferences', async () => {
      (Preferences.remove as jest.Mock).mockResolvedValue(undefined);

      await biometricService.deleteKeys();
      expect(Preferences.remove).toHaveBeenCalledWith({
        key: 'biometric_enrolled',
      });
    });

    it('should handle errors gracefully', async () => {
      (Preferences.remove as jest.Mock).mockRejectedValue(new Error('Storage error'));

      // Should not throw
      await expect(biometricService.deleteKeys()).resolves.toBeUndefined();
    });
  });

  describe('biometricKeysExist()', () => {
    it('should return true when enrollment flag is set', async () => {
      (Preferences.get as jest.Mock).mockResolvedValue({ value: 'true' });

      const result = await biometricService.biometricKeysExist();
      expect(result).toBe(true);
    });

    it('should return false when enrollment flag is not set', async () => {
      (Preferences.get as jest.Mock).mockResolvedValue({ value: null });

      const result = await biometricService.biometricKeysExist();
      expect(result).toBe(false);
    });

    it('should return false when enrollment flag has wrong value', async () => {
      (Preferences.get as jest.Mock).mockResolvedValue({ value: 'false' });

      const result = await biometricService.biometricKeysExist();
      expect(result).toBe(false);
    });

    it('should return false when an error occurs', async () => {
      (Preferences.get as jest.Mock).mockRejectedValue(new Error('Storage error'));

      const result = await biometricService.biometricKeysExist();
      expect(result).toBe(false);
    });
  });
});
