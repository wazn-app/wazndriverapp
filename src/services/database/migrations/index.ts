/**
 * Migrations Registry
 *
 * Central registry for all database migrations.
 * Migrations are executed in order by version number.
 *
 * @reference Story 2.1: SQLite Database Schema - Task 3
 */

import type { Migration } from '../types';
import { migrationV1InitialSchema } from './migration_v1_initial_schema';

/**
 * All migrations in version order
 */
export const MIGRATIONS: Migration[] = [
  migrationV1InitialSchema,
  // Add future migrations here:
  // migrationV2AddFeature,
  // migrationV3UpdateSchema,
];

/**
 * Get the latest migration version
 */
export const getLatestVersion = (): number => {
  return MIGRATIONS.length > 0
    ? Math.max(...MIGRATIONS.map((m) => m.version))
    : 0;
};

/**
 * Get migration by version number
 */
export const getMigrationByVersion = (version: number): Migration | undefined => {
  return MIGRATIONS.find((m) => m.version === version);
};

/**
 * Get all pending migrations (versions > currentVersion)
 */
export const getPendingMigrations = (currentVersion: number): Migration[] => {
  return MIGRATIONS.filter((m) => m.version > currentVersion);
};
