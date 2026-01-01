# Development Guide - WAZND DRIVER

**Last Updated:** December 27, 2025

---

## Prerequisites

### Required Software

- **Node.js** >= 20.0.0
- **npm** (comes with Node.js)
- **React Native CLI** - Installed via package.json
- **Java Development Kit (JDK)** - For Android development
- **Xcode** - For iOS development (macOS only)
- **CocoaPods** - iOS dependency manager

### Optional Tools

- **Android Studio** - Android emulator and SDK management
- **VS Code** - Recommended IDE with React Native extensions
- **React Debugger** - Via React Native Debugger app

---

## Environment Setup

### 1. Install Dependencies

```bash
npm install
```

This installs all JavaScript dependencies from `package.json`.

### 2. iOS Setup (macOS only)

Install CocoaPods dependencies:

```bash
# Install Ruby gems (first time only)
bundle install

# Install iOS pods
cd ios
bundle exec pod install
cd ..
```

### 3. Android Setup

No additional setup required beyond installing the app via Android Studio or CLI.

---

## Running the App

### Start Metro Bundler

Metro is the JavaScript bundler for React Native.

```bash
npm start
```

Press `r` in the terminal to reload the app.
Press `d` to open the developer menu.

### Run on Android

**With emulator running:**
```bash
npm run android
```

**With physical device (USB debugging enabled):**
```bash
npm run android
```

### Run on iOS

**With simulator:**
```bash
npm run ios
```

**With physical device (connected via USB):**
```bash
npm run ios
```

---

## Project Structure & Conventions

### Absolute Imports

Use the `@/` alias for imports from the `src/` directory:

```typescript
// ✅ GOOD
import { loginSuccess } from '@/features/auth/slice/authSlice';
import { mockAuthService } from '@/services/api/mockAuth';

// ❌ BAD
import { loginSuccess } from '../../features/auth/slice/authSlice';
```

### Feature Module Structure

Each feature follows this structure:

```
src/features/feature-name/
├── slice/
│   └── featureSlice.ts      # Redux slice with actions, reducers, selectors
├── screens/
│   ├── Screen1.tsx
│   └── Screen2.tsx
└── (optional) types.ts       # If not in slice
```

### Redux Conventions

**Define state interface in slice:**
```typescript
export interface IFeatureState {
  data: any[];
  loading: boolean;
  error: string | null;
}
```

**Create slice with actions:**
```typescript
const featureSlice = createSlice({
  name: 'feature',
  initialState,
  reducers: {
    actionName: (state, action: PayloadAction<T>) => {
      // Update state immutably
    },
  },
});
```

**Export selectors:**
```typescript
export const selectData = (state: RootState) => state.feature.data;
```

---

## Coding Standards

### TypeScript Rules

- **No `any` types** - Use proper interfaces or `unknown`
- **Strict mode enabled** - Defined in `tsconfig.json`
- **Interface naming** - Prefix with `I` (e.g., `IUser`, `ILoginRequest`)

### Component Styling

**Use NativeWind (Tailwind CSS):**
```typescript
<View className="flex-1 bg-white p-4">
  <Text className="text-lg font-bold text-primary">
    Hello
  </Text>
</View>
```

**Avoid StyleSheet.create unless:**
- Doing complex animations
- Need dynamic values
- Performance-critical components

### Naming Conventions

- **Components:** PascalCase (e.g., `LoginScreen`, `UserProfile`)
- **Functions:** camelCase (e.g., `handleLogin`, `fetchData`)
- **Constants:** UPPER_SNAKE_CASE (e.g., `API_BASE_URL`)
- **Redux Actions:** camelCase (e.g., `loginStart`, `loginSuccess`)

---

## Common Development Tasks

### Add a New Screen

1. Create screen file in appropriate feature:
```typescript
// src/features/featureName/screens/NewScreen.tsx
export const NewScreen = () => {
  return (
    <View className="flex-1 bg-white">
      {/* Screen content */}
    </View>
  );
};
```

2. Add to navigation (once navigation is implemented)

### Add a New Redux Slice

1. Create slice file:
```typescript
// src/features/newFeature/slice/newFeatureSlice.ts
import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface INewFeatureState {
  value: string;
}

const initialState: INewFeatureState = {
  value: '',
};

const newFeatureSlice = createSlice({
  name: 'newFeature',
  initialState,
  reducers: {
    setValue: (state, action: PayloadAction<string>) => {
      state.value = action.payload;
    },
  },
});

export const { setValue } = newFeatureSlice.actions;
export default newFeatureSlice.reducer;
```

2. Add to store:
```typescript
// src/app/store/store.ts
import newFeatureReducer from '@/features/newFeature/slice/newFeatureSlice';

const rootReducer = combineReducers({
  auth: authReducer,
  newFeature: newFeatureReducer, // Add here
});
```

### Add Translations

1. Add to both language files:
```json
// src/assets/locales/fr/common.json
{
  "newKey": "French translation"
}

// src/assets/locales/ar/common.json
{
  "newKey": "Arabic translation"
}
```

2. Use in component:
```typescript
import { useTranslation } from 'react-i18next';

const { t } = useTranslation();
<Text>{t('newKey')}</Text>
```

---

## Testing

### Run Tests

```bash
npm test
```

### Test Files

Place test files next to source files with `.test.ts` or `.spec.ts` extension:

```
src/features/auth/slice/
├── authSlice.ts
└── authSlice.test.ts
```

---

## Debugging

### Chrome DevTools

1. Shake device or press `Cmd+M` (iOS) / `Ctrl+M` (Android)
2. Select "Debug"
3. Opens Chrome browser with DevTools

### React Native Debugger

Alternative debugger with Redux inspector support.

### Console Logs

Use `console.log()` for debugging. View in Metro terminal or debugger console.

---

## Build & Release

### Android Release Build

```bash
cd android
./gradlew assembleRelease
```

APK location: `android/app/build/outputs/apk/release/app-release.apk`

### iOS Release Build

Build via Xcode:
1. Open `ios/WaznDriverApp.xcworkspace`
2. Select "Any iOS Device"
3. Product → Archive

---

## Troubleshooting

### Metro Port Already in Use

```bash
# Kill existing Metro process
npx react-native start --reset-cache
```

### iOS Build Errors

```bash
# Clear iOS build cache
cd ios
rm -rf Pods Podfile.lock
bundle exec pod install
cd ..
npm run ios
```

### Android Build Errors

```bash
# Clean Android build
cd android
./gradlew clean
cd ..
npm run android
```

### TypeScript Errors

```bash
# Restart TypeScript server in VS Code
Cmd/Ctrl + Shift + P → "TypeScript: Restart TS Server"
```

---

## Useful Scripts

| Command | Description |
|:--------|:-------------|
| `npm start` | Start Metro bundler |
| `npm run android` | Run on Android |
| `npm run ios` | Run on iOS |
| `npm test` | Run tests |
| `npm run lint` | Run ESLint |

---

## Resources

- [React Native Docs](https://reactnative.dev)
- [Redux Toolkit Docs](https://redux-toolkit.js.org)
- [NativeWind Docs](https://www.nativewind.dev)
- [React Navigation Docs](https://reactnavigation.org)

---

**Generated by:** BMad Document Project Workflow
**Last Updated:** 2025-12-27
