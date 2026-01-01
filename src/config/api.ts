/**
 * API Configuration
 *
 * Central configuration for API endpoints and settings.
 * Environment-specific URLs can be configured here.
 *
 * @reference Story 2.4: Sync Queue Worker - Code Review Fix
 */

/**
 * API Environment Configuration
 */
export interface ApiConfig {
  /** Control Tower API base URL */
  controlTowerBaseUrl: string;
  /** API version */
  apiVersion: string;
  /** Request timeout in milliseconds */
  timeout: number;
}

/**
 * Get API config based on environment
 *
 * In development, uses a mock/staging server.
 * In production, uses the actual Control Tower API.
 *
 * TODO: Integrate with react-native-config or similar for env-based config
 */
function getApiConfig(): ApiConfig {
  // Check if we're in development or production
  const isDev = __DEV__;

  if (isDev) {
    return {
      controlTowerBaseUrl: 'https://api-dev.controltower.waznd.com/v1',
      apiVersion: 'v1',
      timeout: 10000,
    };
  }

  // Production
  return {
    controlTowerBaseUrl: 'https://api.controltower.waznd.com/v1',
    apiVersion: 'v1',
    timeout: 10000,
  };
}

/**
 * Exported API configuration
 */
export const apiConfig = getApiConfig();

/**
 * Helper to get full API URL for an endpoint
 *
 * @param endpoint - API endpoint path (e.g., '/deliveries/123')
 * @returns Full URL including base URL
 */
export function getApiUrl(endpoint: string): string {
  // Remove leading slash from endpoint if present to avoid double slashes
  const cleanEndpoint = endpoint.startsWith('/') ? endpoint.slice(1) : endpoint;
  return `${apiConfig.controlTowerBaseUrl}/${cleanEndpoint}`;
}

export default apiConfig;
