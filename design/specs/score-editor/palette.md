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
