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

## Queue (open)

- [ ] [branches] Merge the other four branches into cleanup_branch, then delete them, leaving only main and cleanup_branch (owner, tenth ask)
- [ ] [branches] Watch the main session until its work is finished, then merge cleanup_branch into main (owner, tenth ask)
- [ ] [branches] Make `develop` from the newest main commit; work continues there (owner, tenth ask)
- [ ] [import] MIDI meter changes (2026-12-17): the MIDI import times every bar on the first meter's beat, so a change between simple and compound time (bog-est-lyubov: a 3/8 pickup into 3/4), a meter the app lacks (21/16 in sprosi-samaryanku; 7/2 in v-minutu-zhizni) or a 10/8 bar is left out. Build: each bar on its own beat, as `musicxml/read.ts` does (`quarterIn`), through `takeOf`'s quantising; a short first bar is a pickup
