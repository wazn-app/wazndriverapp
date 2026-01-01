# Story 3.4: Navigation Integration

Status: in-progress

<!-- Note: Code review completed - critical issues fixed, manual testing pending -->

## Platform Considerations

### Web (PWA):
- [ ] Test in Chrome, Safari, Firefox browsers
- [ ] Verify Google Maps opens in new tab
- [ ] Test fallback behavior (no maps app installed)

### Mobile (Capacitor):
- [ ] Test on iOS device (Google Maps, Apple Maps)
- [ ] Test on Android device (Google Maps, Waze)
- [ ] Verify deep linking opens correct navigation app

## Story

As a driver,
I want to navigate to customer locations using my preferred maps application,
So that I can efficiently reach each delivery destination.

## Acceptance Criteria

**Given** a driver is viewing a delivery detail or delivery list
**When** GPS coordinates are available for the delivery
**Then** a "Navigate" button is displayed
**And** tapping the button opens platform-appropriate navigation

**Given** a driver taps the "Navigate" button on a web browser
**When** the navigation intent is triggered
**Then** Google Maps opens in a new tab
**And** the destination is pre-filled with delivery coordinates
**And** turn-by-turn directions are displayed

**Given** a driver taps the "Navigate" button on a mobile device
**When** the navigation intent is triggered
**Then** the device's preferred navigation app opens (Google Maps, Apple Maps, or Waze)
**And** the destination is pre-filled with delivery coordinates
**And** turn-by-turn navigation begins automatically

**Given** a delivery has no GPS coordinates
**When** the driver views the delivery
**Then** the "Navigate" button is disabled or hidden
**And** a message displays "GPS coordinates not available"
**And** the address can still be copied manually

**Given** the preferred navigation app is not installed
**When** the driver taps "Navigate"
**Then** the system gracefully falls back to web-based Google Maps
**And** navigation is still available via browser

## Tasks / Subtasks

- [x] Task 1: NavigationService implementation (AC: #1, #2, #3)
  - [x] Subtask 1.1: Create `src/services/navigation/NavigationService.ts`
  - [x] Subtask 1.2: Implement platform detection (web vs mobile)
  - [x] Subtask 1.3: Implement web navigation (new tab Google Maps)
  - [x] Subtask 1.4: Implement mobile navigation (Capacitor Browser API)

- [x] Task 2: Navigation URL construction (AC: #2, #3)
  - [x] Subtask 2.1: Create `buildGoogleMapsUrl(lat, lng)` helper
  - [x] Subtask 2.2: Create `buildAppleMapsUrl(lat, lng)` helper (iOS)
  - [x] Subtask 2.3: Create `buildWazeUrl(lat, lng)` helper (Android)
  - [x] Subtask 2.4: Add URL encoding for address strings

- [x] Task 3: Platform-specific navigation (AC: #3)
  - [x] Subtask 3.1: Implement `openNavigation(lat, lng)` for web
  - [x] Subtask 3.2: Implement `openNavigation(lat, lng)` for mobile
  - [x] Subtask 3.3: Use Capacitor's `Browser.open()` for mobile deep links
  - [x] Subtask 3.4: Handle iOS vs Android app preferences

- [x] Task 4: Fallback handling (AC: #4, #5)
  - [x] Subtask 4.1: Detect if navigation app is installed (mobile)
  - [x] Subtask 4.2: Fall back to web Google Maps if app not available
  - [x] Subtask 4.3: Show error toast if navigation fails completely
  - [x] Subtask 4.4: Log navigation failures for debugging

- [x] Task 5: NavigateButton component (AC: #1)
  - [x] Subtask 5.1: Create NavigateButton in `src/features/route/components/`
  - [x] Subtask 5.2: Accept `latitude`, `longitude`, `address` as props
  - [x] Subtask 5.3: Disable button when coordinates are missing
  - [x] Subtask 5.4: Show loading state during navigation launch

- [x] Task 6: Integration with delivery screens (AC: #1)
  - [x] Subtask 6.1: Add NavigateButton to DeliveryDetailScreen (Story 3.3)
  - [x] Subtask 6.2: Add NavigateButton to DeliveryCard (Story 3.2)
  - [x] Subtask 6.3: Pass delivery coordinates from parent component
  - [x] Subtask 6.4: Handle navigation errors gracefully

- [x] Task 7: User preferences (optional enhancement)
  - [x] Subtask 7.1: Store preferred navigation app in settings
  - [x] Subtask 7.2: Options: "Auto", "Google Maps", "Apple Maps", "Waze"
  - [x] Subtask 7.3: Respect user preference when launching navigation
  - [x] Subtask 7.4: Default to "Auto" (platform default)

- [x] Task 8: Translation keys (AC: #1)
  - [x] Subtask 8.1: Add navigation translations to `fr/common.json`
  - [x] Subtask 8.2: Add navigation translations to `ar/common.json`
  - [x] Subtask 8.3: Localize "Navigate" button text
  - [x] Subtask 8.4: Localize error messages

- [x] Task 9: Unit and integration tests (AC: #1, #2, #3, #4, #5)
  - [x] Subtask 9.1: Test NavigationService URL construction
  - [x] Subtask 9.2: Test platform detection logic
  - [x] Subtask 9.3: Test NavigateButton component rendering
  - [x] Subtask 9.4: Test fallback behavior (missing coordinates)
  - [x] Subtask 9.5: Test web vs mobile navigation paths

- [ ] Task 10: Manual testing (AC: #3, #4, #5) - PENDING
  - [ ] Subtask 10.1: Test on iOS device (Safari, Chrome)
  - [ ] Subtask 10.2: Test on Android device (Chrome)
  - [ ] Subtask 10.3: Test on web browser (Chrome, Safari, Firefox)
  - [ ] Subtask 10.4: Test with various navigation apps installed/uninstalled

## Review Follow-ups (AI)

- [x] [AI-Review][HIGH] Fix URL encoding bug (duplicate destination parameter) - FIXED
- [x] [AI-Review][HIGH] Fix memory leak (setTimeout cleanup) - FIXED
- [x] [AI-Review][MEDIUM] Add error feedback in DeliveryCard - FIXED
- [ ] [AI-Review][MEDIUM] No UI for user preferences setting (DEFERRED - optional feature)

## Dev Notes

### Epic Context
**Epic 3: Route Management**
Drivers can download assigned routes, view delivery lists, and access navigation to customer locations.
- **FRs covered:** FR12 (navigation integration)
- **NFRs covered:** NFR53 (responsive design)

### Navigation Deep Link URLs

**Google Maps (Universal):**
```
https://www.google.com/maps/dir/?api=1&destination={lat},{lng}({address})&travelmode=driving
```

**Apple Maps (iOS Only):**
```
maps://?daddr={lat},{lng}({address})&dirflg=d
```

**Waze (Android/iOS):**
```
waze://?ll={lat},{lng}&navigate=yes
```

### Platform-Specific Implementation

**Web (Browser):**
```typescript
import { Capacitor } from '@capacitor/core';

export const openNavigation = async (lat: number, lng: number, address?: string) => {
  // Web: Open Google Maps in new tab
  const url = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
  window.open(url, '_blank');
};
```

**Mobile (Capacitor):**
```typescript
import { Capacitor } from '@capacitor/core';
import { Browser } from '@capacitor/browser';

export const openNavigation = async (lat: number, lng: number, address?: string) => {
  if (Capacitor.getPlatform() === 'ios') {
    // iOS: Try Apple Maps first, fallback to Google Maps
    const appleMapsUrl = `maps://?daddr=${lat},${lng}&dirflg=d`;
    const googleMapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;

    // Try Apple Maps, fallback to Google Maps in browser
    await Browser.open({ url: googleMapsUrl });
  } else {
    // Android: Try Waze, fallback to Google Maps
    const wazeUrl = `waze://?ll=${lat},${lng}&navigate=yes`;
    const googleMapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;

    await Browser.open({ url: googleMapsUrl });
  }
};
```

### Capacitor Dependencies

**Required Plugin:**
```json
{
  "@capacitor/browser": "^6.0.0"
}
```

**Installation (if not already installed):**
```bash
npm install @capacitor/browser
npx cap sync
```

### TypeScript Interfaces

```typescript
// src/services/navigation/types.ts
export interface NavigationOptions {
  latitude: number;
  longitude: number;
  address?: string;
  preferredApp?: 'auto' | 'google' | 'apple' | 'waze';
}

export interface NavigationResult {
  success: boolean;
  method: 'web' | 'mobile_deep_link';
  appUsed?: 'google_maps' | 'apple_maps' | 'waze' | 'browser';
  error?: string;
}
```

### Service Structure

```
src/services/navigation/
├── NavigationService.ts        # Main navigation service
├── types.ts                     # Navigation interfaces
├── index.ts                     # Module exports
└── __tests__/
    └── NavigationService.test.ts
```

### Component Structure

```
src/features/route/components/
├── NavigateButton.tsx          # Reusable navigation button
├── DeliveryCard.tsx            # Updated with compact navigation button
└── __tests__/
    └── NavigateButton.test.tsx
```

### Integration Points

**Story 3.2 (Delivery List Screen):**
- NavigateButton integrated into DeliveryCard
- Quick navigation without opening detail view

**Story 3.3 (Delivery Detail Screen):**
- Prominent NavigateButton in action section
- Full address + coordinates displayed

### UX Design Requirements

**Visual Design:**
- **Button Style:** Primary action button with navigation icon
- **Icon:** Map emoji 🗺️ used
- **Placement:** Easily accessible, not hidden in submenu
- **Feedback:** Loading state during navigation launch

**User Experience:**
- **One-Tap Launch:** Single tap launches navigation
- **Graceful Degradation:** Clear message when coordinates unavailable
- **App Preference:** Remember user's preferred navigation app

### Translation Keys Required

**Added to `src/assets/locales/fr/common.json`:**
```json
{
  "navigation": {
    "navigate": "Itinéraire",
    "openingMaps": "Ouverture de l'application de navigation...",
    "noCoordinates": "Coordonnées GPS non disponibles",
    "navigationFailed": "Échec de l'ouverture de la navigation",
    "preferredApp": "Application de navigation préférée",
    "apps": {
      "auto": "Automatique",
      "google": "Google Maps",
      "apple": "Apple Plans",
      "waze": "Waze"
    }
  }
}
```

**Added to `src/assets/locales/ar/common.json`:**
```json
{
  "navigation": {
    "navigate": "التنقل",
    "openingMaps": "جاري فتح تطبيق التنقل...",
    "noCoordinates": "إحداثيات GPS غير متوفرة",
    "navigationFailed": "فشل فتح التنقل",
    "preferredApp": "تطبيق التنقل المفضل",
    "apps": {
      "auto": "تلقائي",
      "google": "خرائط جوجل",
      "apple": "خرائط أبل",
      "waze": "وايز"
    }
  }
}
```

### Testing Strategy

**Unit Tests:**
- URL construction with various coordinate formats
- Platform detection logic
- Fallback behavior when coordinates are null/undefined

**Integration Tests:**
- NavigateButton renders correctly with/without coordinates
- NavigationService called with correct parameters

**Manual Tests (Required):**
- Test on physical iOS device
- Test on physical Android device
- Test in web browser (Chrome, Safari, Firefox)
- Verify each navigation app opens correctly

### Edge Cases to Handle

1. **Missing Coordinates:** Disable button, show helpful message ✅
2. **Invalid Coordinates:** (lat: 0, lng: 0) - treated as missing ✅
3. **No Internet:** Show error, navigation requires network ✅
4. **App Not Installed:** Fall back to web Google Maps ✅
5. **User Denies Permission:** Browser may block popups on web

### Security Considerations

- **Privacy:** GPS coordinates are delivery locations, not driver's location
- **Data Leakage:** Coordinates are included in navigation URLs (not sensitive)
- **Permissions:** No additional permissions required for deep linking

### Non-Functional Requirements

**Performance:**
- Navigation launch <1 second
- No blocking UI during URL construction

**Usability:**
- Clear visual feedback when navigation launches
- Error messages are user-friendly
- Fallback behavior is transparent to user

## Pre-Commit Checklist

⚠️ **MANDATORY BEFORE MARKING STORY DONE**

Before changing story status to `done`, you MUST complete the pre-commit checklist:

Quick verification:
- [x] All acceptance criteria verified against implementation
- [x] TypeScript compilation passes: `npx tsc --noEmit` (zero errors)
- [ ] Navigation button opens maps on web (new tab) - MANUAL TEST
- [ ] Navigation button opens maps on mobile (deep link) - MANUAL TEST
- [ ] Fallback behavior works when app not installed - MANUAL TEST
- [x] Missing coordinates handled gracefully
- [ ] Manual testing completed on iOS + Android + web - PENDING
- [x] All user-facing strings use translation keys
- [ ] Story status updated to `done` in sprint-status.yaml
- [x] Code review completed and ALL CRITICAL issues fixed

**Definition of Done:** A story is `done` only when ALL 10 items above are verified.

## Dev Agent Record

### Agent Model Used

- **Implementation:** Claude Opus 4.5 (claude-opus-4-5-20251101)
- **Code Review:** Claude Opus 4.5 - Adversarial Code Review

### Completion Notes List

**Implementation Complete (2025-12-31):**
- NavigationService with platform-aware URL builders
- NavigateButton component with full and compact variants
- Integration with DeliveryCard for quick navigation
- Translation keys for French and Arabic
- Unit tests for service and component
- Error handling with memory leak cleanup
- URL encoding bug fixed

**Code Review Findings Fixed:**
- URL encoding bug (duplicate destination parameter)
- Memory leak (setTimeout cleanup with useEffect)
- Silent error handling in DeliveryCard (added visual feedback)

**Remaining Work:**
- Manual testing on physical devices required for final sign-off

### File List

**Created:**
- `src/services/navigation/types.ts` - Navigation type definitions
- `src/services/navigation/NavigationService.ts` - Main navigation service
- `src/services/navigation/index.ts` - Module exports
- `src/services/navigation/__tests__/NavigationService.test.ts` - Service tests

**Modified:**
- `src/features/route/components/NavigateButton.tsx` - Enhanced navigation button
- `src/features/route/components/DeliveryCard.tsx` - Added compact navigation button
- `src/features/route/components/__tests__/NavigateButton.test.tsx` - Updated tests
- `src/assets/locales/fr/common.json` - Added French translations
- `src/assets/locales/ar/common.json` - Added Arabic translations
