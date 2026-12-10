# Dorico 6 — laying out the music on the page

Layouts, frames, casting off, breaks, staff spacing, note spacing, and what each tool in Engrave mode changes. Every layout (full score, part, custom score) has its own copy of every layout option and of every Engrave-mode adjustment.

Tags as in `SELECTION.md`. "E opts" = defaults in `../options/LAYOUT_OPTIONS.md` (Full score / Part where they differ).

---

## 1. The Engrave toolbox

| Tool | Command | Edits | Tag |
|---|---|---|---|
| Graphic Editing | `Edit.SetGraphicalEditMode` ("Edit Graphically") | Positions and shapes of items (offsets, handles) | E strings `EngraveToolbox`; E bin |
| Frames | `Edit.SetFramesEditMode` ("Edit Frames") | Frames on pages | E strings |
| Staff Spacing | `Edit.SetStaffSpacingEditMode` ("Edit Staff Spacing") | Vertical gaps between staves and systems | E strings |
| Note Spacing | `Edit.SetNoteSpacingEditMode` ("Edit Note Spacing") | Horizontal space of rhythmic columns | E strings |
| Graphic Slices | `Edit.SetGraphicSlicesEditMode` | Rectangles exported as images | E strings |

The tools are one enum, `SpecialEditModeType`. E bin.

## 2. Graphic Editing panel (right side): Formatting and Bracketing

| Section | Buttons (exact labels) | Tag |
|---|---|---|
| Format | **Make Into System**, **Make Into Frame**, **Lock System**, **Lock Frame**, **Create System Break**, **Create Frame Break**, **Format Systems**, **Format Music Frames**, **Reset Layout** | E strings `GraphicEditingPanelForm.ui` |
| Bracketing | **Insert Brace**, **Insert Bracket**, **Insert Sub-bracket**, **Insert Sub-sub-bracket**, **Change Barline Joins** | E strings |

## 3. Casting off and breaks

| # | Rule | Tag |
|---|---|---|
| L3.1 | Casting off (how many bars per system, systems per frame) is automatic by default. Layout Options › Casting Off can fix the number of bars per system (default 4, off) and systems per frame (default 10, off, scaled by frame height), and allow splitting open bars (off). | E opts `castingOffOptions` |
| L3.2 | Two casters exist: a page caster and a simple one (galley view) | E bin `PageCastingOffService`, `SimpleCastingOffService` |
| L3.3 | **System break**: ⇧S in Engrave mode; **frame break**: ⇧F | E keys `Edit.CreateSystemBreak`, `Edit.CreateFrameBreak` (Engrave context) |
| L3.4 | **Move bars**: . moves the selected bars to the next system, , to the previous system | E keys `Page.MoveBarsToNextSystem`, `MoveBarsToPreviousSystem` |
| L3.5 | **Make Into System**: the selected bars become exactly one system (breaks before and after, and the system is locked). **Make Into Frame**: the same for a frame. | E strings; I (from Dorico's published manual) |
| L3.6 | **Lock System / Lock Frame / Lock Layout**: no reflow of the locked part when music changes | E bin `Page.LockSystem`, `LockFrame`, `LockLayout` |
| L3.7 | Break properties: "Wait for next system break", "Wait for next frame break" (a break that only applies after the next one), "Break type", and a break can change the space size of the following music ("Space size", `kGlobalSpaceSizeChange`) | E bin labels and `kBreakType`, `kWaitForFrameBreak`, `kWaitForSystemBreak` |
| L3.8 | Breaks belong to one layout (`kBreakLayoutID`) | E bin |
| L3.9 | Breaks show as signposts; View › Signposts can hide them | E strings |
| L3.10 | Reset: Reset Layout; Remove All Breaks; Reset Selected Systems / Frames | E strings |
| L3.11 | Propagate Part Formatting copies breaks and spacing from one part to others | E strings "Propagate Part Formatting..." |

## 4. Staff spacing (vertical)

| # | Rule | Tag |
|---|---|---|
| L4.1 | Defaults (spaces): staff to staff 6; staff group gaps 8; braced staff to braced staff (piano RH–LH) 6; ossia 4; between systems 10; minimum inter-staff 4; minimum inter-system 8; minimum gap between content on adjacent staves 1, systems 2 | E opts `verticalStaveGapOptions` |
| L4.2 | Vertical justification: staves are spread to fill a frame once it is 60 % full, gaps inside a system once 80 %; a frame with one system ignores the second threshold | E opts `verticalJustificationOptions` |
| L4.3 | Staff Spacing tool: drag a handle on a staff or system to change the gap. Two calculators: **Concertina** (staves below move with it) and **Independent** (only this staff). Adjustments are stored per layout, frame and system. | E bin `ConcertinaVerticalSpacingAdjustmentsCalculator`, `IndependentVerticalSpacingAdjustmentsCalculator`, `VerticalSpacingAdjustmentsDefinition`, `VerticalSpacingAdjustmentsLocationDefinition` |
| L4.4 | Copy Staff Spacing... (from page → page range); Reset Staff Spacing; Clear layout vertical adjustments | E strings |
| L4.5 | Staff size: "Custom Staff Size...", Edit › Staff Size (100 %, 75 %, 60 % for a player); space size per layout; a break can change it from a point on | E strings; E bin `Edit.ScalePlayerTo75Percent`, `kGlobalSpaceSizeChange` |
| L4.6 | Hide empty staves; Manual Staff Visibility... per system | E strings `ManualStaffVisibilityDialog` |
| L4.7 | Default staff size 1.75 mm per space (4.96 pt) | `../README.md` Units |

## 5. Frames

| # | Rule | Tag |
|---|---|---|
| L5.1 | Three frame kinds: **music frame** (systems flow through a chain of music frames, page to page), **text frame** (paragraphs or tokens), **graphics frame** (an image; double-click to choose the file) | E strings `FramesPanel`; E bin enum `FrameChainType` (5 values) |
| L5.2 | Frames are drawn on **page templates** (master pages) in the Page Template editor, or on a page as an override | `../ui-flow/APP_FLOW.md` §4.2; `../data-model/DATA_MODEL.md` §5.1 |
| L5.3 | Constraints: Lock to Top/Bottom/Left/Right Margin | E strings |
| L5.4 | A music frame has a **frame chain** (pick or create; "Unlink"), a **frame order** index in its chain, and filters by player and by flow ("Filter by Player:", "Filter by Flow:", All / Selected / Blank Staves) | E strings `FrameChainsPopoverMenu`, `FrameIndexPopoverMenu`, `PlayersPopoverMenu`, `FlowsPopoverMenu` |
| L5.5 | Music frame padding: 40 pt top, 30 pt bottom by default | E opts `pageSizeAndMarginOptions.defaultMusicFrameTopPadding/BottomPadding` |
| L5.6 | Editing frames on a page makes a page override (coloured triangle in the Pages panel); Remove Page Override(s) | E strings |
| L5.7 | Copy Selected Frames to Selected Pages | E strings |

## 6. Note spacing (horizontal)

| # | Rule | Tag |
|---|---|---|
| L6.1 | Defaults: a crotchet gets 4 spaces; the shortest notes at least 1.6 (8/5) spaces; grace and cue notes 70 %; a custom ratio (√2 = 1.41421) is off; spacing makes room for lyrics | E opts `noteSpacingOptions` |
| L6.2 | Justification: the last system of a flow is justified only if it is more than 50 % full | E opts `noteSpacingJustificationOptions` |
| L6.3 | Note Spacing tool: every rhythmic column gets a handle; dragging writes a horizontal adjustment for that position (and staff) in the layout; ⌥-arrows nudge. Reset Note Spacing removes them. | E bin `DragSpacingMouseState`, `HorizontalSpacingAdjustmentDefinition`, `HorizontalSpacingAdjustmentPositionDefinition`, `SpacingAdjustmentForStaveDefinition`; E strings |
| L6.4 | A **Note Spacing Change** is an event that changes the spacing rules (crotchet size, floor, grace/cue scale, ratio, lyrics) from a point onward in one layout | E strings `NoteSpacingChangeDialog`; E bin `NoteSpacingChangeEvent`, `kNoteSpacingChangeLayoutID` |
| L6.5 | Optical adjustment for crossed beams is off in scores and on in parts | E opts `performOpticalAdjustmentForCrossedBeams` |

## 7. Page setup and views

| # | Rule | Tag |
|---|---|---|
| L7.1 | A4 (594 × 841 pt), margins 42 pt, identical | E opts `pageSizeAndMarginOptions` |
| L7.2 | Views: Page (⌘⌥1), Galley (⌘⌥2, one long system with staff names in the margin), Fill/continuous (⌘⌥3) | E keys |
| L7.3 | W toggles between the score and the part of the selection | E keys `Window.ToggleScoreAndPartLayout` |
| L7.4 | Layout Options ⌘⇧L; Engraving Options ⌘⇧E; Notation Options ⌘⇧N | E keys |
| L7.5 | Zoom: Z/X or ⌘=/⌘-; whole page ⌘⌥0; default zoom 200 % | E keys; E prefs `viewPreferences.defaultZoomLevel = 200` |
