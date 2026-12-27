# Practices

The habits behind the best result for the least usage, and which skill to load for which job.

## Before building

- **Look before you ask.** The code, the area's spec, `git log` and the reference app answer most questions.
- **Size the work in a line.** Small: do it. Medium: write a short description. Large: write a spec, then a plan
  (SKILL.md, Plan before building). The plan names files, signatures, test names and the check that proves each
  step, never the code.
- **Name approaches only when they differ in a way the owner would care about,** then recommend one and go.

## Building

- **Test first and watch the test fail.** A test that passes before the change tests nothing. A bug fix starts with
  a test that reproduces the bug. Then write the smallest code that passes, then tidy. In a loop, `work-loop` sets
  which checks run per item.
- **Find the root cause before fixing.** Read the error, reproduce it, trace the data and test one hypothesis at a
  time. After three failed fixes, question the design. "Flaky" is not a cause.
- **Write final code the first time.** Resolve any uncertainty before you write, by reading the source or trying
  it in a scratch file.
- **Make same-shape edits across many files in one pass,** with a script.

## Before saying done

- **Evidence before claims.** Name the command, run it fresh, read the output and say what it showed ("6,249 tests
  pass", never "should pass"). Say what you didn't run.
- **Check the request line by line** against the owner's words and screenshots, not only against the tests.
- **Do two browser passes for any screen** (`design-review`, testing).
- **Verify what you write about.** Check every component, token or size a doc names against the code before you
  commit the doc.

## Reviews

- **Verify a reviewer's claim before acting on it.** If it's wrong, push back with the reason.
- **Fix every finding,** whatever its grade. There are no "deferred minors".
- **YAGNI:** don't build a feature nobody asked for just because it looks professional. This never shrinks the task
  that was asked for: do that completely and check it twice.
- **Smells to look for in a diff,** each a judgement call that the repo's own rules override: a name that hides
  what it holds; the same logic in two places; a function reaching into another module's data more than its own;
  fields that always travel together (a type wanting to be born); a string or number standing in for a domain
  concept; the same `switch` on the same type in several places; one change forcing edits across many files; one
  file changed for unrelated reasons; abstraction for a need nobody has; long `a.b().c().d()` chains; a function
  that only passes the call on.
- Ask for a fresh reviewer (`/code-review`) only for a large or risky change, and give it the code, not your
  conclusion.

## Skills

Before acting, check for a skill that fits, then read its current text. The owner's rules (`piano-way`, `piano-ui`,
`CLAUDE.md`) win wherever a skill differs. Skills cost context, so load only one that would change what you do next.

| Situation                                                 | Skill                                                                                                               |
| --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Any HTML, CSS or client-side JS                           | `modern-web-guidance`, always first                                                                                 |
| New code or a bug fix                                     | `tdd`                                                                                                               |
| A bug that survived a fix, is intermittent, or a slowdown | `diagnosing-bugs`                                                                                                   |
| A module's interface, where a seam goes                   | `codebase-design`                                                                                                   |
| React or Vite performance                                 | `react-best-practices`                                                                                              |
| Anything visual                                           | `piano-ui` for our rules, then `impeccable` (below)                                                                 |
| Polish, motion, gestures, the phone                       | the skill `piano-ui` routes to (`make-interfaces-feel-better`, `emil-design-eng`, `apple-design`, `mobile-native`…) |
| A component in `packages/ui/src/primitives`               | `shadcn`, using its CLI, never by hand                                                                              |
| Designing a screen on the canvas                          | `canvas-design`; Mobbin's `search` and `redesign-screen` for references                                             |
| Reviewing a screen or a board                             | `design-review`                                                                                                     |
| Words in the interface                                    | `ux-writing`                                                                                                        |
| A question that needs primary sources                     | `research`; `read-docs` for a library's current API                                                                 |
| The database                                              | `supabase`, then `supabase-postgres-best-practices`                                                                 |
| Vercel config (`vercel.ts`, never `vercel.json`)          | `vercel-cli`, `deployments-cicd`, `env-vars`                                                                        |
| The choir's MuseScore scores                              | `choir-scores`                                                                                                      |
| A request with real choices left open                     | Before building, above. `grilling` or `grill-with-docs` only when the owner asks                                    |
| A throwaway try-out                                       | `prototype`, kept out of `src/` and never pushed. A screen question goes on the canvas instead                      |
| A large or risky change that needs fresh eyes             | `/code-review`, never as a gate on every push                                                                       |
| Changing a skill, `CLAUDE.md` or another doc for agents   | `writing-for-agents`                                                                                                |

## Impeccable

The design skill for every visual change, called with a command and a target (`skill: "impeccable"`,
`args: "polish src/pages/songs"`).

| Want                                             | Command             |
| ------------------------------------------------ | ------------------- |
| Plan a screen before coding                      | `shape`             |
| Problems: accessibility, performance, responsive | `audit`             |
| What holds the design back, scored               | `critique`          |
| The last pass before shipping                    | `polish`            |
| Clutter out                                      | `distill`           |
| Labels, copy, error messages                     | `clarify`           |
| Phone, on its side, laptop                       | `adapt`             |
| Errors, edge cases, i18n, offline                | `harden`            |
| Spacing, hierarchy, type                         | `layout`, `typeset` |
| Too loud, too bland                              | `quieter`, `bolder` |
| First run and empty states                       | `onboard`           |
| A slow screen                                    | `optimize`          |

A good order for an existing screen: `critique` or `audit`, fix, then `polish`, with `adapt` and `harden` where they
matter. Product facts live in `PRODUCT.md`, the settings in `.impeccable/config.json`. Report context drift; don't
fix it as a side effect.

## Where the owner's rules win over outside skills

Outside skills carry their authors' workflow. Read them for their rules, and apply these overrides:

- **No pull requests, and no worktrees for your own work.** Work on the session's branch and commit each task. The
  one use of a worktree is an agent started with `isolation: "worktree"` ([agent-brief](agent-brief.md)).
- **Nothing written outside its home.** No `docs/`, `design-plans/`, ADRs, `MISSION.md` or questionnaires. A
  settled decision goes in the area's spec (`piano-data/specs/<area>.md`), and the glossary is `CLAUDE.md`'s Words
  section. `to-spec` writes to the area's spec, not to an issue tracker.
- **No questions in a loop.** `tdd`'s seams, `diagnosing-bugs`' "discuss before more fixes" and every `impeccable`
  "ask and wait": take the recommendation and go.
- **No scripted openings** ("I'm ready to help") and no "Using [skill]" announcements.
- **Screens are shot through `design-review`'s harness.** Read a reference site with Firecrawl, or shoot it with
  Playwright, waiting on `settle.mjs` as the harness does.
- **Overlapping design skills, in order:** `piano-ui` (our rules), then `impeccable` (the main design skill), then
  the narrower ones it routes to. `frontend-design` and `ui-ux-pro-max` are for direction and palettes on new work
  only; where they differ from `piano-ui` or `impeccable`, those win.
- **`to-spec` writes to the area's spec** (`piano-data/specs/<area>.md`), never to an issue tracker.
