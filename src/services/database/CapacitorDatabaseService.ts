/**
 * Capacitor Database Service
 *
 * SQLite database service using @capacitor-community/sqlite.
 * Provides async API compatible with Capacitor's cross-platform architecture.
 *
 * @reference Story 0.4: Database Service Migration
 * @reference @capacitor-community/sqlite documentation
 */

import { CapacitorSQLite, SQLiteConnection } from '@capacitor-community/sqlite';
import type {
  QueryResult,
  DatabaseConfig,
  DatabaseStatus,
} from './types';

/**
 * Default database configuration
 */
const DEFAULT_CONFIG: DatabaseConfig = {
  name: 'wazn_driver',
  location: 'default',
  enableForeignKeys: true,
};

/**
 * Capacitor Database Service Singleton
 *
 * Provides centralized database operations using @capacitor-community/sqlite.
 * All SQL operations are asynchronous.
 *
 * Key differences from react-native-quick-sqlite:
 * - All methods are async and return Promises
 * - Uses explicit connection management
 * - Different result format (normalized to QueryResult)
 */
class CapacitorDatabaseService {
  private config: DatabaseConfig;
  private isOpened: boolean = false;
  private sqlite: SQLiteConnection | null = null;
  private db: any; // SQLiteDBConnection

  private constructor(config: DatabaseConfig = DEFAULT_CONFIG) {
    this.config = config;
  }

  /**
   * Get the singleton instance
   */
  private static instance: CapacitorDatabaseService | null = null;

  public static getInstance(config?: DatabaseConfig): CapacitorDatabaseService {
    if (!CapacitorDatabaseService.instance) {
      CapacitorDatabaseService.instance = new CapacitorDatabaseService(config);
    }
    return CapacitorDatabaseService.instance;
  }

  /**
   * Reset the singleton instance (useful for testing)
   */
  public static resetInstance(): void {
    CapacitorDatabaseService.instance = null;
  }

  /**
   * Initialize the SQLite connection
   * Must be called before any database operations
   */
  private async ensureConnection(): Promise<void> {
    if (this.sqlite && this.db) {
      return;
    }

    this.sqlite = new SQLiteConnection(CapacitorSQLite);

    // Check if connection already exists
    const ret = await this.sqlite.checkConnectionsConsistency();
    const isConn = (await this.sqlite.isConnection(this.config.name, false)).result;

    if (ret.result && isConn) {
      // Retrieve existing connection
      this.db = await this.sqlite.retrieveConnection(this.config.name, false);
    } else {
      // Create new connection
      this.db = await this.sqlite.createConnection(
        this.config.name,
        false,
        'no-encryption',
        1, // version
        false // readonly
      );
    }
  }

  /**
   * Open the database
   *
   * @throws Error if database cannot be opened
   */
  public async open(): Promise<void> {
    if (this.isOpened) {
      console.log('[CapacitorDatabaseService] Database already opened');
      return;
    }

    try {
      console.log(`[CapacitorDatabaseService] Opening database: ${this.config.name}`);
      await this.ensureConnection();
      await this.db.open();

      // Enable foreign keys if configured
      if (this.config.enableForeignKeys) {
        await this.db.execute('PRAGMA foreign_keys = ON');
      }

      this.isOpened = true;
      console.log('[CapacitorDatabaseService] Database opened successfully');
    } catch (error) {
      console.error('[CapacitorDatabaseService] Error opening database:', error);
      throw new Error(
        `Failed to open database: ${error instanceof Error ? error.message : String(error)}`
      );
    }
  }

  /**
   * Close the database
   *
   * @throws Error if database cannot be closed
   */
  public async close(): Promise<void> {
    if (!this.isOpened) {
      console.log('[CapacitorDatabaseService] Database not opened');
      return;
    }

    try {
      console.log(`[CapacitorDatabaseService] Closing database: ${this.config.name}`);
      await this.db.close();
      this.isOpened = false;
      console.log('[CapacitorDatabaseService] Database closed successfully');
    } catch (error) {
      console.error('[CapacitorDatabaseService] Error closing database:', error);
      throw new Error(
        `Failed to close database: ${error instanceof Error ? error.message : String(error)}`
      );
    }
  }

  /**
   * Execute a SQL query
   *
   * @param sql - SQL query with optional ? placeholders
   * @param params - Query parameters for placeholders
   * @returns Query result with rows, insertId, and rowsAffected
   * @throws Error if query execution fails
   */
  public async execute<T = any>(sql: string, params: any[] = []): Promise<QueryResult<T>> {
    this.ensureOpen();

    try {
      const resultSet = await this.db.query(sql, params);

      // Normalize Capacitor result format to QueryResult
      return {
        rows: { _array: resultSet.values || [] },
        insertId: resultSet.changes?.lastId || 0,
        rowsAffected: resultSet.changes?.changes || 0,
      } as QueryResult<T>;
    } catch (error) {
      console.error('[CapacitorDatabaseService] Error executing query:', {
        sql,
        params,
        error,
      });
      throw new Error(
        `Query execution failed: ${error instanceof Error ? error.message : String(error)}`
      );
    }
  }

  /**
   * Execute multiple SQL statements in a transaction
   *
   * @param statements - Array of SQL statements with optional params
   * @returns Array of query results
   * @throws Error if transaction fails at any point (including commit)
   */
  public async executeInTransaction(
    statements: Array<{ sql: string; params?: any[] }>
  ): Promise<QueryResult[]> {
    this.ensureOpen();

    try {
      const results: QueryResult[] = [];

      // Start transaction
      await this.db.execute('BEGIN TRANSACTION');

      try {
        // Execute all statements
        for (const statement of statements) {
          const resultSet = await this.db.query(
            statement.sql,
            statement.params || []
          );

          // Normalize result to our QueryResult type
          results.push({
            rows: { _array: resultSet.values || [] },
            insertId: resultSet.changes?.lastId || 0,
            rowsAffected: resultSet.changes?.changes || 0,
          } as QueryResult);
        }

        // Commit transaction
        await this.db.execute('COMMIT');
        return results;
      } catch (error) {
        // Statement execution failed - rollback
        try {
          await this.db.execute('ROLLBACK');
        } catch (rollbackError) {
          console.error('[CapacitorDatabaseService] Error rolling back transaction:', rollbackError);
        }
        throw error;
      }
    } catch (error) {
      console.error('[CapacitorDatabaseService] Error executing transaction:', error);
      throw new Error(
        `Transaction failed: ${error instanceof Error ? error.message : String(error)}`
      );
    }
  }

  /**
   * Get database status information
   *
   * @returns Database status including open state and version
   */
  public async getStatus(): Promise<DatabaseStatus> {
    const status: DatabaseStatus = {
      isOpen: this.isOpened,
      version: 0,
    };

    if (this.isOpened) {
      try {
        const result = await this.execute<{ user_version: number }>(
          'PRAGMA user_version'
        );
        status.version = result.rows?._array?.[0]?.user_version || 0;
      } catch (error) {
        console.error('[CapacitorDatabaseService] Error getting user_version:', error);
      }
    }

    return status;
  }

  /**
   * Get the database name
   */
  public getDatabaseName(): string {
    return this.config.name;
  }

  /**
   * Check if database is open
   */
  public isDatabaseOpen(): boolean {
    return this.isOpened;
  }

  /**
   * Delete the database (useful for testing/reset)
   *
   * @throws Error if database cannot be deleted
   */
  public async delete(): Promise<void> {
    try {
      console.log(`[CapacitorDatabaseService] Deleting database: ${this.config.name}`);

      // Close if open
      if (this.isOpened) {
        await this.close();
      }

      // Delete database connection
      if (this.sqlite) {
        await this.sqlite.closeConnection(this.config.name, false);
      }

      console.log('[CapacitorDatabaseService] Database deleted successfully');
    } catch (error) {
      console.error('[CapacitorDatabaseService] Error deleting database:', error);
      throw new Error(
        `Failed to delete database: ${error instanceof Error ? error.message : String(error)}`
      );
    }
  }

  /**
   * Ensure database is open before executing queries
   * @throws Error if database is not open
   */
  private ensureOpen(): void {
    if (!this.isOpened) {
      throw new Error('Database is not open. Call open() first.');
    }
  }

  /**
   * Execute a raw SQL command that doesn't return data (like PRAGMA statements)
   *
   * @param sql - SQL command
   * @param params - Command parameters
   */
  public async executeRaw(sql: string, params: any[] = []): Promise<void> {
    this.ensureOpen();
    await this.db.execute(sql, params);
  }
}

/**
 * Export the singleton instance getter
 * Use this to access the database service throughout the app
 */
export const getCapacitorDatabaseService = (): CapacitorDatabaseService => {
  return CapacitorDatabaseService.getInstance();
};

/**
 * Export the class for testing purposes
 */
export { CapacitorDatabaseService };

/**
 * Default database service instance
 */
export default CapacitorDatabaseService;
