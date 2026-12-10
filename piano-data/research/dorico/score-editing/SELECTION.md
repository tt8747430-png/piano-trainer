# Dorico 6 — selecting on the score

How a user selects in Write and Engrave modes, what a selection allows, how it is shown, and how the keyboard walks it.
Dorico 6.2.31, macOS, static analysis only (Dorico was not launched).

**Tags.**
- **E keys**: default shortcut in `Resources/keycommands_en.json` (Ctrl = ⌘, Alt = ⌥, Meta = ⌃ on a Mac).
- **E strings**: UI label in `Resources/l10n/strings_en.qm` (decoded; context class given).
- **E bin**: string, enum or RTTI class name in the app binary.
- **E prefs**: default in `../midi-and-staff/dorico-preferences-all.json` or `../options/view-options.json`.
- **E tut**: Dorico's own guided-tutorial text (`Resources/guidedtutorials/*.dorico`, `guidedtutorial_en.xml`).
- **I**: inferred, with the reason. **ND**: nothing in the bundle says.

Commands are given by ID; `../ui-flow/COMMANDS.md` has every one. Some display names in `../ui-flow/commands.json` are misaligned (e.g. `Edit.FlipItem` is named "Input Pitch [Pitch=F]" there); the IDs and keys here come straight from `keycommands_en.json`.

---

## 1. What a selection is

| # | Rule | Tag / source |
|---|---|---|
| S1.1 | Dorico has one selection model: a set of **items** (events, or parts of events such as one handle). There is no separate "passage" object as in Sibelius; selecting several notes across staves and bars gives a rhythmic range that commands treat as a passage. | E bin (`EventModelSelectionSpec`, `CoreSelectionUtils::EventSelectionVisitor`, `SingleEventSelectionVisitor`); I (no passage-type class found) |
| S1.2 | Selected items are drawn in **orange** `#ff8000`. Items linked to a selected item (linked dynamics and slurs, a chord symbol in several layouts) are drawn **blue** `#006cbf`. The caret uses the same orange. | E prefs `coloursPreferences.selectedColour`, `linkedSelectedColour`, `caretColour` |
| S1.3 | The status bar shows a **selection summary** (what is selected, its rhythmic position). | E prefs `statusBarPreferences.showSelectionSummary = true`; E bin `DoricoNoteSelectionSummaryRetriever`, `*PanelSelectionSummariser` |
| S1.4 | Write mode and Engrave mode select different things. In Engrave mode a selection is turned into "fragments" (pieces of an item on one system: a slur split over a system break is two fragments). | E bin `EngraveModeSelectionSpecTransformer`, `EventEdit.NavigateNextFragment` |
| S1.5 | Selection survives Undo/Redo and the view follows it. | E prefs `generalPreferences.followSelectionOnUndoRedo = true` |
| S1.6 | Selecting a note plays it (and the whole chord only if set). | E prefs `playbackPreferences.auditionNotesWhileEditing = true`, `auditionAllNotesInChordWhenAnySelected = false` |

## 2. Mouse selection

| # | Gesture | Result | Tag / source |
|---|---|---|---|
| S2.1 | Click an item | Selects it alone | E bin `Edit.SelectAtPoint` |
| S2.2 | ⌘-click | Adds or removes one item | I (Qt/Dorico convention; `AddToSelectionAction` exists, modifier ND) |
| S2.3 | ⇧-click | Extends a range from the first selection to the clicked item, across staves | I (as S2.2) |
| S2.4 | Drag on empty paper | Default tool is the **Marquee Select Tool**: a rubber-band rectangle selects everything inside. The other tool, the **Hand Tool**, scrolls the page instead. | E strings `EditingPreferencesWidget`: "Default click-drag behavior:" "Marquee Select Tool" / "Hand Tool"; E prefs `viewPreferences.defaultMouseClickToolType = 0`; E bin `MarqueeSelectionMouseState`, `DragScoreMouseState`, `Edit.PerformMarqueeSelection` |
| S2.5 | ⌥H | Toggles between the Hand and Marquee tools | E keys `UI.ToggleDefaultMouseClickTool` = ⌥H; E strings "Toggle between Hand and Marquee Tool" |
| S2.6 | The status bar shows the current tool | | E prefs `statusBarPreferences.showHandMarqueeTools = true` |
| S2.7 | Click areas for beams and stems are padded so thin lines are easy to hit | | E prefs `writePreferences.padBeamAndStemClickAreas = true` |
| S2.8 | Middle mouse button also changes the selection | | E prefs `writePreferences.middleMouseButtonChangesSelection = true` |
| S2.9 | A drag does not start until the pointer has moved 3 px | | E prefs `generalPreferences.dragDistanceThreshold = 3.0` (unit I: screen pixels, Qt's drag-distance convention) |
| S2.10 | ⌥-drag copies the dragged item | | E bin `AltCopyMouseState`; I (name) |
| S2.11 | Double-click an item edits it (reopens its popover, text editor or chord symbol). Double-click in Setup or Engrave mode switches to Write mode. | E strings "Double-click in Setup or Engrave mode switches to Write mode"; E prefs `mouseDoubleClickCanSwitchMode = true`; E bin `EventEdit.EditExisting*` (21 commands) |
| S2.12 | Double-click a chord symbol opens its kerning-pairs editor (preference) | | E prefs `doubleClickChordSymbolOpensKerningPairsEditor = true` |

## 3. Keyboard selection (Write mode, "music editable" context)

| # | Keys (Mac) | Command | What it does | Tag |
|---|---|---|---|---|
| S3.1 | ← / → | `EventEdit.NavigateLeft/Right` | Select previous / next item on the staff (note, rest, or an item of the same kind) | E keys |
| S3.2 | ⇧← / ⇧→ | `NavigateLeftExtend/RightExtend` | Extend the selection left / right | E keys |
| S3.3 | ⌘← / ⌘→ | `NavigateLeftBar/RightBar` | Select previous / next bar | E keys |
| S3.4 | ⇧⌘← / ⇧⌘→ | `NavigateLeftExtendBar/RightExtendBar` | Extend by a bar | E keys |
| S3.5 | ↑ / ↓ | `NavigateUp/Down` | Next note up or down in a chord, then on to the staff above or below | E keys; I (behaviour from the name pair NavigateUp vs NavigateUpNextStave) |
| S3.6 | ⌘↑ / ⌘↓ | `NavigateUpNextStave/DownNextStave` | Jump to the staff above or below | E keys |
| S3.7 | ⇧↑ / ⇧↓ | `NavigateUpExtend/DownExtend` | Extend the selection to the staff above or below | E keys |
| S3.8 | ⇧⌘↑ / ⇧⌘↓ | `NavigateUpExtendTop/DownExtendBottom` | Extend to the top or bottom staff of the system | E keys; E strings "Extend Selection Up to Top of System" |
| S3.9 | Tab / ⇧Tab | `EventEdit.NavigateNextItemSamePosition` / `Previous…` | Cycle through the items stacked at the same rhythmic position (note → dynamic → slur → text…) | E keys (Write mode); E strings "Navigate to Next Item at Position" |
| S3.10 | Tab / ⇧Tab (Engrave mode) | `EventEdit.NavigateNextFragment` / `Previous…` | Cycle the handles or fragments of the selected item | E keys (Engrave mode); E strings Engrave-mode notice: "use Tab to move between multiple handles, for example on a slur, tie, tuplet or octave line" |
| S3.11 | ⌘A | `Edit.SelectAll` | Select everything in the flow/layout view | E keys |
| S3.12 | ⇧⌘A | `Edit.SelectMore` | Grow the selection one level at a time | E keys; I (levels bar → staff → system → flow are ND in the bundle) |
| S3.13 | ⌘D | `Edit.SelectNone` | Deselect | E keys |
| S3.14 | Esc | `NoteInput.Exit` | Hides the caret; a second Esc deselects | E keys; I (second-press behaviour from the help overlay's `UI.Escape`) |
| S3.15 | — | `Edit.SelectToStartOfSystem`, `SelectToEndOfSystem`, `SelectToStartOfFlow`, `SelectAtEndOfFlow` | Extend to a boundary | E bin; E strings "Select To End Of Flow" |
| S3.16 | — | `Edit.SelectChordSymbols`, `AddChordSymbolsToSelection`, `SelectBarNumbers`, `AddBarNumbersToSelection`, `SelectComment` | Type-specific selection | E bin; E strings |
| S3.17 | ⌘G | `Edit.GoTo` | Go to bar, page, rehearsal mark, rhythmic position, location | E keys; E strings "Go To Bar...", "Go To Page...", "Go To Rehearsal Mark...", "Go To Rhythmic Position" |
| S3.18 | J | `UI.ShowJumpBar` | Type-to-run any command or go to a place (⌃1 commands mode, ⌃2 go-to mode) | E keys |

## 4. Filters (Edit › Filter, and the right-click menu's Filter)

| # | Rule | Tag |
|---|---|---|
| S4.1 | A filter narrows the current selection to one kind of item. The filter page has a **Select / Deselect** switch at the top: Select keeps only that kind, Deselect removes that kind. | E bin QML `ScoreContextMenuFilterPage` with `menuController.setFilterSelect()` / `setFilterDeselect()`; E strings "Select Only", "Deselect Only"; E bin `Edit.FilterBehaviour` |
| S4.2 | 96 filter targets, including: notes and chords, rests, every voice by name (Up-stem Voice 1–4, Down-stem Voice 1–4, slash voices), "Top Note or Single Notes" to "Fifth from Bottom", notes of a pitch, all sharps/flats/double/triple, dynamics (all, immediate, gradual), slurs, tuplets, text, text using a paragraph style, chord symbols, lyrics (by line, above/below, chorus, translation), clefs, key and time signatures, tempo (absolute, relative, gradual), playing techniques, ornaments, pedal lines, octave lines, lines, breaks (frame, system), note-spacing changes, suppressed playback, cues, comments, markers. | E bin `Filter.*` (list in `../ui-flow/COMMANDS.md` §Filter); E strings |
| S4.3 | Filter by "Specific Pitches..." opens a dialog | E strings `FilterNotesOfPitchesDialog` |
| S4.4 | Filters are reached from the menu bar's Edit › Filter, from the right-click menu and the jump bar; they have no default shortcuts | E keys (none bound) |

## 5. What a selection lets you do

| Selection | Typical actions (keys) | Tag |
|---|---|---|
| Notes | ⌥↑/↓ step, ⇧⌥↑/↓ chromatic, ⌘⌥↑/↓ octave; ⌥←/→ move by grid; ⇧⌥←/→ shorten/lengthen by grid; 1–9 new duration; . dot; 0/-/= accidental; articulation keys; S slur; N/M cross staff; ⌥N/⌥M move to staff; F flip; Return edit/start input | E keys; E tut "Editing notes" |
| Any notation (slur, dynamic, line, text) | ⌥←/→ moves it rhythmically, ⇧⌥←/→ lengthens or shortens a spanning item, Delete removes, F flips above/below, Properties panel edits | E keys; E tut "Adding slurs" |
| Several items | Properties panel shows only properties all selected items share, and by default only when one item kind is selected | E prefs `generalPreferences.showPropertiesOnlyForSingleSelectedEventType = true` |
| Nothing | Panels load the pointer; transpose applies to the whole flow | E strings "Please select at least one note, key signature, chord symbol or figured bass event, or make no selection to transpose the whole flow." |

## 6. Engrave mode selection

| # | Rule | Tag |
|---|---|---|
| S6.1 | Engrave mode cannot change content: "Any edits you make here are purely graphical"; to move an item rhythmically go back to Write mode. | E strings (DoricoStringTranslator, Engrave-mode notice) |
| S6.2 | Arrow keys walk the parts of an item; Tab walks its handles | E strings (same notice); E keys Tab = `NavigateNextFragment` |
| S6.3 | Which handles show is a View setting: **Drag handles for selected objects** (default) or **Drag handles for all objects**, plus 24 per-category toggles | E strings; E prefs `dragHandleViewOptions.dragHandlesViewState = kSelected`, `visibleDragHandleCategories = 4294967295` (all bits on) — list in `DRAG_INTERACTIONS.md` §1 |
| S6.4 | In the Staff Spacing tool, handles are on staves and systems; in the Note Spacing tool, handles are on every rhythmic column; in Frames, on frame edges | E bin `SpecialEditModeType` enum {kGraphical, kFrame, kStaffSpacing, kGraphicSlices…}, `DragSpacingMouseState`, `DragFrameMouseState` |
