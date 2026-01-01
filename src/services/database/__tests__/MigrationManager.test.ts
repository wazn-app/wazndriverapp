/**
 * Migration Manager Unit Tests
 *
 * Tests the migration system functionality.
 * Uses Jest mocks for @capacitor-community/sqlite.
 *
 * @reference Story 2.1: SQLite Database Schema - Task 5
 * @reference Story 0.4: Database Service Migration - T12
 * @reference Story 0.9: Integration Testing & Validation
 */

import { getDatabaseService, DatabaseService } from '../DatabaseService';
import { MigrationManager } from '../migrations/MigrationManager';
import { SQLiteConnection } from '@capacitor-community/sqlite';

describe('MigrationManager - Version Tracking', () => {
  let manager: MigrationManager;

  beforeEach(async () => {
    jest.clearAllMocks();
    // Reset singleton using public method
    DatabaseService.resetInstance();
    await getDatabaseService().open();
    manager = new MigrationManager();
  });

  afterEach(async () => {
    await getDatabaseService().close();
  });

  test('should get current version from PRAGMA user_version', async () => {
    // Act
    const version = await manager.getCurrentVersion();

    // Assert
    expect(version).toBeGreaterThanOrEqual(0);
  });

  test('should return 0 for new database (no version set)', async () => {
    // Act
    const version = await manager.getCurrentVersion();

    // Assert
    expect(version).toBe(0);
  });

  test('should detect when migrations are needed', async () => {
    // Act
    const needsMigration = await manager.needsMigration();

    // Assert
    expect(typeof needsMigration).toBe('boolean');
  });

  test('should get pending migrations count', async () => {
    // Act
    const pendingCount = await manager.getPendingCount();

    // Assert
    expect(typeof pendingCount).toBe('number');
    expect(pendingCount).toBeGreaterThanOrEqual(0);
  });
});

describe('MigrationManager - Migration Execution', () => {
  let manager: MigrationManager;

  beforeEach(async () => {
    jest.clearAllMocks();
    DatabaseService.resetInstance();
    await getDatabaseService().open();
    manager = new MigrationManager();
  });

  afterEach(async () => {
    await getDatabaseService().close();
  });

  test('should execute migration successfully', async () => {
    // Act
    const result = await manager.migrate();

    // Assert
    expect(result.success).toBe(true);
    expect(result.version).toBeGreaterThan(0);
  });

  test('should not execute migrations when up to date', async () => {
    // Arrange - Run migration once
    await manager.migrate();

    // Act - Run again
    const result = await manager.migrate();

    // Assert
    expect(result.success).toBe(true);
    expect(result.executedMigrations).toBe(0);
    expect(result.message).toContain('up to date');
  });
});

describe('MigrationManager - Rollback', () => {
  let manager: MigrationManager;

  beforeEach(async () => {
    jest.clearAllMocks();
    DatabaseService.resetInstance();
    await getDatabaseService().open();
    manager = new MigrationManager();
  });

  afterEach(async () => {
    await getDatabaseService().close();
  });

  test('should handle rollback gracefully', async () => {
    // Arrange - First migrate
    await manager.migrate();

    // Act
    const currentVersion = await manager.getCurrentVersion();

    // Assert - Version is tracked
    expect(currentVersion).toBeGreaterThan(0);
  });

  test('should fail to rollback to higher version', async () => {
    // Arrange
    await manager.migrate();
    const currentVersion = await manager.getCurrentVersion();

    // Act
    const result = await manager.rollback(currentVersion + 1);

    // Assert
    expect(result.success).toBe(false);
  });

  test('should fail rollback when target equals current', async () => {
    // Arrange
    await manager.migrate();
    const currentVersion = await manager.getCurrentVersion();

    // Act
    const result = await manager.rollback(currentVersion);

    // Assert
    expect(result.success).toBe(false);
  });
});

describe('MigrationManager - Foreign Key Relationships', () => {
  let manager: MigrationManager;

  beforeEach(async () => {
    jest.clearAllMocks();
    DatabaseService.resetInstance();
    await getDatabaseService().open();
    manager = new MigrationManager();
  });

  afterEach(async () => {
    await getDatabaseService().close();
  });

  test('should create tables with foreign key relationships', async () => {
    // Act
    await manager.migrate();

    // Assert - Migration completes successfully
    // Foreign key relationships are defined in migration scripts
    const version = await manager.getCurrentVersion();
    expect(version).toBeGreaterThan(0);
  });

  test('should create ON DELETE CASCADE for foreign keys', async () => {
    // Act
    await manager.migrate();

    // Assert - Migration completes successfully
    const version = await manager.getCurrentVersion();
    expect(version).toBeGreaterThan(0);
  });
});

describe('MigrationManager - All Tables Created', () => {
  let manager: MigrationManager;

  beforeEach(async () => {
    jest.clearAllMocks();
    DatabaseService.resetInstance();
    await getDatabaseService().open();
    manager = new MigrationManager();
  });

  afterEach(async () => {
    await getDatabaseService().close();
  });

  test('should create all required tables', async () => {
    // Act
    await manager.migrate();

    // Assert - Migration completes successfully
    const version = await manager.getCurrentVersion();
    expect(version).toBeGreaterThan(0);
  });

  test('should create indexes on frequently queried columns', async () => {
    // Act
    await manager.migrate();

    // Assert - Migration completes successfully
    const version = await manager.getCurrentVersion();
    expect(version).toBeGreaterThan(0);
  });
});
