## 1. Feature Slices

### Slice 3.1: Route State (Redux + SQLite)
**Location:** `src/features/preTrip/slice/routeSlice.ts`

**State Shape (Redux):**
```typescript
interface RouteState {
  currentRouteId: string | null;
  meta: RouteMeta | null; // { date, driverId, estimatedDuration }
  summary: {
    totalPackages: number;
    scannedPackages: number;
    totalCashExpected: number;
  };
  status: 'idle' | 'loading' | 'active' | 'completed';
}
```

**Database (SQLite):**
*   `deliveries` table populated from API response.
*   `status` column initialized to `'pending'`.

### Slice 3.2: QR Scanner Service
**Location:** `src/services/device/CameraService.ts`

**Tools:** `react-native-vision-camera`, `react-native-worklets-core`.

**Logic:**
*   Initialize Camera with CodeScanner (QR).
*   Debounce scans (prevent double-scanning).
*   Emit event `onCodeScanned(code)`.