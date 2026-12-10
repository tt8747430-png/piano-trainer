# The rules, one line each

Printed by the session-context hook after every start, resume and compaction. Each line is the rule as it stands; the
pointer after it is the full text, read when the item in hand needs it. A rule lives here once; its source keeps the
why. Changed in the same commit as its source.

## The owner and the loop

- The screenshots are the spec; the latest words win; read through typos for intent. → owner-way
- A loop ("continue", "improve", `/loop`) ends only on "stop": every message ends in a tool call; a done item is one
  line, then the next. → owner-way, Loops and refactors
- Nothing stops a loop: a publish (refused or not), a skill's STOP or report step, a nudge, a wait, a full context.
  → owner-way, A loop never stops
- No questions in a loop: research, decide, build, say it in one line. Security, secrets, accounts, hosting and
  installing outside skills stay the owner's, even in a loop. → owner-way, Whose decision
- Every new ask goes verbatim into `design/specs/loop-plan.md` first, queued ahead ("first"); Now kept current; a
  committed item moves to `loop-done.md`. → loop-plan
- The area the owner last named holds the loop until finished on both sizes. → owner-way, Loops
- In a loop or refactor: no tests, no lint, no typecheck rule from CLAUDE.md's step 1-2 (typecheck is still run to
  catch breaks); the visual pass stays in full; the build once at an area's end. → CLAUDE.md, Verify
- Trust nothing unchecked: a summary, a tick, an agent's report, memory; check code, `git log`, the browser.
  → owner-way, Rules
- Overdo, never underdo: the whole ask and what it implies, everywhere it occurs, both sizes, then a second pass. No
  feature nobody asked for (YAGNI). → owner-way, practices
- Fix what you notice the same turn; only the owner's decisions are reported instead. → owner-way
- No feature another editor has is excused ("not needed", "already covered"): it is built. → owner-way

## Design first, then the port

- The canvas leads: a change to a screen's look or behaviour is drawn on the board first, then ported. A bug fix that
  changes nothing seen goes straight to the app. → owner-way, Design first; loop-plan
- Port from the board's code value for value (structure, words, sizes, radii, colours); the kit changes to the
  board, never the board to the kit; done is measured. → owner-way, Port
- Question every part: needed? said elsewhere? merge, move, picture? One home per thing, links elsewhere.
  → owner-way; ui-and-mockups, Building 2
- Every element answers why it is here and why here, from the owner's images, `piano-data`, then Mobbin. → ui-and-mockups
- Research first: `piano-data/research/<app>/INDEX.md` lists every file's headings with their lines (Flat and Dorico
  first for the editor); read the section, never the file whole; a flow, control
  or value is taken from there before it is invented. → owner-way, What to read
- One implementation, changed everywhere: phone and laptop, en and ru, canvas and app. → owner-way, Consistency
- A rebuild never reverts a board: `python3 build.py && python3 index.py && python3 checks/regress.py` before a
  publish. → CLAUDE.md, Commands
- Publish in batches: when an item is finished or about five ledger lines are pending; a refused publish is answered
  by reading the artifact and publishing again. → owner-way; ledger `design/canvas/CHANGES.md`
- Every canvas change is a ledger line (date, commit, what, boards, **pending**) committed with it. → owner-way

## Writing it down

- A decision is written once: one line in its area's index (`design/specs/<area>.md`) and its section in the topic
  file (`design/specs/<area>/<topic>.md`), in the owner's words; nothing appended at the index's foot; the feedback log is history, searched with grep, never read or added to. → owner-way
- No comments in code, tests, styles, config or generators. → CLAUDE.md
- Every string in en and ru; the musician's term wins; no explanation line under a control (an ⓘ at most).
  → CLAUDE.md; ux-writing
- Words: calm, plain, sentence case, a button a verb and object, a toast one short sentence with Undo; no marketing.
  → ux-writing
- No model ID in a commit; commits by path, one per task, the session's attribution at the end. → owner-way, CLAUDE.md

## Code

- Final code only: no legacy, shims, casts, `eslint-disable`, placeholders; latest stable dependencies. → CLAUDE.md
- Feature-Sliced Design: app → pages → widgets → features → entities → shared, through each slice's `index.ts`.
  → CLAUDE.md, Architecture
- New code copies the nearest slice's shape; writes are feature commands, reads selectors, pure logic in
  `shared/lib` or `entities/*/model`. → CLAUDE.md
- Saved stores are `createSavedStore`; a shape change bumps the version and keeps the old save. → CLAUDE.md
- Never `git add .`; never checkout, restore, stash or reset the owner's work. → CLAUDE.md
- Secrets and config never enter git; never read a learner's saved data. → CLAUDE.md
- A command over 10 seconds runs in the background; the dev server on 5191 stays up in a loop; stop it on "stop".
  → owner-way

## Every screen

- The whole screen, phone (402) and laptop (1710), both themes; also 393, 744, 852×393 and 1024. → testing
- One focus, one honey control, one primary action; grouped by meaning, ordered by relevance. → ux-principles
- Spacing on the 4/8 scale; concentric corners; one icon set (Lucide), one glyph per meaning app-wide. → craft-details
- Targets 44 on touch, 40 in a dense laptop row; contrast 4.5:1. → craft-details, testing
- Tab walks every style: no ring cut by a scroller, a clip or the window; at an edge `-outline-offset-3`; a scroller
  pads 6 (`-my-1.5 py-1.5`); a clip opens on focus (`has-focus-visible:overflow-visible`). → craft-details 8
- Loading, empty, error and offline states; feedback for each act; Undo for a loss that can be undone, a
  `ConfirmDialog` only for one that cannot. → craft-details, CLAUDE.md
- Motion only `transform` and `opacity`, the one `--ease-out`, 100-250ms, sheets ~450ms; instant under reduced
  motion; nothing from scale 0. → craft-details, Motion
- A ··· opens a menu at its button; a laptop centres only a form, an unrecoverable question or Settings.
  → ui-and-mockups
- Glass only on what floats; no card in a card; a phone section scrolls one way. → craft-details, ui-and-mockups
- Before a publish or a port: the screen check, 23 questions in one list; `edge-lines` draws the lines.
  → owner-way/references/screen-check.md

## Working light (owner, 2026-12-10: "speed up the development and the design … reading the images … screenshots")

- Numbers before pictures: `editor.mjs`, `shots.mjs`' report and an `eval` answer most checks; a screenshot is read
  only for how things look.
- A screenshot read is half scale JPEG (`states.mjs`, `editor.mjs SHOTS=` do it), cropped to the part in question
  (`{ shot: { clip } }`); never a full 2x PNG, never the same state twice.
- Tool output is filtered to what answers the question (`| tail`, `grep -c`, `head`); a file over 200 lines is read
  by its section (`grep -n` the heading, then `offset`/`limit`), never whole; a file already read is not read again.
- Reading many sources to get one conclusion (the Dorico images, a research folder, a reference site, a batch of
  shots to review) goes to one agent (`Explore`, or `general-purpose` on a smaller model) that returns the findings,
  so the pages stay out of this context.
- One script per repeated act: when a command is typed a second time, it becomes a script in `design/canvas/checks`
  or `scripts` and a line here.

## The loop's scripts (use them; never retype what one does)

- Commit an item: `node scripts/loop-commit.mjs -m "Subject" [-b "Body"] [--done "queue item text"] -- <files…>`
  (Prettier, staged by path, the attribution, the ledger's `· HASH ·` filled and committed, the item moved to
  loop-done, pushed with retries).
- After a publish: `node scripts/ledger-published.mjs v1108` (Pending lines to Changes with the version).
- Keep Now current: `node scripts/now.mjs --reached "done; next" [--item …] [--area …]`.
- A spec grown long: `python3 scripts/split-spec.py design/specs/<area>.md` (index, `<area>/rulings.md`,
  `<area>/history.md`; reports any line lost).
- The canvas rebuilt and checked: `design/canvas/rebuild.sh` (about 6 s; build, kit names never shadowed, index,
  no board reverted, every `.replace` patch still matching; stops on the first problem). Never the steps by hand.
- Typecheck: `npx tsc --noEmit -p .`, incremental (about 5 s after the first run).

## Checking

- The editor in the app: `node design/canvas/checks/editor.mjs [routes]` (page scroll, scrollbars, the panel).
- Shots with Tab rings and targets: `node .claude/skills/owner-way/scripts/shots.mjs http://localhost:5191 <dir>
<routes>` (`SIZES=quick`, `TABS=n`). → testing
- A board's states: `RT=<scratchpad>/live/artifact-type/dc-runtime.js OUT=<dir> node design/canvas/checks/states.mjs
<Board> "<State>" …` (rest first, then each state, half scale JPEG); a sequence of acts: `run.mjs` with steps
  (`{ state }`, `click`, `drag`, `eval`, `shot`).
- The rules themselves: `node scripts/rules-check.mjs` (paths that no longer exist, untagged queue items, tags with
  no read-map entry); the hook warns when its output passes 12k tokens; `node scripts/research-index.mjs` after adding
  research.
- Done is a claim to check: evidence before claims, named commands and what they showed. → practices, testing
