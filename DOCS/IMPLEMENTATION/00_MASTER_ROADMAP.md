# 00. Master Implementation Roadmap

**Project:** WAZN Driver App
**Architect:** Kilo Code
**Status:** Blueprint Phase

---

## 1. The Strategy: "Vertical Slices"

We are moving away from the traditional "Frontend first, then Logic" approach. Instead, we will build **Vertical Slices**. Each slice is a fully functional unit of value that includes:
1.  **UI/UX:** The visual screen (pixel-perfect from prototypes).
2.  **State:** Redux slice & selectors.
3.  **Persistence:** SQLite/AsyncStorage operations.
4.  **Sync:** Offline queue logic (if applicable).

This ensures that at the end of every sprint, we have *working software*, not just *screens*.

---

## 2. The Phased Timeline

### 🏗️ Phase 0: Orbital Lift-Off (Scaffolding)
**Focus:** Infrastructure, Tooling, & Standards.
*   **Goal:** A running "Hello World" app with strict TypeScript, Navigation, and Redux configured.
*   **Deliverables:**
    *   Project initialized (RN 0.72+).
    *   Folder structure enforcement.
    *   `i18n` (FR/AR) setup.
    *   Design System (NativeWind theme) configured.

### 🔐 Phase 1: Identity & Access (Module DR-0)
**Focus:** Security, Session Management, & Device Binding.
*   **Goal:** Driver allows secure login, biometric setup, and device registration.
*   **Key Tech:** `react-native-encrypted-storage`, `react-native-biometrics`.
*   **Slices:**
    *   Splash & Session Check.
    *   Login Flow (UI + Mock API).
    *   Device Registration (1-to-1 binding).

### 🧠 Phase 2: The "Offline Brain" (Core Architecture)
**Focus:** Data Integrity & Sync Engine.
*   **Goal:** The app works 100% offline. The database is the Single Source of Truth.
*   **Key Tech:** `react-native-sqlite-storage`, Custom Sync Queue.
*   **Slices:**
    *   SQLite Schema Migration System.
    *   `DatabaseService` Layer.
    *   `SyncQueue` Background Worker.
    *   Global Connectivity Monitor (Banner).

### 📦 Phase 3: Route & Inventory (Module DR-1)
**Focus:** Pre-Trip & Inventory Validation.
*   **Goal:** Driver downloads route and validates physical inventory.
*   **Slices:**
    *   Route Download & Storage.
    *   QR Scanner Integration (`vision-camera`).
    *   Pre-Trip Validation Logic.

### 🚚 Phase 4: The Delivery Loop (Module DR-2 & DR-3)
**Focus:** Navigation, POD, & Execution.
*   **Goal:** The core business loop. Navigate -> Arrive -> Proof -> Done.
*   **Slices:**
    *   Smart Sequencing List.
    *   Navigation Linking.
    *   Proof of Delivery (GPS/Photo/Sig) Container.

### 💰 Phase 5: Financials & Settlement (Module DR-4 & DR-5)
**Focus:** Cash Handling & Reconciliation.
*   **Goal:** Zero-variance cash management.
*   **Slices:**
    *   Real-time Cash Ledger.
    *   Settlement QR Generation.
    *   Digital Signature Handover.

---

## 3. Documentation Map

Use these documents to guide your implementation:

*   **`PHASE_0_SCAFFOLDING/01_CONTEXT.md`**: Step-by-step project setup.
*   **`PHASE_1_IDENTITY/01_CONTEXT.md`**: Building the Auth stack.
*   **`PHASE_2_OFFLINE_CORE/01_CONTEXT.md`**: Implementing the Database & Sync.
*   **`PHASE_3_ROUTE_START/01_CONTEXT.md`**: Route Download & Validation.
*   **`PHASE_4_DELIVERY_LOOP/01_CONTEXT.md`**: Navigation & Proof of Delivery.
*   **`PHASE_5_FINANCIALS/01_CONTEXT.md`**: Cash Management & Settlement.
*   **`PHASE_6_SUPPORT/01_CONTEXT.md`**: Profile, Settings, & Maintenance.
*   **`TECHNICAL_CONTEXT/`**: Deep dives into complex topics.
    *   `DATABASE_SCHEMA.md`: The SQLite ERD.
    *   `SYNC_ENGINE.md`: How the offline queue works.
    *   `STATE_MANAGEMENT.md`: Redux patterns.
