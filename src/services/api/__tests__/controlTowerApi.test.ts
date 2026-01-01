/**
 * ControlTowerApi Tests
 *
 * Test suite for the Control Tower API client.
 * Tests request/response handling, interceptors, error handling.
 *
 * @reference Story 2.4: Sync Queue Worker - Task 2
 */

import { ControlTowerApi } from '../controlTowerApi';
import { Store } from '@reduxjs/toolkit';
import axios from 'axios';

// Mock axios
jest.mock('axios');

// Mock Redux store
const mockStore = {
  getState: jest.fn(),
  dispatch: jest.fn(),
} as unknown as Store<any>;

describe('ControlTowerApi', () => {
  let api: ControlTowerApi;
  const mockAxiosCreate = axios.create as jest.Mock;
  const mockAxiosInstance = {
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
    patch: jest.fn(),
    delete: jest.fn(),
    interceptors: {
      request: { use: jest.fn() },
      response: { use: jest.fn() },
    },
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockAxiosCreate.mockReturnValue(mockAxiosInstance as any);
    mockStore.getState = jest.fn(() => ({
      auth: { token: 'test-jwt-token' },
    }));

    api = new ControlTowerApi(mockStore, 'https://api.test.com/v1');
  });

  describe('constructor', () => {
    it('should create axios instance with base URL and timeout', () => {
      expect(mockAxiosCreate).toHaveBeenCalledWith({
        baseURL: 'https://api.test.com/v1',
        timeout: 10000,
        headers: {
          'Content-Type': 'application/json',
        },
      });
    });

    it('should setup request and response interceptors', () => {
      expect(mockAxiosInstance.interceptors.request.use).toHaveBeenCalled();
      expect(mockAxiosInstance.interceptors.response.use).toHaveBeenCalled();
    });
  });

  describe('request interceptor', () => {
    it('should add Authorization header with JWT token from store', () => {
      // Get the request interceptor use calls
      const requestUseCalls = mockAxiosInstance.interceptors.request.use as jest.Mock;
      const onFulfilled = requestUseCalls.mock.calls[0][0];

      const config: any = { headers: {} };
      const result = onFulfilled(config);

      expect(result.headers.Authorization).toBe('Bearer test-jwt-token');
    });

    it('should not add Authorization header when token is missing', () => {
      mockStore.getState = jest.fn(() => ({
        auth: { token: null },
      }));

      api = new ControlTowerApi(mockStore, 'https://api.test.com/v1');

      const requestUseCalls = mockAxiosInstance.interceptors.request.use as jest.Mock;
      const onFulfilled = requestUseCalls.mock.calls[1][0];

      const config: any = { headers: {} };
      const result = onFulfilled(config);

      expect(result.headers.Authorization).toBeUndefined();
    });
  });

  describe('response interceptor', () => {
    it('should pass through successful responses', () => {
      const responseUseCalls = mockAxiosInstance.interceptors.response.use as jest.Mock;
      const onFulfilled = responseUseCalls.mock.calls[0][0];

      const response = { data: { success: true }, status: 200 };
      const result = onFulfilled(response);

      expect(result).toEqual(response);
    });

    it('should handle 401 errors and reject', async () => {
      const responseUseCalls = mockAxiosInstance.interceptors.response.use as jest.Mock;
      const onRejected = responseUseCalls.mock.calls[0][1];

      const error = {
        response: { status: 401, data: { message: 'Unauthorized' } },
      };

      await expect(onRejected(error)).rejects.toEqual(error);
    });
  });

  describe('get method', () => {
    it('should make GET request and return data', async () => {
      const mockData = { id: 1, name: 'Test' };
      mockAxiosInstance.get.mockResolvedValue({ data: mockData });

      const result = await api.get('/test');

      expect(mockAxiosInstance.get).toHaveBeenCalledWith('/test', { params: undefined });
      expect(result).toEqual(mockData);
    });

    it('should pass query parameters', async () => {
      const mockData = { results: [] };
      mockAxiosInstance.get.mockResolvedValue({ data: mockData });

      const params = { page: 1, limit: 10 };
      await api.get('/test', params);

      expect(mockAxiosInstance.get).toHaveBeenCalledWith('/test', { params });
    });
  });

  describe('post method', () => {
    it('should make POST request and return data', async () => {
      const mockData = { id: 1, created: true };
      const payload = { name: 'New Item' };
      mockAxiosInstance.post.mockResolvedValue({ data: mockData });

      const result = await api.post('/test', payload);

      expect(mockAxiosInstance.post).toHaveBeenCalledWith('/test', payload);
      expect(result).toEqual(mockData);
    });
  });

  describe('put method', () => {
    it('should make PUT request and return data', async () => {
      const mockData = { id: 1, updated: true };
      const payload = { name: 'Updated Item' };
      mockAxiosInstance.put.mockResolvedValue({ data: mockData });

      const result = await api.put('/test/1', payload);

      expect(mockAxiosInstance.put).toHaveBeenCalledWith('/test/1', payload);
      expect(result).toEqual(mockData);
    });
  });

  describe('patch method', () => {
    it('should make PATCH request and return data', async () => {
      const mockData = { id: 1, patched: true };
      const payload = { status: 'active' };
      mockAxiosInstance.patch.mockResolvedValue({ data: mockData });

      const result = await api.patch('/test/1', payload);

      expect(mockAxiosInstance.patch).toHaveBeenCalledWith('/test/1', payload);
      expect(result).toEqual(mockData);
    });
  });

  describe('delete method', () => {
    it('should make DELETE request and return data', async () => {
      const mockData = { deleted: true };
      mockAxiosInstance.delete.mockResolvedValue({ data: mockData });

      const result = await api.delete('/test/1');

      expect(mockAxiosInstance.delete).toHaveBeenCalledWith('/test/1');
      expect(result).toEqual(mockData);
    });
  });

  describe('error handling', () => {
    it('should handle network errors', async () => {
      const networkError = new Error('Network Error');
      mockAxiosInstance.get.mockRejectedValue(networkError);

      await expect(api.get('/test')).rejects.toThrow('Network Error');
    });

    it('should handle 4xx client errors', async () => {
      const clientError = {
        response: { status: 400, data: { error: 'Bad Request' } },
      };
      mockAxiosInstance.get.mockRejectedValue(clientError);

      await expect(api.get('/test')).rejects.toEqual(clientError);
    });

    it('should handle 5xx server errors', async () => {
      const serverError = {
        response: { status: 500, data: { error: 'Internal Server Error' } },
      };
      mockAxiosInstance.get.mockRejectedValue(serverError);

      await expect(api.get('/test')).rejects.toEqual(serverError);
    });
  });
});
