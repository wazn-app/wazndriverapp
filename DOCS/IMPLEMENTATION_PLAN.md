# WAZN Driver App - Master Implementation Plan

**Version:** 1.0  
**Status:** Approved for Execution  
**Methodology:** Phased, Vertical Slice Architecture  

---

## 1. Executive Strategy

This document outlines the step-by-step roadmap to build the **WAZN Driver App**. We will follow a **"Vertical Slice"** strategy, meaning we build complete features (UI + Logic + Database + Sync) one module at a time, rather than building all UIs first and connecting them later.

**Core Philosophy:**  
1.  **Offline First:** The database (SQLite) is the source of truth, not the API.  
2.  **Mobile Fidelity:** Strict adherence to `04_MIGRATION_PLAYBOOK.md` for converting HTML prototypes.  
3.  **Strict Typing:** No `any`. Strict TypeScript as per `03_CODING_STANDARDS.md`.

---

## 2. Phased Roadmap

### Phase 0: Orbital Lift-Off (Scaffolding)
**Goal:** Initialize the "empty" project with the correct architectural skeleton.
*   **Story 0.1:** Initialize React Native CLI project (TypeScript).
*   **Story 0.2:** Install & Configure Core Dependencies (NativeWind, React Navigation, Redux Toolkit).
*   **Story 0.3:** Implement Folder Structure (as per `02_PROJECT_STRUCTURE_MAP.md`).
*   **Story 0.4:** Configure Absolute Imports (`@/features`, `@/components`).
*   **Story 0.5:** Setup Internationalization (`i18next` with FR/AR support).

### Phase 1: Identity & Access (Module DR-0)
**Goal:** Driver can log in, secure their session, and bind their device.
*   **Story 1.1:** Implement `auth` Slice (Redux + Persistence).
*   **Story 1.2:** Build **DR-00 Splash Screen** (Session check logic).
*   **Story 1.3:** Build **DR-01 Login Screen** (UI + Mock API integration).
*   **Story 1.4:** Build **DR-03 Device Registration** (Device binding logic).
*   **Story 1.5:** Build **DR-02 Biometric Setup** (`react-native-biometrics`).

### Phase 2: The "Offline Brain" (Core Architecture)
**Goal:** The app works without internet. Database and Sync Engine are active.
*   **Story 2.1:** Setup SQLite Database (`deliveries`, `sync_queue` tables).
*   **Story 2.2:** Create Database Service Layer (CRUD operations).
*   **Story 2.3:** Implement **Sync Queue System** (The background worker).
*   **Story 2.4:** Build **DR-70 Offline Banner** (Global connectivity monitor).

### Phase 3: The Start of Shift (Module DR-1)
**Goal:** Driver can download a route and scan packages to validate inventory.
*   **Story 3.1:** Build `preTrip` Slice & Database Models.
*   **Story 3.2:** Build **DR-13 Route Summary** (Route fetch & display).
*   **Story 3.3:** Build **DR-10 Pre-Trip Validation** (The checklist UI).
*   **Story 3.4:** Build **DR-11 QR Scanner** (Camera integration).
*   **Story 3.5:** Implement "Start Route" Logic (Generate Settlement QR in background).

### Phase 4: The Core Loop (Modules DR-2 & DR-3)
**Goal:** Driver can navigate to customers and complete deliveries (POD).
*   **Story 4.1:** Build **DR-20 Route List** (Smart sequencing UI).
*   **Story 4.2:** Build **DR-21 Navigation** (Linking to Google Maps/Waze).
*   **Story 4.3:** Build **DR-30 Delivery Container** (The stepper logic).
*   **Story 4.4:** Build **DR-32 Proof Capture** (GPS + Photo + Camera logic).
*   **Story 4.5:** Build **DR-32A Signature Pad** (Canvas interaction).
*   **Story 4.6:** Build **DR-35 Success Screen** & Sync Trigger.

### Phase 5: The Financials (Modules DR-4 & DR-5)
**Goal:** Cash management and End-of-Day Settlement.
*   **Story 5.1:** Build **DR-40 Cash Ledger** (Real-time calculation).
*   **Story 5.2:** Build **DR-42 Change Calculator** (Utility tool).
*   **Story 5.3:** Build **DR-50 Return to Depot** (Geofence trigger).
*   **Story 5.4:** Build **DR-51 Settlement QR** (The handover screen).
*   **Story 5.5:** Build **DR-53 Digital Signature** (Dual auth flow).

### Phase 6: Polish & Support (Module DR-6 & DR-7)
**Goal:** Profile management and edge-case handling.
*   **Story 6.1:** Build **DR-60 Profile Dashboard**.
*   **Story 6.2:** Build **DR-61 Settings** (Language toggle, Dark mode).
*   **Story 6.3:** Implement **DR-73 Conflict Resolution** (Sync conflicts).
*   **Story 6.4:** Final QA & "Monkey Testing" (Offline/Online toggling).

---

## 3. Detailed Sprint Plan (Starting Point)

We will begin with **Phase 0 & Phase 1**.

### Sprint 1: Foundation & Authentication

| ID | Task | Type | Module | Dependency |
|:---|:-----|:-----|:-------|:-----------|
| **S1.1** | Initialize Project (RN 0.72+, TS, NativeWind) | Arch | Core | N/A |
| **S1.2** | Implement Directory Structure & Aliases | Arch | Core | S1.1 |
| **S1.3** | Setup Navigation (Root, AuthStack, MainTab) | Code | Core | S1.2 |
| **S1.4** | Setup Redux Toolkit + Persist | Code | Core | S1.2 |
| **S1.5** | **DR-00 Splash:** Logic for token check | UI/Logic | Auth | S1.4 |
| **S1.6** | **DR-01 Login:** UI Implementation (NativeWind) | UI | Auth | S1.3 |
| **S1.7** | **DR-01 Login:** Integration (Mock Auth Service) | Logic | Auth | S1.6 |
| **S1.8** | **DR-03 Device Setup:** UI & Logic | UI/Logic | Auth | S1.7 |

### Sprint 2: Offline Data Layer

| ID | Task | Type | Module | Dependency |
|:---|:-----|:-----|:-------|:-----------|
| **S2.1** | Install & Setup `react-native-sqlite-storage` | Arch | Database | S1.1 |
| **S2.2** | Create Schema Migration 1 (`deliveries`, `queue`) | Logic | Database | S2.1 |
| **S2.3** | Implement `DatabaseService` (Interface + Impl) | Logic | Database | S2.2 |
| **S2.4** | Implement `SyncQueue` logic (Add/Process/Retry) | Logic | Offline | S2.3 |
| **S2.5** | **DR-70 Offline Banner:** Connectivity Hook | UI | Offline | S2.4 |

---

## 4. Technical Constraints & Reminders

1.  **Strict TypeScript:** No `any`. Define interfaces in `src/features/xxx/types/`.
2.  **NativeWind:** Use `className="..."`. Avoid `StyleSheet.create` unless absolutely necessary (animations).
3.  **Icons:** Use `lucide-react-native` or `react-native-vector-icons` consistently.
4.  **Mocking:** Since backend might not be ready, strictly type the API responses and use `msw` or simple mock services in `src/services/api/mocks/`.
