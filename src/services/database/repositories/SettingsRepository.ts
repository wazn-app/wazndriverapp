/**
 * Settings Repository
 *
 * Repository for Settings entity operations.
 * Extends BaseRepository with settings-specific queries.
 *
 * **ASYNC MIGRATION:** All methods are now async (Story 0.4).
 * Callers must use await/async when calling repository methods.
 *
 * @reference Story 2.1: SQLite Database Schema - Task 4, Subtask 4.6
 * @reference Story 0.4: Database Service Migration
 */

import { BaseRepository, DEFAULT_ALLOWED_ORDER_COLUMNS } from './BaseRepository';
import type { Setting } from '../types';

/**
 * Allowed order columns for Settings queries
 */
const SETTINGS_ALLOWED_COLUMNS = [
  ...DEFAULT_ALLOWED_ORDER_COLUMNS,
  'key',
  'value',
] as const;

/**
 * Settings Repository
 *
 * Provides data access for Settings entities.
 * Settings are key-value pairs for app preferences and configuration.
 *
 * **BREAKING CHANGE:** All methods are now async and return Promises.
 * Callers must use await/async when calling repository methods.
 */
export class SettingsRepository extends BaseRepository<Setting> {
  protected readonly allowedOrderColumns = SETTINGS_ALLOWED_COLUMNS;

  constructor() {
    super('settings');
  }

  /**
   * Get a setting value by key
   *
   * **ASYNC:** This method is now async. Use await when calling.
   *
   * @param key - Setting key
   * @returns Setting value or null if not found
   */
  public async getValue(key: string): Promise<string | null> {
    const setting = await this.findOneBy('key', key);
    return setting?.value || null;
  }

  /**
   * Get a setting value with default fallback
   *
   * **ASYNC:** This method is now async. Use await when calling.
   *
   * @param key - Setting key
   * @param defaultValue - Default value if key not found
   * @returns Setting value or default
   */
  public async getValueOrDefault(key: string, defaultValue: string): Promise<string> {
    const value = await this.getValue(key);
    return value !== null ? value : defaultValue;
  }

  /**
   * Get a setting value as JSON
   *
   * **ASYNC:** This method is now async. Use await when calling.
   *
   * @param key - Setting key
   * @returns Parsed JSON object or null
   */
  public async getJsonValue<T = any>(key: string): Promise<T | null> {
    const value = await this.getValue(key);
    if (value === null) {
      return null;
    }
    try {
      return JSON.parse(value) as T;
    } catch {
      return null;
    }
  }

  /**
   * Set a setting value (insert or update)
   *
   * **ASYNC:** This method is now async. Use await when calling.
   *
   * @param key - Setting key
   * @param value - Setting value
   */
  public async setValue(key: string, value: string): Promise<void> {
    const existing = await this.findOneBy('key', key);
    const now = Math.floor(Date.now() / 1000);

    if (existing) {
      await this.updateWhere(
        { key },
        { value, updated_at: now }
      );
    } else {
      await this.insert({
        key,
        value,
        created_at: now,
        updated_at: now,
      } as Omit<Setting, 'id'>);
    }
  }

  /**
   * Set a setting value as JSON (auto stringifies)
   *
   * **ASYNC:** This method is now async. Use await when calling.
   *
   * @param key - Setting key
   * @param value - Value to JSON stringify
   */
  public async setJsonValue<T = any>(key: string, value: T): Promise<void> {
    await this.setValue(key, JSON.stringify(value));
  }

  /**
   * Check if a setting key exists
   *
   * **ASYNC:** This method is now async. Use await when calling.
   *
   * @param key - Setting key
   * @returns true if key exists
   */
  public async hasKey(key: string): Promise<boolean> {
    return this.exists({ key });
  }

  /**
   * Delete a setting by key
   *
   * **ASYNC:** This method is now async. Use await when calling.
   *
   * @param key - Setting key
   * @returns true if deleted
   */
  public async deleteKey(key: string): Promise<boolean> {
    const result = await this.deleteWhere({ key });
    return result.rowsAffected > 0;
  }

  /**
   * Get all settings as a key-value object
   *
   * **ASYNC:** This method is now async. Use await when calling.
   *
   * @returns Object with all settings
   */
  public async getAllAsObject(): Promise<Record<string, string>> {
    const allSettings = await this.findAll();
    const result: Record<string, string> = {};

    for (const setting of allSettings) {
      result[setting.key] = setting.value;
    }

    return result;
  }

  /**
   * Set multiple settings at once
   *
   * **ASYNC:** This method is now async. Use await when calling.
   *
   * @param settings - Object with key-value pairs
   */
  public async setMany(settings: Record<string, string>): Promise<void> {
    for (const [key, value] of Object.entries(settings)) {
      await this.setValue(key, value);
    }
  }

  /**
   * Get integer value
   *
   * **ASYNC:** This method is now async. Use await when calling.
   *
   * @param key - Setting key
   * @param defaultValue - Default value if not found or invalid
   * @returns Parsed integer value
   */
  public async getInt(key: string, defaultValue: number = 0): Promise<number> {
    const value = await this.getValue(key);
    if (value === null) {
      return defaultValue;
    }
    const parsed = parseInt(value, 10);
    return isNaN(parsed) ? defaultValue : parsed;
  }

  /**
   * Get boolean value
   *
   * **ASYNC:** This method is now async. Use await when calling.
   *
   * @param key - Setting key
   * @param defaultValue - Default value if not found
   * @returns Parsed boolean value
   */
  public async getBoolean(key: string, defaultValue: boolean = false): Promise<boolean> {
    const value = await this.getValue(key);
    if (value === null) {
      return defaultValue;
    }
    return value === 'true' || value === '1';
  }
}

/**
 * Singleton instance getter
 */
export const getSettingsRepository = (): SettingsRepository => {
  return new SettingsRepository();
};

export default SettingsRepository;
