# T9: one way to save a move, plan (written 2026-12-19, before code; also covers parity-18, item 78)

## How the reference apps do it

- **Dorico** (research/dorico/data-model/DATA_MODEL.md, "Any property can be global or scoped to one layout"):
  - An item's position is a property: an X/Y offset from its default, in staff spaces.
  - A property is **global** (every layout) or **local** (this layout only). The Properties panel has a
    Local/Global switch, and new edits in a part default to local.
  - Engrave-mode drags only offset. Re-attaching to another note is Alt+arrow in Write mode.
  - Reset Position removes the offset.
- **Sibelius** (research/sibelius/score-editing/EDITING_BY_OBJECT.md):
  - Inspector General X/Y in spaces, and Reset Position (⌘⇧P).
  - Dynamic Parts: a move made in a part stays local (shown orange); in the score it is global.
- **MuseScore:** Offset X/Y in spaces in the Properties panel. A change in a part is local to that part unless
  linked.

## Today: three ways to save a move

1. **Marks on notes and spans:** `NoteMarks.offsets`/`shifts` and `Span.offsets`/`shifts`, keyed by mark kind, in
   the song's music. These are global, and both `offsets` and `shifts` exist (y and x).
2. **Labels and bar items:** `LayoutFormat.labelShifts: Record<key, {x, y}>` per layout. Keys are built in
   `shared/lib/notation/label-shift.ts`: `b<bar>`, `s<section>`, `<kind><bar>`, `chord<tick>`,
   `rest-<staff>-<tick>`.
3. **Titles and text frames:** step 6's frames, with fixed boxes.

## End shape

- **One offset type:** `Offset { x, y }` in half staff spaces from the default position, as Dorico's units ×2,
  matching the app's grid.
- **Global moves live on the item** (note mark, span, rest mark, bar mark, chord symbol, text frame) as
  `offset?: Partial<Record<part, Offset>>`. `part` names a sub-item where an item has several: dynamic, text,
  articulation, the start or end of a span.
- **Local moves live on the layout,** as `LayoutFormat.moves?: Record<ItemRef, Partial<Record<part, Offset>>>`.
  `ItemRef` is a stable id for the item: notes have ids since T6, spans `from`/`to`, bar marks bar and kind, chord
  symbols their tick. A local move overrides the global one in that layout.
- **`labelShifts` goes:** every key becomes an `ItemRef` move, local to its layout as today.
- **`offsets` + `shifts` become one `offset`.**

## Behaviour

- **Drag:** a drag only offsets; ⌥-drag re-attaches to the note under the pointer (Dorico's Alt).
- **Properties:** Offset X/Y fields with a Local/Global switch. New moves in a part layout default to local, in
  the score to global, as Dorico does.
- **"Apply to all layouts":** turns a local move into a global one.
- **Reset Position:** removes the move in the current scope; Reset in all layouts removes both.
- **Text:** every text item moves in both axes, titles included (frames from step 6).

## Step

pt-pieces +1 and pt-history +1, run wherever the earlier steps run:

- `offsets`/`shifts` become `offset`.
- `labelShifts` becomes `moves`, with each old key mapped to its `ItemRef`.

Proof: catalog MEI identical. Tests cover each key kind, local over global, Apply to all, and Reset.

## T9 done 2026-12-20 (branch worktree-agent-a206304c2edcaca98)

Saved shape:

- **One `Offset { x, y }`** (`shared/lib/music/offset.ts`) in half staff spaces, **x right, y up** (Dorico's and
  MEI's sense). `PartOffsets = Partial<Record<part, Offset>>`. A note's marks hold `offset` (`NoteMarks.offset`,
  written in the note text as one word `off:kind=x;y+kind=x;y`, replacing `vo:`/`ho:`); a span holds `offset`
  (parts `slur`, `slurHead`, `slurTail`, `arch`, `hairpin`, `hairpinQualifier`); a pedal event's `place` is
  `offset` (its text `/x,y` is unchanged).
- **Local moves on the layout:** `LayoutFormat.moves: Record<ItemRef, PartOffsets>` replaces `labelShifts`
  (`shared/lib/notation/moves.ts`). ItemRefs: `<layer>@<tick>` (note marks, spans, rests, part = mark kind or
  `rest`), `pedal@<tick>` (`pedal`), `bar@<n>` (`label` and each bar-mark kind), `section@<n>` (`label`),
  `chord@<tick>` (`symbol`), `chords` (`row`), `verse@<n>` (`text`), `title`/`credits` (`text`). A local move
  wins over the item's own (`musicMoved`, applied in `notate` through `NotationLayout.moves` for the player and
  exports, and in the editor's `lineMusic`). A local move of 0,0 is kept when the item has a global one (it
  overrides it back to the default).
- Valibot: `offset-schema.ts` (`offsetSchema`, `partOffsetsSchema`, `movesSchema`; reach ±80, integers).

Step `movesBecomeOneOffset` = pt-pieces 43→44 (key 43; T10's recordings step stays at 44, PIECES_VERSION 45) and
`historyMovesBecomeOneOffset` = **pt-history 14→15** (moments are music snapshots holding these fields). One walk
(`moves-step.ts`, `movesUnified`) over the whole save: note texts (`[...]` words `vo:`/`ho:` joined into `off:`),
spans (`offsets`+`shifts` → `offset`), any `labelShifts` → `moves` with each key mapped to its ItemRef and its
height flipped to point up (unknown keys and zero moves dropped). Because it walks everything it covers songs,
flows, `songVersions`, versions' changes (`set.layouts`, flow `set.spans`, bar texts), `newLayout` and the
moments; it also runs last in `sharedMusicInBars` (shared links, imports, `readSharedSong`, catalog bodies).
`layerStaff`/`staffLayer`/`isHandLayer`/`isNoteLayer`/`Layer`/`NoteLayer` moved from `draft.ts` to `layers.ts`
(the step needs them and `draft.ts` imported back into the step chain at runtime). The old step 35 now writes
spans' `offset` itself.

Editor: `EditorState.moveScope` (`'global' | 'local'`, the score defaults to global as Dorico's full score);
actions `moveScope`, `moveToAllLayouts`, `resetPosition { everywhere? }`. Every offset edit (nudge, drag, arch,
slur/tie/beam ends, stem length) writes in the scope (`mark-edits.ts`: `markOffsetOf` shows local over global,
`movedLocally`, `positionReset`, `positionResetEverywhere` removes the item's own and every layout's,
`movedInAllLayouts` turns the score's local move into the item's own). Properties panel: a "Change in: This layout /
All layouts" switch (ru «Где менять: В этом макете / Во всех макетах»), and on the Offset row "Apply to all
layouts" (when moved locally) and "Reset in all layouts" (ru «Применить ко всем макетам», «Сбросить во всех
макетах»); the row's value says "in this layout" when local. Labels (bar marks, chords, rests, sections, verses,
title, credits) move in the layout only, as before; title and credits now move in both axes.
`shiftedLayout` → `movedLayout`, `LabelShiftsShown` → `MovesShown`, `useShiftGrab` → `useMoveGrab`,
`onLabelShift` → `onItemMove` (`MoveTarget { ref, part }`), `useHeadShift` → `useHeadMove`, `offsetOf`/`markShiftOf`
→ `markOffsetOf`.

Migrations: `20261220040000_content_schemas_moves.sql` (generated after merging develop 6b142eb11; ajv: all 635
snapshot bodies pass, a span `offset` and layout `moves` pass, span `offsets` and `labelShifts` are refused). **No
content migration**: no catalog body holds `vo:`/`ho:`, span offsets or `labelShifts` (snapshot searched), so
20261220040100 and its backup were not needed. Not applied.

Proof: catalog MEI (97: 96 pieces + `silent/choir`; parsePieceRecord → musicOf / publishedMusic → readDraft →
draftMusic → notate(score layout) → scoreToMei, real snapshot), merge base 5cef147a2 vs this branch: 97/97
identical (romashki throws the same error on both). Tests: `moves-step.test.ts` (note text, every label key kind,
spans, versions' changes, newLayout, the v43 carry-forward keeping the old save, history 14→15, shared music),
`move-scope.test.ts` (global on the item, local on the layout, local over global, local zero, span parts, Apply to
all layouts, Reset in this layout / globally / in all layouts, the reducer's scope, labels and bar reset),
`moves-notated.test.ts` (a layout's moves in the MEI over the marks' own, pedal included). tsc, cycles, eslint on
touched files clean; unit suite 191/191 files.

Left:

- Bar marks, chord symbols, rests and titles have no item-level (global) offset yet: they move per layout only.
- The editor edits the score layout only, so "local" means the full score; no part layout can be given a local
  move until the editor can show a part (the player already draws a part's moves, and Reset in all layouts clears
  them).
- Drag re-attach stays on ⇧-drag: ⌥-drag already copies a mark (Dorico's Alt-click), so it was not taken.
- ItemRefs key on ticks as before: inserting bars does not carry local moves along (nor did `labelShifts`); two
  voices' notes at one tick on one layer share a ref.
- The browser test projects (phone, laptop) could not start Chromium in this worktree; none of them covers this code.
