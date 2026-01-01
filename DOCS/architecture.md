# Architecture Documentation - WAZND DRIVER

**Project:** WAZND DRIVER Mobile Application
**Architecture Pattern:** Feature-based Modular Architecture with Redux
**Last Updated:** December 27, 2025

---

## Executive Summary

WAZND DRIVER is built using a **feature-based modular architecture** with **Redux Toolkit** for state management. The application follows a **vertical slice approach** where features are built end-to-end (UI + Logic + State + API) rather than separating concerns by layer.

**Core Philosophy:**
- **Offline-First:** SQLite database as source of truth (planned)
- **Feature Modules:** Independent, cohesive feature slices
- **Type Safety:** Strict TypeScript throughout
- **Reusable Components:** Shared UI component library
- **Predictable State:** Redux Toolkit with persistence

---

## Technology Stack

### Frontend Framework
- **React Native 0.83.1** - Cross-platform mobile framework
- **TypeScript 5.8.3** - Type-safe development
- **NativeWind 4.2.1** - Tailwind CSS for React Native

### State Management
- **Redux Toolkit 2.11.2** - State container with simplified Redux
- **Redux Persist 6.0.0** - State persistence across app restarts
- **AsyncStorage 2.2.0** - Storage backend for persistence

### Navigation
- **React Navigation 7.x** - Screen navigation
  - Bottom Tabs Navigator
  - Native Stack Navigator
  - Navigation not yet implemented

### Internationalization
- **i18next 25.7.3** - i18n framework
- **react-i18next 16.5.0** - React bindings
- **Languages Supported:** French (FR), Arabic (AR)
- **RTL Support:** Full right-to-left layout for Arabic

---

## Architecture Pattern

### Feature-Based Modular Architecture

The application is organized around **features** rather than layers. Each feature is a self-contained module with:

```
src/features/featureName/
├── slice/              # Redux state management
│   └── featureSlice.ts
├── screens/            # UI screens
│   ├── Screen1.tsx
│   └── Screen2.tsx
├── components/         # Feature-specific components (optional)
└── types.ts            # Feature-specific types (optional)
```

**Benefits:**
- **Cohesion:** All code for a feature lives together
- **Independence:** Features can be developed in isolation
- **Scalability:** Easy to add/remove features
- **Maintainability:** Clear ownership per feature

---

## Data Flow Architecture

### Unidirectional Data Flow

```
User Interaction
     ↓
Component dispatches Redux Action
     ↓
Redux Reducer updates State
     ↓
State change propagates to Components
     ↓
Component re-renders with new State
```

### Example: Login Flow

```
LoginScreen (user enters email/password)
     ↓
dispatch(loginStart())
     ↓
Auth Reducer: loading = true
     ↓
LoginScreen re-renders with spinner
     ↓
mockAuthService.login() API call
     ↓
dispatch(loginSuccess(response)) OR loginFailure(error)
     ↓
Auth Reducer: user = data, isAuthenticated = true, loading = false
     ↓
Navigation triggers based on auth state
```

---

## State Management Architecture

### Redux Store Structure

**Store Configuration:** `src/app/store/store.ts`

```typescript
const rootReducer = combineReducers({
  auth: authReducer,        // ✅ Implemented
  // cash: cashReducer,     // 🚧 Planned
  // delivery: deliveryReducer,  // 🚧 Planned
  // preTrip: preTripReducer,    // 🚧 Planned
  // route: routeReducer,        // 🚧 Planned
  // settlement: settlementReducer,  // 🚧 Planned
  // profile: profileReducer,    // 🚧 Planned
  // offline: offlineReducer,    // 🚧 Planned
});
```

### Persistence Strategy

**Redux Persist Configuration:**
- **Storage Backend:** AsyncStorage
- **Persisted Key:** `root`
- **Whitelisted Slices:** `auth` (authentication state persists across app restarts)
- **Blacklisted Slices:** All other slices (cleared on restart)

**Persisted State Example:**
```typescript
{
  auth: {
    user: { id, name, email, role },
    token: "jwt-token",
    isAuthenticated: true,
    deviceRegistered: true,
    biometricEnabled: false,
    deviceId: "unique-device-id"
  }
}
```

---

## Component Architecture

### Component Hierarchy (Planned)

```
App (Redux Provider + PersistGate)
├── RootNavigator (Context-based navigation)
│   ├── AuthStack (When not authenticated)
│   │   ├── SplashScreen
│   │   ├── LoginScreen
│   │   ├── DeviceRegistrationScreen
│   │   └── BiometricSetupScreen
│   └── MainTabNavigator (When authenticated)
│       ├── PreTripTab
│       ├── RouteTab
│       ├── DeliveryTab
│       ├── CashTab
│       └── ProfileTab
```

**Status:** ⚠️ Navigation structure not yet implemented

### Component Categories

#### 1. Screen Components
Location: `src/features/*/screens/`
Purpose: Full-screen views with business logic
Example: `LoginScreen`, `SplashScreen`

#### 2. UI Components (Planned)
Location: `src/components/ui/`
Purpose: Reusable UI elements
Examples: `Button`, `Input`, `Card`, `Modal`

#### 3. Layout Components (Planned)
Location: `src/components/layout/`
Purpose: Structural wrappers
Examples: `ScreenContainer`, `SafeAreaWrapper`

---

## Service Layer Architecture

### API Service Layer

**Current Implementation:** Mock services
**Location:** `src/services/api/`

**Implemented Services:**
- `mockAuth.ts` - Authentication (login, logout)
- `mockDevice.ts` - Device registration

**Planned Services:**
- Real API client with axios
- Request/response interceptors
- JWT token management
- Error handling

### Database Service Layer (Planned)

**Location:** `src/services/database/`

**Purpose:** SQLite CRUD operations

**Planned Tables:**
- `deliveries` - Delivery records
- `sync_queue` - Background sync queue
- `settlements` - Financial transactions

### Sync Service Layer (Planned)

**Location:** `src/services/sync/`

**Purpose:** Background sync worker

**Responsibilities:**
- Queue API requests when offline
- Retry failed requests
- Conflict resolution
- Connectivity monitoring

---

## Internationalization Architecture

### i18n Configuration

**Location:** `src/services/i18n.ts`

**Features:**
- **Language Detector:** Async language detection from AsyncStorage
- **RTL Support:** Automatic layout direction for Arabic
- **Fallback Language:** French (fr)
- **Namespaces:** `common` (extensible)

**Supported Languages:**
- **French (fr):** `src/assets/locales/fr/common.json`
- **Arabic (ar):** `src/assets/locales/ar/common.json` with RTL

**Usage in Components:**
```typescript
import { useTranslation } from 'react-i18next';

const { t } = useTranslation();
<Text>{t('auth.login.title')}</Text>
```

---

## Styling Architecture

### NativeWind (Tailwind CSS)

**Configuration:** `tailwind.config.js`
**Babel Integration:** `babel.config.js`

**Design System (Planned):**
```typescript
// Colors
primary: "#006132" (Green)
surface-light, surface-dark
background-light, background-dark

// Typography
text-xs, text-sm, text-base, text-lg, text-xl
font-normal, font-medium, font-bold

// Spacing
p-4 (16px), p-6 (24px), m-2 (8px)
```

**Styling Conventions:**
- Use utility classes via `className` prop
- Platform-specific styling with conditional logic
- Dark mode support via `dark:` prefix

---

## Security Architecture

### Authentication Strategy

**Current State:** Mock authentication
**Planned Implementation:**

1. **JWT Token Management:**
   - Access token stored in Redux Persist
   - Token refresh mechanism
   - Automatic logout on expiry

2. **Biometric Authentication:**
   - Face ID / Touch ID integration
   - Fallback to password
   - Secure credential storage

3. **Device Registration:**
   - Unique device ID binding
   - One-time registration flow
   - Server-side device validation

---

## Offline Architecture (Planned)

### Offline-First Strategy

**Database:** SQLite with `react-native-sqlite-storage`

**Data Flow:**
```
User Action
     ↓
Write to SQLite (immediate)
     ↓
Queue API request
     ↓
Background Sync Worker
     ↓
If Online: Execute request
     ↓
If Offline: Keep in queue
     ↓
Retry when connection restored
```

**Sync Queue:**
- Outgoing API requests queued locally
- Request deduplication
- Retry with exponential backoff
- Conflict resolution strategy

---

## Deployment Architecture

### Build Configuration

**Android:**
- Gradle-based build
- Minified release builds
- ProGuard rules (if needed)

**iOS:**
- Xcode build system
- Archive & release workflow
- App Store distribution

### Environment Configuration

**Planned:**
- `.env` files for environment variables
- Development/Staging/Production builds
- API endpoint configuration
- Feature flags

---

## Performance Optimization Strategies

### Planned Optimizations

1. **Code Splitting:**
   - Lazy loading of feature screens
   - Navigation-based code splitting

2. **Image Optimization:**
   - WebP format support
   - Lazy loading images
   - Image caching strategy

3. **State Optimization:**
   - Memoized selectors via `reselect`
   - Component memoization with `React.memo`
   - Avoiding unnecessary re-renders

4. **Bundle Size:**
   - Tree shaking
   - Unused code elimination
   - Dynamic imports

---

## Testing Architecture (Planned)

### Testing Strategy

1. **Unit Tests:**
   - Redux slice testing
   - Service layer testing
   - Utility function testing

2. **Integration Tests:**
   - Screen component testing
   - Navigation flow testing

3. **E2E Tests:**
   - Critical user flows
   - Offline/online scenarios

**Testing Framework:** Jest (configured in package.json)

---

## Monitoring & Analytics (Planned)

### Planned Integration

- **Crash Reporting:** Sentry or Crashlytics
- **Analytics:** User behavior tracking
- **Performance Monitoring:** App performance metrics
- **Error Tracking:** JavaScript error monitoring

---

## Migration Strategy (Future)

### State to Database Migration

**Planned Phase 2:**
1. Migrate auth state to SQLite
2. Add sync queue for offline API calls
3. Implement background sync worker
4. Add connectivity monitoring

**Database Schema Migration:**
- Versioned migrations
- Rollback capability
- Data integrity checks

---

## Technology Decisions

### Why React Native?
- Cross-platform (iOS + Android)
- Large community support
- JavaScript/TypeScript development
- Hot reload for faster development

### Why Redux Toolkit?
- Simplified Redux boilerplate
- Built-in Immer for immutable updates
- Excellent TypeScript support
- Redux Persist integration

### Why NativeWind?
- Tailwind CSS familiarity
- Utility-first approach
- Smaller bundle size than StyleSheet
- Better consistency across app

### Why i18next?
- Industry standard for i18n
- React integration
- Namespace support
- RTL support built-in

---

## Architecture Evolution

### Current State: Phase 0-1
- ✅ Scaffolding complete
- ✅ Auth feature implemented
- ⚠️ Navigation pending

### Next Phases:
- **Phase 2:** Offline database layer
- **Phase 3:** Pre-trip features
- **Phase 4-6:** Core delivery features

---

**Generated by:** BMad Document Project Workflow
**Last Updated:** 2025-12-27
