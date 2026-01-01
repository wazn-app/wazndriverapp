## 2. Screen Implementation Guide

### DR-40: Cash Ledger
**UI:**
*   **Hero Card:** "You are holding: 5,450 MAD".
    *   Color coded: Green (<2000), Amber (<5000), Red (>5000).
*   **List:** History of transactions.

### DR-42: Change Calculator
**UI:**
*   Input 1: "Amount Due" (Read-only if from delivery).
*   Input 2: "Customer Pays".
*   Result: "Change to Return" (Big Green Text).

### DR-51: Settlement QR (The Handover)
**Trigger:** Driver returns to depot (Geofence or Manual).
**UI:**
*   **Brightness:** Force max brightness on mount.
*   **QR Code:** `react-native-qrcode-svg`.
*   **Status:** "Waiting for scan...".

### DR-53: Digital Signature (Dual Auth)
**Context:** Supervisor has scanned QR and confirmed cash count.
**UI:**
*   Summary: "Expected: 5000, Counted: 5000, Variance: 0".
*   Action: "Sign & Close Shift".
*   **Biometric Gate:** Must authenticate to sign.