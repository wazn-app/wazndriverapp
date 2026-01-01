/**
 * Base Repository
 *
 * Abstract base repository providing common CRUD operations.
 * All entity-specific repositories extend this class.
 *
 * **ASYNC MIGRATION:** All methods are now async (Story 0.4).
 * Callers must use await/async when calling repository methods.
 *
 * @reference Story 2.1: SQLite Database Schema - Task 4
 * @reference Story 0.4: Database Service Migration
 */

import { getDatabaseService } from '../DatabaseService';
import type {
  QueryResult,
  RepositoryOptions,
  WhereClause,
  InsertResult,
  UpdateResult,
  DeleteResult,
} from '../types';

/**
 * Base entity interface (must have id)
 */
export interface BaseEntity {
  id: number;
}

/**
 * Allowed column names for ORDER BY clause (whitelist to prevent SQL injection)
 * Subclasses can override to add additional allowed columns
 */
export const DEFAULT_ALLOWED_ORDER_COLUMNS = [
  'id',
  'created_at',
  'updated_at',
  'sequence',
  'status',
];

/**
 * Base Repository class
 *
 * Provides generic CRUD operations for any entity type.
 * Uses TypeScript generics for type safety.
 *
 * **BREAKING CHANGE:** All methods are now async and return Promises.
 * Callers must use await/async when calling repository methods.
 */
export abstract class BaseRepository<T extends BaseEntity> {
  protected db = getDatabaseService();
  protected tableName: string;
  protected readonly allowedOrderColumns: readonly string[] = DEFAULT_ALLOWED_ORDER_COLUMNS;

  constructor(tableName: string) {
    this.tableName = tableName;
  }

  /**
   * Get table name
   */
  public getTableName(): string {
    return this.tableName;
  }

  /**
   * Validate column name against whitelist to prevent SQL injection
   * @param column - Column name to validate
   * @returns true if column is allowed, false otherwise
   */
  protected isColumnAllowed(column: string): boolean {
    // Allow only alphanumeric characters and underscores
    const validIdentifier = /^[a-zA-Z_][a-zA-Z0-9_]*$/;
    return validIdentifier.test(column) && this.allowedOrderColumns.includes(column);
  }

  /**
   * Find all records with optional filtering and pagination
   *
   * **ASYNC:** This method is now async. Use await when calling.
   *
   * @param options - Repository options (limit, offset, orderBy, etc.)
   * @param where - Optional where clause
   * @returns Array of records
   * @throws Error if orderBy column is not in whitelist (SQL injection prevention)
   */
  public async findAll(options?: RepositoryOptions, where?: WhereClause): Promise<T[]> {
    let sql = `SELECT * FROM ${this.tableName}`;
    const params: any[] = [];

    // Add WHERE clause if provided (column names validated against whitelist)
    if (where && Object.keys(where).length > 0) {
      const conditions: string[] = [];
      for (const key of Object.keys(where)) {
        if (!this.isColumnAllowed(key)) {
          throw new Error(`Column "${key}" is not allowed in WHERE clause`);
        }
        conditions.push(`${key} = ?`);
      }
      sql += ` WHERE ${conditions.join(' AND ')}`;
      params.push(...Object.values(where));
    }

    // Add ORDER BY (column validated against whitelist)
    if (options?.orderBy) {
      if (!this.isColumnAllowed(options.orderBy)) {
        throw new Error(`Column "${options.orderBy}" is not allowed in ORDER BY clause`);
      }
      const direction = options.orderDirection || 'ASC';
      if (direction !== 'ASC' && direction !== 'DESC') {
        throw new Error(`Order direction must be "ASC" or "DESC", got "${direction}"`);
      }
      sql += ` ORDER BY ${this.tableName}.${options.orderBy} ${direction}`;
    }

    // Add LIMIT and OFFSET
    if (options?.limit !== undefined) {
      sql += ` LIMIT ${options.limit}`;
    }
    if (options?.offset !== undefined) {
      sql += ` OFFSET ${options.offset}`;
    }

    const result = await this.db.execute<T>(sql, params);
    return result.rows?._array || [];
  }

  /**
   * Find a single record by ID
   *
   * **ASYNC:** This method is now async. Use await when calling.
   *
   * @param id - Record ID
   * @returns Record or null if not found
   */
  public async findById(id: number): Promise<T | null> {
    const sql = `SELECT * FROM ${this.tableName} WHERE id = ? LIMIT 1`;
    const result = await this.db.execute<T>(sql, [id]);
    const rows = result.rows?._array || [];
    return rows.length > 0 ? rows[0] : null;
  }

  /**
   * Find records by a specific column value
   *
   * **ASYNC:** This method is now async. Use await when calling.
   *
   * @param column - Column name
   * @param value - Column value
   * @param options - Optional repository options
   * @returns Array of matching records
   * @throws Error if column names are not in whitelist (SQL injection prevention)
   */
  public async findBy(column: string, value: any, options?: RepositoryOptions): Promise<T[]> {
    // Validate column name to prevent SQL injection
    if (!this.isColumnAllowed(column)) {
      throw new Error(`Column "${column}" is not allowed in WHERE clause`);
    }

    let sql = `SELECT * FROM ${this.tableName} WHERE ${column} = ?`;

    // Add ORDER BY (column validated against whitelist)
    if (options?.orderBy) {
      if (!this.isColumnAllowed(options.orderBy)) {
        throw new Error(`Column "${options.orderBy}" is not allowed in ORDER BY clause`);
      }
      const direction = options.orderDirection || 'ASC';
      if (direction !== 'ASC' && direction !== 'DESC') {
        throw new Error(`Order direction must be "ASC" or "DESC", got "${direction}"`);
      }
      sql += ` ORDER BY ${this.tableName}.${options.orderBy} ${direction}`;
    }

    // Add LIMIT
    if (options?.limit !== undefined) {
      sql += ` LIMIT ${options.limit}`;
    }

    const result = await this.db.execute<T>(sql, [value]);
    return result.rows?._array || [];
  }

  /**
   * Find a single record by a specific column value
   *
   * **ASYNC:** This method is now async. Use await when calling.
   *
   * @param column - Column name
   * @param value - Column value
   * @returns First matching record or null if not found
   * @throws Error if column name is not in whitelist (SQL injection prevention)
   */
  public async findOneBy(column: string, value: any): Promise<T | null> {
    // Validate column name to prevent SQL injection
    if (!this.isColumnAllowed(column)) {
      throw new Error(`Column "${column}" is not allowed in WHERE clause`);
    }

    const sql = `SELECT * FROM ${this.tableName} WHERE ${column} = ? LIMIT 1`;
    const result = await this.db.execute<T>(sql, [value]);
    const rows = result.rows?._array || [];
    return rows.length > 0 ? rows[0] : null;
  }

  /**
   * Count records with optional filtering
   *
   * **ASYNC:** This method is now async. Use await when calling.
   *
   * @param where - Optional where clause
   * @returns Number of matching records
   */
  public async count(where?: WhereClause): Promise<number> {
    let sql = `SELECT COUNT(*) as count FROM ${this.tableName}`;
    const params: any[] = [];

    if (where && Object.keys(where).length > 0) {
      const conditions = Object.keys(where).map((key) => `${key} = ?`);
      sql += ` WHERE ${conditions.join(' AND ')}`;
      params.push(...Object.values(where));
    }

    const result = await this.db.execute<{ count: number }>(sql, params);
    return result.rows?._array?.[0]?.count || 0;
  }

  /**
   * Check if any records exist matching the where clause
   *
   * **ASYNC:** This method is now async. Use await when calling.
   *
   * @param where - Where clause
   * @returns true if at least one record exists
   */
  public async exists(where: WhereClause): Promise<boolean> {
    return (await this.count(where)) > 0;
  }

  /**
   * Insert a new record
   *
   * **ASYNC:** This method is now async. Use await when calling.
   *
   * @param data - Record data (excluding id)
   * @returns Insert result with insertId
   */
  public async insert(data: Omit<T, 'id'>): Promise<InsertResult> {
    const columns = Object.keys(data);
    const placeholders = columns.map(() => '?').join(', ');
    const values = Object.values(data);

    const sql = `INSERT INTO ${this.tableName} (${columns.join(', ')}) VALUES (${placeholders})`;
    const result = await this.db.execute(sql, values);

    return {
      insertId: result.insertId,
      rowsAffected: result.rowsAffected,
    };
  }

  /**
   * Insert multiple records in a transaction
   *
   * **ASYNC:** This method is now async. Use await when calling.
   *
   * @param dataArray - Array of record data
   * @returns Array of insert results
   */
  public async insertBulk(dataArray: Omit<T, 'id'>[]): Promise<InsertResult[]> {
    if (dataArray.length === 0) {
      return [];
    }

    const statements = dataArray.map((data) => {
      const columns = Object.keys(data);
      const placeholders = columns.map(() => '?').join(', ');
      const values = Object.values(data);
      return {
        sql: `INSERT INTO ${this.tableName} (${columns.join(', ')}) VALUES (${placeholders})`,
        params: values,
      };
    });

    const results = await this.db.executeInTransaction(statements);

    return results.map((result) => ({
      insertId: result.insertId,
      rowsAffected: result.rowsAffected,
    }));
  }

  /**
   * Update a record by ID
   *
   * **ASYNC:** This method is now async. Use await when calling.
   *
   * @param id - Record ID
   * @param data - Partial data to update
   * @returns Update result with rowsAffected
   */
  public async update(id: number, data: Partial<Omit<T, 'id'>>): Promise<UpdateResult> {
    const columns = Object.keys(data);
    const setClause = columns.map((col) => `${col} = ?`).join(', ');
    const values = [...Object.values(data), id];

    const sql = `UPDATE ${this.tableName} SET ${setClause} WHERE id = ?`;
    const result = await this.db.execute(sql, values);

    return {
      rowsAffected: result.rowsAffected,
    };
  }

  /**
   * Update records matching a where clause
   *
   * **ASYNC:** This method is now async. Use await when calling.
   *
   * @param where - Where clause
   * @param data - Partial data to update
   * @returns Update result with rowsAffected
   */
  public async updateWhere(where: WhereClause, data: Partial<Omit<T, 'id'>>): Promise<UpdateResult> {
    const setClause = Object.keys(data).map((col) => `${col} = ?`).join(', ');
    const whereClause = Object.keys(where).map((key) => `${key} = ?`).join(' AND ');
    const values = [...Object.values(data), ...Object.values(where)];

    const sql = `UPDATE ${this.tableName} SET ${setClause} WHERE ${whereClause}`;
    const result = await this.db.execute(sql, values);

    return {
      rowsAffected: result.rowsAffected,
    };
  }

  /**
   * Delete a record by ID
   *
   * **ASYNC:** This method is now async. Use await when calling.
   *
   * @param id - Record ID
   * @returns Delete result with rowsAffected
   */
  public async delete(id: number): Promise<DeleteResult> {
    const sql = `DELETE FROM ${this.tableName} WHERE id = ?`;
    const result = await this.db.execute(sql, [id]);

    return {
      rowsAffected: result.rowsAffected,
    };
  }

  /**
   * Delete records matching a where clause
   *
   * **ASYNC:** This method is now async. Use await when calling.
   *
   * @param where - Where clause
   * @returns Delete result with rowsAffected
   */
  public async deleteWhere(where: WhereClause): Promise<DeleteResult> {
    const whereClause = Object.keys(where).map((key) => `${key} = ?`).join(' AND ');
    const sql = `DELETE FROM ${this.tableName} WHERE ${whereClause}`;
    const result = await this.db.execute(sql, Object.values(where));

    return {
      rowsAffected: result.rowsAffected,
    };
  }

  /**
   * Delete all records in the table
   *
   * **ASYNC:** This method is now async. Use await when calling.
   *
   * @returns Delete result with rowsAffected
   */
  public async deleteAll(): Promise<DeleteResult> {
    const sql = `DELETE FROM ${this.tableName}`;
    const result = await this.db.execute(sql);

    return {
      rowsAffected: result.rowsAffected,
    };
  }

  /**
   * Execute a custom SQL query
   *
   * **ASYNC:** This method is now async. Use await when calling.
   *
   * @param sql - SQL query
   * @param params - Query parameters
   * @returns Query result
   */
  public async executeQuery<R = any>(sql: string, params: any[] = []): Promise<QueryResult<R>> {
    return this.db.execute<R>(sql, params);
  }

  /**
   * Execute a raw SQL command (no return value expected)
   *
   * **ASYNC:** This method is now async. Use await when calling.
   *
   * @param sql - SQL command
   * @param params - Command parameters
   */
  public async execute(sql: string, params: any[] = []): Promise<void> {
    await this.db.execute(sql, params);
  }
}

export default BaseRepository;
