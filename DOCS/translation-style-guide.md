# Translation Style Guide

**Version:** 1.0
**Date:** 2025-12-28
**Authors:** Alice (Product Owner), Charlie (Senior Developer)
**Source:** Epic 1 Retrospective - Action Item 5.1

---

## Purpose: Why This Guide Matters

Epic 1 Story 1.4 had a **CRITICAL translation issue** that slipped through code review: the success message "Biometric authentication disabled" was using an error key `biometric_setup.authentication_failed` with a hardcoded English fallback.

**The Problem (AI-2.2):**
```typescript
// ❌ WRONG: Reusing error key for success message with fallback
setSuccessMessage(t('biometric_setup.authentication_failed', 'Biometric authentication disabled'));
```

**Issues:**
1. **Semantic mismatch:** Error key used for success message
2. **Key reuse:** Same key used for different messages
3. **Hardcoded fallback:** English string masks missing translations
4. **Maintenance nightmare:** Future developers don't know which keys are reused

**The Fix (AI-2.2):**
```typescript
// ✅ CORRECT: Dedicated key, no fallback
setSuccessMessage(t('biometric_setup.disabled_success'));
```

**Impact of Following This Guide:**
- ✅ Consistent translation keys across the codebase
- ✅ No semantic mismatches (error keys for errors, success keys for success)
- ✅ Missing translations caught during development (not in production)
- ✅ Easy maintenance for translators and developers
- ✅ Scalable pattern for Epic 2 and beyond

---

## Rule 1: Naming Convention

### ✅ DO: Use Hierarchical `feature.entity.action` Format

Translation keys must follow a clear hierarchy: `feature.entity.action`

**Examples:**
```json
{
  "auth": {
    "login": {
      "title": "Connexion",
      "submit": "Se connecter",
      "email": "Email"
    },
    "forgot_password": {
      "title": "Mot de passe oublié ?"
    }
  },
  "biometric_setup": {
    "title": "Authentification Biométrique",
    "disabled_success": "Authentification biométrique désactivée",
    "authentication_failed": "L'authentification biométrique a échoué"
  }
}
```

**Hierarchy Breakdown:**
- **Level 1 (feature):** `auth`, `biometric_setup`, `device_registration`
- **Level 2 (entity):** `login`, `forgot_password`, `errors`
- **Level 3 (action):** `title`, `submit`, `email`, `disabled_success`

**Benefits:**
- **Self-documenting:** `auth.login.submit` clearly indicates "submit button on login screen"
- **Scalable:** Easy to find keys by feature
- **Prevents conflicts:** Different features can have `title` keys without collision

### ❌ DON'T: Use Flat or Inconsistent Structure

```json
{
  "login_submit": "Se connecter",
  "submit": "Se connecter",        // Duplicate! Which screen?
  "title": "Connexion",            // Too vague
  "auth": {
    "email": "Email"               // Inconsistent nesting
  }
}
```

**Problems:**
- `submit` used for multiple screens - collision risk
- `title` doesn't indicate which screen
- Inconsistent nesting makes keys hard to find

---

## Rule 2: No Key Reuse

### ✅ DO: Create Unique Key for Each Message

Every unique user-facing message must have its own dedicated translation key.

**Example: Different success messages**
```typescript
// Success message 1: Biometric enabled
t('biometric_setup.enabled_success')
// French: "Authentification biométrique activée"

// Success message 2: Biometric disabled (different context)
t('biometric_setup.disabled_success')
// French: "Authentification biométrique désactivée"
```

**Example: Different error messages**
```json
{
  "biometric_setup": {
    "authentication_failed": "L'authentification biométrique a échoué",
    "not_available": "L'authentification biométrique n'est pas disponible",
    "not_enrolled": "Face ID ou Touch ID n'est pas configuré"
  }
}
```

### ❌ DON'T: Reuse Keys Across Contexts

```typescript
// ❌ WRONG: Same key for different messages
t('biometric_setup.success')  // Used for both enabled and disabled states
```

**Problems:**
- **Semantic ambiguity:** Which "success" message is this?
- **Translation mismatch:** Translating "success" differently for each context is impossible
- **Maintenance nightmare:** Changing one message affects the other

**Real-world example (AI-2.2):**
- Key `biometric_setup.authentication_failed` was used for both:
  1. Actual authentication failure: "L'authentification biométrique a échoué"
  2. Success message when disabled: "Authentification biométrique désactivée" (semantically wrong!)

---

## Rule 3: Parameterization

### ✅ DO: Use Placeholders for Dynamic Values

When a message contains dynamic values (user name, count, date), use placeholders.

**Format:** `{placeholderName}`

**Examples:**
```json
{
  "welcome_message": "Bienvenue, {name} !",
  "items_count": "{count} articles disponibles",
  "delivery_address": "Livraison à {address}"
}
```

**Usage in code:**
```typescript
t('welcome_message', { name: 'Souhailla' })
// French: "Bienvenue, Souhailla!"
// Arabic: "أهلاً بك، Souhailla!"

t('items_count', { count: 5 })
// French: "5 articles disponibles"
// Arabic: "5 متاجر متوفرة"

t('delivery_address', { address: '123 Rue Example' })
// French: "Livraison à 123 Rue Example"
```

**Benefits:**
- **Flexibility:** Translators can reorder words for grammar
- **Context:** Translators see full message structure
- **Type-safe:** TypeScript validates parameter types

### ❌ DON'T: Concatenate Strings or Inject Values Directly

```typescript
// ❌ WRONG: Loses translation context
`Welcome, ${name}!`

// ❌ WRONG: Inflexible word order for translators
`${count} items available`

// ❌ WRONG: Can't be translated
`Delivery to ${address}`
```

**Problems:**
- **Poor translation:** Other languages may need different word order
- **Grammar issues:** Plurals, gender agreements handled poorly
- **Fragmented:** Translators see isolated words, not full message

---

## Rule 4: No Hardcoded Fallback Strings

### ✅ DO: Use Translation Key Without Fallback

**Correct usage:**
```typescript
t('biometric_setup.disabled_success')
```

**What happens if translation is missing:**
- Development: i18next shows the key name (`biometric_setup.disabled_success`)
- Testing: Easy to spot missing translations (key appears in UI)
- Production: Fallback to key name (not hidden by English string)

**Benefits:**
- **Visible gaps:** Missing translations are immediately obvious
- **Forces completeness:** Developers must add all translations before committing
- **True localization:** No English "leaks" into French/Arabic interfaces

### ❌ DON'T: Include English Fallback String

```typescript
// ❌ WRONG: Hides missing translations
t('biometric_setup.authentication_failed', 'Biometric authentication disabled')

t('common.cancel', 'Back to Login')

t('device_registration.title', 'Device Registration', { defaultValue: 'Device Registration' })
```

**Problems:**
- **Masks gaps:** If French translation is missing, user sees English (not obvious)
- **False completeness:** UI looks fine even when translations are incomplete
- **Lazy development:** No incentive to add all translations

**Real-world example (AI-2.2):**
- Line 104 had: `t('biometric_setup.authentication_failed', 'Biometric authentication disabled')`
- French key existed: `authentication_failed`
- But success message needed `disabled_success` key (which didn't exist)
- Hardcoded fallback "Biometric authentication disabled" appeared in French interface!
- **CRITICAL quality issue slipped through code review**

---

## Good vs Bad Examples

### Example 1: Simple Button Text

**✅ GOOD:**
```json
{
  "auth": {
    "login": {
      "submit": "Se connecter"
    }
  }
}
```
```typescript
<Button title={t('auth.login.submit')} />
```

**❌ BAD:**
```typescript
<Button title={t('login.submit', 'Log In')} />
// Hardcoded fallback + less clear hierarchy
```

---

### Example 2: Error Messages

**✅ GOOD:**
```json
{
  "device_registration": {
    "errors": {
      "storage_failed": "Impossible de stocker l'ID appareil",
      "network_error": "Erreur réseau lors de l'enregistrement"
    }
  }
}
```
```typescript
setError(t('device_registration.errors.storage_failed'))
```

**❌ BAD:**
```typescript
setError(t('device_registration.errors.general', 'Device registration failed'))
// 1. "general" is vague
// 2. Hardcoded fallback
// 3. Doesn't distinguish between error types
```

---

### Example 3: Parameterized Messages

**✅ GOOD:**
```json
{
  "delivery": {
    "remaining_stops": "{count} arrêts restants"
  }
}
```
```typescript
<Text>{t('delivery.remaining_stops', { count: 5 })}</Text>
// French: "5 arrêts restants"
// Arabic: "5 محطات متبقية"
```

**❌ BAD:**
```typescript
<Text>{stops} arrêts restants</Text>
// Can't be translated (word order different in Arabic)
```

---

## Quick Reference Checklist

Before adding new translation keys or using `t()` function, verify:

- [ ] **Naming:** Key follows `feature.entity.action` format
- [ ] **Uniqueness:** Key is not reused for a different message
- [ ] **Parameterization:** Dynamic values use `{placeholder}` format
- [ ] **No fallback:** No hardcoded English fallback string
- [ ] **Completeness:** Key exists in both `fr` and `ar` translation files
- [ ] **Consistency:** Similar messages use consistent patterns

**Before committing code:**
```bash
npm run validate-translations
```

---

## Validation Script

Run the translation validation script to check for:
- Missing keys between French and Arabic
- Duplicate keys within same language
- Hardcoded fallback strings in code

**Usage:**
```bash
npm run validate-translations
```

**Expected output:**
```
Translation Validation Report
===========================
Total keys in common.json: 150
French keys: 150 ✅
Arabic keys: 150 ✅

Checking for hardcoded fallback strings...
Scanning TypeScript files...

Status: PASSED
All translations are valid!
```

---

## Translation File Structure

**Location:** `src/assets/locales/{language}/common.json`

**Languages:**
- `fr` - French (Français)
- `ar` - Arabic (العربية)

**Structure:**
```json
{
  "feature": {
    "entity": {
      "action": "Translated text"
    }
  }
}
```

**Example:**
```json
{
  "auth": {
    "login": {
      "title": "Connexion",
      "submit": "Se connecter"
    },
    "biometric": {
      "failed": "Authentification biométrique échouée"
    }
  },
  "common": {
    "cancel": "Annuler",
    "retry": "Réessayer"
  }
}
```

---

## Common Patterns

### Success Messages
- `{feature}.enabled_success` - "Feature activated successfully"
- `{feature}.disabled_success` - "Feature deactivated successfully"
- `{feature}.saved_success` - "Changes saved successfully"

### Error Messages
- `{feature}.errors.{error_type}` - Specific error types
- `{feature}.validation.{field}` - Validation errors per field

### Navigation
- `{feature}.{screen}.title` - Screen title
- `{feature}.{screen}.description` - Screen description

### Actions
- `{feature}.{entity}.{action}` - Button labels, actions

---

## Adding New Translations

**Step 1:** Add keys to BOTH `fr` and `ar` files
```json
// src/assets/locales/fr/common.json
{
  "new_feature": {
    "title": "Titre de la fonctionnalité",
    "action": "Action"
  }
}

// src/assets/locales/ar/common.json
{
  "new_feature": {
    "title": "عنوان الميزة",
    "action": "إجراء"
  }
}
```

**Step 2:** Use in code
```typescript
<Text>{t('new_feature.title')}</Text>
<Button title={t('new_feature.action')} />
```

**Step 3:** Validate
```bash
npm run validate-translations
```

---

## Related Documentation

- **Story AI-2.2:** Translation Key Fix (example of what to prevent)
- **Story Completion Checklist:** `DOCS/story-completion-checklist.md`
- **Validation Script:** `scripts/validate-translations.js`
- **French Translation File:** `src/assets/locales/fr/common.json`
- **Arabic Translation File:** `src/assets/locales/ar/common.json`

---

**End of Translation Style Guide**
