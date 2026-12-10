# The loop's plan

Every ask the owner sends mid-loop is written here first, verbatim, as a queued item, before any other work; the
loop then works the queue top to bottom, one item a turn of the steps below, keeps Now current as each step ends, and
moves each item to `loop-done.md` when committed. The session-context hook prints Now, the open asks and the queue
after every compaction, so the plan is read from the file, never from a summary.

## Steps for each item

1. Research (`piano-data/research`, the area's spec rulings; `grep` the feedback log, history, for the thing in hand).
2. The canvas generator in `design/canvas`; `design/canvas/rebuild.sh`.
3. Shoot the board (`checks/run.mjs`); ledger line **pending** in `design/canvas/CHANGES.md`; commit.
4. Check the boards locally (shots from `checks/run.mjs`); the ledger line stays **pending**. Publish in one batch
   when a queue item is finished or about five lines are pending (owner, 2026-12-10: "do you really need to publish
   the artifact so often, don't you have it locally?"); then move the lines to Changes with the version.
5. Port to the app from the board's code; `npm run typecheck`; check it in the browser at 402 and 1710.
6. The decision written once (owner, 2026-12-10: "write in the one place spec"): its line in the area's index
   (`design/specs/<area>.md`) and its section in the topic file (`design/specs/<area>/<topic>.md`); Prettier on touched
   files.
7. Commit by path, push to the session branch. One line, then the next item. Only "stop" ends the loop.

## Now

- Loop: running
- Area: `score-editor`
- Item: [palette] Comments: function symbols
- Reached: built and checked at 1710 and 402; next: commit, then conductor symbols

## The owner's asks, verbatim (open)

- 2026-12-10: "but i meant that you directly look at the code and implement and so on. implement the dorico editor with
  all its features and mode as preciselly into our app. and continue in loop and dont stop" (Dorico's binaries read
  with REA for how its modes, engraver and data work; our own code written from that; every Dorico feature and mode,
  Setup · Write · Engrave · Play · Print, ported one by one; loop runs)

- 2026-12-10: "you have rea installed and accesss to the access ot the dorico and all the editor apps including dorico
  sibelius musescore flat . continue and implement the editor correctly and i bought the software and have access to
  it. you can directly look at the code implementations for dorico for example, how its engraver is done how it works,
  the data it has. and reimplement by you correclty" (yes to the two score-editing research agents: Dorico and Flat,
  same layout as `sibelius/score-editing/`; then build the editor from them; behaviour and data studied, our own code
  written, no vendor code copied)

- 2026-12-10: "add to the list also how the text is stored from the data models to use all patterns and implementations.
  check the data models and also the app flow and other pannels and buttons md and other ones. when you read, read
  correctly and say if you didnt read all or searched only what you thought is good in order to prevent misconceptions
  and wrong implementations" (read `piano-data/research/dorico/data-model`, `ui-flow/APP_FLOW.md`,
  `ui-flow/PANELS_AND_BUTTONS.md` and the rest of the folder in full, say what was read whole and what only searched;
  take how Dorico stores text (text styles, paragraph styles, the text item's model) into the editor's model and the
  board; first, before the app port)

## Queue (open)

Ordered by priority (owner, 2026-12-10: "prioritize the things on the queue"): what blocks a push to `main` first, then
what the owner sees, then housekeeping, then what waits on the owner.

- [ ] [dorico] The ⌥-arrow rhythmic grid (⌥[ ⌥], default an eighth), the caret on the same grid
      (`dorico/score-editing/DRAG_INTERACTIONS.md`, `NOTE_INPUT.md`).
- [ ] [dorico] Tab cycles the items at one rhythmic position (Write) and one item's handles (Engrave) (`SELECTION.md`).
- [ ] [dorico] Handles on slurs and ties (start, end, two control points) and beams (two end heights), each a stored
      delta, nudged with ⌥-arrows, cleared by Reset appearance (`NOTE_ANATOMY_EDITING.md`); saved-data shape: owner.
- [ ] [dorico] Properties unset until switched on, Locally/Globally (`CONTEXT_MENUS_AND_INSPECTOR.md`).
- [ ] [dorico] Staff spacing dragged (Concertina, Independent) and Note spacing changes from a point (`LAYOUT_ON_SCORE.md`).
- [ ] [flat] Hover ghost note of the current duration, click to write it (`flat/score-editing/NOTE_INPUT.md`).
- [ ] [flat] Edge auto-scroll while dragging (70 px mouse, 60 px touch) (`flat/score-editing/DRAG_INTERACTIONS.md`).
- [ ] [flat] Lyric field keys: Space on, - hyphen, _ melisma, ↑/↓ verse, empty deletes (`TEXT_AND_CHORD_SYMBOLS.md`).
- [ ] [flat] Touch: drag-to-add with a loupe and per-line haptic tick; two/three-finger tap undo/redo (phone).
- [ ] [dorico] Every Dorico mode and feature, ported (owner, 2026-12-10): from `dorico/score-editing/` and
      `ENGINE_FROM_BINARY.md` once the agent reports; one feature per item, board then app.
- [ ] [palette] A comment drawn on the score (Dorico's marker above the staff, View › Show comments): board first.
- [ ] [text] Text stored as Dorico stores it (owner, 2026-12-10, `text-and-drags.md` › Text as Dorico stores it):
  - [x] the board's Layout › Text styles as Dorico's paragraph styles with parents (6d6ba8ffd);
  - [ ] waits on the owner's word on saved data, as the 128th note does: the model (a song's text-style library
        replacing `PieceLayout.text`'s five parts) changes the pieces store's shape, so `PIECES_VERSION` bumps and
        every saved song moves to `pieces.v<old>` until read again; then page frames pointing at the song's info by
        token, a text mark naming its style, en and ru, both sizes walked.
- [ ] [notation][data] The 128th note (the tick grid doubled, every saved song kept). Waits for the owner's word on saved data:
      5040 ticks a quarter has no whole 128th; annotations' `at` and the layout's `rest-…-<tick>` keys are saved
      in ticks, and a store's version bump sets its old save aside and starts empty (`saved-store.ts`), so the
      finer grid would hide every learner's songs unless the stores learn to carry a save forward.
- Parked: MuseScore's per-bar Stretch ({ }): Verovio ignores a measure's width (tested 2026-12-10, identical note positions).
