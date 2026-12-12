# Flat 26.11.1 — direct manipulation: every drag on the score

This lists every drag the shipped editor code implements. For each drag it gives what moves, what it snaps to, what the live preview shows, what commits on release, the touch variant and the keyboard equivalent.
The owner's question for Sibelius ("pull the LH staff away from the RH staff") has no answer in Flat: staff spacing is not draggable (§7).

**Sources and tags.** Every row names the chunk it was read from (all under `out/renderer/assets/` in `app.asar`). Minified class names change every build, so rows cite method names, action names and string keys instead.
- **E** — exact: read from code or a string. The cited identifier is the evidence.
- **I** — inferred, with the reason.
- **ND** — not found in the bundle.

Shortcuts are Mac (⌘ ⌥ ⇧). Flat binds Meta and Ctrl to the same action, so ⌘ reads Ctrl elsewhere. The full shortcut table is in [`../FLAT_SETTINGS_TOOLS_FLOWS.md`](../FLAT_SETTINGS_TOOLS_FLOWS.md) §3.3 and is cited, not repeated.

The model in one paragraph: the score is drawn by an engine and the page receives **musical hit data**, not object geometry. Each pointer event carries the hovered entities, the nearest note column (`noteMeasureUuid`, `noteIdx`, `noteTimePos`), the nearest time marker, the staff line under the pointer (half-space steps) and the surface (`SYSTEM_CONTENT`, `SYSTEM_HEADER`, `CREDITS`). Every drag therefore snaps to a note column, a time position or a staff line. **No action in the catalogue stores a free X/Y offset**, so nothing can be nudged off its musical position.

---

## 0. Rules that apply to every drag

| # | Rule | Tag / source |
|---|---|---|
| D0.1 | Pointer positions are converted to **staff spaces** on the page (`xSpace`, `ySpace`, `pageIdx`), clamped to the page. | E `ScoreDrawer` `ResponsivePage.computeSinglePosition` |
| D0.2 | **Mouse dead zone: 5 px.** After a mouse-down, moves under 5 px from the down point are swallowed; the first move ≥ 5 px starts the drag. | E `ScoreDrawer` constant `5` beside `ResponsivePage` (`xo(d,N) >= 5`) |
| D0.3 | **Touch dead zone: 5 px** (`hasMovedEnough` at `Math.hypot ≥ 5`). Moving past it also cancels the long-press timer. | E `ScoreDrawer` `updateHasMovedEnough` |
| D0.4 | **Mouse events are ignored for 500 ms after a touch ends**, so a tap is not also read as a click. | E `ScoreDrawer` constant `500` in `ResponsivePage.onEvent` |
| D0.5 | **No modifier drags.** The only modifier read on the score is Shift on mouse-down (Shift-click extends the range, §2). Alt/⌘ are never read in the drag code. | E `ScoreDrawer` (`shiftKey` is the only key flag in `pageEvent`) |
| D0.6 | **Everything snaps.** Notes snap to staff lines (0.5-space steps, lines −6.5 to 12.5) and to note slots; line objects snap their ends to note columns or to the nearest time marker; point objects snap to note columns. | E `measureUtils_attrs` `MIN_LINE:-6.5`, `MAX_LINE:12.5`; `addNoteZoom` steps of `.5`; `ScoreDrawer` `Be()` picks the nearer of note x and time-marker x |
| D0.7 | **No free offsets.** The action catalogue has no position/offset action for any object; every edit action takes musical coordinates (measure, time position, note index, placement). | I: none of the ~735 public actions or ~230 engine `action.*` names in `list-CVmMWEiG.js` takes x/y |
| D0.8 | **Placement is chosen by height, not stored as an offset.** Dropping in the upper or lower half of the staff sets `placement` above or below. Point objects and hairpins/8va/pedal: line ≥ 3 (the middle line) → above, else below. Slurs: line > 5 → above, line < 1 → below, between → auto. | E `ScoreDrawer` functions `Ee()` and `di()` |
| D0.9 | **Live preview.** While dragging, the original is redrawn in the **moved colour** and a ghost of the result is drawn at the target in the voice colour. A pitch target that collides with an existing chord note is drawn in the **error colour** and is refused on release. | E `ScoreDrawer` `updateChangePitchHover` (`movedColor`, `errorColor`, `isBlocked`) |
| D0.10 | **Release commits one action.** Each drag ends in one public action (`changePitch`, `moveChord`, `updateSelectedSlur`, `updateSelectedWedge`…). | E `ScoreDrawer` `handleMovedRelease`, `tryUpdate*` |
| D0.11 | **One drag = one undo step.** | I: one action per release, and every public action is one history entry in the action runner |
| D0.12 | **Cancel.** A touch-cancel sends `CANCEL_DOWN`, which drops the preview and keeps the original. Releasing outside the staff (another part/staff, a tab staff, the header) also drops it. | E `ScoreDrawer` `onEvent(CANCEL_DOWN)`, `isUnsupportedTarget` |
| D0.13 | **Edge auto-scroll** while dragging a range, a dynamic, a hairpin end or similar: within **70 px** of the viewport edge with a mouse, **60 px** with touch. Speed eases in quadratically up to **18** (track view, mouse), **13** (page, mouse), **13** (track, touch) or **10** (page, touch) staff spaces per tick; tick frequency constant `10`. | E `ScoreDrawer` `EDGE_DISTANCE_*`, `SPEED_MAX_*`, `SCROLL_FREQUENCY` |
| D0.14 | **Handles.** A selected line object shows two **anchors** (left and right) drawn in the voice colour; hovering one redraws it as `selected`. A selected range shows the same two anchors. There are no other handles (no bezier control points, no offsets). | E `ScoreDrawer` `createAnchorAdditionRequest` (`type: ANCHOR`, `side`, `selected`) |
| D0.15 | **Pointer cursor.** Only the loop-region handles change the cursor (`grab`). | E `ScoreDrawer` `hs()` → `setCursorStyle("grab")` |
| D0.16 | **Touch drags lock to one finger** (`lockSingleTouch`) and turn off touch scrolling (`disableTouchScroll: true`), so the page does not pan under the drag. | E `ScoreDrawer` `lockSingleTouch`, `updateEventsContext` |
| D0.17 | **Touch magnifier.** On touch, a note drag shows a loupe (`setMagnifierRequest`) with the pitch change (`CHANGE_PITCH`) or the chord move (`MOVE_CHORD`). | E `ScoreDrawer` `showsMagnifier` (= `isTouch`) |
| D0.18 | **Haptics (touch).** 8 ms tick on each new step previewed (at most one per 40 ms), 15 ms on commit, 50 ms when a long press starts a range, 15 ms on two/three-finger undo/redo. | E `ScoreDrawer` `notifyStepPreviewed`, `vibrate(15)`, `navigatorVibrate({durations:[50]})` |
| D0.19 | **Rights.** Nothing drags in read-only scores, while the score is locked (`isEditionBlocked`), or for entity types outside an assignment's `editableSet`. | E `getMouseContext` `canEdit`, `editableSet`; `ScoreDrawer` `Me()` |

## 1. Notes and chords

| # | Drag | Moves / snaps | Preview | Commits | Tag / source |
|---|---|---|---|---|---|
| D1.1 | **Notehead up/down** (mouse) | Press on any notehead (the press selects that head: `selectNotehead`), drag vertically. Snaps to staff lines and spaces (0.5-space steps), clamped to −6.5…12.5. Unpitched staves snap to the drum kit's mapped lines and keep the current head if allowed on that line. | Ghost head at the new line in the voice colour; the old head in the moved colour; error colour if the line already holds a note of the chord. | `changePitch {fromLine, toLine, notehead}`; refused if the target line is occupied. | E `ScoreDrawer` `startNoteDragNDrop`, `updateChangePitchHover`, `releaseChangePitch`, `getColumnLineHead` |
| D1.2 | **Notehead click without moving** (mouse) | — | — | Plays the note (`playNote`) and returns to the normal cursor. | E `ScoreDrawer` `handleRelease` (`!hasMoved` → `playNote`, `dropSelection`) |
| D1.3 | **Chord sideways to another slot** | Drag the note to another note/rest slot of the same staff (any measure). The whole chord moves; grace notes come along when both source and target are main notes. | Source chord in moved colour; ghost chord at the target slot in that voice's colour. | `moveChord {old…, new…}` | E `ScoreDrawer` `updateMoveChordHover`, `handleMovedRelease`; action `moveChord` = "Move chord" (`vue-data` `editor:moveChord.title`) |
| D1.4 | Horizontal drag direction | A drag that stays in the same column changes pitch; one that lands on another slot moves the chord. The decision is made on every move, not locked at the start. | — | — | E `ScoreDrawer` `resolveTarget` (`isSameLocation`) |
| D1.5 | **Switch off pitch drag / rhythm drag** | Gesture settings `verticalDragPitch` and `horizontalDragRhythm` (both on by default). With both off, note dragging is disabled. | — | — | E `gestureSettings` defaults; `ScoreDrawer` `isNoteDragDisabled`; actions `toggleVerticalDragPitch`, `toggleHorizontalDragRhythm` |
| D1.6 | **Touch: drag the note at the cursor** | Touch down inside the cursor's column (a widened hit area, `isWide`) starts a note drag of the cursor note at its line. | Magnifier + haptic ticks. | Same as D1.1/D1.3. | E `ScoreDrawer` `handleDown` → `startTouchNoteDragNDrop` |
| D1.7 | **Touch: "Add note on drag"** | With the "Add note" toolbar toggle on, touching the cursor column starts a **new** note that follows the finger and is written where it is released, at the current duration. | Magnifier. | Adds a note at the line (`addNoteAtLine`). | E `ScoreDrawer` `startTouchAddNoteDragNDrop`; strings `editor:toggleAddNoteOnDrag` "Add note on drag", hint "Note input mode on — tap any note or rest, then drag to place a new note." |
| D1.8 | Auto-zoom for touch input | Turning "Add note" on zooms in so one staff space is at least **12 px** (zoom capped at 3×), centred on the cursor. | — | — | E `addNoteZoom` constant `12`, `Math.min(12/nativeSpaceSize, 3)`; `list` `toggleAddNoteOnDrag` → `setZoom` |
| D1.9 | Tap on a note (touch, no move) | — | — | Plays it and moves the cursor there (or opens the entity tapped, if it is not a note). | E `ScoreDrawer` `applyPlainTapRelease` |
| D1.10 | Note **duration** by drag | — | — | — | ND: no drag changes a duration; durations change from keys 1–7 or the toolbar |
| D1.11 | Accidental, dot, stem, beam, flag, tie, articulation by drag | — | — | — | ND: none of these is a hit target with a drag class (§NOTE_ANATOMY_EDITING) |

## 2. Range selection

| # | Drag | Behaviour | Tag / source |
|---|---|---|---|
| D2.1 | **Press and drag on the staff** (mouse) | Any drag that starts on the score content and is not on a notehead (or with no note under it) becomes a **range selection** from the press position. The range follows the pointer column by column and across staves. | E `ScoreDrawer` default mouse handler: `MOVE` while `isMouseDown` → `startRangeSelect` |
| D2.2 | **Shift-click** | Extends from the current range's far end, or from the cursor/selected entity, to the clicked note. With nothing to extend from (or clicking the same note), it starts a new range there. | E `ScoreDrawer` `handleShiftClick`; string "Select a range of notes with **Shift+click**" (`vue-data` announcement) |
| D2.3 | **Long press** (touch, 500 ms) | Starts a range at the pressed note with a 50 ms vibration; then drag to extend. | E `ScoreDrawer` `armLongTouch` (500), `onEvent(LONG_TOUCH)` → `startRangeSelect` |
| D2.4 | **Drag a range anchor** | A finished range shows left and right anchors. Pressing one starts an anchor drag (`pr` mode) that moves only that end. | E `ScoreDrawer` range mode `handleMouseDown` (finds `ANCHOR`) |
| D2.5 | Release | The range is committed (`initRangeSelectAtPosition` / `updateRangeSelect`) and the **range action menu** opens beside it (§CONTEXT_MENUS_AND_INSPECTOR). | E `ScoreDrawer` `commitDrag`, `openActionMenuRange` |
| D2.6 | Edge auto-scroll | On while the range is being dragged. | E `activateEdgeScroller` in range mode |
| D2.7 | Keyboard equivalents | ⇧←/⇧→ one note, ⇧⌘←/⇧⌘→ one measure, ⇧↑/⇧↓ add the part above/below, ⌥A current measure, ⌥⇧A current measure in all parts, ⌘A whole part, ⇧⌘A all displayed parts. | E `Keyboard` shortcuts, cited from `../FLAT_SETTINGS_TOOLS_FLOWS.md` §3.3 |

## 3. Lasso

| # | Drag | Behaviour | Tag / source |
|---|---|---|---|
| D3.1 | **Lasso mode** | Toolbar "Lasso" (`switchLassoMode`, "Select several elements by drawing around them") arms a one-shot overlay. Draw a free shape with the primary button; a point is added every **4 px** of movement. On release the shape is resolved to the entities inside it, they become a **multiple selection**, and the mode disarms. | E `EduAssignmentSidebarToggle` `LassoOverlay` (`Pr=4`, `resolvePolygon`, `disarmLassoMode`); `voiceRO` `selectMultiple` ("Score entities the lasso caught") |
| D3.2 | Lasso cancel | Pointer cancel or lost capture clears the shape and selects nothing. The overlay also swallows the context menu, wheel and touch-move while active. | E `LassoOverlay` handlers |

## 4. Lines: slurs, hairpins, 8va, pedal, palm mute / let ring, rit./accel.

All line objects follow one pattern: **click selects** and shows two end anchors; **drag an anchor** to re-time that end; for some, **drag the body** to flip it above/below. The order of ends is enforced (start must stay before stop, `He()`).

| # | Object | End-anchor drag | Body drag | Tag / source |
|---|---|---|---|---|
| D4.1 | **Slur** | Drag either end to another note of the same staff; the end snaps to that note (`noteIdx`). The vertical position of the drop also sets the placement (above/below/auto by D0.8). | ND: no body drag; a click on the body only selects | E `ScoreDrawer` slur mode + anchor mode (`updateSelectedSlur`, `di()`); action `editSelectedSlur` removes and re-adds the slur |
| D4.2 | **Hairpin (wedge)** | Drag either end; it snaps to the nearer of the note column and the time marker. The **right end may reach the end of the measure** (`measureEndReachable`). | Drag the body vertically: flips **above/below** only (time does not change). | E `ScoreDrawer` wedge modes (`updateSelectedWedge`, `Be()`, `Ee()`) |
| D4.3 | **Octave line (8va/8vb/15ma/15mb)** | As D4.2. | Flips above/below. | E `ScoreDrawer` `tryUpdateOctaveShift`, octave anchor mode |
| D4.4 | **Piano pedal** | As D4.2. | Flips above/below (I: same class shape as the hairpin). | E `ScoreDrawer` pedal mode (`updateSelectedPianoPedal`) |
| D4.5 | **Palm mute / let ring** (`PLUCKED_RANGE`) | As D4.2. | Flips above/below. | E `ScoreDrawer` plucked-range modes (`updateSelectedPluckedRange`) |
| D4.6 | **Accelerando / ritardando** (`TEMPO_CHANGE`) | As D4.2; always drawn above. | ND | E `ScoreDrawer` tempo-change anchor mode (`updateSelectedTempoChange`, `placement: "above"`) |
| D4.7 | **Tie** | — | — | ND: a tie is selectable (`selectTie`) and flippable (`flipTie`), not draggable |
| D4.8 | **Glissando, slide, hammer-on** | — | — | ND: added to the next note by command only (`addGlissandoToNextNote`, `addSlideToNextNote`) |

## 5. Point objects: dynamics, mute, pizz./arco

| # | Object | Drag | Tag / source |
|---|---|---|---|
| D5.1 | **Dynamic** | First click selects it; pressing it again starts the drag. Drag along the same staff: the dynamic jumps to the **note column** under the pointer, and the drop height sets above/below. Shown as a ghost in the moved colour while dragging. Released elsewhere (another staff, header) it stays put. | E `ScoreDrawer` dynamics modes (`clicked` flag, `updateSelectedDynamics {measureUuid, timePos, dpq, placement}`) |
| D5.2 | **Trumpet mute (con sord./senza)** | Same as D5.1. | E `ScoreDrawer` mute mode (`updateSelectedMute`, `Ee()`) |
| D5.3 | **Pizzicato / arco** | Same as D5.1. | E `ScoreDrawer` pizzicato mode (`updateSelectedPizzicato`, `Ee()`) |
| D5.4 | Articulations, ornaments, fermatas, fingerings | — | ND: attached to the note; no drag class |

## 6. Text, chord symbols, lyrics, title and credits

| # | Object | Drag | Tag / source |
|---|---|---|---|
| D6.1 | **Chord symbol** | Not draggable. A click selects it and opens its editor; moving it means deleting and re-entering at another position. | E `ScoreDrawer` jazz-harmony mode has only hover and click (`abstractHandleClick` → `selectJazzHarmony`) |
| D6.2 | **Lyric** | Not draggable; a click opens the in-place lyric field. | E `ScoreDrawer` lyric mode (click → `selectLyric`) |
| D6.3 | **Staff text (annotation)** | Not draggable. ↑/↓ while editing moves it **above/below** the staff. | E `ScoreDrawer`; `voiceRO` `goUpText`/`goDownText` set `placement` |
| D6.4 | **Figured bass, Roman numeral** | Not draggable; ↑/↓ change the figured-bass level. | E `ScoreDrawer`, `voiceRO` |
| D6.5 | **Title, subtitle, composer, lyricist, arranger, rights** (credits) | Not draggable. A click on the credits surface selects the credit and opens the **credits dialog** ("Edit Score Credits (Title, Composer...)"). | E `ScoreDrawer` `selectCredit`; `ScoreEditor` watcher `"credits"` → `loadDocumentSettings("credits")` |
| D6.6 | Tempo mark, rehearsal mark, repeat-x-times text | Not draggable; a click opens a small popover (§CONTEXT_MENUS_AND_INSPECTOR). | E `ScoreSelectedTools` |
| D6.7 | Text styles (font, size) | Set per text type for the whole score, not by handle. | E, cited: `../FLAT_SETTINGS_TOOLS_FLOWS.md` §1.3 "Text styles" |

## 7. Staves, systems, pages, brackets

| # | Drag | Behaviour | Tag / source |
|---|---|---|---|
| D7.1 | **Staff spacing** (pull LH away from RH) | Not available on the score. Spacing is numeric: "Minimum space between staves", "Minimum space between systems", "Spacing between instruments" in Layout. | ND on the score; values E, cited `../FLAT_SETTINGS_TOOLS_FLOWS.md` §1.3 |
| D7.2 | **System/page margins, system indent** | Not draggable; numeric in Layout > Pages. | ND on the score; E cited §1.3 |
| D7.3 | **Measure width / note spacing** | Not draggable; one score-wide "Note spacing" coefficient. | ND on the score; E `setNotesSpacingCoeff` |
| D7.4 | **System or page break** | Not draggable; toggled on a measure (§LAYOUT_ON_SCORE). | E `toggleSystemBreak`, `togglePageBreak` |
| D7.5 | **Instrument bracket ends** | With the custom-layout plan feature, a selected bracket shows anchors at its top and bottom; dragging one changes which parts it spans. | E `getSelectedEntityContext` `canResizePartBrackets: accountFeatures.customLayout`; `ScoreDrawer` `startPartBracketAnchorDrag`, `updateSelectedPartBracket` |
| D7.6 | **Instrument order** | Not on the score; reordered by drag in the Instruments panel ("Drag and drop an instrument to change its position in the score."). | E `vue-data` `tip-move`; panel covered in `../FLAT_UI_SHELL_AND_MOTION.md` §1.6 |
| D7.7 | **Add / remove measure at the end** | Not a drag: **+** and **−** buttons float beside the last measure, shown only when the staff is at least 20 px tall (4 spaces × space size ≥ 20). | E `EduAssignmentSidebarToggle` `MeasureControls` (`spaceSize*4 >= 20`, `addMeasureToEnd`, `removeLastMeasure`) |

## 8. View drags and gestures

| # | Gesture | Behaviour | Tag / source |
|---|---|---|---|
| D8.1 | **Loop region handles** | When a loop region exists, its left/right handles are hit targets with a `grab` cursor; dragging one moves that bound to the note column under the pointer. | E `ScoreDrawer` `startLoopRegionDrag`, `updateLoopRegionBound` |
| D8.2 | **Pinch** | Zooms in/out around the pinch centre, after the fingers separate by more than 6 px; one zoom step per 10 px change in distance. | E `ScoreDrawer` `classifyTwoPending` (`y > 6`), `handlePinchMove` (`Math.abs(o) <= 10`) |
| D8.3 | **Two-finger swipe down** | Zooms to page width (gesture `twoFingerSwipeDownFit`, on by default). Needs > 40 px downward and more than twice the sideways movement. | E `ScoreDrawer` `classifyTwoPending` (`A > 40 && A > 2*|v|`), `onTwoFingerSwipeDown` → `zoomPageWidth` |
| D8.4 | **Two-finger tap** | Undo (gesture `doubleTapUndo`, on by default). | E `ScoreDrawer` `onTwoFingerTap`; string "Faster undo: two-finger tap the score" |
| D8.5 | **Three-finger tap** | Redo (gesture `tripleTapRedo`, on by default). More than 3 fingers blocks the multi-tap. | E `ScoreDrawer` `onThreeFingerTap`, `peakFingerCount > 3` |
| D8.6 | One-finger drag elsewhere | Scrolls the page (native scrolling), unless a drag mode has set `disableTouchScroll`. | E `ScoreDrawer` touch handler `A()` |
| D8.7 | Ctrl-wheel / trackpad pinch on desktop | — | ND in the score code; zoom is ⌘= / ⌘− / ⌘0 |

## 9. Keyboard equivalents

| Drag | Keyboard | Tag / source |
|---|---|---|
| Notehead up/down | ↑/↓ diatonic step, ⌘↑/⌘↓ octave; on a range the same keys shift the whole range (`shiftRange*`). Half steps: `shiftHalfToneUp/Down` (no default key). | E `../FLAT_SETTINGS_TOOLS_FLOWS.md` §3.3; `vue-data` `editor:shiftRangeHalfToneUp` "Increase the pitch of the selection by a semitone" |
| Chord to another slot | Cut (⌘X) and paste (⌘V); duplicate with R. | E §3.3 |
| Move between chord notes | ⌥↑/⌥↓ or Page Up/Page Down ("Next chord notehead"). | E §3.3; `editor:goUpperHead` |
| Slur/hairpin end | ND: no key moves an end; re-apply the tool to a new range. | ND |
| Slur direction | "Upward Slur", "Downward Slur", "Automatic Slur Direction" (`setSlurPlacement*`). | E `vue-data` |
| Tie direction | "Flip Tie". | E `editor:flipTie` |
| Text above/below | ↑/↓ while editing staff text. | E `voiceRO` `goUpText`/`goDownText` |
