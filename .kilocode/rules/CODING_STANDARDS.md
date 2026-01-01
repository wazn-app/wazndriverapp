# CODING_STANDARDS.md

# 03. Coding Standards & Best Practices

**Project:** WAZN Driver App  
**Goal:** Maintain a high-velocity, bug-free codebase for a mission-critical logistics app.

---

## 1. TypeScript & Type Safety

We enforce **Strict Mode** TypeScript. The goal is to catch errors at compile time, not runtime.

### 1.1 No `any`
*   **Rule:** Usage of `any` is strictly prohibited.
*   **Solution:** Use `unknown` if the type is truly dynamic, then narrow it down. Use Generics for reusable components.

### 1.2 Interfaces over Types
*   **Rule:** Use `interface` for defining object shapes (Data Models, Props) to allow extension. Use `type` for Unions or Primitives.
*   **Naming:**
    *   **Props:** `[ComponentName]Props` (e.g., `DeliveryCardProps`)
    *   **Data Models:** `I[ModelName]` (e.g., `IDelivery`, `IDriver`)
    *   **Response Types:** `[Endpoint]Response` (e.g., `LoginResponse`)

### 1.3 Strict Null Checks
*   **Rule:** Always handle `null` and `undefined`. Optional chaining (`?.`) and Nullish Coalescing (`??`) are your friends.

```typescript
// BAD
const price = item.price || 0; // Fails if price is 0

// GOOD
const price = item.price ?? 0;
```

---

## 2. Component Architecture

We use **Functional Components** with **Hooks** exclusively.

### 2.1 File Structure
Each component file should follow this order:
1.  Imports (React -> 3rd Party -> Internal)
2.  Interfaces/Types
3.  Component Definition
4.  Helper Functions (pure logic, outside component)
5.  Styles (if using StyleSheet)

### 2.2 Container/Presentational Pattern
*   **Screens (`src/features/.../screens/`)**: Connect to Redux, fetch data, handle side effects. Pass data down.
*   **Components (`src/components/...`)**: "Dumb" UI components. Receive data via props. Emit events via callbacks. Do NOT access Redux store directly.

### 2.3 Hooks Rules
*   Logic reused across >2 components must be extracted to a custom hook (`useDeliveryStatus.ts`).
*   Effect hooks (`useEffect`) must have exhaustive dependency arrays.

---

## 3. Styling: NativeWind (Tailwind CSS)

We use **NativeWind** to leverage the Tailwind CSS utility classes used in the HTML prototypes. This ensures 1:1 visual fidelity with minimal effort.

### 3.1 Design Tokens (Tailwind Config)
Extend the default Tailwind config to match the PRD palette.

```javascript
// tailwind.config.js
module.exports = {
  theme: {
    extend: {
      colors: {
        primary: '#006233', // Morocco Green
        secondary: '#C1272D', // Morocco Red
        warning: '#F59E0B',
        danger: '#EF4444',
        success: '#10B981',
        surface: {
          light: '#FFFFFF',
          dark: '#111827', // OLED Optimized
        }
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'], // Latin
        ar: ['Cairo', 'sans-serif'],   // Arabic
      }
    }
  }
}
```

### 3.2 Styling Rules
*   **Inline vs Classes:** Use `className` for 95% of styling.
*   **StyleSheet:** Use `StyleSheet.create` ONLY for complex animations or dynamic values that NativeWind cannot handle.
*   **Safe Areas:** Always wrap screen content in `<SafeAreaView className="flex-1 bg-surface-light">`.

---

## 4. Internationalization (I18n)

The app is **Bilingual (FR/AR)** and **RTL-Native**.

### 4.1 Library
*   **Tool:** `i18next` + `react-i18next`
*   **Storage:** Language preference persists in `AsyncStorage`.

### 4.2 Rules
*   **No Hardcoded Text:** ALL user-facing text must use `t('key')`.
*   **RTL Mirroring:**
    *   Use `flex-start` / `flex-end` (which auto-flip) instead of `left` / `right`.
    *   Icons: Use `transform: [{ scaleX: -1 }]` for directional icons (arrows) in RTL mode. Non-directional icons (camera, user) do NOT flip.

---

## 5. Testing Strategy

### 5.1 Unit Testing (Jest + React Native Testing Library)
*   **Scope:** All logic-heavy components, Redux reducers, and Utility functions.
*   **Requirement:** 80% Code Coverage on `src/utils` and `src/services`.

### 5.2 E2E Testing (Detox)
*   **Scope:** Critical Paths defined in PRD.
    1.  Login Flow
    2.  Start Route -> Scan Package
    3.  Complete Delivery (Happy Path)
    4.  Offline Queue Processing
*   **IDs:** All interactive elements (Buttons, Inputs) MUST have a `testID` prop.

```tsx
<TouchableOpacity testID="login-button" onPress={handleLogin}>
  <Text>Login</Text>
</TouchableOpacity>
```

---

## 6. Git Workflow

*   **Branching:** `feature/feature-name`, `fix/bug-name`.
*   **Commit Messages:** Conventional Commits (Semantic Versioning).
    *   `feat: add offline sync queue`
    *   `fix: resolve crash on camera permission denial`
    *   `docs: update readme`
*   **PR Reviews:** Require 1 approval. CI pipeline runs Lint + Types + Unit Tests before merge.