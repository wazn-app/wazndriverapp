## 1. Project Initialization

### 1.1 Create Project
```bash
npx react-native@latest init WaznDriverApp --template react-native-template-typescript
cd WaznDriverApp
```

### 1.2 Folder Structure Setup
Delete the default `App.tsx` and create the following structure in `src/`:

```text
src/
├── app/                  # App Entry & Config
│   ├── navigation/       # Navigation Stacks
│   ├── store/            # Redux Store
│   └── index.tsx         # Main App Component
├── assets/               # Static Assets
│   ├── fonts/
│   ├── images/
│   └── locales/          # i18n JSON files
├── components/           # Shared Components
│   ├── ui/               # Atoms (Buttons, Inputs)
│   └── layout/           # Wrappers (SafeArea, KeyboardAvoiding)
├── features/             # Feature Modules (Vertical Slices)
│   ├── auth/
│   ├── core/             # Shared logic (Offline, Sync)
│   └── delivery/
├── hooks/                # Global Hooks
├── services/             # API, DB, Device Services
├── theme/                # NativeWind Config
└── utils/                # Constants, Helpers
```

### 1.3 Absolute Imports
Configure `tsconfig.json` and `babel.config.js` to support `@/` aliases.

**tsconfig.json:**
```json
"paths": {
  "@/*": ["./src/*"]
}
```

---

## 2. Core Dependencies

### 2.1 UI & Styling
*   **NativeWind (Tailwind):** `nativewind`, `tailwindcss`
*   **Icons:** `lucide-react-native` (Recommended) or `react-native-vector-icons`
*   **SVG:** `react-native-svg`

### 2.2 Navigation
*   **React Navigation 6:**
    *   `@react-navigation/native`
    *   `@react-navigation/native-stack`
    *   `@react-navigation/bottom-tabs`
    *   `react-native-screens`, `react-native-safe-area-context`

### 2.3 State Management
*   **Redux Toolkit:** `@reduxjs/toolkit`, `react-redux`
*   **Persistence:** `redux-persist`, `@react-native-async-storage/async-storage`

### 2.4 Internationalization
*   **i18next:** `i18next`, `react-i18next`
*   **Language Detection:** `react-native-localize` (optional but good)