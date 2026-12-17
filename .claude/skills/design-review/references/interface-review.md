# Interface review

The full, ranked review when a review is asked for, an audit or a QA pass, or says something looks off without
saying what. One verdict across five domains, never five reports stapled together.

Adapted from a third-party design skill written for Figma (source and licence not stated). The generic rule
bodies it carried now live in the upstream skills below; this file keeps the process, the project's overrides and the
output format.

## Where the rules live

| Domain (review in this order) | Rules | Project overrides |
| --- | --- | --- |
| 1. Accessibility | `impeccable` (audit), `modern-web-guidance` (search "accessible …"), WCAG 2.2 AA | 44 touch / 40 dense laptop row; the installed app's zoom lock (`#standalone-boot`) stands |
| 2. Layout | [laws](laws.md), [edge-lines](edge-lines.md), [spacing-audit](spacing-audit.md) | the real devices (`SKILL.md`) |
| 3. Writing | `ux-writing` | a musician's term always wins; no explanation line under an option |
| 4. Typography | [laws](laws.md), Type anatomy; `piano-ui` | two families, 12px floor |
| 5. UI polish | `make-interfaces-feel-better`, `emil-design-eng`, `no-ai-design-slop`, read through `piano-ui` | `piano-ui` wins: press, curve, cards by paper and a 1px line |

Foundational failures must not be hidden by polish, hence the order. When two domains cover one issue, file it under
the one owning the rule and mention the other in **Why**.

Slow the interface down: walk it keyboard-only first; squint for hierarchy; resize to catch wrapping at real
lengths; replay motion at 10% speed in the browser's Animations panel; walk hover, focus, active, loading, empty.

## On our canvas

- **Two surfaces, one review.** On app code, findings are `file:line` and the fix is in Tailwind and the kit in
  `src/shared/ui`. On a canvas board, findings are measured in the runtime (`piano-data/design/canvas/checks/review_measure.js`)
  and the fix is in the generator.
- **The canvas is a drawing.** Keyboard and focus behaviour the app's sheet and switch already provide is a port note,
  not a canvas defect, unless it will be met while trying the board.
- **No annotation layer:** a board is generated, so findings go in the report, each naming the board and the control
  by its visible label. A finding ruled to fix becomes a ruling in the area's spec (`piano-data/specs/<area>.md`)
  and is built the same turn; a finding that belongs to the app's components goes in the spec's port notes.

## Scope and mode

| Mode | Coverage | Finding cap |
| --- | --- | --- |
| `quick` | primary path and highest-traffic states; `HIGH` and `MEDIUM` only | 5 |
| `full` (default) | the whole scope, all five domains, incl. empty, loading, error and narrow widths | 15 |

Too large to inspect credibly: narrow to the highest-traffic complete flow and state the boundary.

## Evidence

Every app finding cites `path/to/file:line` and shows the current code; every canvas finding cites the board, the
control's visible label and the measured number. No code finding from appearance alone; no visual finding from source
alone when runtime decides it. A request for a review alone is read-only; otherwise findings are fixed the same turn
(`piano-way`: fix what you notice), and the review re-run: the new report replaces the old one.

## Output

In a loop, follow the `work-loop` skill: a report is one line and the next item starts. Otherwise these sections:

1. **Scope and coverage:** mode, exact scope, stack, then a table `Domain | Evidence inspected | Result` for all five
   (`Clear`, a count, or `Not reviewed` with why).
2. **Findings:** one table ordered by severity, then reach (a token or shared-component fix outranks one leaf):

   | # | Severity | Domain | Location | Before | After | Why |
   | --- | --- | --- | --- | --- | --- | --- |

   `HIGH` blocks a task, misleads, hides content, risks data loss, or repeats systemically; `MEDIUM` meaningfully harms
   comprehension, efficiency or consistency; `LOW` isolated polish (`full` only). One row per root cause, every
   location in it. No findings: "No actionable interface findings."
3. **Considered but rejected:** one to three real candidates, `Location | Candidate | Rejected because`.
4. **Verification:** each check or interaction run, its command and result; gaps marked **Not verified**, never
   turned into findings.
5. **Verdict**, exactly one: `Block` (a `HIGH` remains), `Needs changes` (only `MEDIUM`/`LOW`), `Approve` (none, and
   the claimed coverage verified).
