/**
 * Data Migration Utility
 *
 * Handles data migration from react-native-quick-sqlite to @capacitor-community/sqlite.
 * Exports data from the old database format and imports to the new one.
 *
 * @reference Story 0.4: Database Service Migration - AC6
 */

import type {
  User,
  Device,
  Route,
  Delivery,
  DeliveryEvent,
  CashTransaction,
  SyncQueue,
  Setting,
} from './types';

/**
 * Migration data structure containing all entities
 */
export interface MigrationData {
  users: User[];
  devices: Device[];
  routes: Route[];
  deliveries: Delivery[];
  deliveryEvents: DeliveryEvent[];
  cashTransactions: CashTransaction[];
  syncQueue: SyncQueue[];
  settings: Setting[];
}

/**
 * Empty migration data structure
 */
const EMPTY_MIGRATION_DATA: MigrationData = {
  users: [],
  devices: [],
  routes: [],
  deliveries: [],
  deliveryEvents: [],
  cashTransactions: [],
  syncQueue: [],
  settings: [],
};

/**
 * Data Migration Utility
 *
 * Provides functionality to export data from the old react-native-quick-sqlite
 * database and import it into the new @capacitor-community/sqlite database.
 */
export class DataMigrationUtility {
  private oldDbName: string;

  constructor(oldDbName: string = 'wazn_driver.db') {
    this.oldDbName = oldDbName;
  }

  /**
   * Export all data from the old database
   *
   * This method uses react-native-quick-sqlite to read all tables
   * and return the data in a structured format.
   *
   * @returns All data from the old database
   */
  async exportFromOldDatabase(): Promise<MigrationData> {
    console.log('[DataMigrationUtility] Starting data export from old database...');

    try {
      // Dynamically import react-native-quick-sqlite (old package)
      // @ts-ignore - Package was removed, this is handled gracefully with try/catch
      const { QuickSQLite } = await import('react-native-quick-sqlite');

      // Check if old database exists and is open
      const isOpenResult = QuickSQLite.isDatabase(this.oldDbName);

      if (!isOpenResult.exists) {
        console.log('[DataMigrationUtility] Old database does not exist, skipping migration');
        return EMPTY_MIGRATION_DATA;
      }

      // Open the old database
      try {
        QuickSQLite.open(this.oldDbName, 'default');
      } catch (error) {
        // Database might already be open
        console.log('[DataMigrationUtility] Database open status:', error);
      }

      // Export all tables
      const migrationData: MigrationData = {
        users: this.exportTable<User>(QuickSQLite, 'users'),
        devices: this.exportTable<Device>(QuickSQLite, 'devices'),
        routes: this.exportTable<Route>(QuickSQLite, 'routes'),
        deliveries: this.exportTable<Delivery>(QuickSQLite, 'deliveries'),
        deliveryEvents: this.exportTable<DeliveryEvent>(QuickSQLite, 'delivery_events'),
        cashTransactions: this.exportTable<CashTransaction>(QuickSQLite, 'cash_transactions'),
        syncQueue: this.exportTable<SyncQueue>(QuickSQLite, 'sync_queue'),
        settings: this.exportTable<Setting>(QuickSQLite, 'settings'),
      };

      // Close old database
      QuickSQLite.close(this.oldDbName);

      console.log('[DataMigrationUtility] Export complete:', {
        users: migrationData.users.length,
        devices: migrationData.devices.length,
        routes: migrationData.routes.length,
        deliveries: migrationData.deliveries.length,
        deliveryEvents: migrationData.deliveryEvents.length,
        cashTransactions: migrationData.cashTransactions.length,
        syncQueue: migrationData.syncQueue.length,
        settings: migrationData.settings.length,
      });

      return migrationData;
    } catch (error) {
      console.error('[DataMigrationUtility] Error exporting from old database:', error);
      // If old package doesn't exist or error occurs, return empty data
      return EMPTY_MIGRATION_DATA;
    }
  }

  /**
   * Export a single table from the old database
   *
   * @param QuickSQLite - The react-native-quick-sqlite module
   * @param tableName - Name of the table to export
   * @returns Array of records from the table
   */
  private exportTable<T>(QuickSQLite: any, tableName: string): T[] {
    try {
      const result = QuickSQLite.execute(this.oldDbName, `SELECT * FROM ${tableName}`, []);

      if (result.rows && (result.rows as any)._array) {
        return (result.rows as any)._array as T[];
      }

      return [];
    } catch (error) {
      // Table might not exist yet
      console.log(`[DataMigrationUtility] Table ${tableName} does not exist or error:`, error);
      return [];
    }
  }

  /**
   * Import data to the new database
   *
   * This method uses CapacitorDatabaseService to insert all exported data
   * into the new database, preserving relationships and foreign keys.
   *
   * @param data - Migration data to import
   */
  async importToNewDatabase(data: MigrationData): Promise<void> {
    console.log('[DataMigrationUtility] Starting data import to new database...');

    if (Object.values(data).every(arr => arr.length === 0)) {
      console.log('[DataMigrationUtility] No data to import, skipping');
      return;
    }

    const { getCapacitorDatabaseService } = await import('./CapacitorDatabaseService');
    const db = getCapacitorDatabaseService();

    try {
      // Import in transaction to ensure data consistency
      const statements: Array<{ sql: string; params?: any[] }> = [];

      // Users
      for (const user of data.users) {
        statements.push({
          sql: `INSERT OR REPLACE INTO users (id, driver_id, email, name, phone, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)`,
          params: [user.id, user.driver_id, user.email, user.name, user.phone || null, user.created_at, user.updated_at],
        });
      }

      // Devices
      for (const device of data.devices) {
        statements.push({
          sql: `INSERT OR REPLACE INTO devices (id, driver_id, device_id, device_name, registered_at, is_active) VALUES (?, ?, ?, ?, ?, ?)`,
          params: [device.id, device.driver_id, device.device_id, device.device_name || null, device.registered_at, device.is_active],
        });
      }

      // Routes
      for (const route of data.routes) {
        statements.push({
          sql: `INSERT OR REPLACE INTO routes (id, route_id, driver_id, route_date, status, delivery_count, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          params: [route.id, route.route_id, route.driver_id, route.route_date, route.status, route.delivery_count, route.created_at, route.updated_at],
        });
      }

      // Deliveries
      for (const delivery of data.deliveries) {
        const params = [
          delivery.id, delivery.delivery_id, delivery.route_id,
          delivery.customer_name, delivery.address, delivery.status,
          delivery.sequence, delivery.created_at, delivery.updated_at,
        ];

        let sql = `INSERT OR REPLACE INTO deliveries (id, delivery_id, route_id, customer_name, address, status, sequence, created_at, updated_at`;

        // Handle optional fields
        const optionalFields: (keyof Delivery)[] = [
          'completed_at', 'customer_phone', 'latitude', 'longitude',
          'package_count', 'special_instructions', 'sequence_number'
        ];

        for (const field of optionalFields) {
          if (delivery[field] !== undefined) {
            sql += `, ${field}`;
            params.push(delivery[field] as any);
          } else {
            // For INSERT OR REPLACE, we need to handle missing optional columns
            // Use a subquery approach or explicit column handling
          }
        }

        sql += `) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?`;

        // Add placeholders for optional fields that have values
        for (const field of optionalFields) {
          if (delivery[field] !== undefined) {
            sql += `, ?`;
          }
        }

        sql += `)`;

        statements.push({ sql, params });
      }

      // Delivery Events
      for (const event of data.deliveryEvents) {
        statements.push({
          sql: `INSERT OR REPLACE INTO delivery_events (id, delivery_id, event_type, event_data, created_at) VALUES (?, ?, ?, ?, ?)`,
          params: [event.id, event.delivery_id, event.event_type, event.event_data, event.created_at],
        });
      }

      // Cash Transactions
      for (const transaction of data.cashTransactions) {
        statements.push({
          sql: `INSERT OR REPLACE INTO cash_transactions (id, delivery_id, transaction_type, amount, created_at) VALUES (?, ?, ?, ?, ?)`,
          params: [transaction.id, transaction.delivery_id, transaction.transaction_type, transaction.amount, transaction.created_at],
        });
      }

      // Sync Queue
      for (const item of data.syncQueue) {
        const params = [
          item.id, item.endpoint, item.method, item.payload,
          item.sync_status, item.retry_count, item.created_at,
        ];

        let sql = `INSERT OR REPLACE INTO sync_queue (id, endpoint, method, payload, sync_status, retry_count, created_at`;

        if (item.synced_at !== undefined) {
          sql += `, synced_at`;
          params.push(item.synced_at);
        }

        sql += `) VALUES (?, ?, ?, ?, ?, ?, ?`;

        if (item.synced_at !== undefined) {
          sql += `, ?`;
        }

        sql += `)`;

        statements.push({ sql, params });
      }

      // Settings
      for (const setting of data.settings) {
        statements.push({
          sql: `INSERT OR REPLACE INTO settings (id, key, value, created_at, updated_at) VALUES (?, ?, ?, ?, ?)`,
          params: [setting.id, setting.key, setting.value, setting.created_at, setting.updated_at],
        });
      }

      // Execute all statements in a transaction
      if (statements.length > 0) {
        await db.executeInTransaction(statements);
      }

      console.log('[DataMigrationUtility] Import complete:', {
        statementsExecuted: statements.length,
      });
    } catch (error) {
      console.error('[DataMigrationUtility] Error importing to new database:', error);
      throw error;
    }
  }

  /**
   * Check if migration is needed
   *
   * Determines if there's data in the old database that needs to be migrated.
   *
   * @returns true if migration is needed, false otherwise
   */
  async isMigrationNeeded(): Promise<boolean> {
    try {
      // Try to check if old database exists
      // @ts-ignore - Package was removed, this is handled gracefully with try/catch
      const { QuickSQLite } = await import('react-native-quick-sqlite');

      const isOpenResult = QuickSQLite.isDatabase(this.oldDbName);

      if (!isOpenResult.exists) {
        console.log('[DataMigrationUtility] Old database does not exist');
        return false;
      }

      // Check if old database has any data
      try {
        QuickSQLite.open(this.oldDbName, 'default');

        const result = QuickSQLite.execute(
          this.oldDbName,
          'SELECT COUNT(*) as count FROM sqlite_master WHERE type="table" AND name NOT LIKE "sqlite_%"',
          []
        );

        const tableCount = result.rows?._array?.[0]?.count || 0;

        QuickSQLite.close(this.oldDbName);

        const hasData = tableCount > 0;
        console.log('[DataMigrationUtility] Migration needed:', hasData);
        return hasData;
      } catch (error) {
        console.log('[DataMigrationUtility] Error checking old database:', error);
        return false;
      }
    } catch (error) {
      // react-native-quick-sqlite not available (web platform or removed)
      console.log('[DataMigrationUtility] Old database package not available');
      return false;
    }
  }

  /**
   * Run the full migration process
   *
   * @returns true if migration was successful, false if not needed
   */
  async migrate(): Promise<boolean> {
    console.log('[DataMigrationUtility] Starting migration process...');

    const needsMigration = await this.isMigrationNeeded();

    if (!needsMigration) {
      console.log('[DataMigrationUtility] No migration needed');
      return false;
    }

    // Export from old database
    const data = await this.exportFromOldDatabase();

    // Check if there's actual data to migrate
    const hasData = Object.values(data).some(arr => arr.length > 0);

    if (!hasData) {
      console.log('[DataMigrationUtility] No data to migrate');
      return false;
    }

    // Import to new database
    await this.importToNewDatabase(data);

    console.log('[DataMigrationUtility] Migration complete');
    return true;
  }
}

/**
 * Export singleton getter
 */
export const getDataMigrationUtility = (oldDbName?: string): DataMigrationUtility => {
  return new DataMigrationUtility(oldDbName);
};

export default DataMigrationUtility;
