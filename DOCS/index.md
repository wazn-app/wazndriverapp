# WAZND DRIVER - Project Documentation Index

**Project Type:** Mobile Application (React Native)
**Architecture:** Feature-based Modular Architecture
**Status:** Phase 1 (Identity & Access) - Early Development
**Last Updated:** December 27, 2025

---

## Quick Reference

- **Primary Language:** TypeScript
- **Framework:** React Native 0.83.1
- **Architecture Pattern:** Component-based with Redux slices
- **Entry Point:** `App.tsx` (Redux Provider + PersistGate)
- **State Management:** Redux Toolkit 2.11.2 + Redux Persist 6.0.0
- **Navigation:** React Navigation 7.x (⚠️ Not yet implemented)
- **Styling:** NativeWind 4.2.1 (Tailwind CSS)

---

## Generated Documentation

### Core Documentation
- [Project Overview](./project-overview.md) - Executive summary, tech stack, development status
- [Architecture](./architecture.md) - Technical architecture, data flow, patterns
- [Source Tree Analysis](./source-tree-analysis.md) - Complete directory structure with annotations
- [Development Guide](./development-guide.md) - Setup, build, testing, troubleshooting

---

## Existing Documentation

### Implementation Planning
- [Implementation Plan](../DOCS/IMPLEMENTATION_PLAN.md) - Detailed 6-phase roadmap with sprint breakdown
- [Frontend Initialization](../DOCS/FRONTEND_INITIALIZATION/) - Initial setup documentation
- [Implementation Notes](../DOCS/IMPLEMENTATION/) - Development progress tracking

### Design References (HTML Prototypes)
These serve as UI/UX reference for React Native implementation:

- [00_Core_Components](../00_Core_Components/) - Reusable UI component library
- [01_Launch](../01_Launch/) - Authentication & onboarding flow
- [02_Pre_Shift](../02_Pre_Shift/) - Route download & validation workflow
- [03_Route_Management](../03_Route_Management/) - Active route navigation
- [04_Delivery_Execution](../04_Delivery_Execution/) - POD capture & confirmation
- [05_Intra_Shift](../05_Intra_Shift/) - Cash management transactions
- [06_Post_Shift](../06_Post_Shift/) - Return to depot & settlement
- [07_Account_and_Support](../07_Account_and_Support/) - Profile, settings, help

**Important:** These are HTML design references organized by driver workflow phases. They guide the React Native screen implementation.

---

## Getting Started

### For New Developers

1. **Read the Project Overview** - Understand the app's purpose and current status
2. **Review Architecture** - Learn the tech stack and patterns used
3. **Setup Development Environment** - Follow the [Development Guide](./development-guide.md)
4. **Explore Source Tree** - See how the codebase is organized
5. **Reference Implementation Plan** - Understand the phased roadmap

### For Planning Features

When planning new features for this brownfield project:

1. **Refer to Existing Documentation** - Understand current architecture and patterns
2. **Check Implementation Plan** - See which phase the feature belongs to
3. **Review Design References** - Look at corresponding HTML prototype folder
4. **Follow Feature Module Structure** - Maintain consistency with existing code

---

## Project Status

### ✅ Completed (Phase 0 & Early Phase 1)

- Project scaffolding (React Native + TypeScript + NativeWind)
- Redux store configuration with persistence
- Absolute import paths (`@/*` → `src/*`)
- i18n setup (French & Arabic with RTL support)
- Auth feature (Redux slice + Login/Splash screens)
- Mock API services (auth, device)

### 🚧 In Progress (Phase 1 - Identity & Access)

- Navigation structure (AuthStack, MainTab, MainNavigator)
- Device Registration screen (DR-03)
- Biometric Setup screen (DR-02)

### 📋 Planned (Phases 2-6)

- Phase 2: Offline Database (SQLite + Sync Queue)
- Phase 3: Pre-Shift features (Route download, checklist, QR scan)
- Phase 4: Route Management & Delivery Execution
- Phase 5: Cash Management & Settlement
- Phase 6: Profile, Settings, Support

---

## Technical Stack Summary

| Layer | Technology | Purpose |
|:------|:-----------|:---------|
| **Framework** | React Native 0.83.1 | Cross-platform mobile development |
| **Language** | TypeScript 5.8.3 | Type-safe JavaScript |
| **UI Library** | NativeWind 4.2.1 | Tailwind CSS for React Native |
| **State** | Redux Toolkit 2.11.2 | Predictable state container |
| **Persistence** | Redux Persist 6.0.0 | State persistence |
| **Navigation** | React Navigation 7.x | Screen navigation |
| **i18n** | i18next 25.7.3 | Multi-language support (FR/AR) |
| **Storage** | AsyncStorage 2.2.0 | Key-value storage |

---

## Feature Modules

### Implemented Features
- **auth** - Authentication & session management
  - Redux slice with login/logout/device/biometric state
  - Screens: Splash (session check), Login (form with mock API)

### Planned Features
- **preTrip** - Pre-shift workflow (Phase 3)
- **route** - Active route navigation (Phase 3-4)
- **delivery** - POD execution (Phase 4)
- **cash** - Cash management (Phase 5)
- **settlement** - End-of-day settlement (Phase 5)
- **profile** - User profile & settings (Phase 6)
- **offline** - Sync & connectivity management (Phase 2)

---

## Development Workflow

### Adding a New Feature

1. **Create feature module:**
   ```
   src/features/newFeature/
   ├── slice/newFeatureSlice.ts
   ├── screens/Screen1.tsx
   └── types.ts (if needed)
   ```

2. **Add to Redux store:**
   ```typescript
   // src/app/store/store.ts
   import newFeatureReducer from '@/features/newFeature/slice/newFeatureSlice';
   const rootReducer = combineReducers({
     newFeature: newFeatureReducer,
   });
   ```

3. **Add translations:**
   ```json
   // src/assets/locales/fr/common.json
   // src/assets/locales/ar/common.json
   ```

4. **Reference HTML prototype** from corresponding numbered folder

5. **Implement screens** using NativeWind classes

---

## Important Notes

### Design Reference Pattern
- The numbered folders (`00_*` through `07_*`) contain **HTML prototypes**
- These are **design references**, not code to be copied
- Use them as visual guides for React Native implementation
- Match the folder structure to feature phases

### Absolute Imports
- Always use `@/` prefix for imports from `src/`
- Example: `import { Component } from '@/components/ui/Button'`
- Configured in `tsconfig.json` and `babel.config.js`

### TypeScript Strict Mode
- No `any` types allowed
- All interfaces prefixed with `I` (e.g., `IUser`, `ILoginRequest`)
- Strict mode enabled in `tsconfig.json`

### Offline-First Architecture
- Planned for Phase 2
- SQLite database as source of truth
- Sync queue for offline API calls
- Currently using mock services

---

## Next Steps

### Immediate Priorities (Phase 1)
1. Implement navigation structure (AuthStack, MainTab, RootNavigator)
2. Complete Device Registration screen (DR-03)
3. Implement Biometric Setup screen (DR-02)

### Upcoming Phases
- **Phase 2:** Database layer, sync queue, offline monitoring
- **Phase 3:** Pre-trip features (route download, checklist, QR scanning)
- **Phase 4:** Route navigation and delivery execution
- **Phase 5:** Cash management and settlement
- **Phase 6:** Profile, settings, and support

---

## Quick Commands

```bash
# Install dependencies
npm install

# Start Metro bundler
npm start

# Run on Android
npm run android

# Run on iOS
npm run ios

# Run tests
npm test

# Lint code
npm run lint
```

---

## Repository Information

- **Root Directory:** `/Users/souhaillahta/Documents/DEVS/WAZNDRIVERAPP`
- **Source Code:** `src/`
- **Documentation:** `docs/` (this file)
- **Implementation Docs:** `DOCS/`
- **Design Prototypes:** `00_Core_Components/` through `07_Account_and_Support/`

---

**Documentation Generated By:** BMad Document Project Workflow
**Analysis Type:** Exhaustive scan (all source files analyzed)
**Date:** December 27, 2025
**Version:** 1.0
