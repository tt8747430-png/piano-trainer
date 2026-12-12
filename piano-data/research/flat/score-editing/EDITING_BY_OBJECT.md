# Flat 26.11.1 — editing by object

For each kind of object on the score: how it is created, selected, moved and edited, what it shows when selected, and how it is deleted. Drags are detailed in [DRAG_INTERACTIONS.md](DRAG_INTERACTIONS.md), note parts in [NOTE_ANATOMY_EDITING.md](NOTE_ANATOMY_EDITING.md), text in [TEXT_AND_CHORD_SYMBOLS.md](TEXT_AND_CHORD_SYMBOLS.md).

**Sources and tags.** Chunks under `out/renderer/assets/`.
- **E** — exact: read from code or a string; the identifier is the evidence.
- **I** — inferred, with the reason.
- **ND** — not found in the bundle.

"§3.x" refers to [`../FLAT_SETTINGS_TOOLS_FLOWS.md`](../FLAT_SETTINGS_TOOLS_FLOWS.md) (tool catalogue with shortcuts, tool sub-panels).

## How to read the tables

- **Create** is always "put the cursor (or a range) where it goes, then use the tool or key". No object is created by dragging from a palette onto the score (ND).
- **Select** is a click or tap unless stated.
- **Move** names the drag from DRAG_INTERACTIONS, or "—" when the object cannot move except by deleting and re-creating it.
- **Shows when selected** is what appears on the score: anchors, a popover (a small floating panel anchored to the object on desktop, a bottom sheet on a phone), or an in-place text field.
- **Delete** is Delete/Backspace on the selection unless stated.

---

## 0. Rules for every object

| # | Rule | Tag / source |
|---|---|---|
| O0.1 | Every object is attached to a musical position: a note (slur, tie, articulation, lyric), a time position on a staff (dynamic, hairpin, text, chord symbol), or a measure (clef, key, time, barline, rehearsal, breaks). | E `list` action parameters (`noteIdx`, `timePos`/`dpq`, `measureUuid`) |
| O0.2 | No object has a stored offset; nothing can be nudged, reset or locked. | I: no offset parameter on any action (`list`) |
| O0.3 | Most object tools are **toggles** on the cursor position: the same tool adds or removes ("add/remove … at the selected position"). | E `editor:*.shortDescription` |
| O0.4 | A popover for an object is placed by `requestPosition` (the engine returns the object's box) and re-placed after every redraw. | E `ScoreSelectedTools` (`requestPosition`, `lastDrawTs`) |
| O0.5 | On a small phone screen, popovers become bottom sheets with a backdrop. | E `ScoreSelectedTools` `ScoreSelectedGeneric` (`displayMobileEditor`, `isSmallScreen`, `setHasBackdrop`) |
| O0.6 | Delete on any selected object routes to one action, `removeSelectedEntity`, which knows the object type. | E `list` `remove` → `removeSelectedEntity` |

## 1. Notes and rhythm

| Object | Create | Select | Move | Shows when selected | Edit | Delete | Tag / source |
|---|---|---|---|---|---|---|---|
| Note | Letters A–G, click on the staff, touch piano, MIDI (§NOTE_INPUT) | Click the head; arrows | D1.1–D1.4 | Head in voice colour | Keys (pitch, accidentals, duration) | Delete → rest | E `ScoreDrawer`; §3.3 |
| Chord | ⇧+letter, ⌥+digit, Chord mode | Click a head; ⌥↑/↓ walks heads | Whole chord sideways (D1.3) | — | Toggle a pitch by its letter | Delete per head or whole chord | E §3.2 |
| Rest | Measures are always full; 8 inserts a rest | Click; arrows | — | — | Duration keys 1–7 | "Delete the rest or hide the voice" | E `editor:tutorial.durations`, `deleteRestOrHideVoice` |
| Tuplet | ⇧2–⇧9 | Its notes | — | — | `replaceTuplet` | "Remove a tuplet" | E `list`, `editor:removeTuplet` |
| Grace note | 9; Acciaccatura | Click; arrows | As a note | — | — | Delete | E §3.1 |
| Tie | , | Click the tie | — | Selected tie | "Flip Tie" | Delete; "Remove Tie" | E `selectTie`, `flipTie` |
| Slur | S on a note, or over a range (`addSlurAtRange`) | Click | Drag an end (D4.1) | Two anchors | "Upward/Downward/Automatic Slur Direction" | Delete; "Remove Slur" | E `editor:setSlurPlacement*`; `ScoreDrawer` |
| Articulation, ornament, fermata | Toggle tool or digit in its mode | — (not a hit target) | — | — | Toggle again | Toggle off; `clearMarkings` | E §3.1; ND as a target |
| Fingering | "Fingerings" / 0–5 | — | — | — | — | "Remove fingering" | E `editor:removeFingering` |
| Tremolo, arpeggio, glissando, slide, hammer-on | Tool on the note (to the next note for gliss./slide/hammer) | — | — | — | — | Toggle off | E §3.1; `list` `addGlissandoToNextNote` |

## 2. Lines

| Object | Create | Select | Move | Shows when selected | Edit | Delete | Tag / source |
|---|---|---|---|---|---|---|---|
| Hairpin (crescendo/diminuendo) | ⇧, / ⇧. at the note or over a range | Click | End anchors re-time; body flips above/below (D4.2) | Two anchors | — | Delete | E `toggleCrescendoBelow`; `ScoreDrawer` wedge modes |
| 8va / 8vb / 15ma / 15mb | ⌘⇧8 / ⌘⇧9 / tools | Click | As hairpin (D4.3) | Two anchors | — | Delete (the notes are re-transposed back: `transpose: true`) | E `list` `RemoveOctaveShiftAtTimePos {transpose:true}` |
| Piano pedal | P | Click | As hairpin (D4.4) | Two anchors | — | Delete | E `togglePedal`; `ScoreDrawer` |
| Palm mute / let ring | Tools (above/below variants) | Click | As hairpin (D4.5) | Two anchors | — | Delete | E `editor:toggleBelowPalmMute` etc. |
| Accelerando / ritardando | Tools | Click | Ends only (D4.6) | Two anchors | — | Delete | E `toggleAccelerando`, `toggleRitardando` |
| A tempo | Tool | Click (`TEMPO_MARKER`) | — | — | — | Delete | E `toggleATempo` |
| Endings (1st–4th) | "Toggle 1st Ending"… on the measure | — | — | — | — | Toggle off | E §3.1 |

## 3. Point marks

| Object | Create | Select | Move | Edit | Delete | Tag / source |
|---|---|---|---|---|---|---|
| Dynamic | Digit in Dynamics mode (⌘5) or the tool | Click; click again to arm the drag | To another note column and above/below (D5.1) | — | Delete | E `ScoreDrawer`; §3.1 |
| Mute (con sord./senza) | Tool | Click | As dynamic (D5.2) | — | Delete | E `selectMute` |
| Pizz. / arco | Tool | Click | As dynamic (D5.3) | — | Delete | E `selectPizzicato` |
| Swing mark | "Swing Eighths" / "Swing Sixteenths" | Click (`SWING`) | — | — | "Remove selected swing" | E `editor:removeSwingAtSelected` |

## 4. Text objects

| Object | Create | Select | Move | Shows when selected | Delete | Tag / source |
|---|---|---|---|---|---|---|
| Staff text ("Annotation") | ⌘E at the cursor | Click | ↑/↓ above/below while editing; ←/→ to the previous/next position | In-place text field in the score's font | Empty the field | E `ScoreTextTools` `ScoreTextWord`; `editor:word` |
| Lyric | ⌘L | Click | — | In-place field; ↑/↓ change verse (up to 6) | Empty the field | E `ScoreTextLyrics` |
| Chord symbol | ⌘K | Click | — | Text field with live chord preview, or the step-by-step chord builder | Empty + Enter shows "Remove"; ⌘⌫ | E `ScoreSelectedTools` `JazzChordsTextDropdownContent` |
| Chord diagram (fretboard) | From the chord symbol on tab staves | Click (`JAZZ_FRAME`) | — | Fretboard editor: click a fret to set or clear it | — | E `ScoreSelectedTools` `FrameDropdownContent` (`clickOnFret`) |
| Roman numeral | ⌘⇧K | Click | — | Text field or builder (Degree, Quality, Inversion, "Of degree") | Empty; "Delete Chord" | E `editor:romanNumerals` |
| Figured bass | ⌘B | Click | — | In-place field; ↑/↓ change level | Empty | E `ScoreTextFiguredBass` |
| Tempo mark | Tempo tool | Click | — | "Tempo Editor" popover: bpm, beat unit, word | `removeTempo` | E `ScoreSelectedTools` `ScoreSelectedMetronome`; §3.4 |
| Rehearsal mark | Letter, measure-number or custom tool | Click | — | Rehearsal popover | Delete | E `ScoreSelectedRehearsal` |
| Repeat-x-times text | "Repeat X times" | Click | — | Popover with a number field ("Times to repeat") | Delete | E `ScoreSelectedRepeatXTimes`, `editor:addRepeatXTimes.placeholder` |
| Title and other credits | Credits dialog | Click the credit | — | Opens the credits dialog | Clear in the dialog | E `ScoreEditor` `loadDocumentSettings("credits")` |

## 5. Measure-level objects

| Object | Create | Select | Shows when selected | Delete | Tag / source |
|---|---|---|---|---|---|
| Clef | Clef panel at the cursor | Click | Clef popover (G, C1–C5, F3–F5 and octave variants) | Delete (`removeClefAtSelected`) | E `ScoreSelectedClef`; §3.4 |
| Key signature | Key panel | Click | Key popover (♯1–7, ♭1–7, C/Am; this part or all) | Delete (`removeKeyAtSelected`) | E `ScoreSelectedKeySig`; §3.4 |
| Time signature | T, or the panel | Click | Time popover (presets and custom) — desktop and tablet only | Delete (`removeTimeSignatureAtSelected`) | E `ScoreSelectedTimeSig` (hidden when `displayMobileNativeEditor`) |
| Barlines, repeats | [ and ], tools | — | — | Toggle off | E §3.1 |
| Segno, coda, D.C., D.S., Fine, To Coda | Tools | — | — | Toggle off | E §3.1 |
| Multimeasure rest | "Add multimeasure rest" | Click | Popover: number of measures ("Multimeasure rest editing") | "Remove multi-measure rest" | E `ScoreSelectedMmr`, `editor:multiMeasureRest` |
| Measure repeat (1/2 bars) | Tools | Click | — | Delete | E `selectMeasureRepeat` |
| Slash / rhythmic notation | Tools on measures | — | — | Toggle off | E §3.1 |
| System break | ⌘↩ | Click the break marker | — | Delete (`removeSystemBreak`) | E `selectSystemBreak`, `editor:toggleSystemBreak` |
| Page break | Tool | Click the marker | — | Delete | E `selectPageBreak` |
| Measure | ⌥↩ after, tool before, ⇧⌘↩ at end, **+** button after the last measure | Range | — | ⌘⌫; **−** button on the last measure | E §3.3; `MeasureControls` |

## 6. System-level objects

| Object | Select | Shows when selected | Edit | Tag / source |
|---|---|---|---|---|
| Instrument name | Click (desktop) | — | Opens instrument settings | E `ScoreEditor` `"part-name"` |
| Instrument bracket | Click | Popover: "Add bracket", "Nest bracket", "Remove"; anchors at both ends with the custom-layout feature (D7.5). Limits: "No room for another bracket", "Nesting requires a bracket spanning three or more parts", "Brackets can be nested only one level deep". | Drag ends | E `ScoreSelectedPartBracket`; `editor:brackets.*` |
| Staff / system spacing | — | — | Layout panel numbers only | E §1.3 |

## 7. Gaps compared with Sibelius

| Missing in Flat | Tag / source |
|---|---|
| Free offsets and nudging of any object; Reset Position / Reset Design | I: no offset actions (O0.2) |
| Slur and tie shape handles | ND |
| Stem direction, stem length, beam angle | ND |
| Dragging text, chord symbols, lyrics, titles | E: their modes have click and hover only (`ScoreDrawer`) |
| Staff and system drags; Make Into System; Lock Format | ND; layout is numeric (§LAYOUT_ON_SCORE) |
| Hiding single objects | ND |
| Copy of a multiple selection | ND: only delete handles a lasso set |
