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

- (Replaced 2026-12-10 by "Dorico's Notations panels, one at a time" below.) Why not Dorico's one panel at a time: the owner's rulings keep every key in view and greyed with its reason, never
  hidden; a tab that showed one section alone would hide the rest.

### Dorico's Notations panels, one at a time (2026-12-10)

Owner: "now only regrouping, i want everything coppied preciselly also the tab and other layout", "use also the
research folder", "read also the documentation … implement precisely", "research whether the tabs are really just
like a button to jump to this section in one long strip or are these separate tabs".

- **Separate tabs, one panel at a time.** Dorico's manual (Pro 5.1, 6.0 and 6.1, and iPad 1): "In the Notations
  toolbox, click the button for any panel you want to show, or the active button for the panel you want to hide."
  The shots agree: Holds and pauses (148) ends after Caesuras with the zone empty below it, and Clefs (131) shows its
  four sections only. A tab shows its panel; it never scrolls a long list. Keys inside a panel still stay in view,
  greyed with their reason (the earlier ruling's point), never hidden by a selection.
- **The strip:** a vertical column of 44 tabs at the panel's right edge on the laptop (Dorico's right-zone toolbox),
  the chosen tab honey as the side rail's; along the sheet's foot on a phone. Dorico's order: Clefs, Key signatures,
  Time signatures, Tempo, Dynamics, Ornaments, Repeat structures, Bars and barlines, Holds and pauses, Playing
  techniques, Lines, then our Text. The notes' own tabs (Note, Accidentals and pitch, Articulations) lead, for
  Dorico's left Notes panel.
- **Each panel folds into Dorico's own sections**, named as `research/dorico/palettes/PALETTES.md` part A reads them
  from the app: Clefs (Common Clefs, Octave Lines); Tempo (Tap Tempo, Absolute Tempo Change, Gradual Tempo Change,
  Relative Tempo Change, Reset Tempo, Rhythmic Feel); Dynamics (Immediate, Gradual, Force/Intensity of Attack,
  Combined); Ornaments (Baroque and Classical, Jazz, Arpeggiation, Glissandi); Repeat structures (Repeat Endings,
  Repeat Jumps, Repeat Sections, Repeats Within Beats, Bar Repeats, Playback); Bars and barlines (Insert Bars, Create
  Barline, System and Frame Breaks, Ossia Staves); Holds and pauses (Fermatas, Breath Marks, Caesuras); Playing
  techniques (Keyboard, Strings, Brass); Lines (Horizontal).
- **Moved to Dorico's places:** pedals, una corda, tre corde, mano destra and sinistra to Playing techniques ›
  Keyboard; bowing to Strings, stopped and open to Brass; jazz articulations to Ornaments; octave lines and loco to
  Clefs; tremolos and bar repeats to Repeat structures; repeat barlines to Bars and barlines; swing to Tempo.
- **Words two to a row** (Repeat Jumps, the tempo words), as Dorico's 145, never cut.
- Still owed, nothing dropped as unknown: Dorico's full sets (eight fermatas, four breath marks, the Keyboard
  techniques of 150, uncommon and archaic clefs, tap tempo and the tempo equation, bar rests and tick barlines,
  vertical lines, tonality systems), each from the manual, in `loop-plan.md`. Hiding the panel from its active tab
  waits for the strip to live outside the panel, as Dorico's does.
- **The toolbox, from the manual** ("Notations toolbox", Dorico Pro 6.2 help, and `research/dorico/ui-flow/APP_FLOW.md`
  §3, `UX_PATTERNS.md` P6, P15, P21): it sits on the window's right edge in Write mode, always shown; its panel opens
  to its left in the right zone. At its top, **Panels | Popovers**. Panels: each button "Hides/Shows" its panel
  (Clefs, Key Signatures, Time Signatures, Tempo, Dynamics, Ornaments, Repeat Structures, Bars and Barlines, Holds and
  Pauses, Playing Techniques, Lines, Cues, Video, Comments, Proofreading). Popovers: the same buttons open a type-in
  field at the caret ("above the top staff … at the caret position or the earliest selected item", only with the caret
  or a selection), plus Rehearsal Marks, Text, Lyrics, Chord Symbols, Note Tools, Fingering, Figured Bass. Panels keep
  their items in place and never remove one (P15); each section's header folds it, 200 ms (P21); the zones show and
  hide whole, instantly, ⌘7 left, ⌘9 right, ⌘0 all.
- **Drawn (v1115):** the toolbox at the window's right edge, always shown, its panel to its left; the active button
  hides the panel. At its top, Panels | Popovers (the palette and keyboard icons, honey when chosen). Popovers: Clefs,
  Key signatures, Time signatures, Tempo, Dynamics, Ornaments, Repeat structures, Bars and barlines, Holds and
  pauses, Playing techniques, Rehearsal mark, Text, Lyrics, Chord symbols, Fingering, each a type-in field above the
  staff at the caret. Its hint is the manual's own example where the manual gives one (Key `C · c · 3# · 4b`, Tempo
  `(q=72) · [q=96]`, Dynamics `f · (f) · p<f>p`, Chord symbols `C · Cmaj7 · (Cmaj7)`). The manual lists no entry codes
  for clefs, time signatures, ornaments, repeats, bars, holds or fingerings, so those hints are our own until the
  app's parser is written; each parser is built from the panel's names, so a panel item's name typed creates it.
  The rail's Notation place holds Accompaniment alone, Dorico having no place for it.
- **Holds and pauses complete (v1116):** Dorico's eight fermatas (Fermata, Very short, Short, Long, Very long,
  Short (Henze), Long (Henze), Curlew (Britten)), four breath marks (Comma, Tick-like, Upbow-like, Salzedo), five
  caesuras, as `PALETTES.md` part A's holdspausespanel and shot 148.
- **Playing techniques › Keyboard complete (v1116):** Dorico's keyboard set in shot 150's order, names from the
  library (`palette-inventory.json`, `pta.keyboard*`): Ped., Sost., una corda, Retake pedal, pedal levels ¼ ½ ¾ 1,
  con Ped., senza Ped., sopra, Clavichord Bebung (2, 3, 4 fingers), sotto, pedal heel 1, 2, 3, heel toe, heel to toe,
  L.H., m.d., m.s., mano destra, mano sinistra, Pluck inside, R.H., toe 2, toe 1, toe to heel; then ours: pedal
  change, pedal up, tre corde. Heel and toe signs drawn as SMuFL's keyboardPedalHeel and Toe glyphs (U, ∩, O, Λ, V).
- **Clefs complete (v1117):** Dorico's 26 clefs (`palette-inventory.json` clefs) in its three sections, each drawn on a
  small staff in its place, as shots 131 to 133: Common (Treble, Bass, Alto, Tenor, Treble 8 below, Percussion,
  Percussion rectangular, 6-string and 4-string tab); Uncommon (Alto 8 below, Bass 15 below and above, Bass 8 below and
  above, French violin, Invisible, Indian drum, Treble 15 below and above, Treble 8 above); Archaic (Soprano, Baritone
  bass, Mezzo-soprano, Baritone, Sub-bass, Tenor 8 below); Octave Lines (8va, 15ma, 22ma, 8vb, 15mb, 22mb, loco).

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

- **Tempo complete (v1118):** Dorico's Tempo panel as shots 138 to 141, each section folding: Used in This Flow (the
  song's own marks, Verse 80); Tap Tempo (Tap, the beat unit from sixteenth to dotted, the BPM it reads, Create); Absolute
  Tempo Change with the Slower to Faster range over its 56 words, each with its BPM; Gradual Tempo Change (poco, molto;
  accel. to string.); Relative Tempo Change (più, molto, poco, meno, appena, doppio, non troppo, non tanto; Lento to
  rubato); Reset Tempo (L'istesso tempo, Tempo I and II, Tempo primo and secondo, a tempo); Tempo Equation (two units,
  =, Create). Rhythmic Feel stays below them. The shots give 26 of the BPM values; the other 30 are the usual values
  for each word, ours, to be checked against Dorico's Tempo text settings when that page is read.

- **Bars and barlines complete (v1119):** Dorico's panel as shot 147 and the manual's Bars and Barlines panel page:
  Insert Bars (where, End of Flow first; how many, a stepper from 1; Insert Bars), Insert Bar Rest, Create Barline with
  the shot's 12 in its order (Normal, Double, Dashed, Final; Tick (top), Short (center), Short (top), Thick; Double
  thick, Start repeat, End repeat, End/Start repeat), named as the barline popover's table names them, each drawn on a
  five-line staff with a thin stroke. Triple and Tick (bottom) are the popover's alone, as in Dorico. Our own bar
  tools (add, delete, split, join, bar length, Repeat ×N and the rest) stay as Edit Bars, since a panel never loses an
  item (P15). The other places Insert Bars offers (Start of Flow, Before and After Selection) are ours until the
  manual's Inputting bars page is read.

- **Repeat structures complete (v1120):** Dorico's panel as shots 145 and 146: Repeat Endings (a repeat ending, add an
  ending: the two tiles that make every ending, in place of our 1st to 4th), Repeat Jumps in Dorico's order (D.C. al
  Fine, D.C. al Coda, D.C., D.S., D.S. al Fine, D.S. al Coda, To Coda), Repeat Sections as words (Segno, Coda, Fine),
  Tremolos (one to four strokes, buzz, none; two-note one to four, none; a tremolo before and after a tie; the five-
  stroke ones go, as Dorico has none), Rhythm Slashes (Create Slash Region, in place of Fill with slashes), Bar Repeats
  (our one, two and four bars, then Create Bar Repeat Region), Numbered Bars (Create Numbered Bar Region). Playback
  (play on pass, unroll) stays ours, last. The two tie tremolos' names are ours until the manual's Tremolos page is read.

- **The strip's icons as Dorico's (v1121; owner, 2026-12-10: "copy also the tab icons and other icons precisely"):**
  from shot 145's Notations toolbox: Clefs a treble clef; Key signatures two sharps; Time signatures 3 over 4,
  stacked; Tempo ♩=72; Dynamics the forte glyph; Ornaments the tr glyph; Repeat structures an ending bracket with 1.;
  Bars and Barlines staff lines ending at a thin and a thick barline; Holds and pauses a fermata; Playing techniques
  the down-bow and up-bow (V ⊓); Lines an arrow. Panels and Popovers keep the palette and keyboard. One drawing in the
  category bar, so the phone's tabs take the same icons. Our own tabs (Notes, Pitch, Articulations, Text) have no
  Dorico tab; they take the left Notes toolbox's icons when that item is copied. Dorico's Cues, Markers, Comments and
  Proofreading tabs have no feature here to open.

- **Dorico's styles, measured (v1122; owner, 2026-12-10: "check also how its styles work how colors are managed, all
  depths"):** shot 147, each surface by its most common colour. Dorico's dark theme is a ladder of seven tones and
  nothing else: dividers and the well behind Panels and Popovers #131415; panel body and status bar #1f2429; toolbars,
  toolbox columns and the strip #272d33; a sunk number field #29323b; an open section's head #2c333b (a closed head is
  flat with the body); raised controls, buttons, dropdowns and the mode tabs #36414d; one blue #295b82 for every active
  thing (mode tab, strip tab, Panels, Page view). Text is #dbe0e6, white only on the blue. No shadow anywhere: depth is
  tone and 1px dark lines. The caret and selection are #ff8000, linked items #006cbf (`coloursPreferences`); motion
  only on feedback, 100 to 200 ms (UX_PATTERNS). Its desk is a blue gradient, its paper #fef2da. No light-theme shot
  exists, so the ladder is carried over as relations, in our tones: the panel body SHEET; the strip one step down,
  PAGE; an open section's head a PAGE band across the panel, a closed one flat; controls raised in FILL; the number
  field sunk, SHEET with a LINE ring; Panels and Popovers in a FILL well; honey the one active colour. Our paper, desk
  and selection colours stay ours (piano-data/DESIGN.md).

- **Dorico's contrast, its icons and its layout (v1123; owner, 2026-12-10: "the contrast is not the same as with the
  doricos colors", "the icons are still much more different then doricos icons", "the layout of the for example
  dynamics is not the same ... make proper flexible and maintainable precise implementation of the dorico layout"):**
  - Contrast: each tone keeps Dorico's luminance ratio to its panel body, in our warm hue against SHEET: strip
    #F3EFEB (1.12), number field #EDE7E0 (1.20), an open section's head #EBE6DD (1.22), controls and chips #DACFC0
    (1.51). Every active thing (strip tab, Panels or Popovers, a beat unit) is one blue, our LINK #356890 beside
    Dorico's #295b82, with a white icon; honey stays the one act per screen (Von Restorff).
  - Icons: drawn from Bravura, the SMuFL font Dorico draws them in (SIL Open Font Licence 1.1). `piano-data/design/canvas/
bravura.py` turns the glyphs into paths in `bravura.json`: the strip's clef, sharps, 3 over 4, forte, trill,
    fermata and bowings; every dynamic, hairpin, fermata, breath mark and caesura tile. The app draws the same glyphs
    from Verovio's Bravura when ported.
  - Layout: no boxed grid. A section's items sit free on the panel, a set number to a row, from one table (`DCOLS`:
    Immediate and Force three, Gradual two, Tremolos three, barlines and clefs four, Repeat Endings one, four
    otherwise; words two); an item shows its fill only when chosen. Modifier chips are Dorico's small square-cornered
    sans labels above the items.
- **Dynamics complete (v1123):** shot 142: Immediate (subito, possibile, poco, molto, più, meno; pppp to ffff, three
  to a row; Show More), Gradual (poco, molto, poco a poco, niente; both hairpins, cresc., dim., the two messa di voce
  hairpins), Force/Intensity of Attack (fz, ffz, rfz, rffz, sfz, sffz, mfz, then our sf, rf, sfp, sfpp), Combined (a
  subito chip; fp between two louder and softer steppers; swap). Type a dynamic goes, as Popovers holds it; fp and pf
  are made in Combined. What Show More reveals is not in the shots; it waits on the manual's Dynamics panel page.

- **Ornaments complete (v1124):** shots 143 and 144, the names from Dorico's popover entries. Jazz: Plop, Lift short,
  medium and long; Scoop, Lip fall short, medium and long; Scoop rough and smooth, Doit rough and smooth; Plop rough
  and smooth, Fall rough and smooth; Remove; then Bend, Flip, Jazz turn, Smear. Baroque and Classical: Dorico's 40 in
  its order (Trill, Short trill, Mordent, Turn; Inverted turn, Haydn ornament, Pincé, Port de voix; then the
  precomposed cadences, slides, slide-trills, turn-trills, Schleifer, Shake, Tremblement, Tremblement appuyé, Turn
  with slash, Turn up, Inverted turn up), each drawn from its Bravura glyph. Arpeggiation: Upwards, Downwards,
  Curved, Non arpeggio. Glissandi: Straight, Wavy. Guitar: Guitar bend, Vibrato bar dive and return, Vibrato bar
  scoop, Vibrato bar dip, then the Vibrato bar line across the row. Our Lower mordent is Dorico's Mordent and our
  Mordent its Short trill. Tremolo with attack and with release, New repeat ending and Add segment to existing
  repeat ending take the popover's names too. The rough and smooth jazz names read the shot by the popover's plop,
  scoop, lift, doit and fall with their smooth forms.
- **The layout's rule (v1124):** a section is a 12-column grid; an item spans 3 (four to a row) or, when its glyph is
  wide, 4 (three to a row), as Dorico's Baroque and Classical rows run four then three; `DCOLS` sets a section's
  count where Dorico keeps one; `GSPAN` sets one item (the Vibrato bar line across the row). A section can continue
  without a head after a button (Jazz after Remove).

- **Time and Key signatures complete (v1125):** shots 135 to 137. Time: Used in This Flow (the song's 3/4), Common
  (2/4, 2/2, ¢, 3/2; 3/4, 3/8, 4/4, C; 5/4, 5/8, 6/4, 6/8; 7/8, 9/8, 12/8, and the open meter X), each in Bravura's
  time-signature digits, four to a row; Create Time Signature (Regular, Aggregate, Alternating, Interchangeable; the
  beats and the beat unit; Pick-up bar of, from 1/2 beat; the result to place). Key: Tonality System (Equal
  temperament 12-EDO first; new, duplicate, edit, import, export, delete), Used in This Flow (the song's key on a
  staff), Key Signatures (Major or Minor; the key on a staff with sharper and flatter steps), Custom Key Signatures
  (none yet, said in a line), Accidentals (triple flat to triple sharp). Type a key and Type a time signature go, as
  Popovers holds them. The other tonality systems and time-signature types past Regular are named from Dorico's
  manual's lists as remembered; they wait on its Tonality systems and Types of time signatures pages.

- **Clefs and Holds as drawn by Dorico (v1126):** shots 131 to 134 and 148. Each clef is Bravura's glyph on a
  five-line staff with a whole note at middle C on its ledger lines where it falls off the staff, two to a row (the
  bass clef's C above, the treble's below, the C clefs' on their line); Uncommon and Archaic start folded, as Dorico
  opens them; Octave Lines are Bravura's 8, 15 and 22 with their hooks up and down, three to a row, then loco.
  Fermatas four to a row; every hold at its glyph's true size, so the breath comma stays small as in Dorico. A
  folded section's head carries a hairline, and the lines tool no longer reads a shut head as a heading.

- **Lines complete (v1127):** shots 159 and 160. Horizontal: Start and End, each attached to a note, a barline or
  the rhythmic grid (the grid chosen, as the shot), with the line between; then Dorico's 32 styles one to a row, each
  drawn whole across the panel (two curved arrows; dashed with open and filled arrows; dotted with hooks, arrows and
  bars; solid with the same; thick and very thick with bars; two waves; six wedges in three widths; three trill
  lines); Edit line styles. Vertical: Dorico's 14, five to a row (both braces; dashed and solid lines with hooks,
  brackets and arrows); Edit line styles. Our eight line tiles moved from Articulations are these styles now. The
  style names are ours, read from their shapes, and the attachment names from the icons; both wait on the manual's
  Lines panel page.
- **Playing techniques as Dorico's (v1128):** shots 149 and 150. Common first, Dorico's 22 words (aperto to with
  mute, the harmonic circle among them) flowing at their own width as Dorico sets them, never in a grid; Keyboard in
  Dorico's order (v1116), the same flow; each family ends in a + (New playing technique) and an edit button (Edit
  playing techniques). Strings shows what the shot shows (alla chitarra, a.s.t., arco, au talon, col legno battuto,
  col legno); Wind, Brass, the percussion families and Choral are folded in the shots and wait on the manual.
- **Every playing-technique family (v1129):** shots 151 to 158 show them all. Dorico's order: Common, Keyboard (the
  piano's own family, which Dorico lifts to the top and lists again at the foot; drawn once, at the top), Choral,
  Strings, Guitar, Harp Pedals, Wind, Brass, Unpitched Percussion, Pitched Percussion. Every word is Dorico's, in its
  order; every glyph is Bravura's, chosen by its shape in the shot, and named by Dorico's own technique name where
  `research/dorico/library-data/playing-techniques.json` has one (Mouth closed, Bow on bridge, Rim shot, Harmon mute,
  stem in…), else by SMuFL's description (v1135). Harp Pedals is Dorico's pedal diagram: D C B | E F G A, each pedal a slot
  stepping flat, natural, sharp on a click, then Create. Guitar, Harp Pedals and the two percussion families start
  folded, as the shots first show them; a folded head's chevron points left (‹), as Dorico's, on every panel.
- **The Notes toolbox and panel in Dorico's words (PALETTES.md, shots 028, 029, 115 to 127):** the toolbox, top
  to bottom, is Dorico's (`ToolboxKeys`): Select (mouse input off: a click on the staff chooses, never writes),
  Start note input (⇧N or Return shows the caret, the key hides it again; hidden, letters, keys and clicks write
  nothing), Pitch before duration (K: a letter or key waits under the caret, named in the caret line, until a
  duration writes it), Chords (Q), Insert (I), Lock note durations (L: letters change the pitches only), Force note
  durations (O: notes written while on carry Force duration, the flag the score menu's Rhythm › sets on chosen notes),
  Create voice (⇧V), Dotted notes (.), Rests (,: while on, a duration writes a rest of that value), Tuplets (;), Grace
  notes (/), Tie (T), Scissors (U; ⌥U at every grid point is in the score menu's Rhythm ›). Each is pressed while on.
  On a touch screen Add note on drag follows Start note input. A tool with options carries Dorico's corner triangle
  and opens them on a right-click, a long press, or the context-menu key, the chosen one checked: Insert (Voice,
  Global: the score holds no other players, so Player and Global adjustment of the current bar have nothing to act
  on), Create voice (Create voice, Create slash voice ⇧⌥V, whose notes are written as rhythm slashes, Next voice V),
  Dotted notes (1, 2 or 3 dots: the score holds three), Grace notes (Slashed, Unslashed; ⌥/ writes a slashed one).
  The phone's palette Notes carries the same toolbox, less the dot, rest and tie its bar already holds. The panel
  (`NotesZone`): the durations breve to 64th in two columns, ♮ ♭ ♯, the slur, then Dorico's eight articulations in
  its two columns, Accent, Marcato, Stressed, Unstressed beside Staccato, Tenuto, Staccatissimo, Staccato-tenuto,
  keys [ ' { " and ] \ } | (Stressed and Unstressed saved as `stress` and `unstress`, Verovio's MEI artics,
  MusicXML's `<stress/>` and `<unstress/>`), Remove articulations last. Fermatas and the breath mark are Holds and
  pauses. Exchange voices and Swap staves are the score menu's Voices ›; Lock caret and Input on both staves its Note
  input ›, each ticked while on. ⇧⌥← ⇧⌥→ shorten or lengthen the chosen notes by the rhythmic grid.
- **The laptop's right strip holds only Dorico's panels (PALETTES.md §A):** Clefs, Key signatures, Time signatures,
  Tempo, Dynamics, Ornaments, Repeat structures, Bars and barlines, Holds and pauses, Playing techniques, Lines,
  Comments, Cues, Video, Proofreading. Note, Accidentals and pitch, Articulations and Text leave it: the durations,
  accidentals and articulations are the left zone's Notes panel, text is the popovers', and the rest of those tools
  move to the score's right-click menu. Comments holds Create, Edit, Reply to, Export and Delete Comment, then
  Conductor Symbols (Bravura's eleven) and Function Symbols (T, S, D, Tp, Sp, Dp, D⁷, DD); Cues holds Create Cue and
  Suggest Cues with Update and Highlight suggestions; Video holds Properties… and, under Marker, Find Tempo…. The
  phone's palette keeps every category.
- **The tools that left the strip live in the score's right-click menu, in Dorico's submenus:** Cut, Copy, Paste,
  Paste Special ›; Notes ›, Accidentals ›, Stems and Beams ›, Rhythm ›, Noteheads ›, Voices ›, Fingering and
  Position ›; Flip, Hide; Remove selected range, Delete. A submenu opens beside its row on hover or click (to the left
  when the right has no room), each item with its shortcut.
- **Every name is Dorico's (PALETTES.md §A and §B):** Jazz is Dorico's sixteen, in its order, each drawn as a
  notehead with Bravura's brass mark: Plop Bend, Doit Bend (Short, Medium, Long), Scoop, Fall Bend (Short, Medium,
  Long), Lift (Wavy, Straight), Doit Smooth (Wavy, Straight), Plop Smooth (Wavy, Straight), Fall Smooth (Wavy,
  Straight), with Remove at the foot. Holds read Very Short Fermata, Breath Mark (Comma), Curved Caesura…; the
  clefs are Dorico's 26 in title case (Treble Clef 8 Below, Sub-bass Clef) and the octave lines Octave up, Two
  octaves down, Loco…; repeat endings read Create Repeat Ending and Add Section To Repeat Ending; tremolos One Stroke
  Single-note Tremolo, Z on Stem, Remove Multi-note Tremolo…; the key steps More Sharps/Fewer Flats and Fewer
  Sharps/More Flats; the Tonality System's six buttons New, Duplicate, Edit, Import, Export and Delete Tonality
  System; the playing techniques' foot Add Playing Technique and Edit Playing Technique. The Lines panel names its 32
  horizontal and 14 vertical styles as Dorico does (Dashed line (short) with inward-pointing hooks, Flat-top wedge
  (thin-thick), Wiggly line (slow-fast)…), its attach choices Attach to notehead, Attach to barline (where
  available), Attach to rhythmic position, and its foot Edit Lines.
- **Proofreading as Dorico's (v1130):** shot 162. The strip's last button: Categories (All, Notes and rests, Bars
  and time signatures, Accidentals), Show ignored, Clear ignored, then each issue as a card with a red edge, its text
  and its bar, and Ignore; Mark proofreading complete at the foot. The issues are the song's own (the pick-up bar
  short, bar 9 long, a redundant accidental). Dorico's Flows field is left out: a song is one flow. Cues (shot 161)
  is left out: it serves parts for an ensemble, and a song here is one piano.
- **Dorico's left zone on the laptop (v1131):** shots 114 to 127 and 117. At the window's left, beside the rail, the
  Notes toolbox: a column on the strip's tone with Hide the Notes panel, then Select, Start note input, Pitch before
  duration, Chords, Insert; Lock to duration, Force duration; Create a voice, Dotted notes, Rests, Tuplets, Grace
  notes, Tie, Scissors (Dorico's order, each named by its tooltip in the shots; a mode or switch held in the one blue).
  Beside it the Notes panel, two columns: the durations breve to 64th, the natural, flat and sharp, the slur, and
  Dorico's eight articulations (accent, staccato, marcato, tenuto, stressed, staccatissimo, unstressed,
  staccato-tenuto) and Remove articulations, every glyph Bravura's. ↑ ↓ in the panel move by its two columns, to the
  key above or below; ← → walk the keys in order. A corner key that cannot act (Create a voice off a piano staff)
  opens no menu by long press, right-click or the Menu key. Create a voice is an act, never shown held; Start note
  input's tip names both its keys, ⇧N to start and Esc to stop, as its click turns note input on and off. The top
  bar loses its note row: Dorico's toolbar holds no notes. Dorico's maxima, longa and 128th to 1,024th are not drawn:
  the tick grid's 5040 a quarter has no 128th, so nothing here can write one.
  The rail's panel starts closed on the laptop and the right zone opens on Clefs, Dorico's first panel, so the page
  keeps its size; our own Note, Pitch and Articulations panels stay in the strip with everything the left zone does
  not hold. The page fits what is left between the zones.
- **Accompaniment in its own place (v1132):** it no longer heads every palette panel on the phone. On the laptop it
  is the rail's Accomp. place (v1114); on the phone it is a row of the ☰ menu under Versions, with its pattern as the
  value, opening its own sheet with Back (Pattern › and its filters inside). The palette holds only notation. The
  menu's Duplicate row gains its icon, missing until now.
- **The phone's strip checked (v1133):** the phone keeps its category bar (one drawing with the laptop's strip, so it
  carries Proofreading and every new icon); the playing techniques' + and edit buttons are 44 (Fitts on a phone), and
  the open palette's first heading has 12 above it, more than the 8 to what it heads (proximity).
- **Our own panels' marks from Bravura (v1134):** Note, Pitch and Articulations keep their tabs but every mark in
  them is now Bravura's, as in Dorico's panels: the durations and dotted values, the rest, the bar repeat, both grace
  notes, every accidental (double and triple, natural-sharp and natural-flat, Stein's and Zimmermann's quarter tones,
  the Turkish komas, sori and koron, the courtesy accidental in its parentheses), the articulations, the brass and
  string marks and the breath mark. One drawing, so the phone's tiles and the laptop's left zone take the same marks.

### Dorico's two zones in the app, on a laptop (2026-12-10)

Owner: "also you didnt finish the doricos palete port right and left arent the same as the dorico does". The app now
lays the laptop editor as the board and Dorico's Write mode do (`PALETTES.md` §A and §B):

- **Left zone** (`NotesZone`): the Notes toolbox, a 56 column of Dorico's tools (above, in Dorico's words); beside it
  the Notes panel, 120 wide, two tiles to a row: every duration, the three accidentals, the slur and the
  articulations. The top toolbar loses its note group on a
  laptop (the board's toolbar holds only edit, view and file acts); the phone keeps it.
- **Right zone** (`NotationsZone`): the Notations panel, 320 wide, one category at a time, its items free on the panel
  six to a row (`FreeTiles`, no boxed grid); at the window's edge the 56 strip, its Panels · Popovers pair on top, then
  the category tabs (choosing the open tab folds the panel) or the popover buttons (key, time, tempo, dynamics, text,
  lyrics, chord symbols, fingering: the popovers the editor has).
- **Right-click** (`ScoreMenu`): Dorico's submenus on a chosen note: Paste special, Notes, Accidentals, Stems and
  beams, Rhythm, Notehead, Voices; their rows as tall as the items (the kit's `DropdownMenuSubTrigger`, every menu).
- Since: the strip's tabs in Bravura (clef, two sharps a key signature apart, forte, trill, fermata, the three glyphs
  added to the kit's SMuFL table from Bravura's outlines); every active thing in the zones our link blue with the
  background's ink; the Clef, Key and Time pickers free too (`PickerFree`); a fixed number to a row (four, dynamics
  three); the strips on the `zone` tone (#F3EFEB by day, Dorico's 1.12 step); the right-click Transformations (step,
  invert, retrograde, rotate, explode, implode), Rhythm's meet-the-next-note and slashes, Voices' swap staves. Walked
  with Tab: no ring cut.
- The rail's place holds Accompaniment alone (labelled Accomp., its tip the full word, as the board); every note tool
  has a home: the Notes toolbox and panel, the Notations panels (octave lines under Clef, the further accidentals
  under Key signature), Popovers (figured bass, rehearsal mark) and the right-click submenus (Chord symbols, Text,
  Position, cue size, l.v., force duration, feathered beams). Recent goes on a laptop, as Dorico has none. The phone
  keeps its one palette sheet.

### The phone's palette sheet in Dorico's layout (built 2026-12-10)

The phone and tablet sheet (`PaletteSheet`) takes the laptop's free tiles: no boxed grid, each section a set number
to a row from the one table (`FREE_COLUMNS_OF`, dynamics three, four otherwise; `PickerFree` for Clef, Key and Time).
Its section heads are the board's Dorico heads: an open one a `muted` band bleeding to the sheet's edges, a closed one
a hairline under its name, 44 tall, the chevron at the right.

### Comments: Dorico's comments, conductor and function symbols (built 2026-12-10)

The palette gains Dorico's Comments panel, after Lines, on both sizes. It holds Conductor Symbols, then Function
Symbols, as the board draws them. Conductor Symbols are Bravura's eleven (Two, Three and Four beats, simple and
compound; Strong, Weak, Left and Right beat; Unconducted), each a SMuFL tile. Verovio's bundled Bravura has none of
them (tested 2026-12-10), so the score writes a `dir` of type `smufl-<glyph>` and `svg-smufl-dirs.ts` draws the
glyph from the app's own SMuFL outlines; MusicXML writes and reads them as `<symbol>`. Function Symbols are T, S, D,
Tp, Sp, Dp, D⁷, DD, each named in full with its meaning in the tip, printed upright, not italic (Verovio `rend
fontstyle="normal"`, MusicXML `font-style="normal"`), and read back by their letters. Both are expressions on the
chosen note.

Comments themselves head the panel, as Dorico's CommentsPanel: Create comment (⌥C, Dorico's Show Comment Dialog),
then, only when a comment is at the caret or chosen in the list, Edit comment, Reply to comment (⌥R) and Delete
comment (Undo in its toast); Export comments when the song has any (a .txt of bar, beat, time, text and replies).
The panel's three groups fold as the board's (Comments, Conductor symbols, Function symbols), each key a word
as the board draws them; a group's fold is remembered (`PanelGroup`, only in the laptop's right zone). Under the
keys, the song's comments in score order, each its place, reply count and text; a click chooses it. A
comment is kept on the song (`PiecesState.comments`, by piece, optional as `liveTempo` is): place (tick and staff),
text up to 2000 characters, time, replies. The form is a dialog on a laptop and a page on a phone; closing it gives
the focus back to what opened it, never to the title. Its text field takes the focus as it opens.

A comment is drawn on the score as Dorico draws it: a speech-bubble marker above its staff at its place (2.5
spaces, the link colour, filled when chosen); a click chooses it and puts the caret there (`SheetCommentsShown`).
While any modal dialog is open the editor's keys stay off, so letters typed before a field has the focus never write
notes or rename the song.

### The scissors keys drawn as scissors (owner, 2026-12-10)

Owner: "what is with the icons like scissors what is wrong with this". The two Scissors keys were a dashed line
crossed by short strokes, read as a plus and a sharp, nothing of a cut. Now lucide's Scissors (split the note at the
caret) and Scissors-line-dashed (split it into the chosen value), the icon set the panel's other drawn acts use, at
the keys' 24px.

### Every key's picture checked (owner, 2026-12-10)

Owner: "chekc also all the icons". Every category walked at 1000 wide: Note, Accidentals and pitch, Articulations,
Clef, Key and Time signature, Tempo, Dynamics, Ornaments, Barlines and repeats, Bars, Holds and pauses, Playing
techniques, Lines, Comments. Two faults found and fixed: the Scissors keys (above), and the Time signature tiles,
whose grid filled the row with empty tracks so a sixth, blank tile showed after ¢; the tiles now share the row
(`auto-fit`). The rest draw what their names say.
