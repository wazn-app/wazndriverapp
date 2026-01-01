/**
 * Device ID Utilities
 *
 * Generates and manages unique device identifiers.
 * Uses UUID v4 for guaranteed uniqueness and non-guessability.
 */

import UUID from 'react-native-uuid';

/**
 * Generate a unique device ID
 * Uses UUID v4 for uniqueness and non-guessability
 * @returns string - UUID v4 format (xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx)
 */
export const generateDeviceId = (): string => {
  // Use the v4 method from the UUID module
  return UUID.v4() as string;
};

/**
 * Validate UUID format
 * @param deviceId - Device ID to validate
 * @returns boolean - true if valid UUID v4 format
 */
export const isValidDeviceId = (deviceId: string): boolean => {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return uuidRegex.test(deviceId);
};

/**
 * Format device ID for display (mask middle portion)
 * @param deviceId - Full device ID
 * @returns string - Masked device ID (xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx)
 */
export const maskDeviceId = (deviceId: string): string => {
  if (!isValidDeviceId(deviceId)) {
    return deviceId;
  }

  const parts = deviceId.split('-');
  // Show first 8 and last 4 characters, mask the rest
  return `${parts[0]}-xxxx-xxxx-${parts[4]}`;
};
