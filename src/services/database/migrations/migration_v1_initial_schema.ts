/**
 * Migration v1: Initial Schema
 *
 * Creates all 8 tables for the WAZN Driver App database:
 * - users: driver account information
 * - devices: device registration and binding
 * - routes: assigned delivery routes
 * - deliveries: individual delivery records
 * - delivery_events: audit trail for delivery status changes
 * - cash_transactions: financial transaction records
 * - sync_queue: pending API requests for offline sync
 * - settings: app preferences and configuration
 *
 * @reference Story 2.1: SQLite Database Schema - Task 2, Subtask 2.1-2.10
 */

import type { Migration } from '../types';

/**
 * SQL statements for creating all tables and indexes
 */
export const migrationV1InitialSchema: Migration = {
  version: 1,
  name: 'initial_schema',
  up: `
-- ============================================
-- Table: users
-- Driver account information
-- ============================================
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  driver_id TEXT UNIQUE NOT NULL,
  email TEXT NOT NULL,
  name TEXT NOT NULL,
  phone TEXT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_users_driver_id ON users(driver_id);

-- ============================================
-- Table: devices
-- Device registration and binding
-- ============================================
CREATE TABLE IF NOT EXISTS devices (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  driver_id TEXT NOT NULL,
  device_id TEXT UNIQUE NOT NULL,
  device_name TEXT,
  registered_at INTEGER NOT NULL,
  is_active INTEGER DEFAULT 1,
  FOREIGN KEY (driver_id) REFERENCES users(driver_id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_devices_driver_id ON devices(driver_id);
CREATE INDEX IF NOT EXISTS idx_devices_device_id ON devices(device_id);

-- ============================================
-- Table: routes
-- Assigned delivery routes
-- ============================================
CREATE TABLE IF NOT EXISTS routes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  route_id TEXT UNIQUE NOT NULL,
  driver_id TEXT NOT NULL,
  route_date INTEGER NOT NULL,
  status TEXT NOT NULL,
  delivery_count INTEGER DEFAULT 0,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  FOREIGN KEY (driver_id) REFERENCES users(driver_id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_routes_driver_id ON routes(driver_id);
CREATE INDEX IF NOT EXISTS idx_routes_status ON routes(status);
CREATE INDEX IF NOT EXISTS idx_routes_date ON routes(route_date);

-- ============================================
-- Table: deliveries
-- Individual delivery records
-- ============================================
CREATE TABLE IF NOT EXISTS deliveries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  delivery_id TEXT UNIQUE NOT NULL,
  route_id TEXT NOT NULL,
  customer_name TEXT NOT NULL,
  address TEXT NOT NULL,
  status TEXT NOT NULL,
  sequence INTEGER NOT NULL,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  completed_at INTEGER,
  FOREIGN KEY (route_id) REFERENCES routes(route_id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_deliveries_route_id ON deliveries(route_id);
CREATE INDEX IF NOT EXISTS idx_deliveries_status ON deliveries(status);
CREATE INDEX IF NOT EXISTS idx_deliveries_sequence ON deliveries(sequence);

-- ============================================
-- Table: delivery_events
-- Audit trail for delivery status changes
-- ============================================
CREATE TABLE IF NOT EXISTS delivery_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  delivery_id TEXT NOT NULL,
  event_type TEXT NOT NULL,
  event_data TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  FOREIGN KEY (delivery_id) REFERENCES deliveries(delivery_id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_delivery_events_delivery_id ON delivery_events(delivery_id);
CREATE INDEX IF NOT EXISTS idx_delivery_events_type ON delivery_events(event_type);
CREATE INDEX IF NOT EXISTS idx_delivery_events_created_at ON delivery_events(created_at);

-- ============================================
-- Table: cash_transactions
-- Financial transaction records
-- ============================================
CREATE TABLE IF NOT EXISTS cash_transactions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  delivery_id TEXT NOT NULL,
  transaction_type TEXT NOT NULL,
  amount INTEGER NOT NULL,
  created_at INTEGER NOT NULL,
  FOREIGN KEY (delivery_id) REFERENCES deliveries(delivery_id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_cash_transactions_delivery_id ON cash_transactions(delivery_id);
CREATE INDEX IF NOT EXISTS idx_cash_transactions_type ON cash_transactions(transaction_type);

-- ============================================
-- Table: sync_queue
-- Pending API requests for offline sync
-- ============================================
CREATE TABLE IF NOT EXISTS sync_queue (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  endpoint TEXT NOT NULL,
  method TEXT NOT NULL,
  payload TEXT NOT NULL,
  sync_status TEXT NOT NULL,
  retry_count INTEGER DEFAULT 0,
  created_at INTEGER NOT NULL,
  synced_at INTEGER
);
CREATE INDEX IF NOT EXISTS idx_sync_queue_status ON sync_queue(sync_status);
CREATE INDEX IF NOT EXISTS idx_sync_queue_created_at ON sync_queue(created_at);

-- ============================================
-- Table: settings
-- App preferences and configuration
-- ============================================
CREATE TABLE IF NOT EXISTS settings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  key TEXT UNIQUE NOT NULL,
  value TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_settings_key ON settings(key);

-- Set initial schema version
PRAGMA user_version = 1;
`,
  down: `
-- Rollback: Drop all tables (in reverse order due to foreign keys)
DROP INDEX IF EXISTS idx_settings_key;
DROP TABLE IF EXISTS settings;

DROP INDEX IF EXISTS idx_sync_queue_created_at;
DROP INDEX IF EXISTS idx_sync_queue_status;
DROP TABLE IF EXISTS sync_queue;

DROP INDEX IF EXISTS idx_cash_transactions_type;
DROP INDEX IF EXISTS idx_cash_transactions_delivery_id;
DROP TABLE IF EXISTS cash_transactions;

DROP INDEX IF EXISTS idx_delivery_events_created_at;
DROP INDEX IF EXISTS idx_delivery_events_type;
DROP INDEX IF EXISTS idx_delivery_events_delivery_id;
DROP TABLE IF EXISTS delivery_events;

DROP INDEX IF EXISTS idx_deliveries_sequence;
DROP INDEX IF EXISTS idx_deliveries_status;
DROP INDEX IF EXISTS idx_deliveries_route_id;
DROP TABLE IF EXISTS deliveries;

DROP INDEX IF EXISTS idx_routes_date;
DROP INDEX IF EXISTS idx_routes_status;
DROP INDEX IF EXISTS idx_routes_driver_id;
DROP TABLE IF EXISTS routes;

DROP INDEX IF EXISTS idx_devices_device_id;
DROP INDEX IF EXISTS idx_devices_driver_id;
DROP TABLE IF EXISTS devices;

DROP INDEX IF EXISTS idx_users_driver_id;
DROP TABLE IF EXISTS users;

PRAGMA user_version = 0;
`,
};

export default migrationV1InitialSchema;
