# Consolidation: one model, one implementation of each thing

Owner, 2026-12-11: "what other data models should be consolidate"; "what else should we consolidate"; "research more
and then write the plan"; content goes to the database as Markdown, "all the scores should have the same format".

Research: `piano-data/research/_shared/content-and-testing-architecture/README.md` (how other apps keep content and
tests), the Dorico, Flat, Tiny Instrument, Metronaut, Chordio and ChordLab folders, and a read of `src` on 2026-12-11.
Every fact below was checked in the code; a path is where it was seen. Unchecked claims are marked **unverified**.

## The principle

Computed things are code (the kernel); authored things are content; managed things live in the database. Every
thing has one model, used by built-in and learner-made items alike, told apart by an `owner` and a `visibility`, never
by a second type. The database is where content is written; the app reads a published copy on the device (a bundled
snapshot plus updates), so a first launch works offline. This is what every offline app in the research does.

## Part A. Data models

### A1. Scores: one format, `PieceMusic`

Found:

- The editor saves `PieceMusic` (`entities/piece/model/history.ts:14`, `store.ts:59` `versions: Record<PieceId,
PieceMusic>`). `OwnSong extends PieceMusic` (`entities/piece/model/own.ts:8`). A built-in `ChartPiece` is what
  `PieceMusic` picks from, so built-in songs and own songs are already one model. `Score` in `shared/lib/notation` is a
  render model made by `notate`, never saved.
- Outside it: chord sheets (`ChordSheetEntry`, `entities/chord-sheet/model/types.ts:40`: text, draft, style, tempo,
  band settings), library progressions (`LibraryProgression`: major and minor lines, style, character), own
  progressions (`OwnProgression`: one line, minor, mode). Each reaches a `Performance` through a `Chart` and `arrange`.
- Two `SECTION_KINDS` lists disagree: the piece's (`entities/piece/model/types.ts:22`) and the chord sheet's
  (`shared/lib/arrangement/chord-sheet.ts:16`).
- Patterns are not music: they are `ArrangeOptions.pattern/rh/lh`. They stay a model of their own (A2).

Target: every score is `PieceMusic` with a `kind` (song, study, progression, sheet). One `SECTION_KINDS`. A
progression becomes a score of chord lines, keeping style, character and its major/minor pair as fields. A chord
sheet becomes a score plus a `band` field (part levels, count-in, plays, transpose; see C8), with its arranger marks
and variations added to `Section`. The compact notation (`C4/1 D4/1 |`, `C:1 Dm:2`) stays only as a way of typing
notes and of importing; it is parsed into `PieceMusic` and never stored. MusicXML and MIDI stay import and export.

Unverified: that chart-text repeats cover the chord sheet's `repeats`.

### A2. Built-in and own: one model each

Found:

| Thing       | Built-in id      | Own id         | Shape                                                                                                                                      |
| ----------- | ---------------- | -------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Lesson      | free string      | `own-lesson-N` | `OwnLesson = Lesson & { id }`, the same shape                                                                                              |
| Course      | free string      | `own-course-N` | different: `OwnCourse` has plain-string title, a `look`, lesson ids; `Course` has local text, shelf, stage, weeks, songs, embedded lessons |
| Pattern     | `PatternId` enum | `my-N`         | `OwnPattern` lacks `group` and `idea`; `patternBook(own)` already merges them                                                              |
| Progression | free string      | `mine-N`       | field names differ                                                                                                                         |
| Song        | free string      | `my-N`         | one model (A1)                                                                                                                             |

Own songs and own patterns both use `my-N` (`entities/piece/model/own.ts:6`, `entities/pattern/model/own.ts:11`).
Decided 2026-12-11: they stay `my-N`. Every reference goes through `ItemRef { kind, id }` (A5), so the kind tells them
apart, and renaming would rewrite ids in six saved stores and the cloud for no gain.

Target: one model per thing with `owner` (`built-in` or a learner) and `visibility` (private, group, public). `own-lessons` folds into `lesson` and `course`.

### A3. Collections

Found: the library's `SavedFolder` (`FolderLook`, `parent`, `songs`; `entities/library/model/types.ts:35-45`),
`OwnCourse` reusing `FolderLook`, the shared folder table (`shared_folders`: name, picture, paint, songs) and
`FolderShare`, a flat copy of `SavedFolder`. Song collections and books share four literal ids
(`SongCollectionId`, `BookId`). The practice library's `Arrangement` is different: an overlay that orders, renames and
hides a catalog, with no list of its own.

Target: one `Collection { id, kind, name, look, parent?, items: ItemRef[], owner, visibility }`. Kinds: folder,
course, book, set. My songs, own courses, shared folders and books become collections. The practice `Arrangement`
overlay stays as it is.

### A4. Progress

Found: one `pt-progress` store, written through `with*` reducers by every `record-*` feature. `earned` is rebuilt by
`withEarned` and kept for its dates; badges, levels and mastery are pure functions. Takes are recordings, not runs.

Target: little to merge. Fold the 1–5-line `record-*` wrappers into one `record-progress` feature. Check whether
`trainers.best` and `practised` duplicate `history` and `songs` (**unverified**) and derive them if so.

### A5. References

Found: `Step` (`lesson:`, `course:`, `piece:`, `chords:`, `scale:`; `entities/step/model/types.ts`) and `LessonLink`
(13 targets; `entities/lesson/model/types.ts:32-64`) are two reference types that overlap; `Course.songs: PieceId[]`.

Target: one `ItemRef { kind, id }`, used by lesson links, steps, collections and courses.

### A6. Content in the database, as Markdown

- Lessons: Markdown with directives, one row a lesson a language. The directives map one to one onto `LessonBlock`
  (`text`, `steps`, `note`, `chords`, `grid`, `scale`, `interval`, `notes`, `voicings`, `pattern`, `progression`,
  `variants`, `question`, `link`, `image`), plus inline tokens that can be tapped (`:note[C4]`, `:chord[Cmaj7]`), as
  Tiny Instrument's 45 token types do. A lesson points at a score by id (`::score{id=… bars=1-4}`).
- Scores: `scores (id, kind, owner, visibility, schema_version, body jsonb)`.
- Every row has a `schema_version`; the app reads only versions it knows. A parser checks each row when it is
  published and when it is read; `updatesLesson`'s shallow check goes. Publishing fails when a row does not parse or
  lacks `en` or `ru`.
- A snapshot of the published rows is bundled at build time; updates arrive by hash as now (`shared/api/content`).
- One editor in `/admin`: Markdown with a live preview through `lesson-view`, both languages side by side.

### A7. Saved stores and sync

Thirteen stores (`pt-pieces` v21, `pt-library` v9, `pt-progress` v13, `pt-settings` v77, `pt-chord-sheets` v3,
`pt-practice-library` v3, `pt-patterns` v1, `pt-own-lessons` v1, `pt-takes` v3, `pt-views` v2,
`pt-diagram-inversions` v1, `pt-notifications` v1, `pt-history` v1). Sync is already generic: `SYNCED_SAVES`
(`app/composition-root.ts:133`) mirrors each store as one row in its table. Each merge above is a version bump with a
`steps` function for every store it touches, so no learner's save is lost; `SYNCED_SAVES` and a migration follow.

### A8. No content in TypeScript

Owner, 2026-12-11: "i dont wnat any content like lesssons or cources and so on to be a ts file".

Found (`src/**/content`): about 30,300 lines of content in 308 `.ts` files.

| Content                                                                    | Files | Lines  | Becomes                                                                                                                       |
| -------------------------------------------------------------------------- | ----- | ------ | ----------------------------------------------------------------------------------------------------------------------------- |
| Courses (`entities/course/content`)                                        | 124   | 14,743 | A `courses` row (local title, shelf, stage, weeks, ordered `ItemRef`s). Each lesson embedded in a course becomes a lesson row |
| Lessons (`entities/lesson/content`)                                        | 54    | 8,449  | Markdown rows (A6)                                                                                                            |
| Pieces (`entities/piece/content`)                                          | 113   | 3,184  | `scores` rows, `PieceMusic` JSON (A1), plus the one `.m4a` moved to Storage                                                   |
| Patterns (`entities/pattern/content`)                                      | 9     | 2,098  | `patterns` rows (group, name, idea, right- and left-hand figures)                                                             |
| Own-lesson templates (`entities/own-lessons/content`, e.g. `two-weeks.ts`) | 2     | 816    | A course row marked as a template                                                                                             |
| Progression library                                                        | 2     | 532    | `scores` rows of kind `progression` (A1)                                                                                      |
| Exercises (`entities/exercise/content`)                                    | 2     | 483    | `exercises` rows (shelf, group, parameters)                                                                                   |
| Books, the chord-sheet seed                                                | 2     | 34     | `collections` rows (A3)                                                                                                       |

Content ids baked into types go too: `PATTERN_IDS`, `EXERCISE_IDS`, `BOOK_IDS`, `METHOD_BOOK_IDS`, `COLLECTION_IDS`.
They become strings checked when a row is read. Eight files outside `content/` name these lists; each must branch on a
field instead (`kind: 'method'`), never on a content id. Vocabulary the engine works with stays code: the figure ids,
`HAND_IDS`, `INTERVAL_GROUP_IDS`, `PRACTICE_RHYTHM_IDS`, chord qualities, scale kinds.

How it works after:

- **The source is Supabase.** It is edited in `/admin` (A6) and published with a `schema_version`. There is no content
  file in git; `scripts/export-content.mjs` and `seed-content.mjs` are used once to move what exists, then deleted.
- **One parser for each kind** (`lesson`, `course`, `score`, `pattern`, `exercise`, `collection`) in its
  `entities/*/model`. It turns a row into the typed model and refuses a bad one with the field that is wrong. This
  replaces the check `tsc` gives today, and `updatesLesson`, `readsAsProgression` and the other shallow guards go.
- **The build pulls the published rows** into a JSON snapshot that is bundled and precached. It is generated by
  `npm run content` and git ignores it, so the first launch works offline and a missing database never breaks a build
  with a snapshot already on disk. Updates arrive by hash, as now (`shared/api/content`).
- **New content asks first** (owner, 2026-12-11: "when an update is available should appear this update promtpt").
  Changed rows download in the background into IndexedDB, as now. Once they are all down, the app's own update banner
  appears (`app/update-prompt/UpdatePrompt.tsx`, `UpdateBanner`: "A new version is ready", Update, Later). It is one
  prompt for a new app and new content. If both are waiting, one Update installs both.
  - **Update** applies the kept rows (`applyKeptContent`) and re-reads the open screen. A lesson or song open
    mid-practice keeps its run and shows the new text from the next section.
  - **Later** hides the banner until the app comes back to the front, as it does now.
  - Until then the app keeps showing the content it had, so nothing changes under the learner's hands.
- **Development:** `npm run content` with a read-only key pulls the snapshot. Without it, the app runs on the last
  snapshot.
- **Backup and review:** a scheduled export of the published rows to Storage, and the `/admin` history of each row
  (who changed what, when). Git no longer shows content diffs.

Caveats:

- A wrong lesson is caught when it is published and when it is read, never when the app builds.
- The `/admin` editor must exist before the files go, or there is no way to change content.
- Translations live in rows; the check that `en` and `ru` both exist runs when a row is published.

## The rule for Parts B and C

A component, widget, feature or page exists once per **job**, not once per place it is used. Two things that differ
only in look, content or size are one thing with a prop, a slot or an option builder. Presets (`HandsSegmented`,
`InversionChoice`, `ConfirmDialog`) become plain functions that build props for the one component, not components.
Measured 2026-12-11: the kit has 141 components, 55 of them used in two files or fewer; 45 widgets; 42 features; 41
pages. Target: about 25 kit components, 15 widgets, 12 features, 15 pages.

## Part B. Features, widgets and pages

### B1. Pages: one route per job (41 → about 15)

| Route                       | Replaces                                                                                             |
| --------------------------- | ---------------------------------------------------------------------------------------------------- |
| `/$kind/$id` (item page)    | `piece`, `pattern`, `progression`, `exercise`, `lesson`, `course`, `shared-song`                     |
| `/edit/$kind/$id`           | `score-editor`, `lesson-editor`, `pattern-editor`, `progression-editor`                              |
| `/practice/theory/$subject` | `chords`, `scales`, `intervals`, `progressions`, `accompaniment`, `circle-of-fifths`, `chord-finder` |
| `/practice/tools/$tool`     | `metronome`, `tuner`, `chord-player`, `midi-settings`                                                |
| `/practice/$set` (a list)   | `exercises`, `practice`                                                                              |
| `/songs/$place`             | `songs`, `song-archive`, `public-library`, `groups`                                                  |
| `/play/$kind/$id`           | `player`, `trainer` (a trainer is the Player over generated music)                                   |
| `/doc/$page`                | `about`, `legal`, `how-to-use`                                                                       |
| kept                        | `learn`, `profile`, `account`, `settings`, `admin`, `search`, `check`, `not-found`                   |

### B2. Widgets (45 → about 15)

| Widget                                                                                       | Replaces                                                                                                                                                |
| -------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `score-view`: one renderer with modes (staff, chart, diagrams, lyrics, roll, print, preview) | `sheet-music`, `score-sheet`, `chord-chart`, `chord-views`, `chord-diagrams`, `pattern-music`, `song-preview`, `song-print`, `take-roll`, `piano-hands` |
| `player`: one transport, band, pace and hands over any score                                 | `practice-player`, `chord-player`, `trainer-board`, `score-band`, `transpose`, `run-results`                                                            |
| `player-setup`: one settings model for any score (C8)                                        | `player-setup`, `player-settings`, `trainer-setup`, `score-view-menu`                                                                                   |
| `explorer`: one shell, the subject plugs in its parts                                        | `chord-explorer`, `scale-explorer`, `interval-explorer`, `progression-explorer`, `chord-finder`, `tuner`                                                |
| `collection`: one list of items in folders, with arrange, sort, favourite, trash             | `song-library`, `practice-library`, `curriculum`, `piece-list`, `instrument-list`, `practice-pages`                                                     |
| `document`: one view and one editor for Markdown content                                     | `lesson-view`, `lesson-document`, `content-editor`, `style-editor`, `step-panel`                                                                        |
| `item-head`: the head of any item                                                            | `piece-cover`, `continue-action`                                                                                                                        |
| kept                                                                                         | `app-nav`, `search-palette`, `settings-screen` (with `bar-editor` folded in), `practice-days`, `tool-page`                                              |

Gathered 2026-12-11, each a folder of the widgets it took in with one `index.ts`: `score-view`, `player`,
`player-setup`, `explorer`, `collection`, `document`, `item-head`, and `bar-editor` into `settings-screen`; twelve
widgets (was 45). Left: making each one implementation, as the table says (one renderer with modes; one transport; one
explorer shell). The pairs found doing one job twice are named apart until then: `SheetLine` (the Player's) and
`EditSheetLine` (the editor's); `RunResults` and `TrainerRunResults`; `ChordName` and `FoundChordName`.

### B3. Features (42 → about 12)

| Feature                                                                                              | Replaces                                                                                                                                                  |
| ---------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `progress`: one command, `record(ref, result)`                                                       | `record-answer`, `record-reading`, `record-run`, `record-lesson`, `record-practised`, `mark-learned`, `track-achievements`, `reset-progress`              |
| `manage-items`: create, rename, move, duplicate, trash with Undo (`removeWithUndo`) on any `ItemRef` | `manage-library`, `manage-practice-library`, `manage-own-lessons`, `manage-patterns`, `manage-chord-sheets`, `manage-takes`, `annotate`, `score-comments` |
| `share`: a link, a group or public, on any `ItemRef`                                                 | `publish`, `share-song`, `share-folder`, `share-chord-sheet`                                                                                              |
| `playback`: transport, metronome, live keyboard, MIDI, tempo                                         | `practice`, `metronome`, `play-example`, `live-keyboard`, `live-tempo`, `keep-tempo`, `all-notes-off`, `connect-midi`                                     |
| `edit-score`: the score editor's machine, used by every score kind                                   | `score-editor`, `edit-piece`, `edit-original`, `song-versions`, `record-take`                                                                             |
| `files`: import, export, backup, offline copy                                                        | `song-files`, `backup-data`, `keep-on-device`                                                                                                             |
| `preferences`                                                                                        | `set-preference`, `remember-view`, `fold-section`, `choose-diagram-inversion`                                                                             |
| kept                                                                                                 | `trainer` (its question machine), `shortcuts-help`                                                                                                        |

Done 2026-12-11: `progress`, `preferences`, `files`, `share`, `playback`, `manage-items` and `edit-score`, each a
folder of the use cases it took in, one `index.ts`; with `trainer` and `shortcuts-help`, nine features (was 42).
Left: the commands inside them that do one job twice (three favourites, the removes with Undo) become one each as A2,
A3 and A5 give them one model to act on.

The three sharing backends (public library, shared chord sheets, groups) become one `shares` table keyed by
`ItemRef` once A2 and A5 land.

## Part C. UI kit: about 25 components

| Component                                                                                           | Absorbs                                                                                                                                                                                                                                                                                                    |
| --------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Row`: lead, title, detail, trail slots; `as` button, link, switch, check, select; swipe actions    | `RowButton`, `RowLink`, `ActionRow`, `RowFace`, `RowCheck`, `SwitchRow`, `PlaceRow`, `ChoiceRow`, `SettingField`, `SheetRowTrigger`, `PractiseRows`, `SwipeRow`, `NavMarks`, and `row-class`, `row-surface`, `library-row-class`, `row-actions`                                                            |
| `Group`: title, info, `fold`, `tone="danger"`                                                       | `SettingsGroup`, `GroupRows`, `RowGroup`, `SettingRows`, `MenuSection`, `SectionHead`, `FoldSection`, `PanelFold`, `DangerGroup`, `RowsLoading`                                                                                                                                                            |
| `Choice`: single or multiple; look `segmented`, `chips`, `tiles`, `cards`, `rows`                   | `Segmented`, `ChoiceChips`, `ChoiceTiles`, `ToggleChips`, `RadioCards`, `ChoiceCard`, `CheckedRows`, `PictureTiles`, `RoleTiles`, `ProgressionTiles`, `SheetLayoutPicker`, `SheetOption`, `ChordSizeField`, `CountSort`, `FilterChips`; presets `HandsSegmented`, `InversionChoice` become option builders |
| `Picker`: a list that is inline, a popover or a sheet by size; single or multiple                   | `Dropdown`, `DropdownTrigger`, `MultiDropdown`, `OptionItems`, `Listbox`, the `pickers` folder's shells                                                                                                                                                                                                    |
| `Sheet`: a phone sheet, a laptop dialog or a popover (`at`); `Sheet.Head`, `Sheet.Foot`             | `MakeSheet`, `NewSheet`, `FormDialog`, `FilterSheet`, `PanelPopover`, `SettingsWindow`, `SheetPage`, `PhonePage`, `PhoneMenuPanel`, `PhoneScorePage`, `WindowHeader`, `SheetTitle`, `SheetEndText`, `SheetCredits`                                                                                         |
| `confirm()`: a function over `Sheet`                                                                | `ConfirmDialog`, `Confirmer`, `confirm.ts`                                                                                                                                                                                                                                                                 |
| `Menu`: trigger `more`, `new`, `fab`, `dial`                                                        | `ActionMenu`, `MoreMenu`, `NewActions`, `FloatingActions` (`Fab`, `SpeedDial`), `ActSearch`                                                                                                                                                                                                                |
| `Button`: shape `round`, `pill`, `key`, `text`; `render` for a link; icon presets play, heart, back | `RoundButton`, `RoundLink`, `ButtonLink`, `BackButton`, `PlayButton`, `PlayToggle`, `PlayLabel`, `HeartToggle`, `NameHeart`, `ToolKey`, `SheetPill`, `ShowAll`, `ChordButton`                                                                                                                              |
| `Field`: text, name, search, number, password, email; validate as typed                             | `NameField`, `FormField`, `TypedField`, `DialogField`, `SearchField`, `InlineText`, `PositionField`, `Labelled`, `PageName`                                                                                                                                                                                |
| `Stepper` and `Slider`                                                                              | `Stepper`, `TempoSteps`, `VolumeSlider`, `PanSlider`                                                                                                                                                                                                                                                       |
| `Bar`: top (header), bottom (dock), floating (pill)                                                 | `ScreenHeader`, `ScreenBarProvider`, `Toolbar`, `Docked`, `SelectDock`, `FloatingBar`, `FloatingPieces`, `Pinned`, `PhoneBand`, `Band`, `Rail`                                                                                                                                                             |
| `Notice`: tone info, filtered, error, empty                                                         | `Notice`, `FilteredNotice`, `Problem`, `NotFound`, `Said`                                                                                                                                                                                                                                                  |
| `Tip`                                                                                               | `InfoTip`, `HoverTips`, `setting-tip`                                                                                                                                                                                                                                                                      |
| `Toast`                                                                                             | `Toaster`, `say`                                                                                                                                                                                                                                                                                           |
| `Mark`: check, learned, rank, tile, kind                                                            | `CheckMark`, `LearnedBadge`, `RankMark`, `TileMark`, `KindTile`                                                                                                                                                                                                                                            |
| `Symbol`: chord text, lead, raised, glyph                                                           | `ChordText`, `LeadSymbol`, `RaisedSymbol`, `Glyph`, `CountInBeat`                                                                                                                                                                                                                                          |
| `Keys`: a key diagram, full or mini, or an inversion stack                                          | `KeyDiagram`, `MiniKeys`, `InversionGlyph`                                                                                                                                                                                                                                                                 |
| `Progress`: bar or ring                                                                             | `ProgressMeter`, `ProgressRing`                                                                                                                                                                                                                                                                            |
| `Grip`: loop, resize, drag                                                                          | `LoopGrip`, `ResizeGrip`, `DragHandle`                                                                                                                                                                                                                                                                     |
| kept                                                                                                | `Avatar`, `ThingHead` (into `item-head`), `Skeleton`, `LazyScoreView` (into `score-view`), `PageCanvas`, `MagicMargin`, `RouteState`                                                                                                                                                                       |

### C1. `Row` and `Group`, measured (2026-12-11)

Read from the source of the 27 components (the app's kit; no canvas board yet).

Found:

- **A core already exists:** `RowButton`, `RowLink`, `RowCheck` and `ChoiceRow` are `ROW_CLASS` + `RowFace`.
  `ActionRow` and `SheetRowTrigger` are drifted copies of it.
- **Five row heights:**

  | Height    | Where                                                 |
  | --------- | ----------------------------------------------------- |
  | 48        | `ROW_ROOM`                                            |
  | 44        | `SheetRowTrigger`, `FoldSection`'s trigger            |
  | 56        | `PanelFold`                                           |
  | 64 and 80 | `ROW_BODY`, `PlaceRow`                                |
  | 64        | `RowsLoading`'s skeleton, which stands in for 48 rows |

- **Four paddings:** `ps-4 pe-3` (`ROW_ROOM`, `GroupField`), `px-2` (`SheetRowTrigger`), `px-4 py-3` (`GroupChips`),
  `pl-2`/`pl-3` (`ROW_BODY`).
- **Off the 4/8 scale:** `py-1.5` (`ROW_ROOM`, 6px), `p-1.5` (`RowGroup`), `py-2.5`/`-my-2.5` (`FoldSection`, 10px).
- **Two radii for the same list:** `rounded-control` (`ChoiceList`) and `rounded-card` (every other list).
- **Two fades:** 200ms (`ROW_CLASS`) and 150ms with an instant hover (`SheetRowTrigger`).
- **Seven group heading styles for one job:**

  | Style                                  | Where                                                               |
  | -------------------------------------- | ------------------------------------------------------------------- |
  | `caps` (13px)                          | `SettingsGroup`                                                     |
  | `text-xl font-bold`                    | `SettingsGroup`'s headed form, `SectionHead` (the same thing twice) |
  | `text-sm font-semibold muted`          | `MenuSection`                                                       |
  | `section-head` (14px)                  | `PractiseRows`                                                      |
  | `text-base font-semibold`              | `PanelFold`                                                         |
  | `text-[0.8125rem] font-semibold muted` | `PanelField`                                                        |
  | `text-sm muted`                        | `GroupChips`                                                        |

- **Danger written twice:** `RowButton destructive` and `ActionRow danger`.
- **The library row** restyles `RowFace` from outside with descendant selectors (`ROW_LIBRARY_FACE`) instead of a prop.

Target:

- **`Row`** is one component: `RowFace` plus `as` (`button`, `link`, `check`, `switch`, `select`, `static`), `tone`
  (`default`, `link`, `danger`), `size` (`row` 48, `place` 64) and swipe actions.
  - It replaces `ActionRow` (`tone="link"`), `SheetRowTrigger` (`as="select"`), `PlaceRow` (`size="place"`) and the
    library face (a `size` and a `detail` line, no outside selectors).
  - One room: 48 high, `ps-4 pe-3`, `py-2` (6px snaps to 8), `gap-3`, `rounded-card`, a 200ms fade.
  - `SettingField` stays: a label over a control, not a row.
- **`Group`** is one component: `title`, `info`, `level` (`section` = `text-xl font-bold`, `list` = `caps`), `fold`,
  `tone="danger"`, `footnote`, `loading` (skeletons at the height of its rows) and `surface` (`card` or `bare`).
  - It replaces `SettingsGroup`, `SectionHead`, `MenuSection`, `PractiseRows`, `RowGroup`, `SettingRows`,
    `DangerGroup` and `RowsLoading`.
  - `FoldSection` and `PanelFold` become `Group fold` (fold trigger 48 high, no negative margins).
  - `PanelField` and `GroupChips` take the `list` heading; the 13px literal becomes the `caps` utility.
  - The gap between a heading and its rows is 8; between groups, 24.

Delete: `PianoPictures` (exported, never used), `FloatingBarButton` and `FloatingBarPlay` (used nowhere).

Each merge goes through the canvas first (`design-consistency`, then the board, then the kit; `owner-way`, Port from
the board's code), and keeps every behaviour the merged components had: the list of what each one did is written in
the merge's commit.

## Part D. Styles: one token for each decision

Measured in `src` on 2026-12-11 (Tailwind classes in `.ts`/`.tsx`; `styles/theme.css` has 71 `@utility`s).

| Decision         | Found                                                                                                                                                                                                                                                            | Target                                                                                                                                                                                                                       |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Type sizes       | Arbitrary sizes outside the scale: `text-[0.9375rem]` 33×, `text-[0.8125rem]` 13×, `text-[13px]` 4×, `text-[15px]` 3× (the same 13 and 15 written two ways), plus 1.0625, 1.1875, 1.375, 1.5, 1.875, 2.25, 2.5, 3.5rem                                           | A named type scale in `tokens.css` (caption 13, subhead 15, body 16, title 17, heading 20, display 28/36/56), each with its line height; no `text-[…]`                                                                       |
| Line height      | `leading-[normal]` 50×, and 1.05, 1.15, 1.4, 1.45, 3.1875rem                                                                                                                                                                                                     | Line height comes with the type step; no `leading-[…]`                                                                                                                                                                       |
| Motion           | 12 durations: 0, 75, 80, 100, 120, 150, 160, 180, 200, 250, 300, 450ms (`duration-150` 130×, `duration-0` 117×, `duration-200` 43×)                                                                                                                              | Three motion tokens: `instant` (0, hover in), `quick` (150, hover out and press), `move` (250, sheets and panels); the reduced-motion query is already one constant (`REDUCED_MOTION`, `shared/lib/use-media-query.ts`)      |
| Hairlines        | 47 different `shadow-[…]` values, mostly the same 1px border line written as inset top, bottom, left, all round, or outside                                                                                                                                      | Four utilities: `line-t`, `line-b`, `line-s`, `ring-line`, beside the existing `rows-line` and `rows-hairline` (which also overlap: one goes)                                                                                |
| Elevation        | `elevation-1`, `-2`, `-3`, `-float`, `-thumb`, `-menu`, `layer-shadow`, `window-shadow`, `glass`, `glass-menu`, `glass-honey`, `dial-card`                                                                                                                       | Three levels (`raised`, `floating`, `overlay`) plus one `glass`; the rest map onto them                                                                                                                                      |
| Radius           | 11 radius names: `pill` 223×, `control` 190×, `thumb` 57×, `card` 46×, `mark`, `tile`, `sheet`, `menu`, `key`, plus `rounded-full` and `rounded-lg` beside `pill`                                                                                                | `pill`, `control`, `card`, `sheet`, and `key` for the piano. `full` and `lg` go; `thumb`, `mark`, `tile` and `menu` map onto the four by size                                                                                |
| Layers           | `z-0`, `1`, `10`, `20`, `30`, `40`, `50`, `60`, `z-[19]`, and a toast calc                                                                                                                                                                                       | A named z scale (`base`, `sticky`, `bar`, `dock`, `sheet`, `menu`, `toast`); `z-[19]` goes                                                                                                                                   |
| Breakpoints      | `lg:` 475×, `sm:` 69×, `md:` 21×, `xl:` 11×, plus 7 arbitrary widths (`max-[39rem]`, `min-[380px]`, `min-[440px]`, `min-[25rem]`, `max-[9.5rem]`); six media hooks (`LAPTOP`, `PHONE_UPRIGHT`, `LANDSCAPE_PHONE`, `WIDER_THAN_PHONE`, `WIDER`, `REDUCED_MOTION`) | Two sizes, as the rules say (phone, laptop at 48rem = `lg`), each as one breakpoint and one hook. A narrow-phone step only where a board shows one. Width tweaks inside a component use container queries, not screen widths |
| Icon sizes       | `size-2`, `3`, `3.5`, `4`, `4.5`, `5`, `5.5`, `6` for icons; `size-9`, `10`, `11` for their buttons                                                                                                                                                              | Three icon sizes (16, 20, 24) and two hit sizes (40 dense, 44 touch)                                                                                                                                                         |
| Focus            | `-outline-offset-3` 79×, `outline-offset-2` 7×                                                                                                                                                                                                                   | One focus utility for inside and one for outside, named                                                                                                                                                                      |
| Colour literals  | 29 hex or `rgb()` literals in `.ts`/`.tsx`                                                                                                                                                                                                                       | Each becomes a theme colour (`shared/config/theme-colors.ts` and the CSS variables), or is a music colour with a name                                                                                                        |
| Class constants  | 26 exported class-string constants (`ROW_CLASS`, `ROW_ROOM`, `ROW_CARD`, `ROW_FLAT`, `ROW_BODY`, `ROW_CONTROL`, `ROW_LIBRARY_FACE` and others)                                                                                                                   | They go once their component merges (Part C); a style lives in its component or in a `@utility`, never in a string exported for others to paste                                                                              |
| Layout utilities | 25 padding and position utilities for safe areas, bars, docks and sheets (`pb-safe`, `pb-safe-2`, `pb-safe-4`, `pb-docked-`, `pb-foot-`, `pb-sheet-foot`, `pb-sheet-keyboard`, `bottom-docked`, `bottom-over-floating`, `pt-pinned`, `top-screen-bar` …)         | One set per edge, driven by CSS variables that `Bar` (Part C) sets: `--bar-top`, `--dock-bottom`, `--safe-*`                                                                                                                 |
| The canvas       | The boards' generators write their own literals (px, hex, radii 12 and 14 for one list) apart from the app's tokens                                                                                                                                              | The canvas kit reads the same token file as the app (generated into `calm_kit.py`), so a board and its port cannot disagree                                                                                                  |

Order for styles: tokens first (type, motion, radius, z, elevation), each as one change that maps every use, then
the hairline and layout utilities, then the canvas reading the token file. A lint rule then refuses `text-[`,
`leading-[`, `shadow-[`, `rounded-[`, `z-[` and `duration-` outside the token names.

## Order

0. **Tokens (Part D)**, before the kit merges, so each merged component is written on the tokens.
   Done 2026-12-11, to the same pixels: 13 and 15 as `text-footnote`/`text-subhead`; `rounded-full` and shadcn's
   radii as `pill`/`control`; the app-wide layers `z-dock`, `z-bar`, `z-layer`, `z-toast`; `leading-natural` (also as
   `/natural`); the border hairline as `line-t`, `-b`, `-s`, `-e`, `-in`, `-out`; named sizes where a line height sits
   beside them. Done and seen to change, each by a step the plan's targets set: motion onto `duration-quick` (150)
   and `duration-move` (250), so 200ms fades are 50ms quicker and a toast's 300 is 250; the editor's ink shadows, the
   dragged tile and the loupe onto `elevation-float`, `elevation-1`, `elevation-thumb` and `layer-shadow`, which also
   carry them into Night. Left, as they change what is seen and go through the canvas: `thumb`, `mark`, `tile`,
   `menu` onto the four radii; three elevation levels; the off-scale sizes (18, 19, 36, 40, 56) and a size set alone;
   about ten `leading-[…]` (`ScreenHeader`, `FoundChordName`); the hairline in `--color-hairline`
   (`SearchPalette`); breakpoints and icon sizes; local z values (`z-[19]` in `EditActs`); the lint rule. Widgets that
   import each other since they were gathered (`collection` with `document`, `item-head` and `explorer`) are
   untangled as each becomes one implementation.
1. **The kit (Part C)**, family by family: `Row` and `Group`, then `Choice` and `Picker`, then `Sheet` and `Menu`,
   then `Button` and `Field`, then the rest. Each family is one change through the canvas.
2. **Scores (A1):** one `SECTION_KINDS` (done 2026-12-11, in `shared/lib/arrangement`); progressions and chord sheets into `PieceMusic`; the compact notation only for
   input. Then `score-view`, `player`, `edit-score` and `playback` (B2, B3).
3. **Content to the database (A6, A8):** every `content/` folder emptied; the `scores` and `lessons` tables with `schema_version`, the Markdown grammar and
   parser, the 54 lessons converted (each must give back the same blocks), the build-time snapshot, `document` (B2).
4. **Built-in and own (A2):** one model each, `own-lessons` folded in. Then the item and edit routes
   (B1).
5. **Collections and references (A3, A5):** `Collection` and `ItemRef`; then `collection`, `manage-items` and `share`.
6. **Progress (A4):** `progress`, and the derived fields checked.

Every step that changes a saved shape bumps its store's version with a `steps` function. The score editor and the
Player belong to the loop running now; the steps that touch them wait until it ends or are taken up by it.
