# The loop's plan

The loop's state, read from this file and never from a summary. How it runs (asks first, one item a step, commit,
never stop) is the `work-loop` skill; finished items move to `done.md`. The history before 2026-12-17 is in
`piano-data/archive/claude-loop-2026-12-17/`, kept for the record and never read as instructions.

## Now

- Loop: running
- Session: 007f9d20-716a-473a-b531-0cccc3bd356a
- Area: `restructure`
- Item: [restructure-4c + 2b] (agent); then restructure-6, then 5
- Reached: tie fix a9ce2e1e1 pushed; bug work parked; owner asked for restructure focus and progress in percent (one-bar plan set)

## The owner's asks, verbatim (open)

- [ ] (owner, 2026-12-17, second; local session) "now i need you to setup the claude the repo and the inscturctions/ keep in mind that you can read now the pinao data repo but not the archive folder. make sure you refacor the skills marked for refactor. alwyas load hte modern web guidance. these are for refactor adn also refactore them in context with the other skills, and those are autoupdated but ours not: [Pasted text #1] and also make proper skills, proper formating, proper skills. you can read the example data and the research folder that should be read for references, and other reference apps for images and other folders and so on. and you should cleanup hte loop rewrite refactor make proper skill for it so that our loop is a skills. you should check and keep in mind the performance and best pracitces and skills needed. make proper setups, indexes of needed things so that it can be easier to find. and we need a proper sturcture of the design canvas and more performant, proper structure for the actual design and the scripts that are buidling it, the app content, and other bottlenecks should be considered"; the list, sent again: choir-scores, code-review, design-consistency, edge-lines, interface-review, owner-way, redesigning-a-screen, research, seven-questions, shadcn, ui-craft, ux-writing (from `piano-data/archive/.claude/skills/`), then "are allowed to read only those from archive. and use proper skills also for setting up the claude"
- [ ] (owner, 2026-12-17, third; local session) "and cleanup also all the local skils history like the loop or other owner way history and move to archive in the piano data, we need clean start"

- [ ] (owner, 2026-12-17, fourth; local session) "and all the skills that cite me directly improve and refactor and so on, and by owner skills history i make such things like feedback log and other. check across all the skills"
- [ ] (owner, 2026-12-17, fifth; local session) "now start the loop and commit properly", then "no, what i meant is to start the refactoring of the design and other thigns we talked about"

- [ ] (owner, 2026-12-17; cloud session 01BrtnH1, merged in from `main`) "continue with the a8 content to the database"

- [ ] (owner, 2026-12-17, sixth; local session) "disable this risky command lock"

- [ ] (owner, 2026-12-17, seventh; local session) "but why are you fixing buggs", "why arent you reporting your progress in percent as you should", then "finish this adn stop before hte restructure 6"

## Queue (open)

- [ ] [restructure-4c] Canvas tidy after 4b: move the parts the moved boards still use (`SC_SHEETS`, `IV_SET`, `TILES`, `CF_NOTES`, `CIRCLE`, `CP_KEYS`…) out of `practice_pages.py` into their boards' modules, delete the dead `MODEBAR_L`; then fold the editor's 12 patches by letting the editor's body and script take the draft editor's additions (`piano-data/specs/restructure.md`, What stays patched)
- [ ] [restructure-5] Smaller boards: shared style classes instead of inline styles (`piano-data/specs/restructure.md`, Will build 5)
- [ ] [restructure-6] Incremental build and checks by input hash (`piano-data/specs/restructure.md`, Will build 6). Plan (read 2026-12-17): the build is 1 s; the time is in the checks. (1) `checks/regress.py` reads the committed boards with one `git cat-file --batch` instead of 148 `git show`; (2) `checks/dead_replaces.py` (a full instrumented copy and rebuild) runs only when a `.py` changed since its last pass, keyed by a hash of the sources in a git-ignored stamp; (3) `rebuild.sh` skips everything when the hash of every input (`.py`, `data/*.json`, `tokens.json`, `player/base/`) matches the last good run. Measure `rebuild.sh` before and after. Start after the 4c agent reports (it runs these checks)
- [ ] [restructure-2b] Split the canvas kit by role: `kit/base.py` and `kit/core.py` into tokens, icons, frames and parts (`piano-data/specs/restructure.md`, left for part 2)
- [ ] [content] A8 leftovers: the recording to Storage, the order field, default pattern ids. Band styles are done on `main` (b46d17b87); the cloud session on `main` is doing the rest, so this branch leaves them to it and merges `main` in.
- [ ] [import] PROBLEM (ties across voices fixed in the export, 2026-12-17; 4 of 5 still change, plus both choir MIDI files): MIDI imports lose on their MusicXML export: all 5 MIDI files in `hymns/arrangements` come back with changed notes (`npm run corpus -- ../piano-data/example-data/scores/hymns/arrangements`), and 3 leave out meter changes and up to 34 tempo changes (`leaves out {"meters":3,"tempos":15}`). Found 2026-12-17.
