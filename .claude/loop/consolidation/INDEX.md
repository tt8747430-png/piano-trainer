# Consolidation: research, review, plan and tasks (2026-12-17/18)

Written by one research-and-planning job ([START.md](START.md) is its brief). Nothing in the app, the database or
the migrations was changed by it; the database was only read.

## Start here

1. [tasks.md](tasks.md): the task list (T1–T35), rewritten after the grilling of 2026-12-18. **Nothing is built until the
   owner says go.**
2. [plan.md](plan.md): the revised consolidation plan, area by area (A–D as before; E the score data model, F
   analysis engines, G libraries, H housekeeping are new), with today's measured state of each part.
3. [left-behind.md](left-behind.md): what the owner asked for or ruled that was left out, with a verdict and evidence
   for each, and the coverage of every source read.
4. [competitors.md](competitors.md): the Part 1 summary (Dorico, Sibelius, MuseScore 4 and the rest).

## The files

| File                                   | What it is                                                                                                                                                           |
| -------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `START.md`                             | The job's brief, as pasted by the owner                                                                                                                              |
| `competitors.md`                       | Part 1: data models, chord and key engines, content; facts with sources, then suggestions                                                                            |
| `research/data-models.md`              | Part 1a in full: 13 topics compared, 12 ranked model changes, coverage                                                                                               |
| `research/chord-key-engines.md`        | Part 1b in full: our engines with probes, Dorico/Sibelius/MuseScore/music21/tonal, 15 ranked changes, microphone, coverage                                           |
| `research/content.md`                  | Part 1c in full: what we have, what others offer, licences, 17 ranked additions, coverage                                                                            |
| `research/old-app-shots.md`            | The owner's "Piano Trainer" screenshot folder: mostly the theory-book reference app (content ideas only), 18 shots of our app in November; read its correction first |
| `research/music-data-in-typescript.md` | The music tables still written in TypeScript, and the ready data files in piano-data                                                                                 |
| `research/content-in-code.md`          | Other content in code; how interval, spelling and chord naming work; the target home of each item                                                                    |
| `research/vocabulary-and-editing.md`   | How music apps store vocabularies; inline editors; our Markdown pipeline's limits and bugs                                                                           |
| `research/editors.md`                  | Editors compared (CodeMirror, Tiptap, tldraw, Lexical, BlockNote, Plate…)                                                                                            |
| `research/editor-tiptap-ribbon.md`     | Tiptap's templates and what is paid; a ribbon editor design for lessons                                                                                              |
| `research/pages-and-placement.md`      | Pages, worksheets, sections and free placement in Dorico, Sibelius, MuseScore                                                                                        |
| `research/engraver.md`                 | What Verovio is, its size, and what an own engraver would take                                                                                                       |
| `left-behind.md`                       | Part 2: forgotten (F1–F18), removed on purpose (P1–P8), rejected by the spec (R1–R6), found done; coverage table                                                     |
| `plan.md`                              | Part 3: the revised plan, NEW and CHANGED marked against `piano-data/archive/specs/consolidation.md`                                                                 |
| `tasks.md`                             | Part 4: tasks T1–T32 in priority bands P0–P7, each with why, components and dependencies; the owner's decisions                                                      |

In every file, **Facts found** (with a source) stand apart from **Suggestions**; what could not be verified says so.

## How the loop takes tasks from `tasks.md`

- Once the owner says go, the loop (`work-loop`) copies the next task from `tasks.md` into
  `.claude/loop/plan.md`'s queue as `[consolidation-T<n>] <title>` and works it as any queue item: research, the
  area's spec in `piano-data/specs/`, the canvas first where it changes what is seen, build, check, commit.
- Order: top to bottom. A task whose prerequisite task is open waits for it.
- When a task is committed, its row in `tasks.md` gets `done <commit>` in its first cell, and the plan's queue item
  moves to `done.md`.
- New owner asks still go into `.claude/loop/plan.md` first, verbatim, and win over this list's order.
- The plan's `[consolidation-left]` item points here; this folder replaces it.
