## 2. Screen Implementation Guide

### DR-20: Route List (Main Screen)
**UI:**
*   **Header:** Cash on Hand Widget (Sticky).
*   **List:** `FlatList` of Delivery Cards.
*   **Card:**
    *   Sequence Number (Circle).
    *   Address (truncated).
    *   Status Pill (Pending/Done).
    *   Action: "Navigate" (Deep link).

### DR-21: Navigation
**Logic:**
*   Check installed apps (`Linking.canOpenURL`).
*   Launch Google Maps: `google.navigation:q=${lat},${lng}`.
*   Launch Waze: `waze://?ll=${lat},${lng}&navigate=yes`.

### DR-30: Delivery Container (The Stepper)
**UI:**
*   Top Bar: Step Indicator (1. Verify -> 2. Proof -> 3. Payment).
*   Content: Render specific sub-screen based on step.

### DR-32: Proof Capture (The "Triple Threat")
1.  **GPS:** Auto-capture on mount. Show map snippet.
2.  **Photo:** `CameraView` component. Save to `RNFS.CachesDirectory`.
3.  **Signature:** `SignaturePad` component (Canvas). Save as PNG.

**Validation:** "Next" button disabled until all 3 proofs exist.