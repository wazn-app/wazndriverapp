## 1. Database Architecture (SQLite)

**Library:** `react-native-sqlite-storage` (or `expo-sqlite` if using Expo workflow, but strict RN CLI usually prefers the native binding).

### 1.1 Service Layer
**Location:** `src/services/database/`

**Structure:**
*   `DatabaseManager.ts`: Singleton for connection handling.
*   `migrations/`: Folder containing SQL scripts (`001_initial_schema.ts`).
*   `repositories/`:
    *   `DeliveryRepository.ts`
    *   `SyncQueueRepository.ts`
    *   `CashRepository.ts`

### 1.2 Schema Definition (Migration 001)

```sql
-- Deliveries (The Master Manifest)
CREATE TABLE deliveries (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL,
  customer_name TEXT,
  address_json TEXT, -- Store complex object as JSON
  status TEXT DEFAULT 'pending', -- pending, delivered, failed
  cod_amount REAL DEFAULT 0,
  priority INTEGER DEFAULT 0,
  synced BOOLEAN DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Sync Queue (The Outbox)
CREATE TABLE sync_queue (
  id TEXT PRIMARY KEY,
  event_type TEXT NOT NULL, -- 'POD_SUBMIT', 'CASH_LOG'
  payload TEXT NOT NULL,
  status TEXT DEFAULT 'queued', -- queued, syncing, failed
  retry_count INTEGER DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

---

## 2. The Synchronization Engine

**Location:** `src/services/sync/SyncEngine.ts`

**Philosophy:**
1.  **Optimistic UI:** When user acts, write to DB + UI immediately.
2.  **Background Process:** `SyncEngine` monitors `sync_queue`.
3.  **NetInfo Listener:** Pauses when offline, resumes when online.

### 2.1 The "Worker" Loop

```typescript
// Pseudo-code for Sync Worker
const processQueue = async () => {
  if (!isConnected) return;
  
  const pendingEvents = await SyncQueueRepo.getPending();
  
  for (const event of pendingEvents) {
    try {
      await ApiService.post(event.type, JSON.parse(event.payload));
      await SyncQueueRepo.markSynced(event.id);
    } catch (error) {
      await SyncQueueRepo.incrementRetry(event.id);
    }
  }
}