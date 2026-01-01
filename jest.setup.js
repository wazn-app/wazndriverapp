/**
 * @format
 */

// Jest setup file for React Native Testing Library
// This runs before every test suite

// Note: @testing-library/jest-native doesn't have extend-expect in v13+
// Custom matchers are automatically available

// Mock @capacitor/preferences (replaces AsyncStorage after migration to Capacitor)
jest.mock('@capacitor/preferences', () => ({
  Preferences: {
    get: jest.fn().mockResolvedValue({ value: null }),
    set: jest.fn().mockResolvedValue(undefined),
    remove: jest.fn().mockResolvedValue(undefined),
    clear: jest.fn().mockResolvedValue(undefined),
    keys: jest.fn().mockResolvedValue({ keys: [] }),
  },
}));

// Mock @capacitor/network
jest.mock('@capacitor/network', () => ({
  Network: {
    getStatus: jest.fn().mockResolvedValue({ connected: true, connectionType: 'wifi' }),
  },
}));

// Mock @capgo/capacitor-native-biometric
jest.mock('@capgo/capacitor-native-biometric', () => ({
  NativeBiometric: {
    isAvailable: jest.fn().mockResolvedValue({ isAvailable: true }),
    verifyIdentity: jest.fn().mockResolvedValue({ success: true }),
    setCredentials: jest.fn().mockResolvedValue(undefined),
    getCredentials: jest.fn().mockResolvedValue({ username: '', password: '' }),
    deleteCredentials: jest.fn().mockResolvedValue(undefined),
    biometricPlugin: {
      checkFaceIdSupport: jest.fn().mockResolvedValue({ check: false }),
    },
  },
}));

// Mock @capacitor/app
jest.mock('@capacitor/app', () => ({
  App: {
    addListener: jest.fn().mockResolvedValue({ remove: jest.fn() }),
    minimizeApp: jest.fn().mockResolvedValue(undefined),
    getState: jest.fn().mockResolvedValue({ isActive: true }),
  },
}));

// Mock @capacitor-community/sqlite with proper database version tracking
jest.mock('@capacitor-community/sqlite', () => {
  // Create a mock database that tracks version and data
  let mockDatabaseVersion = 0;
  const mockTables: Record<string, any[]> = {
    users: [],
    routes: [],
    deliveries: [],
    cash_transactions: [],
    delivery_events: [],
    devices: [],
    sync_queue: [],
    settings: [],
  };

  // Reset mock database state between tests
  const resetMockDatabase = () => {
    mockDatabaseVersion = 0;
    Object.keys(mockTables).forEach(key => {
      mockTables[key] = [];
    });
  };

  // Helper to parse PRAGMA user_version queries
  const isUserVersionQuery = (sql: string) => {
    return sql.trim().toLowerCase().startsWith('pragma user_version');
  };

  // Helper to parse SET VERSION queries
  const isSetVersionQuery = (sql: string) => {
    const match = sql.trim().match(/pragma user_version\s*=\s*(\d+)/i);
    return match ? parseInt(match[1], 10) : null;
  };

  // Check if SQL is invalid (for testing error handling)
  const isInvalidSQL = (sql: string) => {
    const trimmed = sql.trim().toUpperCase();
    // Catch common invalid SQL patterns
    if (trimmed === 'INVALID SQL' || trimmed.startsWith('INVALID')) {
      return true;
    }
    // Check for basic SQL syntax errors
    if (trimmed.startsWith('INSERT') && !trimmed.includes('VALUES')) {
      return true;
    }
    return false;
  };

  // Create query/execute function that properly handles queries
  const createQueryFn = () => {
    return jest.fn().mockImplementation(async (sql: string, _params?: any[]) => {
      // Check for invalid SQL - throw error for testing rollback
      if (isInvalidSQL(sql)) {
        throw new Error('SQLITE_ERROR: near "INVALID": syntax error');
      }

      // Handle PRAGMA user_version query
      if (isUserVersionQuery(sql)) {
        return {
          values: [{ user_version: mockDatabaseVersion }],
          changes: { lastId: 0, changes: 0 },
        };
      }

      // Handle PRAGMA user_version = X
      const setVersion = isSetVersionQuery(sql);
      if (setVersion !== null) {
        mockDatabaseVersion = setVersion;
        return {
          values: [],
          changes: { lastId: 0, changes: 0 },
        };
      }

      // Handle PRAGMA foreign_keys = ON
      if (sql.trim().toLowerCase().startsWith('pragma foreign_keys')) {
        return {
          values: [],
          changes: { lastId: 0, changes: 0 },
        };
      }

      // Handle CREATE TABLE
      if (sql.trim().toLowerCase().startsWith('create table')) {
        return {
          values: [],
          changes: { lastId: 0, changes: 0 },
        };
      }

      // Handle CREATE INDEX
      if (sql.trim().toLowerCase().startsWith('create index')) {
        return {
          values: [],
          changes: { lastId: 0, changes: 0 },
        };
      }

      // Handle DROP TABLE
      if (sql.trim().toLowerCase().startsWith('drop table')) {
        const tableName = sql.match(/drop table if exists (\w+)/i)?.[1];
        if (tableName && mockTables[tableName]) {
          mockTables[tableName] = [];
        }
        return {
          values: [],
          changes: { lastId: 0, changes: 0 },
        };
      }

      // Handle BEGIN TRANSACTION, COMMIT, ROLLBACK
      if (sql.trim().toLowerCase().startsWith('begin') ||
          sql.trim().toLowerCase().startsWith('commit') ||
          sql.trim().toLowerCase().startsWith('rollback')) {
        return {
          values: [],
          changes: { lastId: 0, changes: 0 },
        };
      }

      // Handle INSERT - return mock insertId
      if (sql.trim().toLowerCase().startsWith('insert')) {
        return {
          values: [],
          changes: { lastId: Math.floor(Math.random() * 10000) + 1, changes: 1 },
        };
      }

      // Handle SELECT - return mock data
      if (sql.trim().toLowerCase().startsWith('select')) {
        return {
          values: [],
          changes: { lastId: 0, changes: 0 },
        };
      }

      // Handle UPDATE/DELETE
      if (sql.trim().toLowerCase().startsWith('update') ||
          sql.trim().toLowerCase().startsWith('delete')) {
        return {
          values: [],
          changes: { lastId: 0, changes: 1 },
        };
      }

      // Default response
      return {
        values: [],
        changes: { lastId: 0, changes: 0 },
      };
    });
  };

  const mockConnection = {
    open: jest.fn().mockResolvedValue(undefined),
    close: jest.fn().mockResolvedValue(undefined),
    query: createQueryFn(),
    execute: createQueryFn(),
    executeSet: jest.fn().mockResolvedValue({ values: [], changes: { lastId: 0, changes: 0 } }),
  };

  const mockSQLiteConnection = jest.fn().mockImplementation(() => ({
    checkConnectionsConsistency: jest.fn().mockResolvedValue({ result: true }),
    isConnection: jest.fn().mockResolvedValue({ result: false }),
    createConnection: jest.fn().mockResolvedValue(mockConnection),
    closeConnection: jest.fn().mockResolvedValue(undefined),
    retrieveConnection: jest.fn().mockResolvedValue(mockConnection),
    initWebStore: jest.fn().mockResolvedValue(undefined),
  }));

  return {
    CapacitorSQLite: {
      echo: jest.fn().mockResolvedValue({ value: 'mock' }),
      createConnection: jest.fn().mockResolvedValue(mockConnection),
      closeConnection: jest.fn().mockResolvedValue(undefined),
    },
    SQLiteConnection: mockSQLiteConnection,
    // Export helper for tests to reset mock state
    __resetMockDatabase: resetMockDatabase,
  };
});

// Mock i18next
jest.mock('react-i18next', () => ({
  initReactI18next: {
    type: '3rdParty',
    init: jest.fn(),
  },
  useTranslation: () => ({
    t: (key: string, optionsOrDefaultValue?: string | { [key: string]: any }, defaultValue?: string) => {
      // Handle options object (e.g., { count: 5 })
      if (typeof optionsOrDefaultValue === 'object' && optionsOrDefaultValue !== null) {
        return key; // Return the key string when options are provided
      }
      // Handle default value
      if (typeof optionsOrDefaultValue === 'string') {
        return optionsOrDefaultValue;
      }
      // Handle third param default value
      if (typeof defaultValue === 'string') {
        return defaultValue;
      }
      return key;
    },
    i18n: {
      language: 'fr',
      changeLanguage: jest.fn(),
    },
  }),
  I18nextProvider: ({ children }: any) => children,
}));

// Silence console.warn during tests (optional, for cleaner output)
global.originalWarn = console.warn;
console.warn = (...args) => {
  const warning = args.join(' ');
  if (
    warning.includes('Warning: ReactDOM.render') ||
    warning.includes('Warning: useLayoutEffect') ||
    warning.includes('Warning: React.create')
  ) {
    return;
  }
  global.originalWarn(...args);
};

// Mock react-native-safe-area-context for web compatibility
// On web, safe areas are always 0
jest.mock('react-native-safe-area-context', () => {
  const React = require('react');
  const RealView = require('react-native').View;

  return {
    SafeAreaProvider: ({ children }) => React.createElement(RealView, null, children),
    SafeAreaView: ({ children, style, ...props }) => React.createElement(RealView, { style, ...props }, children),
    useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
    useSafeAreaFrame: () => ({ x: 0, y: 0, width: 375, height: 812 }),
    initialWindowMetrics: { insets: { top: 0, bottom: 0, left: 0, right: 0 } },
  };
});

// Mock @react-navigation/* for tests that still use old navigation imports
// These mocks allow tests to run while the migration to React Router DOM is in progress
jest.mock('@react-navigation/native', () => {
  const React = require('react');
  const RealView = require('react-native').View;

  const NavigationContext = React.createContext({});
  const NavigationRouteContext = React.createContext({});

  return {
    NavigationContainer: ({ children }) => React.createElement(RealView, null, children),
    useNavigation: () => ({
      navigate: jest.fn(),
      goBack: jest.fn(),
      reset: jest.fn(),
      dispatch: jest.fn(),
      setParams: jest.fn(),
      addListener: jest.fn(),
      removeListener: jest.fn(),
      canGoBack: jest.fn().mockReturnValue(false),
      getId: jest.fn(),
      getState: jest.fn(),
      isFocused: jest.fn().mockReturnValue(true),
    }),
    useRoute: () => ({
      params: {},
      name: 'mock-route',
      path: '/mock-route',
    }),
    useFocusEffect: (callback) => {
      React.useEffect(callback, []);
    },
    useIsFocused: () => true,
    createNavigationContainerRef: () => ({
      current: {
        navigate: jest.fn(),
        goBack: jest.fn(),
        reset: jest.fn(),
        dispatch: jest.fn(),
        isReady: () => Promise.resolve(true),
        getCurrentRoute: jest.fn(),
      },
    }),
    NavigationContext,
    NavigationRouteContext,
    getActiveRouteName: () => 'mock-route',
    getCurrentOptions: () => ({}),
  };
});

jest.mock('@react-navigation/native-stack', () => {
  const React = require('react');
  const RealView = require('react-native').View;

  const MockScreen = ({ children, component, name, options, ...rest }) => {
    // Handle render prop pattern (children as function)
    if (typeof children === 'function') {
      return children({ route: { name, params: {} }, navigation: {} });
    }
    // Handle component prop
    if (component) {
      return React.createElement(component, { route: { name, params: {} }, navigation: {} });
    }
    // Handle direct children
    return React.createElement(RealView, null, children);
  };

  const MockNavigator = ({ children, initialRouteName, screenOptions }) => {
    return React.createElement(RealView, { testID: 'native-stack-navigator' }, children);
  };

  return {
    createNativeStackNavigator: () => ({
      Navigator: MockNavigator,
      Screen: MockScreen,
    }),
    NativeStackRouter: {},
    NativeStackView: () => React.createElement(RealView, null),
  };
});

jest.mock('@react-navigation/stack', () => {
  const React = require('react');
  const RealView = require('react-native').View;

  const MockScreen = ({ children, component, name, options }) => {
    if (component) {
      return React.createElement(component, { route: { name, params: {} }, navigation: {} });
    }
    return React.createElement(RealView, null, children);
  };

  const MockNavigator = ({ children, initialRouteName, screenOptions }) => {
    return React.createElement(RealView, { testID: 'stack-navigator' }, children);
  };

  return {
    createStackNavigator: () => ({
      Navigator: MockNavigator,
      Screen: MockScreen,
    }),
  };
});

jest.mock('@react-navigation/bottom-tabs', () => {
  const React = require('react');
  const RealView = require('react-native').View;

  const MockTabBar = ({ children, state, descriptors, navigation }) => {
    return React.createElement(RealView, { testID: 'tab-bar' }, children);
  };

  return {
    createBottomTabNavigator: () => ({
      Navigator: ({ children, screenOptions, tabBar }) => {
        return React.createElement(RealView, { testID: 'tab-navigator' }, children);
      },
      Screen: ({ children, component, name, options }) => {
        if (component) {
          return React.createElement(component, { route: { name, params: {} }, navigation: {} });
        }
        return React.createElement(RealView, null, children);
      },
    }),
    useTabBarFocus: () => {},
  };
});
