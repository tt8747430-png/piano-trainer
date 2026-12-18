# The consolidation plan, revised (Part 3)

The plan of `piano-data/archive/specs/consolidation.md` (2026-12-11 to 12-17), re-measured on `develop` at e374e836c
on 2026-12-17 and extended with the research (`competitors.md`, `research/`) and the left-behind review
(`left-behind.md`). Its principle stands: **computed things are code, authored things are content, managed things
live in the database; every thing has one model**, built-in and learner-made told apart by `owner` and
`visibility`, never by a second type.

Marks: **NEW** (not in the old plan), **CHANGED** (in it, now different), no mark = unchanged. Each entry keeps
**Found** (measured, with its source) apart from **Target** (the suggestion). Unverified claims say so.

Areas: A content and models · B features over the models · C the kit · D design tokens, as before; and three new
areas the research needs: **E the score data model** (NEW), **F analysis engines** (NEW), **G libraries of chords,
scales, progressions and pieces** (NEW). H holds the housekeeping the review found (NEW).

## Where the old plan stands (measured 2026-12-17)

| Part                          | Old state                                       | Found today                                                                                                                                                                                                                                                | Done        |
| ----------------------------- | ----------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| A1 scores one format          | progressions, chord sheets outside `PieceMusic` | still outside: `LibraryProgression` (11 files), `OwnProgression` (14), `ChordSheetEntry` (8); one `SECTION_KINDS` done; songs as Dorico structures (players, groups, layouts, a part beside the score) built                                               | ~40%        |
| A2 built-in and own           | `own-lessons` separate                          | still separate: `OwnLesson` in 42 files, `OwnCourse` in 33; `entities/own-lessons` exists                                                                                                                                                                  | 0%          |
| A3 collections                | one `Collection`                                | not started (`interface Collection` once, the library's)                                                                                                                                                                                                   | 0%          |
| A4 progress                   | done 2026-12-16                                 | done                                                                                                                                                                                                                                                       | 100%        |
| A5 references                 | one `ItemRef`                                   | not started (`ItemRef` in 0 files)                                                                                                                                                                                                                         | 0%          |
| A6 Markdown sources, catalogs | researched, ruled                               | machinery built: `content_sources`, `content_catalogs` (migration 20261217120000), Markdoc tags (`shared/lib/content-source/`), Administration › Texts and translations ported; **1 of 217 lessons** has a source, 0 courses (database, read 2026-12-17)   | ~25%        |
| A7 saved stores               | one step a version                              | holds: `createSavedStore` steps; `PIECES_VERSION` 31                                                                                                                                                                                                       | 100% (rule) |
| A8 no content in TypeScript   | the files went                                  | done: 585 published rows in 12 kinds (`content_items`); the `group` kind set aside 2026-12-17 and put back 2026-12-18 (T5b); one draft (`add`) left                                                                                                        | ~95%        |
| B1 routes 41 → ~15            |                                                 | 43 page folders                                                                                                                                                                                                                                            | 0%          |
| B2 widgets 45 → ~15           | gathered into 12 folders                        | 12 folders; one implementation each not done (`EditSheetLine`, `TrainerRunResults`, `FoundChordName` still beside their twins)                                                                                                                             | ~50%        |
| B3 features 42 → ~12          | gathered into 9                                 | 12 folders; inner duplicates wait on A2, A3, A5                                                                                                                                                                                                            | ~60%        |
| C kit 141 → ~25               | C1, C2 done                                     | 119 files in `shared/ui`; C3 measured, not built (`ConfirmDialog` in 25 files, `ActionMenu` 30, `MakeSheet` 12, `SettingsWindow` 19)                                                                                                                       | ~30%        |
| D tokens                      | the same-pixel half done                        | left: `rounded-thumb` 59, `-mark` 22, `-tile` 15, `-menu` 10; `elevation-*` 42; `text-[` 56, `leading-[` 16, `shadow-[` 49, `duration-<n>` 121, arbitrary breakpoints 16, hex literals 28, `z-[` 1 (counts: `rg -o` over `src/**/*.ts(x)`, tests excluded) | ~50%        |

Overall, weighting the 13 parts equally: about **42%** (the cloud session measured about 45% the same day, by a
different weighting).

## A. Content and models

### A1. Scores: one format, `PieceMusic` — CHANGED

Found: songs as Dorico structures are built (players, groups, score and custom layouts, a part beside the score,
`PIECES_VERSION` 31). Library progressions (`LibraryProgression`), own progressions (`OwnProgression`) and chord
sheets (`ChordSheetEntry`) still each reach a `Performance` through their own `Chart`. The compact notation is still
stored inside the song (note tokens), not only typed (data-models A0).

Target: progressions and chord sheets become `PieceMusic` with a `kind` (song, study, progression, sheet), as before.
**Changed:** the compact token text stays the stored form of a staff for now; moving to structured JSON is folded
into E (spanners, marks on rests), where each change carries saves forward. Doing both at once is the larger risk.

### A2. Built-in and own: one model each — unchanged

Found: `OwnLesson` (42 files), `OwnCourse` (33), `entities/own-lessons`. Target as before: `owner` and `visibility`
on one model; `own-lessons` folds into `lesson` and `course`.

### A3. Collections — unchanged

Target as before: one `Collection { id, kind, name, look, parent?, items: ItemRef[], owner, visibility }`.

### A4. Progress — done

### A5. References — unchanged

Target as before: one `ItemRef { kind, id }`. Found: nothing built.

### A6. Content as Markdown sources with a catalog per language — CHANGED

Found: the tables, the Markdoc tags and the Texts and translations editor are built; 1 of 217 lessons and 0 of 20
courses have a source (database, 2026-12-17). Target: **migrate the rest** (a script that writes each lesson's and
course's Markdown source and its Russian catalog from today's compiled rows, checked by compiling back to the same
row), then make the source the only way a lesson changes. **NEW:** lesson blocks that check playing (A9) are
Markdoc tags, so they land after the migration's tag schema, not before.

### A7. Saved stores and sync — unchanged (a rule)

### A8. No content in TypeScript — CHANGED (nearly done)

Found: 585 published rows in 12 kinds; the `group` kind set aside 2026-12-17 and put back 2026-12-18 as T5b; the draft course `add` left
(`left-behind.md` F13). Target: decide `add` (delete or finish); nothing else.

### A9. Lesson blocks that ask the learner to play — NEW

Found: 15 lesson block kinds, none checks playing (content §2.5); Tiny Instrument's 26 step types. Target: `play`
(the notes or chord asked, `registerMatters`, judged by the Wait-mode matcher) and `listen` blocks as Markdoc tags;
course steps with completion rules (`reachBPM`, `cleanRuns`, `accuracy`) after them (content rank 13).

### A10. Piece facts — NEW

Found: pieces carry no composer, era, opus, difficulty or licence (content §1.1). Target: `composer`, `era`, `opus`,
`difficulty`, `licence` on the piece record (schema, JSON Schema, parser), needed before any public-domain or choir
batch.

## B. Features over the models

### B1. Routes 41 → about 15 — unchanged (43 page folders today)

### B2. Widgets: one implementation each — unchanged

The twins named in the old plan still stand: `SheetLine`/`EditSheetLine`, `RunResults`/`TrainerRunResults`,
`ChordName`/`FoundChordName`.

### B3. Features — unchanged

The inner duplicates (three favourites, the removes with Undo) wait on A2, A3, A5. The three sharing backends become
one `shares` table keyed by `ItemRef`.

## C. The kit — unchanged order

C1 `Row`/`Group` and C2 `Choice`/`Picker` done. **C3 `Sheet`, `confirm()`, `Menu`** next (measured in the old plan;
today `ConfirmDialog` in 25 files, `ActionMenu` 30, `MakeSheet` 12, `SettingsWindow` 19, `SpeedDial` 2); then
**C4 `Button` and `Field`** (`RoundButton` 27, `NameField` 15, `SearchField` 13); then the rest (Bar, Notice, Tip,
Mark, Symbol, Keys, Progress, Grip). Each family through the canvas first.

## D. Design tokens — unchanged targets, CHANGED counts

Left (counts above): the radii `thumb`, `mark`, `tile`, `menu` onto `pill`, `control`, `card`, `sheet`; three
elevation levels; the off-scale sizes; `leading-[…]`; hairlines; breakpoints (16 arbitrary) and icon sizes; the one
`z-[…]`; the hex literals (28); then the lint rule. **NEW:** the canvas restructure's leftovers (colour literals in
the boards' JS, private kit names, the `PATIIFE` patch; `left-behind.md` F15) join D, since they are the same drift
on the canvas side.

## E. The score data model — NEW

From `research/data-models.md` B2 and the import rule ("imports keep everything", owner 2026-12-12).

| #   | Change                                                                                                                                                                | Found                                                       | Saves carried forward                                                                                |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| E0  | **Corpus check of marks:** `npm run corpus` compares dynamics, tempo and text positions, not only notes and words                                                     | the check compares notes and words (`specs/import.md`)      | no                                                                                                   |
| E1  | **Condensing by phrase, with voices** (Dorico): a group falls back to separate staves for a stretch where parts cross or divide                                       | `condense.ts`:21-23 refuses the group for the whole piece   | no (computed). Needs a spike: does Verovio draw a staff count that changes by system? **unverified** |
| E2  | **Marks on rests and a score-wide stream** for tempo, rehearsal and system text                                                                                       | `parse-staff.ts`:47 refuses; `read.ts`:1566-1574 moves them | only if marks move home                                                                              |
| E3  | **Meter and key at any bar**                                                                                                                                          | only at a section start; a meter change splits a section    | yes                                                                                                  |
| E4  | **Imports drop nothing** (`left-behind.md` F1): MIDI drums kept (a percussion staff or a drum track), each `leave()` in `musicxml/read.ts` replaced by a model change | `song-of-midi.ts`:131; `read.ts` 13 `leave()` calls         | per change                                                                                           |
| E5  | **Voices 3 and 4** (`left-behind.md` F2)                                                                                                                              | `MAX_VOICES = 2`                                            | no (the shape allows a voice number) **unverified**                                                  |
| E6  | **Text styles as Dorico stores them**: a song's paragraph-style library with parents, character styles in one text, page frames by token (`left-behind.md` F3)        | `piece-layout.ts`:179 `text?: TextStyle`                    | yes                                                                                                  |
| E7  | **Layout-scoped overrides** (hidden, offsets, stems, spelling per layout) and **stable anchors** (`labelShifts` by beat text, not raw tick)                           | per note for every layout; `labelShifts` by tick            | yes                                                                                                  |
| E8  | **Recording sync by bar**, several recordings a song                                                                                                                  | one start and one tempo                                     | yes                                                                                                  |
| E9  | **Playback dictionary as data** (mark → velocity, length, timing), seeded with Dorico's values                                                                        | constants in `schedule/marks.ts`:80-95                      | no                                                                                                   |
| E10 | **Spanners as start and end** instead of paired flags                                                                                                                 | flags on notes                                              | yes (large)                                                                                          |
| E11 | Later, only when content needs them: instruments under a player and divisi; flows; versions as shared music plus differences                                          |                                                             | yes                                                                                                  |

Also from the review: the Dorico sets still owed (F6), polychords and modal chord symbols (F5), the layout tools
(F4: spacing per line, frames, page templates), the editor review's pass 4 (F7). They are editor features over E,
listed in `tasks.md`.

## F. Analysis engines — NEW

From `research/chord-key-engines.md` §4.

| #   | Change                                                                                                                                                                | Found                             |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------- |
| F1  | **Golden tests** for the chord namer, both key finders and numerals, pinning today's readings                                                                         | no test ever existed              |
| F2  | **The score's key wherever a chord is named** (editor chord layer, Name chords, caret readout; the key at that bar)                                                   | `keys-played.ts`:13 passes no key |
| F3  | **Spelling and roots by the key** (symmetric chords, double accidentals as Dorico allows)                                                                             | G3                                |
| F4  | **"Name chords" as a windowed analysis** (window, duration and metric weight, pedal, minimum length, non-chord tones, write on change), options after Dorico's dialog | G7, G8, G20                       |
| F5  | **Chord symbols on MIDI import** (an import option)                                                                                                                   | G9                                |
| F6  | **Key over time** with confidence and runner-up, on import; modulation in chord lists                                                                                 | G10–G13                           |
| F7  | Dyads, shells and clusters named; rootless and sus readings as alternatives                                                                                           | G4–G6                             |
| F8  | Roman numerals for chromatic chords (N6, augmented sixths, vii°7/x, subV7, cadential 6/4, borrowed)                                                                   | G14                               |
| F9  | Live-input options; level-aware ranking; jam tolerance for added tones; modes in key-from-chords                                                                      | G15–G19                           |
| F10 | Microphone chords (Basic Pitch or chroma) — last, and only on the owner's word                                                                                        | §5                                |

## G. Libraries: chords, scales, progressions, pieces, sounds — NEW

From `research/content.md` §3.

| #   | Addition                                                                                                                                                                                        | Model change                                                 |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| G1  | **The choir's songs as pieces** (O noapte first, then by batch)                                                                                                                                 | none beyond A10; rights are the owner's (D6)                 |
| G2  | **Graded public-domain pieces** (Anna Magdalena Bach, Burgmüller op. 100, Gurlitt, Czerny op. 599, Schumann op. 68, Tchaikovsky op. 39; OpenScore Lieder CC0)                                   | A10                                                          |
| G3  | **A glossary EN/RU** (~150 terms first, our own definitions; 765 translations ready)                                                                                                            | a `term` kind                                                |
| G4  | **The missing scales** (~16) and a scale's real parent                                                                                                                                          | `scale.ts`: `parent` names its scale                         |
| G5  | **Chord vocabulary:** augmented sixths, `maj7sus4`, `7sus2`, `maj9#11`, …; the parser reads `omit`, `N.C.`, `add13`, `halfdim`, iReal's `^ h o`; `dim9`/`dim11` fixed; a difficulty per quality | rows in `QUALITIES`, a `difficulty` field                    |
| G6  | **Voicings as content** (shells, rootless A/B, drop 2/3, So What, quartal, gospel, Barry Harris)                                                                                                | a `voicing` kind                                             |
| G7  | Progressions with `songs` and `tempo`; more accompaniment styles (6/8, 12/8, gospel shuffle…) with triplet grids                                                                                | two fields; `stepsPerBeat` on a variation                    |
| G8  | Electric piano, organ and a brushes kit                                                                                                                                                         | `PitchedInstrument` members; MIT allowed (D8)                |
| G9  | Ear training: melodic dictation                                                                                                                                                                 | a trainer kind                                               |
| G10 | Tempo words (15 → 78), more score fonts; iReal Pro import                                                                                                                                       | data rows; chart model gains N.C., repeat-bar cells, endings |
| G11 | Pattern facts **Texture** and **Feel** for the Pattern filters (`left-behind.md` F9)                                                                                                            | two fields                                                   |

## H. Housekeeping found by the review — NEW

H1 tick the two `done.md` lines (F14); H2 the skills say Day only (F12); H3 the draft course `add` (F13); H4 the men's
choir song without a score (F11); H5 the per-answer record for Practice history (F10); H6 restore `DESIGN.md` from the
shipped app (`left-behind.md` S2) — the owner's call.

## Order (the owner's, 2026-12-18)

Settled in eight grilling rounds (verbatim in `.claude/loop/plan.md`); `tasks.md` holds the tasks.

1. **Consolidation and the data model first**, with music data out of TypeScript into JSON (A2, A5, A3, A1, E,
   the content-in-code table), one way to save a move, the imports fixed. Proper tests throughout, not thousands.
2. **Engines** (F), the owner's number 17 (key-aware naming and spelling) first.
3. **The engraver: Verovio improved** (speed, Magnetic Layout, Dorico's options and notation sets). No fork and no
   own engraver for now.
4. **Content** (G, A9, A10): play-and-check lesson blocks, piece facts, the glossary, everything found in other
   apps in our own words, sounds.
5. **The 3D piano** and the system text size.
6. **The lesson editor** (one inline Tiptap editor with a ribbon), then the Markdown sources migration (A6), then
   worksheets.
7. **Last:** graded public-domain pieces, rhythm by taps, borrowed chords and songs in this key, microphone chords.
8. **Postponed:** the design system (last of all), then the whole canvas; the kit (C) and visual tokens (D) wait for
   it; the other choir songs. The `group` kind is back in step 1 (T5b).
