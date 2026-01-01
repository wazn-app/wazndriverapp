/**
 * @format
 */

/**
 * Test Utilities Type Declarations
 *
 * This file exports all test utilities and provides TypeScript declarations
 * for better IDE support and type safety in tests.
 */

export * from './renderWithRedux';
export * from './mockStore';

/**
 * Extend Jest matchers for React Native Testing Library
 * This provides better autocomplete for toBeOnTheScreen() and other custom matchers
 */
declare namespace jest {
  interface Matchers<R = any> {
    /**
     * Custom matcher to check if element is in the document
     */
    toBeOnTheScreen(): R;
    /**
     * Custom matcher to check if element has specific text
     */
    toHaveText(): R;
    /**
     * Custom matcher to check if element has specific prop
     */
    toHaveProp(): R;
  }
}
