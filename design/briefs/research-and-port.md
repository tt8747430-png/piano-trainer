# Brief: the r61 research, the r63 takeaways and the r67 port plan

**The job:** fold what is still live in `.scratch/r61/plan/` (`research-editor.md`, `research-player-songs.md`,
`research-theory.md`, `editor-voice-2.md`), `.scratch/r63/plan/research-takeaways.md` and
`.scratch/r67/plan/port.md` into the area specs in `design/specs/`, and delete those files.

**Boundaries:** another agent owns `design/specs/practice-chords.md` (Chords). Do not edit it: list every item that
belongs there (chord detection, chord vocabulary and spelling, anything Chords-only) in your report, verbatim, with
its source file:line, and I will add it. Every other file in `design/specs/` is yours to edit for this job.

**How to decide, item by item** (each source bullet or section is an item):
- `port.md` is a plan whose items are feedback-log rulings ("every feedback-log ruling added since the last app port
  (`c261c6ee`, 2026-11-17)"). For each item, find its text in `.claude/skills/owner-way/references/feedback-log.md`
  (rule 3a when the log holds it). An item the log does not hold is a ruling: it goes into its area's spec under "The
  rulings as they stand". Whether it is ported does not matter for the fold (the specs and the log hold rulings, not
  port status).
- The r61 research files are findings with a status. A finding that became a ruling (in the feedback log or a spec)
  is rule 3a. A finding built in `src/` with no ruling recorded is folded as a ruling into its area's spec (say
  "(built, <commit>)" after it, as `research-takeaways.md` does). A finding not built and not ruled on goes into the
  area spec under `## Open from research`, verbatim with its source citation (file and §). A "Rejected" or "decided
  against" item goes into the area spec under `## Decided against`, verbatim, so it is not proposed again.
- `editor-voice-2.md` is the spec of the editor's F8 (Voice 2) and F9 (cross-staff notes): check `src/` and the log
  for whether they were built; its rulings go into `design/specs/score-editor.md`; its plan lines follow rule 3d.
- `research-takeaways.md` (r63): the streak, rest days, Last 7 days and badges rulings go to
  `design/specs/profile.md`; the Pauses ruling to the Player's spec (`design/specs/player-runs.md` if it is about
  Played through and Wait mode, else `player-pace-and-settings.md`); its "Decided against" list to the spec of the
  area each item is about, under `## Decided against`.
- Area specs, for choosing the target: `learn.md`, `songs-library.md`, `song-page.md`, `score-editor.md`,
  `player-pace-and-settings.md`, `player-runs.md`, `player-score.md`, `player-editor-port.md`, `profile.md`,
  `settings.md`, `settings-index.md`, `admin-and-roles.md`, `bars.md`, `undo-and-loss.md`, `practice-*.md`. An item
  that spans the app and fits none goes to `bars.md` only if it is about bars; otherwise list it in your report.
- Data the research says to import (r61 §2 "Data to import"): fold into the spec of the area that would use it, under
  `## Open from research`, unless `src/` already holds the data (rule 3d, cite the file).

Remove each `.scratch/rNN` folder once its files are folded; fix every reference to them.
## Common to both briefs

**Setup.** You are in a git worktree of `tt8747430-png/piano-trainer`. First merge the session branch:
`git fetch origin claude/keen-gates-q9bnit && git merge --no-edit FETCH_HEAD`. Read `CLAUDE.md` and
`.claude/skills/owner-way/SKILL.md` (in full), and in `.claude/skills/owner-way/references/` read `practices.md`.

**Background.** The owner wants no "round" folders: the canvas now lives in `design/canvas/`, the area specs in
`design/specs/` (one spec per area, the single source of truth for that area's rulings, with the feedback log
`.claude/skills/owner-way/references/feedback-log.md`). The old round folders still in `.scratch/` are being folded
into `design/specs/` and deleted. The owner's words: "i dont want these rounds, the canvas artifact should be outside
of the rounds and only one source of truth and also fold or remove all the unneded thigns", then "but if you fold or
merge, then do it faithfully and precisely, not from the summary or memory".

**What faithful means here (the hard rule).**
1. Work only from the files' actual text. Read every source file in full before writing.
2. A line you keep is copied verbatim. The only edits allowed inside a kept line: a path fixed to the new layout
   (`.scratch/r39/canvas` → `design/canvas`, `.scratch/r39/plan/x.md` → `design/specs/x.md`, an old round spec →
   the spec it was folded into), and a "Replaces …" note naming what a later ruling replaced.
3. A line you drop is one of: (a) an exact or near-exact duplicate of text kept elsewhere (name the file and line);
   (b) a ruling replaced by a later ruling (quote the later one's date or canvas version and file:line); (c) history
   of a design that a kept ruling withdrew or replaced (the spec rule in
   `.claude/skills/redesigning-a-screen/SKILL.md` step 4: "No history below it: when a later ruling replaces a line,
   the old line is deleted in the same edit (git keeps it)"); (d) a status/plan line for work that is verifiably done
   (cite the commit or the `src/` file that does it).
   Anything that fits none of these is kept.
4. Where two rulings contradict, the later one wins by date or canvas version; if you cannot date them, keep both and
   list the pair in your report as a question for the owner. Never invent a ruling and never paraphrase one.
5. Prove it: write a small script that, for every non-blank line of every source file, finds it (after the allowed
   path edits) in the output files, or finds it in your drop list with its reason class (a–d). Put the drop list in
   `design/briefs/<your brief name>-drops.md` (one line per dropped source line or block: source file:line range,
   reason class, evidence). The script's summary (kept n, dropped n, unaccounted 0) goes in your report. Unaccounted
   must be 0.

**Rules.** Docs only: no change under `src/`. Do not edit `CLAUDE.md`. Stage by path, never `git add .`. One commit
per source spec folded, message saying what went where and why, ending with exactly these two lines:

    Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
    Claude-Session: https://claude.ai/code/session_01BrtnGzTbiaSkobmdgMNAy5

Do not push. Merge the session branch again before reporting. No tests, typecheck or build are needed (no code
changes). Never `checkout`, `restore`, `stash` or `reset` what you did not create. Fix every reference to a file you
delete or rename (`git grep -n '<old path>'`, outside `piano-data/`).

**Report (under 500 words):** what went where, the commits, the script's summary, every contradiction you resolved
(both sides, file:line, which won and why), and every open question.
