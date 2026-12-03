# The Player and the score editor: the port of R74 (boards of 26–29 November)

Canvas: https://claude.ai/artifact/9J6uVajsp9EDULa5zsKwJH (PlayerDesk, PlayerApp, EditorLaptop, Editor and their layer
boards). Rulings: `score-editor.md` (R74 lines), feedback log "Score editor", "Player and editor together". Research:
`piano-data/research/flat/FLAT_UI_SHELL_AND_MOTION.md` (shell, rail, panels, motion), `FLAT_PLAYER_AND_PIANO.md`
(transport, loop, playhead, keys), `FLAT_SETTINGS_TOOLS_FLOWS.md` (credits, layout, export, shortcuts), Dorico 045
(spacing). Port from each board's code value for value (owner-way); the app's kit changes to the board.

The kit already holds what the Chord player's port (R77) built in the Player's model: `Band`, `BandClose`,
`BandTransport`, `BandButton`, `BandPill`, `BandOptions`, `Rail`, `RailButton`, `RailPanel`, `PanelPopover`,
`PhoneBand`, `PhoneTransport`, `PhoneMenuButton`, `ActionMenu`. The Player and the editor take them; nothing new is
drawn twice.

## Today (shot 2026-12-03, `/play/amazing`, `/edit/amazing`)

- Laptop Player: a glass bar (✕ · Play | Edit centred · Sheet Diagrams Grid Lyrics · gear), the floating 3D keys window
  with grips, a floating transport of three groups (Play Loop · ‹ ▶ › · Both hands 3D).
- Laptop editor: the same bar with "Saved on this device", Undo Redo ···; the palette docked at the right with its
  head (D4 · quarter note, Delete, keys, Record, Play); the keys docked under the score; a layout pill over the score.
- Phone Player: ✕ · Play | Edit · print · gear; the keys window; the transport groups at the foot.
- Phone editor: ✕ · Play | Edit · Undo Redo ···; the palette sheet with its head; the keys under it.

## The port index

| # | Board ruling | App today (files) | Port |
| - | ------------ | ----------------- | ---- |
| 1 | Laptop band (PlayerDesk, EditorLaptop): ink band 64, ✕; the song's name over its version with ⌄ (the name menu); ⏮, ▶ with ▾ Playback options, metronome (cycles count-in), Loop; the key pill "G major ⌄" (Transpose); MIDI cable; Practice · Edit tabs; at the end Version history "Saved today at 13:42" and Piano keys | `ScoreBar`, `ModeSwitch`, `PickView`, `Transport`, `PlayerClose` (`widgets/practice-player`, `pages/player/ui/PlayerLayout.tsx`, `pages/score-editor/ui/ScoreEditor.tsx`) | the band from the kit in both modes at the same places; ScoreBar's glass bar, the centred Play/Edit and the gear go |
| 2 | Laptop rail 76 (Player: Versions, View, Audio; editor adds Notation, Instruments, Layout), Search and Shortcuts at its foot; the 352 panel beside it, its head and « Fold the panel; Versions open at first in Practice, Notation in Edit | the gear's card (`player-setup`, `EditorGear`), the right-docked palette | `Rail` + `RailPanel`; the gear and its card go; the active entry again folds the panel (FLAT_UI_SHELL §1.2); panel fades in 200 ms |
| 3 | Versions panel: rows Original (Melody, chords and words) and My version (With accompaniment, Default), each with ···; + New version | versions Original · Simplified · Easy in the gear; Your arrangement | rows from the piece's versions; ··· holds Rename…, Set as default, Delete version (crimson, last) |
| 4 | View panel: four view cards (Sheet, Diagrams, Grid, Lyrics), then the view's options as segmented switches (Layout Page · Panorama, Bars per row, Text size), then Parts (All parts, a card per part with S and the eye) | `PickView` pill in the bar, `ViewSection` in the gear | the views leave the bar; one View panel in Practice and Edit |
| 5 | Audio panel: Room (Off, Studio, Hall, Cathedral), Volume (Master, each part with Solo S, Mute and level) | `PlayerPlayback` in the gear | Audio panel, folds as Flat's |
| 6 | Playback options popover under ▾: Playback speed − +, Mode (Listen · Wait), Hands; the metronome cycles its modes on its button | `PracticeSheet` (Practice popover), `HandsButton` in the foot | one popover at ▾; Hands leaves the foot |
| 7 | Transpose popover from the key pill: Semitones − +, the key it lands in, Back to G major | Transpose in the gear's pages | `BandPill` + popover |
| 8 | MIDI popover: Keyboard (its value), Record, MIDI settings › | `MidiButton` in the bar | popover from the band's cable |
| 9 | The keys docked at the foot on both sizes, 3D or 2D, no window, no grips; the music ends 16 above them; Piano keys at the band's end shows or hides them | `TransportPiano`, `LiveKeyboard`'s window (`PLAYER_FOOT`), the foot's 3D button | dock the keys; delete the window and its grips |
| 10 | No floating transport on a laptop: the band holds it | `PlayerDock` groups | the dock goes on a laptop |
| 11 | The page: A4 on a grey desk at 1.5 (Player and editor alike), title 36, Words left, Music right, the verse and tempo at the margin; bar numbers 12 | `SheetMusic` page layout, `SheetTitle`, `SheetCredits` | `A4PAGE` values; credits split left and right |
| 12 | Playhead: one 2 px Deep Sky line from the system's top line to its bottom, beat by beat; the page follows a system at a time | `EditorCaret`, the Player's cursor | one kit playhead in both modes |
| 13 | Loop on the page: a 38 % honey wash behind the bars, two honey-deep grips 44 to touch (Player); the editor loops its selection | `LoopGrip`, the 12 % band | wash and grips to the board's values |
| 14 | The name menu: the name and the save state; Credits, Transpose, Recordings; Share link, Export › (PDF, MusicXML .mxl, .musicxml, MIDI), Print; Keyboard shortcuts | the gear's More, `PlayerExport` | `ActionMenu` from the name |
| 15 | Version history: the band's pill opens the history view (moments, Current, one Restore this version) | none | build the view over the page |
| 16 | Search for an act (⌘K) and Shortcuts (?) from the rail's foot | `search-palette`, shortcuts sheet | wire both to the rail |
| 17 | Editor toolbar 56 under the band: rest, whole–16th, dot, tie, triplet │ ♮ ♯ ♭; at its end Delete │ Undo Redo │ Copy Cut Paste │ − 100 % + │ Piano keys │ Export, Print | palette head, bar's Undo/Redo | the toolbar row; its tools leave the palette |
| 18 | Notation panel (left): Accompaniment (Bar 3 · Phrase 1 · Whole song; Pattern, First chord's inversion, Voicing), Recent, Note, Pitch and representation, Articulations … each a fold | `EditorPalette` at the right | the palette moves into the Notation panel, folds as the board |
| 19 | Instruments panel (Voice, Piano: Solo, Show, ···; New instrument) | `InstrumentsPanel` in the gear | rail panel |
| 20 | Layout panel: Pages, Staves, Hide empty staves, Spacing, Bar numbers, Chord symbols, Text styles; "Preview of your score" | `LayoutPanel` in the gear | rail panel |
| 21 | Panes resize: the panel 280–520 by its edge (arrows on its grip), the keys 96–260 by their top edge | fixed | drag grips |
| 22 | Page and Panorama only; the vertical view gone | three layouts | remove Vertical scroll |
| 23 | Credits a page (THINGPAGE, Back, fields, Save in one 560 column); laptop: Flat's dialog over the score | Title and credits page in the gear | the page, opened by the name menu and the printed title |
| 24 | Phone header (PlayerApp, Editor): ←, View, a pill of ⏮ ▶ Loop and the speaker (Playback options), Piano keys, ☰ | glass bar, Play/Edit, print, gear; the foot's groups | `PhoneBand` + `PhoneTransport`; the foot goes |
| 25 | Phone ☰ panel under its button: the name and save state; Practice · Edit; rows Versions, View, Transpose, (Edit: Instruments, Layout, Audio, Credits), MIDI keyboard, Recordings, Version history; Share link, Export, Print | gear sheet | `PhoneMenu` shape from the Chord player |
| 26 | Phone pages: Playback options (Audio playback, Metronome, Playback speed, Mode, Hands), View (views, options, Parts), Piano keys (Piano, Labels), each 48 rows on the 16 inset, Back | gear sheets | pages from the menu, `PhonePage` |
| 27 | Phone editor: under the header Flat's acts row (Delete, Undo, Redo, Copy, Cut, Paste); the palette sheet: the note-input row (rest … ♭) with Recently used at its end, the categories bar, Open the palette; the keys scroll C2–C6 | palette head with D4 · quarter note | the rows to the board; the head's text goes |
| 28 | Phone page: a page of the phone's width on the desk, three bars a line; Panorama the phone editor's first view, hanging 16 under the toolbar | vertical scroll | as the board |
| 29 | Edit in every view (Diagrams, Grid, Lyrics in Edit keep Edit chosen) | Edit leaves for the Sheet | the mode independent of the view |
| 30 | Recordings (Takes boards): the list, a take's page with its playhead on the roll, bar chips 32 to see and 44 to touch | `TakePage`, `RecordReview` | to the boards |
| 31 | Esc closes the top layer; one focus ring; tooltips with shortcuts; a disabled tool says why | partly | check each |
| 32 | Settings › MIDI keyboard: the keyboard and Sound from the app, the Bluetooth how-to; MIDI output, octave shift, Touch, Pedal, Calibrate timing and the MIDI log gone (R74, MIDI complete in its popover) | `widgets/settings-screen` MIDI page, `features/connect-midi` | trim to the ruling |
| 33 | Record in the Player's MIDI popover (red dot, Record · Stop recording, R) | the editor's takes only (`pages/score-editor/model/use-editor-takes`) | with item 30's recordings |

Order: 1, 2, 9, 10, 6, 7, 8, 4, 5, 3, 14, 11, 12, 13, 15, 16 (the laptop Player), then 17–23 (laptop editor), then
24–28 (phones), then 29–31. One item per commit, each measured against its board at 1710 and 402.

## Log

- 2026-12-03 · item 1 · the laptop Player's band from the kit (`PlayerBand`): ✕, the name over its version with its menu, Go to start, Play with ▾ Playback options (Playback speed 0.2–2.0× by 0.1, Mode, Hands), the metronome cycling Count-in · On · Off, Loop, the key pill with Transpose (−5 to +6, Back to the written key), MIDI with its keyboard rows, Practice | Edit, Piano keys; 64 at 0,0 edge to edge, every control at PlayerDesk's x (measured). The phone keeps ScoreBar until item 24; Version history waits for item 15.
- 2026-12-03 · item 2 · the laptop Player's rail (Versions, View, Audio; Search ⌘K and Shortcuts ? at its foot) and its 352 panel, Versions open at first and the place open again folding it, the panel kept in the URL (`?panel=`); the gear's sheet becomes the Versions panel on a laptop (its pages pushed in the panel with Back, `SettingsPanelContext`), the views and their settings the View panel, Playback the Audio panel; the gear is gone from the laptop. Their bodies come to the boards in items 3, 4 and 5.
- 2026-12-03 · items 9, 10 · the keys docked: 1282×217 beside the rail and panel on a laptop (PlayerDesk's box, measured), 402×164 plus the safe area on a phone; the floating window, its grips and its saved place gone (settings v59, `SCORE_FOOT` one home for the Player and the editor); the laptop's floating dock gone, the band holding the transport; the band's Piano keys a popover (Piano 3D · 2D · Off, Labels None · C only · All notes) as the board's, in `PianoSheet.tsx` beside `keyboard.namedKeys`' one home.
- 2026-12-03 · item 6, and the band's popovers · Playback options, Transpose, MIDI keyboard and Piano keys in the board's `_HPOP` (the kit's `PanelPopover band`): the page's paper, 12 in and 8 at the foot, the title 15 semibold, its rows (`GroupRows surface="band"`) 44 tall edge to edge with a hairline between, each value the board's SELROW (`Dropdown quiet`: no box, 40 tall, ⌃⌄ soft, its list 200 wide under it); hung 1 under the band at PlayerDesk's places (294, 470, 576, 24 from the right), measured. Hands left the laptop's foot with the dock (item 10); the phone keeps its dock until item 24.
- 2026-12-03 · item 8 · MIDI keyboard as the board's: Keyboard a pop-up of the keyboards heard and None (None turns MIDI input off), Sound from the app with a keyboard, the how-to with none (`MidiKeyboardRows`, one for the Player's band and the Chord player's panel, whose Follow is the kit's switch row); Record waits for the Player's recordings (item 33 with 30); the Settings page's trim is item 32.
- 2026-12-03 · item 7 · Transpose as the board's TRROWS, built in items 1 and 6 (Semitones − +, the key it lands in, Back to the written key), measured at 470 under the band.
- 2026-12-03 · item 4, the panel · the laptop View panel as VIEWPANEL: Views a fold of four picture cards (154 × 96, the shown one ringed in ink, a view the music cannot show greyed with its reason), then the view's options a fold of their own (Sheet options: Layout one segmented row, On the page a card of 44 rows at 15); the kit's `PanelFold` and `PanelField`, each fold saved; the panel's body 12 under its head; measured within a pixel of PlayerDesk. Next for item 4: each view's own options as the board's (Diagrams: Beat strip, Lyrics line; Grid: Bars per row; Lyrics: Text size, Chord diagrams, Beat strip) and Your annotations on the page.
- 2026-12-03 · item 4b · each view's own options as VIEWPANEL: Diagrams a card of Beat strip and Lyrics line (greyed with its reason where the music has no words); Lyrics Text size Small · Medium · Large (85, 100, 125 %), then Chord diagrams and Beat strip; the Grid Bars per row, 4 · 8 bars from 640px and 2 · 3 on a phone held upright (a choice the screen does not offer falls back to its first, so the phone never shows a value outside its options); Sheet's On the page gains Your annotations. The Diagrams summary mode, the Grid's words and its own lyrics switch are gone (the board's Grid draws no words); settings v60.
- 2026-12-03 · item 5 · the laptop Audio panel as AUDPANEL: Room a fold of Off · Studio · Hall · Cathedral, heard everywhere the app sounds (a reverb bus before the limiter in the web audio, its tail made as Flat's engine makes its own: noise dying over 0.8, 2.2 or 4.5 s, 14, 24 or 34 % of it heard; `AudioRoom` tells the audio as it changes); Volume a fold of the Master volume card and a card per part (its glyph, name, Solo as the ruled S, Mute, and its level on one row, 92 tall, 14 round, 4 8 4 16 in, as `_ACARD`). Mute is the part's Play in the URL (A35), Solo that part alone; Master is the mix's own factor over every part (`Mix.master`). Settings v61 (`sound.master`, `sound.room`). The phone keeps its Playback page until item 24 (Audio in Playback options).
