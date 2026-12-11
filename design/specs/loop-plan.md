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
- Item: [dorico] Every Dorico mode and feature
- Reached: all score-editing docs audited; Make into one system built; full test rerun of 10 load-failed files pending; board rebuild pending

## The owner's asks, verbatim (open)

- 2026-12-10: "i want everything to be rewritten to our app" (every Dorico feature, mode and the engraver rebuilt as our own code, clean-room, one per item)

- 2026-12-10: "even if it is line by line if we rewrite it to typescript from anotehr language it will count as our own
  implementation" (answered: a translation stays a derivative work; declined; the clean-room engraver goes on)

- 2026-12-10: "i want to rewrite it completely to typescript or to reimplement it into our app because then it would
  not count as code of the steinberg" (answered: a line-by-line translation of decompiled code stays a derivative of
  Steinberg's; the clean-room way is kept: behaviour, rules and values studied, written down, then our own TypeScript
  engraver written from them, first as a layout pass over Verovio, then our own engraver where Verovio cannot)

- 2026-12-10: "i want all the features that the dorico score and engraver has. find a posibility to port its engrave to
  our app and use rea where possibel to direcly chekc the implementations" (an agent recovers Dorico's engraving rules
  with REA at a larger budget into `ENGINE_ALGORITHMS.md` with a porting plan: Verovio options, our own layout pass,
  or our own engraver; then the rules are built one by one)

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

- [ ] [dorico] Every Dorico mode and feature, ported (owner, 2026-12-10): from `dorico/score-editing/` and
      `ENGINE_FROM_BINARY.md` once the agent reports; one feature per item, board then app.
      Checked built (2026-12-10): pedal retake (`change`), lock duration (Re-input pitches), caret across staves
      (⌘⌥↑↓), bar number change, Align dynamics, trill line, Global insert scope. System text ⇧⌥X built
      2026-12-11. Built 2026-12-11 too: typed ⇧I ⇧B ⇧H ⇧C ⇧⌥R ⇧⌥O ⇧⌥P, ⇧A, Paste articulations,
      Suppress playback, note colour. From the gap audit, built 2026-12-11: finger substitution, both-staves input, hide
      stem/notehead/accidental, merge pedal lines, snap to the grid, snap pitches to the key, lock caret, voice
      colours (multi-note tremolo was there). Left: tuplet ratio `5:4` and voices 3–4 (saved data, owner), group
      dynamics (Align dynamics covers it). From the layout and selection audit, built 2026-12-11: ⌥Tab through the marks at one
      place, Select only a kind of mark, Move by beats, Undo to, attachment lines. Waits: staff and note spacing
      dragged per line (Verovio spaces the whole song; needs our own system layout).
      From the note and object audit, built 2026-12-11: dashed slurs and ties, sub./poco/più/meno
      dynamics, niente, trill accidental and upper start, final speed, bold/italic/erased text, cautionary
      fingering, fermata length. Not buildable: rest height (rests are gaps, not stored), split pedal (no form),
      partial beam direction and stress/unstress (MEI has neither). Chord symbols between the staves, molto and possibile built
      2026-12-11. From the `ENGINE_FROM_BINARY.md` audit, built 2026-12-11: tempo changes and the opening tempo
      approximate or as words, note velocity, text below the staff, verse numbers, gradual dynamics as words,
      translation verses, one tuplet's number or bracket hidden, editorial dynamic, one mark's size. Not built:
      tempo range (rare for a learner, a second tempo on the mark), centred beam (Verovio centres a cross-staff
      beam itself), a dynamic's free words (a text mark below covers them). Waits: parenthesised chord symbols
      (a field on the saved chart). From the context menu, drag, text and algorithm audit
      (2026-12-11), built: lyrics above the staff, a whole verse typed at once, text on more than one line,
      underline and strikethrough, chord symbols every bar. Covered already: crosshairs (a dragged mark's dashed
      snap guides). Not built: show all handles (grips show on what is chosen, enough on a learner's score),
      polychords and modal chord symbols (a jazz arranger's, outside the learner's chord grammar). Third audit (2026-12-11), `SELECTION.md` and `NOTE_INPUT.md`: present already (filters, ⇧⌘A, ⌘G,
      Pitches mode as Lock duration, lock caret, scissors at every grid point, explode, invert/retrograde/rotate,
      audition). Built: a chosen note sounds at its velocity. Left: Tab through items at a position (Tab moves
      focus, the app's rule), Reduce and Map scale (an arranger's, not a learner's). `LAYOUT_ON_SCORE.md`: built Make into one system; present already (bars per line, system breaks, the line-end
      drag as Move bars, spacing, hidden empty staves); frames, page templates and graphic slices are an engraver's. `EDITING_BY_OBJECT.md`: present already (paste articulations, tremolo, dynamic intensity and alignment, pedal
      changes, bar-number changes, every popover's object). Waits: a tempo range (♩ = 120–132), a field on the opening
      tempo's saved data. `NOTE_ANATOMY_EDITING.md`: present already (noteheads and brackets, stems forced and hidden, secondary beam
      breaks, accidental brackets, tie styles, LV, articulation placement). Not drawable: fanned beams (Verovio 6.4
      ignores `beam@form`, checked from node). `PIANO_TRAINER_VS_DORICO.md` §5 (missing flows M1–M20) checked against the code: each is built now (cross
      staff, voices, filters, transformations, Go to bar, the rail's Search as the Jump bar, MIDI learn, middle C,
      page numbers, range warnings, retrospective record). Waits: per-chord hide/erase/alignment (a field on the saved chart), character styles in one text. Waiting on the owner: half-pedal changes (a pedal level on the event: saved data).
- [ ] [text] Text stored as Dorico stores it (owner, 2026-12-10, `text-and-drags.md` › Text as Dorico stores it):
  - [x] the board's Layout › Text styles as Dorico's paragraph styles with parents (6d6ba8ffd);
  - [ ] waits on the owner's word on saved data, as the 128th note does: the model (a song's text-style library
        replacing `PieceLayout.text`'s five parts) changes the pieces store's shape, so `PIECES_VERSION` bumps and
        every saved song moves to `pieces.v<old>` until read again; then page frames pointing at the song's info by
        token, a text mark naming its style, en and ru, both sizes walked.
- [ ] [keys] Dorico's key commands as a preset. Waits for the owner's word: Dorico's single letters (T tie, S slur, U
      scissors, R repeat, V voice, ; tuplet, 1-8 durations, , rest, ↑/↓ staff) collide with the typing piano (A to ',
      Z/X octave) and the rule "a letter alone is the piano's"; the preset needs the typing piano off while it is on.
- [ ] [notation][data] The 128th note (the tick grid doubled, every saved song kept). Waits for the owner's word on saved data:
      5040 ticks a quarter has no whole 128th; annotations' `at` and the layout's `rest-…-<tick>` keys are saved
      in ticks, and a store's version bump sets its old save aside and starts empty (`saved-store.ts`), so the
      finer grid would hide every learner's songs unless the stores learn to carry a save forward.
- Parked: Dorico's Note Spacing per column, Note Spacing Change from a point, and Staff Spacing per system
  (`dorico/score-editing/LAYOUT_ON_SCORE.md` L4.3, L6.3, L6.4): Verovio spaces the whole score from one set of values
  and ignores a bar's width; they wait on an engraver that takes them.
- Parked: MuseScore's per-bar Stretch ({ }): Verovio ignores a measure's width (tested 2026-12-10, identical note positions).
