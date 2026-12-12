# Flat 26.11.1 — selection model on the score

Every way to select something on the score, what the selection looks like, and what each kind of selection allows.

**Sources and tags.** Chunks are under `out/renderer/assets/` in `app.asar`. Rows cite method, action and string-key names because minified class names change per build.
- **E** — exact: read from code or a string; the identifier is the evidence.
- **I** — inferred, with the reason.
- **ND** — not found in the bundle.

Keys are Mac; Flat binds Meta and Ctrl alike. The full shortcut table is [`../FLAT_SETTINGS_TOOLS_FLOWS.md`](../FLAT_SETTINGS_TOOLS_FLOWS.md) §3.3; drags are in [DRAG_INTERACTIONS.md](DRAG_INTERACTIONS.md).

---

## 1. Kinds of selection

Flat keeps **one** selection state on the cursor: a position (`cursor`), optionally a range (`rangeSelect`), optionally one `selectedEntity`. The entity types are listed in `EditionModes` (`note`, `note-head`, `range_selection`, `multiple-selection`, `slur`, `tie`, `wedge`…).

| Kind | What it is | How it looks | Tag / source |
|---|---|---|---|
| **Cursor** | A note/rest slot in one voice of one staff, plus a staff line. Every command without another selection acts here. | A **teardrop cursor** in the voice colour at the slot; in Insert mode an **insert cursor** (a caret between notes) instead. | E `ScoreDrawer` (`TEARDROP_CURSOR`, `INSERT_CURSOR`, chosen by `isInsert`) |
| **Notehead** | One head of a chord, at its line. | The head in the voice colour; used for pitch drag. | E `ScoreDrawer` `selectNotehead` (`NOTE_HEAD`) |
| **Range** | A time span × a set of staves, with a left and a right anchor. Selected "like text". | Highlighted span with two anchors; the range action menu opens beside it on release. | E `ScoreDrawer` range mode; `vue-data` `editor:tutorial.select.p1` "You can select musical notes like you would select some text." |
| **Single object** | One non-note object: slur, tie, hairpin, 8va, pedal, palm mute/let ring, rit./accel., a tempo, dynamic, mute, pizz., staff text, lyric, chord symbol, chord diagram, Roman numeral, figured bass, key/time signature, clef, rehearsal, swing mark, multimeasure rest, measure repeat, repeat-x-times, system break, page break, instrument bracket. | Drawn in the selection colour; line objects show two anchors; some open a popover or an in-place field (§5). | E `ScoreDrawer` `qt()` dispatch; `voiceRO` `select*` actions |
| **Multiple** | The set of objects caught by the lasso. | Each object coloured. | E `voiceRO` `selectMultiple` (`MULTIPLE_SELECTION`) |
| **Part name** | The instrument name at the left of a system. | Hover highlight; a click opens that instrument's settings. | E `ScoreDrawer` `selectPartName`; `ScoreEditor` watcher `"part-name"` |
| **Credit** | Title, subtitle, composer, lyricist, arranger or rights. | Hover highlight; a click opens the credits dialog. | E `ScoreDrawer` `selectCredit`; `ScoreEditor` `loadDocumentSettings("credits")` |
| **Loop region** | Playback loop bounds (separate from the selection). | Two grab handles. | E `ScoreDrawer` `LOOP_REGION_ANCHOR` |
| **System passage** (all staves, as in Sibelius) | — | — | ND: a range over all parts is just a range (`selectCurrentMeasureAllParts`, `selectAllDisplayedParts`) |

## 2. Colours

| Colour | Meaning | Tag / source |
|---|---|---|
| Voice colour (`colors[voiceIdxInStaff]`) | The cursor, a selected head, a drag ghost, slur anchors. One colour per voice. | E `ScoreDrawer` |
| Moved colour (`movedColor`) | The original of an object being dragged. | E `ScoreDrawer` |
| Error colour (`errorColor`) | A drag target that would be refused (pitch already in the chord). | E `ScoreDrawer` `isBlocked` |
| Anchor highlight `var(--palettes-blue-300)`, `mix-blend-mode: darken` | The box behind an object whose popover is open, when the popover asks for a visible anchor. | E `ScoreSelectedTools` `ScoreSelectedGeneric` |
| Actual RGB of the voice, moved and error colours | — | ND: passed in at runtime; not recovered |

## 3. Mouse

| # | Gesture | Result | Tag / source |
|---|---|---|---|
| S3.1 | **Hover** over the staff | The nearest entity is highlighted (`setHoveredNote`, `setCursorHoveringPosition`). Over the cursor's column at an empty line, a **ghost note** of the current duration shows where a click would add a note. Over the part name, a bracket or a credit, that item highlights. | E `ScoreDrawer` `updateHover`, `tryDisplayAddNoteTarget`, `Ne()`/`yu()` |
| S3.2 | **Click on the staff** (not on a note) | Moves the cursor to the clicked column, voice and staff. | E `ScoreDrawer` `changePosition` |
| S3.3 | **Click in the cursor column at an empty line** | Adds a note there (mouse input, §NOTE_INPUT). | E `ScoreDrawer` `tryAddNote` → `addNoteAtLine` |
| S3.4 | **Click a notehead** | Selects that head (and moves the cursor to its chord). Releasing without moving plays it. | E `ScoreDrawer` `handleClick` → `selectNotehead`; `handleRelease` → `playNote` |
| S3.5 | **Click any other object** | Selects it (§1). Objects with an editor open it immediately (chord symbol, lyric, text, Roman numeral, figured bass, key, clef, time, tempo, rehearsal, multirest, repeat-x-times, bracket). | E `ScoreDrawer` `qt()`; `ScoreSelectedTools`; `ScoreTextTools` |
| S3.6 | **Click a selected dynamic/mute/pizz. again** | Arms it for dragging (`clicked: true`). | E `ScoreDrawer` `handleMouseDown` (dynamics) |
| S3.7 | **Press and drag** | Range selection (D2.1). | E `ScoreDrawer` |
| S3.8 | **Shift-click** | Extends the range to the clicked note (D2.2). | E `ScoreDrawer` `handleShiftClick` |
| S3.9 | **Click the part name** | Opens the instrument's settings (the Instruments panel's edit page, or the legacy dialog). | E `ScoreEditor` (`"part-name"` → `wt({name:"edit", partUuid})` or `loadDocumentSettings("instruments")`) |
| S3.10 | **Click an instrument bracket** | Selects it; with the custom-layout feature a popover offers "Add bracket" / "Nest bracket" and its ends can be dragged. | E `ScoreDrawer` `selectPartBracket`; `ScoreSelectedTools` `ScoreSelectedPartBracket` (`editor:brackets.add`, `editor:brackets.nest`) |
| S3.11 | **Click a credit** | Opens the credits dialog. | E §1 |
| S3.12 | **Several notes under the pointer** | The note in the current voice wins. | E `ScoreDrawer` `performInitialEventProcessing` (sorts `hoveredEntities` by `voiceIdxInStaff`) |
| S3.13 | **Double-click** | No special meaning with a mouse. | ND: `dblclick` is not listened to in the score |
| S3.14 | **Right-click** | No context menu on the score (§CONTEXT_MENUS_AND_INSPECTOR). | E/ND: the score page listens only to `mousedown`/`mouseup`/`mousemove` |
| S3.15 | **Lasso** | Toolbar "Lasso", then draw round the objects (D3.1). | E `switchLassoMode` |

## 4. Keyboard

| # | Keys | Result | Tag / source |
|---|---|---|---|
| S4.1 | ←/→ | Previous/next note ("Go to the previous note" / "Go to the next note"). | E `vue-data` `editor:goLeft`, `editor:goRight` |
| S4.2 | ⌘←/⌘→ | Previous/next measure. | E §3.3 |
| S4.3 | Home / End | Start/end of the part. | E §3.3 |
| S4.4 | ⇧⌘↑/⇧⌘↓ | Staff above/below. | E §3.3 |
| S4.5 | ⌥↑/⌥↓, Page Up/Down | Next/previous notehead of the chord. | E `editor:goUpperHead` "Next chord notehead" |
| S4.6 | V / ⇧V | Cycle voices / go to voice 2. | E §3.3 |
| S4.7 | ⌘G | Go to a measure number (prompt "Enter the number of the measure you want to jump to"). | E `editor:promptAndGoMeasure` |
| S4.8 | ⇧← ⇧→ ⇧↑ ⇧↓, ⇧⌘← ⇧⌘→ | Extend the range by note, part or measure. | E `editor:rangeSelect*` |
| S4.9 | ⌥A, ⌥⇧A | Select the current measure; in all displayed parts. | E `editor:selectCurrentMeasure*` |
| S4.10 | ⌘A, ⇧⌘A | Select the whole part; all displayed parts. | E `editor:selectCompletePart`, `selectAllDisplayedParts` |
| S4.11 | **Esc** | "Deselect everything" (`unselect`). In a text field, Esc closes the field and deselects. | E `editor:unselect`; `ScoreTextTools` `ScoreTextInput` (`Escape` → `unselect`) |
| S4.12 | Tab to move between objects | — | ND: no Tab traversal of score objects |

## 5. Touch

| # | Gesture | Result | Tag / source |
|---|---|---|---|
| S5.1 | **Tap** on the staff or a note | Moves the cursor there (and plays a tapped note). Tapping another object selects it. | E `ScoreDrawer` touch handler `handleRelease`, `applyPlainTapRelease` |
| S5.2 | **Double tap** on the score | Moves the cursor and opens the **paste menu** (Paste, Select all, Select all parts). A double tap is ≤ 300 ms down, the second within 500 ms of the first and within 30 px of it. | E `ScoreDrawer` `resolveDoubleTap` (300, 500, 30), `openActionMenuPaste`; `AudioReload` `ActionMenuPaste` |
| S5.3 | **Long press** (500 ms) | Starts a range with a 50 ms vibration (D2.3). | E `ScoreDrawer` |
| S5.4 | **Double tap the part name** (mobile app) | Focuses on that part (`focusOnPart`); gesture `partNameDoubleTap`, on by default. | E `ScoreDrawer` `onPartNameDoubleTap` |
| S5.5 | Tap a chord symbol/lyric/text | Opens its editor; on a phone the editor is a bottom sheet with a backdrop. | E `ScoreSelectedTools` `ScoreSelectedGeneric` (`displayMobileEditor`, `setHasBackdrop`) |
| S5.6 | Hover feedback | None on touch; hover handlers run only for the mouse. | E `ScoreDrawer` (`mouseManager.isTouch \|\| updateHover`) |

## 6. What each selection allows

| Selection | Allowed | Tag / source |
|---|---|---|
| Cursor on a note or rest | Every note-input key; every toggle tool applies to the note at the cursor ("add/remove … on the selected note"). Delete removes the note (or the rest, or a measure repeat). | E `editor:*.shortDescription`; `list` `remove` |
| Range | Remove, Copy, Cut, Paste, Select all, Loop, Comment (action menu); pitch shifts by step/semitone/octave (`shiftRange*`); transposition; colour (`setRangeColor`); beaming (`setRangeBeam`, `toggleForceBeamRange`); articulations on every note ("apply any marking to all of them at once"); tuplets, slur over the range (`addSlurAtRange`), hairpin, pedal, 8va, palm mute over the range (`*AtRange` actions); slash or repeat notation (`toggleRangeSlash`, `toggleMeasureRepeatRange`); duplicate (`duplicateRange`). | E `list` action names; `vue-data` "Select a range of notes with Shift+click, then apply any marking to all of them at once." |
| Single object | Delete (`removeSelectedEntity` handles dynamics, pizz., mute, hairpin, 8va, pedal, palm mute, rit./accel., a tempo, slur, tie, key, clef, time signature…); drag (§DRAG_INTERACTIONS); its popover or field. | E `list` `removeSelectedEntity` |
| Multiple (lasso) | Delete: removes every caught object. | E `list` `removeSelectedEntity` → `MULTIPLE_SELECTION` branch |
| Multiple (lasso): copy, recolour, flip | — | ND: only removal handles `MULTIPLE_SELECTION` |
| Tie | Flip, remove. | E `editor:flipTie`, `removeTie` |
| Slur | Direction above/below/auto, remove, drag ends. | E `setSlurPlacement*`; D4.1 |

## 7. Restrictions

| Case | Behaviour | Tag / source |
|---|---|---|
| Read-only score or no write right | Clicks move the cursor and select; nothing edits or drags. | E `getMouseContext` (`canEdit` false) |
| Score locked ("Allow or prevent changes to the score") | Same as read-only. | E `isEditionBlocked`; `editor:toolbar.readonly` |
| Assignment with limited tools | Only entity types in `editableSet` react to clicks. | E `getMouseContext` `editableSet`; `ScoreDrawer` `Me()` |
| Mobile editor | Empty lyric and annotation slots are shown so they can be tapped. | E `getSelectedEntityContext` (`showEmptyLyrics`, `showEmptyTextAnnotations` when `flatappname === "mobileEditor"`) |
