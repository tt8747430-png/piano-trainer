# Score editor: Layout and engraving

The reasoning and history behind the rulings in [`../score-editor.md`](../score-editor.md), moved there unchanged on 2026-12-10; searched by heading, read for the item in hand.

### R74, ☰ and the settings pages as Flat's

- **R74, ☰ and the settings pages as Flat's** (owner, 2026-11-26: "and also the settings pages, and also remove the duplicate and archive the song, and also refactor the hands setting and the metronome and other settings"). Why each place: ☰ a panel under its button because Flat's menu drops from ☰ (083), its rows glyph, name and arrow as Flat's; the settings pages with ✕ at the left and the title centred because Flat's Playback options is drawn so (005); Mode, Hands, Metronome and Speed each a page of checked rows because Flat's Playback options rows each open a page and iOS Settings picks a value on its own page; Duplicate and Archive out of the song's menu at the owner's word, the library's row keeping them.

### R74, the editor as Flat's: a toolbar, panes that resize, Page and Panorama only

- **R74, the editor as Flat's: a toolbar, panes that resize, Page and Panorama only** (owner, 2026-11-26: "reserach
  the flat editor workflow and its ui … we need real toolbar like on the laptop, real resizable interactions … remove
  the vertical scroll and leave only the page and panorama view and make proper layout for the sheet. reserach how a
  professional editor does all the spacing"). Sources: `piano-data/research/flat/FLAT_UI_SHELL_AND_MOTION.md` §1.1–1.4
  (the 56 toolbar row; `essentials` at its start: durations, dot, tie, tuplets, rest, ♮ ♯ ♭; `actions` at its end:
  delete, copy, cut, paste, zoom in and out, the display mode; the 352 notation panel at the left that collapses; the
  fit zoom told of every panel width), `FLAT_SETTINGS_TOOLS_FLOWS.md` (A4, margins 17.2 mm, staff size, measures per
  system; view modes Page / Horizontal / Vertical), `flat-score-editor` 017, 021, 099, 131, 134; Dorico 045 (a
  quarter 3½ spaces, the √2 ratio per doubled value, short notes at least 1½ spaces, the last system justified only
  past 50 % full), Dorico's Page and Galley views; Donemus' rastral table (rastral 3 = 7 mm, single-stave and piano
  music); Metronaut's SCORE_RENDERING (Page and Continuous, pinch and ⌘± zoom).
  - **Laptop:** the bar (✕ and the save state · Play | Edit · Undo, Redo, ···), then a 56 toolbar: the Palette switch,
    the note-input pill (rest, whole to 16th, dot, tie, triplet | ♮ ♯ ♭), and at the end Delete | Copy, Cut, Paste |
    − 100 % + | Page · Panorama | Piano keys. The palette is a panel at the left, 352 by default, dragged by its edge
    from 280 to 520 (Arrow keys on its focused grip), hidden by the Palette switch; the keys under the score are
    dragged by their top edge from 96 to 260. The tools the toolbar holds leave the palette (one way to each act);
    Delete and the keys' switch leave the selection strip, which keeps the note, Record and Play from here.
  - **Phone:** the bar, then Flat's second row: the same note-input pill and Delete, Copy, Cut, Paste scroll
    sideways; Piano keys and the view switch stay at its end. The palette sheet and the keys as before.
  - **The phone band wider than a phone, one rule** (the Chord player's ruling of 2026-11-28, made the band's own):
    from 440 the transport follows ← 24 apart and the keys stand beside ☰ at the end (`PhoneBandButton end`), in
    the Player, the editor and the Chord player alike; the editor's header and acts row take the bar's grid area, so
    a phone on its side runs them the whole width, not the grid's first column.
  - **A touch tablet keeps the 44** (craft-details: 44 on touch, 40 only in a dense laptop row; testing, 1024 and
    852×393): under a coarse pointer the palette's tables fill 44 cells (the board's 8 columns give 46 at 402, so the
    phone is unchanged), the Practice | Edit tabs and the panels' quiet pickers reach 44, and the laptop toolbar
    scrolls sideways when the window is narrower than its row (at 1024 it ran past Print), as the phone row does.
  - **A target on the page is 44 on the screen, whatever the zoom:** the page canvas tells its zoom
    (`CanvasScale`), and the printed signs, the staff names, the chord symbols, the section headings and the tempo
    mark reach 44 screen pixels
    (`useTouchTarget`), not 44 of the page's own units, which a fitted page shrank to 32; a chord still ends at the
    next chord, so none overlap.
    The canvas's scale is rounded against its real transform, so the reach is rounded up to a whole page pixel
    (`useTouchTarget`), never landing at 43.99. Under a coarse pointer every printed mark (dynamics, words,
    articulations, ornaments, lines) reaches it too, grown about its centre (`reaching`); ties and slurs keep their
    curve-tight box, as a 44 box round a tie would cover the notes it joins and take their taps (two targets never
    overlap), and a tie is reached through its note (Flip, the note's menu).
  - **Layout's sections as the board's `_LSEC`:** each head is the panels' one fold row (`PanelFold`: sans 600,
    its value in soft ink at the end, ⌄), never the book serif with › beside the word; Pages A4, Staves 7 mm, Hide
    empty staves Never, Bars Normal, Bar numbers, Music font. A choice inside is the kit's radio rows
    (`CheckedRows`, the board's FRADIO), never a card that repeats the head's title; the ⓘ on Hide empty staves went
    with it, as the board draws none.
  - **Recent shows once something was used:** the palette's Recent section is not drawn while it holds no key here
    (nothing used yet, or only tools of the notes while the chord symbols are chosen), and the phone row's Recently used greys at 40%, as Flat greys what cannot act now; the note-input row
    scrolls with no fade at its end, as every strip.
  - **Ported from the board (2026-12-09):** Notes' Re-input pitches (the fourth mode, I cycles it, never remembered
    as the editor's mode); Layout's Page numbers (From page 2 · None, Verovio's own footer, its first-page credit
    cut), Stretch last line (Never · Past half full · Always) and Chord symbols (Major seventh maj7 · Δ7 · M7, Minor
    m · − · min, Diminished ° · dim), the song's house style wherever its score prints its chords. Text styles (owner, 2026-12-09: "check whether you
    removed other features with such excuses"), after Chord symbols, its value the font: Font (Iowan Old Style ·
    Instrument Sans, the two faces the app loads), then Title 24 · 30 · 36 pt, Credits 11 · 13 · 15 pt and Words
    11 · 13 · 15 pt, as Sibelius's and Dorico's text styles for the title, composer and lyrics; the song's own, so
    the Player, the editor, both prints and the Layout preview print it alike (`PageTextStyle`), the words through
    Verovio's lyric size. Layout's foot: Use for new songs and Reset (Dorico's Save as Default and
    Reset to Default), the default kept with the songs (`pt-pieces` 15, `newLayout`), Undo in its toast, both grey
    while the song has it. The board's Pickup "Not counted" is how bars are already numbered.
  - **A piano's staves are Upper staff and Lower staff** (owner, 2026-12-09: "the text refactor from hand to upper
    lower"): the caret's line, a printed sign's name (Clef, Upper staff, bar 1) and Record's Into name the staff, as
    Audio already does (`music:view.upper`, `lower`), one string for each. A hand stays a hand where the learner
    practises or a pattern plays it (Hands: Both hands · Right hand · Left hand; a pattern's figures).
  - **Copy, Cut and Paste live in that row alone** (`ui-and-mockups.md`: "One way to each action"; Flat's
    `selectionClipboard` group sits only in the toolbar's actions, `FLAT_UI_SHELL_AND_MOTION.md` §1.1): no floating
    pill over the score repeats them. Copy and Cut grey with "Nothing to copy at the caret" when nothing is there;
    Paste greys with why it cannot (the clipboard is empty, notes only onto a staff, bars only into the chord symbols);
    all three grey while recording.
  - **Two views:** Page (the laptop's first) lays the song on A4 on a grey desk: 17.2 mm margins, a 7 mm staff, the
    title centred, Words at the left margin and Music at the right over the first system, the tempo mark over the
    first bar, Public domain at the foot, no number on page 1; systems justified to the measure, five bars on the
    first (the pickup with four), four after. Panorama (the phone's first) runs the song as one system with its
    natural spacing, scrolled sideways, as Dorico's galley. Replaced 2026-12-10 by Panorama as Sibelius draws it (below). The continuous vertical view is gone; the menu's
    "Score view" row went with it (the toolbar holds the view).
  - **Note spacing everywhere the kit engraves** (`calm_parts.score_grand`): each onset's space is 3½ spaces × √(time
    to the next onset in quarters), at least 1½ spaces, widened where its syllable needs room; a justified system
    shares the spare room among the notes' spaces, the bar's lead and tail fixed.
  - Replaces "Laptop: no sidebar; the palette docked at the right (380)" (canvas 123) and the palette's place at the
    right in round 34.

### R74, one song page, the Player; its version and mode in one control

- **R74, one song page, the Player; its version and mode in one control** (owner, 2026-11-26: "remove the song overview
  page"; "we currently have only the accompaniment for almost all the songs … make it more visible to the user that its
  an accompaniment and not a real score and make easier to switch between the score and the accompaniment something
  like how the flat editor switches between the readonly and the edit mode … somehow maybe we can merge this two").
  The Song boards are gone; a song opens in the Player, its Settings a window over it, its Sections on the Section
  page, Edit the original in the song's menu. The bar's middle is one capsule, "Version and mode": the version's name
  with a chevron (a menu: Accompaniment, Arrangement "None written for this song yet", Your arrangement, Simplified,
  Easy) and, at its end, Edit (the pen, and its word on a laptop), which becomes Done in the editor, as Flat's View
  and Edit share one place. The song opens on the accompaniment; the score prints "Accompaniment from the chords"
  in italic on its own line under the credits, as an engraver credits an arrangement, the music one line lower.

### R74, one engraving for every score

- **R74, one engraving for every score** (owner, 2026-11-26: "this accompaniment sheet doesnt look like a
  professioanal score we talked about"; "on the phone the accompaniment doesnt look like a real sheet score"). The
  Player prints the editor's page (`A4PAGE`, in the kit): on a laptop the A4 page on its grey desk at 140 %; on a
  phone a page of the phone's width on the desk, three bars a line, with the credits as the page prints them. The
  accompaniment is credited under the music's credit, in italic, at the right, as an engraver prints "Arr.".

### F1. One hide-vs-disable rule for every key (high) (built, e5587c708)

- **Research.** Flat hides a tool only when it can never apply in this context (rights, instrument type, toolset) and
  _disables_ one that could apply but not at this cursor, with `aria-disabled` so it stays focusable and its tooltip
  reads "`<Title>: <reason>`" (`flat/FLAT_UI_SHELL_AND_MOTION.md` §2, §2.2; Takeaway 4). Dorico's panels keep every
  item in place and disable what cannot run (`dorico/ui-flow/UX_PATTERNS.md` P15, P22). The owner ruled the same
  (feedback log, Score editor, loop round 31: "the tools stay in place, greyed, as Flat's … 'Choose a note' their
  tooltip").
- **Change.**
  - Hide only what can never act in this place: the chord row's categories (`categoryOpen`, already so), Add note in
    the chord row, a tuplet the meter writes plainly (e.g. a duplet in 2/4). Everything else stays in its cell.
  - Disable the rest with `aria-disabled="true"` on `ToolKey`, never the native `disabled`, so the tooltip still opens
    and the key stays in the roving focus; a click does nothing.
  - Tooltip: "`<name>: <reason>`", e.g. "Tie: No note of the same pitch follows.", "Dotted: This value can't be
    dotted in 3/8.", "Staccato: Select one or more notes first.". The reasons live in `editor.reason.*`; delete the
    duplicate `palette.chooseNote` ("Select a note to use these tools.") and use `reason.chooseNote` ("Select one or
    more notes first.", the fields' already, `fields.ts:60`) everywhere. New `reason` keys: `noTie` "No note of the same pitch follows.", `noDot` "This
    value can't take a dot here.", `noTuplet` "This value is too short for this tuplet.", `noLine` "Select the notes
    to draw it over.", in `en` and `ru`.
  - The category-level `fieldset disabled` goes; each key carries its own reason.

### Layout live (built 2026-12-10)

Owner, 2026-12-10: "why it says preview when i can edit all of this. remove the preview and make proper
implementation of the layout to be live." With Layout open the editor stays whole: the toolbar, the score's page,
editable, and the keys; each Layout choice shows on that page at once. Gone: "Preview of your score" over the page,
the toolbar and keys hidden for it, and the page thumbnail at the panel's head (a second, smaller copy of the page
beside the page itself). Why the old one failed: it called the live page a preview, so the learner thought they could
not edit it, and hid the tools they edit with.

### Swap staves (built 2026-12-10)

Dorico's Swap Staves (`dorico/ui-flow/COMMANDS.md`, `EventEdit.SwapStaves`), Sibelius's and MuseScore's exchange of two staves' music. Notes' key after Exchange voices trades the chosen bars' notes between the upper and the lower staff of the piano, each note keeping its voice, marks, fingering and any cross-staff mark; a note held from a chosen bar into the next goes with its onset, as a tie is one long note. Greyed with "Choose bars with notes on the piano staves." Undo takes it back. The icon draws two staves with an arrow between them each way. Board: the tile after Exchange voices.

### Remove system breaks (built 2026-12-10)

MuseScore's Tools › Add/remove system breaks › Remove current system breaks. Bars' key after System break takes every system break out of the chosen bars, or out of the whole song when nothing is chosen, as MuseScore applies it to the selection or the score; a section's own new line stays, being the section's. Greyed with "No system breaks here." when there are none. MuseScore's "Break every n bars" is Layout › Bars per system; its "Lock layout" needs the engraved lines, which the draft does not hold, so it is drawn by pressing System break where a line should start. Board: the tile after System break, the return arrow struck through.

### Shape notes (built 2026-12-10)

View › On the page holds Shape notes after Note colours, off, as Flat's view option (`FLAT_SETTINGS_TOOLS_FLOWS.md`,
view options), Sibelius's Apply Shape Notes and Dorico's Aikin 7-shape noteheads. Each notehead takes Aikin's shape
for its degree in the key signature's major (minor keys read from their relative major, la-based): do a triangle,
re a dome, mi a diamond, fa a right triangle, sol the oval, la a square, ti a cone; open on half and whole notes.
Verovio draws only the diamond and the square (`head.shape`) and no SMuFL shape glyph, so the app draws each head
over its oval (`svg-shapes.ts`), in the Player, the editor and both prints; Note names win over it, Note colours
paint it. App-wide, as Note colours (`scoreView.shapeNotes`, the root's `data-shape-notes`).

### Note names: C D E · Do Re Mi · C D H (built 2026-12-09)

Settings › General › Notes gains Note names after Middle C, three choices: C D E (letters, the default), Do Re Mi
(fixed-do syllables: Do Re Mi Fa Sol La Si; in Russian До Ре Ми Фа Соль Ля Си) and C D H (German: B is H, B♭ is B), as
Flat's Piano Key Naming (`flat/FLAT_PLAYER_AND_PIANO.md`, Key labels: english, solfege, german) and Sibelius's Add Note
Names with its en, ru and German variants (`sibelius/plugins/PLUGINS.md`, takeaway 2). It spells the keys' names (the
C labels, every key's name for a screen reader) and the named noteheads (View › Note names), app-wide, through one
speller (`noteSpeller` in `shared/lib/music`, given by the `NoteNames` provider). Chord symbols stay in letters, as every
reference prints them. The editor's sheet now draws Note names too: the switch reached only the Player before. A
three-letter name (Sol, Соль) is set smaller to keep in its head. Board: Settings, SettingsLaptop · v1064.

### Note colours (built 2026-12-09)

View › Sheet options gains Note colours (off) after Note names, as Flat's Note heads › Color › Boomwhackers
(`flat/FLAT_SETTINGS_TOOLS_FLOWS.md`, Note heads) and Sibelius's Boomwhacker Note Colors and Color Pitches
(`sibelius/plugins/PLUGINS.md`, p.383; its takeaway 3, "map to per-note colour in Verovio"). On, every notehead takes
its Boomwhackers colour by pitch, edged in ink so yellow reads on the paper: C red, C♯ red-orange, D orange, D♯ amber,
E yellow, F light green, F♯ green, G dark green, G♯ teal, A purple, A♯ violet, B pink (the sharps from bimbadi's chart,
bimbadi.com/en/color-chart). A note being played or chosen keeps its hand's or the selection's colour. A named head
(Note names) is coloured too. One setting for the Player and the editor (`scoreView.noteColours`, the Player's home);
each drawn note carries its pitch class (`data-pc`) and `score.css` colours it while the root holds
`data-note-colours`. Board: Editor, EditorDraft, EditorLaptop, EditorDraftLaptop · v1063.

### Accidentals in Layout (built 2026-12-09)

Layout holds Accidentals after Tuplets (owner, 2026-12-09: "add features from the musescore dorico flat sibelius"), as
Dorico's Notation Options › Accidentals: Rule (Common practice · Every note, default Common practice: an accidental
lasts to the bar's end in its octave) and Courtesy accidentals (Show · Hide, default Show, as Dorico's cautionaries: a
note in the next bar, or in another octave of the same bar, after an altered one carries its accidental in
parentheses, once, the bracket as the editor's Courtesy accidental key). Every note gives each note its accidental but
a tied continuation, as Dorico's modernist rule. The song's layout holds `accidentals` and `courtesy`; the notation
style (`NotationStyleShown`) respells the score (`respelledAccidentals`) before MEI and MusicXML are written, so the
editor, the Player, Print and an export agree.

### Tuplets in Layout (built 2026-12-09)

Layout holds Tuplets after Beam groups (owner, 2026-12-09: "add features from the musescore dorico flat sibelius"), as
Dorico's Engraving Options › Tuplets and Sibelius's tuplet number and bracket styles: Number (3 · 3:2 · None, default 3)
and Bracket (Auto · Always · Never, default Auto). Auto leaves a bracket where the notes are not beamed together, as
engravers do. The choice is the song's layout (`tupletNumber`, `tupletBracket`) and reaches every engraving through one
notation style (`NotationStyleShown`, with Beam groups): the editor, the Player, Print and the Layout preview. MEI
writes it as `num.format`, `num.visible` and `bracket.visible`; MusicXML as the tuplet's `show-number` and `bracket`.

### Hide (built 2026-12-09)

**Research.** Sibelius's Edit › Hide or Show (⌘⇧H) hides any object: it still plays, is drawn grey while View › Hidden
Objects is on, and never prints; Dorico's Properties panel hides a dynamic, a tempo mark or a text item the same way
(`dorico/piano-trainer-comparison/PIANO_TRAINER_VS_DORICO.md` §5, M7 "hide an item"). MusicXML carries it as
`print-object="no"`.

**Built.** Articulations holds Hide after Flip (the crossed eye, ⌘⇧H): with a dynamic, a word, a tempo mark, a Roman
numeral, an ornament, an articulation, a fermata, a hairpin, a slur or an octave line chosen, it hides it; pressed
again (its tooltip then Show), it shows it. Greyed with "Choose a dynamic, a word, an articulation or a slur." when
nothing it can hide is chosen. In Edit a hidden mark stays at 35%, so it can be chosen again; the Player, the Layout
preview and every print leave it out; playback still hears it. Saved with the notes (`hide:` in the marks' text), and
written to and read from MusicXML as `print-object="no"` on dynamics, words and metronome marks.

### Page sizes (medium) (built 2026-12-09)

**Research.** Dorico's 19 page sizes (`_shared/app-ready-data/page-sizes.json`): ISO A3, A4, A5, B4, B5, C4; US Letter,
Legal, Tabloid, Executive, Folio, Statement; the music trade's Band, Concert, Hymn, Octavo, two Part sizes and Quarto.
**Built.** Layout › Pages' size is a pop-up of all 19 in three groups (ISO, US, Music), as the board's Size row, in
place of the three-way segmented row; the preview, the Page view and Print take the size chosen.

### Layout's values as real fields (2026-12-10)

The owner: "i want proper text controls and edits and not this strange things in the layout and properly grouped"
(Space between staves as a bare bar; Text styles as radio rows and pt chips). As Dorico's Layout Options and
MuseScore's Text styles: Staves' Staff size (mm), Between staves and Between systems (spaces) are each a label, a
number field with its unit (64 wide, right-aligned, tabular) and a slider under it; Text styles are grouped by what
they print, On the page (Title, Credits) and In the music (Words, Chord symbols, Tempo and expressions), each a font
field (a button opening the font list) and a size field in pt. One field style: 40 high, 10 round, the paper with a
1 line, a 2 ink ring on focus.

Ported to the app (2026-12-10): Staff size, Space between staves and Space between systems each a typed field (64
wide, right-aligned, still numbers, 44 high on touch) with its unit in a fixed 56 column, so the fields line up, over
its slider (`NumberSlider`, `LayoutPanel.tsx`). Text styles: the font a dropdown, then "On the page" (Title 18–48 pt,
Credits 8–20 pt) and "In the music" (Words 8–20 pt), typed in points (`TITLE_PT`, `CREDIT_PT`, `WORD_PT`; every saved
size is inside its range, so nothing saved changes).

Ported in full (2026-12-10): each of the five parts, Title, Credits, Words, Chord symbols (8–24 pt, 15) and Tempo and
expressions (8–20 pt, 13), is a label over its own font pop-up (each name in its own face) and its size field, as the
board's rows; the section's summary is the one font used, or "Mixed fonts". A layout saves `text` as one `{ font,
size }` per part (`TEXT_POINTS`, `shared/lib/text-style.ts`); `savedLayout` still reads the older `{ font, title,
credits, words }`, that font given to every part, so no saved choice is lost. The page carries `--<part>-font` and
`--<part>-scale` (`usePageText`), set on the score, the page and each line's label row: the on-screen chord symbols and
the tempo mark (`LabelRow`) and the editor's chord grips (`LineOverlay`) follow them; the engraved page scales
`g.harm`, `g.tempo` and `g.dir` text by their part (`sizeMusicText`, `verovio/draw.ts`) and Verovio's lyrics by Words.
The engraving imports `shared/lib/text-style` directly: the index pulls React into the engraving worker.

### Panorama as Sibelius draws it (2026-12-10)

- **Panorama on the same desk and the same paper as Page, as Sibelius draws it** (owner, 2026-12-10: "the panorama
  should be in the same canvas and the page but in just panorama layout, and not like now it is done"; "do the
  panorama view like the sibelius does"; "check the research i did and check proper documetnation").
  - Sources: Sibelius Reference 2018.6, 11.1 Document view, pp.794–796 ("a single system of music, laid out on an
    infinitely-wide piece of paper"; "you cannot see or input page-aligned text (such as Title …) in Panorama";
    "Switches on View › Invisibles › Bar Numbers"; "a fixed justification factor"; "Try the Fit page height zoom
    level … you can see all of the staves on the screen at once"; "as you drag the start of the music off the
    left-hand side of the screen, you will see a useful reminder of the current clef and key signature on each
    staff, drawn in light blue"); Sibelius Tutorials 2018.6 p.9 ("the blue magic margin, which always displays the
    clef, key signature and instrument name for each staff, superimposed over the left-hand margin"); the owner's
    research `piano-data/research/sibelius/score-editing/LAYOUT_ON_SCORE.md` (Document View row) and
    `ui-flow/APP_FLOW.md` (staff spacing ×1.3, `PanoramicViewOptions`).
  - Built: Panorama is one white sheet on the page canvas (`PageCanvas`, its zoom, pan and fit), as long as the
    song, its margins the board's (32 over the first line, 40 at the sides and foot, `PANORAMA_MARGIN`; 2026-12-10, the page's 65 had left a phone 98 bare over the music), set 16 under the bar with no desk padding round it; the line is not justified and its staves sit 1.3× further apart; every bar is
    numbered (Verovio's `mnumInterval` 1; a pickup bar unnumbered); no title, credits, end text or foot; the canvas
    fits the line's height, not a page's width, and a sheet wider than the screen fits from its start.
  - The magic margin (`MagicMargin`): once the start scrolls off, each line pins a light-blue copy of its own start
    (staff names, brace, clefs and key signature, cut before the time signature) at the canvas's left edge, over the
    music, fading in over 24 px; the canvas publishes its left edge as `--canvas-left`.
  - Printing still prints Page. The transpose preview keeps a bare line in its own scroller (`onDesk={false}`).
  - The Player's Practice mode draws the same Panorama (`SheetMusic`): one sheet on the page canvas, every bar numbered,
    the magic margin (one `MagicMargin` in the kit), the screen-height fitting it had gone.

### Dorico's note spacing, slurs and ties (built 2026-12-10)

From `dorico/score-editing/ENGINE_ALGORITHMS.md` §1.1 and §6, recovered clean-room: a note's space grows by √2 for each
doubling of its duration (Verovio `spacingNonLinear` 0.5) and a crotchet takes 4 staff spaces at the standard Note
spacing (`spacingLinear` 0.41, measured: crotchet 3.91, quaver 2.86), the Note spacing field scaling it from half to
one and a half times. Slurs are 0.083 spaces thick at the ends and 0.2 in the middle, ties 0.125 and 0.25, and a tie
at least 1.5 spaces long (Verovio counts in half spaces). Stems are 0.12 spaces thick (§5) and articulations sit 0.5
spaces from the notehead (§7). Dorico's dynamics 3 spaces below the staff are for a single staff; on a grand staff
Verovio centres them between the staves, which is kept. One set (`ENGRAVING` in `toolkit.ts`) for the page, the
editor and the Player. Next from the same plan: the last system's balancing (0.8, 0.7, 0.6) and vertical
justification only on a page at least 60% full, as our own pass around Verovio.

### Last system balanced, as Dorico's (built 2026-12-10)

`ENGINE_ALGORITHMS.md` §2.3: a final system under 80% full takes bars from the systems before it. The page is drawn
once unjustified to read each bar's natural width (`balance.ts`); if the last system is short, the fewest last
systems that can be re-broken evenly (smallest equal width that still gives the same number of systems) are re-broken
so the last reaches 0.8 of the width, else 0.7, else 0.6, and the page is drawn again with those breaks. This is
the exported and printed page (`pageGraphics`); the editor's own page is laid out line by line in `ScoreSheet`. Fixed bars per
system (Layout) is left as set.

### Pages justified from 60% full, as Dorico's (built 2026-12-10)

`ENGINE_ALGORITHMS.md` §3.4: a page's systems are spread down to its foot only when the page is already at least 60%
full. Verovio's `justifyVertically` stretches every page, the last short one too, so the page is drawn as it is, each
page's fill read from its lowest line (`pageFills`), and only when one qualifies drawn again justified, each page
taken from the draw its fill calls for. The editor's own page (`ScoreSheet`) follows the same rule: a page's lines
spread to its foot when they fill at least 60% of it, the last page too, where before every page but the last spread.

### The music font on the live page (built 2026-12-10)

Layout's Music font (Bravura, Petaluma, Leland) drew only the exported pages: the editor's own lines engraved in
Bravura whatever was chosen, against "each Layout choice shows on that page at once". The font now reaches every
line through `MusicFontShown`, beside `NotationStyleShown`, in the editor and its print.

### Chord symbols 1.5 spaces above the music, as Dorico's (built 2026-12-11)

`dorico/score-editing/TEXT_AND_CHORD_SYMBOLS.md` B4.3: chord symbols sit ideally 1.5 spaces above the highest
item of the staff. The chord row (`LabelRow`) lifts its chords 1.5 of the layout's staff spaces above the line's
top, never into the bar labels' height above them (at least 2px), and the row grew from 44 to 48px so the full
1.5 fits at every size; measured 1.50 spaces on the laptop and the phone. The MEI `<harm>` chord symbols are not
drawn on screen, so Verovio's `topMarginHarm` is left as it is.

Hairpins are drawn with Dorico's pen, 1/6 of a space (`hairpinPenWidth`, `options/ENGRAVING_OPTIONS.md`); their
open end stays Verovio's 1.5 spaces, Dorico's `maximumHairpinOpenEndAperture` (2026-12-11).

Space between systems starts at Dorico's ideal 10 spaces (`ENGINE_ALGORITHMS.md` §3.1, `interSystemGap`), between
staves at its 6, as before (2026-12-11). A full page is still justified from 60%, so the 10 shows on a part-filled
last page; a song with its own value keeps it.

### Dynamics 3 spaces below, Dorico's (built 2026-12-11)

`ENGINE_ALGORITHMS.md` §7: Dorico puts dynamics at least 3 spaces below the staff. `toolkit.ts` sets Verovio's
`dynamDist` to 3 spaces (6 half spaces). Measured on cum-va-fi: bar 5's mp moved from 0.25 to 1.90 spaces below its
staff, 1.43 clear of the lower staff's notes, between a piano's two staves; where the staves leave less room Verovio
keeps it as far as it can. The clef→key (1.05) and key→time (1.00) gaps already are Dorico's.

### Chord symbols between the staves, Dorico's B4.3 (built 2026-12-11)

`dorico/score-editing/TEXT_AND_CHORD_SYMBOLS.md` §B4.3: Dorico can show a grand staff's chord symbols between its
staves. Layout › Chord symbols › Place: Above the music (the default) or Between the staves. Between centres each
symbol on the middle of the gap (`staffGapMiddle`), widens the gap by 4 spaces while chord symbols are shown
(`staffGapOf`), and moves their targets, chosen frame, guides and typed field there too (`ChordsBetween` context,
on the editor, the Player and print). Saved as `chordPlace`, read with its default when missing. A dynamic in
the same bar shares the gap; dragging the chord row still shifts them all.

### Lyrics above the staff (built 2026-12-11)

`CONTEXT_MENUS_AND_INSPECTOR.md` §1.1, Lyrics › Placement: Layout › Lyrics › Place, Below the staff (the default)
or Above the staff, for every verse of the song. Saved as the layout's `lyricsPlace`, carried in `NotationStyle`
to MEI (`place="above"` on each verse; Verovio stacks them between the chord symbols and the staff) and MusicXML
(`placement="above"`). Dorico sets it per line; one setting for the song keeps the style a plain value.

### Make into one system (built 2026-12-11)

`LAYOUT_ON_SCORE.md` L3.5: Dorico's Make Into System. "Make into one system" (the empty spot's menu with the bar
items, and Bars › in a chosen range's menu, beside System break) puts a system break before the chosen bars and after them and takes out
the breaks between (`intoOneLine`); section starts stay. Move bars to the next or previous system is the line-end
drag already built.
