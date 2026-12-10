# Flat 26.11.1 — editing each part of a note or chord

For each part of a note (notehead, accidental, dot, stem, flag, beam, tie, articulation, ornament, fingering, grace note, tremolo, arpeggio, single notes of a chord, rest, tuplet, ledger lines, colour) this file says how it is selected, whether it drags, which keys change it, how it flips, hides and resets.

The short version: in Flat **only the notehead is a hit target of its own**. Every other part is a property of the note or chord at the cursor, changed by a toggle tool or a key, never selected or dragged on its own. There is no reset, because nothing can be moved off its default.

**Sources and tags.** Chunks under `out/renderer/assets/`.
- **E** — exact: read from code or a string; the identifier is the evidence.
- **I** — inferred, with the reason.
- **ND** — not found in the bundle.

Default keys come from `Keyboard-roDb8mrR.js` (`Keyboard-ew5AK_5D.js` in the 26.11.0 build the earlier file read) and are listed in full in [`../FLAT_SETTINGS_TOOLS_FLOWS.md`](../FLAT_SETTINGS_TOOLS_FLOWS.md) §3.2–3.3; this file cites them. "[mode]" means the key only works in that workflow mode (⌘3 articulations, ⌘4 ornaments, ⌘5 dynamics).

---

## 1. Notehead

| Aspect | Behaviour | Tag / source |
|---|---|---|
| Select | Click the head (`selectNotehead`, entity `NOTE_HEAD` with its `line` and `notehead`). From the keyboard, ⌥↑/⌥↓ or Page Up/Down walks through the heads of the chord ("Next chord notehead"). | E `ScoreDrawer`; `vue-data` `editor:goUpperHead` |
| Drag | Vertically to another line or space: re-pitches. Sideways to another slot: moves the whole chord (D1.1–D1.4). | E `ScoreDrawer` `changePitch`, `moveChord` |
| Nudge | ↑/↓ diatonic, ⌘↑/⌘↓ octave; half steps exist as actions (`shiftNoteHalfToneUp/Down`) with no default key. | E §3.3; `list` action names |
| Respell | J switches enharmonic ("change the selected note to its enharmonic"). | E `editor:switchEnharmonic` |
| Shape | Unpitched staves: 13 drum heads (Normal, X, Slash, CircleX, Slashed, BackSlashed, Diamond, Triangle, InvertedTriangle, Square, Cross, ArrowDown, ArrowUp). Pitched staves: score-wide note-name, solfège or shape-note heads in Layout; no per-note shape tool. | E cited §3.1 and §1.3; I: no `setNotehead` button in the pitched sidebar sections |
| Ghost note | ⇧X adds or removes parentheses round the selected head. | E `editor:ghostNote` "Add/remove parentheses around the selected notehead" |
| Dead note | X (an x head, mainly for tab). | E §3.1 |
| Colour | "Set note color" with a #RRGGBB picker; ranges take `setRangeColor`. | E `editor:setNoteColor`, `setRangeColor`; picker cited §3.4 |
| Play | Releasing a click on a head without moving plays it. | E `ScoreDrawer` `playNote` |
| Hide | — | ND: no per-note hide |
| Reset | — | ND: nothing to reset; position is always the pitch |

## 2. Accidental

| Aspect | Behaviour | Tag / source |
|---|---|---|
| Add / remove | − flat, = sharp, 0 natural on the selected note; with nothing to change, it applies to the next note entered. ⇧ variants act on the last note added. | E `editor:flat`, `flatLastNote`, `flatUpcomingNote` short descriptions |
| Courtesy | Pressing the key again on a note that already has that accidental adds a courtesy accidental ("Add flat or courtesy"). | E `editor:addFlatOrToggleCourtesy` |
| Double | 𝄪 / 𝄫 in the accidentals pill. | E `editor:doubleSharp`, `doubleFlat` |
| Quarter tones | ⌥− / ⌥= and ⌥⇧ variants, when the part allows quarter tones. | E §3.3, §3.4 |
| Select or drag on its own | — | ND: not a hit target |

## 3. Dot

| Aspect | Behaviour | Tag / source |
|---|---|---|
| Add | . one dot, ⌥. two dots. Refused when the result would be shorter than a 64th: "You can't add a dot to this duration…". | E §3.3; `editor:addDot.errorTooSmallDuration` |
| Select or drag | — | ND |

## 4. Stem, flag, ledger lines

| Aspect | Behaviour | Tag / source |
|---|---|---|
| Stem direction | Follows the voice (voice 1 up, voice 2 down when two voices share a staff). No flip tool. | I: no stem action among the ~735 actions; the editor has no "flip" except ties |
| Stem length, flag, ledger lines | — | ND: no tool, no hit target |

## 5. Beam

| Aspect | Behaviour | Tag / source |
|---|---|---|
| Force | "Force beaming" / "Force unbeaming" on the note or range; back to automatic with `setNoteBeamAuto`. | E `editor:toggleForceBeam`, `toggleForceUnbeam`; `list` `setNoteBeamAuto`, `setRangeBeam` |
| Pattern | "Beaming Pattern" (custom auto beaming) per time signature. | E `editor:beamingPolicy` |
| Rests inside beams | Toolbar toggle "Display rests inside beams". | E `editor:toolbar.restsInsideBeams` |
| Angle, height, feathering | — | ND |

## 6. Tie

| Aspect | Behaviour | Tag / source |
|---|---|---|
| Add | , ties the selected note to the next; both must have the same pitch. | E `editor:tie` "A tie adds the durations of the left and right notes. They must share the same pitch." |
| Select | Click the tie (`selectTie`). | E `voiceRO` `selectTie` |
| Flip | "Flip Tie" ("Change the direction of the selected tie"). | E `editor:flipTie` |
| Remove | Delete on the selected tie, or "Remove Tie" on the note/chord. | E `list` `removeSelectedEntity` (TIE branch); `editor:removeTie` |
| Drag, shape | — | ND |

## 7. Articulations, ornaments, technique marks

| Aspect | Behaviour | Tag / source |
|---|---|---|
| Add / remove | Toggle tools on the note: staccato, staccatissimo, tenuto, detached legato, accent, marcato, fermata, breath mark, caesura; jazz (doit, fall-off, plop, scoop); trill (with accidental), mordents, turns, tremolos, arpeggio, glissando; bowing and string techniques; tab techniques. In a workflow mode the digits 1–9 apply them. | E cited §3.1 (full list with keys) |
| On a range | Applied to every note at once. | E `vue-data` "…apply any marking to all of them at once."; `list` `toggleArticulationRange` |
| Placement | Automatic. | I: no placement parameter on `addArticulation` |
| Select or drag | — | ND: articulations are not hit targets |
| Remove all | `clearMarkings`, "Remove marking". | E `list`, `editor:removeMarking` |

## 8. Fingering

| Aspect | Behaviour | Tag / source |
|---|---|---|
| Add | "Fingerings" tool and "Add fingering: 0…5" actions. | E `editor:toggleFingering`, `addFingering0`–`addFingering5` |
| Placement, drag | — | ND |

## 9. Grace notes

| Aspect | Behaviour | Tag / source |
|---|---|---|
| Add | 9 [note mode] grace note; "Acciaccatura" adds a slashed grace. "You can manipulate it like other notes." | E `editor:insertGrace`, `insertSlashedGrace`; `vue-data` `slash-grace-instructions` |
| Select | The cursor and selection carry a `graceIdx`; arrows walk through graces like notes. | E `ScoreDrawer` (`graceIdx` on every position) |
| Drag | Pitch drag as a notehead. A main note dropped on a grace slot is coerced to the main slot. | E `ScoreDrawer` `coerceTarget` |
| Slur to the main note | "Slur Grace Note". | E `editor:toggleGraceSlurAtNote` |

## 10. Notes of a chord

| Aspect | Behaviour | Tag / source |
|---|---|---|
| Add a pitch | ⇧A–⇧G adds a pitch to the previous chord; ⌥2–⌥8 adds a 2nd…octave above, ⌥⇧ below; Chord mode keeps the cursor in place so letters stack. Clicking an empty line in the cursor column adds a head there. | E §3.2; `ScoreDrawer` `addNoteAtLine` |
| Toggle a pitch | Typing a letter already in the chord removes it ("Add or remove an "A" note"; `toggleNotePitch` "Toggle note in chord"). | E `editor:toggleNoteA`, `toggleNotePitch` |
| Remove one head | Select the head and press Delete (`removeSelectedNoteByLine` / `ByPitch`). | E `list` action names |
| Drag one head | Only that head moves (D1.1). | E `ScoreDrawer` |

## 11. Rest

| Aspect | Behaviour | Tag / source |
|---|---|---|
| Model | Measures are always full: inserting a note replaces a rest of the same length; removing a note puts a rest back. | E `editor:tutorial.durations.p1` |
| Insert | 8 [note mode] "Insert Rest". | E §3.3 |
| Delete | "Delete the rest or hide the voice". | E `editor:deleteRestOrHideVoice` |
| Duration of rests walked through | Rest duration mode: Keep or Change ("Rests change to match the duration of the last note you inserted."). | E `editor:setKeepExistingRestDuration*` |
| Vertical position | — | ND |

## 12. Tuplet

| Aspect | Behaviour | Tag / source |
|---|---|---|
| Add | ⇧2…⇧9 duplet…nonuplet (and 11, compound 5 and 7). Refused when it does not fit: "Cannot insert a tuplet of the current duration at this place", "Not enough space in this measure". | E §3.3, §3.4; `editor:addTuplet` errors |
| Bracket, number, ratio display | Ratio shown in the menu ("Triplet (3:2)"); display options on the score | E menu string; ND on the score |

## 13. Tremolo, arpeggio, 8va

| Part | Behaviour | Tag / source |
|---|---|---|
| Tremolo | 1–4-beam single-note and 2-note tremolos. | E §3.1 |
| Arpeggio | Plain, up, down. | E `editor:toggleArpeggio*` |
| 8va/8vb/15ma/15mb | ⌘⇧8 / ⌘⇧9 on the note or range; selected line drags per D4.3. | E §3.1; DRAG D4.3 |
