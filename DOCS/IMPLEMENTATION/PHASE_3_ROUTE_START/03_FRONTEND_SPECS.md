## 2. Screen Implementation Guide

### DR-13: Route Summary
**Trigger:** App launch if `routeSlice.status === 'active'`.
**UI:**
*   Card: Route Date, ID, Total Stops.
*   Map Preview: Static image of route.
*   Primary Button: "Start Pre-Trip Check".

### DR-10: Pre-Trip Validation (The Checklist)
**Logic:**
*   Query SQLite: `SELECT * FROM deliveries`.
*   Render list of packages.
*   Status: "Missing" (Red) vs "Scanned" (Green).
*   **Validation:** "Start Route" button is disabled until `scannedCount === totalCount`.

### DR-11: QR Scanner (Camera)
**UI:**
*   Full-screen camera view.
*   Overlay: Square frame guide.
*   Feedback: Haptic vibration + Sound on success.

**Logic:**
1.  Scan QR code (`order_id`).
2.  Query SQLite: `UPDATE deliveries SET proof_captured=1 WHERE order_id=?`.
3.  Update Redux: `dispatch(incrementScannedCount())`.
4.  Navigate back to DR-10 (or stay for multi-scan).

## 3. The "Missing Package" Flow (DR-12)

**Scenario:** Warehouse says 10 packages, Driver only has 9.

**Logic:**
1.  User taps "Report Missing" on specific item.
2.  Opens Modal (Reason: "Not found", "Damaged").
3.  **Action:**
    *   Mark delivery as `failed` (Reason: Missing).
    *   Remove from active scan list.
    *   Add to `sync_queue` (Event: `EXCEPTION_REPORT`).