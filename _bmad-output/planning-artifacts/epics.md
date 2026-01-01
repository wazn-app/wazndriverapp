---
stepsCompleted: [1, 2, 3, 4]
lastStep: 4
workflowComplete: true
completionDate: "2025-12-27"
inputDocuments:
  - '_bmad-output/planning-artifacts/prd.md'
  - '_bmad-output/planning-artifacts/architecture.md'
  - '_bmad-output/planning-artifacts/ux-design-specification.md'
---

# WAZNDRIVERAPP - Epic Breakdown

## Overview

This document provides the complete epic and story breakdown for WAZNDRIVERAPP, decomposing the requirements from the PRD, UX Design, and Architecture requirements into implementable stories.

## Requirements Inventory

### Functional Requirements

**Authentication & Security**
- FR1: Drivers can authenticate using email and password credentials
- FR2: Drivers can authenticate using biometric authentication (Face ID / Touch ID)
- FR3: Drivers can register their device to bind their account to a single physical device
- FR4: System maintains persistent authentication sessions across app restarts
- FR5: System prevents unauthorized access through device binding validation
- FR6: Drivers can securely log out and clear their session data

**Route Management**
- FR7: Drivers can download assigned routes from Control Tower system
- FR8: Drivers can view a list of all deliveries in their assigned route
- FR9: Drivers can view delivery sequence optimized for efficient route completion
- FR10: Drivers can access navigation to customer locations through integration with external mapping services
- FR11: System displays route progress tracking (completed, pending, remaining deliveries)
- FR12: Drivers can view individual delivery details (customer info, address, package details, special instructions)

**Pre-Shift Workflow**
- FR13: Drivers can complete pre-trip checklist to validate inventory before starting route
- FR14: Drivers can scan package QR codes to verify package inventory against route manifest
- FR15: System validates that all scanned packages match the assigned route
- FR16: Drivers can mark their route as "started" to begin delivery execution

**Delivery Execution**
- FR17: Drivers can update delivery status through a multi-step workflow (arrived, at customer, proof captured, completed)
- FR18: Drivers can capture GPS coordinates as proof of delivery location
- FR19: Drivers can capture photos as proof of delivery condition
- FR20: Drivers can capture customer signatures as proof of delivery receipt
- FR21: System saves all delivery data locally when offline and syncs when connectivity available
- FR22: Drivers can report delivery exceptions (customer unavailable, wrong address, damaged goods, access issues)
- FR23: Drivers can add photos and voice notes as supporting evidence for delivery exceptions
- FR24: System maintains complete audit trail for all delivery attempts and status changes

**Financial Management**
- FR25: Drivers can view a real-time cash ledger tracking all cash transactions during their shift
- FR26: System automatically calculates cash balance including deliveries, returns, and change given
- FR27: Drivers can access a change calculator utility to determine correct change for cash payments
- FR28: Drivers can generate a settlement QR code at end of day to complete financial reconciliation
- FR29: System validates settlement data against delivery records and inventory
- FR30: Depot managers can scan driver settlement QR codes using Warehouse App to confirm settlement completion

**Offline-First Data Management**
- FR31: System stores all delivery data locally as the primary source of truth
- FR32: System detects network connectivity status changes in real-time
- FR33: System queues all API requests when offline and processes them when connectivity restored
- FR34: System automatically syncs local data with Control Tower when connectivity becomes available
- FR35: System displays clear connectivity status indicators to drivers
- FR36: System handles sync conflicts using last-write-wins with timestamp resolution
- FR37: System guarantees zero data loss across connectivity transitions

**Communication & Notifications**
- FR38: System receives push notifications for route assignments from Control Tower
- FR39: System receives push notifications for delivery issue alerts requiring driver attention
- FR40: System receives push notifications for settlement confirmations
- FR41: System displays connectivity status change notifications
- FR42: System respects quiet hours (10 PM - 6 AM) and does not send non-urgent notifications

**User Settings & Preferences**
- FR43: Drivers can access a profile dashboard to view their account information
- FR44: Drivers can toggle between French and Arabic languages
- FR45: System automatically applies right-to-left (RTL) layout when Arabic language is selected
- FR46: Drivers can customize app appearance settings (theme, display preferences)
- FR47: Drivers can view their delivery history and performance statistics

**System Integration**
- FR48: Driver app integrates with Control Tower web app to receive route assignments and send delivery status updates
- FR49: Driver app integrates with Warehouse App to validate package inventory and complete settlement reconciliation
- FR50: System provides API endpoints for Control Tower and Warehouse App to query driver status and delivery progress
- FR51: System supports real-time location tracking for driver monitoring by dispatch teams
- FR52: System provides audit trail data accessible to customer service teams for dispute resolution

### NonFunctional Requirements

**Performance**
- NFR1: App launches within 3 seconds on mid-range mobile devices (2GB RAM, 2018+ devices)
- NFR2: Screen transitions complete within 500ms
- NFR3: Database queries return results within 100ms for typical operations
- NFR4: QR code scanning recognizes and processes codes within 1 second
- NFR5: Background sync processes 100 delivery records within 30 seconds when connectivity restored
- NFR6: Sync retry attempts use exponential backoff: 30s, 60s, 120s, 300s, 600s
- NFR7: Connectivity status changes (online/offline) detected and displayed within 2 seconds
- NFR8: All list scrolling maintains 60fps on target devices
- NFR9: Navigation animations run smoothly at 60fps
- NFR10: Photo capture and display completes within 2 seconds

**Reliability & Availability**
- NFR11: Zero data loss across connectivity transitions (offline → online → offline)
- NFR12: 99.9% data integrity for locally stored delivery records
- NFR13: Automatic state restoration if app crashes during active delivery workflow
- NFR14: App functions identically online or offline (no feature degradation)
- NFR15: Local database supports 500+ delivery records without performance degradation
- NFR16: Offline mode supports continuous operation for 8+ hours (typical driver shift duration)
- NFR17: 95%+ sync success rate on first attempt when connectivity restored
- NFR18: Automatic retry logic resolves 98%+ of sync failures without driver intervention
- NFR19: Sync queue handles 100+ pending records without data corruption
- NFR20: <1% crash rate across all driver sessions

**Security**
- NFR21: All API requests authenticated using JWT tokens (expiration: 24 hours)
- NFR22: Biometric authentication uses device secure enclave (Face ID / Touch ID)
- NFR23: Device binding prevents account access from unauthorized devices
- NFR24: Session persistence uses encrypted AsyncStorage
- NFR25: All data transmitted over HTTPS (TLS 1.2+)
- NFR26: Location data, photos, and signatures encrypted at rest using SQLCipher
- NFR27: Biometric data never leaves device (leveraging device secure enclave)
- NFR28: Device ID stored securely using platform keychain/keystore
- NFR29: GPS tracking only active during active delivery route
- NFR30: Camera access requires explicit user permission with in-app rationale
- NFR31: Location data retention: 90 days, then archived/deleted per company policy
- NFR32: User can request data export (GDPR compliance) and account deletion

**Scalability**
- NFR33: System supports 100+ concurrent drivers without performance degradation
- NFR34: Database handles 10,000+ delivery records per day without query performance impact
- NFR35: API supports 1,000+ sync requests per minute (peak sync after drivers return online)
- NFR36: Architecture supports 10x user growth (from 100 to 1,000 drivers) with <10% performance degradation
- NFR37: Horizontal scaling capability for backend services (Control Tower API)
- NFR38: Database partitioning strategy for multi-depot deployment

**Integration**
- NFR39: REST API integration for route assignment and status updates
- NFR40: API response time: <200ms for 95th percentile of requests
- NFR41: Automatic retry with exponential backoff for failed API calls
- NFR42: API versioning to support backward compatibility
- NFR43: Settlement QR code validation API with <500ms response time
- NFR44: Package inventory verification API with batch query support
- NFR45: Real-time inventory synchronization when packages scanned
- NFR46: Navigation integration (Google Maps / Waze) with deep linking
- NFR47: Push notification delivery (APNs for iOS, FCM for Android)
- NFR48: 99%+ notification delivery success rate for route assignments and alerts

**Usability**
- NFR49: Complete French and Arabic language support
- NFR50: Automatic RTL (right-to-left) layout for Arabic
- NFR51: Language switch applies immediately without app restart
- NFR52: All text, error messages, and notifications localized
- NFR53: Responsive layout supports screen sizes from 4.7" (iPhone SE) to 6.7" (iPhone Pro Max)
- NFR54: Touch targets minimum 44x44 pixels for accessibility
- NFR55: Sufficient color contrast ratio (4.5:1) meets WCAG AA standards
- NFR56: Graceful degradation on low-end devices (<2GB RAM) with reduced image quality
- NFR57: Clear, actionable error messages in user's selected language
- NFR58: Network errors display specific guidance (e.g., "Check your internet connection")
- NFR59: Graceful degradation when permissions denied (e.g., camera access denied → manual package entry option)
- NFR60: Automatic retry with user notification for transient failures
- NFR61: Screen reader support (VoiceOver for iOS, TalkBack for Android)
- NFR62: WCAG AA compliance for accessibility

### Additional Requirements

**Architecture & Infrastructure**
- React Native 0.83.1 for cross-platform iOS + Android development
- Feature-based modular architecture with vertical slice methodology
- SQLite database as primary source of truth (offline-first)
- Redux state management with Redux Persist for session persistence
- Mock-first development with strict TypeScript for type safety
- Background sync worker with automatic retry logic
- Connectivity monitoring (NetInfo) with real-time status detection
- SQLCipher encryption for data at rest
- Platform-specific biometric integration (react-native-biometrics)

**Integration & External Services**
- Control Tower API integration for route assignment and delivery status
- Warehouse App integration for inventory validation and settlement
- Google Maps / Waze navigation integration via deep linking
- Push notification services (APNs for iOS, FCM for Android)
- QR code scanning and generation libraries
- Camera integration for POD photo capture
- GPS tracking for location monitoring
- Signature capture for delivery confirmation

**Monitoring & Logging**
- Sentry integration for JavaScript error tracking
- React Native performance API for performance monitoring
- Comprehensive logging for sync operations
- Integration test coverage >80% for all internal integrations
- Production error tracking and performance analytics

**Development Requirements**
- Strict TypeScript configuration (strict mode enabled)
- Unit tests for all business logic
- Integration tests for sync pipeline and navigation flows
- Platform testing (iOS and Android) for all features
- Accessibility testing with VoiceOver and TalkBack
- Performance testing for 60fps animations

**Responsive Design**
- Phone screen sizes: Small (<375px), Standard (375-413px), Large (414px+)
- NativeWind breakpoints for adaptive layouts
- Safe area handling for device notches and home indicators
- Portrait-only orientation (landscape not supported in Phase 1-6)
- Full-width buttons on small screens, side-by-side on standard+

**Accessibility Requirements**
- WCAG AA compliance (minimum 4.5:1 contrast ratio for normal text)
- Touch targets: 44x44pt minimum (iOS HIG), 48x48dp (Android)
- Screen reader support (VoiceOver, TalkBack) with proper accessibility labels
- Keyboard navigation support (for future tablet support)
- RTL support for Arabic language with automatic layout mirroring
- Live regions for dynamic content announcements
- Focus management for modals and dialogs

### FR Coverage Map

**Epic 0: Capacitor Migration**
- Platform migration from React Native to Capacitor + Vite
- Vite build configuration for fast HMR/live reload
- Capacitor native project initialization
- Storage layer migration (AsyncStorage → Capacitor Preferences)
- Database service migration (react-native-quick-sqlite → @capacitor-community/sqlite)
- Biometric authentication migration (react-native-biometrics → @capacitor/local-authentication)
- Network connectivity migration (@react-native-community/netinfo → @capacitor/network)
- Navigation system migration (React Navigation → React Router DOM)
- UI components web compatibility (react-native-web)
- Integration testing and validation

**Epic 1: Identity & Access**
- FR1: Email/password authentication
- FR2: Biometric authentication (Face ID / Touch ID)
- FR3: Device registration and binding
- FR4: Persistent authentication sessions
- FR5: Device binding validation
- FR6: Secure logout

**Epic 2: Offline Data Foundation**
- FR21: Local data storage for offline operation
- FR31: SQLite database as primary source of truth
- FR32: Real-time connectivity detection
- FR33: API request queuing when offline
- FR34: Automatic sync when connectivity restored
- FR35: Clear connectivity status indicators
- FR36: Sync conflict resolution (last-write-wins with timestamps)
- FR37: Zero data loss guarantee

**Epic 3: Route Management**
- FR7: Route download from Control Tower
- FR8: Delivery list view
- FR9: Optimized delivery sequencing
- FR10: Navigation integration (Google Maps / Waze)
- FR11: Route progress tracking
- FR12: Delivery detail view

**Epic 4: Delivery Execution**
- FR13: Pre-trip checklist
- FR14: QR code package scanning
- FR15: Inventory validation
- FR16: Route start functionality
- FR17: Multi-step delivery status workflow
- FR18: GPS coordinate capture
- FR19: Photo capture
- FR20: Signature capture
- FR22: Delivery exception reporting
- FR23: Exception evidence (photos, voice notes)
- FR24: Complete audit trail

**Epic 5: Financial Management**
- FR25: Real-time cash ledger
- FR26: Automatic balance calculation
- FR27: Change calculator utility
- FR28: Settlement QR code generation
- FR29: Settlement data validation
- FR30: Warehouse QR code scanning

**Epic 6: Communication & Notifications**
- FR38: Route assignment notifications
- FR39: Delivery issue alerts
- FR40: Settlement confirmations
- FR41: Connectivity status notifications
- FR42: Quiet hours respect

**Epic 7: User Experience & Settings**
- FR43: Profile dashboard
- FR44: Language toggle (French / Arabic)
- FR45: RTL layout support
- FR46: Appearance customization
- FR47: Delivery history and statistics

**Epic 8: System Integration**
- FR48: Control Tower integration
- FR49: Warehouse App integration
- FR50: API endpoints for status queries
- FR51: Real-time location tracking
- FR52: Audit trail access

## Epic List

### Epic 0: Capacitor Migration ✅ DONE

Migrate the entire platform from React Native to Capacitor + Vite for easier builds with live reload, while preserving all business logic and data.

**Purpose:** Platform migration for improved developer experience and simpler build process

**Status:** ✅ COMPLETE - All 9 stories delivered
**Retrospective:** [epic-0-retrospective-2025-12-30.md](../implementation-artifacts/epic-0-retrospective-2025-12-30.md)

**Implementation Notes:** ✅ FOUNDATION COMPLETE - All existing stories from Epic 1-8 remain intact. Platform infrastructure migrated (Vite, Capacitor, storage, database, biometrics, network, navigation, web compatibility). Business logic, database schemas, and UI preserved.

### Epic 1: Identity & Access

Drivers can securely authenticate, register their device, and access the app with biometric convenience.

**FRs covered:** FR1, FR2, FR3, FR4, FR5, FR6

**Implementation Notes:** This epic implements Phase 1 remediation (navigation structure, device registration, biometric setup). Complete authentication system enabling secure access. Standalone value - enables all future epics by providing authenticated access.

### Epic 2: Offline Data Foundation

Drivers can work confidently regardless of connectivity - data saves automatically and syncs when connection returns.

**FRs covered:** FR21, FR31, FR32, FR33, FR34, FR35, FR36, FR37

**Implementation Notes:** SQLite database, sync queue worker, connectivity monitoring (NetInfo), conflict resolution. Complete offline-first data layer. Drivers can use the app completely offline. Enables all delivery and financial epics by ensuring data reliability.

### Epic 3: Route Management

Drivers can download assigned routes, view delivery lists, and access navigation to customer locations.

**FRs covered:** FR7, FR8, FR9, FR10, FR11, FR12

**Implementation Notes:** Route download API, delivery list UI, navigation deep-linking (Google Maps/Waze), progress tracking. Uses Epic 1 (auth) and Epic 2 (offline data). Delivers standalone route management value.

### Epic 4: Delivery Execution

Drivers can complete deliveries with comprehensive proof-of-delivery capture (GPS, photos, signatures) and exception handling.

**FRs covered:** FR13, FR14, FR15, FR16, FR17, FR18, FR19, FR20, FR22, FR23, FR24

**Implementation Notes:** Pre-trip inventory (QR scanning), multi-step delivery workflow, POD capture (GPS, photos, signatures), exception reporting with evidence, audit trail. Core delivery productivity. Builds on Epics 1-3.

### Epic 5: Financial Management

Drivers can track cash transactions, calculate change, and generate settlement QR codes for end-of-day reconciliation.

**FRs covered:** FR25, FR26, FR27, FR28, FR29, FR30

**Implementation Notes:** Cash ledger with real-time updates, automatic calculation engine, change calculator, settlement QR generation, warehouse scanning integration. Complete financial workflow. Builds on Epic 4 delivery data.

### Epic 6: Communication & Notifications

Drivers receive timely push notifications for route assignments, delivery alerts, and settlement confirmations.

**FRs covered:** FR38, FR39, FR40, FR41, FR42

**Implementation Notes:** Push notification integration (APNs/FCM), notification handling, quiet hours enforcement. Enhances all other epics with proactive communication.

### Epic 7: User Experience & Settings

Drivers can toggle between French/Arabic languages, view their profile, and customize app preferences.

**FRs covered:** FR43, FR44, FR45, FR46, FR47

**Implementation Notes:** Profile dashboard, language toggle with RTL support, theme customization, delivery history. Complete personalization and localization. Enhances all other epics with better UX.

### Epic 8: System Integration

Driver app integrates seamlessly with Control Tower (dispatch) and Warehouse App (inventory/settlement).

**FRs covered:** FR48, FR49, FR50, FR51, FR52

**Implementation Notes:** REST API integration with Control Tower and Warehouse App, API endpoints, real-time location tracking, audit trail API. Complete integration layer. Enables real-time logistics ecosystem connectivity.

---

## Epic 0: Capacitor Migration

Migrate the entire platform from React Native to Capacitor + Vite for easier builds with live reload, while preserving all business logic and data.

**Purpose:** Platform migration for improved developer experience and simpler build process

**Implementation Notes:** This is a foundational migration epic that MUST be completed before continuing with other epics. All existing stories from Epic 1-8 will remain intact - this epic only changes the underlying platform infrastructure. Business logic, database schemas, and UI will be preserved.

### Story 0.1: Vite Build Configuration

As a developer,
I want to replace Metro bundler with Vite for the build system,
So that I can have fast hot module replacement and live reload during development.

**Acceptance Criteria:**

**Given** the project is currently using Metro bundler
**When** Vite is configured
**Then** the system builds the React app for web
**And** hot module replacement works during development
**And** TypeScript compilation is integrated
**And** Tailwind CSS styles are preserved

**Given** Vite is configured
**When** I run `npm run dev`
**Then** the Vite dev server starts
**And** the app is accessible at http://localhost:5173
**And** file changes trigger fast HMR updates

**Given** the build process
**When** I run `npm run build`
**Then** TypeScript compiles without errors
**And** assets are bundled to the `dist/` directory
**And** the build is optimized for production

**Technical Requirements:**
- Install `vite`, `@vitejs/plugin-react`, `vite-tsconfig-paths`
- Create `vite.config.ts` with React plugin and path aliases
- Create `index.html` as web entry point
- Update `package.json` scripts: `dev`, `build`, `preview`
- Configure `postcss.config.js` for Tailwind CSS
- Update `tsconfig.json` for Vite module resolution
- Preserve existing Tailwind config and brand colors

**Requirements Fulfilled:** Developer experience improvement - fast HMR/live reload

---

### Story 0.2: Capacitor Project Initialization

As a developer,
I want to initialize Capacitor for iOS and Android platforms,
So that I can build native mobile apps from the web codebase.

**Acceptance Criteria:**

**Given** Vite build is working
**When** Capacitor is initialized
**Then** the `capacitor.config.ts` file is created with app configuration
**And** iOS and Android platforms are added
**And** the native project folders are created

**Given** Capacitor is initialized
**When** I run `npm run ios`
**Then** the web app builds to `dist/`
**And** files sync to the iOS native project
**And** Xcode opens with the iOS project

**Given** Capacitor is initialized
**When** I run `npm run android`
**Then** the web app builds to `dist/`
**And** files sync to the Android native project
**And** Android Studio opens with the Android project

**Given** the app configuration
**When** `capacitor.config.ts` is inspected
**Then** it contains:
**And** appId: `com.wazndriver.app`
**And** appName: `WAZN Driver`
**And** webDir: `dist`
**And** iOS and Android server configurations
**And** Plugin configurations (SplashScreen, LocalAuthentication, etc.)

**Technical Requirements:**
- Install `@capacitor/core`, `@capacitor/cli`, `@capacitor/ios`, `@capacitor/android`
- Install core plugins: `@capacitor/app`, `@capacitor/haptics`, `@capacitor/keyboard`, `@capacitor/status-bar`
- Run `npx cap init` to initialize
- Run `npx cap add ios` and `npx cap add android`
- Create `capacitor.config.ts` with all configurations
- Update `package.json` with `ios`, `android`, and `sync` scripts

**Requirements Fulfilled:** Native mobile app infrastructure

---

### Story 0.3: Storage Layer Migration

As a developer,
I want to migrate from AsyncStorage to Capacitor Preferences,
So that the app's storage layer works with Capacitor.

**Acceptance Criteria:**

**Given** the app currently uses AsyncStorage
**When** the migration is complete
**Then** AsyncStorage is replaced with `@capacitor/preferences`
**And** Redux Persist uses the new storage engine
**And** All existing persisted data works identically

**Given** Redux Persist is configured
**When** the app launches
**Then** auth state is persisted across app restarts
**And** language preference is persisted
**And** user preferences are persisted

**Given** the storage migration
**When** `capacitorStorage` service is created
**Then** it implements the storage interface required by Redux Persist
**And** provides `getItem`, `setItem`, `removeItem` methods
**And** wraps Capacitor Preferences API

**Technical Requirements:**
- Install `@capacitor/preferences`
- Create `src/services/storage/CapacitorStorageService.ts`
- Update `src/core/store/store.ts` to use capacitorStorage
- Remove `@react-native-async-storage/async-storage` dependency
- Test Redux Persist with new storage engine

**Requirements Fulfilled:** Storage compatibility with Capacitor

---

### Story 0.4: Database Service Migration

As a developer,
I want to migrate from react-native-quick-sqlite to @capacitor-community/sqlite,
So that the offline database works with Capacitor.

**Acceptance Criteria:**

**Given** the app currently uses react-native-quick-sqlite
**When** the migration is complete
**Then** the database service uses `@capacitor-community/sqlite`
**And** all existing database schemas are preserved
**And** all existing queries work identically

**Given** the database service
**When** the app launches
**Then** the database opens successfully
**And** migrations run if needed
**And** data is persisted across app restarts

**Given** existing data exists
**When** the migration runs
**Then** a data export/import utility preserves all data
**And** no data is lost during the migration
**And** the new database is fully functional

**Technical Requirements:**
- Install `@capacitor-community/sqlite`
- Create `src/services/database/CapacitorDatabaseService.ts` with identical API
- Create `src/services/database/DataMigrationUtility.ts` for data export/import
- Update all repository files to use the new database service
- Test migration on physical devices
- Ensure SQLCipher encryption is still supported

**Requirements Fulfilled:** Database compatibility with Capacitor (HIGHEST RISK)

---

### Story 0.5: Biometric Authentication Migration

As a developer,
I want to migrate from react-native-biometrics to @capacitor/local-authentication,
So that biometric authentication works with Capacitor.

**Acceptance Criteria:**

**Given** the app currently uses react-native-biometrics
**When** the migration is complete
**Then** biometric authentication uses `@capacitor/local-authentication`
**And** Face ID / Touch ID work identically on iOS
**And** fingerprint authentication works identically on Android

**Given** the biometric service
**When** a user enables biometric authentication
**Then** the device's biometric capability is detected
**And** the user is prompted for authentication
**And** success/failure is handled correctly

**Given** biometric authentication
**When** a user with biometric enabled logs in
**Then** the "Use Face ID / Touch ID" button appears
**And** tapping it prompts for biometric authentication
**And** successful authentication logs the user in

**Technical Requirements:**
- Install `@capacitor/local-authentication`
- Update `src/services/biometric/biometricService.ts`
- Replace react-native-biometrics API calls with Capacitor Local Authentication
- Test Face ID on iOS, fingerprint on Android
- Handle unavailable biometrics gracefully

**Requirements Fulfilled:** Biometric authentication compatibility with Capacitor

---

### Story 0.6: Network Connectivity Migration

As a developer,
I want to migrate from @react-native-community/netinfo to @capacitor/network,
So that connectivity monitoring works with Capacitor.

**Acceptance Criteria:**

**Given** the app currently uses @react-native-community/netinfo
**When** the migration is complete
**Then** connectivity monitoring uses `@capacitor/network`
**And** network status changes are detected in real-time
**And** offline mode works identically

**Given** the connectivity monitor
**When** the network status changes
**Then** Redux state is updated with `isConnected` status
**And** the sync worker is triggered when coming online
**And** the offline banner is shown/hidden

**Given** connectivity monitoring
**When** the app is offline
**Then** "You're offline - continue working, data will sync later" message appears
**When** connectivity returns
**Then** "You're back online - syncing your data" message appears

**Technical Requirements:**
- Install `@capacitor/network`
- Update `src/services/offline/ConnectivityMonitor.ts`
- Replace NetInfo API calls with Capacitor Network API
- Test network transitions (offline → online → offline)
- Verify Redux state updates

**Requirements Fulfilled:** Network connectivity monitoring with Capacitor

---

### Story 0.7: Navigation System Migration

As a developer,
I want to migrate from React Navigation to React Router DOM,
So that navigation works with the web-based Capacitor app.

**Acceptance Criteria:**

**Given** the app currently uses React Navigation
**When** the migration is complete
**Then** navigation uses React Router DOM
**And** all screen routes are defined
**And** authentication-based routing works

**Given** the navigation system
**When** a user is not authenticated
**Then** they are redirected to the login screen
**When** they log in successfully
**Then** they are redirected to the main app

**Given** the navigation structure
**When** React Router is configured
**Then** `src/core/navigation/Router.tsx` contains route definitions
**And** `src/core/navigation/routes.tsx` contains path constants
**And** all screen components use `useNavigate` instead of `useNavigation`

**Given** navigation patterns
**When** deep linking is used
**Then** external navigation integrations (Google Maps, Waze) still work
**And** back button handling is implemented via Capacitor App API

**Technical Requirements:**
- Install `react-router-dom`
- Create `src/core/navigation/Router.tsx` with BrowserRouter
- Create `src/core/navigation/routes.tsx` with route constants
- Create navigation guards for authenticated routes
- Update all screen components to use `useNavigate`
- Implement back button handling with `App.addListener('backButton')`
- Test all navigation flows

**Requirements Fulfilled:** Navigation system compatibility with Capacitor (HIGH RISK)

---

### Story 0.8: UI Components Web Compatibility

As a developer,
I want to ensure all UI components work in a web/Capacitor environment,
So that the app's UI renders correctly after migration.

**Acceptance Criteria:**

**Given** the app currently uses React Native components
**When** react-native-web is configured
**Then** all React Native components render as web equivalents
**And** Tailwind CSS styles are preserved
**And** NativeWind classes work correctly

**Given** UI component migration
**When** core components are inspected
**Then** `View` renders as `<div>`
**And** `Text` renders as `<span>` or `<p>`
**And** `ScrollView` renders as scrollable container
**And** `TouchableOpacity` renders as clickable element

**Given** the UI components
**When** tested in web browser
**Then** all screens render correctly
**And** navigation works
**And** user interactions (taps, inputs) work

**Technical Requirements:**
- Install `react-native-web`
- Configure Vite to handle react-native-web
- Update SafeAreaView usage for web compatibility
- Test all screens in web browser
- Verify Tailwind CSS styles apply correctly

**Requirements Fulfilled:** UI components work in web/Capacitor environment

---

### Story 0.9: Integration Testing & Validation

As a developer,
I want to comprehensively test the migrated app,
So that all functionality works correctly after the Capacitor migration.

**Acceptance Criteria:**

**Given** all previous migration stories are complete
**When** integration testing is performed
**Then** all core functionality is validated
**And** any issues are documented and fixed

**Given** the migrated app
**When** tested in web browser
**Then** all screens render correctly
**And** navigation works
**And** data persistence works
**And** authentication works

**Given** the migrated app
**When** tested on iOS simulator/device
**Then** the app builds and runs successfully
**And** all native features work (biometrics, network, storage)
**And** live reload works during development

**Given** the migrated app
**When** tested on Android emulator/device
**Then** the app builds and runs successfully
**And** all native features work
**And** live reload works during development

**Given** testing validation
**When** critical functionality is tested
**Then** authentication flow works end-to-end
**And** database operations work correctly
**And** offline mode works correctly
**And** sync functionality works

**Technical Requirements:**
- Run Jest unit tests and fix any issues
- Test in Chrome/Safari web browsers
- Test on iOS simulator and physical device
- Test on Android emulator and physical device
- Validate live reload functionality
- Document any remaining issues or limitations
- Create rollback plan if critical issues are found

**Requirements Fulfilled:** Complete validation of Capacitor migration

---

## Epic 1: Identity & Access

Drivers can securely authenticate, register their device, and access the app with biometric convenience.

**FRs covered:** FR1, FR2, FR3, FR4, FR5, FR6

### Story 1.1: Navigation Structure

As a driver,
I want the app to have proper navigation between screens,
So that I can move through the authentication flow and access the main app.

**Acceptance Criteria:**

**Given** the app launches
**When** the Splash screen completes session check
**Then** the app navigates to the appropriate screen based on authentication state
**And** if authenticated, displays the MainTabNavigator
**And** if not authenticated, displays the AuthStack with LoginScreen

**Given** a driver is not authenticated
**When** they complete login successfully
**Then** they are navigated to the MainTabNavigator
**And** the authentication state is persisted

**Given** a driver is authenticated
**When** they logout
**Then** they are returned to the AuthStack LoginScreen
**And** all session data is cleared

**Technical Requirements:**
- Create `src/app/navigation/RootNavigator.tsx` with context-based navigation switching
- Create `src/app/navigation/AuthStack.tsx` as Native Stack Navigator (SplashScreen, LoginScreen, DeviceRegistrationScreen, BiometricSetupScreen)
- Create `src/app/navigation/MainTabNavigator.tsx` as Bottom Tabs Navigator (placeholder tabs for future epics)
- Update `App.tsx` to include NavigationContainer with RootNavigator
- Ensure all navigation references in existing screens resolve correctly

**Requirements Fulfilled:** FR4 (persistent sessions), FR6 (secure logout)

---

### Story 1.2: Login Screen Enhancement

As a driver,
I want to login with email/password or use biometric authentication if enabled,
So that I can quickly and securely access the app.

**Acceptance Criteria:**

**Given** a driver is on the Login Screen
**When** they enter valid email and password credentials
**Then** the system authenticates them via mock API
**And** stores the authentication token
**And** navigates them to the appropriate next screen (device registration or main app)

**Given** a driver has enabled biometric authentication
**When** they tap the biometric login button
**Then** the system prompts for Face ID / Touch ID
**And** if biometric authentication succeeds, logs them in
**And** if biometric authentication fails, shows error message
**And** if biometric not available, hides the biometric login option

**Given** a driver enters invalid credentials
**When** they attempt to login
**Then** the system displays a clear error message in their selected language
**And** does not navigate away from login screen

**Technical Requirements:**
- Replace "Coming soon" alert in LoginScreen biometric button with actual biometric auth flow
- If biometric not set up yet: navigate to BiometricSetupScreen
- If biometric enabled: offer Face ID / Touch ID login option
- Integrate with device registration flow (Story 1.3)
- Ensure error messages are localized (French/Arabic)

**Requirements Fulfilled:** FR1 (email/password auth), FR2 (biometric auth), FR4 (persistent sessions)

---

### Story 1.3: Device Registration Flow

As a driver,
I want to register my device during first-time setup,
So that my account is bound to my physical device for security.

**Acceptance Criteria:**

**Given** a driver has completed login
**When** their device is not yet registered
**Then** they are navigated to DeviceRegistrationScreen
**And** the screen explains device binding (one account per device)
**And** displays device information (device name, unique ID)

**Given** a driver is on DeviceRegistrationScreen
**When** they confirm device registration
**Then** the system generates a unique device ID
**And** registers the device with the backend via API
**And** stores the device ID securely in Redux
**And** marks the device as registered in auth state
**And** navigates to the next screen (biometric setup or main app)

**Given** a driver attempts to register an already-registered device
**When** the device is bound to another account
**Then** the system prevents registration
**And** displays a clear error message explaining one-device-per-account policy
**And** offers contact support option

**Technical Requirements:**
- Create `src/features/auth/screens/DeviceRegistrationScreen.tsx`
- Implement device binding logic with unique device ID generation
- Store device ID securely using platform keychain/keystore (NFR28)
- Enforce one-driver-per-device policy (FR5)
- Integrate with existing Redux state (setDeviceRegistered action)

**Requirements Fulfilled:** FR3 (device registration), FR5 (device binding validation), NFR23 (device binding), NFR28 (secure device ID storage)

---

### Story 1.4: Biometric Setup Flow

As a driver,
I want to enable biometric authentication for quick login,
So that I can securely access the app with Face ID or Touch ID.

**Acceptance Criteria:**

**Given** a driver has completed device registration
**When** they have not yet set up biometric authentication
**Then** they are navigated to BiometricSetupScreen
**And** the screen explains biometric authentication benefits
**And** offers an enable/disable toggle

**Given** a driver is on BiometricSetupScreen
**When** they enable biometric authentication
**Then** the system checks if Face ID / Touch ID is available on the device
**And** if available, prompts them to authenticate with biometrics
**And** if authentication succeeds, saves preference to Redux
**And** marks biometric as enabled in auth state
**And** navigates to the main app

**Given** a driver enables biometric authentication
**When** their device does not support biometrics
**Then** the system displays a clear message that biometrics are unavailable
**And** automatically disables the biometric toggle
**And** allows them to continue to main app without biometrics

**Given** a driver has biometric authentication enabled
**When** they later return to BiometricSetupScreen from settings
**Then** they can disable biometric authentication
**And** the preference is saved to Redux
**And** future logins will not offer biometric option

**Technical Requirements:**
- ✅ `@capgo/capacitor-native-biometric` package is already installed (Epic 0)
- Create `src/features/auth/screens/BiometricSetupScreen.tsx`
- Test biometric availability using @capgo/capacitor-native-biometric API
- Save preference using existing setBiometricEnabled Redux action
- Ensure biometric data never leaves device (NFR22, NFR27)
- Use device secure enclave for biometric operations

**Requirements Fulfilled:** FR2 (biometric auth), NFR22 (secure enclave), NFR27 (biometric data stays on device)

---

## Epic 2: Offline Data Foundation

Drivers can work confidently regardless of connectivity - data saves automatically and syncs when connection returns.

**FRs covered:** FR21, FR31, FR32, FR33, FR34, FR35, FR36, FR37

### Story 2.1: SQLite Database Schema

As a system,
I want a well-structured SQLite database schema,
So that all driver and delivery data can be stored reliably as the primary source of truth.

**Acceptance Criteria:**

**Given** the app is launched
**When** the database is initialized for the first time
**Then** the system creates all required tables with proper schemas
**And** applies SQLCipher encryption for data at rest (NFR26)
**And** creates indexes for frequently queried columns
**And** establishes foreign key relationships between tables

**Given** the database schema exists
**When** inspected, it includes tables for:
**Then** `users` - driver account information
**And** `devices` - device registration and binding
**And** `routes` - assigned delivery routes
**And** `deliveries` - individual delivery records
**And** `delivery_events` - audit trail for delivery status changes
**And** `cash_transactions` - financial transaction records
**And** `sync_queue` - pending API requests for offline sync
**And** `settings` - app preferences and configuration

**Given** database migration is required
**When** the app version updates with schema changes
**Then** the system applies migrations incrementally
**And** preserves existing data
**And** rolls back safely if migration fails

**Technical Requirements:**
- ✅ `@capacitor-community/sqlite` package is already configured (Epic 0)
- Define TypeScript interfaces for all entities
- Implement SQLCipher encryption for sensitive data (NFR26)
- Create migration scripts for schema versioning
- Ensure schema supports 500+ delivery records without performance degradation (NFR15)
- Database queries return results within 100ms for typical operations (NFR3)

**Requirements Fulfilled:** FR31 (SQLite as source of truth), NFR3 (query performance), NFR15 (500+ records), NFR26 (encryption at rest)

---

### Story 2.2: Connectivity Monitoring

As a driver,
I want the app to detect my network connectivity status in real-time,
So that I always know whether I'm working online or offline.

**Acceptance Criteria:**

**Given** the app is running
**When** network connectivity changes (online → offline or offline → online)
**Then** the system detects the change within 2 seconds (NFR7)
**And** updates the global connectivity state in Redux
**And** triggers appropriate sync actions when coming online

**Given** a driver is using the app
**When** they are offline
**Then** a clear connectivity indicator is displayed (SyncBanner component from UX spec)
**And** the indicator shows "Offline - Data will sync when connection returns"
**And** the indicator is visible on all screens

**Given** a driver is using the app
**When** they are online with pending changes
**Then** the connectivity indicator shows "Syncing..."
**And** displays count of pending items
**And** updates to "All synced" when complete

**Given** connectivity status changes
**When** transitioning from offline to online
**Then** the system displays a notification: "You're back online - syncing your data"
**When** transitioning from online to offline
**Then** the system displays a notification: "You're offline - continue working, data will sync later" (FR41)

**Technical Requirements:**
- ✅ `@capacitor/network` package is already configured (Epic 0)
- Create `src/features/offline/services/connectivityMonitor.ts`
- Store connectivity state in Redux (isConnected, lastChangeTime)
- Emit connectivity change events to trigger sync worker
- Support connectivity status change notifications (FR41)
- Ensure detection completes within 2 seconds (NFR7)

**Requirements Fulfilled:** FR32 (real-time connectivity detection), FR35 (clear indicators), FR41 (connectivity notifications), NFR7 (2-second detection)

---

### Story 2.3: Offline Data Storage

As a driver,
I want all my delivery data saved automatically to the local database,
So that I can work confidently even without internet connection.

**Acceptance Criteria:**

**Given** a driver completes any action (delivery update, status change, photo capture)
**When** the action is performed
**Then** the system saves the data to SQLite database immediately
**And** the database is the primary source of truth (FR31)
**And** the save operation completes within 100ms (NFR3)

**Given** a driver is offline
**When** they create, update, or delete any data
**Then** all changes are saved to local database
**And** the app functions identically to online mode (NFR14)
**And** no features are degraded due to offline status

**Given** the local database exists
**When** data is queried
**Then** queries return results within 100ms for typical operations (NFR3)
**And** the database supports 500+ delivery records without performance degradation (NFR15)
**And** 99.9% data integrity is maintained (NFR12)

**Given** the app crashes during active delivery workflow
**When** the app restarts
**Then** the system restores the last state automatically from local database (NFR13)
**And** no data is lost
**And** the driver can continue exactly where they left off

**Technical Requirements:**
- Create data access layer: `src/services/database/` with repositories for each entity
- Implement CRUD operations for all entities (User, Route, Delivery, CashTransaction, etc.)
- Use SQLite as primary data source - all reads come from database first
- Ensure zero data loss across connectivity transitions (NFR11, FR37)
- Support offline operation for 8+ hours (NFR16)
- Automatic state restoration after crashes (NFR13)

**Requirements Fulfilled:** FR21 (local storage for offline), FR31 (SQLite as source of truth), FR37 (zero data loss), NFR11 (zero data loss), NFR12 (99.9% integrity), NFR13 (state restoration), NFR14 (no feature degradation offline), NFR15 (500+ records), NFR16 (8+ hours offline)

---

### Story 2.4: Sync Queue Worker

As a driver,
I want my offline changes to sync automatically when I regain connectivity,
So that my data is always backed up and visible to the dispatch team.

**Acceptance Criteria:**

**Given** a driver is offline
**When** they perform any action that requires API sync
**Then** the system queues the API request in the sync_queue table
**And** marks the request as "pending"
**And** stores the request payload and endpoint information

**Given** there are pending sync requests
**When** connectivity is restored
**Then** the sync worker processes the queue automatically
**And** sends requests to Control Tower API in sequence
**And** marks successful requests as "synced"
**And** marks failed requests for retry

**Given** a sync request fails
**When** the failure is transient (network timeout, server error)
**Then** the system retries with exponential backoff: 30s, 60s, 120s, 300s, 600s (NFR6)
**And** displays retry status to driver
**And** resolves 98%+ of failures without driver intervention (NFR18)

**Given** multiple offline changes were made to the same record
**When** syncing occurs
**Then** the system uses last-write-wins with timestamp resolution for conflict handling (FR36)
**And** preserves the most recent change
**And** logs all conflict resolutions for audit trail

**Given** there are 100+ pending sync records
**When** connectivity is restored
**Then** the sync worker processes all records within 30 seconds (NFR5)
**And** maintains 95%+ sync success rate on first attempt (NFR17)
**And** handles the queue without data corruption (NFR19)

**Technical Requirements:**
- Create `src/features/offline/services/syncWorker.ts` as background worker
- Implement queue processing with prioritization (deliveries > cash > settings)
- Integrate with connectivity monitor to trigger on connection restoration
- Use exponential backoff retry logic (NFR6)
- Implement conflict resolution: last-write-wins with timestamps (FR36)
- Ensure 95%+ first-attempt success rate (NFR17)
- Process 100 records within 30 seconds (NFR5)
- Handle 100+ pending records without corruption (NFR19)

**Requirements Fulfilled:** FR33 (queue API requests when offline), FR34 (automatic sync when online), FR36 (sync conflict resolution), NFR5 (100 records in 30s), NFR6 (exponential backoff), NFR17 (95%+ first-attempt success), NFR18 (98%+ auto-resolve), NFR19 (100+ record handling)

---

## Epic 3: Route Management

Drivers can download assigned routes, view delivery lists, and access navigation to customer locations.

**FRs covered:** FR7, FR8, FR9, FR10, FR11, FR12

### Story 3.1: Route Download & Storage

As a driver,
I want to download my assigned route from Control Tower,
So that I can see all my deliveries for the day and begin my route.

**Acceptance Criteria:**

**Given** a driver is logged in
**When** they navigate to the Route screen
**Then** the system checks for assigned routes in local database first
**And** if no route exists, fetches from Control Tower API
**And** if a route exists, displays it while checking for updates in background

**Given** a new route is available from Control Tower
**When** the route is downloaded
**Then** the system saves all route data to SQLite database
**And** saves associated delivery records
**And** saves package inventory data
**And** marks the route as "downloaded"
**And** displays the route with delivery count and total packages

**Given** a driver is offline
**When** they navigate to the Route screen
**Then** the system displays the cached route from local database
**And** shows a "Route loaded from offline storage" message
**And** allows them to proceed with pre-shift checklist

**Given** a route download fails
**When** the API call fails due to network or server error
**Then** the system displays a clear error message
**And** offers retry option
**And** if offline, shows "Cannot download route - you're offline" with guidance

**Technical Requirements:**
- Create `src/features/route/services/routeApi.ts` for Control Tower integration
- Create `src/features/route/screens/RouteScreen.tsx` as main route view
- Store routes and deliveries in SQLite (uses Epic 2 database)
- Implement API retry with exponential backoff (NFR41)
- API response time: <200ms for 95th percentile (NFR40)
- Support for API versioning (NFR42)

**Requirements Fulfilled:** FR7 (route download), FR21 (offline data storage), NFR40 (API response time), NFR41 (retry logic), NFR42 (API versioning)

---

### Story 3.2: Delivery List Screen

As a driver,
I want to see a list of all deliveries in my route with their status,
So that I can quickly understand what deliveries remain and plan my approach.

**Acceptance Criteria:**

**Given** a driver has downloaded a route
**When** they view the delivery list
**Then** the system displays all deliveries in optimized sequence (FR9)
**And** shows delivery status for each (pending, in-progress, completed, failed)
**And** displays customer name, address, and package count for each delivery
**And** maintains 60fps scroll performance (NFR8)

**Given** the delivery list is displayed
**When** a driver views a delivery
**Then** they can see:
**And** Delivery sequence number (e.g., "Delivery 3 of 25")
**And** Customer name
**And** Delivery address
**And** Package count
**And** Status indicator (color-coded badge)
**And** Special instructions if present

**Given** a driver is on the delivery list
**When** deliveries are completed
**Then** the system updates route progress tracking in real-time (FR11)
**And** displays "X of Y deliveries completed" at top of screen
**And** shows remaining deliveries count
**And** updates completed deliveries to bottom of list or marks visually

**Given** a driver taps on a delivery in the list
**When** the tap occurs
**Then** the system navigates to Delivery Detail Screen (Story 3.3)
**And** passes the delivery ID as parameter

**Technical Requirements:**
- Create `src/features/route/screens/DeliveryListScreen.tsx`
- Use FlatList with optimized rendering for 60fps scrolling (NFR8, NFR9)
- Integrate with SQLite for data fetching (uses Epic 2)
- Implement progress tracking calculation
- Support delivery status filtering (all, pending, completed)
- Ensure responsive layout for 4.7" - 6.7" screens (NFR53)

**Requirements Fulfilled:** FR8 (delivery list view), FR9 (optimized sequencing), FR11 (route progress tracking), NFR8 (60fps scrolling), NFR9 (60fps animations), NFR53 (responsive design)

---

### Story 3.3: Delivery Detail View

As a driver,
I want to view comprehensive details for a specific delivery,
So that I have all the information I need to successfully complete the delivery.

**Acceptance Criteria:**

**Given** a driver is on the delivery list
**When** they tap on a delivery
**Then** the system navigates to the Delivery Detail Screen
**And** displays all delivery information in a clean, scannable format

**Given** the delivery detail screen is displayed
**When** a driver views the information
**Then** they can see:
**And** Customer name and phone number
**And** Full delivery address
**And** Package details (count, size, weight if available)
**And** Special delivery instructions (e.g., "Leave at door", "Call on arrival")
**And** Package QR codes for verification
**And** Current delivery status
**And** Delivery sequence number in route

**Given** a driver is viewing delivery details
**When** they are ready to navigate to the customer
**Then** they can tap "Navigate to Customer" button
**And** the system opens Google Maps or Waze with the destination address (Story 3.4)
**And** the delivery status updates to "in-progress"

**Given** a driver is viewing delivery details
**When** they want to start the delivery workflow
**Then** they can tap "Start Delivery" button
**And** the system navigates to the Delivery Execution workflow (Epic 4)

**Technical Requirements:**
- Create `src/features/route/screens/DeliveryDetailScreen.tsx`
- Use Card-based layout from UX design spec
- Implement tap-to-call for customer phone number
- Display special instructions prominently (Banner component)
- Show package QR codes for scanning during delivery
- Integrate with navigation (Story 3.4) and delivery execution (Epic 4)
- Support RTL layout for Arabic (NFR50)

**Requirements Fulfilled:** FR12 (delivery detail view), NFR49 (French/Arabic support), NFR50 (RTL support), NFR54 (44x44pt touch targets)

---

### Story 3.4: Navigation Integration

As a driver,
I want to open Google Maps or Waze for turn-by-turn navigation,
So that I can efficiently reach customer locations without leaving the driver app workflow.

**Acceptance Criteria:**

**Given** a driver is viewing delivery details
**When** they tap "Navigate to Customer" button
**Then** the system opens Google Maps or Waze with the destination address pre-filled
**And** the delivery status updates to "navigating" in the database
**And** the driver app remains running in background

**Given** navigation is launched
**When** Google Maps or Waze opens
**Then** the destination address is passed via deep link
**And** turn-by-turn navigation begins automatically
**And** the driver can close navigation and return to driver app

**Given** a driver has arrived at the customer location
**When** they return to the driver app from navigation
**Then** the delivery status is updated to "arrived"
**And** the system offers to proceed to delivery workflow (Epic 4)

**Given** Google Maps or Waze is not installed on the device
**When** the driver taps "Navigate"
**Then** the system displays a message: "Google Maps/Waze not installed - please install from app store"
**And** provides a link to the appropriate app store
**And** allows driver to proceed without navigation

**Technical Requirements:**
- Implement deep linking to Google Maps: `https://www.google.com/maps/search/?api=1&query={address}`
- Implement deep linking to Waze: `waze://?ll={lat},{lng}&navigate=yes`
- Create `src/services/navigation/deepLinkService.ts`
- Detect if Google Maps/Waze is installed using `Linking.canOpenURL()`
- Store navigation start time for audit trail
- Update delivery status when navigation begins (FR17 workflow)

**Requirements Fulfilled:** FR10 (navigation integration), NFR46 (Google Maps/Waze deep linking)

---

## Epic 4: Delivery Execution

Drivers can complete deliveries with comprehensive proof-of-delivery capture (GPS, photos, signatures) and exception handling.

**FRs covered:** FR13, FR14, FR15, FR16, FR17, FR18, FR19, FR20, FR22, FR23, FR24

### Story 4.1: Pre-Trip Inventory Workflow

As a driver,
I want to scan all package QR codes to verify my inventory before starting my route,
So that I can ensure I have all the correct packages and prevent disputes later.

**Acceptance Criteria:**

**Given** a driver has downloaded their route
**When** they navigate to the Pre-Shift screen
**Then** the system displays the pre-trip checklist
**And** shows total package count from route manifest
**And** displays "Scan packages to verify inventory" instruction

**Given** a driver is on the pre-trip checklist
**When** they tap "Scan Package QR Code"
**Then** the system opens the camera for QR code scanning
**And** recognizes and processes QR codes within 1 second (NFR4)
**And** validates the scanned package against the route manifest

**Given** a package QR code is scanned
**When** the package matches the route manifest
**Then** the system marks the package as "verified"
**And** updates the verification progress (e.g., "15 of 25 packages verified")
**And** displays a green checkmark confirmation
**And** vibrates device for haptic feedback

**Given** a package QR code is scanned
**When** the package does NOT match the route manifest
**Then** the system displays an error: "Package not in your route - please verify"
**And** does NOT count the package toward verification
**And** offers option to contact dispatch

**Given** a driver has scanned all packages
**When** the inventory verification is complete
**Then** the system compares scanned packages against manifest (FR15)
**And** if all packages match, displays "Inventory verified - All X packages accounted for"
**And** if packages are missing, displays "Missing packages: X packages not scanned"
**And** prevents route start if inventory is incomplete

**Technical Requirements:**
- Create `src/features/preTrip/screens/PreTripScreen.tsx`
- Integrate QR code scanning library (e.g., `react-native-camera`)
- Create `src/features/preTrip/services/inventoryValidator.ts`
- Store scanned packages in SQLite
- Validate against route manifest from Epic 3
- QR code recognition within 1 second (NFR4)
- Support manual package entry as fallback when camera unavailable (NFR59)

**Requirements Fulfilled:** FR13 (pre-trip checklist), FR14 (QR code scanning), FR15 (inventory validation), NFR4 (1-second QR scanning), NFR59 (graceful degradation)

---

### Story 4.2: Route Start Functionality

As a driver,
I want to mark my route as "started" after completing pre-trip verification,
So that the dispatch team knows I've begun my deliveries and can track my progress.

**Acceptance Criteria:**

**Given** a driver has completed pre-trip inventory verification
**When** all packages are verified and accounted for
**Then** the system enables the "Start Route" button
**And** displays "You're ready to begin your deliveries" message

**Given** the "Start Route" button is enabled
**When** the driver taps "Start Route"
**Then** the system updates the route status to "in-progress" in SQLite
**And** records the route start timestamp
**And** syncs the status to Control Tower API when online
**And** queues the API request if offline

**Given** a route is marked as "started"
**When** the driver navigates to the Route screen
**Then** the system displays the delivery list
**And** highlights the first delivery in the sequence
**And** shows "Route started at [time]" status
**And** enables GPS tracking for the route (NFR29)

**Given** a driver tries to start a route
**When** inventory verification is incomplete
**Then** the system displays "Please complete inventory verification before starting route"
**And** keeps the "Start Route" button disabled
**And** redirects to pre-trip checklist

**Technical Requirements:**
- Update `src/features/preTrip/screens/PreTripScreen.tsx` with start route functionality
- Create route status state machine: `downloaded` → `verified` → `in-progress` → `completed`
- Record route start timestamp in audit trail (FR24)
- Sync route status to Control Tower (uses Epic 2 sync worker)
- Enable GPS tracking when route starts (NFR29)
- Validate all preconditions before allowing start

**Requirements Fulfilled:** FR16 (route start), FR24 (audit trail), NFR29 (GPS tracking during active route)

---

### Story 4.3: Multi-Step Delivery Status Workflow

As a driver,
I want a clear multi-step workflow to update delivery status,
So that I can systematically progress through each delivery without missing critical steps.

**Acceptance Criteria:**

**Given** a driver is on delivery detail screen
**When** they tap "Start Delivery"
**Then** the system navigates to the Delivery Workflow screen
**And** displays the delivery workflow steps as a progress indicator:
**And** 1. Arrived at Location
**And** 2. At Customer
**And** 3. Proof Captured
**And** 4. Completed

**Given** a driver begins the delivery workflow
**When** they arrive at the customer location
**Then** they can tap "Mark Arrived" button
**And** the system updates delivery status to "arrived"
**And** records the arrival timestamp in audit trail
**And** enables the next step "At Customer"

**Given** delivery status is "arrived"
**When** the driver taps "At Customer"
**Then** the system updates delivery status to "at_customer"
**And** prompts for proof of delivery capture (Story 4.4)
**And** records timestamp in audit trail

**Given** a driver is in the delivery workflow
**When** they want to go back to a previous step
**Then** the system allows backward navigation
**And** preserves all captured data for the current step
**And** prevents skipping ahead without completing required steps

**Given** a delivery workflow is in progress
**When** the driver leaves the screen
**Then** the system saves the current state to local database
**And** restores the workflow state when they return
**And** displays "Delivery in progress - continue where you left off"

**Technical Requirements:**
- Create `src/features/delivery/screens/DeliveryWorkflowScreen.tsx`
- Implement step-based state machine with progress indicator
- Create delivery status enum: `pending` → `arrived` → `at_customer` → `proof_captured` → `completed` → `failed`
- Save workflow state to SQLite for crash recovery (NFR13)
- Implement audit trail logging for every status change (FR24)
- Sync status changes to Control Tower via API (FR48)

**Requirements Fulfilled:** FR17 (multi-step workflow), FR24 (audit trail), NFR13 (state restoration)

---

### Story 4.4: POD Capture - GPS & Photos

As a driver,
I want to capture GPS coordinates and photos as proof of delivery,
So that there is documented evidence of where and when the delivery was made.

**Acceptance Criteria:**

**Given** a driver is in the delivery workflow at "Proof Captured" step
**When** they reach the proof capture phase
**Then** the system prompts for three proof elements:
**And** GPS location capture
**And** Photo of delivery location
**And** Photo of packages (if multiple)

**Given** the proof capture screen is displayed
**When** GPS location is captured
**Then** the system captures current coordinates (latitude, longitude, accuracy)
**And** displays the location with timestamp
**And** validates accuracy is within 10 meters
**And** if accuracy is poor, offers retry option
**And** saves location data to SQLite (encrypted at rest per NFR26)

**Given** the proof capture screen is displayed
**When** the driver taps "Capture Photo"
**Then** the system opens the camera interface
**And** captures the photo when driver taps the shutter
**And** displays photo preview
**And** saves photo to local storage with compression
**And** photo capture and display completes within 2 seconds (NFR10)

**Given** a photo has been captured
**When** the driver views the preview
**Then** they can choose "Retake" or "Use Photo"
**And** if "Use Photo", the photo is saved to database
**And** the photo count is updated (e.g., "2 of 2 photos captured")

**Given** all required proof elements are captured
**When** the driver reviews the captured proof
**Then** the system displays summary:
**And** GPS coordinates with map preview (if available)
**And** Thumbnails of all captured photos
**And** Timestamp of capture
**And** "Continue to Signature" button enabled

**Technical Requirements:**
- Create `src/features/delivery/screens/ProofCaptureScreen.tsx`
- Integrate GPS capture using `react-native-geolocation-service`
- Integrate camera using `react-native-camera` or `expo-image-picker`
- Compress photos to optimize storage and sync
- Encrypt location data and photos at rest using SQLCipher (NFR26)
- Store proof in `delivery_events` table with type: `pod_captured`
- Ensure photo capture completes within 2 seconds (NFR10)
- Request camera permission with in-app rationale (NFR30)

**Requirements Fulfilled:** FR18 (GPS capture), FR19 (photo capture), NFR10 (2-second photo capture), NFR26 (encryption at rest), NFR30 (camera permission rationale)

---

### Story 4.5: Signature Capture

As a driver,
I want to capture customer signature as proof of delivery receipt,
So that there is documented confirmation that the customer received their packages.

**Acceptance Criteria:**

**Given** a driver has captured GPS and photos
**When** they proceed to the signature capture step
**Then** the system displays the signature capture screen
**And** shows a large signature canvas area
**And** displays "Customer Signature Required" instruction

**Given** the signature capture screen is displayed
**When** the customer signs using finger/stylus
**Then** the system captures the signature path in real-time
**And** displays the signature strokes as they are drawn
**And** provides smooth, low-latency drawing (60fps)
**And** supports both left-handed and right-handed signing

**Given** a signature has been captured
**When** the customer is satisfied with the signature
**Then** the driver taps "Confirm Signature"
**And** the system saves the signature as an image
**And** compresses the signature image for storage
**And** encrypts the signature at rest (NFR26)
**And** stores the signature in delivery_events table

**Given** a signature has been captured
**When** the customer wants to redo the signature
**Then** the driver taps "Clear Signature"
**And** the signature canvas is cleared
**And** the customer can sign again

**Given** signature is confirmed
**When** the proof of delivery is complete
**Then** the system enables "Complete Delivery" button
**And** displays summary: GPS captured, X photos, signature captured
**And** prepares to mark delivery as completed

**Technical Requirements:**
- Create `src/features/delivery/screens/SignatureCaptureScreen.tsx`
- Integrate signature capture library (e.g., `react-native-signature-canvas`)
- Implement smooth drawing with 60fps performance (NFR9)
- Save signature as PNG with compression
- Encrypt signature at rest using SQLCipher (NFR26)
- Store signature in `delivery_events` table with type: `signature_captured`
- Support RTL layout for Arabic (NFR50)

**Requirements Fulfilled:** FR20 (signature capture), NFR9 (60fps animations), NFR26 (encryption at rest), NFR50 (RTL support)

---

### Story 4.6: Exception Reporting

As a driver,
I want to report delivery exceptions when issues occur,
So that the dispatch team is informed and there is documented evidence of what went wrong.

**Acceptance Criteria:**

**Given** a driver is in the delivery workflow
**When** they encounter an issue (customer unavailable, wrong address, damaged goods, access issue)
**Then** they can tap "Report Issue" button
**And** the system displays the Exception Reporting screen

**Given** the exception reporting screen is displayed
**When** the driver selects an issue type
**Then** the system shows predefined exception categories:
**And** Customer Unavailable
**And** Wrong Address
**And** Damaged Goods
**And** Access Issue (gated community, locked building)
**And** Other (with text input field)

**Given** an exception type is selected
**When** the driver chooses "Customer Unavailable"
**Then** the system prompts for supporting evidence:
**And** Optional photo of location/door
**And** Optional voice note explaining situation
**And** Required notes field for details

**Given** an exception type is selected
**When** the driver chooses "Damaged Goods"
**Then** the system prompts for:
**And** Required photo of damaged package
**And** Required notes describing damage
**And** Optional voice note

**Given** the driver is adding supporting evidence
**When** they tap "Add Photo"
**Then** the camera opens for photo capture
**And** the photo is saved as exception evidence
**When** they tap "Add Voice Note"
**Then** the system starts audio recording
**And** stops recording when they tap "Stop"
**And** saves the audio file as exception evidence

**Given** all required exception information is provided
**When** the driver taps "Submit Exception"
**Then** the system updates delivery status to "failed"
**And** saves the exception record to SQLite
**And** associates all evidence (photos, voice notes, notes)
**And** records the exception in audit trail (FR24)
**And** queues exception report to sync to Control Tower
**And** displays "Exception reported - dispatch team notified"
**And** offers to proceed to next delivery

**Technical Requirements:**
- Create `src/features/delivery/screens/ExceptionReportScreen.tsx`
- Implement exception type selector with category-specific requirements
- Integrate photo capture for exception evidence (FR23)
- Integrate audio recording for voice notes (FR23)
- Store exception records in `delivery_exceptions` table
- Store evidence in `delivery_events` table with type: `exception_evidence`
- Sync exceptions to Control Tower for CS team review (FR52)
- Display exception reason clearly for customer service disputes

**Requirements Fulfilled:** FR22 (exception reporting), FR23 (exception evidence), FR24 (audit trail), FR52 (audit trail for CS)

---

## Epic 5: Financial Management

Drivers can track cash transactions, calculate change, and generate settlement QR codes for end-of-day reconciliation.

**FRs covered:** FR25, FR26, FR27, FR28, FR29, FR30

### Story 5.1: Cash Ledger Data Model

As a system,
I want a robust data model for tracking all cash transactions,
So that drivers' financial records are accurate and settlement calculations are reliable.

**Acceptance Criteria:**

**Given** a database schema exists (Epic 2)
**When** the cash ledger tables are created
**Then** the system includes a `cash_transactions` table with columns:
**And** `id` (primary key)
**And** `delivery_id` (foreign key to deliveries)
**And** `transaction_type` (enum: payment, refund, change_given)
**And** `amount` (decimal, positive value)
**And** `payment_method` (enum: cash, card, mixed - card for future support)
**And** `transaction_timestamp`
**And** `sync_status` (enum: pending, synced, failed)

**Given** the data model is established
**When** a cash payment is recorded
**Then** the system creates a transaction record with type: `payment`
**And** associates it with the delivery ID
**And** records the exact amount paid
**And** marks the transaction as pending sync

**Given** a cash payment is recorded
**When** change is given to the customer
**Then** the system creates a transaction record with type: `change_given`
**And** records the change amount
**And** associates it with the delivery

**Given** a delivery is refunded or cancelled
**When** a refund is processed
**Then** the system creates a transaction record with type: `refund`
**And** records the refunded amount
**And** updates the cash balance accordingly

**Given** transactions are recorded
**When** the app is offline
**Then** all transactions are saved to SQLite immediately
**And** marked as pending sync
**And** synced when connectivity is restored (Epic 2)

**Technical Requirements:**
- Create `cash_transactions` table in SQLite (extends Epic 2 database)
- Create TypeScript interfaces: `CashTransaction`, `CashLedgerSummary`
- Create `src/features/cash/models/cashTransaction.ts`
- Create `src/features/cash/repositories/cashTransactionRepository.ts`
- Ensure all financial amounts use decimal/integer math (no floating point errors)
- Implement transaction validation (no negative amounts, required fields)
- Support batch queries for settlement generation (NFR44)

**Requirements Fulfilled:** FR25 (cash ledger data foundation), NFR44 (batch query support), FR26 (calculation foundation)

---

### Story 5.2: Real-Time Cash Ledger Screen

As a driver,
I want to see a live cash ledger showing all my transactions throughout my shift,
So that I can track my cash balance and ensure accuracy at settlement time.

**Acceptance Criteria:**

**Given** a driver is on their shift
**When** they navigate to the Cash screen
**Then** the system displays the Cash Ledger screen
**And** shows the current cash balance prominently at top
**And** displays transaction history in chronological order (newest first)
**And** maintains 60fps scroll performance (NFR8)

**Given** the cash ledger is displayed
**When** the driver views the summary section
**Then** they can see:
**And** Current Cash Balance (e.g., "1,250.00 MAD")
**And** Total Cash Collected (sum of payments)
**And** Total Change Given (sum of all change)
**And** Total Refunds (sum of refunds)
**And** Net Cash Position (payments - changes - refunds)

**Given** a transaction list is displayed
**When** a driver views each transaction
**Then** each transaction shows:
**And** Transaction type icon (payment: +, change: −, refund: ↺)
**And** Amount
**And** Associated delivery/customer
**And** Timestamp
**And** Sync status indicator (synced: ✓, pending: 🔄)

**Given** a driver completes a delivery with cash payment
**When** the payment is recorded
**Then** the cash ledger updates automatically in real-time (FR26)
**And** the current balance recalculates immediately
**And** the new transaction appears at top of list
**And** the sync status shows "pending" then updates to "synced"

**Given** a driver is offline
**When** they record cash transactions
**Then** the ledger continues to function normally
**And** transactions show "pending" sync status
**And** when connectivity returns, transactions sync in background (Epic 2)
**And** sync status updates to "synced" automatically

**Technical Requirements:**
- Create `src/features/cash/screens/CashLedgerScreen.tsx`
- Implement real-time balance calculation using transaction aggregation (FR26)
- Use Redux or local state for real-time updates
- Subscribe to database changes for instant ledger updates
- Display sync status using indicators from Epic 2
- Format currency correctly for Moroccan Dirham (MAD)
- Support RTL layout for Arabic (NFR50)
- Ensure 60fps scrolling (NFR8)

**Requirements Fulfilled:** FR25 (real-time cash ledger), FR26 (automatic balance calculation), NFR8 (60fps scrolling), NFR50 (RTL support)

---

### Story 5.3: Change Calculator Utility

As a driver,
I want a change calculator to help me give the correct change to customers,
So that I avoid mistakes and disputes over incorrect change amounts.

**Acceptance Criteria:**

**Given** a driver is completing a cash payment delivery
**When** the delivery amount is 150 MAD and customer pays with 200 MAD
**Then** the system calculates the correct change: 50 MAD
**And** suggests optimal bill/coin breakdown if available
**And** displays the change amount clearly

**Given** the payment amount is entered
**When** the driver taps "Calculate Change"
**Then** the system displays:
**And** "Amount Due: [amount]" (e.g., "150.00 MAD")
**And** "Amount Paid: [amount]" (e.g., "200.00 MAD")
**And** "Change to Give: [amount]" (e.g., "50.00 MAD")

**Given** the change calculator is displayed
**When** the driver wants to adjust the calculation
**Then** they can edit:
**And** Amount Due field
**And** Amount Paid field
**And** the change recalculates automatically as they type

**Given** the change amount is displayed
**When** the driver confirms the change is correct
**Then** they can tap "Confirm Payment & Change"
**And** the system records the cash payment transaction
**And** records the change given transaction
**And** updates the cash ledger (Story 5.2)
**And** marks the delivery as paid

**Given** a driver attempts to confirm payment
**When** the amount paid is less than the amount due
**Then** the system displays error: "Amount paid cannot be less than amount due"
**And** prevents confirmation
**And** highlights the amount paid field for correction

**Technical Requirements:**
- Create `src/features/cash/screens/ChangeCalculatorScreen.tsx`
- Create `src/features/cash/utils/changeCalculator.ts` for calculation logic
- Integrate with delivery workflow (Epic 4) - accessible during payment step
- Record payment transaction and change_given transaction to database (Story 5.1)
- Update cash ledger in real-time (Story 5.2)
- Validate input (no negative amounts, amount paid ≥ amount due)
- Support French/Arabic localization for currency formatting (NFR49, NFR52)

**Requirements Fulfilled:** FR27 (change calculator), FR25 (cash ledger integration), FR26 (automatic calculation), NFR49 (French/Arabic), NFR52 (localization)

---

### Story 5.4: Settlement QR Code Generation

As a driver,
I want to generate a settlement QR code at the end of my shift,
So that the depot manager can quickly scan it and confirm my cash reconciliation is complete.

**Acceptance Criteria:**

**Given** a driver has completed all deliveries for their route
**When** they navigate to the Settlement screen
**Then** the system displays the Settlement Summary screen
**And** shows:
**And** Total deliveries completed
**And** Total cash collected
**And** Total change given
**And** Total refunds
**And** Net cash to remit (cash collected - changes - refunds)
**And** "Generate Settlement QR" button enabled

**Given** the settlement summary is displayed
**When** the driver taps "Generate Settlement QR"
**Then** the system validates the settlement data:
**And** All deliveries have a completed or failed status
**And** Cash transactions are balanced
**And** No pending sync operations remain
**And** If validation fails, shows specific error message

**Given** settlement validation passes
**When** the QR code is generated
**Then** the system:
**And** Creates a settlement record with unique ID
**And** Includes in QR code payload:
**And** Driver ID
**And** Route ID
**And** Settlement timestamp
**And** Total cash to remit
**And** Delivery count
**And** Digital signature of settlement data
**And** Displays the QR code prominently on screen

**Given** the settlement QR code is displayed
**When** the depot manager scans it using Warehouse App
**Then** the QR code contains all required data for validation (FR29)
**And** the Warehouse App can verify settlement accuracy (FR30)
**And** the settlement is marked as "confirmed"
**And** both driver and depot systems record the settlement

**Given** a settlement is generated
**When** the driver views the settlement details
**Then** they can see:
**And** Settlement ID
**And** Date and time of generation
**And** Complete transaction breakdown
**And** QR code for scanning
**And** Option to regenerate QR if needed
**And** "End Shift" button to complete workday

**Technical Requirements:**
- Create `src/features/settlement/screens/SettlementScreen.tsx`
- Create `src/features/settlement/services/settlementService.ts`
- Implement settlement validation logic (FR29):
  - All deliveries have final status (completed/failed)
  - Cash ledger balances correctly
  - No pending sync operations
- Create settlement record in `settlements` table
- Generate QR code using library (e.g., `react-native-qrcode-svg`)
- QR code payload format: JSON with driver_id, route_id, timestamp, cash_amount, delivery_count, signature
- Settlement validation API: <500ms response time (NFR43)
- Integrate with Warehouse App scanning (FR30)
- Sync settlement to Control Tower for record-keeping

**Requirements Fulfilled:** FR28 (settlement QR generation), FR29 (settlement validation), FR30 (warehouse scanning), NFR43 (<500ms settlement API)

---

## Epic 6: Communication & Notifications

Drivers receive timely push notifications for route assignments, delivery alerts, and settlement confirmations.

**FRs covered:** FR38, FR39, FR40, FR41, FR42

### Story 6.1: Push Notification Infrastructure

As a system,
I want to integrate with push notification services (APNs/FCM),
So that the driver app can receive notifications from Control Tower.

**Acceptance Criteria:**

**Given** the driver app is launched for the first time
**When** a driver logs in successfully
**Then** the system requests push notification permission
**And** displays the system permission prompt (iOS/Android)
**And** explains: "Enable notifications to receive route assignments and delivery alerts"

**Given** the driver grants notification permission
**When** permission is granted
**Then** the system registers the device with APNs (iOS) or FCM (Android)
**And** retrieves the device token
**And** sends the device token to Control Tower API
**And** associates the token with the driver's account

**Given** the driver denies notification permission
**When** permission is denied
**Then** the system displays: "Notifications are disabled - you won't receive route assignments or alerts"
**And** allows the app to function without notifications (graceful degradation)
**And** offers in-app instructions to enable notifications in system settings

**Given** a driver's device token is registered
**When** the app launches subsequently
**Then** the system validates the token is still valid
**And** if the token has changed, updates Control Tower with new token
**And** ensures notifications can be delivered reliably

**Given** push notification infrastructure is set up
**When** Control Tower sends a test notification
**Then** the device receives the notification
**And** the notification appears in the system notification center
**And** tapping the notification opens the driver app

**Technical Requirements:**
- Install `@react-native-firebase/app` and `@react-native-firebase/messaging` for FCM
- Configure iOS APNs certificates and Android FCM credentials
- Create `src/services/notifications/pushNotificationService.ts`
- Implement permission request using `react-native-permissions`
- Register device token and sync to Control Tower API
- Handle token refresh events
- Store token in @capacitor/preferences for persistence (✅ available from Epic 0)
- Ensure 99%+ notification delivery success rate (NFR48)

**Requirements Fulfilled:** FR38 (route assignment notifications foundation), FR39 (delivery alerts foundation), FR40 (settlement confirmations foundation), NFR47 (APNs/FCM integration), NFR48 (99%+ delivery rate)

---

### Story 6.2: Notification Handling & Display

As a driver,
I want to receive and interact with push notifications for important events,
So that I stay informed about route assignments, delivery issues, and settlement confirmations.

**Acceptance Criteria:**

**Given** a driver is logged in
**When** Control Tower assigns a new route
**Then** the system sends a push notification to the driver's device (FR38)
**And** the notification displays:
**And** Title: "New Route Assigned"
**And** Body: "You have X deliveries scheduled for [date]"
**And** Tapping the notification opens the Route screen

**Given** a driver is on a delivery route
**When** Control Tower sends a delivery issue alert
**Then** the system sends a push notification (FR39)
**And** the notification displays:
**And** Title: "Delivery Issue Alert"
**And** Body: "[Issue type] - Delivery #[ID] requires attention"
**And** Tapping the notification opens the affected delivery detail screen

**Given** a driver completes end-of-day settlement
**When** the depot manager scans and confirms the settlement
**Then** the system sends a push notification to the driver (FR40)
**And** the notification displays:
**And** Title: "Settlement Confirmed"
**And** Body: "Your settlement of [amount] MAD has been confirmed"
**And** Tapping the notification opens the Settlement screen

**Given** a driver receives a notification
**When** the app is in the background (closed or minimized)
**Then** the notification appears in the system notification center
**And** tapping it launches the app and navigates to the relevant screen
**And** the screen displays the relevant data (route, delivery, settlement)

**Given** a driver receives a notification
**When** the app is in the foreground (open and active)
**Then** the notification displays as an in-app alert/banner
**And** the driver can tap to navigate or dismiss to continue working
**And** the notification is logged in the app for reference

**Technical Requirements:**
- Create `src/services/notifications/notificationHandler.ts`
- Implement foreground and background notification handling
- Define notification types: `route_assigned`, `delivery_alert`, `settlement_confirmed`, `connectivity_change` (FR41)
- Create navigation deep links for each notification type
- Store notification history in SQLite for driver reference
- Localize notification content in French and Arabic (NFR52)
- Support notification category actions (e.g., "View Route", "Dismiss")

**Requirements Fulfilled:** FR38 (route assignments), FR39 (delivery alerts), FR40 (settlements), NFR52 (localization)

---

### Story 6.3: Quiet Hours Enforcement

As a driver,
I want the app to respect quiet hours and not send non-urgent notifications,
So that I can rest without being disturbed by unnecessary alerts.

**Acceptance Criteria:**

**Given** quiet hours are defined as 10 PM - 6 AM
**When** the current time is within quiet hours
**Then** the system does NOT send non-urgent notifications (FR42)
**And** only sends urgent/critical notifications (e.g., emergency dispatch alerts)

**Given** it is during quiet hours
**When** Control Tower attempts to send a non-urgent notification
**Then** the system holds the notification locally
**And** delivers it at 6 AM when quiet hours end
**And** if multiple notifications were held, delivers them in sequence

**Given** it is during quiet hours
**When** a critical notification arrives (e.g., emergency dispatch)
**Then** the system delivers the notification immediately
**And** the notification is clearly marked as "URGENT"
**And** the notification sound is distinct from regular notifications

**Given** a driver wants to customize quiet hours
**When** they access notification settings (from Profile)
**Then** they can view the default quiet hours: 10 PM - 6 AM
**And** they can adjust the start/end times if needed
**And** they can enable/disable quiet hours entirely
**And** the preference is saved to Redux and persisted across app restarts

**Given** a driver receives a held notification after quiet hours
**When** the notification is delivered at 6 AM
**Then** the notification indicates it was delayed: "Route assigned at 11:30 PM"
**And** the driver can see the original event timestamp
**And** the notification behaves normally (tappable, navigable)

**Technical Requirements:**
- Create `src/services/notifications/quietHoursService.ts`
- Define quiet hours logic: 10 PM - 6 AM by default (FR42)
- Create notification urgency classification: `urgent`, `normal`, `low`
- Implement notification queue for held messages
- Schedule notification delivery at end of quiet hours
- Store quiet hours preference in Redux
- Integrate with Profile settings (Epic 7) for customization
- Ensure quiet hours respect driver's local timezone

**Requirements Fulfilled:** FR42 (quiet hours respect), FR38-FR40 (notifications with time-based filtering)

---

## Epic 7: User Experience & Settings

Drivers can toggle between French/Arabic languages, view their profile, and customize app preferences.

**FRs covered:** FR43, FR44, FR45, FR46, FR47

### Story 7.1: Profile Dashboard

As a driver,
I want to access a profile dashboard to view my account information,
So that I can manage my personal details and app preferences.

**Acceptance Criteria:**

**Given** a driver is logged in
**When** they navigate to the Profile tab
**Then** the system displays the Profile Dashboard screen
**And** shows the driver's account information in a clean layout

**Given** the profile dashboard is displayed
**When** a driver views their information
**Then** they can see:
**And** Profile photo (with option to upload/change)
**And** Full name
**And** Email address
**And** Phone number
**And** Employee ID / Driver ID
**And** Device registration status
**And** Date of account creation

**Given** the profile dashboard is displayed
**When** a driver views the settings section
**Then** they can see:
**And** Language setting (e.g., "Language: French")
**And** Theme setting (e.g., "Theme: Light")
**And** Notifications setting (e.g., "Notifications: Enabled")
**And** Biometric authentication status (e.g., "Face ID: Enabled")
**And** Each setting is tappable to access detailed settings

**Given** a driver is on the profile dashboard
**When** they tap on their profile photo
**Then** the system opens a photo picker/chooser
**And** allows them to select a new photo from their device
**And** uploads the photo to their profile
**And** displays the new photo immediately

**Given** a driver is on the profile dashboard
**When** they tap "Logout" button
**Then** the system confirms: "Are you sure you want to logout?"
**And** if confirmed, clears session data (FR6)
**And** returns to login screen
**And** if cancelled, remains on profile dashboard

**Technical Requirements:**
- Create `src/features/profile/screens/ProfileScreen.tsx`
- Use Card-based layout from UX design spec
- Integrate with Redux auth state for driver information
- Implement photo upload using `expo-image-picker`
- Store profile photo URL in local database
- Create navigation to settings screens (Stories 7.2, 7.3)
- Implement logout functionality from Epic 1
- Support RTL layout for Arabic (NFR50)

**Requirements Fulfilled:** FR43 (profile dashboard), FR6 (logout), NFR50 (RTL support), NFR54 (44x44pt touch targets)

---

### Story 7.2: Language Toggle & RTL Support

As a driver,
I want to switch between French and Arabic languages,
So that I can use the app in my preferred language.

**Acceptance Criteria:**

**Given** a driver is on the profile dashboard
**When** they tap "Language" setting
**Then** the system displays the Language Selection screen
**And** shows available languages:
**And** "French (Français)"
**And** "Arabic (العربية)"

**Given** the language selection screen is displayed
**When** the driver selects their preferred language
**Then** the system immediately switches the app language (FR44)
**And** applies the change without app restart (NFR51)
**And** updates all visible text to the selected language
**And** saves the preference to Redux and @capacitor/preferences (✅ available from Epic 0)

**Given** a driver selects Arabic
**When** the language is applied
**Then** the system automatically switches to RTL layout (FR45)
**And** mirrors the entire interface (left ↔ right)
**And** adjusts text alignment to right-aligned
**And** mirrors navigation patterns (back button on right, forward on left)
**And** mirrors icon placement and spacing

**Given** a driver selects French
**When** the language is applied
**Then** the system automatically switches to LTR layout
**And** displays all interface elements in standard left-to-right orientation
**And** adjusts text alignment to left-aligned

**Given** language is changed
**When** the driver navigates through the app
**Then** all screens display in the selected language
**And** all error messages display in the selected language (NFR52)
**And** all notifications display in the selected language
**And** the layout direction (RTL/LTR) is consistent throughout

**Technical Requirements:**
- Create `src/features/profile/screens/LanguageSelectionScreen.tsx`
- Integrate with i18next for language switching (already configured in Phase 0)
- Implement RTL layout using `react-native-i18n` or `i18n` RTL support
- Create language context provider for app-wide language state
- Update NativeWind to support RTL: `dir="rtl"` on root element
- Ensure all components are RTL-compatible (flex-direction, margins, padding)
- Store language preference in @capacitor/preferences for persistence (✅ available from Epic 0)
- Apply language change immediately without restart (NFR51)
- Localize all strings including error messages (NFR52)

**Requirements Fulfilled:** FR44 (language toggle), FR45 (RTL layout), NFR49 (French/Arabic support), NFR50 (RTL support), NFR51 (language switch without restart), NFR52 (all text localized)

---

### Story 7.3: Appearance Customization

As a driver,
I want to customize the app's appearance settings,
So that I can personalize the app to my preferences.

**Acceptance Criteria:**

**Given** a driver is on the profile dashboard
**When** they tap "Theme" setting
**Then** the system displays the Appearance Settings screen
**And** shows available customization options:
**And** Theme (Light / Dark)
**And** Display preferences

**Given** the appearance settings screen is displayed
**When** a driver views the theme options
**Then** they can select:
**And** "Light Theme" (default, Morocco green branding prominent)
**And** "Dark Theme" (reduced brightness for night shifts)

**Given** a driver selects "Dark Theme"
**When** the theme is applied
**Then** the system immediately switches to dark color scheme
**And** updates all screens to use dark backgrounds
**And** adjusts text colors to light for contrast
**And** maintains brand colors (Morocco green, red) appropriately
**And** saves the preference to @capacitor/preferences (✅ available from Epic 0)

**Given** a driver selects "Light Theme"
**When** the theme is applied
**Then** the system switches to light color scheme
**And** uses light backgrounds with dark text
**And** displays brand colors prominently

**Given** the appearance settings are displayed
**When** a driver views display preferences
**Then** they can toggle:
**And** "Large Text" option (increases font size for accessibility)
**And** "High Contrast" option (increases color contrast for visibility)
**And** each preference applies immediately when toggled

**Given** a driver enables "Large Text"
**When** the setting is applied
**Then** the system increases font sizes across all screens
**And** maintains layout integrity with larger text
**And** scales spacing appropriately

**Given** a driver enables "High Contrast"
**When** the setting is applied
**Then** the system increases color contrast ratios
**And** ensures all text meets WCAG AAA standards (7:1 contrast)
**And** enhances button borders and outlines for visibility

**Technical Requirements:**
- Create `src/features/profile/screens/AppearanceSettingsScreen.tsx`
- Implement theme context provider for app-wide theming
- Create theme definitions for light and dark modes
- Use NativeWind's dark mode support or custom theme implementation
- Store theme preference in @capacitor/preferences (✅ available from Epic 0)
- Create accessible typography scale for "Large Text" option
- Implement high-contrast color palette
- Ensure theme changes apply immediately without restart (NFR51)
- Maintain WCAG AA compliance in all themes (NFR55, NFR62)

**Requirements Fulfilled:** FR46 (appearance customization), NFR51 (immediate application), NFR55 (4.5:1 contrast ratio), NFR62 (WCAG AA compliance)

---

### Story 7.4: Delivery History & Statistics

As a driver,
I want to view my delivery history and performance statistics,
So that I can track my work and see my productivity over time.

**Acceptance Criteria:**

**Given** a driver is on the profile dashboard
**When** they tap "Delivery History"
**Then** the system displays the Delivery History screen
**And** shows a summary of their delivery performance

**Given** the delivery history screen is displayed
**When** a driver views the statistics summary
**Then** they can see:
**And** Total deliveries completed (all-time)
**And** Deliveries completed this week
**And** Deliveries completed this month
**And** Average deliveries per day
**And** On-time delivery rate (percentage)
**And** Total distance driven (if GPS data available)

**Given** the statistics summary is displayed
**When** a driver views the performance metrics
**Then** they can see:
**And** Success rate (completed vs. failed deliveries)
**And** Average delivery completion time
**And** Most common delivery exception types
**And** Cash handling accuracy (settlements without discrepancies)

**Given** the delivery history is displayed
**When** a driver scrolls down
**Then** they can see a chronological list of past deliveries
**And** each delivery shows:
**And** Date
**And** Delivery ID
**And** Customer name
**And** Status (completed, failed)
**And** Delivery amount (if cash payment)

**Given** the delivery list is displayed
**When** a driver taps on a past delivery
**Then** the system navigates to the delivery detail screen
**And** shows read-only view of the delivery information
**And** displays all POD data (GPS, photos, signatures) captured at delivery time

**Given** a driver is offline
**When** they view delivery history
**Then** the system displays all available history from local database
**And** shows "History synced up to [date]"
**And** allows them to view their past deliveries normally

**Technical Requirements:**
- Create `src/features/profile/screens/DeliveryHistoryScreen.tsx`
- Query `deliveries` table for past delivery records
- Calculate statistics using aggregate queries
- Cache statistics for performance (recalculate daily)
- Implement pagination or lazy loading for large history (500+ records)
- Create performance chart components if needed (e.g., weekly delivery bar chart)
- Navigate to existing DeliveryDetailScreen from Epic 3
- Support offline viewing using local SQLite data
- Maintain 60fps scroll performance (NFR8)

**Requirements Fulfilled:** FR47 (delivery history and statistics), NFR8 (60fps scrolling), NFR15 (500+ records support)

---

## Epic 8: System Integration

Driver app integrates seamlessly with Control Tower (dispatch) and Warehouse App (inventory/settlement).

**FRs covered:** FR48, FR49, FR50, FR51, FR52

### Story 8.1: Control Tower API Client

As a system,
I want a robust API client for communicating with Control Tower,
So that the driver app can reliably send and receive data.

**Acceptance Criteria:**

**Given** the driver app is initialized
**When** the API client is set up
**Then** the system creates a centralized HTTP client
**And** configures base URL for Control Tower API
**And** sets up request/response interceptors
**And** configures authentication using JWT tokens

**Given** an API request is made
**When** the request is prepared
**Then** the client automatically includes:
**And** JWT authentication token in Authorization header (NFR21)
**And** Request ID for tracing
**And** Timestamp
**And** Device ID for identification
**And** All data transmitted over HTTPS (NFR25)

**Given** an API response is received
**When** the response is successful (2xx status)
**Then** the client returns the response data
**And** stores the response for audit trail if needed

**Given** an API request fails
**When** the failure is due to network error or server error
**Then** the client automatically retries with exponential backoff: 30s, 60s, 120s, 300s, 600s (NFR6, NFR41)
**And** logs the error for debugging
**And** if all retries fail, returns a clear error to the caller

**Given** a JWT token expires
**When** the API returns 401 Unauthorized
**Then** the client attempts to refresh the token
**And** if refresh succeeds, retries the original request
**And** if refresh fails, redirects to login screen

**Technical Requirements:**
- Create `src/services/api/controlTowerApi.ts`
- Use `axios` or `fetch` for HTTP requests
- Implement request/response interceptors
- Set up JWT token management (24-hour expiration per NFR21)
- Implement exponential backoff retry logic (NFR6, NFR41)
- Support API versioning (e.g., `/api/v1/...`) (NFR42)
- Ensure <200ms response time for 95th percentile of requests (NFR40)
- Use TypeScript interfaces for all API request/response models
- Integrate with Redux for token storage

**Requirements Fulfilled:** FR48 (Control Tower integration), NFR6 (exponential backoff), NFR21 (JWT auth), NFR25 (HTTPS), NFR40 (<200ms response), NFR41 (retry logic), NFR42 (API versioning)

---

### Story 8.2: Route Assignment Sync

As a driver,
I want my assigned routes to sync from Control Tower,
So that I receive my delivery assignments reliably.

**Acceptance Criteria:**

**Given** a driver is logged in
**When** Control Tower assigns a new route
**Then** the system receives a push notification (FR38)
**And** the notification triggers a route sync request
**And** the app fetches the route data from Control Tower API

**Given** the route sync API is called
**When** the request is made to `GET /api/v1/driver/routes`
**Then** the API returns:
**And** Route ID
**And** Route date
**And** Total delivery count
**And** Array of deliveries with customer info, addresses, package details
**And** Special instructions for each delivery

**Given** the route data is received
**When** the data is valid
**Then** the system saves the route to SQLite database
**And** saves all associated delivery records
**And** saves package inventory data
**And** sends a push notification to driver: "New route assigned - X deliveries for [date]"

**Given** a driver is offline
**When** a new route is assigned
**Then** the push notification is queued (Epic 2 sync queue)
**And** when connectivity is restored, the route syncs automatically
**And** the driver sees the pending route notification

**Given** a route already exists locally
**When** the driver refreshes or syncs
**Then** the system checks if the route data has changed on server
**And** if changed, updates the local route data
**And** if unchanged, keeps the existing data

**Technical Requirements:**
- Create `src/features/route/services/routeSyncService.ts`
- Implement `GET /api/v1/driver/routes` endpoint integration
- Create `GET /api/v1/driver/routes/{routeId}` for individual route details
- Use Control Tower API client from Story 8.1
- Save route data to SQLite using Epic 2 database
- Trigger push notification via Epic 6 when route assigned
- Handle offline sync via Epic 2 sync queue
- Validate route data before saving
- Support incremental updates (don't re-fetch if unchanged)

**Requirements Fulfilled:** FR7 (route download), FR48 (Control Tower integration), FR38 (route assignment notifications)

---

### Story 8.3: Delivery Status Reporting

As a driver,
I want my delivery status updates to sync to Control Tower in real-time,
So that the dispatch team can monitor my progress.

**Acceptance Criteria:**

**Given** a driver updates a delivery status (Epic 4)
**When** the status change occurs (e.g., "arrived", "at_customer", "completed")
**Then** the system records the status change in local SQLite (FR24)
**And** immediately queues an API request to sync the status
**And** if online, sends the request immediately
**And** if offline, queues the request for sync when connectivity returns

**Given** the delivery status sync API is called
**When** the request is made to `POST /api/v1/deliveries/{deliveryId}/status`
**Then** the API payload includes:
**And** Delivery ID
**And** New status
**And** Timestamp of status change
**And** GPS coordinates (if applicable, FR18)
**And** Driver ID and Device ID

**Given** the status update is successful
**When** Control Tower returns 200 OK
**Then** the system marks the sync record as "synced"
**And** updates the local delivery record sync status
**And** logs the sync in audit trail

**Given** a delivery is completed with POD
**When** the completion is synced
**Then** the system uploads all POD data to Control Tower:
**And** GPS coordinates
**And** Photos
**And** Signature
**And** Completion timestamp
**And** Any exception details if applicable

**Given** the sync request fails
**When** the failure is transient
**Then** the system retries with exponential backoff (NFR41)
**And** keeps the status in local database as source of truth
**And** displays sync status in delivery detail screen

**Technical Requirements:**
- Create `src/features/delivery/services/deliveryStatusSyncService.ts`
- Implement `POST /api/v1/deliveries/{deliveryId}/status` endpoint
- Implement `POST /api/v1/deliveries/{deliveryId}/complete` with POD upload
- Use multipart/form-data for photo and signature uploads
- Queue all status updates via Epic 2 sync queue
- Retry failed syncs with exponential backoff
- Compress photos before upload to optimize bandwidth
- Track sync status for each delivery
- Ensure 95%+ sync success rate on first attempt (NFR17)

**Requirements Fulfilled:** FR48 (Control Tower integration), FR17 (delivery status workflow), FR18 (GPS coordinates), FR24 (audit trail), NFR17 (95%+ sync success), NFR41 (retry logic)

---

### Story 8.4: Warehouse App Integration

As a system,
I want to integrate with the Warehouse App for inventory validation and settlement confirmation,
So that depot operations are synchronized with driver activities.

**Acceptance Criteria:**

**Given** a driver completes pre-trip inventory scanning (Epic 4, Story 4.1)
**When** all packages are scanned and verified
**Then** the system sends the inventory verification to Warehouse App via API
**And** the API payload includes:
**And** Driver ID
**And** Route ID
**And** List of scanned package IDs
**And** Verification timestamp
**And** Device ID

**Given** the inventory verification API is called
**When** the request is made to `POST /api/v1/warehouse/inventory/verify`
**Then** the Warehouse App validates the scanned packages against warehouse records (FR49)
**And** returns success if all packages match
**And** returns discrepancies if packages don't match
**And** the system displays the result to driver

**Given** a driver generates a settlement QR code (Epic 5, Story 5.4)
**When** the depot manager scans the QR code with Warehouse App
**Then** the Warehouse App validates the settlement data (FR30)
**And** sends settlement confirmation to Control Tower API
**And** Control Tower sends a push notification to driver confirming settlement (FR40)
**And** marks the settlement as complete in both systems

**Given** the settlement validation API is called
**When** the request is made to `POST /api/v1/settlements/validate`
**Then** the API response time is <500ms (NFR43)
**And** the API validates:
**And** All deliveries have final status
**And** Cash transactions balance correctly
**And** Settlement QR signature is valid
**And** Returns validation result with detailed breakdown

**Technical Requirements:**
- Create `src/services/api/warehouseApi.ts`
- Implement `POST /api/v1/warehouse/inventory/verify` endpoint
- Implement `POST /api/v1/settlements/validate` endpoint
- Use Control Tower as middleware for Warehouse App integration
- Ensure <500ms response time for settlement validation (NFR43)
- Support batch package verification queries (NFR44)
- Sync inventory validation results to local database
- Handle offline inventory validation (queue for sync)
- Log all warehouse API interactions for audit trail (FR52)

**Requirements Fulfilled:** FR49 (Warehouse App integration), FR30 (settlement validation), NFR43 (<500ms settlement API), NFR44 (batch queries), FR52 (audit trail)

---

### Story 8.5: Real-Time Location Tracking

As a dispatcher,
I want to track driver location in real-time during active delivery routes,
So that I can monitor progress and provide support if needed.

**Acceptance Criteria:**

**Given** a driver starts their route (Epic 4, Story 4.2)
**When** the route status changes to "in-progress"
**Then** the system enables GPS tracking (FR51)
**And** begins capturing driver location at regular intervals
**And** sends location updates to Control Tower API

**Given** GPS tracking is active
**When** location is captured
**Then** the system records:
**And** Latitude and longitude
**And** Accuracy
**And** Timestamp
**And** Speed (if available)
**And** Battery level (for low battery warnings)

**Given** location data is captured
**When** the location update API is called
**Then** the system sends `POST /api/v1/driver/location` with location data
**And** the update frequency is every 30 seconds during active route
**And** when the route is completed or paused, tracking stops (NFR29)

**Given** GPS tracking is active
**When** the driver's battery drops below 20%
**Then** the system reduces location update frequency to every 2 minutes
**And** notifies the driver: "Low battery - location tracking reduced"
**And** continues tracking to preserve battery for core app functions

**Given** GPS tracking is active
**When** the driver is offline
**Then** the system stores location updates locally
**And** queues location updates for sync when connectivity returns
**And** sends batched location updates when online (reduces API calls)
**And** maintains location trail for entire route

**Given** a dispatcher views the driver monitoring dashboard
**When** they access the Control Tower dashboard
**Then** they can see:
**And** Real-time location of all active drivers on a map
**And** Route progress for each driver
**And** Estimated time to next delivery
**And** Alerts for drivers who haven't moved in 10+ minutes

**Technical Requirements:**
- Create `src/services/location/locationTrackingService.ts`
- Use `react-native-geolocation-service` for GPS
- Implement background location tracking for iOS/Android
- Create `POST /api/v1/driver/location` endpoint integration
- Implement adaptive update frequency based on battery level
- Store location history in SQLite (90-day retention per NFR31)
- Queue location updates via Epic 2 sync queue
- Batch location updates when coming online (e.g., send last 10 points in one request)
- Respect platform permissions and battery optimization
- Only track during active route (NFR29)
- Compress location history data periodically (delete records older than 90 days)

**Requirements Fulfilled:** FR51 (real-time location tracking), NFR29 (GPS only during active route), NFR31 (90-day data retention), FR48 (Control Tower integration), FR52 (audit trail access)

---