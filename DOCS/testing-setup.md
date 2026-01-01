# Testing Setup Guide

## Overview

WaznDriverApp uses **Jest** and **React Native Testing Library (RNTL)** for unit and integration testing. This setup supports component testing, Redux slice testing, and full Redux integration testing.

## Test Stack

- **Test Runner**: Jest 29.6.3
- **Testing Library**: @testing-library/react-native 13.3.3
- **TypeScript Support**: ts-jest 29.4.6
- **Redux Testing**: Redux Toolkit + React Redux

## Configuration Files

### jest.config.js
- Uses `react-native` preset
- Path aliases: `@/` → `src/`
- Transforms ESM modules (immer, redux-persist)
- Coverage collection from `src/` (excludes test-utils)

### babel.config.js
- Environment-aware configuration
- Excludes nativewind and reanimated plugins during Jest execution
- Includes module-resolver for path aliases

### jest.setup.js
- Mocks AsyncStorage
- Silences specific React Native warnings
- Runs before every test suite

## Running Tests

### Run All Tests
```bash
npm test
```

### Run Specific Test File
```bash
npm test -- src/features/auth/slice/authSlice.test.ts
```

### Run Tests in Watch Mode
```bash
npm test -- --watch
```

### Run Tests with Coverage
```bash
npm test -- --coverage
```

## Test Utilities

### renderWithRedux
Custom render function that wraps components with Redux Provider.

```typescript
import { renderWithRedux } from '@/test-utils';

const { store, getByText } = renderWithRedux(
  <MyComponent />,
  {
    preloadedState: { auth: { user: mockUser } }
  }
);
```

### createMockStore
Creates a Redux store with mock state for selector testing.

```typescript
import { createMockStore } from '@/test-utils';

const mockStore = createMockStore({
  user: { id: '123', name: 'Test' },
  isAuthenticated: true
});

const state = mockStore.getState();
expect(selectIsAuthenticated(state)).toBe(true);
```

### createMockUser
Helper to create mock user objects.

```typescript
import { createMockUser } from '@/test-utils';

const mockUser = createMockUser({
  name: 'Custom Name',
  role: 'admin'
});
```

### createAuthenticatedStore
Quickly creates an authenticated store state.

```typescript
import { createAuthenticatedStore } from '@/test-utils';

const authenticatedStore = createAuthenticatedStore({
  biometricEnabled: true
});
```

## Test File Location

Place test files:
- **Next to source**: `MyComponent.test.tsx` alongside `MyComponent.tsx`
- **In __tests__ directory**: `__tests__/MyComponent.test.tsx`

Jest will find and run tests in both locations.

## Writing Tests

### Component Testing
```typescript
import { render, screen } from '@testing-library/react-native';
import { renderWithRedux } from '@/test-utils';
import { LoginScreen } from './LoginScreen';

test('renders login button', () => {
  const { getByText } = renderWithRedux(<LoginScreen />);
  expect(getByText('Sign In')).toBeOnTheScreen();
});
```

### Redux Selector Testing
```typescript
import { createMockStore } from '@/test-utils';
import { selectIsAuthenticated } from './authSlice';

test('returns false when user is null', () => {
  const mockStore = createMockStore({
    user: null,
    isAuthenticated: false
  });

  expect(selectIsAuthenticated(mockStore.getState())).toBe(false);
});
```

### Redux Slice Testing
```typescript
import authReducer, { setCredentials } from './authSlice';

test('handles setCredentials', () => {
  const initialState = { user: null, token: null };
  const action = setCredentials({
    user: { id: '123', name: 'Test' },
    token: 'jwt-token'
  });

  const newState = authReducer(initialState, action);
  expect(newState.user).toEqual({ id: '123', name: 'Test' });
  expect(newState.token).toBe('jwt-token');
});
```

## Common Matchers

React Native Testing Library provides custom matchers:

```typescript
// Check if element is in the document
expect(element).toBeOnTheScreen();

// Check if element has specific text
expect(getByText('Welcome')).toBeOnTheScreen();

// Check if element has specific props
expect(getByTestId('submit-button')).toHaveProp('disabled', false);
```

## Mocking

### AsyncStorage
Automatically mocked in `jest.setup.js` - no manual mocking needed.

### Native Modules
Mock native modules in individual test files:

```typescript
jest.mock('react-native-biometrics', () => ({
  default: jest.fn()
}));
```

### Navigation
Mock React Navigation:

```typescript
jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({ navigate: jest.fn() }),
  useRoute: () => ({ params: {} }
}));
```

## Troubleshooting

### Tests timing out
Add Jest timeout configuration:
```javascript
jest.setTimeout(10000); // 10 seconds
```

### Module not found errors
Ensure path aliases in `jest.config.js` match `babel.config.js`:
```javascript
moduleNameMapper: {
  '^@/(.*)$': '<rootDir>/src/$1'
}
```

### Babel transform errors
Check `transformIgnorePatterns` in jest.config.js includes ESM modules:
```javascript
transformIgnorePatterns: [
  'node_modules/(?!(immer|redux-persist)/)'
]
```

## Coverage Reports

Generate coverage reports:
```bash
npm test -- --coverage
```

Coverage reports are generated in `coverage/` directory.

## Best Practices

1. **Test user behavior, not implementation details**
   - Use getByText, getByTestId instead of querying internal components

2. **Use descriptive test names**
   - Good: "displays error message when login fails"
   - Bad: "test 1"

3. **Follow AAA pattern**
   - Arrange: Set up test data
   - Act: Execute the code
   - Assert: Verify expected behavior

4. **Mock external dependencies**
   - Mock API calls, native modules, navigation

5. **Keep tests simple and focused**
   - One behavior per test
   - Avoid complex setup

## Next Steps

- Write tests for new features as you develop
- Maintain test coverage above 80%
- Run tests before committing code
- Add tests for bug fixes to prevent regressions

## Resources

- [Jest Documentation](https://jestjs.io/)
- [React Native Testing Library](https://callstack.github.io/react-native-testing-library/)
- [Redux Toolkit Testing](https://redux-toolkit.js.org/usage/usage-guide#testing)
- [Testing Best Practices](https://kentcdodds.com/blog/common-mistakes-with-react-testing-library)
