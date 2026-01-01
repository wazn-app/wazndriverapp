## 2. Screen Implementation Guide

### DR-00: Splash Screen
**Logic:**
1.  On mount, read `token` from SecureStorage.
2.  If token exists: validate with backend (or check expiry).
    *   If valid: Navigate to `MainTab`.
    *   If invalid: Navigate to `LoginScreen`.
3.  If no token: Navigate to `LoginScreen`.

### DR-01: Login Screen
**UI Components:**
*   `Logo`: Centered, scalable.
*   `Input`: Floating label, validation (Email/Phone).
*   `PasswordInput`: With eye toggle.
*   `PrimaryButton`: "Log In".
*   `BiometricButton`: "Use FaceID" (Visible only if `isBiometricEnabled` is true).

**Logic:**
*   Dispatch `login(email, password)`.
*   Handle 401 (Invalid Creds).
*   Handle 403 (Device Not Registered) -> Redirect to `DeviceRegistrationScreen`.

### DR-03: Device Registration
**Context:** One-driver-one-device policy.
**UI:**
*   Display detected Device Name / Model (`react-native-device-info`).
*   Warning: "Registering this device will deactivate your previous device."
**Logic:**
*   Call `POST /api/device/register` with `deviceId`.
*   On success: Update `isDeviceRegistered = true`.

### DR-02: Biometric Setup
**Tools:** `react-native-biometrics`.
**Logic:**
*   Check hardware availability (`rnBiometrics.isSensorAvailable()`).
*   Prompt user to enroll.
*   Create cryptographic key pair.
*   Send Public Key to backend (for signature verification).