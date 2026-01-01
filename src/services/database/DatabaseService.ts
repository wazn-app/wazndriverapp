/**
 * Database Service
 *
 * Main database service providing singleton access to SQLite via @capacitor-community/sqlite.
 * Manages database open/close lifecycle and provides basic query execution.
 *
 * Migrated from react-native-quick-sqlite to @capacitor-community/sqlite in Story 0.4.
 * All methods are now async.
 *
 * @reference Story 0.4: Database Service Migration
 * @reference Story 2.1: SQLite Database Schema - Task 1
 * @reference @capacitor-community/sqlite API documentation
 */

import { CapacitorDatabaseService } from './CapacitorDatabaseService';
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
 * Database Service Singleton
 *
 * Provides centralized database operations using @capacitor-community/sqlite.
 * All SQL operations are asynchronous (changed from sync in react-native-quick-sqlite).
 *
 * **BREAKING CHANGE:** All methods are now async and return Promises.
 * Callers must use await/async when calling database methods.
 */
class DatabaseService {
  private config: DatabaseConfig;
  private isOpened: boolean = false;
  private capacitorService: CapacitorDatabaseService;

  private constructor(config: DatabaseConfig = DEFAULT_CONFIG) {
    this.config = config;
    this.capacitorService = CapacitorDatabaseService.getInstance(config);
  }

  /**
   * Get the singleton instance
   */
  private static instance: DatabaseService | null = null;

  public static getInstance(config?: DatabaseConfig): DatabaseService {
    if (!DatabaseService.instance) {
      DatabaseService.instance = new DatabaseService(config);
    }
    return DatabaseService.instance;
  }

  /**
   * Reset the singleton instance (useful for testing)
   */
  public static resetInstance(): void {
    DatabaseService.instance = null;
    CapacitorDatabaseService.resetInstance();
  }

  /**
   * Open the database
   *
   * **ASYNC:** This method is now async. Use await when calling.
   *
   * Enables foreign keys if configured.
   *
   * @throws Error if database cannot be opened
   */
  public async open(): Promise<void> {
    if (this.isOpened) {
      console.log('[DatabaseService] Database already opened');
      return;
    }

    try {
      console.log(`[DatabaseService] Opening database: ${this.config.name}`);
      await this.capacitorService.open();
      this.isOpened = true;
      console.log('[DatabaseService] Database opened successfully');
    } catch (error) {
      console.error('[DatabaseService] Error opening database:', error);
      throw new Error(
        `Failed to open database: ${error instanceof Error ? error.message : String(error)}`
      );
    }
  }

  /**
   * Close the database
   *
   * **ASYNC:** This method is now async. Use await when calling.
   *
   * @throws Error if database cannot be closed
   */
  public async close(): Promise<void> {
    if (!this.isOpened) {
      console.log('[DatabaseService] Database not opened');
      return;
    }

    try {
      console.log(`[DatabaseService] Closing database: ${this.config.name}`);
      await this.capacitorService.close();
      this.isOpened = false;
      console.log('[DatabaseService] Database closed successfully');
    } catch (error) {
      console.error('[DatabaseService] Error closing database:', error);
      throw new Error(
        `Failed to close database: ${error instanceof Error ? error.message : String(error)}`
      );
    }
  }

  /**
   * Execute a SQL query
   *
   * **ASYNC:** This method is now async. Use await when calling.
   *
   * @param sql - SQL query with optional ? placeholders
   * @param params - Query parameters for placeholders
   * @returns Query result with rows, insertId, and rowsAffected
   * @throws Error if query execution fails
   */
  public async execute<T = any>(sql: string, params: any[] = []): Promise<QueryResult<T>> {
    this.ensureOpen();
    return this.capacitorService.execute<T>(sql, params);
  }

  /**
   * Execute multiple SQL statements in a transaction
   *
   * **ASYNC:** This method is now async. Use await when calling.
   *
   * @param statements - Array of SQL statements with optional params
   * @returns Array of query results
   * @throws Error if transaction fails at any point (including commit)
   */
  public async executeInTransaction(
    statements: Array<{ sql: string; params?: any[] }>
  ): Promise<QueryResult[]> {
    this.ensureOpen();
    return this.capacitorService.executeInTransaction(statements);
  }

  /**
   * Get database status information
   *
   * **ASYNC:** This method is now async. Use await when calling.
   *
   * @returns Database status including open state and version
   */
  public async getStatus(): Promise<DatabaseStatus> {
    return this.capacitorService.getStatus();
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
   * **ASYNC:** This method is now async. Use await when calling.
   *
   * @throws Error if database cannot be deleted
   */
  public async delete(): Promise<void> {
    try {
      console.log(`[DatabaseService] Deleting database: ${this.config.name}`);

      // Close if open
      if (this.isOpened) {
        await this.close();
      }

      // Delete via Capacitor service
      await this.capacitorService.delete();

      console.log('[DatabaseService] Database deleted successfully');
    } catch (error) {
      console.error('[DatabaseService] Error deleting database:', error);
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
   * Execute a raw SQL command that doesn't return data
   *
   * **ASYNC:** This method is now async. Use await when calling.
   *
   * @param sql - SQL command
   * @param params - Command parameters
   */
  public async executeRaw(sql: string, params: any[] = []): Promise<void> {
    this.ensureOpen();
    await this.capacitorService.executeRaw(sql, params);
  }
}

/**
 * Export the singleton instance getter
 * Use this to access the database service throughout the app
 */
export const getDatabaseService = (): DatabaseService => {
  return DatabaseService.getInstance();
};

/**
 * Export the class for testing purposes
 */
export { DatabaseService };

/**
 * Default database service instance
 */
export default DatabaseService;
