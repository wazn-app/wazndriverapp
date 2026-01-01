import { ILoginResponse, IUser } from '@/features/auth/slice/authSlice';

// Mock User Data
const MOCK_USER: IUser = {
  id: 'driver-001',
  name: 'Ahmed Driver',
  email: 'driver@wazn.com',
  role: 'driver',
  photoUrl: 'https://i.pravatar.cc/150?u=driver-001',
};

// Mock Auth Service
export const mockAuthService = {
  /**
   * Login with email and password
   */
  login: async (email: string, password?: string): Promise<ILoginResponse> => {
    // Simulate API delay
    await new Promise<void>((resolve) => setTimeout(resolve, 1500));

    // Basic Validation
    if (email.toLowerCase() === 'driver@wazn.com' && password === 'password123') {
      return {
        token: 'mock-jwt-token-xyz-123',
        user: MOCK_USER,
        expiresAt: Date.now() + 24 * 60 * 60 * 1000, // 24 hours
      };
    }

    // Simulate Error
    throw new Error('Invalid credentials');
  },

  /**
   * Login with biometric authentication
   * In production, this would verify a biometric signature with the backend
   */
  loginWithBiometric: async (): Promise<ILoginResponse> => {
    // Simulate API delay
    await new Promise<void>((resolve) => setTimeout(resolve, 1000));

    // For mock purposes, always return success
    // In production, this would verify biometric signature from BiometricService
    return {
      token: 'mock-jwt-token-biometric-' + Date.now(),
      user: MOCK_USER,
      expiresAt: Date.now() + 24 * 60 * 60 * 1000, // 24 hours
    };
  },

  /**
   * Logout
   */
  logout: async (): Promise<void> => {
    await new Promise<void>((resolve) => setTimeout(resolve, 500));
  },
};