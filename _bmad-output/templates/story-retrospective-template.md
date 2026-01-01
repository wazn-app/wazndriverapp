# Story {EPIC_NUM}.{STORY_NUM}: {STORY_NAME} Retrospective

**Date:** {DATE}
**Story ID:** {EPIC_NUM}.{STORY_NUM}
**Story Title:** {STORY_TITLE}
**Status:** ✅ Complete
**Agent:** {AGENT_MODEL}

**Time Box:** 15 minutes maximum

---

## What Went Well 🎉

*(5 minutes - Focus on recent story wins)*

- {Bullet 1: What worked well in this story?}
- {Bullet 2: What made implementation smooth?}
- {Bullet 3: What should we repeat in future stories?}
- {Optional: Bullet 4}
- {Optional: Bullet 5}

---

## What Didn't Go Well ⚠️

*(5 minutes - Focus on recent story challenges)*

- {Bullet 1: What could have gone better?}
- {Bullet 2: What caused delays or friction?}
- {Bullet 3: What blocked progress?}
- {Optional: Bullet 4}
- {Optional: Bullet 5}

---

## Action Items

*(5 minutes - Max 3 action items, prioritize impact)*

### Action Item 1

**Title:** {ACTION_TITLE}

**Priority:** [CRITICAL | HIGH | MEDIUM | LOW]

**Owner:** {ROLE_NAME}

**Description:**
{What specific action should be taken?}

**Success Metric:**
{How will we know it's complete?}

**Story Context:** {EPIC_NUM}.{STORY_NUM}

---

### Action Item 2 (Optional)

**Title:** {ACTION_TITLE}

**Priority:** [CRITICAL | HIGH | MEDIUM | LOW]

**Owner:** {ROLE_NAME}

**Description:**
{What specific action should be taken?}

**Success Metric:**
{How will we know it's complete?}

**Story Context:** {EPIC_NUM}.{STORY_NUM}

---

### Action Item 3 (Optional)

**Title:** {ACTION_TITLE}

**Priority:** [CRITICAL | HIGH | MEDIUM | LOW]

**Owner:** {ROLE_NAME}

**Description:**
{What specific action should be taken?}

**Success Metric:**
{How will we know it's complete?}

**Story Context:** {EPIC_NUM}.{STORY_NUM}

---

## Process Notes

**Facilitator:** {SCRUM_MASTER}
**Participants:** {LIST}
**Next Steps:** Add action items to sprint-status.yaml under `retrospective_items` section

---

## Template Usage Instructions

**When to Use:**
- Immediately after story marked "done" in sprint-status.yaml
- After code review completed (all CRITICAL issues fixed)
- Before starting next story

**Time Boxing:**
- Total: 15 minutes maximum
- What went well: 5 minutes
- What didn't go well: 5 minutes
- Action items: 5 minutes

**Focus Guidelines:**
- Discuss THIS story only (not entire epic)
- Be specific and actionable
- Limit to top 3 issues (most impactful)
- Assign owners and priorities

**Output:**
1. Save this file as: `_bmad-output/implementation-artifacts/{epic}-{story}-{name}-retrospective.md`
2. Add action items to `sprint-status.yaml` under new `retrospective_items` section
3. Mark action items as needed for next story or future work
