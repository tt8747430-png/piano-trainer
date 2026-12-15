# Score editor: Notation

The reasoning and history behind the rulings in [`../score-editor.md`](../score-editor.md), moved there unchanged on 2026-12-10; searched by heading, read for the item in hand.

### Instruments wear the piano

- **Instruments wear the piano** (the loop, 2026-11-27). Why: one icon, one meaning (ux-principles): the keys glyph is the bar's Piano keys toggle; a score's Instruments (rail, ☰, the Player's Parts fold) take Lucide's piano.

### Each layer board opens its layer

- **Each layer board opens its layer** (the loop, 2026-11-26). Why: a board named for a sheet or panel is drawn to show it (the canvas is read board by board); the Audio panel folds as the Song and View panels do (Flat's panels, one shape); the Layout preview's scale is chosen so the page's margins sit on the 4/8 scale (spacing-audit).

### R74, the mode kept across the views

- **R74, the mode kept across the views** (owner, 2026-11-26: "when i switch back to the sheet view it is still in edit mode and such things"). Why: the mode and the view are two independent choices, as Flat keeps Edit as its view mode changes; one of them changing never resets the other. The views in Edit are the Player's boards with mode="edit", so a view is drawn once (one implementation); the acts on what is chosen are the editor's own row and toolbar group, moved into the kit (ACTS_P, CLIP).

### R74, rows in cards

- **R74, rows in cards** (owner, 2026-11-26: "i dont like these buttons in these cards"). Why: a row's own acts behind its ··· (ui-and-mockups, Actions); a value chosen from a few is a pop-up button showing the value (Apple HIG, Pop-up buttons), so a card reads as one list with one shape of row; S and M per part as a mixer's strip (Flat's Volume settings, a DAW's channel). Replaces the segmented strips in the Accompaniment card and the popovers, and the text buttons under Versions.

### R74, versions and the accompaniment in the editor

- **R74, versions and the accompaniment in the editor** (owner, 2026-11-26: "a song can have multiple versions of itself … we should merge the accompaniment paterns in the editor so that the user can add a pattern for this specific measure that he has selected"). Why each place: the version menu stays beside the name (Flat's version list under the title; the owner's earlier ruling "the version beside the name"); its acts after a hairline, the loss last in crimson (ROWMENU's rule); Rename a centred form, the one thing a laptop centres (ui-and-mockups); the patterns at the head of the Notation panel because they act on the selection the strip above names (proximity; Band-in-a-Box's style per bar range, Flat's Insert on a selection), one row each as the Pattern library's rows, 44 high; Edit on every version since any version can now be written. Replaces "versions Accompaniment and Score, Edit only beside Score". Boards: PlayerDesk, PlayerApp, Editor, EditorLaptop, EditorDraft, EditorDraftLaptop.

### R74, the version and Edit two controls

- **R74, the version and Edit two controls** (owner, 2026-11-26: "i dont like this edit button with this accompaniment
  … inside this control"): replaces the one "Version and mode" capsule above. The version is a glass menu button
  beside the name (kit `VERSW`, as wide as "Your arrangement"); Edit a glass button right beside it (kit `EDITB`), as
  the owner's Flat screenshots put "✎ Edit ▾" in the title's group after the transport; pressed while editing, the
  same place in Play and Edit on both sizes; no Done.

### The editor's draft of a built-in song (canvas 135, ADR 0116, from "n

- The editor's draft of a built-in song (canvas 135, ADR 0116, from "no roles, no edit mode for the pages"): an editor opens it from the song's ··· Edit the original. Under the bar, a Publishing pill and the save state (Saved · not published, Saving…, Offline: not saved yet, Not saved). Publishing holds Publish… (asks, as it reaches every learner), Versions (each published one, Restore asks) and Discard changes (asks; cannot be undone). Opening, opening offline, can't open and not an editor are full-screen states.

### Source — Everything printed is edited where it prints (2026-12-04)

Owner, 2026-12-04: "you should build all the score interactions, dragging all the things possible and all other
interactions, all things on the score should be possible to edit like the other editors do". The standing rulings:
"Everything printed is editable where it prints" (ui-and-mockups, The score); "Drag a note up and down" (feedback log,
Editing on the score). Research: Flat's gestures (`flat/FLAT_SETTINGS_TOOLS_FLOWS.md` §1.2: verticalDragPitch,
horizontalDragRhythm, doubleTapUndo, tripleTapRedo, partNameDoubleTap), its loop bounds dragged
(`FLAT_PLAYER_AND_PIANO.md` §1.5, `updateLoopRegionBound`), its tutorial "You can click on all existing elements to edit
them" (§5.5 C); Dorico's pitch drag, ⌥-arrow moves by the grid and a dragged item moving rhythmically in Write mode,
graphic offsets only in Engrave (`dorico/ui-flow/APP_FLOW.md` §3.4, §4.1).

### Today (the audit of 2026-12-04) — Everything printed is edited where it prints (2026-12-04)

A notehead or grace takes the caret; empty space the nearest room; ⇧-click extends; a held finger drags the chosen bars;
a double-click writes a note at the pitch; the caret's note drags up and down by its grip; the chord row opens the chord
field, a syllable the lyrics field; clef, key and time open their palette section; the tempo mark its popover; a
section's label its menu; a staff's name its menu; the title Credits. Nothing else printed is a target: dynamics,
articulations, ornaments, slurs, hairpins, the pedal, octave lines, fingering, text, tempo changes, Roman numerals,
swing.

### Will build, one commit each — Everything printed is edited where it prints (2026-12-04)

1. **The mouse drags as the finger does** (built): a note grabbed and dragged up or down moves a diatonic step per half
   space (Flat's verticalDragPitch, Dorico's pitch drag); a drag begun off a note chooses the bars it crosses. A note
   inside the selection grabbed drags the whole selection, which stays chosen (Sibelius: "you drag the selection",
   `DRAG_INTERACTIONS.md` D0.1).
2. **Every mark a target** (built): each mark the editor writes (dynamic, hairpin, slur, glissando, octave line, expression,
   articulation, fermata, breath, caesura, arpeggio, ornament, tempo change, swing, Roman numeral, text, pedal,
   fingering) carries an id in the engraving naming its staff, beat and kind, and a target over its ink. A click or tap
   chooses it: the mark turns the selection's colour, the caret goes to its note, and the palette shows its key on.
   Delete or Backspace (the toolbar's Delete too) removes that mark alone, a slur or hairpin with its end, an octave
   line along its run; Undo brings it back. Esc lets it go. The target is the mark's ink with 6 around it, named
   "Dynamic, bar 1" in its tooltip (`MarkTargets`, read from the engraving's `k-` and `ped-` ids by `marksOf`).
3. **A mark dragged along its staff moves to the note under the pointer** (built, the pedal too; past 8 of slip; Dorico's rhythmic drag in Write mode):
   dynamics, expressions, text, tempo changes, swing, Roman numerals, ornaments and fermatas; one Undo step for the drag.
   Each step of a drag (a mark's, an end's, a chord's) is laid on the score as it was when the drag began, so what it
   passes over is kept; the drag follows the pointer even as its target is redrawn.
4. **The words edited in place** (built): a double-click on text opens the text field at its note, a double-click on a
   tempo change its Tempo change picker (a single click only chooses it, so it still drags); a tap on fingering opens
   the fingering field. A Roman numeral is read from the chord under it, so it has no field: it is chosen, moved and
   deleted as any mark. A chosen mark's words and lines take the selection's colour too.
5. **A slur's, hairpin's or octave line's ends dragged** to another note of the staff (built; Dorico's slur and hairpin
   handles in Engrave, done here on the notes): a chosen line wears a ring-coloured knob at each drawn end (read from
   its ink, so a slur's knob sits on its tip), 44 to touch, named "Slur start" and "Slur end"; dragged, the end goes to
   the nearest note of its staff, never past the other end; the line redrawn keeps its form (a crescendo stays one, an
   8va stays 8va); one Undo step for the drag. Dragged back onto its other end (within a space), the line is removed
   (owner, 2026-12-10: "the same intuitive way we should be able to disconnect them like draggin the stem or slur
   back"), as a beam is taken apart by dragging a stem away; Delete removes a chosen one too. The end grips are drawn
   over the slur's arch grip, so a short slur's ends can be grabbed.
6. **A note dragged sideways changes its length** (built; Flat's horizontalDragRhythm, Dorico's Lengthen and Shorten
   Duration): a drag that starts more sideways than upright moves the note through whole, half, quarter … 64th, a
   value every 3 staff spaces, right longer and left shorter, as setting the value with the note chosen; one Undo step
   for the drag. ⌥⇧→ and ⌥⇧← do the same a value at a time (Flat's and Dorico's keys), listed in Shortcuts. On the
   laptop's page a mouse drag over the bars is the score's (the note, or the bars it crosses), the desk around them
   still panning; the finger pans and holds as before.
7. **Touch** (built): two fingers tapped on the score undo, three redo (Flat's gesture settings doubleTapUndo and
   tripleTapRedo, `FLAT_SETTINGS_TOOLS_FLOWS.md` §1.2), a tap being every finger lifted within 300 ms and none moved
   10, so a pinch never undoes; not while a recording runs, as Undo's own rule (`useFingerTaps`). A mark held drags
   as the mouse does, its target taking no scroll.
8. **The space between staves dragged** (built; Sibelius's staff drag, "pull the left hand away from the right",
   `sibelius/score-editing/DRAG_INTERACTIONS.md` §2, S2 and S5): the mouse over the gap between two staves of a line
   turns to the row cursor, "Drag to change the space between staves"; dragged, every gap of the score follows, half a
   space at a time from 2 to 16, the same value as Layout's Space between staves, one Undo step for the drag. That
   space now shapes the score on the page, in Panorama and in the Player, not only the printed page. The grip keeps
   below the words under a staff. The finger scrolls there as before; Layout's stepper is its way.
9. **A chord symbol dragged along the line** (built; Sibelius's chord symbols moved on the score,
   `sibelius/score-editing/DRAG_INTERACTIONS.md` §5 T9; Flat's chords placed on any beat): each printed chord is a target
   named "G7, bar 2"; a tap or click opens its field as before; dragged past 8, it moves to the beat under the pointer in
   any bar of the line, passing over other chords without touching them, and replaces only a chord it is dropped on. A
   bar's first chord always stands on beat 1 (the rule of the chord row), so a chord dropped in an empty bar goes to
   its start. One Undo step for the drag.
10. **A sung syllable dragged to another note** (built; Sibelius's lyrics moved along, `DRAG_INTERACTIONS.md` §5 T8):
    each printed syllable is a target named "Syllable, bar 2"; a tap opens the lyrics field on it as before; dragged past
    8, it goes to the sung note under the pointer, its verse, hyphen and hold with it, replacing only a syllable it is
    dropped on. One Undo step. Chords and syllables share one target (`AlongTargets`): tap to open, drag along.
11. **A shadow note under the mouse** (built; Sibelius's grey shadow note in note input, Dorico's shadow notehead): with
    a mouse, a soft notehead follows the pointer over a staff, on the place and the staff position a double-click
    writes, up to six steps past the staff; it goes when the pointer leaves the bars or a button is held. Not on touch.
12. **A clef change dragged to another bar** (built; Sibelius's clef dragged along the staff, `DRAG_INTERACTIONS.md` §6
    O1): a clef change on a hand's staff, after the first bar, drags past 8 to the start of the bar under the pointer on
    its line; the notes keep their pitches and are drawn in the clef now in force; a click still opens the Clef section,
    and no click follows a drag. One Undo step. Key and time changes belong to their section and are not dragged.
13. **Bar marks open their section** (built; Flat's "You can click on all existing elements to edit them", §5.5 C;
    Sibelius's repeat structures chosen on the score, `EDITING_BY_OBJECT.md`): a segno, coda, To Coda, Fine, D.C. and
    D.S. jumps, a repeat count and a 1st to 4th ending each carry an id in the engraving (`bm-<bar>-<kind>`) and a
    target over their ink with 6 around it, named "Segno, bar 1"; a click or tap takes the caret to that bar and opens
    Barlines and repeats there, as a printed clef, key or time opens its own section.
14. **The keys move a chosen mark** (built; Sibelius gives every drag a key, `DRAG_INTERACTIONS.md` §1 and §8.2;
    Dorico's ⌥← ⌥→ move the selection and ⌥⇧← ⌥⇧→ lengthen it, `dorico/ui-flow/APP_FLOW.md` §3.4): with a mark chosen
    on the score, ⌥← and ⌥→ move it to the previous or next note of its staff, as the drag does; ⌥⇧← and ⌥⇧→ draw a
    chosen slur, hairpin or octave line's end back or on by one note, never past its start. Each press is one Undo
    step. With no mark chosen ⌥⇧← ⌥⇧→ still shorten and lengthen the note. Listed in Shortcuts.
15. **A section's start dragged to another bar** (built; Sibelius's rehearsal mark snapped to the barlines,
    `DRAG_INTERACTIONS.md` §5 T5): a section's printed name ("Verse 2"), after the first, drags past 8 to the bar
    under the pointer on its line, never onto the section before's start or the next's; the bars it leaves join the
    section before, and the system break where it stood stays, as Join with the previous section keeps it. A tap
    still opens the section's menu, and no menu opens after a drag. One Undo step.
16. **A tie chosen and taken off** (built; Sibelius's tie selected on the score and toggled off, `EDITING_BY_OBJECT.md`
    §1.8): each printed tie carries an id naming the note it reaches (`k-<staff>-<tick>-tie<midi>`) and a target over
    its arc named "Tie, bar 2"; a click or tap chooses it, the caret going to the note it holds, and Delete or
    Backspace unties it: the held note becomes two notes of that pitch, the second without the first's marks, words
    or finger. One Undo step; the Tie key ties them again.
17. **A tuplet chosen by its number** (built; Sibelius's tuplet selected by its number or bracket and deleted with its
    notes, `EDITING_BY_OBJECT.md` §1.5): each printed tuplet carries an id naming its staff, voice, first beat and count
    (`tu-<staff>-<voice>-<tick>-<num>`), and its number and bracket a target with 6 around them, named "Triplet, bar 1";
    a click or tap chooses the tuplet's notes from its first to its last, so the palette's keys act on them, Delete
    clears them to rests, and the Triplet key takes the tuplet off.
18. **⌥-click copies the chosen notes there** (built; Sibelius's ⌥-click copy, `EDITING_BY_OBJECT.md` §0 U-COPY,
    Ref p.208): with notes chosen (or the caret's note), a click with ⌥ held on a staff copies them to the place under
    the pointer, on that staff, as Paste would (Insert mode pushing the music on), without touching what Copy holds;
    the copy is chosen, so a second ⌥-click copies it on. One Undo step. Listed in Shortcuts ("⌥ Click").
19. **A double-click on a note chooses its chord** (built; Sibelius: "Double-click a notehead … selects all notes in
    the chord", `SELECTION.md` §3, Ref p.834): a double-click writes a note only on an empty place of a staff or a rest;
    on a printed notehead it chooses the whole chord there, never rewriting the note in the value now chosen.
20. **⌘⇧A chooses more** (built; Sibelius's Select More, `SELECTION.md` §4.2, Ref p.206): one note of a chord chosen
    widens to the whole chord; a note, a chord or a part of a bar widens to the whole bars it touches, on its staff.
    Listed in Shortcuts.
21. **A special barline opens its section** (built; Sibelius's barline chosen on the score, `EDITING_BY_OBJECT.md`
    §4.9): a start repeat, an end repeat, a double or a final barline is a target 20 wide over the system's staves,
    named "Final barline, bar 8", and a click or tap opens Barlines and repeats at that bar, where Single barline puts
    it back, as the bar marks do (item 13).
22. **A chosen slur flipped with ⌥F** (built; Sibelius's X on a slur, `EDITING_BY_OBJECT.md` §1.9): with a slur chosen
    on the score, ⌥F (F alone writes the pitch) turns it to the other side of the notes, above or below, read from its
    drawn arc; the side is kept with the music (MusicXML's `placement`), kept when an end is dragged, and a new slur
    takes Verovio's own side. One Undo step. Listed in Shortcuts.
23. **A chosen mark copied with R and ⌥-click** (built; Sibelius's Repeat and ⌥-click copy on any object,
    `EDITING_BY_OBJECT.md` §0 U-R and U-COPY): with a dynamic, articulation, ornament, text or other mark of one note
    chosen, R copies it to the next note of its staff and ⌥-click to the note nearest the click on that staff; the
    copy is chosen, so R again carries it on, and the note's own marks are kept. One Undo step each.
24. **⌘⌥← ⌘⌥→ swap a note or chord with its neighbour** (built; Sibelius's swap with the previous or next note or
    rest, Ref p.833, `DRAG_INTERACTIONS.md` §1): the note or chord at the caret trades places with the one before or
    after it on its staff and voice, a rest counting as one (cut at the barline); each keeps its length, marks and
    words, the caret going with the chosen one, so pressing on walks it along. One Undo step. Listed in Shortcuts.
25. **Several marks chosen at once** (built; Sibelius's multiple selection, `SELECTION.md` §1 and §3, and Select More on
    a text or line, §4.2): ⌘-click (Ctrl on Windows) on a mark adds it to the chosen marks or takes it out, all in the
    selection's colour; ⌘⇧A with a mark chosen chooses every mark of its kind on its staff (every pedal mark for the
    pedal); Delete removes them all in one Undo step. Any other act goes back to the one mark first chosen, and the
    ends' knobs show only while one line is chosen. Listed in Shortcuts.
26. **A repeat ending's end dragged** (built; Sibelius's 1st- and 2nd-time bars lengthened by dragging the end,
    `EDITING_BY_OBJECT.md` §2.5): the right end of a printed 1st to 4th ending is a grip 20 wide, the ↔ cursor, "Drag
    to lengthen or shorten the ending"; dragged past 8, the ending covers the bars up to the barline nearest the
    pointer on its line, never fewer than its first bar and never over a bar that carries another ending. One Undo
    step. A click on the ending still opens Barlines and repeats.
27. **⌥F flips a note's stem** (Sibelius's X on a note, `DRAG_INTERACTIONS.md` §3 N7: "Use X to flip"): with notes chosen,
    or the note at the caret, ⌥F turns each chord's stem to the side opposite the one drawn (voice 2 down, voice 1 up
    beside it, else by the clef's middle line); pressed again, the stem goes back to its own side. A note under a beam
    turns the whole beam, judged by all its notes, from any of them (Sibelius: "flip one note … the beam", Ref p.461),
    and the engraving gives a beam the side set on its first note that has one. The side is kept with the music, saved
    and written to MusicXML as `<stem>`; a chosen slur is flipped by the same key (item 22). One Undo step.
28. **⌥F flips a chosen articulation** (Sibelius's X on articulations, Ref p.479): with a staccato, staccatissimo,
    accent, tenuto, portato or marcato chosen on the score, ⌥F moves the note's articulations to the other side of the
    note, read from where they are drawn; kept with the music (MEI `place`, MusicXML `placement`) and gone with the last
    articulation. One Undo step. Fermata, breath mark and caesura keep their own place.
29. **⌥F flips a chosen tie** (Sibelius's X on a tie, Ref p.491): with a tie chosen on the score (item 16), ⌥F turns
    its arc to the other side, read from its drawn arc; every tie of that held note follows, and the side is kept with
    the music (MEI `curvedir`, MusicXML `orientation`). One Undo step.
30. **The chord and lyrics fields walk along with Space** (Sibelius: chord symbols Space to the next beat, Tab to the
    next bar; lyrics Space and ⇧Space to the next and previous note, `DRAG_INTERACTIONS.md` §1 and §5 T8; Dorico's
    chord popover the same): in the chord field Space writes the chord and goes to the next beat, ⇧Space the beat
    before, Tab the next bar's first beat, ⇧Tab the bar before; in the lyrics field ⇧Space goes back a note as Space
    goes on.
31. **Flip in the palette** (Flat keeps flip in its slur and tie tools, `FLAT_SETTINGS_TOOLS_FLOWS.md` §3.4 "flip tie;
    slur placement Auto / Above / Below"): Articulations carries Flip after Slur, the up-and-down glyph, named "Flip"
    with ⌥F in its tooltip; it does what ⌥F does (items 22 and 27–29), so the phone, with no keyboard, turns a stem,
    slur, tie or articulation too. Greyed, "Choose a note, slur, tie or articulation.", when nothing chosen can flip.
    Drawn on the Editor boards (canvas v987).
32. **A courtesy accidental** (Flat's ⌥= "toggle courtesy", `FLAT_SETTINGS_TOOLS_FLOWS.md` §3.3–3.4; Sibelius's
    parentheses on one accidental, `NOTE_ANATOMY_EDITING.md` §7): with notes chosen, or the note just written, ⌥= or
    the Courtesy accidental key in Pitch (after Enharmonic spelling, which moves there beside the double sharp and flat,
    as the board draws them) prints each note's accidental in brackets even where the key or the bar already gives it,
    (♮) on a B in G major; pressed again, the brackets go. Kept with the note (`?` after its pitch in the saved
    music), written to MusicXML as `<accidental parentheses="yes">` and read back from it. One Undo step. Listed in
    Shortcuts.
33. **The keys reach a note's marks** (Sibelius: ⌥↑ ⌥↓ "next higher or lower note within the chord, then … the
    nearest articulation"; Dorico's ↑ ↓ and ⌘↑ ⌘↓, `SELECTION.md` §3): ↑ walks the chord at
    the caret up its notes and, past the top one, on through the marks printed at that note, the articulations first,
    then the ornament, arpeggio, glissando, slur, hairpin, octave line, dynamic, expression, tempo change, swing,
    Roman numeral, text and pedal; ↓ walks back, the first mark returning to the top note. A mark reached so is chosen
    as a click chooses it (Delete, ⌥← ⌥→, R). Past the chord's end ↑ ↓ go on to the staff above or below; ⌘↑ and
    ⌘↓ go there at once. Listed in Shortcuts as two rows.
34. **A chord symbol respelled** (Sibelius's Respell Chord Text, "cycles spellings", `EDITING_BY_OBJECT.md` §4.3):
    with the caret on a chord symbol, ⌥= or the Enharmonic spelling key in Pitch respells its root as a note's
    spelling is turned (C♯7 to D♭7, C to B♯, back again), an altered bass with it (D♭/A♭ to C♯/G♯); the key is on
    there as with a note chosen. One Undo step.
35. **The caret's chord named** (Sibelius's status bar, "harmony of the selected notes, shown as a chord symbol",
    `SELECTION.md` §9): the caret's spoken line ends with the chord its notes make, read by the Chord finder's naming,
    "Right hand · Bar 2, beat 2 · G3 B3 D4 F4 quarter · G7"; one note of the chord chosen, or fewer than three tones,
    names none.
36. **A slur, hairpin or octave line grows as notes are written** (Sibelius: "S starts a slur. It auto-extends with
    each new note until you enter a rest or press ⇧S", `NOTE_INPUT.md` §16, Ref p.304; H and L the same; Dorico's
    Start Slur and Stop Slur, `SHORTCUTS_BY_MODE.md`): with the caret after the note just written and nothing after it
    in its bar, ⇧S (or the crescendo, diminuendo or octave line's key) starts the line on that note and its key stays
    on; each note written after it on that staff carries the line on to it, in the note's own Undo step; the same key
    again, a rest, Esc, a click elsewhere or another staff ends it. Where notes follow the caret the key draws the line
    over them as before.
37. **A mark dragged onto another staff moves there** (Sibelius: "Dragging it far enough to touch another staff
    re-attaches it", `DRAG_INTERACTIONS.md` D0.6; ⌥-click copy across staves, `EDITING_BY_OBJECT.md` §0 U-COPY): a
    mark that moves along its staff (item 3) dragged up or down until it is nearer another staff of its line than its
    own goes to that staff's note nearest the pointer, a melody's dynamic onto the right hand, say; the caret and the
    chosen mark go with it. ⌥-click with a mark chosen copies it to the clicked staff's nearest note the same way. The
    pedal keeps to the piano. One Undo step for the drag.
38. **A bar repeat or multi-bar rest opens its section** (Sibelius's repeat bar and multirest chosen on the score,
    `EDITING_BY_OBJECT.md` §1.19 and §4.14): a printed one- or two-bar repeat sign and a multi-bar rest carry an id
    on each staff (`bm-<bar>-barRepeat-<staff>`, `bm-<bar>-multiRest-<staff>`) and a target over their ink with 6
    around it, named "Bar repeat, bar 18" and "Multi-bar rest, bar 18"; a click or tap takes the caret there and
    opens Bars, where the same key, on, takes it off, as the other bar marks (item 13).
39. **⌘⇧⌥↑ ⌘⇧⌥↓ step to the other voice** (Sibelius: "Highest or lowest note in the next used voice on the same
    staff", `SELECTION.md` §4.1, Ref p.205): on a hand's staff that has other voices, ⌘⇧⌥↓ takes the caret into
    the nearest written voice below (2, 3, 4) and ⌘⇧⌥↑ into the nearest above, at the note sounding at the caret or the nearest before it, choosing the note of
    a chord nearest the other voice (voice 2's top, voice 1's bottom); what is written next goes into that voice, as
    V sets it, and the spoken line names it ("Left hand · Voice 2 · Bar 1, beat 1 …"). Listed in Shortcuts.

### Source — F8 · Voices on a staff, and F9 · Cross-staff notes

- Research F8 and F9 (`piano-data/.claude/skills/owner-way/references/feedback-log.md`, Score editor, loop round 61): Flat's V and ⇧V, Dorico's ⇧V Create Voice; Dorico's cross-staff,
  "piano music needs it constantly" (`PIANO_TRAINER_VS_DORICO.md` §5 M1, M2).
- Loop round 61 (2026-11-17): the research's last two editor items.

### A beam joined on an arranged piano part (2026-12-10)

Cum va fi's piano, a join between two printed eighths made Undo light up and changed nothing. Two causes, both fixed:
the draft filled an unwritten bar from the arrangement without the tune (`performed`, `tune: false`) while the score
printed it with the tune copied into the right hand (`arrangeDraft`, `tune: true`), so an edit landed on notes not
shown; both now arrange with the tune, and the draft's notes are exactly the printed ones (951 and 676 on Cum va fi,
none on one side only, and a write and read keeps them). And the second stem was the same note's tied half (a quarter
from the half beat prints as two eighths tied over the beat): a drag onto a tied half now says "That stem is the same
note, tied over the beat: a beam can’t join a note to itself" and changes nothing (`EditorSheet`, `beamTiedHalf`).

### Ties and slurs drawn from a ring handle (2026-12-10, redrawn)

The owner's pen-and-paper ask ("drag the slur onto another notes to connect them"), redrawn after "this slur i alos
dont very like how it look it is also very misleading": a drawn arc beside the note read as a printed slur. No editor
draws a mark-shaped grip (MuseScore, Dorico, Flat, Sibelius create from a selection by key or button, then edit by
plain handles). So the chosen note carries one handle, the same as a chosen slur's ends: a hollow ring, 8 across,
1.5 in the selection's ink on the paper, level with its lowest head at its right (clear of the dynamics under the
staff; hidden while a mark is chosen), filled while dragged, 32 to touch, titled "Drag to a note: tie or slur". Dragged, a thin pen line follows the
pointer; dropped within 14 of a notehead on the same staff, it ties (next note, same pitch) or slurs the notes between
(`tie`, `line: 'slur'`), one Undo; elsewhere, nothing. Shift+S still slurs the chosen notes.

### A tuplet made from a chosen note (2026-12-10)

Found in the loop: Triplet on a chosen quarter only shortened it to a triplet quarter, so the notes after it fell off
the triplet grid and the bar printed dotted values under one 3. As Sibelius ("after selecting the first note, which must
have the tuplet's unit length … the correct number of rests is created"): the chosen note becomes the group's first,
and the rest of the group's span (the note's tuplet length times the tuplet's number, to the end of the music at most)
is cleared to the tuplet's rests, one Undo. A passage of several chosen onsets only takes the tuplet value, as before.

### Hairpins from a dynamic's handle (2026-12-10, redrawn)

The owner: "i dont like this crescendo or diminuendo how it is done because it is very misleading". The < and > wedge
grips under a chosen note read as printed hairpins or accents, and are removed. A hairpin is made as the reference
editors make it: from chosen notes by Shift+, (crescendo) or Shift+. (diminuendo), or the palette's Crescendo and
Diminuendo; and, as MuseScore's only drag that creates one, out of a chosen dynamic: its ring handle at the
dynamic's right, on the hairpin's line (`HairpinGrip`), dragged to a later note of the staff, draws a hairpin to it: a crescendo, or a diminuendo with Shift held, one Undo. A chosen slur or hairpin is drawn whole in the
selection's ink with a hollow ring handle at each end (the slur's tips, the hairpin's start and end), the one held
filled (Dorico's Write mode); curve handles stay out (engraving detail).

### Beams drawn stem to stem (2026-12-10)

The owner's ask for pen-and-paper gestures ("drag from the top of the leg of the note to another top of the leg of the
notes to connect them like the 8th notes are connected"): every flagged or beamed note's stem tip is a 20 target (a
dot in the selection's ink on hover, a crosshair, titled "Drag to another stem to beam the notes"); a drag from it draws a pen
line in the selection's ink, and released within 16 of another stem tip on the same staff it chooses the notes between and beams them
(`beam: 'join'`), one Undo; released more than 24 away from a beamed note's own tip and near no other stem, it takes that note out of its beam
(`beam: 'break'`, Break a beam · Drag a stem away, v1086); dragged across its own note (past the head on the far side) it flips the stem (`stem`, Flip a stem · Drag it across
the note); every stemmed note has a tip, beaming only between flagged or beamed ones; released elsewhere it does
nothing. Stem tips come from Verovio's `g.stem` with a `g.flag`
or inside a `g.beam` (`Column.tip`, `StemTips`). Keyboard shortcuts › On the score lists it, with Move a mark (Drag),
Attach it to another note (⇧ Drag) and Move a slur's end to a note (Drag its end). Canvas v1085.

The owner, 2026-12-10: "the drag this steam to another beam doesnt work … i though of something like this point for the
drag the steam". The chosen note's stem tip shows that point: the same hollow ring as every other handle (8 across,
1.5 in the selection's ink), on the board and in the app; other tips keep their dot on hover. Found broken: a drop on a
stem with a quarter note, a longer note or a rest between did nothing and said nothing. It now changes nothing and says
"A beam can't cross a quarter note, a longer note or a rest". On Cum va fi's piano part, arranged from its chords, a join
between adjacent groups enabled Undo but changed no beam: to check (queued).

### Ties into each ending (2026-12-09)

Flat's changelog (Nov 3, 2026): a note held at the end of a repeated passage is tied into each repeat ending, as most
scores print it. Tie (`,`) on the last note before a 1st ending ties it into the 1st ending's note and marks the same
pitch at the head of each later ending `tieIn` (`notes.ts`, `laterEndings`), drawn as a tie from the ending's barline
into the note (MEI `<tie tstamp="0" endid>`). Playback holds the note on every pass (`heldIntoEndings`, unfolded
repeats). MusicXML writes the tie-in as a tie stop with no start, and reads an unpaired stop as one. The look is
Verovio's tie; no control changes, so the canvas, whose score has no endings, is unchanged.

### Stem up and Stem down (2026-12-09)

Flat's changelog (Nov 23, 2026): Stem up and Stem down buttons in the Pitch and Representation section, K flipping the
stem. Pitch and representation gains Stem up and Stem down after Cross to lower staff: each sets the chosen notes'
stems, and their beamed group's, to that side and keeps it (`stemsTo`, `{ type: 'stem', side }`); Flip (⌥F) still
swaps a stem or returns it to the engraver's choice. No key of their own: ⌘⇧⌥↑ and ⌘⇧⌥↓ step between the voices. Grey with
"Choose a note" while no note is chosen. Canvas v1073.

### F9, Cross-staff

1. **Model.** `DraftNote.cross?: true`: drawn on the other piano staff, still its hand's (heard, fingered and
   scored as written). `BarNote.crossing` is the finger crossing (a thumb passing under), not this: a new `cross`
   goes through `HandNote`, `PerformanceNote`, `TimedNote`, `BarNote` and `WrittenNote` to MEI's `@staff`.
2. **Keys.** Dorico's N "Cross to upper staff" and M "Cross to lower staff" (⌘⇧↑ ⌘⇧↓ when the letters play the
   piano) on the notes chosen of the piano's two staves.
3. **Palette.** Two keys in Pitch after the octave pair, greyed off the piano's staves with "Available on the
   piano staves only. Select a note on the upper or lower staff." (the Fingering field's `reason.hand`).
4. **Canvas first,** as F8: two keys after Pitch's octave lines on the four editor boards and a "Crossed to the
   lower staff" state (canvas v374).
5. **Built (2026-11-17).** Saved as `C4*`. Checked in the browser: bar 2's left-hand note, N, engraved on the
   upper staff with its stem from the lower; M brings it back.

### F2. One disabled look (high, part of F1) (built, e5587c708)

- **Research.** Flat's editor tools grey by colour token, not opacity: icon `--icon-general-secondary-disabled`,
  `cursor: not-allowed`, hover suppressed; opacity (.4/.5) only on cards and sliders
  (`FLAT_UI_SHELL_AND_MOTION.md` §2.3).
- **Change.** One rule in `ToolKey` and `SignTile`: `aria-disabled:text-muted-foreground/40
aria-disabled:cursor-not-allowed aria-disabled:hover:bg-transparent`; no opacity on the cell, so the ruled table's
  hairlines stay full strength.

### Today

Phone: ✕ and Done both, then a filled piano circle, a filled honey Play, Undo, Redo and the gear, all in one row with
two filled circles; the score; a palette with durations over a row of icon-only category tabs; the piano.
Files: `src/pages/score-editor`, `src/widgets/score-view`, `src/features/edit-score`.

### Will build (drawn, canvas [The ideal Songs](https://claude.ai/artifact/Ana84hFnmzQCBFuvNZRmXB), row 3)

1. **Bar**: Done (the one way out), then at the right Undo, Redo, a hairline, **Piano keys** (a toggle that fills),
   **Play** (the only coloured button; becomes Stop), **···** = Score settings: Instruments and staves, Page layout,
   Playback sound, MIDI keyboard. No ✕.
2. **The score**: the title and credits as printed (tap = Title and credits), "Verse · ♩ = 80", the systems with chord
   symbols and bar numbers; the selected note boxed in blue.
3. **Palette, phone**: a white sheet with a grip. Folded: one scrollable row of the current category's tools over a
   segmented row of **named** categories: Notes · Accidentals · Articulation · Dynamics · Bar · Text. The grip opens
   every section in one scroll (Flat's way), the score shrinking above it.
   - Notes: rest, whole to 32nd, dot, tie, triplet. Accidentals: double flat to double sharp. Articulation: staccato,
     accent, tenuto, marcato, fermata, slur, arpeggio. Dynamics: ppp to fff, crescendo, diminuendo. Bar: time
     signature tile (3/4), key signature, clef, start and end repeat, double barline, add a bar, tempo. Text: chord
     symbol, lyrics, text, Roman numeral, rehearsal mark.
4. **Piano** under the palette when on, C4 marked, the entered note's key lit.
5. **Laptop**: the page in the middle on white; the palette docked at the right, every section in one scroll; the piano
   from the bar under both.

### Canvas 123 (2026-11-11): the editor is the Player in Edit

Owner: "all pages except the chord finder and song player should be refactored … the must time you need to spend on
the editor and songs and practice pages"; CLAUDE.md: "the Player's score in Edit mode, sharing its bar and transport".

- **Bar:** the Player's glass bar: ✕, a **Play · Edit** switch in the middle, Undo, Redo and ··· (Score settings) at the
  right. Done goes: the switch to Play is the way back to listening, ✕ the way out. This replaces R39-3's "Done, no ✕".
- **Selection strip** heads the palette: "C5 · half note" over "Bar 4 · beat 1 · “sweet”", then Delete, Piano keys and
  the one honey button, Play from here.
- **Palette:** seven named categories (Notes, Accidentals, Articulations, Dynamics, Lines, Bar, Text); notes, rests, tie,
  slur and grace drawn as engraved icons, not font glyphs; 48 tiles, each with its name and shortcut as a tip. Folded on
  a phone to one row under the categories; the grabber (44 high) opens every section in one scroll.
- **Keys** under the palette on a phone (112 high), under the score on a laptop, the selected note lit.
- **Laptop:** no sidebar; the page in the middle, the palette docked at the right (380), every section in one scroll.
- **··· Score settings:** Instruments and staves, Page layout, Playback sound, MIDI keyboard; Export, Print. Title, key,
  time and tempo are edited on the score.

### References (2026-11-08)

The reference apps each page was refactored to, in the calm language (owner: "refactor them properly and look at
the example apps and websites"):

- Score editor: Flat (named category tabs over their tools), Sibelius for iPhone (Back, Play, Undo in one bar).
- The palette's look, Flat's value for value: `palette-flat-look.md`.

### 2. Data to import — Open from research

| File (`piano-data/research/_shared/app-ready-data/`) | Use                                                                                                                             | Target in our code                                                                                                                                                                       |
| ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `engraving-defaults-verovio.json`                    | Dorico 6's 21 line thicknesses in staff spaces, as Verovio's `engravingDefaults`; spacing `spacingStaff 12`, `spacingSystem 20` | `src/shared/ui/score/verovio/toolkit.ts` (the screen options at l.105-121 set `spacingSystem: 4`, Dorico's 10 spaces is 20); check every field against the installed Verovio types first |
| `tempo-words.json`                                   | Each word's own BPM (Adagio 66, Andante 80, Moderato 108, Allegro 140, Presto 172…) where a word is chosen on the dial          | `src/shared/lib/music/tempo-words.ts`: a `bpm` per `TempoTerm`, used when the tempo ruler lands on a word (today the range's `from`)                                                     |
| `clefs.json`, `octave-lines.json`                    | Names and octave transpositions to check ours (17 clefs, 4 octave lines)                                                        | `editor.clef.*`, `lines.*`; 22ma and 22mb added after 15mb, Loco a technique word (2026-12-10)                                                                                           |
| `ornaments.json`                                     | `realisation` steps (Mordent `0,1`, Turn `1,0,-1`, Inverted turn `-1,0,1`)                                                      | a check of `src/shared/lib/schedule/marks.ts`'s ornament playback                                                                                                                        |

### Join beams and No beam (medium) (built 2026-12-09)

**Research.** Flat keeps Force beaming and Force unbeaming in Pitch and representation (`FLAT_SETTINGS_TOOLS_FLOWS.md`
§187, `toggleForceBeam`, `toggleForceUnbeam`); MuseScore's beam properties are Join beams and No beam; Sibelius's
keypad has Start beam and No beam (`NOTE_ANATOMY_EDITING.md` §5). The editor beamed by the meter alone.
**Built.** Pitch and representation ends with Join beams (♫) and No beam (♪), greyed until a note is chosen and pressed
while every chosen note carries it. Join beams beams each chosen note to the one before it, past the beat's group;
No beam flags the chosen notes alone; a second press takes either off. A note keeps it as the mark `beam` or
`nobeam`; the engraving, MEI and MusicXML follow one `beamPlan`.

### Regroup rhythms (medium) (built 2026-12-09)

**Research.** MuseScore's Tools › Regroup rhythms rewrites the chosen notes and rests by the time signature; Flat's
beaming options keep "Custom auto beaming" beside Force beaming (`FLAT_SETTINGS_TOOLS_FLOWS.md` §3.4). In this editor a
tied note is one note, split and tied by the engraving at the beat and the bar's middle, and a rest is the gap
between notes, so both already follow the meter; what a learner can set against it is the beaming.
**Built.** Pitch and representation's Regroup rhythms, after No beam: the chosen notes' Join beams and No beam are taken
off, so they beam by the time signature again. Greyed with "Select one or more notes first." until notes are chosen,
and with "The chosen notes already follow the time signature." when none carries a beam of its own.

### A recording written as Sibelius's Flexi-time writes it (medium) (built 2026-12-09)

**Research.** Sibelius's Flexi-time (Reference p.336, p.347–351; `TAKEAWAYS.md` 6–8) ignores notes shorter than 10
ticks of a 256 quarter, writes the sustain pedal it heard as pedal marks, and marks a note released before 35 % of
its value staccato (tenuto past 110 %). A take kept its pedal presses, but Save to score and MIDI import dropped them,
and every stray touch became a note.
**Built.** Save to score leaves out a stray touch of a recording, a note held under 10/256 of a beat or struck softer
than velocity 8; a MIDI file's import quantises the same way but keeps every note, as written (owner, 2026-12-12:
an import never leaves music out); a note released before 35 % of the time to the next onset, when that is longer than
one grid step, is written to the next onset with a staccato; the sustain pedal's presses are written as Ped. and its
release on the grid, replacing the pedal marks inside the bars written, whenever a piano staff is written. Tenuto is
not marked: a note is written as long as it is held, so a note held past its value is simply the longer value.

### Halve and Double durations (low) (built 2026-12-09)

**Research.** Dorico's Write › Halve Note Durations and Double Note Durations (`dorico/ui-flow/COMMANDS.md` §821–822,
`EventEdit.DurationHalve`, `DurationDouble`, no default key) and MuseScore's Tools › Halve and Double durations.
**Built.** Pitch and representation gains Halve durations (♩÷2) and Double durations (♩×2) after Invert: the chosen
notes keep their first onset and every onset and length after it is halved or doubled, ties and marks kept. Doubled
music writes over what it now covers, as Dorico does outside Insert, and adds bars where it runs past the end; halved
music leaves rests where it was. Halve greys with "The chosen notes are too short to halve." when a note is already
the shortest value; both grey until a note is chosen.

### Notes out of range (medium) (built 2026-12-09)

**Research.** Sibelius's View › Note Colors › Notes out of Range colours a note bright red outside the instrument's
professional range and dark red outside its comfortable range (Reference p.226, `sibelius/library-data/INSTRUMENTS.md`
§165); Dorico colours them in Write mode from each instrument's standard and advanced range
(`dorico/data-model/DATA_MODEL.md` §77; `PIANO_TRAINER_VS_DORICO.md` M5: "grep = 0").
**Built.** In Edit, a note past its instrument's comfortable range is dark red, past its professional range red
(the notehead, stem and accidental), from Dorico's ranges in `instruments-en-ru.json` (the piano A0 to C8, the six
voices, Flute, Clarinet, Guitar, Violin, Viola, Cello); a staff that is not a known instrument is never coloured.
View's On the page gains Notes out of range, on at first, in the editor alone (`scoreView.outOfRange`, Settings 67):
the Player and every print show the notes in ink.

### Articulations from Sibelius's keypad (medium) (built 2026-12-09)

**Research.** Sibelius's keypad layouts 4 and 5 (`sibelius/ui-flow/KEYPAD.md`: Up-bow, Down-bow, Plus, Fermata,
Tri-pause, Square pause; Scoop, Fall, Doit, Plop), Flat's Articulations (Doit, Fall-Off, Plop, Scoop) and Bowed
strings (Up bow, Down bow) (`FLAT_SETTINGS_TOOLS_FLOWS.md` §3.1), Dorico's Holds and pauses (Short Fermata, Long
Fermata) and Jazz articulations (`dorico/palettes/PALETTES.md`).
**Built.** Articulations gains Short fermata and Long fermata after Fermata, then Up-bow, Down-bow, Stopped (+),
Open (o), Scoop, Plop, Doit and Fall before Breath mark, on both sizes, each named in the score's labels and saved
with the song. A fermata, a bow, Stopped or Open, Scoop or Plop, and Doit or Fall each replace the other of their
kind when added. The short fermata prints angular and holds the note 1.25 times, the fermata 1.5, the long fermata
square and 2 times. Scoop and Plop lead into each notehead of the chord from below and above, Doit and Fall leave it
upward and downward, drawn after Verovio engraves (it has no glyph for them), chosen and deleted on the score as any
mark. MusicXML writes and reads them: the fermata's shape (angled, square), `<technical>` up-bow, down-bow, stopped,
open (and open-string), `<articulations>` scoop, plop, doit, falloff.

### Four-stroke tremolos and Remove articulations (small) (built 2026-12-09)

**Research.** Flat's Ornaments: 1- to 4-beam tremolo and 2-note tremolo with 1 to 4 beams
(`FLAT_SETTINGS_TOOLS_FLOWS.md` §3.1); Sibelius's keypad layout 4, 0 Remove articulations
(`sibelius/ui-flow/KEYPAD.md`).
**Built.** Ornaments' tremolos run one to four strokes, single and two-note, the fourth "Tremolo, four strokes
(64ths)", played in 64ths, saved and read in MusicXML. Articulations ends in Remove articulations, which takes every
articulation off the notes chosen in one step (Undo puts them back); greyed while none of them carries one.

### Four-bar repeat (medium) (built 2026-12-09)

**Research.** Sibelius's keypad layout 5: Repeat Bar, 2 bar Repeat Bar, 4 bar Repeat Bar (`sibelius/ui-flow/KEYPAD.md`);
2- and 4-bar repeats centred on the barline between their bars (Reference p.488).
**Built.** Bars gains Four-bar repeat after Two-bar repeat (and the board draws Page break, the bar repeats and
Multi-bar rest, which the app had and it lacked). The four bars take the four before them and print as one sign with
its 4, moved after Verovio engraves onto the barline between the second and third bars; a run that crosses a line
prints the sign at the start of its first line. Saved, carried in MusicXML (`measure-repeat` 4) and the chart (`%%%%`).
A repeat no longer fails to save when a note from the bar before holds into the repeated bar: that note is cut at the
barline. Repeated bars match without their words, so a verse's bars repeat as a sign.

### Breve and triple dot (small) (built 2026-12-09)

**Research.** Sibelius's keypad layout 2 (More notes, F8): Double whole note (breve), Double dot, Triple dot
(`sibelius/ui-flow/KEYPAD.md`); Dorico's durations run to the breve.
**Built.** Notes gains Breve before Whole note and Triple dotted after Double dotted, on the board and in the app's
note keys. A breve longer than its bar is tied across the barlines as any long value; a triple-dotted value is seven
eighths more than itself. The caret line names them ("G4 breve", "B4 triple-dotted quarter"); MusicXML carries
`breve` and three dots.

### Type a tempo, a key, a time signature (built 2026-12-09)

**Research.** Dorico's popovers (`dorico/ui-flow/APP_FLOW.md`, Write mode: ⇧T tempo, ⇧K key, ⇧M meter; typed codes
such as `q=96`, `Allegro`, `Eb`, `f#`, `3/4`, `c`); Sibelius's typed tempo text. Owner, 2026-12-09: "did you port
every features from the other editors … the adding chord popup and other popups". Replaces the Decided-against row
that kept the popovers out. The popovers take Dorico's keys.
**Built.** Bars gains Type a tempo (⇧T) after the tempo marks, Key signature Type a key (⇧K), Time signature Type a
time signature (⇧M): each opens a field over the caret (`TypedFields.tsx`, the sheet's one field). Tempo reads
`q = 96`, `h. = 60`, `♩=80`, `96`, a tempo word alone (its range's middle) or both (`Andante q = 76`); key reads
`Eb`, `E♭`, `F#m`, `f#` (lower case is minor, as Dorico), `B flat minor`; time reads `3/4`, `C` (common), `C|`
(cut). Enter writes and closes, a code it cannot read keeps the field open; Esc closes. The parsers are
`shared/lib/music/typed.ts`.

### Organ (built 2026-12-10)

New instrument holds Organ after Guitar (owner, 2026-12-09: "such exuses are not correct"; the board's list), as
Dorico's and MuseScore's organ manuals: it adds two staves named Organ, treble then bass, under one brace with
barlines through, named once (Org. on later lines), the instrument's range C2 to C7 comfortable; its minus takes the
pair away in one step, and Undo brings it back. No saved field marks the pair: any two adjacent staves of one name,
the lower in a bass clef and the upper not, print as one instrument under a brace (MEI's nested `staffGrp
symbol="brace"`), as Dorico groups a keyboard instrument's staves; a staff renamed or moved apart prints alone again.
MusicXML writes the pair as one part of two staves before the piano's; on import the last two-staff part is the
piano, so an organ before it reads back as its two named staves. It sounds as the app's one piano voice, as every
instrument does. Board: New instrument on EditorLaptop, EditorDraftLaptop, Editor, EditorDraft (already drawn).

### Lines (built 2026-12-10)

After the brackets, Articulations holds Line, Dashed line, Line with arrow, Dashed line with arrow and Wavy line
(Dorico's `line-styles.json`: Solid line, Dashed line, Solid line with solid arrowhead, Dashed line with solid
arrowhead, Wavy line), as Dorico's Lines panel and MuseScore's Lines palette, for a direction (a voice moving on, a
gradual change) drawn over the staff. They are more styles of the bracket mark (`bracket`, saved `ln`, `ln-`, `ln>`,
`ln->`, `ln~`), toggled, chosen, dragged, stretched and deleted alike (named "Line, bar 3"). Verovio engraves them as
a `bracketSpan` whose `type` is the style; `svg-lines.ts` then takes off its hooks and draws the line dashed, with a
solid arrowhead six strokes long at its end, or as a wave half a space high every half space, on every page the score
is drawn (the sheet, prints, images and PDF). MusicXML writes them as `<bracket>` with `line-end` none or arrow (at the
stop) and `line-type` solid, dashed or wavy, and reads them back. Board: Articulations on Editor, EditorDraft,
EditorLaptop, EditorDraftLaptop.

### Brackets (built 2026-12-10)

Articulations holds Bracket, Dashed bracket and Dotted bracket after Slur (owner, 2026-12-09: "add features from the
musescore dorico flat sibelius"; Dorico's `line-styles.json`: Solid line with inward-pointing hooks, Dashed line
(short) with inward-pointing hooks), as Dorico's Lines panel and MuseScore's Lines palette, for a phrase or a group
marked over the staff. It toggles over the chosen notes, else from the caret to the bar's end, as the octave lines
do: each note carries `bracket` (saved `bkt`, `bkt-`, `bkt.`), a run of the same style is one line, kept through ties;
MEI's `bracketSpan` (func analytical, lform solid, dashed or dotted), MusicXML's `<bracket line-end="down">` with its
`line-type`, both ways. A printed bracket (named "Line, bar 1") is chosen, dragged in both axes, its ends stretched and
deleted as an octave line is. Board: Articulations on Editor, EditorDraft, EditorLaptop, EditorDraftLaptop.

### Triple flat and Triple sharp (built 2026-12-10)

Pitch holds Triple flat and Triple sharp after Double sharp (owner, 2026-12-09: "such exuses are not correct"; Dorico's
`accidentals.json`, its 12-ET western set), as Dorico's and MuseScore's accidentals: the chosen notes take three flats
or three sharps on their letter and sound three semitones off it. The kernel's accidental runs −3 to 3, spelled
♭𝄫 and ♯𝄪 (the caret's line says D♯𝄪4), MEI's `tf` and `ts`, MusicXML's `triple-flat` and `triple-sharp` with an
alter of ±3 both ways; interval spelling still stops at doubles, so no scale or chord is spelled with a triple. A saved
run's staff note keeps ±3. Board: Pitch on Editor, EditorDraft, EditorLaptop, EditorDraftLaptop.

### 22ma, 22mb and Loco (built 2026-12-10)

Pitch's octave lines run 8va, 8vb, 15ma, 15mb, then Ventiduesima alta (22ma) and Ventiduesima bassa (22mb) (owner,
2026-12-09: "such exuses are not correct"; the spec had left them out as "nothing to add for a pianist"), as
Sibelius's, Dorico's and MuseScore's lines: three octaves, written 36 semitones from where they sound, Verovio's
`dis="22"`, MusicXML's `octave-shift size="22"` both ways, the tiles Bravura's `ventiduesimaAlta` and
`ventiduesimaBassaMb`. Loco joins the technique words after ord. ("Play at the written pitch again"), as Sibelius's
Technique text, read from MusicXML's words "loco". Board: Pitch on Editor, EditorDraft, EditorLaptop,
EditorDraftLaptop, which also drew 15ma and 15mb for the first time.

### Turkish and Persian accidentals (built 2026-12-10)

Pitch, after the quarter tones, holds the Arel-Ezgi-Uzdilek accidentals of 53-EDO Turkish music, as Dorico's
53-EDO Turkish accidental system (`accidentals.json`): Koma, Bakiye, Küçük mücenneb and Büyük mücenneb, sharp then
flat, each a tile of its SMuFL sign (E440–E447) at the accidentals' size. A koma replaces the note's sharp, flat or
quarter tone on its natural letter and toggles off when pressed again; it sounds 1, 4, 5 or 8 commas of 1200/53 cents
from the natural, prints through Verovio (MEI `ks`, `bs`, `kms`, `bms` and the flats), and travels in MusicXML as its
alter in semitones with `<accidental smufl="accidentalKomaSharp">other</accidental>`, read back the same. The
17-EDO Persian Sori and Koron follow them, as Dorico's 17-EDO Persian system: a step of 1200/17 cents up or down,
MEI `sori` and `koron`, SMuFL E461 and E460. All ten are one table in the kernel (`MICROTONES`, its cents, MEI and
SMuFL), saved on the note as `mt:<kind>`.

### Quarter tones: Stein-Zimmermann or Arrows (built 2026-12-10)

Layout › Accidentals ends in Quarter tones, Stein-Zimmermann (the default: the reversed flat, the one-stroke and
three-stroke sharps) or Arrows (Gould's: a natural, sharp or flat with an arrow up or down), as Dorico's accidental
systems for quarter tones (`accidentals.json`). The song's own, kept in its layout; Verovio draws both (MEI `nu`,
`nd`, `su`, `sd`, `fu`, `fd`); the sound is unchanged. 53-ET Turkish and 17-ET Persian are their own section above.

### Feathered beams (built 2026-12-10)

Sibelius's keypad (Feathered beam accel. and rit.), Dorico's and MuseScore's feathered beams. Beams' keys after the beam keys: Feathered beam, accel. and Feathered beam, rit., each a toggle on the chosen notes that clears the other (saved as `facc` and `frit`). The MEI beam carries `form="acc"` or `"rit"` and an id `feather-…`; Verovio 6.4.1 ignores `form` (tested: three groups drawn alike), so the app redraws the beam after engraving (`featherBeams`, `draw.ts`): the primary beam stays, the secondary segments go, and full-length beams fan from the primary at the slow end to their spread at the fast end, at least three beams. MusicXML writes no beams, so it carries none. Board: the two tiles after Start secondary beam.

### Five-stroke tremolos (built 2026-12-10)

Sibelius's keypad (third layout) runs tremolos to five strokes (`sibelius/piano-trainer-comparison`, rows 109–110), as MEI's `stem.mod` and MusicXML's `<tremolo>` do. Ornaments gain Tremolo, five strokes (128ths) after four strokes, and the two-note tremolos Two-note tremolo, five strokes (128ths); saved as `trem5` and `ftrem5`, MusicXML both ways. Fixed with it: a two-note tremolo of four strokes was saved as `ftrem4` and never read back (the reader took 1 to 3), so it vanished on reopening; the reader now takes 1 to 5. The keys' strokes close up to fit five above the head. Board: the two tiles after the four-stroke ones.

### Ossia (built 2026-12-10)

MuseScore's Add › Ossia, Dorico's Create Ossia Staff Above, Sibelius's Ossia Staff: a small staff over chosen bars of a piano staff holding another way to play them (an easier passage, a variant), printed in the editor, the Player and the PDF, never played. Verovio engraves MEI `<ossia>` (tested with 6.4.1); a measure carries its ossia voices per staff, written by a second MEI writer so its ties and ids (`o-…`) never touch the staff's own; only ties, slurs and fingering go with it, as dynamics and words are the staff's. Bars holds, after Reset positions: Ossia (the chosen bars' notes of the chosen piano staff copied over them, a note held past the bars cut at their end), Swap with ossia (the staff and its ossia trade notes, whole, so every tool edits the ossia and a second Swap puts it back) and Remove ossia. Both right-click menus hold Paste as ossia after Paste into voice 2: the copied notes become the ossia at the caret. Saved with the song as `ossia` (each hand's text, `-` for a bar where no ossia note sounds), read by the chart's bars, carried by the Performance beside its notes and left out of the schedule. MusicXML has no ossia element, so its export leaves it out. The icons draw a short staff over a long one, with arrows to swap and a cross to remove. Board: the three tiles after Reset positions; Paste as ossia in both menus, their height clamp grown by 44.

### Extend and Shorten to next note (built 2026-12-10)

Dorico's Extend To Next Event and Shorten To Next Event (`dorico/ui-flow/COMMANDS.md`, `EventEdit.ExtendToNextEvent`, `EventEdit.ShortenToNextEvent`). Notes' keys after the Scissors: Extend to next note lengthens each chosen note to the next note of its own voice, filling the rest between, or to the end of its last bar when nothing follows; Shorten to next note cuts a note held past the next note of its voice back to where that note starts. A tie is one long note here, so an extended note crossing a barline prints tied. Greyed with "Select notes with a gap or another note after them." Undo takes it back. The icons draw a held line meeting a barline, and one pulled back to it. Board: the two tiles after the Scissors.

### Paste into a voice (built 2026-12-10)

Dorico's Edit › Paste Into Voice (`Edit.PasteIntoVoice`). Both right-click menus hold Paste into voice 1 to Paste into voice 4 after Paste double duration: the copied notes go into that voice of the piano staff at the caret, only that voice's notes in their span are replaced, and the other voices are left as they were, so a copied tune becomes a held line under another. Greyed off a piano staff or with nothing copied. Board: the two rows after Paste double duration on both menus, the menus' height clamp grown by their 88.

### Scissors (built 2026-12-10)

Dorico's Scissors (U) and Scissor With Multiple Splits (⌥U), `dorico/ui-flow/COMMANDS.md` `NoteInput.Scissor`. Dorico cuts at its grid caret; the app's Scissors cut by the chosen value: Scissors (⇧U) cuts each chosen note once after the chosen value, Scissors, into the chosen value (⌥U) cuts it into that value throughout. The pieces are separate notes, sounded again, as Dorico's; the first keeps the note's marks, words and finger, the rest keep only what belongs to the pitch and the head (quarter tones, microtones, the natural signs, notehead, cue size, slashes, stem). Greyed with "Select notes longer than the chosen value." Cut already wears Lucide's scissors, so the keys draw a held line cut once, or into equal parts. Notes after Force duration; listed in Shortcuts. Board: the two tiles after Force duration and a Scissors row in the shortcuts card.

### Bar number (built 2026-12-10)

Sibelius's Text › Bar number change, Dorico's bar number change, MuseScore's Measure properties › Add to measure number. Bars' key after Not counted shows the chosen bar's printed number with ▾; its popover's stepper (1 to 999) sets the number that bar prints, and the bars after it count on from there until the next change or movement. Set back to the number the bar would have, the change goes. A changed bar prints its number over the staff even mid-line, as the two editors show a change; the caret's "Bar n", the spoken bars and the Player count the same way. Saved as `No<n>` in the chart. Board: the tile after Not counted.

### Auto beam (built 2026-12-10)

MuseScore's Beam properties palette opens on Auto, and its Format › Reset beams; Dorico's Reset Beaming. Pitch's beam keys open with Auto beam: the chosen notes lose every beam set by hand (Join beams, No beam, Start beam, Start secondary beam, a stem-to-stem drag) and beam by the meter's groups again. Greyed with "Select notes with beams set by hand first." when none is set. Board: the tile before Join beams, two quavers under a dashed beam.

### Nashville number (built 2026-12-10)

MuseScore's Add › Text › Nashville number. Text's key after Roman numeral writes the chord symbol over the chosen note as its degree in the key, under the staff as the Roman numeral prints: the degree's digit with ♭ or ♯ when it leaves the key, the chord symbol's own suffix, and a slash chord's bass as its degree (G/B in G is 1/3, Em7 is 6m7). Pressed again it goes. Moved, hidden and deleted as every mark; saved as `nn:`; MusicXML words under the staff both ways, read back only when the words parse as a degree and a chord suffix. Board: the tile after Roman numeral.

### Suppress courtesy accidental (built 2026-12-10)

Sibelius's Suppress cautionary accidental (keypad . on its Accidentals layout, `sibelius/score-editing/NOTE_ANATOMY_EDITING.md` §7, Ref p.473). Pitch's toggle after Remove accidentals marks the chosen notes so the automatic courtesy accidental that Layout › Accidentals › Courtesy accidentals (Show) would print on them is left off; the note still counts as stated, so the next note of its letter and octave in the bar prints none either. It and Courtesy accidental (the bracketed one) exclude each other: one turns the other off. Saved as the note's `unc` mark. Board: the tile after Remove accidentals, the bracketed sharp struck through.

### Remove accidentals (built 2026-12-10)

Sibelius's keypad 0 on its Accidentals layout ("Remove all on the selected notes", `sibelius/score-editing/NOTE_ANATOMY_EDITING.md` §7, Ref p.472). Pitch's key after Courtesy accidental takes each chosen note back to its letter in the key at that bar, so no accidental prints: sharps, flats, naturals against the key, quarter tones, microtones, the older ♮♯ ♮♭ and the courtesy brackets all go; a note that would leave the piano stays. Greyed with "Select notes with accidentals first." when nothing chosen carries one. Board: the tile after Courtesy accidental, a sharp struck through.

### Remove selected range (built 2026-12-10)

MuseScore's Remove selected range (Ctrl+Del): ⌘Delete, and the note's right-click menu before Delete, take the chosen
span's time out of the score on every staff, with its chords, pedal and marks: the bar shortens (bar 2 of
`cum-va-fi` becomes 7/8 when its first eighth goes, its time signature printed and 4/4 back after), a bar wholly inside
the span goes, and the music after closes up. With no range chosen, the span is the chosen note's or chord's length.
One Undo. ⌘⌫ stays Delete bars. `bars.ts` (`removeTime`), `remove-time.ts` (`timeSpan`, `canRemoveTime`), action
`removeTime`, tool `removeTime`.

### Five caesuras (built 2026-12-10)

Dorico's Holds and Pauses: Articulations hold Caesura, Thick caesura, Short caesura, Curved caesura and Single-stroke
caesura after the Breath mark, one at a time on a note (rivals, as the fermatas); each shortens its note by half in
playback. MEI `<caesura glyph.name="caesuraThick">` and the others (Verovio draws each SMuFL glyph); MusicXML 4's
`<caesura>thick</caesura>`, `short`, `curved`, `single` both ways; chart words `caes`, `caes!`, `caes,`, `caes(`,
`caes/`. The board's Articulations brought level with the app's: Portato after Tenuto, Breath mark and the caesuras
after Fall. Breath-mark shapes wait: Verovio ignores a breath's glyph name (tested: tick and comma both print E4CE).
`marks.ts` (`CAESURAS`, `caesuraOf`), `mei.ts`, `musicxml`, `MarkKeys`' `CAESURA_KEYS`.

### Paste half duration, Paste double duration, Swap with clipboard (built 2026-12-10)

MuseScore's Edit menu: the right-click menu holds Paste half duration and Paste double duration after Paste (on a
note and on blank paper), and Swap with clipboard on a note: the copied notes pasted at half or twice their values,
or put in place of the chosen notes while those go to the clipboard. No keys: MuseScore's ⌃⇧W is the browser's Close
window. Half grey when a value would fall under the 64th; all grey where Paste is. `clip-edits.ts` (`scaled`,
`canPasteScaled`, `canSwapClip`), `ClipEdit` `pasteHalf`, `pasteDouble`, `swap`, `ScoreMenu`.

### Natural sharp and Natural flat (built 2026-12-10)

MuseScore's accidentals palette and Sibelius's keypad (Natural sharp, Natural flat): Pitch's keys after Triple sharp
spell the chosen notes sharp or flat and print the older ♮♯ or ♮♭ before them, as a copyist cancelled a double
accidental; pressed while every chosen note carries it, pressed again back to the key. Any other accidental, quarter
tone or microtone replaces it. MEI `accid="ns"`/`"nf"`, MusicXML `natural-sharp`/`natural-flat` both ways, chart word
`nat`. `notes.ts` (`toggleNaturalSign`, `carriesNaturalSign`), action `naturalSign`, `NoteKeys`' `NaturalSignKeys`.

### Force duration (built 2026-12-10)

Dorico's Force duration (O in note input): Notes' toggle after Laissez vibrer tie writes the chosen notes' values as
they are, one value each where one fits, instead of splitting them at the beats and the bar's middle (a dotted half
from the second eighth stays one dotted half, not three tied pieces). Pressed while every chosen note is forced; chart
word `forced`; MusicXML and the print follow what is written. `rhythm.ts` (`spellSpan`'s `forced`), `notate.ts`,
`NOTE_FLAGS`, `NoteKeys`' `FlagKey`.

### Exchange voices (built 2026-12-10)

MuseScore's Exchange voice 1-2 and Dorico's Swap Voice Contents: Notes' key after Next voice turns the chosen bars'
voice 1 on the piano staff at the caret into voice 2 and back, and voice 3 into voice 4 and back, bar by bar, so the held note under a moving tune
can lead; stems and rests follow the voices. Greyed, "Choose bars with a voice 2, 3 or 4 on a piano staff.", while those bars
hold no other voice. `voices.ts` (`exchangeVoices`, `canExchangeVoices`), action `exchangeVoices`, `NoteKeys`.

### Bar length (built 2026-12-10)

Bars gains Bar length after Join bars, as MuseScore's Measure properties › Actual duration: a key showing the chosen
bar's length (4/4, pressed when it differs from the time signature) opens a popover with one stepper, 1 to 32 units of
the time signature's beat note; every chosen bar takes the length, notes past a shortened bar's end are cut, a
lengthened bar gains rests. A pickup stays a pickup while shorter than a full bar.

### Delete empty bars at end (built 2026-12-10)

Bars gains Delete empty bars at end after Join bars, as MuseScore's Tools › Remove empty trailing measures: the bars at
the song's end with no note, held note or chord on any staff are deleted, one bar always kept; greyed with its reason
while the song ends on a bar with music; Undo takes it back. Bars now reads as the board: Add bar before, Add bar after,
Delete bars, Split bar, Join bars, Delete empty bars at end, System break, Page break, New movement, Not counted, New
section, then the bar repeats.

### Rhythmic slashes (built 2026-12-10)

Pitch and representation gains Rhythmic slashes after Notehead, as MuseScore's Tools › Toggle rhythmic slash notation:
the chosen notes print as slashes on the middle line with their stems, beams and flags, so a rhythm reads without
pitches; pressed again, they are notes again. The `slash` mark has two kinds, `beat` (Fill with slashes, stemless; the
chart word `slash`) and `rhythm` (the chart word `rslash`); both are silent and left out of MIDI, and MusicXML writes
each as a slash notehead, the beat kind with no stem. A slash takes the place of a chosen notehead.

### Fill with slashes (built 2026-12-10)

Bars gains Fill with slashes after Multi-bar rest, as MuseScore's Tools › Fill with slashes and Dorico's slash
regions: each chosen bar with no notes on the staff takes one slash per beat (a dotted quarter in 6/8, the last one
shortened in an odd bar), on the staff's middle line, stemless, in the key so no accidental prints. A slash is the
`slash` mark (the chart word `slash`): drawn with a slash head and no stem, silent in the Player and Wait mode, left out of
MIDI, and written to MusicXML as a slash notehead with no stem, read back the same. The key is greyed with its reason while no chosen bar is empty; it sits in Bars because the Note category greys
while no note is chosen, and an empty bar has none.

### Unroll repeats (built 2026-12-10)

Barlines and repeats gains Unroll repeats after Play on pass, as MuseScore's Tools › Unroll repeats: the score is written
out in the order it plays (repeats, 1st and 2nd endings, D.C., D.S., To Coda and Fine, from the same play order the
Player follows), and the repeat signs, endings and jumps go. A bar played again keeps its notes, chords and pedal; a
note with several verses takes the verse of its pass; a section's heading starts again with its copy, so a repeated
verse reads Verse 1, Verse 2. A rehearsal mark, page break or movement stays on its first pass only; the final
barline moves to the new last bar. The key is greyed with its reason while the song has no repeats; Undo takes it back.

### Figured bass (built 2026-12-10)

Text gains Figured bass (⇧G) after Text, as MuseScore's Add › Text › Figured bass (Ctrl+G). The figures are typed in
one field over the chosen note, a space or a slash between figures ("6 4#", "7/5"), and print stacked under the lowest
staff at that note's place, `#`, `b` and `n` drawn as ♯, ♭ and ♮; the chart writes `fb:` on the note. The printed
figures are a mark: chosen, moved, deleted and opened again where they print, as every text.

### Not counted (built 2026-12-10)

Bars gains Not counted after New movement, as MuseScore's Measure properties › Exclude from measure count and
Dorico's bar number changes: the chosen bar keeps the number before it and the bars after count on without it, on
the page (Verovio's `n`, the line's first number), in every printed thing's name and in the caret's "bar n"; a
not-counted bar that opens a line prints no number. One function numbers every bar (`printedBarNumber`: from the
last movement, a pickup and the not-counted bars left out), the movements' restart included. Chosen again it counts
again. Saved as `Uncounted` among the bar's words. Board: the Bars palette's `uncount` tile.

### Split bar and Join bars (built 2026-12-10)

Bars gains Split bar and Join bars after Delete bars, as MuseScore's Tools › Measures (Split measure before
selected note, Join selected measures) and Sibelius's irregular bars. Join merges the chosen bars into one whose
length is their sum (an irregular bar, its time signature printed as its length: two 4/4 bars join as 8/4), the
chord symbols kept where they were, the first bar's start marks and the last bar's end marks (barline, repeat
times, D.C. and D.S., Fine, To Coda); it joins only within one section. Split cuts the bar at the caret: the head
keeps its start marks, the tail takes the end marks, its ending and clefs, and the chord sounding at the cut is
written again at the tail's start, as the accompaniment plays a bar from its own first chord. Notes are not moved:
they sit on the song's ticks, and a note across the new barline is drawn tied over it. A short first bar reads as
a pickup, as before. Board: the Bars palette's `splitbar` and `joinbar` tiles.

### Movements (built 2026-12-10)

Bars gains New movement after Page break, as Dorico's flows (Setup › Add Flow, ⇧F; `dorico/piano-trainer-comparison`,
M10: a method book's page of several exercises, a suite's movements). It marks the bar it is chosen on (never the
song's first) and, turned on, ends the bar before with a final barline and starts a new line there; chosen again it
takes the mark off and leaves the barline. A movement counts its bars from 1, as Dorico numbers each flow: the
printed numbers (Verovio's `n`, the line's first number), the caret's "bar n" and every printed thing's name
("Tie, bar 1", the line's `numbers`) restart, and its first line prints
no number, the staves' full names and the time signature again, as the song's first line does. Playback leaves the Gap after final barlines between movements.
The mark is saved as `Mvt` among the bar's words. A movement's title is its section's heading, set by New section.
Board: the Bars palette's `mvt` tile.

### Beam groups (small) (built 2026-12-09)

**Research.** Dorico's Notation Options › Beam Grouping sets, per meter, whether eighth notes beam across the half bar
or by the beat; Sibelius's Notations › Beam and Rest Groups does the same per time signature
(`dorico/piano-trainer-comparison/PIANO_TRAINER_VS_DORICO.md` R3 and M8: "beam grouping per meter … method-book styles
vary"). The app beamed by the meter alone: half bars in 4/4, the whole bar in 3/4, dotted quarters in 6/8.

**Built.** Layout holds Beam groups after Bars (Standard · Each beat, default Standard), the song's own like its chord
symbols and text styles (`beams` in the layout). Each beat beams eighths beat by beat in simple meters (a dotted
quarter in compound ones, as Standard already does); the Player, the editor, the Layout preview, every print and the
MusicXML export follow it, and Join beams and Regroup rhythms in the editor reckon by it.

### Balance voices (small) (built 2026-12-09)

**Research.** Dorico's Playback Options › Note expression › Automatically balance voices of polyphonic instruments, on
by default: the melody's outer notes 0.2 of a dynamic louder, the bass's 0.5 softer, inner notes 0.6 to 0.85 softer, so
the tune sings over the accompaniment (`dorico/piano-trainer-comparison/PLAYER_AND_PIANO_SETTINGS.md` §1.1, rated high
in §3: "hearing the melody stand out is a core teaching aid").

**Built.** Playback options holds Balance voices (on) after Rubato, in the Player and the editor on both sizes
(`playback.balance`, Settings 77, home Player). At each onset the upper staff's top note sounds 12% louder and its
other notes 18% softer; the lower staff's bottom note 8% softer and its other notes 22% softer (`voiceBalance` in
`shared/lib/schedule/feel.ts`). A Melody staff and the drums are untouched.

### Espressivo and Rubato (built 2026-12-09)

**Research.** Sibelius's Play › Interpretation › Performance sets two pop-up lists per score: Espressivo (Meccanico,
Senza espressivo, Poco espressivo, Espressivo, Molto espressivo; default Espressivo) shapes the loudness of each phrase,
and Rubato (Meccanico, Senza rubato, Poco rubato, Rubato, Più rubato, Molto rubato; default Meccanico) bends its time;
Meccanico turns off meter emphasis too (`sibelius/piano-trainer-comparison/TAKEAWAYS.md` 15, Ref p.646–660). Dorico's
note expression and beat stress are the same idea (`dorico/piano-trainer-comparison/PLAYER_AND_PIANO_SETTINGS.md` §1.1).

**Built.** Playback options holds Espressivo and Rubato before Play repeats, quiet pop-up rows, in the Player and the
editor on both sizes (`playback.espressivo`, `playback.rubato`, Settings 76, home Player). A phrase is a line of the
song. Espressivo swells each phrase towards its middle and lifts its higher notes, by none, half, one and 1.6 times
(Molto: a phrase's middle about 13% louder than its ends); Meccanico also drops the meter's emphasis. Rubato eases the
last two beats of each phrase in four steps, from none to 40% slower at Molto. One engine for the Player, the editor
and the loop (`shared/lib/schedule/feel.ts`).

### Play repeats (small) (built 2026-12-09)

**Research.** MuseScore's Play repeats toggle in the playback toolbar, Dorico's Play › Repeats and Sibelius's Play ›
Interpretation › Repeats (`sibelius/piano-trainer-comparison/PIANO_TRAINER_VS_SIBELIUS.md` F18, "Don't play repeats").
The Player always played the repeats.

**Built.** Playback options gains Play repeats, on, in the Player (canvas v1051) and the editor (v1053): after Hands in
the laptop's popover, after Metronome in the phone's sheet (`playback.repeats`, settings version 75). Off, every bar
plays once in the order written: no repeat, ending, D.C. or D.S. is taken. On, the editor's Play follows the repeats too:
it starts at the caret bar's first pass, and its playhead maps each played bar back to the bar written
(`written-ticks.ts`), so it jumps back at an end repeat as the Player's does; a loop over a selection plays it as
written.

### Ignore notes softer than (small) (built 2026-12-09)

**Research.** Sibelius's Note Input › Omit wrong notes, "Notes with velocities higher than x"
(`sibelius/piano-trainer-comparison/PIANO_TRAINER_VS_SIBELIUS.md` §2, "gap", and F5: "Ghost notes from brushed keys
pollute takes"). The app kept every velocity from a MIDI keyboard; only a recording's notation dropped those under 8.

**Built.** Settings › MIDI keyboard › Input gains Ignore notes softer than, after Filter out controllers (canvas v1050):
Off, then velocity 4 to 64 in fours, a stepper (Softer, Louder). A key struck softer is dropped at the keyboard's port,
so step input, recording, Wait mode and the piano all ignore it, and its release with it (`MidiChoice.softest`,
settings version 74).

### Overdub, and the written toast (small) (built 2026-12-09)

**Research.** Sibelius's Flexi-time Overdub previous material and Record into multiple voices
(`sibelius/piano-trainer-comparison/PIANO_TRAINER_VS_SIBELIUS.md` F12: "Record into multiple voices + Overdub … adding
the second hand later | high"). Save replaced the bars it wrote; the board's toast "Written into bars 3–10" was not
ported.

**Built.** Review your recording gains Overdub, off, after Split hands automatically (canvas v1049). On, Save keeps
what is written: on a piano staff the recording goes into voice 2 (stems down beside voice 1), its voice 2 in those
bars replaced, the pedal kept and joined; on a single staff the notes are added beside the ones there. Save now says
what it did, with Undo: Written into bars 3–10, Written into voice 2, bar 1 (one bar or a span, plural in `en` and
`ru`).

### Split hands automatically (small) (built 2026-12-09)

**Research.** Sibelius's Flexi-time Keyboard Staves, Automatic or Fixed split point
(`sibelius/piano-trainer-comparison/PIANO_TRAINER_VS_SIBELIUS.md` §2 "`Keyboard Staves`: `Automatic` split / `Fixed
split point` … diff (no Automatic)", and F17: crossing hands, wide arpeggios). The app split only at a fixed key.

**Built.** Review your recording gains Split hands automatically, off, after Hide raw notes (canvas v1048). On, the
roll's Split point handle goes and each chord is shared between the hands by where each hand last played: the hands
start at G4 and C3, every way of cutting the chord is weighed by how far its notes lie from each hand, a hand reaching
more than a ninth is avoided, and each hand moves to the middle of what it took. The roll and the preview colour each
note by its hand, and Save writes it so (`entities/take/model/hands.ts`, `handsOf`).

### Detect staccato and Detect tenuto (small) (built 2026-12-09)

**Research.** Sibelius's Flexi-time options, Notate › Staccato when shorter than 35% and Tenuto when longer than 110%,
both on (`sibelius/piano-trainer-comparison/PIANO_TRAINER_VS_SIBELIUS.md` §2, "`Notate` › `Tenuto` + `When longer
than` % | on, 110% | Ref p.351 | absent | gap", and F4). The app detected staccato always and tenuto never.

**Built.** Review your recording gains Detect staccato and Detect tenuto, both on, after Detect grace notes (canvas
v1047). A note held under 35% of the time to the next note is written staccato; one held past 110% of it is written
tenuto. Turning either off writes the note plain; the preview shows what Save writes. MIDI import keeps its notes plain.

### Start beam and Start secondary beam (small) (built 2026-12-09)

**Research.** Sibelius's keypad, beam group (F9): Start beam ("Breaks the beam from the previous note"), Middle of beam,
No beam, Start secondary beam ("Joins to the previous note with just a single (primary) beam")
(`sibelius/piano-trainer-comparison/PIANO_TRAINER_VS_SIBELIUS.md`, keypad rows 102–107).

**Built.** Pitch and representation's beam keys run Join beams, No beam, Start beam, Start secondary beam (canvas
v1046), each a toggle on the chosen notes, saved with the song (`beamstart`, `beamsec`). Start beam begins a new beam
at the note; Start secondary beam keeps the primary beam and breaks the ones under it before the note (MEI `breaksec`).

### Fixed velocity while editing (small) (built 2026-12-09)

**Research.** Dorico's Preferences › Play › Auditioning: Audition at fixed velocity, off
(`dorico/piano-trainer-comparison/PIANO_TRAINER_VS_DORICO.md` §1).

**Built.** View › While editing gains Fixed velocity (off) after Play the whole chord (canvas v1044). Off, a note
heard while editing sounds at the dynamic in force on its staff at the caret (p softer, f louder, through the
playback's own dynamic levels); on, every note sounds alike (Settings 73).

### MIDI input: Suspend in the background, Filter out controllers (small) (built 2026-12-09)

**Research.** Dorico's Preferences › Play › MIDI Input: Suspend MIDI input when application is in background and
Filter out MIDI controllers, both off (`dorico/piano-trainer-comparison/PIANO_TRAINER_VS_DORICO.md` §1).

**Built.** Settings › MIDI keyboard gains Input before Sound (canvas v1043): Suspend in the background (off) drops a
key pressed while the app is hidden, its release still let through so nothing sticks; Filter out controllers (off)
drops the pedals, so they neither sound nor record, while a learned command still answers its pedal (Settings 72).

### Transposing score (medium) (built 2026-12-09)

**Research.** Sibelius's Transposing Score (Home › Setup) and Dorico's Concert pitch toggle; MuseScore's Concert pitch
button. Named Sibelius's way because Audio › Tuning already says Concert pitch for A = 440.

**Built.** View › On the page gains Transposing score (off) after Notes out of range, in the editor. A staff keeps its
transposition with the song (`PieceStaff.transposition`, semitones written above the sound; `pt-pieces` 16): New
instrument and New song's Clarinet is Clarinet in B♭ (Кларнет in B), written a major second up. With Transposing
score on, that staff alone prints its notes and its key signature at written pitch (G major becomes A major); the
piano, playback and the keys stay at concert pitch, Notes out of range shift with it, and a note clicked is mapped
back to its sound. MusicXML import keeps a part's `<transpose>` (its key read at concert pitch) and export writes the
written pitch with its `<transpose>`, as the format expects (Settings 71).

### Select filters: Top note and Bottom note (small) (built 2026-12-09)

**Research.** Dorico's Edit › Filter, Notes in chords from top and from bottom
(`dorico/ui-flow/COMMANDS.md`, Filter: `Filter.NotesInChordsFromBottom`); Sibelius's Select group and its filters.

**Built.** The toolbar and the phone's acts row gain Select after Paste (Lucide's square-dashed pointer), a menu at
its button: All of the staff, More, a hairline, Top note and Bottom note, a hairline, Voice 1 to Voice 4 (canvas
v1042; Sibelius's Select › Filters). Top and Bottom keep only the highest or lowest note at each onset of the
selection, Voice 1 to Voice 4 only the notes of that voice, so Delete, the arrows and the palette act on them alone;
with no selection Top and Bottom pick the chord's note at the caret, and the voices need a selection. Not offered on
the chord symbols.

### MIDI import options (medium) (built 2026-12-09)

**Research.** Dorico's Import MIDI dialog (split point, quantize; `dorico/piano-trainer-comparison/PIANO_TRAINER_VS_DORICO.md`
§2 "MIDI file import dialog | 30 options … ⚠️ no options", M18) and MuseScore's MIDI import panel (Split staff,
Quantization Auto).
**Built.** Import shows a MIDI file's step before it makes the song: the file's name, Split point (a stepper by
semitone, C4 at first, named as Settings › General › Middle C names it) and Quantize (Auto · 1/8 · 1/16 · 1/8t; Auto
keeps the guess between sixteenths and triplets, a value the meter lacks falls back to it), then Import. MusicXML goes
straight on, as before. The split point divides a piano part played on one track between the staves.
Feathered beams stay out: the engine ignores MEI's `beam@form`, so it would print a plain beam.

### Laissez vibrer tie (small) (built 2026-12-09)

**Research.** Dorico's laissez vibrer tie (Edit › Ties; `dorico/piano-trainer-comparison/PIANO_TRAINER_VS_DORICO.md`
§4, Dorico's Notes panel), Sibelius's tie into nothing, MuseScore's l.v. tie, MusicXML's `<tied type="let-ring">`.
**Built.** Notes holds Laissez vibrer tie after Cue size (the Text palette's l.v. stays the written term): the chosen
notes take a short tie into nothing, half a beat long or to the barline (Verovio's `<lv>`), and ring on for at least
three seconds; again takes it off. Written and read as MusicXML's let-ring tie. Cue size and it are one toggle
(`flagNotes`), one key shape.

### Detect grace notes (small) (built 2026-12-09)

**Research.** Dorico's quantize preference Detect grace notes, on by default
(`dorico/piano-trainer-comparison/PIANO_TRAINER_VS_DORICO.md` §2 "Detect grace notes | on | — | absent";
`dorico/ui-flow/UX_PATTERNS.md` P20).
**Built.** Review your recording gains Detect grace notes, on, after Fill gaps: a note held less than half the
quantize step and struck less than half a step before the next note of another key, alone at its moment, is written
as that note's grace note (a run of them as a group), instead of a note of its own that crowds the beat. The review's
score shows the grace notes and staccatos Save writes. MIDI import keeps every note as it was.

### MIDI Learn (medium) (built 2026-12-09)

**Research.** Dorico's MIDI Learn, any MIDI key or controller bound to a command in Preferences › Key Commands
(`dorico/piano-trainer-comparison/PIANO_TRAINER_VS_DORICO.md` §2 "MIDI Learn (keys or CCs → commands) | available",
M17: "a pedal or pad → Next bar, Play, Undo"; `dorico/ui-flow/UX_PATTERNS.md` P10), and MuseScore's MIDI remote
control.
**Built.** Settings › MIDI keyboard gains Commands after Chords: Play or stop, Next bar, Previous bar and Undo, each a
row whose value is None, or CC 65 once learned. A tap listens ("Press a pedal or pad"); the next controller pressed is
learned, a pedal's (sustain, sostenuto, soft) included; a tap on a learned row clears it, a tap while listening
cancels. A learned controller acts once per press (at 64 and over, ready again under 64), in the Player (Play or stop;
the bar steps go to the next or previous bar) and the editor (the caret's bar; Undo). App-wide (`midi.commands`,
Settings 70).

### Rotate (small) (built 2026-12-09)

**Research.** Dorico's Write › Transform › Rotate (`dorico/piano-trainer-comparison/PIANO_TRAINER_VS_DORICO.md` §4,
M12: "invert, retrograde, rotate").
**Built.** Pitch and representation gains Rotate after Invert: the chosen notes keep their rhythm, marks and words,
and each beat takes the pitches of the next, the first beat's going to the last (a chord moves as one). Greyed
until notes on two beats are chosen; one Undo puts them back.
**Rotate left and right (built 2026-12-10).** Dorico asks a rotation's direction (`ui-flow/DIALOGS_AND_SCREENS.md`
§30, "Number of steps" and "Direction"). The right-click menu's Transformations lists Rotate left (each beat takes the
next beat's pitches, the first going to the end) and Rotate right (each takes the one before, the last going to the
start), one step each, as the board's DORXFORM; the palette's Rotate key is Rotate left.

### Bar numbers every 5 and 10 bars (small) (built 2026-12-09)

**Research.** Dorico's bar-number frequency and interval (Layout Options; the comparison's "Bar numbers … 26 options"
against our three), Sibelius's Every n bars; Verovio's `mnumInterval`.
**Built.** Layout › Bar numbers lists Every bar, Every 5 bars, Every 10 bars, Every system, None; the song keeps its
choice and every print follows it. The board's Layout section shows only the chosen value, so the canvas is unchanged.

### Fill gaps (small) (built 2026-12-09)

**Research.** Dorico's quantize preferences: Fill gaps, on by default
(`dorico/piano-trainer-comparison/PIANO_TRAINER_VS_DORICO.md` §2, "Fill gaps | on | — | absent").
**Built.** Review your recording gains Fill gaps, on, before Hide raw notes: each note is held on to the next note
played, so a hand lifted early writes no rest; a note found short enough to be staccato keeps its dot. The notes
shown and saved follow it. A MIDI file's import keeps its rests as written.

### Buzz roll (small) (built 2026-12-09)

**Research.** Sibelius's keypad layout 3 (Beams/tremolos, F9): key 6, Buzz roll (Z on stem)
(`sibelius/ui-flow/KEYPAD.md`); MusicXML `<tremolo type="unmeasured">`; MEI `stem.mod="z"`.
**Built.** Ornaments gains Buzz roll after the four-stroke tremolo: a Z on the stem, played as a roll of 64ths, one
ornament of a kind on a note as every tremolo; read and written in MusicXML.

### Cue size (small) (built 2026-12-09)

**Research.** Sibelius's keypad layout 2 (More notes, F8): Enter, Cue size on/off (`sibelius/ui-flow/KEYPAD.md`);
MuseScore's small notes; MusicXML `<type size="cue">`; MEI `@cue`.
**Built.** Notes gains Cue size after Triple dotted: the chosen notes engrave small, as an optional or a cue line, and
press again to return them to full size; they still sound. Saved, read and written in MusicXML.
The 128th note on the same keys is not built: the tick grid (5040 a quarter) has no whole 128th, so it would
change every saved song's timing.

### Quarter tones (medium) (built 2026-12-09)

**Research.** Sibelius's keypad layout 6 (Accidentals, F12): Quarter sharp, Quarter flat, Three quarter sharp, Three
quarter flat (`sibelius/ui-flow/KEYPAD.md`); Flat's toolbar `quarterAccidental` dropdown of four
(`FLAT_UI_SHELL_AND_MOTION.md` §1.5); MEI `1qs 3qs 1qf 3qf`; MusicXML `alter` ±0.5 with `quarter-sharp`,
`three-quarters-sharp`, `quarter-flat`, `three-quarters-flat`.
**Built.** Pitch gains Quarter sharp, Three-quarter sharp, Quarter flat and Three-quarter flat after Double sharp, on
the board and in the app. A note keeps its key and spelling and takes a quarter tone up or down (`marks.quarter`):
printed with Bravura's quarter-tone accidental, always shown; sounded 50 cents off its key by the sampler (and the
oscillator), in playback and the audio export; read and written in MusicXML. Pressed again it returns to the key's
spelling; any other accidental clears it.

### Bracketed notehead (small) (built 2026-12-09)

**Research.** Sibelius's keypad layout 2 (More notes, F8): Bracket notehead (`sibelius/ui-flow/KEYPAD.md`);
MusicXML's `<notehead parentheses="yes">`; Verovio's `head.mod="paren"`.
**Built.** Pitch's Notehead ▾ ends in Bracketed, a note's head in round brackets, as an optional or ghosted note is
printed; one head per note, so it replaces another shape. Saved, read and written in MusicXML. The board's Notehead
tile draws no menu, so the canvas is unchanged.

### Explode and Implode (medium) (built 2026-12-09)

**Research.** MuseScore's Tools › Explode and Implode, Dorico's Write › Explode and Reduce: a chord's notes spread
over the staves below, or the staves' notes gathered into one.
**Built.** Pitch and representation gains Explode (Split) and Implode (Merge) after ♩×2. Explode takes the chords at
the caret or in the selection on the staff in hand and gives the top note to that staff, the next to the staff below
and so on in score order (the melody staves, then the piano's upper and lower staff); the last staff keeps whatever
notes are left, and the notes it replaces in those staves go. Implode gathers the notes of the staves below into the
staff in hand where they fit, a note of the same start and length joining the chord, a note under silence filling
it; the other staves are left as they are. Both greyed when they would change nothing.

### Auditioning while editing (small) (built 2026-12-09)

**Research.** Dorico's Preferences › Note Input and Editing › Auditioning: play notes during note input and selection
(on) and audition the whole chord when one note is selected (off) (`PIANO_TRAINER_VS_DORICO.md`, Auditioning rows).
**Built.** View gains While editing under On the page, in the editor alone: Play notes while editing (on) sounds each
note written, moved or chosen; Play the whole chord (off) sounds every note of the chord when one of its notes is
chosen (`scoreView.hearNotes`, `scoreView.hearChord`, Settings 69).

### Retrospective record (medium) (built 2026-12-09)

**Research.** Dorico's Play › Retrospective Record (`Play.RetrospectiveRecord`, Ctrl+Alt+R) "recalls what you just
played even without Record armed" (`dorico/midi-and-staff/MIDI_SETTINGS.md`; `PIANO_TRAINER_VS_DORICO.md` M3:
"Learners play first and decide afterwards", grep = 0).
**Built.** While the Player or the editor is open, what the MIDI keyboard plays is kept (the last ten minutes).
MIDI keyboard's Retrospective record, under Record (⌘⌥R; ☰ › MIDI keyboard on a phone), makes a recording of the last
phrase, from the first key after a silence of six seconds to the last key let go, at the song's tempo from the
caret's bar: the editor opens Review your recording, the Player says "Recording kept · Open". A recording made with
Record, or recalled, starts the next phrase afresh; nothing played says so as Record does.

### Short staff names after the first system (small) (built 2026-12-09)

**Research.** Dorico's instruments carry a full and a short name, the short one printed from the second system
(`dorico/ui-flow`, Edit Instruments: "Singular short name"); Sibelius's staff margin keeps full names,
short names or none, full and short names being separate (`sibelius/score-editing/LAYOUT_ON_SCORE.md` §44); MEI's `labelAbbr`.
**Built.** The first system names each staff in full; every later one prints its short name: Pno. (Ф-п.), and each
instrument's (Fl., Cl., V., S., A., T., Bar., B., Gtr., Vln., Vla., Vc.; Russian Фл., Кл., Гол., С., А., Т., Бар.,
Б., Гит., Скр., Вч.); a staff the learner named themselves (Melody) keeps no short name, as before. The same on the
page, in print and on every line of the sheet.
Layout's Staff names (after Hide empty staves) sets both, as Dorico's Layout Options › Staves and Systems › Staff
labels (`kFull` / `kAbbreviated` / `kNone`, `PIANO_TRAINER_VS_DORICO.md`): First system Full · Short · None (Full)
and Later systems Full · Short · None (Short); its summary reads "Full, then short". Short prints nothing for a staff
with no short name.

### Piano techniques (medium) (built 2026-12-09)

**Research.** Dorico's playing techniques for the piano (`_shared/app-ready-data/playing-techniques.json`, `onPiano`):
of its techniques the editor lacked Laissez vibrer, Una corda, Tre corde (Natural), the Sostenuto pedal and ord.
**Built.** Text's techniques after m.s.: l.v., una corda, tre corde, Sost. Ped. and ord., each with its meaning in its
tip, saved as `lv`, `unacorda`, `trecorde`, `sostped`, `ord`; MusicXML reads their printed words and Laissez vibrer,
Ordinario, Sostenuto pedal. Una corda plays every note after it at 80 % of its loudness until tre corde.

### Noteheads (medium) (built 2026-12-09)

**Research.** MuseScore's Noteheads palette, Dorico's notehead sets (`_shared/app-ready-data/notehead-sets.json`) and
Flat's notehead tools (`FLAT_SETTINGS_TOOLS_FLOWS.md` §3.1 essentials: Normal, X, Slash, Diamond, Triangle, Square):
a shape per note for spoken or unpitched notes, harmonics and rhythm slashes.
**Built.** Pitch and representation's Notehead ▾, after Invert, a menu of Normal, Cross, Diamond, Slash, Triangle and
Square, greyed until a note is chosen, the chosen notes' shape pressed. Saved as `head:diamond`; MEI's `head.shape`
engraves it; MusicXML writes and reads `<notehead>`.

### Swing feels (medium) (built 2026-12-09)

**Research.** Dorico's eleven rhythmic feels (`_shared/app-ready-data/swing-feels.json`): Light, Medium and Heavy swing
eighths and sixteenths, eased from their slow ratio to their fast one as the tempo rises (Light 1.5:1 to straight,
Medium 2:1 to 1.5:1, Heavy 3:1 to 1.5:1; eighths from ♩ = 90 to 250, sixteenths from 45 to 125), 2:1 and 3:1 fixed,
and Straight. Flat has Swing Eighths and Swing Sixteenths (§3.1 tempo). The editor had Swing eighths, Swing sixteenths
and Straight, the swing's strength the Player's.
**Built.** Bars keeps three keys after the tempo marks: Swing eighths ▾ and Swing sixteenths ▾, each a menu of Light,
Medium, Heavy, 2:1 and 3:1 as the tuplets' key, then Straight. The mark prints its feel (Heavy swing ♪♪, Swing ♪♪ 3:1)
and plays it at Dorico's ratio for the tempo played; Medium is the plain Swing ♪♪ and keeps the Player's swing
setting. Saved as `swing8light` … `swing16fixed3`; MusicXML writes and reads the printed words.

### Retrograde and Invert (medium) (built 2026-12-09)

**Research.** Dorico's Write › Transform holds Retrograde and Invert (`PIANO_TRAINER_VS_DORICO.md` §4 Pitch, M12);
MuseScore's Tools › Retrograde; Sibelius's Arrange plug-ins. The editor had neither.
**Built.** Pitch and representation ends with Retrograde (⇆) and Invert (⇅), greyed until two or more notes are
chosen ("Select two or more notes first."). Retrograde plays the chosen notes backwards in the span they fill, each
keeping its value, a slur turned with them; Invert mirrors each note's written step about the lowest note at the first
chosen beat, in the key at that note, so E D C over E reads E F G.

### Rehearsal marks (medium) (built 2026-12-09)

**Research.** Flat's Text holds Letter rehearsal (`toggleAutoRehearsal`, `FLAT_SETTINGS_TOOLS_FLOWS.md` §3.1 text);
MuseScore's Text palette and ⌘M, Sibelius's Text › Rehearsal Mark, Dorico's ⇧A: a boxed letter over a bar, lettered
in order, A to Z, then AA. A section's name is not one: a rehearsal mark names a place to start from, at any bar.
**Built.** Text holds Rehearsal mark (the boxed A, ⇧A, Dorico's): it toggles a
mark at the caret's bar, printed in bold in a box at the barline over the top staff, its letter from its place among
the song's marks, so taking one off reletters the rest. A tap on a printed mark opens Text. Saved as `Reh` in the
chart; MusicXML writes and reads `<rehearsal enclosure="square">`, a mark of one to three capitals being a rehearsal
mark and other words a section's name.

### Decided against

From r61 `research-editor.md` (removed; `git show f7e9ef0b9:.scratch/r61/plan/research-editor.md`), §2 and §3:

`instruments-en-ru.json` (2026-12-09, owner: "check whether you removed other features with such excuses"): New
instrument offers the board's instruments in score order, Flute, Clarinet (at concert pitch), the six voices, Guitar
(treble 8vb), Violin, Viola (alto clef), Cello (bass clef), then Staff, each its Dorico clef and its name in en and ru;
an instrument wears the music glyph, a voice the microphone. A staff is known by its English name, so Viola and Alto,
both Альт in Russian, stay apart. Organ, the board's two-staff instrument, is built (2026-12-10, below).
`accidentals.json` (2026-12-10): its 12-tone western set adds Triple flat and Triple sharp after Double sharp, its
Stein quarter tones were built; its Gould arrows, 53-ET Turkish and 17-ET Persian signs were built after. `line-styles.json` (2026-12-10): its hooked lines are the three brackets after Slur; its plain lines, arrows and
wavy lines follow them (Lines, below).

### 3. Rejected — Decided against

| Research item                                                                                                    | Why not                                                 | The ruling                                                                                                                                                          |
| ---------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Hide every key that cannot act (ADR 0114's R32-B, MuseScore)                                                     | Overruled                                               | Score editor, loop round 31: "the tools stay in place, greyed, as Flat's … replaces R32-B's 'only the tools that act on what is chosen are drawn'"                  |
| A separate Tempo category between Dynamics and Measure (Flat's current `tempo` preset, §1.4)                     | The owner placed it                                     | Score editor, 2026-11-05: "Time signature as Flat's tiles with Customize; Key signature and Clef bare tables; Tempo in Measure."                                    |
| Time signature, key or clef also set in the gear or a New-song-style dialog (Flat's Fine-tune, Dorico's dialogs) | One home                                                | Score editor, 2026-11-05: "we can at the same time edit the time signature from the settings and from the palette which is strange … set in the palette's category" |
| Workflow modes: ⌘1–7 switch the category, digits 1–9 become its tools (Flat §3.2)                                | Digits are the note values; ⌘1–9 are the browser's tabs | owner: "Tools that only repeat a tap on the sheet go" (Score editor, Palette)                                                                                       |
| Hand separation, a part per hand, Dorico's players and layouts (M9)                                              | Not in the editor                                       | Score editor: "No hand separation, pattern adding or verse adding inside it."                                                                                       |
| A staff selector or Dorico's Setup mode                                                                          | Not in the editor                                       | Score editor: "No staff selector."                                                                                                                                  |
| A folded toolbar at the laptop's foot, Dorico's lower zone                                                       | Owner refused                                           | Score editor: "a docked side panel and a note-entry toolbar, never a folded bar at the foot ('annoying and not movable')"                                           |
| A fog or fade at the end of the category strip                                                                   | Owner refused                                           | Score editor: "No fog at a strip's end."                                                                                                                            |
| Circle of fifths as the key picker, or in Transpose                                                              | Owner refused                                           | Pickers and tempo: "No circle of fifths as a picker."; Player and editor together: "No circle of fifths."                                                           |
| A second chosen-note colour (Dorico's orange `#ff8000`)                                                          | Sky is the selection                                    | Player and editor together, loop round 32: the key down and chosen keys `#85B8DC`, "the score's selection colour"                                                   |
| Selection as a column over the staff                                                                             | Owner refused                                           | Sheet, selection and playhead, loop round 58: "wraps the note's head and stem alone"                                                                                |
| Flat's Live MIDI Arm panel and Place-your-recording step as separate screens                                     | The takes flow is drawn and ruled                       | Score editor: "Review your recording ported to its board"; "The takes are drawn (canvas 194)"                                                                       |
| Quantize subdivisions in two rows (3 + 2)                                                                        | Owner ruled one row                                     | Score editor: "Quantize as one row of five (1/4 1/8 1/16 1/4t 1/8t, never 3 + 2)"                                                                                   |

### Rests in beams, and stemlets (2026-12-10)

Sibelius's keypad and Dorico's engraving options beam over rests and give each rest under a beam a stemlet; Verovio
draws a beam over a rest inside `<beam>` but no stemlet (tested). Layout › Beam groups gains Rests: Break the beam
(the default, as before), Beam over rests, Beam over rests, with stemlets (`beamRests`, `BEAM_RESTS`). Over rests, an
eighth or shorter rest that is not hidden joins its beam group's beam when notes stand on both sides of it in the group;
a rest at a group's start or end stays outside (`beamPlan`, trimmed). With stemlets, the app draws each one after
engraving: a stem in the beam's own stroke, at the rest's centre, from the beam's edge toward the rest, stopping half a
space short of it and never shorter than half a space (`drawStemlets`, `verovio/draw.ts`), on screen and on the page.

### The rhythmic grid, as Dorico's (built 2026-12-10)

Dorico's rhythmic grid (`dorico/score-editing/DRAG_INTERACTIONS.md` W2.1, W2.7, W2.8; `NOTE_INPUT.md` N1.3): a step
of 64th, 32nd, 16th, eighth (the default), quarter, half or whole note, set with ⌥[ and ⌥] or the grid menu at the
left of the laptop's status bar. ← and → step the caret by the grid, no longer by the chosen note value. ⌥← and ⌥→
move the chosen notes (or the notes at the caret) by the grid, overwriting what they land on, the caret and selection
going with them, one Undo; with a mark chosen they still move the mark. The grid is the editor's, for the session.

Dorico's Tab through the items at one rhythmic position (`SELECTION.md` S3.9) is not bound: Tab walks the focus
(owner's Tab rule, 2026-12-09), and that walk already reaches every item on the score in order.

### Trill line, as Dorico's (built 2026-12-10)

Dorico's trill with its extension line (`dorico/score-editing/EDITING_BY_OBJECT.md`, Ornament / trill: "Has trill
line", ⇧⌥ trill length): the Ornaments panel's Trill line draws "tr" and its wavy line over the chosen notes, a line
like the brackets (`marks.bracket = 'trill-line'`, saved `tr~`), so ⇧⌥← → lengthen and shorten it and its end drags.
Drawn by Verovio as a trill with an extender; MusicXML writes it as a wavy line.

### Insert into every staff, as Dorico's Global scope (built 2026-12-10)

`dorico/score-editing/NOTE_INPUT.md` N4.1: in Insert mode ⌥I switches between Dorico's Voice scope (only the voice
written pushes on, as before) and its Global scope: a note, rest or paste pushes the music on every staff and the
pedalling by its length, the bars growing at the end as needed. The status bar says "Insert, all staves mode"; it
starts on Voice each session. Chord symbols move on with the music, each placed again in the bar it lands in.
The rhythmic grid steps only the caret; a note written takes the chosen value (a regression from the grid, fixed).

### Messa di voce, as Dorico's (built 2026-12-10)

`dorico/score-editing/EDITING_BY_OBJECT.md`, Hairpin directly (⌥⇧, in Dorico): one act writes a crescendo from the
span's first note to its middle one and a diminuendo from there to its last, two hairpins meeting in the middle,
as the existing hairpin marks (`cresc` on the first, `dim` on the middle, `end` on the last), so each half grows,
moves and deletes as any hairpin. ⌥⇧< and the Dynamics panel's key after Diminuendo; pressed again over the same
notes it takes both away. Needs three notes at least.

### Fermata on the barline, as Dorico's (built 2026-12-10)

`dorico/score-editing/EDITING_BY_OBJECT.md`, Fermata: "Attach to barline". The Holds and pauses panel's last key
sets a fermata over the caret's (or the chosen bars') closing barline, on every staff, pressed again it goes; one
Undo. A bar mark like Fine (`barFermata`, saved as the end word `Ferm`, kept at the bar's end when bars join or
split), drawn as an MEI `<fermata>` at the bar's last tick, written to MusicXML as `<fermata>` in the right barline
and read back from it.

### Split a multi-bar rest, as Dorico's (built 2026-12-10)

`dorico/score-editing/EDITING_BY_OBJECT.md`, Bar rest / multi-bar rest: "Split Multi-bar Rest". The Multi-bar rest
key with the caret on a bar inside a multi-bar rest (not its first) splits it there: the bars before stay one rest,
the bar chosen starts the next; a part one bar long becomes a plain bar rest. On the rest's first bar the key still
takes the rest away. One Undo.

### Move lyrics to another verse, as Dorico's (built 2026-12-10)

Dorico's "Set Lyric Line Number": the score's right-click menu has Verse › Move down a verse and Move up a verse,
which carry the chosen notes' syllables one verse on or back, keeping each syllable's hyphen and extender; one
Undo. Nothing moves above the first verse (the act does nothing then).

### Add or transpose by a typed interval, as Dorico's ⇧I (built 2026-12-11)

`dorico/score-editing/EDITING_BY_OBJECT.md` §1, the Add/transpose notes popover: ⇧I (or its key "+3…" in Pitch)
opens a field at the caret. A number adds that interval above each chosen note, `-6` below (the ⌥2–8 keys' act,
any size to a 15th); `t` before it moves the chosen notes by that many letter steps instead (`t3` a third up,
`t-2` a step down). One Undo each; a typing that is none of these keeps the field open. Its words: "Add an
interval, or t to transpose".

### Bars and barlines typed, as Dorico's ⇧B (built 2026-12-11)

`dorico/score-editing/EDITING_BY_OBJECT.md` §1, the Bars and barlines popover: ⇧B (or its key "+4…" in Bars)
opens a field. `+4` adds four bars after the caret's bar (or the chosen bars), `-2` removes two from the caret's
bar on, each one Undo (`barsBy`); `||` writes a double barline, `|:` and `:|` a repeat's start and end, `end` the
final barline, through the bar marks the Barlines keys write. Its words: "Add or remove bars, or a barline".

### Holds and pauses typed, as Dorico's ⇧H (built 2026-12-11)

`dorico/score-editing/EDITING_BY_OBJECT.md` §1, the Holds and pauses popover: ⇧H (or its key "𝄐…" in Holds)
opens a field at the caret. `fermata`, `short fermata`, `long fermata`, `,` or `breath`, `//` or `caesura`,
`thick caesura`, `short caesura` write that mark on the caret's note, as the Holds keys do, one Undo each. Its
words: "Type a fermata, breath or caesura".

### Clefs typed, as Dorico's ⇧C (built 2026-12-11)

`dorico/score-editing/EDITING_BY_OBJECT.md` §1, the Clef popover: ⇧C (or its key "𝄞…" under the Clef picker)
opens a field. A clef's name sets it on the caret's staff from the caret's bar (or the chosen bars), as the picker
does: `treble`, `bass`, `alto`, `tenor`, `soprano`, `baritone`, `subbass`, with octaves as Dorico types them
(`treble8va`, `treble8ba`, `treble15`, `bass8ba`, `bass15ma`) or as the picker names them; `g`, `f` and `c` are
treble, bass and alto. One Undo each. Its words: "Type a clef".

### Repeats typed, as Dorico's Repeats popover (built 2026-12-11)

`dorico/score-editing/EDITING_BY_OBJECT.md` §1, the Repeats popover (Dorico's ⇧R), or its key "D.C.…" under the Repeats keys: `1` to `4` an ending, `D.C.`, `D.C. al Fine`, `D.C. al
Coda`, `D.S.` and its two, `segno`, `coda`, `to coda`, `fine`, and `%1`, `%2`, `%4` a bar repeat, each written
as the Repeats keys write it, one Undo. Dots, spaces and case are ignored. Its words: "Type a repeat, ending or
jump".

### Ornaments typed, as Dorico's Ornaments popover (built 2026-12-11)

`dorico/score-editing/EDITING_BY_OBJECT.md` §1, the Ornaments popover (Dorico's ⇧O), or its key "tr…" in Ornaments: `tr`, `trill line`, `mordent`, `invmordent`, `turn`,
`invturn`, `arp`, `arpup`, `arpdown`, `gliss`, the jazz `scoop`, `plop`, `doit`, `fall`, `buzz`, and `/` to `/////`
a tremolo of that many strokes, each written as the Ornaments keys write it, one Undo. Its words: "Type an
ornament".

### Playing techniques typed, as Dorico's Playing techniques popover (built 2026-12-11)

`dorico/score-editing/EDITING_BY_OBJECT.md` §1, the Playing techniques popover (Dorico's ⇧P; the pedal's own key is ⇧⌥P), or its key "ped…" in Techniques: any expression by its printed words or its name (`legato`,
`una corda`, `m.d.`, `loco`, `dolce`…), `ped` or `pedal`, `*` the pedal's release, `ped change`, and `upbow`,
`downbow`, `+` stopped, `o` open; each written as its key writes it, one Undo. Dots, spaces and case are
ignored. Its words: "Type a technique or pedal".

### Rehearsal mark on ⇧A, as Dorico's (built 2026-12-11)

`dorico/score-editing/EDITING_BY_OBJECT.md` §1: Dorico adds a rehearsal mark at the caret with ⇧A. Here ⇧A does
it; the letter follows the marks before it.

### Paste articulations, as Dorico's Paste Special (built 2026-12-11)

`dorico/score-editing/EDITING_BY_OBJECT.md` §3, Paste Special › Paste Articulations: the menu's Paste special ›
Paste articulations gives each note from the caret, over the copied passage's length, the articulations of the
copied notes at the same place; a place the copy has none keeps its own. Pitches and rhythm stay. One Undo. Its
words: "Paste articulations".

### Suppress playback, as Dorico's (built 2026-12-11)

`dorico/score-editing/EDITING_BY_OBJECT.md` §3, Toggle Suppress Playback: a chosen note stays written but does not
sound. The note flag `mute` (saved word `mute`, optional: no version bump) is set from Properties › Notes, the
menu's Notes › Suppress playback, or its key beside Force duration; the arrangement marks such a note silent, as
it does rhythm slashes, so the schedule skips it and the score still draws it. One Undo. Its words: "Suppress
playback".

### Colour a note, as Dorico's Set Color Override (built 2026-12-11)

`dorico/score-editing/EDITING_BY_OBJECT.md` §3, Colour: Properties › Notes › Colour paints the chosen notes red,
blue, green or orange (a teacher's marking); clearing the row takes it off. Saved as `ink:<colour>` on the note's
marks (optional word, no version bump), written into the MEI as the note's type `ink-<colour>`, drawn by
`score.css` on the note's head, stem and accidental. One Undo. Its words: "Colour", "Red", "Blue", "Green",
"Orange".

A note's colour and Suppress playback go through MusicXML: the colour as the note's `color` (`INK_HEX`, read back
only for these four), a silent note as `dynamics="0"` (2026-12-11).

### Hide stem, Hide notehead, as Dorico's (built 2026-12-11)

`dorico/score-editing/NOTE_ANATOMY_EDITING.md` §1–2: Properties › Notes › Hide stem and Hide notehead take the
chosen notes' stem or head off the page; the note still sounds and keeps its rhythm. Note flags `noStem`,
`noHead` (saved words `nostem`, `nohead`, optional), written as MEI `stem.visible`/`head.visible="false"` and
MusicXML `<stem>none</stem>`/`<notehead>none</notehead>`, read back the same. A free-ratio tuplet (`5:4`, `11:8`)
waits with the 128th note: its ticks fall off the grid.

Hide accidental (Properties › Accidentals, `NOTE_ANATOMY_EDITING.md` §5) takes the chosen notes' printed or
bracketed accidental off the page; the pitch is kept and sounds (MEI `accid.ges`). Saved word `noaccid`. MusicXML
has no way to hide one automatic accidental, so an exported file prints it (2026-12-11).

### Lock caret, as Dorico's ⇧⌥I (built 2026-12-11)

`dorico/score-editing/NOTE_INPUT.md` N1.9: with the caret locked, a note or rest written stays under the caret
instead of moving it on, to try pitches in one place. ⇧⌥I or the score menu's Note input › Lock caret; the caret line adds
"Caret locked". Editor state only, not saved.

### Finger substitution, as Dorico's `1-2` (built 2026-12-11)

`dorico/score-editing/EDITING_BY_OBJECT.md` §1 Fingering, §2 "Substitution": in the fingering field (⇧F) `1-2`
gives a held note a change of finger, printed "1–2"; `1-2 3 5` fingers a chord with the substitution on its lowest
note. The second finger is the note's mark `fingerTo` (saved `fto:<n>`, optional); the hands at the keys keep the
first finger. One Undo.

### Merge pedal lines, as Dorico's (built 2026-12-11)

`dorico/score-editing/EDITING_BY_OBJECT.md` §2 Pedal line: Merge pedal lines (its key in Techniques, beside the
pedal keys) joins pedal lines that meet in the chosen span, or the whole song with nothing chosen: each release
followed by a press becomes one change (retake). Split has no form here: the pedal line already reads a release
and a press at one place as a change (`pedalLine`). Dorico's Remove rests has nothing to act on, since rests are
the gaps between notes, not stored items.

### Pedal level, Dorico's half-pedal (built 2026-12-11)

Owner, 2026-12-11, on saved data: "Carry forward (Recommended)". Dorico's Change pedal level (Playing techniques ›
Keyboard: ¼ ½ ¾ 1, the board's `plq` `plh` `pl3q` `pl1`) is four keys after Pedal up. A level key sets how deep the
press or retake at the first chosen note goes; where none stands there it adds a retake under a held pedal, else a
press (with its lift at a span's end); 1 returns it to full, and the same level again takes it off. The level is saved
on the pedal line's word, `down~0.5@1` (`pedal-line.ts`), so the songs store went to version 17 with a step that
carries version 16 forward unchanged. It is drawn as its fraction just before the pedal mark on the pedal's line,
"½ Ped." (a `<dir>` offset `ho="-4" vo="-4"`, since Verovio 6.4 draws no level on `<pedal>` and ignores `vgrp` there).
It does not change playback, which holds or lifts the pedal: the engine has no partial damping.

### Tempo range, Dorico's "♩ = 120–132" (built 2026-12-11)

Dorico's metronome mark may be a range. The song's opening tempo takes an optional upper value, `tempoTo`, in the
song's beats a minute beside `tempo`; the store reads it only on a whole tick's part of a beat, above `tempo` and within
`PIECE_TEMPO` (`tempoUpTo`), so the songs store went to version 18 with a step that carries version 17 forward
unchanged. The song's tempo popover has Up to under BPM: Add a range sets it twelve above, a stepper (`MarkStepper`, the
BPM row's own) moves it, × takes it off; it stays at least one above BPM. A tempo set elsewhere at or above it takes it off. It is drawn `♩ = 120–132`
with an en dash (`tempoRange`), in the MEI `<tempo>` (its `mm` the lower value), the line labels and the song's facts.
MusicXML writes `<per-minute>120-132</per-minute>` and reads a hyphen or en dash range back. Playback stays at `tempo`.

### A chord symbol in brackets or hidden, Dorico's per chord (built 2026-12-11)

`dorico/score-editing/TEXT_AND_CHORD_SYMBOLS.md` §B4.5 (parentheses, hidden, per chord) and §B5.1 (Hide). A chord
symbol carries an optional look, `bracketed` or `hidden` (`ChordLook`), from the chart through the Performance to the
score. The chart writes it in place of the symbol: `(G7)` bracketed, `_G7` hidden, beats and method after it as ever
(`(G7)@2:t1`); `_` alone stays a bar of no chord, and anything else with a bracket or a leading `_` is an unknown chord
symbol. So the songs store went to version 19 with a step that carries version 18 forward unchanged. With a chord
symbol chosen (the chords layer, the caret on it), the Text palette has Brackets and Hide beside Equivalent chord, as do
the menu's Chord symbols; each is a toggle, one Undo, and the Hide key's shortcut hides a chosen chord symbol too.
Retyping or respelling the symbol keeps its look; moving it carries it. A bracketed symbol prints as `(G7)` in the MEI
`<harm>` and the line labels; a hidden one prints nowhere, except faint (as hidden marks are) in the editor, where it
can still be chosen. MusicXML writes a hidden one as `<harmony print-object="no">` and reads it back; MusicXML 4.0
gives `<harmony>` no brackets, so a bracketed one goes out plain. Both sound as before; chord diagrams and the chord views keep every chord.

### Snap to the grid, Dorico's Requantize (built 2026-12-11)

`dorico/score-editing/NOTE_INPUT.md` §7, Requantize: the menu's Rhythm › Snap to the grid moves the chosen notes'
starts and ends (the whole staff with nothing chosen) to the nearest step of the status bar's rhythmic grid, at
least one step long; two notes of one pitch landing on one place become one. One Undo. Its words: "Snap to the
grid". Dorico's dialog of options is the take review's quantise, which stays there.

### Snap pitches to the key, from Dorico's Map Scale (built 2026-12-11)

`dorico/score-editing/NOTE_INPUT.md` §7 names Transform › Map Scale; the research has no more on it. Here the menu's
Notes › Snap pitches to the key moves each chosen note outside the key at its place (major, or natural minor) a
semitone down to a key note, else up, and respells key notes written otherwise (B♯ in G major becomes C). One Undo.
Its words: "Snap pitches to the key".

### Input on both staves, from Dorico's caret over several staves (built 2026-12-11)

`dorico/score-editing/NOTE_INPUT.md` N1.6: Dorico stretches the caret over staves and splits a played chord across
them. Here Input on both staves (⇧↑ or ⇧↓, Dorico's, or the score menu's Note input ›) sends each
played key to the upper staff from middle C up and the lower below it; keys struck together land at one place on
both staves as one Undo, and the caret moves on once. The caret line adds "Both staves, split at middle C". Editor
state only, not saved. Voice colours wait: they need a saved View setting.

### Voice colours, as Dorico's View › Note and Rest Colors (built 2026-12-11)

`dorico/score-editing/NOTE_INPUT.md` N4.4: a View switch, Voice colours, after Shape notes, draws voice 2 in its
own colour (the MEI layer's type `voice-2`, `score.css`), on the editor's and the Player's score. A saved View
switch like Shape notes (`scoreView.voiceColours`, read with its default when missing, as Shape notes was added).

### The items at one place, Dorico's Tab (built 2026-12-11)

`dorico/score-editing/SELECTION.md` S3.9: Dorico's Tab steps through the items stacked at one beat. Here ⌥Tab
(⇧⌥Tab back; Tab itself keeps moving the keyboard's focus) chooses each mark on the caret's note in turn
(articulations, ornaments, slur, hairpin, dynamic, text, pedal), and past the last returns to the note. Its words:
"Next item at this place", "Previous item at this place".

### Select only a kind of mark, Dorico's filters (built 2026-12-11)

`dorico/score-editing/SELECTION.md` S4.1–S4.2: Dorico's Edit › Filter keeps one kind of item. Here the Select menu
adds Dynamics only (with hairpins), Slurs only, Articulations only, Text only (text, expressions, tempo) and Pedal
only: each chooses every such mark on the staff within the selection (the whole staff with none), ready to delete,
move or flip together. Deselect-only is the same choice made again with ⇧ on a mark.

### Move by a typed amount, Dorico's Move Right by… (built 2026-12-11)

`dorico/score-editing/DRAG_INTERACTIONS.md` W2.3: a small value popover moves the chosen notes. Here ⇧⌥L (and a
key after Interval in the Notes toolbox) opens a typed field, "Move by beats": `+2`, `-1/2`, `1.5` move the chosen
notes (the caret's with none chosen) that many beats right or left, as ⌥← → do by the grid; a move that cannot be
made does nothing. One Undo. Dorico's Lengthen by… is the existing Double and Halve.

### Undo to, Dorico's Edit › History (built 2026-12-11)

`dorico/score-editing/DRAG_INTERACTIONS.md` D0.7: Dorico lists the undo steps to jump back to. Here the score menu
ends in Undo to, the last 12 steps newest first, each named by what it did as the version history names a moment
("+3 notes, −3 notes · bar 1"; a change that adds or removes no note reads "A change · bar 1"); choosing one undoes
back to before it, and Redo walks forward again.

### Dashed slurs and ties, Dorico's line style (built 2026-12-11)

`dorico/score-editing/EDITING_BY_OBJECT.md` §2 Slur ("Dash/dot") and `NOTE_ANATOMY_EDITING.md` §7: editorial
slurs and ties drawn dashed. Two note flags, Dashed slur (on the slur's first note) and Dashed tie (on the tied
note), as keys in the Notes toolbox and rows in Properties › Ties; saved words `slurdash`, `tiedash`; MEI
`lform="dashed"`; MusicXML `line-type="dashed"`, read back.

### Subito, poco, più and meno dynamics, Dorico's prefixes (built 2026-12-11)

`dorico/score-editing/EDITING_BY_OBJECT.md` §2 Dynamic (immediate), Prefix and Subito: the dynamic field (⇧D)
reads `sub p` (or `sub.`, `subito`), `poco f`, `più f` (or `piu`), `meno p`, printed "sub. p", "poco f", "più f",
"meno p": the word in text type, the level as its dynamic glyph. Saved word `dq:<qualifier>`; MusicXML
`<other-dynamics>` beside the level in one `<dynamics>`, read back. Retyping the level alone drops the word.

### Niente hairpins, Dorico's (built 2026-12-11)

`dorico/score-editing/EDITING_BY_OBJECT.md` §2 Hairpin, Niente: a small circle at the quiet end of a hairpin. A note
flag on the hairpin's first note, Niente circle (Notes toolbox, Properties › Common); saved word `niente`; MEI
`niente="true"`, which Verovio draws at the tip; MusicXML `<wedge niente="yes">`, read back.

### Cautionary fingering, Dorico's (built 2026-12-11)

`dorico/score-editing/EDITING_BY_OBJECT.md` §2 Fingering, Cautionary: a reminder fingering printed in brackets. A
note flag, Cautionary fingering (Notes toolbox, Properties › Notes), prints the chord's fingers as "(1)", "(2)",
"(1–2)"; saved word `fcaut`. MusicXML's `<fingering>` has no bracket, so an export prints the plain finger.

### A fermata's own length, Dorico's Fermata duration (built 2026-12-11)

`dorico/score-editing/EDITING_BY_OBJECT.md` §2 Fermata, duration: Dorico sets how long each fermata holds. Here
Properties › Notes › Fermata length offers × 1.25, × 1.5, × 2 and × 3 for the chosen notes that carry a fermata,
overriding the kind's own hold in playback (short 1.25, normal 1.5, long 2; `schedule/tempo-marks.ts`); Clear
returns to the kind's. Saved word `fhold:<n>`. Nothing printed changes.

### A trill's upper accidental and upper start, Dorico's (built 2026-12-11)

`dorico/score-editing/EDITING_BY_OBJECT.md` §2 Ornament (trill): interval and Start on upper note. Here Properties
› Notes › Trill accidental (Sharp, Flat, Natural) prints that accidental above the trill (MEI `accidupper`) and
plays the upper note as the next letter with it (E with a sharp trills to F♯); with none the trill keeps the key's
note. A flag, Start on the upper note, begins the alternation there. Saved words `tracc:<accidental>`, `trupper`;
MusicXML `<accidental-mark placement="above">` and `<trill-mark start-note="upper">`, read back.

### A gradual tempo change's final speed, Dorico's Final tempo % (built 2026-12-11)

`dorico/score-editing/EDITING_BY_OBJECT.md` §2 Tempo, Final tempo %: how far a rit. or accel. goes. Here Properties
› Notes › Final speed (50, 60, 75, 90, 110, 125, 150 %) on a note carrying a rit., rall., molto rit., poco rit.,
accel., poco accel., molto accel. or stringendo replaces that word's own factor in playback
(`schedule/tempo-marks.ts`); Clear returns to it. Saved word `speed:<percent>`. Nothing printed changes.

### Molto and possibile (built 2026-12-11)

Dorico's dynamic modifiers also hold molto and possibile (the board's Dynamics chips). Molto goes before like the
others ("molto p"); possibile goes after ("pp possibile", `qualifiesAfter`), typed `pp poss`, `pp possibile`. MusicXML
writes its `<other-dynamics>` after the dynamic.

### Approximate tempo and tempo as text only (built 2026-12-11)

`ENGINE_FROM_BINARY.md` §5 Tempo: Is approximate, Metronome mark shown. Two Properties › Common switches on a tempo
change in the music: Approximate tempo prints "c. ♩ = 100" (saved `tapprox`); Tempo as text only prints the word
alone, "Allegro", while playback keeps the speed (saved `tword`; without a word the mark still prints). MusicXML
leaves the metronome out for text only; "c." has no MusicXML form and is not written. The song's opening tempo is
the heading's, not a mark, and does not take them yet.

### Gradual dynamics as words (built 2026-12-11)

`ENGINE_FROM_BINARY.md` §5 Dynamics: a hairpin can be written as words with a dashed continuation. Properties ›
Common › Gradual dynamic as words prints "cresc." or "dim." with dashes to the hairpin's end (MEI `dir` with
`extender` and `lform="dashed"`, keeping the hairpin's id so it is still chosen and dragged as one); Poco a poco
writes "poco a poco cresc.". Saved `hpwords`, `hppoco`. MusicXML still writes the wedge.

### One tuplet's number or bracket hidden (built 2026-12-11)

`ENGINE_FROM_BINARY.md` §5 Tuplets: Hide ratio, Hide bracket per tuplet. Properties › Beams › Hide tuplet number and
Hide tuplet bracket, on the tuplet's first note (saved `tupnonum`, `tupnobr`), override Layout's tuplet settings for
that tuplet alone (MEI `num.visible`, `bracket.visible`).

### Editorial dynamic (built 2026-12-11)

`ENGINE_FROM_BINARY.md` §5 Dynamics, the editorial form: Properties › Common › Editorial dynamic prints the dynamic in
round brackets, "(mf)" (saved `dyned`). A dynamic's free prefix or suffix ("mf dolce") is a text mark, now placeable
below the staff. Parenthesised chord symbols wait: a chord is stored as its symbol, which playback reads, so the
brackets need a field on the saved chart (the owner's word on saved data).

### A note's velocity (built 2026-12-11)

`ENGINE_FROM_BINARY.md` §5 Notes, `kNoteVelocity`: one note louder or softer, to bring out a melody note. Properties ›
Notes › Velocity, 50, 75, 125 or 150 % of what the dynamics give (saved `level:`), multiplied in `stressOf`, so the
Player and the MIDI export both hear it. Relative, not Dorico's 0–127, so a later dynamic still shapes it.

### One mark's size (built 2026-12-11)

`ENGINE_FROM_BINARY.md` §4–5, `kEventScale`: one item drawn bigger or smaller. Properties › Common › Size, 75, 125,
150 or 200 %, on a note's dynamic and text (saved `size:`). Verovio ignores a font size on a dynamic's glyph, so MEI
gives the mark a `size-N` type and `score.css` scales the group about its own box.

### The opening tempo shown as approximate or as words (built 2026-12-11)

The song's opening tempo is the line label's, not a mark, so it takes the two looks from the tempo popover: Shown as
"♩ = 123", "c. ♩ = 123" or the tempo text alone ("Allegro", offered only when the song has tempo text). Saved as
the layout's `tempoLook` (`mark` by default), shown through `TempoLookShown` on the editor, the Player and print;
the Performance now carries `tempoText` for the Player's labels.

### Chord symbols from the notes, every bar (built 2026-12-11)

`TEXT_AND_CHORD_SYMBOLS.md` §B1.8: Dorico generates a symbol where the chord changes, or at least once in every
bar. Chord symbols › "Chord symbols from the notes, every bar" names the held chord again at each bar's first
named beat (`nameChords(draft, range, everyBar)`); the plain item names it only where it changes.

The kit's `Segmented` wraps more than five options onto rows of four (Final speed's seven read 4 + 3 on a phone,
in line with Velocity's four), wherever it is used.

A tie over a barline is written in the bar of its end note, so Verovio logs "tie … is not encoded in the measure of
its start". Checked 2026-12-11: it draws both halves across a line break either way, so the warning is left.

MusicXML reads a tempo change's word back: words beside a metronome give `tempoWord`; words with only a `<sound
tempo>` give the word as text only (`tempoTextOnly`), as the writer writes them.

MusicXML writes one tuplet's hidden number or bracket on its `<tuplet>` (`show-number="none"`, `bracket="no"`). An
editorial dynamic's brackets have no MusicXML enclosure, so it is written as the plain dynamic.

A hairpin written as words goes to MusicXML as italic "cresc."/"dim." (with "poco a poco") and `<dashes>` to its
end, and reads back the same; a `<dashes type="stop">` with no such words open is left alone.

A chosen note sounds at its own velocity too (`heardLevel` scales the dynamic's level by the note's `level`), as
Dorico's audition plays what playback will.

### More expression words (built 2026-12-11)

From Dorico's tempo panel (`palettes/PALETTES.md`, 78 words), the ones a learner meets that we lacked: giocoso,
appassionato, misterioso (character), and allargando, calando, morendo, smorzando (tempo; played slower:
allargando to 0.8, the others as rit.). Saved as their own words; an older save reads them as before.

Tempo primo joins the tempo words: it returns playback to the song's opening tempo, past any tempo mark since (a
tempo returns only to the last mark). Saved `tprimo`. Typed as `tempoprimo`, `Tempo I` or `Tempo 1`.

### Long mordent (built 2026-12-11)

From Dorico's Ornaments panel (`palettes/PALETTES.md`): the long mordent (Pralltriller doubled), after the mordent
in the Ornaments palette; typed `longmordent`. MEI `mordent form="upper" long="true"` (Verovio draws SMuFL E56E),
MusicXML `<inverted-mordent long="yes"/>` both ways, saved `longmord`; it plays main, upper, main, upper, main in
32nds. The slashed turn, Haydn's ornament and the slide wait: Verovio 6.4 ignores `turn@slash`, and an
`<ornam><symbol glyph.name>` comes out as a Leipzig text glyph, not a drawn path (checked from node).

A note's length is named by a plain or dotted value before any tuplet: a dotted half in 12/8 read as "whole
quadruplet" (the whole's tuplets were tried before the half's dot). Found on the laptop walk, 2026-12-11.

### Non arpeggio (built 2026-12-11)

The board's Arpeggiation row (Dorico's Upwards, Downwards, Curved, Non arpeggio): the Non arpeggio bracket says a
chord is struck together. After Arpeggio down in the Ornaments palette; MEI `arpeg order="nonarp"` (Verovio draws
the bracket), MusicXML `<non-arpeggiate>` both ways, saved `nonarp`; it plays unrolled.

A courtesy accidental writes its sounding accidental on the bracketed `<accid>` (`accid.ges` beside `enclose`),
never also on the note: Verovio warned "Having both @accid or @accid.ges and <accid> child" 102 times a test run.

### A tuplet's own ratio, Dorico's 5:3 (built 2026-12-11)

`dorico/score-editing/NOTE_INPUT.md` §N3.6: Dorico's tuplet popover takes a ratio (`3:2`, `5:3`) on the value
chosen. The editor's typed Tuplet field (Shift+;, as Dorico's `;` with the piano keeping the plain key; its key last
in the Tuplets popover, "5:3…") takes `5:3`, `7:6`, `4:3`, `2:3` or a count alone (`5`, the meter's usual base, 5:4
in 4/4), and shows the chosen tuplet as its ratio. Its words: "Type a tuplet", hint "3, 5:3, 7:6"; Russian "Введите
иррациональную группу". The tuplet keys keep their usual base and toggle off any tuplet of their count. A ratio is
2 to 9 in the time of 1 to 9 and never a power of two (4:2 is no tuplet); it is offered only on a value whose tuplet
length lands on whole ticks (`TICKS_PER_BEAT` 5040 = 2⁴·3²·5·7): an eighth in 4/4 (2520 ticks) takes every ratio, a
64th (315) none whose count's factors of two the base cannot cancel (no 8:3), and the field refuses those.

Lengths alone cannot say a ratio (four eighths in the time of three last as dotted sixteenths), so a tuplet whose
base is not the meter's usual one is a mark on the note that starts it, `ratio: { num, numbase, unit }`, written
where the note is entered or a chosen note takes the value; each later note inside its span (`numbase` units) takes
none, and the next note past it starts another. Saved as the mark word `ratio:5:3:8` beside the length (`C5/3:10[...]`,
the length the exact ticks as ever), so the songs store went to version 20 with a step that carries version 19
forward unchanged. The notation opens the tuplet's window from that note (`ratioWindow`) before any tuplet it finds
from lengths; the MEI `<tuplet num="5" numbase="3" num.format="ratio">` prints 5:3, the usual ones keep their single
number. MusicXML writes `<normal-type>` with the ratio and `show-number="both"`, and reads a tuplet start whose ratio
is not the meter's usual back to the mark. The caret line says "eighth quintuplet 5:3". Not marked, so read from
lengths as before: a tuplet that starts with a rest, and notes added in Chord mode or on both staves at once.

### Voices 3 and 4, Dorico's (built 2026-12-11)

`dorico/score-editing/NOTE_INPUT.md` §N4.3 and `NOTE_ANATOMY_EDITING.md` (Voices): Dorico's V goes to the next voice,
⇧V starts a new one, up-stem then down-stem (Up-stem Voice 1, Down-stem Voice 1, Up-stem Voice 2, …), and the caret
shows the voice's number; `SELECTION.md` §S4.2 filters by each voice. A piano staff takes four voices: the kernel's
`NoteVoice` (`shared/lib/music/voice.ts`), a note's `voice?: 2 | 3 | 4`, absent for voice 1, on every note type from
the draft to the Performance. Voices 1 and 3 stem up, 2 and 4 down, Dorico's order; each is its own MEI
`<layer n="1…4">` (`type="voice-3"`), so Verovio sets a colliding voice 3 or 4 aside and places its rests, which
stay hidden as voice 2's do. All voices sound together.

The key keeps its place and shape (⇧V, the two-heads picture) and is named "Next voice" ("Следующий голос"): it
folds Dorico's V and ⇧V into one, going to the next voice up to one past the last voice written on the staff, then
back to voice 1. A learner who never fills voice 2 still has the old toggle, 1 to 2 and back; voices 3 and 4 open
only once the voice before them holds notes. Chosen over a 1–4 popover because the key stays one press, as it was,
and needs no new surface. Pressed while in voice 2, 3 or 4; the caret line names it ("Upper staff · Voice 3",
"Голос 3"). ⌘⇧⌥↑ ⌘⇧⌥↓ step to the nearest voice above or below that has notes ("The voice above or below on the
staff"). Exchange voices swaps 1 with 2 and 3 with 4 in the chosen bars (Dorico's Swap Voice Contents on each up and
down pair), offered where a voice other than 1 is written ("Choose bars with a voice 2, 3 or 4 on a piano staff.").
Select's filter and Paste special reach Voice 3 and Voice 4.

Saved as the voice-2 token was, `v3:` and `v4:` before a placed chord in the hands (`C5/4 v2:A4/4@1 v3:F4/4@1`),
voices written in order after voice 1; the songs store went to version 21 with a step that carries version 20
forward unchanged, and `v1:` or `v5:` is unreadable. MusicXML writes `<voice>` as the staff's base plus the voice's
number (1–4 on the upper staff, 5–8 on the lower, MuseScore's and Dorico's numbering) and reads each four back as
voices 1 to 4 of its staff. Notes the engraving parts by itself (a held bass under moving chords) are written as a
second MusicXML voice too, so the song's own file names the bars of each hand that hold a written voice (its app
data, `voiced`); read back, the other bars' voices fold into voice 1 and the song returns as it was saved. Any other
file's voices are kept.

### Transform scale (built 2026-12-11)

Dorico's Write › Transformations › Transform Scale (`MusicalManipulation.TransformScale`, `TransformScaleDialog.qml`).
A dialog of From and To, each a root and a scale (every scale but chromatic), opened from the Pitch palette's
transformations (the shuffle key) and the score menu's Transformations. It opens on the key at the caret, From its
scale, To the other mode. Each chosen note on a degree of From goes to the same degree of To, spelled as To spells
it, its octave kept; a note outside From moves with the root. It acts on every staff of a selection over several
staves, as one undo step (`mapScaleNotes`, `notes.ts`). Reduce was found built as Implode.

### Map pitches (built 2026-12-11)

Dorico's Write › Transformations › Map Pitches (`MusicalManipulation.MapPitches`). A dialog of rows, each a pitch and
the pitch it becomes (F♯ → F), up to twelve, with Add a pitch and a row's remove; it starts on the first chosen note.
Each chosen note of a From pitch, in any octave, moves to the nearest To, spelled as chosen (`mapPitchNotes`,
`notes.ts`). From the Pitch palette's transformations and the score menu, over every staff of a selection.

### A dynamic's own words (built 2026-12-11)

Dorico's dynamics carry free words after them ("p dolce cantando", its tutorial picture `142-panel-dynamics-…`).
Typed in the dynamic field after the dynamic (and after a qualifier: "sub. p dolce"), the whole field holding up to
40 letters; a hairpin
typed after it ("p cresc", "p<f") stays a hairpin. Drawn in italic after the dynamic, saved with it (`dw:`), shown
in the field when it opens again, and written to MusicXML as words in the dynamic's direction.

### Linked dynamics (built 2026-12-11)

Dorico's Edit › Dynamics › Link: dynamics at one position on several staves become one group, and changing one
(its dynamic, qualifier, own words or brackets) changes every partner, in one undo step. Turned on and off by the
Properties panel's Linked dynamic, over a selection across both staves (the Dynamics group shows when every chosen
note carries one). Saved on each note (`dynlk`); a step after every edit copies a changed linked dynamic to the linked
notes at the same position (`withLinkedDynamics`, `linked-dynamics.ts`). It copies only from a staff whose notes kept
their positions (an insert or a deleted gap moves positions, and copies nothing), and decides once per position: the
first staff that changed is the one copied. A note newly linked takes its dynamic to the partners already linked there.
The Properties panel's flags now act on every staff of a selection, as the other edits do, and a toggle is decided
once for the whole selection: on if any staff turns it on, so every staff ends the same.

### The 128th note (built 2026-12-11)

Dorico's 1 key and its Notes toolbox's 1/128. The tick grid doubled to 10 080 a beat so a 128th is whole in simple
and compound time. Notes save beats, but a few places are kept by tick: a moved chord or rest's place in the layout
(`chord<tick>`, `rest-<staff>-<tick>`), annotations, comments and Live Tempo's beats. The pieces store's step 27 and the
history store's step 1 double them (`ticks-doubled.ts`); a shared song from an older link (format 1) or an older shared
folder (no `grid` mark) is doubled as it is read. The note values are one list
(`NOTE_VALUES`, `shared/lib/notation`), the editor's copy folded into it. 1 and the keypad's 1 write it; the toolbar's
values past the 64th include it; MusicXML writes `128th`. The shortest value an edit snaps to is the 128th
(`finestValue`).

### The centred beam (built 2026-12-11)

Dorico's Edit › Stem › Force Centred Beam. A beam with a note marked centred (`bmc`) sits between its notes: each
note above the group's middle pitch takes its stem down, each below takes it up (`beamedStems`, `beams.ts`), and the
beam is written `place="mixed"`. Where the notes leave no room between them (a fifth in the bass), Verovio draws it
above, as there is no centre to hang it from. From the beams palette, the score menu's Stems and beams, over every
staff of a selection. Fanned beams were already built (Feathered beam, accel. and rit.); Dorico's partial beam
direction is still to come.

### Partial beam direction (built 2026-12-11)

Dorico's Edit › Beaming › Set Partial Beam Direction › Left or Right: a note's partial beam (a 16th's beamlet beside
eighths) points the way chosen. Saved on the note (`bll`, `blr`, one excluding the other). Verovio has no beamlet
direction, so we draw it: after Verovio, the beamlet that ends at the note's stem and at no other stem is mirrored to
the stem's other side along the beam's slope (`turnBeamlets`, `svg-beamlets.ts`). From the beams palette and the score
menu's Stems and beams.

### Stress and unstress drawn (built 2026-12-11)

Verovio places `artic="stress"` and `"unstress"` but draws nothing. They are written as accents with their own ids
(`k-…-stress`, `k-…-unstress`), so Verovio gives them an accent's place, then the accent's glyph is swapped for
Bravura's (SIL OFL) `articStressAbove`/`Below` or `articUnstressAbove`/`Below`, centred on the accent's width
(`drawStresses`, `svg-stresses.ts`). MusicXML still writes `stress` and `unstress`.

### The turn with slash and Haydn's ornament (built 2026-12-11)

Dorico's Ornaments panel has both; Verovio draws neither. Written as SMuFL directions above the note
(`smufl-ornamentTurnSlash`, `smufl-ornamentHaydn`) and drawn with Bravura's outlines (SIL OFL) by `drawSmuflDirs`.
The turn with slash plays as an inverted turn (Hummel's reading); Haydn's ornament plays as a turn. Saved `sturn`
and `haydn`; typed `slashturn` and `haydn`; MusicXML writes `<haydn>`, and the slashed turn has no MusicXML element of
its own, so it is not exported.

### Split pedal line (built 2026-12-11)

Dorico's Merge/Split Pedal Lines, the split half. At a retake inside the selection, or at the caret inside a held
line, the line ends and a new one starts: the pedal lifts a sixteenth before and presses again at the point, so the
two lines read apart (an up and a down at one moment are a retake, `pedalLine`). Merge pedal lines joins them back.
From the Playing techniques palette beside Merge (`splitPedalLines`, `marks.ts`); off where no line runs through.

### Marks and flags across staves, decided once (built 2026-12-12)

Dorico applies a toggle to the whole selection as one: an articulation, an ornament or a note's flag (a switch in
the Properties panel, a palette key) over a selection on several staves turns on everywhere if any staff lacks it,
and off everywhere only when every staff has it. The editor decides once for the selection (`markTurnsOn`,
`flagTurnsOn`) and gives each staff the same answer, so two staves never end opposite.
