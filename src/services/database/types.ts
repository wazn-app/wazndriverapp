/**
 * Database Types and Interfaces
 *
 * TypeScript interfaces for all database entities.
 * Follows snake_case naming convention for database columns.
 *
 * @reference Story 2.1: SQLite Database Schema
 */

/**
 * Helper functions for boolean fields stored as integers in SQLite
 */
export const BooleanAsNumber = {
  /**
   * Convert boolean to number for database storage
   */
  toDb(value: boolean): number {
    return value ? 1 : 0;
  },

  /**
   * Convert number from database to boolean
   */
  fromDb(value: number): boolean {
    return value === 1;
  },

  /**
   * Type guard for valid boolean numbers
   */
  isValid(value: number): boolean {
    return value === 0 || value === 1;
  },
} as const;

/**
 * User entity - driver account information
 */
export interface User {
  id: number;
  driver_id: string; // UUID from backend
  email: string;
  name: string;
  phone?: string;
  created_at: number; // Unix timestamp
  updated_at: number; // Unix timestamp
}

/**
 * Device entity - device registration and binding
 */
export interface Device {
  id: number;
  driver_id: string;
  device_id: string; // Unique device identifier
  device_name?: string;
  registered_at: number; // Unix timestamp
  is_active: number; // 0 = false, 1 = true (use BooleanAsNumber.fromDb() to convert)
}

/**
 * Route entity - assigned delivery routes
 */
export interface Route {
  id: number;
  route_id: string; // UUID from backend
  driver_id: string;
  route_date: number; // Unix timestamp
  status: 'downloaded' | 'in_progress' | 'completed';
  delivery_count: number;
  created_at: number; // Unix timestamp
  updated_at: number; // Unix timestamp
}

/**
 * Delivery entity - individual delivery records
 *
 * @note Optional fields (customer_phone, latitude, longitude, package_count, special_instructions)
 * are expected to be added via migration for full route functionality.
 */
export interface Delivery {
  id: number;
  delivery_id: string; // UUID from backend
  route_id: string;
  customer_name: string;
  address: string;
  status: 'pending' | 'arrived' | 'at_customer' | 'completed' | 'failed';
  sequence: number; // Delivery order in route
  created_at: number; // Unix timestamp
  updated_at: number; // Unix timestamp
  completed_at?: number; // Unix timestamp
  // Optional fields from API - should be added via migration
  customer_phone?: string;
  latitude?: number;
  longitude?: number;
  package_count?: number;
  special_instructions?: string;
  sequence_number?: number; // Alias for sequence, used by API layer
}

/**
 * Delivery event entity - audit trail for delivery status changes
 */
export interface DeliveryEvent {
  id: number;
  delivery_id: string;
  event_type: 'status_change' | 'pod_captured' | 'exception_reported';
  event_data: string; // JSON string of event details
  created_at: number; // Unix timestamp
}

/**
 * Cash transaction entity - financial transaction records
 */
export interface CashTransaction {
  id: number;
  delivery_id: string;
  transaction_type: 'payment' | 'refund' | 'change_given';
  amount: number; // Stored as integer (cents/dirhams)
  created_at: number; // Unix timestamp
}

/**
 * Sync queue entity - pending API requests for offline sync
 */
export interface SyncQueue {
  id: number;
  endpoint: string;
  method: 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  payload: string; // JSON string of request body
  sync_status: 'pending' | 'synced' | 'failed';
  retry_count: number;
  created_at: number; // Unix timestamp
  synced_at?: number; // Unix timestamp
}

/**
 * Settings entity - app preferences and configuration
 */
export interface Setting {
  id: number;
  key: string;
  value: string;
  created_at: number; // Unix timestamp
  updated_at: number; // Unix timestamp
}

/**
 * Database query result wrapper
 * Matches react-native-quick-sqlite result format
 */
export interface QueryResult<T = any> {
  rows: {
    _array: T[];
  };
  insertId: number;
  rowsAffected: number;
}

/**
 * Migration interface for version tracking
 */
export interface Migration {
  version: number;
  name: string;
  up: string; // SQL statements for upgrading
  down?: string; // SQL statements for rolling back (optional)
}

/**
 * Database configuration options
 */
export interface DatabaseConfig {
  name: string;
  location?: 'default' | 'documents' | 'temporary' | 'library';
  enableForeignKeys?: boolean;
}

/**
 * Database status information
 */
export interface DatabaseStatus {
  isOpen: boolean;
  version: number;
  size?: number;
}

/**
 * Repository options for queries
 */
export interface RepositoryOptions {
  limit?: number;
  offset?: number;
  orderBy?: string;
  orderDirection?: 'ASC' | 'DESC';
}

/**
 * Where clause for queries
 */
export type WhereClause = {
  [key: string]: any;
};

/**
 * Insert result
 */
export interface InsertResult {
  insertId: number;
  rowsAffected: number;
}

/**
 * Update result
 */
export interface UpdateResult {
  rowsAffected: number;
}

/**
 * Delete result
 */
export interface DeleteResult {
  rowsAffected: number;
}
