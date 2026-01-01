# Story Retrospective Process

**Purpose:** Conduct lightweight retrospectives after each story completion to enable continuous improvement and prevent issue accumulation.

**Version:** 1.0
**Last Updated:** 2025-12-28

---

## Overview

Story retrospectives are short, focused reviews conducted immediately after each story completion. Unlike epic retrospectives which cover multiple stories, story retrospectives focus exclusively on the most recently completed story.

**Goal:** Identify and address issues quickly, rather than waiting until epic completion.

**Time Commitment:** 15 minutes maximum per story

---

## When to Run

**Trigger Conditions:**
1. Story status marked "done" in sprint-status.yaml
2. Code review completed (all CRITICAL issues fixed)
3. Before starting next story

**Example Timeline:**
```
Story 2.1 Implementation → Mark "done" → Code Review → Story 2.1 Retrospective → Story 2.2 Begins
```

**DO NOT run retrospective if:**
- Story is still "in-progress" or "review"
- CRITICAL code review issues remain unaddressed
- Epic retrospective already covered this story

---

## Participants

**Required:**
- **Scrum Master (Facilitator)** - Guides discussion, keeps time, documents outcomes

**Optional (as needed):**
- **Product Owner** - For business context and user impact discussion
- **Developer** - For technical context and implementation discussion

**Time Box:** 15 minutes regardless of participant count

---

## Process Flow

### Step 1: Prepare (2 minutes before meeting)

**Scrum Master:**
1. Copy template from `_bmad-output/templates/story-retrospective-template.md`
2. Rename to: `{epic}-{story}-{name}-retrospective.md`
3. Fill in metadata:
   - Date (today)
   - Story ID and title
   - Agent model used
4. Open sprint-status.yaml for action item updates

### Step 2: Facilitate Discussion (15 minutes)

**Section 1: What Went Well (5 minutes)**
- Ask: "What worked well in this story?"
- Focus on recent wins specific to THIS story
- Examples:
  - "Redux pattern worked smoothly"
  - "Translation keys were comprehensive"
  - "Tests caught issues early"
- Capture 3-5 bullet points

**Section 2: What Didn't Go Well (5 minutes)**
- Ask: "What could have gone better?"
- Focus on challenges, blockers, friction points
- Examples:
  - "Hardcoded fallback strings slipped through"
  - "Missing navigation parameter caused delay"
  - "Test environment setup took longer than expected"
- Capture 3-5 bullet points

**Section 3: Action Items (5 minutes)**
- Ask: "What should we do differently next time?"
- Prioritize by impact (CRITICAL > HIGH > MEDIUM > LOW)
- Limit to MAX 3 action items
- For each action item:
  - Title (clear and specific)
  - Priority (CRITICAL/HIGH/MEDIUM/LOW)
  - Owner (who will address it)
  - Success metric (how to verify completion)
  - Story context (which story triggered this)

**Action Item Examples:**
```yaml
- id: RETRO-2.1-1
  title: Remove hardcoded fallback strings
  priority: HIGH
  owner: Charlie (Dev)
  description: Update all t() calls to remove fallback strings per AI-2.2 pattern
  story_context: "2.1"
```

### Step 3: Document and Integrate (5 minutes after meeting)

**Scrum Master:**
1. Finalize retrospective markdown file
2. Save to: `_bmad-output/implementation-artifacts/{epic}-{story}-{name}-retrospective.md`
3. Update sprint-status.yaml:
   ```yaml
   retrospective_items:
     - id: "RETRO-{EPIC}.{STORY}-{1}"
       title: "{title}"
       priority: "{priority}"
       status: "backlog"
       owner: "{role}"
       story_context: "{EPIC}.{STORY}"
   ```
4. Communicate action items to relevant team members

---

## Output Integration

### File Structure

**Retrospective Files:**
```
_bmad-output/implementation-artifacts/
├── 1-1-navigation-structure-retrospective.md
├── 1-2-login-screen-enhancement-retrospective.md
├── 2-1-sqlite-database-schema-retrospective.md
└── ...
```

**Sprint Status Integration:**
```yaml
# sprint-status.yaml
retrospective_items:
  # Story-level action items from retrospectives
  - id: "RETRO-1.2-1"
    title: "Add translation key for biometric disabled"
    priority: "MEDIUM"
    status: "backlog"
    owner: "Charlie (Dev)"
    story_context: "1.2"
    due_date: "Before Story 2.1"
```

---

## Time Boxing Tips

**Stay on Track:**
- Use a timer or alarm
- Move to next section at 5-minute mark
- Limit detailed explanations (bullet points only)
- If discussion runs long, prioritize top issues

**Participant Guidelines:**
- Be specific and concise
- Focus on THIS story, not epics
- Offer solutions, not just problems
- Respect time box

**Facilitator Tips:**
- Gently interrupt tangents
- Ask for bullet points, not paragraphs
- Keep action items actionable (SMART format)
- If unsure, prioritize by severity (CRITICAL > HIGH > MEDIUM > LOW)

---

## Action Item Prioritization

**CRITICAL:**
- Blocks next story or epic
- Security vulnerabilities
- Data loss risks
- Examples: "Fix authentication bug before Story 2.1"

**HIGH:**
- Impacts multiple stories
- Quality issues that compound
- Process improvements for efficiency
- Examples: "Set up test infrastructure"

**MEDIUM:**
- Single story impact
- Code quality improvements
- Documentation needs
- Examples: "Add translation key for X"

**LOW:**
- Nice to have
- Future enhancements
- Optimizations
- Examples: "Refactor function name for clarity"

---

## Success Metrics

**Process Adherence:**
- ✅ Retro conducted for 100% of stories starting from Story 2.1
- ✅ Time limit: ≤15 minutes per story
- ✅ Action items: 2-3 average (max 3)

**Quality Impact:**
- ✅ Reduction in epic retrospective action items (target: <5 per epic)
- ✅ Faster issue resolution (target: within 1-2 stories vs. end of epic)
- ✅ Improved code quality (target: fewer CRITICAL findings over time)

**Team Effectiveness:**
- ✅ Action items addressed before next story (for CRITICAL/HIGH priority)
- ✅ Continuous improvement culture established
- ✅ Learning applied immediately to subsequent stories

---

## Common Pitfalls

**Pitfall 1: Making it too long**
- **Problem:** Detailed discussions exceed 15 minutes
- **Solution:** Use timer, bullet points only, move sections promptly

**Pitfall 2: Blaming individuals**
- **Problem:** "Charlie forgot to add X" (personal attacks)
- **Solution:** Focus on process, not people: "Translation pattern needs clarification"

**Pitfall 3: Action items too vague**
- **Problem:** "Improve testing" (unclear, unmeasurable)
- **Solution:** SMART format: "Add unit tests for auth slice before Story 2.2"

**Pitfall 4: Too many action items**
- **Problem:** List of 10+ items from brainstorm
- **Solution:** Prioritize top 3 by impact, defer rest to epic retro

**Pitfall 5: Discussing entire epic**
- **Problem:** "Throughout Epic 1, we struggled with X"
- **Solution:** Focus on THIS story only: "In Story 1.4, we encountered X"

---

## Examples

### Example 1: Good Story Retrospective

```markdown
# Story 1.2: Login Screen Enhancement Retrospective

**Date:** 2025-12-28
**Story ID:** 1.2
**Agent:** Claude Sonnet 4.5

## What Went Well 🎉
- Redux state management worked smoothly
- BiometricService abstraction made testing easy
- French and Arabic translations comprehensive
- Error handling covered all edge cases

## What Didn't Go Well ⚠️
- Hardcoded fallback string in success message (line 104)
- Test infrastructure not yet set up (deferred)
- Translation key reused for success message

## Action Items

### 1. Add Translation Key for Biometric Disabled
**Priority:** MEDIUM
**Owner:** Charlie (Dev)
**Description:** Add dedicated `biometric_setup.disabled_success` key instead of reusing error key
**Story Context:** 1.2
```

### Example 2: Good Action Item Integration

**sprint-status.yaml:**
```yaml
retrospective_items:
  - id: "RETRO-1.2-1"
    title: "Add translation key for biometric disabled"
    priority: "MEDIUM"
    status: "done"
    owner: "Charlie (Dev)"
    story_context: "1.2"
    due_date: "Before Story 2.1"
```

---

## Related Documentation

- **Retrospective Template:** `_bmad-output/templates/story-retrospective-template.md`
- **Epic 1 Retrospective:** `_bmad-output/implementation-artifacts/epic-1-retrospective.md`
- **Story Completion Checklist:** `DOCS/story-completion-checklist.md`
- **Sprint Status Tracking:** `_bmad-output/implementation-artifacts/sprint-status.yaml`

---

**End of Process Documentation**
