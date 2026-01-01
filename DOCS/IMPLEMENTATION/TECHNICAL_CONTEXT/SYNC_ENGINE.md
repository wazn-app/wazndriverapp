# Technical Context: Sync Engine Architecture

**Role:** The Sync Engine is a background service responsible for reliably transporting data between the local SQLite database and the backend API, regardless of network conditions.

---

## 1. Core Principles

1.  **Guaranteed Delivery:** Every action (POD, Cash) MUST reach the server eventually.
2.  **Order Preservation:** Events must typically be processed in order (FIFO), though some parallelization is possible.
3.  **Battery Awareness:** Don't hammer the network if it's unstable. Use exponential backoff.
4.  **UI Feedback:** The user must know if data is "Pending" or "Synced".

---

## 2. Architecture: The "Queue-Worker" Pattern

### 2.1 The Producer (UI/Logic)
When a user completes a delivery:
1.  **DB Write:** Update `deliveries` table (status='delivered').
2.  **Queue Write:** Insert row into `sync_queue` table (event='DELIVERY_COMPLETE', payload={...}).
3.  **UI Update:** Optimistic update (show green checkmark).
4.  **Trigger:** Nudge the Sync Worker to wake up.

### 2.2 The Consumer (Sync Worker)
A persistent background loop (or event-driven hook) that:
1.  **Check Network:** Is `NetInfo.isConnected === true`?
2.  **Fetch Job:** `SELECT * FROM sync_queue WHERE status='pending' LIMIT 1`.
3.  **Execute:** Call the specific API endpoint (`POST /api/deliveries/{id}/complete`).
4.  **Handle Result:**
    *   **200 OK:** Delete row from `sync_queue`.
    *   **4xx/5xx Error:** Update `sync_queue` (increment `retry_count`, set `next_retry_at`).

---

## 3. Exponential Backoff Strategy

To prevent battery drain during spotty connection:

| Retry Count | Wait Time |
|:---|:---|
| 1 | 5 seconds |
| 2 | 30 seconds |
| 3 | 2 minutes |
| 4 | 10 minutes |
| 5+ | 1 hour |

**Calculation:**
`next_retry_at = now + (base_delay * (2 ^ retry_count))`

---

## 4. Conflict Resolution (The "Manual" Override)

**Scenario:** Driver marks "Delivered" offline. Dispatcher marks "Cancelled" online.

1.  **Server Response:** The API returns `409 Conflict`.
2.  **Worker Action:**
    *   Mark `sync_queue` item status as `conflict`.
    *   Do NOT retry automatically.
3.  **UI Notification:** "Sync Conflict Detected: Order #123".
4.  **User Action:** Driver opens "Conflict Resolution Screen" (DR-73).
    *   **Option A:** "Keep Server Version" -> Delete queue item. Revert local DB.
    *   **Option B:** "Force Driver Version" -> Update queue item payload with `force=true` flag (if API supports it).

---

## 5. File Uploads (Images/Signatures)

**Challenge:** Images are large (2MB+). JSON payloads are small.

**Strategy:** "Two-Step Sync"
1.  **Step 1:** Upload Image to S3/Blob Storage via `react-native-background-upload`.
    *   This library handles native background threads (keeps uploading even if app minimized).
2.  **Step 2:** Add the resulting `image_url` to the JSON payload in `sync_queue`.

This prevents the Sync Engine from getting blocked by a slow 5-minute image upload.