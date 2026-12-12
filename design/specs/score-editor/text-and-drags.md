# Score editor: Text, marks and drags on the score

The reasoning and history behind the rulings in [`../score-editor.md`](../score-editor.md), moved there unchanged on 2026-12-10; searched by heading, read for the item in hand.

### R74, MIDI complete in its popover; Practice | Edit tabs; the accompaniment in Notation alone; View in the editor

- **R74, MIDI complete in its popover; Practice | Edit tabs; the accompaniment in Notation alone; View in the editor** (owner, 2026-11-26: "the midi settings still go to the wrong settings page … i dont like this showing one settings and then things like all settings"; "make the switch … a tab switch not combobox"; "why all the pattern goes to be all pattern page and not opens the all patterns in the sidebar like the player does"; "we have two diffrent contorls to add a accompaniment: they should be the same"; "when switching to the editor the view settings go: they should stay"; "remove the accompaniment settigns from the player and move to only to the notation … like the players ones"). Why each: MIDI as Flat's MIDI Settings popover in its band (`piano-data/research/flat/FLAT_PLAYER_AND_PIANO.md` §2.5: the input device and None, "No MIDI device plugged in"; output, latency and clock are Flat's paid extras a learner does not need) plus tiny-instrument's `muteExternalMIDIAudio` (`tiny-instrument/05_SOUND_MIDI.md`), so the popover holds Keyboard, Sound from the app and Record, and with no keyboard says how to connect one; nothing links away, and Settings › MIDI keyboard holds the same two for the rest of the app (output, octave shift, Touch, Pedal, Calibrate timing, MIDI log deleted). Two exclusive modes are a segmented control (Apple HIG, Segmented controls), both in sight, the current filled. The accompaniment is written in the editor, so its one control is Notation's, in the Player's shape (scope Bar 4 · Phrase 1 · Whole song as Band-in-a-Box's per-range style; Pattern ›, inversion and voicing as pop-ups; the way back to the wider scope), and Pattern › opens the Player's own library page docked in the panel with Back (Flat's panel pages), on the phone in the open palette; the Player (both sizes) keeps none of it. View stays in the editor's rail after Song, the Player's panel, the Sheet chosen and the other views opening in Practice, its Layout the toolbar's Page · Panorama (one state). Boards: PlayerDesk, PlayerApp, EditorLaptop, EditorDraftLaptop, Editor, EditorDraft, Settings, SettingsLaptop and the Practice boards whose link row says MIDI keyboard.

### R74, MIDI's popover and the redirections

- **R74, MIDI's popover and the redirections** (owner, 2026-11-26: "it doesnt make sense with these midi button goes to the settings popup: fix all the redirections from the player and editor pages"). Why: a transport button acts or opens its own popover under it (Volume, Playback options), so MIDI opens MIDI keyboard (the Keyboard in use as a row's value, MIDI settings › to the one home of the rest); every link goes where its words say, All patterns to the Accompaniment library (the Player's Manage patterns goes there too) at the board's size.

### R74, the editor's bar as Flat's, Credits a page

- **R74, the editor's bar as Flat's, Credits a page** (owner, 2026-11-26: "port the flat editor more precisely also on
  the laptop. like the title in the header and clickin on its edit button with pen icon we go to the credits page";
  "it should open properly on a proper page this credits like in the flat, and be carefull when you use teh popups").
  Flat's top bar (`flat-score-editor` 099, 126): the score's name after the way out. On a laptop the bar reads ✕,
  Amazing Grace, a pen (Credits); the version-and-mode capsule in the middle; "Saved on this device" and ··· at the
  end. The pen, the printed title and the menu's Title and credits open one Credits page (owner, 2026-11-26: "why the credits are still a popup and not a proper page like i said?"):
  the whole screen, its own bar (Back, Credits), the fields and Save in one centred 560 column (the kit's THINGPAGE),
  on a laptop and a phone alike, as Flat's Credits (087). Never a popover, a sheet or a window. The Page view fits the score's width beside the palette and follows its width as it is
  dragged (Flat's auto-fit zoom); 100 % is that fit.

### Pen-and-paper gestures checked against four editors (2026-12-10)

The owner: "find more opportunities for intuitive notations". Checked against MuseScore, Dorico, Flat and Sibelius
(`piano-data/research/sibelius/score-editing/DRAG_INTERACTIONS.md`, the editors' manuals): a rest dragged up or down
(Sibelius), a note dragged sideways in time (Dorico), a pedal line's ends to a note (Dorico, Sibelius), a mark
⌥-dragged as a copy (MuseScore, Sibelius) and a tile dropped on a note (MuseScore) are all built above. A duration dropped on a note and an accidental dragged off its note are built too, though none
of the four does either (owner, 2026-12-10: "this is not a reason to exclude features"): what competitors lack is no
reason to leave a gesture out.

### An accidental dragged off its note (2026-12-10)

The owner: "this is not a reason to exclude features" (no editor of the four has it). The chosen note's printed
accidental is a grab target (its glyph, at least 24 square, `AccidGrips`, titled "Drag the accidental off to remove
it"); while dragged the glyph fades to 30% and a dashed outline of it follows the pointer; released 12 or more away,
the accidental comes off as its toggle would (`accidental`: the note returns to its key's spelling; a courtesy one is
hidden, `courtesy`), one Undo; released nearer, nothing. In G major a natural pulled off an F makes it F#, and a later
F in the bar prints its own natural. A duration tile dropped on a note gives it that length, as every palette tile
dropped on a note acts on it (built with the tile drop: Half note on an A4 quarter makes it an A4 half).

### A note dragged sideways moves in time (2026-12-10)

The chosen note's grip (a move cursor now, titled "Drag up or down to change the pitch, sideways to move it in time")
takes its axis from the first 6 of movement: up or down steps the pitch as before; sideways, each neighbouring onset of
the staff it passes swaps the note with that neighbour, as ⌘⌥← → (Dorico's rhythmic move with ⌥ arrows), the whole
drag one Undo (`swap` with `joins`). A part whose notes overlap (a chord held under later notes) no longer blocks the
swap: an onset inside a sounding slot joins that slot (`swap.ts`), so ⌘⌥← → works there too.

### A line's end dragged (2026-12-10)

From the gesture audit (Sibelius Y2, the system's right-end handle: "Pulled left, it … moves bars to the next system"):
every line has a 16-wide grip over its final barline, the staves' height, a 4 bar in the selection's ink on hover,
titled "Line end: drag left to move bars to the next line, right to bring them back". Released more than half a bar to
the left, the bars passed go to the next line, which they join (its own break lifted where it was a break, not a
section's start); released more than 16 to the right, the next line's break is lifted and its bars come back
(`lineEnd`, push or pull, one Undo). Keyboard shortcuts › On the score lists Move bars to the next line · Drag the
line's end left.

### A mark ⌥-dragged is copied (2026-12-10)

From the gesture audit (Sibelius's ⌥-click copy, MuseScore's ⌃⇧-drag): any mark on a note but the pedal, dragged with
⌥ held, stays where it was, and a copy goes to the note nearest the drop on the staff nearest it (`copyTo`), one Undo;
a drop on its own note copies nothing. Keyboard shortcuts › On the score lists Copy a mark to a note · ⌥ Drag.

### A note dragged onto the other hand's staff (2026-12-10)

From the gesture audit (Dorico's cross-staff notes; Sibelius D0.6, a drag that touches another staff re-attaches): the
chosen note's grip, dragged up or down until the pointer is within a space of the other hand's staff, stops changing the
pitch (the steps already taken are undone) and shades that staff in the selection's ink; released there, the note
crosses to it at its own pitch (`cross`, upper or lower, as N and M), the whole drag one Undo (`cross` now takes
`joins`). Pulled back out of that band, the pitch drag goes on. Keyboard shortcuts › On the score lists Cross a note to
the other staff · Drag it onto that staff.

### A tuplet's number dragged across its notes (2026-12-10)

From the gesture audit (Sibelius N20: "Don't drag it to the other side; press X", which the pen does here): a tuplet's
number or bracket, a tap still choosing its notes, dragged past its noteheads to their other side, puts the number and
bracket there on release (`tupletSide`, kept on its first note as `tup^` or `tupv`, written as `bracket.place` and
`num.place`), one Undo. Keyboard shortcuts › On the score lists Flip a tuplet · Drag its number across the notes.

### A slur's arch dragged (2026-12-10)

From the gesture audit (Sibelius L9's middle handles; MEI `bulge`): a chosen slur shows a third knob at its apex,
between its two end knobs, the same 10 dot in a 44 grip, titled "Slur arch: drag to deepen or flatten", a north-south
cursor. Dragged, the slur's depth follows in half spaces from the line joining its ends (1 to 16), redrawn as it goes,
one Undo for the drag (`arch`, kept as the start note's `vo:arch=` and written as `bulge="n 50"`).

### A tie dragged across its notes (2026-12-10)

From the gesture audit (Sibelius N14, the tie's middle dragged): a tie, which no drag moved before, chosen and dragged
more than 1.5 spaces toward the other side of its notes, flips there on release (`flip` on the chosen tie), one Undo.
A slur keeps its free drag in both axes (MuseScore's), and Flip (X) turns it. Keyboard shortcuts › On the score lists
Flip a tie · Drag it across the notes.

### A beam dragged across its notes (2026-12-10)

From the gesture audit (Sibelius N8, the beam dragged; the stem flip for a whole beam): every beam of two or more notes
is a grip over its span, from its stems' tips 2 half spaces toward the heads, under the stem tips (which keep joining
and breaking), titled "Drag across the notes to flip the beam", a north-south cursor. Dragged, a copy of the beam in the
selection's ink follows; released past the heads on the other side, its notes are chosen and their stems set to that
side (`stem` over the beam's span), one Undo; anywhere else, nothing. Each tip carries its beam's id from the engraving
(`tip.beam`). Keyboard shortcuts › On the score lists Flip a beam · Drag it across the notes.

### A stem's length dragged (2026-12-10)

From the gesture audit (Sibelius N7, the stem end dragged vertically; MEI `stem.len`): an unbeamed note's stem tip,
dragged along its stem (within 8 of it, and not past the head nearest the tip), previews the stem in the selection's
ink and, released, sets its length in half spaces from that head (`stemLength`, kept as the note's `vo:stem=` offset
from the 7 of a plain stem, 2 at least, 20 either way), one Undo. Dragged past the head the stem still flips; a beamed
note's stem still beams or breaks. Keyboard shortcuts › On the score lists Lengthen or shorten a stem · Drag its tip
along it.

### A rest dragged up or down (2026-12-10)

From the gesture audit (Sibelius N3, a rest dragged vertically; MEI `loc`): every printed rest is a target (its glyph
and 4 around it, named "Rest, bar n"); a tap chooses its place, a drag up or down moves it by staff positions (half
spaces), the whole drag one Undo. The place is kept in the piece's layout as `rest-<staff>-<tick>` (`restKey`) beside
the labels' and bar marks' places, and drawn by moving the rest's glyph after engraving (`placeBarMarks`), so its
target and the Player follow. Keyboard shortcuts › On the score lists Move a rest · Drag it up or down.

With the caret on a rest and nothing chosen, ⌥↑ and ⌥↓ move it a staff position, as Dorico's Alt+arrows move a
rest (2026-12-11; `restLifted`, `editor.ts`). The drag and the keys share one `shiftedLayout`, now in
`features/edit-score`.

### A palette tile dragged onto a note (2026-12-10)

From the gesture audit (MuseScore drags a palette cell onto the score; Flat and Dorico apply to the selection): any
palette tile, the toolbar's and the phone bar's too, dragged past 8 lifts a copy of its face (a 44 card with a soft
shadow) that follows the pointer; released over a notehead, that note is chosen and the tile acts on it as a click
would, its own Undo; released elsewhere, nothing. A tile greyed for want of a note still drags, so a mark goes straight
onto any note. On touch the tile lifts after a 350 ms hold, so a swipe still scrolls the palette. Every bar's target
registers its notes (`noteDropTarget`, `chooseNoteAt`), the tile's drag is `useTileDrag`. A drop need not land on the head
(owner, 2026-12-10: "drag and drop the text from the pallete"): over a bar's staff, within 3 spaces, it takes that bar's
nearest note on that staff (`nearestInBar`); a click still needs the head. Keyboard shortcuts › On the
score lists Put a mark on a note · Drag its tile to the note. The chosen note's wedge grips stand below any dynamic it
carries, so they never cover it.

### A section's words, and its menu on release (2026-12-10)

As MuseScore's and Dorico's free section text: the printed section name's menu (Intro to Ending, then Words…, then
Merge with previous section after the first) gains Words…, which opens Section words at the section's first bar,
holding the words printed after the name ("Verse 1 slowly"), up to 40 characters; Enter writes them, an empty field
removes them, Undo restores; a change of kind keeps them (`setSectionWords`, `SectionWordsField`). The name both drags
and opens its menu, so the menu opens on the click and never on the press (`ActionMenu releases`): a drag moves the
name and opens nothing. Before this the label's drag took the press and the menu never opened. Canvas v1084.

### Typed popovers open on the value (2026-12-09)

As Dorico's popovers opened on an existing item (`dorico/ui-flow/UX_PATTERNS.md`, popovers): Type a tempo, Type a key
and Type a time signature open holding what is there now (the song's tempo as `Andante ♩ = 80`, the key at the
caret as `E♭` or `Cm`, the time at the chosen bar as `3/4`), selected, so typing replaces it and Enter on it unchanged
writes nothing (`typedTempoSaid`, `TypedFields.tsx`). A double-click on a dynamic opens Type a dynamic on it, as a
double-click on a text opens its words. Canvas v1083.

### Articulations dragged freely (2026-12-09)

As MuseScore's: a chosen articulation (staccato, accent, tenuto, marcato…) drags in both axes like an ornament or a
dynamic, kept in its note's `offsets`/`shifts` under the articulation's name and written as the `<artic>`'s `vo`/`ho`;
Reset position returns it. Ornaments, glissandos and arpeggios already were; an octave line (8va, 8vb) drags the
same way, the whole line with its number, kept under `octave` (2026-12-10).

### The title and the credits dragged up or down (2026-12-10)

As Sibelius's title-type, page-aligned text (`sibelius/score-editing/DRAG_INTERACTIONS.md` T3: "Vertical only"): the
printed title, and the credits under it (subtitle, words and music, arranger), each drag up or down on the page, the
music staying where it is; a click without a drag still types in place. The move is kept on the song's layout as
`title` and `credits` label shifts, in 4px steps, ±80, and drawn wherever the title prints (the editor, the Player's
pages and lines, print) by `SheetTitle` and the credits through `useHeadShift`; Undo steps it back. Listed in
Keyboard shortcuts › On the score as Move the title or the credits · Drag it up or down.

### A slur and a pedal mark dragged freely (2026-12-09)

As MuseScore's and Dorico's: a chosen pedal mark (Ped., *, the change) drags in both axes, kept on its pedal event
as `place` (saved as `down@2/x,y`, half staff spaces) and written as the pedal's `ho`/`vo`. A chosen slur drags in both axes like a dynamic or a hairpin (`placeMark`, kept in the
start note's `offsets.slur` and `shifts.slur`), written to MEI as the slur's `startvo`/`endvo` and `startho`/`endho`;
Reset position returns it, Undo steps it back; its end handles still move its ends from note to note.

### The palette's Tempo section and tempo words (2026-12-09)

Flat's changelog (Nov 3, 2026): tempo words, Grave to Prestissimo, on tempo marks, and a Tempo section in the Notation
sidebar. The palette gains Tempo after Bars (♩= in the category bar): the tempo change (♩ = n) and Type a tempo move
there from Bars, then Larghissimo to Prestissimo (`TEMPO_TERMS`), each a tempo change at the chosen note set to the
middle of its range and printed with its word in bold before the mark ("Allegro ♩ = 138"), its meaning in the tooltip.
The word is the mark's (`tempoWord`, saved as `tw:allegro`), engraved before the metronome mark and written to MusicXML
as bold words beside the metronome; changing the number in the tempo change's popover clears the word. Opens only on
the notes' rows, as the tempo change does. Canvas v1074.

### Bar marks dragged freely (2026-12-09)

Owner: "and things like tempo or verse are also text that is freely movable and also other things on the score"; as
MuseScore drags any element and keeps its offset. A rehearsal mark, segno, coda, Fine, To Coda, D.C./D.S. and a repeat's
times are dragged anywhere on the page (8 px before a drag starts; a tap still opens their category). The place is the
song's layout, beside the line labels' (`labelShifts`, keyed by the mark and its bar, as `rehearsal12`), in half staff
spaces up to 80 either way; the drawn mark moves as a whole in the engraving (`placeBarMarks`), box and all, on the
line view, the page view and the print, and its target follows. One Undo returns the drag. Verovio's own `ho`/`vo`
were tried and left the rehearsal box behind, so they are not used for bar marks. An octave line (8va, 8vb, 15ma, 15mb, 22ma, 22mb) is dragged up
or down as the marks are, its offset written on the engraved line; its ends stay on its notes, as Verovio places them.

### F15. One word for a bar (medium, labels) (built, e5587c708)

- **Research.** Dorico writes "bar" throughout (Insert Bars, bar numbers, "Move Caret Left by Bar",
  `SHORTCUTS_BY_MODE.md`; `PALETTES.md` barsbarlinespanel). The app already says "bar" everywhere the learner reads a
  place ("Bar 4 · beat 1", "Add bar after", "Delete bars", "Write from bar 3").
- **Change.** `palette.category.measures` "Bars"; `layout.groups.measures` "Bars"; "Bar numbers"; "Bars per system";
  "Fewer bars per system" / "More bars per system"; "Every bar". `ru` already says такт.

### F17. Dynamics named as the musician names them (low-medium, labels) (built, e5587c708)

- **Research.** Flat: sfz "Sforzando", sf "Sforzando (sf)", sffz "Sforzando-fortissimo", rfz "Rinforzando", rf
  "Rinforzando (rf)", fp "Fortepiano", pf "Pianoforte" (`FLAT_SETTINGS_TOOLS_FLOWS.md` §3.1 dynamics).
- **Change.** As Flat, the commoner terms: sfz "Sforzando", sf "Sforzando (sf)", sffz "Sforzando-fortissimo", rfz
  "Rinforzando", rf "Rinforzando (rf)", fp "Fortepiano", pf "Pianoforte".

### The section and tempo label dragged freely (built 2026-12-09)

**Research.** MuseScore drags a tempo text or a rehearsal-style section name anywhere and keeps it there; Dorico's
Engrave mode drags system text with its offset kept. Owner, 2026-12-09: "things like tempo or verse are also text
that is freely movable".
**Built.** A line's label ("Intro ♩ = 123", "Verse", a tempo change) dragged in Edit moves freely by half spaces and
stays, one Undo for the drag; Shift+drag still moves a section to another bar; a tap still opens its menu. Saved in
the song's layout (`labelShifts`, keyed by section, else bar; kept out of Use for new songs) and drawn wherever the
label prints: the Player, the editor, both prints (`LabelShiftsShown`).

### Marks dragged freely (built 2026-12-09)

**Research.** MuseScore: any element is dragged freely and keeps its offset; Shift-drag re-anchors it to another note;
Reset position (Ctrl+R) returns it. Sibelius (`sibelius/score-editing/DRAG_INTERACTIONS.md`): objects dragged with
the mouse keep an X and Y offset; Reset Position clears both. Owner, 2026-12-09: "the text is freely movable and all
other text and annotations or other ornaments are freely movable on the score like the musescore does". Replaces the
ruling of 2026-12-04 that a plain drag moved a mark along the beats.
**Built.** A dynamic, text, expression, tempo change, Roman numeral, swing mark, fermata, hairpin, breath, caesura
or laissez vibrer dragged with the mouse or a finger moves freely in both directions by half spaces and stays there,
saved with the note (`offsets` up and down, `shifts` across, MEI `vo` and `ho`, MusicXML `relative-y` and
`relative-x`), one Undo for the whole drag; with Shift held it moves to another beat or staff as before. Reset
position (⌘⇧P) clears both offsets; the arrows still move it up and down.

### The title and credits typed in place (built 2026-12-09)

**Research.** Flat's title and credits edited on the page (`FLAT_SETTINGS_TOOLS_FLOWS.md`, the tutorial "You can
click on all existing elements to edit them"); Sibelius's text typed on the score (`sibelius/score-editing/
TEXT_AND_CHORD_SYMBOLS.md`); MuseScore's double-click into a title frame. Owner, 2026-12-09: "is the text itself
editable inline and also everything should be editable directly also on the score sheet".
**Built.** On the page (laptop Page and the phone's page) the title, the subtitle and each credit's names take the
caret where they print (`InlineText`, the shared part): hover tints them, focus rings them in the selection's sky,
Enter writes, Esc puts the text back, Undo steps it back; "Words and music:" writes both names. The label before a
name stays printed. The menu's Credits page keeps every field (arranger, copyright). Panorama prints no title.

### Reset positions (built 2026-12-10)

MuseScore's Format › Reset shapes and positions (Ctrl+R), Dorico's Reset Position over a selection. Reset position (⌘⇧P) puts the one chosen mark back; with no mark chosen it now acts on the chosen bars, and Bars holds it as Reset positions after Chord symbols from the notes: every mark dragged or nudged on the notes there (dynamics, words, hairpins, fermatas, articulations, slurs and their arches, stems' lengths), the pedal's marks, the section labels, the bar marks (rehearsal marks, segno, coda and the rest) and the moved rests go back where the app places them. One way to the act: the same shortcut and the same LocateFixed icon as the mark's Reset position. Greyed with "Choose bars with a mark you moved." Undo takes it back. Board: the tile after Chord symbols from the notes.

### Boxed text (built 2026-12-10)

Text gains Boxed text after Text, as Sibelius's Boxed text style and MuseScore's text frame: a toggle, pressed while
the chosen note's text is framed, greyed with its reason when the note has no text. The frame is the `textBox` mark
(the chart word `boxed`), drawn by Verovio's boxed `rend`, written to MusicXML as `enclosure="rectangle"` and read back;
it moves, copies and deletes with its text, and typing the text empty removes both.

### Text after the music (built 2026-12-10)

Credits gains Text after the music after Licence text, four rows, up to 2,000 characters, kept line by line, as
MuseScore's text frame after the last system and a hymnal's further verses printed as text under the music. It is
the song's header's `endText`, saved with the credits (`withEndText`, `savedHeader`), and prints under the last line
in the page's text style at 22 px rows from the music's left margin: on the editor's pages (a page item of its own,
its height counted by `endTextHeight`, so it turns to a new page when the last has no room), on the phone's page, and
in the Player's pages, phone page and lines view. A built-in song's edit is a content draft, so the Player shows
the text once the draft is published. Board: the Credits dialog's field.

### Move up, Move down and Reset position (built 2026-12-09)

**Research.** Sibelius moves a chosen object with the arrow keys (⌘ with them for larger steps) and puts it back
with Layout › Reset Position (⌘⇧P); Dorico offsets an item in Engrave mode and resets it from Properties
(`dorico/piano-trainer-comparison/PIANO_TRAINER_VS_DORICO.md` M14, "graphic adjustment and reset"). MEI's `@vo`, which
Verovio honours, and MusicXML's `relative-y` carry the offset.

**Built.** With a dynamic, a word, a tempo mark, a Roman numeral, an ornament, a hairpin, a fermata, a breath mark, a
caesura or a laissez vibrer tie chosen, ↑ and ↓ move it up or down by half a space, ⌘ with them by two spaces, up to
twenty spaces either way; Articulations holds the same as Move up, Move down and Reset position (⌘⇧P) after Hide, so a
phone can do it. Reset position greys with "The chosen mark is where the app placed it." while it has not moved. With
a note, a slur or a tie chosen the arrows move pitch as before. The offset is the song's own: saved with the notes
(`vo:` in the marks' text), drawn in the Player, the editor and every print, and written to and read from MusicXML.

### Type a dynamic, the dynamics popover (small) (built 2026-12-09)

**Research.** Dorico's popovers (`dorico/piano-trainer-comparison/PIANO_TRAINER_VS_DORICO.md` §3, "Popovers
(type-to-create)"): Shift+D opens the dynamics popover at the note, where p, mf or sfz is typed.

**Built.** Dynamics opens with Type a dynamic (f…, ⇧D; canvas v1045): a field under the note at the caret, set in
the dynamics' italic, holding the dynamic already there. Enter writes what is typed when it is one of the palette's
dynamics (ppp to fff, sf, sfz, fp…; any case), an empty field takes the dynamic away, and the field closes; Esc
leaves it unchanged. Greyed, with why, where there is no note.

### Every printed text as a text box (2026-12-10)

The owner's ask covered "a chord symbol (and every printed text)". Chord symbols were built first (`chords.md`, Chord
symbols as text boxes); the score's other text now behaves the same: staff text, expressions, tempo marks, swing,
figured bass, Roman numerals and Nashville numbers (`TEXT_MARKS`, `MarkTargets.tsx`).

- **Chosen:** a click frames the text, 1.5 in the ring colour, 3 out, corners 2, no fill; the grey hover fill on its
  target is gone, and no caret bar stands beside anything chosen (`LineOverlay`).
- **Moved:** a drag moves it freely both ways (its offsets, `ho` and `vo`); Shift keeps the old move by beats. Guides
  as PowerPoint's smart guides, dashed in the ring colour: its own place (where its offsets are zero) and every other
  text's left, centre and right, top, middle and bottom snap within 6 and draw their line; the frame follows the
  pointer, and the dark tip names the beat it belongs to ("Bar 1, beat 1").
- **Typed:** a double click opens staff text, figures and dynamics in place, as before; a tempo opens its tempo menu.
- The canvas's chord states (A chord symbol chosen, A chord symbol dragged) draw the pattern for every text.

### Text as Dorico stores it, against the app (2026-12-10)

The owner: "add to the list also how the text is stored from the data models to use all patterns and implementations
… say if you didnt read all or searched only what you thought is good".

**What was read, and how.** Read whole, line by line: `piano-data/research/dorico/data-model/DATA_MODEL.md` (272 lines),
`data-model/DORICO_API_CLASSES.md` (850), `ui-flow/APP_FLOW.md` (350), `library-data/MASTER_PAGES_AND_TEXT_STYLES.md`
(105), `library-data/paragraph-styles.json` (all 21 styles, every field), `palettes/PALETTES.md` §A and §B. Read whole
with a cut: `ui-flow/PANELS_AND_BUTTONS.md` lines 1–1419 whole, 1420–1621 with each line cut at 1,200 characters (the
Playback Options, Preferences label lists lose their tails). Searched only, not read whole: `ui-flow/COMMANDS.md` (its
TextEditor section read whole, the rest searched), `ui-flow/DIALOGS_AND_SCREENS.md` (section 38 read), `INDEX.md` and
`README.md` (searched for text), `UX_PATTERNS.md` (searched). Not opened: `master-pages.json` (its table in
MASTER_PAGES_AND_TEXT_STYLES.md read instead), the options folder, `midi-and-staff`, `piano-trainer-comparison`,
`instruments.json`, `templates.json`, `score-orders.json`, `ensembles.json`, `commands.json`. A caution the file
itself gives: PANELS_AND_BUTTONS.md cuts each area's strings at the next area's marker, so a panel's "Sections" can
belong to its neighbour (the Holds panel lists the key signature sections; the Clefs panel lists `commentsSection`).

**Dorico's text model.**

- _Library, not item:_ a text's look is a **paragraph style** in the project library (`library/paragraph styles`),
  21 in the decoded 4.0.5 library, 37 named in Dorico 6. Each is an entity `{id, name, parent}` that inherits from
  its parent (`paragraph.defaulttext` is the root; Flow Title inherits Title; Staff Labels (Inner) and (Percussion
  Grid) inherit Staff Labels; Galley View Margin Labels has no parent) and overrides fields: `fontname`, `size` as
  `kAbsoluteSize, n` (points, page text: Title 20, Flow Title 16, Composer, Lyricist, Header, Page Number 10,
  Copyright 8) or `kStaveRelativeSize, n` (scales with the staff: Default Text 12, Bar numbers 9 italic, Repeat Count
  11 bold, Staff Labels 10), `fontStyle`, `alignment` (kLeft, kCentre, kRight, kOutside for page numbers), `indent`,
  `extraFirstLineIndent`, `gapAfterParagraph`, `leading` (100 %), `fontStretch`, `letterSpacing`, `wordSpacing`,
  `underline`, `overline`, `border` with `borderThickness` and padding `top bottom left right` (Tacet: bordered 0.62,
  2.48 each side). The Paragraph Styles dialog adds Relative size, Size in parts, Case, Baseline shift, Character
  alignment, Strikethrough, Placement, Distance from staff, Horizontal offset, Background and Foreground colour,
  OpenType features. Character styles (`dialogs/characterstyles`) style runs inside a paragraph: relative or absolute
  size, size in parts, font features.
- _Page text:_ page templates hold **text frames**, each naming one paragraph style and holding **tokens**
  (`{@projectTitle@}`, `{@projectComposer@}`, `{@projectLyricist@}`, `{@projectCopyright@}`, `{@flowTitle@}`,
  `{@flowNumber@}`, `{@page@}`, `{@layoutName@}`). The words live once in **Project Info** (`info`: title, subtitle,
  dedication, composer, arranger, lyricist, artist, copyist, publisher, editor, copyright, workNumber, composerDates,
  compositionYear, otherInfo) and per flow (`flowInfo`); the frames only point at them. Rich text that runs across
  frames is a `textFlow`.
- _Text in the music:_ a **TextEvent** `{position, text}` in a stream (`EventStream.createText(position, text)`),
  system text in the global stream, staff text in the stave stream; its style and its nudges are **properties**
  (`propertyTable`, global or scoped to one layout).
- _Editing:_ the rich text editor's commands are Bold, Italic, Underline, font size up and down, insert token,
  insert music text, non-breaking, thin, hair and narrow spaces, Convert Unicode.

**The app today.** `shared/lib/text-style.ts`: five parts (title, credits, words, chords, tempo), each only
`{font: serif | sans, size}`, held per song in `PieceLayout.text`; the credits are fields of the piece; a text mark is
`{kind: 'text', value}` (`entities/piece/model/annotations.ts`). No style library, no inheritance, no staff-relative
size, no alignment, italic, border or spacing per style, no tokens.

**Ruling for the board, then the model.** Text is stored as Dorico stores it, in our words: one **Text styles**
library per song, each style `{id, name, parent, font, size (points or staff-relative), italic, bold, alignment,
border}` inheriting from **Default text**, Dorico's ids kept for the styles we print (Title, Subtitle, Composer,
Lyricist, Copyright, Header, Page number, Default text, Lyrics, Chord symbols, Tempo, Rehearsal marks, Bar numbers,
Repeat markers, Staff labels); the printed title and credits are page frames that point at the song's info by token;
a text mark keeps its words and names its style. The board's Layout › Text styles becomes Dorico's Paragraph Styles
list (a row per style showing its parent, font and size; a style opens its page); the app's store moves to it with a
version bump that keeps the five-part save under `<key>.v<version>` (the saved-store rule).

Drawn (board): Layout › Text styles lists fifteen styles in two groups, On the page (Title, Subtitle, Composer,
Lyricist, Copyright, Header, Page number) and In the music (Default text, Lyrics, Chord symbols, Tempo, Rehearsal
marks, Bar numbers, Repeat markers, Staff labels). A row names the style and what it inherits, with its size (points
for page text, "· staff" for text that scales with the staff); it opens to Parent, Font with size, Size (Points or
Relative to the staff), Style, Alignment and Border, Dorico's own values (Title 20 pt centred, Composer 10 pt right,
Page number 10 pt outside, Bar numbers 9 italic, Rehearsal marks boxed).

### The score scrolls at its edge while dragging (built 2026-12-10)

Flat's edge auto-scroll (`flat/score-editing/DRAG_INTERACTIONS.md` D0.13): while any drag holds the pointer on the
sheet (a note, a mark, a line's end, a handle, the lasso), coming within 70 px of the sheet's edge with a mouse, 60 px
with touch, scrolls toward it, easing in quadratically to 13 (mouse) or 10 (touch) staff spaces a second's sixth.
One hook for every drag (`useEdgeScroll`): a native scroller is scrolled; the page view's canvas is panned through its
own wheel handling.

### Haptic ticks on touch, as Flat's (built 2026-12-10)

`flat/score-editing/DRAG_INTERACTIONS.md` D0.18: a note dragged by touch ticks 8 ms on each pitch or time step (at
most one every 40 ms) and 15 ms when the drag commits; the two- and three-finger taps for Undo and Redo tick 15 ms
(`stepTick`, `doneTick` in `shared/lib/haptics`). Devices without vibration feel nothing. The loupe over a touch
drag (D0.17) is drawn on the board first.

### Increase and Decrease dynamic intensity, as Dorico's (built 2026-12-10)

With a dynamic chosen, the right-click menu's Dynamics › Increase dynamic intensity and Decrease dynamic intensity
step it one level along ppp … fff (`dorico/score-editing/EDITING_BY_OBJECT.md`, Dynamic; Dorico's
`EventEdit.DynamicIntensityIncrease/Decrease`), one Undo; an accent dynamic (sfz, fp…) is left as it is. With more than one dynamic chosen (⌘⇧A chooses every
dynamic like it), Dynamics › Align dynamics puts them on one line, the lowest drawn, one Undo (Dorico's Align
Dynamics): the drawn heights are measured and each offset moved by the difference in half spaces.

### Slur end handles, as Dorico's (built 2026-12-10)

`dorico/score-editing/NOTE_ANATOMY_EDITING.md`: a chosen slur's start and end handles move each end on its own. The
end grips that already stretched a slur to another note now also raise or lower that end as the pointer goes up or
down (a move cursor on a slur, sideways only on other lines), in half spaces, one Undo per drag. Stored in the slur's
first note's `offsets` as `slurHead` and `slurTail` beside `slur` and `arch`, so no saved shape changed; written to
MEI as `startvo`/`endvo`; Reset position clears them with the rest. Ties and beams next, the same way.

### Beam end heights, as Dorico's (built 2026-12-10)

Dorico's beam handles (`NOTE_ANATOMY_EDITING.md`): a stem tip at either end of a beam, dragged along its stem,
raises or lowers that end of the beam, in half spaces, one Undo (an unbeamed stem's tip still lengthens the stem).
Stored on the beam's first note as `beamHead` and `beamTail` in its `offsets`, no saved shape changed; Reset
position clears them. MEI cannot tilt a beam, so the `<beam>` carries `lift-<head>_<tail>` in its id and our pass
over Verovio's drawing (`liftBeams`, after the feathered beams) moves the beam's lines by the line between the two
heights and stretches each stem to meet them, on the editor's lines and the exported pages alike.

### Tie end handles, as Dorico's (built 2026-12-10)

A chosen tie now shows the two end grips; each drags only up or down, raising that end of the tie, in half spaces,
one Undo per drag. A tie the notation makes (a long note split at a barline) has no note of its own, so its heights
live on the note that holds its end, keyed `tie<midi>-<ticks into that note>-h/-t` in its `offsets` (the notation
now carries each note's start through to its written pieces as `into`). Verovio ignores `startvo`/`endvo` on a tie,
so the MEI tie carries `type="lift-<head>_<tail>"` and our pass (`liftTies`, after `liftBeams`) moves the tie's
curve by the line between the two heights. Reset position clears them with the note's other offsets.

### The loupe and Add note on drag, on touch, as Flat's (built 2026-12-10)

Flat (`flat/score-editing/DRAG_INTERACTIONS.md` D0.17, D1.6, D1.7; `NOTE_INPUT.md` T4.3–T4.5) covers a finger's
drag of a note with a loupe, and turns a touch at the caret into a new note while "Add note on drag" is on.

- **The loupe.** While a finger drags a note (pitch or slot), a round lens 112px across floats 72px above the
  finger, never under it, showing the line of music around the note at twice the size, the note at its new line
  (built: `TouchLoupe`, a copy of the line's drawing, redrawn on each step); the pitch's name reads in the status
  bar as it does for every move. It keeps inside the window, flipping below the finger at the top edge. It goes the moment the finger lifts. Mouse and pen draw none.
- **Add note on drag.** A switch beside the edit modes (`AddOnDragKey`, shown only where the pointer is coarse), Flat's label kept: "Add note on
  drag". On, a touch in the caret's column starts a new note at the chosen value that follows the finger with the
  loupe and a tick per line (the haptics above), and is written where it lifts; one Undo. Off, the same touch drags
  the note already there.
- **Its zoom.** Turning it on zooms the canvas until one staff space is at least 12px, at most 3× (`PageCanvas`'s
  `leastZoom`; the phone page view scales its lines instead), the caret's line brought into view; turning it off
  fits the music again.
- Words: "Add note on drag"; its status line "Touch the caret and drag to place a note". Russian in `ru` with them.

### System text, as Dorico's (built 2026-12-11)

`dorico/score-editing/TEXT_AND_CHORD_SYMBOLS.md`: system text belongs to the whole system, drawn above the top staff.
Here it is the text at the caret made the system's (Dorico's "Change Text to System Text"): ⇧⌥X, the Text menu's
System text, or its key beside Boxed text (disabled with no text there). It is drawn above the top staff wherever it
was written, and saved as the word `systext` on the note's marks (an optional word: no version bump). Its words:
"System text", "Текст системы".

A field docked at the foot on a phone shows its name as its placeholder ("Type a clef", "Add or remove bars, or a
barline"), so the learner who tapped its key sees what it takes; the small fields beside the caret on a laptop keep
no placeholder (2026-12-11).
On a laptop the typed fields show an example of what they take instead ("3, -6, t2", "+4, -2, ||", "fermata, //",
"treble, bass", "1, D.C., %", "tr, arp, gliss", "ped, *, legato").

### Attachment lines, as Dorico's (built 2026-12-11)

`dorico/score-editing/DRAG_INTERACTIONS.md` D0.6: Dorico draws a dashed line from a chosen or dragged item to the
note it belongs to. Here a single chosen mark that moves along the music (dynamic, text, expression, tempo,
ornament, fermata, pedal) shows a 1px dashed line in the focus colour from its near edge to its note's column, and it
follows the mark as it is dragged. Not a View setting: it shows only while the mark is chosen.

### Bold and italic text, Dorico's character style (built 2026-12-11)

`dorico/score-editing/TEXT_AND_CHORD_SYMBOLS.md` §A2.2–A2.3: Dorico sets bold and italic per text. Here a staff
text takes Bold text and Italic text (keys beside Boxed text, and the score menu's Text), each a toggle kept when the
words are retyped; saved words `tbold`, `titalic`; MEI `<rend fontweight="bold" fontstyle="italic">` inside the
box; MusicXML `font-weight`, `font-style` on `<words>`, read back. Size stays the song's text style.

### Erase background behind text, Dorico's (built 2026-12-11)

`dorico/score-editing/TEXT_AND_CHORD_SYMBOLS.md` §A4: Dorico can erase what lies behind a text. Here Erase
background, a toggle beside Bold and Italic (and in the score menu's Text), gives a staff text a 60-unit halo in
the page's own colour (`--card`) behind its letters, so it reads over lines and stems; MEI `<dir type="erase">`,
drawn by `score.css`; saved word `terase`. MusicXML has no erasure, so an export prints the text plain.

### Text below the staff (built 2026-12-11)

`ENGINE_FROM_BINARY.md` §5 Text, `kTextEventAboveOrBelow`: a text item can sit under its staff. Text › Below the
staff, a style toggle beside Bold, Italic and Erase background (menu and the Text keys), saved `tbelow`; MEI
`place="below"`, MusicXML `placement="below"` both ways.

### Verse numbers (built 2026-12-11)

`ENGINE_FROM_BINARY.md` §5 Lyrics, `kLyricShowVerseNumber`: a song with more than one verse prints "1.", "2." before
each verse's first syllable (MEI `<label>` in the `<verse>`); a song with one verse prints none.

### A verse marked as a translation (built 2026-12-11)

`ENGINE_FROM_BINARY.md` §5 Lyrics, `kLyricIsTranslation`: a lyric line that translates another prints in italics.
The lyrics field's Translation button (beside the verse steps, pressed while the verse is one) adds the verse to the
layout's `translations` (verse numbers 1–6). MEI types each verse `verse-N`; the score's host carries
`data-translated`, and `score.css` sets those verses italic, on the editor, the Player and print.

### A whole verse typed or pasted at once (built 2026-12-11)

`CONTEXT_MENUS_AND_INSPECTOR.md` §1.1, Edit line of lyrics: the lyrics field's "Verse n, whole" button opens a
dialog with the verse as text, in the lyrics' own tokens (a hyphen joins syllables, an underscore holds one over the
next note, a tilde skips a note), from the verse's first sung note. Save lays it on the tune's notes from there
(`setVerseText`), one undo step; the textarea keeps to 40% of the window so the dialog's buttons stay on screen.

### Text on more than one line (built 2026-12-11)

`TEXT_AND_CHORD_SYMBOLS.md` §A2.1: Dorico's Return starts a new line in a text item. Here Shift+Return does, since
Return writes the text and moves on as every typed field does; the text field is a one-row textarea that grows to
eight lines. MEI writes each line break as `<lb/>`; the saved word keeps it encoded.

### Underlined and struck-through text (built 2026-12-11)

`TEXT_AND_CHORD_SYMBOLS.md` §A2.2: Underline and Strikethrough join Bold, Italic, Erase background and Below the
staff as whole-text styles (Text keys and the Text menu; saved `tunder`, `tstrike`; MusicXML `underline` and
`line-through`, both ways). Verovio drops `rend="underline"`, so MEI gives the dir an `underline`/`strike` type and
`score.css` draws the lines. Super- and subscript set a run of letters, and wait with character styles. The Below
the staff key now reads "A↓", leaving the underlined face to Underline.

### Printed bar numbers wherever a bar is named (built 2026-12-11)

A bar is named by the number printed over it (`printedBarNumber`, `shared/lib/music`), counting a pickup as bar 0 and
following a bar's own numbering: the Keep bars range in a take (`KeepBars.tsx`) and a song's "stopped at bar" line
on All songs (`AllSongsShelf.tsx`) say what the score shows, never the bar's place in the list.

### A dynamic's words inside its mark (built 2026-12-11)

A dynamic's own words ("p dolce") are written inside the same MEI `<dynam>` as the dynamic, after a space, so
Verovio sets them on the dynamic's line in its italic, and they move, hide and take a size with it.
