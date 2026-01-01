/**
 * Route Repository
 *
 * Repository for Route entity operations.
 * Extended for Story 3.1 with route download and delivery management.
 *
 * **ASYNC MIGRATION:** All methods are now async (Story 0.4).
 * Callers must use await/async when calling repository methods.
 *
 * @reference Story 2.1: SQLite Database Schema - Task 4, Subtask 4.3
 * @reference Story 3.1: Route Download & Storage - Task 1
 * @reference Story 0.4: Database Service Migration
 */

import { BaseRepository, DEFAULT_ALLOWED_ORDER_COLUMNS } from './BaseRepository';
import { DeliveryRepository } from './DeliveryRepository';
import type { Route, Delivery, InsertResult } from '../types';
import type { IRoute, IDelivery } from '@/features/route/types';
import { DeliveryStatus, RouteStatus } from '@/features/route/types';

/**
 * Allowed order columns for Route queries
 */
const ROUTE_ALLOWED_COLUMNS = [
  ...DEFAULT_ALLOWED_ORDER_COLUMNS,
  'route_id',
  'driver_id',
  'route_date',
  'delivery_count',
] as const;

/**
 * Helper to convert IRoute (API format) to Route (DB format)
 */
function toDbRoute(apiRoute: IRoute): Omit<Route, 'id'> {
  return {
    route_id: apiRoute.routeId,
    driver_id: apiRoute.driverId,
    route_date: apiRoute.routeDate,
    status: apiRoute.routeStatus as Route['status'], // Convert API enum to DB string literal
    delivery_count: apiRoute.totalDeliveries,
    created_at: apiRoute.downloadedAt || Math.floor(Date.now() / 1000),
    updated_at: Math.floor(Date.now() / 1000),
  };
}

/**
 * Helper to convert IDelivery (API format) to Delivery (DB format)
 */
function toDbDelivery(apiDelivery: IDelivery): Omit<Delivery, 'id'> {
  return {
    delivery_id: apiDelivery.deliveryId,
    route_id: apiDelivery.routeId,
    customer_name: apiDelivery.customerName,
    address: apiDelivery.address,
    status: apiDelivery.deliveryStatus as Delivery['status'], // Convert API enum to DB string literal
    sequence: apiDelivery.sequenceNumber,
    created_at: Math.floor(Date.now() / 1000),
    updated_at: Math.floor(Date.now() / 1000),
    completed_at: apiDelivery.deliveryStatus === DeliveryStatus.COMPLETED ? Math.floor(Date.now() / 1000) : undefined,
    customer_phone: apiDelivery.customerPhone,
    latitude: apiDelivery.latitude,
    longitude: apiDelivery.longitude,
    package_count: apiDelivery.packageCount,
    special_instructions: apiDelivery.specialInstructions,
  };
}

/**
 * Helper to convert Route (DB format) to IRoute (API format)
 */
function fromDbRoute(dbRoute: Route, deliveries: Delivery[]): IRoute {
  return {
    routeId: dbRoute.route_id,
    driverId: dbRoute.driver_id,
    routeDate: dbRoute.route_date,
    totalDeliveries: dbRoute.delivery_count,
    totalPackages: deliveries.reduce((sum, d) => sum + (d.package_count || 1), 0),
    routeStatus: dbRoute.status as RouteStatus, // Convert DB string literal to API enum
    downloadedAt: dbRoute.created_at,
    deliveries: deliveries.map((d) => fromDbDelivery(d)),
  };
}

/**
 * Helper to convert Delivery (DB format) to IDelivery (API format)
 */
function fromDbDelivery(dbDelivery: Delivery): IDelivery {
  return {
    deliveryId: dbDelivery.delivery_id,
    routeId: dbDelivery.route_id,
    sequenceNumber: dbDelivery.sequence,
    customerName: dbDelivery.customer_name,
    address: dbDelivery.address,
    deliveryStatus: dbDelivery.status as DeliveryStatus, // Convert DB string literal to API enum
    ...(dbDelivery.customer_phone ? { customerPhone: dbDelivery.customer_phone } : {}),
    ...(dbDelivery.latitude !== undefined ? { latitude: dbDelivery.latitude } : {}),
    ...(dbDelivery.longitude !== undefined ? { longitude: dbDelivery.longitude } : {}),
    packageCount: dbDelivery.package_count || 1,
    specialInstructions: dbDelivery.special_instructions,
  };
}

/**
 * Route Repository
 *
 * Provides data access for Route entities.
 * Extended with Story 3.1 functionality for route download and management.
 *
 * **BREAKING CHANGE:** All methods are now async and return Promises.
 * Callers must use await/async when calling repository methods.
 */
export class RouteRepository extends BaseRepository<Route> {
  protected readonly allowedOrderColumns = ROUTE_ALLOWED_COLUMNS;
  private deliveryRepo: DeliveryRepository;

  constructor() {
    super('routes');
    this.deliveryRepo = new DeliveryRepository();
  }

  /**
   * Find current (today's) route for driver with deliveries
   *
   * **ASYNC:** This method is now async. Use await when calling.
   *
   * @param driverId - Driver UUID
   * @returns Route with deliveries or null if not found
   * @reference Story 3.1: Task 1, Subtask 1.2
   */
  public async findCurrentRoute(driverId: string): Promise<IRoute | null> {
    const today = Math.floor(Date.now() / 1000);
    const dayStart = today - (today % 86400); // Start of today

    // Find route for today
    const sql = `
      SELECT * FROM routes
      WHERE driver_id = ? AND route_date >= ?
      ORDER BY route_date DESC
      LIMIT 1
    `;
    const result = await this.db.execute<Route>(sql, [driverId, dayStart]);
    const routeRows = result.rows?._array || [];

    if (routeRows.length === 0) {
      return null;
    }

    const route = routeRows[0];

    // Fetch deliveries for this route
    const deliveries = await this.deliveryRepo.findByRouteId(route.route_id);

    return fromDbRoute(route, deliveries);
  }

  /**
   * Find a route by route_id (UUID from backend) with deliveries
   *
   * **ASYNC:** This method is now async. Use await when calling.
   *
   * @param routeId - Route UUID
   * @returns Route with deliveries or null if not found
   */
  public async findByRouteIdWithDeliveries(routeId: string): Promise<IRoute | null> {
    const route = await this.findOneBy('route_id', routeId);
    if (!route) {
      return null;
    }

    const deliveries = await this.deliveryRepo.findByRouteId(routeId);
    return fromDbRoute(route, deliveries);
  }

  /**
   * Save route and associated deliveries in a transaction
   *
   * **ASYNC:** This method is now async. Use await when calling.
   *
   * @param apiRoute - Route data from API
   * @returns Insert result
   * @reference Story 3.1: Task 1, Subtask 1.3
   */
  public async saveRoute(apiRoute: IRoute): Promise<InsertResult> {
    const dbRoute = toDbRoute(apiRoute);

    // Check if route already exists
    const existingRoute = await this.findOneBy('route_id', apiRoute.routeId);

    let routeInsertId: number;

    if (existingRoute) {
      // Update existing route
      await this.update(existingRoute.id, dbRoute);
      routeInsertId = existingRoute.id;
    } else {
      // Insert new route
      const routeResult = await this.insert(dbRoute);
      routeInsertId = routeResult.insertId;
    }

    // Delete existing deliveries for this route (for updates)
    await this.deliveryRepo.deleteWhere({ route_id: apiRoute.routeId } as any);

    // Insert deliveries in batch
    const dbDeliveries = apiRoute.deliveries.map(toDbDelivery);
    if (dbDeliveries.length > 0) {
      await this.deliveryRepo.insertBulk(dbDeliveries);
    }

    return {
      insertId: routeInsertId,
      rowsAffected: 1,
    };
  }

  /**
   * Find a route by route_id (UUID from backend)
   *
   * **ASYNC:** This method is now async. Use await when calling.
   *
   * @param routeId - Route UUID
   * @returns Route or null if not found
   */
  public async findByRouteId(routeId: string): Promise<Route | null> {
    return this.findOneBy('route_id', routeId);
  }

  /**
   * Find all routes for a specific driver
   *
   * **ASYNC:** This method is now async. Use await when calling.
   *
   * @param driverId - Driver UUID
   * @param options - Optional repository options
   * @returns Array of routes
   */
  public async findByDriverId(driverId: string, options?: { status?: Route['status'] }): Promise<Route[]> {
    const where: any = { driver_id: driverId };
    if (options?.status) {
      where.status = options.status;
    }
    return this.findAll(undefined, where);
  }

  /**
   * Find routes by status
   *
   * **ASYNC:** This method is now async. Use await when calling.
   *
   * @param status - Route status
   * @returns Array of routes
   */
  public async findByStatus(status: Route['status']): Promise<Route[]> {
    return this.findAll({ orderBy: 'route_date', orderDirection: 'DESC' }, { status });
  }

  /**
   * Find routes for a specific date
   *
   * **ASYNC:** This method is now async. Use await when calling.
   *
   * @param date - Unix timestamp for the date
   * @returns Array of routes
   */
  public async findByDate(date: number): Promise<Route[]> {
    return this.findBy('route_date', date);
  }

  /**
   * Find in-progress routes
   *
   * **ASYNC:** This method is now async. Use await when calling.
   *
   * @returns Array of in-progress routes
   */
  public async findInProgress(): Promise<Route[]> {
    return this.findByStatus('in_progress');
  }

  /**
   * Update route status
   *
   * **ASYNC:** This method is now async. Use await when calling.
   *
   * @param id - Route ID
   * @param status - New status
   */
  public async updateStatus(id: number, status: Route['status']): Promise<void> {
    const updated_at = Math.floor(Date.now() / 1000);
    await this.update(id, { status, updated_at });
  }

  /**
   * Update route status by route_id
   *
   * **ASYNC:** This method is now async. Use await when calling.
   *
   * @param routeId - Route UUID
   * @param status - New status
   * @reference Story 3.1: Task 1, Subtask 1.3
   */
  public async updateRouteStatus(routeId: string, status: Route['status']): Promise<void> {
    const route = await this.findByRouteId(routeId);
    if (route) {
      await this.updateStatus(route.id, status);
    }
  }

  /**
   * Create a new route with timestamps
   *
   * **ASYNC:** This method is now async. Use await when calling.
   *
   * @param routeData - Route data (without timestamps)
   * @returns Insert result
   */
  public async createWithTimestamps(
    routeData: Omit<Route, 'id' | 'created_at' | 'updated_at'>
  ): Promise<InsertResult> {
    const now = Math.floor(Date.now() / 1000);
    return this.insert({
      ...routeData,
      created_at: now,
      updated_at: now,
    } as Omit<Route, 'id'>);
  }
}

/**
 * Singleton instance getter
 */
export const getRouteRepository = (): RouteRepository => {
  return new RouteRepository();
};

export default RouteRepository;
