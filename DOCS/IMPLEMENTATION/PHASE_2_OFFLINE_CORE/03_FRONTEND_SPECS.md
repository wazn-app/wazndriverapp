## 3. UI Integration: Offline Banner

**Location:** `src/features/core/components/OfflineBanner.tsx`

**Logic:**
*   Subscribe to `NetInfo`.
*   If `!isConnected`: Show Amber Banner ("Offline Mode").
*   If `isConnected` AND `queue.length > 0`: Show Blue Banner ("Syncing...").
*   If `isConnected` AND `queue.length == 0`: Hide Banner.