# Score editor: The palette

The reasoning and history behind the rulings in [`../score-editor.md`](../score-editor.md), moved there unchanged on 2026-12-10; searched by heading, read for the item in hand.

### The palette's names on or off (2026-12-09)

Owner: "what about the pallete menus or options with names and with no names switch like flat. how do other editors do
this". Flat's panels show icons with tooltips (its changelog and help name no labels switch); MuseScore sizes its palette
cells and Sibelius offers a Compact View; Dorico's panels are icons with tooltips. So the palette keeps the icons by
default and gains a Names switch (Lucide `letter-text`, pressed in sand): in the Notation panel's head before Fold, and
beside Recently used in the phone's open sheet. On, every section's table turns from 8 across into two columns of the
sign and its name, 44 high, the name truncated; off, the icons alone, named in their tooltips. Saved app-wide
(`paletteNames`), not a Settings preference. Canvas v1071; app `NamesKey.tsx`, `KeyGrid`'s `NAMED` form.

### The board's palette level with the app (2026-12-10)

A key-by-key comparison of the app's palette (its keys' names, section by section, at 1710) against the Editor boards'
tiles found the boards drawing a sample: Note lacked Tuplets and Acciaccatura; Pitch the diatonic, semitone and
octave steps; Ornaments the arpeggios, Lower mordent and Inverted turn; Dynamics sf, sffz, fz, rf, rfz, fp, sfp, sfpp,
pf and the three pedal marks (one "Pedal" before); Tempo the eleven tempo changes (rit. to rubato); Barlines and
repeats Repeat ×N, the 2nd to 4th endings, To Coda, Fine and the six D.C. and D.S. jumps; Text the 28 technique
words (dolce to loco). Each is drawn now in the app's order; Double, Final and Single barline moved from Bars to
Barlines and repeats, where the app keeps them; "Straight" reads Straight eighths and "Tempo" Tempo change, the
app's names. The Clef, Key and Time tables stay a sample on the board (the full tables are the app's, ruled "bare
tables").

### The palette in Dorico's order, with tabs on the laptop (2026-12-10)

Owner: "The palette regrouped, as Dorico's panels, windows and tabs". Dorico's Write mode has two toolboxes
(`dorico/palettes/PALETTES.md`, part A): the Notes toolbox on the left (durations, accidentals, articulations, slurs)
and the Notations toolbox on the right, one panel at a time chosen by its tab (clefs, key signatures, time signatures,
tempo, dynamics, ornaments, repeat structures, bars and barlines…). The palette now reads in that order: Recent, then
the notes' own sections (Note, Pitch and representation, Articulations), then the notations as a score is read (Clef,
Key signature, Time signature, Tempo, Dynamics, Ornaments, Barlines and repeats, Bars, Text) (`PALETTE_CATEGORIES`).
The laptop's docked Notation panel gains the phone's category tabs (one `CategoryStrip`), pinned at the top of its
scroll under Accompaniment: a tab jumps to its section, and the tab follows the section at the top as the panel
scrolls. The panel keeps every section in one scroll, as before, so nothing is hidden behind a tab (the folds still
close a section).

- Why not Dorico's one panel at a time: the owner's rulings keep every key in view and greyed with its reason, never
  hidden; a tab that showed one section alone would hide the rest.

### Names never cut, signs never clipped (2026-12-10)

Measured with names on, every key's parts against its own box: the sign column was 40 wide, so a word sign (poco rit.,
molto accel., Larghissimo, D.C. al Fine, cantabile, Sostenuto pedal; 24 keys) ran out of its column over its name,
and every name was cut with an ellipsis. The sign column now grows to its sign (at least 40), the name wraps onto a
second line in the 44-high row and is never cut (a word longer than the column hyphenates, as Russian's
"Четвертитоновый" and "Предупредительный" do, breaking anywhere where the browser has no dictionary), and a word key keeps a whole row, as when names are off (`NAMED`,
`palette-keys.tsx`). Names off, nothing overflows but the repeat signs' staff lines, drawn edge to edge on purpose.

### No section hidden on the chord row (2026-12-10)

With the caret on the chord row the palette left out six sections (Pitch and representation, Articulations, Clef,
Tempo, Dynamics, Ornaments), so the palette changed shape as the caret moved. Every section now stays in place,
greyed with its reason in each key's tip, "Choose a note on a staff." (`categoryWait`, `palette-categories.ts`); the
sections that change notes still wait, off the chord row, with "Select one or more notes first." The picker cells
(clefs, keys, times) take the same wait as the keys (`PickerCell` reads `KeysWait`), so the Clef grid greys rather
than vanishing when no staff is chosen.

### Accidentals and pitch (2026-12-10)

"Pitch and representation" was Flat's own panel name; MuseScore's palette and Dorico's Notes panel call the same keys
Accidentals, and most of the section is accidentals (then the step and octave moves, the ottavas and the noteheads).
It reads "Accidentals and pitch" now ("Знаки альтерации и высота"); the other names already match what musicians look
for (Clef, Key signature, Time signature, Tempo, Dynamics, Ornaments, Articulations, Barlines and repeats, Text).
