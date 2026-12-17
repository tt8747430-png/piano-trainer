# The loop's plan

The loop's state, read from this file and never from a summary. How it runs (asks first, one item a step, commit,
never stop) is the `work-loop` skill; finished items move to `done.md`. The history before 2026-12-17 is in
`piano-data/archive/claude-loop-2026-12-17/`, kept for the record and never read as instructions.

## Now

- Loop: running
- Session: 007f9d20-716a-473a-b531-0cccc3bd356a
- Area: `import`
- Item: [import] MIDI export problem
- Reached: owner's tenth ask queued: MIDI fix, then branches cleanup, merge to main, develop

## The owner's asks, verbatim (open)

- [ ] (owner, 2026-12-17, second; local session) "now i need you to setup the claude the repo and the inscturctions/ keep in mind that you can read now the pinao data repo but not the archive folder. make sure you refacor the skills marked for refactor. alwyas load hte modern web guidance. these are for refactor adn also refactore them in context with the other skills, and those are autoupdated but ours not: [Pasted text #1] and also make proper skills, proper formating, proper skills. you can read the example data and the research folder that should be read for references, and other reference apps for images and other folders and so on. and you should cleanup hte loop rewrite refactor make proper skill for it so that our loop is a skills. you should check and keep in mind the performance and best pracitces and skills needed. make proper setups, indexes of needed things so that it can be easier to find. and we need a proper sturcture of the design canvas and more performant, proper structure for the actual design and the scripts that are buidling it, the app content, and other bottlenecks should be considered"; the list, sent again: choir-scores, code-review, design-consistency, edge-lines, interface-review, owner-way, redesigning-a-screen, research, seven-questions, shadcn, ui-craft, ux-writing (from `piano-data/archive/.claude/skills/`), then "are allowed to read only those from archive. and use proper skills also for setting up the claude"
- [ ] (owner, 2026-12-17, third; local session) "and cleanup also all the local skils history like the loop or other owner way history and move to archive in the piano data, we need clean start"

- [ ] (owner, 2026-12-17, fourth; local session) "and all the skills that cite me directly improve and refactor and so on, and by owner skills history i make such things like feedback log and other. check across all the skills"
- [ ] (owner, 2026-12-17, fifth; local session) "now start the loop and commit properly", then "no, what i meant is to start the refactoring of the design and other thigns we talked about"

- [ ] (owner, 2026-12-17, sixth; local session) "disable this risky command lock"

- [ ] (owner, 2026-12-17, seventh; local session) "but why are you fixing buggs", "why arent you reporting your progress in percent as you should", then "finish this adn stop before hte restructure 6"

- [ ] (owner, 2026-12-17, eighth; local session) "continu eand start hte loop"

- [x] (owner, 2026-12-17, ninth; local session) "reveert my changes to revert" (example-data and backups restored from git), then "put hte backup in teh archive as it needs" (piano-data: backups/database/* moved to archive/backups/database/)

- [ ] (owner, 2026-12-17, tenth; local session) "fix the problem, and then we need to cleanup the otehr four branches so that we have only these two main and this cleanup branch. and after you clean up all hte branches and merge them into this branch, you neeed to check the what the other session is doingn on the main adn its progress and when it finihsed to merge this branch into the main and after that make a new branch called develop from the newes main commit and and the work would continue from this branch"

- [ ] (owner, 2026-12-17, eleventh; local session) on the two old-history branches (keen-gates, piano-trainer-cor): "Port the WIP, then delete" (bundle them into the archive, rebuild the unfinished song-versions change on cleanup_branch, delete all four extra branches)

- [ ] (owner, 2026-12-17; cloud session 01BrtnH1) "PROGRESSION_STYLES, STYLE_FAMILIES but what if i add new progression styles or new shelf groups?" then "continue" (answering: add the group kind after the figures?) After the figures: a `group` kind (id, of, name en/ru, order, shelf) for progression styles, style families, exercise shelves and groups, and figure groups; adding one is a row, not code.

- [ ] (owner, 2026-12-17; cloud session 01BrtnH1) "finish this and records what you still left into the loop plan and check that the restsructrue doesnt have anything left from our session"

## Queue (open)

- [ ] [consolidation-left] What the consolidation plan (piano-data/archive/specs/consolidation.md, archived by the restructure) still leaves, measured 2026-12-17 (cloud session 01BrtnH1), about 45% done overall:
  - A8: the figures as a `figure` kind (done 2026-12-17, 72 rows); then the `group` kind (progression styles, style families, exercise shelves and groups, figure groups), so a new style or shelf is a row, not code.
  - A6: lessons and courses as Markdown sources with a catalog per language (gettext .po style, the owner's 2026-12-16 twenty-first ask), Markdoc prose in text fields and `document` (B2).
  - C (kit): C3 `Sheet`, `confirm()` and `Menu` (measured, not built); then `Button` and `Field`; then the rest.
  - A1: progressions and chord sheets into `PieceMusic`; the compact notation only for input; then `score-view`, `player`, `edit-score`, `playback` (B2, B3).
  - A2: one model each for built-in and own, `own-lessons` folded in; then the item and edit routes (B1).
  - A3, A5: `Collection` and `ItemRef`; then `collection`, `manage-items`, `share`.
  - D leftovers that change what is seen (through the canvas): the four radii, three elevation levels, the off-scale sizes, the `leading-[…]` values, the hairline colour, breakpoints and icon sizes, local z values, the lint rule.
  - The archived spec's Order step 3 still names the recording, band styles and order lists as left; all three are done (done.md).
  - The restructure (cleanup_branch) waits for this session to finish before it merges into main and makes `develop`; this session's branch claude/brave-brahmagupta-3wiu54 is fully in main and may be deleted.
- [ ] [branches] Merge the other four branches into cleanup_branch, then delete them, leaving only main and cleanup_branch (owner, tenth ask)
- [ ] [branches] Watch the main session until its work is finished, then merge cleanup_branch into main (owner, tenth ask)
- [ ] [branches] Make `develop` from the newest main commit; work continues there (owner, tenth ask)
- [ ] [import] MIDI meter changes (2026-12-17): the MIDI import times every bar on the first meter's beat, so a change between simple and compound time (bog-est-lyubov: a 3/8 pickup into 3/4), a meter the app lacks (21/16 in sprosi-samaryanku; 7/2 in v-minutu-zhizni) or a 10/8 bar is left out. Build: each bar on its own beat, as `musicxml/read.ts` does (`quarterIn`), through `takeOf`'s quantising; a short first bar is a pickup
