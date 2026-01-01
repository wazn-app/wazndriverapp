---
stepsCompleted: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14]
lastStep: 14
workflowComplete: true
completionDate: "2025-12-27"
inputDocuments:
  - '_bmad-output/planning-artifacts/prd.md'
  - '_bmad-output/planning-artifacts/architecture.md'
  - 'docs/index.md'
  - 'docs/IMPLEMENTATION_PLAN.md'
  - 'docs/project-overview.md'
  - 'docs/development-guide.md'
  - 'docs/source-tree-analysis.md'
  - 'docs/architecture.md'
workflowType: 'ux-design'
project_name: 'WAZND DRIVER'
user_name: 'Souhaillahta'
date: '2025-12-27'
---

# UX Design Specification - WAZND DRIVER

**Author:** Souhaillahta
**Date:** 2025-12-27

---

## Executive Summary

### Project Vision

WAZND DRIVER is a **mobile delivery driver application** built for logistics companies operating in connectivity-challenged environments throughout Morocco. The app enables drivers to manage their complete delivery workflow - from pre-shift route download through end-of-day settlement - with **offline-first reliability** ensuring uninterrupted operation regardless of network availability.

**Core Value Proposition:** Drivers never have to worry about connectivity. The app works seamlessly online or offline, syncing data when connectivity returns, allowing them to focus on what matters: delivering packages on time.

**Technical Approach:**
- Platform: React Native (iOS + Android) for cross-platform efficiency
- Architecture: Feature-based modular design with vertical slice methodology
- Data Strategy: Offline-first with SQLite as source of truth, API sync when available
- Languages: French & Arabic with RTL support from day one

**Current Status:** Phase 0 (scaffolding) complete, Phase 1 (Identity & Access) ~50% complete - Navigation structure, Biometric Setup, and Device Registration screens pending.

### Target Users

**Primary User Persona: Delivery Drivers in Morocco**

**User Context:**
- **Work Environment:** Connectivity-challenged areas (rural zones, basements, underground locations)
- **Work Pattern:** Full 4-8 hour shifts, managing 30-50 deliveries per day
- **Technical Proficiency:** Varied - need simple, intuitive interface that doesn't require extensive training
- **Devices:** iOS 13+ and Android 8+ devices, screen sizes 4.7" - 6.7"
- **Languages:** French & Arabic (RTL support required)

**User Goals:**
1. **Efficiency:** Complete daily delivery routes 20-30% faster than manual/paper processes
2. **Reliability:** Work entire shifts without data loss or app crashes
3. **Simplicity:** Single app workflow replacing fragmented tools (route management, navigation, POD capture, cash handling)
4. **Peace of Mind:** Trust that delivery data (photos, signatures, GPS) is safe even during connectivity loss
5. **Fair Settlement:** Accurate cash ledger calculation eliminates manual errors and disputes

**User Pain Points with Current Solutions:**
- Apps become unusable in poor network areas, leaving drivers stranded mid-shift
- Fragmented workflows require juggling multiple tools
- Data loss risks when apps crash or lose connectivity mid-delivery
- Manual, error-prone end-of-day cash reconciliation (takes 1+ hours)
- Language barriers (many apps don't support French/Arabic or RTL layouts)

**"Aha!" Moments (Success Indicators):**
- First time completing a delivery in airplane mode and seeing it sync when connectivity returns
- First time settlement QR code generates instantly without manual calculations
- First time working an entire shift with zero app crashes or data loss

### Key Design Challenges

**1. Offline-First UX Transparency**
- **Challenge:** Make offline functionality intuitive - users should always know connectivity status without anxiety
- **Requirements:**
  - Clear visual indicators (offline banner, sync status, pending counts)
  - Seamless transitions between online/offline modes
  - Trust-building through transparency (show what's saved, what's pending sync)
- **Risk:** Users might think app is "broken" when offline if not communicated well
- **Success Metric:** Drivers report confidence working offline, no "is it working?" uncertainty

**2. Multi-Language RTL Support**
- **Challenge:** French (LTR) and Arabic (RTL) with seamless language toggle without app restart
- **Requirements:**
  - Layout must automatically mirror for Arabic (left ↔ right)
  - All strings localized, including error messages
  - Language toggle accessible from profile/settings
- **Risk:** Poor RTL implementation creates confusing, unusable experience for Arabic users
- **Success Metric:** Arabic users report native-feeling experience, no layout issues

**3. Complex Workflow Simplification**
- **Challenge:** 6-phase workflow (pre-shift → route → delivery → settlement) must feel simple, not overwhelming
- **Requirements:**
  - Intuitive screen flow matching driver mental model
  - Minimal cognitive load during active deliveries
  - Progressive disclosure (show relevant info at each step)
- **Risk:** Drivers juggling multiple tasks while driving - complex UX causes errors or frustration
- **Success Metric:** Pre-shift prep <10 minutes, end-of-day settlement <15 minutes

**4. Error Recovery & Data Safety**
- **Challenge:** Users must trust their data is safe even during crashes or connectivity loss
- **Requirements:**
  - Clear feedback on data save/sync status
  - Automatic save at each workflow step
  - Visible sync queue with retry logic
  - Recovery prompts after crashes (save and resume)
- **Risk:** Without trust, drivers will fall back to paper/manual workarounds
- **Success Metric:** Zero driver reports of data loss, high confidence in offline reliability

**5. Accessibility & Usability**
- **Challenge:** WCAG AA compliance on small screens (4.7"-6.7") in varying lighting conditions
- **Requirements:**
  - High contrast for outdoor visibility
  - Large touch targets (44pt minimum) for gloves/thumbs
  - Screen reader support (VoiceOver/TalkBack)
  - Responsive layout across screen sizes
- **Risk:** Poor accessibility limits driver adoption, creates safety issues while driving
- **Success Metric:** 90%+ driver adoption, WCAG AA audit pass

**6. Biometric & Security UX**
- **Challenge:** Balance security with frictionless authentication
- **Requirements:**
  - Face ID / Touch ID for quick login (after initial enrollment)
  - Device binding (one driver per device) explained clearly
  - Fallback to password always available
- **Risk:** Overly complex auth flow frustrates drivers, too simple compromises security
- **Success Metric:** <3 second biometric login, secure device binding

### Design Opportunities

**1. Workflow Efficiency Gains**
- **Opportunity:** Reduce daily delivery workflow time by 20-30%
- **Impact:**
  - Pre-shift preparation (route download, checklist, scanning) in <10 minutes
  - End-of-day settlement completes in <15 minutes (vs 1+ hours manually)
  - 15-25% reduction in failed deliveries through better workflow support
- **Competitive Advantage:** Superior driver experience = higher driver satisfaction and retention

**2. Peace of Mind Through Transparency**
- **Opportunity:** Build driver confidence with clear visibility into system state
- **Impact:**
  - Route progress dashboard (completed, remaining, failed deliveries)
  - Real-time sync status (offline banner, pending count, last sync time)
  - Settlement accuracy (automatic calculations eliminate disputes)
- **"Aha!" Moment:** Drivers proactively check app status because it's reassuring, not anxiety-inducing

**3. Unified Experience Over Fragmented Tools**
- **Opportunity:** Single app replacing 3-4 separate tools (route management, navigation, POD capture, cash ledger)
- **Impact:**
  - Reduced cognitive load (one workflow, one app)
  - No task-switching between apps while driving
  - Consistent UI/UX across all features
- **Driver Benefit:** "Finally, everything in one place - I can focus on driving, not managing apps"

**4. Market-Ready Localization**
- **Opportunity:** French & Arabic with RTL support built-in (not an afterthought)
- **Impact:**
  - Reflects target market (North Africa/Morocco logistics)
  - Arabic users feel product is "built for them"
  - Language toggle without app restart
- **Competitive Differentiator:** Most delivery apps treat localization as secondary feature

**5. Offline-First Reliability as Competitive Advantage**
- **Opportunity:** Few delivery apps truly work offline - most degrade or become unusable
- **Impact:**
  - Drivers work confidently in poor connectivity areas
  - No stranded scenarios (can complete entire shift offline)
  - Automatic sync when connectivity returns
- **Brand Perception:** "This app just works, everywhere I go"

**6. Smart Navigation Integration**
- **Opportunity:** Deep linking with Google Maps/Waze for seamless turn-by-turn navigation
- **Impact:**
  - One tap to navigate to delivery location
  - Automatic GPS capture upon arrival
  - Reduced navigation errors and time spent getting lost
- **Driver Benefit:** "I don't have to copy-paste addresses anymore"

**7. Settlement QR Innovation**
- **Opportunity:** QR code settlement eliminates manual cash reconciliation
- **Impact:**
  - Instant QR generation with accurate cash totals
  - Warehouse scan validates settlement in <500ms
  - 50% reduction in settlement processing time
- **Business Value:** Eliminated manual data entry, real-time settlement visibility

---

## Core User Experience

### Defining Experience

**Core User Action: Completing a Single Delivery**

The fundamental unit of work in WAZND DRIVER is **completing one delivery** - this is what drivers do 30-50 times per shift, and it must be flawless. The delivery completion workflow is:

```
Route List → Navigate to Location → Confirm Details → Collect Payment → Capture POD → Next Delivery
```

If this core loop flows perfectly, the entire application succeeds. Every interaction, screen transition, and data capture point must serve this primary workflow.

**Why This Matters:**
- Frequency: 30-50 times per shift (most common user action)
- Business Impact: Each failed delivery = customer complaint + operational overhead
- Driver Satisfaction: Smooth completion flow creates rhythm and confidence
- Data Integrity: POD capture is the legal business record

**Success Definition:**
A driver completes a delivery in <2 minutes with zero uncertainty about whether data was saved or synced.

### Platform Strategy

**Primary Platform: React Native Mobile Application (iOS + Android)**

**Touch-First Design:**
- One-handed operation common (drivers often in motion)
- Large touch targets (44pt minimum) for thumbs/gloves
- Gesture-friendly (swipe, tap vs. complex multi-touch)
- High contrast for outdoor visibility in varying lighting

**Device Capabilities to Leverage:**
- **Camera:** POD photos, QR code scanning (packages + settlement)
- **GPS:** Location tracking, navigation integration, automatic arrival detection
- **Biometrics:** Face ID / Touch ID for frictionless authentication (<3 seconds)
- **Notifications:** Route assignments, sync alerts, settlement confirmations

**Offline-First Architecture:**
- **Non-negotiable requirement:** App must work 4-8 hours without connectivity
- SQLite database as source of truth (not API cache)
- Background sync queue with exponential backoff retry
- Zero data loss across app crashes or connectivity transitions
- Transparent sync - happens automatically when connectivity available

**Platform Constraints:**
- Screen sizes: 4.7" - 6.7" (responsive design required)
- iOS 13+ and Android 8+ support
- Cross-platform consistency (UX must feel native on both platforms)

### Effortless Interactions

**1. Biometric Authentication**
- **What Should Be Effortless:** Opening the app and seeing today's route
- **Current Friction:** Password entry (slow, error-prone while driving)
- **Effortless Solution:** Face ID / Touch ID in <3 seconds, fallback to password
- **User Delight:** "I'm in before I even think about it"

**2. Navigation Integration**
- **What Should Be Effortless:** Getting turn-by-turn directions to delivery location
- **Current Friction:** Copy-paste address between apps, manual map search
- **Effortless Solution:** One tap "Navigate" button → opens Google Maps/Waze with destination pre-loaded
- **User Delight:** "I don't have to copy-paste addresses anymore"

**3. Automatic GPS Capture**
- **What Should Be Effortless:** Recording arrival location
- **Current Friction:** Manual check-in, uncertain GPS accuracy
- **Effortless Solution:** GPS captures automatically when user taps "At Location" or within 50m radius
- **User Delight:** "It just knows when I'm there"

**4. Photo POD Capture**
- **What Should Be Effortless:** Capturing proof-of-delivery photos
- **Current Friction:** File browsing, "where did it save?", photo organization
- **Effortless Solution:** Tap camera → take photo → done (auto-saves to delivery record, compresses <500KB)
- **User Delight:** "One tap and I'm done"

**5. Offline Sync Transparency**
- **What Should Be Effortless:** Working without connectivity
- **Current Friction:** Apps become unusable, uncertain what's saved, "is it working?"
- **Effortless Solution:** App works identically online/offline, background sync, visible status banner
- **User Delight:** "I didn't even notice I was offline"

**6. Cash Ledger Automation**
- **What Should Be Effortless:** Calculating change and updating cash totals
- **Current Friction:** Manual math, calculator apps, errors cause disputes
- **Effortless Solution:** Automatic calculation (order total - payment = change due), instant ledger update
- **User Delight:** "The math is always right"

**7. Settlement QR Generation**
- **What Should Be Effortless:** End-of-day settlement validation
- **Current Friction:** Manual reconciliation takes 1+ hours, error-prone
- **Effortless Solution:** Instant QR code with accurate cash totals, warehouse scan validates in <500ms
- **User Delight:** "I'm done in 15 minutes instead of hours"

### Critical Success Moments

**Moment 1: First Offline Success**
- **Trigger:** Driver completes delivery in airplane mode
- **Experience:** Delivery saves locally, visible "saved offline" indicator
- **"This is Better" Realization:** Connectivity returns → delivery syncs automatically → no data lost
- **Success Metric:** Driver expresses confidence working offline

**Moment 2: First Instant Settlement**
- **Trigger:** Driver completes all deliveries, taps "Generate Settlement"
- **Experience:** QR code appears instantly with accurate totals
- **"This is Better" Realization:** Warehouse scan validates in <500ms (vs 1+ hours manually)
- **Success Metric:** Settlement time <15 minutes (vs 1+ hours baseline)

**Moment 3: First Seamless Navigation**
- **Trigger:** Driver taps "Navigate" on delivery detail screen
- **Experience:** Google Maps/Waze opens automatically with destination pre-loaded
- **"This is Better" Realization:** No address copy-paste, no app switching
- **Success Metric:** Navigation initiated in <2 seconds

**Moment 4: First Biometric Login**
- **Trigger:** Driver opens app after initial setup
- **Experience:** Face ID / Touch ID prompt → app unlocks in <3 seconds
- **"This is Better" Realization:** No password entry, no typing while driving
- **Success Metric:** Login time <3 seconds, biometric success rate >90%

**Moment 5: Shift Complete (All Deliveries Done)**
- **Trigger:** Driver completes final delivery on route
- **Experience:** Route progress shows "0 remaining", success animation/feedback
- **Feeling of Accomplishment:** Visual confirmation of completed work, "Great job!" messaging
- **Success Metric:** Driver satisfaction score, shift completion rate >95%

**Make-or-Break User Flows:**

1. **Authentication Flow** (must be fast + secure)
   - Failure: Drivers can't access app, abandon use
   - Success: <3 second biometric login, password fallback

2. **Route Download** (must work reliably before shift starts)
   - Failure: Can't start shift, stranded without delivery data
   - Success: Route downloads in <30 seconds, works offline immediately

3. **Single Delivery Completion** (core loop - must be flawless)
   - Failure: Data loss, POD missing, payment errors → disputes
   - Success: Delivery completes in <2 minutes, zero uncertainty

4. **Settlement Generation** (must be accurate + instant)
   - Failure: Cash discrepancies, warehouse rejects settlement
   - Success: QR generates in <2 seconds, accurate calculations

### Experience Principles

**Principle 1: Reliability First**

**The app must never lose data, period.**

- Zero data loss across app crashes or connectivity transitions
- SQLite database as source of truth (not API cache)
- Every save action gets instant confirmation (visible, not hidden)
- Transparent sync status (always know what's saved, what's pending)
- Recovery prompts after crashes ("Resume where you left off?")

**UX Implication:** Trust is built through transparency. Drivers see exactly what's saved, what's syncing, what's pending. No "is it working?" anxiety.

---

**Principle 2: Workflow Mirroring**

**Match how drivers actually work.**

The app flows naturally: **Pre-Shift → Route → Delivery → Settlement**
- Each phase maps to driver mental model
- Progressive disclosure (show relevant info at each step)
- No overwhelming dashboards - focused screens for focused tasks
- Natural transitions (preparation → execution → completion)

**UX Implication:** Reduced cognitive load. Drivers don't learn "app logic" - the app follows their existing workflow.

---

**Principle 3: Cognitive Load Reduction**

**Show the right info at the right time. Minimize decisions.**

- During active delivery: show NEXT delivery prominently, not entire route
- During navigation: minimal UI (don't distract from driving)
- One primary action per screen (clear hierarchy, no confusion)
- Smart defaults (auto-fill, auto-capture, pre-selections)
- Progressive disclosure (complexity hidden until needed)

**UX Implication:** Drivers focus on delivering, not managing the app. Interface gets out of the way.

---

**Principle 4: Immediate Feedback**

**Every action gets instant confirmation.**

- Tap "Complete" → "Saved ✓" (visible confirmation)
- Photo captured → thumbnail preview + "Saved ✓"
- Payment recorded → cash ledger updates instantly
- Offline mode → banner appears "You're offline - data will sync later"
- Sync completes → "All data synced ✓" notification

**UX Implication:** No uncertainty. Drivers always know the system state. No "did that work?" moments.

---

**Principle 5: Single-App Efficiency**

**Replace fragmented tools with unified workflow.**

Before WAZND DRIVER, drivers needed:
- Route management app
- Navigation app (Google Maps/Waze)
- POD capture (camera + file management)
- Cash ledger (calculator + notebook)
- Settlement process (manual reconciliation)

After WAZND DRIVER: **One app, one workflow.**

**UX Implication:** Reduced task-switching, consistent UI/UX, no app juggling while driving. "Finally, everything in one place."

---

## Desired Emotional Response

### Primary Emotional Goals

**Primary Emotional Goal: Confident Calm**

The overarching emotional response WAZND DRIVER must create is **confidence** paired with **calm**. Drivers should feel:
- **Confident:** The app has my back - my data is safe, my work is saved, I can trust this system
- **Calm:** Everything is under control - I know the system state, I see what's happening, no surprises

**Why This Matters:**
- Delivery drivers work in high-stress environments (time pressure, traffic, customer interactions)
- Current solutions create anxiety (connectivity dependence, uncertain data states, manual errors)
- WAZND DRIVER must be a **calming presence** - reliable, transparent, predictable

**Emotional Differentiator:**
Most delivery apps create uncertainty and anxiety. WAZND DRIVER creates **peace of mind** through visible reliability.

**Secondary Emotional Goals:**

1. **Efficient:** "I'm getting work done faster" - Speed, flow, rhythm
2. **Accomplished:** "I'm crushing this route" - Progress, mastery, success
3. **Unburdened:** "I don't have to worry about the tech" - Simplicity, focus, clarity

### Emotional Journey Mapping

**Stage 1: First Discovery (Onboarding)**
- **Desired Feeling:** Welcomed, competent, secure
- **Emotional Response:** "This app was built for people like me"
- **Key Moments:**
  - First biometric login: "Wow, that was fast" (delight)
  - First route download: "It just works" (confidence)
  - Clear interface: "I can figure this out" (competence)
- **Avoid:** Overwhelm, confusion, frustration

**Stage 2: Core Experience (Active Delivery Workflow)**
- **Desired Feeling:** In control, focused, efficient
- **Emotional Response:** "I'm in the zone, knocking out deliveries"
- **Key Moments:**
  - Navigating to location: "One tap and I'm on my way" (ease)
  - Arriving at delivery: "It knows I'm here" (smart automation)
  - Capturing POD: "Done, saved, next" (flow)
- **Avoid:** Distraction, uncertainty, interruption

**Stage 3: Task Completion (Delivery Done)**
- **Desired Feeling:** Productive, accomplished
- **Emotional Response:** "One more down, let's keep this rhythm going"
- **Key Moments:**
  - Delivery saves: "Got it, ✓ saved" (satisfaction)
  - Progress updates: "5 down, 10 to go" (momentum)
  - Moving to next: "I'm on fire today" (mastery)
- **Avoid:** Uncertainty, delay, confusion

**Stage 4: Error Handling (Offline/Crash/Issue)**
- **Desired Feeling:** Calm, not panicked
- **Emotional Response:** "The app saved everything, I can continue working"
- **Key Moments:**
  - Offline mode: "Ah, I'm offline - no worries, it'll sync later" (calm)
  - App crash recovery: "Resume where I left off? Yes please" (relief)
  - Sync success: "All synced, ✓" (reassurance)
- **Avoid:** Anxiety, panic, frustration, anger

**Stage 5: Shift Completion (All Deliveries Done)**
- **Desired Feeling:** Accomplished, relieved
- **Emotional Response:** "Nailed it! Now let's settle up and go home"
- **Key Moments:**
  - Last delivery: "0 remaining! ✓" (triumph)
  - Settlement QR generation: "Done in 2 seconds" (delight)
  - Warehouse scan: "All good, I'm out" (freedom)
- **Avoid:** Anti-climax, burden, delay

**Stage 6: Return (Next Shift)**
- **Desired Feeling:** Eager, confident
- **Emotional Response:** "Let's do this again, I know the app works"
- **Key Moments:**
  - App opens: "Still here, still working" (trust)
  - Biometric login: "<3 seconds and I'm in" (reliability)
  - Today's route: "Let's go" (motivation)
- **Avoid:** Hesitation, dread, skepticism

### Micro-Emotions

**1. Confidence vs. Confusion**

- **Context:** Critical for offline functionality, sync status, data state
- **Desired State:** **Confident** - "I know what's happening"
- **UX Approach:**
  - Always show sync status (visible banner or indicator)
  - Visible save confirmation after every action
  - Clear connectivity state (online, offline, syncing)
  - Data transparency (show what's saved, what's pending)
- **Avoid:** Hidden states, ambiguous status, uncertainty

**2. Trust vs. Skepticism**

- **Context:** Critical for data safety, settlement accuracy, system reliability
- **Desired State:** **Trust** - "I believe this system"
- **UX Approach:**
  - Visible proof-of-delivery (photo thumbnails, GPS coordinates)
  - Accurate cash ledger calculations (show the math)
  - Instant feedback (no "pending" without visible status)
  - Consistent behavior (works the same way every time)
- **Avoid:** Uncertain data states, calculation errors, inconsistencies

**3. Calm vs. Anxiety**

- **Context:** Critical for error handling, connectivity issues, crashes
- **Desired State:** **Calm** - "Everything is under control"
- **UX Approach:**
  - Graceful degradation (offline mode works identically to online)
  - Reassuring error messages ("You're offline - we'll sync when you're back online")
  - Auto-recovery (crash recovery prompts: "Resume where you left off?")
  - No panic-inducing language (avoid "data lost", "error", "failed" when possible)
- **Avoid:** Scary warnings, panic-inducing errors, uncertainty

**4. Accomplishment vs. Frustration**

- **Context:** Critical for progress tracking, shift completion, motivation
- **Desired State:** **Accomplished** - "I'm making progress"
- **UX Approach:**
  - Progress indicators (X of Y deliveries completed)
  - Success animations (confetti, checkmarks, "Great job!")
  - Milestone celebrations ("5 deliveries completed!", "Halfway there!")
  - Visual progress bars, completion percentages
- **Avoid:** Unclear progress, endless tasks, boring completion states

**5. Efficiency vs. Burden**

- **Context:** Critical for workflow speed, cognitive load, task completion
- **Desired State:** **Efficient** - "I'm getting work done fast"
- **UX Approach:**
  - One primary action per screen (clear hierarchy)
  - Large touch targets (44pt minimum, easy to tap)
  - Minimal steps (reduce required actions to essentials)
  - Smart defaults (auto-fill, pre-selections, auto-capture)
- **Avoid:** Complex screens, too many options, decision paralysis

**6. Delight vs. Satisfaction**

- **Context:** Critical for differentiating from competitors, creating loyalty
- **Desired State:** **Delight** - "This is better than I expected"
- **UX Approach:**
  - Surprise moments (settlement QR generates instantly vs. 1+ hours manually)
  - Exceed expectations (sync happens in background without user action)
  - Small pleasures (biometric login in <3 seconds, automatic GPS capture)
  - Positive reinforcement ("Great job!", "You're on fire!")
- **Avoid:** Boring experiences, missed opportunities for joy

### Design Implications

**Emotion → Design Connection 1: Confidence**

**To create CONFIDENCE:**
- Always show system state (sync status, save confirmation, connectivity)
- Make data transparent (users see what's saved, what's pending)
- Provide recovery options (crash recovery, resume workflows)
- Use clear, unambiguous language
- **Avoid:** Hidden states, uncertainty, "did it work?" moments

**UI Examples:**
- Persistent sync indicator: "3 pending sync" or "All synced ✓"
- After every save: "Saved ✓" with visible checkmark
- Offline banner: "You're offline - data will sync when you're back online"

---

**Emotion → Design Connection 2: Calm**

**To create CALM:**
- Graceful degradation (offline works identically to online)
- Reassuring error messaging (focus on solutions, not problems)
- Auto-recovery (handle errors automatically when possible)
- Reduce cognitive load (show relevant info, hide complexity)
- **Avoid:** Panic-inducing errors, scary warnings, overwhelming UI

**UI Examples:**
- Instead of: "ERROR: Network unavailable"
- Use: "You're offline - no worries, we'll sync when you're back online ✓"

- Instead of: "CRASH: Data may be lost"
- Use: "Resume where you left off? Your data is safe."

---

**Emotion → Design Connection 3: Efficiency**

**To create EFFICIENCY:**
- One primary action per screen (clear call-to-action)
- Large touch targets (44pt minimum)
- Minimal steps (reduce to essential actions only)
- Smart defaults (auto-fill, auto-capture, pre-selections)
- **Avoid:** Multi-step processes, small buttons, decision paralysis

**UI Examples:**
- Delivery detail screen: Primary action = "Start Delivery" (large, prominent)
- Photo capture: One tap → camera → done (auto-save, no file browsing)
- Navigation: One tap → opens Google Maps/Waze (pre-loaded destination)

---

**Emotion → Design Connection 4: Accomplishment**

**To create ACCOMPLISHMENT:**
- Progress indicators (X of Y deliveries, percentage complete)
- Success animations (confetti, checkmarks, celebrate milestones)
- Positive reinforcement ("Great job!", "You're on fire!")
- Visual progress tracking (route progress bar)
- **Avoid:** Boring completion states, lack of progress visibility

**UI Examples:**
- Route screen: "12/30 deliveries complete" with progress bar
- After delivery: Success animation + "Delivery #12 complete! ✓"
- Milestones: "5 deliveries done! 🎉", "Halfway there! 🚀"

---

**Emotion → Design Connection 5: Trust**

**To create TRUST:**
- Data transparency (show what's saved, timestamps, sync status)
- Accurate calculations (show cash ledger math)
- Consistent behavior (same action = same result every time)
- Instant feedback (no delayed or uncertain states)
- **Avoid:** Hidden states, calculation errors, inconsistencies

**UI Examples:**
- Settlement screen: Show calculation breakdown (total COD - payments = settlement)
- POD capture: Show photo thumbnail + "Saved at 10:32 AM" timestamp
- Sync status: "Last synced: 2 minutes ago" with visible indicators

---

### Emotional Design Principles

**Principle 1: Transparency Builds Trust**

**Make system state visible and understandable.**

- Always show connectivity status (online, offline, syncing)
- Display save confirmations for every data action
- Reveal sync queue (pending count, last sync time)
- Show data timestamps (when was this saved?)
- **Emotional Impact:** Confidence, trust, calm

**UX Implication:** No hidden states. Drivers always know what's happening.

---

**Principle 2: Grace Under Pressure**

**Maintain calm, helpful demeanor during errors.**

- Reassuring error messages (focus on solutions, not problems)
- Graceful degradation (offline mode works identically to online)
- Auto-recovery (handle errors without user intervention when possible)
- Panic-free language (avoid "data lost", "critical error", "failed")
- **Emotional Impact:** Calm, confidence, relief

**UX Implication:** Errors feel like minor hiccups, not disasters.

---

**Principle 3: Celebrate Progress**

**Recognize and reinforce user accomplishments.**

- Progress indicators (X of Y deliveries, percentage complete)
- Success animations (confetti, checkmarks, celebrate)
- Milestone celebrations ("5 deliveries done!", "Halfway there!")
- Positive reinforcement ("Great job!", "You're on fire!")
- **Emotional Impact:** Accomplishment, motivation, satisfaction

**UX Implication:** Completing work feels rewarding and motivating.

---

**Principle 4: Reduce to Essential**

**Minimize cognitive load, maximize efficiency.**

- One primary action per screen (clear hierarchy)
- Large touch targets (44pt minimum)
- Smart defaults (auto-fill, pre-selections)
- Progressive disclosure (hide complexity until needed)
- **Emotional Impact:** Efficiency, focus, flow

**UX Implication:** Drivers focus on delivering, not managing the app.

---

**Principle 5: Delight in Details**

**Create small moments of joy and surprise.**

- Instant settlement QR (2 seconds vs. 1+ hours manually)
- Biometric login (<3 seconds, feels magical)
- Automatic GPS capture ("It just knows when I'm here")
- Background sync ("I didn't even notice I was offline")
- **Emotional Impact:** Delight, loyalty, advocacy

**UX Implication:** Drivers tell friends: "You won't believe how fast this app is."

---

## UX Pattern Analysis & Inspiration

### Inspiring Products Analysis

**Google Maps / Waze** (Navigation Excellence)

- **Core Problem Solved:** Turn-by-turn navigation from A to B without thinking or manual route planning
- **Onboarding Effectiveness:** Minimal onboarding - just ask for destination and go. No tutorials needed.
- **Navigation & Hierarchy:** One primary action ("Start Navigation") with large, obvious button. Minimal UI while driving (don't distract driver).
- **Innovative Interactions:** Real-time traffic rerouting, automatic ETA calculation, voice guidance, automatic route recalculation when wrong turn detected.
- **Visual Design:** High contrast for driving visibility, large touch targets (easy to tap while driving), clear map-focused interface, voice prompts reduce need to look at screen.
- **Error Handling:** Graceful offline mode - downloaded maps work without internet. "No internet? No problem" with clear messaging.

**WhatsApp / Telegram** (Messaging Simplicity)

- **Core Problem Solved:** Send messages quickly and reliably
- **Onboarding Effectiveness:** Phone number = identity, no username/password to remember. Simple verification flow.
- **Navigation & Hierarchy:** Tab-based navigation (Chats, Status, Calls) - very clear, familiar pattern. Chat list → conversation flow.
- **Innovative Interactions:** Blue ticks (read receipts) create transparency. Quick camera access (one tap). Voice notes for hands-free communication.
- **Visual Design:** Minimalist, green/blue bubbles indicate status (sent, delivered, read). Instant feedback on every action.
- **Error Handling:** Queues messages offline automatically, sends when connectivity returns. Clock icon shows pending messages (transparency).

**Uber Eats / Deliveroo** (Delivery Tracking Transparency)

- **Core Problem Solved:** Real-time order and driver tracking
- **Onboarding Effectiveness:** Simple address entry, minimal friction to first order
- **Navigation & Hierarchy:** Bottom tabs (Home, Orders, Profile). Order status is prominent. Real-time map with driver location.
- **Innovative Interactions:** Live driver location on map, real-time ETA updates, photo proof-of-delivery, one-tap driver contact.
- **Visual Design:** Progress bars, status badges (Preparing, Picked Up, On the Way, Delivered), timestamps, map-focused interface.
- **Error Handling:** "Driver delayed" notifications, automatic status updates, clear communication about delays.

**Native Mobile Apps** (iOS/Android System Consistency)

- **Core Problem Solved:** Daily phone use with predictable, consistent interactions
- **Onboarding Effectiveness:** No onboarding needed - patterns are learned system-wide
- **Navigation & Hierarchy:** System-wide patterns (back button, tab bars, list views). Consistent gestures (swipe, pull-to-refresh).
- **Innovative Interactions:** Pull-to-refresh, swipe actions (swipe left to delete), haptic feedback, faceID authentication.
- **Visual Design:** System fonts, standard colors, familiar icons. Consistent spacing and sizing.
- **Error Handling:** System dialogs for permissions, graceful degradation, clear error messages.

### Transferable UX Patterns

**Navigation Patterns:**

1. **Bottom Tab Navigation** (WhatsApp, Uber Eats)
   - **Adaptable For:** WAZND DRIVER's 5-tab structure (Pre-Shift, Route, Delivery, Cash, Profile)
   - **Why It Works:** Familiar pattern, clear hierarchy, easy thumb access, shows current location
   - **Implementation:** React Navigation Bottom Tab Navigator with 5 tabs

2. **Large Primary Action Button** (Google Maps "Start Navigation", Uber "Request Ride")
   - **Adaptable For:** "Start Delivery", "Navigate", "Complete Delivery" actions
   - **Why It Works:** Clear call-to-action, reduces decision paralysis, obvious next step
   - **Implementation:** Prominent button at bottom of screen (easy thumb reach), large touch target (44pt+)

3. **Minimal In-Transit UI** (Waze shows minimal info while driving)
   - **Adaptable For:** Active delivery workflow (don't distract driver)
   - **Why It Works:** Reduces cognitive load, lets user focus on driving, not app management
   - **Implementation:** Single-screen delivery execution, hide secondary info, large text for quick glances

4. **Pull-to-Refresh** (Native pattern)
   - **Adaptable For:** "Sync Now" gesture in route list, profile screen
   - **Why It Works:** Familiar gesture, provides manual control over sync, intuitive
   - **Implementation:** React Native Pull-to-Refresh component, triggers sync worker

**Interaction Patterns:**

1. **One-Tap Primary Actions** (Google Maps navigation, WhatsApp camera)
   - **Adaptable For:** "Navigate" (opens maps), "Capture Photo" (opens camera), "Complete Delivery" (saves POD)
   - **Why It Works:** Minimal friction, fast interactions, reduces steps
   - **Implementation:** Large button, single tap triggers action, instant feedback

2. **Offline Queue with Visual Indicators** (WhatsApp "clock" icon for pending messages)
   - **Adaptable For:** Sync status indicators (pending count, last sync time, syncing animation)
   - **Why It Works:** Transparency builds trust, users know system state, reduces anxiety
   - **Implementation:** Persistent banner or icon showing "3 pending sync" or "All synced ✓"

3. **Progress Indicators** (Delivery apps "On the way", "5 min away")
   - **Adaptable For:** Delivery progress tracking ("12/30 complete", "Halfway there!")
   - **Why It Works:** Keeps users informed, provides motivation, reduces uncertainty
   - **Implementation:** Progress bar, completion percentage, milestone celebrations

4. **Swipe Actions** (Native mail apps - swipe left to delete/archive)
   - **Adaptable For:** Delivery list (swipe right to start, swipe left to skip/report issue)
   - **Why It Works:** Fast bulk actions, familiar gesture, reduces taps
   - **Implementation:** React Native swipeable row or gesture handler

**Visual Patterns:**

1. **Status Badges / Checkmarks** (WhatsApp ticks, delivery app status)
   - **Adaptable For:** Sync status, delivery status, save confirmations
   - **Why It Works:** Instant visual feedback, clear communication, universally understood
   - **Implementation:** Green checkmarks, colored badges (pending, syncing, synced, failed)

2. **Card-Based Layouts** (Delivery app order details, Uber Eats restaurant cards)
   - **Adaptable For:** Delivery cards in route list, settlement summary
   - **Why It Works:** Scannable, groups related info, easy to tap
   - **Implementation:** Card component with delivery details (address, customer, status, actions)

3. **High Contrast Colors** (Waze, Google Maps - high visibility for driving)
   - **Adaptable For:** Outdoor visibility while driving, varying lighting conditions
   - **Why It Works:** Readability in sun/glare, accessibility (WCAG AA), safety
   - **Implementation:** Brand colors (Morocco green #006233, red #C1272D) with sufficient contrast, large text

4. **Large Touch Targets** (Navigation apps - 44pt+ buttons)
   - **Adaptable For:** All primary actions (already in requirements)
   - **Why It Works:** Easy to tap while driving, works with gloves/thumbs, accessibility
   - **Implementation:** 44pt minimum touch targets, generous padding

### Anti-Patterns to Avoid

**1. Complex Multi-Screen Onboarding Wizards**

- **What It Is:** 5-10 step tutorial walkthroughs that users skip or abandon
- **Why Users Hate It:** Want to use the app, not learn how to use it. Time-wasting.
- **WAZND DRIVER Approach:** Minimal onboarding. Get drivers to their route in <2 minutes. No tutorials.
- **Example to Avoid:** "Step 1 of 7: Welcome! Let's learn about the app..." (users will skip)

**2. Hidden Sync Status**

- **What It Is:** Apps that don't show if data is saved, syncing, or pending. Creates anxiety.
- **Why Users Hate It:** "Did it work? Is it synced? Can I close the app?" Uncertainty.
- **WAZND DRIVER Approach:** Always-visible sync indicators. "3 pending sync" or "All synced ✓". Transparency.
- **Example to Avoid:** Save action with no feedback (is it saved? did it sync to server?)

**3. Small, Crowded Buttons**

- **What It Is:** 20+ actions on screen with small touch targets (20pt buttons)
- **Why Users Hate It:** Hard to tap while driving, accidental taps, decision paralysis
- **WAZND DRIVER Approach:** One primary action per screen (large button). Secondary actions in overflow/menu.
- **Example to Avoid:** Delivery detail screen with 15 buttons all same size (confusing, dangerous while driving)

**4. Scary Error Messages**

- **What It Is:** "ERROR: Data lost", "CRITICAL FAILURE", "FATAL ERROR"
- **Why Users Hate It:** Creates panic, makes them think data is gone, afraid to continue using app
- **WAZND DRIVER Approach:** Reassuring messages. "You're offline - we'll sync when you're back online ✓"
- **Example to Avoid:** "CRASH: Data may be lost" vs. "Resume where you left off? Your data is safe."

**5. Feature Bloat Dashboards**

- **What It Is:** Home screens with 20 metrics, charts, stats, options - overwhelming
- **Why Users Hate It:** Can't find what they need, cognitive overload, slow to load
- **WAZND DRIVER Approach:** Progressive disclosure. Show relevant info at each step. Pre-shift: Route download. During shift: Next delivery.
- **Example to Avoid:** Dashboard showing total deliveries, average time, success rate, cash totals, ratings, trends (too much)

**6. Inconsistent Gestures**

- **What It Is:** Swipe works in one screen but not another, different gestures for same action
- **Why Users Hate It:** Confusing, can't build muscle memory, frustrating
- **WAZND DRIVER Approach:** Consistent gestures system-wide. Pull-to-refresh always triggers sync. Swipe left always skips/deletes.
- **Example to Avoid:** Swipe left archives in one screen, does nothing in another

### Design Inspiration Strategy

**What to Adopt:**

1. **Bottom Tab Navigation** (WhatsApp, Uber Eats, delivery apps)
   - **Why:** Clear, familiar pattern works perfectly for 5-tab structure
   - **Implementation:** React Navigation Bottom Tab Navigator (Pre-Shift | Route | Delivery | Cash | Profile)

2. **One-Tap Primary Actions** (Google Maps, Uber, WhatsApp)
   - **Why:** Minimal friction, fast interactions, obvious next step
   - **Implementation:** Large buttons (44pt+), single tap triggers action, instant feedback

3. **Offline Queue with Visual Indicators** (WhatsApp pending messages)
   - **Why:** Transparency builds trust, users know system state
   - **Implementation:** Persistent banner showing sync status, pending count, last sync time

4. **Progress Indicators** (Delivery apps)
   - **Why:** Keeps users informed, provides motivation, reduces uncertainty
   - **Implementation:** Progress bars, completion percentages, milestone celebrations

5. **High Contrast for Visibility** (Navigation apps)
   - **Why:** Essential for outdoor use while driving, accessibility
   - **Implementation:** Brand colors with WCAG AA contrast, large text, clear hierarchy

**What to Adapt:**

1. **Real-Time Map Tracking** (Delivery apps)
   - **Adaptation:** Instead of live driver location, show delivery progress map with route overview and completed vs. remaining deliveries
   - **Why:** Gives drivers big-picture view without live tracking complexity

2. **Voice Guidance** (Waze turn-by-turn directions)
   - **Adaptation:** Optional audio cues for delivery workflow ("Next delivery in 500m", "Payment required: 150 MAD")
   - **Why:** Reduces need to look at screen while driving, safer

3. **Photo Quick Capture** (WhatsApp camera access)
   - **Adaptation:** Already planned, but learn from simplicity (tap → camera → auto-save → thumbnail preview)
   - **Why:** Fastest POD capture, no file browsing, instant feedback

**What to Avoid:**

1. **Complex Onboarding** (Avoid: 5-step tutorials)
   - **WAZND DRIVER Approach:** Get drivers to their route in <2 minutes. Learn by doing, not tutorials.

2. **Hidden States** (Avoid: Uncertain save/sync status)
   - **WAZND DRIVER Approach:** Always show sync status, save confirmations, connectivity state.

3. **Scary Error Language** (Avoid: "ERROR", "FAILURE", "CRASH")
   - **WAZND DRIVER Approach:** Reassuring, solution-focused messaging ("You're offline - no worries, we'll sync later")

4. **Information Overload** (Avoid: 20 metrics on home screen)
   - **WAZND DRIVER Approach:** Progressive disclosure. Show relevant info at each step. One primary action per screen.

---

## Design System Foundation

### Design System Choice: NativeWind (Tailwind CSS for React Native)

After analyzing four design system approaches (Custom, Established, Themeable UI, Headless UI), **NativeWind** is the optimal choice for WAZND DRIVER.

### Rationale

**1. Already Integrated**
- NativeWind 4.2.1 is already installed in the project
- Brand colors configured: Morocco green (#006233), accent red (#C1272D)
- No additional setup required - can start building components immediately

**2. Utility-First Approach**
- Rapid development: Write styles directly in JSX with className
- Consistent design: Pre-defined spacing, colors, typography prevent inconsistency
- Small bundle size: ~15KB gzipped (critical for offline-first app)

**3. React Native Optimized**
- Built specifically for React Native (not ported from web)
- Full TypeScript support with autocomplete
- Works with React Native Reanimated (already installed for animations)

**4. RTL Support Built-In**
- Automatic layout mirroring for Arabic language
- No manual RTL logic required
- Aligns with NFR requirement: French (LTR) + Arabic (RTL) support

**5. Future-Proof**
- Active development and strong community
- Compatible with React Native 0.83.1
- Extensible for custom components and design tokens

### Implementation Approach (5 Phases)

#### Phase 1: Design Tokens Setup

Extend `tailwind.config.js` with comprehensive design tokens:

```javascript
// Colors - Brand + Semantic
colors: {
  brand: {
    green: '#006233',  // Morocco green
    red: '#C1272D',    // Accent red
  },
  success: '#10B981',  // Green for success states
  warning: '#F59E0B',  // Amber for warnings
  error: '#EF4444',    // Red for errors
  info: '#3B82F6',     // Blue for information
},

// Typography - Readable scales for drivers
fontSize: {
  'xs': ['12px', { lineHeight: '16px' }],   // Small labels
  'sm': ['14px', { lineHeight: '20px' }],   // Body text
  'base': ['16px', { lineHeight: '24px' }], // Default
  'lg': ['18px', { lineHeight: '28px' }],   // Emphasized
  'xl': ['20px', { lineHeight: '28px' }],   // Headings
  '2xl': ['24px', { lineHeight: '32px' }],  // Large headings
  '3xl': ['30px', { lineHeight: '36px' }],  // Display
},

// Spacing - Consistent rhythm
spacing: {
  'xs': '4px',   // Tight spacing
  'sm': '8px',   // Compact
  'md': '16px',  // Comfortable
  'lg': '24px',  // Spacious
  'xl': '32px',  // Very spacious
},

// Border Radius - Morocco-inspired: slightly rounded corners
borderRadius: {
  'sm': '4px',   // Subtle rounding
  'md': '8px',   // Standard cards
  'lg': '12px',  // Large cards
  'xl': '16px',  // Hero sections
  'full': '9999px', // Pills and badges
},
```

#### Phase 2: Core Component Library (20-30 Components)

Build reusable UI components in `src/components/ui/`:

**Button Component**
```jsx
<View className="bg-brand-green rounded-lg py-3 px-6 items-center justify-center active:opacity-80">
  <Text className="text-white font-semibold text-base">{title}</Text>
</View>
```

**Card Component**
```jsx
<View className="bg-white rounded-lg shadow-md p-4 border border-gray-200">
  {children}
</View>
```

**Badge/Status Component**
```jsx
<View className="px-2 py-1 rounded-full bg-success text-white">
  <Text className="text-xs font-semibold">{text}</Text>
</View>
```

**Banner Component** (Offline, Error, Success, Warning)
```jsx
<View className="bg-warning p-4 flex-row items-center">
  <Icon name="wifi-off" size={20} className="text-white" />
  <Text className="ml-2 text-white">You're offline - data will sync later</Text>
</View>
```

**Input Component**
```jsx
<View className="border border-gray-300 rounded-lg bg-white px-4 py-3">
  <TextInput
    placeholder={placeholder}
    className="text-base text-gray-900"
    placeholderTextColor="#6B7280"
  />
</View>
```

**Modal Component**
```jsx
<View className="flex-1 justify-center items-center bg-black/50">
  <View className="bg-white rounded-lg p-6 mx-4 shadow-lg">
    <Text className="text-xl font-semibold mb-4">{title}</Text>
    {children}
  </View>
</View>
```

**Icon Button** (Large touch targets for drivers)
```jsx
<TouchableOpacity className="p-4 active:bg-gray-100">
  <Icon name={iconName} size={24} className="text-gray-700" />
</TouchableOpacity>
```

Additional Components: Divider, Progress Bar, Spinner, Toast/Notification, Switch, Checkbox, Radio Group, Select/Dropdown, Tooltip, Avatar, Chip, Tabs, Header, Footer, Screen Wrapper

#### Phase 3: Pattern Library

Create reusable patterns for common driver workflows:

**Delivery Card Pattern**
- Delivery address + recipient info
- Status badge (Pending, In Transit, Delivered)
- Action buttons (Navigate, Call, Complete)
- Cash payment indicator (if applicable)

**Progress Indicator Pattern**
- Horizontal progress bar (0-100%)
- Step indicators (1 of 30 deliveries)
- Remaining deliveries count
- ETA for route completion

**Status Badge Pattern**
- Color-coded badges (Pending: Gray, In Transit: Blue, Delivered: Green, Failed: Red)
- Icon + text combination
- Consistent sizing (xs, sm, md)

**List Item Pattern**
- Title + subtitle layout
- Trailing icon/action button
- Swipe gesture support
- Touch feedback (highlight on press)

**Empty State Pattern**
- Illustration or icon
- Clear message ("No deliveries assigned")
- Action button if applicable ("Contact dispatcher")

#### Phase 4: Responsive Layout System

**Screen Size Support**
- Small phones: 4.7" (iPhone SE) - Minimize vertical scrolling
- Standard phones: 5.5"-6.1" (iPhone 13, Pixel) - Primary target
- Large phones: 6.7"+ (iPhone Pro Max) - Take advantage of extra space

**Accessibility**
- Touch targets: 44pt minimum (Apple HIG)
- WCAG AA contrast ratios: 4.5:1 for normal text, 3:1 for large text
- Font scaling: Support iOS Dynamic Type and Android font scale
- Screen reader: Test with VoiceOver and TalkBack

**Spacing System**
- 8pt base grid (4, 8, 12, 16, 24, 32, 48, 64)
- Consistent padding: 16px standard, 24px spacious
- Content max-width: 640px on large tablets (future consideration)

#### Phase 5: RTL Support (Arabic Language)

NativeWind handles RTL automatically with i18next:

**LTR (French) - Default**
```jsx
<View className="flex-row space-x-4">
  <Icon name="home" size={20} />
  <Text>Home</Text>
</View>
// Renders: [Icon] [Text]  (left to right)
```

**RTL (Arabic) - Automatic Mirroring**
```jsx
<View className="flex-row space-x-4" style={{direction: 'rtl'}}>
  <Icon name="home" size={20} />
  <Text>الرئيسية</Text>
</View>
// Renders:  (right to left) [Text] [Icon]
```

**RTL Best Practices**
- Use logical spacing (`space-x-4` becomes `start-4` in RTL)
- Avoid absolute positioning (`left: 0` → `start: 0`)
- Test all screens in both languages
- Verify icons and images aren't mirrored inappropriately

### Customization Strategy

**1. Brand Colors**
- Primary: Morocco green (#006233) - Main CTAs, navigation active state
- Secondary: Red (#C1272D) - Alerts, important actions
- Neutral: Gray scale (50-900) - Text, borders, backgrounds

**2. Component Variants**
- Button sizes: sm, md, lg (height: 36px, 44px, 52px)
- Button variants: primary, secondary, outline, ghost
- Card elevations: none, sm, md, lg (shadow levels)

**3. Dark Mode** (Future Consideration)
- Prepare color tokens for dark mode (optional Phase 2+ feature)
- Test with drivers: Do they work at night? Is dark mode preferred?

### Component Organization

```
src/
├── components/
│   ├── ui/                    # Reusable UI components
│   │   ├── Button.tsx
│   │   ├── Card.tsx
│   │   ├── Input.tsx
│   │   ├── Modal.tsx
│   │   ├── Badge.tsx
│   │   ├── Banner.tsx
│   │   ├── Divider.tsx
│   │   ├── ProgressBar.tsx
│   │   ├── Spinner.tsx
│   │   └── ...
│   └── layout/                # Layout components
│       ├── Container.tsx      # Max-width wrapper
│       ├── Header.tsx         # Screen headers
│       └── Screen.tsx         # Screen wrapper with safe area
└── features/
    ├── auth/components/       # Auth-specific components
    ├── delivery/components/   # Delivery-specific components
    │   ├── DeliveryCard.tsx   # Uses Card + Badge + Button
    │   └── RouteList.tsx      # Uses delivery cards
    └── cash/components/       # Cash-specific components
```

### Success Metrics

✅ Design tokens defined in tailwind.config.js
✅ 20-30 core components built and documented
✅ 5-10 pattern components for common workflows
✅ RTL support tested with Arabic language
✅ All components meet WCAG AA accessibility standards
✅ Component library documented with Storybook or similar (optional)

### Next Steps

After completing design system setup:
1. Build Phase 1 screens with new components (Login, Splash, Device Registration, Biometric Setup)
2. Document component usage guidelines
3. Create design system reference guide for developers
4. Iterate based on user testing feedback

---

## Core Experience Mechanics

### Defining Experience

**"Complete a delivery with confidence - even offline"**

This is the defining interaction that makes WAZND DRIVER special. Think about famous product examples:
- Tinder: "Swipe to match with people"
- Instagram: "Share perfect moments with filters"
- Google Maps: "Get turn-by-turn directions instantly"

**For WAZND DRIVER:** The moment when a driver taps "Complete Delivery" and gets immediate confirmation - even without internet connectivity.

**What makes this special:**
- **Transparency:** Clear feedback showing delivery is saved
- **Reliability:** Zero data loss, even in airplane mode
- **Speed:** Complete delivery in <2 minutes
- **Peace of mind:** Drivers never worry "Did it save?"

This is the interaction drivers will describe to their friends: *"I can complete deliveries even without signal - the app saves everything and syncs later. It just works."*

### User Mental Model

**How Drivers Currently Think About Deliveries**

Current mental model (manual/paper processes):
- Mark package as delivered (checkbox on paper)
- Write down time, maybe customer signature
- Take photo of package (if using phone camera)
- Hope data isn't lost
- End of day: Manually enter all deliveries into system (1+ hour)

**What They Expect:**
- Completing a delivery = checkmark, that's it
- Want to move to next delivery quickly (30-50 per day)
- Don't want to think about sync, connectivity, data safety
- Expect it to "just work"

**Where They Get Confused:**
- "Is this saved or not?"
- "Will this sync later?"
- "What if I lose connection?"
- "Did I already complete this one?"

**Our Mental Model Alignment:**

WAZND DRIVER mirrors their expectation: **Tap → Done → Next**

But adds transparency:
- Clear success indicators (green checkmark, "Delivered ✓")
- Sync status shown ("3 pending sync" or "All synced ✓")
- Offline reassurance ("You're offline - no worries, we'll sync later")

### Success Criteria

**What Makes Drivers Say "This Just Works"?**

1. **Instant Feedback**
   - Tap "Complete Delivery" → See green checkmark within 100ms
   - No loading spinners, no uncertainty
   - Haptic feedback (vibration) confirms action

2. **Transparency**
   - Always know: Is it saved? Is it synced?
   - Badge shows "3 pending" or "All synced"
   - Offline banner visible but not scary

3. **Zero Data Loss**
   - Complete delivery in airplane mode → Data saves locally
   - Turn on WiFi → Sees "Syncing 3 deliveries..."
   - All deliveries appear, no duplicates, no missing data

4. **Speed**
   - Complete delivery in <2 minutes (navigate → confirm → photo → complete)
   - No unnecessary screens or steps
   - One primary action per screen

**When Do They Feel Smart/Accomplished?**
- Seeing "10 deliveries completed, 20 remaining" (progress)
- End of shift: "All 30 deliveries synced ✓" (satisfaction)
- Settlement QR code generates instantly (no manual math)

**What Tells Them They're Doing It Right?**
- Green checkmarks appear
- Progress bar advances
- No error messages (reassuring, not scary)

### Novel vs. Established UX Patterns

**Pattern Analysis:**

**Mostly Established Patterns with One Innovation:**

**Established Patterns (users already understand):**
- Bottom tab navigation (WhatsApp, Uber Eats)
- Card-based delivery list (email apps, task managers)
- Pull-to-refresh (Twitter, Instagram)
- Progress bars (Uber, delivery apps)
- Status badges (Gmail, Slack)
- Large primary buttons (Google Maps, Uber)

**Our Innovation: Transparent Offline-First UX**

**What's Different:**
- Most apps hide sync status or show scary errors
- We make offline status visible and reassuring
- "Offline queue with visual indicators" (like WhatsApp) but for delivery data
- Show exactly what's saved, what's pending, what's synced

**How We Teach Users:**
- **First-time use:** Brief tooltip ("Your data is always safe, even offline")
- **Persistent banner:** "Offline - will sync later ✓" (not intrusive)
- **Success animations:** Checkmark + "Saved to phone" when completing offline
- **Sync celebration:** "3 deliveries synced!" when connectivity returns

**Familiar Metaphors:**
- **Email outbox:** Messages sit there until sent
- **WhatsApp pending messages:** Clock icon shows not yet delivered
- **Download progress:** Shows "Syncing 2 of 5 deliveries..."

### Experience Mechanics

**Step-by-Step Flow: "Complete a delivery with confidence"**

#### 1. Initiation

**How does the user start this action?**

**Context:** Driver has arrived at delivery location, parked, picked up package

**Screen:** Delivery Detail Screen
- Shows: Delivery address, recipient name, package info
- Large primary button: **"Complete Delivery"** (44pt height, full width)
- Secondary actions: "Navigate", "Call Recipient" (smaller buttons)

**Trigger:** Driver taps "Complete Delivery"

**Invitation:** Button is prominent, obvious, at bottom of screen (easy thumb reach)

#### 2. Interaction

**What does the user actually do?**

**Step A: Confirm Details** (if not already confirmed)
- Modal appears: "Confirm delivery details"
- Shows: Address, recipient, any special instructions
- Buttons: "Confirm" or "Cancel"
- Most drivers will pre-confirm while navigating, so this may be skipped

**Step B: Capture Proof of Delivery** (if required)
- Camera opens automatically
- Driver takes photo of package at doorway
- Thumbnail preview appears
- Buttons: "Retake" or "Use Photo"

**Step C: Collect Signature** (if required)
- Screen shows signature pad
- Driver hands phone to recipient (or signs for "no contact")
- Clear "Clear" and "Save" buttons

**Step D: Tap "Complete Delivery"**
- Final confirmation button
- Large, prominent, green background

#### 3. Feedback

**What tells users they're succeeding?**

**Immediate Feedback (<100ms):**
- Haptic feedback (vibration)
- Green checkmark animation (scales up from center)
- Screen shows: "Delivery completed ✓" (toast notification)

**Visual Feedback:**
- Delivery card in list shows "Delivered" badge (green)
- Progress bar advances: "11 of 30 deliveries completed"
- If offline: Banner appears "Saved to phone - will sync later"

**Sync Status:**
- If online: Badge shows "Synced ✓" (green cloud icon)
- If offline: Badge shows "Saved locally" (gray phone icon)
- In header: "3 pending sync" or "All synced ✓"

**No-Error Feedback:**
- If offline, NO scary error message
- Instead: Reassuring banner "You're offline - no worries, we'll sync later"

#### 4. Completion

**How do users know they're done?**

**Screen Transitions:**
- Delivery detail screen closes (slides away)
- Returns to delivery list
- Just-completed delivery moves to bottom (marked "Delivered")
- Next delivery in route is highlighted (scrolls into view)

**What's Next:**
- "Navigate to next delivery" button appears (prominent)
- Driver can tap to start navigation (opens Waze/Google Maps)
- Or tap any delivery card to view details

**End of Route:**
- When all deliveries completed: "Route complete!" screen
- Shows: Total deliveries, time spent, cash collected
- Button: "View Settlement" (generates QR code for cash reconciliation)

### The Magic in the Details

**Why This Experience Works:**

1. **Instant Gratification** - Green checkmark in <100ms feels responsive
2. **Transparency Builds Trust** - Sync status always visible, never hidden
3. **Reassuring, Not Scary** - Offline messaging reduces anxiety
4. **Seamless Transitions** - Online/offline switches feel magical
5. **Progress Feedback** - Drivers see accomplishments, feel motivated

**This is the interaction that, if we nail it, everything else follows:**
- Drivers trust the app because it never loses data
- They work faster because they're not worrying about sync status
- They feel accomplished seeing progress and completions
- They tell other drivers: "This app just works - even without internet"

---

## Visual Design Foundation

### Color System

**Brand Colors**

**Primary: Morocco Green (#006233)**
- Usage: Primary buttons, active navigation states, success confirmations
- Emotional association: Trust, reliability, growth
- Accessibility: WCAG AA compliant with white text (contrast ratio: 7.2:1)

**Secondary: Morocco Red (#C1272D)**
- Usage: Alerts, important actions, error states, cancel buttons
- Emotional association: Urgency, attention, importance
- Accessibility: WCAG AA compliant with white text (contrast ratio: 5.8:1)

**Semantic Color Mapping**

```javascript
// Success states
success: '#10B981'  // Emerald green - "Delivered ✓", "Synced", "Route complete"
successLight: '#D1FAE5'  // Light green background for success banners

// Warning states
warning: '#F59E0B'  // Amber - "Offline mode", low battery, storage warning
warningLight: '#FEF3C7'  // Light amber background

// Error states
error: '#EF4444'  // Red - "Failed delivery", sync errors, critical issues
errorLight: '#FEE2E2'  // Light red background

// Info states
info: '#3B82F6'  // Blue - Informational tooltips, help text
infoLight: '#DBEAFE'  // Light blue background

// Neutral grays
gray50: '#F9FAFB'   // Light backgrounds
gray100: '#F3F4F6'  // Subtle borders
gray200: '#E5E7EB'  // Card borders
gray300: '#D1D5DB'  // Disabled states
gray400: '#9CA3AF'  // Placeholder text
gray500: '#6B7280'  // Secondary text
gray600: '#4B5563'  // Body text
gray700: '#374151'  // Primary text
gray800: '#1F2937'  // Headings
gray900: '#111827'  // Dark backgrounds
```

**Color Usage Guidelines**

1. **Primary Actions** - Morocco green (#006233)
   - "Complete Delivery", "Start Route", "Confirm"
   - Always white text for contrast
   - Slightly darker green (#004D29) for pressed state

2. **Secondary/Destructive Actions** - Red (#C1272D)
   - "Cancel", "Delete", "Skip Delivery"
   - Always white text for contrast
   - Lighter red (#D94A3F) for pressed state

3. **Status Indicators**
   - Delivered: Success green (#10B981)
   - In Transit: Info blue (#3B82F6)
   - Pending: Warning amber (#F59E0B)
   - Failed: Error red (#EF4444)

4. **Offline/Connectivity States**
   - Online: Success green badge with "All synced ✓"
   - Offline: Warning amber banner with "Offline - will sync later"
   - Syncing: Info blue with spinner animation

### Typography System

**Typeface Selection**

**Primary: System Font Stack (San Francisco / Roboto)**
- **Why:** Native to iOS and Android, zero download time, excellent readability
- **Usage:** All UI text, body copy, headings
- **Implementation:** React Native's default font (no custom font loading)

**Font Stack:**
```css
font-family:
  -apple-system,      /* iOS SF Pro */
  BlinkMacSystemFont,  /* macOS */
  'Segoe UI',          /* Windows */
  Roboto,              /* Android */
  Helvetica, Arial,    /* Fallbacks */
  sans-serif;
```

**Type Scale**

```javascript
// Display (rare, for special occasions)
display: {
  fontSize: 30,
  lineHeight: 36,
  fontWeight: '700',  // Bold
  letterSpacing: 0,   // Normal
}

// H1 - Screen titles
h1: {
  fontSize: 24,
  lineHeight: 32,
  fontWeight: '700',  // Bold
  letterSpacing: 0,
}

// H2 - Section headers
h2: {
  fontSize: 20,
  lineHeight: 28,
  fontWeight: '600',  // Semi-bold
  letterSpacing: 0,
}

// H3 - Card titles, labels
h3: {
  fontSize: 18,
  lineHeight: 28,
  fontWeight: '600',  // Semi-bold
  letterSpacing: 0,
}

// Body - Primary content
body: {
  fontSize: 16,
  lineHeight: 24,
  fontWeight: '400',  // Regular
  letterSpacing: 0,
}

// Callout - Secondary information
callout: {
  fontSize: 14,
  lineHeight: 20,
  fontWeight: '400',  // Regular
  letterSpacing: 0,
}

// Subheadline - Metadata, timestamps
subheadline: {
  fontSize: 12,
  lineHeight: 16,
  fontWeight: '400',  // Regular
  letterSpacing: 0,
}
```

**Typography Hierarchy**

**Screen Headers (H1)**
- Usage: Screen titles at top of each screen
- Style: 24px bold, gray-900
- Example: "Route 1", "Delivery Details", "Settlement"

**Section Headers (H2)**
- Usage: Major sections within screens
- Style: 20px semi-bold, gray-800
- Example: "Pending Deliveries", "Today's Summary"

**Card Titles (H3)**
- Usage: Delivery card addresses, recipient names
- Style: 18px semi-bold, gray-800
- Example: "123 Avenue Mohammed V", "Ahmed Benali"

**Body Text**
- Usage: Descriptions, instructions, content
- Style: 16px regular, gray-700
- Example: "Tap to complete delivery", "Enter your password"

**Secondary Text (Callout)**
- Usage: Helper text, timestamps, metadata
- Style: 14px regular, gray-500
- Example: "Updated 2 min ago", "Cash on delivery"

**Labels (Subheadline)**
- Usage: Badges, tags, small labels
- Style: 12px regular, uppercase or semi-bold
- Example: "PENDING", "DELIVERED", "CASH"

**Accessibility Considerations**
- Minimum font size: 12px (for labels)
- Body text: 16px minimum (iOS recommendation)
- Line height: 1.4–1.6 for readability
- Contrast ratio: 4.5:1 minimum for normal text, 3:1 for large text

### Spacing & Layout Foundation

**Spacing System: 8pt Base Grid**

All spacing follows multiples of 4px (half of 8pt base grid):

```javascript
spacing: {
  xs: '4px',   // Tight spacing (icons in buttons)
  sm: '8px',   // Compact (related items)
  md: '16px',  // Standard (padding inside cards)
  lg: '24px',  // Spacious (between sections)
  xl: '32px',  // Very spacious (major separations)
  '2xl': '48px',  // Screen padding (top/bottom)
}
```

**Spacing Usage Guidelines**

1. **Component Internal Spacing**
   - Card padding: 16px (md)
   - Button padding: 12px vertical, 24px horizontal
   - Input padding: 12px vertical, 16px horizontal

2. **Component Spacing**
   - Between cards in list: 8px (sm)
   - Between sections: 24px (lg)
   - Between form fields: 16px (md)

3. **Screen Spacing**
   - Horizontal screen margins: 16px (md)
   - Vertical screen margins: 16px (md) top, 24px (lg) bottom
   - Safe area: Respects device notches/home indicator

**Layout Principles**

1. **Thumb-Friendly Layout**
   - Primary actions in bottom 1/3 of screen (easy thumb reach)
   - Large touch targets: 44pt minimum (iOS HIG)
   - No actions in top corners (hard to reach on large phones)

2. **Content Density: Medium**
   - Not too dense (overwhelming while driving)
   - Not too sparse (wastes screen space, excessive scrolling)
   - Balanced: One primary action + 1-2 secondary actions per screen

3. **Visual Hierarchy**
   - Large headings (24px) → Establish context
   - Medium cards (16px padding) → Group related info
   - Small labels (12px) → Provide detail
   - Generous white space (16-24px) → Reduce cognitive load

4. **Grid System: 4-Column Layout** (for cards)
   ```
   [ 16px margin ]
   [ Card 1 (25%) ] [ Card 2 ] [ Card 3 ] [ Card 4 ] [ 16px margin ]
   ```
   - Mostly used for landscape mode or tablets
   - Portrait mode: Single column (full width cards)

5. **Responsive Breakpoints**
   - Small: <375px (iPhone SE) - Minimize scrolling
   - Medium: 375-428px (iPhone 13-14) - Primary target
   - Large: >428px (iPhone Pro Max) - Use extra space efficiently

**Component Spacing Examples**

**Delivery Card:**
```
┌─────────────────────────────────┐ ← Card (bg-white, rounded-lg, shadow-md)
│                                 │
│  [Icon]  Ahmed Benali    [Badge]│ ← 16px padding, 8px between items
│         123 Ave Mohammed V       │
│                                 │
│  [Navigate] [Complete]          │ ← 16px padding, 8px between buttons
│                                 │
└─────────────────────────────────┘
```

**Screen Header:**
```
┌─────────────────────────────────┐
│ Route 1                  [Sync] │ ← 16px margins, 24px top padding
│ ─────────────────────────────── │ ← Divider
│                                 │
│ 30 deliveries • 4-6 hours       │ ← Subheading, 8px below title
└─────────────────────────────────┘
```

### Accessibility Considerations

**Color Contrast**
- All text combinations meet WCAG AA standards (4.5:1 minimum)
- Large text (18px+) meets WCAG AA at 3:1 ratio
- Interactive elements (buttons) have 3:1 minimum contrast against background

**Touch Targets**
- Minimum size: 44x44pt (iOS HIG), 48x48dp (Android)
- Primary buttons: 48pt height for easy tapping
- Icon buttons: 44x44pt tap area

**Text Scaling**
- Support iOS Dynamic Type (user can set system font size)
- Support Android font scale (Small, Default, Large, Largest)
- Test layouts at 200% text size to prevent overflow

**Screen Reader Support**
- All interactive elements have accessibility labels
- Images have descriptive alt text
- Icons have text labels or accessibility hints
- Status changes are announced (e.g., "Delivery completed")

**Focus Indicators**
- Clear focus rings for keyboard navigation (Android tablets)
- High contrast focus indicators for low vision users

---

## Design Direction Decision

### Chosen Approach: "Transparent & Confident"

This direction emphasizes clarity, reliability, and peace of mind - directly supporting our core emotional goal of "Confident Calm" for drivers working in connectivity-challenged environments.

### Design Directions Explored

**Considered Alternatives:**

1. **Minimal/Whitespace-Heavy** - Too sparse, wastes valuable screen space, requires excessive scrolling while working
2. **Dashboard/Dense** - Too overwhelming, increases cognitive load during active deliveries
3. **Colorful/Playful** - Doesn't match professional logistics context or Moroccan cultural expectations
4. **Dark/High-Contrast** - Good for night shifts but may reduce readability in bright daylight
5. **Transparent & Confident** ✅ **(CHOSEN)** - Balances clarity, density, and reassurance

### Chosen Direction: "Transparent & Confident"

**Core Philosophy:**
- **Transparency First:** Always show system state (sync status, connectivity, saved data)
- **Confidence Through Clarity:** One primary action per screen, obvious next steps
- **Medium Density:** Information-rich but not overwhelming, minimal scrolling
- **Reassuring Feedback:** Every action gets immediate, positive confirmation

**Visual Characteristics:**

**1. Layout: Card-Based with Clear Hierarchy**
- Full-width delivery cards (max readability while glancing)
- Generous spacing (16px padding, 8px between cards)
- Visual depth through subtle shadows (shadow-md)
- Top-to-bottom information flow (matches natural reading)

**2. Color Application: Purposeful & Semantic**
- **Primary (Morocco Green #006233):** Primary CTAs only - "Complete Delivery", "Start Route"
- **Secondary (Morocco Red #C1272D):** Destructive actions only - "Cancel", "Skip"
- **Semantic Colors:** Status badges (success green, warning amber, error red, info blue)
- **Neutral Grays:** Backgrounds (gray-50, gray-100), text (gray-600 to gray-900)
- **60/30/10 Rule:** 60% neutral, 30% brand green, 10% accent/red

**3. Typography: System Fonts with Clear Hierarchy**
- Headlines: 24px bold (screen titles)
- Body: 16px regular (delivery details, addresses)
- Labels: 12px semi-bold (badges, metadata)
- High contrast: Gray-900 on white (18:1 ratio, excellent readability)

**4. Spacing: Generous but Efficient**
- 8pt base grid (4, 8, 12, 16, 24, 32px)
- Card padding: 16px (comfortable, not cramped)
- Between sections: 24px (clear separation)
- Touch targets: 44pt minimum (thumb-friendly)

**5. Navigation: Bottom Tabs + Prominent Primary Actions**
- 5-tab bottom navigation: Pre-Shift | Route | Delivery | Cash | Profile
- Large primary button at bottom: "Complete Delivery", "Navigate"
- Secondary actions in header or overflow menu

**6. Offline-First Visual Language**
- Persistent connectivity banner (top): "Offline - will sync later ✓"
- Sync status badges: "Saved locally" (gray phone) or "Synced ✓" (green cloud)
- Pending sync counter: "3 pending sync" in header
- Success animations: Green checkmark + "Saved to phone" toast

**7. Component Design**

**Delivery Card:**
```
┌─────────────────────────────────────┐
│                                     │
│  [📍]  Ahmed Benali        [PENDING]│ ← 18px semi-bold
│        123 Avenue Mohammed V         │ ← 16px regular
│        Casablanca 20250              │
│                                     │
│  📦 Package: Small box              │
│  💵 COD: 150 MAD                    │ ← 14px secondary
│                                     │
│  [Navigate]    [Complete Delivery]  │ ← Primary action (green)
│                                     │
└─────────────────────────────────────┘
```

**Offline Banner:**
```
┌─────────────────────────────────────┐
│  ⚠️  You're offline - no worries,   │ ← Amber background, dark text
│      we'll sync later               │
└─────────────────────────────────────┘
```

**Sync Status Badge:**
- **Online:** Green badge "All synced ✓" (green-500 bg, white text)
- **Offline:** Gray badge "Saved locally" (gray-500 bg, white text)
- **Syncing:** Blue badge "Syncing..." (blue-500 bg, white text + spinner)

### Design Rationale

**Why This Direction Works for WAZND DRIVER:**

1. **Transparency Builds Trust** (Core FR: Zero data loss)
   - Always-visible sync status eliminates "Did it save?" anxiety
   - Offline banner is reassuring, not scary
   - Clear badges show system state at all times

2. **Matches Driver Mental Model** (From Step 7)
   - Card layout mirrors paper delivery sheets (familiar)
   - Top-to-bottom flow = natural reading order
   - One primary action per screen = simple decision-making

3. **Optimized for Work Context** (30-50 deliveries/day)
   - Medium density = see more without scrolling
   - Large touch targets = easy while driving/parked
   - High contrast = readable in bright sunlight

4. **Supports "Confident Calm" Emotional Goal** (From Step 4)
   - Green checkmarks = instant gratification
   - Generous white space = reduced cognitive load
   - Reassuring error messages = "we've got this"

5. **Aligns with Morocco Brand** (From architecture)
   - Morocco green as primary color = national identity
   - Professional, trustworthy aesthetic = logistics context
   - System fonts = performance and cultural neutrality

6. **Offline-First Visual Language** (Core NFR)
   - Persistent but not intrusive offline indicators
   - Sync queue visualization (like WhatsApp pending messages)
   - Success celebrations when connectivity returns

### Implementation Approach

**Phase 1: Foundation (Week 1-2)**
- Extend tailwind.config.js with design tokens
- Create core UI components (Button, Card, Badge, Banner)
- Build Layout components (Screen, Header, Container)

**Phase 2: Pattern Library (Week 2-3)**
- DeliveryCard component (status, actions, POD)
- ProgressBar component (route completion)
- SyncBanner component (connectivity status)
- EmptyState component (no routes, no deliveries)

**Phase 3: Screen Design (Week 3-4)**
- **SplashScreen:** Logo + 2s delay + session check
- **LoginScreen:** Email/password + biometric button
- **RouteListScreen:** Delivery cards + progress bar + sync status
- **DeliveryDetailScreen:** Large "Complete Delivery" button + POD capture
- **SettlementScreen:** QR code generation + cash summary

**Phase 4: Refinement (Week 4)**
- Accessibility audit (WCAG AA compliance)
- RTL testing (Arabic language support)
- Performance optimization (60fps animations)
- User testing with 3-5 drivers

**Design Tokens to Extend tailwind.config.js:**
```javascript
module.exports = {
  theme: {
    extend: {
      colors: {
        brand: {
          green: '#006233',
          red: '#C1272D',
        },
        success: '#10B981',
        warning: '#F59E0B',
        error: '#EF4444',
        info: '#3B82F6',
      },
      fontSize: {
        'display': ['30px', { lineHeight: '36px', fontWeight: '700' }],
        'h1': ['24px', { lineHeight: '32px', fontWeight: '700' }],
        'h2': ['20px', { lineHeight: '28px', fontWeight: '600' }],
        'h3': ['18px', { lineHeight: '28px', fontWeight: '600' }],
        'body': ['16px', { lineHeight: '24px', fontWeight: '400' }],
        'callout': ['14px', { lineHeight: '20px', fontWeight: '400' }],
        'subheadline': ['12px', { lineHeight: '16px', fontWeight: '400' }],
      },
      spacing: {
        'xs': '4px',
        'sm': '8px',
        'md': '16px',
        'lg': '24px',
        'xl': '32px',
        '2xl': '48px',
      },
      borderRadius: {
        'sm': '4px',
        'md': '8px',
        'lg': '12px',
        'xl': '16px',
        'full': '9999px',
      },
      boxShadow: {
        'card': '0 1px 3px rgba(0, 0, 0, 0.12), 0 1px 2px rgba(0, 0, 0, 0.24)',
      },
    },
  },
}
```

**Key Design Principles:**
1. **Transparency:** Always show sync status and connectivity
2. **Simplicity:** One primary action per screen
3. **Feedback:** Instant confirmation (<100ms) for all actions
4. **Accessibility:** WCAG AA contrast, 44pt touch targets
5. **Performance:** System fonts, minimal assets, 60fps animations

---

## User Journey Flows

### Critical Journeys

Based on the PRD user journeys (Ahmed and Fatima) and our core experience work, these are the make-or-break journeys:

1. **First Login & Device Registration** - One-time setup, critical for security
2. **Download Route for Offline Work** - Pre-shift preparation, essential for offline reliability
3. **Complete a Single Delivery** - The core experience (30-50 times/day)
4. **Offline Sync Recovery** - Critical error recovery path
5. **End-of-Shift Settlement** - Cash reconciliation, prevents disputes

### Journey 1: First Login & Device Registration

**User Goal:** Authenticate and register device for secure access

**Entry Point:** User opens app for first time (after Splash screen)

**Flow Design:**

```mermaid
graph TD
    A[Splash Screen Complete] --> B{Device Registered?}
    B -->|No| C[Show Device Registration Screen]
    B -->|Yes| D[Show Login Screen]

    C --> E[Enter Device Name]
    E --> F[Read Device ID Automatically]
    F --> G[Review Device Binding Notice]
    G --> H{Agree to Device Binding?}
    H -->|No| I[Cannot Proceed - Show Explanation]
    H -->|Yes| J[Register Device API Call]

    J --> K{Registration Success?}
    K -->|No| L[Show Error - Retry Option]
    L --> J
    K -->|Yes| M[Save Device ID to Redux]
    M --> D

    D --> N[Enter Email/Password]
    N --> O{Credentials Valid?}
    O -->|No| P[Show Error - Clear Password]
    P --> N
    O -->|Yes| Q[Login API Call]

    Q --> R{Login Success?}
    R -->|No| S[Show Error - Offer Retry]
    S --> N
    R -->|Yes| T[Save Auth Token]
    T --> U{Biometric Available?}

    U -->|Yes| V[Show Biometric Setup Screen]
    V --> W{Enable Biometric?}
    W -->|Yes| X[Setup Face ID/Touch ID]
    W -->|No| Y[Skip Biometric]

    X --> Z[Save Biometric Preference]
    Y --> Z
    Z --> AA[Navigate to Main App]

    U -->|No| AA

    AA --> AB[Main Tab Navigator]
    AB --> AC[Pre-Shift Tab]
```

**Key Decisions:**
- Device binding is mandatory (security requirement FR5)
- Biometric is optional but recommended
- Clear error messages for each failure point
- Progress indication: "Step 1 of 2: Device Registration"

**Error Recovery:**
- Network error during registration: "Check your connection and tap Retry"
- Device already registered: "Contact support to transfer your account"
- Invalid credentials: "Check your email and password"

### Journey 2: Download Route for Offline Work

**User Goal:** Download daily route to work offline

**Entry Point:** Pre-Shift tab after login

**Flow Design:**

```mermaid
graph TD
    A[Open Pre-Shift Tab] --> B{Route Assigned?}
    B -->|No| C[Show Empty State - No Routes]
    C --> D[Contact Dispatcher Button]

    B -->|Yes| E[Check Sync Status]
    E --> F{Route Downloaded?}

    F -->|Yes| G[Show Route Summary Card]
    G --> H[Display: 30 deliveries • 4-6 hours]
    H --> I[Show Downloaded Badge - Green Checkmark]
    I --> J[Enable Start Route Button]

    F -->|No| K[Show Route Summary Card]
    K --> L[Display: 30 deliveries • 4-6 hours]
    L --> M[Show Download Button - Primary Green]

    M --> N[Tap Download Route]
    N --> O{Connectivity Available?}

    O -->|No| P[Show Offline Alert]
    P --> Q[Need Internet to Download Route]
    Q --> R[Offer Retry when Connection Returns]

    O -->|Yes| S[Show Download Progress]
    S --> T[Progress Bar: 0% → 100%]
    T --> U[Status: Downloading deliveries...]

    U --> V{Download Complete?}
    V -->|No| W[Show Error - Retry Button]
    W --> N
    V -->|Yes| X[Save to SQLite Database]
    X --> Y[Show Success Animation]
    Y --> Z[Toast: Route downloaded ✓]
    Z --> J

    J --> AA[Tap Start Route]
    AA --> AB[Navigate to Route Tab]
    AB --> AC[Show First Delivery Card]
```

**Key Decisions:**
- Progress feedback during download (0-100%)
- Success animation creates confidence
- Clear messaging: "30 deliveries • 4-6 hours"
- Downloaded badge persists (visual confirmation)

**Error Recovery:**
- Network timeout: "Download interrupted - tap Retry"
- Partial download: "Resume download" (don't start over)
- Server error: "Route unavailable - contact dispatcher"

### Journey 3: Complete a Single Delivery (Core Experience)

**User Goal:** Successfully complete one delivery and move to next

**Entry Point:** Active delivery card in Route tab

**Flow Design:**

```mermaid
graph TD
    A[Route List Screen] --> B[Tap Delivery Card]
    B --> C[Open Delivery Detail Screen]

    C --> D{Already Confirmed?}
    D -->|No| E[Show Confirm Details Modal]
    D -->|Yes| F[Skip to POD Capture]

    E --> G[Display: Address, Recipient, Instructions]
    G --> H{Details Correct?}
    H -->|No| I[Edit Details Button]
    H -->|Yes| J[Tap Confirm Button]
    J --> K[Mark as Confirmed - Save Locally]
    K --> F

    F --> L{POD Required?}
    L -->|Photo| M[Open Camera]
    L -->|Signature| N[Open Signature Pad]
    L -->|None| O[Skip to Complete]

    M --> P[Take Photo]
    P --> Q{Photo Acceptable?}
    Q -->|No| M
    Q -->|Yes| R[Save Photo Locally]
    R --> S[Show Thumbnail Preview]

    N --> T[Capture Signature]
    T --> U{Signature Acceptable?}
    U -->|No| N
    U -->|Yes| V[Save Signature Locally]
    V --> W[Show Signature Preview]

    S --> X
    W --> X
    O --> X

    X --> Y{Connectivity Status?}
    Y -->|Online| Z[Tap Complete Delivery Button]
    Y -->|Offline| Z

    Z --> AA[Immediate Haptic Feedback]
    AA --> AB[Show Green Checkmark Animation]
    AB --> AC[Toast: Delivery completed ✓]

    AC --> AD{Online?}
    AD -->|Yes| AE[Sync to Server Immediately]
    AE --> AF[Show Synced Badge - Green Cloud]

    AD -->|No| AG[Save to SQLite Queue]
    AG --> AH[Show Saved Locally Badge - Gray Phone]
    AH --> AI[Update Pending Sync Counter]

    AF --> AJ
    AI --> AJ

    AJ --> AK[Close Delivery Detail Screen]
    AK --> AL[Return to Route List]
    AL --> AM[Move Completed Delivery to Bottom]
    AM --> AN[Scroll Next Delivery into View]
    AN --> AO[Highlight Next Delivery Card]

    AO --> AP{More Deliveries?}
    AP -->|Yes| AQ[Show Navigate to Next Delivery Button]
    AP -->|No| AR[Show Route Complete Screen]

    AR --> AS[Display Summary]
    AS --> AT[30 deliveries completed]
    AT --> AU[Time: 5h 23m]
    AU --> AV[Button: View Settlement]
```

**Key Optimizations:**
- <100ms feedback on "Complete Delivery" tap
- Automatic progression to next delivery (no friction)
- Clear success indicators (green checkmarks, progress)
- Seamless online/offline handling (driver doesn't care)

**Micro-Delight Moments:**
- Green checkmark scales up from center (satisfying)
- Toast notification: "Delivery completed ✓"
- Progress bar advances: "11 of 30 deliveries"
- Next delivery auto-highlights (one step closer to done)

**Error Recovery:**
- Camera fails: "Take photo failed - tap Retry" or "Skip photo"
- Save fails: "Saving... (show spinner)" - auto-retry 3x
- Sync fails: "Saved to phone - will sync later ✓" (no anxiety)

### Journey 4: Offline Sync Recovery

**User Goal:** Data syncs seamlessly when connectivity returns

**Entry Point:** Background sync worker detects connection

**Flow Design:**

```mermaid
graph TD
    A[Working Offline] --> B[Complete Delivery]
    B --> C[Save to SQLite Queue]
    C --> D[Update Pending Sync Counter: 1]

    D --> E{Connectivity Returns?}
    E -->|No| F[Continue Working Offline]
    F --> G[Complete Another Delivery]
    G --> H[Save to SQLite Queue]
    H --> I[Update Pending Sync Counter: 2]

    I --> E

    E -->|Yes| J[Background Sync Worker Activates]
    J --> K[Check Pending Queue]
    K --> L{Pending Items?}
    L -->|No| M[All Synced - Show Badge]

    L -->|Yes| N[Start Sync Process]
    N --> O[Show Syncing Banner: Blue]
    O --> P[Display: Syncing 2 deliveries...]

    P --> Q[Sync First Item]
    Q --> R{Sync Success?}
    R -->|No| S[Mark as Failed - Keep in Queue]
    R -->|Yes| T[Mark as Synced]

    T --> U{More Pending?}
    U -->|Yes| V[Sync Next Item]
    U -->|No| W[All Synced]

    V --> Q

    S --> X{Retry Count < 3?}
    X -->|Yes| Y[Retry Sync Later]
    X -->|No| Z[Show Failed Sync Alert]
    Z --> AA[Manual Sync Button]

    W --> AB[Hide Syncing Banner]
    AB --> AC[Show Success Toast: 2 deliveries synced]
    AC --> AD[Update All Badges to Synced]
    AD --> AE[Clear Pending Sync Counter]

    AE --> AF[Show Celebration Animation Optional]
    AF --> AG[Confetti or Checkmark Burst]
```

**Key Optimizations:**
- Background sync (doesn't interrupt work)
- Transparent to user (unless fails)
- Retry logic (up to 3 attempts)
- Success celebration (micro-delight)

**Error Recovery:**
- Sync failure: "3 deliveries failed to sync - tap Retry"
- Server error: "Server unavailable - will retry later"
- Conflict (duplicate): "Keep newer version" (smart merge)

### Journey 5: End-of-Shift Settlement

**User Goal:** Generate settlement QR code for cash reconciliation

**Entry Point:** Cash tab after completing route

**Flow Design:**

```mermaid
graph TD
    A[Complete All Deliveries] --> B[Route Complete Screen]
    B --> C[Tap View Settlement]

    C --> D[Open Settlement Screen]
    D --> E{Settlement Data Ready?}

    E -->|Calculating| F[Show Loading Spinner]
    F --> G[Status: Calculating settlement...]
    G --> E

    E -->|Ready| H[Display Settlement Summary]
    H --> I[Total Deliveries: 30]
    I --> J[Total Cash Collected: 4,500 MAD]
    J --> K[Total COD Amount: 3,200 MAD]
    K --> L[Company Cash: 1,300 MAD]

    L --> M{Online?}
    M -->|Yes| N[Sync Settlement to Server]
    M -->|No| O[Show Offline Badge]

    N --> P[Generate Unique Settlement ID]
    O --> P

    P --> Q[Generate QR Code]
    Q --> R{QR Generated?}
    R -->|No| S[Show Error - Retry Button]
    S --> Q
    R -->|Yes| T[Display QR Code Large]

    T --> U[Show Settlement Details Below QR]
    U --> V[Settlement ID: SET-2025-12345]
    V --> W[Date: 27/12/2025]
    W --> X[Driver: Ahmed Benali]

    X --> Y{Share Options?}
    Y --> Z[Download PDF Button]
    Y --> AA[Share Button]
    Y --> BB[Print Button Optional]

    Z --> CC[Generate PDF Report]
    CC --> CD[Save to Downloads]
    CD --> CE[Toast: PDF saved ✓]

    AA --> CF[Open Share Sheet]
    CF --> CG[Share via WhatsApp/Email]

    BB --> CH[Connect to Printer]
    CH --> CI[Print Settlement Report]

    CE --> CJ[Show Dispute Resolution Info]
    CJ --> CK[Button: I have a question]
    CK --> CL[Open Support Chat]

    CE --> CM[Button: Start New Shift]
    CM --> CN[Return to Pre-Shift Tab]
    CN --> CO[Check for New Routes]
```

**Key Optimizations:**
- Instant calculation (no manual math)
- QR code eliminates disputes (audit trail)
- Multiple export options (PDF, share, print)
- Support access for questions

**Micro-Delight Moments:**
- Settlement generates instantly (<1s)
- QR code animation (draws from center)
- "All calculations verified" badge (confidence)
- Zero math errors = happy drivers

**Error Recovery:**
- Calculation fails: "Recalculating..." (auto-retry)
- QR generation fails: Regenerate with new ID
- Share fails: "Download saved to device"

### Journey Patterns

**Navigation Patterns:**

1. **Bottom Tab Primary Navigation** (Pre-Shift | Route | Delivery | Cash | Profile)
   - Always visible, current tab highlighted
   - Badges show pending items (e.g., "3" sync pending)

2. **Large Primary Action Button**
   - Bottom of screen (thumb-friendly)
   - Morocco green background, white text
   - 44pt minimum height

3. **Back Button for Navigation Hierarchy**
   - Top-left, consistent across screens
   - "Cancel" for modals, "Back" for drill-down

**Decision Patterns:**

1. **Confirm Before Destructive Actions**
   - Modal: "Skip delivery?" with "Yes, Skip" (red) / "Cancel" (gray)
   - Cannot undo - explicit confirmation required

2. **Smart Defaults**
   - Pre-confirm delivery details while navigating
   - Auto-advance to next delivery
   - Remember biometric preference

3. **Progressive Disclosure**
   - Show relevant info at each step
   - Don't overwhelm with all data at once

**Feedback Patterns:**

1. **Instant Feedback (<100ms)**
   - Haptic vibration on button tap
   - Green checkmark animation
   - Toast notifications

2. **Persistent Status Indicators**
   - Sync badges (always visible)
   - Offline banner (top of screen)
   - Progress bars (route completion)

3. **Success Celebrations**
   - Route complete animation
   - All synced message
   - Settlement QR generation

### Flow Optimization Principles

1. **Minimize Steps to Value**
   - Download route: 1 tap (after Pre-Shift)
   - Complete delivery: 2 taps max (Confirm → Complete)
   - Generate settlement: Automatic (no taps needed)

2. **Reduce Cognitive Load**
   - One primary action per screen
   - Progressive disclosure (show what's needed)
   - Smart defaults (don't ask redundant questions)

3. **Clear Progress Indication**
   - "11 of 30 deliveries" (know where you are)
   - Progress bars (visual completion)
   - Badges (sync status, offline status)

4. **Graceful Error Recovery**
   - Auto-retry (3x) before showing error
   - Reassuring messages ("Saved to phone")
   - Clear retry paths

5. **Moments of Delight**
   - Green checkmark animations
   - Success celebrations ("Route complete!")
   - Instant gratification (<100ms feedback)

---

## Component Strategy

### Design System Coverage Analysis

**Our Chosen Design System: NativeWind (from Step 6)**

NativeWind provides **utility classes**, NOT pre-built components. This means:
- ✅ Design tokens (colors, spacing, typography) available
- ✅ Utility classes for styling (bg-brand-green, text-lg, p-4, etc.)
- ❌ No pre-built Button, Card, Modal, Badge components
- ❌ No delivery-specific components

**What This Means:**
We need to build ALL components from scratch using NativeWind utilities as our foundation.

### Components Needed for WAZND DRIVER

Based on our user journeys and design direction, here's what we need:

**Foundation UI Components** (used across all screens):
1. Button (primary, secondary, outline, ghost variants)
2. Card (container with shadow and border)
3. Input (text fields with validation states)
4. Badge (status indicators)
5. Banner (offline, success, error, warning alerts)
6. Modal (confirmations, dialogs)
7. Divider (visual separation)
8. Progress Bar (route completion, download progress)

**Feature-Specific Components** (for driver workflows):
9. DeliveryCard (complex card with address, recipient, actions, status)
10. SyncBanner (connectivity status indicator)
11. OfflineIndicator (persistent offline banner)
12. SettlementQR (QR code display with details)
13. PhotoCapture (camera integration with preview)
14. SignaturePad (signature capture)

**Navigation Components**:
15. BottomTabBar (5-tab navigation)
16. ScreenHeader (title + back/menu actions)

### Custom Component Specifications

#### 1. Button Component

**Purpose:** Primary call-to-action element for all user interactions

**Variants:**
- **Primary:** Morocco green background, white text (main CTAs)
- **Secondary:** Gray background, dark text (secondary actions)
- **Outline:** Transparent with border, colored text (less prominent)
- **Destructive:** Red background, white text (dangerous actions)
- **Ghost:** Transparent, colored text (subtle actions)

**Sizes:** Small (36px), Medium (44px - default), Large (52px)

**States:** Default, Pressed (80% opacity), Disabled (40% opacity), Loading (spinner)

**Accessibility:**
- `role="button"`, `accessibilityLabel` prop
- Minimum touch target: 44x44pt

**Usage:**
```jsx
<Button variant="primary" size="medium" onPress={handleComplete}>
  Complete Delivery
</Button>
```

---

#### 2. Card Component

**Purpose:** Container for grouping related information with visual depth

**Variants:**
- **Default:** White background, shadow-md
- **Elevated:** White background, shadow-lg
- **Outlined:** White background, border, no shadow
- **Flat:** Gray-50 background, no shadow

**Accessibility:**
- `accessibilityLabel` if card represents single interactive element
- `accessibilityRole="article"` for informational cards

**Usage:**
```jsx
<Card variant="default" onPress={handlePress}>
  <DeliveryCardContent />
</Card>
```

---

#### 3. Badge Component

**Purpose:** Status indicators for deliveries, sync states, categories

**Variants:**
- **Success:** Green ("Delivered", "Synced")
- **Warning:** Amber ("Offline", "Pending")
- **Error:** Red ("Failed", "Error")
- **Info:** Blue ("In Transit", "Syncing")
- **Neutral:** Gray (metadata)

**Sizes:** Small (20px height), Medium (24px height)

**Accessibility:**
- `accessibilityLabel` describes status (e.g., "Status: Pending")
- `accessibilityRole="text"`

**Usage:**
```jsx
<Badge variant="success" size="medium">Delivered</Badge>
```

---

#### 4. Banner Component

**Purpose:** Persistent alerts for offline, errors, warnings, success states

**Variants:**
- **Offline:** Amber, wifi-off icon ("You're offline - no worries, we'll sync later")
- **Success:** Green, checkmark icon ("Route downloaded ✓")
- **Error:** Red, alert icon ("Failed to sync - tap Retry")
- **Warning:** Amber, warning icon ("Low battery - save your work")
- **Info:** Blue, info icon ("New updates available")

**States:** Visible (slide-in), Dismissing (fade out), Hidden (removed)

**Accessibility:**
- `accessibilityRole="alert"`
- `accessibilityLiveRegion="polite"`

**Usage:**
```jsx
<Banner variant="offline" onDismiss={handleDismiss}>
  You're offline - no worries, we'll sync later
</Banner>
```

---

#### 5. DeliveryCard Component (Feature-Specific)

**Purpose:** Display delivery information with actions and status

**Anatomy:**
```
┌────────────────────────────────────┐
│ [📍] Ahmed Benali         [Badge] │ ← Header: Icon, Name, Status
│      123 Avenue Mohammed V         │
│      Casablanca 20250              │
│                                    │
│ 📦 Package: Small box             │ ← Details
│ 💵 COD: 150 MAD                   │
│                                    │
│ [Navigate]    [Complete Delivery] │ ← Actions
└────────────────────────────────────┘
```

**Props:**
- `delivery`: Delivery object (address, recipient, package, COD, status)
- `onNavigate`: Callback for navigate button
- `onComplete`: Callback for complete button
- `status`: Current delivery status (pending, in-transit, delivered, failed)

**States:**
- **Pending:** Default styling, "PENDING" badge
- **In Transit:** "IN TRANSIT" badge, subtle progress indicator
- **Delivered:** Grayed out, "DELIVERED" badge, checkmark icon
- **Failed:** "FAILED" badge, red border

**Accessibility:**
- Entire card: `accessibilityRole="button"` if tappable
- `accessibilityLabel`: "Delivery to Ahmed Benali at 123 Avenue Mohammed V, status: Pending"
- Action buttons: Separate `accessibilityLabel` each

**Usage:**
```jsx
<DeliveryCard
  delivery={delivery}
  status="pending"
  onNavigate={() => openMaps(delivery.address)}
  onComplete={() => completeDelivery(delivery.id)}
/>
```

---

#### 6. SyncBanner Component (Feature-Specific)

**Purpose:** Persistent connectivity and sync status indicator

**Variants:**
- **Online:** Green, "All synced ✓"
- **Offline:** Amber, wifi-off icon, "Offline - {pendingCount} pending sync"
- **Syncing:** Blue, spinner, "Syncing {completed}/{total}..."
- **Error:** Red, "Sync failed - tap Retry"

**States:** Visible (fixed top, slide down), Hidden (slide up)

**Accessibility:**
- `accessibilityRole="alert"`
- `accessibilityLiveRegion="polite"`
- Dynamic announcements: "Connection lost. Working offline. 3 items pending sync."

**Usage:**
```jsx
<SyncBanner
  status="offline"
  pendingCount={3}
  onRetry={handleRetry}
/>
```

---

### Component Implementation Strategy

**Foundation Approach:**

1. **Build Core Components First** (Week 1)
   - Button, Card, Badge, Banner (used everywhere)
   - Establish patterns for variants, sizes, states
   - Create component showcase for testing

2. **Build Feature Components** (Week 2)
   - DeliveryCard, SyncBanner, OfflineIndicator
   - Use foundation components as building blocks
   - Test with real delivery data

3. **Add Polish** (Week 2-3)
   - Animations (slide-in, fade, scale)
   - Haptic feedback integration
   - Accessibility testing (VoiceOver, TalkBack)

**Code Organization:**

```
src/
├── components/
│   ├── ui/                          # Foundation components
│   │   ├── Button.tsx
│   │   ├── Card.tsx
│   │   ├── Badge.tsx
│   │   ├── Banner.tsx
│   │   ├── Input.tsx
│   │   ├── Modal.tsx
│   │   ├── ProgressBar.tsx
│   │   └── index.ts                 # Export all
│   │
│   └── features/                    # Feature-specific components
│       ├── delivery/
│       │   ├── DeliveryCard.tsx
│       │   ├── PhotoCapture.tsx
│       │   └── SignaturePad.tsx
│       ├── offline/
│       │   ├── SyncBanner.tsx
│       │   └── OfflineIndicator.tsx
│       └── settlement/
│           └── SettlementQR.tsx
│
└── features/
    ├── auth/
    │   └── components/             # Auth-specific composites
    ├── delivery/
    │   └── components/
    └── settlement/
        └── components/
```

**Reusability Patterns:**

1. **Composition Over Inheritance**
   - DeliveryCard = Card + Badge + Button
   - Don't repeat layout code

2. **Variant Props**
   - Use `variant` and `size` props consistently
   - Map to NativeWind classes via object lookup

3. **Accessibility First**
   - Every component has accessibility props
   - Test with screen reader from day one

4. **Performance**
   - Use React.memo for expensive components (DeliveryCard lists)
   - Avoid inline functions in render (use useCallback)
   - Optimize list rendering with FlatList

### Implementation Roadmap

**Phase 1: Core UI Components (Week 1, Priority: CRITICAL)**

Needed for Phase 1 remediation (Login, Splash, Device Registration, Biometric Setup):
1. **Button** - Every screen needs buttons
2. **Input** - Login forms, device registration
3. **Card** - Delivery cards (core experience)
4. **Badge** - Status indicators everywhere
5. **Banner** - Offline alerts, error messages

**Phase 2: Feature Components (Week 2, Priority: HIGH)**

Needed for Phase 2+ (Offline Database, Route Management):
6. **DeliveryCard** - Core experience (30-50 times/day)
7. **SyncBanner** - Offline transparency (critical NFR)
8. **ProgressBar** - Route completion, download progress
9. **Modal** - Confirmation dialogs
10. **PhotoCapture** - POD workflow

**Phase 3: Enhancement Components (Week 3, Priority: MEDIUM)**

Nice-to-have for UX polish:
11. **SignaturePad** - Signature POD capture
12. **SettlementQR** - Settlement QR code display
13. **OfflineIndicator** - Persistent connectivity status
14. **EmptyState** - No routes, no deliveries screens

**Phase 4: Refinement (Week 4, Priority: LOW)**

Optimization and polish:
15. Animations and transitions
16. Advanced accessibility features
17. Performance optimizations
18. Component documentation (Storybook)

---

## UX Consistency Patterns

### Critical Pattern Categories for WAZND DRIVER

Based on our user journeys and component strategy, here are the most critical pattern categories:

1. **Button Hierarchy** (every screen has buttons)
2. **Feedback Patterns** (offline/online sync, delivery completion)
3. **Form Patterns** (login, device registration)
4. **Navigation Patterns** (5-tab bottom navigation, back button)
5. **Loading & Empty States** (route downloads, no deliveries)

Less critical (can defer):
- Modal patterns (used but not core to driver workflow)
- Search/filtering (not needed in Phase 1-2)

### Button Hierarchy Patterns

**When to Use:**

**Primary Button (Morocco Green)**
- Main CTAs: "Complete Delivery", "Start Route", "Confirm"
- One per screen maximum (avoid decision paralysis)
- Bottom of screen (thumb-friendly)

**Secondary Button (Gray)**
- Alternative actions: "Cancel", "Go Back"
- Paired with primary button in confirmation dialogs

**Destructive Button (Red)**
- Dangerous actions: "Skip Delivery", "Delete", "Sign Out"
- Clearly separated from other actions (not adjacent to primary)

**Outline/Ghost Button**
- Low-emphasis actions: "Edit Profile", "View Details"
- Secondary navigation or optional actions

**Visual Design:**
```
Primary:   [ Complete Delivery ]  ← Morocco green (#006233), white text
Secondary: [ Cancel ]             ← Gray (#E5E7EB), dark text
Destructive:[ Skip Delivery ]     ← Red (#C1272D), white text
Ghost:     Edit Profile           ← Transparent, brand green text
```

**Button Placement Rules:**
1. **Primary action:** Bottom-right (easiest to reach with right thumb)
2. **Secondary action:** Bottom-left (paired with primary)
3. **Single action:** Center-aligned or full-width
4. **Header actions:** Top-right (icons only, 44x44pt)

**Accessibility:**
- Minimum touch target: 44x44pt (iOS HIG)
- Contrast ratio: 4.5:1 minimum (WCAG AA)
- Clear labels: "Complete Delivery" not "Submit"
- `accessibilityLabel`: "Complete delivery to Ahmed Benali"
- `accessibilityHint`: "Double tap to mark delivery as complete"

**Mobile Considerations:**
- Full-width buttons on small screens (<375px)
- 8px spacing between paired buttons
- 44pt minimum height (thumb-friendly)
- Active state: 80% opacity (visual feedback <100ms)

### Feedback Patterns

**When to Use:**

**Success Feedback** (Green + Checkmark)
- Delivery completed: "Delivery completed ✓" (toast, 2s)
- Route downloaded: "Route downloaded ✓" (banner, 3s)
- Settlement generated: QR code animation
- Sync successful: "3 deliveries synced" (toast)

**Warning Feedback** (Amber + Icon)
- Offline mode: "You're offline - no worries, we'll sync later" (persistent banner)
- Low battery: "Low battery - save your work" (banner)
- Storage full: "Storage almost full - sync now" (banner)

**Error Feedback** (Red + Solution)
- Sync failed: "Failed to sync - tap Retry" (banner + action button)
- Camera failed: "Take photo failed - tap Retry or Skip" (modal)
- Network timeout: "Connection lost - check your internet" (toast)
- Invalid credentials: "Check your email and password" (inline)

**Info Feedback** (Blue + Icon)
- Syncing in progress: "Syncing 2 deliveries..." (banner with spinner)
- Route downloading: "Downloading route... 45%" (progress bar)
- Updates available: "New version available" (banner)

**Visual Design:**

**Toast (Temporary)**
```jsx
// Success Toast
<View className="bg-success px-4 py-3 rounded-lg shadow-lg">
  <Icon name="checkmark" size={20} className="text-white mr-2" />
  <Text className="text-white font-medium">Delivery completed ✓</Text>
</View>

// Auto-dismiss after 2-3 seconds
// Position: Top-center or Bottom-center
// Animation: Slide down + fade in
```

**Banner (Persistent)**
```jsx
// Offline Banner
<View className="bg-warning p-4 flex-row items-center">
  <Icon name="wifi-off" size={20} className="text-white mr-3" />
  <Text className="text-white flex-1">You're offline - no worries, we'll sync later</Text>
  <TouchableOpacity onPress={onDismiss}>
    <Icon name="close" size={20} className="text-white ml-2" />
  </TouchableOpacity>
</View>

// Position: Fixed top, below status bar
// Dismissible: Yes (X icon)
// Animation: Slide down
```

**Modal (Blocking)**
```jsx
// Error Modal
<View className="flex-1 justify-center items-center bg-black/50">
  <View className="bg-white rounded-lg p-6 mx-4 shadow-lg">
    <Icon name="alert" size={32} className="text-error mb-3" />
    <Text className="text-xl font-semibold mb-2">Sync Failed</Text>
    <Text className="text-gray-700 mb-4">3 deliveries couldn't sync. Check your connection and try again.</Text>

    <View className="flex-row space-x-3">
      <Button variant="secondary" onPress={onCancel}>Cancel</Button>
      <Button variant="primary" onPress={onRetry}>Retry</Button>
    </View>
  </View>
</View>

// Blocks interaction with background
// Dismissible: Tap outside or Cancel button
// Animation: Fade in + scale up
```

**Accessibility:**
- `accessibilityRole="alert"` for banners and modals
- `accessibilityLiveRegion="polite"` for toasts
- Screen reader announcements: "Delivery completed. Success."
- Error messages must explain + offer solution: "Check your email and password"

**Mobile Considerations:**
- Toasts: Top-center (avoid thumb obstruction)
- Banners: Fixed position (scrolls with content)
- Modals: Max-width 640px, centered
- Auto-dismiss: 2-3s for success, 5s for errors (time to read)

### Form Patterns

**When to Use:**

**Login Form** (Email + Password)
- Single column, vertical stacking
- Email field first, Password field second
- "Forgot password?" link below password
- Primary "Log In" button below form
- Biometric login button below or adjacent

**Device Registration** (Device Name)
- Single field: "Device Name" (e.g., "Ahmed's iPhone")
- Helper text: "This name helps identify your device"
- Explanation: "One account per device for security"
- Primary "Register Device" button

**Visual Design:**

**Input Fields**
```jsx
// Default State
<View className="border border-gray-300 rounded-lg bg-white px-4 py-3">
  <TextInput
    placeholder="Email address"
    className="text-base text-gray-900"
    placeholderTextColor="#9CA3AF"
  />
</View>

// Focus State
<View className="border-2 border-brand-green rounded-lg bg-white px-4 py-3">
  <TextInput
    placeholder="Email address"
    className="text-base text-gray-900"
    placeholderTextColor="#9CA3AF"
  />
</View>

// Error State
<View className="border-2 border-error rounded-lg bg-white px-4 py-3">
  <TextInput
    placeholder="Email address"
    className="text-base text-gray-900"
    placeholderTextColor="#9CA3AF"
  />
</View>
<Text className="text-error text-sm mt-1">Please enter a valid email address</Text>
```

**Form Layout Rules:**
1. **Vertical stacking:** One field per line (easier on mobile)
2. **Labels:** 12px semi-bold, gray-700, above field
3. **Helper text:** 14px regular, gray-500, below label
4. **Error text:** 14px regular, error, below field
5. **Spacing:** 16px between fields, 8px between label/field/error
6. **Submit button:** 24px below last field

**Validation Patterns:**
- **Real-time validation:** Validate on blur (not while typing - avoid jumping errors)
- **Inline errors:** Show error below field, red border
- **Submit validation:** Highlight all errors, shake animation
- **Success confirmation:** Green checkmark icon, "Saved!"

**Accessibility:**
- `<label>` association: `accessibilityLabel` on TextInput
- Error announcements: `accessibilityLiveRegion="polite"`
- Clear error messages: "Enter a valid email" not "Invalid"
- Required field indicators: "*" or "Required" text
- `accessibilityHint`: "Enter your email address to log in"

**Mobile Considerations:**
- Auto-focus first field on screen load
- Show appropriate keyboard: `keyboardType="email-address"`, `keyboardType="numeric"`
- Auto-capitalize: `autoCapitalize="none"` for email/password
- Secure text entry: `secureTextEntry={true}` for password
- Dismiss keyboard on tap outside (form wrapper `onStartShouldSetResponder`)

### Navigation Patterns

**When to Use:**

**Bottom Tab Navigation** (Primary)
- 5 tabs: Pre-Shift | Route | Delivery | Cash | Profile
- Always visible (except auth flow, modals)
- Current tab: Morocco green icon + label
- Inactive tabs: Gray-400 icon + label
- Badge: Red dot with number (e.g., "3" pending sync)

**Back Button** (Hierarchical Navigation)
- Top-left corner
- Chevron-left icon + "Back" text
- Navigates to previous screen in stack
- Not present on root screens (tabs)

**Screen Headers**
- Title: 20px semi-bold, gray-900
- Actions: Top-right (icons, 44x44pt)
- Height: 56pt (standard mobile header)

**Visual Design:**

**Bottom Tab Bar**
```jsx
<View className="h-16 bg-white border-t border-gray-200 flex-row justify-around items-center safe-area-bottom">
  <TabItem icon="home" label="Pre-Shift" active={false} onPress={navigate} />
  <TabItem icon="route" label="Route" active={true} badgeCount={3} onPress={navigate} />
  <TabItem icon="delivery" label="Delivery" active={false} onPress={navigate} />
  <TabItem icon="cash" label="Cash" active={false} onPress={navigate} />
  <TabItem icon="profile" label="Profile" active={false} onPress={navigate} />
</View>

// Active tab: Icon + label in brand green (#006233)
// Inactive tab: Icon + label in gray-400
// Badge: Red circle, white number, top-right of icon
// Touch feedback: 80% opacity on press
```

**Accessibility:**
- Tab labels: `accessibilityLabel="Pre-shift tab, current screen"`
- Active state: "selected" in announcement
- Badge announcements: "Route tab, 3 pending items"
- Bottom tabs should be reachable via swipe gestures

**Mobile Considerations:**
- Safe area padding (iPhone Home indicator)
- 5 tabs max (avoids crowding)
- Minimum tab width: 64pt
- Icon-only tabs on very small screens (<320px)

### Loading & Empty States

**When to Use:**

**Loading States**
- Route downloading: Progress bar (0-100%)
- Syncing data: Spinner + "Syncing..." text
- Processing delivery: Spinner + "Saving..."
- Settlement calculating: Spinner + "Calculating settlement..."

**Empty States**
- No routes assigned: "No routes available" + "Contact dispatcher"
- No deliveries: "All deliveries completed!" + celebration
- Offline no data: "No data available - go online to sync"
- Search no results: "No results found" + "Try different filters"

**Visual Design:**

**Loading Spinner**
```jsx
<View className="flex-1 justify-center items-center">
  <ActivityIndicator size="large" color="#006233" />
  <Text className="text-gray-700 mt-4">Downloading route...</Text>
  <Text className="text-gray-500 text-sm mt-1">45% complete</Text>
</View>

// Center screen
// Brand green spinner (Morocco green)
// Loading text: 16px regular, gray-700
// Progress text: 14px regular, gray-500
```

**Progress Bar**
```jsx
<View className="w-full bg-gray-200 rounded-full h-2">
  <View className="bg-brand-green rounded-full h-2" style={{width: '45%'}} />
</View>
<Text className="text-gray-700 mt-2">Downloading route... 45%</Text>

// Full width
// Background: Gray-200
// Fill: Brand green, rounded corners
// Height: 8px (touch-friendly visibility)
```

**Empty State**
```jsx
<View className="flex-1 justify-center items-center px-8">
  <Icon name="inbox" size={64} className="text-gray-300 mb-4" />
  <Text className="text-xl font-semibold text-gray-900 mb-2">No routes assigned</Text>
  <Text className="text-gray-600 text-center mb-6">
    You don't have any routes assigned yet. Contact your dispatcher to get started.
  </Text>
  <Button variant="primary" onPress={contactDispatcher}>
    Contact Dispatcher
  </Button>
</View>

// Center screen
// Icon: 64px, gray-300 (subtle)
// Title: 20px semi-bold, gray-900
// Description: 16px regular, gray-600, center-aligned
// Action button: Primary, below text
```

**Accessibility:**
- Loading: `accessibilityRole="progressbar"`, `accessibilityValue="45 percent"`
- Empty state: `accessibilityRole="article"`
- Clear descriptions: "No routes available. Contact your dispatcher."
- Action buttons: Clear purpose in label

**Mobile Considerations:**
- Full-screen loading (avoids partial content)
- Skeleton screens for lists (shimmer effect)
- Pull-to-refresh for manual reload
- Empty states can be playful (illustrations optional)

---

## Responsive Design & Accessibility

### Responsive Strategy

**Platform Reality: Mobile-Only React Native App**

WAZND DRIVER is a **React Native mobile application**, not a responsive web app. This changes our responsive strategy:

**No Desktop/Tablet Support (Phase 1-6)**
- Target platforms: iOS 13+ and Android 8+
- Target devices: Phones only (4.7" to 6.7" screens)
- No tablet optimization needed (drivers use phones)
- No web/desktop interface planned

**Responsive Design Within Mobile**

Instead of adapting across desktop/tablet/mobile, we adapt across **phone screen sizes**:

**Small Phones (4.7" - 5.4")**
- iPhone SE (375x667px)
- Older Android devices
- Strategy: Minimize scrolling, full-width buttons

**Standard Phones (5.5" - 6.1")** [PRIMARY TARGET]
- iPhone 13, 14 (390x844px)
- Standard Android (360x800px)
- Strategy: Optimal experience, primary design target

**Large Phones (6.4" - 6.7")**
- iPhone Pro Max (428x926px)
- Large Android phones
- Strategy: Use extra space efficiently (more content visible)

**Adaptation Strategy:**

```javascript
// React Native's responsive approach
import { Dimensions, Platform } from 'react-native';

// Get device dimensions
const { width, height } = Dimensions.get('window');

// Breakpoints for phone sizes
const isSmallPhone = width < 375;   // iPhone SE
const isStandardPhone = width >= 375 && width < 414;  // iPhone 13-14
const isLargePhone = width >= 414;   // iPhone Pro Max

// Adaptive layouts
<DeliveryCard style={[
  isSmallPhone && styles.compactCard,      // Tighter spacing
  isStandardPhone && styles.standardCard,
  isLargePhone && styles.spaciousCard      // More content
]} />
```

**Layout Adaptations:**

1. **Small Phones (<375px)**
   - Reduce padding: 16px → 12px
   - Full-width buttons (no side-by-side)
   - Hide non-critical elements (e.g., helper text)
   - Single column only

2. **Standard Phones (375-413px)** [Optimize Here]
   - Standard 16px padding
   - Paired buttons (Navigate + Complete)
   - All content visible
   - Baseline design

3. **Large Phones (414px+)**
   - Increase padding: 16px → 24px (breathing room)
   - More content visible (reduce scrolling)
   - Larger touch targets (48pt instead of 44pt)
   - Optional: Two-column layout for settlement summary

### Breakpoint Strategy

**React Native Breakpoints (Phone Sizes)**

```javascript
// tailwind.config.js - Custom breakpoints for React Native
module.exports = {
  theme: {
    screens: {
      // Small phones: iPhone SE, older Android
      'sm': '375px',

      // Standard phones: iPhone 13-14, most Android [PRIMARY]
      'md': '390px', // Default, optimize for this

      // Large phones: iPhone Pro Max
      'lg': '414px',
    },
  },
}
```

**Usage in NativeWind:**

```jsx
<View className="px-4 sm:px-3 md:px-4 lg:px-6">
  {/* Padding adapts: 12px on small, 16px on standard, 24px on large */}
</View>

<View className="flex-row sm:flex-col">
  {/* Side-by-side on standard+, stacked on small */}
  <Button className="sm:w-full md:w-1/2">Navigate</Button>
  <Button className="sm:w-full md:w-1/2">Complete</Button>
</View>
```

**When Layouts Change:**

1. **Button Layouts**
   - Small: Stacked vertically (full-width each)
   - Standard+: Side-by-side (47% width each)

2. **Delivery Cards**
   - Small: Compact (hide less critical info)
   - Standard+: Full details always visible

3. **Navigation**
   - All sizes: Bottom tab (5 tabs icon-only on very small)
   - No hamburger menu needed

### Accessibility Strategy

**WCAG AA Compliance (Industry Standard)**

**Rationale for WCAG AA:**
- **Legal requirement:** Morocco disability laws (similar to EU/US)
- **NFR requirement:** Specified in architecture document
- **User need:** Drivers with visual impairments need reliable app
- **Industry standard:** Expected for professional logistics apps

**Not WCAG AAA:** Too restrictive, limits design choices
**Not WCAG A only:** Too basic, doesn't meet professional standards

**Color Contrast (WCAG AA):**

All color combinations meet **4.5:1 minimum** for normal text:

- Gray-900 (#111827) on white: 15.8:1 ✅ (Excellent)
- Gray-600 (#4B5563) on white: 7.1:1 ✅ (Excellent)
- Gray-500 (#6B7280) on white: 4.6:1 ✅ (Meets AA)
- Brand green (#006233) on white: 7.2:1 ✅ (Excellent)
- Brand red (#C1272D) on white: 5.8:1 ✅ (Excellent)

Large text (18px+): 3:1 minimum
- Gray-400 (#9CA3AF) on white: 3.0:1 ✅ (Meets AA for large text)

**Touch Targets (Mobile Accessibility):**

- **Minimum:** 44x44pt (iOS HIG), 48x48dp (Android)
- **Standard:** 48x48pt (recommended for all buttons)
- **Spacing:** 8px between touch targets (prevent accidental taps)

**Keyboard Navigation (Android Tablets - Future):**

- Tab order: Logical (top to bottom, left to right)
- Focus indicators: High contrast (2px minimum)
- Skip links: "Skip to main content" on large screens
- No keyboard traps: All modals dismissible with ESC

**Screen Reader Support:**

- **iOS:** VoiceOver (built-in)
- **Android:** TalkBack (built-in)
- Testing required: All screens testable with screen readers
- Labels: All interactive elements have `accessibilityLabel`

**Semantic HTML (React Native equivalent):**

```jsx
// ✅ Correct
<TouchableOpacity
  accessibilityRole="button"
  accessibilityLabel="Complete delivery to Ahmed Benali"
  accessibilityHint="Double tap to mark as complete"
  onPress={handleComplete}
>
  <Text>Complete Delivery</Text>
</TouchableOpacity>

// ❌ Wrong
<View onPress={handleComplete}>
  <Text>Complete Delivery</Text>
</View>
```

### Testing Strategy

**Responsive Testing (Mobile Screen Sizes):**

**Device Testing:**
1. **iPhone SE (4.7")** - Small phone baseline
2. **iPhone 13/14 (6.1")** - Standard phone (primary target)
3. **iPhone Pro Max (6.7")** - Large phone
4. **Android (5.5")** - Standard Android
5. **Android Large (6.7")** - Large Android

**Testing Checklist:**
- [ ] All text readable without horizontal scrolling
- [ ] Buttons tappable without zooming
- [ ] No content cut off on small screens
- [ ] No excessive whitespace on large screens
- [ ] Safe areas respected (notch, home indicator)
- [ ] Orientation: Portrait only (landscape not supported)

**Accessibility Testing:**

**Automated Tools:**
- **React Native Accessibility Lint:** ESLint plugin for a11y
- **iOS Accessibility Inspector:** Xcode tool
- **Android Accessibility Scanner:** Google's tool

**Manual Testing:**

1. **Screen Reader Testing**
   - iOS: VoiceOver (Settings → Accessibility → VoiceOver)
   - Android: TalkBack (Settings → Accessibility → TalkBack)
   - Test all screens: Can user complete workflow with eyes closed?

2. **Keyboard Navigation** (Android tablets, future)
   - Tab through all interactive elements
   - Verify logical tab order
   - Test focus indicators are visible

3. **Color Contrast Testing**
   - Use browser dev tools or contrast checker
   - Verify all text meets 4.5:1 minimum
   - Test both light mode and dark mode (if supported)

4. **Touch Target Testing**
   - Measure all buttons: Minimum 44x44pt
   - Test with actual device (not simulator)
   - Test one-handed use (thumb reach)

5. **RTL Testing** (Arabic Language)
   - Switch to Arabic: All layouts mirror correctly
   - Text alignment: Right-aligned
   - Icons/images not mirrored inappropriately
   - Touch targets still accessible

**User Testing:**

**Include Diverse Users:**
- Users with visual impairments (low vision, color blindness)
- Users with motor impairments (tremors, limited dexterity)
- Older drivers (presbyopia - need larger text)
- Left-handed users (button placement)

**Testing Scenarios:**
- Complete a delivery with VoiceOver
- Navigate app with one hand (right and left)
- Use app in bright sunlight (contrast visibility)
- Complete 10 deliveries in <5 minutes (efficiency)

### Implementation Guidelines

**Responsive Development:**

**1. Use Relative Units**
```jsx
// ✅ Good - Responsive
<View style={{ flex: 1, padding: '4%' }}>

// ❌ Bad - Fixed
<View style={{ width: 375, padding: 16 }}>
```

**2. Safe Area Handling**
```jsx
import { useSafeAreaInsets } from 'react-native-safe-area-context';

function Screen() {
  const insets = useSafeAreaInsets();

  return (
    <View style={{ paddingTop: insets.top, paddingBottom: insets.bottom }}>
      {/* Content respects notch and home indicator */}
    </View>
  );
}
```

**3. Dynamic Dimensions**
```jsx
import { Dimensions } from 'react-native';

const screenWidth = Dimensions.get('window').width;

// Adaptive card width
const cardWidth = screenWidth < 375 ? '100%' : screenWidth - 32;
```

**4. Platform-Specific Code**
```jsx
import { Platform } from 'react-native';

<View style={{
  padding: Platform.OS === 'ios' ? 16 : 14,
  fontFamily: Platform.OS === 'ios' ? 'San Francisco' : 'Roboto'
}}>
```

**Accessibility Development:**

**1. Accessibility Labels**
```jsx
<TouchableOpacity
  accessibilityLabel="Complete delivery to Ahmed Benali at 123 Avenue Mohammed V"
  accessibilityHint="Double tap to mark delivery as complete"
  accessibilityRole="button"
  onPress={handleComplete}
>
  <Text>Complete Delivery</Text>
</TouchableOpacity>
```

**2. Accessibility States**
```jsx
<TouchableOpacity
  accessibilityState={{ selected: isSelected, disabled: isDisabled }}
  accessibilityValue={{ text: `Step ${currentStep} of ${totalSteps}` }}
>
  {label}
</TouchableOpacity>
```

**3. Live Regions**
```jsx
<Text accessibilityLiveRegion="polite">
  {syncStatus} {/* Announces when content changes */}
</Text>
```

**4. Focus Management** (Modals)
```jsx
function Modal({ visible }) {
  const ref = React.useRef(null);

  useEffect(() => {
    if (visible) {
      // Focus modal when it opens
      ref.current?.focus();
    }
  }, [visible]);

  return (
    <Modal visible={visible}>
      <View ref={ref} accessible={true}>
        {/* Modal content */}
      </View>
    </Modal>
  );
}
```

**5. RTL Support**
```jsx
import { I18nManager } from 'react-native';

// I18nManager automatically handles RTL
// Use logical positioning (start/end, not left/right)

<View style={{
  flexDirection: 'row',  // Automatically reverses in RTL
  paddingStart: 16,        // Logical left
  paddingEnd: 16,          // Logical right
}}>
  <Text>الاسم</Text>  // Arabic text aligns right automatically
</View>
```

---

<!-- UX design content will continue to be appended sequentially through collaborative workflow steps -->
