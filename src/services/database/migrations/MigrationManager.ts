/**
 * Migration Manager
 *
 * Manages database schema versioning and executes migrations incrementally.
 * Provides transaction-based rollback on failure and logging.
 *
 * **ASYNC MIGRATION:** All methods are now async (Story 0.4).
 * Callers must use await/async when calling migration manager methods.
 *
 * @reference Story 2.1: SQLite Database Schema - Task 3
 * @reference Story 0.4: Database Service Migration
 */

import type { Migration } from '../types';
import { getDatabaseService } from '../DatabaseService';
import { getPendingMigrations, getLatestVersion } from './index';

/**
 * Migration result
 */
export interface MigrationResult {
  success: boolean;
  version: number;
  message: string;
  executedMigrations: number;
  error?: string;
}

/**
 * Migration Manager class
 *
 * Handles:
 * - Version tracking via PRAGMA user_version
 * - Incremental migration execution (only unexecuted migrations)
 * - Transaction-based rollback on failure
 * - Logging of all migration operations
 *
 * **BREAKING CHANGE:** All methods are now async and return Promises.
 * Callers must use await/async when calling migration manager methods.
 */
export class MigrationManager {
  private db = getDatabaseService();

  /**
   * Get current database schema version
   *
   * **ASYNC:** This method is now async. Use await when calling.
   */
  public async getCurrentVersion(): Promise<number> {
    const result = await this.db.execute<{ user_version: number }>(
      'PRAGMA user_version'
    );
    return result.rows?._array?.[0]?.user_version || 0;
  }

  /**
   * Check if migrations are needed
   *
   * **ASYNC:** This method is now async. Use await when calling.
   */
  public async needsMigration(): Promise<boolean> {
    const currentVersion = await this.getCurrentVersion();
    const latestVersion = getLatestVersion();
    return currentVersion < latestVersion;
  }

  /**
   * Get pending migrations count
   *
   * **ASYNC:** This method is now async. Use await when calling.
   */
  public async getPendingCount(): Promise<number> {
    const currentVersion = await this.getCurrentVersion();
    return getPendingMigrations(currentVersion).length;
  }

  /**
   * Run all pending migrations
   *
   * **ASYNC:** This method is now async. Use await when calling.
   *
   * Executes migrations incrementally from current version to latest.
   * Uses transactions for each migration with rollback on failure.
   *
   * @returns Migration result with success status and details
   */
  public async migrate(): Promise<MigrationResult> {
    const currentVersion = await this.getCurrentVersion();
    const pending = getPendingMigrations(currentVersion);

    if (pending.length === 0) {
      console.log('[MigrationManager] Database is up to date');
      return {
        success: true,
        version: currentVersion,
        message: 'Database is up to date',
        executedMigrations: 0,
      };
    }

    console.log(
      `[MigrationManager] Starting migration: v${currentVersion} -> v${getLatestVersion()}`
    );
    console.log(`[MigrationManager] Pending migrations: ${pending.length}`);

    let executedCount = 0;

    try {
      for (const migration of pending) {
        const success = await this.executeMigration(migration);
        if (!success) {
          return {
            success: false,
            version: currentVersion,
            message: `Migration failed at version ${migration.version}`,
            executedMigrations: executedCount,
            error: `Migration ${migration.version} (${migration.name}) failed`,
          };
        }
        executedCount++;
      }

      const finalVersion = await this.getCurrentVersion();
      console.log(`[MigrationManager] Migration complete: v${finalVersion}`);

      return {
        success: true,
        version: finalVersion,
        message: `Successfully migrated ${executedCount} migration(s)`,
        executedMigrations: executedCount,
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      console.error('[MigrationManager] Migration error:', errorMessage);

      return {
        success: false,
        version: currentVersion,
        message: 'Migration failed with error',
        executedMigrations: executedCount,
        error: errorMessage,
      };
    }
  }

  /**
   * Execute a single migration within a transaction
   *
   * **ASYNC:** This method is now async. Use await when calling.
   *
   * @param migration - Migration to execute
   * @returns true if successful, false otherwise
   */
  private async executeMigration(migration: Migration): Promise<boolean> {
    console.log(`[MigrationManager] Executing: v${migration.version} (${migration.name})`);

    try {
      // Start transaction
      await this.db.execute('BEGIN TRANSACTION', []);

      // Execute migration SQL
      const statements = this.parseSqlStatements(migration.up);
      for (const statement of statements) {
        if (statement.trim()) {
          await this.db.execute(statement, []);
        }
      }

      // Update user_version
      await this.db.execute(`PRAGMA user_version = ${migration.version}`, []);

      // Commit transaction
      await this.db.execute('COMMIT', []);

      console.log(`[MigrationManager] ✅ v${migration.version} (${migration.name}) applied`);
      return true;
    } catch (error) {
      // Rollback on error
      try {
        await this.db.execute('ROLLBACK', []);
        console.error(`[MigrationManager] Rolled back: v${migration.version}`);
      } catch (rollbackError) {
        console.error('[MigrationManager] Error rolling back:', rollbackError);
      }

      const errorMessage = error instanceof Error ? error.message : String(error);
      console.error(`[MigrationManager] ❌ v${migration.version} failed:`, errorMessage);
      return false;
    }
  }

  /**
   * Rollback to a specific version
   *
   * **ASYNC:** This method is now async. Use await when calling.
   *
   * Executes down() migrations for versions higher than target.
   * Use with caution - this may result in data loss.
   *
   * @param targetVersion - Version to rollback to
   * @returns Migration result
   */
  public async rollback(targetVersion: number): Promise<MigrationResult> {
    const currentVersion = await this.getCurrentVersion();

    if (targetVersion >= currentVersion) {
      return {
        success: false,
        version: currentVersion,
        message: 'Target version must be less than current version',
        executedMigrations: 0,
        error: `Cannot rollback from ${currentVersion} to ${targetVersion}`,
      };
    }

    console.log(`[MigrationManager] Rolling back: v${currentVersion} -> v${targetVersion}`);

    try {
      // Get all migrations to rollback (versions > targetVersion)
      const { MIGRATIONS } = require('./index');
      const toRollback = MIGRATIONS.filter(
        (m: Migration) => m.version > targetVersion && m.version <= currentVersion
      ).sort((a: Migration, b: Migration) => b.version - a.version); // Reverse order

      let executedCount = 0;

      for (const migration of toRollback) {
        if (!migration.down) {
          console.warn(
            `[MigrationManager] ⚠️ v${migration.version} has no rollback, skipping`
          );
          continue;
        }

        console.log(`[MigrationManager] Rolling back: v${migration.version}`);

        // Start transaction
        await this.db.execute('BEGIN TRANSACTION', []);

        try {
          // Execute rollback SQL
          const statements = this.parseSqlStatements(migration.down);
          for (const statement of statements) {
            if (statement.trim()) {
              await this.db.execute(statement, []);
            }
          }

          // Update user_version
          await this.db.execute(`PRAGMA user_version = ${migration.version - 1}`, []);

          // Commit transaction
          await this.db.execute('COMMIT', []);

          executedCount++;
          console.log(`[MigrationManager] ✅ Rolled back to v${migration.version - 1}`);
        } catch (error) {
          // Rollback on error
          try {
            await this.db.execute('ROLLBACK', []);
          } catch (rollbackError) {
            console.error('[MigrationManager] Error rolling back transaction:', rollbackError);
          }

          throw error;
        }
      }

      const finalVersion = await this.getCurrentVersion();
      return {
        success: true,
        version: finalVersion,
        message: `Successfully rolled back ${executedCount} migration(s)`,
        executedMigrations: executedCount,
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      console.error('[MigrationManager] Rollback error:', errorMessage);

      return {
        success: false,
        version: currentVersion,
        message: 'Rollback failed',
        executedMigrations: 0,
        error: errorMessage,
      };
    }
  }

  /**
   * Parse SQL string into individual statements
   *
   * Splits by semicolon while respecting string literals.
   * Handles single-quoted and double-quoted strings correctly.
   *
   * @param sql - SQL string with multiple statements
   * @returns Array of individual SQL statements
   */
  private parseSqlStatements(sql: string): string[] {
    const statements: string[] = [];
    let current = '';
    let inSingleQuote = false;
    let inDoubleQuote = false;

    for (let i = 0; i < sql.length; i++) {
      const char = sql[i];
      const prevChar = i > 0 ? sql[i - 1] : '';

      // Track quote state (but ignore escaped quotes)
      if (char === "'" && prevChar !== '\\') {
        inSingleQuote = !inSingleQuote;
      } else if (char === '"' && prevChar !== '\\') {
        inDoubleQuote = !inDoubleQuote;
      }

      // Split on semicolon only when not inside quotes
      if (char === ';' && !inSingleQuote && !inDoubleQuote) {
        const trimmed = current.trim();
        if (trimmed.length > 0) {
          statements.push(trimmed);
        }
        current = '';
      } else {
        current += char;
      }
    }

    // Add the last statement if there is one
    const trimmed = current.trim();
    if (trimmed.length > 0) {
      statements.push(trimmed);
    }

    return statements;
  }

  /**
   * Reset database (drop all tables and re-run migrations)
   *
   * **ASYNC:** This method is now async. Use await when calling.
   *
   * WARNING: This will delete all data. Use only for testing/development.
   */
  public async reset(): Promise<void> {
    console.warn('[MigrationManager] Resetting database - all data will be lost');

    try {
      // Drop all tables
      const tables = [
        'delivery_events',
        'cash_transactions',
        'deliveries',
        'routes',
        'devices',
        'users',
        'sync_queue',
        'settings',
      ];

      await this.db.execute('BEGIN TRANSACTION', []);

      for (const table of tables) {
        await this.db.execute(`DROP TABLE IF EXISTS ${table}`, []);
      }

      await this.db.execute('COMMIT', []);

      // Reset version
      await this.db.execute('PRAGMA user_version = 0', []);

      console.log('[MigrationManager] Database reset complete');

      // Re-run migrations
      await this.migrate();
    } catch (error) {
      try {
        await this.db.execute('ROLLBACK', []);
      } catch (rollbackError) {
        console.error('[MigrationManager] Error rolling back reset:', rollbackError);
      }

      throw error;
    }
  }
}

/**
 * Singleton instance getter
 */
export const getMigrationManager = (): MigrationManager => {
  return new MigrationManager();
};

export default MigrationManager;
