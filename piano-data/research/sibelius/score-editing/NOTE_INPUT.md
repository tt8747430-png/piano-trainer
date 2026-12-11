# Sibelius 26.8 — note input on the score

This file covers every way to enter notes, how the caret behaves, chords, rests, ties, tuplets, grace notes, voices, cross-staff notes, re-input, transposing input, Flexi-time (score side), paste-like input (Arrange, Paste as Cue, Paste Into Voice), inserting bars, and the preferences that change any of these.

**Citations:** "Ref p.N" is the PDF page marker of `Sibelius Reference.txt`. The printed page number is N − 56.
**Tags:**
- **E**: exact, from the manual.
- **E-pref**: a key or value found in the local `com.avid.sibelius.plist`.
- **I**: inferred (the reason is given).
- **ND**: not documented.

**Keys:** shortcuts are for Mac. "Keypad *n*" means the key on the numeric keypad. Number keys on the main keyboard are written as "main *n*".

The on-screen Keypad layouts (buttons and pictures) are documented in `../ui-flow/`. Preferences are documented in `../preferences/`. This file only covers how input behaves on the score.

---

## 1. Input methods overview (E Ref p.291)

| Method | Duration chosen by | Pitch chosen by | Starts with |
|---|---|---|---|
| **Mouse input** | Clicking a Keypad button | Clicking in the score | Note Input > Note Input > **Input Notes** (N) with nothing selected, or just choosing a Keypad value with nothing selected |
| **Alphabetic input** | Numeric keypad / Keypad | Letter keys **A–G** | Select a rest or object, then **N** |
| **Step-time input** | Numeric keypad / Keypad | MIDI keyboard note or chord | Same as alphabetic |
| **Flexi-time** | Recognised from your real-time playing | MIDI keyboard | Note Input > Flexi-time > **Record** (⌘⇧F) |
| **Keyboard window** | Keypad | Clicking piano keys, or QWERTY piano mode | View > Panels > Keyboard (⌘⌥B) |
| **Fretboard window** | Keypad | Clicking a fret position | View > Panels > Fretboard (⌘⌥E) |
| **Guitar tab** | Keypad | Fret numbers typed on the main number keys, on the string the caret is on | N on a tab staff |
| Indirect: MIDI/MusicXML import, PhotoScore, AudioScore | — | — | File tab (see `../ui-flow/`) |

You can switch between methods at any time (E Ref p.300). You can also create other objects during alphabetic/step-time input: time signatures, key changes, lines, text (E Ref p.301).

## 2. Duration-before-pitch vs pitch-before-duration (E Ref p.301–304, p.334–335)

Preferences > **Note Input** > Note Input Options. The **Note input preset** menu has two presets: **Duration before pitch** (the default) and **Pitch before duration**. You can also mix the individual settings yourself:

| Option | Values | Effect | Source |
|---|---|---|---|
| **Move caret with arrow keys** | on / off | **On:** ←/→ move the caret along the staff, or to other staves, without leaving note input. **Off:** ←/→ leave note input, and ↑/↓ change the pitch of the last note you entered. | E Ref p.334 |
| **Show shadow note** | on / off | Shows a grey shadow note or rest where the next note will go | E Ref p.334 |
| **Move shadow note with the arrow keys** | on / off | The shadow note is always shown, and ↑/↓ move it. Only available when *Specify pitch, then duration* is chosen. | E Ref p.334 |
| **Specify duration, then pitch** / **Specify pitch, then duration** | radio | The standard Sibelius workflow vs Finale "Speedy Entry" | E Ref p.334 |
| **Use MIDI keyboard** / **Use QWERTY keyboard** | radio. Only with pitch-then-duration. | With MIDI, the chord you are holding is shown as shadow notes and is entered when you type a duration | E Ref p.335 |
| **Use letter names (A–G)** / **Use piano arrangement (A = C, S = D, D = F…)** | radio. Only with QWERTY. | How a key press positions the shadow note | E Ref p.335 |
| **To enter a quarter note (crotchet) type** **4 on Keypad** / **5 on Keypad** | radio | Sibelius layout vs Finale layout. The Finale layout reaches 128th to breve without switching Keypad layout. | E Ref p.242 (marker 298), p.335 |
| Editing > **Play notes as you edit** (+ **Play all notes in chord when any selected**; MIDI volume 0–127, default **100**) | on / off | Audition while you edit | E Ref p.335 |
| Editing > **Restore original item after single-bar selections** | on / off | **Off:** the original time signature, key or clef is only restored at the end of selections longer than one bar | E Ref p.335 |
| Editing > **Truncate notes at end of bars when using Edit > Repeat** | default **off** | **On:** R cuts a repeated note off at the barline instead of tying it over | E Ref p.335, p.209 |
| Editing > **Left arrow in note input hides caret and selects previous note** | default **off** | Restores the Sibelius 6 behaviour | E Ref p.335 |
| Snap Positions > **Rhythmic positions to snap to** | default **quarter note** | The grid used by mouse input and tab ←/→ | E Ref p.335 |
| Snap Positions > **Snap in guitar tab input** | on / off | ←/→ in empty tab bars move by the snap unit. Off: they move by the Keypad value. | E Ref p.335 |
| Snap Positions > **Snap in note input** | on / off | **On:** the mouse can create notes at any snap position. **Off:** only at the start of existing notes, rests or bar rests. | E Ref p.335 |
| Guitar Tab Fingering: lowest/highest fret, **Prefer to use open strings**, stretch; **Remember fingering when copying to a notation staff** | — | How tab fingerings are chosen | E Ref p.311 |

Related preference keys in the local plist (E-pref): `ApplySnapValueToMouseInput`, `ApplySnapValueToTabInput`, `AutoVoicesInMouseInput` (= *Use voice 2 when rhythms conflict*, value False), `AddStopperForOneBarSelections`.

**Step-time and Flexi-time** page (E Ref p.336):
- **Step-time Chords**: slider from Tight to Loose. The default is near Tight. It sets how long a strum can take and still count as one chord.
- **Transposing Staves**: *Input sounding pitches* (default) or *Input written pitches*.
- **Percussion Staves**: use the actual keys that produce the sound, or the pitches in the instrument definition.
- **Omit Wrong Notes**:
  - *Pitches between x and y* (default off)
  - *Notes with velocities higher than x*
  - *Notes longer than x ticks* (default **10 ticks**; **256 ticks = 1 quarter note**)

**Mouse** page > Mouse Note Input (E Ref p.187). When the caret is visible, a mouse click does one of the following:
- **Input notes** (default)
  - with the dependent option **Use voice 2 when rhythms conflict**
- **Moves caret**
- **Selects object and leaves note input**
- **Selects object and stays in note input**: when this is set and you select a note, the next note you enter replaces it.

## 3. The caret (E unless tagged)

| Rule | Detail | Source |
|---|---|---|
| Appearance | A vertical line in the **current voice colour**. During Re-input Pitches it is a **dotted** line. | Ref p.301, p.306 |
| Where it appears on N | After the selected rest, note or object. Selecting text or a line before pressing N starts input at that object. With **nothing selected**, N puts the caret at the **start of bar 1 on the first staff** (stated for pitch-before-duration). | Ref p.301, p.303 |
| After a mouse-entered note | A caret appears to the right of the note, so you can carry on with step-time or alphabetic input | Ref p.300 |
| Advance | After each note or rest, the caret moves past it by that duration | Ref p.300–302 (I: wording "go back to step 3") |
| ← / → | Duration-before-pitch: moves between notes and rests (selection). Pitch-before-duration: moves the caret between beats. | Ref p.305, p.303 |
| ⌘← / ⌘→ | Caret to the start of the previous / next bar | Ref p.303 |
| ⌘⌥↑ / ⌘⌥↓ | Caret to the staff above / below | Ref p.303, p.334 |
| Voice | ⌥1 / ⌥2 / ⌥3 / ⌥4 changes the voice; the caret changes colour to match | Ref p.353 |
| Score follows the caret | Preferences > Score Position > **Follow selection**, with sub-options: **During note input follow caret**, **Center selection**, **Avoid tool windows**, **View whole width of system**, **View whole height of system** | Ref p.192 |
| Sticky tuplet indicator | When sticky tuplets are on (⌥⇧K), the tuplet number is shown **above the caret** | Ref p.305 |
| Exit | **Esc** or **N** ends input and the caret disappears. On the Keypad, the arrow button at the top left also ends it. | Ref p.305, p.300 |

## 4. Duration before pitch, step by step (alphabetic / MIDI) (E Ref p.301–302)

| Step | Action | Keys |
|---|---|---|
| 1 | Select a rest (or any object) | click / arrows |
| 2 | Start input | **N** |
| 3 | Choose a duration | Keypad 1–6 = **64th, 32nd, 16th, 8th, quarter, half**; whole and longer are on Keypad layout 2 (**F8**). The full mapping is in the Ref p.826 table: "y/x/e/q/h/w = 1/2/3/4/5/6". |
| 4 | Optional modifiers (they persist until you change them, **except accidentals**) | Accidentals: Keypad 7 / 8 / 9 = **natural / sharp / flat** (layout 1, F7); more on layout 6 (F12). Rhythm dot: Keypad **.**; double and triple dots on F8. Tie: Keypad **Enter**. Articulations: on layouts 1 and 4 (F10). Grace and cue notes: F8. Tremolos and beaming: F9. Jazz articulations and arpeggio: F11. |
| 5 | Enter the pitch | **A–G** (placed at the nearest octave; I: the exact octave rule is ND), or **R** to repeat the previous note or chord with any Keypad changes, or play the note or chord on a MIDI keyboard |
| 6 | Rest | **Keypad 0** on layout 1 makes a rest of the chosen value (press repeatedly for more). **Keypad 0 on F8** makes a **bar rest**. |
| 7 | Correct the last note | ↑/↓ moves it diatonically. **⌘↑/↓ moves it an octave.** **⇧PageUp/⇧PageDown** (Mac also **Ctrl↑/↓**) moves it a semitone. **Return** (main keyboard) **respells** it enharmonically. |

Switching Keypad layouts: F7–F12, Keypad **+** (next layout), or Keypad **–** / F7 (back to layout 1) (E Ref p.294, p.836).

## 5. Chords (E Ref p.302, p.300, p.296–297, p.304)

| Method | How |
|---|---|
| Letter above | **⇧ + A–G** adds that pitch above the current note. Choose the accidental first (e.g. Keypad 8 then ⇧G gives G♯). |
| Interval above | **main 1–9** adds that interval above (2 = 2nd … 8 = octave, 9 = 9th). This also works on **passages**, e.g. adding octaves. |
| Interval below | **⇧ + main 1–9**. Not available with the *Notebook (laptop) features* shortcut set, which uses ⇧1–9 for intervals above. |
| Menu | Note Input > **Intervals** > **Above** / **Below** submenus |
| Mouse | Click above or below the note you just entered. Clicking at a rhythmic position you are not currently at **replaces** what is there. |
| Keypad **Chord Input tool** (the + key position on layouts 1 and 2) | Click it to add a note a **3rd above**. Click and hold, then drag: up/down for pitch, left to flatten, right to sharpen, ⌥-drag for quarter-tones. |
| Pitch-before-duration (QWERTY) | **←** moves the caret back to the chord's rhythmic position; then add pitches. Giving any chord note a different duration changes the whole chord. **Backspace** with the shadow note on a chord note deletes that note; with the shadow note on an empty line or space it deletes the whole chord. **Return** on a chord note respells it; on an empty line or space it respells the whole chord. |
| MIDI | Play the chord. The time window counts as one chord according to the Step-time Chords slider. |
| Keyboard / Fretboard window | Turn on the **chord mode** button, click the notes, then click the **→** button to advance |
| QWERTY piano mode | Press 2–3 keys at once. Four or more may fail, depending on the keyboard hardware. |

## 6. Rests, deleting, and the Delete key during input (E Ref p.303, p.305, p.306)
| Key | Context | Result |
|---|---|---|
| Keypad 0 | Entering notes | Rest of the current value |
| Keypad 0 (F8) | — | Bar rest |
| Delete / Backspace | Last note or chord entered | Turns it into a rest of the **same duration** and selects the previous item |
| Delete | A rest or bar rest | The caret moves past it; the rest is left unchanged |
| Delete | All notes of a tuplet | Selects the tuplet bracket; Delete again replaces the whole tuplet with one rest |
| Delete | A selected note, chord or passage while editing | Turns them into rests, **consolidated** into larger or bar rests |
| Keypad 0 | A selected note or passage while editing | Turns each note into its own rest (no consolidation) |
| Delete | A rest while editing | **Hides** the rest (the gap is kept and the alignment stays). Delete again **removes** it. |
| Delete | A passage of mixed rests | Turns it back into a bar rest |

## 7. Ties (E Ref p.302, p.299 marker 294, p.826)
| Action | Keys |
|---|---|
| Tie the next note (mouse input) | Click the tie button **before** clicking in the score |
| Tie the note just entered (alphabetic/step) | **Keypad Enter** (layout 1) |
| Remove a tie | Select the first note of the tie, then Keypad Enter |
| Tie **to the left** of a note ("tie-into") | Keypad Enter on layout **F10** |
| Repeat with R over a barline | Automatically creates tied notes (unless *Truncate…* is on) |
| Add ties to a whole passage | See `NOTE_ANATOMY_EDITING.md` (Ref p.439 printed) |

## 8. Tuplets (E Ref p.323–329)
| Action | How |
|---|---|
| Quick tuplet | Enter or select the **first note only**, which must be the tuplet's **unit value**. Then **⌘3** for a triplet, or **⌘2–⌘9** for duplet to nonuplet. The other notes become rests, which you then fill in. It uses the format last set in the Other dialog. |
| Note Input > **Triplet** menu | Same as above, plus **Other…** |
| **Other…** dialog | Type any number or ratio (e.g. `13`, `99:64`). **Format**: **Number** / **Ratio** / **Ratio+note** / **None**. **Bracket**: **Auto** (default; hides the bracket when a beam covers exactly the same notes) / explicit bracket / no bracket. **Duration**: **Extend to last note in tuplet** (default) / **Extend to first note after tuplet**. Exact labels for the bracket radio options are ND. |
| Ratio rules | Single numbers mean *n* in the time of the next lower power of 2, except that 2 means 2:3 and 4 means 4:6. In a ratio, the second number must be > half and < twice the first. |
| Sticky tuplets | **⌥⇧K** while entering a tuplet. Each following note starts a new identical tuplet automatically. ⌥⇧K again turns it off. |
| Unit ≠ first note | Enter the unit value, create the tuplet, then change the first note's value |
| Nested | Enter the outermost tuplet first, then work inwards |
| Copy | Copy the bracket or number onto a note to turn that note into a tuplet. You can't copy part of a tuplet. |
| Delete | Select the number or bracket and press Delete: **removes the notes as well** |
| Over a barline | Not supported automatically. Workaround: an irregular double-length bar, a Normal barline placed manually, and a bar number change. |
| Plug-ins | Tuplets plug-ins (Add Notes to Tuplet, Change Tuplet Ratio…): see `../plugins/` |

## 9. Grace notes (E Ref p.483–484, p.304)
| Way | How |
|---|---|
| While inputting | Turn on the **acciaccatura** or **appoggiatura** button on the **F8** layout, then enter notes (durations from F7). Turn the button off to stop. |
| Afterwards | Press Esc, choose the value and grace type on the Keypad, and click before the main note. If you don't choose a value it defaults to an **8th**. Then A–G / MIDI for more; 1–9 / ⇧1–9 for chords. |
| Pitch-before-duration | Choose the grace type on F8, place the shadow note, and type the duration |
| Turn a selected note into a grace note | **; (semicolon)** (E Ref p.304) |
| Attachment | A grace note attaches to the **following** note, so it can't be created at the end of a bar. Workaround: create it before the next bar's first note and move it with **Inspector X only**. |

## 10. Voices during input (E Ref p.352–356)
| Action | Keys / route |
|---|---|
| Choose the voice for the next note | **⌥1 / ⌥2 / ⌥3 / ⌥4**; **⌥5** = all voices (text and lines only) |
| Start voice 2 at a point | Select an object there, press **N**, then **⌥2**. The caret turns green. The rest of the bar is filled with voice-2 rests. |
| Start voice 2 with the mouse | Esc, choose voice 2 plus a value on the Keypad, and click |
| Put text or a line in several voices | Click the Keypad voice buttons with the **mouse**; the shortcuts only allow one voice at a time |
| Move a selected note to another voice | ⌥1–4. It merges with any notes already in that voice. |
| Merge a passage into one voice | Select it, then ⌥n. Tuplets can't be merged. |
| Swap voices | Note Input > Voices > **Swap**: **Swap 1 and 2** (**⇧V**), **Swap 1 and 3**, **Swap 1 and 4**, **Swap 2 and 3**, **Swap 2 and 4**, **Swap 3 and 4** (labels E bin) |
| Paste into a specific voice | Home > Clipboard > Paste > **Paste Into Voice**: *Copy from voice*, *Paste into voice*, *Selected notes* |
| Partial-bar voice | Delete the unwanted rests (this hides them) |
| Stems | Voices 1 and 3 have stems up; voices 2 and 4 have stems down |

## 11. Cross-staff notes (E Ref p.827, p.461–465)
- **⌘⇧↑ / ⌘⇧↓** moves the selected note, chord or rest to the staff above or below (e.g. RH ↔ LH of a piano). See `NOTE_ANATOMY_EDITING.md` for beams and stems.

## 12. Re-input Pitches (E Ref p.305–306)
| Step | Detail |
|---|---|
| Start | Select the first note, then Note Input > Note Input > **Re-input Pitches**. Its shortcut is in the table row "Edit note value … start/stop re-inputting pitches" (Ref p.827), but the key itself was lost in the text extraction: **ND**. |
| Caret | **Dotted** |
| Enter | A–G or MIDI. The note gets the new pitch and the **next note is selected** (rests and grace notes are skipped). |
| Chords | ⇧A–G, main 1–9, ⇧1–9 |
| Accidentals and articulations | Type them **after** the letter (the opposite of normal input) |
| Skip a note | Keypad 0 |
| Make a rest | → to select the note without changing it, then Keypad 0 (F7) |
| Rest → note | ←/→ onto the rest, then enter a pitch |
| End | Choose Re-input Pitches again, or Esc, or N (switches to normal input) |

## 13. Transposing-instrument input (E Ref p.306, p.351, p.336)
- Note Input > Note Input > **Input pitches**: **Sounding** / **Written**.
  - This applies to step-time and Flexi-time.
  - It works the same way as the Preferences > Step-time and Flexi-time > Transposing Staves option.
- Spelling follows the key, and black notes are guessed. Press **Return** to respell.

## 14. Keyboard window and QWERTY mode (E Ref p.307–309, p.827–828)
- **Mouse:** select a starting point, then click keys. The caret advances after each note.
  - **Return** right afterwards respells a black-key note.
  - Chord mode and the → button are on the toolbar.
  - Middle C is shown as **C4**.
- **QWERTY mode:** toggle with **⌥⇧Q** or the toolbar button. It overrides normal shortcuts and only works while the window is shown.

| Key | Note |
|---|---|
| A | C |
| W | C♯ |
| S | D |
| E | E♭ |
| D | E |
| F | F |
| T | F♯ |
| G | G |
| Y | A♭ |
| H | A |
| U | B♭ |
| J | B |
| K | C above |
| Z | octave down |
| X | octave up |

- Remapping for AZERTY layouts: Preferences > Keyboard Shortcuts > *Keyboard Window* category.
- The window shows the selected note or chord in **sounding pitch**, and lights keys in voice colours during playback.
- **Follow menu:** **Auto**, or a specific staff.
- **Sizes:** 3, changed with the *Change Size* button.

## 15. Fretboard window and tab input (E Ref p.310–313)
| Item | Detail |
|---|---|
| Fretboard types | Maple, Rosewood, or Acoustic 6-string guitar; Maple or Rosewood 4-string bass; Rosewood 5-string bass |
| Sizes | 3 |
| Click input | Click a fret position. Works on any instrument. Has chord mode and a → button. |
| Follow | **Auto** follows the top guitar staff, voice 1 only. You can also pick a staff, or **Chord symbols**. |
| Out-of-range indicators | Arrows at the ends of the strings |
| Tab input: start | **N** |
| Tab input: move | **↑/↓** change string; **⌘↑/↓** jump to the top or bottom string; **←/→** move through the bar |
| Tab input: frets | Type the fret on the **main number keys**; two digits are allowed |
| Tab input: quarter-tone | **=**, shown as *n*.5 |
| Tab input: bend | **J**, then Space to extend |
| Tab input: pre-bend / slide / parenthesised notehead | – / . / 1 on the F8 layout (Ref p.830) |
| Unplayable notes after copying | A red **?** |
| Converting between notation and tab | Copy the passage onto the other staff with ⌥-click. Appearance > Reset Notes > **Tab Fingerings** recomputes the fingering. |

## 16. Lines, text and other objects during input (E Ref p.304–305)
| Key | Effect |
|---|---|
| **S** | Starts a slur. It auto-extends with each new note until you enter a rest or press **⇧S**. Slurs nest, and ⇧S closes them in reverse order. |
| **H** / **⇧H** | Cresc. / dim. hairpin. It auto-extends; **⇧L** stops it. |
| **L** | Line gallery. The line auto-extends; **⇧L** stops it. |
| **T** | Time signature dialog. Return places it at the start of the **next bar**. |
| **K** | Key signature dialog. Placed **after the current note**. |
| **Q** | Clef gallery |
| **⌘E / ⌘T / ⌘L / ⌘⌥T …** | Text at the note's horizontal position, at the style's default vertical position. **Esc** returns to note input. |
| Notations-tab objects (symbols, chord diagrams) | Placed at their default position at the selected note |
| **⌥⇧L** (pitch-before-duration) | Locks the duration, so each MIDI chord is entered at once. Press again to unlock. |
| **R** | Repeats the last note, chord or selection |
| **⌘⌥← / →** | Swaps the selected note or rest with its neighbour (Ref p.833) |
| Note Input > **Notate Glissando** > **Diatonic** / **Chromatic** | Select two notes; fills a scale between them (tuplets if needed). Also available in Command Search. |

## 17. Insert bars and other "input-adjacent" commands
| Command | Shortcut | Behaviour | Source |
|---|---|---|---|
| Home > Bars > Add > **At End** | ⌘B (hold to auto-repeat) | Adds a bar at the end | E Ref p.255 |
| Home > Bars > Add > **Single** | ⌘⇧B | With a selection: adds a bar after the selected bar. With nothing selected: click to place it. | E Ref p.255 |
| Home > Bars > Add > **Add Multiple or Irregular Bars** | ⌥B | **Number of bars**, **Irregular** + note values. With nothing selected the pointer is "loaded"; click to place. | E Ref p.255 |
| Home > Bars > **Delete** | ⌘⌫ | Deletes the bars | E Ref p.255, p.831 |
| Home > Bars > **Split** | — | Dialog: barline type (default **Invisible**), counting of the halves, **Show this dialog again (this session)** | E Ref p.257–258 |
| Home > Bars > **Join** | — | Merges the selected bars | E Ref p.258 |
| **Make Into Bar** (Layout > Format, or Command Search) | — | Selection → one irregular bar. Material not selected is **removed**; the clipboard is cleared; breaks are removed. A partial selection in bar 1 makes a pick-up bar numbered **[0]**. | E Ref p.258, p.734 |
| Note Input > **Transpose** | ⇧T | Dialog: **Key** (key + **Closest** / **Up** / **Down**) or **Interval** (Up/Down; **Major/Perfect**, **Augmented**, **Minor/Diminished**; **Diatonic**). Options: **Transpose key signatures**, **Change key at start**, **Allow change of key to persist**, **Use double sharps/flats** | E Ref p.331–332 |
| Note Input > Arrange > **Arrange** | ⌘⇧V | Copy the source first, then select the destination staves (one bar is enough) → **Arrange Style** dialog | E Ref p.358 |
| Home > Clipboard > Paste > **Paste as Cue** | ⌘⌥⇧V | Pasted into the first unused voice, cue-sized, hidden in the score / shown in parts, with an instrument-name label, Play on pass off, and bar rests added | E Ref p.210 |
| Paste as Cue preferences | — | **Pitch of Cue**: *Change clef if necessary* / *Add octave line if necessary* / *Neither*. **Copy into Cue**: Slurs, Articulations, Dynamics, Lyrics, Technique text | E Ref p.212 |
| Home > Clipboard > **Capture Idea** | ⇧I | Stores the selection in Ideas | E Ref p.831 |
| Notebook keypad alternative | Preferences > Keyboard Shortcuts > **Notebook (laptop) features** | Main 1–9 act as the keypad; ⇧1–9 = intervals above | E Ref p.295 |

## 18. Flexi-time — score-side behaviour (E Ref p.345–352)
| Item | Detail |
|---|---|
| Start | Select a bar, note or rest. For two staves (piano), click the top staff and ⇧-click the lower one; the staves must be adjacent with no hidden staves between them. Then **⌘⇧F**. |
| Count-in | **1 bar** of clicks by default (Options: *Introduction … bars*) |
| During recording | The notation appears live. The metronome follows your tempo within *Flexibility of tempo*. The tempo slider changes the recording speed. |
| Stop | **Space** |
| Existing music | **Replace** or **Overdub** (overdub adds the new notes to existing ones as chords) |
| Voices | **Record into one voice** (choose the voice) / **Record into multiple voices** (splits into 2 voices automatically, the default per p.352) |
| Notation options | **Adjust rhythms** (on). **Minimum note value** (default **16th**; a guide, not a quantize unit). **Notate** Staccato (when shorter than **35%**) and Tenuto (longer than **110%**). **Remove rests between notes on drum staves** (on). **Keyboard Staves** split point: *Automatic* / *Fixed* (middle C = C4). **Tuplets**: None / Simple / Moderate / Complex for each tuplet. **MIDI Messages**: Keep program/bank, Keep controller, Keep other messages (all added as hidden text). |
| Default flexibility | **Low** |
| Record up to … bars | Adds bars if needed |
| After recording | Note Input > Flexi-time > **Renotate Performance**: *Quantization unit*, *Notate using triplets*, *Notate using two voices per staff*, *Notate using arpeggio lines*, *Notate using grace notes*, *Create new instrument* |
| Playback | **Live Playback** keeps the recorded nuance; turn off Play > Live Playback to hear the notation literally |

## 19. Takeaways for Piano Trainer (inferred)
1. Make the default duration-first: choose a value on keypad 1–6 (4 = quarter), then type A–G or play MIDI. Offer a pitch-first preset with a duration lock (⌥⇧L).
2. The caret is a voice-coloured vertical line. Esc/N exits; ←/→ move it; ⌘⌥↑/↓ jumps between the piano's RH and LH staves; ⌘⇧↑/↓ makes a note cross-staff.
3. Chords: ⇧+letter adds a pitch above; main 1–9 add an interval above; ⇧1–9 add an interval below. All of these also work on a selected passage.
4. Lines started during input auto-extend with each new note (S/H/L; ⇧S/⇧L to stop). This removes the "draw a slur afterwards" step.
5. Delete during input turns the note into a same-length rest and moves back. Delete on a rest hides it; a second Delete removes it. Keypad 0 makes un-consolidated rests.
