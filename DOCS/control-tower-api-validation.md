# Control Tower API Validation Requirements

**Version:** 1.0
**Date:** 2025-12-29
**Author:** Alice (Product Owner), Charlie (Senior Developer)
**Source:** Epic 2 Retrospective - Action Item 2.2

---

## Purpose

Story 2.4 (Sync Queue Worker) created the ControlTowerApi client with assumptions about:
- API endpoint URLs and versioning
- JWT token format and expiration
- Error response format
- Route download API contract

This document validates those assumptions against the actual Control Tower backend before Epic 3 begins.

**Risk:** If API contract differs, Story 2.4 and Epic 3 implementations will fail.

---

## API Endpoints to Validate

### Authentication Endpoints

| Endpoint | Method | Purpose | Used By |
|----------|--------|---------|---------|
| `/api/v1/auth/login` | POST | Driver login | Story 1.2 |
| `/api/v1/auth/refresh` | POST | Refresh JWT token | Story 1.2 |
| `/api/v1/auth/logout` | POST | Logout driver | Story 1.2 |

**Validation Required:**
- [ ] Confirm base URL format (e.g., `https://api.controltower.waznd.com/api/v1`)
- [ ] Verify `/auth` path exists
- [ ] Test login request/response format
- [ ] Confirm JWT returned in `data.token` or `token` field
- [ ] Verify token expiration time (24 hours per NFR21)

---

### Route Management Endpoints (Epic 3)

| Endpoint | Method | Purpose | Used By |
|----------|--------|---------|---------|
| `/api/v1/routes` | GET | List driver's routes | Story 3.1 |
| `/api/v1/routes/{id}` | GET | Get specific route details | Story 3.1 |
| `/api/v1/routes/{id}/start` | POST | Mark route as started | Story 3.1 |

**Validation Required:**
- [ ] Confirm endpoint paths exist
- [ ] Test GET request with valid JWT
- [ ] Verify response format matches `IRoute` interface
- [ ] Confirm `delivery_count` field exists
- [ ] Verify `packages` array included in response

**Expected Response Format (Story 3.1 assumption):**
```json
{
  "success": true,
  "data": {
    "route_id": "route-123",
    "driver_id": "driver-456",
    "route_date": "2025-12-29",
    "status": "assigned",
    "delivery_count": 25,
    "packages": [
      {
        "package_id": "pkg-001",
        "delivery_id": "del-001",
        "qr_code": "1234567890",
        "customer_name": "Jean Dupont",
        "address": "123 Rue de Paris, 75001 Paris"
      }
    ]
  }
}
```

---

### Delivery Endpoints (Epic 4)

| Endpoint | Method | Purpose | Used By |
|----------|--------|---------|---------|
| `/api/v1/deliveries/{id}` | GET | Get delivery details | Story 4.x |
| `/api/v1/deliveries/{id}/status` | PUT | Update delivery status | Story 2.4, 4.x |
| `/api/v1/deliveries/{id}/proof` | POST | Submit POD | Story 4.x |
| `/api/v1/deliveries/{id}/exception` | POST | Report exception | Story 4.x |

**Validation Required:**
- [ ] Confirm endpoint paths exist
- [ ] Test status update with valid payload
- [ ] Verify proof submission accepts base64 images
- [ ] Confirm exception reporting format

**Expected Payload for Status Update (Story 2.4 assumption):**
```json
{
  "status": "in_progress",
  "latitude": 48.8566,
  "longitude": 2.3522,
  "timestamp": 1735468800
}
```

---

### Sync Queue Endpoints (Story 2.4)

| Endpoint | Method | Purpose | Used By |
|----------|--------|---------|---------|
| `/api/v1/sync/pending` | GET | Get pending sync items | SyncWorker |
| `/api/v1/sync/batch` | POST | Batch sync operations | SyncWorker |

**Validation Required:**
- [ ] Confirm if batch sync endpoint exists OR
- [ ] Confirm individual endpoints handle requests atomically
- [ ] Test batch operation with 10 items
- [ ] Verify error handling for partial failures

---

## JWT Token Validation

### Token Format (NFR21)

**Story 2.4 Assumption:**
```typescript
// Token passed in Authorization header
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

// Token payload (decoded)
{
  "sub": "driver-456",
  "device_id": "device-789",
  "exp": 1735555200  // 24 hours from iat
}
```

**Validation Required:**
- [ ] Confirm JWT format (HS256 or RS256)
- [ ] Verify `sub` claim contains driver_id
- [ ] Verify `device_id` claim exists (for device binding)
- [ ] Confirm `exp` claim is Unix timestamp
- [ ] Test token expiration (24 hours per NFR21)
- [ ] Verify token refresh mechanism

**Questions for Backend Team:**
1. What signing algorithm is used (HS256 vs RS256)?
2. Does token include device binding claim?
3. How is expired token handled (401 vs custom error)?
4. Is refresh token rotation implemented?

---

## Error Response Format Validation

### Story 2.4 Assumption (from Architecture.md)

**Success Response:**
```json
{
  "success": true,
  "data": { ... }
}
```

**Error Response:**
```json
{
  "success": false,
  "error": {
    "code": "DELIVERY_NOT_FOUND",
    "message": "Delivery not found",
    "details": {
      "delivery_id": "del-999"
    }
  }
}
```

**Validation Required:**
- [ ] Test 400 Bad Request - verify format
- [ ] Test 401 Unauthorized - verify format
- [ ] Test 403 Forbidden - verify format
- [ ] Test 404 Not Found - verify format
- [ ] Test 409 Conflict - verify format (for sync conflicts)
- [ ] Test 500 Internal Server Error - verify format
- [ ] Test 503 Service Unavailable - verify format

**Questions for Backend Team:**
1. Are error codes machine-readable (e.g., "DELIVERY_NOT_FOUND")?
2. Are error messages localized (French/Arabic support)?
3. Does 409 include server timestamp for conflict resolution?
4. Are rate limit headers included (429)?

---

## HTTP Status Code Verification

### Story 2.4 Error Handling Logic

```typescript
// SyncWorker assumes these status codes:
shouldRetry(error, retryCount) {
  if (error.response?.status >= 500 && error.response?.status < 600) {
    return true;  // Retry 5xx errors
  }
  if (error.response?.status >= 400 && error.response?.status < 500) {
    return false;  // Don't retry 4xx errors
  }
  return true;  // Retry network errors
}
```

**Validation Required:**
- [ ] Confirm 200 OK used for successful GET
- [ ] Confirm 201 Created used for successful POST
- [ ] Confirm 204 No Content used for successful DELETE
- [ ] Confirm 400 returned for validation errors
- [ ] Confirm 401 returned for missing/invalid token
- [ ] Confirm 403 returned for insufficient permissions
- [ ] Confirm 404 returned for missing resources
- [ ] Confirm 409 returned for state conflicts (sync)
- [ ] Confirm 500 returned for server errors
- [ ] Confirm 503 returned for service unavailable

---

## API Versioning Validation (NFR42)

### Story 2.4 Assumption

```typescript
const BASE_URL = 'https://api.controltower.waznd.com/api/v1';
```

**Validation Required:**
- [ ] Confirm base URL format
- [ ] Verify `/api/v1` path exists
- [ ] Test if version is required in URL or via header
- [ ] Confirm backward compatibility policy
- [ ] Document deprecation timeline for v1

**Questions for Backend Team:**
1. Is version in URL path (`/api/v1`) or header (`API-Version: 1`)?
2. What is backward compatibility policy?
3. Will v1 be supported when Epic 3 launches?
4. What is the deprecation notice period?

---

## NFR40: API Response Time <200ms (95th Percentile)

### Performance Baseline Required

**Validation Required:**
- [ ] Measure `GET /api/v1/routes` response time (100 trials)
- [ ] Measure `PUT /api/v1/deliveries/{id}/status` response time (100 trials)
- [ ] Calculate 95th percentile latency
- [ ] Confirm <200ms target

**Test Script:**
```bash
# Install autocannon for load testing
npm install -g autocannon

# Test route endpoint
autocannon -c 10 -d 20s https://api.controltower.waznd.com/api/v1/routes \
  -H "Authorization: Bearer $TOKEN"

# Expected: 95th percentile <200ms
```

---

## Integration Test Scenarios

### Scenario 1: Complete Route Download Flow

**Steps:**
1. Login with test credentials
2. Get JWT token
3. Request assigned routes
4. Verify route includes deliveries
5. Verify package inventory matches

**Expected Results:**
- 200 OK on all requests
- JWT token valid for 24 hours
- Route data matches expected schema
- Delivery count matches package count

---

### Scenario 2: Sync Queue Upload Flow

**Steps:**
1. Start offline
2. Update 5 delivery statuses
3. Verify 5 items in sync_queue table
4. Go online
5. Trigger sync worker
6. Verify all 5 uploaded successfully
7. Verify sync_queue items marked as "synced"

**Expected Results:**
- All 5 items processed
- Zero data loss
- Confirmation from backend of successful sync

---

### Scenario 3: Conflict Resolution Flow

**Steps:**
1. Client updates delivery to "completed" offline
2. Backend updates delivery to "exception" (dispatch override)
3. Client comes online, syncs
4. Verify conflict resolution triggered
5. Verify last-write-wins applied

**Expected Results:**
- 409 Conflict response received
- Server timestamp included in response
- ConflictResolver picks latest timestamp

---

## Validation Checklist

### Before Epic 3 Kickoff

- [ ] Base URL confirmed with backend team
- [ ] JWT token format validated
- [ ] Error response format confirmed
- [ ] Route download endpoint tested
- [ ] Status update endpoint tested
- [ ] HTTP status codes verified
- [ ] API versioning confirmed
- [ ] Performance baseline measured (<200ms p95)
- [ ] Integration test scenarios executed
- [ ] ControlTowerApi baseURL updated (if different)

### Issues Found

| Issue | Severity | Action | Owner |
|-------|----------|--------|-------|
| _________ | _________ | _________ | _________ |
| _________ | _________ | _________ | _________ |

---

## Deliverables

1. **API Contract Document** (`DOCS/control-tower-api-contract.md`)
   - Validated endpoint URLs
   - Request/response formats
   - Error codes and messages

2. **Integration Test Results** (`DOCS/api-integration-test-results.md`)
   - Test execution results
   - Pass/fail for each scenario
   - Performance measurements

3. **ControlTowerApi Updates** (if needed)
   - Update `src/services/api/controlTowerApi.ts`
   - Update baseURL
   - Adjust request/response handling

---

## Questions for Backend Team

1. **Authentication**
   - [ ] What is the production base URL?
   - [ ] Is API version in path or header?
   - [ ] What JWT signing algorithm is used?
   - [ ] Does token include device_id claim?

2. **Endpoints**
   - [ ] Are all documented endpoints implemented?
   - [ ] Is batch sync endpoint available?
   - [ ] What is the max payload size for file uploads (photos)?

3. **Error Handling**
   - [ ] Are error codes machine-readable?
   - [ ] Is 409 response used for conflicts?
   - [ ] Does 409 include server timestamp?

4. **Performance**
   - [ ] What is the 95th percentile response time?
   - [ ] Are there rate limits?
   - [ ] What is the API availability SLA?

5. **Versioning**
   - [ ] How long will v1 be supported?
   - [ ] What is the deprecation policy?
   - [ ] Is v2 in development?

---

## Estimated Time

| Task | Duration |
|------|----------|
| Endpoint discovery | 1 hour |
| JWT validation | 30 minutes |
| Error response testing | 1 hour |
| Integration test scenarios | 2 hours |
| Performance baseline | 1 hour |
| Documentation | 1 hour |
| **Total** | **6.5 hours** |

---

## Next Steps

1. Schedule meeting with backend team
2. Review API documentation
3. Execute validation scenarios
4. Document findings
5. **Before Story 3.1:** Update ControlTowerApi with confirmed contract

---

**End of API Validation Requirements**
