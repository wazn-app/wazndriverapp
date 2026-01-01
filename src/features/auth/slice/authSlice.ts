import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface IUser {
  id: string;
  name: string;
  email: string;
  role: 'driver';
  photoUrl?: string;
}

export interface ILoginRequest {
  email: string;
  password?: string;
  biometricSignature?: string;
}

export interface ILoginResponse {
  token: string;
  user: IUser;
  expiresAt: number;
}

export interface IAuthState {
  user: IUser | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  deviceRegistered: boolean;
  biometricEnabled: boolean;
  deviceId: string | null;
}

const initialState: IAuthState = {
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,
  deviceRegistered: false, // Default to false, set to true after DR-03
  biometricEnabled: false,
  deviceId: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    loginStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    loginSuccess: (state, action: PayloadAction<ILoginResponse>) => {
      state.isLoading = false;
      state.isAuthenticated = true;
      state.user = action.payload.user;
      state.token = action.payload.token;
      state.error = null;
    },
    loginFailure: (state, action: PayloadAction<string>) => {
      state.isLoading = false;
      state.isAuthenticated = false;
      state.user = null;
      state.token = null;
      state.error = action.payload;
    },
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      state.error = null;
      // Note: We deliberately do NOT clear deviceRegistered or biometricEnabled on logout
      // as those are device-specific, not session-specific.
    },
    setDeviceRegistered: (state, action: PayloadAction<{ registered: boolean; deviceId: string }>) => {
      state.deviceRegistered = action.payload.registered;
      state.deviceId = action.payload.deviceId;
    },
    setBiometricEnabled: (state, action: PayloadAction<boolean>) => {
      state.biometricEnabled = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
});

export const {
  loginStart,
  loginSuccess,
  loginFailure,
  logout,
  setDeviceRegistered,
  setBiometricEnabled,
  clearError,
} = authSlice.actions;

export default authSlice.reducer;

// Selectors
import { RootState } from '@/core/store/store';

export const selectCurrentUser = (state: RootState) => state.auth.user;
export const selectIsAuthenticated = (state: RootState) => state.auth.isAuthenticated;
export const selectAuthLoading = (state: RootState) => state.auth.isLoading;
export const selectAuthError = (state: RootState) => state.auth.error;
export const selectDeviceRegistered = (state: RootState) => state.auth.deviceRegistered;
export const selectBiometricEnabled = (state: RootState) => state.auth.biometricEnabled;
export const selectDeviceId = (state: RootState) => state.auth.deviceId;