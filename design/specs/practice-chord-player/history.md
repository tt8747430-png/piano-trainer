# practice-chord-player: history, research and ports

Moved unchanged from [`../practice-chord-player.md`](../practice-chord-player.md); searched by heading.

## Today

`src/pages/chord-player`, strings `practice.ts` `chordPlayer`. A bar with four icons and ···; New chord sheet ▾,
Pop 1 ▾, Tempo 100 − +, Key C major ›; one Verse with Repeat ×1, bars 1–4, "0 bars" and a + tile; Add section and
Randomize chords; a floating Play and loop button over the keys.

## Will build (canvas row 10)

Phone: Back, the sheet's title ▾ (Chord sheets), Undo, gear, ··· (Redo, New, Chord sheets…, Save as my chord sheet…,
Randomize chords, Open in Progressions, Practise in the Player, Share link). Style ▾ (a sheet by family, each style
with a one-bar Listen) · Key ▾ (root grid, Major · Minor) · Tempo − 96 BPM +. Sections: grip, name ▾, n bars, Repeat
− × n +, ···; bars four to a row, numbered, a bar holding one or two chords by their length; + adds a chord; + Add
section. A chord opens a sheet: its name and length, In the key (C Dm Em F G Am Bdim with numerals), Root, Chord
(maj m 7 maj7 m7 sus4 sus2 dim add9 6), Length − n beats +, Bass note, Delete chord (Undo in its toast), Done. Above
the keys: Play/Stop, Loop, the place now (Chorus · bar 3 · C/E). The keys show the chord, left hand violet, right hand
orange. Settings page: Instruments, Chord names, Count-in ›, All piano settings ›.
Laptop: the sheet left, Style, Key, Tempo, Instruments and Chord names right; the key's chords under the sheet to drag
into a bar; a chord opens in a popover.

## Reference: Musicca's chord player page (2026-11-11)

The owner's saved copy of musicca.com/chord-player (a MiroMiro export: the page as HTML with Tailwind, a JSX element, an
HTML element, and Elementor and Bricks files), read for its text and controls; one state, no menus opened, no phone
layout. The export stays out of the repo.

| Area      | Musicca                                                                                                                                                | Our canvas (row 10)                                         | Take                                                                                                                   |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Style     | 22 styles in families, numbered: Pop 1–5, Rock 1–2, Melodic 1–4, Hip hop 1–2, Disco 1–2, Reggae 1–2, Jazz 1–4, Blues 1–2, Classical 1–2                | Style ▾, a sheet by family with a one-bar Listen            | already ours; the families match                                                                                       |
| Variation | each section picks Variation 1–4, "to create contrast between different song sections such as verse, chorus, and bridge"                               | a section has a name and Repeat                             | **Variation per section**                                                                                              |
| Speed     | ×1 beside the tempo                                                                                                                                    | Tempo − 96 BPM +                                            | no: one tempo control                                                                                                  |
| Settings  | instruments, count-in, time signature, transpose, volume                                                                                               | Instruments, Chord names, Count-in ›, All piano settings ›  | **Time signature** in Settings; transpose is the Key picker; volume is each instrument's level                         |
| File      | New · Save · Share · Download MP3 (signed in)                                                                                                          | ··· New, Chord sheets…, Save as my chord sheet…, Share link | **Download as audio** in ···                                                                                           |
| A chord   | a box with a tick per beat; drag its right edge to change its length; double-click for the advanced editor                                             | a chord opens a sheet with Length − n beats +               | **beat ticks in the chord** and, on a laptop, **its right edge drags its length**                                      |
| Typing    | click a chord and type it: root A–G, # or b, m dim aug sus2 sus4 6 7 maj7, then 9 11 13, / for the bass; Ctrl/Cmd + N adds a chord; Backspace deletes  | the chord sheet only                                        | **type a chord on a laptop**, read by the app's chord-symbol parser; ⌘N adds, Backspace deletes (Undo in its toast)    |
| Order     | drag to reorder; drag away to delete; the keyboard's space bar picks up, arrows move, space drops, Escape cancels                                      | sections move by their grip                                 | **chords drag too**, with the keyboard way for accessibility                                                           |
| Ideas     | Randomize chords; common progressions by genre (Pop, Rock, Jazz, Blues, the 12-bar blues) as text to start from; a table of songs built on four chords | Randomize chords in ···                                     | **Start from a progression** points to the Progressions library; no song table (the library holds the learner's songs) |

Proposed for the canvas: Variation 1–4 per section; Time signature in Settings; Download as audio in ···; beat ticks in
each chord with its right edge dragging its length on a laptop; typing a chord on a laptop; chords that drag, by finger,
mouse and keyboard.

## Sources

Musicca's chord player (sections, bars, chord picker, instruments); Chordify's chord grid; Band-in-a-Box's
lead sheet (bars four to a row, chords split by beats); `practice.ts` `chordPlayer`.

## Canvas 171 (2026-11-13): the board redrawn to the rulings

`design/canvas/chordplayer.py`, over practice_pages.py's ChordPlayer board. The chart: each bar's chords sized
by their beats over a row of beat ticks (the sounding beat in ink while playing); the chorus's 4th bar holds F 4 and
G7 2, so it is marked ! (44 target, "Bar 4 holds 6 beats, not 4", opening its chord); each section's head a grip, its
letter, name and × n, and, with Follow a MIDI arranger on, its Genos tag ("Intro I · Main A, Main B · Fill in"),
which opens the section's sheet: Intro (the first section), Main for each time through, Into the next section
(None · Fill in · Break), Ending (the last); "None sends nothing: the Genos plays as its panel says." A chord opens
Musicca's sheet titled "Bar 4 · F": Root, Chord, Bass note, Duration − n beats +, Suggested chords, Play from here,
Duplicate, Delete chord. Every edit marks the sheet's name Draft; ··· holds Save and Discard draft over Share (View
only · Can edit, Copy link). Settings add Follow a MIDI arranger and Arranger · Genos · USB. Over the keys, the
Genos's strip as its panel names it: Style (Start/Stop, ACMP, Sync Start, Sync Stop), Intro I II III, Main A B C D,
Auto Fill, Break, Ending/rit. I II III, Fade, OTS Link; a lamp red when on, pale red when next, white when off.

## Port to the app, R77 (ported 2026-11-27 and 28, every item; the build clean)

All eleven items are in the app (commits a26a59fd … 959920b2), measured against the board at 402 and 1710; ADR 0052 says what was built.

The board is the source, value for value (`chordplayer.py`: `BAND77`, `RAIL77`, `_PANEL`, `GDOCK77`, `PHHDR77`,
`PHNAV77`, `PHPAGES77`, `NAMEMENU77L`, `NAMEMENU77P`, `POPS77L`, `_SHL`), with the kit helpers it calls
(`kit.py`: `HDRTRANSPORT`, `HDRKEYSBTN`, `PHTRANSPORT`, `PHKEYSBTN`, `_RAILBTN`, `FROWS`, `FSHEET`, `POPOVER`).

| #   | Board (R77)                                                                                                                                                                                                         | App today                                                                                                               | Port                                                                                                                                                   |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1   | The full screen: no sidebar, the band 64 dark on a laptop; Flat's phone header (←, the transport capsule, the keys, ☰)                                                                                             | `pages/chord-player/ui/ChordPlayerPage.tsx` in the shell with its sidebar; a glass bar of Back, Undo, gear and ···      | the route leaves `shellRoute` as the Player's does; the band and the phone header from the Player's band once it is in the app (one implementation)    |
| 2   | The name with Live or Draft under it, its menu: recent sheets, New sheet, All chord sheets; Share…, Import chart…, Export MIDI, Export chart; Save to my progressions, Open in Progressions; Save and Discard draft | `SheetsMenu.tsx` (the sheets), the ··· menu (the file acts)                                                             | one menu under the name; the ··· goes                                                                                                                  |
| 3   | The transport: Go to start, Play with Playback options (Repeats, Count-in) under ▾, the metronome, Loop for the section                                                                                             | the floating dock's Play, Repeats in the dock, Count-in in Settings, Loop in the section's sheet                        | the band's transport, the Player's own; the dock goes                                                                                                  |
| 4   | Key, Tempo and Style as the band's pills, each a popover under it (the wheels)                                                                                                                                      | the dock's Key, Tempo, Style                                                                                            | pills in the band; the dock goes                                                                                                                       |
| 5   | MIDI in the band: MIDI keyboard, Follow a MIDI arranger                                                                                                                                                             | Settings' MIDI rows                                                                                                     | the band's MIDI popover, the Player's; Settings keeps a link row only                                                                                  |
| 6   | The rail, 76: Chords, Styles, Genos, Audio, Chart; Search and Shortcuts at its foot; a panel 352 beside it, « closes it                                                                                             | `KeyChords.tsx` in a side column, `StyleSheet.tsx`, `ArrangerStrip.tsx` floating, `ChordPlayerSettings.tsx`             | the editor's rail and tabpanel; Sound (Piano, Bass, Drums, Volume; Voicing) and Chart (Time signature, Written as) take what the gear held, which goes |
| 7   | The Genos panel in full in the rail, docked compact over the keys while another panel is open (Start/Stop, Main A–D, ⌃)                                                                                             | `ArrangerStrip.tsx` Full · Compact · Minimized, placed by Edit layout                                                   | the strip's sizes kept; its place is the rail's or the dock over the keys                                                                              |
| 8   | The keys docked under the chart, the band's keys button showing or hiding them                                                                                                                                      | the keys in Edit layout's places and sizes                                                                              | docked, shown or hidden; Edit layout goes                                                                                                              |
| 9   | Edit layout, the floating dock, the gear and the Chords column gone                                                                                                                                                 | `use-chord-layout.ts`, `use-layout-edit.ts`, `LayoutZones.tsx`, `PanelTag.tsx`, `KeysGrab.tsx`, Settings › Page layouts | deleted, with the saved layout's store version bumped and the old save kept (ADR 0038)                                                                 |
| 10  | ☰ on a phone: Chords, Style, Key, Tempo, Repeats, Audio, Chart, MIDI as rows, each a page with ←; then Share…, Export › (MIDI, Chart (.txt)), Import chart…; Save to my progressions, Open in Progressions         | the dock and the gear's sheets                                                                                          | the Player's ☰ and its pages, one implementation                                                                                                      |
| 11  | A chord's dialog on a laptop hangs under its chord (`ANCHOR`), above it where the screen ends first                                                                                                                 | `ChordDialog.tsx` centred                                                                                               | anchored to the chord as the board's `chordPos`                                                                                                        |

## Port to the app, from canvas 171 (every item built: checked in the code 2026-11-28)

| #   | Board                                                                                                              | App today                                                                                                                                                                                                                                                | Port                                                                                                                                                                                                                        |
| --- | ------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | A bar holds its own chords; an edit never retimes another; a bar that does not add up is kept and marked !         | `shared/lib/arrangement/chord-sheet.ts`: a section is one run of chords laid across the bar lines; `resizeChord` takes beats from the next chord, `moveChord` leaves the lengths in place, `removeChord` and `moveChordAcross` hand beats to a neighbour | a section is bars of chords (`bars: { chords }[]`); resize, move, remove, duplicate and drag across sections touch only the chord moved; `playOrder` plays each bar as long as its chords; the text form writes bars with ` | `; older text is read into bars, the store's version kept (done) |
| 2   | Beat ticks under each bar, the sounding beat lit; the ! on a bar that does not add up                              | `SheetSection.tsx`, `ChordTile.tsx`                                                                                                                                                                                                                      | ticks and the ! from the bar's beats                                                                                                                                                                                        |
| 3   | Musicca's chord sheet: Root, Chord, Bass note, Duration, Suggested chords, Play from here, Duplicate, Delete chord | `ChordDialog.tsx`                                                                                                                                                                                                                                        | rebuilt to the board                                                                                                                                                                                                        |
| 4   | The draft: Draft beside the name, Save and Discard draft in ···                                                    | `use-chord-sheet.ts` saves each edit                                                                                                                                                                                                                     | a draft per sheet in the saved store                                                                                                                                                                                        |
| 5   | Each section's Genos tag and its sheet                                                                             | none                                                                                                                                                                                                                                                     | the section's Intro, Main per pass, into the next, Ending in the sheet's text and store                                                                                                                                     |
| 6   | Follow a MIDI arranger and the Genos strip                                                                         | none                                                                                                                                                                                                                                                     | Web MIDI: Start, Stop, clock in; Section Control out                                                                                                                                                                        |
| 7   | Share, view only or can edit, live                                                                                 | `share` exists for folders                                                                                                                                                                                                                               | the sheet's online row and Realtime                                                                                                                                                                                         |

### Ported (loop, 2026-11-14)

- 1 bars of chords (done); 2 the chart, ticks and ! (done): the chart on its paper as canvas 171 draws it; a
  section's head opens its own sheet (Section, Repeat, Loop this section, Variation, Duplicate section, Delete
  section at once with Undo), which the board leaves undrawn: decided so its settings keep one home, the old ⋯ and
  inline pickers gone.
- The bar and the dock (done): Back · Chord player · Undo · gear · ⋯ (Redo, New, Save as my chord sheet…, Share
  link, Chord sheets, Randomize chords, Open in Progressions, Practise in the Player); the dock Style · Key · Tempo
  · Repeats · Play. Decided, one home each: the dock's Key opens the transpose stepper (Settings' Transpose row
  gone); its Repeats is how many times the sheet plays, Until Stop or 1 to 8 (Settings' "Repeat the sheet" gone).
  The head card, the button row and the floating Loop are gone (Loop is in the section's sheet).
- 5 the section's Genos marks (done): a section carries Intro I–III (the first), its Main for each time
  through (A–D or None), Fill in or Break into the next, Ending I–III (the last), saved in the sheet's text as
  head words (`verse x2 i1 mAB fill e2`, `-` for a time left unset), so older sheets read with none. With
  Follow on, the head's tag ("Intro I · Main A, Main B · Fill in", or "Genos" when nothing is set) opens
  "Verse on the Genos": Intro, Main each time through ("1st time", "2nd time": the musician's words, where the
  board wrote Pass 1), Ending, Into the next section. The board's line "None sends nothing…" is the ⓘ beside
  "Main, each time through" (no explanation line under a control). Five letters (None A B C D) keep the
  segmented control in one row; five words still go three over two.
- 6 Follow a MIDI arranger (done): Settings has Follow a MIDI arranger (ⓘ) and an Arranger row naming the port
  (Genos · USB), or Not connected, MIDI not allowed, Needs Chrome or Edge; one preference, `chordPlayer.follow`.
  Turning it on asks for Web MIDI with SysEx. The Genos leads: its Start (FA) plays the sheet from bar 1 in
  silence, its clock (F8, 24 a beat) moves the lit bar and beat, Stop (FC) stops, Continue (FB) goes on; the
  dock's Tempo shows the clock's tempo while it plays, and Play is the Genos's Start/Stop (Yamaha's Rhythm Start
  F0 43 60 7A F7 and Stop F0 43 60 7D F7). The sheet's marks go out as Section Control (F0 43 7E 00 ss 7F F7):
  the first Main and the Intro while the Genos waits for Start, so its panel holds them; each later one as the
  bar before it begins, taken at the next bar line: the next time through's Main, a Fill-in into the Main it
  leads to, a Break, or the last section's Ending; a Main already playing is never sent again (it would play its
  Fill-in). With an Intro and a Genos that reports its section changes, the sheet waits for the first Main.
  The strip over the dock, as the panel names it: Start/Stop, Intro I II III, Main A B C D (pressed again, its
  Fill-in) and Break, Ending/rit. I II III, each lamp red when on. Left out, as no MIDI message for them was found
  in Yamaha's data (the brief's condition): ACMP, Sync Start, Sync Stop, Auto Fill, Fade and OTS Link. Decided:
  the strip floats in the dock's column as a card, since the app's dock floats over the keys where the board's
  sits in the page.
- 8 the laptop's columns (done): from 1024 wide the sheet's column holds the chart, the Genos strip and the dock
  (sticky at its foot, no longer floating beside the page, which had squeezed it to 800px); the 420px side
  column holds "C major chords · Drag one into a bar." (I to vii and V7, 56 tall, serif 20; drag into a bar, or
  tap to add after the last chord) and the Style list, the Style sheet's body. The phone keeps the floating dock.
- 7 Share live (done, canvas v175): `shared_chord_sheets` (migration `20261114100000`, applied; its access test
  `supabase/tests/chord-sheets-access.sql` reports every rule as expected): the owner's row under their policy, the
  link read and written by `read_shared_chord_sheet` and `write_shared_chord_sheet` (anyone with the link; writing
  only while Can edit), each write a new revision pinging the public Realtime topic `chord-sheet:<id>`, which carries
  only the revision so a forged ping only makes a copy read again. The app: `shared/api/chord-share` (port, Supabase,
  fake), `features/share` (Share sheet as CP_SHARE draws it, share, open a link, save online merged bar by
  bar with `mergeSheets`, a save made offline sent when back), `widgets/chord-player/model/use-online-sheet.ts` (the
  line: changes taken in, the draft rebased on them; the chord playing sent and shown). The sheet in hand is named
  (Save as my chord sheet) before it is shared; a view-only link keeps its draft on the device (Save hidden; Save as
  my chord sheet keeps it). The old Share link that carried the sheet's text in the URL (`?share=`) is gone; a link
  is `?link=<id>`. Checked against the project with two browsers on one link: the second lit C, F, G beat by beat as
  the first played and went dark when it stopped; a change saved on the server appeared in the open copy without a
  reload. Kept on the project for later live checks (owner, 2026-11-14: "without the test user deleted, save for
  you"): the test user `00000000-0000-0000-0000-00000000e2e1` (live-check@rls.test, no password, no sign-in) and its
  sheet "Live check", link `7f3c2a10-1b2c-4d5e-8f90-a1b2c3d4e5f6`, Can edit; run
  `.claude/skills/owner-way/scripts/live-check.mjs` and `live-edit-check.mjs` against a dev server on the project.
- The keys show the chord (loop, 2026-11-14; the brief's "The keys show the chord, left hand violet, right hand
  orange", never built): while the sheet plays, or follows the Genos, the sounding chord lights on the keys, its
  root or slash bass in the left hand (G2 to F♯3) and its tones in the octave just above in the right, each key
  named: a chord spans an octave, so both hands stay in view on the smallest phone. The section's head keeps its
  name and × n whole beside a long Genos tag, the tag shrinking instead.
- Musicca's chart and dialog, from canvas 173 (done): each chord a box as wide as its beats (two bars a row on a
  phone, four on a laptop), its ticks, its extension raised (`ChordName`, also on the key's chords beside the
  chart); a tap selects, Play starts there; a double tap opens the dialog (Chord root and quality, Bass note,
  Duration, Suggested chords four across, Delete · Duplicate · Play from here); the selected box's right edge
  drags its length; the sounding chord wears the ring on its honey wash. The section's head: name pill (its
  sheet), × n, Variation n and delete in place, grip last. The paper card, the sticky dock and the floating
  actions are gone: the dock and the Genos card float over the keys on every size (`--nav-bar` + `--docked` +
  12), the Genos card with every control in view (two rows on a phone, one on a laptop).
- The Genos strip hides or moves (owner, 2026-11-14: "give me possibility also to hide the genos controls with hide
  button or move them to the side"): its head carries Hide (⌄; folded, it keeps its state line and Start/Stop, ⌃
  shows it again) and, on a laptop, Move to the side (it stands at the top of the side column, Back over the dock
  returns it). The place is saved (`chordPlayer.arranger`: card, folded, side). Auto-scroll built: the chord
  sounding is kept in sight, clear of the bar, the keys and what floats over them, checked at 402, 393 and 1710.

## References (2026-11-08)

The reference apps each page was refactored to, in the calm language (owner: "refactor them properly and look at
the example apps and websites"):

- Chord player: iReal Pro (the chart fills the page, the player bar at the foot: style, key, tempo, repeats).
