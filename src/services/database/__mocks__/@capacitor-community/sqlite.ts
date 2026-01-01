/**
 * Mock for @capacitor-community/sqlite
 *
 * Provides a mock implementation for testing database operations.
 * Replaces the old react-native-quick-sqlite mock after Story 0.4 migration.
 *
 * @reference Story 0.4: Database Service Migration - T12
 */

import { jest } from '@jest/globals';

/**
 * Mock database connection state
 */
interface MockConnection {
  isOpen: boolean;
  name: string;
  data: Record<string, any[]>;
  version: number;
}

const mockConnections = new Map<string, MockConnection>();

/**
 * Create a mock result set
 */
export const createMockResultSet = (values: any[] = [], changes?: { lastId: number; changes: number }) => ({
  values,
  changes: changes || { lastId: Math.floor(Math.random() * 10000), changes: values.length },
});

/**
 * Mock SQLiteDBConnection
 */
export const mockSQLiteDBConnection = {
  open: jest.fn(async () => {
    // Mock open - sets connection to open state
    return Promise.resolve();
  }),

  close: jest.fn(async () => {
    // Mock close
    return Promise.resolve();
  }),

  query: jest.fn(async (sql: string, params?: any[]) => {
    // Parse basic SQL for mock responses
    if (sql.trim().toUpperCase().startsWith('SELECT')) {
      // Return empty array for SELECT
      return createMockResultSet([]);
    }
    if (sql.trim().toUpperCase().startsWith('INSERT')) {
      return createMockResultSet([], { lastId: 1, changes: 1 });
    }
    if (sql.trim().toUpperCase().startsWith('UPDATE')) {
      return createMockResultSet([], { lastId: 0, changes: 1 });
    }
    if (sql.trim().toUpperCase().startsWith('DELETE')) {
      return createMockResultSet([], { lastId: 0, changes: 1 });
    }
    return createMockResultSet();
  }),

  execute: jest.fn(async (sql: string, params?: any[]) => {
    // For execute (no return value expected)
    return Promise.resolve();
  }),

  executeSet: jest.fn(async (statements: Array<{ sql: string; values?: any[] }>) => {
    // For batch execution
    return createMockResultSet();
  }),
};

/**
 * Mock SQLiteConnection class
 */
export const mockSQLiteConnection = jest.fn().mockImplementation(() => ({
  checkConnectionsConsistency: jest.fn(async () => ({ result: true })),

  isConnection: jest.fn(async () => ({ result: false })),

  createConnection: jest.fn(async (
    dbName: string,
    _readonly: boolean,
    mode: string,
    _version: number,
    _readonly2: boolean,
    _password?: string
  ) => {
    // Store connection mock
    mockConnections.set(dbName, {
      isOpen: false,
      name: dbName,
      data: {},
      version: 1,
    });

    // Update isConnection to return true for this DB
    mockSQLiteConnection.isConnection = jest.fn(async (name: string) => ({
      result: name === dbName,
    }));

    return mockSQLiteDBConnection;
  }),

  closeConnection: jest.fn(async (dbName: string) => {
    mockConnections.delete(dbName);
    return Promise.resolve();
  }),

  retrieveConnection: jest.fn(async (dbName: string) => {
    if (mockConnections.has(dbName)) {
      return mockSQLiteDBConnection;
    }
    throw new Error(`Connection ${dbName} not found`);
  }),

  initWebStore: jest.fn(async () => {
    return Promise.resolve();
  }),

  saveToLocalDisk: jest.fn(async () => {
    return Promise.resolve();
  }),

  getFromLocalDisk: jest.fn(async (query: string) => {
    return Promise.resolve(undefined);
  }),

  isJsonValid: jest.fn(async () => {
    return Promise.resolve({ result: true });
  }),

  importFromJson: jest.fn(async () => {
    return Promise.resolve({ changes: 0 });
  }),

  exportToJson: jest.fn(async () => {
    return Promise.resolve({ export: '[]' });
  }),

  deleteDatabase: jest.fn(async (dbName: string) => {
    mockConnections.delete(dbName);
    return Promise.resolve();
  }),
}));

/**
 * Mock CapacitorSQLite plugin
 */
export const CapacitorSQLite = {
  echo: jest.fn(async () => ({ value: 'Mock echo from CapacitorSQLite' })),

  createConnection: jest.fn(async (...args: any[]) => {
    return mockSQLiteConnection().createConnection(...args);
  }),

  closeConnection: jest.fn(async (...args: any[]) => {
    return mockSQLiteConnection().closeConnection(...args);
  }),
};

/**
 * Helper to reset all mocks
 */
export const resetSqliteMocks = () => {
  mockConnections.clear();
  mockSQLiteDBConnection.query.mockClear();
  mockSQLiteDBConnection.execute.mockClear();
  mockSQLiteDBConnection.open.mockClear();
  mockSQLiteDBConnection.close.mockClear();
  mockSQLiteConnection.mockClear();
};

/**
 * Helper to set up mock data for a table
 */
export const setMockTableData = (tableName: string, data: any[]) => {
  const connection = mockConnections.get('wazn_driver');
  if (connection) {
    connection.data[tableName] = data;
  }
};

/**
 * Helper to get mock data from a table
 */
export const getMockTableData = (tableName: string) => {
  const connection = mockConnections.get('wazn_driver');
  return connection?.data[tableName] || [];
};

/**
 * Export default mock
 */
export default {
  CapacitorSQLite,
  SQLiteConnection: mockSQLiteConnection,
};

/**
 * Export __mocks property for Jest requireActual compatibility
 */
export const __mocks = {
  CapacitorSQLite,
  SQLiteConnection: mockSQLiteConnection,
};

// Make module path available for jest.mock() detection
(module.exports as any).__mocks = __mocks;
