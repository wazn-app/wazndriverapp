# WAZND DRIVER - Project Overview

**Project Type:** Mobile Application (React Native)
**Architecture:** Monolith - Feature-based Modular Architecture
**Status:** Early Development - Phase 1 (Identity & Access)
**Last Updated:** December 27, 2025

---

## Executive Summary

**WAZND DRIVER** is a **driver delivery mobile application** built with React Native and TypeScript. The app enables drivers to manage delivery routes, capture proof of delivery, handle cash transactions, and synchronize data in offline-first scenarios.

**Primary Domain:** Logistics & Delivery Management
**Target Platforms:** iOS & Android
**Supported Languages:** French (FR), Arabic (AR) with RTL support

---

## Technology Stack

| Category | Technology | Version | Purpose |
|:---------|:-----------|:--------|:---------|
| **Framework** | React Native | 0.83.1 | Cross-platform mobile framework |
| **Language** | TypeScript | 5.8.3 | Type-safe JavaScript |
| **UI Library** | NativeWind | 4.2.1 | Tailwind CSS for React Native |
| **State Management** | Redux Toolkit | 2.11.2 | Predictable state container |
| **Persistence** | Redux Persist | 6.0.0 | State persistence across app restarts |
| **Navigation** | React Navigation | 7.x | Screen navigation (Bottom Tabs + Stack) |
| **Internationalization** | i18next | 25.7.3 | Multi-language support |
| **Animations** | React Native Reanimated | 4.2.1 | Smooth animations |
| **Storage** | AsyncStorage | 2.2.0 | Key-value storage |
| **Testing** | Jest | 29.6.3 | Unit testing |
| **Build Tool** | Metro Bundler | - | JavaScript bundler |

---

## Architecture Pattern

**Component-based Feature Architecture with Redux Slices**

```
src/
├── app/                # App-level setup (store, navigation)
├── features/           # Feature modules (auth, delivery, cash, etc.)
├── components/         # Reusable UI components
├── services/           # Business logic & API layer
├── hooks/              # Custom React hooks
├── utils/              # Utility functions
├── types/              # TypeScript type definitions
├── theme/              # Theme configuration
└── assets/             # Static assets (fonts, images, locales)
```

**Design Principles:**
1. **Feature Modules:** Each feature has its own slice, screens, types
2. **Redux Slices:** Predictable state management with Toolkit
3. **Absolute Imports:** Clean imports using `@/` alias
4. **Offline-First:** SQLite database planned with sync queue
5. **Vertical Slice:** Complete features built end-to-end

---

## Development Status

### ✅ Completed (Phase 0 & Early Phase 1)

- [x] Project scaffolding (React Native + TypeScript)
- [x] Redux store configuration with persistence
- [x] Absolute import paths (`@/*` → `src/*`)
- [x] NativeWind/Tailwind CSS integration
- [x] i18n setup (French & Arabic with RTL support)
- [x] Auth feature (Redux slice + Login/Splash screens)
- [x] Mock API services (auth, device)
- [x] TypeScript strict mode configuration

### 🚧 In Progress (Phase 1 - Identity & Access)

- [ ] Navigation structure (AuthStack, MainTab, MainNavigator)
- [ ] Device Registration screen (DR-03)
- [ ] Biometric Setup screen (DR-02)

### 📋 Planned (Phase 2-6)

- [ ] Offline Database (SQLite + Sync Queue)
- [ ] Pre-Shift features (Route download, checklist, QR scan)
- [ ] Route Management & Navigation
- [ ] Delivery Execution (POD, photos, signatures)
- [ ] Cash Management
- [ ] Settlement & Handoff
- [ ] Profile & Settings

---

## Repository Structure

**Monolith Architecture** - Single cohesive mobile app

**Project Type:** Mobile (React Native)
**Module Organization:** Feature-based (8 feature modules planned)

**Feature Modules:**
1. **auth** - Authentication & session management
2. **preTrip** - Pre-shift workflow (Phase 3)
3. **route** - Active route navigation (Phase 4)
4. **delivery** - POD execution (Phase 4)
5. **cash** - Cash management (Phase 5)
6. **settlement** - End-of-day settlement (Phase 5)
7. **profile** - User profile & settings (Phase 6)
8. **offline** - Sync & connectivity management (Phase 2)

---

## Design Reference

**HTML Prototypes:** Located in numbered folders at project root (`00_Core_Components` through `07_Account_and_Support`)

These serve as **UI/UX reference** for implementing React Native screens. Organized by driver workflow phases:

- `00_Core_Components` - Reusable UI component library
- `01_Launch` - Auth flow (Login, Splash, Device Registration)
- `02_Pre_Shift` - Route download & validation
- `03_Route_Management` - Active delivery route
- `04_Delivery_Execution` - POD capture & confirmation
- `05_Intra_Shift` - Cash transactions
- `06_Post_Shift` - Return to depot & settlement
- `07_Account_and_Support` - Profile, settings, help

---

## Key Documents

- **[Implementation Plan](./DOCS/IMPLEMENTATION_PLAN.md)** - Detailed phased roadmap
- **[Architecture](./architecture.md)** - Technical architecture deep-dive
- **[Component Inventory](./component-inventory.md)** - UI components catalog
- **[Development Guide](./development-guide.md)** - Setup & build instructions

---

## Next Steps for Development

1. **Complete Navigation Setup** - Implement AuthStack, MainTab, MainNavigator
2. **Finish Auth Flow** - Device Registration, Biometric Setup
3. **Database Layer** - SQLite setup with sync queue
4. **Begin Phase 2** - Offline architecture & pre-trip features

---

**Generated by:** BMad Document Project Workflow
**Scan Level:** Exhaustive (all source files analyzed)
**Date:** 2025-12-27
