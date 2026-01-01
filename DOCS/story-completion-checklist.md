# Story Completion Checklist

**Version:** 1.1
**Date:** 2025-12-29
**Authors:** Alice (Product Owner), Charlie (Senior Developer), Bob (Scrum Master)
**Source:** Epic 1 Retrospective - Action Item 2.1; Epic 2 Retrospective - Action Item 3.1

---

## Purpose: Why This Checklist Matters

Epic 1 code review identified **3 CRITICAL issues** that should have been caught before stories were marked complete. This checklist prevents those issues from recurring in Epic 2 and beyond.

**Epic 1 CRITICAL Issues:**
1. **Missing navigation parameter** - DeviceRegistrationScreen didn't pass `firstTimeSetup: true` to BiometricSetupScreen
   - **Root cause:** No verification against acceptance criteria
   - **Prevented by:** Checklist item #1 (All acceptance criteria verified)

2. **Misleading UI error message** - "Biometric not available" shown for all error scenarios
   - **Root cause:** Error scenarios not tested
   - **Prevented by:** Checklist item #4 (Error scenarios tested)

3. **Status tracking error** - Stories marked "ready-for-dev" instead of "done"
   - **Root cause:** No final verification step
   - **Prevented by:** Checklist item #6 (Story status updated to done)

**Impact of Using This Checklist:**
- ✅ Prevents CRITICAL bugs from reaching production
- ✅ Ensures consistent quality across all stories
- ✅ Reduces code review rework
- ✅ Provides clear "Definition of Done"
- ✅ Builds team confidence in story completion

---

## Pre-Commit Checklist

Complete ALL 9 items before marking story status as `done`.

### ✅ 1. All Acceptance Criteria Verified

**What to check:**
- [ ] Read each acceptance criterion from the story file
- [ ] Verify each criterion is implemented in code
- [ ] Test each criterion manually or with automated tests
- [ ] Document any deviations with rationale

**How to verify:**
1. Open story file (e.g., `AI-2-1-story-completion-checklist.md`)
2. Go to "Acceptance Criteria" section
3. For each AC:
   - Locate code that implements it
   - Run the feature/test
   - Confirm it works as specified

**Common pitfalls:**
- ❌ Assuming AC are met without verification
- ❌ Implementing most AC but skipping edge cases
- ❌ Not testing user flows end-to-end

**Example from Epic 1:**
- AC said: "`firstTimeSetup` flag passed to BiometricSetupScreen"
- Implementation: `navigation.navigate('BiometricSetup')` - **missing parameter!**
- Checklist would catch: Verify parameter is passed in navigation call

---

### ✅ 2. TypeScript Compilation: Zero Errors

**What to check:**
- [ ] Run `npx tsc --noEmit` (strict mode compilation)
- [ ] Verify zero compilation errors
- [ ] Fix all type errors before marking done

**How to verify:**
```bash
npx tsc --noEmit
```

Expected output: (no errors - command completes silently)

**Common pitfalls:**
- ❌ Ignoring "any" type warnings
- ❌ Not fixing implicit any errors
- ❌ Skipping strict mode checks

**What if errors exist:**
- Fix all type errors
- Add explicit type annotations
- Use proper TypeScript types (no `any` without comment)
- Re-run compilation until zero errors

---

### ✅ 3. Navigation Flow Tested

**What to check:**
- [ ] Manual testing OR automated tests for navigation
- [ ] All screens navigate correctly
- [ ] Navigation parameters are passed correctly
- [ ] Back button behavior works as expected

**How to verify (manual testing):**
1. Open app in simulator/emulator
2. Navigate through the user flow for this story
3. Verify each screen transition
4. Check navigation parameters (use React DevTools or console.log)
5. Test back button behavior

**How to verify (automated tests):**
- Write integration test using React Native Testing Library
- Mock navigation prop
- Assert correct screens render with correct params

**Common pitfalls:**
- ❌ Not testing navigation parameter passing (Epic 1 issue #1!)
- ❌ Forgetting to test deep linking
- ❌ Not testing back button behavior

**Example from Epic 1:**
- Story 1.4: DeviceRegistration → BiometricSetup navigation
- Should pass: `navigation.navigate('BiometricSetup', { firstTimeSetup: true })`
- Epic 1 bug: Parameter missing, caused broken first-time setup flow

---

### ✅ 4. Error Scenarios Tested

**What to check:**
- [ ] Network failure tested (offline mode, timeout)
- [ ] Biometric failure tested (if applicable)
- [ ] Authentication errors tested (401, 403)
- [ ] Edge cases tested (empty data, malformed responses)
- [ ] User sees appropriate error messages

**How to verify:**
1. Identify all error scenarios from story AC
2. For each scenario:
   - Simulate the error condition
   - Verify app handles it gracefully
   - Check user sees helpful error message
   - Confirm no crashes or infinite loops

**Common pitfalls:**
- ❌ Only testing happy path
- ❌ Not testing network failures
- ❌ Error messages not localized (English fallback)
- ❌ Crashes on edge cases

**Example from Epic 1:**
- BiometricSetup shows "not available" for all errors
- Should distinguish: unavailable vs not-enrolled
- Error scenarios not tested → misleading UI

---

### ✅ 5. All Translations Use Dedicated Keys

**What to check:**
- [ ] No hardcoded English strings in user-facing UI
- [ ] All strings use `t('key')` from react-i18next
- [ ] Translation keys follow pattern: `feature.entity.action`
- [ ] French and Arabic translations exist for all keys

**How to verify:**
1. Search codebase for hardcoded English strings:
   ```bash
   grep -r "Hello\|Error\|Success" src/features/[story-name]/
   ```
2. Check all JSX uses translation function:
   ```typescript
   // ❌ BAD - hardcoded English
   <Text>Hello World</Text>

   // ✅ GOOD - uses translation key
   <Text>{t('auth.login.title')}</Text>
   ```
3. Verify translation keys exist in:
   - `src/assets/locales/fr/[feature].json`
   - `src/assets/locales/ar/[feature].json`

**Common pitfalls:**
- ❌ English fallback strings in `t()` calls
- ❌ Reusing error keys for different messages (Epic 1 issue)
- ❌ Not adding Arabic translations

**Example from Epic 1:**
- "Biometric authentication disabled" success message
- Reused error key: `t('biometric_setup.error')`
- Should use dedicated key: `t('biometric_setup.disabled_success')`

**Translation key pattern:**
```
feature_name.entity_name.action_name

Examples:
- auth.login.title → "Connexion"
- auth.login.submit → "Se connecter"
- biometric_setup.enable_title → "Activer l'authentification biométrique"
- biometric_setup.disabled_success → "Authentification biométrique désactivée"
```

---

### ✅ 6. Story File Status Field Updated to "done"

**What to check:**
- [ ] Open story file (e.g., `2-1-sqlite-database-schema.md`)
- [ ] Update `Status:` field at top of file to `done`
- [ ] Change from `ready-for-dev` → `done`

**How to verify:**
```bash
head -5 _bmad-output/implementation-artifacts/2-1-sqlite-database-schema.md
```

Expected output:
```markdown
# Story 2.1: SQLite Database Schema

Status: done
```

**Common pitfalls:**
- ❌ Forgetting to update story file status field (Epic 2 issue!)
- ❌ Story shows `ready-for-dev` but sprint-status shows `done`
- ❌ Creates confusion about actual story status

**Why this matters (Epic 2 lesson):**
- Stories 2.2 and 2.4 had `Status: ready-for-dev` but were implemented
- sprint-status.yaml showed `done` but story file didn't match
- Retrospective had to document this inconsistency
- **Always update both:** story file status field AND sprint-status.yaml

---

### ✅ 7. Story Status Updated to "done" in sprint-status.yaml

**What to check:**
- [ ] Open `_bmad-output/implementation-artifacts/sprint-status.yaml`
- [ ] Find story key (e.g., `2-1-sqlite-database-schema`)
- [ ] Change status from `ready-for-dev`/`in-progress`/`review` to `done`
- [ ] Save file

**How to verify:**
```bash
grep -A 2 "2-1-sqlite-database-schema" _bmad-output/implementation-artifacts/sprint-status.yaml
```

Expected output:
```yaml
2-1-sqlite-database-schema: done
```

**Common pitfalls:**
- ❌ Forgetting to update status (Epic 1 issue #3!)
- ❌ Marking as `ready-for-dev` instead of `done`
- ❌ Updating wrong story key

**Status flow:**
```
backlog → ready-for-dev → in-progress → review → done
```

Only `done` means the story is complete and all checklist items verified.

---

### ✅ 8. Code Review Completed and CRITICAL Issues Fixed

**What to check:**
- [ ] Code review requested (from reviewer)
- [ ] CRITICAL issues identified and fixed
- [ ] HIGH issues addressed (or deferred with team agreement)
- [ ] MEDIUM/LOW issues noted (can defer to next story)
- [ ] All CRITICAL fixes verified (re-test affected functionality)

**How to verify:**
1. Run `/bmad:bmm:workflows:code-review` workflow
2. Review feedback from code reviewer
3. Fix all CRITICAL issues
4. Re-test affected functionality
5. Confirm fixes don't break existing features

**Issue severity definitions:**
- **CRITICAL:** Blocks story completion (must fix before done)
  - Security vulnerabilities
  - Data loss/corruption
  - Crashes or broken user flows
  - Missing acceptance criteria

- **HIGH:** Should fix before done
  - Performance issues
  - Accessibility problems
  - Major code quality issues

- **MEDIUM:** Can defer
  - Minor code quality improvements
  - Non-critical optimizations

- **LOW:** Nice to have
  - Style preferences
  - Minor documentation gaps

**Common pitfalls:**
- ❌ Skipping code review entirely
- ❌ Marking done with CRITICAL issues unfixed
- ❌ Not re-testing after fixes

**Epic 1 code review caught:**
- 3 CRITICAL issues fixed before marking Epic 1 complete
- Code review is essential quality gate!

---

### ✅ 9. Story File Updated with Completion Notes

**What to check:**
- [ ] Open story file (e.g., `2-1-sqlite-database-schema.md`)
- [ ] Go to "Dev Agent Record → Completion Notes List" section
- [ ] Add completion notes:
  - What was built (summary)
  - Key implementation decisions
  - Lessons learned
  - Files created/modified
  - Any deviations from story AC

**How to verify:**
```markdown
### Completion Notes List

**Implementation Phase:** ✅ Complete (2025-12-28)
- Created story-completion-checklist.md
- Integrated checklist into story template
- Updated create-story instructions.xml
- Epic 1 CRITICAL issues documented as examples
- Team can now use checklist for all future stories
```

**Common pitfalls:**
- ❌ Not adding completion notes
- ❌ Adding vague notes like "Done"
- ❌ Not documenting lessons learned

**Why completion notes matter:**
- Helps future developers understand what was done
- Captures lessons learned for team knowledge
- Documents any deviations from original plan
- Useful for retrospectives

---

## Definition of Done

A story is **done** when:

1. ✅ **All acceptance criteria implemented** - Every AC verified and working
2. ✅ **TypeScript compilation passes** - Zero errors (`npx tsc --noEmit`)
3. ✅ **Navigation flow tested** - Manual or automated testing completed
4. ✅ **Error scenarios tested** - Network failures, edge cases covered
5. ✅ **Translations use dedicated keys** - No hardcoded English strings
6. ✅ **Story file status field updated** - `Status: done` at top of story file
7. ✅ **sprint-status.yaml updated** - Status changed to `done`
8. ✅ **Code review completed** - All CRITICAL issues fixed
9. ✅ **Completion notes added** - Story file updated with learnings

**Story status flow:**
```
backlog → ready-for-dev → in-progress → review → done
```

**Status meanings:**
- **backlog:** Story only exists in epic file
- **ready-for-dev:** Story file created, ready for implementation
- **in-progress:** Developer actively implementing
- **review:** Implementation complete, awaiting code review
- **done:** All checklist items verified, story complete

---

## Epic 1 Lessons Learned

### Example 1: Missing Navigation Parameter (Story 1.4)

**What went wrong:**
- AC said: "Pass `firstTimeSetup: true` to BiometricSetupScreen"
- Implementation: `navigation.navigate('BiometricSetup')` - **parameter missing!**
- Impact: First-time device registration flow broken

**How checklist prevents this:**
- ✅ Checklist item #1: "All acceptance criteria verified"
- Developer must check: Is `firstTimeSetup` parameter passed?
- Manual testing would reveal: Biometric setup doesn't know it's first-time

**Lesson:** Never assume AC are met - verify each one explicitly.

---

### Example 2: Misleading UI Error Message (Story 1.4)

**What went wrong:**
- BiometricService shows "not available" for all error scenarios
- react-native-biometrics doesn't distinguish between:
  - Hardware not available (device doesn't support Face ID)
  - Face ID not enrolled (supported but not set up)
- Impact: Users confused about why they can't enable biometrics

**How checklist prevents this:**
- ✅ Checklist item #4: "Error scenarios tested"
- Developer must test: What happens on device without Face ID? On device with Face ID but not enrolled?
- Would catch: Same error message for different scenarios

**Lesson:** Test all error scenarios, not just happy path.

---

### Example 3: Status Tracking Error (Stories 1.1, 1.2)

**What went wrong:**
- Stories completed but marked `ready-for-dev` instead of `done`
- Impact: Unclear project status, manual cleanup required
- Root cause: No final status update verification

**How checklist prevents this:**
- ✅ Checklist item #6: "Story status updated to done"
- Final step reminds developer: Update sprint-status.yaml
- Clear status flow documented (backlog → ready-for-dev → in-progress → review → done)

**Lesson:** Always update sprint-status.yaml as final step.

---

## Usage Instructions

### For Developers (Before Marking Story Done)

1. **Copy this checklist** - Keep it open while implementing
2. **Check off items as you go** - Don't wait until the end
3. **Test thoroughly** - Manual testing OR automated tests required
4. **Update story file** - Add completion notes before marking done
5. **Update sprint status** - Change to `done` only after all 8 items verified

### For Code Reviewers (During Review)

1. **Verify checklist was used** - Ask developer if all 8 items completed
2. **Check common pitfalls** - Look for Epic 1-style issues:
   - Missing navigation parameters
   - Hardcoded English strings
   - Untested error scenarios
3. **Confirm status update** - sprint-status.yaml should show `done`
4. **Review completion notes** - Story file should have implementation summary

### For Scrum Master (During Retrospective)

1. **Track checklist usage** - Are developers using it consistently?
2. **Identify patterns** - Any CRITICAL issues slipping through?
3. **Update checklist** - Add new items if new issues discovered
4. **Celebrate success** - Zero CRITICAL issues in Epic 2 = checklist working!

---

## Common Pitfalls to Avoid

### Pitfall 1: Assuming AC Are Met Without Verification

**Epic 1 example:** AC said "firstTimeSetup flag passed" but developer didn't verify

**Solution:** For each AC, locate the code and verify it works

---

### Pitfall 2: Skipping Manual Testing

**Epic 1 example:** Biometric error message not tested on real device scenarios

**Solution:** Manual testing checklist for all UI flows, or automated tests

---

### Pitfall 3: Forgetting Translation Keys

**Epic 1 example:** "Biometric disabled" message used error key instead of dedicated key

**Solution:** Search codebase for hardcoded strings, grep for English text in JSX

```bash
# Find hardcoded English strings
grep -r "Hello\|Error\|Success\|Loading" src/features/[story-name]/

# Should only find matches in translation files, not JSX
```

---

### Pitfall 4: Not Updating sprint-status.yaml

**Epic 1 example:** Stories 1.1, 1.2 marked ready-for-dev instead of done

**Solution:** Checklist reminder - update status as final step

---

### Pitfall 5: Skipping Error Scenario Testing

**Epic 1 example:** Network failures, biometric unavailability not tested

**Solution:** Checklist requires explicit error scenario testing

---

## Success Metrics

**Epic 2 Goal:** Zero CRITICAL issues found in code reviews

**How we measure success:**
- Code review cycle time reduced (fewer review rounds)
- Zero status tracking corrections needed
- All stories have manual or automated test verification
- Zero hardcoded English strings in user-facing UI

**Epic 1 baseline:**
- 3 CRITICAL issues found in code review
- Status tracking corrections required for 2 stories
- Multiple translation key issues

**Epic 2 target (with checklist):**
- 0 CRITICAL issues in code reviews
- 0 status tracking corrections
- 0 translation key reuse issues

---

## Next Steps After Completing This Checklist

1. **Update story file** - Add completion notes to Dev Agent Record section
2. **Update sprint-status.yaml** - Change story status to `done`
3. **Run code review** - Use `/bmad:bmm:workflows:code-review` workflow
4. **Address feedback** - Fix any CRITICAL/HIGH issues from review
5. **Mark done** - Only after code review approved

---

## Questions or Issues?

If this checklist is unclear or you discover a new issue type that should be added:

1. **Note it during retrospective** - Add as action item
2. **Discuss with team** - Should we add new checklist item?
3. **Update this document** - Version bump and add new item
4. **Communicate change** - Let team know checklist updated

---

## Checklist Usage Examples

### Example 1: Simple UI Story

**Story:** Add settings button to profile screen

**Checklist verification:**
1. ✅ AC verified: Settings button visible and navigates to settings
2. ✅ TypeScript compiles: Zero errors
3. ✅ Navigation tested: Button navigates to SettingsScreen
4. ✅ Error scenarios tested: None (simple UI)
5. ✅ Translations: Button uses `t('profile.settings')`
6. ✅ Status updated: sprint-status.yaml shows `done`
7. ✅ Code review: No CRITICAL issues
8. ✅ Completion notes: Added to story file

**Time:** 30 minutes (mostly testing)

---

### Example 2: Complex Feature Story

**Story:** SQLite database schema with migrations

**Checklist verification:**
1. ✅ AC verified: All tables created, migrations tested
2. ✅ TypeScript compiles: Zero errors (many type definitions)
3. ✅ Navigation tested: N/A (data layer, no UI)
4. ✅ Error scenarios tested: Migration failures, database corruption
5. ✅ Translations: N/A (no user-facing strings)
6. ✅ Status updated: sprint-status.yaml shows `done`
7. ✅ Code review: 2 CRITICAL issues fixed, 1 HIGH deferred
8. ✅ Completion notes: Added migration strategy details

**Time:** 4 hours (extensive testing of edge cases)

---

## Summary

This checklist prevents the issues from Epic 1 and Epic 2:

| Issue | Prevented By Checklist Item |
|-------|----------------------------|
| Epic 1: Missing navigation parameter | #1 - All AC verified |
| Epic 1: Misleading UI error message | #4 - Error scenarios tested |
| Epic 1: Status tracking error | #7 - sprint-status.yaml updated |
| Epic 2: Story file status field mismatch | #6 - Story file status field updated |

**Use this checklist for EVERY story to ensure consistent quality!**

---

## Version History

**v1.1 (2025-12-29)** - Epic 2 Retrospective Update
- Added item #6: Story file status field update requirement
- Expanded from 8 to 9 checklist items
- Renumbered items 7-8 to 8-9
- Updated Definition of Done section
- Documented Epic 2 status field inconsistency issue

**v1.0 (2025-12-28)** - Initial Release
- Created from Epic 1 retrospective findings
- 8 checklist items based on Epic 1 CRITICAL issues
- Documented Epic 1 lessons learned

---

**End of Checklist**
