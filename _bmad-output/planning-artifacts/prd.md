---
stepsCompleted: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]
inputDocuments:
  - 'DOCS/IMPLEMENTATION_PLAN.md'
  - 'docs/project-overview.md'
  - 'docs/architecture.md'
  - 'docs/source-tree-analysis.md'
  - 'docs/development-guide.md'
  - 'docs/index.md'
documentCounts:
  brief: 0
  research: 0
  brainstorming: 0
  projectDocs: 6
workflowType: 'prd'
lastStep: 2
projectType: 'brownfield'
---

# Product Requirements Document - WAZND DRIVER

**Author:** Souhaillahta
**Date:** 2025-12-27

---

## Executive Summary

### Product Vision

WAZND DRIVER is a **mobile delivery driver application** built for logistics companies operating in connectivity-challenged environments. The app enables drivers to manage their complete delivery workflow - from pre-shift route download through end-of-day settlement - with **offline-first reliability** ensuring uninterrupted operation regardless of network availability.

**Core Value Proposition:** Drivers never have to worry about connectivity. The app works seamlessly online or offline, syncing data when connectivity returns, allowing them to focus on what matters: delivering packages on time.

### Problem Statement

**Current Challenges for Delivery Drivers:**

1. **Connectivity Dependence:** Most delivery apps become unusable in poor network areas, leaving drivers stranded mid-shift
2. **Fragmented Workflows:** Drivers juggle multiple tools (route management, navigation, proof of delivery, cash handling) across different apps
3. **Data Loss Risks:** When apps crash or lose connectivity mid-delivery, critical delivery data (signatures, photos, GPS) is lost
4. **Poor Offline UX:** Apps that "support offline" typically have degraded experiences or limited functionality
5. **Language Barriers:** Many delivery apps don't support local languages (French/Arabic) or RTL layouts
6. **Manual Settlement:** End-of-day cash reconciliation and settlement processes are often manual, error-prone, and time-consuming

**Business Impact:** Inefficient workflows, lost delivery data, poor driver experience, delayed settlements, and operational complexity for logistics companies.

### Solution Overview

WAZND DRIVER provides a **unified, offline-first mobile application** that covers the complete driver workflow:

- **Phase 0-1:** Identity & Access - Secure authentication with device binding and biometric support
- **Phase 2:** Offline Architecture - SQLite database with background sync ensures reliability
- **Phase 3:** Pre-Shift - Route download, pre-trip checklist, QR package scanning
- **Phase 4:** Delivery Execution - Route navigation, POD capture (photos, signatures, GPS)
- **Phase 5:** Financial Management - Cash ledger, change calculator, settlement QR
- **Phase 6:** Profile & Support - Settings, language toggle, conflict resolution

**Technical Approach:**
- **Platform:** React Native (iOS + Android) for cross-platform efficiency
- **Architecture:** Feature-based modular design with vertical slice methodology
- **Data Strategy:** Offline-first with SQLite as source of truth, API sync when available
- **Languages:** French & Arabic with RTL support from day one
- **Development:** Mock-first with strict TypeScript for type safety

### What Makes This Special

**Offline-First Reliability:**
- SQLite database as single source of truth (not the API)
- Drivers work seamlessly regardless of connectivity
- Background sync queue with automatic retry logic
- No data loss, no stranded drivers

**Vertical Slice Efficiency:**
- Build complete features end-to-end (UI + Logic + Database + Sync)
- Every story delivers working software, not partial components
- Faster value delivery and easier testing

**Driver-Centric User Experience:**
- 8-phase workflow maps exactly to how drivers work
- From pre-shift through settlement - one app, one workflow
- Reduced cognitive load with intuitive screen flow
- HTML prototypes validated across all major workflows

**Market-Ready Localization:**
- French & Arabic with RTL support built-in
- Reflects target market (North Africa/Morocco logistics)
- Not an afterthought - core design principle

**Developer Velocity:**
- Mock-first development enables parallel frontend/backend
- Strict TypeScript eliminates entire classes of bugs
- Feature modules allow independent team scaling
- Clear documentation reduces onboarding time

### Project Classification

**Technical Type:** Mobile App (React Native - iOS & Android)
**Domain:** Logistics & Delivery Management
**Complexity:** High (multi-phase, offline-first, sync architecture, geolocation, camera, biometrics)
**Project Context:** Brownfield - Phase 1 complete, continuing implementation

---

## Success Criteria

Success for WAZND DRIVER is measured across three interconnected dimensions: **User Success** (driver experience), **Business Success** (logistics company outcomes), and **Technical Success** (system reliability and performance). All three must work together in balance.

### User Success

**Driver Experience Metrics:**

1. **Workflow Efficiency:**
   - Drivers complete their daily delivery route **20-30% faster** compared to manual/paper processes
   - Pre-shift preparation (route download, checklist, scanning) takes **<10 minutes**
   - End-of-day settlement completes in **<15 minutes** (manual reconciliation often takes 1+ hours)

2. **Reliability & Peace of Mind:**
   - **Zero data loss** - drivers never lose delivery data (POD, signatures, photos) due to connectivity issues
   - App works seamlessly in **offline mode for entire shifts** (4-8 hours) without degradation
   - Drivers feel confident working in poor connectivity areas (rural zones, basements, underground)

3. **Reduced Stress & Cognitive Load:**
   - **Single app, single workflow** - no task-switching between multiple tools
   - Intuitive screen flow matches how drivers think (pre-shift → route → deliver → settle)
   - **Settlement accuracy** - automatic cash ledger calculation eliminates manual errors and disputes
   - Clear visibility into route progress and remaining deliveries

**"Aha!" Moments:**
- First time a driver completes a delivery in airplane mode and sees it sync when connectivity returns
- First time settlement QR code generates instantly without manual calculations
- First time they work an entire shift with zero app crashes or data loss

### Business Success

**Operational Excellence Metrics:**

1. **Driver Adoption & Engagement:**
   - **90%+ driver adoption** within 3 months of deployment
   - Drivers actively use the app for **95%+ of their deliveries** (not workarounding with paper/phone calls)
   - **4.5+ star app store rating** from drivers within 6 months

2. **Delivery Performance:**
   - **15-25% reduction in failed deliveries** due to better navigation and workflow support
   - **30% reduction in delivery disputes** (proof of delivery: GPS, photos, signatures)
   - **Improved on-time delivery rate** by 10-15% through better route management

3. **Operational Efficiency:**
   - **50% reduction in settlement processing time** (from hours to minutes)
   - **Eliminated manual data entry** - all delivery data captured digitally and synced
   - **Real-time visibility** into driver location and delivery status for dispatch teams
   - **Reduced overhead** in customer service (fewer "where's my package?" calls)

4. **Business ROI:**
   - **Payback period <6 months** through operational efficiency gains
   - **Scalable to 100+ drivers** without significant overhead increase
   - **Competitive differentiation** in logistics market through superior driver experience

### Technical Success

**System Reliability & Performance Metrics:**

1. **Offline-First Reliability:**
   - **99.9% data integrity** - zero data loss in offline scenarios
   - **95%+ sync success rate** on first attempt when connectivity restored
   - **Automatic retry logic** resolves 98%+ of sync failures without driver intervention

2. **Application Stability:**
   - **<1% crash rate** across all driver sessions
   - **<3 second app launch time** on mid-range devices
   - **Smooth 60fps animations** on all critical screens (navigation, delivery list, settlement)

3. **Data Synchronization:**
   - **Background sync** completes within 30 seconds when connectivity restored
   - **Conflict resolution** handles 99%+ of scenarios automatically (last-write-wins with timestamps)
   - **Sync queue** processes 100+ delivery records without performance degradation

4. **Platform Coverage:**
   - **iOS 13+ and Android 8+** support (covers 95%+ of active devices)
   - **Consistent UX** across platforms (React Native cross-platform efficiency)
   - **Native feature integration**: camera (POD photos), biometrics (auth), GPS (navigation), geofencing (depot return)

### Measurable Outcomes

**Phase 1 Success (Current - Identity & Access):**
- ✅ Drivers can log in securely (email/password + biometric option)
- ✅ Device binding prevents unauthorized access
- ✅ Session persistence reduces re-authentication friction

**Phase 2 Success (Offline Architecture):**
- **Target:** Database layer supports 500+ delivery records with <100ms query response
- **Target:** Sync queue processes 100 records in <30 seconds when connectivity restored
- **Target:** Offline banner visibility clearly communicates connectivity state

**Phase 3 Success (Pre-Shift):**
- **Target:** Route download completes in <30 seconds (typical route: 30-50 deliveries)
- **Target:** Pre-trip checklist validates all packages in <5 minutes (QR scanning)
- **Target:** Drivers start shifts with 100% inventory accuracy

**Phase 4 Success (Delivery Execution):**
- **Target:** 95%+ deliveries completed with full POD capture (GPS + photo + signature)
- **Target:** Average delivery time reduced by 2-3 minutes per stop
- **Target:** Navigation integration (Google Maps/Waze) reduces wrong turns by 40%

**Phase 5 Success (Financial Management):**
- **Target:** Cash ledger calculates balances in real-time with 100% accuracy
- **Target:** Settlement generation takes <2 minutes (vs. 1+ hour manual)
- **Target:** 90% reduction in cash reconciliation disputes

**Phase 6 Success (Profile & Support):**
- **Target:** Language toggle (FR/AR) works seamlessly with RTL support
- **Target:** 95%+ of sync conflicts resolved automatically
- **Target:** Driver onboarding takes <15 minutes (app setup + training)

---

## Product Scope

### MVP - Minimum Viable Product

**Phases 0-2: Foundation & Offline Architecture**

**Must-Have for Driver Utility:**
- ✅ Secure authentication (email/password + device binding + biometric)
- ✅ Offline-first database layer (SQLite with deliveries and sync queue)
- ✅ Background sync worker with retry logic
- ✅ Connectivity monitoring (offline banner)
- ✅ French & Arabic localization with RTL support

**MVP Success Criteria:**
- Drivers can log in and use the app completely offline for a full shift
- Data syncs automatically when connectivity returns
- Zero data loss in offline scenarios

**Timeline:** ~4-6 weeks (Phase 0 complete, Phase 1 complete, Phase 2 in progress)

### Growth Features (Post-MVP)

**Phases 3-4: Pre-Shift & Delivery Execution**

**Competitive Differentiation:**
- Route download and pre-trip checklist with QR package scanning
- Smart route sequencing and navigation integration (Google Maps/Waze)
- Complete POD capture (GPS coordinates, photos, signatures)
- Delivery stepper workflow (arrived → at customer → proof → complete)

**Growth Success Criteria:**
- Drivers complete 95%+ of deliveries with full POD capture
- 20-30% reduction in delivery time vs. manual/paper processes
- 15-25% reduction in failed deliveries

**Timeline:** ~6-8 weeks

### Vision (Future)

**Phases 5-6: Financial Management & Profile**

**Complete Driver Workflow:**
- Real-time cash ledger with automatic calculation
- Change calculator utility for cash transactions
- Settlement QR code generation (end-of-day handoff)
- Digital signature (dual authentication for settlement)
- Profile dashboard with settings and preferences
- Advanced conflict resolution for sync edge cases

**Vision Success Criteria:**
- 50% reduction in settlement processing time
- 90% reduction in cash reconciliation disputes
- 90%+ driver adoption with 4.5+ star rating
- Holistic improvement across efficiency, reliability, and experience

**Timeline:** ~4-6 weeks

**Total Implementation Timeline:** ~14-20 weeks for complete 6-phase vision

---

## Scope Strategy

**All Phases Required for Complete Value:**

Unlike products where MVP is sufficient for initial launch, WAZND DRIVER's value proposition depends on the **complete end-to-end workflow**. Drivers need:

- Phase 1-2 to **trust** the app (no data loss, offline reliability)
- Phase 3-4 to **be productive** (efficient delivery execution)
- Phase 5-6 to **finish stress-free** (accurate settlement, profile management)

**Phased Rollout Strategy:**
1. **Internal Beta** (Phases 0-2): Validate offline-first architecture with 5-10 friendly drivers
2. **Pilot Launch** (Phases 0-4): Deploy to single depot/region with 20-30 drivers
3. **Full Launch** (All 6 Phases): Organization-wide rollout with complete workflow

**No "Nice-to-Have" Features:**
Every phase in the 6-phase plan directly contributes to driver success and business ROI. The modular architecture allows incremental delivery, but all phases are essential for the complete vision.

---

## User Journeys

WAZND DRIVER serves delivery drivers as the primary user, with the **Control Tower** (web app for dispatch/operations) and **Warehouse App** (depot operations) as supporting systems in the logistics ecosystem.

### Journey 1: Ahmed - A Typical Delivery Day (Success Path)

**Character Profile:**
- **Name:** Ahmed Benali
- **Age:** 32
- **Role:** Delivery driver in Casablanca
- **Experience:** 3 years, 40-50 deliveries per day
- **Pain Points:** App crashes in poor connectivity, loses delivery data, 90-minute manual settlement, calculation errors
- **Goals:** Complete route efficiently, work offline without issues, finish settlement quickly

**Opening Scene - The Current Pain:**

Ahmed starts his day at 7 AM at the depot. His current delivery app is slow to load, loses GPS signal in buildings, and crashes twice during his shift. When he tries to complete deliveries in underground parking garages or basements, the app shows "network error" and he can't capture proof of delivery.

The **Warehouse App** shows inventory but doesn't sync properly with his driver app. The **Control Tower** web dashboard shows his location, but he can't receive route updates because his app loses connectivity.

At end of day, he spends 90 minutes manually reconciling cash payments with delivery records, often making calculation errors that lead to disputes with his manager.

**Rising Action - Discovering WAZND DRIVER:**

Ahmed's company deploys the new WAZND DRIVER ecosystem. While warehouse staff uses the **Warehouse App** to scan and prepare 45 packages for Ahmed's route, the **Control Tower** system automatically assigns him an optimized route.

On Ahmed's driver app, he downloads his route (pre-loaded by Control Tower) while on WiFi at the depot. The pre-trip checklist lets him scan packages with QR codes - and because the **Warehouse App** already scanned all packages during loading, his app confirms 100% inventory match in 8 minutes instead of the usual 15.

**Climax - The Breakthrough Moment:**

The "aha!" moment comes when Ahmed completes a delivery in an underground parking garage with zero signal. He captures the customer's signature and takes a proof photo. The app shows "Saved locally - will sync when connected." He worries the data is lost, but continues his route.

When he drives back above ground, the offline banner switches to "Online - syncing 3 records..." and within seconds, all his delivery data is uploaded to the server. Behind the scenes, his driver app syncs with **Control Tower**, which instantly updates delivery status. The customer service team can see his progress in real-time on the Control Tower dashboard, even though Ahmed's phone was offline for 20 minutes.

Ahmed realizes he can work his entire shift without ever worrying about connectivity.

**Resolution - New Reality:**

At end of day, instead of 90 minutes of manual settlement, Ahmed opens the app and sees his cash ledger perfectly calculated (45 deliveries, 12 cash payments, 3 returns). He taps "Generate Settlement QR," walks to the depot manager who uses **Warehouse App** to scan the QR code. The Warehouse App validates all deliveries against the inventory loaded that morning, and settlement completes in 12 minutes.

Ahmed drives home 75 minutes earlier than usual, thinking "Finally, an app that actually works in the real world."

---

### Journey 2: Fatima - Handling Delivery Issues and Disputes (Edge Cases)

**Character Profile:**
- **Name:** Fatima Zahra
- **Age:** 28
- **Role:** Delivery driver, 6 months experience
- **Route Type:** Complex urban deliveries (apartments, businesses, gated communities)
- **Pain Points:** Can't report issues properly, no evidence for disputes, "her word vs. customer's word" situations
- **Goals:** Handle exceptions gracefully, protect herself from false claims, resolve issues efficiently

**Story - Handling Real-World Problems:**

Fatima arrives at a customer location for the 3rd delivery of her route. The customer isn't home, and the gated community won't let her leave the package at the door. In her old app, she'd have to call dispatch, wait on hold, and manually explain the situation.

With WAZND DRIVER, she taps "Issue" on the delivery screen, selects "Customer not available," takes a photo of the building entrance as proof, and adds a voice note: "Left building at 10:45 AM, can't access gate."

The app saves everything locally (she's in a basement parking area with no signal). When she drives back above ground, the app syncs to **Control Tower**, which automatically flags the delivery for follow-up. The dispatch team sees her photo and note, can contact the customer, and update the delivery attempt - all without Fatima having to make a phone call.

**Dispute Resolution:**

Later in the week, a customer claims a package was damaged upon delivery and demands a refund. Fatima uses the app to show:
- GPS coordinates proving she was at the correct location
- Timestamp showing delivery was completed on time
- Photos of the intact package at delivery
- Customer's digital signature acknowledging receipt

The **Control Tower** system has a complete audit trail synced from Fatima's driver app. The dispute is resolved in Fatima's favor in minutes, not hours. She feels protected and empowered by the system.

---

### Journey Requirements Summary

**Ahmed's Journey (Success Path) Reveals:**

1. **Route Download & Pre-Trip Workflow:**
   - Fetch assigned routes from Control Tower API
   - Package scanning integration with Warehouse App inventory data
   - Pre-trip checklist validates inventory matches
   - QR code scanning for rapid package verification

2. **Offline-First Delivery Execution:**
   - POD capture (GPS, photo, signature) works without connectivity
   - Local storage as source of truth
   - Background sync when connectivity restored
   - Real-time status updates to Control Tower when online

3. **Settlement & Handoff:**
   - Automatic cash ledger calculation
   - Settlement QR generation
   - Integration with Warehouse App for validation
   - Dual-authentication settlement workflow

**Fatima's Journey (Edge Cases) Reveals:**

1. **Exception Handling:**
   - Issue reporting workflow (customer unavailable, wrong address, damaged goods)
   - Photo and voice note capture for evidence
   - Offline support for issue reporting
   - Multiple issue types and categorization

2. **Audit Trail & Dispute Resolution:**
   - Complete delivery history with timestamps
   - GPS coordinates as location proof
   - Photo evidence captured at delivery
   - Digital signatures for acknowledgment
   - Integration with Control Tower for dispute review

3. **Communication with Control Tower:**
   - Automatic issue flagging for dispatch follow-up
   - Real-time updates when connectivity available
   - Audit trail accessible to customer service team

**Cross-Journey Requirements:**

- **Biometric Authentication:** Quick, secure access to driver app (Phase 1)
- **Device Binding:** Prevents unauthorized access, one driver per device
- **Offline-First Architecture:** Core enabler for both journeys
- **Background Sync:** Seamless data synchronization with Control Tower
- **Dual-Language Support:** French & Arabic with RTL for both Ahmed and Fatima
- **Intuitive UX:** Matches driver mental model (pre-shift → route → deliver → settle)

---

## Mobile App Specific Requirements

### Platform Strategy

**Cross-Platform Approach: React Native**

WAZND DRIVER uses **React Native 0.83.1** as the cross-platform framework, enabling single codebase deployment to both iOS and Android. This architectural decision:

- **Reduces development time** by ~40% compared to native development
- **Maintains native performance** through React Native's bridge to native components
- **Simplifies maintenance** with unified JavaScript/TypeScript codebase
- **Enables faster iteration** with hot reload during development

**Platform Support Targets:**
- **iOS:** iOS 13+ (covers 95%+ of active iPhones)
- **Android:** Android 8+ (API level 26+, covers 90%+ of active Android devices)
- **Rationale:** Balances market coverage with development efficiency

### Offline-First Architecture

**Core Differentiator: Full Offline Capability**

WAZND DRIVER's primary value proposition is **uninterrupted operation regardless of connectivity**:

**Architecture Components:**
- **SQLite Database:** Local storage as single source of truth (not API)
- **Background Sync Worker:** Automatic synchronization when connectivity restored
- **Offline Queue:** Stores API requests for batch processing
- **Connectivity Monitoring:** Real-time network status awareness

**Offline Capabilities by Phase:**
- **Phase 1-2:** Authentication persists locally, app functions without server
- **Phase 3:** Route download for offline access, package scanning works offline
- **Phase 4:** Full POD capture (GPS, photos, signatures) without connectivity
- **Phase 5:** Cash ledger calculated locally, settlement QR generated offline

**User Experience:**
- **No difference** between online and offline app behavior
- **Clear indicators** (offline banner) when connectivity is unavailable
- **Automatic sync** when connectivity restored (driver sees "Syncing 3 records...")
- **Zero data loss** guarantee across connectivity transitions

### Device Permissions & Native Features

**Critical Device Capabilities**

WAZND DRIVER integrates deeply with device hardware for delivery operations:

**1. Camera Access (Critical)**
- **Purpose:** POD photos, QR code scanning for package verification
- **Permission Flow:** In-app rationale → system permission prompt → grant/deny handling
- **Fallback:** Manual entry if camera permission denied (with degraded UX)
- **Privacy:** Photos stored locally, encrypted, synced only via secure API

**2. GPS / Location Services (Critical)**
- **Purpose:** Delivery tracking, GPS coordinates as POD proof, navigation integration
- **Permission Flow:** "Always allow" location access rationale
- **Background Location:** Required for tracking driver progress during deliveries
- **Accuracy:** High-precision GPS for delivery location proof
- **Privacy:** Location data only used for business purposes, stored securely

**3. Biometric Authentication (Phase 1)**
- **Purpose:** Quick, secure login using Face ID / Touch ID
- **Implementation:** `react-native-biometrics` integration
- **Fallback:** Password authentication always available
- **Privacy:** Biometric data never leaves device (uses secure enclave)

**4. QR Code Scanning**
- **Purpose:** Pre-trip package verification, settlement QR generation
- **Implementation:** Camera-based QR scanner (no NFC needed)
- **Performance:** Sub-second scan recognition

**Permission Request Strategy:**
- **Just-in-time requests:** Ask for permissions when feature first needed
- **Clear rationales:** Explain WHY permission is needed before system prompt
- **Graceful degradation:** App remains functional if permission denied (with warnings)

### Push Notification Strategy

**Communication Channels**

WAZND DRIVER uses push notifications for driver awareness without disruption:

**Notification Types:**

**1. Route Assignment (Control Tower → Driver)**
- **Trigger:** New route assigned by dispatch team
- **Content:** "New route assigned: 45 deliveries, start time 8:00 AM"
- **Action:** Opens app to pre-trip checklist

**2. Delivery Issue Alerts (Control Tower → Driver)**
- **Trigger:** Customer inquiry, address correction, urgent delivery
- **Content:** "Action required: Customer call for delivery #23"
- **Action:** Opens app to specific delivery details

**3. Settlement Confirmation**
- **Trigger:** Depot manager scans settlement QR
- **Content:** "Settlement complete - confirmed 45 deliveries, MAD 1,250.00"
- **Action:** Opens app to settlement summary

**4. Connectivity Status**
- **Trigger:** Sync status changes (offline → online)
- **Content:** "Back online - 3 delivery records synced"
- **Action:** None (informational)

**Push Technology:**
- **iOS:** Apple Push Notification Service (APNs)
- **Android:** Firebase Cloud Messaging (FCM)
- **Implementation:** React Native push notification libraries

**Notification Best Practices:**
- **Actionable:** Every notification has relevant next step
- **Non-intrusive:** Avoid disruption during active deliveries
- **Batching:** Group multiple alerts into single notification when possible
- **Quiet Hours:** Respect driver rest periods (no notifications 10 PM - 6 AM)

### App Store Compliance

**App Store & Google Play Policy Adherence**

**Apple App Store Guidelines:**

**1. Data Collection & Privacy**
- **Privacy Policy:** Clearly explains GPS tracking, camera usage, biometric data storage
- **App Privacy "Nutrition Label":** Discloses all data practices in App Store listing
- **User Consent:** Explicit opt-in for location tracking with clear purpose
- **Data Minimization:** Only collect data necessary for delivery operations

**2. Permission Rationales (iOS 14+)**
- **Location:** "Your location is used to track delivery progress and provide proof of delivery"
- **Camera:** "Camera access allows you to capture proof of delivery photos and scan package QR codes"
- **Biometrics:** "Face ID / Touch ID provides quick, secure access to your driver account"
- **Face ID:** Must provide localized, clear explanation before system prompt

**3. Human Interface Guidelines**
- **Native-feeling UI:** Follows iOS design patterns (despite using React Native)
- **Smooth animations:** 60fps target for all transitions
- **Accessibility:** VoiceOver support, dynamic type, high contrast mode

**Google Play Policy Requirements:**

**1. Dangerous Permissions (Android 6+)**
- **Location:** Runtime permission request with clear rationale
- **Camera:** Runtime permission request at first QR scan attempt
- **Storage:** Minimal file access (photos stored in app-specific directories)

**2. Background Location (Android 10+)**
- **Foreground Service:** Required for continuous tracking during deliveries
- **Notification:** Must show persistent notification while tracking
- **Justification:** Clear explanation of why background location is needed

**3. Data Safety Section (Google Play Console)**
- **Data collected:** Location, photos, device ID
- **Data purpose:** Delivery operations, proof of delivery, authentication
- **Data sharing:** Only with Control Tower backend (encrypted)
- **Security practices:** Encryption in transit (HTTPS), encryption at rest (SQLite)

**Compliance Checklist:**

- ✅ Privacy Policy URL in both app stores
- ✅ Permission rationales for all critical permissions
- ✅ Clear data retention and deletion policies
- ✅ Secure data transmission (TLS 1.2+)
- ✅ Local data encryption (device keychain/keystore)
- ✅ User data export capability (GDPR compliance)
- ✅ App Store Review Guidelines adherence
- ✅ Google Play Developer Policy compliance

### Implementation Considerations

**Mobile-Specific Technical Requirements:**

**1. App Performance Targets**
- **Launch Time:** <3 seconds on mid-range devices
- **Sync Performance:** 100 records in <30 seconds when connectivity restored
- **Database Queries:** <100ms for typical delivery record retrieval
- **Animation Frame Rate:** 60fps on all navigation and list scrolling

**2. Storage Management**
- **Database Size:** Budget 50MB for SQLite (500+ delivery records with photos)
- **Photo Storage:** Compress POD photos to <500KB each before local storage
- **Cache Strategy:** LRU cache for recently accessed routes and deliveries
- **Low-Device Handling:** Graceful degradation on devices with <2GB RAM

**3. Background Processing**
- **Sync Worker:** Runs in background when app is suspended (iOS background tasks, Android WorkManager)
- **Location Tracking:** Foreground service with persistent notification during active route
- **Battery Optimization:** Efficient GPS polling, batching API requests

**4. Error Handling**
- **Network Errors:** Retry with exponential backoff, clear error messages
- **Permission Denied:** Graceful degradation with explanation of how to enable in settings
- **Crash Reporting:** Integration with crash reporting (Sentry, Crashlytics)
- **Offline Recovery:** Automatic state restoration when app resumes after crash

---

## Functional Requirements

**This section defines THE CAPABILITY CONTRACT for WAZND DRIVER.** Every feature built will trace back to these requirements. UX designers, architects, and developers will work from this comprehensive inventory.

### Authentication & Security

**FR1:** Drivers can authenticate using email and password credentials
**FR2:** Drivers can authenticate using biometric authentication (Face ID / Touch ID)
**FR3:** Drivers can register their device to bind their account to a single physical device
**FR4:** System maintains persistent authentication sessions across app restarts
**FR5:** System prevents unauthorized access through device binding validation
**FR6:** Drivers can securely log out and clear their session data

### Route Management

**FR7:** Drivers can download assigned routes from Control Tower system
**FR8:** Drivers can view a list of all deliveries in their assigned route
**FR9:** Drivers can view delivery sequence optimized for efficient route completion
**FR10:** Drivers can access navigation to customer locations through integration with external mapping services
**FR11:** System displays route progress tracking (completed, pending, remaining deliveries)
**FR12:** Drivers can view individual delivery details (customer info, address, package details, special instructions)

### Pre-Shift Workflow

**FR13:** Drivers can complete pre-trip checklist to validate inventory before starting route
**FR14:** Drivers can scan package QR codes to verify package inventory against route manifest
**FR15:** System validates that all scanned packages match the assigned route
**FR16:** Drivers can mark their route as "started" to begin delivery execution

### Delivery Execution

**FR17:** Drivers can update delivery status through a multi-step workflow (arrived, at customer, proof captured, completed)
**FR18:** Drivers can capture GPS coordinates as proof of delivery location
**FR19:** Drivers can capture photos as proof of delivery condition
**FR20:** Drivers can capture customer signatures as proof of delivery receipt
**FR21:** System saves all delivery data locally when offline and syncs when connectivity available
**FR22:** Drivers can report delivery exceptions (customer unavailable, wrong address, damaged goods, access issues)
**FR23:** Drivers can add photos and voice notes as supporting evidence for delivery exceptions
**FR24:** System maintains complete audit trail for all delivery attempts and status changes

### Financial Management

**FR25:** Drivers can view a real-time cash ledger tracking all cash transactions during their shift
**FR26:** System automatically calculates cash balance including deliveries, returns, and change given
**FR27:** Drivers can access a change calculator utility to determine correct change for cash payments
**FR28:** Drivers can generate a settlement QR code at end of day to complete financial reconciliation
**FR29:** System validates settlement data against delivery records and inventory
**FR30:** Depot managers can scan driver settlement QR codes using Warehouse App to confirm settlement completion

### Offline-First Data Management

**FR31:** System stores all delivery data locally as the primary source of truth
**FR32:** System detects network connectivity status changes in real-time
**FR33:** System queues all API requests when offline and processes them when connectivity restored
**FR34:** System automatically syncs local data with Control Tower when connectivity becomes available
**FR35:** System displays clear connectivity status indicators to drivers
**FR36:** System handles sync conflicts using last-write-wins with timestamp resolution
**FR37:** System guarantees zero data loss across connectivity transitions

### Communication & Notifications

**FR38:** System receives push notifications for route assignments from Control Tower
**FR39:** System receives push notifications for delivery issue alerts requiring driver attention
**FR40:** System receives push notifications for settlement confirmations
**FR41:** System displays connectivity status change notifications
**FR42:** System respects quiet hours (10 PM - 6 AM) and does not send non-urgent notifications

### User Settings & Preferences

**FR43:** Drivers can access a profile dashboard to view their account information
**FR44:** Drivers can toggle between French and Arabic languages
**FR45:** System automatically applies right-to-left (RTL) layout when Arabic language is selected
**FR46:** Drivers can customize app appearance settings (theme, display preferences)
**FR47:** Drivers can view their delivery history and performance statistics

### System Integration

**FR48:** Driver app integrates with Control Tower web app to receive route assignments and send delivery status updates
**FR49:** Driver app integrates with Warehouse App to validate package inventory and complete settlement reconciliation
**FR50:** System provides API endpoints for Control Tower and Warehouse App to query driver status and delivery progress
**FR51:** System supports real-time location tracking for driver monitoring by dispatch teams
**FR52:** System provides audit trail data accessible to customer service teams for dispute resolution

---

## Non-Functional Requirements

NFRs define **HOW WELL** the system must perform. These are quality attributes critical to WAZND DRIVER's success.

### Performance

**App Response Time:**
- App launches within 3 seconds on mid-range mobile devices (2GB RAM, 2018+ devices)
- Screen transitions complete within 500ms
- Database queries return results within 100ms for typical operations (delivery record lookup, route list load)
- QR code scanning recognizes and processes codes within 1 second

**Sync Performance:**
- Background sync processes 100 delivery records within 30 seconds when connectivity restored
- Sync retry attempts use exponential backoff: 30s, 60s, 120s, 300s, 600s
- Connectivity status changes (online/offline) detected and displayed within 2 seconds

**Animation Performance:**
- All list scrolling maintains 60fps on target devices
- Navigation animations run smoothly at 60fps
- Photo capture and display completes within 2 seconds

### Reliability & Availability

**Data Integrity:**
- Zero data loss across connectivity transitions (offline → online → offline)
- 99.9% data integrity for locally stored delivery records
- Automatic state restoration if app crashes during active delivery workflow

**Offline Reliability:**
- App functions identically online or offline (no feature degradation)
- Local database supports 500+ delivery records without performance degradation
- Offline mode supports continuous operation for 8+ hours (typical driver shift duration)

**Sync Reliability:**
- 95%+ sync success rate on first attempt when connectivity restored
- Automatic retry logic resolves 98%+ of sync failures without driver intervention
- Sync queue handles 100+ pending records without data corruption

### Security

**Authentication & Authorization:**
- All API requests authenticated using JWT tokens (expiration: 24 hours)
- Biometric authentication uses device secure enclave (Face ID / Touch ID)
- Device binding prevents account access from unauthorized devices
- Session persistence uses encrypted AsyncStorage

**Data Protection:**
- All data transmitted over HTTPS (TLS 1.2+)
- Location data, photos, and signatures encrypted at rest using SQLCipher
- Biometric data never leaves device (leveraging device secure enclave)
- Device ID stored securely using platform keychain/keystore

**Privacy Compliance:**
- GPS tracking only active during active delivery route
- Camera access requires explicit user permission with in-app rationale
- Location data retention: 90 days, then archived/deleted per company policy
- User can request data export (GDPR compliance) and account deletion

### Scalability

**User Capacity:**
- System supports 100+ concurrent drivers without performance degradation
- Database handles 10,000+ delivery records per day without query performance impact
- API supports 1,000+ sync requests per minute (peak sync after drivers return online)

**Growth Planning:**
- Architecture supports 10x user growth (from 100 to 1,000 drivers) with <10% performance degradation
- Horizontal scaling capability for backend services (Control Tower API)
- Database partitioning strategy for multi-depot deployment

### Integration

**Control Tower Integration:**
- REST API integration for route assignment and status updates
- API response time: <200ms for 95th percentile of requests
- Automatic retry with exponential backoff for failed API calls
- API versioning to support backward compatibility

**Warehouse App Integration:**
- Settlement QR code validation API with <500ms response time
- Package inventory verification API with batch query support
- Real-time inventory synchronization when packages scanned

**External Service Integration:**
- Navigation integration (Google Maps / Waze) with deep linking
- Push notification delivery (APNs for iOS, FCM for Android)
- 99%+ notification delivery success rate for route assignments and alerts

### Usability

**Localization:**
- Complete French and Arabic language support
- Automatic RTL (right-to-left) layout for Arabic
- Language switch applies immediately without app restart
- All text, error messages, and notifications localized

**Device Compatibility:**
- Responsive layout supports screen sizes from 4.7" (iPhone SE) to 6.7" (iPhone Pro Max)
- Touch targets minimum 44x44 pixels for accessibility
- Sufficient color contrast ratio (4.5:1) meets WCAG AA standards
- Graceful degradation on low-end devices (<2GB RAM) with reduced image quality

**Error Handling:**
- Clear, actionable error messages in user's selected language
- Network errors display specific guidance (e.g., "Check your internet connection")
- Graceful degradation when permissions denied (e.g., camera access denied → manual package entry option)
- Automatic retry with user notification for transient failures

