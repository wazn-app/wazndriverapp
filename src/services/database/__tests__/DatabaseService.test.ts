/**
 * Database Service Unit Tests
 *
 * Tests the core DatabaseService functionality.
 * Uses Jest mocks for @capacitor-community/sqlite.
 *
 * @reference Story 2.1: SQLite Database Schema - Task 5
 * @reference Story 0.4: Database Service Migration - T12
 * @reference Story 0.9: Integration Testing & Validation
 */

import { DatabaseService, getDatabaseService } from '../DatabaseService';
import { CapacitorSQLite, SQLiteConnection } from '@capacitor-community/sqlite';
import type { QueryResult } from '../types';

describe('DatabaseService - Database Initialization', () => {
  let db: DatabaseService;

  beforeEach(async () => {
    jest.clearAllMocks();
    // Reset singleton for each test using public method
    DatabaseService.resetInstance();
    db = getDatabaseService();
  });

  afterEach(async () => {
    if (db.isDatabaseOpen()) {
      await db.close();
    }
  });

  test('should open database successfully', async () => {
    // Act
    await db.open();

    // Assert
    expect(SQLiteConnection).toHaveBeenCalled();
    expect(db.isDatabaseOpen()).toBe(true);
  });

  test('should close database successfully', async () => {
    // Arrange
    await db.open();

    // Act
    await db.close();

    // Assert
    expect(db.isDatabaseOpen()).toBe(false);
  });

  test('should not open database twice', async () => {
    // Arrange
    await db.open();

    // Act
    await db.open(); // Second call should be ignored

    // Assert
    // Verify database is still open after second call
    expect(db.isDatabaseOpen()).toBe(true);
  });

  test('should throw error when executing query on closed database', async () => {
    // Act & Assert
    await expect(db.execute('SELECT * FROM users')).rejects.toThrow('Database is not open');
  });

  test('should get database status', async () => {
    // Act
    await db.open();
    const status = await db.getStatus();

    // Assert
    expect(status.isOpen).toBe(true);
  });

  test('should delete database', async () => {
    // Arrange
    await db.open();

    // Act
    await db.delete();

    // Assert
    expect(db.isDatabaseOpen()).toBe(false);
  });
});

describe('DatabaseService - Query Execution', () => {
  let db: DatabaseService;

  beforeEach(async () => {
    jest.clearAllMocks();
    DatabaseService.resetInstance();
    db = getDatabaseService();
    await db.open();
  });

  afterEach(async () => {
    await db.close();
  });

  test('should execute SELECT query', async () => {
    // Act
    const result = await db.execute('SELECT * FROM users');

    // Assert - query executes without error
    expect(result).toBeDefined();
  });

  test('should execute INSERT query with parameters', async () => {
    // Act
    const result = await db.execute(
      'INSERT INTO users (driver_id, email, name) VALUES (?, ?, ?)',
      ['uuid-123', 'test@example.com', 'Test User']
    );

    // Assert
    expect(result).toBeDefined();
    expect(result.insertId).toBeDefined();
  });

  test('should execute UPDATE query', async () => {
    // Act
    const result = await db.execute('UPDATE users SET name = ? WHERE id = ?', ['Updated Name', 1]);

    // Assert
    expect(result).toBeDefined();
  });

  test('should execute DELETE query', async () => {
    // Act
    const result = await db.execute('DELETE FROM users WHERE id = ?', [1]);

    // Assert
    expect(result).toBeDefined();
  });
});

describe('DatabaseService - Transaction Execution', () => {
  let db: DatabaseService;

  beforeEach(async () => {
    jest.clearAllMocks();
    DatabaseService.resetInstance();
    db = getDatabaseService();
    await db.open();
  });

  afterEach(async () => {
    await db.close();
  });

  test('should execute multiple statements in a transaction', async () => {
    // Act
    const statements = [
      { sql: 'INSERT INTO users (driver_id, email, name) VALUES (?, ?, ?)', params: ['1', 'a@b.com', 'User 1'] },
      { sql: 'INSERT INTO users (driver_id, email, name) VALUES (?, ?, ?)', params: ['2', 'c@d.com', 'User 2'] },
    ];
    const results = await db.executeInTransaction(statements);

    // Assert
    expect(results).toHaveLength(2);
  });

  test('should rollback transaction on error', async () => {
    // Arrange - use "INVALID SQL" which the mock recognizes as invalid
    const statements = [
      { sql: 'INSERT INTO users (driver_id, email, name) VALUES (?, ?, ?)', params: ['1', 'a@b.com', 'User 1'] },
      { sql: 'INVALID SQL', params: [] },
    ];

    // Act & Assert
    await expect(db.executeInTransaction(statements)).rejects.toThrow();
  });
});
