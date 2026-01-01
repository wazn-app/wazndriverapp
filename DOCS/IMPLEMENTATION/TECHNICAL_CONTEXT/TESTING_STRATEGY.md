# Technical Context: Testing Strategy

**Role:** Ensuring reliability in a distributed, offline-first environment.

---

## 1. The Pyramid of Testing

We will adhere to the standard testing pyramid, but with a heavier emphasis on **Integration Testing** due to the complex interaction between Redux, SQLite, and the Sync Engine.

*   **10% E2E (Detox):** Full user flows (Login -> Route -> Delivery).
*   **40% Integration (Jest + RNTL):** Screen logic, SQLite interactions, Sync Queue processing.
*   **50% Unit (Jest):** Reducers, Utility functions, Parsers.

---

## 2. Unit Testing (Jest)

**Tools:** `jest`

**What to test:**
*   **Redux Reducers:** Ensure state transitions are correct.
*   **Utility Functions:** Currency formatters, Date parsers, Validation logic.
*   **Sync Logic:** Retry backoff calculations.

**Example:**
```typescript
test('should calculate next retry time correctly', () => {
  const now = 1000;
  const retryCount = 2; // 30s
  expect(calculateNextRetry(now, retryCount)).toBe(1000 + 30000);
});
```

---

## 3. Integration Testing (RNTL)

**Tools:** `@testing-library/react-native`

**What to test:**
*   **Screens:** Ensure UI renders correct data from props/store.
*   **User Interactions:** Button taps, Form submissions.
*   **Custom Hooks:** `useOfflineStatus`, `useDeliveryActions`.

**Mocking:**
*   **SQLite:** We *must* mock the native module `react-native-sqlite-storage`. We will use an in-memory mock implementation for tests to simulate DB reads/writes.
*   **Navigation:** Mock `useNavigation`.

---

## 4. End-to-End Testing (Detox)

**Tools:** `wix/detox`

**Critical Flows to Cover:**
1.  **The "Happy Path" Delivery:**
    *   Launch App -> Login.
    *   Tap "Start Route".
    *   Tap Delivery Item.
    *   Complete "POD" steps (Mock Camera/GPS).
    *   Verify Success Screen.
2.  **Offline Resilience:**
    *   (Requires specialized setup to toggle network in simulator)
    *   Perform action while offline.
    *   Verify "Pending" status in UI.

---

## 5. Manual "Monkey" Testing

**Why?** Automated tests struggle with chaotic real-world scenarios.

**The "Chaos Protocol":**
1.  **The Tunnel Test:** Airplane mode ON -> Complete Delivery -> Airplane mode OFF. Did it sync?
2.  **The Battery Test:** Kill app in background -> Relaunch. Is state preserved?
3.  **The Spam Test:** Tap "Submit" button 50 times rapidly. Did it create duplicates?