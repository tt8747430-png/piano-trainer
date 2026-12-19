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
