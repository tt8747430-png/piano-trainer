# Flat 26.11.1 — layout on the score

What a user can change about systems, pages, spacing and measures **from the score itself**, and what is only a number in the Layout panel. The Layout panel's settings (page size, margins, staff size, distances, measures per line, note spacing, measure numbers, hide empty staves, fonts, templates) are already recorded with values in [`../FLAT_SETTINGS_TOOLS_FLOWS.md`](../FLAT_SETTINGS_TOOLS_FLOWS.md) §1.3 and are cited, not repeated.

The short version: on the score Flat offers **system and page breaks on a measure, selectable break markers, add/remove measures, multirests and bracket spans**. Everything else about spacing is a score-wide number. There is no per-system or per-staff override, no dragging of staves or systems, and no "make these bars one system".

**Sources and tags.** Chunks under `out/renderer/assets/`.
- **E** — exact: read from code or a string; the identifier is the evidence.
- **I** — inferred, with the reason.
- **ND** — not found in the bundle.

---

## 1. Three ways to view the score

| View (UI label) | What it does | Tag / source |
|---|---|---|
| **Page** ("Page layout") | Printed pages with margins, credits, page numbers. | E `vue-data` `page:"Page layout"`, `layoutPage:"Page"` |
| **Horizontal** ("Horizontal layout", track view) | One endless system. Parts can be selected one by one ("tracks are predominant and can be individually selected"). | E `track:"Horizontal layout"`; `editor:editorSettings.layoutConfiguration` |
| **Flexible / Vertical** ("Vertical layout", responsive) | Systems reflow to the window width; no pages. | E `responsive:"Vertical layout"`, `layoutResponsive:"Flexible"` |
| Switch | "Switch display mode" toolbar button; the default view per device is an editor setting ("Always open scores in track view / page view"). | E `editor:switchScoreDisplayMode`; `editorSettings.layoutConfiguration` |
| Breaks in the flexible view | Not applied by default; export offers "Respect System Breaks in Responsive Layout" ("Apply System Breaks") and "Respect Page Breaks in Responsive Layout". | E `vue-data` `respectSystemBreaks`, `respectPageBreaks` |
| Edge auto-scroll per view | Faster in the horizontal view (18 vs 13 spaces/tick with a mouse). | E `ScoreDrawer` `SPEED_MAX_TRACK_MOUSE`, `SPEED_MAX_PAGE_MOUSE` |

## 2. Breaks

| # | Control | Behaviour | Tag / source |
|---|---|---|---|
| L2.1 | **System break** (⌘↩, Measure section "System break") | Toggles a break **before the cursor's measure**: "The system break makes the measures to its right be pushed to a new system." | E `editor:toggleSystemBreak` (shortDescription "add/remove a system break before the selected measure"); `list` toggle checks for an existing break then adds or removes |
| L2.2 | **Page break** (Measure section "Page break", no default key) | Toggles a break **after the cursor's measure**: "The page break pushes the measures to its right onto a new page." | E `editor:togglePageBreak` |
| L2.3 | **Break markers on the score** | Breaks are selectable entities (`system-break`, `page-break`), so they are hit targets on the score (I: drawn as a marker; the drawing itself is in the engine and was not read). Click one and press Delete to remove that break ("Measure holding the system break to remove"). | E `EditionModes` types; `voiceRO` `selectSystemBreak`, `selectPageBreak`; `list` `removeSystemBreakAtPosition`, `removePageBreakAtPosition` |
| L2.4 | Break over a range | Applies at the cursor's measure only. | I: the toggle reads `cursor.getPositionUuid()`, not the range (`Cursor` helper) |
| L2.5 | Three-state cycle (auto / suppressed / manual) | — | ND: a break is either there or not |
| L2.6 | **Measures per line** (Layout > "Measures per line"; "Max. number of measures per line") | Score-wide maximum. The action also accepts `forbiddenCounts`: "A set of the measure number per line that should be avoided." | E `vue-data` `measures-line`; `list` `setSystemBreakPolicy` parameters (`maxNbMeasuresPerLine`, `forbiddenCounts`) |
| L2.7 | Forbidden counts in the UI | — | ND: the parameter is reachable through the action API; no control found in the panel strings |
| L2.8 | Make into system / page, lock format | — | ND |

## 3. Spacing

| # | What | Where | Tag / source |
|---|---|---|---|
| L3.1 | **Note spacing** | One score-wide coefficient (`notesSpacingCoeff`), in Layout > Measures; confirmation "Measure horizontal formatting has been updated". | E `editor:setNotesSpacingCoeff`; `vue-data` success string; cited §1.3 |
| L3.2 | Measure widths on the score | Not draggable; no per-measure width. | ND |
| L3.3 | **Staff and system distances** | "Minimum space between staves", "Minimum space between systems", "Spacing between instruments" — numbers in Layout > Staves. | E cited §1.3; `list` `setDistanceBetweenStaves`, `setDistanceBetweenSystems` |
| L3.4 | Per-system or per-staff spacing overrides; dragging a staff | — | ND |
| L3.5 | The piano grand staff gap | Same as the distance between staves of a part. | I: only one between-staves distance exists |
| L3.6 | Staff size | "Staff size" / "Rastral size {{number}}" (score-wide). | E cited §1.3 |
| L3.7 | Justification, fill thresholds | — | ND |
| L3.8 | Collision avoidance | Automatic in the engine; no per-object magnetic layout switch, no collision display. | I: no setting or action names for it |

## 4. Measures on the score

| # | Control | Behaviour | Tag / source |
|---|---|---|---|
| L4.1 | **+ / − beside the last measure** | Floating buttons after the final measure: **+** "Add measure at the end", **−** "Remove last measure" (shown only with more than one measure). Hidden when the staff is drawn smaller than 20 px tall (4 spaces). Placed 8 px from the measure. | E `EduAssignmentSidebarToggle` `MeasureControls` (`Sr=20`, `br=8`, `canAddMeasure`, `canRemoveMeasure`); `editor:removeLastMeasure` |
| L4.2 | Insert / remove measures | ⌥↩ insert after, sidebar insert before, ⌘⌫ remove, ⇧⌘↩ add at end. | E §3.3 |
| L4.3 | **Multimeasure rest** | Added explicitly on a range of empty measures ("Add multimeasure rest"); click it to edit the count; Delete removes. | E `editor:addMultiMeasureRest`; `ScoreSelectedMmr` |
| L4.4 | Measure repeats, slash and rhythmic notation | Per measure or range (§3.1). | E |
| L4.5 | Measure numbers | Every measure / each system / never; start number; pickup shift (§1.3). | E cited |
| L4.6 | Hide empty staves | Never / After the first system / Always (§1.3). | E cited |

## 5. Systems: brackets, names, credits

| # | Control | Behaviour | Tag / source |
|---|---|---|---|
| L5.1 | Instrument brackets | Click a bracket: popover "Add bracket" / "Nest bracket"; with the custom-layout feature, drag its ends to span other parts. Limits shown as disabled reasons ("No room for another bracket", "Nesting requires a bracket spanning three or more parts", "Brackets can be nested only one level deep", "No free pair of parts inside this bracket"). | E `ScoreSelectedPartBracket`; `editor:brackets.*`; `getSelectedEntityContext` `canResizePartBrackets` |
| L5.2 | Instrument names | Click opens the instrument's settings (name, abbreviation…). | E `ScoreEditor` `"part-name"` |
| L5.3 | Title and credits | Click opens the credits dialog; their position on the page is fixed by the layout. | E `ScoreEditor` `"credits"`; I: no position fields in `setAllCredits` |
| L5.4 | System indent, first-system indent | — | ND |

## 6. Zoom and navigation

| Control | Behaviour | Tag / source |
|---|---|---|
| ⌘= / ⌘− / ⌘0 | Zoom in, out, reset. | E §3.3 |
| "Zoom to page width" | Also the two-finger swipe down on touch. | E `editor:zoomPageWidth`; `ScoreDrawer` `onTwoFingerSwipeDown` |
| Pinch | Zoom around the pinch point (D8.2). | E |
| Auto-zoom for touch input | Staff space ≥ 12 px when "Add note on drag" turns on. | E `addNoteZoom` |
| Pages drawn on demand | Off-screen pages are placeholders until drawn ("{{currentNbMeasures}}/{{totalNbMeasures}} measures drawn"). | E `ScoreDrawer` `ResponsivePage` (`notDrawn`); `vue-data` string |

## 7. What is not there (compared with Sibelius)

| Missing | Tag / source |
|---|---|
| Dragging staves, systems, margins | ND |
| Per-system / per-page spacing, Make Into System/Page, Lock Format, Unlock | ND |
| Note-spacing nudge of a passage and its reset | ND |
| Magnetic Layout, collision colouring, attachment lines, Order, Align | ND |
| A view toggle for layout marks ("invisibles") | ND |
