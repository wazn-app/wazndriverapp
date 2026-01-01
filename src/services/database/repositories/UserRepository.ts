/**
 * User Repository
 *
 * Repository for User entity operations.
 * Extends BaseRepository with user-specific queries.
 *
 * **ASYNC MIGRATION:** All methods are now async (Story 0.4).
 * Callers must use await/async when calling repository methods.
 *
 * @reference Story 2.1: SQLite Database Schema - Task 4, Subtask 4.2
 * @reference Story 0.4: Database Service Migration
 */

import { BaseRepository, DEFAULT_ALLOWED_ORDER_COLUMNS } from './BaseRepository';
import type { User, InsertResult } from '../types';

/**
 * Allowed order columns for User queries
 */
const USER_ALLOWED_COLUMNS = [
  ...DEFAULT_ALLOWED_ORDER_COLUMNS,
  'driver_id',
  'email',
  'name',
  'phone',
] as const;

/**
 * User Repository
 *
 * Provides data access for User entities.
 *
 * **BREAKING CHANGE:** All methods are now async and return Promises.
 * Callers must use await/async when calling repository methods.
 */
export class UserRepository extends BaseRepository<User> {
  protected readonly allowedOrderColumns = USER_ALLOWED_COLUMNS;

  constructor() {
    super('users');
  }

  /**
   * Find a user by driver_id (UUID from backend)
   *
   * **ASYNC:** This method is now async. Use await when calling.
   *
   * @param driverId - Driver UUID
   * @returns User or null if not found
   */
  public async findByDriverId(driverId: string): Promise<User | null> {
    return this.findOneBy('driver_id', driverId);
  }

  /**
   * Find a user by email
   *
   * **ASYNC:** This method is now async. Use await when calling.
   *
   * @param email - User email
   * @returns User or null if not found
   */
  public async findByEmail(email: string): Promise<User | null> {
    return this.findOneBy('email', email);
  }

  /**
   * Update the updated_at timestamp
   *
   * **ASYNC:** This method is now async. Use await when calling.
   *
   * @param id - User ID
   */
  public async touch(id: number): Promise<void> {
    const updated_at = Math.floor(Date.now() / 1000);
    await this.update(id, { updated_at });
  }

  /**
   * Create a new user with timestamps
   *
   * **ASYNC:** This method is now async. Use await when calling.
   *
   * @param userData - User data (without timestamps)
   * @returns Insert result
   */
  public async createWithTimestamps(userData: Omit<User, 'id' | 'created_at' | 'updated_at'>): Promise<InsertResult> {
    const now = Math.floor(Date.now() / 1000);
    return this.insert({
      ...userData,
      created_at: now,
      updated_at: now,
    } as Omit<User, 'id'>);
  }
}

/**
 * Singleton instance getter
 */
export const getUserRepository = (): UserRepository => {
  return new UserRepository();
};

export default UserRepository;
