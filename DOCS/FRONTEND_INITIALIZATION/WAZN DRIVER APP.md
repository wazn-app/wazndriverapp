\# WAZN DRIVER APP  
\#\# COMPLETE FRONTEND SPECIFICATIONS & SCREEN INVENTORY

\*\*Document Version:\*\* v1.0 Driver App (Component C)    
\*\*Last Updated:\*\* December 26, 2025    
\*\*Document Type:\*\* Mobile App Frontend Technical Specification    
\*\*Platform:\*\* iOS 14+ / Android 8+ (React Native recommended)    
\*\*Target Audience:\*\* Engineering Teams, Design Teams, Product Teams  

\*\*\*

\#\# TABLE OF CONTENTS

\*\*PART I: STRATEGIC FOUNDATION\*\*  
\- App purpose, user context, competitive advantage  
\- Design philosophy (driver-first UX)  
\- Technical architecture overview

\*\*PART II: DESIGN SYSTEM\*\*  
\- Color palette, typography, iconography  
\- Component library (mobile-specific)  
\- RTL/bilingual requirements

\*\*PART III: COMPLETE SCREEN SPECIFICATIONS (50+ Screens)\*\*  
\- Module DR-0: Auth & Onboarding (8 screens)  
\- Module DR-1: Pre-Trip & Route Start (5 screens)  
\- Module DR-2: Navigation & Delivery (12 screens)  
\- Module DR-3: Proof of Delivery (8 screens)  
\- Module DR-4: Cash Management (6 screens)  
\- Module DR-5: End-of-Shift & Settlement (7 screens)  
\- Module DR-6: Profile & Support (5 screens)  
\- Module DR-7: Offline & Error States (9 screens)

\*\*PART IV: OFFLINE ARCHITECTURE\*\*  
\- Local storage strategy  
\- Sync queue management  
\- Conflict resolution

\*\*\*

\# PART I: STRATEGIC FOUNDATION

\*\*\*

\#\# 1\. EXECUTIVE SUMMARY

\#\#\# 1.1 Mission Statement

\*\*Maximize the number of successful drops per hour. Remove the cognitive load (stress of planning routes or calculating change). Protect the driver from false accusations of theft or laziness.\*\*\[1\]

\#\#\# 1.2 The Driver's Reality (Morocco/MENA Context)

\*\*Pain Points This App Solves:\*\*

1\. \*\*Address Chaos:\*\* Customers give vague directions ("Behind the pharmacy near the blue gate"). GPS coordinates \+ one-tap navigation solve this.\[1\]

2\. \*\*Cash Math Stress:\*\* Drivers miscalculate change, customers dispute amounts. Built-in change calculator eliminates errors.\[1\]

3\. \*\*False Accusations:\*\* Customers claim "driver never came" or "I paid more." Multi-factor proof (GPS \+ photo \+ signature \+ OTP) protects drivers.\[1\]

4\. \*\*Route Confusion:\*\* Drivers backtrack, waste fuel. Smart sequencing decides optimal order.\[1\]

5\. \*\*Settlement Disputes:\*\* Supervisors claim drivers "forgot" to hand over cash. QR-verified settlement with digital signatures prevents disputes.\[1\]

6\. \*\*Connectivity Gaps:\*\* No internet in remote areas. \*\*Offline-first architecture\*\* means work never stops.\[1\]

\*\*\*

\#\#\# 1.3 Core Workflows (User Journey)

\*\*Daily Driver Journey:\*\*

\`\`\`  
START OF DAY  
├─ Login (biometric) → DR-01  
├─ Pre-Trip Validation (scan all packages) → DR-10  
├─ Generate Settlement QR (for end-of-shift) → DR-51  
│  
DURING ROUTE  
├─ View Route List (smart sequence) → DR-20  
├─ Navigate to Customer (one-tap Google Maps) → DR-21  
├─ Attempt Delivery → DR-30-DR-37  
│  ├─ SUCCESS: GPS \+ Signature/Photo \+ COD Payment → DR-30  
│  ├─ FAILURE: Select reason \+ photo proof → DR-33  
│  └─ HIGH-VALUE: OTP verification → DR-31  
├─ View Cash Balance (running total) → DR-40  
│  
END OF DAY  
├─ Return to Depot (GPS geofence auto-detect) → DR-50  
├─ Settlement with Supervisor (QR scan \+ signatures) → DR-51  
├─ View Settlement Receipt → DR-52  
└─ Logout → DR-60  
\`\`\`

\*\*\*

\#\#\# 1.4 Success Metrics (Driver-Side KPIs)

1\. \*\*Attempt Rate:\*\* Did driver physically try to deliver? \*\*Target: \>92%\*\* (GPS \+ photo proof)\[1\]  
2\. \*\*Success Rate:\*\* Did customer receive package? \*\*Target: \>85%\*\* first attempt\[1\]  
3\. \*\*Cash Accuracy:\*\* Driver's counted cash matches expected? \*\*Target: \<0.1% variance\*\*\[1\]  
4\. \*\*Avg Delivery Time:\*\* Time per successful delivery? \*\*Target: \<8 minutes\*\*  
5\. \*\*GPS Uptime:\*\* GPS active during route? \*\*Target: \>98%\*\* (alerts trigger at 15 min GPS off)\[1\]

\*\*\*

\#\# 2\. PRODUCT ARCHITECTURE

\#\#\# 2.1 App Structure (50+ Screens, 7 Modules)

| Module | Code | Purpose | Screens | Offline? |  
|--------|------|---------|---------|----------|  
| \*\*Auth & Onboarding\*\* | DR-0 | Login, biometric setup, first-time onboarding | 8 | Partial |  
| \*\*Pre-Trip & Route Start\*\* | DR-1 | Package scanning, route acceptance, QR generation | 5 | ✓ Full |  
| \*\*Navigation & Delivery\*\* | DR-2 | Route list, navigation, customer contact | 12 | ✓ Full |  
| \*\*Proof of Delivery\*\* | DR-3 | GPS \+ photo \+ signature \+ OTP capture | 8 | ✓ Full |  
| \*\*Cash Management\*\* | DR-4 | Running balance, COD payment, change calculator | 6 | ✓ Full |  
| \*\*End-of-Shift & Settlement\*\* | DR-5 | Return to depot, QR scan for settlement, receipt | 7 | ✓ Full |  
| \*\*Profile & Support\*\* | DR-6 | Driver profile, performance, help, logout | 5 | Read-only |  
| \*\*Offline & Error States\*\* | DR-7 | Offline mode, sync queue, GPS errors, conflicts | 9 | N/A |

\*\*Total Screens:\*\* 60 screens (including variants and modals)

\*\*\*

\#\#\# 2.2 Device & Platform Requirements

\*\*Supported Platforms:\*\*  
\- \*\*iOS:\*\* 14.0+ (iPhone 8 and newer)  
\- \*\*Android:\*\* 8.0 Oreo+ (API level 26+)

\*\*Recommended Framework:\*\*  
\- \*\*React Native 0.72+\*\* (cross-platform, offline support via AsyncStorage \+ SQLite)  
\- \*\*Alternative:\*\* Flutter 3.0+ (if animation performance prioritized)

\*\*Device Binding:\*\*  
\- \*\*One phone per driver\*\* (IMEI/Device ID tracked in backend)\[1\]  
\- Driver cannot log in from multiple devices simultaneously  
\- Device change requires Ops Manager approval

\*\*Hardware Requirements:\*\*  
\- \*\*GPS:\*\* Mandatory (accuracy: ±10 meters)  
\- \*\*Camera:\*\* Rear camera 8MP+ (for POD photos)  
\- \*\*Biometric:\*\* Fingerprint or Face ID (for secure actions)  
\- \*\*Storage:\*\* Min 2GB free space (offline data cache)  
\- \*\*Battery:\*\* Recommend 4000mAh+ (GPS drains battery)

\*\*\*

\#\#\# 2.3 Branding Strategy

\*\*App Name:\*\* \*\*"Wazn Driver"\*\* (Wazn-branded, not 3PL white-label)\[1\]

\*\*App Icon:\*\*  
\- Wazn logo (primary)  
\- Color: Morocco green (\#006233)

\*\*3PL Co-Branding:\*\*  
\- 3PL logo appears in: Settlement receipts, Package labels  
\- 3PL name appears in: Login screen subtitle ("Powered by LogisFast")  
\- \*\*"Powered by Wazn" footer:\*\* Mandatory on all receipts\[1\]

\*\*\*

\#\# 3\. COMPETITIVE ADVANTAGE (Driver App Differentiation)

\#\#\# 3.1 vs Traditional 3PL Apps

\*\*Traditional Apps:\*\*  
\- Route planning manual (driver decides order)  
\- POD \= single photo or signature (easy to fake)  
\- Cash tracking \= none (drivers use paper ledger)  
\- Offline \= app crashes (no internet \= no work)

\*\*Wazn Driver:\*\*  
\- \*\*Smart Sequencing:\*\* App decides optimal delivery order (no backtracking)\[1\]  
\- \*\*Multi-Factor POD:\*\* GPS \+ photo \+ signature \+ OTP (impossible to fake)\[1\]  
\- \*\*Running Cash Total:\*\* Live balance "You are holding 3,450 MAD" (liability awareness)\[1\]  
\- \*\*Offline-First:\*\* All critical workflows work without internet\[1\]

\#\#\# 3.2 Driver Protection Features

1\. \*\*False Accusation Shield:\*\*  
   \- Every action GPS-timestamped \+ photo-documented  
   \- Customer disputes resolved via CT-62 Audit Log (immutable proof)\[1\]

2\. \*\*Change Calculator:\*\*  
   \- Reduces math errors (driver not held liable for miscalculations)  
   \- Customer amount shown in large font, change auto-calculated

3\. \*\*Mandatory POD:\*\*  
   \- Driver \*\*cannot\*\* skip proof capture (app blocks "Next delivery")  
   \- Protects driver from 3PL accusations ("You didn't even try")

4\. \*\*Settlement Receipt:\*\*  
   \- Digital \+ physical receipt (FR \+ AR bilingual)  
   \- Dual signatures (driver \+ supervisor) \= shared accountability\[1\]

\*\*\*

\# PART II: DESIGN SYSTEM (MOBILE-SPECIFIC)

\*\*\*

\#\# 4\. VISUAL IDENTITY & DESIGN LANGUAGE

\#\#\# 4.1 Theme: Driver-First Mobile UX

\*\*Design Philosophy:\*\*

\*\*Glanceable:\*\* Critical info (next delivery, cash balance) visible without scrolling

\*\*Large Touch Targets:\*\* Min 44px × 44px (drivers wear gloves in winter, wet hands in rain)

\*\*High Contrast:\*\* Sunlight readability (drivers use outdoors, max contrast ratios)

\*\*Minimal Text:\*\* Icons \+ labels (many drivers have limited literacy)

\*\*Voice-First (v2):\*\* Voice commands for navigation, status updates (hands-free while driving)

\*\*Haptic Feedback:\*\* Tactile confirmation for scans, payments, submissions

\*\*\*

\#\#\# 4.2 Color Palette (Mobile Optimized)

\*\*Reusing Control Tower colors with mobile adaptations:\*\*

\`\`\`css  
/\* \========================================  
   PRIMITIVE PALETTE (Driver App)  
   \======================================== \*/

/\* Morocco flag colors (semantic only) \*/  
\--dr-morocco-red: \#C1272D;  
\--dr-morocco-green: \#006233;

/\* Neutral palette (optimized for OLED screens) \*/  
\--dr-neutral-0: \#FFFFFF;  
\--dr-neutral-50: \#F9FAFB;  
\--dr-neutral-100: \#F3F4F6;  
\--dr-neutral-200: \#E5E7EB;  
\--dr-neutral-600: \#6B7280;  
\--dr-neutral-900: \#111827;

/\* Semantic colors \*/  
\--dr-color-success: \#10B981; /\* Brighter green for outdoor visibility \*/  
\--dr-color-danger: \#EF4444;  
\--dr-color-warning: \#F59E0B;  
\--dr-color-info: \#3B82F6;

/\* Status colors (delivery outcomes) \*/  
\--dr-status-delivered: \#10B981; /\* Green \*/  
\--dr-status-failed: \#EF4444; /\* Red \*/  
\--dr-status-pending: \#F59E0B; /\* Amber \*/  
\--dr-status-rescheduled: \#6B7280; /\* Gray \*/

/\* Cash risk colors \*/  
\--dr-cash-high: \#EF4444; /\* \>5000 MAD \*/  
\--dr-cash-medium: \#F59E0B; /\* 2000-5000 MAD \*/  
\--dr-cash-low: \#10B981; /\* \<2000 MAD \*/

/\* \========================================  
   SEMANTIC ROLES (Mobile UI)  
   \======================================== \*/

\--dr-color-bg: \#F9FAFB; /\* Light gray (reduce OLED burn-in) \*/  
\--dr-color-surface: \#FFFFFF;  
\--dr-color-text: \#111827;  
\--dr-color-text-muted: \#6B7280;  
\--dr-color-border: \#E5E7EB;

\--dr-color-primary: var(--dr-morocco-green);  
\--dr-color-primary-light: \#D1FAE5; /\* Lighter green for backgrounds \*/

/\* \========================================  
   MOBILE-SPECIFIC TOKENS  
   \======================================== \*/

/\* Safe areas (iOS notch, Android gesture bar) \*/  
\--dr-safe-area-top: env(safe-area-inset-top);  
\--dr-safe-area-bottom: env(safe-area-inset-bottom);

/\* Bottom nav height \*/  
\--dr-bottom-nav-height: 72px; /\* Includes safe area \*/

/\* Floating action button \*/  
\--dr-fab-size: 64px;  
\--dr-fab-bottom-offset: calc(var(--dr-bottom-nav-height) \+ 16px);  
\`\`\`

\*\*\*

\#\#\# 4.3 Typography (Mobile Optimized)

\*\*Font Families:\*\*  
\- \*\*Latin:\*\* Inter (weights: 400, 600, 700\)  
\- \*\*Arabic:\*\* Cairo (weights: 400, 600, 700\)

\*\*Font Sizes (Larger for Mobile Readability):\*\*

| Size | Usage | Line Height | Min Contrast |  
|------|-------|-------------|--------------|  
| 12px | Metadata, timestamps | 16px | 4.5:1 |  
| 14px | Body text, labels | 20px | 4.5:1 |  
| 16px | Large body, button labels | 24px | 4.5:1 |  
| 20px | Card titles, section headers | 28px | 4.5:1 |  
| 28px | Page titles (H1) | 36px | 4.5:1 |  
| 40px | Hero numbers (cash balance, countdown) | 48px | 7:1 |

\*\*Arabic-Specific Rules:\*\*  
\- Zero letter-spacing\[1\]  
\- No uppercase transforms\[1\]  
\- Min font size: 14px (smaller \= illegible for drivers)

\*\*\*

\#\#\# 4.4 Iconography (Mobile-Focused)

\*\*Icon Library:\*\* Heroicons v2 (outlined default, solid for active states)

\*\*Icon Sizes:\*\*  
\- \*\*20px:\*\* Small inline icons (within text, chips)  
\- \*\*24px:\*\* Standard (buttons, list items)  
\- \*\*32px:\*\* Large (cards, headers)  
\- \*\*48px:\*\* Extra large (empty states, action buttons)  
\- \*\*64px:\*\* Hero (success confirmations, error states)

\*\*Custom Icons (Delivery-Specific):\*\*  
\- Package/parcel icon (various states: scanned, delivered, failed)  
\- GPS pin (customer location, depot location)  
\- Cash icon (MAD currency symbol stylized)  
\- Signature pad icon  
\- QR code icon  
\- Camera/photo icon (POD capture)

\*\*RTL Mirroring:\*\*  
\- Navigation arrows (back/forward) \*\*must mirror\*\*  
\- Package, cash, camera icons \*\*do NOT mirror\*\*

\*\*\*

\#\#\# 4.5 Component Library (Mobile UI Kit)

\*\*Core Components:\*\*

\#\#\# 4.5.1 Bottom Navigation Bar

\*\*Structure:\*\*  
\- Fixed bottom position (above safe area)  
\- 5 tabs max (3 primary: Route, Cash, Profile)  
\- Height: 72px (including safe area padding)

\*\*Tab items:\*\*  
\- Icon (24px) \+ Label (12px)  
\- Active state: Primary color \+ bold label  
\- Inactive state: Gray icon \+ regular label  
\- Badge support (e.g., "3" pending deliveries)

\*\*Tabs (v1):\*\*  
1\. \*\*Route\*\* (active during route): Map icon  
2\. \*\*Cash\*\*: Wallet icon  
3\. \*\*Profile\*\*: User icon

\*\*\*

\#\#\# 4.5.2 Floating Action Button (FAB)

\*\*Usage:\*\* Primary action on each screen (e.g., "Start Route", "Next Delivery", "Scan Package")

\*\*Specifications:\*\*  
\- Size: 64px diameter  
\- Position: Fixed bottom-right (16px from edge, above bottom nav)  
\- Background: Primary green  
\- Icon: 28px (white)  
\- Shadow: Elevation 6dp (large shadow)  
\- Haptic feedback on press

\*\*States:\*\*  
\- Default: Primary green  
\- Disabled: Gray (opacity 0.4)  
\- Loading: Spinner replaces icon

\*\*\*

\#\#\# 4.5.3 Delivery Card (List Item)

\*\*Usage:\*\* Route list (DR-20)

\*\*Structure:\*\*  
\`\`\`  
┌────────────────────────────────────────────────┐  
│ \[\#\] │ Customer Name           \[Status Pill\]   │  
│     │ Address line 1                    \[→\]   │  
│     │ COD: 450 MAD • Prepaid: 0          │  
│     └─ Distance: 2.3 km • ETA: 8 min          │  
└────────────────────────────────────────────────┘  
\`\`\`

\*\*Elements:\*\*  
\- \*\*Sequence number:\*\* Large (24px, bold, in circle)  
\- \*\*Customer name:\*\* 16px bold  
\- \*\*Status pill:\*\* 12px (Pending/Delivered/Failed)  
\- \*\*Address:\*\* 14px, truncated 1 line  
\- \*\*COD amount:\*\* 16px bold, LTR forced  
\- \*\*Distance \+ ETA:\*\* 12px muted  
\- \*\*Chevron:\*\* 20px (tap to expand)

\*\*Interaction:\*\*  
\- Tap card: Expand to show full details \+ actions  
\- Swipe right: Start navigation (quick action)

\*\*\*

\#\#\# 4.5.4 Cash Balance Widget (Persistent Header)

\*\*Usage:\*\* Visible on all screens during route (sticky top)

\*\*Structure:\*\*  
\`\`\`  
┌────────────────────────────────────────────────┐  
│ 💰 You are holding: 3,450.00 MAD \[Risk: Med\]  │  
└────────────────────────────────────────────────┘  
\`\`\`

\*\*Specifications:\*\*  
\- Background: Warning color (amber) if high-value cash (\>5000 MAD)\[1\]  
\- Font: 16px bold, monospace, LTR forced  
\- Update: Real-time after each COD collection  
\- Tap: Opens DR-40 Cash Ledger (detailed breakdown)

\*\*\*

\#\#\# 4.5.5 GPS Status Indicator (Persistent)

\*\*Usage:\*\* Always visible (top-left corner)

\*\*Icon states:\*\*  
\- \*\*GPS Active (green dot):\*\* High accuracy (\<10m)  
\- \*\*GPS Weak (amber dot):\*\* Low accuracy (10-50m)  
\- \*\*GPS Off (red dot, pulsing):\*\* No signal (triggers alert after 15 min)\[1\]

\*\*Tap behavior:\*\* Opens GPS troubleshooting modal (DR-71)

\*\*\*

\#\#\# 4.5.6 Camera Capture Screen (POD Photos)

\*\*Full-screen camera interface:\*\*  
\- Live viewfinder (full screen)  
\- Crosshair guide (center, for package framing)  
\- Flash toggle (top-right)  
\- Capture button (bottom-center, 80px circle)  
\- Gallery preview (bottom-left, 60px thumbnail)

\*\*Post-capture:\*\*  
\- Preview screen with retake/confirm options  
\- Auto-crop suggestion (ML-based, v2)  
\- Compression: Max 2MB per photo

\*\*\*

\#\#\# 4.5.7 Signature Pad (Digital Signature)

\*\*Full-screen signature canvas:\*\*  
\- White background  
\- Customer name label (top): "Signature of: Ahmed Bennani"  
\- Instruction text: "Sign here / Signez ici / وقع هنا"  
\- Signature area: Full screen minus header/footer  
\- Clear button (top-right): Erases signature  
\- Submit button (bottom, primary): "Confirm signature"

\*\*Technical:\*\*  
\- Capture as vector path (scalable)  
\- Export as PNG (300 DPI, transparent background)  
\- Max file size: 500KB

\*\*\*

\#\#\# 4.5.8 OTP Input (High-Value COD)

\*\*Modal overlay (centered card):\*\*  
\- Title: "Enter customer OTP"  
\- 6-digit input (large boxes, 56px each)  
\- Auto-focus first box  
\- Paste support  
\- Timer: "Code expires in: 02:00"  
\- Resend button (disabled until timer \= 0\)

\*\*Validation:\*\*  
\- Real-time check after 6 digits entered  
\- Success: Green checkmark animation \+ auto-close modal  
\- Error: Red shake animation \+ "Invalid OTP"

\*\*\*

\#\# 5\. INTERNATIONALIZATION & RTL (MOBILE)

\#\#\# 5.1 Language Support

\*\*Default Language Selection:\*\*  
\- \*\*First launch:\*\* Language picker modal (FR / AR)  
\- \*\*Preference saved locally\*\* (AsyncStorage)  
\- \*\*Changeable:\*\* DR-60 Profile Settings

\*\*Language Toggle:\*\*  
\- Globe icon (top-right, all screens)  
\- Tap: Switch FR ↔ AR instantly (no reload)

\#\#\# 5.2 RTL Layout Rules

\*\*Full layout mirroring:\*\*  
\- Navigation arrows flip  
\- Back button moves to top-right (RTL)  
\- FAB moves to bottom-left (RTL)  
\- List items: Icon moves to inline-end

\*\*Force LTR:\*\*  
\- Cash amounts: "3,450.00 MAD"  
\- Phone numbers: "+212 6XX XXX XXX"  
\- Customer IDs: "\#ORD-1234"  
\- GPS coordinates: "33.5731°N, \-7.6114°W"

\*\*\*

\# PART III: COMPLETE SCREEN SPECIFICATIONS

\*\*\*

\#\# MODULE DR-0: AUTH & ONBOARDING (8 Screens)

\#\#\# DR-00: Splash Screen

\*\*Purpose:\*\* App launch animation \+ session check.

\*\*Duration:\*\* 1-2 seconds (max)

\*\*Content:\*\*  
\- Wazn logo (centered, 120px)  
\- App name: "Wazn Driver" (24px, below logo)  
\- Loading spinner (small, below name)

\*\*Behavior:\*\*  
1\. Check local storage for \`access\_token\`  
2\. If valid token: Navigate to DR-20 Route List (if route active) OR DR-10 Pre-Trip (if new day)  
3\. If invalid/no token: Navigate to DR-01 Login  
4\. If device not registered: Navigate to DR-03 Device Registration

\*\*\*

\#\#\# DR-01: Login

\*\*Purpose:\*\* Email \+ password authentication with biometric option.

\*\*Layout:\*\* Centered card (padding: 24px)

\*\*Content:\*\*

\*\*Header:\*\*  
\- Wazn logo (80px, centered)  
\- Title: "Driver Login / Connexion / تسجيل الدخول"  
\- Subtitle: "Powered by {3PL Name}" (12px, muted)

\*\*Form:\*\*

1\. \*\*Email or Phone (required):\*\*  
   \- Input: Text, LTR forced  
   \- Placeholder: "ahmed@example.com or \+212 6XX XXX XXX"  
   \- Autocomplete enabled

2\. \*\*Password (required):\*\*  
   \- Input: Password type  
   \- Show/hide toggle  
   \- Min 8 characters

\*\*Biometric option (if device supports):\*\*  
\- Fingerprint icon \+ "Use fingerprint instead"  
\- Face ID icon \+ "Use Face ID instead"  
\- Tap: Opens biometric prompt (skips password entry)  
\- Note: Only works if biometric previously registered

\*\*Actions:\*\*  
\- \*\*Login button (primary, full-width):\*\* "Log in / Se connecter / تسجيل الدخول"  
\- \*\*Forgot password link:\*\* "Forgot password?" → Opens DR-05

\*\*On success:\*\*  
1\. Store tokens (AsyncStorage)  
2\. Sync device ID with backend (device binding check)\[1\]  
3\. If first login on this device: Navigate to DR-03 Device Registration  
4\. Else: Navigate to DR-02 Biometric Setup (if not yet enabled)  
5\. Else: Navigate to DR-10 Pre-Trip (if new shift) OR DR-20 Route List (if route active)

\*\*Error states:\*\*  
\- Invalid credentials: "Email or password incorrect"  
\- Account locked: "Your account is locked. Contact your manager."  
\- Device not authorized: "This device is not registered. Contact support."\[1\]

\*\*\*

\#\#\# DR-02: Biometric Setup (First Login)

\*\*Purpose:\*\* Enable fingerprint/Face ID for future logins.

\*\*Layout:\*\* Full-screen card

\*\*Content:\*\*

\*\*Illustration:\*\* Fingerprint icon (120px, green)

\*\*Title:\*\* "Enable biometric login / Activer / تفعيل"

\*\*Description:\*\*  
"Use your fingerprint or Face ID to log in quickly and securely. This is optional but recommended for faster access."

\*\*Benefits list:\*\*  
\- ✓ Faster login (no password typing)  
\- ✓ More secure (biometric cannot be shared)  
\- ✓ Required for settlement and high-value COD\[1\]

\*\*Actions:\*\*  
\- \*\*Enable biometric (primary, large):\*\* "Enable / Activer / تفعيل"  
  \- On tap: Opens system biometric enrollment (iOS/Android native)  
  \- On success: Store biometric flag \+ navigate to DR-04 Onboarding Tour  
\- \*\*Skip for now (ghost):\*\* "Skip / Passer / تخطي"  
  \- Navigate to DR-04 (can enable later in settings)

\*\*\*

\#\#\# DR-03: Device Registration

\*\*Purpose:\*\* Register device IMEI/ID with backend (one phone per driver enforcement).\[1\]

\*\*Layout:\*\* Centered card

\*\*Content:\*\*

\*\*Icon:\*\* Phone icon (80px, amber)

\*\*Title:\*\* "Register this device / Enregistrer / تسجيل الجهاز"

\*\*Description:\*\*  
"This device needs to be registered to your account. For security reasons, you can only use one phone at a time."\[1\]

\*\*Device info (read-only, background: surface-subtle):\*\*  
\- \*\*Device model:\*\* "iPhone 12 Pro" (auto-detected)  
\- \*\*Device ID:\*\* "XXXX-XXXX-XXXX" (last 4 digits shown)  
\- \*\*OS version:\*\* "iOS 17.2"

\*\*Actions:\*\*  
\- \*\*Register device (primary):\*\* "Register & continue"  
  \- Calls backend: \`/api/drivers/register-device\`  
  \- On success: Navigate to DR-02 Biometric Setup  
  \- On error: "Device registration failed. Contact support."

\*\*Warning (if driver already has registered device):\*\*  
\- Red banner: "You already have a registered device (iPhone 11). Registering this device will deactivate the other one."  
\- Confirmation required: "Are you sure? This will log you out of your other phone."

\*\*\*

\#\#\# DR-04: Onboarding Tour (First-Time Only)

\*\*Purpose:\*\* 5-slide walkthrough of key features.

\*\*Layout:\*\* Full-screen swipeable cards (horizontal pager)

\*\*Slide 1: Welcome\*\*  
\- Illustration: Driver with packages  
\- Title: "Welcome to Wazn Driver\!"  
\- Text: "Your companion for fast, accurate, and protected deliveries."

\*\*Slide 2: Smart Sequencing\*\*  
\- Illustration: Route with numbered stops  
\- Title: "We plan your route"  
\- Text: "No more backtracking. The app shows you the optimal order to deliver packages."\[1\]

\*\*Slide 3: Proof of Delivery\*\*  
\- Illustration: GPS \+ Camera \+ Signature  
\- Title: "Protect yourself with proof"  
\- Text: "Every delivery requires GPS, photo, and signature. This protects you from false accusations."\[1\]

\*\*Slide 4: Cash Tracking\*\*  
\- Illustration: Wallet with running total  
\- Title: "Always know your cash balance"  
\- Text: "See exactly how much COD you're holding at all times. Built-in change calculator."\[1\]

\*\*Slide 5: Works Offline\*\*  
\- Illustration: Phone with no signal icon  
\- Title: "No internet? No problem."  
\- Text: "All critical features work offline. Data syncs when you're back online."\[1\]

\*\*Navigation:\*\*  
\- Dots indicator (bottom-center, 5 dots)  
\- Swipe left/right to navigate  
\- \*\*Skip button (top-right, all slides):\*\* "Skip tour"  
\- \*\*Get started button (slide 5, primary):\*\* "Let's go\!" → Navigate to DR-10 Pre-Trip

\*\*State persistence:\*\* Once completed, never show again (stored in AsyncStorage)

\*\*\*

\#\#\# DR-05: Forgot Password

\*\*Purpose:\*\* Password reset request (mobile-optimized).

\*\*Layout:\*\* Centered card

\*\*Content:\*\*

\*\*Icon:\*\* Key (60px, blue)

\*\*Title:\*\* "Forgot password? / Mot de passe oublié? / نسيت كلمة المرور؟"

\*\*Description:\*\* "Enter your registered email or phone number. We'll send you a reset link."

\*\*Form:\*\*

\*\*Email or Phone input:\*\*  
\- Placeholder: "ahmed@example.com or \+212 6XX XXX XXX"  
\- LTR forced

\*\*Actions:\*\*  
\- \*\*Send reset link (primary):\*\* "Send / Envoyer / إرسال"  
\- \*\*Back to login (ghost):\*\* "← Back"

\*\*On success:\*\*  
\- Toast: "Reset link sent\! Check your email/SMS."  
\- Auto-navigate back to DR-01 after 3 seconds

\*\*\*

\#\#\# DR-06: Password Reset (From Email Link)

\*\*Purpose:\*\* Execute password reset (deep link from email).

\*\*URL:\*\* \`wazn://reset-password?token={token}\`

\*\*Layout:\*\* Centered card

\*\*Token validation:\*\*  
\- On load: Validate token with backend  
\- If invalid/expired: Show error "Reset link expired. Request a new one."

\*\*Content (if valid):\*\*

\*\*Title:\*\* "Set new password / Nouveau mot de passe / كلمة مرور جديدة"

\*\*Form:\*\*

1\. \*\*New password:\*\*  
   \- Password input with strength meter (zxcvbn)  
   \- Requirements list (min 8 chars, 1 uppercase, 1 number)

2\. \*\*Confirm password:\*\*  
   \- Must match new password

\*\*Actions:\*\*  
\- \*\*Reset password (primary):\*\* "Reset / Réinitialiser / إعادة تعيين"  
\- On success: Toast "Password reset successful\!" → Navigate to DR-01

\*\*\*

\#\#\# DR-07: Biometric Prompt (Recurring)

\*\*Purpose:\*\* Biometric re-authentication for sensitive actions (settlement QR, high-value COD).\[1\]

\*\*Trigger:\*\* When driver attempts:  
\- Generate settlement QR (DR-51)  
\- Mark high-value COD as delivered (\>1000 MAD)  
\- Override failed delivery (rare, requires manager approval)

\*\*Modal:\*\* System native biometric prompt (iOS/Android)

\*\*Content:\*\*  
\- \*\*iOS:\*\* "Wazn Driver needs your Touch ID / Face ID"  
\- \*\*Android:\*\* "Confirm fingerprint"  
\- \*\*Reason:\*\* "Verify your identity to complete settlement" (contextual)

\*\*Fallback (if biometric fails 3 times):\*\*  
\- "Use password instead" option  
\- Opens password input modal

\*\*Offline capability:\*\*  
\- Biometric works offline (device-level authentication)\[1\]  
\- Password fallback requires internet (backend validation)

\*\*Recent-auth window:\*\*  
\- If biometric authenticated \<2 minutes ago, skip re-prompt\[1\]

\*\*\*

\#\#\# DR-08: Session Expired

\*\*Purpose:\*\* Force re-login after session timeout (8 hours idle).\[1\]

\*\*Trigger:\*\* Backend returns 401 Unauthorized

\*\*Modal:\*\* Full-screen (cannot dismiss)

\*\*Content:\*\*

\*\*Icon:\*\* Clock with X (80px, amber)

\*\*Title:\*\* "Session expired / Session expirée / انتهت الجلسة"

\*\*Text:\*\* "For security, we logged you out after 8 hours of inactivity. Please log in again."\[1\]

\*\*Actions:\*\*  
\- \*\*Log in (primary, large):\*\* → Navigate to DR-01  
\- No dismiss or back button

\*\*Data preservation:\*\*  
\- Offline queue preserved (not cleared)  
\- "X pending events will sync after login" message shown

\*\*\*

\#\# MODULE DR-1: PRE-TRIP & ROUTE START (5 Screens)

\#\#\# DR-10: Pre-Trip Validation

\*\*Purpose:\*\* \*\*Driver cannot start route until all packages scanned\*\* (mandatory pre-trip check).\[1\]

\*\*Layout:\*\* Full-screen

\*\*Header:\*\*  
\- Title: "Pre-Trip Check / Contrôle pré-départ / فحص ما قبل الرحلة"  
\- Subtitle: "Scan all packages before starting route"\[1\]  
\- GPS status indicator (top-left)

\*\*Content:\*\*

\*\*Progress card (top, prominent):\*\*  
\- \*\*Scanned:\*\* "8 / 12 packages" (large, 32px)  
\- Progress bar (green, animated)  
\- \*\*Remaining:\*\* "4 packages not scanned" (red text)

\*\*Expected packages list (scrollable):\*\*

\*\*Each item (package card):\*\*  
\`\`\`  
┌────────────────────────────────────────────────┐  
│ ☐ │ Order \#ORD-5678                     \[\!\]   │  
│   │ Customer: Ahmed Bennani                    │  
│   │ COD: 450 MAD                               │  
│   └─ \[Scan QR\] button                          │  
└────────────────────────────────────────────────┘  
\`\`\`

\*\*States:\*\*  
\- \*\*Not scanned (default):\*\* Checkbox empty, amber "\!" icon  
\- \*\*Scanned:\*\* Checkbox green ✓, timestamp "Scanned at 08:15"  
\- \*\*Missing:\*\* After 10 min, badge "MISSING" (red)

\*\*Actions:\*\*

\*\*FAB (bottom-right):\*\*  
\- \*\*If incomplete (\<100% scanned):\*\* "Scan Package" (opens DR-11 QR Scanner)  
\- \*\*If complete (100% scanned):\*\* "Start Route" (primary green, enabled)

\*\*Overflow menu (top-right, three dots):\*\*  
\- "Report missing package" → Opens DR-12 Missing Package Report  
\- "View route summary" → Opens DR-13 Route Summary  
\- "Contact dispatcher" → Opens phone dialer

\*\*Validation:\*\*  
\- Cannot tap "Start Route" until all packages scanned  
\- If tap attempted: Toast "You must scan all packages first. X remaining."

\*\*Offline behavior:\*\*  
\- Package list cached locally (from last sync)  
\- Scans stored locally, sync when online  
\- "Offline \- Last synced 5 min ago" banner if no connection

\*\*\*

\#\#\# DR-11: QR Scanner (Package Scan)

\*\*Purpose:\*\* Scan package QR codes to validate pre-trip.

\*\*Layout:\*\* Full-screen camera

\*\*Camera viewfinder:\*\*  
\- Live camera feed (full screen)  
\- QR code detection frame (center, 250px × 250px, white border)  
\- Instruction text (bottom): "Point camera at package QR code"  
\- Flash toggle (top-right)

\*\*On successful scan:\*\*  
1\. \*\*Haptic feedback:\*\* Short vibration  
2\. \*\*Visual feedback:\*\* Green flash animation (frame border)  
3\. \*\*Sound:\*\* Short beep  
4\. \*\*Action:\*\* Auto-validate QR against expected package list  
5\. \*\*If match:\*\* Mark package as scanned \+ return to DR-10  
6\. \*\*If no match:\*\* Error modal "Package not in your route. Contact dispatcher."

\*\*Manual entry (fallback):\*\*  
\- If QR damaged/unreadable: "Can't scan? Enter manually" link (bottom)  
\- Opens text input for order ID  
\- Requires confirmation

\*\*Multi-scan mode:\*\*  
\- After first scan, stays on scanner screen (no return to DR-10)  
\- Shows toast: "Package \#ORD-5678 scanned ✓ (8/12)"  
\- Driver can scan next package immediately  
\- Exit: Back button (top-left)

\*\*\*

\#\#\# DR-12: Missing Package Report

\*\*Purpose:\*\* Report package missing from physical inventory (prevents route start dispute).

\*\*Modal:\*\* Bottom sheet (slides up from bottom, 70% screen height)

\*\*Content:\*\*

\*\*Title:\*\* "Report Missing Package / Signaler / الإبلاغ عن طرد مفقود"

\*\*Description:\*\* "If a package is missing from your load, report it now. You will not be held responsible for packages you report before starting your route."

\*\*Select package (dropdown):\*\*  
\- List of unscanned packages  
\- Selection: "Order \#ORD-5678 \- Ahmed Bennani"

\*\*Reason (radio buttons):\*\*  
\- ○ Not loaded by warehouse  
\- ○ Loaded but now missing (suspected theft)  
\- ○ Package damaged (cannot deliver)  
\- ○ Other (specify below)

\*\*Notes (optional text area):\*\*  
\- Placeholder: "Add details if needed..."  
\- Max 200 characters

\*\*Photo evidence (optional, recommended):\*\*  
\- "Add photo" button  
\- Opens camera (DR-11 camera interface)  
\- Use case: Photo of vehicle interior showing package absent

\*\*Actions:\*\*  
\- \*\*Cancel (ghost):\*\* Close modal, return to DR-10  
\- \*\*Report missing (danger, primary):\*\* Submit report  
  \- On submit:  
    1\. Create incident report (logged in CT-62 Audit Log)  
    2\. Notify dispatcher immediately (push notification)  
    3\. Remove package from driver's route  
    4\. Update expected COD amount (subtract package value)  
    5\. Show toast: "Package reported missing. Dispatcher notified."  
    6\. Return to DR-10

\*\*\*

\#\#\# DR-13: Route Summary (Pre-Start Overview)

\*\*Purpose:\*\* View route details before starting (deliveries, COD total, estimated time).

\*\*Layout:\*\* Full-screen modal (slide up from bottom)

\*\*Header:\*\*  
\- Title: "Route Summary / Résumé / ملخص المسار"  
\- Close button (X, top-right)

\*\*Content (scrollable):\*\*

\*\*Section 1: Route Metadata\*\*

\*\*Card:\*\*  
\- \*\*Route ID:\*\* "\#R-2024-1226-03" (LTR, mono)  
\- \*\*Date:\*\* "Dec 26, 2024"  
\- \*\*Total stops:\*\* "12 deliveries"  
\- \*\*Estimated time:\*\* "4 hours 30 minutes"  
\- \*\*Total distance:\*\* "45 km"

\*\*Section 2: Cash Summary\*\*

\*\*Card:\*\*  
\- \*\*Total COD expected:\*\* "5,400.00 MAD" (32px bold, LTR)  
\- \*\*Prepaid orders:\*\* "4 orders (no COD)"  
\- \*\*Highest single COD:\*\* "850 MAD" (Order \#ORD-1234)

\*\*Section 3: Delivery Breakdown\*\*

\*\*Mini-map preview:\*\*  
\- Static map image showing route path \+ numbered pins (Google Static Maps API)  
\- Tap: Opens full map in Google Maps app

\*\*Delivery list (compact):\*\*  
\- "1. Ahmed Bennani \- Maarif (450 MAD)"  
\- "2. Fatima Zahra \- Anfa (320 MAD)"  
\- ...  
\- "12. Mohammed Alami \- Hay Hassani (0 MAD \- Prepaid)"

\*\*Actions:\*\*  
\- \*\*Start route (primary, large, bottom sticky):\*\* "Start Route / Démarrer / ابدأ المسار"  
  \- Only enabled if pre-trip validation complete (DR-10)  
  \- On tap: Generate settlement QR (DR-51 side effect) \+ Navigate to DR-20

\*\*\*

\#\#\# DR-14: Generate Settlement QR (Auto-Triggered)

\*\*Purpose:\*\* Auto-generate settlement QR code when route starts (supervisor scans this at end of shift).\[1\]

\*\*Trigger:\*\* When driver taps "Start Route" in DR-13

\*\*Behavior (background, no UI interruption):\*\*  
1\. Call backend: \`/api/drivers/{id}/generate-settlement-qr\`  
2\. Receive QR data: \`{driver\_id, route\_id, date, expected\_cash}\`  
3\. Store QR locally (SQLite) \+ sync with backend  
4\. QR visible in DR-50 End-of-Shift screen

\*\*QR Format:\*\*  
\`\`\`json  
{  
  "driver\_id": "D-1234",  
  "driver\_name": "Ahmed Bennani",  
  "route\_id": "R-2024-1226-03",  
  "date": "2024-12-26",  
  "expected\_cash": 5400.00,  
  "currency": "MAD",  
  "generated\_at": "2024-12-26T08:00:00Z"  
}  
\`\`\`

\*\*Offline capability:\*\*  
\- QR generated locally if offline (uses cached route data)  
\- Marked "OFFLINE \- PENDING SYNC"\[1\]  
\- Re-syncs when connection returns

\*\*No user interaction:\*\* This happens automatically (driver doesn't see generation process)

\*\*\*

\#\#\# DR-15: Route Started Confirmation

\*\*Purpose:\*\* Success confirmation after route start.

\*\*Modal:\*\* Center toast (3 seconds, auto-dismiss)

\*\*Content:\*\*  
\- Icon: Checkmark (green, 48px)  
\- Text: "Route started\! / Tournée commencée\! / بدأت الرحلة\!"  
\- Subtext: "12 deliveries \-  5,400 MAD COD"

\*\*After dismiss:\*\* Navigate to DR-20 Route List

\*\*\*

\#\# MODULE DR-2: NAVIGATION & DELIVERY (12 Screens)

\#\#\# DR-20: Route List (Main Screen During Route)

\*\*Purpose:\*\* Smart-sequenced delivery list (driver's primary interface during route).\[1\]

\*\*Layout:\*\* Full-screen with persistent header \+ bottom nav

\*\*Persistent Header:\*\*  
\- \*\*Cash balance widget:\*\* "💰 Holding: 2,450 MAD \[Risk: Low\]"  
  \- Updates real-time after each COD  
  \- Background: Green (low), Amber (medium), Red (high)\[1\]  
\- \*\*GPS status:\*\* Green dot (top-left)

\*\*Main Content:\*\*

\*\*Progress summary card (top, collapsible):\*\*  
\- \*\*Deliveries:\*\* "5 / 12 completed (42%)"  
\- \*\*Progress bar:\*\* Green (completed), Gray (pending), Red (failed)  
\- \*\*COD collected:\*\* "2,450 / 5,400 MAD (45%)"  
\- \*\*Estimated completion:\*\* "14:30 (3 hours remaining)"  
\- Tap to expand: Shows breakdown (delivered/failed/pending counts)

\*\*Delivery list (smart-sequenced):\*\*

\*\*Active delivery (top, highlighted, border: green, background: subtle green):\*\*  
\`\`\`  
┌────────────────────────────────────────────────┐  
│ 🔄 NEXT DELIVERY                               │  
│                                                 │  
│ \[6\] Ahmed Bennani                   \[PENDING\]  │  
│     123 Rue Mohammed V, Maarif                 │  
│     COD: 450.00 MAD                            │  
│     Distance: 2.3 km • ETA: 8 min              │  
│                                                 │  
│     \[Navigate →\] \[Call Customer\] \[View Details\]│  
└────────────────────────────────────────────────┘  
\`\`\`

\*\*Upcoming deliveries (collapsed):\*\*  
\`\`\`  
┌────────────────────────────────────────────────┐  
│ \[7\] Fatima Zahra           320 MAD  \[PENDING\]  │  
│     Anfa • 4.5 km                        \[→\]   │  
├────────────────────────────────────────────────┤  
│ \[8\] Mohammed Alami         PREPAID  \[PENDING\]  │  
│     Hay Hassani • 7.2 km                 \[→\]   │  
└────────────────────────────────────────────────┘  
\`\`\`

\*\*Completed deliveries (collapsed section, toggleable):\*\*  
\- "View completed (5)" accordion  
\- When expanded: Shows list with timestamps \+ status pills

\*\*Failed deliveries (if any, red section):\*\*  
\- Shows failed deliveries with reason badges  
\- "Customer not home", "Address incorrect", etc.

\*\*Actions:\*\*

\*\*Active delivery actions:\*\*  
1\. \*\*Navigate button (primary, large):\*\* Opens DR-21 Navigation  
2\. \*\*Call customer button (secondary):\*\* Opens masked phone dialer  
3\. \*\*View details button (ghost):\*\* Expands to DR-22 Delivery Details

\*\*FAB (bottom-right):\*\*  
\- \*\*If at delivery location (GPS within 50m):\*\* "Start Delivery" → Navigate to DR-30  
\- \*\*If not at location:\*\* "Navigate to Next" → Opens DR-21

\*\*List interactions:\*\*  
\- \*\*Tap collapsed delivery:\*\* Expand to show full details  
\- \*\*Long-press delivery:\*\* Quick actions menu (navigate, call, skip)  
\- \*\*Swipe right on delivery:\*\* Quick navigate action

\*\*Empty state (if all deliveries complete):\*\*  
\- Icon: Checkmark shield (80px, green)  
\- Title: "All deliveries complete\!"  
\- Text: "Return to depot to complete settlement."  
\- CTA: "Return to Depot" → Navigate to DR-50

\*\*\*

\#\#\# DR-21: Navigation (Embedded Map)

\*\*Purpose:\*\* One-tap navigation to customer location (Google Maps/Waze integration).\[1\]

\*\*Trigger:\*\* Tap "Navigate" in DR-20

\*\*Behavior:\*\*  
1\. \*\*Check installed apps:\*\* Google Maps, Waze (iOS/Android)  
2\. \*\*If multiple apps:\*\* Show picker modal "Open in: Google Maps / Waze"  
3\. \*\*Launch selected app\*\* with deep link:  
   \- Google Maps: \`https://www.google.com/maps/dir/?api=1\&destination=33.5731,-7.6114\`  
   \- Waze: \`https://waze.com/ul?ll=33.5731,-7.6114\&navigate=yes\`

\*\*In-app fallback (if no nav apps installed):\*\*  
\- Embedded Google Maps iframe  
\- Basic turn-by-turn (v2 feature)  
\- For v1: Show error "Please install Google Maps or Waze"

\*\*Masked phone calling:\*\*  
\- Customer phone number hidden (security)\[1\]  
\- Call via masked proxy number (backend routes call)  
\- Driver sees: "+212 5XX XXX XXX (Customer)"  
\- Customer sees: 3PL's central number (not driver's personal number)

\*\*Background tracking:\*\*  
\- GPS continues tracking while driver in external nav app  
\- Returns to Wazn app when navigation complete (driver manually returns)

\*\*\*

\#\#\# DR-22: Delivery Details (Expanded View)

\*\*Purpose:\*\* View full delivery information before attempting.

\*\*Layout:\*\* Full-screen modal (slide up from DR-20)

\*\*Header:\*\*  
\- \*\*Title:\*\* "Delivery Details / Détails / تفاصيل"  
\- \*\*Close button:\*\* X (top-right)

\*\*Content (scrollable):\*\*

\*\*Section 1: Customer Information\*\*

\*\*Card:\*\*  
\- \*\*Name:\*\* "Ahmed Bennani" (20px bold)  
\- \*\*Phone:\*\* "+212 6XX XXX XXX" (masked, LTR)  
  \- Call button (inline): Phone icon  
\- \*\*Alternate phone:\*\* (if available)

\*\*Section 2: Delivery Address\*\*

\*\*Card:\*\*  
\- \*\*Address line 1:\*\* "123 Rue Mohammed V"  
\- \*\*Address line 2:\*\* "Apartment 4, Building C"  
\- \*\*Neighborhood:\*\* "Maarif, Casablanca"  
\- \*\*GPS coordinates:\*\* "33.5731°N, \-7.6114°W" (LTR, small, muted)  
\- \*\*Instructions (if any):\*\* "Behind the pharmacy. Ring doorbell twice."  
  \- Icon: Info circle (blue)  
  \- Background: Subtle blue

\*\*Map preview:\*\*  
\- Static map thumbnail (320px × 200px)  
\- Shows pin at customer location  
\- Tap: Opens full navigation (DR-21)

\*\*Section 3: Package Information\*\*

\*\*Card:\*\*  
\- \*\*Order ID:\*\* "\#ORD-5678" (LTR, mono)  
\- \*\*Package type:\*\* "Standard parcel"  
\- \*\*Weight:\*\* "2.5 kg"  
\- \*\*Dimensions:\*\* "30 × 20 × 15 cm"  
\- \*\*Fragile:\*\* ⚠️ "Handle with care" (if flagged)

\*\*Section 4: Payment Information\*\*

\*\*Card:\*\*  
\- \*\*Payment type:\*\* "Cash on Delivery (COD)" OR "Prepaid"  
\- \*\*Amount due:\*\* "450.00 MAD" (32px bold, LTR)  
  \- If prepaid: "0.00 MAD (Prepaid)" (green text)  
\- \*\*Customer may provide:\*\* "500 MAD note"  
  \- \*\*Change required:\*\* "50 MAD" (auto-calculated)

\*\*Special instructions (if high-value):\*\*  
\- \*\*OTP Required:\*\* "This is a high-value COD (\>1000 MAD). Customer must provide OTP code."\[1\]  
\- Icon: Shield lock (red)

\*\*Section 5: Delivery Window\*\*

\*\*Card:\*\*  
\- \*\*Expected delivery:\*\* "Dec 26, 2024 between 10:00 \- 12:00"  
\- \*\*Current time:\*\* "10:45" (green if within window, red if late)

\*\*Actions (sticky bottom bar):\*\*  
\- \*\*Navigate (primary, large):\*\* Opens DR-21  
\- \*\*Call customer (secondary):\*\* Opens masked dialer  
\- \*\*Start delivery (primary, large, if at location):\*\* Opens DR-30

\*\*\*

\#\#\# DR-23: Arrival Confirmation (Auto-Detected)

\*\*Purpose:\*\* Auto-notify when driver arrives at delivery location (GPS geofence).

\*\*Trigger:\*\* GPS detects driver within 50 meters of customer location

\*\*Modal:\*\* Bottom toast (persistent until dismissed)

\*\*Content:\*\*  
\- Icon: GPS pin (green, 24px)  
\- Text: "You've arrived at delivery location"  
\- Subtext: "Ahmed Bennani \-  450 MAD COD"  
\- \*\*Accuracy:\*\* "GPS accuracy: ±5 meters" (green if \<10m, amber if 10-50m)

\*\*Actions:\*\*  
\- \*\*Start delivery (primary):\*\* Opens DR-30 Delivery Attempt  
\- \*\*Not here yet (ghost):\*\* Dismiss toast (keeps tracking)

\*\*False positive handling:\*\*  
\- If driver dismisses "Not here yet" 3 times: Ask "Is the GPS location incorrect?"  
  \- If yes: Opens DR-24 Report GPS Issue

\*\*\*

\#\#\# DR-24: Report GPS Issue (Customer Location Incorrect)

\*\*Purpose:\*\* Report incorrect customer GPS coordinates (address problem common in MENA).\[1\]

\*\*Modal:\*\* Bottom sheet (70% screen)

\*\*Content:\*\*

\*\*Title:\*\* "Report Location Issue / Signaler / الإبلاغ"

\*\*Description:\*\* "If the GPS location is incorrect, report it. We'll update it for future deliveries."

\*\*Issue type (radio buttons):\*\*  
\- ○ GPS pin far from actual address (\>100m)  
\- ○ Address doesn't exist  
\- ○ Address ambiguous (multiple buildings match)  
\- ○ Customer provided wrong address

\*\*Correct location (optional):\*\*  
\- \*\*Button:\*\* "Mark correct location on map"  
\- Opens map picker: Driver drops pin at actual location  
\- Shows distance from original: "340 meters from original GPS"

\*\*Photo evidence (optional):\*\*  
\- "Add photo of building/street" button  
\- Helps dispatcher update address

\*\*Notes:\*\*  
\- Text area (max 200 chars)  
\- Placeholder: "E.g., 'Behind blue pharmacy, not green one'"

\*\*Actions:\*\*  
\- \*\*Cancel (ghost):\*\* Close modal  
\- \*\*Report issue (primary):\*\* Submit report  
  \- Creates incident in CT-62 Audit Log  
  \- Notifies dispatcher  
  \- Updates customer address (if correct location provided)  
  \- Toast: "Location issue reported. Dispatcher will contact you."

\*\*\*

\#\#\# DR-30: Delivery Attempt (Main Delivery Screen)

\*\*Purpose:\*\* Execute delivery with multi-factor proof capture.\[1\]

\*\*Layout:\*\* Full-screen stepper (progress indicator top)

\*\*Progress stepper (4 steps):\*\*  
\`\`\`  
1\. Verify → 2\. Capture → 3\. Payment → 4\. Complete  
   ●─────────○──────────○──────────○  
\`\`\`

\*\*Step progression:\*\*  
1\. \*\*Verify:\*\* Confirm customer identity  
2\. \*\*Capture:\*\* GPS \+ Photo \+ Signature  
3\. \*\*Payment:\*\* COD collection (if applicable)  
4\. \*\*Complete:\*\* Final submission

\*\*\*

\#\#\# DR-31: Step 1 \- Verify Customer

\*\*Purpose:\*\* Confirm customer identity (optional step, recommended for high-value).

\*\*Content:\*\*

\*\*Title:\*\* "Verify Customer / Vérifier / تحقق من العميل"

\*\*Customer info card:\*\*  
\- \*\*Name:\*\* "Ahmed Bennani" (20px bold)  
\- \*\*Order ID:\*\* "\#ORD-5678"  
\- \*\*Amount due:\*\* "450 MAD"

\*\*Verification method (optional, select one):\*\*

\*\*Option 1: Customer OTP (high-value only, \>1000 MAD):\*\*  
\- \*\*6-digit input boxes\*\* (large, 56px each)  
\- \*\*Instruction:\*\* "Ask customer for OTP code sent to their phone"  
\- \*\*Timer:\*\* "Code expires in: 02:00"  
\- \*\*On correct OTP:\*\* Proceed to Step 2  
\- \*\*On incorrect:\*\* "Invalid OTP. Try again (2 attempts remaining)"

\*\*Option 2: Photo ID (optional, v2):\*\*  
\- "Scan customer ID" button  
\- OCR verification (future feature)

\*\*Option 3: Skip verification (default):\*\*  
\- "Skip verification" link  
\- Proceeds to Step 2 immediately

\*\*Actions:\*\*  
\- \*\*Next (primary, bottom):\*\* Proceed to DR-32 (if verification passed or skipped)  
\- \*\*Cancel delivery (ghost, top-right):\*\* Opens DR-33 Failed Delivery

\*\*\*

\#\#\# DR-32: Step 2 \- Capture Proof (GPS \+ Photo \+ Signature)

\*\*Purpose:\*\* Capture multi-factor proof of delivery.\[1\]

\*\*Layout:\*\* Full-screen with checklist

\*\*Progress indicator:\*\* "Step 2 of 4: Capture Proof"

\*\*Proof checklist (3 required):\*\*

\*\*1. GPS Verification ✓ (auto-captured)\*\*  
\`\`\`  
┌────────────────────────────────────────────────┐  
│ ✓ GPS Location Verified                       │  
│   Lat: 33.5731°N, Long: \-7.6114°W             │  
│   Accuracy: ±5 meters                          │  
│   Timestamp: 10:45:32                          │  
└────────────────────────────────────────────────┘  
\`\`\`  
\- \*\*Auto-captured when driver arrived\*\* (DR-23)  
\- \*\*Green checkmark\*\* if accuracy \<10m  
\- \*\*Warning\*\* if accuracy 10-50m: "GPS accuracy low. Move to open area."  
\- \*\*Error\*\* if accuracy \>50m: "GPS too inaccurate. Cannot complete delivery."

\*\*2. Photo of Delivery (required)\*\*  
\`\`\`  
┌────────────────────────────────────────────────┐  
│ ☐ Photo of Package                            │  
│   \[Take Photo\] button                          │  
│   └─ Guidelines: Photo must show package \+    │  
│       customer OR package at doorstep          │  
└────────────────────────────────────────────────┘  
\`\`\`  
\- \*\*Tap "Take Photo":\*\* Opens DR-11 Camera (full-screen)  
\- \*\*After capture:\*\* Shows thumbnail preview  
\- \*\*Actions:\*\* Retake / Confirm  
\- \*\*Validation:\*\* Min resolution 1280×720, max size 2MB, auto-compress

\*\*3. Customer Signature (required) OR Photo at Door (if customer absent)\*\*  
\`\`\`  
┌────────────────────────────────────────────────┐  
│ ☐ Customer Signature                           │  
│   \[Capture Signature\] button                   │  
│   OR                                            │  
│   \[Leave at door (photo)\] button (if prepaid)  │  
└────────────────────────────────────────────────┘  
\`\`\`

\*\*If "Capture Signature":\*\*  
\- Opens DR-32A Signature Pad (full-screen canvas)  
\- Customer signs on phone screen  
\- Driver verifies: "Is this your signature?"  
\- On confirm: Signature stored as vector \+ PNG

\*\*If "Leave at door" (prepaid only):\*\*  
\- Opens camera: "Take photo of package at doorstep"  
\- Use case: Contactless delivery (COVID-era feature, now standard)  
\- Requires note: "Left at: Front door / Back door / Mailbox / Other"

\*\*Actions:\*\*  
\- \*\*Next (primary, bottom):\*\* Enabled only when all 3 proofs captured  
\- \*\*Cancel delivery (ghost, top):\*\* Opens DR-33 Failed Delivery

\*\*\*

\#\#\# DR-32A: Signature Pad (Embedded)

\*\*Purpose:\*\* Capture customer digital signature.\[1\]

\*\*Layout:\*\* Full-screen white canvas

\*\*Header:\*\*  
\- \*\*Title:\*\* "Customer Signature / Signature / التوقيع"  
\- \*\*Instruction:\*\* "Please sign below / Veuillez signer / يرجى التوقيع"  
\- \*\*Customer name:\*\* "Ahmed Bennani" (read-only, top)

\*\*Signature canvas:\*\*  
\- Full screen minus header/footer (max drawing area)  
\- Background: White  
\- Stroke: Black (2px width)  
\- Smooth bezier curves (responsive to touch speed)

\*\*Footer actions:\*\*  
\- \*\*Clear (ghost, left):\*\* Erases signature, resets canvas  
\- \*\*Cancel (ghost, center):\*\* Returns to DR-32 without saving  
\- \*\*Confirm (primary, right):\*\* Saves signature \+ returns to DR-32  
  \- Disabled until ≥5 stroke points captured (prevents accidental single-tap signatures)  
  \- Haptic feedback on confirm

\*\*Validation:\*\*  
\- \*\*Min signature complexity:\*\* ≥10 coordinate points (prevents "X" marks)  
\- \*\*If too simple:\*\* Warning modal "Signature too simple. Please sign your full name."

\*\*Export format:\*\*  
\- \*\*Vector:\*\* SVG path (scalable)  
\- \*\*Raster:\*\* PNG (300 DPI, transparent background, max 500KB)  
\- \*\*Metadata:\*\* Timestamp, GPS coordinates, customer name

\*\*Offline capability:\*\* Signature captured locally, syncs with delivery record when online\[1\]

\*\*\*

\#\#\# DR-33: Failed Delivery (Alternative Outcome)

\*\*Purpose:\*\* Record failed delivery attempt with reason \+ proof.\[1\]

\*\*Trigger:\*\*   
\- Driver taps "Cancel delivery" in DR-30/DR-31/DR-32  
\- OR customer refuses delivery  
\- OR address incorrect

\*\*Layout:\*\* Full-screen modal

\*\*Progress indicator:\*\* "Record Failed Delivery"

\*\*Content:\*\*

\*\*Title:\*\* "Failed Delivery / Livraison échouée / فشل التسليم"

\*\*Subtitle:\*\* "Select reason and provide proof of attempt"\[1\]

\*\*Failure reason (radio buttons, single select):\*\*  
\- ○ Customer not home / No answer  
\- ○ Customer refused delivery  
\- ○ Address incorrect / Cannot locate  
\- ○ Customer requested reschedule  
\- ○ Unsafe delivery area (security concern)  
\- ○ Package damaged during transport  
\- ○ Other (specify below)

\*\*Notes (required, min 10 characters):\*\*  
\- Text area: "Describe what happened..."  
\- Placeholder: "E.g., 'Knocked 3 times, called twice, no answer. Neighbor says customer at work until 18:00'"  
\- Character counter: "45 / 500"

\*\*Photo proof (required):\*\*\[1\]  
\- \*\*Button:\*\* "Take Photo of Building/Door"  
\- \*\*Purpose:\*\* Proves driver actually visited location  
\- \*\*Guidance:\*\* "Photo must show building number, door, or street sign"  
\- \*\*On capture:\*\* Thumbnail preview with retake option  
\- \*\*GPS auto-embedded in photo metadata\*\*

\*\*Reschedule options (if reason \= "Customer requested reschedule"):\*\*  
\- \*\*Date picker:\*\* Tomorrow / Day after / Let dispatcher decide  
\- \*\*Time window:\*\* Morning (9-12) / Afternoon (14-17) / Evening (17-20)

\*\*Actions:\*\*  
\- \*\*Cancel (ghost, top):\*\* "Return to delivery" → Back to DR-32  
\- \*\*Submit failed delivery (danger, primary):\*\*   
  \- Validation: Reason \+ notes \+ photo required  
  \- On submit:  
    1\. Mark delivery as FAILED (status)  
    2\. Store GPS timestamp (proves attempt)\[1\]  
    3\. Upload photo \+ notes to backend  
    4\. Update route progress (failed count \+1)  
    5\. Adjust expected COD (subtract failed delivery amount)  
    6\. Notify dispatcher (push notification)  
    7\. Return to DR-20 Route List

\*\*Important note (amber banner, top):\*\*  
"⚠️ Failed deliveries affect your performance rating. Always attempt delivery before marking as failed."\[1\]

\*\*\*

\#\#\# DR-34: Step 3 \- COD Payment (Cash Collection)

\*\*Purpose:\*\* Collect COD payment with built-in change calculator.\[1\]

\*\*Layout:\*\* Full-screen

\*\*Progress indicator:\*\* "Step 3 of 4: Payment"

\*\*Header:\*\*  
\- \*\*Customer:\*\* "Ahmed Bennani"  
\- \*\*Amount due:\*\* "450.00 MAD" (48px bold, LTR, green)

\*\*Payment type (auto-detected from order):\*\*

\*\*\*

\*\*If PREPAID (no COD):\*\*  
\- \*\*Icon:\*\* Checkmark (green, 80px)  
\- \*\*Text:\*\* "This order is prepaid. No payment required."  
\- \*\*Action:\*\* "Next" button (enabled immediately) → Skip to DR-35

\*\*\*

\*\*If COD (cash on delivery):\*\*

\*\*Section 1: Amount Customer Provides\*\*

\*\*Input:\*\* Large number pad calculator  
\- \*\*Display (top, 64px):\*\* Customer amount entered "500.00 MAD"  
\- \*\*Number pad (3×4 grid, large buttons 80px each):\*\*  
  \- 1-9, 0, Clear (C), Decimal (.)  
\- \*\*Quick amount buttons (above number pad):\*\*  
  \- Common bills:       
  \- Tap to add to total (e.g., tap  twice \+  \= 500\)

\*\*Section 2: Change Calculation (auto-calculated):\*\*

\*\*Change card (prominent, background: success-subtle):\*\*  
\`\`\`  
┌────────────────────────────────────────────────┐  
│ CHANGE TO RETURN / MONNAIE / الباقي           │  
│                                                 │  
│          50.00 MAD                             │  
│          (large, 56px, bold)                   │  
│                                                 │  
│ Breakdown suggestion (optional):               │  
│   1 × 50 MAD note                              │  
│                                                 │  
└────────────────────────────────────────────────┘  
\`\`\`

\*\*Validation:\*\*  
\- \*\*If customer amount \< amount due:\*\* Error banner "Customer amount insufficient. Missing: X MAD"  
\- \*\*If customer amount \= amount due:\*\* "Exact change ✓" (green text)  
\- \*\*If customer amount \> amount due:\*\* Auto-calculate change

\*\*Section 3: Confirmation\*\*

\*\*Checkbox (required):\*\*  
\- ☐ "I confirm I collected 500 MAD and returned 50 MAD change to customer"  
\- Must check to enable "Complete Payment"

\*\*Actions:\*\*  
\- \*\*Back (ghost):\*\* Return to DR-32 (signature step)  
\- \*\*Complete Payment (primary, large):\*\*   
  \- Disabled until checkbox confirmed  
  \- On tap:  
    1\. Update driver's cash balance: \+450 MAD\[1\]  
    2\. Store payment record (amount received, change given)  
    3\. Update cash balance widget (persistent header)  
    4\. Proceed to DR-35 Delivery Complete

\*\*Offline capability:\*\* Payment recorded locally, syncs when online\[1\]

\*\*\*

\#\#\# DR-35: Step 4 \- Delivery Complete (Success Confirmation)

\*\*Purpose:\*\* Final confirmation \+ package status update.

\*\*Layout:\*\* Full-screen success state

\*\*Progress indicator:\*\* "Step 4 of 4: Complete"

\*\*Content:\*\*

\*\*Icon:\*\* Large checkmark in circle (120px, green, animated scale-in)

\*\*Title:\*\* "Delivery Complete\! / Livraison terminée\! / اكتمل التسليم\!"

\*\*Summary card:\*\*  
\`\`\`  
┌────────────────────────────────────────────────┐  
│ Order \#ORD-5678                                │  
│ Customer: Ahmed Bennani                        │  
│ COD Collected: 450.00 MAD ✓                    │  
│ Photo captured ✓                               │  
│ Signature captured ✓                           │  
│ GPS verified ✓                                 │  
│                                                 │  
│ Completed at: 10:47 AM                         │  
└────────────────────────────────────────────────┘  
\`\`\`

\*\*Updated cash balance (prominent):\*\*  
\- \*\*Card (background: success-subtle, border: green):\*\*  
  \- Icon: Wallet (32px)  
  \- Text: "Your cash balance: \*\*2,900.00 MAD\*\* (+450 MAD)"\[1\]  
  \- Subtext: "7 more deliveries remaining"

\*\*Auto-dismiss countdown:\*\*  
\- "Returning to route in 5 seconds..."  
\- Progress ring (circular countdown)

\*\*Actions:\*\*  
\- \*\*Next delivery (primary, large):\*\* Immediately return to DR-20  
\- \*\*View receipt (ghost):\*\* Opens DR-36 Delivery Receipt (optional)

\*\*On auto-dismiss (after 5 seconds):\*\*  
\- Return to DR-20 Route List  
\- Next delivery auto-highlighted

\*\*Background sync:\*\*  
\- Upload delivery proof (GPS \+ photo \+ signature) to backend  
\- Update Control Tower CT-30 Live Ops (driver status, cash balance)  
\- If offline: Queue for sync\[1\]

\*\*\*

\#\#\# DR-36: Delivery Receipt (Driver Copy)

\*\*Purpose:\*\* View/share delivery receipt (driver's record copy).

\*\*Trigger:\*\* Tap "View receipt" in DR-35

\*\*Layout:\*\* Full-screen scrollable document

\*\*Header:\*\*  
\- \*\*Title:\*\* "Delivery Receipt / Reçu / إيصال"  
\- \*\*Share button (top-right):\*\* Share icon → Share as PDF/image

\*\*Receipt content:\*\*

\*\*Section 1: Header\*\*  
\- \*\*3PL Logo\*\* (centered, 60px height)  
\- \*\*3PL Name:\*\* "LogisFast Maroc SARL"  
\- \*\*Receipt ID:\*\* "\#DLV-2024-1226-0045" (unique, LTR, mono)  
\- \*\*Date/Time:\*\* "Dec 26, 2024 at 10:47 AM"

\*\*Section 2: Order Details\*\*  
\- \*\*Order ID:\*\* "\#ORD-5678"  
\- \*\*Customer:\*\* "Ahmed Bennani"  
\- \*\*Delivery Address:\*\* "123 Rue Mohammed V, Maarif, Casablanca"  
\- \*\*Package Description:\*\* "Standard parcel (2.5 kg)"

\*\*Section 3: Payment\*\*  
\- \*\*Amount Due:\*\* "450.00 MAD"  
\- \*\*Amount Received:\*\* "500.00 MAD"  
\- \*\*Change Returned:\*\* "50.00 MAD"  
\- \*\*Payment Type:\*\* "Cash on Delivery (COD)"

\*\*Section 4: Proof of Delivery\*\*  
\- \*\*GPS Location:\*\* "33.5731°N, \-7.6114°W (Accuracy: ±5m)"  
\- \*\*Delivery Time:\*\* "10:47:32 AM"  
\- \*\*Photo:\*\* Thumbnail (tap to view full size)  
\- \*\*Signature:\*\* Customer signature image (200px × 100px)

\*\*Section 5: Verification\*\*  
\- \*\*Driver:\*\* "Ahmed Bennani (\#D-1234)"  
\- \*\*Driver Signature:\*\* Digital signature (auto-applied from biometric auth)  
\- \*\*Verification:\*\* "✓ Verified by biometric authentication"\[1\]

\*\*Footer:\*\*  
\- \*\*"Powered by Wazn"\*\* (mandatory footer)\[1\]

\*\*Actions:\*\*  
\- \*\*Close (ghost, top-left):\*\* Return to DR-20  
\- \*\*Share receipt (secondary):\*\* Share via WhatsApp/Email/SMS  
\- \*\*Print (v2):\*\* Bluetooth printer support

\*\*\*

\#\#\# DR-37: Batch Delivery Mode (Multiple Packages Same Location)

\*\*Purpose:\*\* Optimize flow when delivering multiple packages to same customer/address.

\*\*Trigger:\*\* System detects ≥2 packages for same address in route

\*\*Modal (appears before DR-30):\*\*  
\- \*\*Title:\*\* "Multiple Packages Detected"  
\- \*\*Text:\*\* "You have 3 packages for Ahmed Bennani at this location. Deliver all at once?"  
\- \*\*Package list:\*\*  
  \- \#ORD-5678 (450 MAD COD)  
  \- \#ORD-5679 (320 MAD COD)  
  \- \#ORD-5680 (Prepaid)  
\- \*\*Total COD:\*\* "770 MAD"

\*\*Actions:\*\*  
\- \*\*Deliver all together (primary):\*\* Proceeds with batch delivery  
  \- Single POD capture (GPS \+ photo \+ signature) applied to all 3  
  \- Single payment collection (770 MAD total)  
  \- Saves time (no repeat steps)  
\- \*\*Deliver separately (ghost):\*\* Normal flow (separate POD per package)

\*\*Batch delivery flow (if accepted):\*\*  
\- DR-30 modified: Shows "Delivering 3 packages" header  
\- DR-32 Photo: "Take photo showing all 3 packages"  
\- DR-34 Payment: Combined COD total (770 MAD)  
\- DR-35 Success: "3 deliveries completed\!"

\*\*\*

\#\# MODULE DR-4: CASH MANAGEMENT (6 Screens)

\#\#\# DR-40: Cash Ledger (Running Balance)

\*\*Purpose:\*\* View detailed cash breakdown (live balance, collected COD, change given).\[1\]

\*\*Trigger:\*\* Tap cash balance widget (persistent header)

\*\*Layout:\*\* Full-screen modal (slide up from bottom)

\*\*Header:\*\*  
\- \*\*Title:\*\* "Cash Ledger / Journal de caisse / دفتر النقدية"  
\- \*\*Close button:\*\* X (top-right)

\*\*Content:\*\*

\*\*Section 1: Current Balance (Hero)\*\*

\*\*Card (large, background: gradient green-subtle):\*\*  
\`\`\`  
┌────────────────────────────────────────────────┐  
│ 💰 YOU ARE HOLDING                             │  
│                                                 │  
│      2,900.00 MAD                              │  
│      (64px bold, LTR)                          │  
│                                                 │  
│ Risk Level: Medium                             │  
│ (2000-5000 MAD range)                          │  
└────────────────────────────────────────────────┘  
\`\`\`

\*\*Risk indicator:\*\*  
\- \*\*Low (\<2000 MAD):\*\* Green background\[1\]  
\- \*\*Medium (2000-5000):\*\* Amber background  
\- \*\*High (\>5000 MAD):\*\* Red background \+ warning "High cash load. Complete settlement soon."

\*\*Section 2: Today's Summary\*\*

\*\*Stats grid (3 columns):\*\*

1\. \*\*COD Collected:\*\*  
   \- Value: "3,200.00 MAD" (24px, LTR)  
   \- Subtext: "From 7 deliveries"

2\. \*\*Change Given:\*\*  
   \- Value: "300.00 MAD" (24px, LTR)  
   \- Subtext: "7 transactions"

3\. \*\*Net Cash:\*\*  
   \- Value: "2,900.00 MAD" (24px, bold)  
   \- Formula: Collected \- Change given

\*\*Section 3: Transaction History (Today)\*\*

\*\*Scrollable list (reverse chronological):\*\*

\*\*Each transaction:\*\*  
\`\`\`  
┌────────────────────────────────────────────────┐  
│ 10:47 AM │ Order \#ORD-5678              \[+\]   │  
│           Ahmed Bennani                        │  
│           Collected: 500 MAD                   │  
│           Change: \-50 MAD                      │  
│           Net: \+450 MAD                        │  
│           Balance after: 2,900 MAD             │  
└────────────────────────────────────────────────┘  
\`\`\`

\*\*Transaction types:\*\*  
\- \*\*COD Collected (green \[+\]):\*\* Shows customer, amount, change  
\- \*\*Failed Delivery (gray \[-\]):\*\* Shows reason, no cash impact  
\- \*\*Adjustment (v2):\*\* Manual corrections (rare, requires manager approval)

\*\*Filter (top):\*\*  
\- Chips: "All" / "COD Only" / "Failed"  
\- Date picker: "Today" (default) / "Yesterday" / "Last 7 days"

\*\*Section 4: Expected End-of-Shift\*\*

\*\*Card (background: info-subtle):\*\*  
\- \*\*Icon:\*\* Info circle  
\- \*\*Text:\*\* "By end of shift, you should have:"  
\- \*\*Expected total:\*\* "5,400.00 MAD" (from pre-trip route summary)  
\- \*\*Current:\*\* "2,900.00 MAD"  
\- \*\*Remaining:\*\* "2,500.00 MAD" (from 5 pending deliveries)

\*\*Actions:\*\*  
\- \*\*Close (ghost, bottom):\*\* Return to previous screen  
\- \*\*Export (v2, secondary):\*\* Export ledger as PDF

\*\*Offline behavior:\*\*  
\- All transactions cached locally\[1\]  
\- "Last synced: 5 min ago" indicator (top)  
\- Sync icon (animated) if sync in progress

\*\*\*

\#\#\# DR-41: Denomination Breakdown (Visual Cash Counter)

\*\*Purpose:\*\* Help driver track physical cash (notes vs coins) for settlement prep.

\*\*Trigger:\*\* Tap "View breakdown" in DR-40

\*\*Layout:\*\* Full-screen

\*\*Header:\*\*  
\- \*\*Title:\*\* "Cash Breakdown / Répartition / تفصيل النقود"  
\- \*\*Total balance:\*\* "2,900.00 MAD" (32px, top-right)

\*\*Content:\*\*

\*\*Notes section:\*\*

\*\*Each denomination (card, horizontal layout):\*\*  
\`\`\`  
┌────────────────────────────────────────────────┐  
│ \[200 MAD\]  │  Quantity: 10  │  Total: 2,000  │  
│            │  \[- • • • • \+\] │                 │  
└────────────────────────────────────────────────┘  
\`\`\`

\*\*Denominations (Morocco MAD):\*\*\[1\]  
\- \*\*Notes:\*\* 200, 100, 50, 20, 10 MAD  
\- \*\*Coins:\*\* 5, 2, 1, 0.5, 0.2, 0.1 MAD

\*\*Each row:\*\*  
\- \*\*Denomination label:\*\* Large (24px), with color-coded badge (200 \= blue, 100 \= green, etc.)  
\- \*\*Quantity stepper:\*\* \+/- buttons (44px touch targets)  
\- \*\*Total value:\*\* Auto-calculated (quantity × denomination)

\*\*Coins section (collapsible):\*\*  
\- "Show coins" accordion (collapsed by default)  
\- When expanded: Same stepper interface for coins

\*\*Auto-calculated total (sticky footer):\*\*  
\`\`\`  
┌────────────────────────────────────────────────┐  
│ Total Counted: 2,850.00 MAD                    │  
│ Expected: 2,900.00 MAD                          │  
│ Variance: \-50.00 MAD                            │  
└────────────────────────────────────────────────┘  
\`\`\`

\*\*Variance indicator:\*\*  
\- \*\*Green (exact match):\*\* "✓ Exact match\!"  
\- \*\*Amber (±10 MAD):\*\* "Minor variance. Recount recommended."  
\- \*\*Red (\>10 MAD):\*\* "Significant variance. Recount required before settlement."\[1\]

\*\*Purpose note (info banner, top):\*\*  
"💡 Use this before settlement to ensure you have correct change and note breakdown for supervisor."

\*\*Actions:\*\*  
\- \*\*Reset count (ghost):\*\* Clear all quantities to 0  
\- \*\*Save breakdown (secondary):\*\* Cache locally (used during settlement DR-51)  
\- \*\*Back (ghost, top-left):\*\* Return to DR-40

\*\*Offline:\*\* Fully offline-capable (no sync needed)\[1\]

\*\*\*

\#\#\# DR-42: Change Calculator (Standalone Tool)

\*\*Purpose:\*\* Quick change calculator for on-the-fly COD payments (accessible anytime).

\*\*Trigger:\*\*   
\- Bottom nav → Cash tab → "Calculator" button  
\- OR during DR-34 Payment step

\*\*Layout:\*\* Full-screen calculator interface

\*\*Header:\*\*  
\- \*\*Title:\*\* "Change Calculator / Calculateur / حاسبة الباقي"

\*\*Calculator Interface:\*\*

\*\*Input 1: Amount Due\*\*  
\- Label: "Amount due / Montant dû / المبلغ المستحق"  
\- Input: Large (48px) with number pad  
\- Example: "450.00 MAD"

\*\*Input 2: Customer Provides\*\*  
\- Label: "Customer pays / Client paie / يدفع العميل"  
\- Input: Large (48px) with number pad  
\- Example: "500.00 MAD"

\*\*Result (auto-calculated):\*\*  
\`\`\`  
┌────────────────────────────────────────────────┐  
│ CHANGE / MONNAIE / الباقي                      │  
│                                                 │  
│          50.00 MAD                             │  
│          (80px bold, green)                    │  
│                                                 │  
│ Suggested breakdown:                           │  
│   1 × 50 MAD note                              │  
│   OR                                            │  
│   2 × 20 MAD \+ 1 × 10 MAD                      │  
└────────────────────────────────────────────────┘  
\`\`\`

\*\*Number pad (shared, bottom):\*\*  
\- 3×4 grid: 1-9, 0, C (clear), . (decimal)  
\- Large buttons (80px each)  
\- Haptic feedback on tap

\*\*Quick amount buttons (above number pad):\*\*  
\- Common bills:        
\- Tap to set amount

\*\*Actions:\*\*  
\- \*\*Clear all (ghost, top-right):\*\* Reset both inputs  
\- \*\*Done (primary, bottom):\*\* Return to previous screen

\*\*Standalone usage:\*\*  
\- Available even when no active delivery (driver can practice)  
\- Useful for training new drivers

\*\*\*

\#\#\# DR-43: Cash Alerts (Low/High Balance Warnings)

\*\*Purpose:\*\* Proactive notifications for cash management issues.

\*\*Trigger:\*\* Automatic based on thresholds

\*\*Alert Types:\*\*

\*\*1. High Cash Balance Alert (\>5000 MAD):\*\*  
\- \*\*Modal (amber, cannot dismiss easily):\*\*  
  \- Icon: Warning triangle  
  \- Title: "High Cash Alert / Alerte / تنبيه نقدي"  
  \- Text: "You are holding 6,200 MAD in cash. This is a high-risk amount. Complete remaining deliveries and return to depot for settlement as soon as possible."\[1\]  
  \- \*\*Actions:\*\*  
    \- "I understand" (primary) → Dismisses modal  
    \- "View remaining deliveries" → Opens DR-20

\*\*2. Insufficient Change Alert:\*\*  
\- \*\*Toast (amber, auto-dismiss 5s):\*\*  
  \- Text: "Warning: You may not have enough change for next delivery (needs 150 MAD change for 500 MAD note)"  
  \- \*\*Action:\*\* "Check cash breakdown" → Opens DR-41

\*\*3. End-of-Shift Variance Alert:\*\*  
\- \*\*Modal (red, at end of route before DR-50):\*\*  
  \- Title: "Cash Variance Detected"  
  \- Text: "Your counted cash (5,350 MAD) doesn't match expected (5,400 MAD). Variance: \-50 MAD."\[1\]  
  \- \*\*Recommended action:\*\* "Recount your cash before settlement"  
  \- \*\*Actions:\*\*  
    \- "Recount now" → Opens DR-41 Denomination Breakdown  
    \- "Continue to settlement" → Proceeds to DR-50 (variance will be flagged)

\*\*4. GPS Off During High-Value Cash:\*\*  
\- \*\*Persistent notification (red bar, top):\*\*  
  \- Text: "⚠️ GPS off while holding 5,200 MAD. Turn on location services immediately."  
  \- Cannot dismiss until GPS restored  
  \- Triggers alert in Control Tower CT-32\[1\]

\*\*\*

\#\#\# DR-44: COD Payment Methods (v2 \- Digital Payments)

\*\*Purpose:\*\* Support non-cash COD (mobile money, card terminals).

\*\*Scope:\*\* v2 feature (v1 \= cash only)

\*\*Payment options (during DR-34):\*\*  
\- \*\*Cash (default, v1)\*\*  
\- \*\*Mobile Money (v2):\*\* Integration with M-Pesa, Orange Money (East Africa)  
\- \*\*Card Terminal (v2):\*\* Bluetooth card reader for drivers  
\- \*\*Bank Transfer (v2):\*\* Customer transfers to 3PL account, driver verifies

\*\*Implementation:\*\* Modular payment gateway (expandable for future methods)

\*\*\*

\#\#\# DR-45: Cash Shortage Declaration (Proactive Reporting)

\*\*Purpose:\*\* Allow driver to report cash shortage \*\*before\*\* settlement (reduces dispute).\[1\]

\*\*Trigger:\*\* Driver notices cash missing during shift (lost, stolen, miscounted)

\*\*Access:\*\* DR-40 Cash Ledger → Overflow menu → "Report cash issue"

\*\*Modal:\*\* Full-screen form

\*\*Content:\*\*

\*\*Title:\*\* "Report Cash Issue / Signaler / الإبلاغ عن مشكلة نقدية"

\*\*Warning banner (red):\*\*  
"⚠️ Reporting a cash shortage creates an official incident. Be honest and provide details."

\*\*Issue type (radio buttons):\*\*  
\- ○ Cash lost (dropped, stolen)  
\- ○ Counting error (discovered during recount)  
\- ○ Customer dispute (claimed they paid more)  
\- ○ Other (specify)

\*\*Amount (required):\*\*  
\- Input: "Amount missing / Montant manquant / المبلغ المفقود"  
\- Number input: "50.00 MAD" (LTR)

\*\*When did this occur? (select):\*\*  
\- Dropdown: "During delivery \#5 (Ahmed Bennani)" / "Between deliveries" / "Unknown"

\*\*Description (required, min 50 chars):\*\*  
\- Text area: "Explain what happened in detail..."  
\- Example: "After delivering to Ahmed Bennani, I recounted my cash and realized I gave 100 MAD change instead of 50 MAD. I tried to return but customer had left."

\*\*Photo evidence (optional):\*\*  
\- "Add photo if relevant" button

\*\*Acknowledgment (checkbox, required):\*\*  
\- ☑️ "I understand this shortage will be deducted from my settlement and may create a debt record tied to my salary."\[1\]

\*\*Actions:\*\*  
\- \*\*Cancel (ghost):\*\* Close without submitting  
\- \*\*Submit report (danger, primary):\*\*  
  \- On submit:  
    1\. Create incident in CT-62 Audit Log (immutable)\[1\]  
    2\. Notify Ops Manager \+ Finance (same-day alert)\[1\]  
    3\. Adjust expected cash balance (reduce by shortage amount)  
    4\. Flag settlement as "Pre-reported variance"  
    5\. Toast: "Cash issue reported. Your manager has been notified."

\*\*Why this matters:\*\*  
\- Proactive reporting \= driver honesty \= less penalty  
\- Reactive discovery (during settlement) \= suspected theft \= strike\[1\]

\*\*\*

\#\# MODULE DR-5: END-OF-SHIFT & SETTLEMENT (7 Screens)

\#\#\# DR-50: Return to Depot (End-of-Shift Trigger)

\*\*Purpose:\*\* Detect when driver returns to depot \+ initiate settlement flow.

\*\*Trigger:\*\* GPS geofence detects driver within depot radius (200m default, configurable in CT-72)

\*\*Auto-detection modal (cannot dismiss):\*\*  
\`\`\`  
┌────────────────────────────────────────────────┐  
│ 🏢 You've returned to depot                    │  
│                                                 │  
│ Location: Central Depot, Casablanca            │  
│ Time: 17:32                                     │  
│                                                 │  
│ Route Summary:                                  │  
│ • 12 deliveries assigned                       │  
│ • 10 delivered successfully ✓                  │  
│ • 2 failed                                      │  
│ • Cash holding: 5,350.00 MAD                   │  
│                                                 │  
│ Next step: Complete settlement with supervisor │  
│                                                 │  
│ \[Proceed to Settlement\] (primary button)       │  
└────────────────────────────────────────────────┘  
\`\`\`

\*\*Actions:\*\*  
\- \*\*Proceed to Settlement (primary, large):\*\* Navigate to DR-51  
\- \*\*Not at depot yet (ghost):\*\* "I'm not at depot" → Dismisses modal  
  \- If dismissed 3 times: "GPS indicates you're within depot area. Contact support if location is incorrect."

\*\*Pre-settlement validation:\*\*  
\- Check if all deliveries have status (no "pending" left)  
\- If incomplete: Warning modal "You have X pending deliveries. Complete or mark as failed before settlement."

\*\*Cannot start new route:\*\* Once at depot, driver is locked out of starting new route until settlement complete\[1\]

\*\*\*

\#\#\# DR-51: Settlement QR (Driver's QR Code for Supervisor Scan)

\*\*Purpose:\*\* Display driver's settlement QR code for supervisor to scan (initiates settlement in CT-51).\[1\]

\*\*Layout:\*\* Full-screen centered

\*\*Header:\*\*  
\- \*\*Title:\*\* "Settlement / Règlement / تسوية نهاية اليوم"  
\- \*\*Subtitle:\*\* "Show this QR code to your supervisor"

\*\*Content:\*\*

\*\*QR Code (centered, large):\*\*  
\- \*\*Size:\*\* 320px × 320px  
\- \*\*Background:\*\* White (high contrast for scanning)  
\- \*\*Border:\*\* 2px green

\*\*QR Code data (encoded):\*\*\[1\]  
\`\`\`json  
{  
  "driver\_id": "D-1234",  
  "driver\_name": "Ahmed Bennani",  
  "route\_id": "R-2024-1226-03",  
  "date": "2024-12-26",  
  "expected\_cash": 5400.00,  
  "actual\_deliveries": 10,  
  "failed\_deliveries": 2,  
  "generated\_at": "2024-12-26T08:00:00Z",  
  "qr\_version": "1.0"  
}  
\`\`\`

\*\*Info card (below QR, background: info-subtle):\*\*  
\`\`\`  
┌────────────────────────────────────────────────┐  
│ ℹ️ Settlement Information                      │  
│                                                 │  
│ Driver: Ahmed Bennani (\#D-1234)                │  
│ Route: \#R-2024-1226-03                         │  
│ Date: Dec 26, 2024                             │  
│                                                 │  
│ Expected Cash: 5,400.00 MAD                    │  
│ Your Count: 5,350.00 MAD (from DR-41)         │  
│ Variance: \-50.00 MAD                            │  
└────────────────────────────────────────────────┘  
\`\`\`

\*\*Pre-settlement checklist (collapsible accordion):\*\*  
\- ✓ All deliveries marked (10 success, 2 failed)  
\- ✓ GPS active throughout shift (98% uptime)  
\- ✓ All photos uploaded (12/12)  
\- ⚠️ Cash variance detected (-50 MAD)

\*\*Variance warning (if applicable, red banner):\*\*  
"⚠️ Your counted cash doesn't match expected. Be prepared to explain variance to supervisor."\[1\]

\*\*Actions:\*\*  
\- \*\*Brightness toggle (top-right):\*\* Max brightness icon  
  \- Taps to set screen brightness to 100% (helps scanning)  
\- \*\*Refresh QR (ghost, bottom):\*\* Regenerate QR code  
  \- Use case: If QR damaged or timestamp expired (\>24 hours old)

\*\*Security:\*\*  
\- \*\*QR expires:\*\* 24 hours after generation  
\- \*\*One-time use:\*\* After supervisor scans in CT-51, QR marked as "used" (cannot reuse)  
\- \*\*Biometric lock:\*\* Requires biometric to display QR (prevents unauthorized access)\[1\]

\*\*Waiting state:\*\*  
\- Text: "Waiting for supervisor to scan..."  
\- Animated ring around QR (pulsing)  
\- Once supervisor scans (CT-51), driver app receives notification → Navigate to DR-52

\*\*Offline behavior:\*\*  
\- QR generated at route start (DR-14), cached locally\[1\]  
\- If offline during settlement: QR shows "OFFLINE \- PENDING SYNC" watermark  
\- Settlement proceeds offline, syncs later

\*\*\*

\#\#\# DR-52: Settlement In Progress (Real-Time Sync with Supervisor)

\*\*Purpose:\*\* Show live settlement progress as supervisor counts cash (synced from CT-51).

\*\*Layout:\*\* Full-screen status screen

\*\*Header:\*\*  
\- \*\*Title:\*\* "Settlement in Progress / En cours / جارٍ التسوية"  
\- \*\*Subtitle:\*\* "Supervisor: Fatima Zahra"

\*\*Content:\*\*

\*\*Progress stepper (vertical timeline):\*\*

\`\`\`  
1\. ✓ QR Scanned (17:35)  
   Supervisor: Fatima Zahra  
     
2\. 🔄 Counting Cash... (current)  
   Expected: 5,400 MAD  
   Counted so far: 3,200 MAD  
   \[Progress bar: 59%\]  
     
3\. ○ Variance Review (pending)  
     
4\. ○ Signatures (pending)  
     
5\. ○ Receipt Generation (pending)  
\`\`\`

\*\*Real-time updates:\*\*  
\- WebSocket connection to CT-51 (supervisor's counting screen)  
\- Every denomination counted by supervisor shows in real-time:  
  \- "200 MAD notes: 10 counted (2,000 MAD)"  
  \- "100 MAD notes: 5 counted (500 MAD)"  
  \- Updates progress bar

\*\*Live chat (optional, v2):\*\*  
\- If supervisor has question during counting  
\- Text bubble: "Fatima: Did you give 150 MAD change to Ahmed Bennani?"  
\- Driver can respond: Voice message or text

\*\*Variance detected (if applicable):\*\*  
\- When supervisor finishes counting: Modal appears  
\- \*\*Title:\*\* "Variance Detected / Écart détecté / تم الكشف عن فرق"  
\- \*\*Amount:\*\* "-50.00 MAD" (red, large)  
\- \*\*Supervisor's question:\*\* "Explain what happened to the missing 50 MAD"  
\- \*\*Driver response (required):\*\*  
  \- Text area: Min 20 characters  
  \- Examples: "I gave 100 MAD change instead of 50 MAD to customer Ahmed Bennani"  
  \- Evidence: Upload photo if relevant  
\- \*\*Submit explanation (primary):\*\* Sends to supervisor for review

\*\*Supervisor actions (visible to driver):\*\*  
\- "Supervisor is reviewing your explanation..." (waiting indicator)  
\- \*\*If approved:\*\* "✓ Variance approved. Proceeding to signatures."  
\- \*\*If rejected:\*\* "✗ Variance rejected. Supervisor requests manager review."\[1\]  
  \- Driver sees: "Your explanation was not accepted. This will be escalated to your manager."

\*\*\*

\#\#\# DR-53: Digital Signature (Driver Signs Settlement)

\*\*Purpose:\*\* Driver signs settlement receipt digitally (dual signature with supervisor).\[1\]

\*\*Trigger:\*\* After cash counted \+ variance resolved (if any) in DR-52

\*\*Layout:\*\* Full-screen signature interface (reuses DR-32A Signature Pad component)

\*\*Header:\*\*  
\- \*\*Title:\*\* "Sign Settlement / Signer / التوقيع على التسوية"  
\- \*\*Instruction:\*\* "Review the settlement summary and sign below"

\*\*Settlement summary (read-only, scrollable above signature pad):\*\*  
\`\`\`  
┌────────────────────────────────────────────────┐  
│ Settlement Summary / Résumé / ملخص التسوية     │  
│                                                 │  
│ Driver: Ahmed Bennani (\#D-1234)                │  
│ Route: \#R-2024-1226-03                         │  
│ Date: Dec 26, 2024 at 17:40                    │  
│                                                 │  
│ Expected Cash: 5,400.00 MAD                    │  
│ Counted Cash: 5,350.00 MAD                     │  
│ Variance: \-50.00 MAD                            │  
│                                                 │  
│ Deliveries: 10 success, 2 failed               │  
│                                                 │  
│ Variance Reason: "Gave extra change by mistake"│  
│ Status: Approved by Supervisor                 │  
└────────────────────────────────────────────────┘  
\`\`\`

\*\*Acknowledgment checkbox (required):\*\*  
\- ☑️ "I confirm the above information is accurate and I agree to the settlement terms, including any variance deductions."\[1\]

\*\*Signature canvas:\*\*  
\- Full width below summary  
\- White background, black stroke  
\- "Sign here / Signez ici / وقع هنا" placeholder

\*\*Actions:\*\*  
\- \*\*Clear signature (ghost, left):\*\* Erase signature  
\- \*\*Refuse to sign (danger, center):\*\* Opens DR-54 Refuse Settlement  
\- \*\*Confirm signature (primary, right):\*\* Submit signature  
  \- \*\*Biometric re-auth required\*\* before submission\[1\]  
  \- On success: Upload signature \+ navigate to DR-55

\*\*Cannot skip:\*\* Driver must either sign or refuse (no back button)

\*\*\*

\#\#\# DR-54: Refuse to Sign (Strike-Triggering Action)

\*\*Purpose:\*\* Record driver's refusal to sign settlement (creates automatic strike \+ dispatch lock).\[1\]

\*\*Trigger:\*\* Driver taps "Refuse to sign" in DR-53

\*\*Modal (full-screen, red theme, cannot dismiss):\*\*

\*\*Warning banner (red, bold):\*\*  
"⚠️ CRITICAL WARNING / AVERTISSEMENT CRITIQUE / تحذير مهم"

\*\*Content:\*\*

\*\*Title:\*\* "Refuse to Sign Settlement / Refuser / رفض التوقيع"

\*\*Consequence explanation (large text, 16px):\*\*  
"If you refuse to sign this settlement, the following will happen immediately:"\[1\]

\*\*Consequences list (red bullets):\*\*  
\- ✗ \*\*Strike recorded\*\* against your account (2 strikes in 30 days \= automatic dispatch lock)\[1\]  
\- ✗ \*\*Dispatch lock activated\*\* (you will not receive new routes until this is resolved)\[1\]  
\- ✗ \*\*Manager notification\*\* (your manager will be alerted immediately)\[1\]  
\- ✗ \*\*Investigation initiated\*\* (Finance Director will review the settlement)

\*\*Reason (required, min 50 chars):\*\*  
\- Text area: "Why are you refusing to sign?"  
\- Placeholder: "E.g., 'The variance amount is incorrect. I counted my cash 3 times and it matches 5,400 MAD, not 5,350 MAD.'"

\*\*Evidence (optional, recommended):\*\*  
\- "Upload photo of your cash count" button  
\- "Record voice explanation" button (v2)

\*\*Final confirmation (checkbox, required):\*\*  
\- ☑️ "I understand the consequences listed above and still wish to refuse signing."

\*\*Actions:\*\*  
\- \*\*Cancel refusal (ghost, left):\*\* Return to DR-53 (driver can sign instead)  
\- \*\*Confirm refusal (danger, primary, right):\*\* Submit refusal  
  \- Disabled until reason \+ checkbox complete  
  \- On submit:  
    1\. Create strike record (CT-62 Audit Log)\[1\]  
    2\. Activate dispatch lock (driver cannot receive new routes)\[1\]  
    3\. Send same-day manager notification (email)\[1\]  
    4\. Mark settlement as "REFUSED \- PENDING INVESTIGATION"  
    5\. Navigate to DR-56 Settlement Refused Confirmation

\*\*Rare usage:\*\* This should almost never happen (indicates serious dispute)

\*\*\*

\#\#\# DR-55: Settlement Complete (Success State)

\*\*Purpose:\*\* Confirmation that settlement signed \+ cash handed over.

\*\*Trigger:\*\* After driver signs in DR-53 \+ supervisor signs in CT-51

\*\*Layout:\*\* Full-screen success state

\*\*Content:\*\*

\*\*Icon:\*\* Large checkmark in shield (120px, green, animated)

\*\*Title:\*\* "Settlement Complete\! / Règlement terminé\! / اكتملت التسوية\!"

\*\*Summary card:\*\*  
\`\`\`  
┌────────────────────────────────────────────────┐  
│ Settlement Receipt \#SET-2024-1226-0034         │  
│                                                 │  
│ Driver: Ahmed Bennani (\#D-1234)                │  
│ Date: Dec 26, 2024 at 17:42                    │  
│                                                 │  
│ Cash Handed Over: 5,350.00 MAD ✓               │  
│ Variance: \-50.00 MAD (Approved)                │  
│                                                 │  
│ Signatures:                                     │  
│ ✓ Driver: Ahmed Bennani                        │  
│ ✓ Supervisor: Fatima Zahra                     │  
│                                                 │  
│ Status: COMPLETED ✓                            │  
└────────────────────────────────────────────────┘  
\`\`\`

\*\*Debt notice (if variance created debt):\*\*  
\- \*\*Card (amber background):\*\*  
  \- Icon: Info circle  
  \- Text: "A debt record of 50.00 MAD has been created and will be deducted from your next salary payment."\[1\]  
  \- Link: "View debt details" → Opens CT-53 Debt Records (web view)

\*\*Receipt actions:\*\*  
\- \*\*View full receipt (secondary):\*\* Opens DR-57 Settlement Receipt (bilingual PDF)  
\- \*\*Share receipt (ghost):\*\* Share via WhatsApp/Email  
\- \*\*Print receipt (v2):\*\* Bluetooth printer

\*\*Next steps card:\*\*  
\- Text: "You're all set for today\! Your shift is complete."  
\- \*\*Tomorrow's schedule (if available):\*\*  
  \- "Next shift: Dec 27, 2024 at 08:00 AM"  
  \- "12 deliveries assigned"

\*\*Actions:\*\*  
\- \*\*Return to home (primary, large):\*\* Navigate to DR-60 Profile (shift ended, no active route)  
\- \*\*View performance (ghost):\*\* Opens DR-62 Performance Summary

\*\*Background cleanup:\*\*  
\- Clear route data from local storage  
\- Archive delivery records (move to "history")  
\- Reset cash balance to 0\[1\]  
\- Clear settlement QR

\*\*\*

\#\#\# DR-56: Settlement Refused Confirmation (Post-Refusal State)

\*\*Purpose:\*\* Show driver what happens after refusing to sign.

\*\*Layout:\*\* Full-screen (red theme)

\*\*Content:\*\*

\*\*Icon:\*\* Alert triangle (red, 120px)

\*\*Title:\*\* "Settlement Refused / Refus enregistré / تم تسجيل الرفض"

\*\*Status card (red border):\*\*  
\`\`\`  
┌────────────────────────────────────────────────┐  
│ ⚠️ Your refusal has been recorded              │  
│                                                 │  
│ Driver: Ahmed Bennani (\#D-1234)                │  
│ Date: Dec 26, 2024 at 17:42                    │  
│                                                 │  
│ Strike: 1 of 2 (before auto dispatch lock)    │  
│ Dispatch Status: LOCKED ✗                      │  
│                                                 │  
│ Investigation: PENDING                          │  
│ Manager Notified: ✓ Ops Manager                │  
│                                                 │  
│ Next Steps:                                     │  
│ 1\. Your manager will contact you within 24hrs │  
│ 2\. Investigation will review evidence          │  
│ 3\. You cannot receive new routes until resolved│  
└────────────────────────────────────────────────┘  
\`\`\`

\*\*What you can do:\*\*  
\- "Contact your manager" (opens phone dialer)  
\- "View strike history" → Opens performance screen  
\- "Review settlement dispute policy" → Opens help article

\*\*Actions:\*\*  
\- \*\*Return to home (primary):\*\* Navigate to DR-60 (app locked for new routes)

\*\*Persistent banner (shows on all screens until resolved):\*\*  
\- Red sticky banner (top): "⚠️ DISPATCH LOCKED \- Settlement dispute pending investigation"

\*\*\*

\#\#\# DR-57: Settlement Receipt (Bilingual PDF)

\*\*Purpose:\*\* View/share bilingual settlement receipt (FR \+ AR side-by-side).\[1\]

\*\*Trigger:\*\* Tap "View full receipt" in DR-55

\*\*Layout:\*\* Full-screen PDF viewer

\*\*Receipt format:\*\* Matches CT-51 bilingual receipt specification\[1\]

\*\*Structure:\*\*  
\`\`\`  
┌──────────────────────────────────────────────┐  
│      \[3PL LOGO \- centered, 40mm\]             │  
├───────────────┬──────────────────────────────┤  
│  FRANÇAIS     │       العربية                │  
│  (Left 50%)   │     (Right 50%)              │  
├───────────────┼──────────────────────────────┤  
│ Reçu de       │ إيصال تسوية                  │  
│ règlement     │                               │  
│               │                               │  
│ \#SET-2024-... │ \#SET-2024-... :المعرف        │  
│ Date: 26/12/24│ 26/12/24 :التاريخ            │  
│               │                               │  
│ Chauffeur:    │ :السائق                      │  
│ Ahmed Bennani │ أحمد بناني                    │  
│               │                               │  
│ Attendu:      │ :المتوقع                     │  
│ 5,400 MAD     │ 5,400 MAD                    │  
│               │                               │  
│ Compté:       │ :المعدود                     │  
│ 5,350 MAD     │ 5,350 MAD                    │  
│               │                               │  
│ Écart:        │ :الفرق                       │  
│ \-50 MAD       │ \-50 MAD                      │  
│               │                               │  
│ Signature     │ توقيع السائق:                │  
│ chauffeur:    │                               │  
│ \[signature\]   │ \[signature\]                   │  
│               │                               │  
│ Signature     │ توقيع المشرف:                │  
│ superviseur:  │                               │  
│ \[signature\]   │ \[signature\]                   │  
└───────────────┴──────────────────────────────┘  
│      Powered by Wazn (mandatory footer)       │  
└───────────────────────────────────────────────┘  
\`\`\`

\*\*PDF specs:\*\*  
\- Page size: A4 (210mm × 297mm)  
\- Fonts embedded: Inter (FR), Cairo (AR)  
\- Resolution: 300 DPI  
\- File size: \<500KB (optimized for WhatsApp sharing)

\*\*Actions:\*\*  
\- \*\*Share (primary):\*\* Share via WhatsApp/Email/SMS  
\- \*\*Save to phone (secondary):\*\* Download to device storage  
\- \*\*Print (v2):\*\* Bluetooth printer support  
\- \*\*Close (X, top-left):\*\* Return to DR-55

\*\*Offline access:\*\*  
\- Receipt cached locally after generation  
\- Accessible offline from profile history

\*\*\*

\#\# MODULE DR-6: PROFILE & SUPPORT (5 Screens)

\#\#\# DR-60: Profile (Driver Home When No Active Route)

\*\*Purpose:\*\* Driver profile, settings, performance summary, help.

\*\*Layout:\*\* Full-screen scrollable

\*\*Header:\*\*  
\- \*\*Avatar (80px):\*\* Driver photo (editable)  
\- \*\*Name:\*\* "Ahmed Bennani" (24px bold)  
\- \*\*ID:\*\* "\#D-1234" (LTR, mono, muted)  
\- \*\*Status:\*\* "Off Duty" (gray pill) / "On Route" (green pill)

\*\*Content:\*\*

\*\*Section 1: Today's Summary\*\*

\*\*Card (if shift completed):\*\*  
\- \*\*Shift:\*\* "Dec 26, 2024 \-  08:00 \- 17:42"  
\- \*\*Deliveries:\*\* "10 success / 2 failed / 12 total"  
\- \*\*COD Collected:\*\* "5,350 MAD"  
\- \*\*Settlement Status:\*\* "✓ Settled at 17:42"  
\- \*\*Link:\*\* "View settlement receipt" → DR-57

\*\*Section 2: Performance (7-Day Summary)\*\*

\*\*Stats grid (3 columns):\*\*  
1\. \*\*Success Rate:\*\* "87%" (large, 32px)  
   \- Target: 85% \-  Above target ✓  
2\. \*\*Attempt Rate:\*\* "94%" (large, 32px)  
   \- Target: 92% \-  Above target ✓\[1\]  
3\. \*\*Cash Variance:\*\* "0.05%" (large, 32px)  
   \- Target: \<0.1% \-  Excellent ✓\[1\]

\*\*Link:\*\* "View full performance" → DR-62

\*\*Section 3: Quick Actions\*\*

\*\*Button list (vertical, gap: 12px):\*\*  
\- \*\*View schedule\*\* (next 7 days)  
\- \*\*Settlement history\*\* (last 30 days)  
\- \*\*Help & Support\*\* → DR-63  
\- \*\*Settings\*\* → DR-61  
\- \*\*Report issue\*\* → DR-64

\*\*Section 4: Account Info\*\*

\*\*Card (read-only, background: surface-subtle):\*\*  
\- \*\*Email:\*\* "ahmed@example.com" (LTR)  
\- \*\*Phone:\*\* "+212 6XX XXX XXX" (LTR)  
\- \*\*Joined:\*\* "Jan 15, 2024"  
\- \*\*3PL:\*\* "LogisFast Maroc SARL"

\*\*Link:\*\* "Edit profile" → DR-61 Settings

\*\*Bottom nav:\*\* Profile tab active (highlighted)

\*\*\*

\#\#\# DR-61: Settings (Preferences & Security)

\*\*Purpose:\*\* App settings, language, biometric, notifications.

\*\*Layout:\*\* Full-screen scrollable settings list

\*\*Header:\*\*  
\- \*\*Title:\*\* "Settings / Paramètres / الإعدادات"  
\- \*\*Back button:\*\* ← (top-left)

\*\*Settings sections:\*\*

\*\*\*

\*\*Section 1: Language & Region\*\*

\*\*Language:\*\*  
\- \*\*Current:\*\* "Français" (or "العربية")  
\- \*\*Tap:\*\* Opens language picker modal  
  \- Options: Français / العربية / English (v2)  
  \- \*\*On change:\*\* App restarts (reload with new language)

\*\*Region:\*\*  
\- \*\*Current:\*\* "Morocco (MAD)"  
\- \*\*Read-only for v1\*\* (multi-currency in v2)

\*\*\*

\*\*Section 2: Security\*\*

\*\*Biometric Login:\*\*  
\- \*\*Toggle:\*\* ON / OFF  
\- \*\*Status:\*\* "Fingerprint enabled" (if ON)  
\- \*\*Tap:\*\* Opens biometric enrollment (if OFF) or disable confirmation (if ON)

\*\*Change Password:\*\*  
\- \*\*Tap:\*\* Opens password change modal  
  \- Current password (required)  
  \- New password (strength meter)  
  \- Confirm new password

\*\*Active Sessions:\*\*  
\- \*\*Tap:\*\* View/manage active login sessions  
\- Shows: Device name, last active time  
\- Action: "Log out of other devices" (remote logout)

\*\*\*

\*\*Section 3: Notifications\*\*

\*\*Push Notifications:\*\*  
\- \*\*Toggle:\*\* ON / OFF  
\- \*\*Tap:\*\* Opens system notification settings (iOS/Android native)

\*\*Alert Types (sub-settings):\*\*  
\- ☑️ New route assigned  
\- ☑️ Settlement reminder  
\- ☑️ Manager messages  
\- ☐ Performance milestones (optional)

\*\*\*

\*\*Section 4: App Preferences\*\*

\*\*Map Navigation App:\*\*  
\- \*\*Current:\*\* "Google Maps"  
\- \*\*Options:\*\* Google Maps / Waze / Apple Maps (iOS)  
\- \*\*Tap:\*\* Opens picker modal

\*\*Auto-Brightness for QR:\*\*  
\- \*\*Toggle:\*\* ON (recommended) / OFF  
\- \*\*Description:\*\* "Automatically set screen to max brightness when displaying settlement QR"

\*\*Offline Mode Indicator:\*\*  
\- \*\*Toggle:\*\* ON (recommended) / OFF  
\- \*\*Description:\*\* "Show persistent banner when offline"

\*\*\*

\*\*Section 5: Data & Storage\*\*

\*\*Cache Size:\*\*  
\- \*\*Current:\*\* "125 MB"  
\- \*\*Action:\*\* "Clear cache" button  
  \- Clears cached maps, images (keeps critical data)

\*\*Offline Data:\*\*  
\- \*\*Pending sync:\*\* "3 events"  
\- \*\*Last synced:\*\* "5 min ago"  
\- \*\*Action:\*\* "Force sync now" button

\*\*\*

\*\*Section 6: About\*\*

\*\*App Version:\*\*  
\- \*\*Current:\*\* "v1.2.3 (Build 456)"  
\- \*\*Tap:\*\* Check for updates

\*\*Legal:\*\*  
\- "Terms of Service" → Opens web view  
\- "Privacy Policy" → Opens web view  
\- "Open Source Licenses" → Opens credits screen

\*\*Section 7: Danger Zone\*\*

\*\*Logout:\*\*  
\- \*\*Button (danger, red):\*\* "Log out / Se déconnecter / تسجيل الخروج"  
\- \*\*Confirmation:\*\* "Are you sure? Pending offline data will not be synced."  
\- \*\*On confirm:\*\* Clear tokens, navigate to DR-01

\*\*\*

\#\#\# DR-62: Performance Summary (Detailed Stats)

\*\*Purpose:\*\* View detailed driver performance metrics, trends, history.

\*\*Trigger:\*\* Tap "View full performance" in DR-60

\*\*Layout:\*\* Full-screen scrollable

\*\*Header:\*\*  
\- \*\*Title:\*\* "Performance / Performance / الأداء"  
\- \*\*Time filter (chips):\*\* "7 days" (default) / "30 days" / "90 days" / "All time"

\*\*Content:\*\*

\*\*Section 1: Key Metrics (Hero Cards)\*\*

\*\*3 cards (horizontal scroll):\*\*

\*\*Card 1: Success Rate\*\*  
\`\`\`  
┌────────────────────────────────────┐  
│ Delivery Success Rate              │  
│                                     │  
│        87%                          │  
│        (large, 56px, green)        │  
│                                     │  
│ 104 / 120 deliveries successful    │  
│ Target: 85% • Above target ✓       │  
│                                     │  
│ \[Trend: \+3% vs last period\]        │  
└────────────────────────────────────┘  
\`\`\`

\*\*Card 2: Attempt Rate\*\*  
\`\`\`  
┌────────────────────────────────────┐  
│ Delivery Attempt Rate              │  
│                                     │  
│        94%                          │  
│        (large, 56px, green)        │  
│                                     │  
│ 113 / 120 attempts documented      │  
│ Target: 92% • Above target ✓       │  
└────────────────────────────────────┘  
\`\`\`

\*\*Card 3: Cash Variance\*\*  
\`\`\`  
┌────────────────────────────────────┐  
│ Cash Variance Rate                 │  
│                                     │  
│        0.05%                        │  
│        (large, 56px, green)        │  
│                                     │  
│ 25 MAD variance / 50,000 collected │  
│ Target: \<0.1% • Excellent ✓        │  
└────────────────────────────────────┘  
\`\`\`

\*\*Section 2: Delivery Breakdown\*\*

\*\*Pie chart (if available, v2) OR table:\*\*

| Status | Count | Percentage |  
|--------|-------|------------|  
| Delivered | 104 | 87% (green) |  
| Failed \- Customer not home | 8 | 7% (amber) |  
| Failed \- Address incorrect | 5 | 4% (amber) |  
| Failed \- Refused | 3 | 2% (red) |

\*\*Section 3: Settlement History\*\*

\*\*List (last 10 settlements):\*\*

\*\*Each item:\*\*  
\`\`\`  
┌────────────────────────────────────────────────┐  
│ Dec 26, 2024 • \#SET-2024-1226-0034            │  
│ Expected: 5,400 MAD • Counted: 5,350 MAD      │  
│ Variance: \-50 MAD (Approved)                   │  
│ Status: ✓ SETTLED                              │  
│                                                 │  
│ \[View Receipt\] button                          │  
└────────────────────────────────────────────────┘  
\`\`\`

\*\*Link:\*\* "View all settlements" → Full history screen

\*\*Section 4: Strikes & Warnings\*\*

\*\*Card (if strikes exist, red border):\*\*  
\`\`\`  
┌────────────────────────────────────────────────┐  
│ ⚠️ Active Strikes: 1 of 2                     │  
│                                                 │  
│ • Dec 20, 2024: Refused to sign settlement     │  
│   Status: Under review                          │  
│                                                 │  
│ Warning: 2 strikes in 30 days \= auto dispatch │  
│ lock. 3 strikes in 90 days \= hard block.      │  
│                                                 │  
│ \[View Strike Policy\] link                      │  
└────────────────────────────────────────────────┘  
\`\`\`

\*\*If no strikes (green border):\*\*  
\- "✓ No active strikes. Keep up the good work\!"

\*\*Section 5: Feedback (Optional, v2)\*\*

\*\*Recent feedback from managers:\*\*  
\- \*\*Dec 25:\*\* "Great work yesterday\! Very professional." \- Ops Manager  
\- \*\*Dec 18:\*\* "Excellent customer service. Customer called to compliment." \- Dispatcher

\*\*Actions:\*\*  
\- \*\*Export performance report (ghost):\*\* Share PDF via email (v2)

\*\*\*

\#\#\# DR-63: Help & Support

\*\*Purpose:\*\* Access help articles, FAQs, contact support.

\*\*Layout:\*\* Full-screen scrollable

\*\*Header:\*\*  
\- \*\*Title:\*\* "Help & Support / Aide / المساعدة"  
\- \*\*Search bar:\*\* "Search help articles..."

\*\*Content:\*\*

\*\*Section 1: Quick Links (Common Issues)\*\*

\*\*Cards (vertical list):\*\*  
1\. \*\*"I can't scan a package QR code"\*\*  
   \- Opens troubleshooting article  
2\. \*\*"GPS is not working"\*\*  
   \- Opens GPS troubleshooting (DR-71)  
3\. \*\*"How do I report a variance?"\*\*  
   \- Opens variance guide  
4\. \*\*"What happens if I refuse to sign settlement?"\*\*  
   \- Opens policy article\[1\]  
5\. \*\*"How is my performance calculated?"\*\*  
   \- Opens performance metrics guide\[1\]

\*\*Section 2: FAQs (Accordion)\*\*

\*\*Expandable list:\*\*  
\- "How do I change my language?"  
\- "Can I use multiple phones?"  
  \- Answer: "No. For security, only one phone per driver."\[1\]  
\- "What if I lose cash during my shift?"  
  \- Answer: "Report immediately via DR-45 Cash Shortage Declaration"  
\- "Why do I need to provide GPS \+ photo \+ signature?"  
  \- Answer: "Multi-factor proof protects you from false accusations"\[1\]

\*\*Section 3: Contact Support\*\*

\*\*Support options:\*\*

1\. \*\*Call Support:\*\*  
   \- \*\*Button:\*\* Phone icon \+ "+212 5XX XXX XXX"  
   \- \*\*Hours:\*\* "Mon-Sat, 8:00-18:00"

2\. \*\*WhatsApp Support (v2):\*\*  
   \- \*\*Button:\*\* WhatsApp icon \+ "Message us"  
   \- Opens WhatsApp chat with 3PL support number

3\. \*\*Email Support:\*\*  
   \- \*\*Button:\*\* Email icon \+ "support@wazn.app"  
   \- Opens email client with pre-filled subject: "Driver Support Request \- \#{DRIVER\_ID}"

\*\*Section 4: Report a Bug\*\*

\*\*Form (collapsible):\*\*  
\- \*\*Issue title\*\* (text input)  
\- \*\*Description\*\* (text area)  
\- \*\*Screenshot\*\* (optional upload)  
\- \*\*Device info\*\* (auto-filled, read-only): "iPhone 12 Pro, iOS 17.2, App v1.2.3"  
\- \*\*Submit button\*\*

\*\*Section 5: App Info\*\*

\- \*\*Version:\*\* "v1.2.3 (Build 456)"  
\- \*\*Last updated:\*\* "Dec 15, 2024"  
\- \*\*"What's new"\*\* link → Changelog screen

\*\*\*

\#\#\# DR-64: Report Issue (In-App Incident Reporting)

\*\*Purpose:\*\* Report non-delivery issues (vehicle problems, safety concerns, etc).

\*\*Trigger:\*\*   
\- DR-60 Profile → "Report issue" button  
\- OR during route: Overflow menu → "Report issue"

\*\*Layout:\*\* Full-screen form

\*\*Header:\*\*  
\- \*\*Title:\*\* "Report Issue / Signaler / الإبلاغ عن مشكلة"

\*\*Content:\*\*

\*\*Issue category (required, radio buttons):\*\*  
\- ○ Vehicle breakdown / accident  
\- ○ Safety concern (unsafe area, harassment)  
\- ○ Package damage (discovered during route)  
\- ○ App technical problem  
\- ○ Customer complaint  
\- ○ Other (specify)

\*\*Description (required, min 20 chars):\*\*  
\- Text area: "Describe the issue in detail..."

\*\*Location (auto-filled if GPS active):\*\*  
\- "Current location: Maar

\*\*Continuing from DR-64: Report Issue...\*\*

\*\*\*

\*\*Location (auto-filled if GPS active):\*\*  
\- "Current location: Maarif, Casablanca (33.5731°N, \-7.6114°W)"  
\- Edit button (if driver needs to correct)

\*\*Photo evidence (optional, recommended):\*\*  
\- \*\*Button:\*\* "Add photo" (can add up to 3 photos)  
\- Use cases: Vehicle damage, unsafe area, package condition

\*\*Priority level (auto-suggested based on category):\*\*  
\- \*\*Critical:\*\* Vehicle breakdown, safety concern (red badge)  
\- \*\*High:\*\* Package damage, customer complaint (amber)  
\- \*\*Normal:\*\* Technical problem, other (blue)

\*\*Contact preference (radio buttons):\*\*  
\- ○ Call me immediately (if urgent)  
\- ○ Message me via app  
\- ○ Email response is fine

\*\*Actions:\*\*  
\- \*\*Cancel (ghost):\*\* Discard report  
\- \*\*Submit report (primary):\*\*  
  \- On submit:  
    1\. Create incident ticket (unique ID: \#INC-2024-1226-XXXX)  
    2\. Notify appropriate team (Ops Manager for vehicle, Support for technical)  
    3\. If critical: Immediate phone call from dispatcher  
    4\. Store in CT-62 Audit Log  
    5\. Toast: "Issue reported. Ticket \#INC-2024-1226-XXXX created. You will be contacted shortly."  
    6\. Navigate back to DR-60 or DR-20

\*\*Offline capability:\*\*  
\- Issue report queued locally if offline  
\- Marked "PENDING SUBMISSION" until synced\[1\]  
\- Critical issues show warning: "No internet connection. Report will submit when online. For urgent issues, call dispatcher directly."

\*\*\*

\#\#\# DR-65: Logout Confirmation

\*\*Purpose:\*\* Safe logout with data preservation warnings.

\*\*Trigger:\*\* DR-61 Settings → "Log out" button

\*\*Modal:\*\* Centered alert (cannot dismiss by tapping outside)

\*\*Content:\*\*

\*\*Icon:\*\* Warning triangle (amber, 60px)

\*\*Title:\*\* "Log Out? / Déconnexion? / تسجيل الخروج؟"

\*\*Warning text:\*\*  
"Are you sure you want to log out?"

\*\*Data preservation check:\*\*  
\- \*\*If offline data exists (pending sync):\*\*  
  \- ⚠️ "You have \*\*3 pending events\*\* that haven't synced to the server."\[1\]  
  \- "These events will be preserved and synced when you log back in on this device."  
  \- List of pending events:  
    \- "1 delivery completion (offline)"  
    \- "1 photo upload (pending)"  
    \- "1 cash transaction (queued)"

\- \*\*If active route:\*\*  
  \- ⚠️ "You have an \*\*active route\*\* in progress."  
  \- "You will be logged out but your route data will be preserved. You can resume when you log back in."

\*\*Confirmation checkbox (if critical warnings):\*\*  
\- ☑️ "I understand my pending data will be preserved locally"

\*\*Actions:\*\*  
\- \*\*Cancel (ghost):\*\* Return to DR-61  
\- \*\*Log out (danger, primary):\*\*  
  \- On confirm:  
    1\. Clear access tokens (force re-login)  
    2\. Preserve offline queue (do NOT clear)\[1\]  
    3\. Preserve route state if active  
    4\. Clear cached images (keep critical data only)  
    5\. Navigate to DR-01 Login

\*\*Security note (info banner, bottom):\*\*  
"💡 Your data is encrypted on this device. Only you can access it after logging back in."

\*\*\*

\#\# MODULE DR-7: OFFLINE & ERROR STATES (9 Screens)

\#\#\# DR-70: Offline Mode Banner (Persistent Indicator)

\*\*Purpose:\*\* Always-visible indicator when device loses internet connection.\[1\]

\*\*Layout:\*\* Sticky banner (top of screen, above all content)

\*\*Banner appearance:\*\*  
\`\`\`  
┌────────────────────────────────────────────────┐  
│ 📡 OFFLINE \- No internet connection            │  
│ Last synced: 5 min ago • 3 events pending      │  
│                                          \[Sync\]│  
└────────────────────────────────────────────────┘  
\`\`\`

\*\*Styling:\*\*  
\- Background: Amber (\#F59E0B)  
\- Text: Black (high contrast)  
\- Height: 48px  
\- Border-bottom: 2px solid darker amber

\*\*Tap behavior:\*\*  
\- Tap banner: Opens DR-72 Offline Mode Detail (full status screen)  
\- Tap "Sync" button: Manual sync attempt (if connection restored)

\*\*Auto-dismiss:\*\*  
\- When connection restored:   
  \- Banner changes to green: "✓ Back online \- Syncing..."  
  \- Shows sync progress  
  \- Dismisses after sync complete (2 seconds delay)

\*\*Banner variations:\*\*

\*\*Connection restored (syncing):\*\*  
\`\`\`  
┌────────────────────────────────────────────────┐  
│ ✓ Back online \- Syncing 3 events... (33%)     │  
│                                   \[Progress bar\]│  
└────────────────────────────────────────────────┘  
\`\`\`

\*\*Sync complete:\*\*  
\`\`\`  
┌────────────────────────────────────────────────┐  
│ ✓ All data synced successfully\!                │  
└────────────────────────────────────────────────┘  
\`\`\`

\*\*Critical offline warning (if offline \>30 min with high-value cash):\*\*  
\`\`\`  
┌────────────────────────────────────────────────┐  
│ ⚠️ OFFLINE 35 MIN \- Holding 5,200 MAD          │  
│ GPS tracking disabled. Return to depot ASAP.   │  
└────────────────────────────────────────────────┘  
\`\`\`

\*\*Offline-capable screens (no banner shown):\*\*  
\- DR-10: Pre-Trip Validation (can scan packages offline)\[1\]  
\- DR-30-DR-37: Delivery workflows (POD capture)\[1\]  
\- DR-40-DR-41: Cash ledger (local data)  
\- DR-51: Settlement QR (generated offline)\[1\]

\*\*Blocked screens (show banner \+ disabled actions):\*\*  
\- DR-20: Route List (cannot update route status without sync)  
\- DR-60: Profile (performance data may be stale)  
\- DR-63: Help & Support (articles require internet)

\*\*\*

\#\#\# DR-71: GPS Error (Location Services Disabled)

\*\*Purpose:\*\* Handle GPS turned off or permission denied.

\*\*Trigger:\*\*   
\- System detects location services disabled  
\- GPS accuracy too low (\<50m)  
\- GPS signal lost \>15 min\[1\]

\*\*Modal:\*\* Full-screen blocking modal (cannot dismiss until GPS restored)

\*\*Content:\*\*

\*\*Icon:\*\* GPS icon with red X (80px)

\*\*Title:\*\* "GPS Required / GPS requis / نظام تحديد المواقع مطلوب"

\*\*Issue explanation:\*\*  
"Your location services are turned off or not working. GPS is required to:"\[1\]  
\- ✓ Prove you visited delivery locations  
\- ✓ Track your route progress  
\- ✓ Protect you from false accusations  
\- ✓ Enable navigation

\*\*Troubleshooting steps (numbered list):\*\*

\*\*Step 1: Enable Location Services\*\*  
\- \*\*iOS:\*\* "Settings \> Wazn Driver \> Location \> While Using the App"  
\- \*\*Android:\*\* "Settings \> Apps \> Wazn Driver \> Permissions \> Location \> Allow all the time"  
\- \*\*Button:\*\* "Open Settings" → Deep link to system settings

\*\*Step 2: Check GPS Signal\*\*  
\- "Move to an open area away from buildings"  
\- "GPS accuracy: Low (±120m)" (live update if GPS weak)

\*\*Step 3: Restart GPS\*\*  
\- \*\*Button:\*\* "Restart Location Services"  
  \- Toggles GPS off/on programmatically

\*\*Step 4: Contact Support (if persists)\*\*  
\- "Still not working? Contact support for device troubleshooting"  
\- \*\*Button:\*\* "Call Support"

\*\*GPS status indicator (live, bottom):\*\*  
\`\`\`  
┌────────────────────────────────────────────────┐  
│ GPS Status: Searching... 🔴                    │  
│ Satellites: 0/4                                 │  
│ Accuracy: N/A                                   │  
└────────────────────────────────────────────────┘  
\`\`\`

\*\*When GPS restored:\*\*  
\- Status changes to: "GPS Active ✓ 🟢 Accuracy: ±5m"  
\- \*\*Auto-dismiss button appears:\*\* "Continue" (primary)  
\- Modal dismisses after 2 seconds

\*\*Impact warnings (if GPS remains off):\*\*  
\- \*\*During delivery:\*\* "⚠️ Cannot complete delivery without GPS. GPS timestamp is required for proof."\[1\]  
\- \*\*High cash load:\*\* "⚠️ GPS off while holding 5,200 MAD. Manager has been alerted."\[1\]

\*\*\*

\#\#\# DR-72: Offline Mode Detail (Sync Queue Status)

\*\*Purpose:\*\* Show detailed offline status, pending events, sync queue.\[1\]

\*\*Trigger:\*\* Tap DR-70 offline banner

\*\*Layout:\*\* Full-screen

\*\*Header:\*\*  
\- \*\*Title:\*\* "Offline Mode / Mode hors ligne / وضع عدم الاتصال"  
\- \*\*Connection status:\*\* "Not connected" (red dot)  
\- \*\*Last synced:\*\* "5 minutes ago"

\*\*Content:\*\*

\*\*Section 1: Connection Status\*\*

\*\*Card:\*\*  
\`\`\`  
┌────────────────────────────────────────────────┐  
│ 📡 Connection: Offline                         │  
│                                                 │  
│ WiFi: Not connected                            │  
│ Mobile Data: Not available                     │  
│                                                 │  
│ Last successful sync: 5 min ago                │  
│ Next auto-retry: in 25 seconds                 │  
└────────────────────────────────────────────────┘  
\`\`\`

\*\*Manual sync button:\*\*  
\- \*\*Button (secondary, large):\*\* "Retry Sync Now"  
  \- Disabled if connection unavailable  
  \- Shows spinner when attempting

\*\*Section 2: Pending Events Queue\*\*\[1\]

\*\*Event list (scrollable):\*\*

\*\*Each event:\*\*  
\`\`\`  
┌────────────────────────────────────────────────┐  
│ 🔄 Delivery Completion                  \[QUEUED\]│  
│    Order \#ORD-5678 • Ahmed Bennani              │  
│    GPS: ✓ Photo: ✓ Signature: ✓               │  
│    Created: 10:45 AM                            │  
│    Size: 2.3 MB                                 │  
│    Status: Waiting for connection               │  
└────────────────────────────────────────────────┘  
\`\`\`

\*\*Event types:\*\*  
\- \*\*Delivery completion:\*\* GPS \+ photo \+ signature upload  
\- \*\*POD photo upload:\*\* Image file (1-3 MB)  
\- \*\*Cash transaction:\*\* COD payment record  
\- \*\*Failed delivery:\*\* Failure reason \+ photo proof  
\- \*\*Settlement signature:\*\* Digital signature capture

\*\*Event states:\*\*  
\- \*\*QUEUED (gray):\*\* Waiting for connection  
\- \*\*SYNCING (blue):\*\* Upload in progress  
\- \*\*FAILED (red):\*\* Upload failed (will retry)  
\- \*\*SYNCED (green):\*\* Successfully uploaded

\*\*Section 3: Storage Impact\*\*

\*\*Storage card:\*\*  
\- \*\*Cached data:\*\* "128 MB"  
\- \*\*Pending uploads:\*\* "18 MB (3 events)"  
\- \*\*Available space:\*\* "1.2 GB"  
\- \*\*Action:\*\* "Clear old cache" button (if low space)

\*\*Section 4: Offline Capabilities\*\*\[1\]

\*\*What works offline (green checkmarks):\*\*  
\- ✓ Pre-trip package scanning  
\- ✓ Navigation (uses cached maps)  
\- ✓ Delivery completion (GPS \+ photo \+ signature)  
\- ✓ COD payment recording  
\- ✓ Cash ledger viewing  
\- ✓ Settlement QR display

\*\*What requires internet (red X):\*\*  
\- ✗ Real-time route updates  
\- ✗ Customer contact (masked calling)  
\- ✗ Performance data refresh  
\- ✗ Help articles  
\- ✗ Manager messages

\*\*Actions:\*\*  
\- \*\*Airplane mode reminder (if detected):\*\*  
  \- Banner: "✈️ Airplane mode is on. Turn off to restore connection."  
  \- \*\*Button:\*\* "Open Settings"  
\- \*\*Close (ghost, bottom):\*\* Return to previous screen

\*\*\*

\#\#\# DR-73: Sync Conflict (Data Mismatch)

\*\*Purpose:\*\* Resolve conflicts when offline data conflicts with server data.

\*\*Trigger:\*\* During sync, backend detects conflicting state

\*\*Example scenario:\*\*  
\- Driver marks delivery "completed" offline  
\- While offline, dispatcher cancels same delivery in Control Tower  
\- When driver syncs: Conflict detected

\*\*Modal:\*\* Full-screen (blocks interaction until resolved)

\*\*Content:\*\*

\*\*Icon:\*\* Warning triangle (amber, 80px)

\*\*Title:\*\* "Data Conflict / Conflit / تعارض البيانات"

\*\*Conflict explanation:\*\*  
"The server has different data than your offline changes. This can happen if your manager made changes while you were offline."

\*\*Conflict details card:\*\*  
\`\`\`  
┌────────────────────────────────────────────────┐  
│ Delivery: Order \#ORD-5678                      │  
│                                                 │  
│ YOUR VERSION (offline):                        │  
│ • Status: Delivered ✓                          │  
│ • Time: 10:45 AM                                │  
│ • COD: 450 MAD collected                       │  
│                                                 │  
│ SERVER VERSION:                                 │  
│ • Status: Cancelled by dispatcher              │  
│ • Reason: "Customer called to cancel order"    │  
│ • Time: 10:30 AM (before your delivery)        │  
└────────────────────────────────────────────────┘  
\`\`\`

\*\*Resolution options (radio buttons):\*\*

\- ○ \*\*Keep server version (recommended)\*\*  
  \- "Accept the cancellation. Your delivery will be reversed."  
  \- Impact: "450 MAD will be deducted from your cash balance"  
    
\- ○ \*\*Keep my version\*\*  
  \- "Insist delivery was completed. Manager will review."  
  \- Impact: "Creates investigation ticket. You must provide evidence."

\*\*Actions:\*\*  
\- \*\*Resolve conflict (primary):\*\*  
  \- If "Keep server version": Auto-resolve \+ sync  
  \- If "Keep my version": Opens evidence submission form (requires photo proof \+ explanation, min 50 chars)  
\- \*\*Contact manager first (secondary):\*\* Opens phone dialer

\*\*Auto-resolution (for low-risk conflicts):\*\*  
\- If conflict \= minor timestamp difference (\<5 min): Auto-accept server version  
\- If conflict \= photo quality difference: Use higher resolution version  
\- No user prompt needed

\*\*Conflict types:\*\*  
\- \*\*Delivery status mismatch\*\* (most common)  
\- \*\*Cash amount mismatch\*\* (critical, requires manager review)  
\- \*\*Package scan mismatch\*\* (rare, usually GPS timestamp issue)

\*\*Offline conflict prevention:\*\*  
\- When going offline, app caches latest server state  
\- On reconnect, compares timestamps  
\- If server changed recently: Flag potential conflict before sync

\*\*\*

\#\#\# DR-74: Package QR Scan Error (Unreadable/Invalid QR)

\*\*Purpose:\*\* Handle QR code scan failures (damaged QR, wrong package).

\*\*Trigger:\*\* During DR-11 QR Scanner, scan fails or QR invalid

\*\*Modal:\*\* Bottom sheet (70% screen)

\*\*Content:\*\*

\*\*Title:\*\* "Cannot Scan QR Code / Impossible / تعذر المسح"

\*\*Error reason (auto-detected):\*\*

\*\*Case 1: QR Code Damaged/Unreadable\*\*  
\- Icon: Camera with X (red)  
\- Text: "The QR code is damaged or too blurry to read."  
\- \*\*Solutions:\*\*  
  1\. "Clean the QR code sticker"  
  2\. "Try better lighting"  
  3\. "Hold phone steady for 2 seconds"  
  4\. "Manual entry (see below)"

\*\*Case 2: QR Code Not in Your Route\*\*  
\- Icon: Warning triangle (amber)  
\- Text: "Package \#ORD-9999 is not assigned to your route."  
\- \*\*Possible causes:\*\*  
  \- "Package belongs to another driver"  
  \- "Package was removed from your route"  
  \- "QR code from previous delivery (already scanned)"  
\- \*\*Action:\*\* "Contact dispatcher" button

\*\*Case 3: QR Code Already Scanned\*\*  
\- Icon: Checkmark (green)  
\- Text: "This package was already scanned at 08:15 AM."  
\- \*\*Action:\*\* "View scanned packages" → Returns to DR-10 list

\*\*Manual entry option (fallback):\*\*

\*\*Form:\*\*  
\- \*\*Input:\*\* "Enter Order ID manually"  
  \- Placeholder: "ORD-5678" (LTR, uppercase auto)  
  \- Max length: 12 characters  
\- \*\*Button:\*\* "Verify Order ID"  
  \- Calls backend: \`/api/packages/verify?order\_id=ORD-5678\`  
  \- If valid: Mark as scanned \+ return to DR-10  
  \- If invalid: "Order ID not found in your route"

\*\*Photo evidence (if manual entry):\*\*  
\- "Take photo of package label" button  
\- Required for manual entry (prevents fraud)

\*\*Actions:\*\*  
\- \*\*Try again (secondary):\*\* Return to camera scanner  
\- \*\*Manual entry (ghost):\*\* Opens manual input form  
\- \*\*Cancel (ghost):\*\* Return to DR-10 (package remains unscanned)

\*\*\*

\#\#\# DR-75: Photo Upload Failure (Large Files, Storage Full)

\*\*Purpose:\*\* Handle photo upload failures due to file size or storage limits.

\*\*Trigger:\*\* During POD capture (DR-32) or failed delivery photo (DR-33)

\*\*Modal:\*\* Bottom sheet

\*\*Content:\*\*

\*\*Error type:\*\*

\*\*Case 1: File Too Large\*\*  
\- Icon: Photo with alert (amber)  
\- \*\*Title:\*\* "Photo Too Large / Photo trop grande / الصورة كبيرة جدًا"  
\- \*\*Text:\*\* "Photo size: 8.2 MB (max: 2 MB)"  
\- \*\*Solutions:\*\*  
  1\. "Retake photo (auto-compressed)" (recommended)  
  2\. "Compress current photo" → Reduces quality to fit limit  
  3\. "Continue offline (upload later)" → Queues for sync\[1\]

\*\*Case 2: Device Storage Full\*\*  
\- Icon: Storage icon with X (red)  
\- \*\*Title:\*\* "Storage Full / Stockage plein / الذاكرة ممتلئة"  
\- \*\*Text:\*\* "Your device has only 50 MB free space. Cannot save photo."  
\- \*\*Solutions:\*\*  
  1\. "Free up space (open Settings)" → Deep link to iOS/Android storage settings  
  2\. "Clear app cache" → Clears cached map tiles, old photos (keeps critical data)

\*\*Case 3: Upload Failed (Network Error)\*\*  
\- Icon: Upload with X (red)  
\- \*\*Title:\*\* "Upload Failed / Échec / فشل التحميل"  
\- \*\*Text:\*\* "Photo saved locally but couldn't upload (no connection)"  
\- \*\*Status:\*\* "Will retry automatically when online"\[1\]  
\- \*\*Queue info:\*\* "3 photos waiting to upload"

\*\*Photo preview (thumbnail, 120px):\*\*  
\- Shows captured photo  
\- \*\*File info:\*\* "2048×1536 px \-  3.2 MB"

\*\*Actions:\*\*  
\- \*\*Retake photo (secondary):\*\* Return to camera  
\- \*\*Compress & retry (primary):\*\* Auto-compress \+ re-attempt upload  
\- \*\*Save offline (ghost):\*\* Queue for later sync\[1\]

\*\*\*

\#\#\# DR-76: Biometric Authentication Failed

\*\*Purpose:\*\* Handle biometric auth failures (required for settlement, high-value COD).\[1\]

\*\*Trigger:\*\*   
\- DR-51 Settlement QR display (biometric required)  
\- DR-31 High-value COD verification (\>1000 MAD)  
\- DR-53 Settlement signature

\*\*Modal:\*\* Centered alert

\*\*Content:\*\*

\*\*Icon:\*\* Fingerprint/Face ID with X (red, 80px)

\*\*Title:\*\* "Biometric Authentication Failed / Échec / فشل المصادقة"

\*\*Failure reason (auto-detected):\*\*

\*\*Case 1: Fingerprint Not Recognized (3 attempts)\*\*  
\- Text: "Fingerprint not recognized after 3 attempts."  
\- \*\*Possible causes:\*\*  
  \- "Finger wet or dirty"  
  \- "Sensor dirty"  
  \- "Wrong finger (use enrolled finger)"

\*\*Case 2: Face ID Failed\*\*  
\- Text: "Face ID could not verify your identity."  
\- \*\*Possible causes:\*\*  
  \- "Poor lighting"  
  \- "Face partially covered (sunglasses, mask)"  
  \- "Looking away from camera"

\*\*Case 3: Biometric Hardware Error\*\*  
\- Text: "Biometric sensor is not responding."  
\- \*\*Action:\*\* "Use password instead"

\*\*Fallback options:\*\*

\*\*Option 1: Retry Biometric (default)\*\*  
\- \*\*Button:\*\* "Try Again" (primary)  
  \- Opens biometric prompt again  
  \- Limited to 5 total attempts (then locked out)

\*\*Option 2: Use Password (always available)\*\*  
\- \*\*Button:\*\* "Use Password Instead" (secondary)  
\- Opens password input modal:  
  \- Title: "Enter Your Password"  
  \- Input: Password field  
  \- Action: "Verify" button  
  \- Backend validates password  
  \- On success: Proceed to original action (settlement, etc.)

\*\*Option 3: Contact Manager (if locked out)\*\*  
\- After 5 failed attempts (biometric \+ password):  
  \- \*\*Text:\*\* "Authentication locked. Contact your manager to reset."  
  \- \*\*Button:\*\* "Call Manager"  
  \- Cannot proceed with settlement until manager resets\[1\]

\*\*Security note (info banner):\*\*  
"🔒 Biometric authentication protects you by ensuring only you can complete settlements and high-value transactions."\[1\]

\*\*Actions:\*\*  
\- \*\*Try again (primary):\*\* Retry biometric  
\- \*\*Use password (secondary):\*\* Switch to password auth  
\- \*\*Cancel (ghost):\*\* Return to previous screen (action not completed)

\*\*\*

\#\#\# DR-77: Network Error (API Request Failed)

\*\*Purpose:\*\* Handle generic network errors (timeout, server unreachable).

\*\*Trigger:\*\* API call fails (non-offline scenario)

\*\*Modal:\*\* Toast notification (bottom, 5 seconds, can dismiss)

\*\*Content (varies by error type):\*\*

\*\*Case 1: Request Timeout\*\*  
\`\`\`  
┌────────────────────────────────────────────────┐  
│ ⏱️ Request timed out                           │  
│ The server took too long to respond. Try again.│  
│                               \[Retry\] \[Dismiss\]│  
└────────────────────────────────────────────────┘  
\`\`\`

\*\*Case 2: Server Error (500)\*\*  
\`\`\`  
┌────────────────────────────────────────────────┐  
│ ⚠️ Server error                                │  
│ Something went wrong on our end. Try again or  │  
│ continue offline.                               │  
│                     \[Retry\] \[Work Offline\] \[×\] │  
└────────────────────────────────────────────────┘  
\`\`\`

\*\*Case 3: No Internet Connection (Fallback)\*\*  
\`\`\`  
┌────────────────────────────────────────────────┐  
│ 📡 No internet connection                      │  
│ You're offline. Some features are unavailable. │  
│                               \[Details\] \[Dismiss\]│  
└────────────────────────────────────────────────┘  
\`\`\`

\*\*Auto-retry logic:\*\*  
\- \*\*Exponential backoff:\*\* 5s, 10s, 30s, 60s intervals  
\- \*\*Max retries:\*\* 3 attempts  
\- \*\*After max:\*\* Show permanent error \+ "Work Offline" option\[1\]

\*\*Critical actions (cannot proceed offline):\*\*  
\- Login (DR-01) \- requires server auth  
\- Password reset (DR-06) \- requires token validation  
\- Manager contact (masked calling) \- requires backend proxy

\*\*Non-critical actions (can queue offline):\*\*  
\- Delivery completion (DR-35) \- queues for sync\[1\]  
\- Photo uploads \- queued\[1\]  
\- Cash transactions \- stored locally\[1\]

\*\*\*

\#\#\# DR-78: App Update Required (Force Update)

\*\*Purpose:\*\* Force app update when backend API version incompatible.

\*\*Trigger:\*\* Backend returns \`426 Upgrade Required\` status

\*\*Modal:\*\* Full-screen blocking (cannot dismiss)

\*\*Content:\*\*

\*\*Icon:\*\* Download icon (blue, 80px)

\*\*Title:\*\* "App Update Required / Mise à jour requise / مطلوب تحديث"

\*\*Text:\*\*  
"A critical update is available. You must update to continue using Wazn Driver."

\*\*Update info card:\*\*  
\`\`\`  
┌────────────────────────────────────────────────┐  
│ Current Version: v1.2.3                        │  
│ Latest Version: v1.3.0                          │  
│                                                 │  
│ What's new:                                     │  
│ • Bug fixes for GPS tracking                   │  
│ • Improved offline mode stability              │  
│ • Security enhancements                         │  
└────────────────────────────────────────────────┘  
\`\`\`

\*\*Actions:\*\*  
\- \*\*Update Now (primary, large):\*\*  
  \- \*\*iOS:\*\* Opens App Store directly to Wazn Driver page  
  \- \*\*Android:\*\* Opens Google Play Store app page  
\- \*\*No "Skip" or "Later" option\*\* (blocking update)

\*\*Rationale (info banner):\*\*  
"This update includes critical security fixes and is required to continue working."

\*\*Edge case (if store not accessible):\*\*  
\- \*\*Manual download link (v2):\*\* "Download APK" (Android only, enterprise distribution)

\*\*\*

\#\# MODULE DR-7 COMPLETE: OFFLINE & ERROR STATES ✓

\*\*\*

\# PART IV: OFFLINE ARCHITECTURE

\*\*\*

\#\# 11\. OFFLINE-FIRST TECHNICAL ARCHITECTURE

\#\#\# 11.1 Core Principle

\*\*"Business operations cannot stop when the signal drops."\*\*\[1\]

All critical workflows must function without internet:  
\- Pre-trip validation (package scanning)  
\- Navigation (cached maps)  
\- POD capture (GPS \+ photo \+ signature)  
\- COD payment recording  
\- Settlement QR generation\[1\]

\#\#\# 11.2 Local Storage Strategy

\*\*Technology Stack:\*\*

\*\*React Native (Recommended):\*\*  
\- \*\*AsyncStorage:\*\* Key-value storage for simple data (tokens, settings)  
\- \*\*SQLite (react-native-sqlite-storage):\*\* Structured data (deliveries, transactions)  
\- \*\*File System (react-native-fs):\*\* Images, PDFs (POD photos, receipts)

\*\*Flutter (Alternative):\*\*  
\- \*\*SharedPreferences:\*\* Key-value storage  
\- \*\*Sqflite:\*\* SQLite database  
\- \*\*path\_provider:\*\* File system access

\*\*\*

\#\#\# 11.3 Database Schema (SQLite)

\*\*Table: deliveries\*\*  
\`\`\`sql  
CREATE TABLE deliveries (  
  id TEXT PRIMARY KEY,  
  order\_id TEXT NOT NULL,  
  customer\_name TEXT,  
  address TEXT,  
  gps\_lat REAL,  
  gps\_long REAL,  
  cod\_amount REAL,  
  status TEXT, \-- 'pending', 'delivered', 'failed'  
  proof\_captured BOOLEAN DEFAULT 0,  
  synced BOOLEAN DEFAULT 0,  
  created\_at DATETIME DEFAULT CURRENT\_TIMESTAMP,  
  updated\_at DATETIME  
);  
\`\`\`

\*\*Table: pod\_proofs (Proof of Delivery)\*\*  
\`\`\`sql  
CREATE TABLE pod\_proofs (  
  id TEXT PRIMARY KEY,  
  delivery\_id TEXT,  
  gps\_lat REAL NOT NULL,  
  gps\_long REAL NOT NULL,  
  gps\_accuracy REAL,  
  photo\_path TEXT, \-- Local file path  
  signature\_path TEXT,  
  customer\_otp TEXT, \-- If applicable  
  timestamp DATETIME DEFAULT CURRENT\_TIMESTAMP,  
  synced BOOLEAN DEFAULT 0,  
  FOREIGN KEY (delivery\_id) REFERENCES deliveries(id)  
);  
\`\`\`

\*\*Table: cash\_transactions\*\*  
\`\`\`sql  
CREATE TABLE cash\_transactions (  
  id TEXT PRIMARY KEY,  
  delivery\_id TEXT,  
  amount\_due REAL NOT NULL,  
  amount\_received REAL NOT NULL,  
  change\_given REAL NOT NULL,  
  transaction\_type TEXT, \-- 'cod', 'prepaid'  
  timestamp DATETIME DEFAULT CURRENT\_TIMESTAMP,  
  synced BOOLEAN DEFAULT 0,  
  FOREIGN KEY (delivery\_id) REFERENCES deliveries(id)  
);  
\`\`\`

\*\*Table: sync\_queue\*\*  
\`\`\`sql  
CREATE TABLE sync\_queue (  
  id TEXT PRIMARY KEY,  
  event\_type TEXT NOT NULL, \-- 'delivery\_complete', 'photo\_upload', 'cash\_transaction'  
  payload TEXT NOT NULL, \-- JSON string  
  retry\_count INTEGER DEFAULT 0,  
  status TEXT DEFAULT 'queued', \-- 'queued', 'syncing', 'failed', 'synced'  
  created\_at DATETIME DEFAULT CURRENT\_TIMESTAMP,  
  last\_attempt\_at DATETIME  
);  
\`\`\`

\*\*\*

\#\#\# 11.4 Sync Queue Management

\*\*Queue Priority (High to Low):\*\*  
1\. \*\*Settlement signatures\*\* (critical \- blocks next shift)  
2\. \*\*Delivery completions with COD\*\* (financial impact)  
3\. \*\*POD photos\*\* (proof required for disputes)  
4\. \*\*Failed delivery reports\*\* (affects route status)  
5\. \*\*GPS breadcrumbs\*\* (performance tracking, low priority)

\*\*Sync Strategy:\*\*

\*\*Immediate sync (if online):\*\*  
\- Delivery completion → Sync within 5 seconds  
\- Cash transaction → Sync within 3 seconds  
\- Settlement signature → Sync immediately (blocking)

\*\*Batched sync (if offline):\*\*  
\- Queue events locally  
\- When connection restored:  
  1\. Sort queue by priority  
  2\. Sync high-priority first  
  3\. Show progress: "Syncing 8 events... (3/8 complete)"  
  4\. Retry failed events with exponential backoff

\*\*Conflict resolution:\*\*  
\- If server rejects event (409 Conflict): Open DR-73 resolution modal  
\- If event outdated (server has newer data): Auto-accept server version (unless cash-related)

\*\*\*

\#\#\# 11.5 Image Compression & Optimization

\*\*Challenge:\*\* POD photos can be 5-10 MB each. Upload on 3G/4G networks slow/expensive.

\*\*Solution: Multi-tier compression strategy\*\*

\*\*Tier 1: Capture (highest quality)\*\*  
\- \*\*Resolution:\*\* Device native (e.g., 4032×3024 on iPhone 12\)  
\- \*\*Format:\*\* JPEG (quality 95%)  
\- \*\*Use case:\*\* Dispute resolution (zoom into package label)

\*\*Tier 2: Display (medium quality)\*\*  
\- \*\*Resolution:\*\* 1920×1080 (Full HD)  
\- \*\*Format:\*\* JPEG (quality 80%)  
\- \*\*Use case:\*\* App preview thumbnails  
\- \*\*Compression:\*\* Reduce 5 MB → 800 KB

\*\*Tier 3: Upload (optimized)\*\*  
\- \*\*Resolution:\*\* 1280×720 (HD)  
\- \*\*Format:\*\* JPEG (quality 70%)  
\- \*\*Use case:\*\* Backend storage, Control Tower viewing  
\- \*\*Compression:\*\* Reduce 5 MB → 300 KB  
\- \*\*Upload:\*\* This version syncs to server\[1\]

\*\*Implementation (React Native):\*\*  
\`\`\`javascript  
import ImageResizer from 'react-native-image-resizer';

async function compressPhoto(originalPath) {  
  const compressed \= await ImageResizer.createResizedImage(  
    originalPath,  
    1280, // width  
    720,  // height  
    'JPEG',  
    70,   // quality (0-100)  
    0,    // rotation  
    null  // outputPath (auto)  
  );  
  return compressed.uri; // Upload this version  
}  
\`\`\`

\*\*Progressive upload (v2):\*\*  
\- Upload thumbnail first (50 KB, instant) → Delivery marked "complete"  
\- Upload full quality later (when WiFi available) → Background sync

\*\*\*

\#\#\# 11.6 GPS Breadcrumb Tracking (Offline)

\*\*Challenge:\*\* Track driver route even when offline (for performance analytics).

\*\*Solution: Local GPS logging\*\*

\*\*Collection frequency:\*\*  
\- \*\*On route:\*\* Log GPS every 30 seconds (battery-efficient)  
\- \*\*Stationary:\*\* Log GPS every 5 minutes  
\- \*\*Low battery (\<20%):\*\* Log GPS every 2 minutes (reduce frequency)

\*\*Data structure:\*\*  
\`\`\`json  
{  
  "breadcrumbs": \[  
    {  
      "timestamp": "2024-12-26T10:15:32Z",  
      "lat": 33.5731,  
      "long": \-7.6114,  
      "accuracy": 5.2,  
      "speed": 12.5, // km/h  
      "battery": 87 // %  
    }  
  \]  
}  
\`\`\`

\*\*Storage limit:\*\*  
\- Max 1000 breadcrumbs per route (approx 50 KB)  
\- If exceeded: Drop oldest (keep last 1000\)

\*\*Sync strategy:\*\*  
\- Compress breadcrumbs into single JSON array  
\- Upload when route complete (low priority)  
\- If offline: Queue for next sync (can wait 24 hours)

\*\*Use case in Control Tower:\*\*  
\- CT-43 Route Details: Show driver's actual path vs planned route  
\- CT-61 Performance: Calculate "backtracking score" (efficiency metric)

\*\*\*

\#\#\# 11.7 Offline Settlement Flow (Critical Path)

\*\*Scenario:\*\* Driver returns to depot, but warehouse has no WiFi.\[1\]

\*\*Offline settlement workflow:\*\*

1\. \*\*Driver: Display Settlement QR (DR-51)\*\*  
   \- QR generated at route start (cached locally)\[1\]  
   \- Displays offline: "OFFLINE \- PENDING SYNC" watermark

2\. \*\*Supervisor: Scans QR in CT-51 (also offline)\*\*  
   \- Control Tower has cached driver expected cash amount  
   \- Supervisor counts cash denomination-by-denomination  
   \- Variance calculated locally  
   \- Both sign digitally (biometric)\[1\]  
   \- Settlement receipt generated as PDF (bilingual)\[1\]  
   \- Marked "OFFLINE SETTLEMENT \#SET-2024-1226-0034-OFFLINE"

3\. \*\*When WiFi returns (both devices):\*\*  
   \- Driver app syncs settlement signature  
   \- Control Tower syncs settlement record  
   \- Backend validates: Driver signature \+ Supervisor signature match  
   \- Settlement marked "VERIFIED ✓" in CT-62 Audit Log  
   \- If mismatch: Flag for manual review (rare, integrity check)

\*\*Key offline capabilities:\*\*  
\- QR code generation (no internet needed)\[1\]  
\- Denomination counting (local calculation)  
\- Dual signatures (device biometric auth)\[1\]  
\- PDF receipt generation (embedded fonts)\[1\]

\*\*What requires online (can wait):\*\*  
\- Push notification to Ops Manager (settlement complete)  
\- Debt record creation (if variance)\[1\]  
\- Driver performance score update

\*\*\*

\#\#\# 11.8 Cache Invalidation & Data Freshness

\*\*Challenge:\*\* Offline data can become stale (e.g., route changed by dispatcher while driver offline).

\*\*Solution: Timestamp-based cache invalidation\*\*

\*\*Cache TTL (Time To Live):\*\*  
\- \*\*Route data:\*\* 8 hours (duration of shift)  
\- \*\*Customer addresses:\*\* 30 days (rarely change)  
\- \*\*Driver profile:\*\* 7 days  
\- \*\*Settlement QR:\*\* 24 hours (expires after)\[1\]

\*\*Sync-on-reconnect:\*\*  
1\. When connection restored:  
   \- Check server timestamp: \`/api/drivers/{id}/last-modified\`  
   \- If server timestamp \> local cached timestamp:  
     \- Fetch fresh data  
     \- Show notification: "Route updated by dispatcher. Review changes."  
2\. If critical change (e.g., delivery removed from route):  
   \- Show modal: "Order \#ORD-5678 was cancelled. Do not deliver."

\*\*Conflict prevention:\*\*  
\- Before going offline: Fetch latest route snapshot  
\- Store snapshot timestamp  
\- On reconnect: Compare timestamps  
\- If mismatch: Warn driver before continuing

\*\*\*

\#\#\# 11.9 Battery Optimization (GPS \+ Camera Drain)

\*\*Challenge:\*\* GPS \+ camera usage drains battery fast. Drivers work 8-hour shifts.

\*\*Optimizations:\*\*

\*\*GPS:\*\*  
\- \*\*Accuracy mode:\*\* "Balanced" (10-50m accuracy, vs "High" 5-10m)  
\- \*\*Update frequency:\*\* 30s during route (vs 10s "High")  
\- \*\*Geofencing:\*\* Use iOS/Android geofencing APIs (low-power)  
  \- Trigger depot arrival (DR-50) without constant polling  
\- \*\*Background tracking:\*\* Reduce frequency to 2 min when app backgrounded

\*\*Camera:\*\*  
\- \*\*Preview resolution:\*\* 720p (vs 1080p native)  
\- \*\*Flash:\*\* Auto (only when needed)  
\- \*\*Video off:\*\* Disable video recording (photos only)

\*\*Display:\*\*  
\- \*\*Auto-brightness:\*\* Dim screen after 30s inactivity  
\- \*\*Dark mode (v2):\*\* Reduce OLED power consumption

\*\*Network:\*\*  
\- \*\*Batch uploads:\*\* Upload 5 photos at once (vs 1 by 1\)  
\- \*\*WiFi-only mode (optional):\*\* Defer non-critical uploads until WiFi

\*\*Estimated battery life:\*\*  
\- Typical usage: 8-hour shift uses \~60-70% battery  
\- Heavy usage (GPS always-on \+ frequent photos): 80-90%  
\- Recommendation: 4000mAh+ battery phones

\*\*\*

\#\# 12\. CLOSING SUMMARY

\#\#\# 12.1 Driver App Complete Screen Inventory

\*\*Total Screens:\*\* 60 screens across 7 modules

| Module | Screens | Critical Paths |  
|--------|---------|----------------|  
| \*\*DR-0: Auth & Onboarding\*\* | 8 | Login, biometric setup, device binding \[1\] |  
| \*\*DR-1: Pre-Trip & Route Start\*\* | 5 | Package scanning (mandatory), QR generation \[1\] |  
| \*\*DR-2: Navigation & Delivery\*\* | 12 | Route list, GPS navigation, delivery attempt |  
| \*\*DR-3: Proof of Delivery\*\* | 8 | GPS \+ photo \+ signature \+ OTP capture \[1\] |  
| \*\*DR-4: Cash Management\*\* | 6 | Running balance, COD payment, change calculator \[1\] |  
| \*\*DR-5: End-of-Shift & Settlement\*\* | 7 | Settlement QR, dual signatures, bilingual receipt \[1\] |  
| \*\*DR-6: Profile & Support\*\* | 5 | Performance, settings, help |  
| \*\*DR-7: Offline & Error States\*\* | 9 | Offline banner, GPS errors, sync queue \[1\] |

\*\*\*

\#\#\# 12.2 Technical Stack Recommendation

\*\*Framework:\*\* React Native 0.72+ (cross-platform, mature ecosystem)

\*\*Core Libraries:\*\*  
\- \*\*Navigation:\*\* React Navigation 6  
\- \*\*State Management:\*\* Redux Toolkit or Zustand  
\- \*\*Offline Storage:\*\* AsyncStorage \+ SQLite (react-native-sqlite-storage)  
\- \*\*Camera:\*\* react-native-camera or Expo Camera  
\- \*\*Image Processing:\*\* react-native-image-resizer  
\- \*\*Maps:\*\* react-native-maps (Google Maps)  
\- \*\*Biometric:\*\* react-native-biometrics  
\- \*\*QR Code:\*\* react-native-qrcode-scanner  
\- \*\*Signature:\*\* react-native-signature-canvas  
\- \*\*PDF:\*\* react-native-pdf or react-native-html-to-pdf

\*\*Backend Integration:\*\*  
\- \*\*API:\*\* REST \+ WebSocket (for real-time updates from Control Tower)  
\- \*\*Auth:\*\* JWT (access \+ refresh tokens, 8-hour expiry)\[1\]  
\- \*\*File Upload:\*\* Multipart form-data (chunked uploads for large files)

\*\*\*

\#\#\# 12.3 Development Phasing

\*\*Phase 1: MVP (3 months)\*\*  
\*\*Core workflows only:\*\*  
\- DR-0: Auth (login, biometric, device binding)  
\- DR-1: Pre-trip (package scanning)  
\- DR-2: Route list \+ navigation (basic)  
\- DR-3: POD capture (GPS \+ photo \+ signature)\[1\]  
\- DR-4: Cash management (running balance, COD payment)  
\- DR-5: Settlement (QR \+ signatures)\[1\]  
\- DR-7: Offline mode (sync queue)\[1\]

\*\*Success criteria:\*\*  
\- Driver can complete full shift offline\[1\]  
\- All proof captured (GPS \+ photo \+ signature)\[1\]  
\- Settlement works without internet\[1\]

\*\*\*

\*\*Phase 2: Enhancement (2 months)\*\*  
\*\*Add:\*\*  
\- DR-2: Failed delivery flows (DR-33)  
\- DR-4: Cash shortage reporting (DR-45)  
\- DR-6: Performance dashboard (DR-62)  
\- DR-7: All error states (GPS, conflicts, etc.)

\*\*Success criteria:\*\*  
\- Failed delivery properly documented (proof of attempt)\[1\]  
\- Driver can proactively report cash issues\[1\]  
\- Performance visible to driver (transparency)

\*\*\*

\*\*Phase 3: Optimization (2 months)\*\*  
\*\*Add:\*\*  
\- DR-2: Batch delivery mode (DR-37)  
\- DR-4: Denomination breakdown (DR-41)  
\- DR-6: In-app help (DR-63)  
\- Background GPS optimization  
\- Image compression tuning

\*\*Success criteria:\*\*  
\- Battery lasts full 8-hour shift  
\- Upload bandwidth reduced 70% (compression)  
\- Driver satisfaction \>80% (NPS)

\*\*\*

\#\#\# 12.4 Critical Success Factors

\*\*1. Offline Reliability\*\*  
\- Target: 100% of critical workflows work offline\[1\]  
\- Metric: 0 failed deliveries due to "no internet"

\*\*2. GPS Accuracy\*\*  
\- Target: ±10 meters accuracy for POD\[1\]  
\- Metric: \<1% disputed deliveries due to GPS

\*\*3. Photo Proof Quality\*\*  
\- Target: Package label readable when zoomed  
\- Metric: \<2% disputes due to unclear photo

\*\*4. Battery Life\*\*  
\- Target: 8-hour shift on single charge (typical usage)  
\- Metric: \<5% of drivers reporting mid-shift battery death

\*\*5. Settlement Speed\*\*  
\- Target: \<3 minutes from depot arrival to settlement complete\[1\]  
\- Metric: Avg settlement time tracked in CT-55

\*\*\*

\#\#\# 12.5 Final Hard Truth

\*\*Your Driver App is not a "feature"—it's the frontline enforcement mechanism.\*\* Every second a driver can fake a delivery, skip a signature, or pocket cash is a second your Control Tower's enforcement spine is paralyzed.\[1\]

\*\*If your POD capture can be completed in 30 seconds without GPS, photo, and signature all verified, you've built a theater security system, not a trust engine.\*\*\[1\]

\*\*If your offline mode "queues" data but doesn't validate data integrity when syncing, you've built a data loss pipeline, not a resilience layer.\*\*\[1\]

\*\*If your settlement flow lets a driver leave the depot without dual signatures (driver \+ supervisor), you've built a dispute factory, not a cash reconciliation system.\*\*\[1\]

\*\*The Control Tower tracks. The Driver App enforces. Build accordingly.\*\*

\*\*\*

\#\# END OF WAZN DRIVER APP SPECIFICATIONS

