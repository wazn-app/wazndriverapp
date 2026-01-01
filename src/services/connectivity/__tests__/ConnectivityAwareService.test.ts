/**
 * Connectivity Aware Service Tests
 *
 * @reference Story 2.3: Offline Data Storage - Task 5
 */

import {
  ConnectivityAwareService,
  isOnline,
  waitForOnline,
  type IConnectivityMonitor,
  type ConnectivityChangeEvent,
} from '../ConnectivityAwareService';

// Mock monitor for testing
class TestConnectivityMonitor implements IConnectivityMonitor {
  private status: 'online' | 'offline' | 'unknown' = 'unknown';
  private listeners: Set<(event: ConnectivityChangeEvent) => void> = new Set();

  getCurrentStatus(): 'online' | 'offline' | 'unknown' {
    return this.status;
  }

  setStatus(status: 'online' | 'offline' | 'unknown'): void {
    const previousStatus = this.status;
    this.status = status;

    const event: ConnectivityChangeEvent = {
      status,
      previousStatus,
      timestamp: Date.now(),
    };

    this.listeners.forEach(listener => listener(event));
  }

  addListener(
    listener: (event: ConnectivityChangeEvent) => void
  ): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  removeListener(
    listener: (event: ConnectivityChangeEvent) => void
  ): void {
    this.listeners.delete(listener);
  }
}

describe('ConnectivityAwareService', () => {
  let service: ConnectivityAwareService;
  let mockMonitor: TestConnectivityMonitor;

  beforeEach(() => {
    jest.clearAllMocks();
    ConnectivityAwareService.resetInstance();
    mockMonitor = new TestConnectivityMonitor();
    service = ConnectivityAwareService.getInstance(mockMonitor);
  });

  afterEach(() => {
    service.removeAllListeners();
  });

  describe('singleton pattern', () => {
    it('should return same instance', () => {
      const instance1 = ConnectivityAwareService.getInstance();
      const instance2 = ConnectivityAwareService.getInstance();
      expect(instance1).toBe(instance2);
    });

    it('should reset instance', () => {
      const instance1 = ConnectivityAwareService.getInstance();
      ConnectivityAwareService.resetInstance();
      const instance2 = ConnectivityAwareService.getInstance();
      expect(instance1).not.toBe(instance2);
    });
  });

  describe('status checking', () => {
    it('should return current status', () => {
      mockMonitor.setStatus('online');
      expect(service.getCurrentStatus()).toBe('online');

      mockMonitor.setStatus('offline');
      expect(service.getCurrentStatus()).toBe('offline');
    });

    it('should return true for isOnline when online', () => {
      mockMonitor.setStatus('online');
      expect(service.isOnline()).toBe(true);
      expect(service.isOffline()).toBe(false);
    });

    it('should return false for isOnline when offline', () => {
      mockMonitor.setStatus('offline');
      expect(service.isOnline()).toBe(false);
      expect(service.isOffline()).toBe(true);
    });

    it('should return false for both when unknown', () => {
      mockMonitor.setStatus('unknown');
      expect(service.isOnline()).toBe(false);
      expect(service.isOffline()).toBe(false);
    });
  });

  describe('listeners', () => {
    it('should add listener and notify on status change', (done) => {
      const callback = jest.fn((event) => {
        // Only respond to online status
        if (event.status === 'online') {
          expect(event.previousStatus).toBe('offline');
          done();
        }
      });

      service.addListener('test-listener', callback);
      mockMonitor.setStatus('offline');
      mockMonitor.setStatus('online');
    });

    it('should remove listener by name', () => {
      const callback = jest.fn();

      service.addListener('test-listener', callback);
      service.removeListener('test-listener');

      mockMonitor.setStatus('online');

      expect(callback).not.toHaveBeenCalled();
    });

    it('should return unsubscribe function', () => {
      const callback = jest.fn();

      const unsubscribe = service.addListener('test-listener', callback);
      unsubscribe();

      mockMonitor.setStatus('online');

      expect(callback).not.toHaveBeenCalled();
    });

    it('should remove all listeners', () => {
      const callback1 = jest.fn();
      const callback2 = jest.fn();

      service.addListener('listener1', callback1);
      service.addListener('listener2', callback2);

      service.removeAllListeners();

      mockMonitor.setStatus('online');

      expect(callback1).not.toHaveBeenCalled();
      expect(callback2).not.toHaveBeenCalled();
    });
  });

  describe('whenOnline', () => {
    it('should execute callback immediately when online', async () => {
      mockMonitor.setStatus('online');
      const callback = jest.fn().mockResolvedValue('result');

      const result = await service.whenOnline(callback);

      expect(result).toBe('result');
      expect(callback).toHaveBeenCalledTimes(1);
    });

    it('should wait for online before executing', async () => {
      mockMonitor.setStatus('offline');
      const callback = jest.fn().mockResolvedValue('result');

      const promise = service.whenOnline(callback);

      // Callback should not be called yet
      expect(callback).not.toHaveBeenCalled();

      // Trigger online status
      setTimeout(() => mockMonitor.setStatus('online'), 10);

      const result = await promise;

      expect(result).toBe('result');
      expect(callback).toHaveBeenCalledTimes(1);
    });

    it('should timeout if never comes online', async () => {
      jest.useFakeTimers();

      mockMonitor.setStatus('offline');
      const callback = jest.fn();

      const promise = service.whenOnline(callback);

      // Fast-forward past the 30 second timeout
      jest.advanceTimersByTime(31000);

      await expect(promise).rejects.toThrow('Timeout');
      expect(callback).not.toHaveBeenCalled();

      jest.useRealTimers();
    });
  });

  describe('executeAlways', () => {
    it('should execute callback regardless of connectivity', async () => {
      mockMonitor.setStatus('offline');
      const callback = jest.fn().mockResolvedValue('result');

      const result = await service.executeAlways(callback);

      expect(result).toBe('result');
      expect(callback).toHaveBeenCalledTimes(1);
    });
  });

  describe('createCacheInvalidator', () => {
    it('should call invalidate on offline->online transition', () => {
      const invalidateFn = jest.fn();
      const listener = service.createCacheInvalidator(invalidateFn);

      // Online -> offline: should not invalidate
      const event1: ConnectivityChangeEvent = {
        status: 'offline',
        previousStatus: 'online',
        timestamp: Date.now(),
      };
      listener(event1);
      expect(invalidateFn).not.toHaveBeenCalled();

      // Offline -> online: should invalidate
      const event2: ConnectivityChangeEvent = {
        status: 'online',
        previousStatus: 'offline',
        timestamp: Date.now(),
      };
      listener(event2);
      expect(invalidateFn).toHaveBeenCalledWith('online');
    });

    it('should not invalidate on other transitions', () => {
      const invalidateFn = jest.fn();
      const listener = service.createCacheInvalidator(invalidateFn);

      // Unknown -> online: should not invalidate
      const event: ConnectivityChangeEvent = {
        status: 'online',
        previousStatus: 'unknown',
        timestamp: Date.now(),
      };
      listener(event);
      expect(invalidateFn).not.toHaveBeenCalled();
    });
  });

  describe('getMonitor and setMonitor', () => {
    it('should return current monitor', () => {
      const monitor = service.getMonitor();
      expect(monitor).toBe(mockMonitor);
    });

    it('should set new monitor', () => {
      const newMonitor = new TestConnectivityMonitor();
      newMonitor.setStatus('online');

      service.setMonitor(newMonitor);
      expect(service.getCurrentStatus()).toBe('online');
    });
  });
});

describe('convenience functions', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    ConnectivityAwareService.resetInstance();
  });

  describe('isOnline', () => {
    it('should check connectivity status', () => {
      const monitor = new TestConnectivityMonitor();
      ConnectivityAwareService.getInstance(monitor);

      monitor.setStatus('offline');
      expect(isOnline()).toBe(false);

      monitor.setStatus('online');
      expect(isOnline()).toBe(true);
    });
  });

  describe('waitForOnline', () => {
    it('should wait for online status', async () => {
      const monitor = new TestConnectivityMonitor();
      ConnectivityAwareService.getInstance(monitor);

      monitor.setStatus('offline');
      const callback = jest.fn().mockResolvedValue('result');

      setTimeout(() => monitor.setStatus('online'), 10);

      const result = await waitForOnline(callback);

      expect(result).toBe('result');
    });
  });
});
