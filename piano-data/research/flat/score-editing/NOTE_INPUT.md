# Flat 26.11.1 — note input on the score

Every way to put notes on the score, with what happens on the score itself: the cursor, the hover ghost, the click, the touch piano, the drag-to-add gesture. The key map and the three mode axes are already recorded and are cited, not repeated.

**Already recorded (cite):** [`../FLAT_SETTINGS_TOOLS_FLOWS.md`](../FLAT_SETTINGS_TOOLS_FLOWS.md) §3.2 (edit modes Melody / Chord / Insert, duration-change Replace / Insert, rest duration Keep / Change, workflow modes, voices, pitch and duration keys, tab and unpitched input), §3.3 (every default shortcut), §2.1–2.2 (MIDI settings, Live MIDI review); [`../FLAT_PLAYER_AND_PIANO.md`](../FLAT_PLAYER_AND_PIANO.md) §2 (on-screen piano, fretboard, drum pads, MIDI input).

**Sources and tags.** Chunks under `out/renderer/assets/`.
- **E** — exact: read from code or a string; the identifier is the evidence.
- **I** — inferred, with the reason.
- **ND** — not found in the bundle.

---

## 1. Methods

| Method | Duration chosen by | Pitch chosen by | Where it writes | Tag / source |
|---|---|---|---|---|
| Computer keyboard | Digits 1–7 (whole…64th) on the cursor note or rest | Letters A–G (octave chosen nearest the previous note, I) | At the cursor | E §3.2; I: octave rule not found in the strings |
| **Mouse on the staff** | The cursor's current duration | The line under the pointer | At the cursor's column | E `ScoreDrawer` `tryDisplayAddNoteTarget`, `tryAddNote` |
| On-screen piano (touch UI) | Current duration | The key | At the cursor | E `vue-data` "Tap a key (or chord) on the piano to insert a note at the marked position" |
| **Touch drag-to-add** ("Add note on drag") | Current duration | Where the finger is released | At the touched column | E `ScoreDrawer` `startTouchAddNoteDragNDrop` |
| MIDI keyboard, step | Current duration | The key played | At the cursor; ⇧M notates while playing | E §3.3 `toggleMidiInputNotation` |
| Live MIDI recording | Quantized afterwards in a review panel | Played | Over the recorded span | E §2.2 |
| Tab | Shift+digit on a tab staff | Fret digits, two digits typed quickly for frets above 9 | At the cursor string | E `editor:tutorial.frets.p1` |
| Unpitched (drums) | Current duration | Per-kit shortcuts or the kit line clicked | At the cursor | E §3.2; `getMouseContext` `unpitched.linesMap` |
| Score Assistant (AI) | — | — | Through the action catalogue | E cited §3.4 |

## 2. The cursor

| # | Behaviour | Tag / source |
|---|---|---|
| N2.1 | The cursor is always on a note or rest slot of one voice in one staff (plus a grace index). Every input writes there. | E `ScoreDrawer` (`partUuid`, `measureUuid`, `voiceUuid`, `staffUuid`, `noteIdx`, `graceIdx`) |
| N2.2 | It is drawn as a **teardrop** in the voice colour; in **Insert** mode as an **insert cursor** between slots. | E `ScoreDrawer` (`TEARDROP_CURSOR`, `INSERT_CURSOR`) |
| N2.3 | Measures are always full: writing a note consumes a rest of the same length; removing one gives the rest back. | E `editor:tutorial.durations.p1` |
| N2.4 | Click on the staff or tap moves the cursor ("Click on the staff to move the cursor to the time position where you want to insert the note."). | E `editor:tutorial.notes.p-mouse-1`; `ScoreDrawer` `changePosition` |
| N2.5 | Collaborators' cursors are drawn too (one per user id). | E `ScoreDrawer` `onExternalPosition`, `setExternalPositions` |
| N2.6 | Without an explicit duration the input duration falls back to a quarter. | E `ScoreDrawer` `getDuration` (`QUARTER` default) |

## 3. Mouse input in detail

| # | Behaviour | Tag / source |
|---|---|---|
| M3.1 | **Hover** the cursor's column: a ghost note of the current duration follows the pointer line by line in the voice colour ("Hover the staff to choose the pitch, then click to add the note."). | E `editor:tutorial.notes.p-mouse-1`; `tryDisplayAddNoteTarget` |
| M3.2 | **Click** writes the note at that line (`addNoteAtLine(line, head)`). In Melody mode the note replaces the rest/note and the cursor moves on; in Chord mode it stacks; in Insert mode it pushes content right (mode texts in §3.2). | E `ScoreDrawer`; mode descriptions `editor:setEditionMode*` |
| M3.3 | **Add to the previous chord.** In **Melody** mode the ghost also appears over the **previous** column (the note just written), with that note's duration; a click there adds a pitch to it (`addPreviousNoteAtLine`). So: click, click, click writes a melody; clicking back on the last column builds a chord. | E `getMouseContext` `canAddNoteBefore: editionMode === "melody"`; `ScoreDrawer` `getPreviousPosition`, `addPreviousNoteAtLine`, `getPreviousDuration` |
| M3.4 | No ghost on a line already in the chord; the click there selects/drag the head instead. | E `tryDisplayAddNoteTarget` (`getLinesAtPosition().includes(line)` → no target) |
| M3.5 | Pitch range: lines −6.5 to 12.5 (ledger range ≈ 7 spaces below and above the staff); outside lines are clamped. | E `measureUtils_attrs` `MIN_LINE`, `MAX_LINE`; `getColumnLineHead` clamps |
| M3.6 | Accidental of a clicked note follows the key signature; change it afterwards with −/=/0. | I: `addNoteAtLine` takes only a line |
| M3.7 | Unpitched staff: the line snaps to the nearest kit line; the head is the kit default for that line unless the chosen unpitched head is allowed there. | E `getMouseContext` `unpitched`; `getColumnLineHead` |
| M3.8 | A clicked note is not auditioned on add (I); a click on an existing head without moving plays it. | E `handleRelease` → `playNote`; I for the add case (no `playNote` in `tryAddNote`) |

## 4. Touch input in detail

| # | Behaviour | Tag / source |
|---|---|---|
| T4.1 | Tap the staff to place the cursor ("Tap anywhere on the staff to choose where to insert a note. Your position is marked by the cursor indicator."). | E `vue-data` `mob-p1` |
| T4.2 | Tap piano keys to insert at the cursor; tapping the same key on a selected note removes that pitch ("Select the note and tap the same piano keys to remove the note."). | E `vue-data` `note-instructions` |
| T4.3 | **Add note on drag** (toolbar "Add note"; "Note input mode on — tap any note or rest, then drag to place a new note."): touch the cursor column, a new note follows the finger with a magnifier and an 8 ms haptic tick per line, and is written on release. | E `editor:toggleAddNoteOnDrag`; `ScoreDrawer` `startTouchAddNoteDragNDrop`, `notifyStepPreviewed` |
| T4.4 | Turning it on zooms until one staff space is at least 12 px (at most 3×), centred on the cursor. | E `addNoteZoom` |
| T4.5 | Without "Add note on drag", touching the cursor column drags the existing note (pitch or slot, D1.6). | E `ScoreDrawer` `startTouchNoteDragNDrop` |
| T4.6 | The on-screen keyboard can be hidden or shown ("switchTouchUI"); on desktop it is the "Piano keyboard" toolbar item. | E `scoreViewer` `switchTouchUI`; §2.1 of the player file |
| T4.7 | Tutorial animations exist for changing duration and pitch on mobile and desktop (GIF assets `change-duration-*`, `change-pitch-*`). | E asset names in `assets/` |

## 5. After a note is written

| # | Action | Keys / tool | Tag / source |
|---|---|---|---|
| A5.1 | Change pitch | ↑/↓, ⌘↑/⌘↓; drag (D1.1); J respell | E §3.3 |
| A5.2 | Change duration | 1–7; ⌥⇧←/⌥⇧→ shorten/lengthen; mode Replace/Insert decides what happens to the following notes | E §3.2–3.3 |
| A5.3 | Add to the last note | ⇧+letter, ⇧−/⇧=/⇧0, "Tie the last note added" | E `editor:*LastNote` |
| A5.4 | Prepare the next note | "Make the next note flat/sharp/natural" | E `editor:flatUpcomingNote` etc. |
| A5.5 | Move the chord to another slot | Drag (D1.3) | E |
| A5.6 | Delete | Delete (note → rest); Backspace deletes then goes left | E §3.3 `removeThenGoLeft` |
| A5.7 | Duplicate | R (the cursor note; or the range) | E `editor:duplicate`; `list` `duplicateCursorNote`, `duplicateRange` |

## 6. Objects added during input

| Object | How | Tag / source |
|---|---|---|
| Slur | S at the note (toggles) or over a range | E §3.1 |
| Tie | , | E §3.3 |
| Tuplet | ⇧2–⇧9 before typing the notes | E §3.3 |
| Grace | 9 [note mode] | E §3.3 |
| Hairpin | ⇧, / ⇧. | E §3.3 |
| Pedal | P | E §3.3 |
| Dynamics, articulations, ornaments | Digits in the matching workflow mode (⌘5, ⌘3, ⌘4) | E `vue-data` nudges ("Press ⌘/Ctrl+5 to enter Dynamics mode…") |
| Lyrics, chords, text | ⌘L, ⌘K, ⌘E then type (§TEXT_AND_CHORD_SYMBOLS) | E |

## 7. Measures during input

| Action | Keys / control | Tag / source |
|---|---|---|
| Insert measure after / before | ⌥↩ / sidebar | E §3.1 |
| Add measure at the end | ⇧⌘↩, or the **+** button after the last measure | E §3.3; `MeasureControls` |
| Remove measure | ⌘⌫; **−** button removes the last measure (only when there is more than one) | E §3.3; `MeasureControls` (`hasMultipleMeasures`) |
| Go to measure | ⌘G | E §3.3 |

## 8. What is not there

| Missing | Tag / source |
|---|---|
| Re-input pitches over an existing rhythm | ND |
| Flexi-time style real-time input straight into notation | E/ND: Live MIDI records and then reviews (§2.2), not live notation |
| A mouse palette "loaded pointer" that drops an object where clicked | ND |
| Cross-staff notes (move a note to the other piano staff) | ND: `moveChord` keeps the staff (`partUuid !==`/`staffUuid !==` → unsupported target) |
