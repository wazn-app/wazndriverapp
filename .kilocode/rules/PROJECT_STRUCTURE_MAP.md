# PROJECT_STRUCTURE_MAP.md

# 02. Project Structure & Prototype Map

**Project:** WAZN Driver App  
**Strategy:** Feature-Based Architecture (Vertical Slicing)

This document maps the **High-Level PRD Modules** and **Existing HTML Prototypes** to the new **React Native Project Structure**. Use this as the definitive guide for where to place code.

---

## 1. High-Level Directory Structure (`src/`)

We will use a **Feature-Based** structure. Instead of grouping files by type (all screens together, all components together), we group them by **Feature Domain** (e.g., Auth, Delivery, Cash). This makes the codebase scalable and aligns perfectly with the PRD modules.

```text
src/
├── app/                  # Application Entry & Configuration
│   ├── navigation/       # Root, AuthStack, MainTabNavigator
│   └── store/            # Redux Store Configuration
├── assets/               # Static Assets (Images, Fonts, Locales)
├── components/           # SHARED UI Components (Atoms/Molecules)
│   ├── ui/               # Generic UI (Buttons, Cards, Inputs) - matches 00_Core_Components
│   └── layout/           # ScreenWrappers, SafeAreas
├── features/             # Business Logic Modules (The PRD "DR-X" Modules)
│   ├── auth/             # DR-0 (Login, Onboarding)
│   ├── preTrip/          # DR-1 (Scanning, Route Start)
│   ├── route/            # DR-2 (Route List, Map)
│   ├── delivery/         # DR-3 (POD, Delivery Execution)
│   ├── cash/             # DR-4 (Ledger, Calculator)
│   ├── settlement/       # DR-5 (QR, Signatures)
│   ├── profile/          # DR-6 (Settings, Support)
│   └── offline/          # DR-7 (Sync Queue, Error States)
├── hooks/                # Global Custom Hooks (useTheme, useDebounce)
├── services/             # Core Services
│   ├── api/              # API Client & Endpoints
│   ├── database/         # SQLite Database Manager
│   ├── device/           # Hardware Wrappers (Camera, Location, Biometrics)
│   └── sync/             # Background Sync Logic
├── theme/                # Design Tokens (Colors, Typography)
└── utils/                # Helpers, Formatters, Constants
```

---

## 2. Feature Module Structure

Inside each `features/` directory (e.g., `features/delivery/`), follow this strict structure:

```text
features/delivery/
├── components/           # Components specific ONLY to this feature (e.g., SignaturePad)
├── screens/              # Screen components (e.g., DeliveryAttemptScreen)
├── slice/                # Redux Slice (state, reducers, selectors)
├── types/                # TypeScript Interfaces for this feature
└── index.ts              # Public API (exports for other features)
```

---

## 3. Prototype to React Native Mapping

This table maps the existing **HTML Prototype Folders** to the new **React Native Destinations**.

### Shared / Core Components
**Source:** `00_Core_Components/`  
**Destination:** `src/components/ui/` or `src/features/offline/`

| Prototype Path | Component Name | Destination Path | Notes |
| :--- | :--- | :--- | :--- |
| `00_Core_Components/notifications/` | `ToastNotification` | `src/components/ui/Toast.tsx` | Global toast provider |
| `00_Core_Components/camera/` | `CameraView` | `src/components/ui/CameraView.tsx` | Shared wrapper for vision-camera |
| `00_Core_Components/scanner/` | `QRScanner` | `src/components/ui/QRScanner.tsx` | |
| `00_Core_Components/offline_state/` | `OfflineBanner` | `src/features/offline/components/OfflineBanner.tsx` | Specific to offline logic |
| `00_Core_Components/sync/` | `SyncIndicator` | `src/features/offline/components/SyncIndicator.tsx` | |

### Module DR-0: Auth & Onboarding
**Source:** `01_Launch/`  
**Destination:** `src/features/auth/`

| Screen ID | Prototype Path | New Screen Component |
| :--- | :--- | :--- |
| **DR-00** | `01_Launch/01_splash/` | `src/features/auth/screens/SplashScreen.tsx` |
| **DR-01** | `01_Launch/03_login/` | `src/features/auth/screens/LoginScreen.tsx` |
| **DR-02** | `01_Launch/06_biometric_setup/` | `src/features/auth/screens/BiometricSetupScreen.tsx` |
| **DR-03** | `01_Launch/05_device_setup/` | `src/features/auth/screens/DeviceRegistrationScreen.tsx` |
| **DR-04** | `01_Launch/02_onboarding_tour/` | `src/features/auth/screens/OnboardingScreen.tsx` |
| **DR-05** | `01_Launch/04_forgot_password/` | `src/features/auth/screens/ForgotPasswordScreen.tsx` |

### Module DR-1: Pre-Trip & Route Start
**Source:** `02_Pre_Shift/`  
**Destination:** `src/features/preTrip/`

| Screen ID | Prototype Path | New Screen Component |
| :--- | :--- | :--- |
| **DR-10** | `02_Pre_Shift/05_vehicle_inspection/`* | `src/features/preTrip/screens/PreTripCheckScreen.tsx` |
| **DR-11** | `03_Route_Management/03_search/`* | `src/features/preTrip/screens/PackageScanScreen.tsx` |
| **DR-12** | (New / Derived) | `src/features/preTrip/screens/MissingPackageReportScreen.tsx` |
| **DR-13** | `03_Route_Management/02_route_summary/` | `src/features/preTrip/screens/RouteSummaryScreen.tsx` |

*(Note: `vehicle_inspection` in prototype maps closely to the package validation list UI in PRD context. `search` prototype contains the scanning logic).*

### Module DR-2: Navigation & Delivery (Route)
**Source:** `03_Route_Management/`  
**Destination:** `src/features/route/`

| Screen ID | Prototype Path | New Screen Component |
| :--- | :--- | :--- |
| **DR-20** | `03_Route_Management/01_task_list/` | `src/features/route/screens/RouteListScreen.tsx` |
| **DR-21** | `03_Route_Management/navigation/` | `src/features/route/screens/NavigationScreen.tsx` |
| **DR-22** | `04_Delivery_Execution/01_Arrival/task_details/` | `src/features/route/screens/DeliveryDetailsScreen.tsx` |

### Module DR-3: Proof of Delivery (Execution)
**Source:** `04_Delivery_Execution/`  
**Destination:** `src/features/delivery/`

| Screen ID | Prototype Path | New Screen Component |
| :--- | :--- | :--- |
| **DR-30** | (Stepper Container) | `src/features/delivery/screens/DeliveryFlowContainer.tsx` |
| **DR-31** | `04_Delivery_Execution/02_Verification/` | `src/features/delivery/screens/CustomerVerificationScreen.tsx` |
| **DR-32** | `04_Delivery_Execution/04_Proof/photo_capture/` | `src/features/delivery/screens/ProofCaptureScreen.tsx` |
| **DR-32A**| `04_Delivery_Execution/04_Proof/signature/` | `src/features/delivery/components/SignaturePad.tsx` |
| **DR-33** | `04_Delivery_Execution/05_Exceptions/` | `src/features/delivery/screens/FailedDeliveryScreen.tsx` |
| **DR-34** | `04_Delivery_Execution/03_Payment/` | `src/features/delivery/screens/PaymentCollectionScreen.tsx` |
| **DR-35** | `04_Delivery_Execution/04_Proof/success/` | `src/features/delivery/screens/DeliverySuccessScreen.tsx` |

### Module DR-4: Cash Management
**Source:** `06_Post_Shift/02_finance/` (and shared components)  
**Destination:** `src/features/cash/`

| Screen ID | Prototype Path | New Screen Component |
| :--- | :--- | :--- |
| **DR-40** | `06_Post_Shift/02_finance/ledger/` | `src/features/cash/screens/CashLedgerScreen.tsx` |
| **DR-41** | `06_Post_Shift/02_finance/denominations/` | `src/features/cash/screens/DenominationScreen.tsx` |
| **DR-42** | `06_Post_Shift/02_finance/change_calc/` | `src/features/cash/screens/ChangeCalculatorScreen.tsx` |

### Module DR-5: End-of-Shift & Settlement
**Source:** `06_Post_Shift/`  
**Destination:** `src/features/settlement/`

| Screen ID | Prototype Path | New Screen Component |
| :--- | :--- | :--- |
| **DR-50** | `06_Post_Shift/01_returns/navigate_depot/` | `src/features/settlement/screens/ReturnToDepotScreen.tsx` |
| **DR-51** | `06_Post_Shift/02_finance/handover/` | `src/features/settlement/screens/SettlementQRScreen.tsx` |
| **DR-52** | (New / Derived) | `src/features/settlement/screens/SettlementProgressScreen.tsx` |
| **DR-53** | `04_Delivery_Execution/04_Proof/signature/` | `src/features/settlement/screens/SettlementSignatureScreen.tsx` |

### Module DR-6: Profile & Support
**Source:** `07_Account_and_Support/` (implied, or `01_Launch/logout/`)  
**Destination:** `src/features/profile/`

| Screen ID | Prototype Path | New Screen Component |
| :--- | :--- | :--- |
| **DR-60** | `02_Pre_Shift/01_dashboard_start/`* | `src/features/profile/screens/ProfileScreen.tsx` |
| **DR-61** | (Settings) | `src/features/profile/screens/SettingsScreen.tsx` |
| **DR-62** | (Performance) | `src/features/profile/screens/PerformanceScreen.tsx` |
| **DR-63** | (Help) | `src/features/profile/screens/HelpScreen.tsx` |

*(Note: `dashboard_start` in prototype often acts as the "Home" state when no route is active, fitting the Profile/Home definition).*

---

## 4. Navigation Architecture

**`src/app/navigation/RootNavigator.tsx`**
*   **Switch/Stack:**
    *   If `!token`: `AuthStack`
    *   If `token`: `MainNavigator`

**`src/app/navigation/MainNavigator.tsx`**
*   **Tab Navigator:**
    1.  **Route** (`RouteStack`) - Icon: Map
    2.  **Cash** (`CashStack`) - Icon: Wallet
    3.  **Profile** (`ProfileStack`) - Icon: User

**`src/app/navigation/stacks/DeliveryStack.tsx`**
*   This is a **Full-Screen Modal Stack** that sits on top of the Tabs.
*   Triggered when "Start Delivery" is pressed.
*   Contains: `DeliveryAttempt` -> `Verification` -> `Proof` -> `Payment` -> `Success`.
*   Prevents tab switching during critical delivery workflow.