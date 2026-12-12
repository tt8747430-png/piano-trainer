# Dorico 6 — editing the parts of a note

Each part of a note (notehead, stem, flag, beam, accidental, rhythm dot, tie, articulation, ledger lines, voice column, parentheses) with: how you reach it, what Write mode changes, what Engrave mode changes, the property that stores it, and how it resets.

Dorico stores almost every per-note tweak as a **property on the note event** (`kNote…`), not as a separate object. A property exists only when set; the Properties panel shows it with its switch on (see `CONTEXT_MENUS_AND_INSPECTOR.md` §4). Property IDs and labels are **E bin** (the binary's property tables, list in `ENGINE_FROM_BINARY.md` §5). Labels in quotes are the Properties panel labels.

Tags as in `SELECTION.md`.

---

## 1. Notehead

| Aspect | Dorico | Tag |
|---|---|---|
| Reach | Click it; ↑/↓ walks the notes of a chord | E keys `EventEdit.NavigateUp/Down` |
| Pitch | ⌥↑/↓ diatonic; ⇧⌥↑/↓ chromatic; ⌘⌥↑/↓ octave; type a letter in note input | E keys; E tut |
| Spelling | ⌥= / ⌥- respell using the note name above/below; "Toggle Enharmonic Spelling"; per-layout spelling reset | E keys `NoteEdit.RespellUsingNoteNameAbove/Below`; E strings "Respell Note Spellings in Current Layout", "Reset Note Spellings in All Layouts"; property `kNoteSpelling` "Spelling" |
| Design | Edit › Notehead submenu (Common, Crosses, Triangular, Diamonds, Slashes, Round and Square, Scale Degree, Pitched); "Reset to Default Notehead" | E bin `kNoteheadSet*Submenu`; E strings; property `kNoteheadSetOverride` "Notehead set"; 37 sets in `../palettes/PALETTES.md` |
| Hide | "Toggle Hide Notehead"; property "Hide notehead" (`kNoteHideNotehead`); hidden noteheads can be shown grey (View › Show Hidden Noteheads in Gray) | E strings; E bin |
| Parentheses | "Toggle Round Brackets" / "Toggle Square Brackets"; properties `kNoteheadParenthesised`, `kNoteheadParenthesisStyle`, open/closed parenthesis X/Y and shape deltas (top, middle, shoulder, bottom) — draggable in Engrave mode | E strings; E bin; E bin `NoteheadParenthesisDragScoreViewLiveOverlay` |
| Always black | "Notehead always black" (`kNoteheadAlwaysBlack`) | E bin |
| Detach from stem | `kNoteheadDetachFromStem` | E bin |
| Horizontal position in a voice column | "Voice column index", "Voice column spacing offset", "Voice column X offset" (`kNoteVoiceIndexOverride`, `kNoteVoiceColumnXOffset`, `kNoteVoiceColumnGraphicalXOffset`) — Write mode changes the column order, Engrave mode the graphical X | E bin |
| Colour | "Set Color Override" (any item) | E strings; E bin `Edit.SetColourOverride` |
| Size | Notes are scaled with the staff ("Custom Staff Size...", Edit › Staff Size) or as cue/grace; per-note scale ND | E strings |

## 2. Stem

| Aspect | Dorico | Tag |
|---|---|---|
| Direction | F flips (`Edit.FlipItem`); Edit › Stem: Force Stem Up, Force Stem Down, Remove Forced Stem | E keys F; E strings; property `kNoteForcedVoiceDirection` |
| Length | Engrave mode: drag the stem end handle (unbeamed stem and flag handles); properties "Stem adj." (`kNoteStemLengthDelta`) and "Inner stem adj." (`kNoteInnerStemLengthDelta`) | E strings; E bin |
| Hide | "Toggle Hide Stem"; "Hide stem", "Hide stem for individual notehead" | E strings; E bin `kNoteHideStem` |
| Split stem (seconds in chords) | "Split stem X offset", "Split stem notehead att. dx/dy"; values Split to left / Main stem / Split to right | E bin `kNoteSplitStemXOffset`, enum `StemSplitType` |
| Centred beam | Force Centered Beam, Custom Centered Beam..., Reset Centered Beam | E strings |
| Tremolo on the stem | One- to four-stroke single-note tremolo, "Z on Stem"; "Tremolo Y" | E strings; E bin `kNoteSingleStemTremolo`, `kNoteSingleStemTremoloDy` |
| Reset | Reset Appearance removes stem properties; Remove Forced Stem removes direction | E strings |

## 3. Flag

| Aspect | Dorico | Tag |
|---|---|---|
| Reach | Part of the unbeamed stem; moved with "Unbeamed stem and flag drag handles" | E strings |
| Design | Straight vs curved flags are an engraving option | `../options/ENGRAVING_OPTIONS.md` |
| Hide | Through hiding the stem | I |

## 4. Beam

| Aspect | Dorico | Tag |
|---|---|---|
| Grouping (Write) | Edit › Beaming: Beam Together, Split Beam (Break Beam), Make Unbeamed, Split Secondary Beam, Set Partial Beam Direction Left/Right, Force/Suppress Stemlet Beam, Reset Beaming | E strings; E bin `Edit.BeamTogether`, `Edit.BreakBeam`, `Edit.SplitSecondaryBeam` |
| Fanned beams | Accelerando/Rallentando (two or three lines) | E strings |
| Slant and height (Engrave) | Drag the two beam handles; properties "Start Y offset"/"End Y offset" (`kBeamStartDeltaY`/`EndDeltaY`) | E bin |
| Direction | "Beam direction" (`kBeamForcedDirection`); F flips | E bin |
| Thickness, separation | `kBeamThickness`, `kBeamSeparation` ("Separation") | E bin |
| Snapping | Option: no snapping, normal, or allow sit/straddle/hang regardless of direction | E bin labels (engraving option values) |
| Over rests | Option list: beam over rests (stemlets / no stemlets / break inner beams), don't beam over rests | E bin labels |
| Reset | Reset Beaming (grouping), Reset Appearance (shape) | E strings |

## 5. Accidental

| Aspect | Dorico | Tag |
|---|---|---|
| Enter | 0 natural, - flat, = sharp in note input (before or after the pitch: preference "Specify accidental, rhythm dot and articulations: Before/After inputting note") | E keys; E strings `NoteInputPreferencesWidget` |
| Show / hide / bracket | Hide Accidental, Show Accidental, Show Accidental in Round Brackets, Show Accidental in Square Brackets, Toggle Accidental Visibility | E strings; property `kNoteAccidentalVisibility` |
| Override | "Accidental override" (`kNoteAccidentalOverride`) | E bin |
| Column / stacking | "Accidental column" (`kNoteAccidentalStackIndex`) | E bin |
| Position, size (Engrave) | "Accidental X offset" (`kNoteAccidentalDx`), "Accidental scale" (`kNoteAccidentalCustomScale`); ⇧⌥ nudges | E bin |
| Archaic cancellation | "Trad. cancellation" (`kNoteUseArchaicAccidentalCancellation`) | E bin |
| Proofing | View › Forced Accidentals, Contradictory Accidentals | E strings |

## 6. Rhythm dot

| Aspect | Dorico | Tag |
|---|---|---|
| Enter | . (toggle dotted); ⌥. cycles 1–4 dots | E keys `NoteInput.SetDotted`, `CycleNumDots` |
| Hide | "Hide rhythm dot" (`kNoteheadHideIndividualRhythmDot`) | E bin |
| Position | "Rhythm dot X" (`kNoteRhythmDotDx`) | E bin |
| Dots in chords | "Rhythm dot coalescing", "Rhythm dot consolidation" | E bin |

## 7. Tie

| Aspect | Dorico | Tag |
|---|---|---|
| Create | T in note input ties to the next note; select two notes of the same pitch and press T | E keys `NoteInput.Tie`; E tut "Adding ties" |
| Automatic ties | Dorico writes ties itself when a duration crosses a beat or barline; you only add them when a total length cannot be picked from the panel | E tut |
| Remove / split | Scissors U at the caret between noteheads; ⌥U splits at every grid position | E keys `NoteInput.Scissor`, `ScissorWithMultipleSplits`; E tut "Removing ties" |
| Laissez vibrer | "Toggle Laissez Vibrer Tie"; property "Laissez vibrer tie" (`kNoteEndHasLVTie`) | E strings; E bin |
| Direction | F flips | E keys |
| Shape (Engrave) | Drag start, end and two control points; `kTieStartXDelta`, `kTieStartYDelta`, `kTieEndXDelta`, `kTieEndYDelta`, `kTieControlPoint1X/YDelta`, `kTieControlPoint2X/YDelta` | E bin |
| Style | "Dash/dot" (`kTieStyle`: solid, dashed, dotted, half-dashed start/end, editorial), dash/gap size, "End thickness", "Middle thickness" | E bin |
| Position rules | Options: ties outside noteheads, above/below noteheads, before/after rhythm dots | E bin labels |

## 8. Articulations

| Aspect | Dorico | Tag |
|---|---|---|
| Enter | [ accent, ] staccato, ' marcato, { stress, } staccatissimo, \ tenuto, &#124; staccato-tenuto, " unstress | E keys `NoteInput.SetArticulation?Value=…` |
| Grouped in three properties | duration (staccato, tenuto…), force (accent, marcato), stress (stress, unstress) — each with a type, a vertical offset (`…DY`), a forced placement, hidden, and a position in a tie chain | E bin `kArticulationDuration*`, `kArticulationForce*`, `kArticulationStress*`; property subgroup enum {kForceArticulation, kStressArticulation, kDurationArticulation} |
| Placement | Option and per-item: above/below, inside slur end point ("Inside slur endpoint") | E bin |
| Flip | F | E keys |
| Paste only articulations | Edit › Paste Special › Paste Articulations | E strings |

## 9. Ledger lines

| Aspect | Dorico | Tag |
|---|---|---|
| Length | "Ledger line L", "Ledger line R" (`kNoteLedgerLineProtrusionLeft/Right`) | E bin |
| Hide | `kNoteLedgerLineHide` | E bin |

## 10. Grace notes

| Aspect | Dorico | Tag |
|---|---|---|
| Enter | / starts grace-note input; ⌥/ toggles the slash | E keys |
| Type | "Grace note type", "Grace note before barline", slash length / inset / offset / protrusion | E bin labels |
| Spacing | Scaled 70 % by default (`graceNoteSpacingScale = 70`) | `../options/LAYOUT_OPTIONS.md` noteSpacingOptions |

## 11. Voices and rests

| Aspect | Dorico | Tag |
|---|---|---|
| Voices | Up-stem Voice 1–4, Down-stem Voice 1–4, slash voices; V next voice, ⇧V new voice, ⇧⌥V slash voice; Edit › Voices: Swap Voice Order, Toggle Voice Direction, Swap Voice Contents, Change Voice… | E keys; E strings |
| Voice start/end | "Starts voice", "Ends voice" (`kNoteOrRestStartsVoice/EndsVoice`) | E bin |
| Rests | Dorico fills rests automatically; Remove Rests deletes implicit ones; "Rest pos." moves a rest vertically; View › Show Implicit Rests in Gray | E strings; E tut "You don't need to input rests" |

## 12. Resets for note parts

| Command | Removes | Tag |
|---|---|---|
| Reset Appearance | Graphical shape/offset properties of the selection | E bin `Edit.ResetAppearance` |
| Reset Position | Position offsets | E bin `Edit.ResetPosition` |
| Reset Beaming | Beam grouping | E strings |
| Remove Forced Stem | Stem direction | E strings |
| Reset to Default Notehead | Notehead set | E strings |
| Reset to Original Staff | Cross-staff | E strings |
| Properties panel switch | Turning a property's switch off removes that one property | E strings (PropertiesPanel help text) |
