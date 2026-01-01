# SQLCipher Encryption Guide

## Overview

The Wazn Driver App uses `@capacitor-community/sqlite` which supports **SQLCipher** encryption for secure database storage.

**Story Reference:** Story 0.4: Database Service Migration - AC7

---

## Installation

For encrypted database support, install the SQLCipher package:

```bash
npm install jeep-qsqlcipher
```

> **Note:** The base `@capacitor-community/sqlite` package uses "no-encryption" by default. SQLCipher is optional for apps that don't require encrypted storage.

---

## Configuration

### Encrypted Database Setup

Modify `src/services/database/CapacitorDatabaseService.ts` to use encryption:

```typescript
import { CapacitorSQLite, SQLiteConnection } from '@capacitor-community/sqlite';

class CapacitorDatabaseService {
  private async ensureConnection(): Promise<void> {
    this.sqlite = new SQLiteConnection(CapacitorSQLite);

    const ret = await this.sqlite.checkConnectionsConsistency();
    const isConn = (await this.sqlite.isConnection(this.config.name, false)).result;

    if (ret.result && isConn) {
      this.db = await this.sqlite.retrieveConnection(this.config.name, false);
    } else {
      // Change 'no-encryption' to 'encryption' with a passphrase
      this.db = await this.sqlite.createConnection(
        this.config.name,
        false,                             // read-only
        'encryption',                      // mode: 'encryption' instead of 'no-encryption'
        1,                                 // version
        false,                             // readonly
        'your-secure-passphrase-here'      // passphrase
      );
    }
  }
}
```

### Encryption Modes

| Mode | Description | Passphrase Required |
|------|-------------|---------------------|
| `no-encryption` | Default, unencrypted database | No |
| `encryption` | SQLCipher encrypted database | Yes |
| `secret-encryption` | iOS Keychain / Android Keystore integration | No (system-managed) |
| `new-scalar-encryption` | New scalar encryption (recommended) | Yes |
| `defer-encryption` | Encrypt existing database | Yes |

---

## Passphrase Management

### Option 1: Hardcoded (Development Only)

```typescript
const PASSPHRASE = 'dev-passphrase-123';
```

⚠️ **Never use hardcoded passphrases in production!**

### Option 2: From Secure Storage (Recommended)

Use `@capacitor/preferences` with biometric authentication:

```typescript
import { Preferences } from '@capacitor/preferences';

async function getDatabasePassphrase(): Promise<string> {
  const { value } = await Preferences.get({ key: 'db_encryption_key' });

  if (!value) {
    // Generate new key
    const newKey = generateSecureKey();
    await Preferences.set({ key: 'db_encryption_key', value: newKey });
    return newKey;
  }

  return value;
}

// Usage in CapacitorDatabaseService
const passphrase = await getDatabasePassphrase();
this.db = await this.sqlite.createConnection(
  this.config.name,
  false,
  'encryption',
  1,
  false,
  passphrase
);
```

### Option 3: Biometric-Derived Key (Most Secure)

```typescript
import { BiometricAuth } from '@capacitor-community/biometric-auth';

async function getBiometricProtectedKey(): Promise<string> {
  // Require biometric authentication to access key
  const result = await BiometricAuth.verify({
    reason: 'Authenticate to access secure database',
  });

  if (result.verified) {
    return await Preferences.get({ key: 'db_biometric_key' });
  }
  throw new Error('Biometric authentication failed');
}
```

---

## Migrating Unencrypted to Encrypted

To encrypt an existing unencrypted database:

```typescript
async function encryptExistingDatabase(dbName: string, passphrase: string) {
  const sqlite = new SQLiteConnection(CapacitorSQLite);

  // 1. Export data from unencrypted database
  const oldDb = await sqlite.createConnection(dbName, false, 'no-encryption', 1, false);
  await oldDb.open();
  const data = await exportAllData(oldDb);

  // 2. Delete old database
  await oldDb.close();
  await sqlite.deleteDatabase(dbName);

  // 3. Create new encrypted database
  const newDb = await sqlite.createConnection(dbName, false, 'encryption', 1, false, passphrase);
  await newDb.open();

  // 4. Import data
  await importAllData(newDb, data);
  await newDb.close();
}
```

---

## Platform-Specific Notes

### iOS
- SQLCipher is fully supported via `jeep-qsqlcipher`
- Uses iOS Keychain for secure key storage when using `secret-encryption`
- No additional configuration needed

### Android
- SQLCipher is fully supported via `jeep-qsqlcipher`
- Uses Android Keystore for secure key storage when using `secret-encryption`
- Requires ProGuard rules (included with plugin)

### Web
- **SQLCipher is NOT supported in web/browser**
- Web uses WASM SQLite (unencrypted)
- Gracefully fallback to `no-encryption` on web:

```typescript
const { Capacitor } = await import('@capacitor/core');
const encryptionMode = Capacitor.getPlatform() === 'web' ? 'no-encryption' : 'encryption';
```

---

## Differences from react-native-quick-sqlite

| Feature | react-native-quick-sqlite | @capacitor-community/sqlite |
|---------|--------------------------|----------------------------|
| Encryption Package | Built-in | Requires `jeep-qsqlcipher` |
| Encryption Mode | `encrypted: true` param | Mode string: `'encryption'` |
| Key Derivation | Automatic | Manual passphrase required |
| Web Support | No | Yes (unencrypted only) |
| iOS Keychain | Manual | Built-in with `secret-encryption` |

---

## Security Best Practices

1. **Never** hardcode encryption keys in source code
2. **Use** system key storage (iOS Keychain, Android Keystore) via `secret-encryption` mode
3. **Require** biometric authentication for access to sensitive data
4. **Rotate** encryption keys periodically (requires full database re-encryption)
5. **Test** encryption/decryption on physical devices (web doesn't support SQLCipher)
6. **Backup** unencrypted data before any encryption migration

---

## Current Implementation Status

**As of Story 0.4:**
- ✅ `@capacitor-community/sqlite` installed (supports SQLCipher)
- ✅ Encryption is possible but not configured
- ⚠️ `jeep-qsqlcipher` not yet installed
- ⚠️ Database uses `no-encryption` mode (default)

**To Enable Encryption:**
1. Install `jeep-qsqlcipher` package
2. Update `CapacitorDatabaseService.ts` with encryption mode
3. Implement secure passphrase management
4. Add migration path for existing data

---

## References

- [@capacitor-community/sqlite Documentation](https://capacitor-community.github.io/sqlite/)
- [jeep-qsqlcipher GitHub](https://github.com/jepiqueau/jeep-qsqlcipher)
- [SQLCipher Official Site](https://www.zetetic.net/sqlcipher/)
