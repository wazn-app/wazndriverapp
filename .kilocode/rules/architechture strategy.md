# architechture strategy.md

# 01. Architecture Strategy & Tech Stack

**Project:** WAZN Driver App  
**Version:** 1.0  
**Based on:** PRD v1.0 (Section 11 & 12)

---

## 1. Executive Summary
The WAZN Driver App is an **Offline-First** mobile application designed for high-reliability logistics operations in MENA markets. The architecture prioritizes data integrity, battery efficiency, and seamless operation in low-connectivity environments.

**Core Principle:** "Business operations cannot stop when the signal drops."

---

## 2. Technology Stack

### Core Framework
*   **Platform:** React Native (v0.72+)
*   **Language:** TypeScript (Strict Mode)
*   **Engine:** Hermes (enabled for faster startup and lower memory usage)

### State Management & Persistence
*   **Global State:** **Redux Toolkit (RTK)**
    *   *Why:* Robust handling of complex async flows (sync queues), easy debugging with DevTools, and standardized patterns for slice management.
*   **Persistence:** **Redux Persist**
    *   Persists critical state (User Session, Settings) to `AsyncStorage`.
*   **Server State:** **RTK Query** (Optional but recommended) or Axios + Custom Thunks for fine-grained control over the offline sync queue.

### Navigation
*   **Library:** **React Navigation 6**
*   **Structure:**
    *   `RootNavigator` (Switch between Auth & Main)
    *   `AuthStack` (Login, Onboarding)
    *   `MainTabNavigator` (Route, Cash, Profile)
    *   `DeliveryStack` (Nested in Route Tab for delivery flow)

### Local Storage (The "Offline Brain")
The app uses a hybrid storage strategy as defined in PRD Section 11.2:

1.  **Key-Value Store (`AsyncStorage`):**
    *   Session Tokens (JWT)
    *   User Settings (Language, Dark Mode)
    *   Simple Flags (Onboarding Completed)

2.  **Relational Database (`react-native-sqlite-storage`):**
    *   **Crucial:** Stores high-volume structured data that requires complex querying.
    *   `deliveries`: The master route manifest.
    *   `sync_queue`: The persistent queue of offline actions.
    *   `cash_transactions`: Local ledger for the shift.

3.  **File System (`react-native-fs`):**
    *   POD Photos (High res & compressed versions).
    *   Signatures (SVG/PNG).
    *   Generated PDF Receipts.

---

## 3. "Offline-First" Architecture

The app acts as the "Source of Truth" for the driver during the shift. It synchronizes with the Control Tower whenever connectivity allows, but assumes connectivity is absent by default.

### 3.1 Local Database Schema (SQLite)
*Based on PRD Section 11.3*

**`deliveries` Table**
| Column | Type | Description |
| :--- | :--- | :--- |
| `id` | TEXT (PK) | Unique Delivery ID |
| `order_id` | TEXT | External Order Reference |
| `status` | TEXT | 'pending', 'delivered', 'failed' |
| `cod_amount` | REAL | Expected Cash |
| `proof_captured` | BOOLEAN | Gatekeeper for completion |
| `synced` | BOOLEAN | Sync status flag |

**`sync_queue` Table (The Heart of Offline Mode)**
| Column | Type | Description |
| :--- | :--- | :--- |
| `id` | TEXT (PK) | UUID |
| `event_type` | TEXT | 'delivery_complete', 'photo_upload', 'cash_log' |
| `payload` | TEXT | JSON string of the action data |
| `priority` | INTEGER | 1 (High) to 5 (Low) |
| `status` | TEXT | 'queued', 'syncing', 'failed' |
| `retry_count` | INTEGER | Backoff counter |

### 3.2 Synchronization Strategy
*Based on PRD Section 11.4*

1.  **Event Capture:**
    *   When a driver performs an action (e.g., completes delivery), the app **immediately** writes to the local SQLite `deliveries` table and adds an entry to `sync_queue`.
    *   The UI updates **optimistically** (Driver sees "Success" immediately).

2.  **Sync Process (Background Service):**
    *   **Online:** The Sync Service detects connection and processes the `sync_queue` immediately.
    *   **Offline:** The Service pauses. When connection restores, it processes the queue in **Priority Order**:
        1.  Settlement Signatures (Critical)
        2.  COD Transactions (Financial)
        3.  POD Photos (Evidence)
        4.  GPS Breadcrumbs (Analytics)

3.  **Conflict Resolution:**
    *   **Server Wins:** generally for route updates (e.g., dispatcher cancels order).
    *   **Driver Wins:** for completed deliveries (if driver physically delivered, server status is overwritten).
    *   **Manual Resolution:** (DR-73) For data conflicts that cannot be auto-resolved (e.g., Cash variance).

---

## 4. Key Libraries & Integrations

| Feature | Library Recommendation | Note |
| :--- | :--- | :--- |
| **Maps** | `react-native-maps` | Google Maps provider. |
| **Camera** | `react-native-vision-camera` | High performance, allows frame processing for QR scanning. |
| **QR Scanning** | `react-native-vision-camera` (with plugin) | Integrated scanning to avoid separate camera views. |
| **Biometrics** | `react-native-biometrics` | For `DR-07` Recurring Auth & Settlement. |
| **Signatures** | `react-native-signature-canvas` | Captures vector + PNG. |
| **Image Resizing** | `react-native-image-resizer` | Critical for PRD 11.5 (Tiered Compression). |
| **PDF View** | `react-native-pdf` | For Settlement Receipts (`DR-57`). |
| **Crash Reporting**| Firebase Crashlytics | Essential for remote debugging. |

---

## 5. Security Architecture

*   **Token Storage:** JWT tokens stored in Encrypted Storage (e.g., `react-native-encrypted-storage` or secure keystore wrapper), NOT plain AsyncStorage.
*   **Biometric Gate:** High-value actions (Settlement, High COD) require immediate `BioAuth` check, falling back to password.
*   **Device Binding:** App checks `DeviceId` on login against allowed device for that driver (1-to-1 binding).