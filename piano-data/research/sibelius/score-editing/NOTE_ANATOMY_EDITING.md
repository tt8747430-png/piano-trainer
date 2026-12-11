# Sibelius 26.8 — editing each part of a note or chord

For each part of a note (notehead, stem, flag, beam, dot, accidental, ledger line, tie, articulation, grace slash, tremolo, arpeggio, fingering, cross-staff placement, single notes in a chord, rests), this file covers:
- how to select that part on its own;
- how it drags, and on which axis;
- arrow-key nudges and their step sizes;
- flipping;
- its Inspector fields and Keypad buttons;
- hiding it;
- resetting it;
- which Engraving Rules page sets its default.

**Citations.** "Ref p.N" is the PDF page marker in `scratchpad/sibelius/text/Sibelius Reference.txt`. The printed page number is N − 56.

**Tags.**
- **exact**: stated in the manual.
- **exact (bin)**: a string read from the `MacOS/Sibelius` binary.
- **inferred**: my deduction, with the reason given.
- **not documented**: the manual says nothing about it.

**Keys.** Mac shortcuts: Cmd = ⌘, Option = ⌥, Shift = ⇧. "Keypad n" means the key on the numeric keypad. "F7–F12" are the six Keypad layouts.

**Other folders.** Default values for engraving rules are in `../engraving/`. The Keypad window and ribbon are in `../ui-flow/`. Whole-object tables are in `EDITING_BY_OBJECT.md`, and every drag is listed in `DRAG_INTERACTIONS.md`.

---

## 0. General rules that apply to every part

| Rule | Detail | Source |
|---|---|---|
| Drag modifiers do not work on notes | Shift-drag (constrain to one axis), Option-drag (move without re-attaching) and Cmd-drag (temporarily ignore Magnetic Layout) work on other objects "but they don't work on notes" | exact Ref p.205 |
| Selecting a part with the keyboard | With a note selected, **⌥←/⌥→** steps left to right through: arpeggio line → scoop/plop → accidental → notehead → rhythm dot → fall/doit → tie left end → tie → tie right end | exact Ref p.205 |
| Moving up or down within a chord | **⌥↑/⌥↓** moves to the next note up or down. Past the top or bottom note it goes on to: **tremolo on the stem** → the **stem-end handle** (only if the stem points that way) → the **articulation** nearest the note | exact Ref p.205 |
| Hidden parts | A hidden part is shown light grey and can be selected only while View > Invisibles > Hidden Objects (⌥⇧H) is on | exact Ref p.267, p.811 |
| Handles always visible | View > Invisibles > **Handles** shows every handle (stems, slurs, barlines) in light grey at all times | exact Ref p.811 |
| Which parts take colour | Home > Edit > Color (⌘J) colours the **notehead only**. Accidentals, articulations, rhythm dots, ties, beams, ledger lines, stems, the acciaccatura slash, tremolos and flags/hooks are always black. | exact Ref p.259–260 |
| What hiding a note hides | Hiding a whole note also hides its accidentals, beams, stems and articulations. Hiding only some notes of a chord leaves those items shown for the visible notes. | exact Ref p.267 |
| Reset commands (Appearance tab) | **Design and Position > Reset Position** (⌘⇧P) · **Reset Design** (⌘⇧D) · **Reset to Score Position** (⌘⌥⇧P) · **Reset to Score Design** (⌘⌥⇧D). The **Reset Notes** group holds: **Note Spacing** (button label "Reset Selection" in the binary; manual name "Reset Note Spacing", ⌘⇧N) · **Auto-Respace** (toggle) · **Beam Groups** · **Stems and Beam Positions** · **Tab Fingerings** | exact Ref p.735, p.747; exact (bin) ribbon strings `RIBBON_RESET_NOTE_SPACING…`, `RIBBON_RESET_BEAM_GROUPS_CAPTION`, `RIBBON_RESET_STEMS_AND_BEAM_POSITIONS_CAPTION` ("Resets the direction and length of stems. For beamed notes, this resets beam positions."), `RIBBON_RESET_TAB_FINGERINGS_CAPTION` |
| Arrow step sizes in general | The plain-arrow and Cmd+arrow step sizes, and the mouse drag threshold, are set for text and lines in Appearance > Design and Position > **Default Positions** > **Moving Object** (fields: **Arrows move**, **Control+arrows/Command-arrows move**, **Mouse drag threshold**). These are global preferences. The manual does not give their default values; the shortcut table says "1 space by default" for the large step. | exact Ref p.754, p.833 |

---

## 1. Notehead (the whole note)

| Interaction | How | Source |
|---|---|---|
| Select | Click the notehead. The note plays. | exact Ref p.204 |
| Select with the keyboard | ←/→ moves to the previous or next note, chord or rest. Tab and Shift-Tab move to the next object of any type. | exact Ref p.205 |
| Change pitch by dragging | Drag up or down. The note **re-pitches diatonically**. | exact Ref p.204 |
| Change pitch from the keyboard | ↑/↓ diatonic step · Cmd+↑/↓ octave · Shift+Page Up / Shift+Page Down (or Control+↑/↓, Mac only) a half-step | exact Ref p.302 |
| Change pitch from the Keypad | **Pitch Correction tool** (the − key position on layouts 1 and 2): click and hold, then drag **up/down** to raise or lower the pitch, **left** to flatten, **right** to sharpen. Option-drag left/right gives quarter-tones. | exact Ref p.295–296 |
| Change pitch by typing | A–G, or play on a MIDI keyboard | exact Ref p.827 |
| Respell | Return (main keyboard) = Note Input > Note Input > **Respell**. A double accidental respells to a natural, but not the other way round. Quarter-tones are respelled too. | exact Ref p.475 |
| Move horizontally | Drag left or right · **⌥⇧←/⌥⇧→** (Cmd added for big steps) · Inspector **General > X** (spaces; negative values move left) | exact Ref p.747, p.749, p.357 |
| Swap places with a neighbour | Cmd+⌥+←/→ "move a note, rest, or range selection to the previous or next note or rest and swap places" | exact Ref p.833 |
| Change duration | Keypad layout 1 or 2 note value. A longer value overwrites the following notes with rests; a shorter one pads with rests. | exact Ref p.302 |
| Change voice | ⌥1 / ⌥2 / ⌥3 / ⌥4. The note merges into that voice. | exact Ref p.305 |
| Change notehead type | Notations > Noteheads > **Type** gallery. The top half of the button reapplies the last type. Shortcut: **⌥⇧0–9** on the main keyboard; for two-digit numbers type both digits quickly. **Shift+=** next type and **Shift+–** previous type. | exact Ref p.443–444, p.827 |
| Set the type before entering notes | Choose the type in the Inspector, or press the shortcut before the pitch. It then applies to every note entered until you change it. | exact Ref p.444 |
| Parentheses round the notehead | Keypad layout **2 (F8)**, parentheses button. The key is not documented. The brackets grow to include the accidental. | exact Ref p.445 |
| Note names inside noteheads | Notations > Noteheads > **Add Note Names** (dialog option: include accidentals). Must be rerun after editing. | exact Ref p.446 |
| Cue-size the whole note or chord | Keypad layout 2 (F8), **Enter** (cue button) · Inspector **General > Cue-sized**. The stem and articulations become small too. | exact Ref p.269, p.445 |
| Make only some notes of a chord small | Notehead type **10** (⌥⇧10). The accidental does **not** shrink. | exact Ref p.445 |
| Hide | Cmd+⇧+H (Home > Edit > **Hide or Show**). Variants: **Show in Score**, **Show in Parts**, **Show in All**. | exact Ref p.266–267 |
| Colour | ⌘J; ⌘⇧J reapplies the last colour. Only the notehead takes it. | exact Ref p.259 |
| Delete | Delete or Backspace turns the note into a rest. Keypad 0 does the same but gives individual rests instead of consolidated ones. | exact Ref p.303, p.827 |
| Copy | ⌥-click; R repeats | exact Ref p.775 (marker 831), p.209 |
| Reset | Reset Position (the X offset; inferred from "Reset Position = default position") · Reset Note Spacing ⌘⇧N | exact Ref p.747; inferred for X |
| Engraving Rules pages | **Notes and Tremolos** (sizes of grace and cue notes, voice positioning rule "Version 2"). Edit Noteheads dialog for each type's design. | exact Ref p.358, p.484 → `../engraving/` |

### 1.1 Notehead types (shortcut ⌥⇧*n*)

The manual lists noteheads by number. The gallery labels come from the binary, `NOTEHEADS_GALLERY_*`. Where the number-to-label match is my own, the row says inferred. The manual warns that the numbers change if the user edits the notehead set (Ref p.444).

| # | Manual description (exact Ref p.444–445) | Gallery label (exact bin) | Category (exact bin) |
|---|---|---|---|
| 0 | Standard notehead (⌥⇧0, Ref p.827) | "Normal" (`NOTEHEADS_GALLERY_NORMAL`; the label string is shared with other uses, so it is inferred) | Common |
| 1 | Cross: uncertain pitch, unpitched percussion | Cross | Common |
| 2 | Diamond: fingered but not played, string harmonic | Diamond | Common |
| 3 | Slash **without** stem: chord rhythm. Doesn't play back or transpose. | Beat without stem | Slashes |
| 4 | Slash **with** stem | Beat with stem | Slashes |
| 5 | Cross half note shown as a diamond (drum-set notation) | Cross or diamond (inferred match) | Percussion |
| 6 | Black filled diamond for crotchet-and-shorter guitar harmonics | Black & white diamond (inferred match) | Percussion |
| 7 | Headless: pure rhythm | Headless | Special |
| 8 | Stemless: plainchant. The proper way to make stemless notes. | Stemless | Special |
| 9 | Silent: looks normal, no playback | Silent | Special |
| 10 | Cue-size notehead: mixes sizes in one chord | `NOTEHEADS_GALLERY_SMALL` (label not recoverable) | Special |
| 11 | Notehead with a slash through it (rim-shot) | Slashed (inferred match) | Percussion |
| 12 | Notehead with a slash through it (other direction) | Back slashed (inferred match) | Percussion |
| 13 | Arrow down: unspecified extremely low note. Stem up only, no ledger lines. | Arrow down | Percussion |
| 14 | Arrow up: unspecified extremely high note. Stem down only, no ledger lines. | Arrow up | Percussion |
| 15 | not documented | Inverted triangle (inferred: the only gallery item with no number in the manual) | Percussion |
| 16–23 | Shape-note ("sacred harp", fasola) heads; Note Input > Plug-ins > Apply Shape Notes | Shaped note 1 · Shaped note 2 · Shaped note 3 · Shaped note 4 (stem up) · Shaped note 4 (stem down) · Shaped note 5 · Shaped note 6 · Shaped note 7 (8 labels for 8 numbers; inferred in this order) | Shaped |
| 24 | Alternative cross with a smaller half-note head | "Cross 2" (inferred) | Percussion |
| 25 | Kodály stick notation | Stick notation | Special |
| 26 | Marching percussion: all drums in unison | Large cross (inferred) | Percussion |
| 27, 28 | Alternative slash heads instead of 3 and 4 | Large stemless slash · Large slash with stem | Slashes |
| 29 | Alternative cross with a bolder cross | Cross (ornate) (inferred) | Percussion |
| 30 | "Ping" (a kind of rim-shot) | Ping | Percussion |

Gallery categories (exact bin): Common · Slashes · Special · Percussion · Shaped · Other.

**Edit Noteheads dialog** (dialog launcher of Notations > Noteheads; Ultimate only), per type (exact Ref p.451–454):
- **Name**
- **Plays**
- **Accidental**
- **Transposes**
- **Ledger lines**
- **Stem**
- **Change Symbol**, per note value. The quarter-note head is also used for eighths and shorter.
- For stem up and for stem down:
  - **Shorten stem by**
  - **Move notehead x spaces right/left**
  - **Move notehead x spaces up/down**

The **Ledger lines** and **Stem** settings of the **top** notehead decide them for the whole chord.

**Percussion Keypad gestures** (exact Ref p.450–451):
- On a percussion staff, drag a Keypad note value vertically. This cycles through the mapped notes, noteheads and articulations, auditioning each.
- Drag the Pitch Correction tool vertically to cycle the selected note.
- Option + horizontal drag: cycles through *all* noteheads.
- Option + vertical drag: keeps the notehead and changes the mapped note.

---

## 2. Individual notes in a chord

| Interaction | How | Source |
|---|---|---|
| Select one note | Click it, or ⌥↑/⌥↓ from another chord note. Only that note plays. | exact Ref p.205 |
| Select every note in the chord | Double-click a notehead, or ⌘⇧A (Select More). ⌘⇧A again selects the bar. | exact Ref p.206, p.834 |
| Select several notes | ⌘-click | exact Ref p.205 |
| Add a note | Number keys 1–9 on the main keyboard add that interval above; ⇧1–9 add it below. ⇧+A–G adds that pitch above. Note Input > Intervals > Above/Below menus. Keypad **Chord Input tool** (+ position): click adds a 3rd above; click-and-hold then drag up/down/left/right as with Pitch Correction. | exact Ref p.302, p.296–297 |
| Remove one note | Select it and press Delete | inferred (Delete on a note removes it; for a chord note "Turn into rest" would not apply). The manual only describes deleting from a chord in pitch-before-duration mode: put the shadow note over it and press Backspace (Ref p.304). |
| Move to another voice | ⌥1, ⌥2, ⌥3 or ⌥4 on the single note | exact Ref p.305 |
| Accidental on every note | Double-click the chord, then choose the accidental | exact Ref p.472 |
| Tie every note | Double-click (or ⌘⇧A), then Enter | exact Ref p.490 |
| Transpose a tied note in a chord | Drag the **first** note of the tie up or down (diatonic), or Shift+Page Up/Down (chromatic). Moving it does not break the tie. Moving a later tied note moves only that note. | exact Ref p.495 |
| Filter one voice-line | Home > Select > Filters > Notes in Chords > Top/2nd/3rd/Bottom Note (see SELECTION.md §6) | exact Ref p.262 |
| Altered unison | Two noteheads of the same pitch, each with its own accidental. The stalked version uses a symbol (no playback). | exact Ref p.475 |

---

## 3. Stem ("leg")

| Interaction | How | Source |
|---|---|---|
| Select the stem end | Click the end of the stem, or ⌥↑/⌥↓ past the outermost note (and past any tremolo) to the **stem-end handle** | exact Ref p.205, p.489 |
| Change stem length by dragging | Drag the stem end vertically | exact Ref p.489 |
| Change stem length from the keyboard | ↑/↓. **Cmd+↑/↓ = 0.25 spaces.** The plain-arrow step is not documented. | exact Ref p.489 |
| Stem length in the Inspector | **General > Y**: "For notes and chords, this determines the stem length" (spaces) | exact Ref p.269 |
| Extreme drags | Dragging the stem back to the notehead gives a stemless look (use notehead 8 instead). Dragging past the notehead puts the stem on the wrong side. | exact Ref p.489 |
| Flip | Home > Edit > **Flip** (X), or Inspector General > **Flip**. Ties flip with it. For a beamed group, flip **one** note whose direction was not forced by the beam. With several voices, select the first stem of the group. | exact Ref p.488, p.269 |
| Don't drag to flip | For cross-staff beams, flip with X. Dragging stems to the other side "won't have the effect you intended". | exact Ref p.462 |
| Default direction rule | Single notes: by pitch. On the middle line the stem points **down**. On 1-line staves stems always point **up**. Chords and beamed groups use the **average pitch**. With several voices, voices **1 and 3 point up** and **2 and 4 point down** whatever the pitch. | exact Ref p.489 |
| Force a direction for an instrument | Home > Instruments > Edit Instruments > Edit Staff Type. The option name is not given in this section. | exact Ref p.489 |
| Stemless notes | Notehead **8** (⌥⇧8), or an Edit Noteheads type with **Stem** off | exact Ref p.489, p.453 |
| Reset length and direction | Appearance > Reset Notes > **Stems and Beam Positions**. Reset Position also resets stem lengths and beam angles. | exact Ref p.461, p.735; exact (bin) screen tip |
| Hide | Not documented on its own. Hiding the note hides its stem (Ref p.267). Inferred: select the stem-end handle and press ⌘⇧H (not stated). | exact/inferred |
| Engraving Rules | **Beams and Stems**: Stems *x* spaces thick · Minimum length *x* spaces · Adjust for cross-staff and between-note beams · New stem length rule | exact Ref p.490 → `../engraving/` |

## 4. Flag (tail / hook on an unbeamed note)

| Interaction | How | Source |
|---|---|---|
| Select | Click the flag. Mouse only is documented. | exact Ref p.460 |
| Hide | Select the flag, then ⌘⇧H. In a beamed group with flags (dotted 8th + 16th) the flag can be hidden separately from the beam. | exact Ref p.460 |
| Unhide | Reset Design (⌘⇧D) "Unhides hidden beams, flags or hooks" | exact Ref p.735 |
| Drag, nudge, flip | not documented. The flag follows the stem (inferred). | — |
| Colour | Always black | exact Ref p.260 |
| Fractional beam ("flag" inside a beamed group) | Select the note, then Inspector **Notes > Flip fractional beam** | exact Ref p.461, p.275 |

## 5. Beam (including secondary beams, slant, feathered beams, beamed rests, stemlets)

| Interaction | How | Source |
|---|---|---|
| Select the whole beam | Click the beam (not a note) | exact Ref p.460 |
| Select a beam end | Click the left or right end of the beam | exact Ref p.460, p.463 |
| Drag the **left end** | Changes the **height of both ends** (moves the beam up or down) | exact Ref p.460 |
| Drag the **right end** | Changes the **angle** | exact Ref p.460 |
| Drag the beam itself | Same as dragging the left end | exact Ref p.460 |
| Keyboard | ↑/↓ on the selected end. **Cmd+↑/↓ = 0.25 spaces.** | exact Ref p.460 |
| What it really does | Changing the beam angle is the same as changing the stem lengths it is attached to | exact Ref p.460 |
| Beam between the notes (violin style) | Select the beam and drag it, or use the arrows, until it sits between the notes. Then set the angle with the right end. | exact Ref p.463 |
| Flip a beam to the other side | Select any one note and press X. To undo: flip again, or Appearance > Reset Notes > **Stems and Beam Positions**. If X fails, reset first and then flip the note furthest from the beam. | exact Ref p.461 |
| Level beams for an instrument | Edit Staff Type > Notes and Rests > **Beams always horizontal**. Percussion is level by default. | exact Ref p.461 |
| Cross-staff beams | Always horizontal by default (Optical beam positions). Drag to angle them. | exact Ref p.465 |
| Change beam grouping (Keypad 3, F9) | Buttons: **Breaks the beam from the previous note** · **Joins to the previous and next notes** · **Ends the current beam** · **Separates the note from those on either side** · **Joins to the previous note with just a single (primary) beam**. Keys are not given in the text. | exact Ref p.457–458 |
| Beam across a barline | Select the first note of the bar, then F9 and **Keypad 8** | exact Ref p.458 |
| Beam across a system or page break | Last note before the break: **Start of beam (Keypad 7)** or **Middle of beam (Keypad 8)**. First note after the break: **Middle (8)** or **End of beam (9)**. Angle: drag the stem handles of the rightmost notes on each side. The manual names layout **F10** here and **F9** elsewhere for beaming, so one is a manual inconsistency. | exact Ref p.458 |
| Feathered beam | Select the first note of the group or sub-group, then F9: **Keypad 0 = accelerando**, **Keypad . = ritenuto**. Every note in the group must have the same duration. No playback effect. | exact Ref p.459 |
| Reset grouping | Appearance > Reset Notes > **Beam Groups** dialog: OK resets to the time-signature defaults. Fields: **Group 8ths (quavers) as** · **Group 16ths (semiquavers) differently** · **Group 32nds (demisemiquavers) differently** · **Subdivide their secondary beams** (16ths, 32nds) · **Separate tuplets from adjacent notes**. The settings are not kept: later edits revert to the time signature's groups. | exact Ref p.455–458 |
| Reset position and angle | Appearance > Reset Notes > **Stems and Beam Positions**. Also Reset Position (⌘⇧P). | exact Ref p.460, p.735 |
| Hide | Select the beam, then ⌘⇧H. The notes keep their real value. | exact Ref p.459–460 |
| Primary vs secondary | The primary beam can only be the 8th beam. For a 16th primary beam, draw a line from the Line gallery. | exact Ref p.457 |
| Beams over rests (Ribbon) | Notations > Beams: **To and From Rests** · **Over Rests** · **Stemlets**. Per rest: the F9 buttons. Restore: **Reset Design**. | exact Ref p.465–466 |
| Stemlet length | Click the stemlet end inside the beam to get a handle. Drag, or ↑/↓ (Cmd for larger steps; size not documented), or Inspector **General > Y**. Reset: **Reset Position**. | exact Ref p.467 |
| Add or remove a stemlet on one rest | F9 stemlet button: **Keypad −** (Windows) / **Keypad \*** (Mac) | exact Ref p.467 |
| Engraving Rules | **Beams and Stems** (Beam Positions with Optical beam positions; Default slant per interval; Maximum beam gradient; Horizontal if middle notes intrude; Avoid simple wedges; Default beamed stem length; French beams; Break secondary beams; stemlet options; Use precise Magnetic Layout bounding boxes) | exact Ref p.460, p.464–466 → `../engraving/` |

## 6. Augmentation (rhythm) dot

| Interaction | How | Source |
|---|---|---|
| Add or remove | Keypad layout 1, **Keypad .**. Double and triple dots are on layout 2 (F8). | exact Ref p.826, p.301 |
| Select | ⌥→ from the notehead (order: … notehead → **rhythm dot** → …), or click it | exact Ref p.205; click inferred from Ref p.357 ("select them") |
| Drag | **Horizontally only** ("drag them left or right with the mouse") | exact Ref p.357 |
| Arrow nudge | Shortcut table: "Move note/rest/accidental/**rhythm dot**/end of tie" = **⌥⇧←/→** (⌘⌥⇧ for larger steps; "1 space by default") | exact Ref p.833 |
| Flip, hide, reset | not documented. Colour is always black (Ref p.260). | — |
| Engraving Rules | **Accidentals and Dots** | exact Ref p.477 → `../engraving/` |

## 7. Accidental (normal, cautionary, bracketed/editorial, small, double, quarter-tone)

| Interaction | How | Source |
|---|---|---|
| Add | Keypad layout 1 (**7 natural, 8 sharp, 9 flat**) or layout 6 (F12) before or after entering the note. MIDI input adds accidentals automatically. | exact Ref p.472, p.826 |
| Add to the whole chord | Double-click the chord, then choose the accidental | exact Ref p.472 |
| Remove one | Choose the same Keypad button again, or select just the accidental and press Delete | exact Ref p.472 |
| Remove all on the selected notes | F12, then **Keypad 0** | exact Ref p.472 |
| Select | Click the accidental (don't catch the note), or ⌥←/→ from the notehead | exact Ref p.205, p.472 |
| Drag | **Horizontally** with the mouse | exact Ref p.476 |
| Nudge | **⌥⇧←/→**; large steps **⌘⌥⇧←/→**. Inspector **Notes > Accidental: X** (spaces; + = right). | exact Ref p.476, p.275 |
| Hide (it still sounds) | Select the chord or notehead and press **⌥⇧H**, or select the accidental itself and press ⌘⇧H. Note: ⌥⇧H is also listed as View > Hidden Objects (Ref p.835), so the manual gives conflicting meanings. | exact Ref p.473, p.835 |
| Automatic cautionaries | Shown when: the previous note had a different accidental at the start of a bar · any note in the previous bar had one · a tied accidental crosses a barline · the same letter in another octave had a different accidental · another voice had a different accidental | exact Ref p.473 |
| Suppress one cautionary | Select the note, then F12 **Suppress cautionary accidental** (**Keypad .**) | exact Ref p.473 |
| Parentheses on one accidental | F12, parentheses button (key not documented) | exact Ref p.474 |
| Square brackets | Type them as Technique text, or make a symbol | exact Ref p.474 |
| Small accidental on a normal note | Notations > Symbols > Symbol > More Options, then **Cue size** or **Grace note size**. A symbol doesn't play back or transpose. Accidentals on cue and grace notes are small automatically. | exact Ref p.474 |
| Double accidentals and quarter-tones | Layout 6. Quarter-tones transpose and respell. Microtone playback: plug-in **Quarter-tone Playback**. | exact Ref p.474, p.476 |
| Respell | Return | exact Ref p.475 |
| Restated accidental across a system break | Automatic, in parentheses | exact Ref p.474 |
| Cross-staff accidentals | Engraving Rules option **Rules for accidentals apply to cross-staff notes** (new scores on; legacy scores off; needs 2026.6+) | exact Ref p.477 |
| Reset | **Reset Position** resets the horizontal position | exact Ref p.735 |
| Colour | Always black | exact Ref p.260 |
| Engraving Rules | **Accidentals and Dots** (Apply auto cautionaries only up to first note of next bar · Restate accidental when seen in a new voice · Show cautionary accidentals in parentheses · Show restated accidentals in a new voice in parentheses · Show restated accidentals on ties in parentheses · Restate accidental when note is tied across a system break · Rules for accidentals apply to cross-staff notes). **Clefs and Key Signatures** (Reset cautionary accidentals). | exact Ref p.473–477 → `../engraving/` |

## 8. Ledger lines

| Interaction | How | Source |
|---|---|---|
| Select, drag, nudge | Not selectable on their own (not documented as an object). Inferred: they are drawn automatically from the note. | — |
| Prevent touching | Widen the note spacing slightly (⌥⇧→ on the passage) | exact Ref p.489 |
| Hide all on an instrument | Edit Staff Type, **Ledger lines** off | exact Ref p.490 |
| Hide on some notes | A notehead type with **Ledger lines** off (decided by the **top** notehead of the chord) | exact Ref p.490, p.454 |
| Engraving Rules | **Notes and Tremolos**: Ledger lines *x* spaces thick · Ledger lines extend beyond notehead by *x*% · … beyond rest by *x*% | exact Ref p.490 → `../engraving/` |

## 9. Tie (including L.V., Tie Into, tie styles)

| Interaction | How | Source |
|---|---|---|
| Create | Select the note, then Keypad layout 1 **Enter**. For a chord: double-click or ⌘⇧A first. On a **passage**: Enter ties every consecutive same-pitch note. Pressing Enter on the passage again removes all ties; again restores them. | exact Ref p.490, p.495 |
| Tie Into (a tie before the note) | Keypad layout 4 (F10), **Enter** | exact Ref p.495, p.292 |
| Laissez vibrer | Tie the note to a **rest** (Enter). Playback sends NoteOn with no NoteOff. Inspector **Notes > L.V.** sets the length to the rule's L.V. length; **Tie ends R** X offsets it. | exact Ref p.493, p.275 |
| Select the whole tie | Click it, or ⌥→ steps: tie left end → tie → tie right end | exact Ref p.205 |
| Select an end | ⌥←/⌥→ | exact Ref p.491 |
| Drag an end | Horizontal. "Sibelius always ensures the tie remains horizontal and symmetrical." | exact Ref p.491 |
| Nudge an end | **⌥⇧←/→**, Cmd for larger steps | exact Ref p.491 |
| Curvature | Select or drag the **middle** of the tie, or ↑/↓. Inspector **Tie middle: Y**. | exact Ref p.491, p.275 |
| Flip curvature | **X**. Reset the direction: **Reset Position** (⌘⇧P). | exact Ref p.491 |
| Reset shape | **Reset Design** (⌘⇧D) resets the curvature and symmetry | exact Ref p.491, p.735 |
| Segments across a break | The two segments can be edited separately, except vertically (they move together). **Clip at end of systems** draws them as halves. | exact Ref p.491, p.494 |
| Arpeggiated ties | Extend each tie by hand. It does not follow layout changes. | exact Ref p.493 |
| Inspector **Notes** fields | **Tie style / Tie-into style** (Solid · Dashed · Dotted) · **Tie dash length** · **Tie dash gap length** · **Tie dot radius** · **Tie dot gap length** · **Tie shoulder / Tie-into shoulder %** (+ **Def** button) · **Tie middle / Tie-into middle Y** · **Tie ends / Tie-into ends: Y, L, R** · **L.V.** | exact Ref p.275, p.495 |
| Flip with the stem | Flipping a stem flips its ties as necessary | exact Ref p.488 |
| Engraving Rules | **Ties 1** (Tie position rule = Optical ties; Shape/shoulder; Clip at end of systems; Thickness; Ties Above/Below on Notehead Side; Tie Styles defaults incl. L.V. tie endpoint) · **Ties 2** (Ties Above/Below on Stem Side; Ties Between Notes; Align left/right ends of ties between chords; Ties start after rhythm dots; Ties in Spaces/Prefer one tie per space; Rules for ties apply to cross-staff notes) | exact Ref p.493–494 → `../engraving/` |

## 10. Articulation

| Interaction | How | Source |
|---|---|---|
| Add | Keypad layout 1: **/ accent (>)**, **\* staccato (.)**, **− tenuto (—)** (Windows). On Mac the same three are **= / \***. Keypad layout 4 (F10) has the full set, including **Keypad 1 = fermata**. It applies to the whole chord, whichever notehead is selected. | exact Ref p.826–827, p.294, p.479 |
| Remove one | The same Keypad button again, or select the articulation and press Delete | exact Ref p.479 |
| Remove all | F10, then **Keypad 0** | exact Ref p.479 |
| Select | Click it (not the note), or ⌥↑/⌥↓ past the outermost note, tremolo and stem handle | exact Ref p.205, p.479 |
| Move | Drag **vertically**, or ↑/↓ (⌘↑/↓ larger). Moving the one nearest the note moves the stack. To widen a gap, move the outermost one. | exact Ref p.479 |
| Flip | X: flips all the note's articulations except "Always above" ones | exact Ref p.479 |
| Reset | Select the note, then Reset Position (resets all its articulations). Select a single articulation to reset only that one. | exact Ref p.479 |
| On rests | Only the 3 fermata types. A fermata on a bar rest applies to all staves. | exact Ref p.480 |
| Fermata on a barline | Symbol > More Options, attached to **System** | exact Ref p.480 |
| Custom articulations | 3 blank slots on F10 (slot 1 sits nearest the note), defined in Edit Symbols | exact Ref p.480 |
| Always above for one instrument | Edit Staff Type > Notes and Rests > **Always position articulations above the staff** | exact Ref p.481 |
| Colour | Always black | exact Ref p.260 |
| Engraving Rules | **Articulations**: rows Always above · Allowed in staff · …inside start or end slur · …inside middle of slur · …inside tuplet (16 types). Position when near the stem (Center staccatos on stem / at same end / at opposite end / Half-center staccatos on stem / Center all on stem / Center all on notehead). Vertical position. New articulation positioning rule. Allow extra space for accents… Allow "always above" articulations to be flipped below. Allow articulations below the middle of a tuplet bracket to be split. | exact Ref p.481–483 → `../engraving/` |

## 11. Grace note and its slash

| Interaction | How | Source |
|---|---|---|
| Create while entering notes | F8: switch on the grace-note button (appoggiatura, or acciaccatura = with slash). Values come from F7. Switch the button off to stop. | exact Ref p.483–484 |
| Create afterwards | Esc, choose the value and grace type, then click before the main note. With no value chosen it defaults to an eighth note. Then A–G for more, 1–9 / ⇧1–9 for chords. | exact Ref p.484 |
| Turn a selected normal note into a grace note | **; (semicolon)** (pitch-before-duration section) | exact Ref p.304 |
| Attachment | Attached to the **following** note. None can be added at the very end of a bar: put it before the next bar's note, then shift it with Inspector **General > X** only (the mouse or arrows can re-attach it). | exact Ref p.484 |
| Edit | Dragging, copying, deleting, accidentals, articulations, beaming, value and notehead all work as for normal notes | exact Ref p.484 |
| Slash (acciaccatura) | It is the grace type chosen on F8. It can't be selected on its own (not documented). It is always black. | exact Ref p.260, p.483 |
| Stem direction | Up by default. Down only to avoid collisions (voice 2, bagpipe music). | exact Ref p.483 |
| Playback | Inspector **Playback > Grace note** (position relative to the beat, duration) | exact Ref p.272 |
| Size | Grace notes are 60% of full size; cue notes 75% (Engraving Rules **Notes and Tremolos**) | exact Ref p.484 |
| Spacing | Note Spacing Rule: **Space around grace notes**, **Extra space after last grace note** | exact Ref p.484 |
| Filter | Home > Select > Filters > Grace Notes · Advanced Filter: Grace notes | exact Ref p.261, p.264 |

## 12. Tremolo strokes and buzz roll

| Interaction | How | Source |
|---|---|---|
| One-note tremolo | F9, then **Keypad 1 / 2 / 3 / 4 / 5** = 1–5 strokes, before or after the note. The same key removes it. | exact Ref p.495–496 |
| Two-note tremolo | On the first note: F9 stroke count, then **Enter** (two-note tremolo button). The note values double automatically. Works across staves and barlines. | exact Ref p.496 |
| Buzz roll (Z on the stem) | F9, **Keypad 6** | exact Ref p.497, p.450 |
| Select | ⌥↑/⌥↓ past the outer note reaches the **tremolo on the stem** | exact Ref p.205 |
| Angle of a two-note tremolo | Drag the stems at either side. Between whole notes: drag the tremolo line itself (same as the first stem). | exact Ref p.496 |
| Playback | Inspector **Playback > Tremolo** on/off | exact Ref p.272 |
| Colour | Always black | exact Ref p.260 |
| Engraving Rules | **Notes and Tremolos** (two-note tremolo styles: Between stems · Touching Stems · Outer tremolo touching stems; **Double note values for whole notes and longer durations**) | exact Ref p.496–497 → `../engraving/` |

## 13. Arpeggio line (on a chord)

| Interaction | How | Source |
|---|---|---|
| Create | F11: normal arpeggio (**/** Windows, **=** Mac); arrowhead up (**\*** Windows, **/** Mac); arrowhead down (**−** Windows, **\*** Mac) | exact Ref p.477 |
| Select | Click, or ⌥← from the notehead (the first item in the order) | exact Ref p.205 |
| Length | Automatic, and follows chord edits. Drag either end, or select the end and use ↑/↓. | exact Ref p.477 |
| Horizontal | ⌥⇧←/→ | exact Ref p.477 |
| Reset length | Reset Position | exact Ref p.477 |
| Engraving Rules | **Lines** page; Note Spacing Rule minimum space before arpeggios; Edit Lines for the wiggle thickness | exact Ref p.477–478 |

## 14. Fingering (text attached to a note)

| Interaction | How | Source |
|---|---|---|
| Create | Text style **Fingering** (Techniques category of the Text > Styles gallery). Press Return (main keyboard) after each number; **Space** moves to the next note. No default shortcut is documented. | exact Ref p.510, p.829 |
| Position convention | Right hand above, left hand below; centred on the note; following the pitch contour | exact Ref p.510 |
| Edit text | Double-click, Return or F2 | exact Ref p.829 |
| Select the row | ⌘⇧A selects the row of fingerings on that staff in the system | exact Ref p.206 |
| Move, hide, reset | As for staff text (see EDITING_BY_OBJECT.md). Default position is set in Default Positions. | inferred |
| Guitar | Style **Guitar fingering (p i m a)**; Space advances | exact Ref p.510 |
| Plug-ins | Add Fingering to Notes, Add Brass Fingering, Add String Fingering, Reposition Text | exact Ref p.510 (`../plugins/`) |

## 15. Cross-staff notes (piano RH ↔ LH)

| Interaction | How | Source |
|---|---|---|
| Cross to the staff below or above | Note Input > Cross-Staff Notes > **Below** (**⌘⇧↓**) / **Above** (**⌘⇧↑**). Works on notes, chords and **rests**. | exact Ref p.461–462, p.827 |
| Reset | Note Input > Cross-Staff Notes > **Reset** | exact Ref p.461 |
| Restrictions | Only to a staff of the **same instrument**. A note crossed to another staff still belongs to its original staff (transposition, voices). Notes can cross across 3 staves from the middle staff. | exact Ref p.462 |
| Beam placement | Flip stems with X to put the beam above both staves or between them. Don't drag stems. | exact Ref p.462 |
| Split chords between staves | Put the notes on each staff in suitable voices, flip the lower ones, then drag the RH stem end down to meet. Hide flags or beams for short values. | exact Ref p.463–464 |
| Engraving Rules | **Beams and Stems**: Avoid cross-staff beam corners by placing primary beam on the side of the first note. **Bar Rests**: Cross-staff passages > Hide Bar Rests. **Ties 2**: Rules for ties apply to cross-staff notes. **Accidentals and Dots**: Rules for accidentals apply to cross-staff notes. | exact Ref p.462, p.491, p.477 |

## 16. Rests (including position in several voices)

| Interaction | How | Source |
|---|---|---|
| Create | Keypad 0 (layout 1) for a rest of the chosen value. Layout 2 (F8) 0 for a bar rest. | exact Ref p.302 |
| Select | Click it, or ←/→ | exact Ref p.832 |
| Move vertically | Drag, or ↑/↓. **Cmd+↑/↓ = two-space steps.** Inspector **Notes > Rest: Y** (spaces). | exact Ref p.275, p.306 |
| Horizontal | Not allowed for bar rests ("won't let you move a bar rest left or right"). Normal rests: Inspector **General > X**. ⌥⇧←/→ moves "note/**rest**". | exact Ref p.257, p.357, p.833 |
| Bar rest vertical | ↑/↓; **Cmd+↑/↓ = 1.5 spaces** (sized for tab staves) | exact Ref p.257 |
| Automatic placement | With several voices, rests are moved away from the other voice's notes and **interpolated along a phrase**. A gap of one bar or more of single-voice writing breaks the interpolation. | exact Ref p.357 |
| Delete | The first Delete **hides** the rest (the gap stays, grey when Hidden Objects is on). A second Delete removes it altogether. | exact Ref p.306–307, p.268 |
| Hide a bar rest | ⌘⇧H | exact Ref p.257 |
| Turn into a note | Re-input pitches mode: move onto the rest and type a pitch | exact Ref p.306 |
| Beamed rests and stemlets | See §5 | exact Ref p.465–467 |
| Articulations | Only fermatas | exact Ref p.480 |
| Engraving Rules | **Bar Rests** (Show bar rests; breve bar rests in 4/2 and 3/1; Cross-staff Hide Bar Rests). Voice positioning rule on **Notes and Tremolos**. | exact Ref p.257, p.358 |

## 17. Keypad options by layout (only what the manual text names; key positions not named are "not documented")

| Layout | Items named in the text (key, if given) | Source |
|---|---|---|
| **F7 (1) Common notes** | note values 1/2/3/4/5/6 (the shortcut table's glyphs y x e q h w; inferred = 32nd, 16th, 8th, quarter, half, whole) · 7 natural · 8 sharp · 9 flat · . rhythm dot · Enter tie · 0 rest · / accent · \* staccato · − tenuto (Mac: = / \*) · − position: Pitch Correction tool · + position: Chord Input tool | exact Ref p.826–827, p.295–296 |
| **F8 (2) More notes** | very short and very long note values · double and triple dots · grace notes (appoggiatura, acciaccatura) · **Enter = cue-size** · parentheses · 0 = bar rest | exact Ref p.294, p.302, p.445, p.483 |
| **F9 (3) Beams/tremolos** | 1–5 tremolo strokes · 6 buzz roll · Enter two-note tremolo · beam-group buttons (5 named; see §5) · 8 beam to the previous bar · 0 accel. feathered beam · . rit. feathered beam · − (Windows) / \* (Mac) stemlet | exact Ref p.294, p.457–459, p.467, p.495–497 |
| **F10 (4) Articulations** | 1 fermata · 0 remove all articulations · Enter **Tie Into** · 3 blank custom slots | exact Ref p.294, p.479–480, p.495 |
| **F11 (5) Jazz/arpeggio/repeat bars** | 5 plop · 7 scoop · 9 doit · 8 fall · arpeggio: = (Mac) / up-arrow version / down-arrow version · repeat bars 1, 2, 4. The manual's repeat-bar steps say "Press F12 to choose the fifth Keypad layout"; this conflicts with F11. | exact Ref p.485, p.477, p.487 |
| **F12 (6) Accidentals** | unusual accidentals (double, quarter-tone) · 0 remove all accidentals · . suppress cautionary · parentheses | exact Ref p.295, p.472–474 |
| Layout navigation | F7–F12 · Keypad + next layout · Keypad − / F7 back to layout 1. Tabs light up blue when the selected note has properties on another layout. | exact Ref p.294–295 |
| Voice row | 1 · 2 · 3 · 4 · All (⌥1–⌥5) | exact Ref p.297 |

## 18. Takeaways for Piano Trainer (inferred)
1. Separate hit-targets per part: notehead, stem-end handle, beam left end, beam right end, tie ends, tie middle, dot, accidental. Each has its own allowed axis: the notehead moves vertically to re-pitch; dots and accidentals move horizontally only; a stem end moves vertically; a beam's left end moves vertically (both ends); a beam's right end changes the angle.
2. Keyboard path through a note: ⌥←/→ steps horizontally through its parts; ⌥↑/↓ steps vertically (chord notes → tremolo → stem → articulation).
3. Fine nudge of 0.25 spaces for stems and beams. Flip with X instead of dragging. Store manual changes as offsets, so that Reset Position or Reset Design can restore the defaults.
