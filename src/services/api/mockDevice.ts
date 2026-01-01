/**
 * Mock Device API Service
 *
 * Simulates device registration API calls for development/testing.
 * In production, this would be replaced with actual API calls using fetch/axios.
 */

/**
 * Device registration status
 */
export enum DeviceRegistrationStatus {
  REGISTERED = 'REGISTERED',
  NOT_REGISTERED = 'NOT_REGISTERED',
  PENDING = 'PENDING',
}

/**
 * Device registration response interface
 */
export interface IDeviceRegistrationResponse {
  success: boolean;
  status: DeviceRegistrationStatus;
  message: string;
  timestamp: string;
}

/**
 * Device status response interface
 */
export interface IDeviceStatusResponse {
  registered: boolean;
  deviceId: string | null;
  driverId: string | null;
  registeredAt: string | null;
  lastSync: string | null;
}

/**
 * Mock device service for development/testing
 */
export const mockDeviceService = {
  /**
   * Register a device for a driver
   * In production, this would call the actual device registration API
   *
   * @param deviceId - Unique device identifier (UUID)
   * @param driverId - Driver ID from authentication
   * @returns Promise<IDeviceRegistrationResponse> - Registration result
   */
  registerDevice: async (
    deviceId: string,
    driverId: string
  ): Promise<IDeviceRegistrationResponse> => {
    // Simulate API delay
    await new Promise<void>((resolve) => setTimeout(resolve, 1500));

    console.log(`[Mock] Device registration request:`, {
      deviceId,
      driverId,
      timestamp: new Date().toISOString(),
    });

    // Simulate success (always succeeds in mock mode)
    return {
      success: true,
      status: DeviceRegistrationStatus.REGISTERED,
      message: 'Device registered successfully',
      timestamp: new Date().toISOString(),
    };
  },

  /**
   * Check device registration status
   * In production, this would query the device status endpoint
   *
   * @param deviceId - Unique device identifier (UUID)
   * @returns Promise<IDeviceStatusResponse> - Current device status
   */
  checkDeviceStatus: async (
    deviceId: string
  ): Promise<IDeviceStatusResponse> => {
    // Simulate API delay
    await new Promise<void>((resolve) => setTimeout(resolve, 800));

    console.log(`[Mock] Device status check: ${deviceId}`);

    // In mock mode, return not registered (first-time registration flow)
    return {
      registered: false,
      deviceId: null,
      driverId: null,
      registeredAt: null,
      lastSync: null,
    };
  },

  /**
   * Unregister a device (for logout/testing)
   * In production, this would call the device unregistration API
   *
   * @param deviceId - Unique device identifier (UUID)
   * @returns Promise<boolean> - true if successful
   */
  unregisterDevice: async (deviceId: string): Promise<boolean> => {
    // Simulate API delay
    await new Promise<void>((resolve) => setTimeout(resolve, 1000));

    console.log(`[Mock] Device unregistered: ${deviceId}`);

    return true;
  },
};
