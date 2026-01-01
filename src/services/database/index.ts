/**
 * Database Service Module
 *
 * Main entry point for database operations.
 * Exports DatabaseService, types, repositories, and migrations.
 *
 * @reference Story 2.1: SQLite Database Schema
 */

// Database Service
export { DatabaseService, getDatabaseService } from './DatabaseService';

// Migrations
export {
  MigrationManager,
  getMigrationManager,
} from './migrations/MigrationManager';
export type { MigrationResult } from './migrations/MigrationManager';
export { MIGRATIONS, getLatestVersion, getMigrationByVersion, getPendingMigrations } from './migrations/index';

// Repositories
export { BaseRepository } from './repositories/BaseRepository';
export { UserRepository, getUserRepository } from './repositories/UserRepository';
export { RouteRepository, getRouteRepository } from './repositories/RouteRepository';
export { DeliveryRepository, getDeliveryRepository } from './repositories/DeliveryRepository';
export { SyncQueueRepository, getSyncQueueRepository } from './repositories/SyncQueueRepository';
export { SettingsRepository, getSettingsRepository } from './repositories/SettingsRepository';

// Types
export type {
  User,
  Device,
  Route,
  Delivery,
  DeliveryEvent,
  CashTransaction,
  SyncQueue,
  Setting,
  QueryResult,
  Migration,
  DatabaseConfig,
  DatabaseStatus,
  RepositoryOptions,
  WhereClause,
  InsertResult,
  UpdateResult,
  DeleteResult,
} from './types';
