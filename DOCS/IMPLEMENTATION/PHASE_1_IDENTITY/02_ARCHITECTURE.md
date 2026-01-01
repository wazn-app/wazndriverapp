## 1. Feature Slices

### Slice 1.1: Authentication State (Redux)
**Location:** `src/features/auth/slice/authSlice.ts`

**State Shape:**
```typescript
interface AuthState {
  token: string | null;
  refreshToken: string | null;
  user: UserProfile | null;
  isDeviceRegistered: boolean;
  isBiometricEnabled: boolean;
  status: 'idle' | 'loading' | 'failed';
  error: string | null;
}
```

**Actions:**
*   `login(credentials)`: Thunk to call API.
*   `logout()`: Clear state & tokens.
*   `refreshToken()`: Automatic token rotation.
*   `checkDeviceStatus()`: Verify `deviceId` against backend.

### Slice 1.2: Secure Storage Service
**Location:** `src/services/storage/SecureStorage.ts`

**Tools:** `react-native-encrypted-storage` (preferred over AsyncStorage for tokens).

**Methods:**
*   `saveToken(token: string)`
*   `getToken()`
*   `clearToken()`
*   `saveBiometricKey(key: string)`