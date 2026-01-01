# Technical Context: State Management Strategy

**Role:** Managing the application's runtime state (UI) and persisted state (Auth, Settings).

---

## 1. The Stack

*   **Global State:** Redux Toolkit (RTK)
*   **Server State:** React Query (TanStack Query) *OR* RTK Query
    *   *Decision:* We will use **RTK Query** because it integrates seamlessly with Redux and we need tight coupling between API success and our Offline Queue.
*   **Local UI State:** `useState` / `useReducer`
*   **Persistence:** `redux-persist`

---

## 2. Redux Slice Architecture

We will organize slices by **Feature Domain**, not by "data type".

### 2.1 `authSlice`
*   **Persisted:** Yes (Encrypted Storage)
*   **Scope:** Token, User Profile, Device ID, Biometric Status.

### 2.2 `routeSlice`
*   **Persisted:** Yes (AsyncStorage - for fast resume)
*   **Scope:**
    *   `meta`: Route ID, Start Time.
    *   `summary`: Computed totals (Total Cash, Total Stops).
    *   *Note: The actual delivery list lives in SQLite, but we keep summary stats here for fast UI rendering.*

### 2.3 `uiSlice`
*   **Persisted:** No
*   **Scope:**
    *   `isSidebarOpen`
    *   `globalToast`: { message, type }
    *   `offlineBannerVisible`

### 2.4 `syncSlice`
*   **Persisted:** No (Real-time status)
*   **Scope:**
    *   `isSyncing`: boolean
    *   `pendingCount`: number
    *   `lastSyncedAt`: timestamp

---

## 3. The "Hybrid" Pattern (Redux + SQLite)

A common mistake in offline-first apps is trying to put *everything* in Redux. **We will not do that.**

*   **Do NOT** put the list of 200 deliveries in Redux. It's too heavy and updates are slow.
*   **DO** put the list of deliveries in **SQLite**.
*   **DO** use a Custom Hook (`useDeliveries`) that queries SQLite and updates a local component state.

**Why?**
Redux is for *global app state* (Auth, Theme, Sync Status). SQLite is for *business data* (Deliveries, Products, Transactions).

---

## 4. Selectors & Performance

Use `reselect` (built into RTK) to memoize derived data.

```typescript
// Example: Derived Selector
export const selectCashStatus = createSelector(
  [(state: RootState) => state.cash.totalCollected],
  (total) => {
    if (total > 5000) return 'HIGH_RISK';
    if (total > 2000) return 'MEDIUM_RISK';
    return 'LOW_RISK';
  }
);