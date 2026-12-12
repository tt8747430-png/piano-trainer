# Dorico 6 — the right-click menu and the Properties panel

Tags as in `SELECTION.md`.

---

## 1. The score's right-click menu

| # | Rule | Tag |
|---|---|---|
| C1.1 | Right-click on the score opens a context menu built for the current selection by a model/controller pair. There are two menu IDs: a fixed score menu and a dynamic one. | E bin `ScoreContextMenuModel`, `ScoreContextMenuController`, `kScoreContextMenu`, `kScoreDynamicContextMenu` |
| C1.2 | The menu is drawn in QML: a list of items (each dispatches a command ID) and pages for submenus; the Filter page has a Select / Deselect switch at its top. | E bin QML `ScoreContextMenuPage.qml`, `ScoreContextMenuFilterPage.qml` (`menuController.dispatchCommand`, `objectChosen`, `setFilterSelect`, `setFilterDeselect`) |
| C1.3 | Geometry: 200 px wide, up to 400 px tall, 28 px items (desktop); 40 px items on a touch device | E bin theme constants `contextMenuWidth: 200`, `contextMenuItemHeight: 28/40`, `contextMenuMaximumHeight: 400` |
| C1.4 | The items mirror the Edit and Write menus and are filtered to what applies to the selection; with nothing selected it offers the creation items (Notations) | I (submenu IDs are the Edit menu's; Dorico's manual says the context menu repeats the Edit menu) |

### 1.1 Submenus that can appear (exact IDs and labels)

| Submenu ID | Label | Contents (exact labels where found) | Tag |
|---|---|---|---|
| `kEditNotationsSubmenu` | Notations | every popover/panel creation command | E bin; E strings "N&otations" |
| `kEditFilterSubmenu` | Filter | 96 filters + Select Only / Deselect Only | E bin |
| `kEditStemSubmenu` | Stem | Force Stem Up, Force Stem Down, Remove Forced Stem, Force/Custom/Reset Centered Beam | E strings |
| `kEditBeamingSubmenu` | Beaming | Beam Together, Split Beam, Make Unbeamed, Split Secondary Beam, Reset Beaming | E strings |
| `kEditSetPartialBeamDirectionSubmenu` | Set Partial Beam Direction | Left, Right | E strings |
| `kEditCreateFannedBeamSubmenu` | Create Fanned Beam | Accelerando/Rallentando (Two/Three Lines) | E strings |
| `kEditStemletsSubmenu` | Stemlets | Force / Suppress Stemlet Beam | E strings |
| `kEditOttavaLineSubmenu` | Octave Line | Add Corner, Make Angled, Remove Corner/Angle | E strings |
| `kEditPedalLineNotchSubmenu` | Pedal Lines | Add Retake, Add Change to 1/4 … 1, Remove Retake, Merge, Split | E strings |
| `kEditDynamicsSubmenu` | Dynamics | Group Dynamics, Ungroup, Remove from Group, Align Dynamics, Link/Unlink | E strings |
| `kEditChordSymbolsAndDiagramsSubmenu` | Chord Symbols and Diagrams | visibility, capo, diagram variants | E strings |
| `kEditChordSymbolLinesSubmenu` | Line of chord symbols | First … Fifth line | E strings |
| `kEditCrossStaffSubmenu` | Cross Staff | Cross to Staff Above/Below, Reset to Original Staff | E strings |
| `kEditBarNumbersSubmenu` | Bar Numbers | Add Bar Number Change... | E strings |
| `kEditStaveSizeSubmenu`, `kEditStaveSubmenu` | Staff Size, Staff | 100/75/60 %, Custom; Add Staff Above/Below, Ossia, Remove | E strings |
| `kEditTextSubmenu` | Text | Change Paragraph Style..., Change Text to System Text, Edit Font... | E strings |
| `kEditVoiceSubmenu`, `kEditChangeVoiceSubmenu` | Voices, Change Voice | Swap Voice Order, Toggle Voice Direction, Swap Voice Contents, Change Voice to … | E strings |
| `kEditRhythmicSlashesSubmenu` | Rhythmic slashes | Normal Notes, Slashes with Stems, Slashes without Stems | E strings |
| `kEditPasteIntoVoiceSubmenu`, `kEditPasteSpecialSubmenu` | Paste Into Voice, Paste Special | Paste Articulations, Paste Chord Symbols as Notes, Explode, Reduce | E strings; E bin |
| `kEditLyricsSubmenu` (+ Lines, Translations, Placement) | Lyrics | Edit Line of Lyrics..., Edit Single Lyric..., line numbers, above/below | E strings |
| `kEditClefSubmenu` | Clef | After Grace Notes, After Barline, Reset Clef Position, Concert/Transposing layouts | E strings |
| `kEditNoteheadSubmenu` | Notehead | sets by family, Reset to Default Notehead | E strings |
| `kEditSlursSubmenu` | Slurs | direction, style | E bin; I (contents) |
| `kEditFingeringSubmenu`, `kEditFiguredBassSubmenu`, `kEditPlayingTechniquesSubmenu`, `kEditPercussionSubmenu` | Fingering, Figured Bass, Playing Techniques, Percussion | Reset Fingering, Reset Figured Bass, Group/Ungroup… | E strings |
| `kEditGoToSubmenu` | Go To | bar, page, flow, rehearsal mark, position | E strings |
| `kWriteRhythmicGridSubmenu`, `kWriteRespellSubmenu`, `kWriteDurationsSubmenu`, `kWriteTransformSubmenu` | Rhythmic Grid, Respell, Edit Duration, Transform | grid values; respell up/down; double/halve, split; invert, retrograde, rotate, map | E strings |
| `kFramesSubmenu`, `kSystemsSubmenu` (Engrave) | Frames, Systems | Make Into Frame/System, Lock, Reset Selected Frames/Systems | E strings |
| `kVerticalSpacingAdjustmentsSubmenu`, `kHorizontalSpacingAdjustmentsSubmenu`, `kLyricLineUserOffsetsSubmenu` (Engrave) | Staff spacing, note spacing, lyric offsets | Reset / Clear adjustments | E bin |

### 1.2 Items common to every selection

| Item | Command | Tag |
|---|---|---|
| Cut / Copy / Paste / Delete | `Edit.Cut` ⌘X, `Copy` ⌘C, `Paste` ⌘V, `Delete` ⌫ | E keys |
| Reset Position, Reset Appearance | `Edit.ResetPosition`, `Edit.ResetAppearance` | E bin; E strings |
| Hide/Show Item | `Edit.ToggleHideEvent` | E strings |
| Set Color Override | `Edit.SetColourOverride` | E strings |
| Properties... | opens the lower zone on Properties | E strings "&Properties..." |
| Set Properties Locally / Globally | `Edit.PropertiesSetLocal` / `SetGlobal` / `ToggleGlobalLocal` | E strings |
| Propagate Properties | `Edit.PropagateProperties` | E strings |
| Toggle Suppress Playback | `Edit.ToggleSuppressPlayback` | E strings |

## 2. The menu bar (score-editing parts)

| Menu | Score-editing items | Tag |
|---|---|---|
| Edit | Undo/Redo/History, Cut/Copy/Paste, Paste Special, Delete, Delete Bars, Select (All, More, None, to start/end of system/flow), Filter, Find, Go To, Notations, Stem, Beaming, Voices, Notehead, Lyrics, Cross Staff, Staff Size, Hide/Show, Reset Position/Appearance | E strings (menu-label block in the binary) |
| Write | Note Input, Insert scope, Rhythmic Grid, Respell, Edit Duration, Transpose, Add Notes Above or Below, Transform, Generate chord symbols/notes, Panels, Popovers | E bin `kWrite*Submenu` |
| Engrave | Engraving Options, Fonts, Font/Paragraph/Character Styles, Notehead Sets, Music Symbols, Chord Diagrams/Symbols, Lines, Page Sizes, Copy Staff Spacing, Bracketing, Split Multi-bar Rest | E strings |
| View | Page/Galley/Fill View, Zoom, Signposts, Note and Rest Colors, Show Handles, Attachment Lines, Crosshairs, Highlight cues/regions, show in grey (implicit rests, hidden noteheads, cues, condensed music), Rulers | E strings |

## 3. The Properties panel

| # | Rule | Tag |
|---|---|---|
| P3.1 | Lives in the lower zone (⌥8 focuses it; ⌥Return opens it). It shows properties of the selected items, grouped. "Click a property switch to activate it and set a property, and click it again to remove the property. For some kinds of items, more properties appear in Engrave mode than in Write mode." | E strings `PropertiesPanel`; E keys `UI.SetFocus?Value=kBottomPane` ⌥8, ⌥Return |
| P3.2 | Each row is a **switch + control**. Off = the property is not set and the engraving default applies; on = a value is stored on the item. So the panel shows defaults without storing them. | E strings (above) |
| P3.3 | Header controls: **Set local properties: Locally / Globally**; **Show: All / Active / Local Only / Global Only**; **Search...** box | E strings `LowerPanelPropertiesControls` |
| P3.4 | With several kinds of item selected, the panel by default shows nothing (or only shared properties) until one kind is selected | E prefs `generalPreferences.showPropertiesOnlyForSingleSelectedEventType = true` |
| P3.5 | Groups (the enum's order): Notes and Rests, Grace Notes, Beams, Articulations, Harmonics, Notehead Parentheses, Note Spacing, Fingering, Plucked Fingering, Jazz Articulations, Guitar Techniques, Guitar Pre-/Post-bends, String Indicators, Tuplet, Dynamics, Octave Lines, Slurs, Playing Techniques, Glissando Lines, Guitar Bends, Lyrics, Ornaments, Trills, Arpeggios, Arpeggio Playback, Pedal Lines, Pedal Line Notches, Condensation Labels, Vertical Lines, Horizontal Lines, Chord Symbol Duration Lines, Coordination Lines, Multi-rests, Instrument Changes, Percussion Legend, Divisi, Automation, Cutaway, Clefs, Time Signatures, Tempo Changes, Rehearsal Marks, Repeat Ending Lines, Repeat Markers, Chord Symbols, Pause, Figured Bass, Format, Frames, Miscellaneous; articulations split into force, stress and duration subgroups. A "Common" group holds properties every item has (colour, hidden, offsets). | E bin property-group enum (52 values, `kNotesAndRests` … `kMiscellanous`, then `kNumGroupTypes`); "Common" E strings; I (Common's contents) |
| P3.6 | Per-group properties: the labels and IDs are in `ENGINE_FROM_BINARY.md` §5 and `NOTE_ANATOMY_EDITING.md` | E bin |
| P3.7 | Units: distances in staff spaces (fractions); a "Units" preference chooses pt/mm/in/cm for page sizes | E bin labels "Points (pt)", "Millimeters (mm)", "Inches (in)", "Centimeters (cm)"; `../README.md` Units |

## 4. Local vs global properties

| # | Rule | Tag |
|---|---|---|
| P4.1 | A property value carries a **context**: `layoutID` + `frameChainID`. `-1, -1` = **global** (every layout); a real pair = **local** to one layout and one chain of frames in it. | `../data-model/DATA_MODEL.md` §4.5 (decoded files); E bin `IO25PropertyContextDefinition`, `PropertyContextWrapper`, labels "layoutID:", "frameChainID:" |
| P4.2 | The panel's switch "Set local properties: Locally / Globally" chooses where a new value goes. Default: **Locally** (the preference "set local properties globally" is off). | E strings; E prefs `writePreferences.setLocalPropertiesGlobally = false` |
| P4.3 | Not every property can be local. Graphical ones (offsets, handle positions, shapes set in Engrave mode) are local-capable; musical ones (pitch, duration, spelling…) are global. | E bin `LocalPropertyContextGatherer`, `LayoutAndFrameChainSpecificEventVisitor`, `IsLayoutAndFrameChainSpecificEventVisitor`; I (which ones, from the property kinds) |
| P4.4 | Engrave-mode drags write local properties when the scope is Locally — so moving a slur in a part does not move it in the score | `../data-model/DATA_MODEL.md` §4.5; I |
| P4.5 | Commands: Set Properties Locally, Set Properties Globally, Toggle Set Properties Scope; Propagate Properties copies the selected items' local values to other layouts | E strings; E bin `Edit.PropertiesSetLocal/SetGlobal/ToggleGlobalLocal`, `Edit.PropagateProperties` |
| P4.6 | Show filter "Local Only" / "Global Only" lists only properties set in that scope | E strings |
| P4.7 | Some whole events are layout-specific (they exist only in one layout): breaks, note-spacing changes, staff-spacing adjustments, frame-chain items | E bin `kBreakLayoutID`, `kNoteSpacingChangeLayoutID`, `LayoutAndFrameChainSpecificEventCloner` |
