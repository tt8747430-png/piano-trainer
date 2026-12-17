# The loop's done items and answered asks

Moved from `.claude/loop/plan.md` when ticked; searched with `grep`, never read whole. Before 2026-12-17:
`piano-data/archive/claude-loop-2026-12-17/done.md`.

## Done

- [x] [restructure-5] Smaller boards: shared style classes instead of inline styles (`piano-data/specs/restructure.md`, Will build 5)
- [x] [restructure-6] Incremental build and checks by input hash (`piano-data/specs/restructure.md`, Will build 6). Plan (read 2026-12-17): the build is 1 s; the time is in the checks. (1) `checks/regress.py` reads the committed boards with one `git cat-file --batch` instead of 148 `git show`; (2) `checks/dead_replaces.py` (a full instrumented copy and rebuild) runs only when a `.py` changed since its last pass, keyed by a hash of the sources in a git-ignored stamp; (3) `rebuild.sh` skips everything when the hash of every input (`.py`, `data/*.json`, `tokens.json`, `player/base/`) matches the last good run. Measure `rebuild.sh` before and after. Start after the 4c agent reports (it runs these checks)
- [x] [restructure-2b] Split the canvas kit by role: `kit/base.py` and `kit/core.py` into tokens, icons, frames and parts (`piano-data/specs/restructure.md`, left for part 2)
- [x] [restructure-4c] Canvas tidy after 4b: move the parts the moved boards still use (`SC_SHEETS`, `IV_SET`, `TILES`, `CF_NOTES`, `CIRCLE`, `CP_KEYS`…) out of `practice_pages.py` into their boards' modules, delete the dead `MODEBAR_L`; then fold the editor's 12 patches by letting the editor's body and script take the draft editor's additions (`piano-data/specs/restructure.md`, What stays patched)
- [x] [canvas] (handed to the restructure-4b agent) PROBLEM: on Pattern and Exercise the back button's tooltip says "Back to Practice" while it goes to Accompaniment or Finger technique (`TOP(tip=…)`). Found 2026-12-17.
- [x] [restructure-4b] Drop the nine wasted first writes (Scales, Intervals, Progression, Exercise, Metronome, Tuner, ChordFinder, CircleOfFifths in `practice_pages.py`; Settings in `places.py`) and their page bodies, then fold the 35 version patches they leave (`piano-data/specs/restructure.md`, part 4's next step)
- [x] [restructure-7b] `npm run content -- pull` also writes the canvas's `piano-data/design/canvas/data/*.json` (accompaniment, exercises, progressions) from the snapshot, in place of today's frozen copies (`piano-data/specs/restructure.md`, part 7's open end)
- [x] [setup] PROBLEM: `.claude/hooks/agent-report.mjs` writes its record into the agent's working folder (an untracked `piano-data/.claude/loop/agents/`), not piano-trainer's `.claude/loop/agents/`. Found 2026-12-17.
- [x] [restructure-4] Fold the 590 output patches into the kit (`piano-data/specs/restructure.md`, Will build 4)
- [x] [import] PROBLEM: `npm run corpus -- piano-data/example-data/scores/hymns/choir/isus-iubit` throws `RangeError: No value writes 40320–40362 in 4/4` (shared/lib/notation/notate.ts:357) for isus-iubit-cand-vei-veni-piano (.mscz and .mxl); an import must never throw or drop notes. Found 2026-12-17.
- [x] [restructure-7] One content script server (the content itself is out of the bundle on `main`: A8) (`piano-data/specs/restructure.md`, Will build 7)
- [x] [restructure-8] Locales loaded per route (`piano-data/specs/restructure.md`, Will build 8)
- [x] [restructure-3] No build input from build output (calm_kit.py reads Main/Laptop.dc.html) (`piano-data/specs/restructure.md`, Will build 3)
- [x] [restructure-2] The canvas as a Python package with imports, not exec (`piano-data/specs/restructure.md`, Will build 2)
- [x] [restructure-1] Tokens in one place: tokens.json feeding src/styles and the canvas kit (`piano-data/specs/restructure.md`, Will build 1)
- [x] [setup] Finish the Claude setup: `CLAUDE.md`, settings, `.claude/SKILLS.md`, the design-review, piano-ui, ux-writing and canvas-design skills checked and committed.
