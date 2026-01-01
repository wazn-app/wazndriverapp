# Rollback Plan - Epic 0: Capacitor Migration

**Story:** 0-9 Integration Testing & Validation
**Date:** 2025-12-30
**Status:** No Critical Issues - Rollback Not Required

---

## Executive Summary

Based on integration testing results, **no rollback is required**. The Capacitor migration was successful with all platforms (Web, iOS, Android) building and syncing correctly.

This document serves as a reference in case unexpected issues arise in production.

---

## Rollback Triggers

Rollback should be considered if ANY of the following occur:

| Severity | Condition | Action |
|----------|-----------|--------|
| CRITICAL | App crashes on launch for >50% of users | Immediate Rollback |
| CRITICAL | Data loss occurs (database/storage issues) | Immediate Rollback |
| HIGH | Core features broken (login, navigation) | Rollback within 4 hours |
| HIGH | Performance degradation >50% | Rollback within 24 hours |
| MEDIUM | Non-critical features broken | Fix in next release |
| LOW | UI issues, minor bugs | Fix in next release |

---

## Pre-Migration State (React Native)

### Technology Stack Before Migration

| Component | Technology |
|-----------|------------|
| Build System | Metro bundler |
| Navigation | React Navigation (@react-navigation/*) |
| Storage | AsyncStorage (React Native) |
| Database | react-native-quick-sqlite |
| Biometrics | react-native-biometrics |
| Network | @react-native-community/netinfo |
| UI Components | React Native (native only) |

### Platform-Specific Code

- **iOS:** Native React Native (ios/ directory)
- **Android:** Native React Native (android/ directory)

---

## Post-Migration State (Capacitor)

### Current Technology Stack

| Component | Technology |
|-----------|------------|
| Build System | Vite 5.4.21 |
| Navigation | React Router DOM |
| Storage | @capacitor/preferences |
| Database | @capacitor-community/sqlite |
| Biometrics | @capgo/capacitor-native-biometric |
| Network | @capacitor/network |
| UI Components | React Native Web (web compatibility) |

### Platform-Specific Code

- **Web:** Vite build output (dist/)
- **iOS:** Capacitor iOS (ios/App/App.xcodeproj)
- **Android:** Capacitor Android (android/ directory)

---

## Rollback Procedures

### Option 1: Git Revert (Cleanest)

If rollback is needed shortly after deployment:

```bash
# 1. Revert to pre-migration commit
git revert <migration-commit-hash>

# 2. Or reset to pre-migration state (CAUTION: discards commits)
git reset --hard <pre-migration-commit-hash>

# 3. Rebuild and redeploy
# For Web:
npm run build

# For iOS:
cd ios/App
pod install
# Build in Xcode

# For Android:
cd android
./gradlew assembleRelease
```

### Option 2: Gradual Rollback (Recommended for Production)

If specific Capacitor features cause issues:

1. **Identify the problematic plugin or service**
2. **Create compatibility layer** to use old React Native modules
3. **Deploy fix instead of full rollback**

Example: If @capacitor/preferences has issues:
```typescript
// Create fallback wrapper
import { Preferences } from '@capacitor/preferences';
import AsyncStorage from '@react-native-async-storage/async-storage';

const storage = {
  get: async (key: string) => {
    try {
      return await Preferences.get({ key });
    } catch {
      return AsyncStorage.getItem(key);
    }
  },
  // ... implement other methods
};
```

### Option 3: Feature Flags (Safest)

Use feature flags to disable Capacitor features if they fail:

```typescript
const USE_CAPACITOR = process.env.USE_CAPACITOR !== 'false';

export const storage = USE_CAPACITOR
  ? CapacitorStorage
  : LegacyStorage;
```

---

## Rollback by Component

### Database Rollback

If @capacitor-community/sqlite has issues:

```typescript
// In src/services/database/CapacitorDatabaseService.ts
// Add fallback to react-native-quick-sqlite

import { SQLite } from '@capacitor-community/sqlite';
import SQLiteRN from 'react-native-quick-sqlite';

export class CapacitorDatabaseService {
  async open() {
    try {
      // Try Capacitor SQLite first
      return await this.openCapacitorSQLite();
    } catch (error) {
      console.warn('Capacitor SQLite failed, falling back to react-native-quick-sqlite');
      return await this.openRNSQLite();
    }
  }
}
```

### Storage Rollback

If @capacitor/preferences has issues:

```typescript
// In src/services/storage/
// Add AsyncStorage fallback

import { Preferences } from '@capacitor/preferences';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const getStorage = async (key: string) => {
  try {
    const { value } = await Preferences.get({ key });
    return value;
  } catch {
    return AsyncStorage.getItem(key);
  }
};
```

### Navigation Rollback

If React Router DOM has issues:

```typescript
// Keep React Navigation as fallback
// Can run both side-by-side during transition

import { BrowserRouter } from 'react-router-dom';
import { NavigationContainer } from '@react-navigation/native';

const AppNavigator = Platform.OS === 'web'
  ? BrowserRouter
  : NavigationContainer;
```

---

## Data Migration Rollback

### Database Schema Changes

If database migrations caused issues:

1. **Identify the problematic migration version**
2. **Use MigrationManager.rollback()** to revert

```typescript
import { MigrationManager } from './services/database/migrations/MigrationManager';

const manager = new MigrationManager();

// Rollback to previous stable version
await manager.rollback(targetVersion);
```

### Data Export/Import

For critical data issues:

```bash
# Export current data before rollback
npx cap run ios
# Use in-app export feature if available

# After rollback, import data
# Use in-app import feature
```

---

## Recovery Time Objectives

| Issue Type | Target Recovery Time | Maximum Acceptable Downtime |
|------------|---------------------|----------------------------|
| App Crash (Critical) | 15 minutes | 1 hour |
| Data Loss | 30 minutes | 2 hours |
| Feature Broken | 4 hours | 24 hours |
| Performance Issue | 24 hours | 48 hours |

---

## Communication Plan

### Rollback Announcement

If rollback is required:

1. **Internal Team:** Notify within 15 minutes of decision
2. **Stakeholders:** Notify within 30 minutes with ETA
3. **Users (App Store/Play Store):** Update release notes if needed

### Post-Rollback Review

After rollback:

1. **Root Cause Analysis:** Document why rollback was needed
2. **Fix Planning:** Plan and test fix before redeploy
3. **Regression Testing:** Enhanced testing before next release

---

## Prevention Measures

### Pre-Deployment Checklist

To avoid rollback:

- [ ] All unit tests passing (>95% pass rate)
- [ ] Integration tests on all platforms passed
- [ ] Beta testing with internal users completed
- [ ] Performance benchmarks met
- [ ] Security audit passed
- [ ] Data backup verified
- [ ] Rollback plan documented (this document)

### Monitoring Post-Deployment

Monitor for first 48 hours:

1. **Crash analytics** (Firebase Crashlytics, Sentry)
2. **User feedback** (app reviews, support tickets)
3. **Performance metrics** (load times, response times)
4. **Error rates** (API failures, database errors)

---

## Conclusion

**Current Status:** Rollback plan created but NOT needed.

The Capacitor migration was successful. This document serves as insurance for unexpected production issues.

**Last Updated:** 2025-12-30
**Next Review:** Before production deployment or if issues arise
