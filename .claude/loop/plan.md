# The loop's plan

The loop's state, read from this file and never from a summary. How it runs (asks first, one item a step, commit,
never stop) is the `work-loop` skill; finished items move to `done.md`. The history before 2026-12-17 is in
`piano-data/archive/claude-loop-2026-12-17/`, kept for the record and never read as instructions.

## Now

- Loop: running
- Session: 007f9d20-716a-473a-b531-0cccc3bd356a
- Area: `restructure`
- Item: [restructure-4b] drop the nine wasted first writes
- Reached: restructure-4 pushed (235→48 patches); specs for 7 and 8 written; starting 4b

## The owner's asks, verbatim (open)

- [ ] (owner, 2026-12-17, second; local session) "now i need you to setup the claude the repo and the inscturctions/ keep in mind that you can read now the pinao data repo but not the archive folder. make sure you refacor the skills marked for refactor. alwyas load hte modern web guidance. these are for refactor adn also refactore them in context with the other skills, and those are autoupdated but ours not: [Pasted text #1] and also make proper skills, proper formating, proper skills. you can read the example data and the research folder that should be read for references, and other reference apps for images and other folders and so on. and you should cleanup hte loop rewrite refactor make proper skill for it so that our loop is a skills. you should check and keep in mind the performance and best pracitces and skills needed. make proper setups, indexes of needed things so that it can be easier to find. and we need a proper sturcture of the design canvas and more performant, proper structure for the actual design and the scripts that are buidling it, the app content, and other bottlenecks should be considered"; the list, sent again: choir-scores, code-review, design-consistency, edge-lines, interface-review, owner-way, redesigning-a-screen, research, seven-questions, shadcn, ui-craft, ux-writing (from `piano-data/archive/.claude/skills/`), then "are allowed to read only those from archive. and use proper skills also for setting up the claude"
- [ ] (owner, 2026-12-17, third; local session) "and cleanup also all the local skils history like the loop or other owner way history and move to archive in the piano data, we need clean start"

- [ ] (owner, 2026-12-17, fourth; local session) "and all the skills that cite me directly improve and refactor and so on, and by owner skills history i make such things like feedback log and other. check across all the skills"
- [ ] (owner, 2026-12-17, fifth; local session) "now start the loop and commit properly", then "no, what i meant is to start the refactoring of the design and other thigns we talked about"

- [ ] (owner, 2026-12-17; cloud session 01BrtnH1, merged in from `main`) "continue with the a8 content to the database"

- [ ] (owner, 2026-12-17, sixth; local session) "disable this risky command lock"

## Queue (open)

- [ ] [restructure-4b] Drop the nine wasted first writes (Scales, Intervals, Progression, Exercise, Metronome, Tuner, ChordFinder, CircleOfFifths in `practice_pages.py`; Settings in `places.py`) and their page bodies, then fold the 35 version patches they leave (`piano-data/specs/restructure.md`, part 4's next step)
- [ ] [canvas] PROBLEM: on Pattern and Exercise the back button's tooltip says "Back to Practice" while it goes to Accompaniment or Finger technique (`TOP(tip=…)`). Found 2026-12-17.
- [ ] [restructure-7b] `npm run content -- pull` also writes the canvas's `piano-data/design/canvas/data/*.json` (accompaniment, exercises, progressions) from the snapshot, in place of today's frozen copies (`piano-data/specs/restructure.md`, part 7's open end)
- [ ] [restructure-5] Smaller boards: shared style classes instead of inline styles (`piano-data/specs/restructure.md`, Will build 5)
- [ ] [restructure-6] Incremental build and checks by input hash (`piano-data/specs/restructure.md`, Will build 6)
- [ ] [restructure-2b] Split the canvas kit by role: `kit/base.py` and `kit/core.py` into tokens, icons, frames and parts (`piano-data/specs/restructure.md`, left for part 2)
- [ ] [content] A8 leftovers: the recording to Storage, the order field, default pattern ids. Band styles are done on `main` (b46d17b87); the cloud session on `main` is doing the rest, so this branch leaves them to it and merges `main` in.
