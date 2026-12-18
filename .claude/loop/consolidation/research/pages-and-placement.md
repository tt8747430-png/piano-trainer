# Pages, sections and free placement: Dorico, Sibelius, MuseScore, Flat

Sources: R = `piano-data/example-data/research/`. Dorico: DM `dorico/data-model/DATA_MODEL.md`, DMP `dorico/library-data/MASTER_PAGES_AND_TEXT_STYLES.md`, DD/DE/DT `dorico/score-editing/{DRAG_INTERACTIONS,ENGINE_FROM_BINARY,TEXT_AND_CHORD_SYMBOLS}.md`; DOM p.N = Dorico Pro 6.2 Operation Manual (`books/steinberg/`), printed page. Sibelius: SD/ST/SL `sibelius/score-editing/{DRAG_INTERACTIONS,TEXT_AND_CHORD_SYMBOLS,LAYOUT_ON_SCORE}.md`, SM `sibelius/data-model/DATA_MODEL.md`, SLib `sibelius/library-data/LIBRARIES.md`, SDlg `sibelius/ui-flow/DIALOGS.md`; SR p.N = Sibelius Reference 2023.2 (resources.avid.com), printed page. MS/… = handbook.musescore.org/…. FD = R `flat/score-editing/DRAG_INTERACTIONS.md`. "Unverified" marks what I could not confirm.

## Facts

### 1. Page types

**Dorico**

- Each layout uses a page template set: one **First**, one **Default**, any number of **Custom** templates (e.g. a title page), plus a flow heading template (DOM p.710, p.713–715).
- Templates hold frames placed by margin constraints. Music frames pour systems through a frame chain; text frames hold `{@token@}` fields such as `{@projectTitle@}` (DM §5.1; DMP).
- **Blank page.** Engrave › Pages panel › **Insert Pages**: count, position, optional template. Without a template the pages are empty; each inserted page is a page override (DOM p.609–610).
- **Music or text on it:** draw a music, text or graphics frame with the Frames tool; a music frame joins a frame chain filtered by player and flow (DD §5; DOM p.748).
- **Worksheet staves:** "Show blank staves in frames" is for "educational worksheets"; no music can be entered on them (DOM p.607–608).
- **Flow headings** sit inside the music frame above each flow's first system and follow the music (DOM p.601, p.729).

**Sibelius**

- **Title page:** Layout › Document Setup › **Title Page** (or New Score) adds n blank pages with title and composer text on the first (SR p.637).
- **Blank pages elsewhere:** **Special Page Break** (⌘⇧Return on a barline) › "Number of blank pages" (SL §2; SR p.637).
- Blank pages take only **Blank page text** (a third text type, aligned to the page, "there are no bars on blank pages") and graphics; never music (ST §1; SR p.637).

**MuseScore 4**

- No page objects. **Vertical** (several texts/images), **text** (one text) and **horizontal** (between bars) frames sit in the system flow; new scores start with a title vertical frame (MS/formatting/using-frames-for-additional-content).

**Flat** has no free offsets and no page objects. Placement is chosen only above or below the staff (FD D0.7–D0.8).

### 2. Teaching material

**Sibelius Worksheet Creator** (File › Teaching)

- 1,726 worksheets in 295 categories and 27 empty **templates** (Flashcard, Naming/Matching, Scale Exercise, Weekly Practice Record…) (SLib; SR p.114).
- Wizard: material or template → paper size → student-sheet extras (date, name/class) and answer-sheet extras → search and question count → "Create answer sheet too" → side-by-side preview (SDlg `IDD_WORKSHEET_PAGE_*`; SR p.114–118).
- **Answer sheets work by voices.** The author puts the answers in a voice that is hidden on the student's sheet, for example intervals in voice 1 and answers as lyrics in voice 4. Two scores are made, the student's and the teacher's (SR p.118, p.121–122).
- **Add to Worksheet Creator** stores: name, title, teacher description, student instructions, curriculum level, how completed, group size, Random/Fixed questions, bars per question, questions per system, "Bar 1 is a box of possible answers", and the voices shown on each sheet (SDlg `IDD_SAVEWORKSHEETDIALOG`).

**Dorico** has no worksheet generator. It has blank-staff frames for worksheets and custom page templates (§1).

**MuseScore**: none found.

### 3. Sections and rehearsal marks

None of the three apps requires sections or rehearsal marks.

**Sibelius**

- Rehearsal marks are system objects in a re-lettering sequence; they **snap to barlines**, fine X in the Inspector (ST §12; SD T5).
- A "section" is a bar property, **Section end**, used for multi-movement scores (SM Bar `SectionEnd`; SR p.459).

**Dorico**

- Rehearsal marks (Shift-A) are system-attached, above the barline; an Engrave move "does not change the rhythmic positions" (DOM p.481, p.1565).
- The large divisions are **flows**, and each flow has a title and a heading (DM §4; DOM p.729).

**MuseScore**

- A rehearsal mark is system text added on a note with Ctrl/Cmd+M, named freely or sequenced A, B, C. It can be resequenced and used "to mark the various sections" (MS/text/rehearsal-marks).

### 4. Free placement and how it is stored

**Dorico**

- A move in **Write mode** changes rhythm. A move in **Engrave mode** changes only graphics (DD intro).
- An Engrave move is a property on the item: `kEventDx` and `kEventDy`, in staff spaces, a delta from the engraved default. Items with handles get one delta per handle, for example slur start, end and control points (DE §4).
- Each value has a context `{layoutID, frameChainID}`; −1/−1 means all layouts. "Locally" (the default) applies to the current layout and frame chain, "Globally" to all of them (DE §4; DOM p.786).
- **Reset Position** removes the property (DD G3.10).
- Collision avoidance runs per item type (DT A5, B4.7); frame text moves with its frame (DOM p.202–203).

**Sibelius**

- Every bar object has a `Position` (rhythm, in 1/256 crotchet) plus `Dx` and `Dy` in 1/32 space. `Dy` is measured from the middle staff line (SM §1).
- A drag **re-attaches** to the nearest note; ⌥-drag keeps the attachment; ⌘-drag bypasses Magnetic Layout (SD D0.5–D0.6). Titles/credits drag **vertically only**; lyrics and chord symbols move as rows (SD §5; ST §6).
- In a part, a moved object differs from the score. **Reset to Score Position** undoes that, and ⌘⇧P (**Reset Position**) undoes any move (ST §6).
- **Magnetic Layout**: per-type priority, avoid directions, gaps and groups; per object On/Off/Default; **Freeze Positions** stores the result (SL §9; ST §6.1).

**MuseScore**

- **Offset** X/Y in staff spaces from the style default (MS/formatting/positioning-of-elements).
- **Auto-place** avoids collisions. Dragging into a collision sets a negative minimum distance instead of turning auto-place off. Each property has a "⋯ › Reset" (MS/basics/properties-panel).
- Editing an item in a part marks it **desynchronised** (shown orange), with separate toggles for Position, Style and Text. Turning a toggle back on resyncs the item with the score (MS/basics/parts).

**Flat**: no free offsets (FD D0.7).

### 5. Where Piano Trainer stands (code read 2026-12-18)

- `ChartPiece.sections: readonly Section[]` is required, and each `Section` has a `kind` and `lines` (`src/entities/piece/model/types.ts:34`, `:127`).
- Per-note offsets are the marks `vo:` and `ho:` in `note-marks.ts:215`.
- Label moves are `labelShifts: Record<key,{x,y}>`, clamped to ±80, and stored in `layouts.score` (`piece-layout.ts:181`; `shared/lib/notation/label-shift.ts`; `features/edit-score/model/reset-positions.ts`). So they are already per layout, but only the score layout uses them.

## Suggestions (not facts)

1. **Section labels become optional rehearsal-style marks, not the song's skeleton.**
   - Music lives in one stream of bars.
   - A section label becomes `SectionMark { id, at: BarPos, kind?: SectionKind, label?: LocalText, sequence?: 'letters'|'numbers'|'none' }` in `piece.marks.sections`, which can be empty.
   - Attached to a bar, snaps to barlines; a time move (Write) is separate from a page move (Engrave).

2. **Pages are templates plus overrides** (the Dorico model, cut down to what we need).
   - `PageTemplate { id, kind: 'first'|'default'|'custom', frames: Frame[] }`.
   - `Frame { id, kind: 'music'|'text'|'image'|'blankStaves', box: {left?,right?,top?,bottom?,width?,height?} (mm from margins), chain?: string, content?: TokenText }`.
   - Tokens: `{title}`, `{composer}`, `{lyricist}`, `{arranger}`, `{copyright}`, `{page}`, `{student}`, `{date}`.
   - The layout gets `pages: { set: TemplateSetId, inserted: InsertedPage[], overrides: Record<pageIndex, Frame[]> }`.
   - `InsertedPage { id, after: number | 'start', template?: id }`, so a page with no template is a blank page.

3. **Built-in page kinds**, each one Custom template:
   - **title page**: title, composer and an image frame;
   - **text page**: one text frame, made with our document editor;
   - **blank page**;
   - **worksheet**: a music frame plus a `blankStaves` frame and name/date fields.
   - Notes go on any page that has a music frame. They are never a page property.

4. **Worksheets and lessons use Sibelius's voice rule.**
   - A layer, `visibleOn: 'both'|'student'|'answers'`, on lyrics, text and notes (voice).
   - Each one prints a student layout and an answer layout from the same piece.
   - Settings: `worksheet: { questions: 'fixed'|'random', barsPerQuestion, perSystem, answerBox: boolean }`.

5. **One placement record for everything**, replacing `vo:`/`ho:` and `labelShifts`.
   - `Placement { target: ItemRef, dx: number, dy: number }`, in staff spaces from the engraved default (Dorico and MuseScore).
   - Per layout `placements` (Dorico's "Locally" default); score-wide under `layouts['*']`.
   - Titles, credits and page text live in frames and move by `box`, in both directions.
   - Reset deletes the entry; dragging into a collision stores `avoid: false` (MuseScore's rule).

6. **Carry-forward** (one pure `createSavedStore` step, with a test; the old save is kept under `<key>.v<old>`):
   - Each `Section` becomes a `SectionMark` at its first bar, keeping `kind`, `n` and `label`. `lines` are concatenated into the bar stream.
   - `vo:`/`ho:` marks become `Placement` entries in `layouts.score`.
   - `labelShifts` become `placements`. Note that `labelShifts` are clamped units, not staff spaces, so they need a unit conversion. Unverified: which unit the ±80 values are in.
   - Credits become tokens in the default First template, so a song saved without pages renders exactly as before.
