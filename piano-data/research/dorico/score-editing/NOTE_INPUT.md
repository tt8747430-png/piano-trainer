# Dorico 6 — note input on the score

How notes and rests are entered with the caret, the keyboard, the mouse and MIDI. The full step-input key list is in `../ui-flow/SHORTCUTS_BY_MODE.md` (Step input, 44 keys); this file explains the behaviour.

Tags as in `SELECTION.md`. "E opts D6" = default in `../midi-and-staff/d6-note-input.json`.

---

## 1. The caret

| # | Rule | Tag |
|---|---|---|
| N1.1 | Note input shows a **caret**: an orange vertical line on the staff at the input position, with a small mark for the voice and for the active input modes. | E prefs `caretColour = #ff8000`; E bin `CaretDrawTreeDecoratorService`, `CaretRulerTreeDecoratorService` |
| N1.2 | Start: select a note, rest or other item and press ⇧N or Return; I or Ins also toggles input. Double-click an empty bar also starts it (I). Esc stops. | E keys `NoteInput.Enter` ⇧N, `EventEdit.EditExistingOrEnterStepTimeInput` Return, `NoteInput.Mode` I/Ins, `NoteInput.Exit` Esc; E strings tip "select the note or rest where you want to start, and type Shift+N or Return" |
| N1.3 | The caret moves by the **rhythmic grid**: → and ← step one grid unit; Space advances by the selected note duration (leaving a gap that becomes a rest); ⌘←/⌘→ move by a bar. | E keys; E tut "To advance the caret by the note duration … hit Space"; "by the current rhythmic grid resolution, hit the right arrow key" |
| N1.4 | The grid is shown as a ruler above the staff during input, resolution ⌥[ / ⌥] or the pop-up at the bottom left; default ½ crotchet (eighth note). | E opts D6 `caretGridVisible = true`, `caretGridResolution = 1/2`; E keys |
| N1.5 | ↑/↓ move the caret to the staff above/below; ⌘↑/⌘↓ to the top/bottom staff | E keys `NoteInput.MoveUp/Down`, `MoveUpTop/MoveDownBottom` |
| N1.6 | ⇧↑/⇧↓ **extend the caret over several staves**: anything typed goes onto every staff it covers; MIDI chords are spread across the staves ("as if using the Explode feature") or copied to each. | E keys `NoteInput.ExtendUp/Down`; E strings `MIDIInputOptionsWidget`; E opts D6 `multiCaretOptions.distributeChords = true` |
| N1.7 | "The caret is not only for notes": with the caret shown, any popover or panel item is added at the caret, even inside a tied note. | E tut |
| N1.8 | The caret's allowed positions come from the spacing of the music around it (it snaps to existing note positions and grid positions) | E bin `CaretFindAllowedPositionsQuery`, `CaretFindNearestBarPositionsQuery`, `CaretPositioningSpacingVisitor`; I |
| N1.9 | ⇧⌥I locks the caret's position so input does not advance ("Set Edit Stop Position" related) | E keys `NoteInput.EditLockPosition`; I (meaning from name) |

## 2. Duration, pitch, accidental, articulation

| # | Rule | Keys | Tag |
|---|---|---|---|
| N2.1 | Durations | 1 128th, 2 64th, 3 32nd, 4 16th, 5 8th, **6 quarter**, 7 half, 8 whole, 9 breve | E keys `NoteInput.NoteValue?LogDuration=…` |
| N2.2 | Dots | . toggles; ⌥. cycles 1–4 dots | E keys |
| N2.3 | Pitch | A–G: the nearest octave to the previous note. ⇧⌥+letter forces up, ⌃+letter forces down. Y sends `Pitch=X` | E keys `NoteInput.Pitch?Pitch=…&Up/Down`; Y = `Pitch=X` (I: a placeholder or unpitched note; the bundle does not say) |
| N2.4 | Accidentals | 0 natural, - flat, = sharp; set before the pitch by default, or after (preference) | E keys; E strings "Specify accidental, rhythm dot and articulations: Before/After inputting note" |
| N2.5 | Articulations | [ ] ' { } \ &#124; " (accent, staccato, marcato, stress, staccatissimo, tenuto, staccato-tenuto, unstress) | E keys |
| N2.6 | Pitch before duration | K toggles; then a letter shows a pitch that waits for a duration key | E keys `NoteInput.PitchBeforeDurationToggle`; E strings "By default, specify pitch: Before Duration / After Duration" |
| N2.7 | Written vs sounding pitch input | Default written | E opts D6 `noteInputPitchMode = kWrittenPitch` |
| N2.8 | MIDI spelling | Disallow B♯, E♯ and all doubles; notes may be respelt afterwards | E opts D6 `noteInputSpellingOptions` |
| N2.9 | After a note is entered, it stays selected; ⌥↑/↓ etc. edit it at once | E strings "Alt" tip; I |

## 3. Chords, rests, ties, tuplets, grace notes

| # | Rule | Keys | Tag |
|---|---|---|---|
| N3.1 | Chord mode: Q on, each letter adds to the chord at the caret; Q off | Q | E keys `NoteInput.StartEndChord` |
| N3.2 | Add a note to the current chord without chord mode: ⇧+letter (I, manual); add intervals via ⇧I popover | ⇧I | E keys; I |
| N3.3 | Rests: , toggles rest mode; a letter then gives a rest | , | E keys `NoteInput.RestMode` |
| N3.4 | Rests are implicit: Dorico fills gaps, so a rest need not be typed | — | E tut |
| N3.5 | Ties: T after a note ties to the next note entered | T | E keys; E tut |
| N3.6 | Tuplets: ; opens the tuplet popover (`3:2`), notes then go in the tuplet until : ends it | ; : | E keys |
| N3.7 | Grace notes: / toggles; ⌥/ slash | / ⌥/ | E keys |
| N3.8 | Force duration: O keeps the exact duration typed instead of Dorico's notation of it (no automatic split into ties) | O | E keys; E strings "Force Note Durations"; I (behaviour) |
| N3.9 | Lock duration: L keeps the duration fixed while letters only change pitch (re-input pitches) | L | E keys `NoteInput.Locked` |
| N3.10 | Scissors: U splits the note at the caret; ⌥U at every grid point | U ⌥U | E keys; E tut |
| N3.11 | Repeat: R repeats the selection or last item | R | E keys |
| N3.12 | Delete during input: Backspace deletes left, Delete deletes right | ⌫ ⌦ | E keys `NoteInput.DeleteLeft/Right` |
| N3.13 | Slurs: S starts a slur that grows with input, ⇧S stops | S ⇧S | E keys |
| N3.14 | Hairpins during input: < > start, ? stops; * stops a pedal line | | E keys |

## 4. Insert mode and voices

| # | Rule | Tag |
|---|---|---|
| N4.1 | Insert mode (I toggles; ⌥I cycles scope): **Voice** (push later notes in this voice), **Player**, **Global** (all staves), **Global Adjustment of Current Bar** (bar length changes and shows a time signature) | E keys `NoteInput.Mode`, `InsertScopeCycle`; E strings Notes toolbox; E opts D6 `insertInputOptions.insertWithinCurrentBarBehaviour = kChangeAndShowTimeSignature` |
| N4.2 | Without insert, typing overwrites what is at the caret | I (Dorico's default) |
| N4.3 | Voices: V next voice, ⇧V new voice (up-stem, then down-stem …), ⇧⌥V new slash voice. The caret shows the voice number. | E keys |
| N4.4 | Voice colours in the score (View › Note and Rest Colors) | E strings; E bin `VoicesColoursPreferencesWidget` |

## 5. Mouse input

| # | Rule | Tag |
|---|---|---|
| N5.1 | Mouse input is on by default: with a duration chosen, a **shadow note** follows the pointer and a click adds the note | E prefs `writePreferences.mouseInputEnabled = true`; E strings "By default, enable note input using the mouse"; E strings "Raise/Lower Shadow Notehead by Step/Octave", "Add Note At Shadow Notehead Pitch" |
| N5.2 | "Live" mouse editing of existing notes | E prefs `liveNoteEditingEnabled = true`; E strings "Toggle Mouse Note Editing" |
| N5.3 | The Select tool in the Notes toolbox turns mouse input off | E strings "Select", `NoteInput.MouseInputDisable` |

## 6. MIDI and the on-screen keyboard

| # | Rule | Tag |
|---|---|---|
| N6.1 | Play notes on MIDI: a chord is collected within 100 ms | E prefs `playbackPreferences.stepTimeChordDeadTimeMs = 100` |
| N6.2 | Notes sound while entering and selecting | E prefs `auditionNotesWhileEditing = true`; E strings "Play notes during note input and selection" |
| N6.3 | The lower zone has a Keyboard, Fretboard and Drum Pads panel for clicking pitches | E bin QML `LowerPanelKeyboard`, `LowerPanelGuitar`, `LowerPanelDrumPads` |
| N6.4 | MIDI thru and MIDI input toggles | E strings "Toggle MIDI Input", "Toggle MIDI Thru" |
| N6.5 | Real-time recording exists in Play mode; not covered here | `../midi-and-staff/MIDI_SETTINGS.md` |

## 7. Commands on entered music (Write menu)

| Command | Tag |
|---|---|
| Transpose... (dialog; or ⇧I popover) | E strings |
| Add Notes Above or Below... | E strings |
| Explode / Reduce (Paste Special) | E bin `Edit.PasteExplode`, `PasteReduce`; E opts D6 `explodeOptions`, `reduceOptions` |
| Transform: Invert Pitches, Reverse (retrograde) Pitches/Rhythms, Rotate, Map Pitches, Map Scale, Repeat Pitches | E strings; E opts D6 `musicalManipulationOptions` |
| Requantize... | E strings |
| Respell Notes Automatically... | E strings |
| Split by Rhythmic Grid Resolution / by Note Duration | E strings |
| Generate Notes from Chord Symbols | E strings |
