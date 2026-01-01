## 1. Feature Slices

### Slice 6.1: Profile & Settings
**Location:** `src/features/profile/`

**State:**
*   `settingsSlice`: Theme (Light/Dark), Language (FR/AR), Notifications Enabled.
*   **Persistence:** Redux Persist (AsyncStorage).

### Slice 6.2: Performance Analytics
**Location:** `src/features/profile/services/PerformanceService.ts`

**Logic:**
*   Calculate "Success Rate" (Delivered / Total).
*   Calculate "On-Time Rate" (Delivered before ETA / Total).
*   Fetch historical data from API (Online only).

### Slice 6.3: Error Handling System
**Location:** `src/features/core/components/ErrorBoundary.tsx`

**Logic:**
*   Global Error Boundary to catch React crashes.
*   "Sad Path" screens for API failures (DR-77).
*   Conflict Resolution Modal (DR-73).

## 3. Deployment & Updates

### 3.1 Force Update (DR-78)
**Logic:**
*   On App Launch, check `GET /api/version`.
*   If `min_version > current_version`: Show blocking modal.
*   "Update" button links to App Store / Play Store.