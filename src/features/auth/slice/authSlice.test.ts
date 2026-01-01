/**
 * @format
 */

import { createMockStore } from '@/test-utils/mockStore';
import { selectIsAuthenticated, selectCurrentUser } from './authSlice';

/**
 * Auth Slice Unit Tests
 *
 * Tests Redux selectors to verify state reading functionality.
 * This validates the testing infrastructure is working correctly.
 */
describe('authSlice selectors', () => {
  test('selectIsAuthenticated returns false when user is null', () => {
    // Arrange: Create mock store with unauthenticated state
    const mockStore = createMockStore({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,
    });

    // Act: Get the root state
    const state = mockStore.getState();

    // Assert: Verify selector returns false
    expect(selectIsAuthenticated(state)).toBe(false);
  });

  test('selectIsAuthenticated returns true when authenticated', () => {
    // Arrange: Create authenticated mock store
    const mockStore = createMockStore({
      user: {
        id: 'driver-123',
        name: 'Test Driver',
        email: 'test@wazn.ma',
        role: 'driver',
      },
      isAuthenticated: true,
      token: 'mock-jwt-token',
    });

    // Act: Get root state
    const state = mockStore.getState();

    // Assert: Verify selector returns true
    expect(selectIsAuthenticated(state)).toBe(true);
  });

  test('selectCurrentUser returns user object when authenticated', () => {
    // Arrange: Create authenticated mock store
    const mockUser = {
      id: 'driver-123',
      name: 'Test Driver',
      email: 'test@wazn.ma',
      role: 'driver' as const,
    };

    const mockStore = createMockStore({
      user: mockUser,
      isAuthenticated: true,
    });

    // Act: Get root state
    const state = mockStore.getState();

    // Assert: Verify selector returns user
    expect(selectCurrentUser(state)).toEqual(mockUser);
  });

  test('selectCurrentUser returns null when not authenticated', () => {
    // Arrange: Create unauthenticated mock store
    const mockStore = createMockStore({
      user: null,
      isAuthenticated: false,
    });

    // Act: Get root state
    const state = mockStore.getState();

    // Assert: Verify selector returns null
    expect(selectCurrentUser(state)).toBeNull();
  });
});
