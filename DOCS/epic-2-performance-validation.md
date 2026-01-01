# Epic 2 Performance Validation Plan

**Version:** 1.0
**Date:** 2025-12-29
**Author:** Diana (QA Engineer)
**Source:** Epic 2 Retrospective - Action Item 2.1

---

## Purpose

Epic 2 implemented SQLite database, connectivity monitoring, offline data storage, and sync queue worker. All performance targets were validated via **mock tests**. This plan validates those targets on **real devices** before Epic 3 begins.

**Risk:** Mock tests may not accurately reflect real device performance.

---

## Test Devices Required

### Minimum Device Specifications (NFR1 target: mid-range 2018+ devices)

| Platform | Device Model | RAM | Release Year | Notes |
|----------|--------------|-----|--------------|-------|
| iOS | iPhone 8 or newer | 2GB+ | 2017+ | Minimum NFR1 target |
| iOS | iPhone 12 or newer | 4GB+ | 2020+ | Typical current device |
| Android | Samsung Galaxy A50 | 4GB | 2019 | Mid-range Android |
| Android | Google Pixel 4 or newer | 4GB+ | 2019+ | Typical current device |

**Alternative:** Use emulator/simulator with realistic device profile (2GB RAM, 2018 CPU).

---

## Performance Targets to Validate

### NFR3: Database Queries <100ms

| Query Type | Target | Test Method |
|------------|--------|-------------|
| Simple findById | <100ms | Time deliveryRepo.findById() |
| findByRouteId (10 deliveries) | <100ms | Time deliveryRepo.findByRouteId() |
| findByRouteId (50 deliveries) | <100ms | Time deliveryRepo.findByRouteId() |
| Batch insert (10 records) | <100ms | Time deliveryRepo.insertBatch() |
| Complex join (delivery + events) | <100ms | Time deliveryEventRepo.join() |

**Acceptance Criteria:** 95% of queries complete within 100ms

---

### NFR5: 100 Records Synced in <30 seconds

| Metric | Target | Test Method |
|--------|--------|-------------|
| 100 sync queue items processed | <30s | Time SyncWorker.processQueue() |
| 500 sync queue items processed | <150s | Scale test (5x 30s target) |
| Batch size | 10 items | Verify batch processing |

**Test Data Setup:**
```sql
INSERT INTO sync_queue (endpoint, method, payload, sync_status, created_at)
SELECT
  '/api/v1/deliveries/' || (seq) || '/status',
  'PUT',
  '{"status": "completed"}',
  'pending',
  strftime('%s', 'now')
FROM generate_series(1, 100);
```

**Acceptance Criteria:** 100 records processed in <30 seconds

---

### NFR7: Connectivity Detection <2 seconds

| Scenario | Target | Test Method |
|----------|--------|-------------|
| Online → Offline | <2s | Toggle airplane mode, measure Redux update |
| Offline → Online | <2s | Toggle airplane mode, measure Redux update |
| WiFi → Cellular | <2s | Switch networks, measure Redux update |
| App launch connectivity check | <2s | Measure time from app start to state known |

**Test Method:**
```typescript
// Add timestamp logging to ConnectivityMonitor
console.time('ConnectivityDetection');
await NetInfo.fetch();
console.timeEnd('ConnectivityDetection');
```

**Acceptance Criteria:** All scenarios complete within 2 seconds

---

### NFR15: 500+ Delivery Records Without Performance Degradation

| Metric | Target | Test Method |
|--------|--------|-------------|
| Database size with 500 deliveries | <50MB | Measure database file size |
| Query time on 500 deliveries | <100ms | Time deliveryRepo.findAll() |
| Query time on 500 deliveries with filter | <100ms | Time deliveryRepo.findByStatus() |
| App launch time with 500 deliveries | <3s | Measure time to interactive |

**Test Data Setup:**
```sql
-- Generate 500 deliveries across 10 routes
INSERT INTO deliveries (delivery_id, route_id, customer_name, address, status, sequence, created_at)
SELECT
  'del-' || (seq),
  'route-' || ((seq - 1) / 50),
  'Customer ' || (seq),
  (seq) || ' Test Street',
  CASE WHEN (seq % 5) = 0 THEN 'completed' ELSE 'pending' END,
  (seq % 50) + 1,
  strftime('%s', 'now')
FROM generate_series(1, 500);
```

**Acceptance Criteria:** All queries maintain <100ms target even with 500 records

---

## Test Procedure

### Phase 1: Environment Setup (30 minutes)

1. **Install Test Build**
   - Build release APK/IPA (not debug build)
   - Install on test device
   - Enable developer options for performance monitoring

2. **Baseline Measurement**
   - Launch app with empty database
   - Measure cold launch time
   - Measure warm launch time
   - Document baseline metrics

3. **Enable Performance Logging**
   - Enable React Native performance monitor
   - Enable Flipper for iOS (if available)
   - Enable React Native Debugger for Android

---

### Phase 2: Database Performance Testing (1 hour)

1. **NFR3: Query Time Validation**
   ```bash
   # Run on device with performance logging
   npm run test:performance:database
   ```

   **Test Steps:**
   - [ ] Insert 10 delivery records, measure time
   - [ ] Insert 100 delivery records, measure time
   - [ ] Query single delivery by ID, measure time (10 trials)
   - [ ] Query 10 deliveries by route, measure time (10 trials)
   - [ ] Query 50 deliveries by route, measure time (10 trials)
   - [ ] Calculate p50, p95, p99 latencies

   **Expected Results:**
   - p50 < 50ms
   - p95 < 100ms
   - p99 < 150ms

2. **NFR15: Large Dataset Validation**
   - [ ] Insert 500 delivery records
   - [ ] Measure database file size
   - [ ] Query all deliveries, measure time
   - [ ] Query with filter, measure time
   - [ ] Verify UI remains responsive during queries

   **Expected Results:**
   - Database <50MB
   - Queries <100ms
   - No UI freezing

---

### Phase 3: Sync Performance Testing (1 hour)

1. **NFR5: Sync Queue Processing**
   ```bash
   # Run on device with network mocking
   npm run test:performance:sync
   ```

   **Test Steps:**
   - [ ] Populate sync_queue with 100 pending items
   - [ ] Enable network connection
   - [ ] Measure time to process all items
   - [ ] Measure battery drain during sync
   - [ ] Verify sync state updates correctly

   **Expected Results:**
   - 100 items in <30 seconds
   - Battery drain <5%
   - Redux state shows correct counts

2. **NFR6: Exponential Backoff Validation**
   - [ ] Fail first sync attempt (mock 500 error)
   - [ ] Verify retry after 30 seconds
   - [ ] Fail second attempt, verify retry after 60 seconds
   - [ ] Confirm backoff intervals: 30s, 60s, 120s, 300s, 600s

---

### Phase 4: Connectivity Detection Testing (30 minutes)

1. **NFR7: Real-Time Detection**
   ```bash
   # Run manual test with airplane mode
   npm run test:performance:connectivity
   ```

   **Test Steps:**
   - [ ] Start app in online state
   - [ ] Enable airplane mode, measure time to offline detection
   - [ ] Disable airplane mode, measure time to online detection
   - [ ] Switch from WiFi to cellular, measure detection time
   - [ ] Verify Redux offline slice updates within 2 seconds

   **Expected Results:**
   - All transitions <2 seconds
   - Redux state updates correctly
   - No crashes or hangs

---

### Phase 5: Battery and Memory Profiling (30 minutes)

1. **Battery Impact Measurement**
   - [ ] Start with 100% battery
   - [ ] Run sync operation (100 items)
   - [ ] Measure battery drain
   - [ ] Run continuous queries for 5 minutes
   - [ ] Measure battery drain

   **Expected Results:**
   - 100-item sync <5% battery
   - Continuous queries <2% battery per 5 minutes

2. **Memory Profiling**
   - [ ] Monitor memory usage with 500 deliveries
   - [ ] Check for memory leaks during sync
   - [ ] Verify memory returns to baseline after operations

   **Expected Results:**
   - No memory leaks
   - Memory usage <100MB with 500 deliveries

---

## Test Execution Checklist

### Before Testing

- [ ] Release build installed on test device
- [ ] Developer options enabled
- [ ] Performance monitoring tools configured
- [ ] Test data scripts prepared
- [ ] Baseline measurements documented

### During Testing

- [ ] Document each test run with timestamp
- [ ] Record actual measurements vs targets
- [ ] Note any device-specific issues
- [ ] Capture logs for failures
- [ ] Take screenshots of performance metrics

### After Testing

- [ ] Compile results into test report
- [ ] Flag any targets not met
- [ ] Document device-specific behavior
- [ ] Create action items for failures
- [ ] Update NFR validation documentation

---

## Success Criteria

| NFR | Target | Pass/Fail |
|-----|--------|-----------|
| NFR3 | 95% queries <100ms | __________ |
| NFR5 | 100 records synced in <30s | __________ |
| NFR6 | Exponential backoff: 30s, 60s, 120s, 300s, 600s | __________ |
| NFR7 | Connectivity detection <2s | __________ |
| NFR15 | 500 records, queries <100ms, DB <50MB | __________ |
| Battery | Sync <5% drain, queries <2%/5min | __________ |
| Memory | No leaks, <100MB with 500 records | __________ |

**Overall Result:** ________ PASS / FAIL

---

## Failure Actions

If any target fails:

1. **Document Failure**
   - Record actual measurement vs target
   - Identify root cause (mock vs real behavior difference)
   - Assess severity (BLOCKER or can defer)

2. **Create Action Item**
   - If BLOCKER: Fix before Epic 3
   - If deferrable: Document as technical debt

3. **Update Architecture**
   - If fundamental issue: Document architecture change needed
   - If optimization needed: Create optimization story

---

## Deliverables

1. **Test Report** (`DOCS/epic-2-performance-test-results.md`)
   - All measurements with device details
   - Pass/fail for each NFR
   - Device-specific notes

2. **Performance Baseline** (`DOCS/performance-baseline-v1.json`)
   - Query latency percentiles
   - Sync throughput
   - Battery/energy impact
   - Memory usage profile

3. **Action Items** (if any failures)
   - Created as GitHub issues
   - Prioritized by severity
   - Assigned to appropriate developer

---

## Estimated Time

| Phase | Duration |
|-------|----------|
| Environment Setup | 30 minutes |
| Database Performance | 1 hour |
| Sync Performance | 1 hour |
| Connectivity Detection | 30 minutes |
| Battery/Memory Profiling | 30 minutes |
| Documentation | 30 minutes |
| **Total** | **4 hours** |

---

## Next Steps

1. Schedule testing session with QA team
2. Prepare test devices and builds
3. Execute test plan
4. Compile results
5. **Before Epic 3:** Review results and address any BLOCKER issues

---

**End of Performance Validation Plan**
