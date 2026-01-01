# Story 3.3: Delivery Detail View

Status: done

## Platform Considerations

### Web (PWA):
- [ ] Test in Chrome, Safari, Firefox browsers
- [ ] Verify responsive layout (desktop + mobile viewport)
- [ ] Navigation button opens Google Maps in new tab
- [ ] Use React Router DOM's `useParams()` for delivery ID

### Mobile (Capacitor):
- [ ] Test on iOS device
- [ ] Test on Android device
- [ ] Navigation button uses Capacitor Browser API for deep linking
- [ ] Use Capacitor Geolocation for GPS coordinates

## Story

As a driver,
I want to view detailed information about a specific delivery,
So that I can access all the context I need to successfully complete the delivery.

## Acceptance Criteria

**Given** a driver taps on a delivery from the delivery list
**When** the delivery detail screen loads
**Then** the system displays comprehensive delivery information (FR8)
**And** shows customer name, phone number, and full address
**And** displays package count and special delivery instructions
**And** shows current delivery status with color-coded badge

**Given** the delivery detail is displayed
**When** the driver views the location information
**Then** they can see the GPS coordinates (if available)
**And** a "Navigate" button opens platform-appropriate maps (Story 3.4)
**And** the address is displayed in a copyable format

**Given** the delivery detail is displayed
**When** the driver views the delivery status
**Then** they can see:
- Current status (pending, in-progress, completed, failed)
- Status history with timestamps
- Any delivery events or notes added

**Given** a delivery is in "pending" or "in-progress" status
**When** the driver views the detail screen
**Then** they can mark the delivery as "in-progress" or "completed"
**And** can add delivery notes (e.g., "Customer not home, left at door")
**And** can report an exception (e.g., "Damaged package", "Wrong address")

**Given** the delivery is completed
**When** the driver views the detail screen
**Then** they can see completion timestamp
**And** can view proof of delivery (if captured)
**And** cannot modify delivery status (read-only view)

## Tasks / Subtasks

- [ ] Task 1: Delivery detail screen component (AC: #1, #2)
  - [ ] Subtask 1.1: Create `src/features/route/screens/DeliveryDetailScreen.tsx`
  - [ ] Subtask 1.2: Use React Router DOM's `useParams()` to get deliveryId
  - [ ] Subtask 1.3: Query delivery from SQLite using DeliveryRepository
  - [ ] Subtask 1.4: Show loading state while fetching delivery
  - [ ] Subtask 1.5: Show error state if delivery not found

- [ ] Task 2: Delivery information display (AC: #1, #2)
  - [ ] Subtask 2.1: Create `src/features/route/components/DeliveryDetailCard.tsx`
  - [ ] Subtask 2.2: Display customer name and phone number (tap to call)
  - [ ] Subtask 2.3: Display full address with copy button
  - [ ] Subtask 2.4: Display package count with icon
  - [ ] Subtask 2.5: Display special instructions (if present)

- [ ] Task 3: Delivery status section (AC: #3)
  - [ ] Subtask 3.1: Create `src/features/route/components/DeliveryStatusCard.tsx`
  - [ ] Subtask 3.2: Display current status with color-coded badge
  - [ ] Subtask 3.3: Display status history timeline
  - [ ] Subtask 3.4: Show delivery events and notes

- [ ] Task 4: Navigation button (AC: #2)
  - [ ] Subtask 4.1: Create `src/features/route/components/NavigateButton.tsx`
  - [ ] Subtask 4.2: Integrate with NavigationService (Story 3.4)
  - [ ] Subtask 4.3: Show "Navigate" button only if GPS coordinates available
  - [ ] Subtask 4.4: Handle missing coordinates gracefully (disable button, show message)

- [ ] Task 5: Status update actions (AC: #4)
  - [ ] Subtask 5.1: Add "Mark In Progress" button (when pending)
  - [ ] Subtask 5.2: Add "Mark Complete" button (when in-progress)
  - [ ] Subtask 5.3: Add "Report Exception" button
  - [ ] Subtask 5.4: Add delivery notes input field

- [ ] Task 6: Exception reporting (AC: #4)
  - [ ] Subtask 6.1: Create `src/features/route/components/ExceptionModal.tsx`
  - [ ] Subtask 6.2: Common exception types: "Not home", "Wrong address", "Damaged", "Refused"
  - [ ] Subtask 6.3: Free-text notes for exception details
  - [ ] Subtask 6.4: Update delivery status to "failed" with reason

- [ ] Task 7: Completed delivery view (AC: #5)
  - [ ] Subtask 7.1: Show completion timestamp
  - [ ] Subtask 7.2: Show proof of delivery (photo/signature placeholders)
  - [ ] Subtask 7.3: Disable status update buttons (read-only)
  - [ ] Subtask 7.4: Add "View on Map" button (opens location in maps)

- [ ] Task 8: Responsive layout (AC: #1)
  - [ ] Subtask 8.1: Test on mobile viewport (4.7" - 6.7")
  - [ ] Subtask 8.2: Test on desktop viewport (1024px+)
  - [ ] Subtask 8.3: Use responsive breakpoints for layout
  - [ ] Subtask 8.4: Ensure touch targets are 44pt minimum

- [ ] Task 9: Translation keys (AC: #1, #2, #3)
  - [ ] Subtask 9.1: Add deliveryDetail translations to `fr/common.json`
  - [ ] Subtask 9.2: Add deliveryDetail translations to `ar/common.json`
  - [ ] Subtask 9.3: Localize status labels
  - [ ] Subtask 9.4: Localize exception types

- [ ] Task 10: Navigation integration (AC: #1)
  - [ ] Subtask 10.1: Add route to React Router configuration
  - [ ] Subtask 10.2: Route path: `/routes/:routeId/deliveries/:deliveryId`
  - [ ] Subtask 10.3: Update DeliveryCard onPress to navigate to detail screen
  - [ ] Subtask 10.4: Add back button to return to delivery list

- [ ] Task 11: Unit and integration tests (AC: #1, #2, #3, #4, #5)
  - [ ] Subtask 11.1: Test DeliveryDetailScreen component rendering
  - [ ] Subtask 11.2: Test status update actions
  - [ ] Subtask 11.3: Test exception reporting flow
  - [ ] Subtask 11.4: Test completed delivery read-only view
  - [ ] Subtask 11.5: Test navigation button integration

## Dev Notes

### Epic Context
**Epic 3: Route Management**
Drivers can download assigned routes, view delivery lists, and access navigation to customer locations.
- **FRs covered:** FR8 (delivery detail view), FR10 (delivery status updates)
- **NFRs covered:** NFR8 (60fps transitions), NFR53 (responsive design)

### Previous Story Intelligence (Story 3.1 & 3.2)

**Key Files Already Created:**
1. `src/features/route/types.ts` - IDelivery, DeliveryStatus enums
2. `src/features/route/slice/routeSlice.ts` - Redux state with currentRoute
3. `src/features/route/screens/DeliveryListScreen.tsx` - Navigate from here (navigates to `/route/deliveries/${deliveryId}`)
4. `src/features/route/components/DeliveryCard.tsx` - Card component with status colors, styling patterns to follow
5. `src/features/route/services/deliveryListService.ts` - Business logic patterns
6. `src/services/database/repositories/DeliveryRepository.ts` - Has `findByDeliveryId()` method
7. `src/core/navigation/Router.tsx` - Route already configured: `/route/deliveries/:id`
8. `src/features/route/screens/DeliveryDetailScreen.tsx` - Placeholder exists, needs full implementation

**Key Learnings from Story 3.2:**
- **QuickSQLite API:** Results accessed via `results.rows?._array`
- **Status Colors:** Use consistent colors (pending=gray, in_progress=blue, completed=green, failed=red)
- **Translation Structure:** Use `deliveryDetail.*` namespace for translations
- **Card Pattern:** Follow DeliveryCard styling with `rounded-xl`, `p-4`, border
- **Accessibility:** Add `accessibilityLabel`, `accessibilityRole`, `accessibilityHint` to all interactive elements
- **NativeWind Styling:** Use Tailwind classes like `bg-gray-50`, `rounded-xl`, `border-gray-200`

**React Router DOM Navigation Pattern (Actual Route):**
```typescript
// Get delivery ID from URL params - NOTE: param is 'id' not 'deliveryId'
import { useParams } from 'react-router-dom';

const DeliveryDetailScreen = () => {
  const { id } = useParams<{ id: string }>();  // URL path: /route/deliveries/:id

  // Fetch delivery from SQLite
  const delivery = await DeliveryRepository.findByDeliveryId(id);
};
```

**DeliveryRepository Method Available:**
```typescript
// src/services/database/repositories/DeliveryRepository.ts
async findByDeliveryId(deliveryId: string): Promise<IDelivery | null> {
  // Query deliveries table by delivery_id
  // Returns IDelivery or null
}
```

**Existing Placeholder File Structure:**
```typescript
// src/features/route/screens/DeliveryDetailScreen.tsx (current placeholder)
export const DeliveryDetailScreen: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  // Replace placeholder with full implementation
};
```

### Database Schema (Already Created)

**Deliveries Table (Story 2.1):**
```sql
CREATE TABLE deliveries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  delivery_id TEXT UNIQUE NOT NULL,
  customer_name TEXT NOT NULL,
  customer_phone TEXT,
  address TEXT NOT NULL,
  latitude REAL,
  longitude REAL,
  package_count INTEGER NOT NULL,
  special_instructions TEXT,
  delivery_status TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  completed_at INTEGER
);
```

### Platform-Specific Navigation Integration

**Web (PWA):**
```typescript
// Open Google Maps in new tab
const handleNavigate = () => {
  if (delivery.latitude && delivery.longitude) {
    window.open(
      `https://www.google.com/maps/dir/?api=1&destination=${delivery.latitude},${delivery.longitude}`,
      '_blank'
    );
  }
};
```

**Mobile (Capacitor):**
```typescript
// Use Capacitor Browser API for deep linking
import { Browser } from '@capacitor/browser';

const handleNavigate = async () => {
  if (delivery.latitude && delivery.longitude) {
    await Browser.open({
      url: `https://www.google.com/maps/dir/?api=1&destination=${delivery.latitude},${delivery.longitude}`
    });
  }
};
```

### Phone Number Dialing Pattern
```typescript
import { Linking, Alert } from 'react-native';

const handleCallCustomer = async (phone: string) => {
  const url = `tel:${phone}`;
  const supported = await Linking.canOpenURL(url);
  if (supported) {
    await Linking.openURL(url);
  } else {
    Alert.alert('Error', 'Phone calls not supported on this device');
  }
};
```

### RTL Layout Support (NFR50)
- Arabic language automatically mirrors layout using i18next
- Use NativeWind's RTL-aware classes
- Test with both French (LTR) and Arabic (RTL)
- Text alignment switches automatically (text-left becomes text-right in RTL)

### Status Badge Colors (from DeliveryCard)
```typescript
const STATUS_CONFIG = {
  [DeliveryStatus.PENDING]: {
    bgColor: 'bg-gray-100 dark:bg-gray-800',
    badgeColor: 'bg-gray-400',
  },
  [DeliveryStatus.IN_PROGRESS]: {
    bgColor: 'bg-blue-50 dark:bg-blue-900/20',
    badgeColor: 'bg-blue-500',
  },
  [DeliveryStatus.COMPLETED]: {
    bgColor: 'bg-green-50 dark:bg-green-900/20',
    badgeColor: 'bg-success',
  },
  [DeliveryStatus.FAILED]: {
    bgColor: 'bg-red-50 dark:bg-red-900/20',
    badgeColor: 'bg-danger',
  },
};
```

### TypeScript Interfaces (Already Defined)

```typescript
// src/features/route/types.ts (use existing)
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
  completedAt?: number;
}

export enum DeliveryStatus {
  PENDING = 'pending',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  FAILED = 'failed'
}
```

### Component Structure to Update/Create:

```
src/features/route/
├── screens/
│   ├── DeliveryDetailScreen.tsx      # UPDATE - Replace placeholder with full implementation
│   └── __tests__/
│       └── DeliveryDetailScreen.test.tsx  # CREATE - Add tests
├── components/
│   ├── DeliveryCard.tsx              # EXISTS - Use for styling reference
│   ├── DeliveryDetailCard.tsx        # CREATE - Delivery info display
│   ├── DeliveryStatusCard.tsx        # CREATE - Status timeline
│   ├── NavigateButton.tsx            # CREATE - Navigation action button
│   ├── ExceptionModal.tsx            # CREATE - Exception reporting
│   └── __tests__/
│       └── (test files for each new component)
└── services/
    └── deliveryDetailService.ts       # CREATE - Business logic for detail view
```

**Import Path Pattern:**
```typescript
// Use absolute imports
import { DeliveryDetailScreen } from '@/features/route/screens';
import { DeliveryRepository } from '@/services/database/repositories';
import { DeliveryStatus } from '@/features/route/types';
```

**Component Naming Conventions:**
- Screens: PascalCase with "Screen" suffix (DeliveryDetailScreen.tsx)
- Components: PascalCase descriptive name (DeliveryDetailCard.tsx)
- Services: camelCase (deliveryDetailService.ts)
- Tests: `__tests__` directory co-located with source file

### UX Design Requirements (from UX Specification)

**Visual Design Patterns:**
- **Card-Based Layout:** Information grouped into scannable sections
- **Color-Coded Status:**
  - Pending: Gray (#9CA3AF)
  - In Progress: Blue (#3B82F6)
  - Completed: Green (#10B981)
  - Failed: Red (#EF4444)
- **Action Buttons:** Primary action ("Mark Complete") prominent, secondary actions styled accordingly
- **Touch Targets:** 44pt minimum (accessibility)
- **High Contrast:** 4.5:1 contrast ratio (WCAG AA)

**User Experience Goals:**
- **Information Hierarchy:** Most important info (address, status) at top
- **One-Tap Actions:** Common actions (navigate, call, mark complete) accessible with single tap
- **Progressive Disclosure:** Detailed history available but not overwhelming
- **Offline Support:** All data cached, updates sync when online

### Translation Keys Required

**Add to `src/assets/locales/fr/common.json`:**
```json
{
  "deliveryDetail": {
    "title": "Détails de la livraison",
    "customer": "Client",
    "address": "Adresse",
    "packages": "Colis",
    "specialInstructions": "Instructions spéciales",
    "status": "Statut",
    "statusHistory": "Historique du statut",
    "navigate": "Itinéraire",
    "call": "Appeler",
    "markInProgress": "Marquer en cours",
    "markComplete": "Marquer livrée",
    "reportException": "Signaler un problème",
    "addNote": "Ajouter une note",
    "completedAt": "Livrée à",
    "exceptions": {
      "notHome": "Client absent",
      "wrongAddress": "Mauvaise adresse",
      "damaged": "Colis endommagé",
      "refused": "Refusé",
      "other": "Autre"
    }
  }
}
```

**Add to `src/assets/locales/ar/common.json`:**
```json
{
  "deliveryDetail": {
    "title": "تفاصيل التسليم",
    "customer": "العميل",
    "address": "العنوان",
    "packages": "الطرود",
    "specialInstructions": "تعليمات خاصة",
    "status": "الحالة",
    "statusHistory": "سجل الحالة",
    "navigate": "التنقل",
    "call": "اتصال",
    "markInProgress": "تعيين قيد التنفيذ",
    "markComplete": "تعيين كمكتمل",
    "reportException": "الإبلاغ عن مشكلة",
    "addNote": "إضافة ملاحظة",
    "completedAt": "تم التسليم في",
    "exceptions": {
      "notHome": "العميل غير متواجد",
      "wrongAddress": "عنوان خاطئ",
      "damaged": "الطرود تالفة",
      "refused": "مرفوض",
      "other": "أخرى"
    }
  }
}
```

### Non-Functional Requirements

**Performance:**
- NFR8: Screen transitions maintain 60fps
- NFR3: Delivery detail load <100ms from SQLite

**Usability:**
- NFR53: Responsive layout for 4.7"-6.7" screens + desktop
- Touch targets minimum 44x44 pixels

**Reliability:**
- Zero data loss (updates persist in SQLite)
- Instant visual feedback on status changes

## Pre-Commit Checklist

⚠️ **MANDATORY BEFORE MARKING STORY DONE**

Before changing story status to `done`, you MUST complete the pre-commit checklist:

Quick verification:
- [ ] All acceptance criteria verified against implementation
- [ ] TypeScript compilation passes: `npx tsc --noEmit` (zero errors)
- [ ] Delivery detail displays all required information
- [ ] Status badges display with correct colors
- [ ] Navigation button opens maps correctly (web + mobile)
- [ ] Status update actions work correctly
- [ ] Exception reporting flow complete
- [ ] Completed deliveries show read-only view
- [ ] All user-facing strings use translation keys
- [ ] Story status updated to `done` in sprint-status.yaml
- [ ] Code review completed and ALL CRITICAL issues fixed

**Definition of Done:** A story is `done` only when ALL 12 items above are verified.

## Dev Agent Record

### Agent Model Used

_Story not yet implemented - awaiting dev-story workflow_

### Completion Notes List

_Story ready for development_

### File List

_None (story ready for development)_
