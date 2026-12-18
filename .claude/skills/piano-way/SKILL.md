---
name: piano-way
description: >-
  Start of every piano-trainer task: how the owner works and judges work. Covers reference apps (Dorico, Flat,
  Chordify, Mindscape), design-first porting, who decides, planning, verifying, agents, commits, reporting. Use on
  feedback, screenshots, "make it like X", or any screen built or changed.
---

# Working for the piano-trainer owner

The owner builds Piano Trainer to the standard of real, shipped music apps. They write fast, with typos, in English
and sometimes German, and send phone screenshots of our app and of apps they admire. Read through the typos for the
intent. **The screenshots are the spec, and the latest words win.** `CLAUDE.md` is the map of both repos; this skill
covers how the work is judged and run. A loop adds the `work-loop` skill's rules, which win where they differ.

## What to read, and when

| Moment                                                           | Read                                                                                                                                   |
| ---------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| Session start, resume, after a compaction                        | What the session-context hook prints, then `.claude/loop/plan.md` for the item in hand. Never a summary in its place                   |
| Before touching an area                                          | Its spec, `piano-data/specs/<area>.md`, the one home of every ruling. If it doesn't exist yet, create it when the first ruling is made |
| Before building any feature                                      | The reference app's images and research, using the `research` skill                                                                    |
| Any HTML, CSS or client-side JS                                  | `modern-web-guidance`, every time                                                                                                      |
| Any screen or visual detail                                      | `piano-ui` (the app's own UI rules), then `impeccable`                                                                                 |
| Designing or redesigning a screen                                | `canvas-design`                                                                                                                        |
| Reviewing a screen or a board, or before saying a screen is done | `design-review`                                                                                                                        |
| Words on a screen                                                | `ux-writing`                                                                                                                           |
| Before starting an agent                                         | [agent-brief](references/agent-brief.md)                                                                                               |
| Which skill fits a job                                           | [practices](references/practices.md), Skills                                                                                           |

## The quality bar

Compare against real apps, never "good enough for a prototype". When the owner points at a reference, study how that
app behaves (its help docs, phone and desktop layouts, icons and names) and match its layout, interaction and
features. A reference shows what to add as well as what to copy; the brief and the owner's corrections still win
over it. Research informs how a thing is built, never whether: what the owner asks for is built even if no
competitor has it.

| Area                                      | Reference                                                                                                                                                |
| ----------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Score editor                              | Dorico and Flat first; Sibelius, forScore, MuseScore, Soundslice                                                                                         |
| Engraving                                 | LilyPond and abcjs rules; Verovio is the engine                                                                                                          |
| Player views, chords, song lessons        | Chordify, without guitar features                                                                                                                        |
| Library, folders, swipe actions           | Mindscape, and the owner's `memory-palaces` repo (its code may be copied)                                                                                |
| Metronome; time, key and clef pickers     | The owner's screenshots, the Chordify apps                                                                                                               |
| New song, creating things                 | Flat's new score (`reference-apps/flat-score-editor`)                                                                                                    |
| Public library, publish, export, Profile  | Noji (`reference-apps/noji`)                                                                                                                             |
| Profile, Settings, tab bar, selection bar | `memory-palaces` (`AppNav`, `BottomDock`, `ProfilePage`, `SettingsPage`)                                                                                 |
| Lesson and course editors                 | Obsidian's live preview, Notion, Craft's floating toolbar                                                                                                |
| Any control, component or page            | `piano-data/example-data/reference-apps` by file name, then Mobbin (`search`) and the web. `music-theory-book-app` is for its content only, never its UI |

## Rules every change is held to

- **Trust nothing unchecked.** A task marked done, a ticked list, a summary, an agent's report and your own memory
  are all claims. Re-read what the owner asked, read the code that does it, run `git log` before calling something
  missing, and see it working in the browser. If something was asked for and isn't there, reopen it and build it.
- **Overdo, never underdo.** Do the whole of what was asked and what it obviously implies: the same change everywhere
  it occurs, every state, both sizes and both languages. Then do a second pass to check and improve it. This is not
  licence for features nobody asked for (YAGNI). Never report anything done that wasn't verified.
- **No half measures.** No legacy code, workarounds, shims, backwards compatibility, duplication or unfinished work.
  If something is missing, build it.
- **Fix what you notice,** to the obvious right behaviour, before you report. Report instead only when it is the
  owner's decision (below).
- **One implementation, changed everywhere,** including the score editor and the canvas.
- **Everything built goes in its area's spec,** small fixes included. Rewrite the spec in place to what stands now:
  no History lines, because git keeps the old versions.

## Design first, then the port

- **The canvas leads**. An area is first redrawn on the canvas as its ideal (every
  page, sheet and state, phone and laptop, by Day: the canvas draws Day only) and published. Only then is the app built to match it,
  with no backwards compatibility. `canvas-design` covers how.
- **Which area gets ported is the owner's call**. Until the owner names an area, a
  loop changes only the canvas.
- **Port from the board's code, exactly**. Open the board's generator in `piano-data/design/canvas/` and every kit helper it calls. Copy the
  structure, order, words, sizes, paddings, gaps, radii, colours, shadows, blur and fonts value for value. The app's
  kit changes to match the board, never the other way round. Build what the board draws and the app lacks; delete
  what the app shows and the board doesn't. Done means the board and the app screen were both measured in the
  browser and every number matches.
- **Question everything on the page**. Give each thing one home across the
  app, with links from everywhere else.
- **Consistency:** a pattern changed on one screen changes on every screen that uses it: phone and laptop, `en` and
  `ru`, and the canvas. Every screen uses a laptop's space as well as a phone's.

## Whose decision is it

| Kind                                                                     | Who       | How                                                                                          |
| ------------------------------------------------------------------------ | --------- | -------------------------------------------------------------------------------------------- |
| How the code is built, internal names, distinctions inside the model     | you       | Decide, say nothing                                                                          |
| Texts, packages, samples                                                 | you       | Research the references, decide, record the ruling in the spec                               |
| Any Supabase database action                                             | you       | Do it directly, following best practice (`supabase` skill)                                   |
| How a feature behaves, its values, defaults and saved shape              | you       | Build it as the reference app does (Dorico for the score editor). Never parked for the owner |
| What a screen looks like, where two ways are both fair                   | the owner | Build your recommendation, draw both, and ask                                                |
| Security, secrets, keys, accounts, roles, hosting, what the repo exposes | the owner | Never decided for them, even in a loop                                                       |
| Installing a skill or plugin from outside the repo                       | the owner | Say what it is, its licence and its source                                                   |

An unanswered question never stops the work. Build your recommendation and put the question at the end of the report.
"Use proper decision" or "what is the best option" means: research and decide.

## Plan before building

Write every item down in its area's spec before you build it:

1. **Source:** the brief's lines and any later corrections, re-read from the owner's own words.
2. **The reference app's images:** run `ls piano-data/example-data/reference-apps/<app>/ | grep -i <word>` and open
   each match before you draw or build anything.
3. **Today:** what the app does now, with the files.
4. **Will build:** the route and how it is reached; each control in order, with its kind, exact English label,
   values and default; what moves; what goes.

A multi-task item also gets a plan beside the spec: files, signatures, test names, and the check that proves each
step. Run it inline, one task per commit.

## How work runs

- **Before starting:** fetch, and check the branch is level with `main`.
- **Answer questions first,** in a line or two, then carry on in the same turn.
- **Run a command that takes over 10 seconds in the background,** including the test suite and the build.
- **Inline by default.** An agent costs about as much as a session. Use one only when the work is hours long,
  splits by files, can be briefed in under a page, and running in parallel saves real time. Use two or three at
  most. Check an agent's diff before you trust its report.
- **Commits:** one per finished task, saying what changed and why, staged by path. No `Co-Authored-By` trailer.
- **Merge:** code reaches `main` only after the full suite and the build pass:
  `git push -u origin <branch> && git push origin HEAD:main`. Docs, skills and settings that touch no code may go
  at once; say so.
- **Docs each round:** rewrite the area's spec to the current decision, and update `CLAUDE.md`'s map when
  something is renamed or deleted.
- **Context:** read only the part of a file you need, and filter output down to its summary.
- **Leave nothing running** when the work ends: list your processes and stop them by PID.

## Secrets and data

- Never commit `.env`, a key or any account value, even a public one. Never read a learner's saved data.
- Before any database work, load `supabase`, then `supabase-postgres-best-practices`.
- Back up the rows a database change touches before it runs, in
  `piano-data/archive/backups/database/<date>-<what>/` (`README.md`, `before.json`, `revert.sql`), never at the
  repo's top.
- **Transcriptions** match the source note for note; check them again before merging. Credit Bobrova's material,
  and anything marked "n.b.", to Bobrova. Check music theory in English and Russian, and note any errors on sites.
- **Never put a model ID in a commit.**

## Reporting

In a loop there is no report (`work-loop`). Otherwise, when the owner says "stop", asks a question, or the work is
done: keep it short and lead with the answer. Use the owner's words for things (screens, controls), not file names.

1. What was built or fixed.
2. What was left, and why.
3. The decisions that are the owner's, numbered, each with its drawing's link.
4. The evidence: the browser passes, the suite and build results, and the push state.
