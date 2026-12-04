# Editor tests to green

1. **The job:** make every failing test in the score editor and the score widgets pass, judged as below.
2. **Docs:** `design/specs/score-editor.md` (and related `design/specs/*editor*.md`, `score*.md`); board generators in
   `design/canvas/` for Editor, EditorLaptop, EditorDraft, EditorDraftLaptop.
3. **Boundaries:** another agent fixes `src/pages/player/**`. The lead fixes everything else, including
   `src/app/settings-homes.test.ts` and `src/styles/shapes.test.ts` (which name EditorBand, EditorRail and EditorToolbar:
   leave those to the lead). Stay inside `src/pages/score-editor/**`, `src/widgets/score-sheet/**`,
   `src/widgets/sheet-music/**`, `src/shared/ui/score/**`, `src/shared/lib/pan-zoom*`, `src/shared/ui/SheetLayoutPicker*`,
   `src/shared/ui/SheetPage*`.
4. **Failing now (count):** ScoreEditorPage 63, OriginalEditing 3, EditorPanel 3, LayoutPanel 2, RecordReview 1,
   use-heard-playhead 1, ScoreSheet 3, SheetMusic 4, shared/ui/score playhead-place 1, label-row 1, Playhead 1,
   SheetLayoutPicker 2, SheetPage 1, shared/lib/pan-zoom 1.
5. **The owner's words:** "fix all".

---

## How to judge each red test

The tests went red while the Player and editor were ported to the canvas in a loop, where tests are neither written nor
run. So for every failing test decide, from the board's code (`design/canvas/`, the area's generator and `kit.py`) and
the area's spec (`design/specs/<area>.md`, The rulings as they stand):

- **The app is right, the test is stale** (a control renamed, moved into ☰ or a band, a setting's shape grown): rewrite
  the test to the app as built, asserting the same behaviour the test was for. Change the shared test helpers
  (`openGear`, `openMore`, `openContext`, `openCategory`, `play`…) once, not each test.
- **The test holds a rule the app broke** (one home per preference, the shape scale, a store's version, a lost
  feature the board still draws): fix the app, not the test.
- **A behaviour the board no longer has:** delete the test, and say which ruling removed it.
Never skip, `.todo`, loosen to `toBeTruthy`, or raise a timeout to get green. A test that fails only under load is made
robust, and you say so. No comments anywhere (CLAUDE.md).

## Setup

- If `node_modules` is missing in your worktree, symlink the main checkout's (`/home/user/piano-trainer/node_modules`).
  Do not run `npm install`.
- Merge `claude/keen-gates-q9bnit` first.
- Read `CLAUDE.md`, `DESIGN.md`, `.claude/skills/owner-way/SKILL.md`, `references/testing.md`, and your area's spec.

## Process

- Write your plan and report skeleton to a file under `design/briefs/` at once, and save after each file.
- One commit per test file (or per shared helper change), its message saying what changed and why, ending with:
  Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
  Claude-Session: https://claude.ai/code/session_01BrtnGzTbiaSkobmdgMNAy5
- Stage by path, never `git add .`. Never `npm run format`: `npx prettier --write <files you touched>`.
- Never `checkout`, `restore`, `stash` or `reset` what you did not create. Do not push.
- Before each commit: `npm run typecheck && npm run lint`. Run only your files: `npx vitest run <file>`; never the full
  suite. A command over 10 seconds runs in the background with a limit of about twice what it needs.
- If you changed app code (not only tests), run both browser passes in `references/testing.md` on the route, with the
  dev server on your port.
- Merge `claude/keen-gates-q9bnit` again before reporting, and resolve conflicts.
- Stop everything you started by PID.

## Report (under 400 words)

Per file: red before, green after; which tests were rewritten, which app fixes made (and why), which deleted (and the
ruling); the commits; anything left red and exactly why.
