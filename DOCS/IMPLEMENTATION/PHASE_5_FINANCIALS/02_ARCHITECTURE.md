## 1. Feature Slices

### Slice 5.1: Cash Ledger (SQLite)
**Location:** `src/features/cash/services/CashService.ts`

**Logic:**
*   `calculateTotal()`: `SELECT SUM(amount) FROM cash_ledger`.
*   `addTransaction(deliveryId, amount, type)`:
    *   Insert into `cash_ledger`.
    *   Sync Event: `CASH_LOG`.

### Slice 5.2: Settlement Engine
**Location:** `src/features/settlement/`

**Logic:**
*   **QR Generation:** Create JSON payload containing `driverId`, `routeId`, `totalCash`, `timestamp`.
*   **Security:** Encrypt or sign the payload (HMAC) so supervisor app can verify it's not forged.

## 3. The "Offline Settlement" Protocol

**Scenario:** Depot WiFi is down.
**Protocol:**
1.  Driver App generates QR (Offline).
2.  Supervisor App scans QR (Offline).
3.  Supervisor App calculates variance locally.
4.  Both parties sign on Supervisor device.
5.  **Result:** Shift is closed locally. Data syncs when internet returns.