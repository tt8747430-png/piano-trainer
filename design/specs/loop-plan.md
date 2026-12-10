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

- Loop: stopped (owner, 2026-12-10: "stop i want you to continue loccaly on my computer now")
- Area: `score-editor`
- Item: [rotate] Dorico's rotate direction (`DIALOGS_AND_SCREENS.md` §30, steps and direction)
- Reached: the board done (CTXSUBS Transformations with Rotate Left · Rotate Right, menu height 830; ledger DORXFORM pending, unpublished); next the app: `rotateNotes(draft, layer, where, by: 1 | -1)` in `src/features/score-editor/model/notes.ts`, the `rotate` action carrying `by`, two items in `ScoreMenu.tsx`'s Transformations (en and ru), the browser at 402 and 1710; then the spec line and publish DORXFORM

## The owner's asks, verbatim (open)

- 2026-12-10: "add to the list also how the text is stored from the data models to use all patterns and implementations.
  check the data models and also the app flow and other pannels and buttons md and other ones. when you read, read
  correctly and say if you didnt read all or searched only what you thought is good in order to prevent misconceptions
  and wrong implementations" (read `piano-data/research/dorico/data-model`, `ui-flow/APP_FLOW.md`,
  `ui-flow/PANELS_AND_BUTTONS.md` and the rest of the folder in full, say what was read whole and what only searched;
  take how Dorico stores text (text styles, paragraph styles, the text item's model) into the editor's model and the
  board; first, before the app port)

## Queue (open)

- [ ] [rotate] Rotate Left · Rotate Right in the right-click menu's Transformations: board done, app next (see Now).

Ordered by priority (owner, 2026-12-10: "prioritize the things on the queue"): what blocks a push to `main` first, then
what the owner sees, then housekeeping, then what waits on the owner.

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
