# Flat 26.11.1 — menus on the score and the "inspector"

Flat has **no right-click menu** on the score. In its place are: floating **action menus** beside a range (and on a double tap), **popovers** that open when certain objects are clicked, **in-place fields** for text, and the **sidebar**, whose tools enable or disable for the current selection. This file lists each.

**Sources and tags.** Chunks under `out/renderer/assets/`; the main process in `out/main/`.
- **E** — exact: read from code or a string; the identifier is the evidence.
- **I** — inferred, with the reason.
- **ND** — not found in the bundle.

The sidebar's panels, sections and tools, the "hide vs disable" rule and the disabled tooltip are already in [`../FLAT_UI_SHELL_AND_MOTION.md`](../FLAT_UI_SHELL_AND_MOTION.md) §1–2 and [`../FLAT_SETTINGS_TOOLS_FLOWS.md`](../FLAT_SETTINGS_TOOLS_FLOWS.md) §3.1, §3.4; this file cites them.

---

## 1. Right-click

| # | Finding | Tag / source |
|---|---|---|
| 1.1 | The score page listens only to `mousedown` (with `preventDefault`), `mouseup` and `mousemove`; no `contextmenu` handler exists on the score. | E `ScoreDrawer` `ResponsivePage` template (`onMousedown`, `onMouseup`, `onMousemove`) |
| 1.2 | The main process builds no context menu for the editor window; `context-menu` appears only in the crash reporter's breadcrumb list. | E `main/main-DV5a1w7g.js` (Sentry `ElectronBreadcrumbs` list) |
| 1.3 | While the lasso is armed, its overlay swallows the context menu. | E `EduAssignmentSidebarToggle` `LassoOverlay` (`onContextmenu` prevent) |
| 1.4 | So a right-click on the score does nothing. | I: from 1.1–1.2 |

## 2. Floating action menus

Both are anchored to the score by floating-ui: placed above the target by default, 5 px away, flipped or shifted to stay in view, hidden when the target scrolls out of view, and re-placed after every redraw. Buttons act on `pointerup`.

| # | Menu | When it opens | Items (in order) | Tag / source |
|---|---|---|---|---|
| 2.1 | **Range menu** (phone and tablet) | On release of a range selection (drag, Shift-click, long press, Select all). Anchored to the middle staff slice of the range. | **Remove**, **Copy** (toast "The selected content has been copied to the clipboard"), **Cut**, **Paste**, **Select all** (whole parts, then re-opens), **Loop** (the loop toggle), **Comment** (cloud scores with comment rights). Remove/Cut/Paste hide when the score is locked or read-only. | E `ActionMenuRange` (`plainRemove`, `copy`, `cut`, `paste`, `selectAll`, `buildLoopMenuItem`, `comment`); `ScoreEditorMobile`/`ScoreEditorTablet` mount it with `show-edit-actions: true` |
| 2.2 | **Range menu** (desktop) | Same moment. | **Loop** and **Comment** only; editing is by keys and the sidebar. | E `EduAssignmentSidebarToggle` mounts `ActionMenuRange` with `"show-edit-actions": false` |
| 2.3 | **Paste menu** (touch) | Double tap on the score. Anchored between the cursor's teardrop and its staff measure. | **Paste** (if allowed), **Select all**, **Select all parts**. | E `AudioReload` `ActionMenuPaste`; `ScoreDrawer` `openActionMenuPaste` |
| 2.4 | Closing | — | Any new tap closes the paste menu; starting a new drag closes the range menu. | E `ScoreDrawer` (`closeActionMenuPaste`, `closeActionMenuRange`) |
| 2.5 | Layout of the menu | — | A row of text buttons; it turns into a vertical list when wider than the window minus 12 px. An icon variant shows tooltips, a pressed state, a disabled state with its reason as tooltip, and a Power badge. | E `ActionMenuText` (`innerWidth - 12`, `vertical`); `ActionMenuIcons` (`aria-pressed`, `disabledReason`, `showPowerBadge`) |
| 2.6 | Menu for a single object (note, slur, dynamic…) | — | — | ND: single objects get popovers (§3) or nothing |

## 3. Popovers opened by clicking an object

Popovers are anchored to the object's box returned by the engine; on a phone with a small screen they become bottom sheets with a backdrop. Each has a title and a close button.

| Object clicked | Popover (title) | Contents | Device | Tag / source |
|---|---|---|---|---|
| Chord symbol | "Chord" | Text field with preview and Add/Update/Remove, or the chord builder (§TEXT_AND_CHORD_SYMBOLS 5) | All; builder docks at the bottom on phones | E `ScoreSelectedJazzChordsText`, `ScoreSelectedJazzChords` |
| Chord diagram | "Fretboard Diagram" | Clickable fretboard; the chord's name | All | E `ScoreSelectedFrame`, `FrameDropdownContent` |
| Roman numeral | "Roman Numerals" | Text field or builder | All | E `ScoreSelectedRomanNumeral*` |
| Key signature | "Key signature" | Key list | All | E `ScoreSelectedKeySig` |
| Clef | "Clef" | Clef list | All | E `ScoreSelectedClef` |
| Time signature | "Time signature" | Presets and custom | Not in the native mobile editor | E `ScoreSelectedTimeSig` (`!displayMobileNativeEditor`) |
| Tempo mark | "Tempo" ("Tempo Editor") | bpm, beat unit, tempo word | Not in the native mobile editor, not while another dialog is open | E `ScoreSelectedMetronome` |
| Rehearsal mark | "Rehearsal" | Rehearsal options | All | E `ScoreSelectedRehearsal` |
| Repeat-x-times | "Repeat X times" | Number ("Times to repeat") | All | E `ScoreSelectedRepeatXTimes` |
| Multimeasure rest | "Edit multimeasure rest" | Number of measures | All | E `ScoreSelectedMmr` |
| Instrument bracket | "Brackets" | "Add bracket", "Nest bracket", "Remove"; disabled reasons | With the custom-layout feature (`canResizePartBrackets`) | E `ScoreSelectedPartBracket` |
| Lyric, staff text, figured bass | — (in-place field, no popover) | Text | All | E `ScoreTextTools` |
| Title / credits | Opens the **credits dialog** | Title, subtitle, composer, lyricist, arranger, rights | All | E `ScoreEditor` `loadDocumentSettings("credits")` |
| Instrument name | Opens **instrument settings** | Name, abbreviation, transposition, staves… | Desktop (mobile uses double tap to focus the part) | E `ScoreEditor` `"part-name"` |
| Note, slur, tie, hairpin, dynamic, 8va, pedal… | — | Nothing opens; the sidebar shows what applies | All | E: no `ScoreSelectedTools` branch for them |

## 4. The sidebar as inspector

| # | Behaviour | Tag / source |
|---|---|---|
| 4.1 | There is no properties panel with fields for the selected object. The **Notation** sidebar lists every tool; each tool is enabled or disabled for the current cursor/selection, with a "Title: reason" tooltip when disabled. | E cited `../FLAT_UI_SHELL_AND_MOTION.md` §2 |
| 4.2 | Toggle tools show their **active** state for the note at the cursor (pressed when the note already has that marking). | E `scoreActionActiveState` chunk; `ActionMenuIcons` `aria-pressed`; I: same state drives the sidebar |
| 4.3 | Each action declares **requirements** that decide availability, for example a ghost note needs a pitched, non-grace note (`requirements: {isRest: false, isGrace: false}`); accidentals need a pitched part. | E `list` (`requirements` on actions) |
| 4.4 | The selected object's own properties (slur direction, tie direction) are tools in the sidebar or toolbar, not fields: "Upward Slur", "Downward Slur", "Automatic Slur Direction", "Flip Tie". | E `vue-data` `editor:setSlurPlacement*`, `flipTie` |
| 4.5 | Position fields (X/Y), "Def" resets | ND |
| 4.6 | **Recent tools** on the tablet toolbar ("The tools you just used, always one tap away"). | E `editor:tablet.recent-actions`; nudge string |

## 5. Command search and shortcuts

| # | Behaviour | Tag / source |
|---|---|---|
| 5.1 | **Search** (toolbar "Search ({{shortcut}})"; the key is filled in at run time) finds any tool, action or help topic, with recents; the result runs on the current selection. | E cited `../FLAT_SETTINGS_TOOLS_FLOWS.md` §3.4 "Quick search" |
| 5.2 | **Keyboard shortcuts** panel (⌥/): customise (plan feature), reset, filter by pitched / unpitched / tab. | E cited §3.3 |
| 5.3 | Help panel: `/` and ⇧/ (`showHelp`, "Display Help ({{helpShortcut}})"). | E `Keyboard-roDb8mrR.js`; `vue-data` `editor:toolbar.help` |
| 5.4 | Score Assistant: a chat that edits the score through the same action catalogue, and a "Drag over the parts of the score you mean" region picker to point at passages. | E `vue-data` `hint:"Drag over the parts of the score you mean"`; catalogue cited §3.4 |
