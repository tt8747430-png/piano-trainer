# Brief: one Chords spec

**The job:** fold `.scratch/r42/plan/chords.md` and `.scratch/r42/plan/chords-research.md` into
`design/specs/practice-chords.md`, so Chords has one spec; delete the `.scratch/r42/` files.

**Boundaries:** another agent is folding `.scratch/r61`, `.scratch/r63` and `.scratch/r67` into other files in
`design/specs/`; touch no file in `design/specs/` but `practice-chords.md`. In the feedback log, change only the line
that cites `.scratch/r42/plan/chords.md` (it becomes `design/specs/practice-chords.md`). Also update the citations in
`design/canvas/chords.py` (the `chords-research.md` comment near line 861) and anywhere else `git grep` finds.

**Shape of the result** (`redesigning-a-screen` step 4): the title and the one-paragraph "Premium" statement; then
**The rulings as they stand**, one bullet each, the owner's words quoted, the decision, its references, grouped by
topic with `###` sub-heads if it helps the reader (both specs' rulings merged into this one list, ordered so related
rulings sit together, contradictions resolved by rule 4); then the sections that are still live reference or plan
material (Today, Will build, the port tables, the research's findings that no ruling has yet taken up), each kept
verbatim; no History section (rule 3c). The research file's "Settled with the owner…", "Hand models", "How chord
tools choose…", etc. are kept as a `## Research` section unless a kept ruling already says the same thing (rule 3a).

**Check also:** the feedback log's Chords section (find "Chords" headings in
`.claude/skills/owner-way/references/feedback-log.md`): a ruling there that contradicts the merged spec goes in your
report (do not edit the log beyond the one citation).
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
