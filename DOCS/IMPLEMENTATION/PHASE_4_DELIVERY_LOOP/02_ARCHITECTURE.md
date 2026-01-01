## 1. Feature Slices

### Slice 4.1: Delivery Logic (Service)
**Location:** `src/features/delivery/services/DeliveryService.ts`

**Methods:**
*   `getSortedDeliveries()`: Queries SQLite, sorting by 'smart sequence' or distance.
*   `completeDelivery(id, proof)`: Transactional update.
    1.  Update `deliveries` (status='delivered').
    2.  Update `cash_ledger` (if COD).
    3.  Insert `sync_queue` (POD upload).

### Slice 4.2: Location Service
**Location:** `src/services/device/LocationService.ts`

**Tools:** `react-native-geolocation-service` (or `expo-location`).
**Logic:**
*   Track current position.
*   Geofencing check: `isNearDestination(destLat, destLng)`.

## 3. Image Optimization Strategy

**Problem:** 4K Photos are too big (5MB).
**Solution:** `react-native-image-resizer`.

**Workflow:**
1.  Camera captures at native resolution (e.g., 4000x3000).
2.  Compressor resizes to 1280x720 (approx 200KB).
3.  Save compressed version for Upload.
4.  Save thumbnail (100x100) for UI list.