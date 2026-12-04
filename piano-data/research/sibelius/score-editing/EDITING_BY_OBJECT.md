# Editing by object (Sibelius, Mac)

Deliverable 2 of the score-editing research. Each object type has one section and one table, with one row per interaction. Selection mechanics and colours are covered in [SELECTION.md](SELECTION.md). Notehead, stem, flag, dot and accidental internals are covered in [NOTE_ANATOMY_EDITING.md](NOTE_ANATOMY_EDITING.md). Drag-only facts are collected again in DRAG_INTERACTIONS.md.

## How to read the tables

- **Source**: the Sibelius Reference Guide, read statically. `p.N` is the PDF page marker; the printed page number is N-56. Context-menu labels come from the menu resources in the Mac binary (`/Applications/Sibelius.app/Contents/MacOS/Sibelius`). They are written as shown, including `&` mnemonic markers where relevant.
- **Tags**:
  - `[E p.N]` means the manual states it on PDF page N. The wording is paraphrased; UI labels are exact.
  - `[E bin]` means the label is taken from the binary's menu resources.
  - `[I]` means inferred, either from a general rule (section 0) or from a neighbouring statement. It is not stated for this object.
- **"not documented"** means the manual does not cover that interaction for that object. Nothing has been filled in by guessing.
- **Keys** are given in Mac form: Cmd, Opt, Shift, Ctrl. "Right-click" means Ctrl-click or a secondary click.
- **Step sizes**: plain arrow and Cmd+arrow step sizes come from the global preferences "Arrows move" and "Control+arrows/Command-arrows move" in Appearance > Design and Position > Default Positions. Text styles and lines can be set separately. The default numeric values are **not documented** [E p.754]. Where the manual gives a fixed step for an object, it appears in that object's row.
- **Row names** used in every table:
  - Create, Select, Move, Edit, Handles, Flip (X), Hide/Show, Reset Position, Reset Design, Copy, Delete, Inspector, Magnetic Layout, Color.
  - Extra rows are added where an object has more to say.

---

## 0. Universal rules

Every table below either applies these rules or names an exception to them.

| ID | Rule | Tag |
|---|---|---|
| U-LOAD | With nothing selected (Esc), choosing a create command turns the mouse pointer a different colour ("loaded"). Click in the score to place the object. For lines and text frames you click and drag. | [E p.468] [E p.498] [E p.519] |
| U-SELCREATE | With a note or other object selected, the create command places the object at that point automatically, at its keyboard default position (Default Positions > Creating With Keyboard). | [E p.498] [E p.753-754] |
| U-MOUSEDEF | Creating With Mouse > "Create at default horizontal position" and "Create at default vertical position" make a mouse-created object snap to its default position instead of the click point. These are set per text style or line. | [E p.754] |
| U-CTXCREATE | Right-click on empty paper with nothing selected opens `&Create`. Its submenus are `&Bar` ▸ `At &End` / `&Single` / `&Other...`; `B&arline` ▸ 13 types; `&Chord Symbol`; `Cle&f...`; `Co&mment`; `&Graphic...`; `&Highlight`; `&Instruments...`; `&Key Signature...`; `&Line...`; `&Rehearsal Mark...`; `&Symbol...`; `Te&xt` ▸ style list; `&Time Signature...`; `Title Page...`; `Tu&plet...`; `&Other` ▸ `&Bar Number Change...`, `B&racket or Brace` ▸ Bracket / Sub-bracket / Brace, `Guitar Scale Diagram...`, `&Hit Point`, `&Instrument Change...`, `&Ossia Staff` ▸ Ossia Above / Ossia Below, `&Page Number Change...`, `Live Tempo Tap Point`. | [E bin] |
| U-CTXITEM | Right-click on a selection opens these entries, from the binary in this order: `&Copy`; `Capture &Idea`; `&Voice` ▸ 1-4, All, six swaps; `&Hide or Show` ▸ Hide or Show / `Show in Sc&ore` / `Show in &Parts` / `Show in A&ll`; `&Magnetic Layout` ▸ `&Default` / On / `O&ff`; `&Order` ▸ `Bring to &Front` / `Bring Forwar&d` / `Send Bac&kward` / `Send to &Back` / `&Reset To Default`; `Chord S&ymbol` ▸ seven commands; `Graphic` ▸ seven commands; `C&olor...`; `Reappl&y Color`; `Inspector...`. Whether Cut, Paste and Delete also appear is inferred only, because the binary strings are deduplicated. Submenus that do not apply to the selection are presumably hidden or disabled. | [E bin] / [I] |
| U-CLICK | Click selects. Cmd-click adds to or removes from the selection. Shift-click extends to a passage. | [E p.205-207] |
| U-TAB | Tab / Shift+Tab selects the next or previous object on the staff. Use it when a neighbouring object keeps getting clicked instead. | [E p.205] |
| U-MORE | Home > Select > More (Cmd+Shift+A) extends a single text item, line item or similar to every item of the same kind along that staff or system. | [E p.500] [E p.516] |
| U-DRAG | Drag a selected object with the mouse. The object only starts moving after the global "Mouse drag threshold" is passed. | [E p.204] [E p.754] |
| U-SHIFTDRAG | Shift-drag constrains movement to the direction you moved first. | [E p.204] |
| U-OPTDRAG | Opt-drag moves the object without moving its attachment point. | [E p.204] |
| U-CMDDRAG | Cmd-drag, or pressing Cmd after starting a drag, temporarily disables Magnetic Layout for that object. It follows the pointer and then returns to its avoided position when released. | [E p.204] [E p.717] |
| U-NOTEMOD | The three drag modifiers above do not apply to notes. | [E p.204] (as recorded in SELECTION.md) |
| U-ARROW | Arrows nudge by "Arrows move". Cmd+arrows nudge by "Control+arrows/Command-arrows move". | [E p.754] |
| U-ALTARROW | Opt+Left/Right steps through the parts of a note, chord, line or slur. For a note the left-to-right order is: arpeggio line, scoop or plop, accidental, notehead, rhythm dot, fall or doit, tie left end, tie, tie right end. Opt+Up/Down steps through noteheads in a chord, then tremolo, then the stem-end handle, then the nearest articulation. | [E p.205] |
| U-SNAPML | While dragging, Magnetic Layout makes objects snap to non-colliding positions instead of following the pointer exactly. | [E p.717] |
| U-ATTACH | Every object is attached horizontally to a rhythmic position and vertically to a staff, or to the system for system objects. The attachment is shown as a dashed grey arrow, which is not shown for notes, rests or system objects. In parts the arrow turns increasingly red as the object moves further away. | [E p.736] [E p.811] |
| U-REATTACH | Drag an object until it touches another staff and it re-attaches to that staff; the arrow jumps. You can then drag it back. | [E p.737] |
| U-INBETWEEN | An object placed between two notes attaches to an in-between rhythmic position and stays proportionally between them when spacing changes. | [E p.737] |
| U-HIDE | Home > Edit > Hide or Show (Cmd+Shift+H) toggles in the current score or part. Show in Score shows only in the full score. Show in Parts shows only in parts. Show in All shows in both. The same choice is on the Inspector General panel. A hidden selected object is drawn pale. View > Invisibles > Hidden Objects (Opt+Shift+H) shows hidden objects in grey. | [E p.266-267] |
| U-RESETPOS | Appearance > Design and Position > Reset Position (Cmd+Shift+P) returns the object to its keyboard default position (Default Positions). Per type: text and rehearsal marks realign with notes; symbols realign; line ends snap to notes; non-magnetic slurs and tuplets become magnetic; the accidental's horizontal offset resets; beam angle and stem length reset. | [E p.753] [E p.735] |
| U-RESETDES | Appearance > Design and Position > Reset Design (Cmd+Shift+D). Per type: unhides beams and flags; restores deleted lower instances of system text; resets graphic scale; resets slur and tie curvature and un-flips slurs; resets text formatting; resets colour to black. | [E p.735] [E p.259] |
| U-RESETSCORE | Reset to Score Position (Cmd+Opt+Shift+P) and Reset to Score Design (Cmd+Opt+Shift+D) apply to part edits. | [E p.735] (as recorded in SELECTION.md) |
| U-COPY | Opt-click copies the selection to the clicked point. Opt+Shift-click copies it at its default vertical position. Copying a passage overwrites, unless the bars were selected with Cmd (system passage), in which case it inserts. | [E p.208] [E p.498] |
| U-R | Note Input > Note Input > Repeat (R) repeats once to the right. Works on a note, chord, passage, multiple selection, line, text object, symbol, chord diagram, imported graphic, instrument change, clef, key signature, barline. | [E p.209] |
| U-MULTI | Cmd+C on a single object or multiple selection, then Cmd+V onto a passage, gives one copy per staff at the passage start, keeping relative distances. A passage pasted onto a longer or taller passage fills it with whole copies. Multicopy overwrites and includes hidden staves. | [E p.208-209] |
| U-COLOR | Home > Edit > Color (Cmd+J) opens the macOS colour picker. Reapply Color is Cmd+Shift+J. Reset Design resets to black. | [E p.259] |
| U-NOCOLOR | These cannot be coloured: articulations, ties, accidentals, beams, ledger lines, stems, acciaccatura slash, tremolos, flags/hooks; instrument names left of system; bar numbers (bar number changes can be); initial clefs and initial key signatures (changes can be); tab tuning names; normal barlines (special barlines can be); staff lines. | [E p.260] |
| U-ML | Magnetic Layout per object is set with Layout > Magnetic Layout > Object combo box (Default / On / Off), also in the right-click menu. Freeze Positions fixes positions. Objects that cannot be resolved turn red when View > Magnetic Layout > Collisions is on. | [E p.716-719] [E bin] |
| U-MLGROUP | Objects grouped along a system: bar numbers, lyrics, dynamics, chord symbols, 1st/2nd endings, rehearsal marks, tempo marks, figured bass, Roman numerals, function symbols, pedal lines. Grouped vertically at the same rhythmic position: dynamics on adjacent staves, rehearsal marks, tempo marks. A selected grouped object shows a light blue dashed line. Move an object out of alignment to remove it from its group. | [E p.718-719] |
| U-ORDER | Appearance > Order (Ultimate) changes draw order. Right-click `&Order` ▸ Bring to Front / Bring Forward / Send Backward / Send to Back / Reset To Default. | [E p.469] (names Appearance > Order) [E bin] |
| U-INSPECTOR | Inspector (Cmd+Shift+I). The General panel has: Show/Hide; X; Y; Scale n%; Flip; Cue-sized. Y means stem length for notes, and distance above default in spaces for text and lines. The panels are General, Text, Playback, Lines, Bars, Notes. | [E p.268-275] |
| U-SYSOBJ | System objects (Tempo, Metronome mark, rehearsal marks, rit./accel., repeat endings, title-type text, system symbols) appear at several System Object Positions. Lower copies can be dragged vertically on their own, and can be deleted one at a time. Deleting the top copy deletes all copies. Reset Design on the top copy restores deleted lower copies. | [E p.508] [E p.568] [E p.756] |
| U-PARTS | Changing attachment is not possible in parts. | [I] (recorded in SELECTION.md) |

---
## 1. Notes and rhythm

### 1.1 Note (single notehead)

| Row | Behaviour | Tag |
|---|---|---|
| Create | Note input: press N for the caret, or select and start typing. Pitch comes from letter A-G, a MIDI keyboard, or Up/Down for the shadow note (QWERTY or Pitch-before-duration presets). Duration comes from the F7 Keypad. With nothing selected, choosing a duration loads the pointer; click on the staff. Full method list is in NOTE_INPUT.md. | [E p.300-304] |
| Select | Click the notehead. Left/Right moves between notes and rests; each note plays as it is selected. Opt+Up/Down goes to the next higher or lower notehead in a chord. Opt+Shift+Up/Down goes to the highest or lowest note of the next used voice. Cmd+Opt+Up/Down goes to the staff above or below. | [E p.205] |
| Move: pitch, mouse | Drag up or down to change pitch (diatonic). | [E p.204] |
| Move: pitch, keys | Up/Down moves one diatonic step. Cmd+Up/Down moves an octave. Shift+Page Up/Page Down, or Ctrl+Up/Down (Mac only), moves a half-step. | [E p.302] [E p.208] |
| Move: pitch, Keypad gestures | The Keypad section lists these drag gestures: up raises, down lowers, left flattens, right sharpens, and Opt-drag left/right gives quarter-tone accidentals. Whether they act on the score note or only in the Keypad panel is not clear from the text. | [E p.296-297] |
| Move: horizontal | Drag left/right with the mouse, or Opt+Shift+Left/Right (with Cmd for big steps). All notes at the same rhythmic position move with it. This is a spacing change, not a rhythm change. | [E p.747] [E p.736] |
| Move: horizontal, numeric | Inspector General X, in spaces. Positive is right, negative is left. This is the documented way to offset crossed voices. | [E p.357] |
| Move: other staff | Note Input > Cross-Staff Notes > Below (Cmd+Shift+Down) / Above (Cmd+Shift+Up) / Reset. Only within the same instrument. | [E p.461-462] |
| Move: drag modifiers | Shift-drag, Opt-drag and Cmd-drag (U-SHIFTDRAG, U-OPTDRAG, U-CMDDRAG) do not apply to notes. | [E p.204] |
| Edit: duration | Select the note, then choose a value on the F7 Keypad. | [E p.302] |
| Edit: respell | Note Input > Note Input > Respell (Return on the main keyboard). | [E p.302] [E p.475] |
| Edit: re-input | Note Input > Note Input > Re-input Pitches shows a dotted caret that overwrites pitches and keeps rhythms. Esc ends it. | [E p.305-306] |
| Handles | Stem-end handle: reach it with Opt+Up/Down past the end note, or click the stem end. See 1.7. | [E p.205] [E p.489] |
| Flip (X) | Home > Edit > Flip (X) reverses the stem. It also flips the tie if needed. For a beamed group, flip one note whose direction was not forced by the beam. With multiple voices, flip the first stem of the group. | [E p.488] |
| Hide/Show | Cmd+Shift+H hides the note together with its accidentals, beams, stems and articulations. If only some notes of a chord are hidden, the visible notes keep theirs. | [E p.267] |
| Reset Position | Cmd+Shift+P resets stem length, beam angle and accidental X. Reset Note Spacing (Cmd+Shift+N, on a passage) resets horizontal offsets. | [E p.735] [E p.747] |
| Reset Design | Cmd+Shift+D unhides beams and flags and resets colour. | [E p.735] |
| Copy | Opt-click copies the note and its articulations. R repeats it; if it overruns the bar, tied notes are created. Cmd+C, Cmd+V. | [E p.480] [E p.209] |
| Delete | Delete turns the note into a rest of the same duration. The 0 key (rest button) also does this; the difference from Delete applies to passages (see NOTE_INPUT.md). In a chord, during input, Backspace with the shadow note on that pitch deletes that note; on an empty pitch it deletes the whole chord. | [E p.303-305] |
| Inspector | General: X; Y (stem length); Scale; Flip; Cue-sized; Show/Hide. Notes panel: Accidental X; Tie fields; Tuplet; Flip fractional beam. Playback panel: Play on pass 1-8; Live velocity / Live start position / Live duration. | [E p.268-275] |
| Magnetic Layout | Notes are the highest-priority objects next to the staff, and Magnetic Layout moves other objects around them. Notes are not themselves moved by it. | [E p.716] / [I] |
| Color | Cmd+J colours the notehead only. Accidentals, articulations and rhythm dots stay black, as do beams, ledger lines, stems, acciaccatura slash, tremolos and flags. Notehead colour is visible only with View > Note Colors set to None or Notes Out of Range. | [E p.259-260] |

### 1.2 Chord

| Row | Behaviour | Tag |
|---|---|---|
| Create | With a note or passage selected, type 1-9 to add an interval above or Shift+1-9 to add one below. During input, press Left to step back and enter another pitch at the same position. Play the chord on MIDI. With the loaded pointer, click above or below an existing note. | [E p.208] [E p.304] [E p.300] |
| Select | Double-click a note to select the whole chord (equivalent to Cmd+Shift+A for chord-wide tie or accidental). Opt+Up/Down walks through the noteheads. | [E p.472] [E p.490] [E p.205] |
| Move | Up/Down or drag moves only the selected notehead. Transposing a selected chord or passage moves every note in it. | [E p.204] [E p.208] / [I] |
| Edit: articulation, accidental | An articulation applies to the whole chord whichever notehead is selected. For accidentals on every note, double-click the chord and then choose the accidental. | [E p.479] [E p.472] |
| Flip (X) | Flips the shared stem. | [E p.488] / [I] |
| Hide/Show | Hiding some noteheads keeps the shared stem, beam and articulations on the visible notes. | [E p.267] |
| Delete | Delete on one selected notehead removes that note from the chord (inferred). Delete with the whole chord selected turns it into a rest. | [I] / [E p.303] |
| Copy | As for a note. | [E p.208] |
| Color | Per notehead. | [E p.259] |
| Inspector | As for a note. Fields apply to all selected noteheads. | [I] |
| Magnetic Layout | As for a note. | [I] |

### 1.3 Rest

| Row | Behaviour | Tag |
|---|---|---|
| Create | Rest button on the F7 Keypad (0) during input or on a selected note. Delete on a note also leaves a rest. | [E p.303] |
| Select | Click, Left/Right, Tab. | [E p.205] |
| Move: vertical | Up/Down arrows or drag, as for notes. In multi-voice staves, rests are automatically offset and interpolated along a phrase. | [E p.306] [E p.357] |
| Move: horizontal | Inspector General X, in spaces. Drag horizontally or Opt+Shift+Left/Right as for notes (note spacing). | [E p.357] [E p.747] |
| Move: other staff | Rests can be crossed like notes (Cmd+Shift+Up/Down). | [E p.461-462] |
| Edit | Change the value with the F7 Keypad. Re-input Pitches can turn a rest into a note. | [E p.306] |
| Handles | Beamed rests can have stemlets; click the stemlet end inside the beam to get its handle. See 1.7. | [E p.467] |
| Flip (X) | not documented | |
| Hide/Show | Cmd+Shift+H. | [E p.267] |
| Reset Position | Cmd+Shift+P returns it to its default vertical place. | [I] (U-RESETPOS) |
| Reset Design | Restores a per-rest beaming override (F9) to default. | [E p.466-467] |
| Copy | Opt-click, R, Cmd+C/Cmd+V. | [I] (U-COPY) |
| Delete | The first Delete hides the rest; the gap stays. A second Delete on the hidden rest (with Hidden Objects shown) removes it. During note input, Delete on a rest just moves the caret past it. | [E p.306-307] [E p.305] [E p.357] |
| Articulations | Only the three fermatas can go on a rest. | [E p.480] |
| Inspector | General X and Y; Notes panel Rest Y. | [E p.268-275] (summary) |
| Magnetic Layout | Multi-voice rest placement is automatic. A per-object Magnetic Layout setting for rests is not documented. | [E p.357] |
| Color | Allowed (not on the exclusion list). | [I] (U-NOCOLOR) |

### 1.4 Bar rest

| Row | Behaviour | Tag |
|---|---|---|
| Create | Click an empty part of a bar and press Delete; the bar becomes a bar rest and other objects attached to that staff in the bar are deleted. For one voice: N, F8, Opt+1-4 for the voice, then the bar rest button (0). | [E p.255-256] |
| Select | Click the bar rest symbol. | [E p.257] |
| Move: vertical | Up/Down. Cmd+Up/Down moves exactly 1.5 spaces (suits guitar tab staves). Only needed with two or more voices. | [E p.257] |
| Move: horizontal | Not allowed. The bar rest cannot be moved left or right. | [E p.257] |
| Width | Drag the barline at the end of the bar. | [E p.257] |
| Hide/Show | Cmd+Shift+H leaves a blank bar (grey with Hidden Objects). Engraving Rules > Bar rests > Show bar rests switches them off score-wide, with per-bar show or hide overrides. With two voices, press Delete first to clear the bar. | [E p.257] |
| Variant | In 4/2 and 3/1 a breve bar rest is used; turn off "Use double whole note (breve) bar rests in 4/2 and 3/1". | [E p.257] |
| Fermata | A fermata on a bar rest goes on all staves and into parts. | [E p.480] |
| Cross-staff | Engraving Rules > Bar Rests > Hide Bar Rests hides bar rests on staves bridged by cross-staff beams. | [E p.462] |
| Flip (X) | not documented | |
| Reset Position | not documented specifically. | [I] (U-RESETPOS) |
| Copy | Part of a bar or passage copy. | [I] |
| Delete | Hiding is the documented "delete". Delete on the bar itself restores a bar rest. | [E p.257] |
| Inspector | not documented beyond General. | |
| Magnetic Layout | not documented | |
| Color | Allowed. | [I] |

### 1.5 Tuplet (bracket and number)

| Row | Behaviour | Tag |
|---|---|---|
| Create: quick | After entering or selecting the first note, which must have the tuplet's unit length, press Cmd+2 to Cmd+9. The Note Input > Triplets menu does the same. The correct number of rests is created. | [E p.302] [E p.323] |
| Create: dialog | Note Input > Triplet > Other: type a number or ratio (for example 13, 99:64). Format is Number / Ratio / Ratio+note / None. Bracket is Auto Bracket (default) or explicit on/off. Duration is Extend to last note in tuplet (default) or Extend to first note after tuplet. | [E p.324-325] |
| Create: sticky | Opt+Shift+K toggles sticky tuplets; the number shows above the caret. | [E p.305] [E p.324] |
| Create: menu | Right-click on empty paper: `&Create` ▸ `Tu&plet...`. | [E bin] |
| Select | Click the number or bracket. Home > Select > Filters > Tuplets selects all of them. | [E p.328] |
| Move: vertical | Drag the number (or the middle of the bracket if there is no number) up or down, or use the arrows. Do not drag it across the notes; use Flip. | [E p.326] |
| Handles | The two bracket tips. Move either tip to change the angle of bracket and number. | [E p.326] |
| Flip (X) | Moves it to the other side of the notes. | [E p.326] |
| Hide/Show | Cmd+Shift+H, or choose None and no bracket when creating. Hidden tuplets give free-rhythm spacing. | [E p.327-328] |
| Reset Position | Cmd+Shift+P restores the default position, and makes a non-magnetic tuplet magnetic. | [E p.326] [E p.735] |
| Copy | Select the bracket or number and copy it onto another note to turn that note into a tuplet. Passages containing tuplets copy normally. Part of a tuplet cannot be copied (a warning appears). | [E p.325] |
| Delete | Select the number or bracket and press Delete. The notes are deleted too. During input, deleting all the notes leaves the bracket selected; deleting that gives a rest of the tuplet's total length. | [E p.325] [E p.305] |
| Inspector | Notes panel: every number, bracket and duration option from the Triplet dialog. | [E p.328] |
| Magnetic Layout | Magnetic: avoids end notes and articulations, and follows transposition. Edit Lines > tuplet bracket > Horizontal forces level brackets but disables some magnetic behaviour. | [E p.326] [E p.328] |
| Nested | Enter the outermost tuplet first. | [E p.326] |
| Over barline | Not automatic. Use an irregular double-length bar (Opt+B), a mid-bar Normal barline offset with Inspector X, and a bar number change. | [E p.328] |
| Color | Allowed (not excluded). | [I] |

### 1.6 Beam

| Row | Behaviour | Tag |
|---|---|---|
| Create | Automatic from the Beam and Rest Groups of the time signature (Group 8ths as, Group 16ths differently, Group 32nds differently, Total in Bar, Subdivide their secondary beams, Separate tuplets from adjacent notes). Per-note F9 Keypad buttons: break from previous, join to previous and next, end beam, separate, join with primary beam only. F9 8 beams across a barline. Feathered beams: F9 0 is accel., F9 . is rit. The manual also refers to F10 7/8/9 as start/middle/end across breaks; this conflicts with the F9 layout and is recorded as stated. | [E p.454-460] |
| Create: over rests | Notations > Beams > To and From Rests / Over rests. Per rest, use the F9 buttons. | [E p.465-466] |
| Select | Click the beam. | [E p.463] |
| Move: whole beam | Drag the beam or use Up/Down to move both ends; this equals dragging the left end. Cmd+Up/Down moves 0.25 spaces. A beam can be moved between the notes (stems on both sides). | [E p.460] [E p.463] |
| Handles | Left end changes the height of both ends. Right end changes the angle. | [E p.460] [E p.463] |
| Flip (X) | X on any one note of the group reverses the beam. Inspector Notes > Flip fractional beam. | [E p.460] |
| Hide/Show | Select the beam, flag or tail and press Cmd+Shift+H. | [E p.458] |
| Reset Position | Appearance > Reset Notes > Stems and Beam Positions. Reset Position resets angle and stem length. | [E p.460] [E p.735] |
| Reset Design | Unhides beams and flags. Appearance > Reset > Beam Groups restores grouping. | [E p.735] [E p.458] |
| Level beams | Edit Staff Type > "Beams always horizontal". | [E p.460] |
| Cross-staff | Horizontal by default between staves; drag to angle each one. X puts the beam between the staves; do not drag stems. Engraving Rules option "Avoid cross-staff beam corners by placing primary beam on the side of the first note". | [E p.461-465] |
| Stemlets | Notations > Beams > Stemlets. Per rest, F9 key * on Mac. | [E p.466-467] |
| Copy | With the notes. | [I] |
| Delete | Not deletable as an object. Use F9 separate or hide. | [I] |
| Inspector | Notes > Flip fractional beam. | [E p.275] (summary) |
| Magnetic Layout | "Use precise Magnetic Layout bounding boxes" improves avoidance around angled beams. | [E p.465] |
| Color | Not allowed. | [E p.260] |

### 1.7 Stem (and stemlet)

| Row | Behaviour | Tag |
|---|---|---|
| Create | Automatic with the note. | [I] |
| Select | Click the stem end, or Opt+Up/Down from the end note past any tremolo. | [E p.205] [E p.489] |
| Move: length | Drag the stem end, or click it and use Up/Down. Cmd+Up/Down moves 0.25 spaces. It can be dragged back to the notehead (stemless) or past it (wrong side). | [E p.489] |
| Edit numeric | Inspector General Y is the stem length (or stemlet length). | [E p.268] [E p.467] |
| Flip (X) | Reverses direction. | [E p.488] |
| Stemless | Notehead 8 (Opt+Shift+8) is preferred over dragging the stem to zero. | [E p.489] |
| Hide/Show | Hidden with the note. Standalone stem hiding is not documented. | [E p.267] |
| Reset Position | Stemlet: Reset Position. Stems: Appearance > Reset Notes > Stems and Beam Positions. | [E p.467] [E p.460] |
| Engraving Rules | Stems x spaces thick (default 0.1); Minimum length x spaces (default 2.75); Adjust for cross-staff and between-note beams (on); New stem length rule (+0.25 spaces near the middle line, on). | [E p.490] |
| Split-chord stems | Drag the end of each right-hand stem down to meet the left-hand stem. | [E p.464] |
| Copy | With the note. | [I] |
| Delete | not documented | |
| Magnetic Layout | not documented | |
| Color | Not allowed. | [E p.260] |

### 1.8 Tie

| Row | Behaviour | Tag |
|---|---|---|
| Create | Select a note and press Enter on the F7 Keypad. For all notes of a chord, double-click it (or Cmd+Shift+A) first. On a passage, Enter ties all consecutive same-pitch notes across staves; Enter again removes them all. Tie Into (tie before the note) is Enter on the fourth Keypad layout (F10). | [E p.490] [E p.495] [E p.292] |
| Select | Click the tie. Opt+Left/Right reaches the tie's left end, the tie, and its right end. | [E p.205] [E p.491] |
| Move: ends | Drag an end, or Opt+Shift+Left/Right (Cmd for larger steps). The tie stays horizontal and symmetrical. | [E p.491] |
| Move: arch | Drag the middle, or use Up/Down, to make it more or less arched. | [E p.491] |
| Handles | Left end, middle, right end. | [E p.491] |
| Flip (X) | Flips the curve up or down. Reset Position restores the original direction. | [E p.491] |
| Reset Position | Restores direction. | [E p.491] |
| Reset Design | Restores shape and curvature. | [E p.491] |
| Across breaks | Drawn as two segments. Each segment's ends and curvature are independent, but vertical moves apply to both. Clip at end of systems (Ties 1) draws one broken tie. | [E p.491] [E p.494] |
| Inspector | Notes panel: Tie style and Tie-into style (Solid / Dashed / Dotted, in Artist and Ultimate); Tie dash length; dash gap length; dot radius; dot gap length; Tie shoulder % with Def button; Tie middle Y; Tie ends Y / L / R; L.V. (sets length to the Engraving Rules L.V. tie length, then offset with Tie ends RX). | [E p.493] [E p.495] [E p.275] |
| Hide/Show | not documented specifically. | [I] (U-HIDE) |
| Copy | With the notes. | [I] |
| Delete | Toggle Enter again on the note. Delete on a selected tie is not documented. | [E p.495] / [I] |
| Transpose tied | Dragging the first tied note in a chord moves the whole tie chain diatonically. Shift+Page Up/Down does so chromatically. Moving any other tied note moves only that note, and the tie is not broken. | [E p.495] |
| Magnetic Layout | Articulations are moved off upward ties when Magnetic Layout is on. | [E p.479] |
| Color | Not allowed. | [E p.260] |

### 1.9 Slur

| Row | Behaviour | Tag |
|---|---|---|
| Create | S on a note slurs to the next note. S on a passage slurs each phrase and stops before rests. With nothing selected a non-magnetic slur is created, shown red. During input, Shift+S stops the slur. Mouse-created slurs are magnetic only if Default Positions "Create at default horizontal/vertical position" is on for slurs. | [E p.425-432] [E p.755] |
| Select | Click. Opt+Left/Right cycles through the six handles. | [E p.425-432] |
| Extend/contract | Space / Shift+Space re-attaches the right end to the next or previous note. | [E p.425-432] |
| Handles | Six: left end, left curve point, bottom middle, top middle, right curve point, right end. | [E p.425-432] |
| Move: ends | Arrows (Cmd for larger steps) or drag. Moving an end with arrows does not re-attach it; use Space/Shift+Space for that. For cross-staff notes, drag the end to the note. | [E p.425-432] |
| Move: whole | Bottom middle handle moves the whole slur vertically. | [E p.425-432] |
| Edit: shape | Top middle handle: Up/Down changes height and Left/Right changes the curvature angle. Curve points change curvature. Drag a curve handle across the slur to make an S-shape. | [E p.425-432] |
| Flip (X) | Flips it. The default is below when all stems are up, otherwise above. | [E p.425-432] |
| Hide/Show | Cmd+Shift+H. | [I] (U-HIDE) |
| Reset Position | Resets the ends and makes a non-magnetic slur magnetic. | [E p.425-432] [E p.735] |
| Reset Design | Resets shape and un-flips it. With a single handle selected, resets only that handle. | [E p.425-432] |
| Across systems | Two systems: halves are independent. Three or more: only the first segment and "all subsequent together" can be adjusted. | [E p.425-432] [E p.415-423] |
| Copy | Copies keep shape adjustments. | [E p.425-432] |
| Delete | Delete. | [I] |
| Inspector | Lines panel: End X/Y; Slur left curve X (% of length) and Y (spaces); Slur right curve X/Y, each with a reset checkbox; Slur thickness; Avoid collisions under arc (frame and handles turn red). Shortcut available in Preferences > Keyboard Shortcuts > Other ("Avoid collisions under slur arc"). | [E p.425-432] [E p.272-273] |
| Magnetic Layout | Magnetic by default. Freeze Positions keeps the shape and stops Magnetic Layout from moving it. | [E p.425-432] |
| Styles | Dashed and dotted slurs. | [E p.425-432] |
| Engraving Rules | Slurs page: Minimum gap around slurs; Move ends if slur exceeds n spaces high (slider Move middle); Make ends level when shorter than n spaces; Outline width; Middle thickness; Shoulder short/long %; Height scale %; Limit height for long slurs / Maximum height; Clip at end of systems; Position slurs on mixed stem notes above; offsets from note centre, notehead, tie, stem, stem for 8ths; Minimum distance from staff line; Avoiding articulation; Adjust shape to avoid collisions under arc. | [E p.425-432] |
| Color | Allowed. | [I] |

### 1.10 Hairpin

| Row | Behaviour | Tag |
|---|---|---|
| Create | H gives crescendo, Shift+H diminuendo. On a passage, H starts hairpins and Shift+H completes them. Shift+L stops the hairpin during input. The Lines gallery also has dashed, dotted, from-silence and to-silence types, and exponential symbols. | [E p.423-425] |
| Extend/contract | Space / Shift+Space. | [E p.423-425] |
| Handles | Left end, right end. Opt+Left/Right moves between them. | [E p.423-425] |
| Move | Left/Right nudges each end; Cmd gives larger steps. Dragging an end up or down angles the hairpin (not recommended). | [E p.423-425] |
| Interaction with dynamics | A dynamic at either end shortens the hairpin automatically. Dragging a dynamic into the middle breaks the hairpin. | [E p.423-425] |
| Over two systems | The two manual sections disagree. The Hairpins topic says the two halves are vertically independent. The general Lines topic says the second half of a horizontal line moves vertically on its own, "not for hairpins". Recorded as a conflict. | [E p.423-425] vs [E p.415-423] |
| Default position | Below instrumental staves, above vocal staves (Default Positions "Different default position on vocal staves"). | [E p.754] |
| Flip (X) | not documented | |
| Hide/Show | Cmd+Shift+H. A hidden hairpin still plays back. | [E p.267] |
| Reset Position | Line ends snap to notes. | [E p.735] |
| Copy | Opt-click, R. | [I] |
| Delete | Delete. | [I] |
| Inspector | Lines: End X/Y; Closed / Open checkbox; continuation Small / Large aperture. Playback: Hairpin (Auto). | [E p.272-273] (summary) |
| Engraving Rules | Small aperture; Large aperture if wider than n; Large aperture; Continuation small aperture; Continuation large aperture. | [E p.423-425] |
| Magnetic Layout | Grouped with dynamics along a system. "Use precise Magnetic Layout bounding boxes" for angled shapes. | [E p.718] [E p.465] |
| Color | Allowed. | [I] |

### 1.11 Noteheads (summary; full detail in NOTE_ANATOMY_EDITING.md)

| Row | Behaviour | Tag |
|---|---|---|
| Create/change | Notations > Noteheads > Type gallery; the top part of the button reapplies the last type. Opt+Shift+number on the main keyboard; type two digits quickly for higher numbers. Shift+= / Shift+- cycle through types. Can be chosen before input. Inspector Notes has a notehead menu. | [E p.443-446] |
| Types | 0 normal; 1 cross; 2 diamond; 3 slash without stem; 4 slash with stem; 5 diamond (drum set half note); 6 black diamond; 7 headless; 8 stemless; 9 silent; 10 cue-size; 11/12 slashed (rim-shot); 13 arrow down; 14 arrow up; 16-23 shape notes; 24 alternative cross; 25 Kodaly stick; 26 marching unison; 27/28 alternative slashes; 29 bold cross; 30 "ping". | [E p.443-446] |
| Cue-size / parentheses | F8 Enter for a cue-size note or chord; F8 parentheses button. | [E p.443-446] [E p.315] |
| Note names | Notations > Noteheads > Add Note Names, with an option to include accidentals. | [E p.443-446] |
| Edit Noteheads | Name, Plays, Accidental, Transposes, Ledger lines, Stem, Change Symbol, Shorten stem by, Move notehead x spaces right/left/up/down. | [E p.443-446] |
| Color | Notehead only. | [E p.259] |

### 1.12 Articulations

| Row | Behaviour | Tag |
|---|---|---|
| Create | Choose one or more from the F7 (first) or F10 (fourth) Keypad layout, before or after entering the note. On a chord, any notehead may be selected. Extra shortcuts can be assigned (Keypad shortcuts). | [E p.478-480] |
| Types | Includes staccatissimo, marcato, short pause, long pause, up-bow, down-bow, harmonic, closed (+). 16 built-in types (Engraving Rules), plus 3 custom slots on F10. | [E p.478] [E p.481] [E p.480] |
| Select | Click the articulation without the note, or Opt+Up/Down past the stem handle. | [E p.479] [E p.205] |
| Move | Vertical only: Up/Down or drag; Cmd+Up/Down for larger steps. Moving the articulation nearest the note moves the whole stack; move the furthest one to widen a gap. | [E p.479] |
| Flip (X) | Flips every articulation on the note, except "always above" types. | [E p.479] |
| Hide/Show | not documented specifically. | [I] (U-HIDE) |
| Reset Position | On the note, resets all its articulations; on one articulation, resets only that one. | [E p.479] |
| Copy | Copied with the note (Opt-click, R). Plug-in Copy Articulations and Slurs copies patterns without notes. | [E p.480] |
| Delete | Choose the same Keypad button again; or select only the articulation and press Delete; or F10 0 removes all. | [E p.479] |
| On rests | Only the three fermatas. A fermata on a barline needs a System-attached symbol. | [E p.480] |
| Inspector | not documented beyond General. | |
| Magnetic Layout | Placed by convention around slurs and tuplets (the "...inside start or end slur", "...inside middle of slur" and "...inside tuplet" rules), and moved off ties when Magnetic Layout is on. | [E p.479] [E p.481] |
| Engraving Rules | Five rows per type: Always above / Allowed in staff / ...inside start or end slur / ...inside middle of slur / ...inside tuplet. Stem position: Center staccatos on stem (with "at same end" and "at opposite end") / Half-center staccatos / Center all on stem / Center all on notehead. Distances: n spaces from notehead / stem / between / above staff; Fermatas on bar rests. Plus: New articulation positioning rule; Allow extra space for accents, marcatos, wedges and staccatissimos in staff; Allow "always above" articulations to be flipped below; Allow articulations below the middle of a tuplet bracket to be split. Staff Type option: Always position articulations above the staff. | [E p.481-483] |
| Color | Not allowed. | [E p.260] |

### 1.13 Grace notes

| Row | Behaviour | Tag |
|---|---|---|
| Create: during input | F8 grace-note button (acciaccatura or appoggiatura), then enter notes. Turn the button off to stop. | [E p.483-484] |
| Create: afterwards | Press Esc, choose a value (F7) and grace type (F8). The pointer is loaded in the voice colour; click. The default value is an eighth. Then A-G or MIDI add more; 1-9 / Shift+1-9 make chords. | [E p.484] |
| Attachment | Always attached to the following note in the bar. | [E p.483] |
| Edit | Same as normal notes: drag, copy, delete, accidentals, articulations, beaming, value, notehead. | [E p.484] |
| Move: end of bar | Inspector General X only. Using the mouse or arrows can re-attach it to another note. | [E p.484] |
| Size | 60% of normal; cue notes are 75%. Engraving Rules Notes and Tremolos. | [E p.484] |
| Spacing | Note Spacing Rule: Space around grace notes; Extra space after last grace note. | [E p.484] |
| Flip (X) | As for a note. | [I] |
| Color | As for a note. | [I] |

### 1.14 Cue notes

| Row | Behaviour | Tag |
|---|---|---|
| Create: paste | Copy the source, select the bar rest or rest on the target staff or staves, then Home > Clipboard > Paste > Paste as Cue (Cmd+Opt+Shift+V). | [E p.210] |
| Create: manual | F8 cue-size button. Inspector General Cue-sized. Rests, bar rests, text, lines and symbols can also be cue-size. | [E p.210] [E p.268] |
| Paste as Cue does | Makes notes cue-size; hidden in the score and shown in parts; adds a clef or octave line for range (preference); writes the instrument name (Instrument name (cues) style); adds instrument changes if staff types differ; turns off Play on pass; adds bar rests in an unused voice. | [E p.210] |
| Preferences | Paste as Cue page: Change clef if necessary / octave line / Neither. Copy into Cue: Slurs, Articulations, Dynamics, Lyrics, Technique text. | [E p.212] |
| Plug-ins | Suggest Cue Locations; Check Cues. | [E p.211-212] |
| Edit, move, flip, copy, delete | As for notes. | [I] |

### 1.15 Tremolo

| Row | Behaviour | Tag |
|---|---|---|
| Create: one-note | F9 keys 1-5 give 1-5 strokes, before or after entering the note. | [E p.495] |
| Create: two-note | On the first note choose strokes (F9 1-5), then the two-note button (Enter on F9). Note values are doubled automatically. Works across staves (cross the note) and barlines. | [E p.496] |
| Create: buzz roll | F9 6. | [E p.497] |
| Select | Opt+Up/Down from the end note reaches the tremolo. | [E p.205] |
| Move: angle | Drag the stems at either side. Between whole notes, drag the tremolo line (same as dragging the first stem). | [E p.496] |
| Delete | Choose the same Keypad button again. | [E p.496] |
| Engraving Rules | Notes and Tremolos: three two-note appearance options (Between stems / Touching stems / Outer tremolo touching stems); Double note values for whole notes and longer durations. | [E p.496-497] |
| Flip, Hide, Copy | not documented | |
| Color | Not allowed. | [E p.260] |

### 1.16 Arpeggio (Keypad)

| Row | Behaviour | Tag |
|---|---|---|
| Create | Select a note or chord, then F11. Mac keys: = for plain, / for an up arrowhead, * for a down arrowhead. | [E p.477] |
| Length | Automatic; it follows chord changes. Adjust by dragging either end, or select an end and use Up/Down. | [E p.477] |
| Move: horizontal | Opt+Shift+Left/Right. | [E p.477] |
| Select | Opt+Left/Right from the note (it is first in the order). | [E p.205] |
| Reset Position | Restores the default length. | [E p.477] |
| Spacing | Note Spacing Rule minimum space before arpeggios. | [E p.478] |
| Design | Edit Lines (wiggle thickness). | [E p.478] |
| Playback | Dictionary Staff Lines: Arpeggio / Arpeggio Down / Arpeggio Up. | [E p.478] |
| Flip, Hide, Delete, Copy | not documented. Delete is inferred to work. | [I] |
| Color | Allowed (it is a line). | [I] |

### 1.17 Fingering (text)

| Row | Behaviour | Tag |
|---|---|---|
| Create | Text > Styles > Style > Techniques > Fingering, with a note selected. Return stacks another number. Space moves to the next note. Guitar fingering (p i m a) and Percussion stickings work the same way with Space. | [E p.510] |
| Placement | Centred over the note. Right hand above, left hand below. Follows pitch rather than a straight row. | [E p.510] |
| Plug-ins | Add Fingering to Notes (keypad 0-9; numeric + skips, - goes back, * opens Options, C closes); Add Brass Fingering; Add String Fingering; Reposition Text. | [E p.580-581] [E p.579] [E p.585] |
| Edit, move, copy, hide, delete, colour | As for staff text (3.1). | [I] |
| Frame | Too small for frame handles; a Fixed frame is set only in Inspector Text. | [E p.519] |

### 1.18 Jazz articulations (plop, scoop, doit, fall)

| Row | Behaviour | Tag |
|---|---|---|
| Create | F11: 5 plop, 7 scoop, 9 doit, 8 fall. On a chord they go on all notes. | [E p.485] |
| Select | Opt+Left/Right from the note. | [E p.485] |
| Move | Horizontal only: Opt+Shift+Left/Right. | [E p.485] |
| Engraving Rules | Jazz Articulations page: horizontal and vertical offsets for line and space notes. | [E p.486] |
| Related | Shake: Vibrato line. Flip/turn: J (bend line). Bend/smear: More ornaments symbol. Long fall: wavy gliss line. | [E p.485-486] |

### 1.19 Repeat bar (1, 2, 4-bar)

| Row | Behaviour | Tag |
|---|---|---|
| Create | F11 then 1, 2 or 4 at the caret, deleting same-voice notes. On a passage this fills the selection. The manual text says "Press F12 to choose the fifth Keypad layout" but elsewhere uses F11; this inconsistency is recorded as stated. | [E p.487] |
| Copy | Like any object; R repeats. | [E p.487] |
| Delete | Select the bar and press Delete (gives a bar rest), or enter a note in the same voice. | [E p.487] |
| Layout | No system or page break can fall inside a 2-bar or 4-bar repeat. | [E p.488] |
| Numbering | Bar Rests page: Number repeat bars every n bars (1/2/4/8); Number 2-bar / 4-bar repeat bars; Count repeat structures; Show bar numbers in parentheses; restart at Double barlines / Rehearsal marks. Repeat bar numbers text style. | [E p.487-488] |

---
## 2. Lines

### 2.0 Any line (rows inherited by 2.1-2.12 unless overridden)

| Row | Behaviour | Tag |
|---|---|---|
| Create | Notations > Lines > Line gallery (L). Categories: Used, Common, then category groups, then User-defined. With a note or passage selected the line is placed automatically; a staff line on a multi-staff passage goes from the first to the last note of each staff. With nothing selected (Esc) the pointer is loaded; click, or click-drag. Right-click `&Create` ▸ `&Line...`. | [E p.415-423] [E bin] |
| Kinds | Staff lines attach to one staff. System lines attach to the system and appear at System Object Positions. | [E p.415-423] |
| Select | Click. Opt+Left/Right steps through left end, midpoint, right end and the whole line. Cmd+Shift+A extends the selection to similar lines. | [E p.415-423] [E p.205] |
| Extend/retract | Space / Shift+Space moves the right end to the next or previous note (not for system lines). During input, Shift+L stops lines. | [E p.415-423] |
| Handles | Left end and right end; a selected end shows a small blue box. Some lines have a midpoint (bends, gliss). | [E p.415-423] [E p.314] |
| Move: end | Drag the end, or arrows (Cmd for larger steps). | [E p.415-423] |
| Move: whole | Drag the line body or use the arrows. Drag modifiers U-SHIFTDRAG, U-OPTDRAG and U-CMDDRAG apply. | [E p.204] / [I] |
| Over two systems | Created once and extended. The second half of a horizontal line can be moved vertically on its own. 8va lines get a cautionary "(8)". | [E p.415-423] |
| Over three or more systems | Only the first segment and "all subsequent segments together" can be adjusted. | [E p.415-423] |
| Flip (X) | not documented for general lines. Documented for bends on notation staves. | [E p.314] |
| Hide/Show | Cmd+Shift+H. Hidden lines (for example rit., hairpins) still play back. | [E p.415-423] [E p.267] |
| Reset Position | Ends snap to notes and to the default vertical position. | [E p.415-423] [E p.735] |
| Reset Design | Resets the shape after a midpoint move (bends). | [E p.314] |
| Copy | Opt-click, Opt+Shift-click, R, Cmd+C/Cmd+V. | [E p.209] / [I] |
| Delete | Delete. System lines follow U-SYSOBJ (the top copy deletes all copies). | [E p.756] / [I] |
| Inspector | Lines panel: End X / End Y. General: X, Y (distance above default, in spaces). | [E p.268-273] |
| Default Positions | Creating Lines: "Horizontal position of right hand end" (spaces). | [E p.754] |
| Edit Lines dialog | Notations > Lines dialog launcher. Line: Style, Dash, Gap, Horizontal, Smooth on screen, Right of symbols/text. Start: None / Text / Symbol, spaces right, spaces up, Cap (hook offset or arrowhead). Continuation: Symbol, spaces right/up, Text (content, style, Centered Text, Draw on First System Only). End: same options as Start. | [E p.432-434] |
| Engraving Rules | Lines page: right-hand end position; left-hand continuation aligned with the start of the key signature (default off); arpeggio length and position. | [E p.415-423] [E p.477] |
| Magnetic Layout | Lines are magnetic. Pedal lines and 1st/2nd endings are grouped along the system. | [E p.718] |
| Color | Allowed. | [I] (U-NOCOLOR) |

### 2.1 Glissando / portamento / slide line

| Row | Behaviour | Tag |
|---|---|---|
| Create | Select a note, press L, choose the gliss line; it becomes magnetic to the next note. With nothing selected it is non-magnetic. | [E p.415-423] |
| Edit | Inspector Lines: gliss text Auto / On / Off; end positions; style (glissando, wavy gliss., portamento, slide). Playback panel: Gliss. | [E p.415-423] [E p.270-273] |
| Reset Position | Makes it magnetic and re-snaps the ends. | [I] (U-RESETPOS) |
| Other rows | As 2.0. | [I] |

### 2.2 Trill line

| Row | Behaviour | Tag |
|---|---|---|
| Create | L, choose trill. | [E p.415-423] |
| Handles | Drag the right handle fully left to remove the wiggly line and leave only "tr". | [E p.415-423] |
| Inspector | Playback > Trill: Diatonic; Half steps; Speed; Start on upper note; Play straight. | [E p.270-271] |
| Other rows | As 2.0. | [I] |

### 2.3 Octave lines (8va, 15ma, 8vb, 15mb)

| Row | Behaviour | Tag |
|---|---|---|
| Create | L, Common or Octaves category. | [E p.415-423] |
| Over systems | Cautionary "(8)" on the continuation. | [E p.415-423] |
| Playback | The line transposes playback (implied by its use in Paste as Cue). | [E p.212] / [I] |
| Other rows | As 2.0. | [I] |

### 2.4 Pedal lines

| Row | Behaviour | Tag |
|---|---|---|
| Create | L, Keyboard category. Forms: line with notch (re-pedal), and the Ped / asterisk forms. | [E p.415-423] |
| Magnetic Layout | Grouped along the system. | [E p.718] |
| Other rows | As 2.0. | [I] |

### 2.5 Repeat endings (1st / 2nd-time bars)

| Row | Behaviour | Tag |
|---|---|---|
| Create | L, Repeat category (system lines). | [E p.415-423] |
| Duplicates | Copies down the system at System Object Positions; each lower copy can be deleted on its own. | [E p.415-423] [E p.756] |
| Extend | Space / Shift+Space is not available for system lines; drag the end instead. | [E p.415-423] / [I] |
| Inspector | Playback: Play on pass; Last time ending. | [E p.270] (summary) |
| Magnetic Layout | Grouped along the system (1st/2nd endings). | [E p.718] |
| Ties into 2nd ending | Use laissez-vibrer symbols or a non-magnetic slur. Neither plays back. | [E p.493] |
| Other rows | As 2.0. | [I] |

### 2.6 Rit. / accel. lines

| Row | Behaviour | Tag |
|---|---|---|
| Create | L, Tempo-related category (system lines); click-drag. | [E p.415-423] |
| Move | Can be dragged down between keyboard staves. | [E p.415-423] |
| Inspector | Playback: Rit./Accel. | [E p.270] (summary) |
| Note | Use these lines rather than typed rit./accel. text, because the lines play back. | [E p.508] |
| Other rows | As 2.0 and U-SYSOBJ. | [I] |

### 2.7 Guitar lines (bend, slide, w/bar, P.M., string indicators, vibrato, rake)

| Row | Behaviour | Tag |
|---|---|---|
| Create: bend | Select the first note and press J; it snaps to the next note. With the mouse: Esc, then L > Guitar > bend line, then click. | [E p.314] |
| Bend: extend | Space / Shift+Space. Shift+Space back onto the same note gives a slight or quarter-tone bend. | [E p.314] |
| Bend: handles (notation) | Opt+Left/Right moves through left end, middle and right end. Arrows move the selected point; Cmd gives larger steps. | [E p.314] |
| Bend: handles (tab) | Opt+Left/Right moves between the left end and the arrowhead or number. | [E p.314] |
| Bend: flip | X, on notation staves only. | [E p.314] |
| Bend: reset | Reset Position resets the ends; Reset Design resets the shape. | [E p.314] |
| Bend: interval | Notation: change the second note's pitch. Tab: show hidden objects and edit the hidden second note. | [E p.314] |
| Bend: across breaks | Each half is adjustable on its own. | [E p.314] |
| Create: slide | Select the first note, then F8 "." (slide button), or press it before entering the second note. Add a slur for a legato slide. | [E p.317] |
| Slide: move | Select either end and move the handle with the mouse or arrows. Magnetic. | [E p.317] |
| Inspector | Lines: Slide ends; Slide style. | [E p.272-273] (summary) |
| Other guitar lines | w/bar; P.M.; Vibrato; Wide vibrato; Rake; string indicator lines; all from L > Guitar. | [E p.317-319] [E p.415-423] |
| Other rows | As 2.0. | [I] |

### 2.8 Bracket lines (Brackets category)

| Row | Behaviour | Tag |
|---|---|---|
| Create | L, Brackets category; click-drag upwards. | [E p.415-423] |
| Variant | A hookless bracket is made with Edit Lines, Cap = None. It is not repeated automatically on each system. | [E p.472] |
| Other rows | As 2.0. | [I] |

### 2.9 Arrows (Arrows category)

| Row | Behaviour | Tag |
|---|---|---|
| Create | L, Arrows category. It includes a thick system arrow used for accel. | [E p.415-423] |
| Other rows | As 2.0. | [I] |

### 2.10 Arpeggio lines (Lines gallery)

| Row | Behaviour | Tag |
|---|---|---|
| Create | L, Arpeggios category. The manual recommends the F11 Keypad arpeggio (1.16) instead. | [E p.415-423] |
| Other rows | As 2.0. | [I] |

### 2.11 Viennese lines (Hauptstimme, Nebenstimme)

| Row | Behaviour | Tag |
|---|---|---|
| Create | L, Viennese category. | [E p.415-423] |
| Other rows | As 2.0. | [I] |

### 2.12 Box and other plain lines (Lines category)

| Row | Behaviour | Tag |
|---|---|---|
| Create: box | Esc, choose the box line, click one corner and drag to the opposite corner. The box expands with note spacing. | [E p.415-423] |
| Other | Dashed cresc. line; beam line; horizontal line (used by the Add Continuous Control Changes plug-in); dashed line for split syllables. | [E p.415-423] [E p.676] [E p.501] |
| Other rows | As 2.0. | [I] |

---
## 3. Text

### 3.0 Any text object (rows inherited by 3.1-3.14 unless overridden)

| Row | Behaviour | Tag |
|---|---|---|
| Create: shortcuts | Expression Cmd+E; Technique Cmd+T; Lyrics line 1 Cmd+L; Lyrics line 2 Cmd+Opt+L; Tempo Cmd+Opt+T. Every other style comes from the Text > Styles > Style gallery, which has a category filter; the first category is Common. | [E p.498] [E p.507] |
| Create: placement | With an object selected, text is created there. With nothing selected the pointer is loaded; click. | [E p.498] |
| Create: multi-staff | Select a passage across several staves, then the style, or Cmd+Ctrl+E (Expression) / Cmd+Ctrl+T (Technique). A caret appears at the first note of each staff and the typed text goes to all of them. Not available for system text or lyrics. | [E p.504] |
| Create: copy caret | Double-click existing text to get the caret, then Opt-click elsewhere to start new text in the same style. | [E p.498] |
| Create: menu | Right-click empty paper: `&Create` ▸ `Te&xt` ▸ EXPRESSION, TECHNIQUE, `L&yrics` ▸ (LYRICS, LYRICS_VERSE_2, From Text File...), `&Other Staff Text` ▸ list, TITLE, SUBTITLE, COMPOSER, LYRICIST, DEDICATION, TEMPO, METRONOME_MARK, `Ot&her System Text` ▸ (COPYRIGHT LINE, HEADER #1, HEADER #2, FOOTER #1, FOOTER #2), `&Blank Page Text`, `Special &Text` ▸ (Bar numbers, Chord symbol, Chord diagram fret, Instrument name at top left, Instrument names, Multirests, Page numbers, Rehearsal Marks, Time signatures, Time signatures (huge), Time signatures (large), Tab (letters), Tab (numbers), Tuplets). | [E bin] |
| Create: fixed frame | Esc, choose the style, click-drag a rectangle, and type something before leaving or the frame disappears. The Creating With Mouse default-position options can override where you clicked. | [E p.519] |
| Kinds | Staff text (one staff), system text (all staves and all parts), blank page text (blank pages only). Staff text cannot be changed into system text or the reverse, and lyrics cannot be changed into non-lyrics or the reverse. | [E p.505] [E p.500] |
| Select | Click. Cmd+Shift+A selects every text item of that style along the staff, to move, copy or align them. | [E p.500] |
| Edit: enter | Double-click, Return (main keyboard), or F2. Esc stops editing. With several same-style objects selected, Return or F2 edits them all at once. | [E p.499] [E p.504] |
| Edit: keys | Cmd+A selects all text in the object. Return gives a new paragraph; Shift+Return a line break. Cmd+B / Cmd+I / Cmd+U toggle bold / italic / underline. Cmd+Opt+Space resets the style's font. Cmd+numeric keypad key types the F7 Keypad accidental (for example Cmd+8 sharp, Cmd+9 flat; Num Lock on). Opt+Space and Opt+- give a non-breaking space and hyphen. | [E p.499] [E p.476] [E p.536] |
| Edit: word menu | Right-click while editing gives the style's word menu (dynamics, tempo words, accidentals, ©, wildcards). Edit the menus in Preferences > Word Menus: Menu name; New / Apply / Delete; Words Text box; Move Up / Move Down; Shortcut; Use music text font; Menu font size. | [E p.498] [E p.502-503] |
| Edit: format | Text > Format: Paragraph (style) menu; Character (character style) menu; Font; Style; Size; alignment buttons (Align Left / Center Text / Align Right / Justify Text, used inside fixed frames). Dialog launcher: Edit All Fonts. | [E p.499] [E p.520] |
| Move | Drag, or arrows (Cmd for larger steps); step sizes are the text-specific global values. Appearance > Align > Row (Cmd+Shift+R) / Column (Cmd+Shift+C). Between staves, the staff it attaches to is guessed from the style's default vertical position; check the arrow and use U-REATTACH. | [E p.500] [E p.501] [E p.754] |
| Handles | Text frame: dashed frame with corner and mid-side handles when the object is wide enough. Drag a handle, or Opt+arrows to choose a handle and then arrows (Cmd for larger steps) to resize. A fixed frame is drawn solid. Overflowing text shows a red cross at the bottom right. | [E p.519] |
| Flip (X) | not documented for text. | |
| Hide/Show | Cmd+Shift+H. Any text after a tilde (~) is always hidden; used for MIDI messages. | [E p.501] |
| Reset Position | Default position. Also turns a fixed frame back into an auto-width frame. | [E p.501] [E p.520] |
| Reset Design | Default font, size and formatting from Edit Text Styles. | [E p.501] |
| Copy | Opt-click; Opt+Shift-click puts the copy at the style's default vertical position. Cmd+C / Cmd+V within or between scores. Copying to another app pastes plain text, separated by spaces (lyrics joined with hyphens). Text from another app: create a caret, then Cmd+V. | [E p.498-500] |
| Delete | Delete. System text follows U-SYSOBJ. | [E p.508] |
| Inspector | Text panel: Character styles; Vertical align; Alignment Left / Center / Right / Justified; Line spacing %; Angle; Tracking; Text scale X / Y; Superscript / Subscript; Text frame Fixed / Auto; Width / Height; Erase background plus colour swatch. General: X, Y (distance above default, spaces), Show/Hide. Changes made while typing lyrics carry forward to later syllables. | [E p.268-275] [E p.520-522] [E p.538] |
| Text styles | Edit Text Styles (Cmd+Opt+Shift+T, or Text > Styles dialog launcher). Tabs: Font (Font, Underline, Size relative/absolute, Keep absolute, Line spacing, Gap after paragraph, Tracking, Horizontal scale, Vertical scale, Angle, Text color, Transpose chord/note names, Interpret during playback, Word menu); Border (Circled, Boxed, Erase background, Background color, Size, Default Frame Size Width/Height); Indents (First line, Subsequent); Horizontal Posn (Align to note Left/Centered/Right; Align to page Left/Centre/Right/Inside/Outside edge; At left of page, align to 'No names' staff margin; Snap to margin; Relative to first page margins only; Specify horizontal text alignment Left/Centered/Right/Justified); Vertical Posn (Snap to top or bottom of page, mm, score and parts; Relative to first page margins only; Multiple system object positions Top staff / 2nd / 3rd / 4th / Bottom staff); Repeat (system text only). Styles are hierarchical (Based on). Predefined and in-use styles cannot be deleted. | [E p.522-527] |
| Default Positions | Per style: Horizontal position relative to note; Vertical position relative to staff (score and parts); Different default position on vocal staves; Create at default horizontal/vertical position (mouse); Above/Below top/middle/bottom of staff; Lyric-style input (Space / Hyphen moves to next note; Space moves to next beat). The system text vertical default is retroactive; staff text only affects new objects. | [E p.753-755] |
| Magnetic Layout | Text is magnetic; dynamics and tempo are grouped (U-MLGROUP). | [E p.718] |
| Color | Allowed, with a default per style (Text color). | [E p.259] [E p.525] |

### 3.1 Expression text and dynamics

| Row | Behaviour | Tag |
|---|---|---|
| Create | Cmd+E. Dynamic letters (Music text style): hold Cmd and type the letters, for example Cmd+M then F gives mf. z needs Cmd+Opt+Shift+Z. Or use the word menu. | [E p.507] |
| Placement | Below instrumental staves and above vocal staves with lyrics. In two voices: above for voice 1, below for voice 2. For both hands of a keyboard: between the staves. The left edge sits just left of the note. | [E p.507] |
| Multi-staff | Cmd+C, then Cmd+V on a passage (multicopy); or Opt-click, with Opt+Shift-click for the default vertical position. To align: select the bar, Home > Select > Filters > Dynamics (Opt+Shift+D), then Appearance > Align > Column (Cmd+Shift+C). | [E p.507] |
| Playback | Most dynamics play back. cresc. and dim. do not; use hidden hairpins instead. | [E p.507] |
| Hairpin link | A dynamic at a hairpin end shortens the hairpin; dragging it into the middle splits the hairpin. | [E p.423-425] |
| Magnetic Layout | Dynamics are grouped along the system and vertically on adjacent staves. | [E p.718-719] |
| Other rows | As 3.0. | [I] |

### 3.2 Technique text

| Row | Behaviour | Tag |
|---|---|---|
| Create | Cmd+T. Upright, above the staff. The word menu includes accidentals. | [E p.507] |
| Other rows | As 3.0. | [I] |

### 3.3 Tempo text

| Row | Behaviour | Tag |
|---|---|---|
| Create | Cmd+Opt+T, or Text > Styles > Common > Tempo. The word menu supplies tempo terms. | [E p.508] |
| System behaviour | In large scores it is duplicated lower down (above keyboard or strings). Editing any copy edits all of them. Each copy can be dragged vertically on its own, and Magnetic Layout moves copies too. | [E p.508] |
| Delete | Deleting the top copy deletes all copies. A lower copy is deleted on its own; restore it with Reset Design on the top copy. | [E p.508] |
| Playback | Known words play. A tempo and Tempo primo revert. Tempo I and Tempo II need a metronome mark. | [E p.508] |
| Select | Home > Select > Advanced > Text > Tempo. | [E p.509] |
| Other rows | As 3.0. | [I] |

### 3.4 Metronome mark

| Row | Behaviour | Tag |
|---|---|---|
| Create | Text > Styles > Common > Metronome mark, with an object selected (usually the first note of the bar). Note symbols come from the word menu or Cmd+numeric keypad. Put spaces around "=". | [E p.508] |
| Combined with tempo | Recommended: type it inside the Tempo object, in a regular weight and smaller size, so the two cannot collide. | [E p.508] |
| Select | Advanced filter Text > Metronome Mark only finds objects in that style. | [E p.509] |
| Plug-in | Set Metronome Mark (tap the tempo). | [E p.508] |
| Other rows | As 3.0 and U-SYSOBJ. | [I] |

### 3.5 Metric modulation

| Row | Behaviour | Tag |
|---|---|---|
| Create | Text > Styles > Common > Metric modulation. The word menu has the common forms and swing marks, with and without parentheses. Font: Opus Metronome. | [E p.509] |
| Other rows | As 3.0. | [I] |

### 3.6 Repeat text (D.C. / D.S. / To Coda)

| Row | Behaviour | Tag |
|---|---|---|
| Create | Repeat (D.C./D.S./To Coda) style; right-aligned system text, usually at the end of a bar. The wording must follow the manual's form for playback. | [E p.509] |
| Other rows | As 3.0 and U-SYSOBJ. | [I] |

### 3.7 Title, Subtitle, Composer, Lyricist, Dedication

| Row | Behaviour | Tag |
|---|---|---|
| Create | From the Common or Catalog Information category, or right-click `&Create` ▸ `Te&xt` ▸ TITLE / SUBTITLE / COMPOSER / LYRICIST / DEDICATION. Can be placed above any system, ideally after a system or page break. | [E p.509] [E bin] |
| Move | Aligned to the page (left, centre or right), so it can be dragged up or down only, not left or right. The Snap to margin option enforces this. | [E p.509] [E p.526] |
| Fixed position | Vertical Posn: fixed mm from the top margin. | [E p.510] |
| Attachment | Page-aligned text attaches to the first bar of the system. | [E p.526] |
| Other rows | As 3.0. | [I] |

### 3.8 Copyright

| Row | Behaviour | Tag |
|---|---|---|
| Create | Create it on the first bar. It sits centred at the bottom of the page and appears in all parts. © is in the word menu. | [E p.511] |
| Attachment | Attached to the first bar, so it stays on page 1 and does not break multirests. | [E p.511] |
| Other rows | As 3.0. | [I] |

### 3.9 Plain text and Boxed text

| Row | Behaviour | Tag |
|---|---|---|
| Create | Styles gallery. Plain text is the parent font style for most others. Boxed text is for important instructions. | [E p.510] |
| Other rows | As 3.0. | [I] |

### 3.10 Headers, footers, footnote

| Row | Behaviour | Tag |
|---|---|---|
| Create | Headers and Footers category: Header; Header (after first page) (hidden on page 1); Footer (outside edge); Footer (inside edge); Footnote. Create it on page 1 (or 2); it appears on that page and every later page, not earlier ones. | [E p.511] |
| Edit | Editing it on any page changes it on every page. Wildcards such as `\$PageNum\` and `\$Title\` work here. | [E p.511] [E p.578] |
| Footnote | Select a note first. The caret appears at the page foot. It stays on the page of that bar and appears only in that staff's part. | [E p.511] |
| Repeat tab | Repeats text on multiple pages, with different left and right pages. | [E p.527] |
| Other rows | As 3.0. | [I] |

### 3.11 Blank page text

| Row | Behaviour | Tag |
|---|---|---|
| Create | Title and Blank Pages category styles only: Title, Subtitle, Composer, Dedication, Plain text (on blank page). Right-click `&Create` ▸ `Te&xt` ▸ `&Blank Page Text`. Blank pages come from special page breaks or Create > Title Page... | [E p.505-506] [E p.511] [E bin] |
| Attachment | Align to page only. | [E p.526] |
| Delete | Deleting blank pages or a title page (the layout mark) deletes their text and graphics. | [E p.709] |
| Other rows | As 3.0. | [I] |

### 3.12 Figured bass

| Row | Behaviour | Tag |
|---|---|---|
| Create | Select the first bass note, then Text > Styles > Harmony > Figured bass. Font: Opus Figured Bass. | [E p.512] |
| Keys | Digits type numbers. W to O give a number plus natural; S to K give a number plus sharp; X to M give a number plus flat; with Shift the accidental goes on the left. Return starts a new line in the column. Cmd plus a main-keyboard digit gives a slashed number, except slash 7, which is Shift+7. Space moves to the next note or beat. Word menu for the rest. | [E p.512] |
| Magnetic Layout | Grouped along the system. | [E p.718] |
| Other rows | As 3.0. | [I] |

### 3.13 Roman numerals

| Row | Behaviour | Tag |
|---|---|---|
| Create | Text > Styles > Harmony > Roman numerals. | [E p.512] |
| Keys | Type the letters for the root. Superscript accidental: X sharp / Y flat / Z natural. Subscript accidental: Shift+X / Shift+Y / Shift+Z. Then a Shift key combination (character unclear in the text extraction) to advance. Digit for a superscript number; Shift+digit for a subscript number. M to U give slashed superscripts (M=1, N=2, ...), with Shift for subscripts. Space moves to the next note or beat. | [E p.513] |
| Magnetic Layout | Grouped. | [E p.718] |
| Other rows | As 3.0. | [I] |

### 3.14 Function symbols

| Row | Behaviour | Tag |
|---|---|---|
| Create | Text > Styles > Harmony > Function symbols. | [E p.513] |
| Keys | Space moves to the next note or beat. U / I give square brackets; Shift+U / Shift+I give parentheses. For a subscript number below the symbol, type Opt+1-9 first. Main symbols are on d D t T s S g G. Baseline and superscript forms are on a and A. Other glyphs are on Shift+F, Opt+F and Opt+D. Superscripts: 1-9, v, and comma / period for < and >. Super-superscripts: Shift+1-9, V, < and >. Type the upper row first. | [E p.513-514] |
| Magnetic Layout | Grouped. | [E p.718] |
| Other rows | As 3.0. | [I] |

### 3.15 Special text styles and wildcards

| Row | Behaviour | Tag |
|---|---|---|
| Special styles | The Special categories of the Style gallery create look-alike objects: Rehearsal mark (for example "START"; boxed, duplicated, in all parts); Time signatures (for example 5/6 on every staff); Page numbers; Tab letters/numbers; Tuplets (for example "3 in 2"). | [E p.501-502] |
| Wildcards | Written as `\$Name\` and case-insensitive. From File > Info: Title, Subtitle, Composer, Arranger, Artist, Copyright, PartName, InstrumentChanges, Lyricist, Copyist, Publisher, Dedication, OpusNumber, ComposerDates, YearOfComposition, MoreInfo. Others: DateShort, DateLong, Time, User, FilePath, FileName, FileDate, PageNum, NumPages, concertpitch, HeaderPartName, HeaderInstrumentChanges. | [E p.587-588] |
| Wildcard edit | Formatting can be applied to a selected wildcard while editing. Define a value inline as `\$Title=New text\` in system text; this also updates File > Info. Concert pitch syntax: `\$concertpitch=A;B\`. The system text word menu lists every wildcard. | [E p.588-590] |

---
## 4. Other markings

### 4.1 Dynamics

Dynamics are Expression text that uses the Music text character style. Every row is in 3.1 and 3.0. The extra rule is that they are grouped by Magnetic Layout along the system and vertically across adjacent staves [E p.718-719].

### 4.2 Lyrics

| Row | Behaviour | Tag |
|---|---|---|
| Create | Select the start note, then Cmd+L (top of the Text > Lyrics > Lyrics button). Type "-" after each syllable within a word and Space after each word. Press Space or "-" once per extra note for melismas. Type punctuation before Space. Line 2: Cmd+Opt+L. Lines 3-5, Lyrics (chorus), Lyrics above staff and Block lyrics are in the Lyrics gallery. | [E p.529-530] [E p.535] [E p.539] |
| Create: paste | At the lyric caret, each Cmd+V pastes up to the next space or hyphen (one syllable). Cmd+Z puts the syllable back on the clipboard. A whole line (Cmd+Shift+A, Cmd+C) can be pasted with Cmd+V at a note without a caret. | [E p.530-531] |
| Create: file | Text > Lyrics > From Text File: Browse; Lyrics are in (English, French, German, Italian, Spanish, Latin); Automatically syllabify ambiguous words; Lyrics text style; Delete existing lyrics text; Use apostrophes to show combined syllables; Warn when lyrics won't fit the music. Choose Syllabification dialog with "Syllabify similar words consistently". `{Language}` switches language inline. | [E p.532-534] |
| Special keys | Opt+Space and Opt+- give a non-breaking space and hyphen (several words on one note). "_" types an elision. | [E p.536] |
| Select | Click. Cmd+Shift+A selects the whole line of lyrics on that staff. Home > Select > Filters > Lyrics. | [E p.531] [E p.538] |
| Edit | Double-click or Return. Arrows and Backspace move between syllables. | [E p.529] |
| Move: by note | Select the syllable (dark blue, not editing), then Space / Shift+Space moves it one note right or left. On the right end of a lyric line or hyphen row, Space / Shift+Space extends or retracts it. | [E p.529] |
| Move: horizontal | Drag the syllable left or right. Opt+Shift+Left/Right on a bar or passage changes note spacing (Cmd for bigger steps). | [E p.537] |
| Move: vertical | Drag a syllable up or down. For a whole line: Cmd+Shift+A, then arrows (Cmd for big steps). | [E p.538] |
| Hyphens | Pulling syllables apart adds centred hyphens. Drag the rightmost hyphen left or right. Reset Position re-centres it. | [E p.537-538] |
| Flip (X) | not documented | |
| Hide/Show | Cmd+Shift+H. | [I] (U-HIDE) |
| Reset Position | Default vertical position (whole line after Cmd+Shift+A). Align > Row (Cmd+Shift+R) aligns them. | [E p.538] |
| Reset Design | Default style formatting. | [E p.538] |
| Reset spacing | Reset Note Spacing (Cmd+Shift+N) on a passage, with "Allow space for lyrics" on. | [E p.537] |
| Copy | Cmd+C / Cmd+V. Copy one verse to another with Advanced filter (Text only, Lyrics style), Copy, Paste, change the style, then Reset Position. | [E p.531] |
| Delete | Deleting a syllable also deletes the lyric line or hyphens to its right. | [E p.529] |
| Inspector | Text panel. Changes made while typing persist for later syllables. | [E p.538] |
| Magnetic Layout | Grouped along the system; the whole lyric line moves out of the way together. Plug-in Align Lyrics. | [E p.718] [E p.583] |
| Engraving Rules | Text page: Use text hyphens (not symbols) (on); One hyphen maximum (off); Hyphens allowed at start of systems (off); Hyphens allowed to disappear when syllables are too close together; Hanging punctuation; Center all syllables followed by hyphens (off); Center all syllables containing East Asian characters (on); Draw slurs between East Asian characters (on). Note Spacing Rule: Allow space for lyrics; Allow first syllable to overhang barline; Allow extra space for hyphens. | [E p.537-539] |
| Color | Allowed. | [E p.259] |

### 4.3 Chord symbols

| Row | Behaviour | Tag |
|---|---|---|
| Create | Select a note or rest, then Text > Chord Symbols > Chord Symbol (Cmd+K). Type plain text (for example Cmaj7, /E for a bass note, nc, % for a repeat bar, / for a slash), or play the chord on MIDI. Right-click `&Create` ▸ `&Chord Symbol`. | [E p.540-541] [E bin] |
| Navigation | Space goes to the next note or beat. Tab goes to the next bar. Backspace goes to the previous symbol. Shift+Tab goes to the previous bar. | [E p.542] |
| Auto-completion | Cmd+K cycles through AI suggestions; Esc accepts; Tab accepts and goes to the next bar; Space accepts and goes to the next note. Preferences > Other > Chord Symbols: Chord Symbol Suggestions; Display Confidence Values (As Category / As Percentage). | [E p.542-543] [E p.549-550] |
| Invalid input | Unrecognised input is shown red and the caret moves on. | [E p.542] [E p.543] |
| Select | Click. Cmd+Shift+A selects the row along the staff. | [E p.546] |
| Edit | Double-click or Return, then retype or replay. | [E p.543] |
| Edit: commands | Text > Chord Symbols, or right-click `Chord S&ymbol` ▸: `Equivalent Chord &Text` (Cmd+Shift+K, cycles); `&Respell Chord Text` (cycles spellings); `Revoice Chord &Diagram` (Cmd+Opt+Shift+K); `&Edit Chord Diagram...`; `Add/Remove Chord Te&xt`; `Add/Remove Chord D&iagram`; `Add/Remove Chord Text R&oot`. | [E p.541] [E p.544] [E p.558] [E bin] |
| Move | Drag or arrows. Align > Row (Cmd+Shift+R) after Cmd+Shift+A, then arrows. Centred on notes by default; left alignment is set in Edit Text Styles Horizontal Posn plus Default Positions (Text and Other objects, set to 0). | [E p.546-547] |
| Flip (X) | not documented | |
| Hide/Show | Cmd+Shift+H. | [I] (U-HIDE) |
| Reset Position | Snaps to the default vertical position. | [E p.547] |
| Reset Design | Undoes per-symbol text or diagram toggles, size and format changes. | [E p.545] |
| Size | Text size via Text > Format or the Chord symbols style. Diagram scale via Inspector General Scale n%. Default diagram size via Engraving Rules > Guitar > Default size. | [E p.545] |
| Transpose | Follows transposition and concert or transposing view. It does not follow a pitch change of the note underneath. The diagram does not transpose. | [E p.545] |
| Copy | Opt-click, R (the chord diagram is in the R list), Cmd+C / Cmd+V. | [E p.209] / [I] |
| Delete | Delete. | [I] |
| Magnetic Layout | Grouped along the system. | [E p.718] |
| Engraving Rules | Chord Symbols page: Appearance (text, diagram, or both, per instrument type); Suffix Elements; Parentheses (Alteration / extension suffix elements for n or more; Word-modifiers; Major 7ths on minor chords); Language (English, German, Scandinavian, Solfege x2). | [E p.544] [E p.547-549] |
| Edit Chord Symbols | Text Input name; Chord Text (Edit Suffix: Override appearance, Parentheses, Stacked / Linear arrangement, Use baseline extension number); Chord Diagram (Instrument, Root, Bass, Choose Preferred); MIDI input (New / Edit / Delete Voicing, Play in any octave); Import. | [E p.550-559] |
| Legacy | Preferences > Other > Use legacy chord symbol input; Chord symbols (special) style. | [E p.550] |
| Color | Allowed. | [E p.259] |

### 4.4 Chord diagrams

| Row | Behaviour | Tag |
|---|---|---|
| Create | Part of a chord symbol. Shown automatically on guitar and fretted notation staves, otherwise via Add/Remove Chord Diagram. | [E p.544] |
| Revoice | Cmd+Opt+Shift+K cycles voicings. A preference makes it prefer user diagrams. | [E p.544] |
| Edit dialog | Horizontal / Vertical; Always display n frets (3-15). Click adds a dot; Shift-click cycles the dot shape (black or white circle, square or diamond); right-click removes. Click at the nut gives O, click again gives X; right-click removes. Double-click a dot to add a finger or note name. Double-click the grey numbers for fingering above or below the diagram. | [E p.557-558] |
| Scale | Inspector General Scale n%. | [E p.545] |
| Engraving Rules | Guitar page: Default size slider; Extend strings n spaces below diagram; Fret Number At left/bottom or At right/top; Chord text n spaces above diagram; Draw fingering text Below / Above; Fingering text n spaces (0.5); Show string pitches at left-hand side; Number 3rd, 5th, 7th, 9th, 12th frets. | [E p.558-559] |
| Text styles | Chord diagram fingering; Chord diagram fret; Chord diagram fret numbers; Chord diagram string names. | [E p.559] |
| Copy | R works on chord diagrams. | [E p.209] |
| Move, flip, hide, delete | As for the chord symbol. | [I] |
| Color | Allowed (named in the colour examples). | [E p.259] |

### 4.5 Guitar scale diagrams (Ultimate)

| Row | Behaviour | Tag |
|---|---|---|
| Create | Text > Chord Symbols > Guitar Scale Diagram: Instrument; Default scale diagrams / User-created scale diagrams; Key; Type; pick one, then OK. With nothing selected the pointer is loaded; click to place. With a selection it goes at the start of the selection. Right-click `&Create` ▸ `&Other` ▸ `Guitar Scale Diagram...`. | [E p.564] [E bin] |
| Edit | Double-click it in the score. The dialog matches chord diagrams (Horizontal/Vertical, frets 3-15, dots, O/X with Shift-click, Key, Type). | [E p.565-566] |
| Scale | Inspector General Scale n%. Global: Default size slider. | [E p.564-565] |
| Library | User library "Scale library.scl". | [E p.566] |
| Move, copy, hide, delete | not documented specifically. | [I] (U rules) |
| Color | Allowed. | [I] |

### 4.6 Clef

| Row | Behaviour | Tag |
|---|---|---|
| Create | Notations > Common > Clef (Q) with a note selected; it is placed before that note. With nothing selected, click. More Options: transposing-score clef; "Draw on subsequent systems". Right-click `&Create` ▸ `Cle&f...`. | [E p.394-398] [E bin] |
| Move | Drag left or right, or up or down onto other staves. The music shifts to keep its sounding pitch. | [E p.394-398] |
| Copy | Opt-click. R works on clefs. The initial full-size clefs cannot be copied. | [E p.394-398] [E p.209] |
| Delete | Delete removes clef changes. For a change at a system start, delete the cautionary clef at the end of the previous system. A blank clef cannot be selected; place another clef over it and Delete. | [E p.394-398] |
| Hide/Show | A cautionary clef is hidden with Cmd+Shift+H. Inspector Bars: Clefs checkbox. | [E p.394-398] [E p.274] |
| Reset Position | Not affected by Default Positions. Reset with a system selection plus Reset Note Spacing. | [E p.755] |
| Flip (X) | not documented | |
| Engraving Rules | Gap before initial clef; Initial clef width; Reset accidentals to current key signature on clef change. Cue note size also sets clef change size. | [E p.394-398] |
| Magnetic Layout | not documented | |
| Color | Clef changes only; initial clefs cannot be coloured. | [E p.260] |

### 4.7 Key signature

| Row | Behaviour | Tag |
|---|---|---|
| Create | K; choose major or minor. Placed after the selected object. A mid-piece change gets a double barline automatically. With bars selected, the original key is restored after the selection. With nothing selected, click. More Options: Hide (cautionary), One staff only. Right-click `&Create` ▸ `&Key Signature...`. | [E p.400-403] [E bin] |
| Move | Mouse or arrow keys. | [E p.400-403] |
| Delete | The initial key cannot be deleted; place Open key/Atonal, C major or A minor over it. A change is deleted with Delete. For a change at a system start, delete the cautionary at the end of the previous system. | [E p.400-403] |
| Copy | R works on key signatures. | [E p.209] |
| Reset Position | Reset Note Spacing on a system selection. | [E p.755] |
| Hide/Show | Inspector Bars: Key signatures checkbox. Cautionary: More Options Hide. | [E p.274] [E p.400-403] |
| Engraving Rules | Cautionary naturals; Respell remote key signatures in transposing score; Adjust note spelling in transposing instruments in remote keys; Reset cautionary accidentals. | [E p.400-403] [E p.473] |
| Flip, Magnetic Layout | not documented | |
| Color | Changes only. | [E p.260] |

### 4.8 Time signature

| Row | Behaviour | Tag |
|---|---|---|
| Create | T, then type numerator, Tab, denominator, Return; or Common presets; or the Used category. Created at the start of the next bar. With nothing selected the pointer is coloured; click at the start. More Options: Beam and Rest Groups; "Start with bar of length" (pick-up bar, numbered 0); "Rewrite bars up to next time signature"; "Allow cautionary". Additive tops such as 3+2+2 are allowed. Right-click `&Create` ▸ `&Time Signature...`. | [E p.404-407] [E bin] |
| Move | Drag left or right. Moving it out of its bar is not recommended. | [E p.404-407] |
| Delete | Asks whether to rewrite the following bars (Yes / No). | [E p.404-407] |
| Odd signatures | Time signatures special text style (for example 5/6). | [E p.502] |
| Reset Position | Reset Note Spacing on a system selection. | [E p.755] |
| Engraving Rules | Time signatures (large) / (huge) styles; Add courtesy time signatures in Full Score / Score Subsets / Parts, On Every page / Each spread / Each new section. | [E p.404-407] |
| Copy, Flip, Hide, Magnetic Layout | not documented | |
| Color | Allowed (not excluded). | [I] |

### 4.9 Barline

| Row | Behaviour | Tag |
|---|---|---|
| Types | Normal, Start Repeat, End Repeat, Double, Dashed, Invisible, Tick, Short, Between Staves, Thick, Triple, Dotted, Final. Sibelius First has Dashed, Dotted, Start Repeat, End Repeat, Final only. | [E p.408-415] |
| Create | Notations > Barline gallery with a barline or passage selected. On a passage, every barline inside changes, but Start/End Repeat go only at the selection ends. Right-click below a passage gives Barline > Start Repeat / End Repeat. Right-click on empty paper: `&Create` ▸ `B&arline` ▸ 13 types. | [E p.408-415] [E bin] |
| Create: mid-bar | Select the note, then Notations > Common > Barline; or Esc and click. Position with Inspector General X. | [E p.408-415] [E p.328] |
| Move | Drag left or right, or Left/Right (Cmd for larger steps). This changes the gap after the last note. Dragging the barline at the right end of a multirest widens the multirest. | [E p.408-415] [E p.731] |
| Handles | Barline joins: click the top or bottom of a normal barline to get a purple square handle, then drag up or down. This affects every system. Delete on the handle hides barlines for that family. | [E p.408-415] |
| Delete | A special barline reverts to normal. A barline cannot be deleted to join two bars. | [E p.408-415] |
| Hide | Use the Invisible type (grey with Hidden Objects). | [E p.408-415] |
| Breaks | Select a barline and press Return for a system break, or Cmd+Return for a page break. Cmd-click several barlines and press Return for several breaks. | [E p.730] |
| Copy | R works on barlines. | [E p.209] |
| Reset Position | Reset Note Spacing on a system selection (special barlines). | [E p.755] |
| Engraving Rules | Barlines: Default barline type; Wings on repeat barlines; Repeats with dots in all staff spaces; Double thick lines for coincident repeats; Barline at start of single staves; Join barlines at end of systems. | [E p.408-415] |
| Initial barline | Inspector Bars: Initial barline. Drag the initial barline right to indent a system. | [E p.274] [E p.232] |
| Flip, Magnetic Layout | not documented | |
| Color | Special barlines only. | [E p.260] |

### 4.10 Bar number (automatic)

| Row | Behaviour | Tag |
|---|---|---|
| Create | Automatic. Text > Numbering: Every system / Every n bars / No bar numbers. View > Invisibles > Bar Numbers shows on-screen numbers on every bar. | [E p.569] |
| Select | Click. Cmd+Shift+A selects them along the system. Filters > Bar Numbers on a passage. Marquee with Shift-drag or Cmd-drag. | [E p.572] |
| Move | Horizontal and vertical: drag or arrows (Cmd for bigger steps). Dragging one also moves its copies on other staves. | [E p.572] |
| Hide/Show | Cmd+Shift+H. | [E p.573] |
| Reset Position | Cmd+Shift+P. | [E p.572] |
| Copy | Not possible. | [E p.572] |
| Delete | Not possible. | [E p.572] |
| Engraving Rules | Bar numbers page: Frequency; Show on first bar of sections; Hide at rehearsal marks; Count repeats (10 / 10 (20) / 10/20 / 10-20); Show range of bars on multirests (Center ranges on multirest, Distance below staff n); Show on Staves (All / Specific, up to 5 including Below bottom staff); Edit Text Style; Horizontal (Center in the bar; First bar number of system: Left-align with initial barline / After clef / Same as other; Other: Centered / Left / Right); Vertical (Above top / Above middle / Below middle / Below bottom of staff, Relative to staff n spaces). Parts use the Bar numbers (parts) style. | [E p.569-572] [E p.575] |
| Magnetic Layout | Grouped along the system. | [E p.718] |
| Color | Not allowed. | [E p.260] |

### 4.11 Bar number change

| Row | Behaviour | Tag |
|---|---|---|
| Create | Select a bar (or nothing, then click), or select a range of bars to reformat, then Text > Numbering > Bar Number Change. Options: New bar number; Follow previous bar numbers; No bar number (and don't count bar), which is visible only as a bracketed number with Hidden Objects. Add text before/after. Change format: 1, 2, 3... / 1a, 1b, 1c... / 1A, 1B, 1C... / a, b, c... / A, B, C... Right-click `&Create` ▸ `&Other` ▸ `&Bar Number Change...`. | [E p.573-574] [E bin] |
| Move | Horizontal and vertical, up to 3 spaces from its barline; further than that it snaps to the nearest bar. Follow-previous and don't-count changes update their number as they are dragged. | [E p.574] |
| Copy | Allowed. | [E p.574] |
| Delete | Allowed. | [E p.574] |
| Pick-up | Pick-up bars are numbered 0 automatically. | [E p.575] |
| Color | Allowed. | [E p.260] |
| Other rows | not documented | |

### 4.12 Page number and page number change

| Row | Behaviour | Tag |
|---|---|---|
| Automatic page numbers | Cannot be selected or deleted; can be hidden only through a page number change. Page 1 is unnumbered by default (grey "1" with Hidden Objects). | [E p.577] |
| Create change | Select something on the page, then Text > Numbering > Page Number Change: New page number; Format 1, 2, 3... / a, b, c... / A, B, C... / i, ii, iii... / I, II, III...; Show page numbers / Hide first page number / Hide page numbers / Hide page numbers until after next page of music. It also creates a page break at the end of that page. On a blank page: nothing selected, OK, then click the blank page. Right-click `&Create` ▸ `&Other` ▸ `&Page Number Change...`. | [E p.575-576] [E bin] |
| Select | Filters > Page Number Changes. | [E p.577] |
| Hide/Show | Cmd+Shift+H on one affected number. On the first number it hides only that one; on any other it hides all numbers of that change. | [E p.577] |
| Delete | Delete removes the change. Deleting its page break also deletes the change, but not the reverse. | [E p.577] |
| Position | Edit the Page numbers style: Horizontal Posn "At left of page, align to 'No names' staff margin"; Align to page Right for single-sided printing. Wildcard `\$PageNum\` puts the number in other text. | [E p.578] |
| Go to Page | Cmd+Shift+G. | [E p.579] |
| Move, copy, flip, Magnetic Layout | not documented | |
| Color | not documented | |

### 4.13 Rehearsal mark

| Row | Behaviour | Tag |
|---|---|---|
| Create | Text > Rehearsal Marks > Consecutive Rehearsal Mark (Cmd+R). The menu part of the button, Restart Sequence, opens a dialog: Consecutive; Start at (case-insensitive and validated against the scheme); New prefix/suffix; Override defaults. With a note selected it goes above the barline at the start of the next bar; with nothing selected, click above a barline. Right-click `&Create` ▸ `&Rehearsal Mark...`. | [E p.566-568] [E bin] |
| Sequence | Deleting or inserting a mark renumbers the following marks. | [E p.567] |
| Move | Drag; snaps horizontally to barlines. Fine horizontal offset via Inspector General X. Each lower copy can be moved vertically on its own. | [E p.568] |
| Delete | Deleting the top copy deletes its copies lower down. | [E p.568] |
| Copy | "in the normal ways". | [E p.568] |
| Reset Position | Realigns with notes; horizontal from Default Positions Other objects, vertical from Text styles. | [E p.735] [E p.755] |
| Engraving Rules | Rehearsal marks page: A-Z, A1-Z1, A2... / A-Z, AA-ZZ, AAA... / 1, 2, 3... / Bar number / Hide all; Prefix; Suffix; Edit Text Style. Shrunk in parts (Parts size). | [E p.568] |
| Magnetic Layout | Grouped along the system and vertically. | [E p.718-719] |
| Flip, Hide | not documented specifically. | [I] (U-HIDE) |
| Color | Allowed. | [E p.259] |

### 4.14 Multirest

| Row | Behaviour | Tag |
|---|---|---|
| Create | Layout > Breaks > Show Multirests (toggle Cmd+Shift+M); on automatically in parts. Empty bars are drawn as multirests. Splits automatically at time signatures, rehearsal marks, key and clef changes, tempo marks. | [E p.730] |
| Create: bars | Home > Bars > Add Multiple or Irregular Bars, then click. Or copy an existing one: Cmd-click it (system passage), then Opt-click. | [E p.730] |
| Input | Entering notes into it strips bars off the multirest. | [E p.730] |
| Length | Turn off Show Multirests, add or delete bars, then turn it back on. | [E p.730] |
| Width | Drag the barline at its right end to the right. | [E p.731] |
| Split | Turn off Show Multirests, select a barline, Layout > Breaks > Split Multirest, then turn it back on. Inspector Bars: Split multirest. | [E p.731] [E p.274] |
| Hide | Delete hides it; this actually deletes the first bar rest inside. | [E p.731] |
| Delete | Cmd-click it as a system passage (purple box), then Delete. | [E p.731] |
| Bar number range | Engraving Rules > Bar numbers > Show range of bars on multirests. | [E p.570] |
| Engraving Rules | Bar Rests: H-bar / narrow H-bar / old style / blank; Draw old style multirests up to 9 bars; Show '1' above bar rests; Draw H-bar using a symbol; Distance from multirest to barline (default 1 space); Extra space for 10-bar multirests (default 12). Text styles: Multirests (numbers), Multirests (tacet). | [E p.732] |
| Move, flip, colour, Magnetic Layout | not documented | |

### 4.15 Symbols

| Row | Behaviour | Tag |
|---|---|---|
| Create | Notations > Symbols > Symbol (Z). Categories: Used, Common, Repeats, General, Ornaments, Keyboard, Percussion, beaters, Guitar, Articulation, Accidentals, Notes, Noteheads, Rests, Conductor, Clefs, Octaves, Layout Marks, Techniques, Accordion, Handbells, More ornaments, Clusters, Special stems, Prolations, Miscellaneous, Note names. Attached to staff or system automatically. With nothing selected the pointer is loaded; click. Right-click `&Create` ▸ `&Symbol...`. | [E p.434-440] [E bin] |
| More Options | Four sizes; the manual names Cue size and Grace note size, and Normal and Cue grace note are inferred. Attach to Staff or System. "Draw on all staves" makes all instances move together. | [E p.434-440] [E p.474] / [I] |
| Move | Free positioning. Arrows nudge; Cmd+arrows move exactly 1 space. | [E p.434-440] |
| Behaviour | Does not move with notes or transpose; accidental symbols do not play back. | [E p.434-440] [E p.474] |
| Reset Position | Returns to the default position. | [E p.434-440] |
| Copy | R works on symbols. Opt-click. | [E p.209] / [I] |
| Delete | Delete. | [I] |
| Hide/Show | Cmd+Shift+H. | [I] |
| Edit Symbols | Dialog launcher (Ultimate): change or define symbols, including the 3 custom articulation slots. | [E p.440-442] [E p.480] |
| Color | Allowed. | [E p.259] |
| Magnetic Layout | not documented for symbols. | |

### 4.16 Tablature, bends, slides

| Row | Behaviour | Tag |
|---|---|---|
| Tab staff change | Home > Instruments > Change to a tab instrument, then click mid-staff. The change point is an object shown as a purple rectangle. Drag it left or right, or up or down to another staff; following notation converts. | [E p.320] |
| Bends, slides, w/bar | See 2.7. | [E p.314-318] |
| Hidden notes | Some tab markings use hidden notes; see them with Opt+Shift+H. | [E p.313] |
| Parentheses | F8, key 1. | [E p.315] |
| Dynamic Guitar staves | Objects that can be placed independently on the linked staves: stem direction, cue size, articulation Y, dot X, slur flip, parentheses, slur geometry. Reset Position resets them. | [E p.321-322] |
| Tab fingering | Appearance > Reset Notes > Tab Fingerings. | [E p.311] |
| Engraving Rules | Guitar: Use 'full' on tab bends; Use arrows on tab bends; Draw grace notes with 'tablature letters' text style. | [E p.320] |
| Color | Tuning names cannot be coloured. | [E p.260] |

### 4.17 Instrument change

| Row | Behaviour | Tag |
|---|---|---|
| Create | Select a passage (temporary change, reverts at the end), or a single note (permanent change), or nothing (then click). Home > Instruments > Change (Cmd+Opt+Shift+I). Options: Add clef (if necessary); Announce at last note of previous instrument; Text to precede instrument name. Right-click `&Create` ▸ `&Other` ▸ `&Instrument Change...`. | [E p.229-230] [E bin] |
| Effects | Changes sound, later instrument names, transposition, key signature and staff type. Writes the new name above the staff. Grey rectangle with Hidden Objects. | [E p.230] |
| Move | Drag the grey rectangle or its key signature left or right, or use Left/Right. A clef change made with it is a separate object and does not move with it. | [E p.230] |
| Label | The text above it is a separate object. Move it with the mouse or arrows, edit with double-click, hide with Cmd+Shift+H. | [E p.230-231] |
| Copy | Copy, paste, R. | [E p.231] [E p.209] |
| Delete | Delete. The clef stays. | [E p.230-231] |
| Parts | Score changes appear in parts and can be deleted there. Changes made in a part stay in that part. | [E p.231] |
| Ossia | Right-click `&Create` ▸ `&Other` ▸ `&Ossia Staff` ▸ Ossia Above / Ossia Below. It uses hidden instrument changes; drag them to adjust the ossia width. | [E bin] [E p.232] |
| Flip, Magnetic Layout | not documented | |
| Color | Allowed ("instrument changes" are named among staff objects). | [E p.204] / [I] |

---
## 5. Page and layout objects

### 5.1 Bar (as an object)

| Row | Behaviour | Tag |
|---|---|---|
| Create | Home > Bars > Add > At End (Cmd+B; hold to auto-repeat). Single (Cmd+Shift+B; click to place, or with an object selected it goes after that bar). Add Multiple or Irregular Bars (Opt+B): Number of bars, Irregular plus note values; then click. Right-click `&Create` ▸ `&Bar` ▸ `At &End` / `&Single` / `&Other...`. | [E p.255] [E bin] |
| Select | Click an empty part of a bar (light blue box). Double-click selects the staff; triple-click selects the staff throughout the score. Cmd-click gives a system passage (purple). | [E p.207] [E p.712] |
| Delete | Delete empties it to a bar rest in that staff, also deleting attached objects. Home > Bars > Delete (Cmd+Delete) removes the bar entirely. Delete on a system passage also deletes the bars. | [E p.255] [E p.208] |
| Split | Home > Bars > Split (with an optional bar number change). | [E p.257] |
| Inspector | Bars panel: Brackets; Initial barline; Clefs; Key signatures; Split multirest; Section end; break drop-down (ignore Middle of system/page); Gap before bar; staff size Normal / Medium / Small / Extra Small. | [E p.274] (filters_inspector Bars Panel) |
| Copy | Passage copy (U-COPY, U-MULTI). | [E p.208-209] |
| Color | Colouring a selected bar colours all the notes in it. | [E p.259] |

### 5.2 Staff

| Row | Behaviour | Tag |
|---|---|---|
| Create | Home > Instruments > Add or Remove (I): select a staff, then Above / Below adds a staff to the instrument. With a bar selected, the new staff starts from that bar. | [E p.231] |
| Select | Click a bar (enough for moving); triple-click for the whole score; select a passage for several staves. | [E p.712] |
| Move: normal | Drag the selected staff, or Opt+Up/Down (Cmd for larger steps). This changes the gap above the staff and keeps the other gaps; other staves may squash. | [E p.712] |
| Move: independent | Shift then drag, or Opt+Shift+Up/Down (Cmd for larger steps). Only the selected staves move. A staff cannot be moved past another staff (no reordering). | [E p.713] |
| Scope | The selection extent sets the scope: one system, one page, or many pages. | [E p.713] |
| Reset | Layout > Staff Spacing > Reset Space Above / Reset Space Below. Align Staves dialog: Lock format before making changes; Reset position of staves; Align staves on selected pages (With first selected page / With last selected page / Right pages with facing left pages / Left pages with facing right pages). | [E p.713-714] |
| Auto-Optimize | Not triggered by manual drags or Opt+arrow moves. | [E p.712] |
| Rulers | View > Rulers > Staff Rulers (Cmd+Opt+Shift+R); Object Rulers (Opt+Shift+R); Selection Rulers. | [E p.713] [E p.812] |
| Indent left | Drag the initial barline or the left end of the staff to the right. Reset Position restores it. Put a break before it, or a divided system results. | [E p.232] |
| Name | Double-click just left of the staff to type a staff name. | [E p.515] |
| Size | Inspector Bars: Normal / Medium / Small / Extra Small for the selection. | [E p.274] |
| Hide | Layout > Hiding Staves > Hide Empty Staves (only bars-rest staves). Focus on Staves (Cmd+Opt+F) for temporary hiding. | [E p.233] [E p.714] |
| Flip, Copy | not applicable / not documented | |
| Color | Staff lines cannot be coloured. | [E p.260] |

### 5.3 System

| Row | Behaviour | Tag |
|---|---|---|
| Select | Cmd-click a bar for a system passage (purple box). | [E p.207] |
| Break | Select a barline, then Layout > Breaks > System Break (Return). Again on the same barline removes it, as does Delete on its layout mark. | [E p.726] |
| Indent right | Turn on View > Invisibles > Handles. Select the grey handle just right of the system's final barline (it turns purple), then drag it left or use Left/Right (Cmd for larger steps). Reset Position restores the width. | [E p.232] |
| Indent left | See 5.2 (drag the initial barline). | [E p.232] |
| Fit | Layout > Format > Make Into System. | [E p.747] |
| Spacing | Squash or spread a passage with Opt+Shift+Left/Right (Cmd for bigger steps). Reset Note Spacing (Cmd+Shift+N). | [E p.747] |
| Delete | Delete on a system passage deletes the bars. | [E p.208] |
| System objects | Their positions are set in Appearance > System Objects > System Object Positions. | [E p.527] |
| Color | not applicable | |

### 5.4 Page

| Row | Behaviour | Tag |
|---|---|---|
| Break | Select a barline, then Page Break (Cmd+Return). Several selected barlines get a break each. | [E p.726] [E p.730] |
| Special page break | Select a barline (the initial barline for pages before bar 1), then Layout > Breaks > Special Page Break (Cmd+Shift+Return). Blank page(s): Number of blank pages n / Music restarts on next left-hand page / Music restarts on next right-hand page. New margins, then Margins. Also available from the Inspector Bars break menu. Edit it by selecting the barline or layout mark and opening the dialog again. | [E p.727-728] |
| Title page | Layout > Document Setup > Title Page; right-click `&Create` ▸ `Title Page...`. To delete: select the layout mark above the initial barline and press Delete; all those blank pages and their contents are removed. | [E p.727] [E p.709] [E bin] |
| Margins | Layout > Document Setup > Margins gallery; Document Setup dialog (Page Margins, Staff Margins). View > Invisibles > Page Margins. | [E p.704-706] |
| Fit | Layout > Format > Make Into Page. | [E p.747] |
| Go to | Cmd+Shift+G. | [E p.579] |
| Layout marks | View > Invisibles > Layout Marks shows breaks as light blue symbols. Select one and press Delete to remove that break. | [E p.730] [E p.811] |

### 5.5 Imported graphic

| Row | Behaviour | Tag |
|---|---|---|
| Create | Drag a file from the Finder onto the score; or select an object, then Notations > Graphics > Graphic, then choose the file. With nothing selected the pointer is loaded; click (also on blank pages). Formats: TIFF, PNG, JPG, GIF, BMP (alpha kept), SVG. Right-click `&Create` ▸ `&Graphic...`. | [E p.467-468] [E bin] |
| Select | Click until it is shaded blue. | [E p.468] |
| Move | Drag, or arrows (Cmd for larger steps). | [E p.468] |
| Handles | Frame with several handles; Opt+Left/Right moves between them. With a handle selected: drag or arrows transform freely; Shift keeps proportions; Ctrl crops. | [E p.468] |
| Rotate | A centre handle rotates it. Shift snaps to compass points and diagonals. Up/Down arrows rotate; Cmd gives 6-degree steps. Right-click `Graphic` ▸ `Rotate 180 degrees` / `Rotate 90 degrees CW` / `Rotate 90 degrees CCW`. | [E p.468] [E bin] |
| Flip | Notations > Graphics > Flip Horizontally / Flip Vertically; also right-click `Graphic` ▸ `Flip Horizontally` / `Flip Vertically`. | [E p.468] [E bin] |
| Color | Notations > Graphics > Adjust Color: Brightness, Contrast, Saturation, Opacity, Reset. Right-click `Graphic` ▸ `Adjust Color...`. | [E p.468-469] [E bin] |
| Reset Design | Cmd+Shift+D restores size, rotation and proportions. | [E p.469] |
| Order | Drawn behind everything by default. Appearance > Order or right-click `&Order`. | [E p.469] [E bin] |
| Link | Right-click `Graphic` ▸ `Change Link Source...` (absolute or relative path). If the file is missing on open: Unlink / Find Graphic / Delete. | [E p.469-470] |
| Copy | Opt-click; R works on imported graphics. | [E p.468] [E p.209] |
| Delete | Delete. | [E p.468] |
| Hide | not documented specifically. | [I] (U-HIDE) |
| Magnetic Layout | not documented | |

### 5.6 Brackets, sub-brackets, braces

| Row | Behaviour | Tag |
|---|---|---|
| Create | Select the staves, then Notations > Bracket or Brace > Bracket / Sub-bracket / Brace. A one-staff sub-bracket is hidden by default. Right-click `&Create` ▸ `&Other` ▸ `B&racket or Brace` ▸ Bracket / Sub-bracket / Brace. | [E p.471] [E bin] |
| Select | Click the end of an existing bracket, sub-bracket or brace; it turns purple. Best done where no staves are hidden. | [E p.471] |
| Move: extent | Drag the selected end up or down to extend or contract it. | [E p.471] |
| Delete | Delete removes it. | [E p.471] |
| Hide | Automatic when there is no left barline (for example, one visible piano staff). Otherwise select the bar after it, then Inspector Bars > Brackets off. | [E p.471] |
| Mid-system brace | Inspector Bars: raise Gap before bar slightly (0.03 or 0.06), then turn off Initial barline and Clefs. Fix the first note with Inspector X. | [E p.471] |
| Engraving Rules | Brackets page: thickness and position; sub-bracket "Draw as brace". The brace is a scaled { symbol (Edit Symbols, General row). | [E p.472] |
| Flip, Copy | not documented | |
| Color | not documented | |

### 5.7 Staff spacing handles and rulers

| Row | Behaviour | Tag |
|---|---|---|
| Handles | View > Invisibles > Handles shows handles (stems, slurs, barlines, system right ends) in light grey at all times. | [E p.811] |
| Staff gaps | Staves themselves act as the handle: see 5.2 normal and independent move. | [E p.712-713] |
| Rulers | Staff Rulers show the gaps between staves; Object and Selection Rulers show distances from objects to the staff. Units are set in Preferences > Other. | [E p.812] |

### 5.8 Instrument names

| Row | Behaviour | Tag |
|---|---|---|
| Edit | Click (or double-click) the name left of a system and edit it like text. Return gives multi-line names. Full and short names are separate; the change applies throughout the score. Renaming does not change the instrument itself (use Home > Instruments > Change). | [E p.514-516] |
| Move | Drag with the mouse; this moves every instance. Normally use alignment instead (Horizontal Posn in the Instrument names style; Engraving Rules > Instruments > Gap between instrument names and initial barline). | [E p.515] |
| Delete | Select and Delete for a single instrument. To restore, double-click where it was and type. | [E p.515] |
| Format | Appearance > Instrument Names: Full / Short / None at start, subsequently, and at new sections (needs Inspector Bars Section end). | [E p.515-516] |
| Hide | Appearance > Instrument Names, set to None. | [E p.514] |
| Parts | The top-left name uses `\$PartName\`; the header uses `\$HeaderPartName\`. Restore with the special style "Instrument name at top left" on the first bar. | [E p.516-517] [E p.588] |
| Instrument change | Names after a change update unless Engraving Rules > Instruments > "Change instrument names at start of systems after instrument changes" is off. | [E p.516] |
| Color | Not allowed (left of system). | [E p.260] |

### 5.9 Comments

| Row | Behaviour | Tag |
|---|---|---|
| Create | Review > Comments > New Comment (Opt+Shift+C), click, type, Esc. With music selected it attaches to the top selected staff and lists the staves and bars. Right-click `&Create` ▸ `Co&mment`. | [E p.784] [E bin] |
| Edit | Double-click the body. Inspector Text panel sets font, format and size. Default: Comment text style. | [E p.785] |
| Resize | Drag the bottom edge or the right edge. Double-click the title bar to minimise or restore. | [E p.785] |
| Color | Automatic per user. Change it with Home > Edit > Color. | [E p.785] |
| Delete | Select and Delete. In bulk: Filters > Comments, then Delete. | [E p.785] |
| View / print | View > Invisibles > Comments; File > Print > Print View menu options. | [E p.785] |
| Header | Preferences > Other: Show username in comments; Override default username; Show date and time in comments; Order of text in comment header. | [E p.786] |
| Move | Drag (inferred from its being a free object). | [I] |

### 5.10 Highlights

| Row | Behaviour | Tag |
|---|---|---|
| Create | Review > Highlights > Highlight, then click-drag along the passage; or select a passage first (one or more staves). Right-click `&Create` ▸ `&Highlight`. | [E p.786] [E bin] |
| Select | Click its edge. Clicking inside selects the highlighted notes instead. | [E p.787] |
| Move | Drag the top or bottom edge, or Left/Right (Cmd for larger steps). | [E p.787] |
| Length | Drag the left or right side; Space / Shift+Space extends or retracts by one note; Left/Right. | [E p.787] |
| Copy | Allowed once selected. | [E p.787] |
| Delete | Click the edge, then Delete. Remove all with Home > Plug-ins > Other > Remove All Highlights. | [E p.787] |
| Color | Yellow by default; Cmd+J changes it. | [E p.786] |
| View / print | View > Invisibles > Highlights; Print View menu options. | [E p.787] |

### 5.11 Annotations (freehand)

| Row | Behaviour | Tag |
|---|---|---|
| Create | Review > Annotations mode; click-drag to draw; Esc exits. Nearby strokes are grouped automatically. | [E p.783] |
| Move | Outside Annotation mode, drag any part. | [E p.784] |
| Color | Outside the mode, right-click, then Color. | [E p.784] |
| Delete | Outside the mode, click it, then Delete or Backspace. | [E p.784] |
| View / print | View > Invisibles > Annotations; Print View menu options. | [E p.784] |
| Other rows | not documented | |

### 5.12 Hit points

| Row | Behaviour | Tag |
|---|---|---|
| Create | At the playback line: Video window Add Hit Point, or Play > Video > Hit Point > Create Hit Point. In Edit Hit Points, New adds one at the start of the score. Right-click `&Create` ▸ `&Other` ▸ `&Hit Point`. | [E p.674] [E bin] |
| Edit | Play > Video > Hit Point > Edit Hit Points (Opt+Shift+P). Double-click Timecode to edit it. Bar.beat.100ths is read-only. Double-click Name, then press Return. | [E p.674-675] |
| Move | Vertical only, via Default Positions for the Hit points text style. Horizontal position follows its timecode. | [E p.674] |
| Shift All | Offset every hit point by a time value. Whole numbers are seconds. | [E p.676] |
| Delete | In Edit Hit Points: Delete / Delete All. | [E p.675] |
| Styles | Timecode; Hit points; Duration at end of score. | [E p.676] |
| Other rows | not documented | |

---

## 6. Gaps and conflicts found while compiling

| Item | Note | Tag |
|---|---|---|
| Arrow step defaults | The default values of "Arrows move" and "Control+arrows/Command-arrows move" are not printed. The only fixed steps given: symbols Cmd = 1 space; stems and beams Cmd = 0.25 spaces; bar rest Cmd = 1.5 spaces; graphic rotation Cmd = 6 degrees. | [E p.754] [E p.434-440] [E p.489] [E p.460] [E p.257] [E p.468] |
| Hairpin second half | Conflicting statements; see 1.10. | [E p.423-425] vs [E p.415-423] |
| Beam layout keys | F9 versus F10 7/8/9; see 1.6. | [E p.454-460] |
| Repeat bar layout key | F11 versus F12; see 1.19. | [E p.487] |
| Opt+Shift+H | Hides the accidental of a selected note or chord, and also toggles View > Invisibles > Hidden Objects. The manual states both. | [E p.473] [E p.267] [E p.313] |
| Right-click menu Cut/Paste/Delete | Not visible in the deduplicated binary strings. | [E bin] / [I] |
| Flip (X) | Documented only for stems, beams, ties, slurs, tuplets, articulations and bends. Every other object: not documented. | [E p.488] [E p.491] [E p.326] [E p.479] [E p.314] |
