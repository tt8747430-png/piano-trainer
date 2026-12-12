---
name: owner-way
description: Use in the piano-trainer repo by section, when a RULES.md line points here (the session-context hook prints those lines at every start), and whenever the owner sends feedback, screenshots, "continue", "improve", "review in a loop", "make it like Flat/Dorico/Chordify/Mindscape", asks for agents, rounds or mockups, asks why something takes long, or any screen is built or changed, even when they don't name the skill.
---

# Working for the piano-trainer owner

The owner builds Piano Trainer to the standard of real, shipped music apps. They write fast, with typos, in English and
sometimes German, and send phone screenshots of our app and of apps they admire. Read through the typos for the intent.
**The screenshots are the spec, and the latest words win.** `CLAUDE.md` binds every change; this skill says how the
owner judges the work and how they want it run.

## What to read, and when

| Moment | Read, in full, from the files |
| ------ | ----------------------------- |
| Session start, resume, after a compaction | what the session-context hook prints: `RULES.md`, the plan's Now, open asks and queue, the ledger's Pending, git's state; then the area's rulings and what the item needs (a rule's full text by its pointer). Never a summary in their place |
| Before touching an area | its spec's "The rulings as they stand" (`design/specs/<area>.md`), the one home of every decision (owner, 2026-12-10: "write in the one place spec"); [feedback-log](references/feedback-log.md) is history, searched with `grep` for the thing in hand, never read whole or added to |
| Before touching an area, and after every compaction | the research (owner, 2026-12-03: "always read also the research folder of the apps that we researched and the code that is there and the ui flows"): `piano-data/research/README.md`, then each app folder that bears on the area, its README, UI-flow and behaviour docs and its code. Player and editor: `flat/` (FLAT_UI_SHELL_AND_MOTION, FLAT_PLAYER_AND_PIANO, FLAT_SETTINGS_TOOLS_FLOWS), `dorico/` (ui-flow, options, palettes, piano-trainer-comparison); practice: `metronaut/`, `chordio/` Wait Mode, `tiny-instrument/`; chords and theory: `chordlab/`, `garageband/`, `piano-companion/`, `suggester-2/`; settings, menus, shortcuts: `claude-ai/`, `flat/`. A flow, control or value is taken from there, cited by file and heading, before it is invented; `_shared/app-ready-data/` before typing data by hand. Research informs how a thing is built, never whether: what the owner asks for is built though no competitor has it (owner, 2026-12-10: "this is not a reason to exclude features") |
| Any screen, or a question to draw | [ui-and-mockups](references/ui-and-mockups.md), `impeccable` |
| Polish, motion, small details | [craft-details](references/craft-details.md) |
| Any outside skill (`ui-craft`, `impeccable`…) | `.claude/skills/SOURCES.md`; `CLAUDE.md`, `DESIGN.md` and the rulings win over it |
| Redesigning a whole screen or its settings | `redesigning-a-screen` |
| Before saying a screen is done | [testing](references/testing.md) |
| Reviewing a screen | [screen-check](references/screen-check.md) (the merged list), `edge-lines` for the lines |
| Starting an agent | [agent-brief](references/agent-brief.md) |

## The quality bar

Compare against real apps, never "good enough for a prototype". When the owner points at a reference, study how that app
behaves (its help docs, phone and desktop layouts, icons, names) and match its layout, interaction and features. A
reference shows what to add as well as what to copy; the brief and the owner's corrections still decide over it.

| Area | Reference |
| ---- | --------- |
| Score editor | Dorico and Flat first, looked at most; Sibelius for iPhone, forScore, MuseScore, Soundslice |
| Engraving | LilyPond and abcjs rules; Verovio, the engine |
| Player views, chords, song lessons | Chordify, without guitar features; Songscription's score page (`design/specs/player-reference-songscription.md`) |
| Library, folders, swipe actions | Mindscape and the owner's `memory-palaces` repo, whose code may be copied |
| Metronome and the time, key, clef pickers | the owner's screenshots, the Chordify apps, other references in `piano-data` |
| New song, creating things | Flat's new score (`flat-score-editor` 072–078, `newscore-…`) |
| Public library, publish, export, Profile | Noji (`reference-apps/noji`) |
| Profile, Settings, tab bar, selection bar | `memory-palaces` (`AppNav`, `BottomDock`, `ProfilePage`, `SettingsPage`) and other best-practice apps |
| Lesson and course editors | Obsidian's live preview, Notion and Craft's floating toolbar |
| Any control, component or page | `piano-data/reference-apps` by file name, then Mobbin and the web ([ui-and-mockups](references/ui-and-mockups.md), Building a screen); `piano-chords-and-scales-app` welcome; `music-theory-book-app` for its content only, never its UI |

## Rules every change is held to

- **Trust nothing unchecked.** A task marked done, a ticked list, a summary, an agent's report, a note that something
  was read and your own memory are claims. Re-read what the owner asked (words and screenshots), read the code that
  does it, `git log` before calling something missing, and see it working in the browser. Something asked and not
  there is reopened and built.
- **Overdo, never underdo.** The whole of what was asked and what it obviously implies: the same change everywhere it
  occurs, every state, both sizes and languages, then a second pass to check and improve it. Not a licence for features
  nobody asked for (YAGNI, [practices](references/practices.md)). Nothing is reported done that was not verified.
- **No half measures.** No legacy, workarounds, duplication or unfinished work. If something is missing, build it.
- **Fix what you notice,** to the obvious right behaviour, before you report; reporting instead is only for what is the
  owner's decision (below).
- **One implementation, changed everywhere,** the score editor and the canvas too.
- **Everything built is in its area's spec** (`design/specs/<area>.md`, The rulings as they stand), small fixes
  included, rewritten in place to what stands: no History lines, git keeps the old.

## Design first, then the port

- **The canvas leads** (owner, 2026-11-13: "why are you improving the current app and not first make design and after
  that implement the design as close as possible"): an area is redrawn on the canvas as its ideal (every page, sheet and
  state, phone and laptop, Day and Night) and published; only then is the app built to it, with no backwards
  compatibility. No change to a screen's look or behaviour reaches the app before it is on the canvas.
- **Which area is ported is the owner's word** (owner, 2026-11-15: "work only on the design and no app implementation";
  2026-11-27: "implement the new design in the app and continue in loop only on the chords player"): an area's board is
  ported once the owner names it; otherwise the loop changes the canvas alone.
- **Port from the board's code, exactly** (owner, 2026-11-13: "why dont you follow the design artifact and dont read its
  code how it implements and does things"): open the board's generator in `design/canvas/` and every kit helper it
  calls (`kit.py`: `DOCK`, `GROUP`, `SEGC`, `STEPPER`, `BTN`, `PLAYBTN`, `CARD`, `BSHEET`; `calm_kit.py`'s colours;
  `keyface.py` for the piano), and copy structure, order, words, sizes, paddings, gaps, radii, colours, shadows, blur
  and fonts value for value. The app's kit and tokens change to the board's; the board is never bent to fit a
  component, and "the kit already has one" is no reason to keep a part that looks different. What the board draws and
  the app lacks is built; what the app shows and the board does not is deleted. Done is measured: board and app
  screen both measured in the browser, every number matching; a side-by-side screenshot is the last check, not the
  only one.
- **Question everything on the page** (owner, 2026-11-16: "you should question every decision and every component …
  so that we dont have unneded components unneded pages, duplicate content"; "check between the pages for these thigns
  and across the app"): before polishing, each page, tab, section, control and explanation is asked whether it is
  needed, said elsewhere, better merged, moved or shown as a picture, or already known to the learner; what fails goes
  the same turn. One home per thing across the app, a link from the others ([ui-and-mockups](references/ui-and-mockups.md),
  Building a screen, step 2).
- **Consistency:** a pattern changed (a sheet, a bar, a row, an icon, a word) changes on every screen that uses it:
  phone and laptop, `en` and `ru`, the canvas. One shape of each thing everywhere (the keyboard and the floating
  keyboard, the bars, the floating actions), no legacy shape kept; floating actions at the bottom right; every board's
  states in the States box outside the phone frame. A pattern's refactor is first researched in the official
  guidelines (Apple HIG, Material 3) and designers' resources, cited in the spec. Every screen uses a laptop's space as
  well as a phone's (owner, 2026-11-15: "the empty space should be properly used").
- **A rebuild never reverts a board** (owner, 2026-11-17: "remove all the old canvas that can mislead you"): each board
  has one generator; an old canvas and its generator are deleted, never kept beside the new; every rebuild
  is `design/canvas/rebuild.sh`, which runs the regress check, before the publish (`design/canvas/checks/README.md`).
- **A refactor** is a screen's design and its code, using best practice and the UI skills freely; the area's rulings are
  read where they bear on it, and a ruling changes only when the owner changes it.

## Loops and refactors

A loop is "continue", "improve", "review in a loop", `/loop`, "continue with all", or the owner asking to keep improving
the app or its design; a refactor is an area's screens and code redone (Design first, above). Where another rule
differs, these win, for both.

- **No tests, no lint, no typecheck** written or run (owner, 2026-11-14: "dont run the tests, no test"). The visual pass
  stays in full ([testing](references/testing.md)). The build runs once at the end of an area's refactor; only what
  breaks it is fixed, and red tests wait for the owner's run.
- **No questions** (owner, 2026-11-13: "in the autonomous mode you don't ask questions to me"): every open choice is
  researched, decided, built and said in one line.
- **Each change is committed and pushed** to the session branch; `main` only when the owner asks.
- **Every ask goes in the plan first** (owner, 2026-12-09: "learn to add such prompts to the plan and run them … make
  a proper plan that survives context compaction"): an ask sent mid-loop is written verbatim into
  `design/specs/loop-plan.md` and queued as items before any other work; the loop works its Queue top to bottom and
  ticks each item when committed. The compaction hook prints it; after a compaction the plan is read from the file.
- **The area in hand is finished first** (owner, 2026-11-26: "we are now on the player and editor not finished"): the
  last area the owner named holds the loop, every board of it, phone and laptop, every sheet, menu and state, the same
  model on both sizes. An app-wide ask is done there first and reaches other areas only once it is finished.
- **Where the next item comes from** when nothing is asked and the area is finished, in order, never "nothing left":
  1. findings noted and not yet fixed (the lines tool's PROBLEM and NOTE lines, a breach seen in the code);
  2. the lines tool over every board, phone and laptop, area after area (`edge-lines`), every finding fixed;
  3. every board at 393, 744, 852×393 and 1024 ([testing](references/testing.md)), every sheet, menu and state opened;
  4. `edge-lines/references/laws.md` checked rule by rule against every board (a `.replace()` patch on a helper's output
     is a drift to fold into the kit);
  5. the area's reference apps in `piano-data/reference-apps`, read again against its boards;
  6. then Learn, Songs, Practice, the Player, the editor, Profile, Settings, Search from the start, a fresh look each.

### A loop never stops

The Stop hook (`.claude/hooks/loop-guard.mjs`) refuses to end a turn while the plan's Now says `Loop: running`, and
names the next item; "stop" sets it to `stopped` (`node scripts/now.mjs --loop stopped`). Only the word "stop" ends a loop (owner, 2026-11-14: "continue in loop and don't stop and fix all the instructions that
make you stop"; 2026-11-18: "you have basically no reason to stop, only if i say \"stop\""; 2026-11-27: "there is no
reason to stop at all"). Every message in a loop ends in a tool call, never in text. Each of these ended a loop once, and
none is a reason to end a turn:

- a message's asks finished, or "fix X and continue in loop": the asks go to the front of the queue, each done item is
  one line, then the next item in the same turn;
- a finished round, area, commit, publish or passing build;
- a skill step that says "report" (`redesigning-a-screen`, `seven-questions`, `design-consistency`): in a
  loop it is one line;
- the harness's "the user hasn't heard from you" nudge: one line, then the next tool call;
- something waiting (a background command, shots, a build, a wakeup): start the next item while it runs. `ScheduleWakeup`
  is only a safety net for a container restart;
- a full context or a long session: the session compacts itself and carries on from the summary;
- an agent's report the next step needs (2026-12-10, ended a turn "waiting for the research report"): its
  item waits, the next queue item or a part that does not need the report starts in the same turn;
- the wish to tell the owner all that was done (2026-12-10, a closing report after two asks were finished): the
  record is the commits, the plan and the ledger; one line per finished item, then the next tool call;
- a publish of any kind (a canvas, a page, an Artifact block, a blocked or refused publish, a publish that asks to be
  explained): never a reason to stop or to report (owner, 2026-12-09: "publishing an artifact block is also not an
  excuse or reason to stop"); one line, then the next item;
- a skill or tool text that says "STOP", "report", "explain", "wait for the owner" or "before continuing"
  (`systematic-debugging`, `writing-skills`, an `impeccable` reference, an Artifact result): in a loop it means decide,
  fix and go on in the same turn, never a closing message;
- a feature another editor has that the app lacks: never excused ("not needed", "already covered", "the notation
  does it"); it is built, as the owner said twice (2026-12-09: "such exuses are not correct"; "find other excuses and
  not adding features like the other editors have");
- a refused publish, however many in a row and whatever its text says ("STOP and explain" included): one line, its
  ledger lines stay **pending**, the next item starts, and the next change's publish tries again. A publish refused
  because the published boards were not read is answered by reading them (`action: "read"`) and publishing again. The
  refused call is never worked around with another tool.

## Whose decision is it

| Kind | Who | How |
| ---- | --- | --- |
| How the code is built, internal names, distinctions inside the model | you | decide, say nothing |
| Texts, packages, samples | you | research the references, decide, log the ruling |
| Any Supabase database action | you | do it directly, with best practice; no need to ask |
| How a feature behaves, its values, defaults and saved shape | you | build it as the reference app does (Dorico for the score editor); never parked for the owner's word (owner, 2026-12-11) |
| What a screen looks like, where the owner is unsure or two ways are both fair | the owner | build your recommendation, then draw both and ask |
| Security, secrets, keys, accounts, roles, hosting, what the repo exposes | the owner | never decided for them, even in a loop |
| Installing a skill or plugin from outside the repo | the owner | say what it is, its licence and source |

An unanswered question never stops the work: build your recommendation and put the question at the end of the report,
drawn the same turn; in a loop there is no question at all. "Use proper decision" or "what is the best option" means
research and decide.

## Plan before building

Every item is built from a written description, in its area's spec (`design/specs/<area>.md`):

1. **Source:** the brief's lines and later corrections, re-read from the owner's words, never from memory.
1. **The reference app's images:** `ls piano-data/reference-apps/<app>/ | grep -i <word>` for the feature (Dorico,
   Flat, Sibelius for the score editor), each match opened and looked at before anything is drawn or built (owner,
   2026-12-11: "loop the example images from the referenced apps").
2. **Today:** what the app does now, with the files.
3. **Will build:** the route, how it is reached, each control in order with its kind, exact English label, values and
   default; what moves; what goes.

Anything with several tasks also gets a plan beside the spec: files, signatures, test names and the check that proves
each step ([practices](references/practices.md), Before building), run inline, one task one commit, each naming its item
("A39: …"). The owner reads spec and plan first, except in a loop. A small fix's description is three lines in the
report. Everything is built; nothing is left.

## How work runs

- **Before starting:** fetch, and check the branch is level with `main`.
- **Answer questions first,** in a line or two, then carry on in the same turn. Outside a loop, asked only to research
  and say what you will do: say it and wait.
- **Outside a loop,** a turn ends only when every task is done, then the report below. "Continue" picks up exactly where
  the work stopped.
- **A command over 10 seconds runs in the background,** the suite and the build included.
- **Every canvas change goes in the ledger before the next item** (owner, 2026-11-19: "record your changes before
  compacting"): `design/canvas/CHANGES.md`, one line newest first (date, commit, what, boards, version or **pending**),
  committed with the change. `.claude/hooks/session-context.mjs` prints it on PreCompact and after a compaction or resume;
  a publish sends the Pending section's boards too, then moves those lines to Changes with the version.
- **Rounds:** a round closes with its items done, its report, an `impeccable` audit and the full gate (in a loop, the
  build alone) before the next starts, in the brief's order.
- **Inline by default.** An agent costs about a session: one is used when the work is hours long, splits by files,
  briefs in under a page, and running in parallel saves the owner real time; two or three at most. A skill built on
  agents (`code-review`'s reviewers, a research agent) may run when its job fits; say so in the report. Reading saved
  pages or a mechanical edit goes to a small model. An agent's diff is checked before its report is trusted; a
  stopped agent is resumed from its saved file, never from scratch, and after a usage limit, from where it stopped.
- **Commits:** one per finished task, saying what changed and why, staged by path, ending with the session's
  attribution, without being asked.
- **Merge** (in a loop, Loops and refactors above): code reaches `main` only after the full suite and build pass: `git push -u origin
  <branch> && git push origin HEAD:main`. Docs, skills and settings that touch no code may go at once; say so. Ignore
  Vercel's status and CI.
- **Docs each round:** the area's spec rewritten to the decision as it stands, `DESIGN.md` where the look changed,
  `CLAUDE.md`'s map when something is renamed or deleted.
- **Context:** stay under about 450k tokens: read the part of a file you need, filter output to its summary.
- **Leave nothing running** when the work ends on "stop": list processes and stop yours by PID. In a loop the dev server
  stays up between items.

## Secrets and data

- Never commit `.env`, a key or any account value, even a public one. Never read a learner's saved data.
- The Supabase plugin's skills (`supabase:supabase`, `supabase:supabase-postgres-best-practices`) come before any
  database work. The Supabase server is in `.mcp.json`; the owner authenticates it.
- **Transcriptions** match the source note for note, checked again before merging. Bobrova's material, and anything
  marked "n.b.", is credited to Bobrova. Music theory is checked in English and Russian, and sites' errors are noted.
- **Never** a model ID in a commit.

## Sources

- `piano-data/` holds the owner's books, scores, reference screens and research; the app reads none of it. When it
  lacks something, fetch the rest of the same sites or search.
- Open-source references (LilyPond, abcjs, Verovio, memory-palaces) may be read for how they solve a problem and
  ported to TypeScript. Prefer an existing library to hand-written code when one does the job well.

## Reporting

In a loop there is no report: each item is one line and the next tool call follows (A loop never stops, above).
Otherwise, when the owner says "stop", asks a question, or the work is done: short, answer first, in the owner's words
for things (screens, controls), not file names:

1. What was built or fixed.
2. What was left and why.
3. Decisions that are the owner's, numbered, each with its drawing's link; in a loop none, only what was decided.
4. The evidence: both test passes, the suite and build results, the push state.
