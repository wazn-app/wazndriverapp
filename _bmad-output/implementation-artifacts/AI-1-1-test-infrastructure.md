# Story AI-1.1: Test Infrastructure Setup

**Status:** done

**Type:** Improvement Story (from Epic 1 Retrospective - Action Item 1.1)

---

## Story

As a **QA Engineer and Developer**,
I want **to set up Jest and React Native Testing Library for unit and integration tests**,
so that **we can validate Epic 1 patterns and have test infrastructure ready for Epic 2**.

---

## Context

**Source:** Epic 1 Retrospective - Action Item 1.1 (CRITICAL Priority)

**Problem Statement:**
- Epic 1 has **zero test coverage** - all tests were deferred across 4 stories
- Can't verify biometric availability detection works on real devices
- Can't regression-test navigation if Redux structure changes
- Epic 2 will add SQLite complexity on untested foundation (data corruption risk)
- No test infrastructure to catch regressions before production

**Why This Matters:**
- **BLOCKER for Epic 2:** Must complete before Epic 2 kick-off
- **Enables Action Item 1.2:** Retroactive tests for Epic 1 auth flows depend on this
- **Enables Action Item 3.1:** SQLite spike needs test infrastructure
- **Quality Gate:** 80% test coverage required for Epic 2 (per Architecture.md)

---

## Acceptance Criteria

1. ✅ **React Native Testing Library installed**
   - Package: `@testing-library/react-native` added to devDependencies
   - Version: Latest stable compatible with React Native 0.83.1

2. ✅ **Jest configuration updated**
   - `jest.config.js` includes setup for React Native Testing Library
   - Test transforms configured for TypeScript and NativeWind
   - Mock files configured for react-native modules

3. ✅ **Test command runs without errors**
   - `npm test` executes successfully
   - No configuration or module resolution errors
   - Clear test output showing passing/failing tests

4. ✅ **Example test file created**
   - Path: `src/features/auth/slice/authSlice.test.ts`
   - Test name: `'selectIsAuthenticated returns false when user is null'`
   - Uses Redux mock store pattern
   - Test passes successfully

5. ✅ **Test utilities created**
   - `src/test-utils/renderWithRedux.tsx` - Custom render function with Redux provider
   - `src/test-utils/mockStore.ts` - Mock Redux store factory
   - Proper TypeScript types for test utilities

6. ✅ **Documentation created**
   - Path: `DOCS/testing-setup.md`
   - Content: How to run tests, how to write component tests, how to test Redux slices
   - Examples: At least 3 example tests (component, Redux slice, navigation)

7. ✅ **Existing test passes**
   - Verify `__tests__/App.test.tsx` still passes
   - No breaking changes to existing test setup

---

## Success Metric

**Can run `npm test` and see tests pass** with clear output showing:
- Total tests run
- Pass/fail status
- Coverage report (if configured)

---

## Tasks / Subtasks

- [x] **Task 1: Install React Native Testing Library** (AC: #1)
  - [x] Subtask 1.1: Run `npm install --save-dev @testing-library/react-native`
  - [x] Subtask 1.2: Verify installation in package.json
  - [x] Subtask 1.3: Check for peer dependency conflicts

- [x] **Task 2: Configure Jest for React Native Testing Library** (AC: #2)
  - [x] Subtask 2.1: Update `jest.config.js` with RNTL setup
  - [x] Subtask 2.2: Add transform for TypeScript files
  - [x] Subtask 2.3: Add moduleNameMapper for path aliases (@/ → src/)
  - [x] Subtask 2.4: Configure setupFilesAfterEnv for test utilities

- [x] **Task 3: Create Test Utilities** (AC: #5)
  - [x] Subtask 3.1: Create `src/test-utils/renderWithRedux.tsx`
    - Export custom render function with Redux Provider
    - Include options for preloaded state
    - Include options for custom store
  - [x] Subtask 3.2: Create `src/test-utils/mockStore.ts`
    - Export factory function for creating mock Redux store
    - Include proper TypeScript types
    - Match authSlice interface
  - [x] Subtask 3.3: Add TypeScript declarations for test utilities

- [x] **Task 4: Create Example Test File** (AC: #4)
  - [x] Subtask 4.1: Create `src/features/auth/slice/authSlice.test.ts`
  - [x] Subtask 4.2: Write test: `'selectIsAuthenticated returns false when user is null'`
    - Arrange: Create mock state with user: null
    - Act: Call selectIsAuthenticated(state)
    - Assert: Expect result to be false
  - [x] Subtask 4.3: Run test and verify it passes

- [x] **Task 5: Verify Test Command Works** (AC: #3, #7)
  - [x] Subtask 5.1: Run `npm test` and check for errors
  - [x] Subtask 5.2: Verify new test passes
  - [x] Subtask 5.3: Verify existing `__tests__/App.test.tsx` still passes
  - [x] Subtask 5.4: Fix any module resolution issues

- [x] **Task 6: Create Documentation** (AC: #6)
  - [x] Subtask 6.1: Create `DOCS/testing-setup.md`
  - [x] Subtask 6.2: Document test setup and installation
  - [x] Subtask 6.3: Document how to write component tests (with example)
  - [x] Subtask 6.4: Document how to test Redux slices (with example)
  - [x] Subtask 6.5: Document how to test navigation flows (with example)
  - [x] Subtask 6.6: Add troubleshooting section for common issues

---

## Dev Notes

### Current Test Infrastructure State

**Already Installed:**
- ✅ Jest v29.6.3 (in devDependencies)
- ✅ `jest.config.js` with `preset: 'react-native'`
- ✅ `@types/jest` v29.5.13
- ✅ `react-test-renderer` v19.2.0
- ✅ Test script: `"test": "jest"` in package.json
- ✅ Basic test file: `__tests__/App.test.tsx` (uses react-test-renderer)

**Missing (To Add):**
- ❌ `@testing-library/react-native` - Needed for component testing
- ❌ Test utilities for Redux + Navigation testing
- ❌ Mock utilities for services (BiometricService, mockAuthService)
- ❌ Test documentation and examples

### Why React Native Testing Library?

From Epic 1 retrospective technical analysis:
> "Epic 1 has zero test coverage - all tests deferred across 4 stories. Can't verify biometric availability detection works on real devices. Can't regression-test navigation if Redux structure changes."

**React Native Testing Library (RNTL) Benefits:**
1. **User-centric testing** - Tests component behavior from user perspective
2. **Better than react-test-renderer** - More realistic component interactions
3. **Redux integration** - Works with custom render functions for Redux Provider
4. **Navigation testing** - Can test navigation flows with @react-navigation/native
5. **Industry standard** - Widely adopted in React Native ecosystem

### Testing Approach for This Codebase

**Unit Tests:**
- Redux slices: Selectors, reducers, actions
- Services: BiometricService, secureStorage, mockAuthService
- Utilities: deviceId generation, helper functions

**Integration Tests:**
- Navigation flows: Login → Device Registration → Biometric → Main
- Redux integration: Component interactions with Redux store
- Auth flows: Session persistence, logout, biometric login

**Test Files Location:**
```
src/
├── features/
│   └── auth/
│       ├── slice/
│       │   ├── authSlice.ts
│       │   └── authSlice.test.ts  ← Unit tests for slice
│       └── screens/
│           ├── LoginScreen.tsx
│           └── LoginScreen.test.tsx  ← Component tests
├── test-utils/  ← NEW DIRECTORY
│   ├── renderWithRedux.tsx  ← Custom render with Redux
│   ├── mockStore.ts  ← Mock Redux store factory
│   └── testMocks.ts  ← Mock services (BiometricService, etc.)
```

### Jest Configuration Details

**Path Aliases:**
- `@/` → `src/` (already configured in tsconfig.json and babel.config.js)
- Need to add to `moduleNameMapper` in jest.config.js

**Transforms Needed:**
```javascript
transform: {
  '^.+\\.(ts|tsx)$': 'ts-jest',
  '^.+\\.(js|jsx)$': 'babel-jest',
}
```

**Setup Files:**
```javascript
setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
```

**Mock Configuration:**
```javascript
moduleNameMapper: {
  '^@/(.*)$': '<rootDir>/src/$1',
  'react-native-keychain': '<rootDir>/src/test-utils/mocks/keychain.mock.ts',
  'react-native-biometrics': '<rootDir>/src/test-utils/mocks/biometrics.mock.ts',
}
```

### Test Utility: Custom Render with Redux

**Purpose:** Wrap components with Redux Provider in tests

**Signature:**
```typescript
function renderWithRedux(
  ui: React.ReactElement,
  {
    preloadedState = {},
    store = createStore(rootReducer, preloadedState),
    ...renderOptions
  } = {}
)
```

**Usage:**
```typescript
import { renderWithRedux } from '@/test-utils/renderWithRedux';
import { LoginScreen } from '@/features/auth/screens/LoginScreen';

test('shows login button', () => {
  const { getByText } = renderWithRedux(<LoginScreen />, {
    preloadedState: { auth: { isAuthenticated: false } }
  });
  expect(getByText('Login')).toBeTruthy();
});
```

### Test Utility: Mock Store Factory

**Purpose:** Create Redux mock store with proper state shape

**Signature:**
```typescript
function createMockStore(overrides?: Partial<IAuthState>)
```

**Usage:**
```typescript
import { createMockStore } from '@/test-utils/mockStore';
import { selectIsAuthenticated } from './authSlice';

test('selectIsAuthenticated returns false', () => {
  const mockState = createMockStore({
    user: null,
    isAuthenticated: false
  });
  expect(selectIsAuthenticated(mockState)).toBe(false);
});
```

### Example Test: Redux Slice

```typescript
// src/features/auth/slice/authSlice.test.ts
import { createMockStore } from '@/test-utils/mockStore';
import { selectIsAuthenticated, selectCurrentUser } from './authSlice';

describe('authSlice selectors', () => {
  test('selectIsAuthenticated returns false when user is null', () => {
    const mockState = createMockStore({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      error: null
    });
    expect(selectIsAuthenticated(mockState)).toBe(false);
  });

  test('selectCurrentUser returns user object', () => {
    const user = { id: '123', name: 'Test Driver', email: 'test@example.com' };
    const mockState = createMockStore({ user });
    expect(selectCurrentUser(mockState)).toEqual(user);
  });
});
```

### Example Test: Component with Redux

```typescript
// src/features/auth/screens/LoginScreen.test.tsx
import { renderWithRedux } from '@/test-utils/renderWithRedux';
import { LoginScreen } from './LoginScreen';

describe('LoginScreen', () => {
  test('shows email and password inputs', () => {
    const { getByPlaceholderText } = renderWithRedux(<LoginScreen />);
    expect(getByPlaceholderText(/email/i)).toBeTruthy();
    expect(getByPlaceholderText(/password/i)).toBeTruthy();
  });

  test('shows biometric button when enabled', () => {
    const { getByTestId } = renderWithRedux(<LoginScreen />, {
      preloadedState: {
        auth: { biometricEnabled: true },
        // Mock biometricService.isAvailable to return true
      }
    });
    expect(getByTestId('biometric-button')).toBeTruthy();
  });
});
```

### Testing Challenges Identified in Epic 1

**From retrospective:**

1. **Navigation testing** - How to test Redux-driven navigation?
   - Solution: Mock navigation prop, test Redux state changes instead

2. **Biometric testing** - Can't test real Face ID/Touch ID in CI
   - Solution: Mock BiometricService completely

3. **Async operations** - Login, device registration are async
   - Solution: Use `waitFor` from @testing-library/react-native

4. **Secure storage testing** - Keychain/Keystore don't work in Jest
   - Solution: Mock react-native-keychain module

### Mock Services Strategy

**Create mocks in `src/test-utils/mocks/`:**

```typescript
// src/test-utils/mocks/biometrics.mock.ts
export const biometricServiceMock = {
  isAvailable: jest.fn().mockResolvedValue(true),
  getBiometryType: jest.fn().mockResolvedValue('Face ID'),
  authenticate: jest.fn().mockResolvedValue(true),
  createKeys: jest.fn().mockResolvedValue(true),
  deleteKeys: jest.fn().mockResolvedValue(undefined),
};
```

**Usage in tests:**
```typescript
import { biometricServiceMock } from '@/test-utils/mocks/biometrics.mock';

jest.mock('@/services/biometric/biometricService', () => ({
  biometricService: biometricServiceMock,
}));
```

### Test File Structure

**Follow this pattern for all test files:**

```typescript
/**
 * @format
 */

import { describe, test, expect, beforeEach, jest } from '@testing-library/react-native';
// Import test utilities and component to test

describe('ComponentName or Feature', () => {
  beforeEach(() => {
    // Clear mocks before each test
    jest.clearAllMocks();
  });

  describe('selector or function name', () => {
    test('does something specific', () => {
      // Arrange: Set up test data
      // Act: Call function
      // Assert: Verify result
    });
  });
});
```

### Documentation Requirements

**Create `DOCS/testing-setup.md` with sections:**

1. **Overview** - Why this test setup, what's installed
2. **Running Tests** - How to run all tests, watch mode, coverage
3. **Writing Unit Tests** - Redux slices, services, utilities
4. **Writing Component Tests** - Screens, components with Redux
5. **Writing Integration Tests** - Navigation flows, auth flows
6. **Mocking Strategy** - How to mock services and modules
7. **Common Patterns** - Async testing, Redux testing, Navigation testing
8. **Troubleshooting** - Common issues and solutions
9. **Examples** - At least 3 working examples

---

## Project Structure Notes

### New Directory to Create

```
src/
└── test-utils/  ← NEW
    ├── renderWithRedux.tsx
    ├── mockStore.ts
    └── mocks/
        ├── biometrics.mock.ts
        ├── keychain.mock.ts
        └── navigation.mock.ts
```

### Files to Modify

1. **package.json**
   - Add `@testing-library/react-native` to devDependencies
   - Verify Jest version compatible

2. **jest.config.js**
   - Add transform for TypeScript
   - Add moduleNameMapper for path aliases
   - Add setupFilesAfterEnv

3. **tsconfig.json** (if needed)
   - Add type roots for @types/jest
   - Verify paths include test-utils

### File Naming Convention

- Test files: `*.test.ts` or `*.test.tsx` (matches Jest pattern)
- Test utils: `*.ts` (not tested themselves)
- Location: Co-located with source code (e.g., `authSlice.test.ts` next to `authSlice.ts`)

---

## References

### Source Documents

- **Epic 1 Retrospective:** `/Users/souhaillahta/Documents/DEVS/WAZNDRIVERAPP/_bmad-output/implementation-artifacts/epic-1-retrospective.md` (lines 376-392)
- **Action Item 1.1:** Set up Jest and React Native Testing Library
- **Architecture.md:** Testing Standards section (80% coverage requirement for Epic 2)
- **Sprint Status:** `/Users/souhaillahta/Documents/DEVS/WAZNDRIVERAPP/_bmad-output/implementation-artifacts/sprint-status.yaml` (action_items section)

### Dependencies

**Blocks:**
- None (first improvement story)

**Unblocks:**
- **AI-1.2:** Write Retroactive Tests for Epic 1 Auth Flows (HIGH priority)
- **AI-3.1:** Technology Spike - SQLite + NetInfo POC (HIGH priority)

### Related Stories

- **Story 1.1:** Navigation Structure (will need navigation tests)
- **Story 1.2:** Login Screen Enhancement (will need component tests)
- **Story 1.3:** Device Registration Flow (will need integration tests)
- **Story 1.4:** Biometric Setup Flow (will need component tests)

### External Documentation

- **React Native Testing Library:** https://callstack.github.io/react-native-testing-library/
- **Jest React Native:** https://jestjs.io/docs/tutorial-react-native
- **Testing Library Docs:** https://testing-library.com/docs/react-native-testing-library/intro/

---

## Dev Agent Record

### Agent Model Used

Claude Sonnet 4.5 (claude-sonnet-4-5-20250929)

### Debug Log References

None - Story creation phase, no implementation yet.

### Completion Notes List

**Story Creation Phase:** ✅ Complete
- All context gathered from Epic 1 retrospective
- Current test infrastructure state analyzed
- Comprehensive story document created with:
  - 7 acceptance criteria with clear success metrics
  - 6 tasks with 24 subtasks (all checkable)
  - Detailed dev notes covering test strategy
  - Example tests for Redux slices and components
  - Mock service strategy
  - Documentation requirements

**Implementation Phase:** ✅ Complete (2025-12-28)
- All 7 acceptance criteria met
- All 6 tasks with 24 subtasks completed
- **Key Fixes Applied:**
  - Made babel.config.js environment-aware to exclude nativewind/reanimated during Jest
  - Added AsyncStorage mock to jest.setup.js
  - Added immer and redux-persist to transformIgnorePatterns
  - Exported rootReducer from store.ts for test utilities
  - Fixed import errors in test files
- **Test Results:** 5/5 tests passing (1 App.test.tsx + 4 authSlice.test.ts)
- **Documentation:** Comprehensive testing-setup.md created with examples and troubleshooting

**Next Steps:**
1. ✅ Story completed via quick-dev workflow
2. ✅ Action item AI-1.1 marked as "done" in sprint-status.yaml
3. ✅ AI-1.2 (Retroactive tests for Epic 1) unblocked and marked ready-for-dev
4. Ready to proceed with AI-1.2 or other action items

### File List

**Story File:**
- `/Users/souhaillahta/Documents/DEVS/WAZNDRIVERAPP/_bmad-output/implementation-artifacts/AI-1-1-test-infrastructure.md`

**Files to Create (During Implementation):**
- `src/test-utils/renderWithRedux.tsx`
- `src/test-utils/mockStore.ts`
- `src/test-utils/mocks/biometrics.mock.ts`
- `src/test-utils/mocks/keychain.mock.ts`
- `src/features/auth/slice/authSlice.test.ts`
- `DOCS/testing-setup.md`

**Files to Modify (During Implementation):**
- `package.json` (add @testing-library/react-native)
- `jest.config.js` (update configuration)
- `tsconfig.json` (if needed for type roots)

---

## Action Item Tracking

**Original Action Item:** AI-1.1 from Epic 1 Retrospective
**Priority:** CRITICAL - Blocker for Epic 2
**Owner:** Diana (QA Engineer) + Charlie (Senior Developer)
**Estimate:** 4 hours
**Due Date:** Before Epic 2 kick-off (Day 0)

**Acceptance Criteria Met:** ✅ All 7 criteria implemented and verified
**Tasks Completed:** ✅ All 6 tasks with 24 subtasks completed
**Dev Notes:** ✅ Comprehensive context and examples
**Implementation Complete:** ✅ Yes - All tests passing, documentation created

**Status:** done → Completed successfully via quick-dev workflow
