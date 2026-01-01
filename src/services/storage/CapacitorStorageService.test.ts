/**
 * CapacitorStorageService Unit Tests
 *
 * Tests the Redux Persist compatible storage wrapper for Capacitor Preferences.
 * This is critical infrastructure for the app's state persistence.
 */

import { Preferences } from '@capacitor/preferences';
import { capacitorStorage, clearStorage, getAllKeys, hasKey } from './CapacitorStorageService';

// Mock @capacitor/preferences
jest.mock('@capacitor/preferences');

describe('CapacitorStorageService', () => {

  beforeEach(() => {
    // Clear all mocks before each test
    jest.clearAllMocks();
  });

  describe('capacitorStorage.getItem', () => {
    it('should return value when key exists', async () => {
      const mockValue = 'test-value';
      (Preferences.get as jest.Mock).mockResolvedValue({ value: mockValue });

      const result = await capacitorStorage.getItem('test-key');

      expect(Preferences.get).toHaveBeenCalledWith({ key: 'test-key' });
      expect(result).toBe(mockValue);
    });

    it('should return null when key does not exist', async () => {
      (Preferences.get as jest.Mock).mockResolvedValue({ value: null });

      const result = await capacitorStorage.getItem('non-existent-key');

      expect(result).toBeNull();
    });

    it('should handle errors gracefully and return null', async () => {
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
      (Preferences.get as jest.Mock).mockRejectedValue(new Error('Storage error'));

      const result = await capacitorStorage.getItem('test-key');

      expect(result).toBeNull();
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        '[CapacitorStorage] Error getting key "test-key":',
        expect.any(Error)
      );
      consoleErrorSpy.mockRestore();
    });
  });

  describe('capacitorStorage.setItem', () => {
    it('should set value successfully', async () => {
      (Preferences.set as jest.Mock).mockResolvedValue(undefined);

      await expect(capacitorStorage.setItem('test-key', 'test-value')).resolves.not.toThrow();

      expect(Preferences.set).toHaveBeenCalledWith({
        key: 'test-key',
        value: 'test-value',
      });
    });

    it('should throw error when set fails', async () => {
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
      const testError = new Error('Storage error');
      (Preferences.set as jest.Mock).mockRejectedValue(testError);

      await expect(capacitorStorage.setItem('test-key', 'test-value')).rejects.toThrow(testError);

      expect(consoleErrorSpy).toHaveBeenCalledWith(
        '[CapacitorStorage] Error setting key "test-key":',
        testError
      );
      consoleErrorSpy.mockRestore();
    });
  });

  describe('capacitorStorage.removeItem', () => {
    it('should remove value successfully', async () => {
      (Preferences.remove as jest.Mock).mockResolvedValue(undefined);

      await expect(capacitorStorage.removeItem('test-key')).resolves.not.toThrow();

      expect(Preferences.remove).toHaveBeenCalledWith({ key: 'test-key' });
    });

    it('should throw error when remove fails', async () => {
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
      const testError = new Error('Storage error');
      (Preferences.remove as jest.Mock).mockRejectedValue(testError);

      await expect(capacitorStorage.removeItem('test-key')).rejects.toThrow(testError);

      expect(consoleErrorSpy).toHaveBeenCalledWith(
        '[CapacitorStorage] Error removing key "test-key":',
        testError
      );
      consoleErrorSpy.mockRestore();
    });
  });

  describe('clearStorage helper', () => {
    it('should clear all storage', async () => {
      (Preferences.clear as jest.Mock).mockResolvedValue(undefined);

      await expect(clearStorage()).resolves.not.toThrow();

      expect(Preferences.clear).toHaveBeenCalled();
    });

    it('should handle errors during clear', async () => {
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
      const testError = new Error('Clear error');
      (Preferences.clear as jest.Mock).mockRejectedValue(testError);

      await expect(clearStorage()).rejects.toThrow(testError);

      expect(consoleErrorSpy).toHaveBeenCalledWith(
        '[CapacitorStorage] Error clearing storage:',
        testError
      );
      consoleErrorSpy.mockRestore();
    });
  });

  describe('getAllKeys helper', () => {
    it('should return array of keys', async () => {
      const mockKeys = ['key1', 'key2', 'key3'];
      (Preferences.keys as jest.Mock).mockResolvedValue({ keys: mockKeys });

      const result = await getAllKeys();

      expect(result).toEqual(mockKeys);
    });

    it('should return empty array on error', async () => {
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
      (Preferences.keys as jest.Mock).mockRejectedValue(new Error('Keys error'));

      const result = await getAllKeys();

      expect(result).toEqual([]);
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        '[CapacitorStorage] Error getting keys:',
        expect.any(Error)
      );
      consoleErrorSpy.mockRestore();
    });
  });

  describe('hasKey helper', () => {
    it('should return true when key exists with value', async () => {
      (Preferences.get as jest.Mock).mockResolvedValue({ value: 'some-value' });

      const result = await hasKey('test-key');

      expect(result).toBe(true);
    });

    it('should return false when key does not exist', async () => {
      (Preferences.get as jest.Mock).mockResolvedValue({ value: null });

      const result = await hasKey('test-key');

      expect(result).toBe(false);
    });

    it('should return false on error', async () => {
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
      (Preferences.get as jest.Mock).mockRejectedValue(new Error('Get error'));

      const result = await hasKey('test-key');

      expect(result).toBe(false);
      consoleErrorSpy.mockRestore();
    });
  });

  describe('Redux Persist compatibility', () => {
    it('should implement Redux Persist storage interface', () => {
      // Verify the interface matches Redux Persist expectations
      expect(typeof capacitorStorage.getItem).toBe('function');
      expect(typeof capacitorStorage.setItem).toBe('function');
      expect(typeof capacitorStorage.removeItem).toBe('function');
    });

    it('should handle serializable data for Redux Persist', async () => {
      const mockState = JSON.stringify({ auth: { user: 'test', token: 'abc123' } });
      (Preferences.set as jest.Mock).mockResolvedValue(undefined);
      (Preferences.get as jest.Mock).mockResolvedValue({ value: mockState });

      // Test set (Redux Persist serializes state to string)
      await capacitorStorage.setItem('persist:root', mockState);
      expect(Preferences.set).toHaveBeenCalledWith({
        key: 'persist:root',
        value: mockState,
      });

      // Test get (Redux Persist deserializes string to state)
      const result = await capacitorStorage.getItem('persist:root');
      expect(result).toBe(mockState);
    });
  });
});
