/**
 * ConnectivityMonitor Unit Tests
 *
 * Tests the network connectivity monitoring service.
 * Uses mocked @capacitor/network to verify Redux integration.
 *
 * @reference Story 0.6: Network Connectivity Migration
 */

import { ConnectivityMonitor } from '../ConnectivityMonitor';
import { store } from '@/core/store/store';
import { setConnectivity, updatePendingCount } from '@/features/offline/slice/offlineSlice';

// Mock @capacitor/network
jest.mock('@capacitor/network', () => ({
  Network: {
    getStatus: jest.fn(),
    addListener: jest.fn(),
  },
}));

import { Network } from '@capacitor/network';

// Helper type for mocked Network
type MockedNetwork = {
  getStatus: jest.Mock;
  addListener: jest.Mock;
};

// Mock PluginListenerHandle
const mockListenerHandle = {
  remove: jest.fn().mockResolvedValue(undefined),
};

describe('ConnectivityMonitor', () => {
  let monitor: ConnectivityMonitor;
  let mockedNetwork: MockedNetwork;

  beforeEach(() => {
    jest.clearAllMocks();
    monitor = new ConnectivityMonitor(store);
    mockedNetwork = Network as unknown as MockedNetwork;

    // Default mock implementations
    mockedNetwork.getStatus.mockResolvedValue({
      connected: true,
      connectionType: 'wifi',
    });
    // addListener returns a promise that resolves to the listener handle
    mockedNetwork.addListener.mockResolvedValue(mockListenerHandle);
  });

  afterEach(async () => {
    await monitor.stopMonitoring();
    // Reset the mock for the next test
    mockListenerHandle.remove.mockClear();
  });

  describe('initialization', () => {
    it('should create instance with store', () => {
      expect(monitor).toBeInstanceOf(ConnectivityMonitor);
    });

    it('should have initial state of not monitoring', () => {
      expect(monitor.isMonitoring()).toBe(false);
    });
  });

  describe('checkConnectivity', () => {
    it('should dispatch setConnectivity(true) when network is connected', async () => {
      mockedNetwork.getStatus.mockResolvedValue({
        connected: true,
        connectionType: 'wifi',
      });

      await monitor.checkConnectivity();

      const state = store.getState();
      expect(state.offline.isConnected).toBe(true);
    });

    it('should dispatch setConnectivity(false) when network is disconnected', async () => {
      mockedNetwork.getStatus.mockResolvedValue({
        connected: false,
        connectionType: 'none',
      });

      await monitor.checkConnectivity();

      const state = store.getState();
      expect(state.offline.isConnected).toBe(false);
    });

    it('should handle connection type wifi', async () => {
      mockedNetwork.getStatus.mockResolvedValue({
        connected: true,
        connectionType: 'wifi',
      });

      const result = await monitor.checkConnectivity();

      const state = store.getState();
      expect(state.offline.isConnected).toBe(true);
      expect(result.type).toBe('wifi');
    });

    it('should handle connection type cellular', async () => {
      mockedNetwork.getStatus.mockResolvedValue({
        connected: true,
        connectionType: 'cellular',
      });

      const result = await monitor.checkConnectivity();

      const state = store.getState();
      expect(state.offline.isConnected).toBe(true);
      expect(result.type).toBe('cellular');
    });

    it('should handle fetch errors gracefully', async () => {
      mockedNetwork.getStatus.mockRejectedValue(new Error('Network error'));

      await expect(monitor.checkConnectivity()).resolves.not.toThrow();

      const state = store.getState();
      expect(state.offline.isConnected).toBe(false);
    });

    it('should return status with isInternetReachable mapped to connected', async () => {
      mockedNetwork.getStatus.mockResolvedValue({
        connected: true,
        connectionType: 'wifi',
      });

      const result = await monitor.checkConnectivity();

      expect(result.isConnected).toBe(true);
      expect(result.isInternetReachable).toBe(true);
      expect(result.type).toBe('wifi');
    });
  });

  describe('startMonitoring', () => {
    it('should begin monitoring connectivity', async () => {
      await monitor.startMonitoring();

      expect(monitor.isMonitoring()).toBe(true);
      expect(mockedNetwork.addListener).toHaveBeenCalledWith(
        'networkStatusChange',
        expect.any(Function)
      );
    });

    it('should dispatch connectivity changes from listener', async () => {
      let listenerCallback: ((status: any) => void) | null = null;

      mockedNetwork.addListener.mockImplementation((event, callback) => {
        listenerCallback = callback as any;
        return Promise.resolve();
      });

      mockedNetwork.getStatus.mockResolvedValue({
        connected: false,
        connectionType: 'none',
      });

      await monitor.startMonitoring();

      // Simulate connectivity change
      if (listenerCallback) {
        listenerCallback({
          connected: true,
          connectionType: 'wifi',
        });
      }

      const state = store.getState();
      expect(state.offline.isConnected).toBe(true);
    });

    it('should not start monitoring if already monitoring', async () => {
      await monitor.startMonitoring();
      const callCountBefore = mockedNetwork.addListener.mock.calls.length;

      await monitor.startMonitoring();
      const callCountAfter = mockedNetwork.addListener.mock.calls.length;

      expect(callCountBefore).toBe(callCountAfter);
    });
  });

  describe('stopMonitoring', () => {
    it('should stop monitoring and cleanup specific listener', async () => {
      await monitor.startMonitoring();
      await monitor.stopMonitoring();

      expect(monitor.isMonitoring()).toBe(false);
      expect(mockListenerHandle.remove).toHaveBeenCalled();
    });

    it('should handle stop when not monitoring', async () => {
      await expect(monitor.stopMonitoring()).resolves.not.toThrow();
      expect(monitor.isMonitoring()).toBe(false);
    });

    it('should not call remove if not monitoring', async () => {
      await monitor.stopMonitoring();

      expect(mockListenerHandle.remove).not.toHaveBeenCalled();
    });
  });

  describe('updatePendingCount', () => {
    it('should dispatch updatePendingCount action', () => {
      const pendingCount = 5;
      monitor.updatePendingCount(pendingCount);

      const state = store.getState();
      expect(state.offline.pendingSyncCount).toBe(pendingCount);
    });
  });

  describe('getCurrentStatus', () => {
    it('should return current connectivity status', async () => {
      mockedNetwork.getStatus.mockResolvedValue({
        connected: true,
        connectionType: 'wifi',
      });

      const status = await monitor.getCurrentStatus();

      expect(status).toEqual({
        isConnected: true,
        isInternetReachable: true,
        type: 'wifi',
      });
    });

    it('should return false for isConnected when network unavailable', async () => {
      mockedNetwork.getStatus.mockResolvedValue({
        connected: false,
        connectionType: 'none',
      });

      const status = await monitor.getCurrentStatus();

      expect(status.isConnected).toBe(false);
      expect(status.isInternetReachable).toBe(false);
    });

    it('should map connection type correctly', async () => {
      mockedNetwork.getStatus.mockResolvedValue({
        connected: true,
        connectionType: 'cellular',
      });

      const status = await monitor.getCurrentStatus();

      expect(status.type).toBe('cellular');
    });
  });

  describe('edge cases', () => {
    it('should transition from offline to online correctly', async () => {
      let listenerCallback: ((status: any) => void) | null = null;

      mockedNetwork.addListener.mockImplementation((event, callback) => {
        listenerCallback = callback as any;
        return Promise.resolve();
      });

      // Start offline
      mockedNetwork.getStatus.mockResolvedValue({
        connected: false,
        connectionType: 'none',
      });

      await monitor.startMonitoring();

      let state = store.getState();
      expect(state.offline.isConnected).toBe(false);

      // Add some pending items
      store.dispatch(updatePendingCount(3));
      state = store.getState();
      expect(state.offline.pendingSyncCount).toBe(3);

      // Go online - simulate network status change event
      if (listenerCallback) {
        listenerCallback({
          connected: true,
          connectionType: 'wifi',
        });
      }

      state = store.getState();
      expect(state.offline.isConnected).toBe(true);
      expect(state.offline.pendingSyncCount).toBe(3); // Preserved
    });

    it('should transition from online to offline correctly', async () => {
      let listenerCallback: ((status: any) => void) | null = null;

      mockedNetwork.addListener.mockImplementation((event, callback) => {
        listenerCallback = callback as any;
        return Promise.resolve();
      });

      // Start online
      mockedNetwork.getStatus.mockResolvedValue({
        connected: true,
        connectionType: 'wifi',
      });

      await monitor.startMonitoring();

      let state = store.getState();
      expect(state.offline.isConnected).toBe(true);

      // Go offline - simulate network status change event
      if (listenerCallback) {
        listenerCallback({
          connected: false,
          connectionType: 'none',
        });
      }

      state = store.getState();
      expect(state.offline.isConnected).toBe(false);
    });

    it('should handle wifi to cellular transition', async () => {
      let listenerCallback: ((status: any) => void) | null = null;

      mockedNetwork.addListener.mockImplementation((event, callback) => {
        listenerCallback = callback as any;
        return Promise.resolve();
      });

      mockedNetwork.getStatus.mockResolvedValue({
        connected: true,
        connectionType: 'wifi',
      });

      await monitor.startMonitoring();

      let state = store.getState();
      expect(state.offline.isConnected).toBe(true);

      // Transition to cellular - still connected
      if (listenerCallback) {
        listenerCallback({
          connected: true,
          connectionType: 'cellular',
        });
      }

      state = store.getState();
      expect(state.offline.isConnected).toBe(true); // Still connected
    });

    it('should handle getCurrentStatus errors gracefully', async () => {
      mockedNetwork.getStatus.mockRejectedValue(new Error('Network error'));

      const status = await monitor.getCurrentStatus();

      expect(status.isConnected).toBe(false);
      expect(status.isInternetReachable).toBe(false);
      expect(status.type).toBe('none');
    });
  });
});
