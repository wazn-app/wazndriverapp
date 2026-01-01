/**
 * Control Tower API Client
 *
 * HTTP client for communicating with the Control Tower backend API.
 * Handles authentication, request/response interception, and error handling.
 *
 * @reference Story 2.4: Sync Queue Worker - Task 2
 */

import axios, { AxiosInstance, AxiosError, InternalAxiosRequestConfig } from 'axios';
import { Store } from '@reduxjs/toolkit';
import type { RootState } from '@/core/store/store';
import { logout } from '@/features/auth/slice/authSlice';

/**
 * API error response structure
 */
export interface APIErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

/**
 * Control Tower API Client
 *
 * Provides type-safe HTTP methods for API communication.
 * Automatically injects JWT tokens from Redux auth state.
 */
export class ControlTowerApi {
  private client: AxiosInstance;
  private store: Store<RootState>;

  /**
   * Create API client instance
   *
   * @param store - Redux store for auth state
   * @param baseURL - API base URL (e.g., https://api.controltower.waznd.com/v1)
   */
  constructor(store: Store<RootState>, baseURL: string) {
    this.store = store;
    this.client = axios.create({
      baseURL,
      timeout: 10000, // 10 second timeout
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.setupInterceptors();
  }

  /**
   * Setup request/response interceptors
   * - Request: Inject JWT token
   * - Response: Handle errors consistently
   */
  private setupInterceptors(): void {
    // Request interceptor: Add JWT token
    this.client.interceptors.request.use(
      (config: InternalAxiosRequestConfig) => {
        const state = this.store.getState();
        const token = state.auth.token;

        if (token && config.headers) {
          config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
      },
      (error: AxiosError) => Promise.reject(error)
    );

    // Response interceptor: Handle errors
    this.client.interceptors.response.use(
      (response) => response,
      (error: AxiosError) => {
        // Handle 401 unauthorized - token expired or invalid
        // Dispatch logout to clear auth state and redirect to login
        if (error.response?.status === 401) {
          console.warn('[ControlTowerApi] Unauthorized - token expired, dispatching logout');
          this.store.dispatch(logout());
        }

        return Promise.reject(error);
      }
    );
  }

  /**
   * Perform GET request
   *
   * @param url - Endpoint path
   * @param params - Query parameters
   * @returns Response data
   */
  async get<T>(url: string, params?: unknown): Promise<T> {
    const response = await this.client.get<T>(url, { params });
    return response.data;
  }

  /**
   * Perform POST request
   *
   * @param url - Endpoint path
   * @param data - Request body
   * @returns Response data
   */
  async post<T>(url: string, data?: unknown): Promise<T> {
    const response = await this.client.post<T>(url, data);
    return response.data;
  }

  /**
   * Perform PUT request
   *
   * @param url - Endpoint path
   * @param data - Request body
   * @returns Response data
   */
  async put<T>(url: string, data?: unknown): Promise<T> {
    const response = await this.client.put<T>(url, data);
    return response.data;
  }

  /**
   * Perform PATCH request
   *
   * @param url - Endpoint path
   * @param data - Request body
   * @returns Response data
   */
  async patch<T>(url: string, data?: unknown): Promise<T> {
    const response = await this.client.patch<T>(url, data);
    return response.data;
  }

  /**
   * Perform DELETE request
   *
   * @param url - Endpoint path
   * @returns Response data
   */
  async delete<T>(url: string): Promise<T> {
    const response = await this.client.delete<T>(url);
    return response.data;
  }

  /**
   * Get the underlying axios instance (for advanced usage)
   */
  getClient(): AxiosInstance {
    return this.client;
  }
}

export default ControlTowerApi;
