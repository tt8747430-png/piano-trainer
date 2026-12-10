# Score editor: Chord symbols

The reasoning and history behind the rulings in [`../score-editor.md`](../score-editor.md), moved there unchanged on 2026-12-10; searched by heading, read for the item in hand.

### The chord popup and the menus over the score (2026-12-10)

The chord field's suggested chords wrap in rows instead of a sideways scroller that hid all but four, at most three
and a half rows (164) so the half row shows there are more, scrolling down for the rest. ⌘K opens the chord field, as
Flat's Chord mode (`FLAT_SETTINGS_TOOLS_FLOWS.md`: `toggleChordMode` KeyK+Meta), Sibelius's and MuseScore's; the
editor's rail Search takes Flat's Quick search key `/` alone, where it had taken ⌘K first and the chord field never
opened. A menu over the score (Section, the right-click menus, every select) wears `glass-menu`, 94% paper, so the
staff behind no longer smears into a grey cloud (`DESIGN.md`, glass).

### A lyrics line and the chord names dragged up or down (2026-12-09)

A chord name dragged up or down moves the song's row of chord names (`chords` in the label shifts, on the Player and
the editor alike); sideways it still moves the chord to another beat. As Dorico's lyric line and MuseScore's lyrics offset: a syllable dragged sideways still moves to another note; dragged
up or down (the first move decides), its whole verse line moves, every syllable, hyphen and extender of that verse
on the song (`verse<n>` in the layout's label shifts, half staff spaces, ±80), carried on each bar's `places` and
applied to the verse's groups in the drawn SVG; the targets follow, Undo steps it back.

### Chord symbols typed as Sibelius reads them (medium) (built 2026-12-09)

**Research.** Sibelius's chord-symbol entry (`piano-trainer-comparison/PIANO_TRAINER_VS_SIBELIUS.md` §429–489,
Reference p.541): `nc` is N.C., `/` and `%` repeat the chord before, a bare `/E` keeps the chord before over a new bass;
`halfdim`, `sus2/4`, `add13` and `omit5` are read; `dim9` and `dim11` are the diminished-seventh family (0 2 3 6 9).
The editor read none of these, and `dim9` came out m9♭5.
**Built.** The chord symbol field, the Chord player's chord and its typed boxes read one entry (`readChordEntry`):
N.C. (`N.C.`, `NC`, `nc`) clears the chord at the caret, `%` and `/` write the chord before again, `/E` writes it over
E (its root alone when E is the root). The grammar reads `halfdim` (m7♭5), `sus2sus4`, `sus24`, `sus2/4` (sus4 with
an added 2nd, printed sus4(add2)), `add13` on a triad (printed add13, the 13th voiced above the octave), `omit5` and
`no5` on major, minor and suspended chords (printed 7(omit5), Comit5), and `dim9`, `dim11` as C°9 and C°11 (C E♭ G♭
B𝄫 D). Each reads back as it prints. A chord played on the keys in chord-symbol entry now stays when Space moves on:
the field takes what the keys wrote instead of writing its old text over it.

### Equivalent chord (low) (built 2026-12-09)

**Research.** Sibelius's Equivalent Chord Text (⌘⇧K, Reference p.543–544; `TAKEAWAYS.md` 12) cycles the chord symbol
through the other names of the same notes; its Respell Chord Symbol is this editor's Enharmonic spelling (⇧J), which
already reaches a chord symbol. ⌘⇧K is the Roman numeral here.
**Built.** Text's Equivalent chord (C⁶⇄, ⇧K), after Chord symbol: the chord at the caret takes the next name the chord
finder gives its notes over the same bass, every note kept (C6 → Am7/C → C6; Cm7♭5 → E♭m6/C; C°7 → D♯°7/C → F♯°7/C
→ A°7/C). Greyed with "Select a chord symbol whose notes have another name." when there is none. Text now shows on
the chord-symbol row too, so the chord tools are reachable there by touch; its note marks wait for a note, greyed.

### Chord detection (low) (built 2026-12-09)

**Research.** Sibelius lets the learner set how far apart the keys of one step-time chord may be struck (Reference
p.336, `TAKEAWAYS.md` 5); Dorico's default window is 100 ms. The editor fixed it at 100 ms "with no setting", a ruling
made without the owner, who has since asked for what such reasons left out.
**Built.** Settings › MIDI keyboard gains Chords: Chord detection, Tight · Normal · Loose (60, 100, 160 ms), Normal at
first, its one home (`midi.chordWindow`); the editor writes keys struck within it as one chord, from the keys of a
MIDI keyboard, the computer's keys and the on-screen piano alike. Settings v65.

### Chords typed in their own box (built 2026-12-10)

Owner, 2026-12-10: "i want to type direclty in the chord box and not in a separate box"; "i dont like this chords
edit, make proper refactor with proper styles and layout, research for examples"; "i dont quite like the styles of the
autocomplete and the text box". Sources: Flat's chord quick entry (`flat-score-editor` 062–063: the typed chord and
its completion, Add, an expand to the Chord panel), Dorico's chord symbols popover (an autocomplete list under the
field), MuseScore (typed on the score).

- **The box:** a double click (or Enter on the chosen chord) turns the printed chord into its own text box at its
  place, in its face, weight and size on screen, on the page's paper (`bg-card`), framed 1.5 in the ring colour,
  corners 3; at least as wide as the printed chord, so the old one never shows past it, and growing as it is typed.
  No card round it.
- **The autocomplete:** 6 under it, a menu's paper, rows 36 (44 on touch): the chord in the score's bold serif at 15
  at the left, its notes in soft 12 at the right (C E G B), the row ↑ ↓ reached marked by an 8% ink fill; Enter takes
  it, else Enter keeps the typed chord and goes on. Under a hairline, "Build a chord…" in soft, opening the chord
  builder in the list's place, its row then "Suggested chords" to go back.
- On a phone the docked field over the keyboard stays, so the text is never under the keys.
- Why the old ones failed: a field in a card bigger than the chord sat over it with its own grey border, then a wrap
  of 44-tall bordered chips beside a lone wand button: two boxes for one chord, and suggestions with no hint of what
  each chord holds.

### Chord symbols as text boxes (built 2026-12-10)

Owner, 2026-12-10: "these chords why so strange selection styles also i dont like this blue bar and when i click on
it i wnat it to be selected like a text box and double click to edit the text … drag and drop freely both
horizontally and vertically and also make something like help where to correctly place the things like this in
powerpoint". Sources: PowerPoint's and Keynote's smart guides (the owner's screenshot: dashed alignment lines, spacing
arrows); Sibelius `score-editing/TEXT_AND_CHORD_SYMBOLS.md` §5–6 (double-click or Return edits; a drag moves the text
and "the attachment point is re-chosen if dragged far enough"; Reset Position puts it back).

- **Chosen:** a click chooses the chord: a 1.5 frame in the ring colour round its text, 3 out, corners 2, no fill;
  no caret line while a printed chord is chosen. The grey hover fill on its target is gone.
- **Typed:** a double click (or Enter at the chosen chord) opens its text in place; the field is the same frame on
  the page's paper, never the grey rounded box, and no caret bar stands beside it.
- **Moved:** a drag moves the chord freely in both axes, the text itself following the pointer. Guides as
  PowerPoint's, in the ring colour, dashed: the chord row's line when it is back on the row (snaps within 6), a
  vertical line when its start or centre meets a beat's note (snaps), equal-gap arrows when it sits evenly between its
  neighbours; a dark tip names the place ("Bar 2, beat 3"). Released on a beat that takes it without moving another
  chord, it is attached there (Sibelius); else it keeps its beat and the offset alone. A bar's first chord stays on
  beat 1 (the chart's rule), so it only shifts.
- **Kept:** each chord's offset is the song's layout (`chord<tick>`, half spaces), shown in the Player and both
  prints; one Undo; Reset positions clears it.
- Why the old ones failed: the click opened a field straight away, so choosing and typing were one act and a chord
  could not be moved without retyping; the caret's blue bar was an insertion point drawn beside a chosen thing; the
  drag snapped sideways to beats and lifted the whole row, so one chord could never be placed.

### Chord symbols from the notes (built 2026-12-10)

Dorico's Generate Chord Symbols from Selection (`dorico/ui-flow/COMMANDS.md`), MuseScore's chord symbols from a selection. Bars' key after Realize chord symbols names the chord the chosen bars' notes make, beat by beat, across both staves and both hands, through the same naming the keys use when a chord is played into the chord row (`chordOfKeys`); a symbol is written only where the chord changes, and the chosen bars' old symbols give way to the new. Greyed with "Choose bars whose notes make a chord." The icon is Realize's notes with an arrow rising to the chord row. Undo takes it back. Board: the tile after Realize.

### Realize chord symbols (built 2026-12-10)

MuseScore's Tools › Realize chord symbols: Bars' key after Fill with slashes writes each chord symbol of the chosen
bars as a close, root-position chord on the staff at the caret, held until the next symbol; a slash chord's bass
stands under it. The chord sits just above the staff's lowest line (C4 E4 G4 on a treble staff, C3 E3 G3 on a bass
staff); the staff's voice-1 notes in those bars give way, voice 2 stays; one Undo. Greyed, "Choose bars with chord
symbols, on a staff.", while the chosen bars hold no symbol or the chord row is chosen. `realize.ts`
(`realizeChords`, `canRealizeChords`), action `realize`, `BarKeys`.

### Chord targets grow both ways (built 2026-12-10)

A chord symbol's target grew only rightward from the symbol, so one crowded on its right stayed narrow though its left
was free: "G/B, bar 4" was 18 wide on a phone on its side (`shots.mjs`). Each target is now centred on its symbol, at
least the touch target wide, inside the half-gaps to the symbols beside it, so none overlaps; a symbol a beat from both
neighbours at the smallest zoom still takes only the room between them.

### Chord symbols by playing move on (built 2026-12-10)

With the caret in the chord symbols, keys struck together (within 100 ms, from a MIDI keyboard or the keys on
screen) name a chord at the caret, and the caret then steps on by the chosen value, as Sibelius's chord-symbol
input by playing (Ref p.543; `PIANO_TRAINER_VS_SIBELIUS.md` §2.6: "the caret advances"), so a song's chords are
played in one after another. A key joining the same stroke renames that chord where it was struck, not at the
moved caret (`keys-played.ts`). Nothing drawn changes; the board's chord row is as before.

### Lyrics typed as Flat and Dorico type them (checked 2026-12-10)

Checked against `flat/score-editing/TEXT_AND_CHORD_SYMBOLS.md` §3: Space commits and goes to the next note, ⇧Space
back; - commits with a hyphen, _ with a melisma; ↑ ↓ change verse; an emptied syllable is removed. ⌥Space types a
space inside the syllable (an elision), on every platform.
