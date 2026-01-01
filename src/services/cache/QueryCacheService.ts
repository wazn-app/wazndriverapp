/**
 * Query Cache Service
 *
 * In-memory LRU cache for database query results.
 * Reduces redundant database queries for frequently accessed data.
 *
 * @reference Story 2.3: Offline Data Storage - Task 4
 */

/**
 * Cache entry with timestamp for TTL expiration
 */
interface CacheEntry<T> {
  data: T;
  timestamp: number;
  hitCount: number;
}

/**
 * Cache configuration options
 */
export interface CacheConfig {
  maxSize: number; // Maximum number of entries
  defaultTTL: number; // Default TTL in milliseconds
  enableStats: boolean; // Enable cache statistics
}

/**
 * Cache statistics
 */
export interface CacheStats {
  hits: number;
  misses: number;
  size: number;
  hitRate: number;
}

/**
 * Default cache configuration
 */
const DEFAULT_CONFIG: CacheConfig = {
  maxSize: 100,
  defaultTTL: 5 * 60 * 1000, // 5 minutes
  enableStats: true,
};

/**
 * Query Cache Service
 *
 * Singleton service providing in-memory LRU caching.
 */
export class QueryCacheService {
  private static instance: QueryCacheService;
  private cache: Map<string, CacheEntry<any>>;
  private config: CacheConfig;
  private hits: number = 0;
  private misses: number = 0;

  private constructor(config: Partial<CacheConfig> = {}) {
    this.cache = new Map();
    this.config = { ...DEFAULT_CONFIG, ...config };
  }

  public static getInstance(config?: Partial<CacheConfig>): QueryCacheService {
    if (!QueryCacheService.instance) {
      QueryCacheService.instance = new QueryCacheService(config);
    }
    return QueryCacheService.instance;
  }

  public static resetInstance(): void {
    QueryCacheService.instance = null as any;
  }

  /**
   * Get cached value by key
   *
   * @param key - Cache key
   * @param ttl - Optional TTL override in milliseconds
   * @returns Cached value or null if not found/expired
   */
  public get<T>(key: string, ttl?: number): T | null {
    const entry = this.cache.get(key);

    if (!entry) {
      this.misses++;
      return null;
    }

    const now = Date.now();
    const entryTTL = ttl ?? this.config.defaultTTL;

    // Check if entry has expired
    if (now - entry.timestamp > entryTTL) {
      this.cache.delete(key);
      this.misses++;
      return null;
    }

    // Update hit count and LRU position
    entry.hitCount++;
    this.cache.delete(key);
    this.cache.set(key, entry);
    this.hits++;

    return entry.data as T;
  }

  /**
   * Set value in cache
   *
   * @param key - Cache key
   * @param value - Value to cache
   * @param ttl - Optional TTL override in milliseconds
   */
  public set<T>(key: string, value: T, ttl?: number): void {
    // Enforce max size by removing oldest entries
    if (this.cache.size >= this.config.maxSize && !this.cache.has(key)) {
      this.evictLRU();
    }

    this.cache.set(key, {
      data: value,
      timestamp: Date.now(),
      hitCount: 0,
    });
  }

  /**
   * Check if key exists and is not expired
   *
   * @param key - Cache key
   * @param ttl - Optional TTL override
   * @returns true if key exists and is valid
   */
  public has(key: string, ttl?: number): boolean {
    const entry = this.cache.get(key);
    if (!entry) {
      return false;
    }

    const now = Date.now();
    const entryTTL = ttl ?? this.config.defaultTTL;

    if (now - entry.timestamp > entryTTL) {
      this.cache.delete(key);
      return false;
    }

    return true;
  }

  /**
   * Remove entry from cache
   *
   * @param key - Cache key to remove
   * @returns true if entry was removed
   */
  public delete(key: string): boolean {
    return this.cache.delete(key);
  }

  /**
   * Clear all cache entries
   */
  public clear(): void {
    this.cache.clear();
    this.hits = 0;
    this.misses = 0;
  }

  /**
   * Clear entries matching a pattern
   *
   * @param pattern - Key pattern (supports * wildcard)
   */
  public clearPattern(pattern: string): void {
    const regex = new RegExp(
      '^' + pattern.replace(/\*/g, '.*').replace(/\?/g, '.') + '$'
    );

    for (const key of this.cache.keys()) {
      if (regex.test(key)) {
        this.cache.delete(key);
      }
    }
  }

  /**
   * Invalidate cache for a specific entity type
   *
   * @param entityType - Entity type (e.g., 'delivery', 'route')
   */
  public invalidateEntityType(entityType: string): void {
    this.clearPattern(`${entityType}:*`);
  }

  /**
   * Get cache statistics
   */
  public getStats(): CacheStats {
    const total = this.hits + this.misses;
    return {
      hits: this.hits,
      misses: this.misses,
      size: this.cache.size,
      hitRate: total > 0 ? this.hits / total : 0,
    };
  }

  /**
   * Get or set pattern - cache-aside pattern
   *
   * @param key - Cache key
   * @param factory - Function to generate value if not cached
   * @param ttl - Optional TTL override
   * @returns Cached or newly generated value
   */
  public async getOrSet<T>(
    key: string,
    factory: () => T | Promise<T>,
    ttl?: number
  ): Promise<T> {
    const cached = this.get<T>(key, ttl);
    if (cached !== null) {
      return cached;
    }

    const value = await factory();
    this.set(key, value, ttl);
    return value;
  }

  /**
   * Generate cache key from components
   *
   * @param parts - Key components
   * @returns Cache key string
   */
  public static generateKey(...parts: (string | number)[]): string {
    return parts.join(':');
  }

  /**
   * Evict least recently used entry
   */
  private evictLRU(): void {
    // Map maintains insertion order, so first key is LRU
    const firstKey = this.cache.keys().next().value;
    if (firstKey) {
      this.cache.delete(firstKey);
    }
  }

  /**
   * Clean up expired entries
   */
  public cleanup(): number {
    const now = Date.now();
    let removed = 0;

    for (const [key, entry] of this.cache.entries()) {
      if (now - entry.timestamp > this.config.defaultTTL) {
        this.cache.delete(key);
        removed++;
      }
    }

    return removed;
  }
}

/**
 * Cache key generator helpers
 */
export const CacheKeys = {
  delivery: {
    byId: (id: string) => QueryCacheService.generateKey('delivery', 'id', id),
    byRoute: (routeId: string) => QueryCacheService.generateKey('delivery', 'route', routeId),
    byStatus: (status: string) => QueryCacheService.generateKey('delivery', 'status', status),
  },
  route: {
    byId: (id: string) => QueryCacheService.generateKey('route', 'id', id),
    byDriver: (driverId: string) => QueryCacheService.generateKey('route', 'driver', driverId),
    active: (driverId: string) => QueryCacheService.generateKey('route', 'active', driverId),
  },
  cash: {
    byDelivery: (deliveryId: string) => QueryCacheService.generateKey('cash', 'delivery', deliveryId),
    totals: (deliveryId: string) => QueryCacheService.generateKey('cash', 'totals', deliveryId),
  },
};

export default QueryCacheService;
