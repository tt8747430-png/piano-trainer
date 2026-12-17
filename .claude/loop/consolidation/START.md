# Start prompt: research, left-behind review, consolidation plan, task list

Paste everything below the line into a new Claude Code session opened in
`/Users/kristianbraila/projectsGIT/Personal/piano-trainer`.

---

You are starting a research-and-planning job for Piano Trainer. This is research and writing only: change no app
code, run no database writes and touch no migration until I approve the task list. Commit only the files this job
writes, staged by path, with no Co-Authored-By trailer and no model ID.

## Before anything

1. Load the `piano-way` skill and read `CLAUDE.md` (the map of both repos). Load the `research` skill.
2. Read `.claude/loop/plan.md` (open asks and queue) and grep `.claude/loop/done.md` when you need to know whether
   something was done. Do not read done.md whole.
3. Report progress in percent on the checklist the whole time: `plan_steps` with the steps below before you start,
   `report_progress` as each step moves, 100 when it ends. When I ask what you are doing, answer with the step, its
   percent and the whole job's percent.

## Permissions for this job

- You may read `../piano-data/archive/` **read-only** for this job (normally it is off limits). Change nothing in
  it.
- Do not read commit messages or the old history in `archive/piano-trainer-git/` as a source of my words.
- Cloud session transcripts: read them only when a recorded ask is unclear or incomplete, with the
  `mcp__claude-code-remote__list_events` tool. Known IDs: `session_01BrtnH1MabVU7gxciekU87u` (main, 12-16 to
  12-17), `session_01BrtnH1zfn4BTmwtAjPj3of` (the cor/choir branch), `session_01BrtnH1AQPrQ87hPQ7w6WGF` (12-15).
  There are other pinned sessions (Feature, Design, Review, REA) whose IDs are unknown: list them as unread and ask
  me for the IDs if you need them.

## Part 1: competitor and engine research

Mainly **Dorico, Sibelius and MuseScore 4**; also other editors and music apps whose content could enrich ours
(Flat, Soundslice, Finale's model as MusicXML's ancestor, Chordify, Hooktheory, iReal Pro, and others you judge
relevant). Start from what we already have: `../piano-data/example-data/research/` (`dorico/`, `sibelius/`, `flat/`
and the rest, plus `README.md` and `_shared/`), then the rest of `../piano-data/example-data/` (`INDEX.md`,
`reference-apps/`, `books/`, `method-books/`, `courses/`, `scores/`, `transcriptions/`, `web-references/`). Go to
the web only where those fall short; cite every web source.

Compare each with our app on:

- **Data models**: how they represent a score, notes, chords, voices, staves, players, layouts (parts, condensing),
  playback and expression, and how ours differs. Ours: `src/entities/piece/model/` (`types.ts`, `piece-schema.ts`,
  `music.ts`, `draft.ts`), `src/shared/lib/notation/`, `src/shared/lib/arrangement/`, `src/shared/lib/music/`, the
  MusicXML and MuseScore readers in `src/shared/lib/musicxml/`, and the content kinds in `src/app/content/`.
- **Chord and key detection from MIDI**: from live playing on a MIDI keyboard (the chord finder and every other
  place the app listens to played notes) and from MIDI files (the importer, `src/features/files/model/song-of-midi.ts`).
  How Dorico, Sibelius, MuseScore and the libraries (music21, and others) name chords, inversions, spelling and keys;
  what our engines do today (find them with `rg`) and what they lack. Microphone (audio) detection: one short
  section only, ranked low.
- **Content and chords**: chord types, symbols and spellings, voicings, scales, chord libraries, progressions,
  lessons, exercises and any other content they offer that we lack, and the data-model changes each would need.
  Take everything we can use: facts, chord and scale data, public-domain music, openly licensed material, and
  lesson ideas rewritten in our own words. Never copy copyrighted text, songs or lessons word for word; mark each
  item with its source and whether it is usable as is, usable rewritten, or inspiration only.

Use up to three research agents in parallel (notation data models; MIDI chord and key engines; content), each
briefed per `piano-way` › agent-brief, while you do Part 2 yourself.

## Part 2: what was left behind

Find everything I asked for or decided that was left out, ignored or dropped, including what you think I removed on
purpose or our spec rejected. Sources, in this order:

1. The archived loops: `../piano-data/archive/claude-loop/` (README, hooks, loop) and
   `../piano-data/archive/claude-loop-2026-12-17/` (`plan.md`, `done.md`, `session-context.md`, `canvas-CHANGES.md`).
2. The owner skills' feedback and my recorded words: `../piano-data/archive/.claude/skills/owner-way/references/feedback-log.md`,
   `../piano-data/archive/.claude/skills/choir-scores/references/owner-words.md`, and every other file under
   `../piano-data/archive/.claude/skills/` that records what I said or ruled.
3. `../piano-data/archive/prompts/` and the archived specs in `../piano-data/archive/specs/` (especially
   `consolidation.md`, `inventory.md`, `kit.md`, `learn.md`, the `practice-*` and `player-*` specs), plus
   `../piano-data/archive/{CLAUDE,DESIGN,PRODUCT,RULES,README}.md`.
4. The current `.claude/loop/plan.md` and `done.md`, `../piano-data/specs/`, and the app's code to check each item.

For every item: what it is, where you found it (file and line), and a verdict of **forgotten**, **removed on
purpose** or **rejected by the spec**, with your reasoning and the evidence (a later message, a spec ruling, the code
as it stands). Check the code and `git log -S` before calling anything missing.

**Coverage**: I assume you read everything I wrote. For each source, say whether you read it **whole**, **in part**
(and exactly what you skipped and why) or **not at all**. Never present a partial read as complete.

## Part 3: the revised consolidation plan

Start from `../piano-data/archive/specs/consolidation.md` and the `[consolidation-left]` item in
`.claude/loop/plan.md` (about 45% done when measured 2026-12-17). Keep its A/B/C/D areas (A content and models, B
features over the models, C the kit, D design tokens) and add or restructure areas where the findings need it (for
example the score data model, analysis engines, chord and content libraries). Go component by component and cover
all content, all data models and every other area to improve or refactor. Mark every entry **NEW** or **CHANGED**
against the old plan, or unchanged. Known state to carry: A8 is done (all content in the database except the
category lists); the `group` kind is set aside on my word; built-in pieces can hold players, groups and layouts
(`piece-schema.ts`).

## Part 4: the prioritized task list

From the revised plan, a prioritized list for you to work on. Each task: a short description, why it has that
priority, the components it touches, and its dependencies. Known open items to place: the full Dorico choir song
("O, noapte preasfințită (SATB)" with S/A/T/B players, a two-staff condensed and a four-staff layout, published as a
built-in piece); "Дремлют в поле пастухи" as one song with two versions (waits for me to resend its two PDFs);
which "O noapte" I meant (waits for me).

## Where everything goes

All output goes in one folder: `.claude/loop/consolidation/`, with:

- `INDEX.md`: what each file is, where to start, and how the loop takes tasks from `tasks.md`;
- `competitors.md`: Part 1;
- `left-behind.md`: Part 2, with the coverage tables;
- `plan.md`: Part 3;
- `tasks.md`: Part 4.

Research facts the plan needs go into this folder too; add a pointer from `.claude/loop/plan.md` to `INDEX.md`. In
every file, keep **facts found** (with their source) apart from **your suggestions**, and flag anything you could
not verify instead of guessing.

## Done means

All five files written, committed and pushed to `develop`, with a short report to me listing the files, the coverage
gaps, and the decisions that are mine. Then stop and wait for my approval of `tasks.md` before building anything.
