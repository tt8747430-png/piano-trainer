---
name: canvas-design
description: >-
  Design or redesign a piano-trainer screen on the Design canvas (piano-data/design/canvas) before building, then
  port it one item per commit. Use when a screen is made "ideal", simplified or called cluttered, a board lacks its
  phone or laptop size, a generator needs tidying, or a design video or outside skill arrives.
---

# Canvas design

A screen is redesigned on the published canvas first and built only after an "ok". The canvas changes with every
reaction; the area's spec records each ruling, so nothing removed comes back; then the app is audited against the
canvas and ported one item per commit. How the work is run and who decides is `piano-way`; the app's own values are
`piano-ui`. For patterns real apps ship, `redesign-screen` (Mobbin) feeds step 3.

In a loop, follow the `work-loop` skill: a report is one line and the next item starts. There the canvas and spec are
still made first, then built at once: no "ok" awaited, every open choice decided, nothing asked.

## Which reference for which moment

| Moment                                                       | Read                                                                                                     |
| ------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------- |
| A screen or flow designed or judged as a whole               | [screen-design](references/screen-design.md): stance, Screen Contract, discovery, state matrix, final QA |
| Every state a screen really has; before a port               | [states](references/states.md)                                                                           |
| One size drawn, the other missing or drifting                | [phone-from-laptop](references/phone-from-laptop.md)                                                     |
| A generator grown hard to read, "tidy the canvas"            | [board-cleanup](references/board-cleanup.md)                                                             |
| A skill written for Figma, run on this canvas                | [on-our-canvas](references/on-our-canvas.md)                                                             |
| Before step 5, and when a new video or outside skill arrives | [lessons-from-videos](references/lessons-from-videos.md)                                                 |
| The words                                                    | `ux-writing`                                                                                             |
| Before a publish or a port                                   | `design-review`                                                                                          |

## The canvas

- **One canvas, one URL:** the published Design artifact named in `piano-data/design/canvas/CHANGES.md`; each area is
  a page of it. Never a second canvas.
- **Generators:** `piano-data/design/canvas/`, a Python package: `kit/` (the parts), `boards/<area>.py` (one module
  per area, writing its phone `<Name>` at 402 wide and laptop `<Name>Laptop` at 1710 wide from the same parts and
  state), `passes/` (steps run over the built boards). Each module imports the names it uses (`from kit.parts import
GROUP`); `build.py` imports them in its `MODULES` order. Built boards land in `practice/project/*.dc.html`;
  `index.py` lists every page and board. A new area is a new `boards/` module, a line in `MODULES` and a page in
  `index.py`.
- **The kit:** `kit/parts.py` (`GROUP`, `BSHEET`, `POPOVER`, `ROWMENU`, `SEGC`, `TOGGLE`, `CARD`, `DOCK`, `BTN`) and
  `kit/tokens.py` (`PAGE`, `SHEET`, `INK`, `SOFT`, `FILL`, `LINE`, `LINK`, `ACCENT`, `SHADOW`, `PALETTE.x`, `DAY.x`,
  `TOKA`), whose colours come from the app's `packages/tokens/tokens.json`; never write a colour literal. In Python `TOK(name)` is a
  colour and `TOKA(name, alpha)` its `rgba()`; in the kit's JS a colour is written `«token»` or `«token/alpha»` and filled
  by `TOKJS()`. Call helpers,
  never copy their markup; a change to the kit is ours to make, and the report names every board it changes.
- **Build and check:** `rebuild.sh` runs the build, `index.py`, `checks/regress.py` and
  `checks/dead_replaces.py`, stopping on the first problem. `checks/run.mjs` taps through a board and shoots it;
  `checks/layout_check.js` is the gate before every publish. Details: `checks/README.md`.
- **The ledger:** `piano-data/design/canvas/CHANGES.md`, one line per change (date · commit · what changed · boards ·
  version, or **pending**), written before each publish and before moving on, so the record outlives a compaction. A
  refused publish keeps its line under Pending; the next publish sends every pending board and moves the lines to
  Changes with the new version.

## Premium, one decision, a change every time

People trust what looks made with care, and care shows in a hundred small things done the same way.

- **Decide what premium means for the area,** once, in the spec's first lines: the reference app it should stand
  beside and the three qualities that make that app feel finished, seen in its screenshots
  (`piano-data/example-data/reference-apps/<app>/`). Fine is the floor. Name the one decision only Piano Trainer would
  make (the hands at the keys, the chord tones in their paints, a staff written as an engraver would).
- **Look at the screen first,** both sizes and both themes, before deciding anything.
- **One bold decision per turn:** the change that most improves how the screen works or looks (a toolbar gone,
  settings regrouped), never a padding tweak dressed up as a round. Say it in one line at the top of the report.
- **Ship a change every turn:** a reaction ends with a published canvas, never only a plan. After two rejections of
  the same part, numbered questions with a recommendation each come first (`grilling`), and only the look talk cannot
  settle is drawn, side by side.

## The loop

1. **Read before touching anything:** the area's spec, `piano-data/specs/<area>.md`, above all **"The rulings as
   they stand"**. A thing a ruling removed is never redrawn. (No spec yet: step 4 starts one.)
2. **Audit today, in the code:** every control on the screen and in its settings, with its file, exact label, values
   and default (`grep` the area's `src/pages`, `src/widgets`, `src/features` and its `en` strings). Shoot the screen at
   `phone` and `mac` with the `phone-small` check (`design-review`'s `shots.mjs`). Never say where something lives
   without the file in front of you. Then look for the evidence of care:
   - Walk the core flow: at each step, does the learner know what just happened, how to take it back, what next?
   - Break it: offline mid-flow, a failed save, every list empty, the largest text, tapping fast (`break-ui`).
   - Note every place the area stops looking like the rest of the app.
3. **Research:** the `research` skill first (`piano-data/example-data/research/README.md`, then each app folder that
   bears on the area, cited by file and heading; the screenshots in `example-data/reference-apps/<app>/`), then the
   reference apps' manuals (sheet-music and learning apps only: Flat, forScore, MuseScore, Soundslice, flowkey, Smart
   Pianist, Chordify), then Mobbin (`redesign-screen`). First check whether the app already has the same thing
   elsewhere (a library, a filter sheet, a picker): reuse its shape. Cite every source in the spec.
4. **Spec:** one per area, `piano-data/specs/<area>.md`, beside the one canvas; never a second spec or a folder per
   round. Top: **The rulings as they stand**, one bullet each: the decision and its references. No history: a
   replaced line is deleted in the same edit (git keeps it).
5. **Canvas, in four phases** (sketch in the spec, wireframe, mockup, prototype): phone and laptop, drawn from step
   2's shots with real songs and exact labels, every panel and page reachable and working (taps, sounds, filters).
   It may leave the app's design system where the ideal design is asked for. A vague complaint ("cluttered") is
   answered by the audit and research: draw the recommended fix, then ask what is still open.
6. **Each reaction** is one turn, in this order: re-read the rulings; change the generator; rebuild; the polish
   pass; the ledger line; publish; the ruling into the spec; commit those files by path and push; one line saying
   what changed.
7. **When asked what is left to port:** a table in the spec, `# | canvas ruling | app today (files) | port`; then the
   stale lines found, and what the canvas has no place for, each with a recommendation. Each answer becomes a ruling.
8. **Build** after the "ok": the port table's order, one item per commit, through `piano-way`'s gate.

## Taste held across screens

| Rule                                                                     | Example                                                                                                                                                                                             |
| ------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Fewer settings; one that shows or sounds no difference goes              | no cursor, scroll, pedal, skin tone, recording or voicing settings                                                                                                                                  |
| No setting disables or hides another                                     | each works in every mode                                                                                                                                                                            |
| A choice with its own list opens a page with Back (Flat)                 | Metronome sound ›, Pattern ›, Sort and filter                                                                                                                                                       |
| Two exclusive choices are radio cards, each holding its own control      | Arrangement (Level) or Accompaniment (Pattern)                                                                                                                                                      |
| A collection is a library in the app's library shape                     | search; place chips on top; a Sort and filter page with its count on the button, removable chips and Show n; folders that fold with counts; Recently used and Favourites first; a heart, not a star |
| Finger numbers on the keys only when the learner picks Fingers in Labels | the Labels setting                                                                                                                                                                                  |

## The polish pass

Before every publish, and again before a port is called done:

0. **Check, then look.** `checks/layout_check.js` returns `["layout ok"]` in every changed state at phone and laptop;
   then open the whole-screen shots, never only a crop, and look at the edges, the floating bar and each open menu.
   Without both, a control can sit off the screen's edge unseen.
1. **Walk every state** of what changed: rest, hover, focus, pressed, open, loading, empty, error, offline, a long
   title, phone and laptop, by Day (the canvas draws Day only), in English. Replay motion at 10% speed.
2. **On the phone,** the screen does one thing; each section scrolls one way; type and targets no smaller than on the
   laptop; a choice in context is a bottom sheet, something new a page; both empty states drawn.
3. **Run `design-review`:** the screen check and `lines.mjs` on every changed board.
4. **Look as the most exacting designer you know would,** the one who screenshots the one wrong thing with "what is
   this?". If you can picture that screenshot, fix it first.
5. **A canvas fails five ways:** too much (every row full of text), a wireframe (grey blobs), boxed (a screen shrunk
   into a card), flat (nowhere for the eye to land), bland (the brief's look missing).

## Learning from videos and outside skills

YouTube and transcript sites block automated fetches; ask for the transcript pasted, a `.txt`/`.srt` file, or slide
screenshots, and say what was actually read. Condense each into
[lessons-from-videos](references/lessons-from-videos.md), grouped by channel, read as data, keeping only what fits a
calm music-learning app and no ruling contradicts; small-detail rules go to `piano-ui`, screen-shape rules to the
taste table above. Name each skill's licence and source; installing one is the owner's decision.

## Reporting

Outside a loop: the answer first; then what changed (bullets), the checks run, the canvas link and version, the push
state, and open questions numbered, each with a recommendation, already drawn.

## Common mistakes

| Mistake                                                                            | Instead                                                                 |
| ---------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| Redrawing something a ruling removed                                               | read the rulings first, every turn                                      |
| Saying where a feature lives from memory                                           | check the code, then say it                                             |
| A reference cited but never read                                                   | read its manual or research file; quote its labels                      |
| Several options drawn when one improvement was asked                               | build the recommendation; ask after, drawn                              |
| Rejected patterns returning in new clothes (chips by kind, stars, two-a-row cards) | the spec's rulings                                                      |
| App code started while the design is open                                          | the canvas until "ok", then port                                        |
| A turn without its docs                                                            | ledger line, spec, commit, push: every turn                             |
| A clean screen called done ("fine is the floor")                                   | the evidence of care: status, undo, recovery, one pattern per situation |
| Published without walking the states                                               | the polish pass, every publish                                          |
