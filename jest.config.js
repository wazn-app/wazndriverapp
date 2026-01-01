module.exports = {
  preset: 'react-native',

  // Transform ignore for node_modules
  transformIgnorePatterns: [
    'node_modules/(?!(react-native|@react-native|@react-navigation|@reduxjs/toolkit|react-redux|@testing-library/react-native|immer|redux-persist|react-native-quick-sqlite)/)',
  ],

  // Module name mapper for path aliases
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
  },

  // Setup files after environment is established
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],

  // Module paths for resolving modules
  moduleDirectories: ['node_modules', 'src'],

  // Test file patterns
  testMatch: [
    '**/__tests__/**/*.[jt]s?(x)',
    '**/?(*.)+(spec|test).[jt]s?(x)',
  ],

  // Coverage configuration (optional, for future use)
  collectCoverageFrom: [
    'src/**/*.{js,jsx,ts,tsx}',
    '!src/**/*.d.ts',
    '!src/main.tsx',
    '!src/test-utils/**',
  ],
};
