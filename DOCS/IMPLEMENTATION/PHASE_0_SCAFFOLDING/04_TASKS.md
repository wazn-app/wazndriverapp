## 3. Configuration Tasks

### Task 0.1: NativeWind Theme
Create `tailwind.config.js` and populate with the WAZN Color Palette (Morocco Green, Red, etc.) as defined in `DOCS/FRONTEND_INITIALIZATION/WAZN DRIVER APP.md`.

### Task 0.2: Redux Store
Create `src/app/store/index.ts`. Configure the store with `redux-persist` to save the `auth` slice to AsyncStorage.

### Task 0.3: Navigation Root
Create `src/app/navigation/RootNavigator.tsx`. It should conditionally render `AuthStack` or `MainTab` based on the Redux `isAuthenticated` state.

### Task 0.4: i18n Setup
Create `src/utils/i18n.ts`. Setup standard FR and AR translations. Ensure AR forces RTL layout direction using `I18nManager.forceRTL(true)`.