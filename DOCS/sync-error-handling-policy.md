# Sync Error Handling Policy

**Version:** 1.0
**Date:** 2025-12-28
**Authors:** Alice (Product Owner), Eve (Security Specialist)
**Source:** Epic 1 Retrospective - Action Item 3.2

---

## Purpose and Scope

This policy defines comprehensive error handling requirements for the **Sync Queue Worker** (Story 2.4). It ensures that sync failures are handled gracefully, drivers are informed appropriately, and data integrity is maintained.

**Why This Policy Matters:**

Story 2.4 (Sync Queue Worker) has acceptance criteria for exponential backoff retry logic, but **lacks detailed error handling specifications**. Without a clear policy, implementation risks:

1. **Infinite retry loops** - Sync worker could retry permanent failures indefinitely
2. **Data loss** - Failed syncs could be silently dropped without user notification
3. **Security vulnerabilities** - Authentication errors might not trigger proper re-authentication flows
4. **Data corruption** - Invalid server responses could corrupt local database
5. **Poor UX** - Drivers won't know when manual intervention is required

**Scope:**

This policy applies to:
- Story 2.4: Sync Queue Worker implementation
- All sync queue operations (CREATE, UPDATE, DELETE records to server)
- Error handling in `src/features/offline/services/syncWorker.ts`
- UI workflow for failed syncs (SyncReviewScreen)

**Story 2.4 Requirements (from epics.md):**

**Given** a sync request fails
**When** the failure is transient (network timeout, server error)
**Then** the system retries with exponential backoff: 30s, 60s, 120s, 300s, 600s (NFR6)

**Gaps this policy fills:**
- What happens after 5 retries fail? → Mark as permanent failure
- How to distinguish transient vs permanent errors? → Error code classification
- How to handle 401 auth errors during retry loop? → Stop sync, redirect to login

---

## Error Scenarios

### Scenario 1: Server Errors (500, 502, 503)

**Error Codes:**
- `500 Internal Server Error`
- `502 Bad Gateway`
- `503 Service Unavailable`

**Classification:** Transient - Retry with backoff

**Handling:**
1. Increment retry count (1-5)
2. Wait with exponential backoff: 30s, 60s, 120s, 300s, 600s
3. Add jitter: Random 0-5s to prevent thundering herd
4. Log error: `console.error('[Sync] Server error: {statusCode}, retry {count}/5 in {backoff}ms')`
5. After 5th retry fails:
   - Mark record as `sync_failed - server_error`
   - Store error details in `sync_queue.error_details`:
     ```json
     {
       "error_code": 500,
       "error_message": "Internal Server Error",
       "retry_count": 5,
       "last_retry_at": "2025-12-28T10:30:00Z"
     }
     ```
   - Log to `sync_audit_log` table
   - Notify driver: "Unable to sync data. Please check your connection and try again."

**User-facing message (French):**
```
sync_error.server.failed: "Le serveur rencontre des problèmes temporaires. Vos données seront synchronisées ultérieurement."
```

**User-facing message (Arabic):**
```
sync_error.server.failed_ar: "يواجه الخادم مشاكل مؤقتة. سيتم مزامنة بياناتك لاحقًا."
```

**Example Flow:**
```
1. Sync worker sends POST /api/deliveries/123
2. Server returns 500 Internal Server Error
3. Sync worker: retry_count = 1, wait 30s (plus 0-5s jitter)
4. Retry 1: Server returns 500 again
5. Sync worker: retry_count = 2, wait 60s (plus jitter)
6. Retry 2-4: Continue pattern
7. Retry 5: Server returns 500
8. Sync worker: retry_count = 5, max retries reached
9. Mark record as sync_failed - server_error
10. Notify driver
```

---

### Scenario 2: Authentication Errors (401, 403)

#### 2.1: 401 Unauthorized (Token Expired)

**Error Code:** `401 Unauthorized`

**Classification:** Permanent - Stop sync, require user action

**Handling:**
1. **STOP sync queue immediately** - Do not process any more records
2. Do NOT retry (retrying without fresh token = infinite loop)
3. Check token expiry:
   - If token expired: Attempt token refresh using refresh token
   - If refresh succeeds: Resume sync queue
   - If refresh fails: Redirect to login
4. Clear Redux auth state:
   ```typescript
   dispatch(logout());
   ```
5. Redirect to login screen:
   ```typescript
   navigation.reset({
     index: 0,
     routes: [{ name: 'Login' }],
   });
   ```
6. Preserve all pending sync records (do not delete)
7. Log security event:
   ```typescript
   console.warn('[Sync] Auth expired: {userId}, {deviceId}, stopping sync queue');
   ```

**User-facing message (French):**
```
sync_error.auth.expired: "Votre session a expiré. Veuillez vous reconnecter pour synchroniser vos données."
```

**User-facing message (Arabic):**
```
sync_error.auth.expired_ar: "انتهت جلسة العمل. يرجى تسجيل الدخول مرة أخرى لمزامنة بياناتك."
```

**Security Rationale:**
- 401 = "Who are you?" (authentication failed)
- Token expired (NFR21: 24-hour expiration)
- Retry without fresh token won't help
- **Security risk:** Could lock out account if API has rate limiting

#### 2.2: 403 Forbidden (Permission Denied)

**Error Code:** `403 Forbidden`

**Classification:** Permanent - Mark as failed, log security event

**Handling:**
1. Do NOT retry (permission denial won't change with retry)
2. Mark record as `sync_failed - permission_denied`
3. Store error details:
   ```json
   {
     "error_code": 403,
     "error_message": "Forbidden - Insufficient permissions",
     "user_id": "driver-123",
     "endpoint": "/api/deliveries/123",
     "device_id": "uuid-v4"
   }
   ```
4. Log to **security audit log** (potential breach):
   ```typescript
   console.error('[Sync] Security: 403 Forbidden for user {userId} on endpoint {endpoint}');
   ```
5. Notify driver: "You don't have permission to sync this data. Please contact support."

**User-facing message (French):**
```
sync_error.auth.forbidden: "Vous n'avez pas la permission de synchroniser ces données. Veuillez contacter le support."
```

**User-facing message (Arabic):**
```
sync_error.auth.forbidden_ar: "ليس لديك إذن لمزامنة هذه البيانات. يرجى الاتصال بالدعم."
```

**Security Rationale:**
- 403 = "I know who you are, but you can't do this" (authorization failed)
- Permission issue (e.g., driver trying to sync admin data)
- **Potential security breach** - Log to audit log for investigation

---

### Scenario 3: Validation Errors (400 Bad Request)

**Error Code:** `400 Bad Request`

**Classification:** Permanent - Do NOT retry (data is corrupted)

**Handling:**
1. Do NOT retry (validation errors indicate data corruption)
2. Parse error response for validation details:
   ```typescript
   const response = await fetch('/api/deliveries/123', {
     method: 'PUT',
     body: JSON.stringify(deliveryData)
   });

   if (response.status === 400) {
     const error = await response.json();
     // error = { message: "Invalid GPS coordinates", field: "latitude" }
   }
   ```
3. Mark record as `sync_failed - validation_error`
4. Store server validation message in `sync_queue.error_details`:
   ```json
   {
     "error_code": 400,
     "error_message": "Validation failed: Invalid GPS coordinates",
     "field": "latitude",
     "server_message": "Latitude must be between -90 and 90"
   }
   ```
5. Notify driver with server message: "Data validation failed: Latitude must be between -90 and 90"
6. **Options for driver:**
   - Option 1: "Discard local changes" (if driver accepts data loss)
   - Option 2: "Keep for manual review" (preserves data for support)

**User-facing message (French):**
```
sync_error.validation.failed: "Erreur de validation : {{message}}"
sync_error.validation.corrupted: "Certaines données sont corrompues et ne peuvent pas être synchronisées."
```

**User-facing message (Arabic):**
```
sync_error.validation.failed_ar: "خطأ في التحقق من الصحة: {{message}}"
sync_error.validation.corrupted_ar: "بعض البيانات تالفة ولا يمكن مزامنتها."
```

**Example:**
```typescript
// Local data has invalid GPS
deliveryData.latitude = 999; // Invalid!

// Server responds with 400
{
  "error": "Validation failed",
  "message": "Latitude must be between -90 and 90",
  "field": "latitude"
}

// Sync worker marks as sync_failed - validation_error
// Shows driver: "Data validation failed: Latitude must be between -90 and 90"
```

---

### Scenario 4: Network Timeout After N Retries

**Error Type:** Network timeout (no response within 30 seconds)

**Classification:** Transient → Permanent after 5 retries

**Handling:**
1. Detect timeout: Request sent but no response within 30s
2. Treat as transient error initially (retry with backoff)
3. Follow exponential backoff: 30s, 60s, 120s, 300s, 600s
4. After 5th retry fails:
   - Mark record as `sync_failed - timeout`
   - **Verify if data was actually created server-side:**
     ```typescript
     // After timeout, check if record exists
     const checkResponse = await fetch(`/api/deliveries/${localId}`, {
       method: 'GET',
       headers: { 'Authorization': `Bearer ${token}` }
     });

     if (checkResponse.ok) {
       // Server has data! Mark as synced, update local ID
       await markAsSynced(localId, serverId);
     } else {
       // Server has no data, keep in queue
       keepInQueue(localId);
     }
     ```
   - If server has data: mark as synced, update local ID
   - If server has no data: keep in queue for manual retry
5. Allow driver to manually trigger retry: "Retry Now" button

**User-facing message (French):**
```
sync_error.timeout.failed: "La connexion a expiré après plusieurs tentatives. Les données resteront en file d'attente jusqu'à ce que vous soyez de nouveau en ligne."
sync_error.timeout.retry: "Réessayer maintenant"
```

**User-facing message (Arabic):**
```
sync_error.timeout.failed_ar: "انتهت مهلة الاتصال بعد عدة محاولات. ستظل البيانات في قائمة الانتظار حتى تتصل مرة أخرى."
sync_error.timeout.retry_ar: "أعد المحاولة الآن"
```

**Example Flow:**
```
1. Sync worker sends POST /api/deliveries/123
2. 30 seconds pass... no response
3. Timeout detected
4. Retry 1: Wait 30s, retry... timeout again
5. Retry 2-5: Continue pattern
6. After 5th timeout:
   - Mark as sync_failed - timeout
   - Check if server has record: GET /api/deliveries/123
   - If server has it: mark as synced
   - If not: keep in queue
   - Show "Retry Now" button to driver
```

---

### Scenario 5: Conflict Resolution (409 Conflict)

**Error Code:** `409 Conflict`

**Classification:** Special handling - Timestamp-based resolution

**Handling:**
1. Server returns HTTP 409 with conflict details:
   ```json
   {
     "error": "Conflict",
     "message": "Record was modified by another client",
     "server_record_timestamp": "2025-12-28T10:25:00Z",
     "local_record_timestamp": "2025-12-28T10:20:00Z"
   }
   ```
2. Compare timestamps:
   ```typescript
   const localTimestamp = new Date(localData.timestamp);
   const serverTimestamp = new Date(serverData.timestamp);

   if (localTimestamp > serverTimestamp) {
     // Local wins - PUT server record with local data
     await fetch(`/api/deliveries/${id}`, {
       method: 'PUT',
       body: JSON.stringify(localData)
     });
   } else if (serverTimestamp > localTimestamp) {
     // Server wins - UPDATE local database with server data
     await localDB.updateDelivery(id, serverData);
   } else {
     // Timestamps equal - server wins as tiebreaker
     await localDB.updateDelivery(id, serverData);
   }
   ```
3. Log conflict resolution:
   ```typescript
   console.log('[Sync] Conflict resolved: {winner} wins (local: {localTS}, server: {serverTS})');
   ```
4. Mark record as `synced - conflict_resolved`
5. Notify driver: "Sync conflict resolved. Server data was more recent."

**User-facing message (French):**
```
sync_error.conflict.resolved: "Conflit de synchronisation résolu. Les données du serveur étaient plus récentes."
sync_error.conflict.local_wins: "Vos modifications locales étaient plus récentes et ont été appliquées."
```

**User-facing message (Arabic):**
```
sync_error.conflict.resolved_ar: "تم حل تعارض المزامنة. بيانات الخادم كانت أحدث."
sync_error.conflict.local_wins_ar: "تعديلاتك المحلية كانت أحدث وتم تطبيقها."
```

**Security Consideration:**
- Verify timestamp is not tampered with (use server timestamp as source of truth)
- Log all conflict resolutions for audit trail

---

### Scenario 6: Server Response Timeout

**Error Type:** Request sent but incomplete response

**Classification:** Transient → Verify server state

**Handling:**
1. Detect partial response: Headers received but body incomplete
2. Treat as transient error (retry with backoff)
3. After 5 retries with exponential backoff
4. **Before marking as failed, verify server state:**
   ```typescript
   // After 5th retry, check if data was created
   const verificationResponse = await fetch(`/api/deliveries/${localId}`, {
     method: 'GET',
     headers: { 'Authorization': `Bearer ${token}` }
   });

   if (verificationResponse.ok) {
     const serverData = await verificationResponse.json();
     // Server has data! Mark as synced
     await markAsSynced(localId, serverData.id);
     await updateLocalDatabase(localId, serverData);
   } else {
     // Server has no data, keep in queue
     markAsTimeout(localId);
   }
   ```
5. If verification finds data: mark as synced, update local ID
6. If verification finds no data: mark as `sync_failed - timeout`, keep for manual retry

**User-facing message (French):**
```
sync_error.server_timeout.partial: "Réponse du serveur incomplète. Vérification de l'état..."
sync_error.server_timeout.resolved: "Les données ont été trouvées sur le serveur et synchronisées."
```

**User-facing message (Arabic):**
```
sync_error.server_timeout.partial_ar: "استجابة خادم غير مكتملة. جاري التحقق من الحالة..."
sync_error.server_timeout.resolved_ar: "تم العثور على البيانات على الخادم وتمت مزامنتها."
```

---

## Retry Strategy

### Max Retry Count

**Maximum retries:** 5 (configurable via app settings)

**Rationale:** Balances persistence vs user experience
- Too few (1-2): Premature failure, poor offline experience
- Too many (10+): Wastes battery, delays user notification
- 5 retries over 10 minutes: Sweet spot for transient network issues

### Exponential Backoff Sequence

**Backoff intervals:**
- Retry 1: 30 seconds
- Retry 2: 60 seconds
- Retry 3: 120 seconds (2 minutes)
- Retry 4: 300 seconds (5 minutes)
- Retry 5: 600 seconds (10 minutes)

**Total time:** 10 minutes (30s + 60s + 120s + 300s + 600s)

**Jitter:** Add random 0-5 seconds to each retry
```typescript
const jitter = Math.random() * 5000; // 0-5000ms
await sleep(backoffTime + jitter);
```

**Purpose:** Prevent thundering herd problem (all devices retrying simultaneously)

### After Max Retries

**If all 5 retries fail:**
1. Mark record as `sync_failed` (with specific sub-status)
2. Stop automatic retries
3. Notify driver
4. Keep record in queue for manual retry

**Manual retry:**
- Driver can trigger "Retry All" from SyncReviewScreen
- After manual retry, reset retry count to 0
- Allow another 5 automatic retries

---

## User-Facing Error Messages

### French Translations

```json
{
  "sync_error": {
    "auth": {
      "expired": "Votre session a expiré. Veuillez vous reconnecter pour synchroniser vos données.",
      "forbidden": "Vous n'avez pas la permission de synchroniser ces données. Veuillez contacter le support."
    },
    "server": {
      "failed": "Le serveur rencontre des problèmes temporaires. Vos données seront synchronisées ultérieurement.",
      "timeout": "La connexion a expiré après plusieurs tentatives. Les données resteront en file d'attente."
    },
    "validation": {
      "failed": "Erreur de validation : {{message}}",
      "corrupted": "Certaines données sont corrompues et ne peuvent pas être synchronisées."
    },
    "conflict": {
      "resolved": "Conflit de synchronisation résolu. Les données du serveur étaient plus récentes.",
      "local_wins": "Vos modifications locales étaient plus récentes et ont été appliquées."
    },
    "timeout": {
      "failed": "Délai d'attente expiré après plusieurs tentatives.",
      "retry": "Réessayer maintenant"
    },
    "server_timeout": {
      "partial": "Réponse du serveur incomplète. Vérification de l'état...",
      "resolved": "Les données ont été trouvées sur le serveur et synchronisées."
    },
    "review": {
      "title": "Problèmes de synchronisation",
      "count": "{{count}} éléments n'ont pas pu être synchronisés",
      "retry_all": "Réessayer tout",
      "retry_selected": "Réessayer la sélection",
      "discard": "Ignorer",
      "support": "Contacter le support"
    }
  }
}
```

### Arabic Translations

```json
{
  "sync_error": {
    "auth": {
      "expired": "انتهت جلسة العمل. يرجى تسجيل الدخول مرة أخرى لمزامنة بياناتك.",
      "forbidden": "ليس لديك إذن لمزامنة هذه البيانات. يرجى الاتصال بالدعم."
    },
    "server": {
      "failed": "يواجه الخادم مشاكل مؤقتة. سيتم مزامنة بياناتك لاحقًا.",
      "timeout": "انتهت مهلة الاتصال بعد عدة محاولات. ستبقى البيانات في قائمة الانتظار."
    },
    "validation": {
      "failed": "خطأ في التحقق من الصحة: {{message}}",
      "corrupted": "بعض البيانات تالفة ولا يمكن مزامنتها."
    },
    "conflict": {
      "resolved": "تم حل تعارض المزامنة. بيانات الخادم كانت أحدث.",
      "local_wins": "تعديلاتك المحلية كانت أحدث وتم تطبيقها."
    },
    "timeout": {
      "failed": "انتهت المهلة بعد عدة محاولات.",
      "retry": "أعد المحاولة الآن"
    },
    "server_timeout": {
      "partial": "استجابة خادم غير مكتملة. جاري التحقق من الحالة...",
      "resolved": "تم العثور على البيانات على الخادم وتمت مزامنتها."
    },
    "review": {
      "title": "مشاكل المزامنة",
      "count": "{{count}} عناصر لم يتم مزامنتها",
      "retry_all": "إعادة محاولة الكل",
      "retry_selected": "إعادة محاولة المحددة",
      "discard": "تجاهل",
      "support": "اتصل بالدعم"
    }
  }
}
```

---

## "Needs Review" UI Workflow

### SyncReviewScreen Design

**Screen Purpose:** Display failed sync records and allow driver intervention

**Navigation:**
```
MainTabNavigator
  └─ SettingsStack
      └─ SettingsScreen
          └─ [Button] "Sync Issues" (only visible if failed records exist)
              └─ SyncReviewScreen
```

**Screen Components:**

#### 1. Header Section
```typescript
<View style={styles.header}>
  <Text style={styles.title}>Sync Issues</Text>
  <Text style={styles.summary}>
    {failedCount} items failed to sync
  </Text>
  <Text style={styles.timestamp}>
    Last sync attempt: {lastRetryTime}
  </Text>
</View>
```

#### 2. Failed Records List
```typescript
<FlatList
  data={failedRecords}
  keyExtractor={(item) => item.id}
  renderItem={({ item }) => (
    <TouchableOpacity style={styles.recordItem}>
      <View style={styles.recordHeader}>
        <Text style={styles.recordType}>{item.table_name}</Text>
        <Text style={styles.recordStatus}>{item.status}</Text>
      </View>

      <Text style={styles.errorMessage}>
        {getErrorMessage(item.error_code, item.error_message)}
      </Text>

      <Text style={styles.timestamp}>
        Last retry: {formatTime(item.last_retry_at)}
      </Text>

      <View style={styles.recordActions}>
        <TouchableOpacity
          style={styles.retryButton}
          onPress={() => retryRecord(item.id)}
        >
          <Text>Réessayer</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.discardButton}
          onPress={() => discardRecord(item.id)}
        >
          <Text>Ignorer</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  )}
/>
```

#### 3. Action Buttons
```typescript
<View style={styles.globalActions}>
  <TouchableOpacity
    style={styles.retryAllButton}
    onPress={() => retryAllFailedRecords()}
  >
    <Text>Réessayer tout</Text>
    <Text>({failedCount} éléments)</Text>
  </TouchableOpacity>

  <TouchableOpacity
    style={styles.supportButton}
    onPress={() => contactSupport()}
  >
    <Text>Contacter le support</Text>
  </TouchableOpacity>

  <TouchableOpacity
    style={styles.closeButton}
    onPress={() => navigation.goBack()}
  >
    <Text>Fermer</Text>
  </TouchableOpacity>
</View>
```

#### 4. Error Details Modal
```typescript
<Modal visible={selectedRecord !== null}>
  <View style={styles.modalContent}>
    <Text style={styles.modalTitle}>Error Details</Text>

    <Text>Record Type: {selectedRecord.table_name}</Text>
    <Text>Operation: {selectedRecord.operation}</Text>
    <Text>Error Code: {selectedRecord.error_code}</Text>
    <Text>Error Message: {selectedRecord.error_message}</Text>
    <Text>Retry Count: {selectedRecord.retry_count}/5</Text>
    <Text>Created: {formatTime(selectedRecord.created_at)}</Text>
    <Text>Last Retry: {formatTime(selectedRecord.last_retry_at)}</Text>

    <TouchableOpacity
      style={styles.exportButton}
      onPress={() => exportErrorLog(selectedRecord)}
    >
      <Text>Export Error Log</Text>
    </TouchableOpacity>

    <TouchableOpacity onPress={() => setSelectedRecord(null)}>
      <Text>Fermer</Text>
    </TouchableOpacity>
  </View>
</Modal>
```

**Error Message Helper:**
```typescript
function getErrorMessage(errorCode, errorMessage) {
  const messages = {
    500: t('sync_error.server.failed'),
    401: t('sync_error.auth.expired'),
    403: t('sync_error.auth.forbidden'),
    400: t('sync_error.validation.failed', { message: errorMessage }),
    409: t('sync_error.conflict.resolved'),
  };

  return messages[errorCode] || errorMessage;
}
```

**Visibility:**
- Show "Sync Issues" badge on Settings screen when `failedRecords.length > 0`
- Badge count: Number of failed records

---

## Data Preservation Requirements

### sync_queue Table Schema

```typescript
interface SyncQueueRecord {
  id: string; // UUID v4
  table_name: string; // 'deliveries', 'cash_transactions', 'routes'
  operation: 'CREATE' | 'UPDATE' | 'DELETE';
  payload: JSONObject; // Record data to sync
  endpoint: string; // API endpoint (e.g., '/api/deliveries')
  status: SyncQueueStatus;
  error_code?: number; // HTTP status code
  error_message?: string; // Server error message
  error_details?: JSONObject; // Additional error context
  retry_count: number; // 0-5
  last_retry_at?: string; // ISO 8601 timestamp
  created_at: string; // ISO 8601 timestamp
  updated_at: string; // ISO 8601 timestamp
  local_timestamp: string; // For conflict resolution (ISO 8601)
  device_id: string; // From Epic 1 device binding
  user_id: string; // From auth state
}

type SyncQueueStatus =
  | 'pending' // Initial state, queued for sync
  | 'syncing' // Currently being sent to server
  | 'synced' // Successfully synced
  | 'retrying' // Failed, in retry loop (1-5 retries)
  | 'sync_failed - server_error' // 500, 502, 503 after 5 retries
  | 'sync_failed - auth_error' // 401, 403
  | 'sync_failed - validation_error' // 400
  | 'sync_failed - timeout' // Network timeout after 5 retries
  | 'sync_failed - conflict_resolved' // 409 handled
  | 'needs_review' // Failed and requires driver intervention
  | 'discarded' // Driver chose to discard (archived);
```

### sync_queue_archive Table Schema

```typescript
interface SyncQueueArchiveRecord extends SyncQueueRecord {
  archived_at: string; // ISO 8601 timestamp
  archive_reason: 'retention_policy' | 'discarded_by_user';
}
```

**Retention Policy:**
- Keep failed records in `sync_queue` indefinitely (driver may retry)
- Archive records older than 30 days to `sync_queue_archive`
- Archive discarded records immediately

### Export Format for Support

**Purpose:** Allow drivers to export failed sync records for support debugging

**Format:** JSON
**Filename:** `sync-error-export-{date}-{deviceId}.json`

```json
{
  "export_date": "2025-12-28T10:30:00Z",
  "device_id": "uuid-v4-device-id",
  "user_id": "driver-123",
  "app_version": "1.0.0",
  "failed_sync_count": 5,
  "records": [
    {
      "id": "sync-uuid-1",
      "table_name": "deliveries",
      "operation": "UPDATE",
      "payload": {
        "id": "delivery-123",
        "status": "delivered"
      },
      "endpoint": "/api/deliveries/delivery-123",
      "status": "sync_failed - server_error",
      "error_code": 500,
      "error_message": "Internal Server Error",
      "error_details": {
        "retry_count": 5,
        "last_retry_at": "2025-12-28T10:25:00Z"
      },
      "created_at": "2025-12-28T09:00:00Z",
      "local_timestamp": "2025-12-28T08:55:00Z"
    }
    // ... more records
  ]
}
```

**Export Trigger:**
- Button in SyncReviewScreen error details modal
- Automatically offered if >10 failed records

---

## Security Requirements

### 401 Error Handling (Token Expired)

**Risk:** Infinite retry loop if token expired

**Requirements:**
1. **STOP sync queue immediately** on 401
2. Attempt token refresh:
   ```typescript
   const refreshToken = await secureStorage.getRefreshToken();
   const response = await fetch('/api/auth/refresh', {
     method: 'POST',
     body: JSON.stringify({ refresh_token: refreshToken })
   });

   if (response.ok) {
     const { access_token } = await response.json();
     await secureStorage.setAccessToken(access_token);
     // Resume sync queue
   } else {
     // Refresh failed, redirect to login
     dispatch(logout());
     navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
   }
   ```
3. **Never retry** 401 without fresh credentials
4. Preserve all pending sync records (don't delete queue)

### 403 Error Handling (Forbidden)

**Risk:** Security breach (unauthorized access attempt)

**Requirements:**
1. Mark as `sync_failed - auth_error` (do not retry)
2. **Log to security audit log:**
   ```typescript
   await securityAuditLog.insert({
     event_type: 'SYNC_FORBIDDEN',
     user_id: userId,
     device_id: deviceId,
     endpoint: endpoint,
     payload_hash: hash(payload), // Don't log full payload
     timestamp: new Date().toISOString()
   });
   ```
3. Notify driver to contact support
4. Alert security team (if 403 rate > 1 per hour per user)

### 500 Error Handling (Server Error)

**Risk:** Data leakage in error responses

**Requirements:**
1. Sanitize error responses before logging:
   ```typescript
   function sanitizeError(error) {
     return {
       status: error.status,
       message: error.message.substring(0, 200), // Truncate long messages
       // Don't log: passwords, tokens, full payloads
     };
   }
   ```
2. Check for sensitive data in error messages:
   - ❌ Don't log: Passwords, PINs, full JWT tokens, credit card numbers
   - ✅ Log: User ID, device ID, last 4 chars of token, error codes

**Safe logging example:**
```typescript
// ❌ BAD - logs sensitive data
console.error(`Sync failed for user ${user.email}, token: ${authToken}`);

// ✅ GOOD - safe logging
console.error(`Sync failed for user ${userId}, endpoint: ${endpoint}, status: ${statusCode}`);
```

### Token Refresh During Sync

**Scenario:** Token expires during long sync batch (100 records over 30 seconds per NFR5)

**Requirements:**
1. Check token expiry before each batch (10 records per batch):
   ```typescript
   function isTokenExpired(token) {
     const payload = JSON.parse(atob(token.split('.')[1]));
     return payload.exp * 1000 < Date.now();
   }

   if (isTokenExpired(authToken)) {
     // Pause sync, refresh token
     await refreshAccessToken();
     // Resume sync
   }
   ```
2. If token expires mid-batch:
   - Pause sync queue
   - Attempt token refresh
   - If success: resume sync
   - If failure: redirect to login, preserve queue

---

## Integration with Story 2.4 Requirements

**Story 2.4 NFR Mapping:**

| NFR | Story 2.4 Requirement | Policy Section |
|-----|----------------------|-----------------|
| **NFR5** | Process 100 records within 30 seconds | Failed records don't block processing of remaining records |
| **NFR6** | Exponential backoff: 30s, 60s, 120s, 300s, 600s | Retry Strategy section |
| **NFR17** | 95%+ first-attempt success rate | Error classification reduces permanent failures |
| **NFR18** | 98%+ auto-resolution without driver intervention | Maximize auto-retry for transient errors |
| **NFR19** | Handle 100+ pending records without corruption | Queue processing continues despite subset of errors |
| **FR36** | Last-write-wins with timestamps | Scenario 5: Conflict Resolution |

**Story 2.4 AC Coverage:**

| Story 2.4 AC | Policy Coverage |
|---------------|-----------------|
| "Retry with exponential backoff" | ✅ Retry Strategy section defines exact backoff sequence |
| "Mark successful requests as synced" | ✅ Each scenario defines status updates |
| "Mark failed requests for retry" | ✅ All scenarios define retry logic |
| "Last-write-wins with timestamp resolution" | ✅ Scenario 5: Conflict Resolution |

**Gaps Filled:**
- ✅ What happens after 5 retries fail? (Mark as permanent failure)
- ✅ How to distinguish transient vs permanent errors? (Error code classification)
- ✅ How to handle 401 auth errors? (Stop sync, redirect to login)
- ✅ How to handle 403 forbidden? (Security audit log)
- ✅ How to handle 400 validation errors? (Mark as corrupted, don't retry)
- ✅ What if timestamps equal in conflict? (Server wins as tiebreaker)

---

## Summary

This policy provides Story 2.4 (Sync Queue Worker) with comprehensive error handling requirements:

- **6 error scenarios** defined with clear handling logic
- **Security requirements** specified (auth errors, data sanitization)
- **User-facing messages** in French and Arabic for all errors
- **Retry strategy** with max 5 retries, exponential backoff, jitter
- **"Needs Review" UI workflow** designed (SyncReviewScreen)
- **Data preservation** requirements (sync_queue, archive tables)
- **Integration with Story 2.4** NFRs validated

**Success Metric:** Story 2.4 developer can implement sync worker without guessing error behavior

---

**End of Policy**
