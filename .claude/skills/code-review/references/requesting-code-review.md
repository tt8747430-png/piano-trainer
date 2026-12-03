
# Requesting Code Review

The single-reviewer branch of `code-review`, merged in from the former `requesting-code-review` skill and kept verbatim: one fresh reviewer for a finished task or feature, against its plan, with the template in [code-reviewer.md](code-reviewer.md). The notes marked **Repo rule** say where this repo's rules win.

Dispatch a code reviewer subagent to catch issues before they cascade. The reviewer gets precisely crafted context for evaluation — never your session's history.

**Core principle:** Review early, review often.

## When to Request Review

**Mandatory:**
- After each task in subagent-driven development
- After completing major feature
- Before merge to main

> **Repo rule:** a fresh reviewer is asked only for a large or risky change, never as a gate on every push or after each task (`owner-way/references/practices.md`, Reviews and Skills); subagent-driven development is not used here (agents are two or three at most, `owner-way`, Work inline by default). Reviewing your own work is reading the diff with the owner's rules beside it.

**Optional but valuable:**
- When stuck (fresh perspective)
- Before refactoring (baseline check)
- After fixing complex bug

## How to Request

**1. Get git SHAs:**
```bash
BASE_SHA=$(git rev-parse HEAD~1)  # or: git merge-base origin/main HEAD
HEAD_SHA=$(git rev-parse HEAD)
```

**2. Dispatch code reviewer subagent:**

Dispatch a `general-purpose` subagent, filling the template at [code-reviewer.md](code-reviewer.md)

**Placeholders:**
- `{DESCRIPTION}` - Brief summary of what you built
- `{PLAN_OR_REQUIREMENTS}` - What it should do
- `{BASE_SHA}` - Starting commit
- `{HEAD_SHA}` - Ending commit

**3. Act on feedback:**
- Fix Critical issues immediately
- Fix Important issues before proceeding
- Note Minor issues for later
  > **Repo rule:** every finding is fixed, whatever its grade: no deferred minors (`practices.md`, Outside skills).
- Push back if reviewer is wrong (with reasoning)

## Example

```
[Just completed Task 2: Add verification function]

You: Let me request code review before proceeding.

BASE_SHA=$(git log --oneline | grep "Task 1" | head -1 | cut -d' ' -f1)
HEAD_SHA=$(git rev-parse HEAD)

[Dispatch code reviewer subagent]
  DESCRIPTION: Added verifyIndex() and repairIndex() with 4 issue types
  PLAN_OR_REQUIREMENTS: Task 2 from docs/superpowers/plans/deployment-plan.md
  BASE_SHA: a7981ec
  HEAD_SHA: 3df7661

[Subagent returns]:
  Strengths: Clean architecture, real tests
  Issues:
    Important: Missing progress indicators
    Minor: Magic number (100) for reporting interval
  Assessment: Ready to proceed

You: [Fix progress indicators]
[Continue to Task 3]
```

> **Repo rule:** plans live beside the spec in `.scratch/<round>/plan/`; nothing is written to `docs/superpowers/` (`practices.md`, Outside skills).

## Common Rationalizations

| Excuse | Reality |
|--------|---------|
| "I'll just review the diff myself instead of dispatching a reviewer" | You're the coordinator — reviewing the diff inline burns the context window you need to keep driving the work. Dispatch a reviewer subagent: the diff and the evaluation live in its context, and only the findings come back to you. |
| "The reviewer needs my whole session history to understand the change" | Hand it precisely crafted context, never your session's history. That keeps the reviewer on the work product, not your thought process. |

> **Repo rule:** the first row yields to the owner's: work inline by default, and reviewing your own work is reading the diff with the owner's rules beside it; a reviewer is dispatched only for a large or risky change (`practices.md`, Reviews).

## Red Flags

**Never:**
- Skip review because "it's simple"
  > **Repo rule:** a simple change gets no fresh reviewer; you read its diff yourself (`practices.md`, Reviews).
- Ignore Critical issues
- Proceed with unfixed Important issues
- Argue with valid technical feedback

**If reviewer wrong:**
- Push back with technical reasoning
- Show code/tests that prove it works
- Request clarification

> **Repo rule:** in autonomous mode or a loop nothing is asked; verify the claim against the code and decide (`practices.md`, Outside skills and Reviews).

See template at: [code-reviewer.md](code-reviewer.md)
