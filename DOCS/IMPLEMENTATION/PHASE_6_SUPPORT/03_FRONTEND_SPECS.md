## 2. Screen Implementation Guide

### DR-60: Profile Dashboard
**UI:**
*   Avatar & Name.
*   **Stats Grid:** Success Rate, Cash collected today.
*   **Menu:** Settings, Help, Logout.

### DR-61: Settings
**Actions:**
*   **Language:** Toggling triggers `i18next.changeLanguage()` and may require app reload (RNRestart) for RTL layout changes to fully propagate.
*   **Cache:** "Clear Offline Data" (Dangerous action).

### DR-73: Conflict Resolution
**Trigger:** Sync Engine receives `409 Conflict`.
**UI:**
*   "Server says Cancelled" vs "You said Delivered".
*   Radio Button: "Keep Server" vs "Keep Mine".
*   Action: Resolve & Re-sync.

### DR-65: Logout Confirmation
**Logic:**
*   **Check Queue:** If `sync_queue` is not empty, show WARNING: "You have unsynced data. Logging out will delete it."
*   **Soft Logout:** Clear tokens but keep DB (if user stays on same device).
*   **Hard Logout:** Wipe DB and Tokens.