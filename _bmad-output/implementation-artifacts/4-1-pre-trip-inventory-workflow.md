# Story 4.1: Pre-Trip Inventory Workflow

Status: ready-for-dev

<!-- Note: Validation is optional. Run validate-create-story for quality check before dev-story. -->

## Platform Considerations

### Web (PWA):
- [ ] Test in Chrome, Safari, Firefox browsers
- [ ] Verify responsive layout (desktop + mobile viewport)
- [ ] QR scanning requires https:// or localhost (browser security)
- [ ] Fallback to manual entry when camera unavailable

### Mobile (Capacitor):
- [ ] Test on iOS device (camera permission handling)
- [ ] Test on Android device (camera permission handling)
- [ ] QR code scanning uses Capacitor Camera API
- [ ] Haptic feedback on successful scan (Capacitor Haptics)

## Story

As a driver,
I want to scan all package QR codes to verify my inventory before starting my route,
So that I can ensure I have all the correct packages and prevent disputes later.

## Acceptance Criteria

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

## Tasks / Subtasks

- [ ] Task 1: PreTripScreen foundation (AC: #1)
  - [ ] Subtask 1.1: Create `src/features/preTrip/screens/PreTripScreen.tsx`
  - [ ] Subtask 1.2: Create `src/features/preTrip/types.ts` (IPreTripState, IScanResult)
  - [ ] Subtask 1.3: Query current route from Redux (routeSlice)
  - [ ] Subtask 1.4: Calculate total package count from route.deliveries
  - [ ] Subtask 1.5: Display route info (route ID, total packages)

- [ ] Task 2: Install and configure Camera/QR library (AC: #2)
  - [ ] Subtask 2.1: Install `@capacitor/camera` plugin
  - [ ] Subtask 2.2: Configure camera permissions in iOS (Info.plist)
  - [ ] Subtask 2.3: Configure camera permissions in Android (AndroidManifest.xml)
  - [ ] Subtask 2.4: Test QR scanning on physical devices

- [ ] Task 3: QR Scanner component (AC: #2, #3)
  - [ ] Subtask 3.1: Create `src/features/preTrip/components/QRScanner.tsx`
  - [ ] Subtask 3.2: Integrate with `@capacitor/camera` for QR detection
  - [ ] Subtask 3.3: Add loading state while camera initializes
  - [ ] Subtask 3.4: Add error state if camera unavailable/denied
  - [ ] Subtask 3.5: Implement close button to exit scanner

- [ ] Task 4: Package validation logic (AC: #3, #4)
  - [ ] Subtask 4.1: Create `src/features/preTrip/services/inventoryValidator.ts`
  - [ ] Subtask 4.2: Implement `validatePackage(packageId: string, routeDeliveries: IDelivery[])`
  - [ ] Subtask 4.3: Return IScanResult with status (verified/invalid/duplicate)
  - [ ] Subtask 4.4: Track scanned packages to prevent duplicates
  - [ ] Subtask 4.5: Handle invalid QR codes gracefully

- [ ] Task 5: Verification progress display (AC: #3)
  - [ ] Subtask 5.1: Create `src/features/preTrip/components/VerificationProgress.tsx`
  - [ ] Subtask 5.2: Display "X of Y packages verified" text
  - [ ] Subtask 5.3: Add progress bar component (0-100%)
  - [ ] Subtask 5.4: Show green checkmark for verified packages
  - [ ] Subtask 5.5: List verified package IDs for reference

- [ ] Task 6: Haptic feedback integration (AC: #3)
  - [ ] Subtask 6.1: Import `Haptics` from `@capacitor/haptics`
  - [ ] Subtask 6.2: Trigger haptic feedback on successful scan
  - [ ] Subtask 6.3: Use `Haptics.notification()` for success vibration

- [ ] Task 7: Invalid package handling (AC: #4)
  - [ ] Subtask 7.1: Create `src/features/preTrip/components/ScanErrorModal.tsx`
  - [ ] Subtask 7.2: Display error message for invalid packages
  - [ ] Subtask 7.3: Show "Contact Dispatch" button
  - [ ] Subtask 7.4: Log invalid scan attempts for audit trail

- [ ] Task 8: Inventory completion validation (AC: #5)
  - [ ] Subtask 8.1: Compare scanned packages against route manifest
  - [ ] Subtask 8.2: Display success message when all packages verified
  - [ ] Subtask 8.3: Display missing packages list with count
  - [ ] Subtask 8.4: Enable/disable route start button based on completion

- [ ] Task 9: Manual entry fallback (AC: #2, NFR59)
  - [ ] Subtask 9.1: Add "Enter Package ID Manually" button
  - [ ] Subtask 9.2: Create `ManualPackageEntry.tsx` component
  - [ ] Subtask 9.3: Text input with validation (package ID format)
  - [ ] Subtask 9.4: Validate manually entered package same as scanned

- [ ] Task 10: Redux slice integration (AC: #1, #5)
  - [ ] Subtask 10.1: Create `src/features/preTrip/slice/preTripSlice.ts`
  - [ ] Subtask 10.2: Add `scannedPackages` array to state
  - [ ] Subtask 10.3: Add `scanPackage`, `resetScanning`, `completeVerification` actions
  - [ ] Subtask 10.4: Selectors: `selectScannedCount`, `selectTotalPackages`, `selectIsComplete`

- [ ] Task 11: Translation keys (AC: #1, #2, #3, #4, #5)
  - [ ] Subtask 11.1: Add preTrip translations to `fr/common.json`
  - [ ] Subtask 11.2: Add preTrip translations to `ar/common.json`
  - [ ] Subtask 11.3: Localize all screen text and error messages

- [ ] Task 12: Unit and integration tests (AC: #1-5)
  - [ ] Subtask 12.1: Test PreTripScreen component rendering
  - [ ] Subtask 12.2: Test inventoryValidator logic (valid/invalid/duplicate)
  - [ ] Subtask 12.3: Test progress calculation
  - [ ] Subtask 12.4: Test completion validation
  - [ ] Subtask 12.5: Test manual entry fallback

- [ ] Task 13: Navigation setup (AC: #1)
  - [ ] Subtask 13.1: Add `/pre-trip` route to React Router
  - [ ] Subtask 13.2: Add Pre-Shift tab to MainTabNavigator
  - [ ] Subtask 13.3: Add back button navigation

## Dev Notes

### Epic Context
**Epic 4: Delivery Execution**
Drivers can complete deliveries with comprehensive proof-of-delivery capture (GPS, photos, signatures) and exception handling.
- **FRs covered:** FR13 (pre-trip checklist), FR14 (QR code scanning), FR15 (inventory validation)
- **NFRs covered:** NFR4 (1-second QR scanning), NFR59 (graceful degradation)

### Previous Story Intelligence

**Epic 3 Completed Stories:**
- Story 3.1: Route download storage - Routes stored in SQLite with deliveries
- Story 3.2: Delivery list screen - DeliveryCard pattern, status colors
- Story 3.3: Delivery detail view - Full delivery information structure

**Key Files from Epic 3 to Reference:**
1. `src/features/route/types.ts` - IDelivery interface (has deliveryId, packageCount)
2. `src/features/route/slice/routeSlice.ts` - currentRoute state with deliveries array
3. `src/services/database/repositories/DeliveryRepository.ts` - Database access patterns

**Database Schema (Already Created):**
```sql
-- Deliveries table from Story 2.1
CREATE TABLE deliveries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  delivery_id TEXT UNIQUE NOT NULL,      -- This is the QR code content
  route_id TEXT NOT NULL,
  sequence_number INTEGER NOT NULL,
  customer_name TEXT NOT NULL,
  package_count INTEGER NOT NULL,         -- Packages in this delivery
  -- ... other fields
);
```

**Route Data Pattern:**
```typescript
// Access current route from Redux
const currentRoute = useSelector((state: RootState) => state.route.currentRoute);
const deliveries = currentRoute?.deliveries || [];
const totalPackages = deliveries.reduce((sum, d) => sum + d.packageCount, 0);
```

### Camera/QR Library Requirements

**Installation Required:**
```bash
npm install @capacitor/camera
npx cap sync
```

**iOS Configuration (ios/App/App/Info.plist):**
```xml
<key>NSCameraUsageDescription</key>
<string>Camera access is required to scan package QR codes for inventory verification.</string>
```

**Android Configuration (android/app/src/main/AndroidManifest.xml):**
```xml
<uses-permission android:name="android.permission.CAMERA" />
<uses-feature android:name="android.hardware.camera" android:required="false" />
<uses-feature android:name="android.hardware.camera.autofocus" android:required="false" />
```

**Capacitor Camera API Pattern:**
```typescript
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';

const scanQRCode = async () => {
  try {
    // Note: Camera plugin doesn't have native QR scanning
    // Use a web-based QR scanner library like react-qr-reader
    // Or use @capacitor-community/camera-plugin (community fork)

    // RECOMMENDED: Use html5-qrcode for web + Capacitor Camera for native
    // This provides cross-platform QR scanning
  } catch (error) {
    console.error('Camera error:', error);
  }
};
```

**Alternative: @capacitor-community/camera-plugin (Recommended for QR):**
```bash
npm install @capacitor-community/camera-plugin
```

This community plugin supports QR code scanning directly on native platforms.

### TypeScript Interfaces

```typescript
// src/features/preTrip/types.ts
export interface IScanResult {
  packageId: string;
  status: 'verified' | 'invalid' | 'duplicate';
  deliveryId?: string;
  customerName?: string;
  timestamp: number;
}

export interface IPreTripState {
  scannedPackages: string[];  // Array of scanned package IDs
  isComplete: boolean;
  missingCount: number;
  scannedCount: number;
  totalCount: number;
}

export interface IPackageValidation {
  isValid: boolean;
  delivery?: IDelivery;
  reason?: 'not_found' | 'duplicate' | 'already_verified';
}
```

### Service Structure

```
src/features/preTrip/
├── screens/
│   ├── PreTripScreen.tsx           # Main pre-trip checklist screen
│   └── __tests__/
│       └── PreTripScreen.test.tsx
├── components/
│   ├── VerificationProgress.tsx    # Progress display (X of Y packages)
│   ├── QRScanner.tsx               # QR code scanner component
│   ├── ManualPackageEntry.tsx      # Fallback manual entry
│   ├── ScanErrorModal.tsx          # Invalid package error modal
│   └── __tests__/
│       └── (test files for each)
├── services/
│   └── inventoryValidator.ts       # Package validation logic
├── slice/
│   └── preTripSlice.ts             # Redux state for pre-trip
└── types.ts                        # TypeScript interfaces
```

### Redux State Management

```typescript
// src/features/preTrip/slice/preTripSlice.ts
import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface PreTripState {
  scannedPackages: string[];
  isVerificationComplete: boolean;
  lastScannedAt?: number;
}

const initialState: PreTripState = {
  scannedPackages: [],
  isVerificationComplete: false,
};

const preTripSlice = createSlice({
  name: 'preTrip',
  initialState,
  reducers: {
    scanPackage: (state, action: PayloadAction<string>) => {
      const packageId = action.payload;
      if (!state.scannedPackages.includes(packageId)) {
        state.scannedPackages.push(packageId);
      }
      state.lastScannedAt = Date.now();
    },
    resetScanning: (state) => {
      state.scannedPackages = [];
      state.isVerificationComplete = false;
      state.lastScannedAt = undefined;
    },
    completeVerification: (state) => {
      state.isVerificationComplete = true;
    },
  },
});

export const { scanPackage, resetScanning, completeVerification } = preTripSlice.actions;
export default preTripSlice.reducer;
```

### QR Code Format

**Expected QR Code Content:**
- Package IDs are stored in `delivery_id` field of deliveries table
- QR code contains: `{deliveryId}` (e.g., "DEL-2025-12345")
- Format matches: `delivery_id` from route manifest

**Validation Logic:**
```typescript
const validatePackage = (
  scannedCode: string,
  routeDeliveries: IDelivery[]
): IPackageValidation => {
  const delivery = routeDeliveries.find(d => d.deliveryId === scannedCode);

  if (!delivery) {
    return { isValid: false, reason: 'not_found' };
  }

  return {
    isValid: true,
    delivery,
  };
};
```

### UX Design Requirements

**Visual Design:**
- **Progress Section:** Large, clear "X of Y packages verified" text
- **Progress Bar:** Full-width bar with animated fill
- **Scan Button:** Prominent, centered, primary color
- **Success State:** Green checkmark, haptic feedback
- **Error State:** Red warning icon, clear error message

**User Experience:**
- **One-Tap Scanning:** Single tap opens camera
- **Continuous Scanning:** Keep camera open for multiple scans
- **Scanned Package List:** Show what's been verified
- **Missing Packages:** Clear list of what's missing
- **Manual Entry:** Always available as fallback

**Screen Layout:**
```
+-------------------------------+
|  Pre-Trip Inventory           | <- Header
+-------------------------------+
|  Route: CAS-2025-001          | <- Route info
|  Total: 25 packages           |
+-------------------------------+
|  15 of 25 packages verified   | <- Progress
|  [==========60%===]           | <- Progress bar
+-------------------------------+
|  Verified Packages:           | <- List
|  ✓ DEL-001                    |
|  ✓ DEL-002                    |
|  ...                          |
+-------------------------------+
|  [Scan Package QR Code]       | <- Primary action
|  [Enter Manually]             | <- Fallback
+-------------------------------+
```

### Translation Keys Required

**Add to `src/assets/locales/fr/common.json`:**
```json
{
  "preTrip": {
    "title": "Vérification du inventaire",
    "route": "Tournée",
    "totalPackages": "Total des colis",
    "verifiedPackages": "Colis vérifiés",
    "progress": "{{scanned}} sur {{total}} colis vérifiés",
    "scanButton": "Scanner le code QR",
    "manualEntry": "Saisie manuelle",
    "manualEntryTitle": "Entrer l'ID du colis",
    "manualEntryPlaceholder": "Ex: DEL-2025-12345",
    "verify": "Vérifier",
    "cancel": "Annuler",
    "errors": {
      "invalidPackage": "Colis non trouvé dans votre tournée",
      "duplicateScan": "Ce colis a déjà été scanné",
      "cameraUnavailable": "Caméra non disponible",
      "cameraDenied": "Accès caméra refusé",
      "invalidFormat": "Format de code QR invalide"
    },
    "success": {
      "packageVerified": "Colis vérifié ✓",
      "allVerified": "Inventaire complet - Tous les {{count}} colis comptés",
      "missingPackages": "{{count}} colis manquants non scannés",
      "readyToStart": "Vous êtes prêt à commencer vos livraisons"
    },
    "contactDispatch": "Contacter le dispatch"
  }
}
```

**Add to `src/assets/locales/ar/common.json`:**
```json
{
  "preTrip": {
    "title": "التحقق من المخزون",
    "route": "الجولة",
    "totalPackages": "إجمالي الطرود",
    "verifiedPackages": "الطرود الموثقة",
    "progress": "{{scanned}} من {{total}} طرود موثقة",
    "scanButton": "مسح الرمز الاستجابي السريع",
    "manualEntry": "إدخال يدوي",
    "manualEntryTitle": "إدخال معرف الطرد",
    "manualEntryPlaceholder": "مثال: DEL-2025-12345",
    "verify": "تحقق",
    "cancel": "إلغاء",
    "errors": {
      "invalidPackage": "الطرد غير موجود في جولتك",
      "duplicateScan": "تم مسح هذا الطرد بالفعل",
      "cameraUnavailable": "الكاميرا غير متوفرة",
      "cameraDenied": "تم رفض الوصول للكاميرا",
      "invalidFormat": "تنسيق رمز QR غير صالح"
    },
    "success": {
      "packageVerified": "تم توثيق الطرد ✓",
      "allVerified": "المخزون مكتمل - تم توثيق جميع {{count}} طرود",
      "missingPackages": "{{count}} طرود مفقودة غير موثقة",
      "readyToStart": "أنت مستعد لبدء التسليمات"
    },
    "contactDispatch": "اتصال بالمرسل"
  }
}
```

### Non-Functional Requirements

**Performance:**
- NFR4: QR code recognition within 1 second
- NFR8: 60fps animations for progress updates
- NFR3: Package validation <100ms (SQLite query)

**Usability:**
- NFR53: Responsive layout for 4.7"-6.7" screens
- Touch targets minimum 44x44 pixels
- NFR59: Graceful degradation when camera unavailable

**Reliability:**
- Zero data loss (scanned packages persist in SQLite)
- Instant visual feedback on each scan
- Crash recovery (resume scanning state)

### Security Considerations

**Camera Permissions:**
- Request permission with clear rationale
- Handle permission denial gracefully
- Provide manual entry fallback

**Data Validation:**
- Validate QR code format before processing
- Sanitize input to prevent injection attacks
- Log all scan attempts for audit trail

### Testing Strategy

**Unit Tests:**
- inventoryValidator: valid package, invalid package, duplicate
- Progress calculation: 0%, 50%, 100% scenarios
- Redux slice: scanPackage, resetScanning actions

**Integration Tests:**
- PreTripScreen renders with route data
- QR scanner integration with camera
- Manual entry validates same as scanned

**Manual Tests (Required):**
- Test QR scanning on physical iOS device
- Test QR scanning on physical Android device
- Test camera permission denial handling
- Test manual entry fallback
- Test with duplicate scans
- Test with invalid QR codes

### Edge Cases to Handle

1. **Camera Permission Denied:** Show error, offer manual entry
2. **No Camera Device:** Fallback to manual entry automatically
3. **Duplicate Scans:** Detect and notify, don't count twice
4. **Invalid QR Format:** Show error, don't crash scanner
5. **Partial Route Data:** Handle gracefully if deliveries empty
6. **App Crash During Scanning:** Restore scanned packages from state
7. **Scan Wrong Package:** Clear error message, rescan option

### Integration with Story 4.2 (Route Start)

**Pre-Trip Completion Enables Route Start:**
```typescript
// Check if inventory verified before allowing route start
const isInventoryVerified = useSelector(selectIsComplete);

// In Story 4.2, the "Start Route" button checks:
{!isInventoryVerified && (
  <Text>Complete pre-trip verification first</Text>
)}
```

## Pre-Commit Checklist

⚠️ **MANDATORY BEFORE MARKING STORY DONE**

Before changing story status to `done`, you MUST complete the pre-commit checklist:
**See `DOCS/story-completion-checklist.md` for detailed criteria**

Quick verification:
- [ ] All acceptance criteria verified against implementation
- [ ] TypeScript compilation passes: `npx tsc --noEmit` (zero errors)
- [ ] Pre-trip screen displays with route information
- [ ] QR scanner opens and scans codes successfully
- [ ] Valid packages mark as verified with haptic feedback
- [ ] Invalid packages show error message
- [ ] Progress displays correctly (X of Y)
- [ ] Manual entry fallback works
- [ ] All user-facing strings use translation keys
- [ ] Story status updated to `done` in sprint-status.yaml
- [ ] Code review completed and ALL CRITICAL issues fixed

**Definition of Done:** A story is `done` only when ALL 11 items above are verified.

## Dev Agent Record

### Agent Model Used

_Story not yet implemented - awaiting dev-story workflow_

### Completion Notes List

_Story ready for development_

### File List

_None (story ready for development)_
