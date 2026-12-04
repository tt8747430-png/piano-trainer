# Player tests to green

1. **The job:** make every failing test under `src/pages/player/` pass, judged as below.
2. **Docs:** `design/specs/player.md` (and any `design/specs/player-*.md`); board generators `design/canvas/` for
   PlayerApp and PlayerDesk.
3. **Boundaries:** another agent fixes `src/pages/score-editor/**`, `src/widgets/score-sheet/**`,
   `src/widgets/sheet-music/**`, `src/shared/ui/score/**`. The lead fixes everything else (settings store, router,
   web-audio, shapes, settings-homes). Stay inside `src/pages/player/**` and the player widgets it needs
   (`src/widgets/practice-player`, `player-setup`, `score-band`); a shared helper in `src/app/testing/` may change only
   if the change keeps every other caller's meaning.
4. **Failing now (count):** PlayerPage 39, PlayerActs 13, PlayerViews 8, PlayerPrint 7, PlayerBarAndFoot 6,
   PlayerSections 4, PlayerShortcuts 3, PlayerSettingsPages 2. Run `npx vitest run src/pages/player` to see them.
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
