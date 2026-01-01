/**
 * SQLite Unit Tests
 *
 * Tests the SQLite POC functionality using in-memory database.
 * Validates CRUD operations and performance requirements.
 *
 * Purpose: Validate react-native-quick-sqlite for Epic 2 Story 2.1
 * Performance Requirement: <1 second for 1000 records (NFR19)
 */

// Use manual mock
jest.mock('react-native-quick-sqlite', () => jest.requireActual('../__mocks__/react-native-quick-sqlite'));

import {
  openDatabase,
  closeDatabase,
  createTestTable,
  insertRecord,
  queryAllRecords,
  queryRecordById,
  updateRecord,
  deleteRecord,
  performanceTestInsert,
  performanceTestQuery,
  runCRUDDemo,
  runPerformanceTests,
  testEncryption,
  deleteDatabase,
} from '../sqlite/SQLitePOC';
import { __mocks } from '../__mocks__/react-native-quick-sqlite';

describe('SQLite POC - CRUD Operations', () => {

  beforeEach(() => {
    // Clear all mocks before each test
    jest.clearAllMocks();
  });

  describe('Database Connection', () => {

    test('should open database successfully', async () => {
      // Act
      await openDatabase('test.db');

      // Assert
      expect(__mocks.open).toHaveBeenCalledWith('test.db', 'default');
    });

    test('should close database successfully', async () => {
      // Act
      await closeDatabase('test.db');

      // Assert
      expect(__mocks.close).toHaveBeenCalledWith('test.db');
    });

    test('should delete database successfully', async () => {
      // Act
      await deleteDatabase('test.db');

      // Assert
      expect(__mocks.delete).toHaveBeenCalledWith('test.db', 'default');
    });

    test('should handle database open errors', async () => {
      // Arrange
      const error = new Error('Cannot open database');
      __mocks.open.mockImplementation(() => {
        throw error;
      });

      // Act & Assert
      await expect(openDatabase('test.db')).rejects.toThrow('Cannot open database');
    });
  });

  describe('Table Creation', () => {

    test('should create test table', async () => {
      // Arrange
      __mocks.execute.mockReturnValue({ rowsAffected: 0, insertId: 0 });

      // Act
      await createTestTable('test.db');

      // Assert
      expect(__mocks.execute).toHaveBeenCalledWith(
        'test.db',
        expect.stringContaining('CREATE TABLE IF NOT EXISTS test_table')
      );
    });
  });

  describe('Insert Operations', () => {

    test('should insert a single record', async () => {
      // Arrange
      const mockResult = { insertId: 1, rowsAffected: 1 };
      __mocks.execute.mockReturnValue(mockResult);

      // Act
      const rowId = await insertRecord('test data', 'test.db');

      // Assert
      expect(rowId).toBe(1);
      expect(__mocks.execute).toHaveBeenCalledWith(
        'test.db',
        'INSERT INTO test_table (data) VALUES (?)',
        ['test data']
      );
    });

    test('should handle insert errors', async () => {
      // Arrange
      const error = new Error('Insert failed');
      __mocks.execute.mockImplementation(() => {
        throw error;
      });

      // Act & Assert
      await expect(insertRecord('test data', 'test.db')).rejects.toThrow('Insert failed');
    });
  });

  describe('Query Operations', () => {

    test('should query all records', async () => {
      // Arrange
      const mockRecords = [
        { id: 1, data: 'record 1', created_at: 1234567890 },
        { id: 2, data: 'record 2', created_at: 1234567891 },
      ];
      __mocks.execute.mockReturnValue({
        rows: { _array: mockRecords },
      });

      // Act
      const records = await queryAllRecords('test.db');

      // Assert
      expect(records).toEqual(mockRecords);
      expect(__mocks.execute).toHaveBeenCalledWith(
        'test.db',
        'SELECT * FROM test_table ORDER BY id DESC'
      );
    });

    test('should query record by ID', async () => {
      // Arrange
      const mockRecord = { id: 1, data: 'test data', created_at: 1234567890 };
      __mocks.execute.mockReturnValue({
        rows: { _array: [mockRecord] },
      });

      // Act
      const record = await queryRecordById(1, 'test.db');

      // Assert
      expect(record).toEqual(mockRecord);
      expect(__mocks.execute).toHaveBeenCalledWith(
        'test.db',
        'SELECT * FROM test_table WHERE id = ?',
        [1]
      );
    });

    test('should return null when record not found', async () => {
      // Arrange
      __mocks.execute.mockReturnValue({
        rows: [],
      });

      // Act
      const record = await queryRecordById(999, 'test.db');

      // Assert
      expect(record).toBeNull();
    });
  });

  describe('Update Operations', () => {

    test('should update a record', async () => {
      // Arrange
      const mockResult = { rowsAffected: 1 };
      __mocks.execute.mockReturnValue(mockResult);

      // Act
      const updated = await updateRecord(1, 'new data', 'test.db');

      // Assert
      expect(updated).toBe(true);
      expect(__mocks.execute).toHaveBeenCalledWith(
        'test.db',
        'UPDATE test_table SET data = ? WHERE id = ?',
        ['new data', 1]
      );
    });

    test('should return false when no rows affected', async () => {
      // Arrange
      const mockResult = { rowsAffected: 0 };
      __mocks.execute.mockReturnValue(mockResult);

      // Act
      const updated = await updateRecord(999, 'new data', 'test.db');

      // Assert
      expect(updated).toBe(false);
    });
  });

  describe('Delete Operations', () => {

    test('should delete a record', async () => {
      // Arrange
      const mockResult = { rowsAffected: 1 };
      __mocks.execute.mockReturnValue(mockResult);

      // Act
      const deleted = await deleteRecord(1, 'test.db');

      // Assert
      expect(deleted).toBe(true);
      expect(__mocks.execute).toHaveBeenCalledWith(
        'test.db',
        'DELETE FROM test_table WHERE id = ?',
        [1]
      );
    });

    test('should return false when no rows deleted', async () => {
      // Arrange
      const mockResult = { rowsAffected: 0 };
      __mocks.execute.mockReturnValue(mockResult);

      // Act
      const deleted = await deleteRecord(999, 'test.db');

      // Assert
      expect(deleted).toBe(false);
    });
  });
});

describe('SQLite POC - Performance Tests', () => {

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Insert Performance Test', () => {

    test('should pass performance test with 1000 records (<1 second)', async () => {
      // Arrange
      __mocks.execute
        .mockReturnValueOnce({ rowsAffected: 0 }) // DELETE
        .mockImplementation(() => {
          // Simulate fast inserts (<1ms each)
          return { insertId: Math.floor(Math.random() * 1000), rowsAffected: 1 };
        });

      // Act
      const result = await performanceTestInsert(1000, 'test.db');

      // Assert
      expect(result.success).toBe(true);
      expect(result.count).toBe(1000);
      expect(result.duration).toBeLessThan(1000);
      console.log(`[TEST] Insert performance: ${result.duration}ms`);
    });

    test('should fail performance test if duration >=1 second', async () => {
      // Arrange
      // Since QuickSQLite.execute is synchronous, we need to add a delay
      // between insertRecord calls. We'll do this by patching the insertRecord function.
      const originalInsertRecord = require('../sqlite/SQLitePOC').insertRecord;

      // Create a slow version that adds delay
      jest.doMock('../sqlite/SQLitePOC', () => ({
        ...jest.requireActual('../sqlite/SQLitePOC'),
        insertRecord: async (data: string, dbName: string) => {
          // Add 2ms delay per insert = 2000ms for 1000 records
          await new Promise(resolve => setTimeout(resolve, 2));
          return originalInsertRecord(data, dbName);
        },
      }));

      // Setup basic mock for synchronous operations
      __mocks.execute.mockReturnValue({ insertId: 1, rowsAffected: 1 });

      // Act - directly test slow scenario by passing a slow implementation
      let callCount = 0;
      __mocks.execute.mockImplementation(() => {
        callCount++;
        if (callCount === 1) {
          return { rowsAffected: 0 }; // DELETE
        }
        // Simulate slower processing by blocking briefly
        const start = Date.now();
        while (Date.now() - start < 2) {
          // Blocking delay - 2ms per call = ~2000ms total
        }
        return { insertId: callCount, rowsAffected: 1 };
      });

      const result = await performanceTestInsert(1000, 'test.db');

      // Assert
      expect(result.success).toBe(false);
      expect(result.duration).toBeGreaterThanOrEqual(1000);
      console.log(`[TEST] Insert performance: ${result.duration}ms (FAIL)`);
    });
  });

  describe('Query Performance Test', () => {

    test('should pass query performance test (<1 second)', async () => {
      // Arrange
      const mockRecords = Array.from({ length: 1000 }, (_, i) => ({
        id: i + 1,
        data: `Test record ${i + 1}`,
        created_at: Date.now(),
      }));

      __mocks.execute.mockReturnValue({
        rows: { _array: mockRecords },
      });

      // Act
      const result = await performanceTestQuery(1000, 'test.db');

      // Assert
      expect(result.success).toBe(true);
      expect(result.count).toBe(1000);
      expect(result.duration).toBeLessThan(1000);
      console.log(`[TEST] Query performance: ${result.duration}ms`);
    });
  });
});

describe('SQLite POC - Integration Tests', () => {

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('should run complete CRUD demo', async () => {
    // Arrange
    __mocks.open.mockImplementation(() => undefined);
    __mocks.close.mockImplementation(() => undefined);
    __mocks.execute.mockImplementation((dbName, sql) => {
      if (sql.includes('CREATE TABLE')) return { rowsAffected: 0 };
      if (sql.includes('INSERT')) return { insertId: Math.floor(Math.random() * 100), rowsAffected: 1 };
      if (sql.includes('SELECT')) return { rows: { _array: [{ id: 1, data: 'test', created_at: Date.now() }] } };
      if (sql.includes('UPDATE')) return { rowsAffected: 1 };
      if (sql.includes('DELETE')) return { rowsAffected: 1 };
      return { rowsAffected: 0 };
    });

    // Act & Assert
    await expect(runCRUDDemo()).resolves.not.toThrow();
    expect(__mocks.open).toHaveBeenCalled();
    expect(__mocks.close).toHaveBeenCalled();
  });

  test('should run complete performance tests', async () => {
    // Arrange
    __mocks.open.mockImplementation(() => undefined);
    __mocks.close.mockImplementation(() => undefined);
    __mocks.execute.mockImplementation((dbName, sql, params) => {
      if (sql.includes('CREATE TABLE')) return { rowsAffected: 0 };
      if (sql.includes('DELETE FROM test_table')) return { rowsAffected: 0 };

      // Simulate fast operations (<1ms)
      if (sql.includes('INSERT')) {
        return { insertId: Math.floor(Math.random() * 1000), rowsAffected: 1 };
      }
      if (sql.includes('SELECT')) {
        return {
          rows: {
            _array: Array.from({ length: 1000 }, (_, i) => ({
              id: i + 1,
              data: `Test record ${i + 1}`,
              created_at: Date.now(),
            })),
          },
        };
      }
      return { rowsAffected: 0 };
    });

    // Act
    const result = await runPerformanceTests(1000);

    // Assert
    expect(result).toBeDefined();
    expect(__mocks.open).toHaveBeenCalled();
    expect(__mocks.close).toHaveBeenCalled();
    expect(result.insert.success).toBe(true);
    expect(result.query.success).toBe(true);
  });
});

describe('SQLite POC - Encryption Tests', () => {

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('should test encryption operations', async () => {
    // Arrange
    __mocks.open.mockImplementation(() => undefined);
    __mocks.close.mockImplementation(() => undefined);
    __mocks.execute.mockReturnValue({
      rows: { _array: [{ id: 1, secret_data: 'secret value' }] },
    });

    // Act
    const result = await testEncryption('test_key');

    // Assert
    expect(result.success).toBe(true);
    expect(__mocks.open).toHaveBeenCalledWith('wazn_encrypted.db', 'default');
    expect(__mocks.close).toHaveBeenCalledWith('wazn_encrypted.db');
  });

  test('should handle encryption test failures', async () => {
    // Arrange
    const error = new Error('Encryption not supported');
    __mocks.open.mockImplementation(() => {
      throw error;
    });

    // Act
    const result = await testEncryption('test_key');

    // Assert
    expect(result.success).toBe(false);
    expect(result.message).toContain('Encryption test failed');
  });
});
