# Story 3.2: Delivery List Screen

Status: done

<!-- Note: Validation is optional. Run validate-create-story for quality check before dev-story. -->

## Implementation Notes

### Files Created
- `src/features/route/services/deliveryListService.ts` - Business logic for sorting, filtering, progress
- `src/features/route/components/DeliveryCard.tsx` - Reusable delivery card component
- `src/features/route/screens/DeliveryListScreen.tsx` - Main delivery list screen
- `src/features/route/services/__tests__/deliveryListService.test.ts` - 26 tests passing
- `src/features/route/components/__tests__/DeliveryCard.test.tsx` - 15 tests passing
- `src/features/route/screens/__tests__/DeliveryListScreen.test.tsx` - 10 tests passing

### Files Modified
- `src/features/route/services/index.ts` - Exported deliveryListService
- `src/features/route/screens/index.ts` - Exported DeliveryListScreen
- `src/app/navigation/MainTabNavigator.tsx` - Added RouteStack for nested navigation
- `src/features/route/screens/RouteScreen.tsx` - Added navigation to DeliveryListScreen
- `src/assets/locales/fr/common.json` - Added deliveryList translations
- `src/assets/locales/ar/common.json` - Added deliveryList translations
- `jest.setup.js` - Added i18next mock



## Story

As a driver,
I want to see a list of all deliveries in my route with their status,
So that I can quickly understand what deliveries remain and plan my approach.

## Acceptance Criteria

**Given** a driver has downloaded a route
**When** they view the delivery list
**Then** the system displays all deliveries in optimized sequence (FR9)
**And** shows delivery status for each (pending, in-progress, completed, failed)
**And** displays customer name, address, and package count for each delivery
**And** maintains 60fps scroll performance (NFR8)

**Given** the delivery list is displayed
**When** a driver views a delivery
**Then** they can see:
- Delivery sequence number (e.g., "Delivery 3 of 25")
- Customer name
- Delivery address
- Package count
- Status indicator (color-coded badge)
- Special instructions if present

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

## Tasks / Subtasks

- [ ] Task 1: Delivery list data service (AC: #1, #2)
  - [ ] Subtask 1.1: Create `src/features/route/screens/DeliveryListScreen.tsx`
  - [ ] Subtask 1.2: Query deliveries from SQLite using DeliveryRepository
  - [ ] Subtask 1.3: Sort by sequence_number for optimized route order
  - [ ] Subtask 1.4: Calculate progress statistics (completed/total)

- [ ] Task 2: FlatList with optimized rendering (AC: #1, #3)
  - [ ] Subtask 2.1: Implement FlatList with delivery data
  - [ ] Subtask 2.2: Use React.memo for DeliveryCard component
  - [ ] Subtask 2.3: Implement getItemLayout for fixed-size items (60fps performance)
  - [ ] Subtask 2.4: Add keyExtractor using delivery_id
  - [ ] Subtask 2.5: Remove inline functions, use useCallback for handlers

- [ ] Task 3: DeliveryCard component (AC: #2)
  - [ ] Subtask 3.1: Create `src/features/route/components/DeliveryCard.tsx`
  - [ ] Subtask 3.2: Display sequence number, customer name, address
  - [ ] Subtask 3.3: Display package count with icon
  - [ ] Subtask 3.4: Add status badge with color coding (pending=gray, in_progress=blue, completed=green, failed=red)
  - [ ] Subtask 3.5: Show special instructions if present (Banner component)

- [ ] Task 4: Route progress header (AC: #3)
  - [ ] Subtask 4.1: Add progress section at top of screen
  - [ ] Subtask 4.2: Display "X of Y deliveries completed" text
  - [ ] Subtask 4.3: Add progress bar component (0-100%)
  - [ ] Subtask 4.4: Calculate completed count from delivery statuses

- [ ] Task 5: Status filtering (AC: #1)
  - [ ] Subtask 5.1: Add filter tabs: All, Pending, Completed
  - [ ] Subtask 5.2: Implement filter logic on delivery array
  - [ ] Subtask 5.3: Update list when filter changes
  - [ ] Subtask 5.4: Persist filter selection in local state

- [ ] Task 6: Navigation to detail screen (AC: #4)
  - [ ] Subtask 6.1: Add onPress handler to DeliveryCard
  - [ ] Subtask 6.2: Navigate using navigation.navigate('DeliveryDetail', { deliveryId })
  - [ ] Subtask 6.3: Pass delivery ID parameter to detail screen

- [ ] Task 7: Visual treatment for completed deliveries (AC: #3)
  - [ ] Subtask 7.1: Reduce opacity for completed delivery cards
  - [ ] Subtask 7.2: Sort completed deliveries to bottom of list
  - [ ] Subtask 7.3: Add checkmark icon for completed items
  - [ ] Subtask 7.4: Highlight next pending delivery

- [ ] Task 8: Empty and loading states (AC: #1)
  - [ ] Subtask 8.1: Show loading indicator while fetching deliveries
  - [ ] Subtask 8.2: Show empty state when no deliveries exist
  - [ ] Subtask 8.3: Show empty state when filter matches no deliveries
  - [ ] Subtask 8.4: Add error state with retry button

- [ ] Task 9: Responsive layout support (AC: #1)
  - [ ] Subtask 9.1: Test on 4.7" screen (iPhone SE size)
  - [ ] Subtask 9.2: Test on 6.7" screen (iPhone Pro Max size)
  - [ ] Subtask 9.3: Use flex-1 for responsive width
  - [ ] Subtask 9.4: Ensure touch targets are 44pt minimum

- [ ] Task 10: Translation keys (AC: #1, #2, #3)
  - [ ] Subtask 10.1: Add delivery list translations to `fr/common.json`
  - [ ] Subtask 10.2: Add delivery list translations to `ar/common.json`
  - [ ] Subtask 10.3: Localize status labels
  - [ ] Subtask 10.4: Localize filter tabs

- [ ] Task 11: Unit and integration tests (AC: #1, #2, #3, #4)
  - [ ] Subtask 11.1: Test DeliveryListScreen component rendering
  - [ ] Subtask 11.2: Test DeliveryCard component with different statuses
  - [ ] Subtask 11.3: Test progress calculation logic
  - [ ] Subtask 11.4: Test filter functionality
  - [ ] Subtask 11.5: Test navigation to detail screen

## Dev Notes

### Epic Context
**Epic 3: Route Management**
Drivers can download assigned routes, view delivery lists, and access navigation to customer locations.
- **FRs covered:** FR8 (delivery list view), FR9 (optimized sequencing), FR11 (route progress tracking)
- **NFRs covered:** NFR8 (60fps scrolling), NFR9 (60fps animations), NFR53 (responsive design)

### Previous Story Intelligence (Story 3.1: Route Download & Storage)

**Key Files Already Created:**
1. `src/features/route/types.ts` - IRoute, IDelivery, RouteStatus, DeliveryStatus enums
2. `src/features/route/slice/routeSlice.ts` - Redux state with currentRoute
3. `src/features/route/screens/RouteScreen.tsx` - Main route view (navigate from here)
4. `src/services/database/repositories/RouteRepository.ts` - Has `findByRouteIdWithDeliveries()`
5. `src/services/database/repositories/DeliveryRepository.ts` - Has `findByRouteId()` method
6. `src/app/navigation/MainTabNavigator.tsx` - Route tab already configured

**Key Learnings from Story 3.1:**
- All route and delivery data is available in `currentRoute.deliveries[]` from Redux
- Route data is persisted in SQLite via RouteRepository
- Translation structure: `route.*` and `delivery.*` namespaces in fr/ar JSON files
- Offline-first pattern: Display cached data, show sync status

**QuickSQLite API Pattern (Critical):**
```typescript
// Results accessed via ._array NOT .rows[]
const deliveries = await db.query(`SELECT * FROM deliveries WHERE route_id = ?`, [routeId]);
const deliveryArray = deliveries.rows?._array || [];
```

**Data Access Pattern:**
```typescript
// Get deliveries from currentRoute in Redux (fastest)
const deliveries = useSelector(selectCurrentRoute)?.deliveries || [];

// Or query from SQLite if Redux not available
const routeData = await RouteRepository.findByRouteIdWithDeliveries(routeId);
```

### Database Schema (Already Created)

**Deliveries Table (Story 2.1):**
```sql
CREATE TABLE IF NOT EXISTS deliveries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  delivery_id TEXT UNIQUE NOT NULL,
  route_id TEXT NOT NULL,
  sequence_number INTEGER NOT NULL,
  customer_name TEXT NOT NULL,
  customer_phone TEXT,
  address TEXT NOT NULL,
  latitude REAL,
  longitude REAL,
  package_count INTEGER NOT NULL,
  special_instructions TEXT,
  delivery_status TEXT NOT NULL,  -- 'pending', 'in_progress', 'completed', 'failed'
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  completed_at INTEGER,
  FOREIGN KEY (route_id) REFERENCES routes(route_id)
);
CREATE INDEX idx_deliveries_route_id ON deliveries(route_id);
CREATE INDEX idx_deliveries_status ON deliveries(delivery_status);
```

### Architecture Requirements

**TypeScript Interfaces (Already Defined):**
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
}

export enum DeliveryStatus {
  PENDING = 'pending',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  FAILED = 'failed'
}
```

**Component Structure to Create:**
```
src/features/route/
├── screens/
│   ├── DeliveryListScreen.tsx      # NEW - Main delivery list screen
│   └── __tests__/
│       └── DeliveryListScreen.test.tsx
├── components/
│   ├── DeliveryCard.tsx            # NEW - Individual delivery card
│   └── __tests__/
│       └── DeliveryCard.test.tsx
└── services/
    └── deliveryListService.ts       # NEW - Business logic for list (sorting, filtering, progress)
```

**Redux State to Use:**
```typescript
// Use existing routeSlice state
const { currentRoute, loading, error } = useSelector((state: RootState) => state.route);

// Deliveries available at:
const deliveries = currentRoute?.deliveries || [];

// Filter completed for progress calculation:
const completedCount = deliveries.filter(d => d.deliveryStatus === 'completed').length;
const totalCount = deliveries.length;
```

### UX Design Requirements (from UX Specification)

**Visual Design Patterns:**
- **Card-Based Layout:** Each delivery as a scannable card
- **Color-Coded Status Badges:**
  - Pending: Gray (#9CA3AF)
  - In Progress: Blue (#3B82F6)
  - Completed: Green (#10B981)
  - Failed: Red (#EF4444)
- **Progress Header:** "12 of 30 deliveries completed" with progress bar
- **Touch Targets:** 44pt minimum (accessibility)
- **High Contrast:** 4.5:1 contrast ratio (WCAG AA)

**User Experience Goals:**
- **Cognitive Load Reduction:** Show only essential info per delivery
- **Scannability:** Large text for sequence number, clear status badges
- **Next Delivery Focus:** Highlight next pending delivery prominently
- **Completed Feedback:** Completed deliveries visually distinct (reduced opacity, moved to bottom)

**Responsive Design (NFR53):**
- Screen sizes: 4.7" - 6.7"
- Use flex-1 for width, avoid fixed widths
- Safe area handling for notches
- Portrait-only orientation

### Performance Requirements

**60fps Scrolling (NFR8):**
- Use FlatList with `removeClippedSubviews={true}`
- Implement `getItemLayout` for fixed-height items
- Wrap DeliveryCard in React.memo
- Use useCallback for event handlers
- Avoid anonymous functions in render

**Data Loading:**
- Deliveries already loaded in currentRoute (from Story 3.1)
- No additional API calls needed
- Use SQLite only if Redux state unavailable

### Project Structure Notes

**Import Paths:**
```typescript
// Use absolute imports
import { DeliveryListScreen } from '@/features/route/screens';
import { DeliveryCard } from '@/features/route/components';
import { useAppDispatch, useAppSelector } from '@/app/store/hooks';
```

**File Naming:**
- Components: PascalCase (DeliveryCard.tsx)
- Services: camelCase (deliveryListService.ts)
- Tests: `__tests__` directory co-located

**Alignment with Existing Code:**
- Follow Redux Toolkit pattern from routeSlice
- Use NativeWind for styling (already configured)
- Use i18next for translations (already configured)

### Non-Functional Requirements

**Performance:**
- NFR8: All list scrolling maintains 60fps on target devices
- NFR9: Navigation animations run smoothly at 60fps

**Usability:**
- NFR53: Responsive layout for 4.7" - 6.7" screens
- Touch targets minimum 44x44 pixels

**Reliability:**
- Zero data loss (deliveries persist in SQLite)
- Instant visual feedback on status changes

### Translation Keys Required

**Add to `src/assets/locales/fr/common.json`:**
```json
{
  "deliveryList": {
    "title": "Livraisons",
    "deliveriesCompleted": "{{completed}} de {{total}} livraisons terminées",
    "remaining": "{{count}} restantes",
    "progress": "Progression",
    "filter": {
      "all": "Toutes",
      "pending": "En attente",
      "completed": "Terminées"
    },
    "status": {
      "pending": "En attente",
      "inProgress": "En cours",
      "completed": "Livré",
      "failed": "Échoué"
    },
    "empty": {
      "title": "Aucune livraison",
      "message": "Aucune livraison trouvée pour cette tournée"
    },
    "nextDelivery": "Prochaine livraison",
    "deliveryNumber": "Livraison {{current}} de {{total}}",
    "packages": "{{count}} colis",
    "specialInstructions": "Instructions spéciales"
  }
}
```

**Add to `src/assets/locales/ar/common.json`:**
```json
{
  "deliveryList": {
    "title": "التسليمات",
    "deliveriesCompleted": "{{completed}} من {{total}} تسليمات مكتملة",
    "remaining": "{{count}} متبقية",
    "progress": "التقدم",
    "filter": {
      "all": "الكل",
      "pending": "في الانتظار",
      "completed": "مكتملة"
    },
    "status": {
      "pending": "في الانتظار",
      "inProgress": "قيد التنفيذ",
      "completed": "تم التسليم",
      "failed": "فشلت"
    },
    "empty": {
      "title": "لا توجد تسليمات",
      "message": "لم يتم العثور على تسليمات لهذه الجولة"
    },
    "nextDelivery": "التسليم التالي",
    "deliveryNumber": "تسليم {{current}} من {{total}}",
    "packages": "{{count}} طرود",
    "specialInstructions": "تعليمات خاصة"
  }
}
```

### Testing Requirements

**Test Coverage Goals:**
- DeliveryListScreen: Render, filter, progress calculation, navigation
- DeliveryCard: Render with different statuses, tap handler
- deliveryListService: Sorting, filtering, progress logic

**Mock Pattern:**
```typescript
// Mock delivery data for tests
const mockDeliveries: IDelivery[] = [
  {
    deliveryId: 'del-001',
    routeId: 'route-123',
    sequenceNumber: 1,
    customerName: 'Mohammed Alami',
    address: '123 Rue Mohammed V, Casablanca',
    packageCount: 2,
    deliveryStatus: DeliveryStatus.PENDING
  },
  // ... more deliveries
];
```

## Pre-Commit Checklist

⚠️ **MANDATORY BEFORE MARKING STORY DONE**

Before changing story status to `done`, you MUST complete the pre-commit checklist:
**See `DOCS/story-completion-checklist.md` for detailed criteria**

Quick verification:
- [ ] All acceptance criteria verified against implementation
- [ ] TypeScript compilation passes: `npx tsc --noEmit` (zero errors)
- [ ] Delivery list displays all deliveries in optimized sequence
- [ ] Status badges display with correct colors
- [ ] Progress tracking shows "X of Y deliveries completed"
- [ ] Tap on delivery navigates to Delivery Detail Screen
- [ ] Filters work (All, Pending, Completed)
- [ ] Scrolling maintains 60fps with 50+ deliveries
- [ ] All user-facing strings use dedicated translation keys
- [ ] Story status updated to `done` in sprint-status.yaml
- [ ] Code review completed and ALL CRITICAL issues fixed
- [ ] Story file updated with completion notes in Dev Agent Record section

**Definition of Done:** A story is `done` only when ALL 12 items above are verified.

## Dev Agent Record

### Agent Model Used

_Claude Opus 4.5 (claude-opus-4-5-20251101)_

### Debug Log References

None

### Completion Notes List

_Story not yet implemented - awaiting dev-story workflow_

### File List

_None (story ready for development)_
