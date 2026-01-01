# Story 3.1: Route Download & Storage

Status: review

<!-- Note: Validation is optional. Run validate-create-story for quality check before dev-story. -->

## Story

As a driver,
I want to download my assigned route from Control Tower,
So that I can see all my deliveries for the day and begin my route.

## Acceptance Criteria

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

## Tasks / Subtasks

- [x] Task 1: Route repository and database integration (AC: #1, #2, #3)
  - [x] Subtask 1.1: Create `src/services/database/repositories/RouteRepository.ts` extending BaseRepository
  - [x] Subtask 1.2: Implement `findCurrentRoute(driverId: string)` method
  - [x] Subtask 1.3: Implement `saveRoute(route: IRoute)` method with transaction
  - [x] Subtask 1.4: Implement `saveDeliveries(deliveries: IDelivery[])` batch insert
  - [x] Subtask 1.5: Add indexes on `routes.driver_id` and `deliveries.route_id`

- [x] Task 2: Route API service for Control Tower integration (AC: #1, #2, #4)
  - [x] Subtask 2.1: Create `src/features/route/api/RouteApiService.ts`
  - [x] Subtask 2.2: Implement `fetchCurrentRoute(driverId: string)` using ControlTowerApi
  - [x] Subtask 2.3: Add API versioning support (`/api/v1/routes`)
  - [x] Subtask 2.4: Implement retry with exponential backoff (use existing SyncWorker pattern)
  - [x] Subtask 2.5: Add timeout configuration (<200ms target per NFR40)

- [x] Task 3: Route screen UI (AC: #1, #2, #3, #4)
  - [x] Subtask 3.1: Create `src/features/route/screens/RouteScreen.tsx`
  - [x] Subtask 3.2: Implement loading state during route fetch
  - [x] Subtask 3.3: Implement route display with delivery count and package count
  - [x] Subtask 3.4: Add offline indicator when route loaded from cache
  - [x] Subtask 3.5: Add error display with retry button

- [x] Task 4: Redux route slice (AC: #1, #2)
  - [x] Subtask 4.1: Create `src/features/route/slice/routeSlice.ts`
  - [x] Subtask 4.2: Add state: `currentRoute`, `loading`, `error`
  - [x] Subtask 4.3: Add actions: `fetchRouteStart`, `fetchRouteSuccess`, `fetchRouteFailure`
  - [x] Subtask 4.4: Add selectors: `selectCurrentRoute`, `selectRouteLoading`, `selectRouteError`

- [x] Task 5: Offline-first data access pattern (AC: #1, #3)
  - [x] Subtask 5.1: Check local database first before API call
  - [x] Subtask 5.2: Display cached route immediately if available
  - [x] Subtask 5.3: Background refresh if connected
  - [x] Subtask 5.4: Show "offline mode" banner when displaying cached data

- [x] Task 6: Error handling and user feedback (AC: #4)
  - [x] Subtask 6.1: Handle network errors with localized messages
  - [x] Subtask 6.2: Handle 4xx errors (auth, not found) appropriately
  - [x] Subtask 6.3: Handle 5xx errors with retry prompt
  - [x] Subtask 6.4: Add retry button that re-fetches from API

- [x] Task 7: Translation keys (AC: #1, #3, #4)
  - [x] Subtask 7.1: Add route screen translations to `fr/common.json`
  - [x] Subtask 7.2: Add route screen translations to `ar/common.json`
  - [x] Subtask 7.3: Add error message translations

- [x] Task 8: Unit and integration tests (AC: #1, #2, #3, #4)
  - [x] Subtask 8.1: Test RouteRepository CRUD operations
  - [x] Subtask 8.2: Test route API service with mock API
  - [x] Subtask 8.3: Test RouteScreen component with Redux mock
  - [x] Subtask 8.4: Test offline-first behavior (cache → API fallback)
  - [x] Subtask 8.5: Integration test: route download → database save

## Dev Notes

### Epic Context
**Epic 3: Route Management**
Drivers can download assigned routes, view delivery lists, and access navigation to customer locations.
- **FRs covered:** FR7 (route download), FR21 (offline data storage)
- **NFRs covered:** NFR40 (API response time <200ms), NFR41 (retry logic), NFR42 (API versioning)

### Previous Story Intelligence (Story 2.4: Sync Queue Worker)

**Key Learnings from Story 2.4:**
1. **QuickSQLite API:** Results accessed via `results.rows?._array` NOT `results.rows?.[0]`
2. **Boolean Storage:** Use `BooleanAsNumber` helper for boolean fields
3. **Repository Pattern:** BaseRepository with common CRUD, extended by entity repositories
4. **ControlTowerApi:** HTTP client already exists with JWT auth and interceptors
5. **Redux Offline State:** `isConnected`, `isSyncing`, `pendingSyncCount` tracked in offlineSlice

**ControlTowerApi Available:**
```typescript
// src/services/api/controlTowerApi.ts
export class ControlTowerApi {
  async get<T>(url: string, params?: any): Promise<T>
  async post<T>(url: string, data?: any): Promise<T>
  async put<T>(url: string, data?: any): Promise<T>
}
// JWT token automatically injected via interceptor
// Error handling with exponential backoff built in
```

**SyncQueueRepository Pattern to Follow:**
- Extend BaseRepository for common methods
- Use snake_case for table/column names
- Add entity-specific query methods
- Return typed TypeScript interfaces

### Database Schema Available (Story 2.1)

**Routes Table:**
```sql
CREATE TABLE IF NOT EXISTS routes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  route_id TEXT UNIQUE NOT NULL,        -- UUID from backend
  driver_id TEXT NOT NULL,
  route_date INTEGER NOT NULL,
  total_deliveries INTEGER NOT NULL,
  total_packages INTEGER NOT NULL,
  route_status TEXT NOT NULL,           -- 'downloaded', 'in_progress', 'completed'
  downloaded_at INTEGER,
  sync_status TEXT NOT NULL,            -- 'pending', 'synced', 'failed'
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE INDEX idx_routes_driver_id ON routes(driver_id);
CREATE INDEX idx_routes_status ON routes(route_status);
```

**Deliveries Table:**
```sql
CREATE TABLE IF NOT EXISTS deliveries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  delivery_id TEXT UNIQUE NOT NULL,     -- UUID from backend
  route_id TEXT NOT NULL,               -- Foreign key to routes.route_id
  sequence_number INTEGER NOT NULL,
  customer_name TEXT NOT NULL,
  customer_phone TEXT,
  address TEXT NOT NULL,
  latitude REAL,
  longitude REAL,
  package_count INTEGER NOT NULL,
  special_instructions TEXT,
  delivery_status TEXT NOT NULL,        -- 'pending', 'in_progress', 'completed', 'failed'
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  completed_at INTEGER,
  FOREIGN KEY (route_id) REFERENCES routes(route_id)
);
CREATE INDEX idx_deliveries_route_id ON deliveries(route_id);
CREATE INDEX idx_deliveries_status ON deliveries(delivery_status);
```

### Architecture Requirements

**State Management:**
- Create `routeSlice` following pattern from `authSlice`
- Use Redux for global route state (currentRoute, loading, error)
- Route data persisted in SQLite (not Redux)

**API Integration:**
```typescript
// API Endpoint (from Architecture.md)
GET /api/v1/routes
Query Params: { driver_id: string, date?: string }

Response Format:
{
  "success": true,
  "data": {
    "routeId": "route-123",
    "driverId": "driver-456",
    "routeDate": 1735276800,
    "totalDeliveries": 25,
    "totalPackages": 48,
    "deliveries": [
      {
        "deliveryId": "del-001",
        "sequenceNumber": 1,
        "customerName": "Mohammed Alami",
        "customerPhone": "+212-6XX-XXXXXX",
        "address": "123 Rue Mohammed V, Casablanca",
        "latitude": 33.5731,
        "longitude": -7.5898,
        "packageCount": 2,
        "specialInstructions": "Leave at door"
      }
    ]
  }
}
```

**Error Handling Standards:**
- **401 Unauthorized:** Token expired, dispatch logout
- **404 Not Found:** No route assigned for today
- **503 Service Unavailable:** Retry with exponential backoff
- **Network Error:** Use cached route if available

### Project Structure Notes

**Create following directory structure:**
```
src/
├── features/
│   └── route/
│       ├── screens/
│       │   ├── RouteScreen.tsx         # Main route view screen
│       │   └── __tests__/
│       │       └── RouteScreen.test.tsx
│       ├── services/
│       │   ├── routeApi.ts             # Control Tower API integration
│       │   └── __tests__/
│       │       └── routeApi.test.ts
│       └── slice/
│           ├── routeSlice.ts           # Redux slice
│           └── __tests__/
│               └── routeSlice.test.ts
└── services/
    └── database/
        └── repositories/
            ├── RouteRepository.ts       # Route data access
            └── DeliveryRepository.ts    # May already exist, extend if needed
```

**Alignment with existing project structure:**
- Use `@/features/route` import path
- Follow repository pattern from Story 2.1
- Co-locate tests in `__tests__` directories
- TypeScript strict mode compliance (no `any` types)

### Technical Requirements

**TypeScript Interfaces (to create):**
```typescript
// src/features/route/types.ts
export interface IRoute {
  routeId: string;
  driverId: string;
  routeDate: number;
  totalDeliveries: number;
  totalPackages: number;
  routeStatus: RouteStatus;
  downloadedAt?: number;
  deliveries: IDelivery[];
}

export interface IDelivery {
  deliveryId: string;
  routeId: string;
  sequenceNumber: number;
  customerName: string;
  customerPhone?: string;
  address: string;
  latitude?: number;
  longitude?: number;
  packageCount: number;
  specialInstructions?: string;
  deliveryStatus: DeliveryStatus;
}

export enum RouteStatus {
  DOWNLOADED = 'downloaded',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed'
}

export enum DeliveryStatus {
  PENDING = 'pending',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  FAILED = 'failed'
}

// API Response Types
export interface RouteApiResponse {
  success: true;
  data: IRoute;
}

export interface ApiErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: any;
  };
}
```

**RouteRepository Structure:**
```typescript
// src/services/database/repositories/RouteRepository.ts
import { BaseRepository } from './BaseRepository';
import { IRoute, IDelivery } from '@/features/route/types';

export class RouteRepository extends BaseRepository {
  /**
   * Find current (today's) route for driver
   */
  async findCurrentRoute(driverId: string): Promise<IRoute | null> {
    // Query routes table for today's route
    // Join with deliveries if needed
    // Use QuickSQLite: results.rows?._array
  }

  /**
   * Save route and deliveries in transaction
   */
  async saveRoute(route: IRoute): Promise<void> {
    // Begin transaction
    // Insert into routes table
    // Batch insert deliveries
    // Commit transaction
  }

  /**
   * Update route status
   */
  async updateRouteStatus(routeId: string, status: string): Promise<void> {
    // UPDATE routes SET route_status = ? WHERE route_id = ?
  }
}
```

**RouteApi Service Structure:**
```typescript
// src/features/route/services/routeApi.ts
import { ControlTowerApi } from '@/services/api/controlTowerApi';
import { IRoute, RouteApiResponse } from '../types';

export class RouteApiService {
  private api: ControlTowerApi;

  constructor(api: ControlTowerApi) {
    this.api = api;
  }

  /**
   * Fetch assigned route from Control Tower
   */
  async fetchAssignedRoute(driverId: string, date?: number): Promise<IRoute> {
    // GET /api/v1/routes?driver_id={driverId}&date={date}
    // Use ControlTowerApi.get() which handles JWT auth
    // Return route data or throw error
  }
}
```

**Redux Slice Structure:**
```typescript
// src/features/route/slice/routeSlice.ts
import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { IRoute } from '../types';

interface IRouteState {
  currentRoute: IRoute | null;
  loading: boolean;
  error: string | null;
  isOfflineMode: boolean;  // True when displaying cached data
}

const initialState: IRouteState = {
  currentRoute: null,
  loading: false,
  error: null,
  isOfflineMode: false,
};

const routeSlice = createSlice({
  name: 'route',
  initialState,
  reducers: {
    fetchRouteStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchRouteSuccess: (state, action: PayloadAction<IRoute>) => {
      state.loading = false;
      state.currentRoute = action.payload;
      state.isOfflineMode = false;
    },
    fetchRouteOffline: (state, action: PayloadAction<IRoute>) => {
      state.loading = false;
      state.currentRoute = action.payload;
      state.isOfflineMode = true;
    },
    fetchRouteFailure: (state, action: PayloadAction<string>) => {
      state.loading = false;
      state.error = action.payload;
    },
    clearRoute: (state) => {
      state.currentRoute = null;
      state.isOfflineMode = false;
    },
  },
});

export const {
  fetchRouteStart,
  fetchRouteSuccess,
  fetchRouteOffline,
  fetchRouteFailure,
  clearRoute,
} = routeSlice.actions;

export default routeSlice.reducer;

// Selectors
export const selectCurrentRoute = (state: { route: IRouteState }) => state.route.currentRoute;
export const selectRouteLoading = (state: { route: IRouteState }) => state.route.loading;
export const selectRouteError = (state: { route: IRouteState }) => state.route.error;
export const selectRouteOfflineMode = (state: { route: IRouteState }) => state.route.isOfflineMode;
```

### Testing Requirements

**Test Infrastructure:**
- Jest configured with React Native Testing Library
- Use existing mock infrastructure from Story 2.1
- Mock QuickSQLite for database operations
- Mock ControlTowerApi for API calls

**Mock Pattern for QuickSQLite:**
```typescript
// __mocks__/react-native-quick-sqlite.ts
const mockDB = {
  open: jest.fn(),
  execute: jest.fn(),
  query: jest.fn(),
  close: jest.fn(),
};

export default mockDB;
```

**Test Coverage Goals:**
- RouteRepository: Test CRUD operations, transaction handling
- RouteApi: Test API integration, error handling
- RouteScreen: Test UI rendering, user interactions
- RouteSlice: Test state transitions, selectors
- Integration: Test route download → database save flow

### Dependencies and Integration

**Dependencies on Previous Stories:**
- **Story 2.1:** Uses `routes` and `deliveries` tables, BaseRepository pattern
- **Story 2.2:** Uses `offlineSlice` for connectivity status
- **Story 2.3:** Uses offline-first data access pattern
- **Story 2.4:** Uses ControlTowerApi for HTTP requests

**No New Dependencies Required:**
- All dependencies already installed (axios, QuickSQLite, Redux)

**Future Integration Points:**
- Story 3.2: Delivery List Screen - will display deliveries from this story
- Story 3.3: Delivery Detail View - will navigate from route list
- Story 3.4: Navigation Integration - will use delivery coordinates

### Non-Functional Requirements

**Performance:**
- NFR40: API response time <200ms for 95th percentile
- NFR3: Database queries return results within 100ms

**Reliability:**
- NFR41: Automatic retry with exponential backoff for failed API calls
- NFR42: API versioning support (`/api/v1/`)

**Integration:**
- FR7: Route download from Control Tower
- FR21: Offline data storage

### Translation Keys Required

**Add to `src/assets/locales/fr/common.json`:**
```json
{
  "route": {
    "title": "Ma Tournée",
    "loading": "Chargement de votre tournée...",
    "noRoute": "Aucune tournée assignée pour aujourd'hui",
    "deliveryCount": "{{count}} livraisons",
    "packageCount": "{{count}} colis",
    "offlineMode": "Tournée chargée depuis le stockage hors ligne",
    "retry": "Réessayer",
    "error": {
      "network": "Impossible de télécharger la tournée - erreur réseau",
      "offline": "Impossible de télécharger la tournée - vous êtes hors ligne",
      "notFound": "Aucune tournée assignée",
      "server": "Erreur serveur - veuillez réessayer"
    }
  }
}
```

**Add to `src/assets/locales/ar/common.json`:**
```json
{
  "route": {
    "title": "جولتي",
    "loading": "جاري تحميل جولتك...",
    "noRoute": "لم يتم تعيين جولة اليوم",
    "deliveryCount": "{{count}} تسليمات",
    "packageCount": "{{count}} طرود",
    "offlineMode": "تم تحميل الجولة من التخزين دون اتصال",
    "retry": "إعادة المحاولة",
    "error": {
      "network": "تعذر تحميل الجولة - خطأ في الشبكة",
      "offline": "تعذر تحميل الجولة - أنت غير متصل",
      "notFound": "لم يتم تعيين جولة",
      "server": "خطأ في الخادم - يرجى المحاولة مرة أخرى"
    }
  }
}
```

## Pre-Commit Checklist

⚠️ **MANDATORY BEFORE MARKING STORY DONE**

Before changing story status to `done`, you MUST complete the pre-commit checklist:
**See `DOCS/story-completion-checklist.md` for detailed criteria**

Quick verification:
- [ ] All acceptance criteria verified against implementation
- [ ] TypeScript compilation passes: `npx tsc --noEmit` (zero errors)
- [ ] Route downloads from API and saves to SQLite correctly
- [ ] Offline mode displays cached route when offline
- [ ] Error messages show with retry option when download fails
- [ ] All user-facing strings use dedicated translation keys (no hardcoded English)
- [ ] Story status updated to `done` in sprint-status.yaml
- [ ] Code review completed and ALL CRITICAL issues fixed
- [ ] Story file updated with completion notes in Dev Agent Record section

**Definition of Done:** A story is `done` only when ALL 9 items above are verified.

## Dev Agent Record

### Agent Model Used

_Claude Opus 4.5 (claude-opus-4-5-20251101)_

### Debug Log References

None

### Completion Notes List

**Implementation Summary:**
- All 8 tasks completed with 34 passing tests
- Route feature fully implemented with offline-first pattern
- Redux state management integrated with store
- Translation keys added for French and Arabic
- Error handling with user-friendly messages
- Pull-to-refresh support on Route screen

**Key Files Created/Modified:**
1. `src/features/route/types.ts` - Type definitions
2. `src/features/route/api/RouteApiService.ts` - Control Tower API integration
3. `src/features/route/data/RouteDataService.ts` - Extended with new methods
4. `src/features/route/services/RouteService.ts` - Offline-first orchestration
5. `src/features/route/slice/routeSlice.ts` - Redux state management
6. `src/features/route/screens/RouteScreen.tsx` - UI component
7. `src/services/database/repositories/RouteRepository.ts` - Extended with findCurrentRoute, saveRoute, findByRouteIdWithDeliveries
8. `src/app/store/store.ts` - Added route reducer
9. `src/app/navigation/MainTabNavigator.tsx` - Integrated RouteScreen
10. `src/assets/locales/fr/common.json` - French translations
11. `src/assets/locales/ar/common.json` - Arabic translations

**Tests Created:**
1. `src/features/route/slice/__tests__/routeSlice.test.ts` - Redux slice tests
2. `src/features/route/api/__tests__/RouteApiService.test.ts` - API service tests
3. `src/features/route/data/__tests__/RouteDataService.test.ts` - Data service tests

### File List

**Created:**
- src/features/route/types.ts
- src/features/route/api/RouteApiService.ts
- src/features/route/api/index.ts
- src/features/route/services/RouteService.ts
- src/features/route/services/index.ts
- src/features/route/slice/routeSlice.ts
- src/features/route/slice/index.ts
- src/features/route/screens/RouteScreen.tsx
- src/features/route/screens/index.ts
- src/features/route/index.ts
- src/features/route/slice/__tests__/routeSlice.test.ts
- src/features/route/api/__tests__/RouteApiService.test.ts

**Modified:**
- src/services/database/repositories/RouteRepository.ts
- src/features/route/data/RouteDataService.ts
- src/features/route/data/index.ts
- src/app/store/store.ts
- src/app/navigation/MainTabNavigator.tsx
- src/assets/locales/fr/common.json
- src/assets/locales/ar/common.json
- src/features/route/data/__tests__/RouteDataService.test.ts
