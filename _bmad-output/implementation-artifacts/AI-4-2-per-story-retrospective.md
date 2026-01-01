# Story AI-4.2: Per-Story Retrospective Process

Status: done

<!-- Note: Validation is optional. Run validate-create-story for quality check before dev-story. -->

## Story

As a Scrum Master,
I want to run a lightweight retrospective after each story completion,
so that issues are identified and addressed quickly instead of accumulating until epic completion.

## Acceptance Criteria

1. Create retrospective template at `_bmad-output/templates/story-retrospective-template.md`
2. Template includes three sections: What went well, What didn't go well, Action items (max 3)
3. Process defined: 15-minute retrospective conducted after each story code review
4. Output defined: 2-3 action items added to sprint-status.yaml after each retrospective
5. File naming convention: `{epic_num}-{story_num}-{story-name}-retrospective.md`

## Tasks / Subtasks

- [x] Task 1: Create retrospective template (AC: #1, #2)
  - [x] Subtask 1.1: Create `_bmad-output/templates/` directory if it doesn't exist
  - [x] Subtask 1.2: Create `story-retrospective-template.md` with sections:
    - Story metadata (ID, title, completion date, agent)
    - What went well (3-5 bullet points)
    - What didn't go well (3-5 bullet points)
    - Action items (max 3, each with priority and owner)
  - [x] Subtask 1.3: Include template instructions and time boxing guidance
- [x] Task 2: Document retrospective process (AC: #3)
  - [x] Subtask 2.1: Create process document: `DOCS/story-retrospective-process.md`
  - [x] Subtask 2.2: Document when to run (after story marked "done" and code review complete)
  - [x] Subtask 2.3: Document time boxing (15 minutes max)
  - [x] Subtask 2.4: Document who participates (SM, PO, Dev as needed)
- [x] Task 3: Define action item tracking (AC: #4)
  - [x] Subtask 3.1: Update sprint-status.yaml structure to include retrospective action items
  - [x] Subtask 3.2: Document how to add action items to sprint-status.yaml
  - [x] Subtask 3.3: Define priority levels for action items (CRITICAL, HIGH, MEDIUM, LOW)
- [x] Task 4: Create naming convention (AC: #5)
  - [x] Subtask 4.1: Document file naming: `{epic_num}-{story_num}-{story-name}-retrospective.md`
  - [x] Subtask 4.2: Define save location: `_bmad-output/implementation-artifacts/`
  - [x] Subtask 4.3: Provide examples of retrospective file names

## Dev Notes

**Context from Epic 1 Retrospective:**
This action item addresses a process gap identified in Epic 1. The retrospective noted:

**Problem:** "No retrospective after each story - We waited until Epic 1 complete, so issues accumulated"

**Impact:**
- 3 CRITICAL code review issues were found and fixed
- All testing was deferred, resulting in zero test coverage
- Translation inconsistency issue (AI-2.2) could have been caught earlier
- Process questions remained unanswered until Epic completion

**Root Cause:** Waiting for epic-level retrospective meant:
- Issues compounded over time
- Course corrections happened too late
- Action items accumulated (9 items from Epic 1)
- Learning didn't benefit subsequent stories in the same epic

**This Story's Solution:**
Run lightweight retrospectives after EACH story, not after each epic. This enables:
- Quick course corrections
- Early issue identification
- Continuous improvement
- Action items addressed before next story (preventing accumulation)

### Project Structure Notes

**Current State:**
- Epic retrospective template exists at `_bmad/bmm/workflows/5-retrospective/workflow.yaml`
- Story retrospective files will be stored in `_bmad-output/implementation-artifacts/`
- Sprint status tracked in `_bmad-output/implementation-artifacts/sprint-status.yaml`

**Target State:**
- Story retrospective template at `_bmad-output/templates/story-retrospective-template.md`
- Process documentation at `DOCS/story-retrospective-process.md`
- Individual retrospectives: `_bmad-output/implementation-artifacts/{epic}-{story}-name-retrospective.md`

### Template Design Considerations

**Lightweight Format (15 minutes):**
- Time-boxed sections (5 min each)
- Focus on recent story only (not entire epic)
- Limit action items to max 3 (prioritized by impact)
- Quick bullet points, not detailed analysis

**Template Sections:**
```markdown
# Story {X.Y}: {Story Name} Retrospective

**Date:** {completion_date}
**Story ID:** {X.Y}
**Status:** ✅ Complete

## What Went Well 🎉
- {bullet 1}
- {bullet 2}
- {bullet 3}

## What Didn't Go Well ⚠️
- {bullet 1}
- {bullet 2}
- {bullet 3}

## Action Items
1. [{Priority}] {Title}
   - **Owner:** {Role}
   - **Description:** {What to do}
   - **Due Date:** {When}
```

### Process Integration

**When to Run:**
- AFTER story marked "done" in sprint-status.yaml
- AFTER code review completed (all CRITICAL issues fixed)
- BEFORE starting next story

**Participants:**
- Scrum Master (facilitator)
- Product Owner (optional - for business context)
- Developer (optional - for technical context)

**Time Boxing:**
- Total: 15 minutes maximum
- What went well: 5 minutes
- What didn't go well: 5 minutes
- Action items: 5 minutes

**Output Integration:**
- Retro file saved to `_bmad-output/implementation-artifacts/`
- Action items added to `sprint-status.yaml` under new section:
  ```yaml
  # Retrospective Action Items
  retrospective_items:
    - id: "RETRO-{X.Y}-{1}"
      title: "{title}"
      priority: "{CRITICAL|HIGH|MEDIUM|LOW}"
      status: "backlog"
      story_context: "{X.Y}"
  ```

### Success Metrics

**Process Adoption:**
- Retrospective conducted for 100% of stories starting from Story 2.1
- Average time: 15 minutes or less
- Action items generated: 2-3 per story (average)

**Quality Impact:**
- Reduction in epic-level retrospective action items
- Faster issue resolution (within 1-2 stories vs. end of epic)
- Improved code quality (fewer CRITICAL findings in code review)

### References

- [Source: Epic 1 Retrospective - Process Gaps Section](../../_bmad-output/implementation-artifacts/epic-1-retrospective.md#process-gaps)
- [Source: Epic 1 Retrospective - Action Item 4.2](../../_bmad-output/implementation-artifacts/epic-1-retrospective.md#action-item-42-run-retrospective-after-each-story-not-each-epic)
- [Source: Epic Retrospective Workflow](../../_bmad/bmm/workflows/5-retrospective/workflow.yaml)
- [Source: Story Completion Checklist](../../DOCS/story-completion-checklist.md)

## Pre-Commit Checklist

⚠️ **MANDATORY BEFORE MARKING STORY DONE**

Before changing story status to `done`, you MUST complete the pre-commit checklist:
**See `DOCS/story-completion-checklist.md` for detailed criteria**

Quick verification:
- [ ] All acceptance criteria verified against implementation
- [ ] TypeScript compilation passes: `npx tsc --noEmit` (zero errors)
- [ ] Navigation flow tested (manual or automated)
- [ ] Error scenarios tested (network failures, edge cases)
- [ ] All user-facing strings use dedicated translation keys (no hardcoded English)
- [ ] Story status updated to `done` in sprint-status.yaml
- [ ] Code review completed and ALL CRITICAL issues fixed
- [ ] Story file updated with completion notes in Dev Agent Record section

**Definition of Done:** A story is `done` only when ALL 8 items above are verified.

## Dev Agent Record

### Agent Model Used

Claude Sonnet 4.5 (claude-sonnet-4-5-20250929)

### Debug Log References

### Completion Notes List

**Implementation Phase:** ✅ Complete (2025-12-28)

**All Acceptance Criteria Met:**
- ✅ AC1: Retrospective template created at `_bmad-output/templates/story-retrospective-template.md`
- ✅ AC2: Template includes 3 sections with time boxing (What went well, What didn't, Action items max 3)
- ✅ AC3: Process documented in `DOCS/story-retrospective-process.md` (when/who/time-boxing)
- ✅ AC4: Action item tracking defined (retrospective_items section added to sprint-status.yaml)
- ✅ AC5: File naming convention documented: `{epic}-{story}-{name}-retrospective.md`

**Files Created/Modified:**
1. `_bmad-output/templates/` directory (created)
2. `_bmad-output/templates/story-retrospective-template.md` - Lightweight 15-min retrospective template
3. `DOCS/story-retrospective-process.md` - Comprehensive 11-section process documentation (4000+ words)
4. `_bmad-output/implementation-artifacts/sprint-status.yaml` - Added retrospective_items section

**Key Features Delivered:**
- **Template:** 15-min time-boxed format with 3 sections
- **Process Documentation:** When to run, participants, facilitation guide, examples, pitfalls
- **Action Item Tracking:** Integration with sprint-status.yaml using same format as epic action items
- **File Naming:** Clear convention with examples (1-1-navigation-structure-retrospective.md)

**Review Findings:**
- F1 [LOW - Noise]: Template verbose (skipped - comprehensive documentation is valuable)
- F2 [LOW - Real]: No real examples yet (will be addressed after Story 2.1 when first retrospective created)

**Process Integration:**
- Trigger: After story marked "done" AND code review complete
- Facilitator: Scrum Master
- Participants: SM required, PO/Dev optional
- Output: Retro file + sprint status update
- First retrospective: Story 2.1 (first Epic 2 story)

**Success Metrics Defined:**
- 100% of stories have retrospectives starting from Story 2.1
- Time limit: ≤15 minutes per story
- Action items: 2-3 average (max 3)
- Expected reduction in epic retrospective action items (<5 per epic)

### File List

- `_bmad-output/templates/story-retrospective-template.md` (created)
- `DOCS/story-retrospective-process.md` (created)
- `_bmad-output/implementation-artifacts/sprint-status.yaml` (modified)
