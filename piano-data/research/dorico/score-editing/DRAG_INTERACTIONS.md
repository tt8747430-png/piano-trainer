# Dorico 6 — direct manipulation: drags, nudges and moves on the score

Dorico splits moving into two kinds, and the split is the most important thing to copy:
- **Write mode moves are rhythmic.** ⌥←/→ or a drag moves an item to another rhythmic position; the music changes.
- **Engrave mode moves are graphical.** ⌥+arrows or a drag changes an offset property; the music does not change.

Tags as in `SELECTION.md` (E keys, E strings, E bin, E prefs, E tut, I, ND). Keys are Mac: ⌘ = the JSON's Ctrl, ⌥ = Alt, ⌃ = Meta.

---

## 0. Rules for every drag

| # | Rule | Tag / source |
|---|---|---|
| D0.1 | A drag starts after the pointer moves **3** (px) from the press. One preference for all objects; nothing per object class (contrast Sibelius' 83 per-object thresholds). | E prefs `generalPreferences.dragDistanceThreshold = 3.000000`; I (unit) |
| D0.2 | Each draggable kind has its own **live overlay** that draws the item following the pointer before the drop is committed: arpeggio, beam, bracket/barline, chord symbol, staff, frame, fingering, glissando, hairpin (gradual dynamic), gradual tempo, guitar bends, jazz articulation, lyric, notehead parenthesis, octave line, pedal line, playing technique, slur, string indicator, tie, trill, tuplet, unbeamed stem and flag, "simple score item" (any one-piece item), "single fragment". | E bin `*DragScoreViewLiveOverlay` (31 classes, list in `ENGINE_FROM_BINARY.md` §3) |
| D0.3 | There are two drag state machines for items: one for Write mode and one for Engrave mode. | E bin `DragEventWriteModeMouseState`, `DragEventEngraveModeMouseState` |
| D0.4 | Other mouse states: marquee, drag the score (hand), drag spacing handles, drag a frame, create a frame, ⌥-copy, zoom, ruler. | E bin `MarqueeSelectionMouseState`, `DragScoreMouseState`, `DragSpacingMouseState`, `DragFrameMouseState`, `CreateFrameMouseState`, `AltCopyMouseState`, `ZoomMouseState`, `RulerMouseState` |
| D0.5 | Crosshairs can be shown while dragging, and/or while something is selected. | E prefs view option `showCrosshairWhenDragging = true`; E strings View › Crosshairs: "Show When Dragging", "Show When Selected" |
| D0.6 | **Attachment lines** (View › Attachment Lines) show which note/position an item belongs to. | E prefs `showAttachmentLines = true`; E strings "&Attachment Lines" |
| D0.7 | Each drag is one Undo step; the Undo History dialog can jump to any point. | E bin `UndoOrRedoToPointInHistoryCommand`, `Edit.UndoRedoHistory`; I (granularity) |
| D0.8 | Undo returns the selection too. | E prefs `followSelectionOnUndoRedo = true` |
| D0.9 | Pointer shapes during drags | ND |

## 1. Drag handles (Engrave mode)

Handles show on the selected item by default. View › Show Handles lists **24 categories**, each toggled separately (`Engrave.ToggleDragHandleCategory`), with **Drag handles for selected objects** / **Drag handles for all objects** (`Engrave.SelectDragHandlesViewState`). E strings, E bin.

| # | Category (exact label) | Handles (from the property names that store them) | Tag |
|---|---|---|---|
| H1 | Beam drag handles | start and end height of the beam (`kBeamStartDeltaY`, `kBeamEndDeltaY`, labels "Start Y offset"/"End Y offset") | E strings, E bin |
| H2 | Octave lines drag handles | start/end, corner and angle points | E strings; E bin `Edit.AddCornerToOttavaLine`, `AddAngledLineToOttavaLine` |
| H3 | Slur drag handles | start point, end point, two curve control points, plus the whole slur (`kSlurStartXDelta/YDelta`, `kSlurEndX/YDelta`, `kSlurControlPoint1X/YDelta`, `kSlurControlPoint2X/YDelta`) | E bin |
| H4 | Tuplet drag handles | bracket left and right ends (`Bracket Left Delta X/Y`, `Bracket Right Delta X/Y`), number (`Number X offset`) | E bin labels |
| H5 | Unbeamed stem and flag drag handles | stem end (`Stem adj.`, `Inner stem adj.`) | E bin labels |
| H6 | Trill drag handles | start, end, auxiliary note (`Auxiliary note offset`, `Start position`, `End offset X`) | E bin labels |
| H7 | Tie drag handles | start, end, two control points (`kTieStartXDelta` … `kTieControlPoint2YDelta`) | E bin |
| H8 | Hairpin drag handles | start and end (`Start offset`, `End offset`) | E bin labels |
| H9 | Pedal line drag handles | start, end, notches, retakes | E strings |
| H10 | Gradual tempo drag handles | start, end | E strings |
| H11 | Arpeggio drag handles | top, bottom | E strings |
| H12 | Lyric drag handles; Lyric vertical drag handles | lyric X; whole lyric line Y | E strings; E bin `AdjustLyricLineUserVerticalOffsetAction` |
| H13 | Repeat ending line drag handles | start, end, hook | E strings |
| H14 | Inward / Outward jazz articulation drag handles | in dx/dy, out dx/dy (`Jazz artic. in dx` …) | E bin labels |
| H15 | Barline drag handles | barline joins between staves | E strings |
| H16 | Brackets and braces drag handles | top and bottom extents | E strings |
| H17 | Figured bass drag handles | figure offsets | E strings |
| H18 | Horizontal lines / Vertical lines drag handles | line start/end | E strings |
| H19 | Guitar bends drag handles | start, mid, end, interval text | E bin `kNoteGuitarPostBendStartDX` … |
| H20 | Chord symbol extender line drag handles | line end X, line Y (`kChordSymbolDurationLineEndXOffset`, `…YOffset`) | E bin |

## 2. Write mode: moving rhythmically

| # | Action | Keys / gesture | What changes | Tag |
|---|---|---|---|---|
| W2.1 | Move selected notes or items left/right | ⌥← / ⌥→ (`EventEdit.MoveLeft/Right`) | Rhythmic position, by the **rhythmic grid** value. Notes push or overwrite neighbours in their voice. | E keys; E tut: "Hold the Alt key and use the left and right arrows to move the selected notes left or right by the rhythmic grid value." |
| W2.2 | Same, larger step | ⌘⌥← / ⌘⌥→ (`EventEdit.MoveLeftByGrid/RightByGrid`, label "Move Right by Grid Value") | Rhythmic position | E keys; E strings. I: plain ⌥ moves note-attached items (slurs, dynamics) from note to note and notes by the grid, while ⌘⌥ always steps by the grid value; the bundle does not say which |
| W2.3 | Move by a typed amount | `EventEdit.MoveLeftByValue/RightByValue` ("Move Right by...") | Opens a small value popover | E bin; E strings |
| W2.4 | Lengthen / shorten | ⇧⌥→ / ⇧⌥← (`DurationLengthenByGrid` / `ShortenByGrid`) | Duration by the grid; for slurs, hairpins and lines, their end moves | E keys; E tut "lengthen or shorten the slur by holding Alt and Shift" |
| W2.5 | Lengthen / shorten, other step | ⌘⇧⌥→ / ⌘⇧⌥← (`DurationLengthen` / `DurationShorten`) | Duration by the current note value (I: the non-grid sibling of W2.4) | E keys; I |
| W2.6 | Lengthen/shorten by typed value; double; halve | `DurationLengthenByValue`, `DurationDouble`, `DurationHalve` | Duration | E bin; E strings "Double Note Duration", "Halve Note Duration" |
| W2.7 | Change the grid | ⌥[ / ⌥] (`NoteInput.GridResolutionDecrease/Increase`) or the pop-up at the bottom-left of the window | Step of W2.1/W2.4 and of the caret | E keys; E tut "The rhythmic grid … determines … by how much notes, chords and other items move or change duration when you edit them" |
| W2.8 | Default grid | `1/2` of a crotchet = an eighth note | | E prefs `caretGridOptions.caretGridResolution = "1/2"`; units per `../README.md` (time in crotchets) |
| W2.9 | Re-pitch | ⌥↑/↓ step, ⇧⌥↑/↓ half-step, ⌘⌥↑/↓ octave | Pitch | E keys; E tut |
| W2.10 | Move to staff above/below | ⌥N / ⌥M (`EventEdit.MoveToStaveAbove/Below`) | Staff (the notes leave this staff) | E keys |
| W2.11 | Cross-staff (notes stay in their voice, drawn on the other staff) | N / M (`Edit.CrossStaffAbove/Below`); reset `Edit.CrossStaffReset` "Reset to Original Staff" | Staff of display only | E keys; E strings |
| W2.12 | Copy to staff above/below | `EventEdit.CopyToStaveAbove/Below` ("Duplicate to Staff Above") | Adds a copy | E bin; E strings |
| W2.13 | Drag a note or item with the mouse | `DragEventWriteModeMouseState` | Write-mode drag follows the grid: horizontal = rhythmic position, vertical on a note = pitch | E bin; I (Write mode never stores graphical offsets, D0.3) |
| W2.14 | Drag the end handle of a slur or hairpin in Write mode | | Extends or retracts it note by note | E tut "Extend or retract the slur by dragging the handle at either end" / hairpin the same |
| W2.15 | A Write-mode-only on-screen overlay offers Up, Down, Lengthen, Shorten, Move left, Move right with a distance chooser | | Same commands as the keys (touch/mouse aid) | E bin QML `WriteModeEditOverlay` (`repitchNoteUp`, `lengthenClicked`, `moveLeftClicked`, `setDistance`) |
| W2.16 | ⌥-drag | | Copies the item to where it is dropped | E bin `AltCopyMouseState`; I |

## 3. Engrave mode: moving graphically (Graphic Editing tool)

| # | Action | Keys | Amount | Tag |
|---|---|---|---|---|
| G3.1 | Nudge | ⌥ + arrows | "a little" (`EventEdit.Nudge?Amount=kALittle`) | E keys |
| G3.2 | Nudge, medium | ⇧⌥ + arrows | `kModerate` | E keys |
| G3.3 | Nudge, large | ⌘⌥ + arrows | `kALot` | E keys |
| G3.4 | Nudge, tiny | ⌘⇧⌥ + arrows | `kATinyAmount` | E keys |
| G3.5 | Alternative nudge keys (vi style) | ⌥H ⌥J ⌥K ⌥L, and ⌘⌥ + H/J/K/L for a lot | `AlternateNudgeMode=true` | E keys |
| G3.6 | The amount enum has seven steps: minimum, a tiny amount, a little, moderate, a lot, a huge amount, maximum | | Distances in staff spaces are compiled in, ND. I: Dorico's published manual gives ⌥-arrow = 1/8 space and ⌘⌥ = 1 space; not verified in the bundle | E bin enum {kMinimumAmount, kATinyAmount, kALittle, kModerate, kALot, kAHugeAmount, kMaximumAmount} |
| G3.7 | Drag an item | mouse | Writes the item's offset properties (X/Y in staff spaces) for the current layout and frame chain if the scope is Locally | E bin `DragEventEngraveModeMouseState`, `Engrave.UpdateDxDy`; I (scope, see `CONTEXT_MENUS_AND_INSPECTOR.md` §4) |
| G3.8 | Drag a handle (slur end, beam end, tie control point…) | mouse, or select the handle with Tab and nudge | Writes that handle's property only | E strings Engrave-mode notice; E bin property names §1 |
| G3.9 | Return in Engrave mode | Return (`Engrave.EnterEdit`) | Enters editing on the selected item | E keys |
| G3.10 | Reset | Right-click › Reset Position (`Edit.ResetPosition`), Reset Appearance (`Edit.ResetAppearance`) | Removes the offset / shape properties | E strings; E bin |
| G3.11 | Notice shown in Engrave mode | | "You cannot change the content of your music in Engrave mode… If you want to move an item to a different rhythmic position, edit it in Write mode instead." (paraphrase) | E strings |
| G3.12 | Graphic Editing is the default tool on entering Engrave mode | | | E prefs `generalPreferences.activateGraphicalEditingWhenSwitchingToEngraveMode = true` |

## 4. Engrave mode: spacing drags

| # | Tool | Drag | Keys | Stored as | Tag |
|---|---|---|---|---|---|
| SP4.1 | **Staff Spacing** (`Edit.SetStaffSpacingEditMode`, "Edit Staff Spacing") | Drag a staff or system handle up/down; the live overlay draws the frame and rulers | ⌥↑/↓ nudge | `VerticalSpacingAdjustments` per layout, frame and system (mode: "Concertina" moves the staves below with it; "Independent" moves only this staff) | E bin `DragStaveScoreViewLiveOverlay`, `DragVerticalSpacingFrameLiveOverlay`, `RenderVerticalSpacingRulers`, `ConcertinaVerticalSpacingAdjustmentsCalculator`, `IndependentVerticalSpacingAdjustmentsCalculator`, `SystemIndependentVerticalSpacingAdjustmentsCalculator`, enum `VerticalSpacingAdjustmentsMode` (2 values) |
| SP4.2 | Staff Spacing | Copy one page's staff spacing to a page range | dialog "Copy Staff Spacing": From page, To page start, To page end | `Engrave.CopyStaffSpacingBetweenFrames` | E strings `CopyStaffSpacingDialog` |
| SP4.3 | Staff Spacing | Reset | "Reset Staff Spacing"; Layout › "Clear Layout Vertical Spacing Adjustments" | removes adjustments | E strings; E bin `Engrave.ClearLayoutVerticalSpacingAdjustments` |
| SP4.4 | Staff Spacing | Measure a gap | `Engrave.EditStaffSpacingMeasurement` | | E bin |
| SP4.5 | **Note Spacing** (`Edit.SetNoteSpacingEditMode`) | Drag a column handle left/right | ⌥←/→ nudge; a small value popover (`SpacingAdjustmentsEditPopover`) | `HorizontalSpacingAdjustment` per position and staff, in the layout | E bin `DragSpacingMouseState`, `SetHorizontalSpacingAdjustmentAction`, `IO45HorizontalSpacingAdjustmentPositionDefinition`, `IO35SpacingAdjustmentForStaveDefinition` |
| SP4.6 | Note Spacing | Shift the whole selection's spacing | `Edit.ShiftSpacingSelection` | | E bin |
| SP4.7 | Note Spacing | Reset | "Reset Note Spacing"; "Clear Layout Horizontal Spacing Adjustments" | | E strings; E bin |
| SP4.8 | Note Spacing | Change spacing rules from a point on | "Note Spacing Change..." dialog: default space for a crotchet, minimum space for short notes, scale grace/cue notes, custom ratio, make space for lyrics (each with Reset) | `NoteSpacingChangeEvent` with `…Reset` and `…NewValue` properties | E strings `NoteSpacingChangeDialog`; E bin `kNoteSpacingCrotchetSizeNewValue` … |

## 5. Frames and pages (Frames tool)

| # | Action | Tag |
|---|---|---|
| F5.1 | Drag a frame edge or corner to resize, drag inside to move | E bin `DragFrameMouseState`, `FrameDragScoreViewLiveOverlay` |
| F5.2 | Draw a new frame: choose Insert Music/Text/Graphics Frame and drag a rectangle | E strings `FramesPanel`; E bin `CreateFrameMouseState`, `Page.LoadCreateFrameCursor?Type=kMusic/kText/kGraphic/kGraphicSlice` |
| F5.3 | Lock a frame edge to a margin (top, bottom, left, right) so it moves with the margin | E strings "Lock to Top Margin" …; E bin enum `FrameConstraintsToggleSide` (4) |
| F5.4 | Editing a frame on one page creates a page override; the Pages panel marks overridden pages with a coloured triangle; "Remove Page Override(s)" undoes it | E strings; `../ui-flow/APP_FLOW.md` §4.2 |

## 6. Drags compared with Sibelius

| Aspect | Dorico | Sibelius (`../../sibelius/score-editing/DRAG_INTERACTIONS.md`) |
|---|---|---|
| Rhythmic vs graphical | Separate modes | One mode; ⌥-drag keeps the attachment |
| Threshold | One value, 3 px | 83 per-object thresholds |
| Nudge steps | 4 named sizes, plus vi keys | arrow 1/32 space, ⌘-arrow 1 space |
| Staff drag | Concertina vs Independent calculators in a tool | normal vs ⇧-drag |
| Reset | Reset Position / Reset Appearance | Reset Position / Reset Design |
