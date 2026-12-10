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
- Item: [palette] Dorico's palettes copied precisely: groups, panel tabs, layout
- Reached: the app's laptop zones as the board (2d5de9ef2 to 1ff1b82e2: both zones, right-click submenus and Transformations, Panels · Popovers, free tiles a set number to a row, Bravura strip tabs, link blue, zone tone); next the rail's place to Accompaniment alone once Text, flags, pitch extras and mark moves have a zone or menu home

## The owner's asks, verbatim (open)

- 2026-12-10: "add to the list also how the text is stored from the data models to use all patterns and implementations.
  check the data models and also the app flow and other pannels and buttons md and other ones. when you read, read
  correctly and say if you didnt read all or searched only what you thought is good in order to prevent misconceptions
  and wrong implementations" (read `piano-data/research/dorico/data-model`, `ui-flow/APP_FLOW.md`,
  `ui-flow/PANELS_AND_BUTTONS.md` and the rest of the folder in full, say what was read whole and what only searched;
  take how Dorico stores text (text styles, paragraph styles, the text item's model) into the editor's model and the
  board; first, before the app port)
- 2026-12-10: "check the paletes md to check whether you ported correctly" (read
  `piano-data/research/dorico/palettes/PALETTES.md` against the boards and the app, fix every difference; first)
- 2026-12-10: "also you didnt finish the doricos palete port right and left arent the same as the dorico does" (the
  app still has one long scroll in a left panel: port Dorico's two zones as the board draws them, the left Notes
  toolbox and Notes panel, the right Notations panel one at a time with its strip at the window's edge; first)
- 2026-12-10: "but the layout of the for example dynamics is not the same like the pppp or other on dorico are not like
  in this grid like we do, make proper flexible and maintainable precise implementation of the dorico layout" (no
  boxed grid: Dorico's items sit free on the panel, a set number to a row per section, from one table)
- 2026-12-10: "but the contrast is not the same as with the doricos colors" and "but the icons are still much more
  different then doricos icons" (the zone's tones at Dorico's contrast steps; the icons drawn from Bravura, the font
  Dorico draws them in, whose glyph outlines Verovio ships)
- 2026-12-10: "and check also how its styles work how colors are managed, all depths and other thigns" (Dorico's
  styles: its colours and how they are managed, its depths (zones, panels, section heads, tiles, active and hover
  states), measured from the shots and read in the research folder; next after the strip icons)
- 2026-12-10: "copy also the tab icons and other icons precisely" (next after Repeat structures: the Notations
  toolbox strip's icons, the Panels and Popovers buttons, the tile icons, each from the shots 114 to 160)
- 2026-12-10: "i mean our research folder not only the documentation" (read: `research/dorico/ui-flow` APP_FLOW,
  UX_PATTERNS, PANELS_AND_BUTTONS; `palettes/PALETTES.md`; the shots in `reference-apps/dorico`)
- 2026-12-10: "research also from our research folder how the ui flow is and so on"
- 2026-12-10: "but research whether the tabs are really just like a button to jump to this section in one long strip or are
  these separate tabs"
- 2026-12-10: "and read also the documentation when you need to know what a specific icon does or other unknown things and
  not just discard this because it is not implemented or unknown and implement precisely"
- 2026-12-10: "use also the research folder for help and better understanding how the ui and tabs and groups work and so on"
- 2026-12-10: "now only regrouping, i want everything coppied preciselly also the tab and other layout" ("not only":
  Dorico's palette copied precisely, its panel tabs and layout too, not just its groups)
- 2026-12-10: "this is wrong because the images are already in the referenced apps" (on the Dorico palettes item
  said to wait for images: they are `piano-data/reference-apps/dorico`, 165 shots, the panels 128 to 165)
- 2026-12-10: "and i added to you all the palete of the dorico and also the structures and groupings and all the
  windows and tabs and group them better like it does or make a more intuitive layout" · "i mean the images" (the
  images did not reach the session; asked again; meanwhile `research/dorico/palettes`, `ui-flow` and the Dorico
  screens in `reference-apps/dorico` are the source.)

## Queue (open)

Ordered by priority (owner, 2026-12-10: "prioritize the things on the queue"): what blocks a push to `main` first, then
what the owner sees, then housekeeping, then what waits on the owner.

- [ ] [text] Text stored as Dorico stores it (owner, 2026-12-10, `text-and-drags.md` › Text as Dorico stores it):
  - [x] the board's Layout › Text styles as Dorico's paragraph styles with parents (6d6ba8ffd);
  - [ ] waits on the owner's word on saved data, as the 128th note does: the model (a song's text-style library
        replacing `PieceLayout.text`'s five parts) changes the pieces store's shape, so `PIECES_VERSION` bumps and
        every saved song moves to `pieces.v<old>` until read again; then page frames pointing at the song's info by
        token, a text mark naming its style, en and ru, both sizes walked.
- [ ] [palette] Dorico's palettes copied precisely (owner: groups, panel tabs, layout; the research folder and the
      documentation for every unknown icon, nothing dropped as unknown). Done on the boards: the regroup (v1112), the
      Notations panels one at a time from a vertical strip with Dorico's sections (v1113). Next, in order:
  - [x] the app: the same panels, strip and sections (`palette-categories.ts`, `EditorPalette.tsx`, the Keys files, en
        and ru), then both sizes walked (2d5de9ef2 to 1ff1b82e2);
  - [x] Holds and pauses complete: Dorico's eight fermatas, four breath marks, five caesuras (shot 148);
  - [x] Playing techniques › Keyboard complete (shot 150): Ped., Sost., una corda, retake, pedal levels ¼ ½ ¾ 1, con
        Ped., senza Ped., sopra, sotto, L.H., R.H., m.d., m.s., mano destra, mano sinistra, the hand signs;
  - [x] Clefs complete (shots 131 to 134): common, uncommon and archaic clefs, octave lines with loco;
  - [x] Tempo complete (138 to 141): tap tempo, the tempo-range slider, tempo equation, Dorico's 78 tempo words;
  - [x] Bars and barlines complete (147): insert bar rest, tick and short barlines;
  - [x] Repeat structures complete (145, 146): Dorico's tremolo set, numbered bar regions;
  - [x] Lines (159, 160): vertical lines, Dorico's line styles; Key signatures (135, 136): tonality systems;
  - [x] the left Notes panel and Notes toolbox as Dorico's (114 to 127, 117), against our top bar;
  - [x] Accompaniment out of every panel's head: its own place (decide from the rulings).
- [ ] [notation][data] The 128th note (the tick grid doubled, every saved song kept). Waits for the owner's word on saved data:
      5040 ticks a quarter has no whole 128th; annotations' `at` and the layout's `rest-…-<tick>` keys are saved
      in ticks, and a store's version bump sets its old save aside and starts empty (`saved-store.ts`), so the
      finer grid would hide every learner's songs unless the stores learn to carry a save forward.
- Parked: MuseScore's per-bar Stretch ({ }): Verovio ignores a measure's width (tested 2026-12-10, identical note positions).
