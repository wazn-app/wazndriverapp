# Spike Code - Legacy Reference

**Status:** Legacy - Not for Production Use

This directory contains proof-of-concept code from Epic 2 Story 2.1 (SQLite Database Schema).

## ⚠️ Important Notes

- These files were created during technology evaluation phase
- They reference `react-native-quick-sqlite` which was **removed** in Story 0.4
- **DO NOT** import or execute these files in production code
- These files will cause runtime errors if executed

## Migration Completed (Story 0.4)

The production database service now uses `@capacitor-community/sqlite`.

**Current Implementation:**
- `src/services/database/CapacitorDatabaseService.ts` - Active database service
- `src/services/database/DatabaseService.ts` - Main database facade
- `src/services/database/repositories/` - Production repositories

## Files in This Directory

| File | Purpose | Status |
|------|---------|--------|
| `sqlite/SQLitePOC.ts` | Original SQLite library evaluation | Legacy |
| `__tests__/sqlite.test.ts` | Performance and functionality tests | Legacy |
| `__mocks__/react-native-quick-sqlite.ts` | Mocks for spike tests | Legacy |

## Disposal Plan

This directory can be safely deleted once:
- [x] Story 0.4 is marked as `done`
- [x] Production database is fully validated
- [ ] All stakeholders agree the spike code is no longer needed

---

**Reference:** Story 0.4: Database Service Migration (AC2, T7)
