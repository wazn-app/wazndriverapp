/**
 * Query Cache Service Tests
 *
 * @reference Story 2.3: Offline Data Storage - Task 4
 */

import { QueryCacheService, CacheKeys } from '../QueryCacheService';

describe('QueryCacheService', () => {
  let service: QueryCacheService;

  beforeEach(() => {
    jest.clearAllMocks();
    QueryCacheService.resetInstance();
    service = QueryCacheService.getInstance({ maxSize: 5, defaultTTL: 1000 });
  });

  describe('singleton pattern', () => {
    it('should return same instance', () => {
      const instance1 = QueryCacheService.getInstance();
      const instance2 = QueryCacheService.getInstance();
      expect(instance1).toBe(instance2);
    });

    it('should reset instance', () => {
      const instance1 = QueryCacheService.getInstance();
      QueryCacheService.resetInstance();
      const instance2 = QueryCacheService.getInstance();
      expect(instance1).not.toBe(instance2);
    });
  });

  describe('basic cache operations', () => {
    it('should store and retrieve values', () => {
      service.set('test-key', { data: 'test-value' });
      const result = service.get<{ data: string }>('test-key');
      expect(result).toEqual({ data: 'test-value' });
    });

    it('should return null for non-existent keys', () => {
      const result = service.get('non-existent');
      expect(result).toBeNull();
    });

    it('should overwrite existing values', () => {
      service.set('key', 'value1');
      service.set('key', 'value2');
      const result = service.get('key');
      expect(result).toBe('value2');
    });

    it('should delete values', () => {
      service.set('key', 'value');
      const deleted = service.delete('key');
      expect(deleted).toBe(true);
      expect(service.get('key')).toBeNull();
    });

    it('should return false when deleting non-existent key', () => {
      const deleted = service.delete('non-existent');
      expect(deleted).toBe(false);
    });
  });

  describe('TTL expiration', () => {
    beforeEach(() => {
      jest.useFakeTimers();
    });

    afterEach(() => {
      jest.useRealTimers();
    });

    it('should expire entries after TTL', () => {
      service.set('key', 'value', 1000);

      jest.advanceTimersByTime(500);
      expect(service.get('key', 1000)).toBe('value');

      jest.advanceTimersByTime(600);
      expect(service.get('key', 1000)).toBeNull();
    });

    it('should support custom TTL per entry', () => {
      service.set('short', 'value1', 500);
      service.set('long', 'value2', 2000);

      jest.advanceTimersByTime(600);
      expect(service.get('short', 500)).toBeNull();
      expect(service.get('long', 2000)).toBe('value2');
    });

    it('should cleanup expired entries', () => {
      service.set('key1', 'value1');
      service.set('key2', 'value2');

      jest.advanceTimersByTime(1500);

      const removed = service.cleanup();
      expect(removed).toBe(2);
      expect(service.getStats().size).toBe(0);
    });
  });

  describe('LRU eviction', () => {
    it('should evict oldest entry when max size exceeded', () => {
      // Fill cache to max size
      for (let i = 0; i < 5; i++) {
        service.set(`key${i}`, `value${i}`);
      }

      // Add one more - should evict key0
      service.set('key5', 'value5');

      expect(service.get('key0')).toBeNull();
      expect(service.get('key1')).toBe('value1');
      expect(service.get('key5')).toBe('value5');
      expect(service.getStats().size).toBe(5);
    });

    it('should update LRU on get', () => {
      service.set('key1', 'value1');
      service.set('key2', 'value2');
      service.set('key3', 'value3');
      service.set('key4', 'value4');
      service.set('key5', 'value5');

      // Access key1 to make it more recently used
      service.get('key1');

      // Add one more - should evict key2 (next oldest)
      service.set('key6', 'value6');

      expect(service.get('key1')).toBe('value1');
      expect(service.get('key2')).toBeNull();
    });
  });

  describe('cache statistics', () => {
    it('should track hits and misses', () => {
      service.set('key', 'value');

      service.get('key'); // hit
      service.get('key'); // hit
      service.get('missing'); // miss

      const stats = service.getStats();
      expect(stats.hits).toBe(2);
      expect(stats.misses).toBe(1);
      expect(stats.hitRate).toBe(2 / 3);
    });

    it('should calculate hit rate correctly', () => {
      service.set('key1', 'value1');
      service.set('key2', 'value2');

      service.get('key1'); // hit
      service.get('missing1'); // miss
      service.get('key2'); // hit
      service.get('missing2'); // miss

      const stats = service.getStats();
      expect(stats.hitRate).toBe(0.5);
    });

    it('should show cache size', () => {
      service.set('key1', 'value1');
      service.set('key2', 'value2');

      const stats = service.getStats();
      expect(stats.size).toBe(2);
    });

    it('should reset stats on clear', () => {
      service.set('key', 'value');
      service.get('key'); // hit

      service.clear();

      const stats = service.getStats();
      expect(stats.hits).toBe(0);
      expect(stats.misses).toBe(0);
      expect(stats.size).toBe(0);
    });
  });

  describe('has operation', () => {
    beforeEach(() => {
      jest.useFakeTimers();
    });

    afterEach(() => {
      jest.useRealTimers();
    });

    it('should return true for existing keys', () => {
      service.set('key', 'value');
      expect(service.has('key')).toBe(true);
    });

    it('should return false for non-existent keys', () => {
      expect(service.has('missing')).toBe(false);
    });

    it('should return false for expired keys', () => {
      service.set('key', 'value', 1000);
      jest.advanceTimersByTime(1500);
      expect(service.has('key', 1000)).toBe(false);
    });
  });

  describe('pattern-based operations', () => {
    it('should clear entries matching pattern', () => {
      service.set('delivery:id:123', 'data1');
      service.set('delivery:id:456', 'data2');
      service.set('route:id:789', 'data3');

      service.clearPattern('delivery:*');

      expect(service.get('delivery:id:123')).toBeNull();
      expect(service.get('delivery:id:456')).toBeNull();
      expect(service.get('route:id:789')).toBe('data3');
    });

    it('should invalidate entity type', () => {
      service.set('delivery:id:123', 'data1');
      service.set('delivery:route:456', 'data2');
      service.set('route:id:789', 'data3');

      service.invalidateEntityType('delivery');

      expect(service.get('delivery:id:123')).toBeNull();
      expect(service.get('delivery:route:456')).toBeNull();
      expect(service.get('route:id:789')).toBe('data3');
    });
  });

  describe('getOrSet pattern', () => {
    it('should return cached value if exists', async () => {
      const factory = jest.fn().mockReturnValue('computed');
      service.set('key', 'cached');

      const result = await service.getOrSet('key', factory);

      expect(result).toBe('cached');
      expect(factory).not.toHaveBeenCalled();
    });

    it('should compute and cache if not exists', async () => {
      const factory = jest.fn().mockResolvedValue('computed');

      const result = await service.getOrSet('key', factory);

      expect(result).toBe('computed');
      expect(factory).toHaveBeenCalledTimes(1);
      expect(service.get('key')).toBe('computed');
    });

    it('should use custom TTL', async () => {
      const factory = jest.fn().mockResolvedValue('computed');

      await service.getOrSet('key', factory, 500);

      expect(service.get('key', 500)).toBe('computed');
    });
  });

  describe('CacheKeys helpers', () => {
    it('should generate delivery keys', () => {
      expect(CacheKeys.delivery.byId('del-123')).toBe('delivery:id:del-123');
      expect(CacheKeys.delivery.byRoute('route-456')).toBe('delivery:route:route-456');
      expect(CacheKeys.delivery.byStatus('pending')).toBe('delivery:status:pending');
    });

    it('should generate route keys', () => {
      expect(CacheKeys.route.byId('route-123')).toBe('route:id:route-123');
      expect(CacheKeys.route.byDriver('driver-456')).toBe('route:driver:driver-456');
      expect(CacheKeys.route.active('driver-789')).toBe('route:active:driver-789');
    });

    it('should generate cash keys', () => {
      expect(CacheKeys.cash.byDelivery('del-123')).toBe('cash:delivery:del-123');
      expect(CacheKeys.cash.totals('del-123')).toBe('cash:totals:del-123');
    });
  });

  describe('clear operation', () => {
    it('should clear all entries', () => {
      service.set('key1', 'value1');
      service.set('key2', 'value2');
      service.set('key3', 'value3');

      service.clear();

      expect(service.getStats().size).toBe(0);
      expect(service.get('key1')).toBeNull();
      expect(service.get('key2')).toBeNull();
    });

    it('should reset statistics on clear', () => {
      service.set('key', 'value');
      service.get('key'); // hit
      service.get('missing'); // miss

      service.clear();

      const stats = service.getStats();
      expect(stats.hits).toBe(0);
      expect(stats.misses).toBe(0);
    });
  });

  describe('generateKey static method', () => {
    it('should generate key from components', () => {
      expect(QueryCacheService.generateKey('delivery', 'id', '123'))
        .toBe('delivery:id:123');
      expect(QueryCacheService.generateKey('route', 'driver', '456'))
        .toBe('route:driver:456');
    });
  });
});
