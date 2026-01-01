---
stepsCompleted: [1, 2, 3, 4, 5, 6, 7, 8]
inputDocuments:
  - '_bmad-output/planning-artifacts/prd.md'
  - 'docs/architecture.md'
  - 'docs/index.md'
workflowType: 'architecture'
project_name: 'WAZND DRIVER'
user_name: 'Souhaillahta'
date: '2025-12-27'
---

# Architecture Decision Document

_This document builds collaboratively through step-by-step discovery. Sections are appended as we work through each architectural decision together._

---

## Project Context Analysis

### Requirements Overview

**Functional Requirements:**

Your PRD defines **52 functional requirements** organized into **8 capability areas** that drive architectural decisions:

**1. Authentication & Security (6 FRs):**
- Email/password authentication, biometric auth (Face ID/Touch ID), device binding, persistent sessions, logout
- **Architectural Implication:** Redux state management with persistence, biometric integration, device-specific security

**2. Route Management (6 FRs):**
- Route download from Control Tower, delivery list view, optimized sequencing, navigation integration (Google Maps/Waze)
- **Architectural Implication:** API integration for route data, navigation deep-linking, real-time GPS tracking

**3. Pre-Shift Workflow (4 FRs):**
- Pre-trip checklist, QR code scanning, inventory validation
- **Architectural Implication:** Camera integration, QR scanning library, inventory validation logic

**4. Delivery Execution (8 FRs):**
- Multi-step status workflow, GPS capture, photos, signatures, offline save, exception reporting, audit trail
- **Architectural Implication:** State machine for delivery workflow, camera + GPS + signature capture, offline-first data storage

**5. Financial Management (6 FRs):**
- Real-time cash ledger, automatic calculation, change calculator, settlement QR generation
- **Architectural Implication:** Calculation engine, QR generation, warehouse app integration

**6. Offline-First Data Management (7 FRs):**
- Local storage as source of truth, connectivity detection, API queue, auto-sync, conflict resolution
- **Architectural Implication:** SQLite database, sync worker, conflict resolution strategy, connectivity monitoring

**7. Communication & Notifications (5 FRs):**
- Route assignments, issue alerts, settlement confirmations, connectivity status
- **Architectural Implication:** Push notification integration (APNs/FCM), notification payload handling

**8. User Settings & Preferences (5 FRs):**
- Profile dashboard, language toggle (FR/AR RTL), appearance settings, delivery history
- **Architectural Implication:** i18n with RTL support, theme management, user preference persistence

**9. System Integration (5 FRs):**
- Control Tower integration, Warehouse App integration, API endpoints, location tracking, audit trail access
- **Architectural Implication:** REST API design, data synchronization patterns, external system contracts

**Non-Functional Requirements:**

**Performance NFRs:**
- App launch <3s, screen transitions <500ms, queries <100ms
- Sync: 100 records in 30s, 60fps animations
- **Drives:** Database indexing, background worker efficiency, animation optimization

**Reliability NFRs:**
- **Zero data loss** across connectivity transitions, 99.9% data integrity, 8+ hour offline operation
- **Drives:** SQLite as primary storage, robust sync retry logic, crash recovery

**Security NFRs:**
- JWT auth (24h expiration), TLS 1.2+, SQLCipher encryption, GDPR compliance
- **Drives:** Secure token storage, encrypted database, permission handling, data retention policies

**Scalability NFRs:**
- 100+ concurrent drivers, 10,000+ daily records, 10x growth support
- **Drives:** Database partitioning, horizontal scaling for backend APIs, efficient data models

**Integration NFRs:**
- Control Tower API <200ms, Warehouse App <500ms, navigation & push integration
- **Drives:** API versioning, retry strategies, third-party service integration patterns

**Usability NFRs:**
- French/Arabic RTL, WCAG AA accessibility, responsive 4.7"-6.7" screens
- **Drives:** i18n framework, accessibility components, responsive layout system

**Scale & Complexity:**

- **Primary Domain:** Mobile (React Native) + Backend APIs
- **Complexity Level:** High (multi-phase, offline-first, 3-app ecosystem, bi-directional sync)
- **Estimated Architectural Components:** 12-15 major components (Auth, Offline Sync, API Layer, Database, Navigation, etc.)

### Technical Constraints & Dependencies

**Technology Stack Constraints:**
- **Framework:** Capacitor 6.2.1 + React Native 0.81.4 (for web compatibility via react-native-web 0.21.2)
- **Build System:** Vite 5.4.21 (replaced Metro bundler) for fast HMR and live reload
- **Language:** TypeScript 5.8.3 (strict mode)
- **State Management:** Redux Toolkit 2.11.2 + Redux Persist 6.0.0 (already implemented)
- **Styling:** NativeWind 4.2.1 (Tailwind CSS for React Native with react-native-web)
- **Navigation:** React Router DOM 6+ (replaced React Navigation 7.x in Epic 0)
- **Migration Status:** ✅ Epic 0 COMPLETE - Migrated to Capacitor + Vite (retrospective: epic-0-retrospective-2025-12-30.md)

**Platform Constraints:**
- **Cross-platform:** Single codebase for iOS & Android
- **Device Capabilities Required:** Camera, GPS, Biometrics, QR scanning
- **Storage:** @capacitor/preferences for key-value (✅ migrated from AsyncStorage in Epic 0), @capacitor-community/sqlite for relational data (✅ migrated in Epic 0)

**Integration Dependencies:**
- **Control Tower Web App:** REST API for route assignments, status updates
- **Warehouse App:** QR settlement validation, inventory verification
- **External Services:** Google Maps/Waze (navigation), APNs/FCM (push notifications)

**Development Constraints:**
- **Offline-first requirement:** All features must work without connectivity
- **6-phase implementation:** Current Phase 0-1 complete, Phases 2-6 planned
- **Feature-based architecture:** Module organization must be maintained

### Cross-Cutting Concerns Identified

**1. Offline-First Data Management** (Affects ALL features)
- SQLite as single source of truth (not API)
- Background sync queue with exponential backoff retry
- Conflict resolution (last-write-wins with timestamps)
- Connectivity monitoring and status display

**2. State Management Orchestration** (Affects all features)
- Redux for global state (auth, UI state)
- Redux Persist for session persistence
- Local state for component-level data
- Offline database as data cache

**3. Internationalization** (Affects UI across app)
- French & Arabic with RTL support
- Language toggle without app restart
- All strings localized, including error messages
- RTL layout automatic application

**4. API Integration Layer** (Affects Control Tower & Warehouse communication)
- REST API client with authentication
- Request queueing for offline scenarios
- Sync worker for background data transfer
- Error handling and retry logic

**5. Device Permissions & Security** (Affects camera, GPS, biometrics)
- Runtime permission requests with rationales
- Biometric data stored in device secure enclave
- Location tracking only during active routes
- Data encryption at rest (SQLCipher) and in transit (TLS)

**6. Navigation & Routing** (Affects user flow)
- Authentication-driven navigation (auth vs main app)
- Context-based navigation (offline banner, alerts)
- Deep linking for navigation integrations

**7. Feature Module Independence** (Affects team scalability)
- Each feature has own Redux slice
- Each feature has own screens and components
- Shared components in common library
- Clear feature boundaries for parallel development

### Current Implementation Status

**Phase 0: Platform Migration - ✅ 100% Complete (Epic 0)**
- ✅ Vite 5.4.21 build system configured (replaced Metro bundler)
- ✅ Capacitor 6.2.1 initialized for iOS and Android
- ✅ Storage migrated: AsyncStorage → @capacitor/preferences
- ✅ Database migrated: react-native-quick-sqlite → @capacitor-community/sqlite
- ✅ Biometrics migrated: react-native-biometrics → @capgo/capacitor-native-biometric
- ✅ Network migrated: @react-native-community/netinfo → @capacitor/network
- ✅ Navigation migrated: React Navigation → React Router DOM
- ✅ Web compatibility: react-native-web 0.21.2 configured
- **Retrospective:** [epic-0-retrospective-2025-12-30.md](../implementation-artifacts/epic-0-retrospective-2025-12-30.md)

**Phase 1: Identity & Access - ✅ 100% Complete (Epic 1)**
- ✅ Redux auth slice with all actions prepared
- ✅ Redux Persist configured with @capacitor/preferences
- ✅ SplashScreen (session check, branding delay)
- ✅ LoginScreen (UI complete, mock API integrated)
- ✅ Navigation structure (React Router DOM with Outlet pattern)
- ✅ Biometric Setup Screen
- ✅ Device Registration Screen
- ✅ Biometric authentication with @capgo/capacitor-native-biometric
- **Retrospective:** [epic-1-retrospective.md](../implementation-artifacts/epic-1-retrospective.md)

**Phase 2: Offline Data Foundation - ✅ 100% Complete (Epic 2)**
- ✅ SQLite database schema with @capacitor-community/sqlite
- ✅ Connectivity monitoring with @capacitor/network
- ✅ Offline data storage layer
- ✅ Sync queue worker
- **Retrospective:** [epic-2-retrospective-2025-12-29.md](../implementation-artifacts/epic-2-retrospective-2025-12-29.md)

**Phase 3-6: In Progress**
- Phase 3: Route Management (Epic 3) - 2/4 stories done
- Phase 4: Delivery Execution (Epic 4) - Not started
- Phase 5: Financial Management (Epic 5) - Not started
- Phase 6: Profile & Support (Epic 7) - Not started

---

## Core Architectural Decisions

### Decision Priority Analysis

**Critical Decisions (Block Implementation):**
- Navigation architecture (context-based switching)
- SQLite database for offline-first data management
- React Native biometrics for authentication
- Custom sync queue for offline API handling

**Important Decisions (Shape Architecture):**
- Redux state management patterns for offline sync
- API integration layer design
- Background worker implementation strategy

**Deferred Decisions (Post-MVP):**
- CI/CD pipeline implementation
- Production monitoring & analytics
- Multi-deployment architecture (future scalability)

### Data Architecture

**Decision: SQLite for Offline-First Data Management**

**Library Choice:** @capacitor-community/sqlite (migrating from react-native-quick-sqlite)
**Version:** 6.0.0+
**Rationale:**
- Capacitor-compatible SQLite plugin with active maintenance
- Direct SQLite access provides fine-grained control for complex data models
- Supports encryption (SQLCipher) for NFR compliance
- Better performance than ORMs for complex offline-first scenarios
- Web-compatible for development browser testing

**Data Modeling Approach:**
- **Relational schema** mirroring backend API structure
- **SQLite as source of truth** (not API cache)
- **Tables:** deliveries, sync_queue, settlements, users, routes
- **Indexes** on frequently queried fields (delivery_id, sync_status, timestamps)

**Data Validation Strategy:**
- TypeScript interfaces enforce compile-time type safety
- Runtime validation at Redux action boundaries
- Database constraints (UNIQUE, NOT NULL, FOREIGN KEY)
- Zod or similar schema validation library (to be decided in Phase 2)

**Migration Approach:**
- Versioned migrations using SQLite user_version
- Each Phase 2+ feature includes schema migration scripts
- Rollback capability for development iterations

**Caching Strategy:**
- **LRU cache** for recently accessed delivery records
- **Query result caching** for expensive joins
- **No caching** for sync queue (must be persistent)

### Authentication & Security

**Decision: Capacitor Native Biometric for Device-Level Authentication**

**Library Choice:** @capgo/capacitor-native-biometric (✅ migrated from react-native-biometrics in Epic 0)
**Version:** 8.0.3
**Note:** The official @capacitor/local-authentication does not exist in npm. Community package @capgo/capacitor-native-biometric is used instead.
**Rationale:**
- Native Capacitor plugin for biometric authentication
- Unified API for Face ID (iOS) and Touch ID/Fingerprint (Android)
- Secure enclave integration (biometric data never leaves device)
- Consistent with Capacitor architecture
- Actively maintained community package

**Authentication Flow:**
1. **Initial Login:** Email/password via LoginScreen → JWT token stored in Redux Persist
2. **Biometric Setup:** One-time enrollment via BiometricSetupScreen → Enable Face ID/Touch ID
3. **Subsequent Logins:** Biometric auth available as quick login option
4. **Fallback:** Password always available if biometric fails

**Authorization Patterns:**
- **JWT-based API authentication** (24-hour expiration)
- **Device binding:** One driver account per physical device
- **Redux Persist:** Auth state (token, user, deviceId) persists across app restarts
- **Auto-logout:** Token expiration triggers return to AuthStack

**Security Middleware:**
- **Request interceptor:** Attach JWT to all API calls
- **Response interceptor:** Handle 401/403 with automatic logout
- **Device validation:** Check deviceRegistered flag before API calls

**Data Encryption Approach:**
- **In transit:** TLS 1.2+ for all API communication
- **At rest:** Platform-specific encryption (see below)
- **Keychain/Keystore:** JWT tokens and device IDs stored securely
- **Biometric data:** Never stored, uses device secure enclave

### Platform-Specific Security Strategy

**Mobile (iOS/Android via Capacitor):**
- **Database Encryption:** SQLCipher via @capacitor-community/sqlite
- **Biometric Auth:** @capgo/capacitor-native-biometric (device secure enclave)
- **Storage:** @capacitor/preferences (platform secure storage)
- **Implementation Status:** Native encryption available, SQLCipher setup pending (RETRO-AI.3.1-1)

**Web (PWA):**
- **Database Encryption:** Web Crypto API for IndexedDB sensitive data
- **Biometric Auth:** WebAuthn where supported, fallback to password
- **Storage:** localStorage/sessionStorage (non-sensitive data only)
- **Limitation:** Web platforms cannot use native SQLCipher; use Web Crypto API for client-side encryption

**API Security Strategy:**
- **Bearer token** authentication (JWT from login response)
- **Token refresh:** Automatic re-authentication before expiration
- **Rate limiting:** Backend implementation (Control Tower API)
- **CORS policies:** Applicable for web PWA; Control Tower API must allow origin whitelist

### API & Communication Patterns

**Decision: REST API with Custom Offline Sync Queue**

**API Design Pattern:** RESTful with JSON payloads
**Rationale:**
- Matches Control Tower and Warehouse App integration requirements
- Simple, predictable, well-understood pattern
- Wide tooling support (debugging, testing, documentation)

**API Documentation Approach:**
- **OpenAPI/Swagger** spec for Control Tower API
- **TypeScript interfaces** auto-generated from OpenAPI (if available)
- **Mock services** for development (already implemented: mockAuth.ts, mockDevice.ts)

**Error Handling Standards:**
- **HTTP status codes:** 200 (success), 201 (created), 400 (bad request), 401 (unauthorized), 403 (forbidden), 404 (not found), 409 (conflict), 500 (server error)
- **Error response format:** `{ error: string, code: string, details?: any }`
- **Retry strategy:** Exponential backoff for 5xx and network errors (30s, 60s, 120s, 300s, 600s)

**Rate Limiting Strategy:**
- **Client-side:** Throttling of API requests to prevent spam
- **Server-side:** Implemented in Control Tower API (out of scope for driver app)
- **Offline queue:** Bypasses rate limiting by batching requests when connectivity restored

**Communication Between Services:**
- **Driver App → Control Tower:** REST API over HTTPS
- **Driver App → Warehouse App:** Settlement QR validation (API-based)
- **Async sync:** Background worker processes offline queue when connectivity available
- **Real-time updates:** Push notifications (APNs/FCM) from Control Tower to driver

### Frontend Architecture

**Decision: Context-Based Navigation with Redux State Management**

**State Management Approach:**
- **Global state:** Redux Toolkit (auth, UI state, sync status)
- **Local state:** React useState, useReducer for component-level data
- **Offline database:** SQLite as data cache (not Redux state)
- **Redux Persist:** Auth state whitelisted for persistence

**Component Architecture:**
- **Feature-based modules:** Each feature (auth, delivery, cash, etc.) has own Redux slice
- **Screen components:** Located in `src/features/*/screens/`
- **Shared components:** `src/components/ui/` and `src/components/layout/`
- **Container pattern:** Screens connect to Redux via useSelector/useDispatch

**Routing Strategy:**
- **Context-based switching:** RootNavigator checks isAuthenticated from Redux
- **AuthStack:** React Router DOM routes (Splash → Login → DeviceRegistration → BiometricSetup)
- **MainTabNavigator:** Bottom Tabs (Pre-Shift | Route | Delivery | Cash | Profile) using React Router Outlet pattern
- **Deep linking:** Navigation integration with Google Maps/Waze
- **Type-safe navigation:** TypeScript navigation types (to be implemented)
- **Note:** Epic 0 migrated from React Navigation to React Router DOM for web compatibility

**Performance Optimization:**
- **Code splitting:** Lazy loading of feature screens (React Navigation lazy loading)
- **Memoization:** React.memo for expensive components
- **Selector optimization:** Reselect for computed Redux selectors
- **Image optimization:** Compress POD photos to <500KB before storage
- **Animation performance:** React Native Reanimated for 60fps animations

**Bundle Optimization:**
- **Tree shaking:** Eliminate unused code
- **Hermes engine:** For Android (if compatible with dependencies)
- **Codepush/Dynamic updates:** Consider for Phase 6+ (OTA updates)

### Infrastructure & Deployment

**Decision: Capacitor + Vite Build System**

**Build Process:**
- **Development:** Vite dev server with HMR (http://localhost:5173)
- **Build:** `npm run build` creates optimized `dist/` bundle (~3.6s)
- **Sync:** `npx cap sync` copies web assets to native projects
- **iOS:** `npm run ios` builds (Vite), syncs to iOS, opens Xcode
- **Android:** `npm run android` builds (Vite), syncs to Android, opens Android Studio
- **Note:** Epic 0 completed - All Capacitor+Vite infrastructure operational

**Hosting Strategy:**
- **Mobile apps:** Deployed to Apple App Store and Google Play Store
- **Backend APIs:** Control Tower and Warehouse App hosting (separate projects)

**CI/CD Pipeline Approach:**
- **GitHub Actions** or **Bitrise** for mobile CI/CD (to be determined in Phase 6)
- **Automated testing:** Jest unit tests, E2E tests with Detox or Appium (future)
- **Beta distribution:** TestFlight (iOS) and Firebase App Distribution (Android)

**Environment Configuration:**
- **Development:** .env files for API endpoints, feature flags
- **Staging:** Test environment for pre-release validation
- **Production:** Production API endpoints
- **Environment variables:** Managed via react-native-config or similar

**Monitoring and Logging:**
- **Crash reporting:** Sentry or Crashlytics (Phase 6)
- **Analytics:** Firebase Analytics or Mixpanel (Phase 6)
- **Error tracking:** Sentry integration for JavaScript errors
- **Performance monitoring:** React Native performance API (Phase 6)

**Scaling Strategy:**
- **Horizontal scaling:** Backend APIs (Control Tower, Warehouse) scale independently
- **Database partitioning:** Multi-depot deployment (each depot has own data partition)
- **Load balancing:** API gateway with round-robin or least-connections

### Decision Impact Analysis

**Implementation Sequence:**

1. **Phase 1 Completion (BLOCKING):**
   - Implement navigation structure (RootNavigator, AuthStack, MainTab)
   - Install react-native-biometrics
   - Build DeviceRegistrationScreen
   - Build BiometricSetupScreen
   - Integrate with existing LoginScreen

2. **Phase 2: Offline Architecture:**
   - Install react-native-sqlite-storage
   - Design database schema
   - Implement sync queue (custom implementation)
   - Build background sync worker
   - Create API client with interceptors

3. **Phase 3-6: Feature Implementation:**
   - Follow feature module structure
   - Each feature adds Redux slice, screens, database migrations
   - Reuse shared components and services

**Cross-Component Dependencies:**

- **Navigation** must be implemented BEFORE any other screens can be tested
- **SQLite database** must be implemented BEFORE offline sync can work
- **Sync queue** requires database layer to exist first
- **API client** requires JWT auth from Phase 1
- **Push notifications** require Control Tower integration (Phase 2+)

---

## Implementation Patterns & Consistency Rules

### Overview

These patterns ensure all AI agents and developers write **compatible, consistent code** that integrates seamlessly across WAZND DRIVER. Every pattern includes concrete examples and enforcement guidelines.

---

### 1. Database Naming Conventions

**Pattern:** snake_case for all database objects (tables, columns, indexes, foreign keys)

**Table Naming:**
- **Format:** Plural nouns in snake_case
- **Examples:** `deliveries`, `sync_queue`, `settlements`, `users`, `routes`, `delivery_photos`, `audit_logs`
- **Enforcement:** All migrations MUST follow this pattern. PR reviews check table names.

**Column Naming:**
- **Format:** snake_case
- **Primary Keys:** Always `id` (INTEGER PRIMARY KEY AUTOINCREMENT)
- **Foreign Keys:** `{referenced_table}_id` (e.g., `delivery_id`, `user_id`, `route_id`)
- **Timestamps:** `created_at`, `updated_at`, `synced_at` (INTEGER - Unix timestamps)
- **Boolean Flags:** `{entity}_{status}` (e.g., `is_synced`, `is_deleted`, `has_signature`)
- **Examples:**
  ```sql
  CREATE TABLE deliveries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    delivery_id TEXT UNIQUE NOT NULL,           -- UUID from backend
    route_id TEXT NOT NULL,
    customer_name TEXT NOT NULL,
    address TEXT NOT NULL,
    status TEXT NOT NULL,                       -- 'pending', 'in_progress', 'completed', 'failed'
    is_synced INTEGER DEFAULT 0,                -- 0 = false, 1 = true
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL,
    completed_at INTEGER,
    FOREIGN KEY (route_id) REFERENCES routes(id)
  );
  ```

**Index Naming:**
- **Format:** `idx_{table}_{column(s)}`
- **Examples:** `idx_deliveries_status`, `idx_sync_queue_sync_status`, `idx_deliveries_route_id`

**Migration File Naming:**
- **Format:** `migration_v{version}_{description}.sql`
- **Examples:** `migration_v1_initial_schema.sql`, `migration_v2_add_delivery_photos.sql`

---

### 2. API Naming Patterns

**Endpoint Pattern:** RESTful resource-based URLs with kebab-case

**Base URL Structure:**
```
{protocol}://{apiVersion}/{resource}/{id?}/{sub-resource?}
```

**Conventions:**
- **Resource names:** Plural nouns in kebab-case
- **HTTP Methods:** Standard REST semantics (GET, POST, PUT, PATCH, DELETE)
- **Query Parameters:** snake_case
- **Path Parameters:** kebab-case for resource IDs

**Examples:**
```
GET    /api/v1/routes                              # List all routes
GET    /api/v1/routes/{route-id}                   # Get specific route
GET    /api/v1/routes/{route-id}/deliveries        # Get deliveries for route
POST   /api/v1/deliveries/{delivery-id}/status     # Update delivery status
POST   /api/v1/deliveries/{delivery-id}/photos     # Upload POD photo
POST   /api/v1/settlements                         # Submit settlement
GET    /api/v1/drivers/me                          # Get current driver profile
```

**Request/Response Naming:**
- **JSON Keys:** camelCase (standard JavaScript convention)
- **Examples:**
  ```json
  // Request
  {
    "deliveryId": "123e4567-e89b-12d3-a456-426614174000",
    "status": "completed",
    "latitude": 33.5731,
    "longitude": -7.5898,
    "completedAt": 1735276800
  }

  // Response
  {
    "success": true,
    "data": {
      "deliveryId": "123e4567-e89b-12d3-a456-426614174000",
      "status": "completed",
      "updatedAt": 1735276800
    }
  }
  ```

---

### 3. Code Naming Conventions

**File Naming:**
- **Components:** PascalCase (e.g., `LoginScreen.tsx`, `DeliveryCard.tsx`)
- **Utilities:** camelCase (e.g., `formatDate.ts`, `gpsUtils.ts`)
- **Redux slices:** PascalCase with "Slice" suffix (e.g., `authSlice.ts`, `deliverySlice.ts`)
- **Hooks:** camelCase with "use" prefix (e.g., `useDeliveryStatus.ts`, `useGPSLocation.ts`)
- **Types/Interfaces:** PascalCase with "I" prefix (e.g., `IDelivery`, `IAuthState`)
- **Constants:** UPPER_SNAKE_CASE (e.g., `API_BASE_URL`, `SYNC_INTERVAL_MS`)

**Function Naming:**
- **Format:** camelCase with verb-first naming
- **Async functions:** Prefix with `fetch`, `create`, `update`, `delete`, or `sync`
- **Event Handlers:** Prefix with `handle`
- **Boolean returns:** Prefix with `is`, `has`, `should`, `can`
- **Examples:**
  ```typescript
  // ✅ Good
  fetchRouteById(routeId: string)
  handleLoginSubmit(email: string, password: string)
  isDeliveryCompleted(delivery: IDelivery)
  hasActiveRoute(driverId: string)
  shouldSyncImmediately()

  // ❌ Bad
  getRoute(id)               // Missing verb, unclear naming
  login(e, p)                // Abbreviated parameters
  deliveryStatus()           // Ambiguous (getter or checker?)
  ```

**Variable Naming:**
- **Format:** camelCase
- **Constants:** UPPER_SNAKE_CASE
- **Booleans:** Prefix with `is`, `has`, `should`
- **Examples:**
  ```typescript
  const deliveryId = '123e4567-e89b-12d3-a456-426614174000';
  const isLoading = false;
  const hasActiveRoute = true;
  const MAX_SYNC_RETRIES = 5;
  ```

**Interface/Type Naming:**
- **Format:** PascalCase with "I" prefix for interfaces
- **Enums:** PascalCase without prefix
- **Examples:**
  ```typescript
  interface IDelivery {
    id: string;
    status: DeliveryStatus;
    createdAt: number;
  }

  enum DeliveryStatus {
    PENDING = 'pending',
    IN_PROGRESS = 'in_progress',
    COMPLETED = 'completed',
    FAILED = 'failed'
  }
  ```

---

### 4. Project Organization Patterns

**Directory Structure:**
```
src/
├── app/
│   ├── navigation/          # Navigation configuration
│   └── store/               # Redux store setup
├── features/
│   ├── auth/                # Authentication feature
│   │   ├── screens/         # Auth screens
│   │   ├── components/      # Auth-specific components
│   │   ├── slice/           # Redux slice
│   │   ├── services/        # Auth API calls
│   │   └── types.ts         # Auth-specific types
│   ├── delivery/            # Delivery feature
│   └── [other features]/
├── components/
│   ├── ui/                  # Reusable UI components (Button, Input, etc.)
│   └── layout/              # Layout components (Container, Header, etc.)
├── services/
│   ├── api/                 # API client configuration
│   ├── database/            # SQLite setup and migrations
│   └── sync/                # Sync worker
├── utils/                   # Utility functions
├── types/                   # Shared TypeScript types
└── assets/
    ├── locales/             # i18n translation files
    ├── images/              # Images
    └── fonts/               # Custom fonts
```

**Test Organization:**
- **Location:** Co-located with source files using `__tests__` directories
- **Pattern:**
  ```
  src/features/auth/
  ├── screens/
  │   ├── LoginScreen.tsx
  │   └── __tests__/
  │       └── LoginScreen.test.tsx
  ├── slice/
  │   ├── authSlice.ts
  │   └── __tests__/
  │       └── authSlice.test.ts
  ```

**Component Organization:**
- **Screen Components:** Full-screen views in `src/features/*/screens/`
- **Feature Components:** Feature-specific components in `src/features/*/components/`
- **Shared Components:** Reusable components in `src/components/ui/`
- **Rule:** If component is used by 2+ features, move to `src/components/ui/`

---

### 5. API Response Format Standards

**Success Response Format:**
```typescript
interface APIResponse<T> {
  success: true;
  data: T;
  message?: string;           // Optional success message
}

// Example
{
  "success": true,
  "data": {
    "routeId": "route-123",
    "deliveries": [...]
  },
  "message": "Route downloaded successfully"
}
```

**Error Response Format:**
```typescript
interface APIErrorResponse {
  success: false;
  error: {
    code: string;            // Machine-readable error code (e.g., "AUTH_TOKEN_EXPIRED")
    message: string;         // Human-readable message (localized)
    details?: any;           // Additional error context
  }
}

// Example
{
  "success": false,
  "error": {
    "code": "DELIVERY_ALREADY_COMPLETED",
    "message": "This delivery has already been completed",
    "details": {
      "deliveryId": "123e4567-e89b-12d3-a456-426614174000",
      "completedAt": 1735276800
    }
  }
}
```

**HTTP Status Codes:**
- `200 OK` - Successful GET, PUT, PATCH
- `201 Created` - Successful POST
- `204 No Content` - Successful DELETE
- `400 Bad Request` - Validation errors
- `401 Unauthorized` - Missing/invalid token
- `403 Forbidden` - Valid token, insufficient permissions
- `404 Not Found` - Resource doesn't exist
- `409 Conflict` - Resource state conflict (e.g., delivery already completed)
- `422 Unprocessable Entity` - Semantic errors
- `500 Server Error` - Unexpected server error
- `503 Service Unavailable` - Maintenance or temporary outage

---

### 6. State Management Patterns

**Redux Slice Structure:**
```typescript
// {feature}Slice.ts
import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface I{Feature}State {
  // State properties
  data: IData[];
  loading: boolean;
  error: string | null;
}

const initialState: I{Feature}State = {
  data: [],
  loading: false,
  error: null,
};

const {feature}Slice = createSlice({
  name: '{feature}',           // Lowercase, matches folder name
  initialState,
  reducers: {
    // Action names: {feature}/{action}
    fetch{Feature}Start: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetch{Feature}Success: (state, action: PayloadAction<IData[]>) => {
      state.loading = false;
      state.data = action.payload;
    },
    fetch{Feature}Failure: (state, action: PayloadAction<string>) => {
      state.loading = false;
      state.error = action.payload;
    },
  },
});

export const {
  fetch{Feature}Start,
  fetch{Feature}Success,
  fetch{Feature}Failure,
} = {feature}Slice.actions;

export default {feature}Slice.reducer;

// Selectors
export const select{Feature}Data = (state: RootState) => state.{feature}.data;
export const select{Feature}Loading = (state: RootState) => state.{feature}.loading;
export const select{Feature}Error = (state: RootState) => state.{feature}.error;
```

**Action Naming Pattern:**
- **Async Start:** `{entity}{Operation}Start` (e.g., `fetchRouteStart`, `updateDeliveryStatusStart`)
- **Async Success:** `{entity}{Operation}Success`
- **Async Failure:** `{entity}{Operation}Failure`
- **Direct Updates:** `{operation}{Entity}` (e.g., `setOfflineMode`, `clearSyncQueue`)

**Redux Persist Configuration:**
- **Whitelist Approach:** Only persist slices that need to survive app restarts
- **Default Whitelist:** `['auth']`
- **Add to Whitelist:** `['sync', 'preferences']` (if needed)
- **Never Persist:** Temporary loading states, error messages, current navigation state

---

### 7. Error Handling & Loading State Patterns

**Error Boundary Pattern:**
```typescript
// src/components/ErrorBoundary.tsx
class ErrorBoundary extends React.Component {
  // Catch component errors
  // Log to crash reporting service
  // Show user-friendly error screen
}
```

**Screen-Level Error Handling:**
```typescript
const [error, setError] = useState<string | null>(null);
const [loading, setLoading] = useState(false);

const handleAction = async () => {
  try {
    setLoading(true);
    setError(null);
    await performAsyncAction();
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : 'Unknown error';
    setError(errorMessage);
    // Log to error tracking service
  } finally {
    setLoading(false);
  }
};

// Render
{error && <ErrorBanner message={error} onDismiss={() => setError(null)} />}
{loading && <LoadingIndicator />}
```

**API Service Error Handling:**
```typescript
// All API services MUST wrap errors
export const fetchRoute = async (routeId: string): Promise<IRoute> => {
  try {
    const response = await api.get(`/routes/${routeId}`);
    return response.data;
  } catch (error) {
    // Transform axios/network errors into standard format
    if (axios.isAxiosError(error)) {
      throw new Error(
        error.response?.data?.error?.message || 'Network request failed'
      );
    }
    throw error;
  }
};
```

**Loading State Pattern:**
- **Screen-Level:** Full-screen loading spinner during initial data fetch
- **Component-Level:** Inline loading indicator for specific actions
- **Button-Level:** Button shows loading spinner + disabled during async action
- **Never Block:** Critical UI (back button, offline banner) always accessible

---

### 8. Internationalization (i18n) Patterns

**Translation Key Structure:**
```json
// src/assets/locales/fr/common.json
{
  "auth": {
    "login": {
      "title": "Connexion",
      "email": "Email",
      "password": "Mot de passe",
      "submit": "Se connecter",
      "biometricButton": "Utiliser Face ID / Touch ID"
    }
  },
  "delivery": {
    "status": {
      "pending": "En attente",
      "in_progress": "En cours",
      "completed": "Livré",
      "failed": "Échoué"
    }
  },
  "errors": {
    "network": "Erreur réseau. Vérifiez votre connexion.",
    "unauthorized": "Session expirée. Veuillez vous reconnecter."
  }
}
```

**Usage Pattern:**
```typescript
import { useTranslation } from 'react-i18next';

const MyScreen = () => {
  const { t } = useTranslation();

  return (
    <View>
      <Text>{t('auth.login.title')}</Text>
      <Button title={t('auth.login.submit')} onPress={handleSubmit} />
    </View>
  );
};
```

**Rules:**
- **All strings** MUST use `t()` function (no hardcoded text)
- **Error messages** MUST be localized
- **Plurals** Use i18next pluralization features
- **RTL:** Arabic automatically handled by i18next (no manual RTL needed)

---

### 9. Logging & Monitoring Patterns

**Logging Categories:**
- **DEBUG:** Development-only logs (strip from production)
- **INFO:** Important user actions (login, delivery completed, sync started)
- **WARN:** Recoverable errors (network timeout, sync retry)
- **ERROR:** Critical errors requiring attention

**Logging Pattern:**
```typescript
import logger from '@/utils/logger';

logger.info('Delivery completed', {
  deliveryId: delivery.id,
  routeId: delivery.routeId,
  completedAt: Date.now(),
});

logger.error('Sync failed', {
  attempt: retryCount,
  error: error.message,
  recordsAffected: queueLength,
});
```

**Production Logging:**
- **ERROR/WARN:** Send to crash reporting (Sentry)
- **INFO:** Send to analytics (Firebase Analytics)
- **DEBUG:** Disabled in production builds

---

### 10. TypeScript Strict Mode Compliance

**All Code Must:**
- **No `any` types** (use `unknown` with type guards if truly unknown)
- **Explicit return types** for all public functions
- **Read-only arrays** where immutability required (`readonly` keyword)
- **Discriminated unions** for state variants (e.g., loading, success, error)

**Example:**
```typescript
// ✅ Good - Discriminated union for async state
type AsyncState<T> =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; data: T }
  | { status: 'error'; error: string };

// ❌ Bad - Using any
function processDelivery(data: any): any {
  return data;
}
```

---

### Pattern Enforcement Summary

**Code Review Checklist:**
- [ ] Database objects use snake_case
- [ ] API endpoints use kebab-case
- [ ] File names follow conventions (PascalCase for components)
- [ ] Functions use verb-first camelCase
- [ ] Redux slices follow standard structure
- [ ] All errors are caught and transformed
- [ ] All user-facing strings use i18n `t()` function
- [ ] No `any` types in TypeScript
- [ ] Tests co-located in `__tests__` directories
- [ ] API responses follow standard format

**Automated Enforcement:**
- **ESLint:** Enforce naming conventions, no-any rule
- **Prettier:** Consistent formatting
- **TypeScript Compiler:** Strict mode catches type errors
- **Husky Git Hooks:** Run linter and tests before commit

**Consequences of Non-Compliance:**
- **AI Agents:** Code rejected if patterns not followed
- **PR Reviews:** Block merge if violations found
- **CI/CD:** Fail build if ESLint/TSC errors exist

---

## Technology Component Map

### Component Overview

WAZND DRIVER consists of **14 major technology components** organized into 4 layers:

**Layer 1: User Interface** (4 components)
- Navigation System
- Authentication Screens
- Feature Screens
- Shared UI Components

**Layer 2: State & Data** (4 components)
- Redux Store (Global State)
- SQLite Database (Offline Storage)
- Sync Queue (Offline Request Management)
- API Client (HTTP Communication)

**Layer 3: Business Logic** (3 components)
- Delivery Workflow Engine
- Financial Calculator
- Location Services Manager

**Layer 4: Infrastructure** (3 components)
- Biometric Authentication
- Push Notification Service
- Device Permissions Manager

---

### Component Details

#### **UI-01: Navigation System**
- **Technology:** React Navigation 7.x
- **Responsibility:** Context-based navigation switching, deep linking, screen transitions
- **Key Files:**
  - `src/app/navigation/RootNavigator.tsx`
  - `src/app/navigation/AuthStack.tsx`
  - `src/app/navigation/MainTabNavigator.tsx`
- **Dependencies:** Redux (auth state)
- **Consumed By:** All screens
- **Implementation Status:** ❌ Missing (Phase 1 remediation)

#### **UI-02: Authentication Screens**
- **Technology:** React Native + NativeWind
- **Responsibility:** User login, biometric setup, device registration
- **Key Files:**
  - `src/features/auth/screens/SplashScreen.tsx` ✅
  - `src/features/auth/screens/LoginScreen.tsx` ✅
  - `src/features/auth/screens/BiometricSetupScreen.tsx` ❌ Missing
  - `src/features/auth/screens/DeviceRegistrationScreen.tsx` ❌ Missing
- **Dependencies:** UI-01 (Navigation), ST-01 (Redux), BI-01 (Biometrics)
- **Implementation Status:** ⚠️ 50% complete

#### **UI-03: Feature Screens** (6 Phases)
- **Phase 0-1:** Auth screens (see UI-02)
- **Phase 3:** Pre-Shift screens (checklist, QR scan, inventory validation)
- **Phase 4:** Route screens (route list, route details, delivery execution)
- **Phase 5:** Financial screens (cash ledger, calculator, settlement QR)
- **Phase 6:** Profile screens (settings, history, support)
- **Implementation Status:** Phase 0-1 ⚠️ 50%, Phases 3-6 ❌ Not started

#### **UI-04: Shared UI Components**
- **Technology:** React Native + NativeWind
- **Responsibility:** Reusable UI elements (Button, Input, Card, Modal, Banner)
- **Key Files:**
  - `src/components/ui/Button.tsx` ❌ Missing
  - `src/components/ui/Input.tsx` ❌ Missing
  - `src/components/ui/Card.tsx` ❌ Missing
  - `src/components/ui/Modal.tsx` ❌ Missing
  - `src/components/ui/Banner.tsx` ❌ Missing (offline banner, error banner)
- **Dependencies:** None (standalone)
- **Implementation Status:** ❌ Not started

---

#### **SD-01: Redux Store (Global State)**
- **Technology:** Redux Toolkit 2.11.2 + Redux Persist 6.0.0
- **Responsibility:** Global state management, auth persistence, sync status
- **Key Files:**
  - `src/app/store/store.ts` ✅
  - `src/features/auth/slice/authSlice.ts` ✅
  - `src/features/delivery/slice/deliverySlice.ts` ❌ Missing (Phase 4)
  - `src/features/cash/slice/cashSlice.ts` ❌ Missing (Phase 5)
- **State Slice Status:**
  - ✅ authSlice implemented
  - ❌ deliverySlice, cashSlice, routeSlice, profileSlice not implemented
- **Implementation Status:** ⚠️ 20% complete (auth only)

#### **SD-02: SQLite Database (Offline Storage)**
- **Technology:** react-native-sqlite-storage (not yet installed)
- **Responsibility:** Single source of truth for all data, offline persistence
- **Key Files:**
  - `src/services/database/db.ts` ❌ Missing
  - `src/services/database/migrations/` ❌ Missing
  - `src/services/database/schema.sql` ❌ Missing
- **Tables to Create:**
  - `users`, `routes`, `deliveries`, `delivery_photos`, `settlements`, `sync_queue`, `audit_logs`
- **Dependencies:** None (foundational layer)
- **Implementation Status:** ❌ Not started (Phase 2)

#### **SD-03: Sync Queue (Offline Request Management)**
- **Technology:** Custom implementation + SQLite
- **Responsibility:** Queue API requests during offline, retry with exponential backoff, conflict resolution
- **Key Files:**
  - `src/services/sync/SyncQueue.ts` ❌ Missing
  - `src/services/sync/SyncWorker.ts` ❌ Missing
  - `src/services/sync/ConflictResolver.ts` ❌ Missing
- **Dependencies:** SD-02 (SQLite), SD-04 (API Client)
- **Implementation Status:** ❌ Not started (Phase 2)

#### **SD-04: API Client (HTTP Communication)**
- **Technology:** Axios (to be installed)
- **Responsibility:** HTTP requests to Control Tower & Warehouse APIs, JWT handling, error transformation
- **Key Files:**
  - `src/services/api/client.ts` ❌ Missing
  - `src/services/api/endpoints/` ❌ Missing
  - `src/services/api/interceptors/authInterceptor.ts` ❌ Missing
- **Dependencies:** ST-01 (Redux - for JWT token)
- **Implementation Status:** ❌ Not started (Phase 2)

---

#### **BL-01: Delivery Workflow Engine**
- **Technology:** TypeScript state machine
- **Responsibility:** Multi-step delivery status transitions, validation, audit trail generation
- **Key Files:**
  - `src/features/delivery/workflow/deliveryStateMachine.ts` ❌ Missing
  - `src/features/delivery/workflow/validators.ts` ❌ Missing
  - `src/features/delivery/workflow/auditLogger.ts` ❌ Missing
- **Workflow States:**
  - `pending` → `en_route` → `at_location` → `confirming_details` → `collecting_payment` → `completed`
  - Exception state: `exception_reported`
- **Dependencies:** SD-02 (SQLite - for persistence), SD-03 (Sync Queue)
- **Implementation Status:** ❌ Not started (Phase 4)

#### **BL-02: Financial Calculator**
- **Technology:** TypeScript calculation engine
- **Responsibility:** Cash ledger management, change calculator, settlement validation
- **Key Files:**
  - `src/features/cash/calculator/CashLedger.ts` ❌ Missing
  - `src/features/cash/calculator/ChangeCalculator.ts` ❌ Missing
  - `src/features/cash/calculator/SettlementValidator.ts` ❌ Missing
- **Calculations:**
  - Total COD collected, change due, settlement balance, discrepancies
- **Dependencies:** SD-02 (SQLite - for persistence)
- **Implementation Status:** ❌ Not started (Phase 5)

#### **BL-03: Location Services Manager**
- **Technology:** React Native Geolocation API + Google Maps/Waze SDKs
- **Responsibility:** GPS tracking, navigation deep-linking, geofencing (future)
- **Key Files:**
  - `src/services/location/LocationManager.ts` ❌ Missing
  - `src/services/location/NavigationIntegrator.ts` ❌ Missing
- **Dependencies:** Device Permissions (IF-03)
- **Implementation Status:** ❌ Not started (Phase 4)

---

#### **IF-01: Biometric Authentication**
- **Technology:** react-native-biometrics (not yet installed)
- **Responsibility:** Face ID / Touch ID integration, secure enrollment
- **Key Files:**
  - `src/services/biometrics/BiometricService.ts` ❌ Missing
- **Dependencies:** Device hardware (secure enclave)
- **Implementation Status:** ❌ Not started (Phase 1 remediation)

#### **IF-02: Push Notification Service**
- **Technology:** React Native Push Notification (iOS + Android)
- **Responsibility:** Route assignment alerts, sync status notifications, settlement confirmations
- **Key Files:**
  - `src/services/notifications/NotificationService.ts` ❌ Missing
  - `src/services/notifications/handlers/` ❌ Missing
- **Dependencies:** APNs (iOS), FCM (Android), Control Tower API
- **Implementation Status:** ❌ Not started (Phase 2+)

#### **IF-03: Device Permissions Manager**
- **Technology:** React Native Permissions (to be installed)
- **Responsibility:** Runtime permission requests (camera, GPS, biometrics), rationale display
- **Key Files:**
  - `src/services/permissions/PermissionsManager.ts` ❌ Missing
- **Permissions Required:**
  - Camera (POD photos, QR scanning)
  - Location (GPS tracking)
  - Biometrics (Face ID / Touch ID)
  - Notifications (push alerts)
- **Implementation Status:** ❌ Not started (Phase 2)

---

### Component Dependency Graph

```
┌─────────────────────────────────────────────────────────────┐
│                     UI LAYER                                 │
│  UI-01 (Navigation) ──┬──> UI-02 (Auth Screens)             │
│                       ├──> UI-03 (Feature Screens)           │
│                       └──> UI-04 (Shared Components)        │
└──────────────────────────────┬───────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────┐
│                  STATE & DATA LAYER                          │
│  SD-01 (Redux) <──┬──> SD-02 (SQLite)                       │
│                   │     (Primary Storage)                   │
│                   │                                          │
│                   └──> SD-03 (Sync Queue) ──> SD-04 (API)   │
└──────────────────────────────┬───────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────┐
│                 BUSINESS LOGIC LAYER                         │
│  BL-01 (Delivery Workflow) ──┬──> BL-02 (Financial Calc)    │
│                             └──> BL-03 (Location Services)  │
└──────────────────────────────┬───────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────┐
│                INFRASTRUCTURE LAYER                          │
│  IF-01 (Biometrics)  IF-02 (Push Notifs)  IF-03 (Permissions)│
└─────────────────────────────────────────────────────────────┘
```

---

### Component Implementation Timeline

**Phase 1 Remediation (CURRENT - BLOCKING):**
- ✅ SD-01 (Redux - auth slice only)
- ⚠️ UI-01 (Navigation) - 2-3 hours
- ⚠️ UI-02 (Auth screens) - 3-4 hours
- ⚠️ IF-01 (Biometrics) - 2-3 hours
- **Total: 6-9 hours**

**Phase 2: Offline Architecture:**
- SD-02 (SQLite Database) - 8-10 hours
- SD-03 (Sync Queue) - 6-8 hours
- SD-04 (API Client) - 4-6 hours
- IF-03 (Device Permissions) - 3-4 hours
- IF-02 (Push Notifications) - 4-6 hours
- **Total: 25-34 hours**

**Phase 3: Pre-Shift Features:**
- UI-03 (Pre-Shift screens) - 10-12 hours
- UI-04 (Shared UI Components) - 8-10 hours
- **Total: 18-22 hours**

**Phase 4: Delivery Execution:**
- BL-01 (Delivery Workflow Engine) - 12-15 hours
- BL-03 (Location Services) - 8-10 hours
- UI-03 (Delivery screens) - 15-18 hours
- **Total: 35-43 hours**

**Phase 5: Financial Management:**
- BL-02 (Financial Calculator) - 10-12 hours
- UI-03 (Financial screens) - 12-15 hours
- **Total: 22-27 hours**

**Phase 6: Profile & Support:**
- UI-03 (Profile screens) - 10-12 hours
- IF-02 (Push notification handlers) - 4-6 hours
- **Total: 14-18 hours**

---

### Component Integration Risks

**High-Risk Integrations:**
1. **SD-02 → SD-03 (SQLite → Sync Queue):** Complex offline queue implementation, must ensure no data loss
2. **UI-01 → SD-01 (Navigation → Redux):** Context switching must be instantaneous, no stale auth state
3. **BL-01 → SD-02 (Workflow → SQLite):** Transactional integrity required for delivery state transitions
4. **SD-04 → Control Tower API:** Network resilience, error handling, retry logic

**Medium-Risk Integrations:**
1. **IF-01 → UI-02 (Biometrics → Auth Screens):** Platform-specific behavior (iOS vs Android)
2. **BL-03 → IF-03 (Location → Permissions):** Runtime permission denials must be handled gracefully
3. **SD-01 → Redux Persist:** Must ensure sensitive data not persisted (tokens)

**Mitigation Strategies:**
- Comprehensive integration tests for high-risk components
- Error boundaries for all UI components
- Extensive logging for sync operations
- Platform-specific testing (iOS Simulator + Android Emulator)

---

## Integration Points

### Overview

WAZND DRIVER has **9 major integration points** - 5 internal (between components) and 4 external (with outside systems). Each integration point has defined contracts, protocols, and error handling strategies.

---

### Internal Integrations

#### **INT-01: Navigation ↔ Redux Auth State**

**Purpose:** Context-based navigation switching (AuthStack ↔ MainTabNavigator)

**Integration Type:** State-driven navigation

**Protocol:**
1. RootNavigator subscribes to `auth.isAuthenticated` from Redux
2. On app launch, RootNavigator checks:
   - `isAuthenticated === true` → Render MainTabNavigator
   - `isAuthenticated === false` → Render AuthStack
3. AuthStack flow: SplashScreen → LoginScreen → (optional) DeviceRegistration → (optional) BiometricSetup
4. On successful login, dispatch `loginSuccess` action → RootNavigator re-renders MainTabNavigator
5. On logout, dispatch `logout` action → RootNavigator re-renders AuthStack

**Error Handling:**
- Redux state corruption → Default to AuthStack (safe failure)
- Token expiration during session → Dispatch logout, navigate to login

**Performance Requirements:**
- State change → Navigation transition < 100ms
- No visual jank during auth state changes

**Testing Strategy:**
- Unit tests for auth state transitions
- Integration tests for navigation flows
- E2E tests for full authentication journey

---

#### **INT-02: Screens ↔ SQLite Database**

**Purpose:** Direct database access for CRUD operations (bypassing Redux for data-heavy operations)

**Integration Type:** Data access layer integration

**Protocol:**
1. Screen components import database service from `@/services/database/db.ts`
2. Database service provides methods:
   - `getDeliveries(routeId: string): Promise<IDelivery[]>`
   - `saveDelivery(delivery: IDelivery): Promise<void>`
   - `updateDeliveryStatus(id: string, status: string): Promise<void>`
3. Screens handle loading/error states locally (useState)
4. Database operations wrapped in try-catch with error transformation

**Error Handling:**
- Database locked → Retry with exponential backoff (3 attempts max)
- Constraint violation → Transform to user-friendly error message
- Migration required → Show migration screen, block app access until complete

**Performance Requirements:**
- Single record read < 50ms
- List query (100 records) < 100ms
- Write operation < 50ms

**Testing Strategy:**
- Mock database for unit tests
- Integration tests with in-memory SQLite
- Performance benchmarks for query optimization

---

#### **INT-03: Redux ↔ Sync Queue**

**Purpose:** Global sync status tracking across the app

**Integration Type:** State orchestration

**Protocol:**
1. Sync Queue background worker updates Redux state:
   - `syncPendingCount`: Number of unsynced records
   - `lastSyncAt`: Timestamp of last successful sync
   - `syncInProgress`: Boolean flag
2. App-wide components subscribe to sync state:
   - Offline banner (shows `syncPendingCount > 0`)
   - Profile screen (shows `lastSyncAt`)
   - Delivery list (shows sync indicators)
3. User actions (e.g., complete delivery) trigger sync queue enqueue
4. Sync worker processes queue when connectivity available

**Error Handling:**
- Sync failure → Update `syncError` in Redux, show error banner
- Queue full (>1000 items) → Show warning, pause new sync operations
- Continuous sync failures → Exponential backoff (max 10-minute intervals)

**Performance Requirements:**
- Sync status updates < 10ms (non-blocking)
- Background sync doesn't block UI
- Max 100 sync operations per batch

**Testing Strategy:**
- Mock sync worker for unit tests
- Integration tests for sync state updates
- Network simulation tests (offline → online transitions)

---

#### **INT-04: Delivery Workflow → Sync Queue → API Client**

**Purpose:** Offline-first delivery state synchronization

**Integration Type:** Asynchronous pipeline integration

**Protocol:**
1. User completes delivery step (e.g., "confirm details")
2. Delivery Workflow Engine:
   - Validates transition (state machine)
   - Updates SQLite database (transactional)
   - Enqueues sync request: `{ action: 'UPDATE_DELIVERY_STATUS', payload: {...} }`
3. Sync Queue:
   - Persists request to `sync_queue` table
   - Updates Redux `syncPendingCount`
   - Triggers background worker if online
4. Background Worker:
   - Dequeues request
   - Calls API Client with JWT token
   - On success: Mark synced, update `lastSyncAt`
   - On failure: Re-queue with retry count, exponential backoff

**Error Handling:**
- Validation failure → Block state transition, show error to user
- API conflict (409) → Trigger Conflict Resolver (last-write-wins with timestamps)
- Network offline → Queue persists, sync when connectivity restored
- Max retries exceeded (5 attempts) → Mark as failed, show manual sync option

**Performance Requirements:**
- State transition < 100ms (local DB + queue)
- Sync batch processing (10 requests) < 5 seconds
- Zero data loss across app crashes (SQLite transactions)

**Testing Strategy:**
- State machine unit tests
- Integration tests for sync pipeline
- Crash recovery tests (kill app during sync)
- Network simulation tests

---

#### **INT-05: Biometric Service → Auth Screens**

**Purpose:** Secure biometric authentication for quick login

**Integration Type:** Platform hardware integration

**Protocol:**
1. BiometricSetupScreen (one-time enrollment):
   - Check availability: `Biometrics.isAvailable()`
   - Prompt user: `Biometrics.createKeys()`
   - Save preference: Redux `auth.biometricEnabled = true`
2. LoginScreen (subsequent logins):
   - If `auth.biometricEnabled === true`, show "Use Face ID / Touch ID" button
   - On press: `Biometrics.authenticate(promptMessage)`
   - Success → Dispatch `loginSuccess` with stored credentials
   - Failure → Fall back to password login

**Error Handling:**
- Biometrics not available → Hide biometric button
- Biometrics locked (too many attempts) → Fall back to password
- User cancels → Do nothing (no error)
- Device change → Re-enrollment required (device binding)

**Performance Requirements:**
- Biometric prompt response < 500ms
- No UI freeze during biometric operation

**Testing Strategy:**
- Manual testing on physical devices (iOS + Android)
- Simulator testing with mock biometric service
- Edge case tests (disabled biometrics, locked devices)

---

### External Integrations

#### **EXT-01: Driver App ↔ Control Tower API**

**Purpose:** Core operational data synchronization (routes, deliveries, status updates)

**Integration Type:** REST API client-server integration

**Base URL:** `https://api.controltower.waznd.com/v1` (production)

**Authentication:** Bearer JWT token (24-hour expiration)

**Endpoints:**

| Method | Endpoint | Purpose | Offline Support |
|--------|----------|---------|-----------------|
| POST | /auth/login | Authenticate, receive JWT | ❌ No (requires connectivity) |
| GET | /drivers/me | Fetch current driver profile | ✅ Yes (cache in SQLite) |
| GET | /routes | List assigned routes for driver | ✅ Yes (download on connectivity) |
| GET | /routes/{id} | Get specific route details | ✅ Yes (download on connectivity) |
| POST | /deliveries/{id}/status | Update delivery status | ✅ Yes (sync queue) |
| POST | /deliveries/{id}/photos | Upload POD photo | ✅ Yes (sync queue) |
| POST | /deliveries/{id}/gps | Record GPS coordinates | ✅ Yes (sync queue) |
| POST | /deliveries/{id}/signature | Upload customer signature | ✅ Yes (sync queue) |
| POST | /deliveries/{id}/exception | Report delivery exception | ✅ Yes (sync queue) |

**Request Format:**
```typescript
// Example: Update delivery status
POST /api/v1/deliveries/123e4567-e89b-12d3-a456-426614174000/status
Headers: {
  Authorization: 'Bearer {jwt_token}',
  'Content-Type': 'application/json'
}
Body: {
  "status": "completed",
  "latitude": 33.5731,
  "longitude": -7.5898,
  "completedAt": 1735276800,
  "paymentCollected": 150.00,
  "signatureData": "base64_encoded_signature"
}
```

**Response Format:**
```typescript
// Success (200 OK)
{
  "success": true,
  "data": {
    "deliveryId": "123e4567-e89b-12d3-a456-426614174000",
    "status": "completed",
    "updatedAt": 1735276800
  }
}

// Error (409 Conflict - delivery already completed)
{
  "success": false,
  "error": {
    "code": "DELIVERY_ALREADY_COMPLETED",
    "message": "This delivery has already been completed",
    "details": {
      "deliveryId": "123e4567-e89b-12d3-a456-426614174000",
      "completedAt": 1735276800
    }
  }
}
```

**Error Handling:**
- **401 Unauthorized** → JWT expired, dispatch logout, navigate to login
- **403 Forbidden** → Insufficient permissions, show error, block action
- **404 Not Found** → Resource doesn't exist, show error to user
- **409 Conflict** → State conflict, trigger Conflict Resolver, merge with server state
- **422 Unprocessable Entity** → Validation error, show error message
- **500 Server Error** → Retry with exponential backoff
- **Network Error** → Queue request for later sync

**Performance Requirements:**
- API response time < 200ms (Control Tower SLA)
- Client timeout: 10 seconds
- Retry intervals: 30s, 60s, 120s, 300s, 600s (max 5 retries)

**Security Requirements:**
- TLS 1.2+ for all communication
- JWT stored in secure storage (Keychain/Keystore)
- No sensitive data in logs (redact tokens, PII)

**Monitoring:**
- Log all API requests (excluding sensitive data)
- Track success/failure rates per endpoint
- Alert on >5% error rate or >1s response time

---

#### **EXT-02: Driver App ↔ Warehouse App**

**Purpose:** Settlement validation and inventory reconciliation

**Integration Type:** API-based data exchange (indirect via Control Tower)

**Endpoints:**

| Method | Endpoint | Purpose | Offline Support |
|--------|----------|---------|-----------------|
| GET | /settlements/qr/{qr_code} | Validate settlement QR | ❌ No (real-time validation) |
| POST | /settlements | Submit settlement data | ✅ Yes (sync queue) |

**Settlement QR Validation Flow:**
1. Driver completes all deliveries, generates settlement
2. Driver scans QR code at warehouse
3. App calls: `GET /api/v1/settlements/qr/{qr_code}`
4. Warehouse App validates:
   - QR code is valid and not expired
   - Settlement matches expected cash amount
   - Driver is authorized for this warehouse
5. Response: `{ valid: true, warehouseId: "...", settlementId: "..." }`
6. Driver confirms settlement → Submit via sync queue

**Error Handling:**
- Invalid QR → Show error, prevent settlement
- Mismatched amount → Show discrepancy, require supervisor override
- Warehouse not found → Show error, contact support

**Performance Requirements:**
- QR validation < 500ms (real-time requirement)
- Settlement submission < 2s

---

#### **EXT-03: Driver App ↔ Google Maps / Waze**

**Purpose:** Turn-by-turn navigation to delivery locations

**Integration Type:** Deep linking (one-way integration)

**Protocol:**
1. User taps "Navigate" button on delivery detail screen
2. App constructs deep link with destination coordinates:
   ```typescript
   // Google Maps
   `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}&travelmode=driving`

   // Waze
   `waze://?ll=${lat},${lng}&navigate=yes`
   ```
3. App opens external navigation app via `Linking.openURL(deepLink)`
4. User completes navigation in external app
5. User returns to Driver App (no return data required)

**Error Handling:**
- Navigation app not installed → Show error, offer Google Maps web fallback
- Invalid coordinates → Block navigation, show error
- Deep link fails → Show manual address view

**Performance Requirements:**
- Deep link construction < 50ms
- External app launch < 1s

**Testing Strategy:**
- Manual testing on iOS + Android
- Test with Google Maps, Waze, Apple Maps (iOS)

---

#### **EXT-04: Driver App ↔ APNs / FCM**

**Purpose:** Push notifications for route assignments, alerts, confirmations

**Integration Type:** Push notification service integration

**Provider:**
- **iOS:** Apple Push Notification Service (APNs)
- **Android:** Firebase Cloud Messaging (FCM)

**Token Registration Flow:**
1. App launches → Request push notification permissions
2. User grants permission → Receive device token (APNs) or registration token (FCM)
3. Send token to Control Tower: `POST /api/v1/drivers/me/push-token`
4. Control Tower stores token, sends targeted notifications

**Notification Types:**

| Type | Trigger | Payload | Action |
|------|---------|---------|--------|
| **Route Assigned** | Dispatcher assigns route | `{ routeId, deliveryCount, estimatedTime }` | Tap → Open route details |
| **Sync Warning** | Sync pending > 1 hour | `{ pendingCount, lastSyncAt }` | Tap → Open profile, force sync |
| **Settlement Confirmed** | Warehouse validates settlement | `{ settlementId, amount, warehouseName }` | Tap → Open settlement history |
| **System Alert** | Critical system issue | `{ code, message }` | Tap → Open support screen |

**Notification Handling:**
```typescript
// Firebase/React Native Push Notification handler
onNotification: (notification) => {
  const { type, data } = notification.data;

  switch (type) {
    case 'ROUTE_ASSIGNED':
      Navigation.navigate('RouteDetails', { routeId: data.routeId });
      break;
    case 'SYNC_WARNING':
      Navigation.navigate('Profile');
      SyncWorker.forceSync();
      break;
    case 'SETTLEMENT_CONFIRMED':
      Navigation.navigate('SettlementHistory', { settlementId: data.settlementId });
      break;
    case 'SYSTEM_ALERT':
      Alert.alert(data.message);
      break;
  }
}
```

**Error Handling:**
- Permission denied → Silently fail (push notifications optional)
- Token refresh → Automatically re-register with Control Tower
- Invalid payload → Log error, ignore notification

**Performance Requirements:**
- Notification delivery < 5 seconds (Control Tower responsibility)
- Notification tap → Screen transition < 500ms

---

### Integration Testing Strategy

**Integration Testing Matrix:**

| Integration | Unit Tests | Integration Tests | E2E Tests | Platform Tests |
|-------------|------------|-------------------|-----------|----------------|
| INT-01 (Nav ↔ Redux) | ✅ Yes | ✅ Yes | ✅ Yes | ❌ No |
| INT-02 (Screens ↔ DB) | ✅ Yes (mock DB) | ✅ Yes (in-memory) | ❌ No | ❌ No |
| INT-03 (Redux ↔ Sync) | ✅ Yes | ✅ Yes | ✅ Yes | ❌ No |
| INT-04 (Workflow Sync API) | ✅ Yes | ✅ Yes | ✅ Yes | ❌ No |
| INT-05 (Biometrics) | ✅ Yes (mock) | ❌ No | ❌ No | ✅ Yes (physical devices) |
| EXT-01 (Control Tower) | ✅ Yes (mock API) | ✅ Yes (test server) | ❌ No | ❌ No |
| EXT-02 (Warehouse App) | ✅ Yes (mock API) | ✅ Yes (test server) | ❌ No | ❌ No |
| EXT-03 (Maps/Waze) | ❌ No | ❌ No | ✅ Yes | ✅ Yes (physical devices) |
| EXT-04 (Push Notifs) | ✅ Yes (mock) | ❌ No | ✅ Yes | ✅ Yes (physical + sim) |

**Integration Test Coverage Goal:** >80% for all internal integrations

---

### Integration Dependencies

**Critical Path:**
1. Phase 1 remediation (INT-01, INT-05) must complete first
2. Phase 2 implements INT-02, INT-03, INT-04, EXT-01, EXT-04
3. Phase 4 implements EXT-03
4. EXT-02 (Warehouse) integrates in Phase 5

**Blocked Dependencies:**
- Cannot test INT-04 until INT-02 and INT-03 are complete
- Cannot test EXT-01 until Control Tower API is available (mock for development)
- Cannot test EXT-04 until Control Tower push notification service is deployed

**Parallel Development Opportunities:**
- UI components (UI-04) can be built independently
- Business logic components (BL-01, BL-02) can be built with mock services
- Database schema (SD-02) can be designed and tested independently

---

## Final Review & Sign-Off

### Architecture Completeness Assessment

**Status:** ✅ Architecture document is **COMPLETE** and ready for implementation.

**All 8 Steps Completed:**
1. ✅ Project Context Analysis
2. ✅ Core Architectural Decisions (Data, Auth, API, Frontend, Infrastructure)
3. ✅ Implementation Patterns & Consistency Rules (10 pattern categories)
4. ✅ Technology Component Map (14 components across 4 layers)
5. ✅ Integration Points (5 internal + 4 external integrations)
6. ✅ Component Dependencies & Critical Path
7. ✅ Integration Testing Strategy
8. ✅ Final Review & Sign-off

---

### Architecture Decision Summary

**Strategic Technology Choices:**

| Decision | Technology | Rationale |
|----------|-----------|-----------|
| **Database** | @capacitor-community/sqlite | Capacitor-compatible, offline-first, migrated in Epic 0 |
| **State Management** | Redux Toolkit + Persist | Already implemented, excellent TypeScript support |
| **Authentication** | @capgo/capacitor-native-biometric | Community package, secure enclave, migrated in Epic 0 |
| **Storage** | @capacitor/preferences | Key-value storage, migrated from AsyncStorage in Epic 0 |
| **Network** | @capacitor/network | Connectivity monitoring, migrated in Epic 0 |
| **API Pattern** | REST with custom sync queue | Matches Control Tower, offline-first requirements |
| **Navigation** | React Router DOM 6+ | Web-compatible, migrated from React Navigation in Epic 0 |
| **Push Notifications** | APNs (iOS) + FCM (Android) | Platform-native solutions |

**Key Architectural Principles:**
1. **Offline-First:** SQLite as single source of truth, not API cache
2. **Feature-Based Modules:** Vertical slices for parallel development
3. **State Orchestration:** Redux for global state, SQLite for data, local state for UI
4. **Consistency:** Strict naming conventions, enforcement via ESLint/TSC
5. **Error Resilience:** Comprehensive error handling, retry logic, conflict resolution

---

### Risk Assessment

**High-Risk Areas (Mitigation Strategies Defined):**

| Risk | Impact | Probability | Mitigation |
|------|--------|-------------|------------|
| **SQLite → Sync Queue data loss** | Critical | Low | Transactional integrity, crash recovery tests |
| **API integration delays** | High | Medium | Mock services for parallel development, exponential backoff retry |
| **Biometric platform differences** | Medium | Low | Platform-specific testing, graceful fallback to password |
| **Sync conflict resolution** | High | Medium | Last-write-wins with timestamps, manual resolution for edge cases |
| **Navigation state corruption** | High | Low | Safe failure (default to AuthStack), state validation |

**Overall Risk Level:** **MEDIUM** (well-understood risks with clear mitigation strategies)

---

### Implementation Readiness

**Ready for Implementation:**

✅ **Phase 1 Remediation (CRITICAL - MUST COMPLETE FIRST):**
- Navigation structure (UI-01): 2-3 hours
- Biometric setup screen (UI-02, IF-01): 2-3 hours
- Device registration screen (UI-02): 2-3 hours
- **Total: 6-9 hours**

✅ **Phase 2: Offline Architecture** (Can start after Phase 1 complete):
- SQLite database (SD-02): 8-10 hours
- Sync queue (SD-03): 6-8 hours
- API client (SD-04, EXT-01): 4-6 hours
- Device permissions (IF-03): 3-4 hours
- Push notifications (IF-02, EXT-04): 4-6 hours
- **Total: 25-34 hours**

✅ **Phases 3-6: Feature Implementation** (Can proceed after Phase 2):
- Pre-Shift: 18-22 hours
- Delivery Execution: 35-43 hours
- Financial Management: 22-27 hours
- Profile & Support: 14-18 hours
- **Total: 89-110 hours**

**Total Estimated Implementation Time:** 120-153 hours (15-19 full working days)

---

### Quality Gates

**Before Phase 1 Remediation:**
- [x] Architecture document approved
- [x] Implementation patterns documented
- [x] Integration points defined

**Before Phase 2 (Offline Architecture):**
- [ ] Phase 1 remediation complete
- [ ] Navigation functional (can navigate between screens)
- [ ] Biometric auth working (Face ID / Touch ID)
- [ ] Device registration flow complete
- [ ] All Phase 1 FRs (FR1-FR6) satisfied

**Before Phase 3 (Feature Implementation):**
- [ ] SQLite database operational
- [ ] Sync queue functional (offline → online transitions)
- [ ] API client integrated with mock Control Tower API
- [ ] Device permissions requested and handled
- [ ] Push notifications configured

**Before Production Release:**
- [ ] All 52 functional requirements implemented
- [ ] All NFRs met (performance, reliability, security)
- [ ] Integration test coverage >80%
- [ ] Platform testing complete (iOS + Android physical devices)
- [ ] User acceptance testing (UAT) passed
- [ ] Security audit completed

---

### Sign-Off

**Project:** WAZND DRIVER - Mobile Delivery App
**Architecture Version:** 2.0 (Updated for Capacitor)
**Date:** 2025-12-30
**Owner:** Souhaillahta

**Architecture Status:** ✅ **APPROVED - Capacitor Migration Complete**

**Reviewers:**
- **Product Owner:** Souhaillahta
- **Architecture Workflow:** BMad Method
- **Implementation Status:** Epic 0 ✅ Complete, Epic 1 ✅ Complete, Epic 2 ⚠️ In Progress, Epic 3 🔄 In Progress

**Next Steps:**
1. ✅ **COMPLETE:** Epic 0 (Capacitor Migration) - All 9 stories done
   - Retrospective: [epic-0-retrospective-2025-12-30.md](../implementation-artifacts/epic-0-retrospective-2025-12-30.md)
2. ✅ **COMPLETE:** Epic 1 (Identity & Access) - All 4 stories done
   - Retrospective: [epic-1-retrospective.md](../implementation-artifacts/epic-1-retrospective.md)
3. ⚠️ **IN PROGRESS:** Epic 2 (Offline Data Foundation) - 4/4 stories done, retrospective pending
4. 🔄 **IN PROGRESS:** Epic 3 (Route Management) - 2/4 stories done
5. **CONTINUE:** Complete remaining epics (4-8) following established Capacitor architecture

**Key Contacts:**
- **Architecture Questions:** Refer to this document
- **Implementation Support:** Follow implementation patterns section
- **Integration Issues:** Refer to integration points documentation

---

### Document Control

**Version History:**
| Version | Date | Changes | Author |
|---------|------|---------|--------|
| 1.0 | 2025-12-27 | Initial architecture document (8 steps complete) | Souhaillahta + BMad Architecture Workflow |
| 2.0 | 2025-12-31 | Sprint reconciliation update: Added Platform-Specific Security Strategy, updated Epic 2 status to complete, corrected CORS policies for web PWA support | Souhaillahta + Sprint Reconciliation Plan |

**Related Documents:**
- **PRD:** `_bmad-output/planning-artifacts/prd.md`
- **Phase 1 Remediation:** `_bmad-output/planning-artifacts/phase-1-remediation-plan.md`
- **Project Context:** `docs/index.md`, `docs/architecture.md`
- **Implementation Plan:** `DOCS/IMPLEMENTATION_PLAN.md`

**Document Expiry:** This architecture document remains valid until:
- Major technology stack changes (React Native version upgrade, etc.)
- Significant scope changes (new features beyond 6-phase plan)
- Architecture review triggered by critical integration failures

**Next Architecture Review:** After Phase 2 completion (Offline Architecture validation)

---

**END OF ARCHITECTURE DOCUMENT**

---

## Appendix A: Quick Reference

**Essential Commands (Capacitor + Vite):**
```bash
# Development (Vite dev server with HMR)
npm run dev              # Starts Vite at http://localhost:5173

# Production build
npm run build            # Creates optimized dist/ bundle (~3.6s)

# Capacitor sync (copy web assets to native)
npx cap sync             # Sync to iOS and Android
npx cap sync ios         # Sync to iOS only
npx cap sync android     # Sync to Android only

# Native builds (Capacitor)
npm run ios              # Build, sync iOS, open Xcode
npm run android          # Build, sync Android, open Android Studio

# Type checking
npx tsc --noEmit

# Linting
npm run lint
```

**Migration Notes (Epic 0 Complete):**
- ✅ Metro bundler → Vite 5.4.21
- ✅ AsyncStorage → @capacitor/preferences
- ✅ react-native-quick-sqlite → @capacitor-community/sqlite
- ✅ react-native-biometrics → @capgo/capacitor-native-biometric
- ✅ @react-native-community/netinfo → @capacitor/network
- ✅ React Navigation → React Router DOM
- ✅ react-native-web 0.21.2 for web compatibility

**Key File Locations:**
- Navigation: `src/app/navigation/`
- Redux Store: `src/app/store/`
- Auth Feature: `src/features/auth/`
- Database Service: `src/services/database/` (to be created)
- Sync Worker: `src/services/sync/` (to be created)
- API Client: `src/services/api/` (to be created)

**Critical Dependencies:**
- React Native 0.81.4 (via react-native-web 0.21.2 for web)
- Capacitor 6.2.1
- Vite 5.4.21
- TypeScript 5.8.3
- Redux Toolkit 2.11.2
- React Router DOM 6+
- NativeWind 4.2.1
- i18next 25.7.3
- @capacitor/preferences 6.0.0
- @capacitor-community/sqlite 6.0.0
- @capgo/capacitor-native-biometric 8.0.3
- @capacitor/network 6.0.0

---

**This architecture document provides complete guidance for implementing WAZND DRIVER. All decisions are justified, all patterns are documented, and all risks are mitigated. Proceed with confidence!** 🚀

