# Translation Style Guide Training Agenda

**Duration:** 30 minutes
**Date:** 2025-12-28
**Facilitator:** Alice (Product Owner)
**Required Attendees:** Alice (PO), Charlie (Dev), Diana (QA)

---

## Session Objectives

By the end of this training, participants will be able to:
1. Understand why translation consistency matters (referencing AI-2.2 issue)
2. Apply the `feature.entity.action` naming convention
3. Avoid key reuse and hardcoded fallback strings
4. Use parameterization correctly for dynamic values
5. Run the validation script and fix reported issues

---

## Agenda (30 Minutes)

### 1. Why This Matters (5 minutes) - Alice

**AI-2.2 Case Study:**
- **The Problem:** Line 104 in BiometricSetupScreen reused error key for success message
  ```typescript
  // ❌ WRONG: What happened
  t('biometric_setup.authentication_failed', 'Biometric authentication disabled')
  ```
- **Impact:** English "leaked" into French interface, semantic mismatch
- **Root Cause:** No style guide existed
- **Lesson:** Consistent patterns prevent quality issues

**Key Takeaway:** Translation issues slip through code review without clear rules.

---

### 2. Style Guide Overview (10 minutes) - Alice

**Rule 1: Naming Convention**
- Format: `feature.entity.action`
- Examples:
  - `auth.login.submit` → "Se connecter"
  - `biometric_setup.disabled_success` → "Authentification biométrique désactivée"
  - `device_registration.errors.storage_failed` → "Impossible de stocker l'ID appareil"

**Benefits:**
- Self-documenting (clear what the key represents)
- Scalable (easy to find keys by feature)
- Prevents collisions (different features can have `title` keys)

**Rule 2: No Key Reuse**
- Each unique message gets its own key
- Example:
  ```typescript
  // ✅ CORRECT: Different keys for different messages
  t('biometric_setup.enabled_success')   // "Authentification activée"
  t('biometric_setup.disabled_success')  // "Authentification désactivée"

  // ❌ WRONG: Same key for both
  t('biometric_setup.success')  // Which success?
  ```

**Rule 3: Parameterization**
- Use `{placeholder}` for dynamic values
- Example:
  ```json
  {
    "welcome_message": "Bienvenue, {name} !",
    "items_count": "{count} articles disponibles"
  }
  ```
- Usage: `t('welcome_message', { name: 'Souhailla' })`

**Why:** Translators can reorder words for grammar, maintain context

**Rule 4: No Hardcoded Fallbacks**
- Never include English fallback string
- Example:
  ```typescript
  // ✅ CORRECT
  t('biometric_setup.disabled_success')

  // ❌ WRONG
  t('biometric_setup.disabled_success', 'Biometric authentication disabled')
  ```

**Why:** Fallbacks hide missing translations during development

---

### 3. Validation Script Demo (5 minutes) - Charlie

**Running the Script:**
```bash
npm run validate-translations
```

**What It Checks:**
1. Missing keys between French and Arabic
2. Duplicate keys within same language
3. Hardcoded fallback strings in TypeScript code

**Sample Output:**
```
Translation Validation Report
===========================
Step 1: Loading translation keys...
  FR keys: 71 ✅
  AR keys: 71 ✅

Step 2: Checking for missing keys...
  FR: All keys present ✅
  AR: All keys present ✅

Step 3: Checking for duplicate keys...
  FR: No duplicates ✅
  AR: No duplicates ✅

Step 4: Checking for hardcoded fallback strings...
  Found 52 hardcoded fallback strings:
  - features/auth/screens/BiometricSetupScreen.tsx:89
  - features/auth/screens/BiometricSetupScreen.tsx:115

Status: FAILED
```

**Fixing Issues:**
1. Remove fallback string (2nd parameter in `t()` calls)
2. Run validation again
3. Commit only when validation passes

**Live Demo:** Charlie runs script on current codebase, shows existing 52 issues

---

### 4. Q&A (10 minutes)

**Discussion Points:**
- Questions about naming convention
- How to handle parameter edge cases (dates, currencies, plurals)
- When to run validation (before each commit)
- Technical debt cleanup plan for existing 52 fallback strings

**Action Items:**
1. **Charlie:** Run validation before each story completion
2. **Diana:** Check for translation issues during QA
3. **Team:** Reference style guide in code review checklist

---

## Training Materials

- **Style Guide:** `DOCS/translation-style-guide.md` (4000+ words, 4 rules, examples)
- **Validation Script:** `scripts/validate-translations.js`
- **Quick Reference:** 6-item checklist at end of style guide
- **Before/After Examples:** AI-2.2 fix demonstration

---

## Success Metrics

**Immediate:**
- 100% of attendees can explain the 4 rules
- 100% of attendees can run validation script
- Team commits to running validation before each story completion

**Long-term:**
- Zero translation key reuse issues in Epic 2
- Zero hardcoded fallback strings in new code
- All translations validated before commits

---

## Follow-Up Actions

1. **Add to Story Completion Checklist:** "All translations validated (npm run validate-translations)"
2. **Code Review Integration:** Reviewers check for fallback strings
3. **Technical Debt:** Create separate story to clean up existing 52 fallback strings (optional)

---

**End of Training Agenda**
