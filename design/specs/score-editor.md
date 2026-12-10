# R39-3: the score editor (`/edit/$pieceId`)

## Premium, for this area

Beside Flat for iPhone and the web, Dorico for iPad and forScore: the page is the work, one quiet bar, and a palette
that is a real instrument (Flat's categories and tiles), not two toolbars and a header.

## Rulings (feedback-log "Score editor")

- **A chord symbol is a 44 target on a phone** (the loop, 2026-12-09). Why: targets 44px on touch (craft-details, Hit area), measured at 402 in `/edit/cum-va-fi`: a chord's target was its printed symbol, G 8 × 35 on screen, D/F♯ 33 × 35. It reaches 3.5 times the label's size (44 at Panorama's 0.8), never past the next chord, and grows evenly over and under its row; the chord row holds no notes, so it covers nothing. A dynamic (21 × 20) and a tie (32 × 18) keep their reach of 6: they sit at the noteheads they mark, and a larger target would take the taps meant for those notes (no two targets overlap). App.
- **The phone Player's keys docked at the foot** (the loop, 2026-11-27). Why: one keyboard in one place in Practice and Edit on both sizes (owner, 2026-11-26: "the piano should also be the same … in the editor and also in the player: but keep the 3d version"); the phone's 3D keys lay under the page with the floating keyboard's grips over the music. Docked: the whole width, square, a hairline above, the music ending 16 above; the floating frame is gone on both sizes.
- **Instruments wear the piano** (the loop, 2026-11-27). Why: one icon, one meaning (ux-principles): the keys glyph is the bar's Piano keys toggle; a score's Instruments (rail, ☰, the Player's Parts fold) take Lucide's piano.
- **The band under 1280** (the loop, every width, 2026-11-27). Why: at 1024 (a small laptop, an iPad on its side) the Player's band overflowed by about 70 and the Chord player's by about 30; every act stays, so what gives way is what can say less: Version history folds to its clock (its time in its tip), the song's or sheet's name shrinks first to 120 and truncates. Under 768 the phone's header takes over. A bar's last control names itself flush with the screen's edge, never centred past it (HIG, help tags). Built as a container query on the band (`BANDNARROW`, `kit.py`; `tips.py`).
- **No "Song" option; ☰ lists every act; Versions its own row, page and rail entry** (owner, 2026-11-26: "I dont like that teh option is called songs … all these options are now hidden just under this option"). Why: a piece may have no words, so "Song" misnames it, and a menu row that only opens another menu hides the acts a learner looks for; Flat's ☰ (083) lists Credits, Instruments, Version history, Layout, Export and Print each as a row; the versions are named for what they are. Replaces "Song the song's page" below.
- **Each layer board opens its layer** (the loop, 2026-11-26). Why: a board named for a sheet or panel is drawn to show it (the canvas is read board by board); the Audio panel folds as the Song and View panels do (Flat's panels, one shape); the Layout preview's scale is chosen so the page's margins sit on the 4/8 scale (spacing-audit).
- **R74, the mode kept across the views** (owner, 2026-11-26: "when i switch back to the sheet view it is still in edit mode and such things"). Why: the mode and the view are two independent choices, as Flat keeps Edit as its view mode changes; one of them changing never resets the other. The views in Edit are the Player's boards with mode="edit", so a view is drawn once (one implementation); the acts on what is chosen are the editor's own row and toolbar group, moved into the kit (ACTS_P, CLIP).
- **R74, View beside ←, Parts in it, Back pages** (owner, 2026-11-26: "can we merge this parts button beside the back button with the view option … all these options and settings have these drawers with x button and not back button"). Why: Parts is what the page shows, as the views are, so one button and one page hold both (Flat's instruments glyph after ← opens what is on the page); a drill-down of settings is a navigation stack with Back to its parent (Apple HIG, Navigation; Flat's 005 pages), never a modal to dismiss.
- **R74, Audio in Playback options; Song the song's page; Version history** (owner, 2026-11-26: "i dont like that we have the audio in the menu and not in the playback options, and fix all such issues"; "there are no version history … the song option really has only the versions and no the other things, refactor all"). Why each: Audio is how Play sounds, so it heads Playback options as Flat's Audio playback (005); the song's key, credits, recordings and its sharing, export and print belong to the song, so they are its page's rows under its versions (the laptop's name menu and Song panel together); Version history is Flat's menu row (083), the laptop editor's History in a phone page; ☰ keeps only the places.
- **Piano keys one page on a phone** (the loop, 2026-11-27): Piano (3D, 2D, Off) and Labels (None, C only, All notes) as two lists on one page, each headed as the Audio page's Room and Volume. Why: Flat has no such page to follow; the laptop's popover shows both lists at once (one model on both sizes), and three choices need no page of their own (Hick). Replaces "Piano keys the same (Piano, Labels)" in the ☰ ruling below; Playback options keeps Flat's row-to-page model (005).
- **R74, ☰ and the settings pages as Flat's** (owner, 2026-11-26: "and also the settings pages, and also remove the duplicate and archive the song, and also refactor the hands setting and the metronome and other settings"). Why each place: ☰ a panel under its button because Flat's menu drops from ☰ (083), its rows glyph, name and arrow as Flat's; the settings pages with ✕ at the left and the title centred because Flat's Playback options is drawn so (005); Mode, Hands, Metronome and Speed each a page of checked rows because Flat's Playback options rows each open a page and iOS Settings picks a value on its own page; Duplicate and Archive out of the song's menu at the owner's word, the library's row keeping them.
- **R74, the phone as Flat's phone editor** (owner, 2026-11-26: "refactor the mobile version the same way and to be like the flat editor the same"; "the header and the toolbar doesnt look like flat, and the play edit switch not it the header but in the setting or in the menu"). Why each place: a light header with ←, the transport pill, the keys glyph and ☰ because Flat's mobile header is exactly that (help.flat.io mobile screenshots: paste-mobile-copy, addvoice-mobile-voices); the acts row of bare glyphs under it because Flat's help puts copy, cut and paste "after Undo and Redo" in "the toolbar under the transport"; the pill's fourth glyph the speaker opening Playback options (with Metronome as a row) and bare glyphs that turn honey-deep while their sheet is open because Flat's header is exactly that (flat-score-editor 004, 005, 018, 084: the speaker opens Playback options with Audio playback, Metronome, Playback speed; the open sheet's glyph turns blue); Parts' sheet as Flat's instruments sheet (004, 084: no title, ✕, All with its switch, a filled card per part with its glyph, S and the eye, Edit instruments at the foot's right) because the owner said the sheet did not look like Flat's; Flat's purple flame tile left out because it is Flat Power's paid badge (the same mark on its Playback speed row); Practice | Edit at the top of ☰ because the owner put it in the menu and Flat's menu opens on its editor switch; MIDI as a ☰ row because Flat's menu has MIDI input; the song's name heads ☰ because Flat's header carries no title; the selection strip went because its Play and Record repeated the header and MIDI (one way to each act).
- **R74, Page · Panorama moves to the View panel as a segmented switch** (owner, 2026-11-26: "move the page panorama switch to the sidebar and remove this combobox swtich from the sidebar"). Why: how the page is laid out is a view setting, so it sits with the views (Flat sets its view mode in the layout panel); two or three short exclusive values are a segmented control (Apple HIG), both in sight, not a pop-up; the toolbar keeps the acts on notes. Bars per row and Text size follow, one shape in the panel.
- **R74, MIDI complete in its popover; Practice | Edit tabs; the accompaniment in Notation alone; View in the editor** (owner, 2026-11-26: "the midi settings still go to the wrong settings page … i dont like this showing one settings and then things like all settings"; "make the switch … a tab switch not combobox"; "why all the pattern goes to be all pattern page and not opens the all patterns in the sidebar like the player does"; "we have two diffrent contorls to add a accompaniment: they should be the same"; "when switching to the editor the view settings go: they should stay"; "remove the accompaniment settigns from the player and move to only to the notation … like the players ones"). Why each: MIDI as Flat's MIDI Settings popover in its band (`piano-data/research/flat/FLAT_PLAYER_AND_PIANO.md` §2.5: the input device and None, "No MIDI device plugged in"; output, latency and clock are Flat's paid extras a learner does not need) plus tiny-instrument's `muteExternalMIDIAudio` (`tiny-instrument/05_SOUND_MIDI.md`), so the popover holds Keyboard, Sound from the app and Record, and with no keyboard says how to connect one; nothing links away, and Settings › MIDI keyboard holds the same two for the rest of the app (output, octave shift, Touch, Pedal, Calibrate timing, MIDI log deleted). Two exclusive modes are a segmented control (Apple HIG, Segmented controls), both in sight, the current filled. The accompaniment is written in the editor, so its one control is Notation's, in the Player's shape (scope Bar 4 · Phrase 1 · Whole song as Band-in-a-Box's per-range style; Pattern ›, inversion and voicing as pop-ups; the way back to the wider scope), and Pattern › opens the Player's own library page docked in the panel with Back (Flat's panel pages), on the phone in the open palette; the Player (both sizes) keeps none of it. View stays in the editor's rail after Song, the Player's panel, the Sheet chosen and the other views opening in Practice, its Layout the toolbar's Page · Panorama (one state). Boards: PlayerDesk, PlayerApp, EditorLaptop, EditorDraftLaptop, Editor, EditorDraft, Settings, SettingsLaptop and the Practice boards whose link row says MIDI keyboard.
- **R74, Song and View panels refactored** (owner, 2026-11-26: "can you improve and refactor the song and view tabs completely: use best practices and examples and improve this"). Why: Flat's panels (the owner's 26.11 screenshots) are sections that fold under a glyph, a name and a chevron, so a long panel scans by its heads and the learner hides what they do not use; the views are pictures because the difference between them is visual (Chordify's Pick your view; seven-questions' Scan first 3); the chosen card is ringed, not filled, so Play keeps the one accent (seven-questions 4); a few exclusive values are a pop-up row (Apple HIG, Pop-up buttons; the owner's "no buttons in cards" ruling); Panorama is the editor's word for the same layout.
- **R74, Transpose in the band, the Section page gone** (owner, 2026-11-26: "add all the thigns that are relevant to the header like the transpose. remove the section page compeltely"; "no leave the accompaniment as it is"). Why: Transpose changes what the whole song sounds and prints in, as Play and the metronome act on the whole song, so it sits in the transport, naming the key; a stepper for semitones (a frequent, precise value, craft-details Inputs), no Apply. The accompaniment stays in the Song panel as it was.
- **R74, the band as the owner's Flat 26.11 screenshots in the chat** (owner, 2026-11-26: "did you find the new style images for the flat editro header and sidebar: serch them in the chat not in the repo"). Why: the five screenshots show ⏮, ▶ ▾, the metronome and Loop as white-filled circles, then a bare MIDI cable glyph, then the Read-only pill, and no Volume or Record in the band; the Audio panel holds Room, then Volume (Master volume card, then each part with headphones, mute and its level). So the band lost Volume and Record, MIDI became the bare glyph opening its popover (Keyboard, Record, MIDI settings ›), and the Master volume card came back to Audio.
- **R74, MIDI's popover and the redirections** (owner, 2026-11-26: "it doesnt make sense with these midi button goes to the settings popup: fix all the redirections from the player and editor pages"). Why: a transport button acts or opens its own popover under it (Volume, Playback options), so MIDI opens MIDI keyboard (the Keyboard in use as a row's value, MIDI settings › to the one home of the rest); every link goes where its words say, All patterns to the Accompaniment library (the Player's Manage patterns goes there too) at the board's size.
- **R74, Volume as Flat's, the laptop keeps its controls, the keys docked** (owner, 2026-11-26). Why: the new Flat band has a Volume button and no mixer, so the header's button is Volume and its popover holds the master, with a row to Audio for the parts (one home each); a laptop has room, and Flat's player keeps its bar while playing; the Player's keys at the editor's place and shape so Practice and Edit move nothing. Replaces "the mixer opens Audio" and the floating keyboard on a laptop.
- **R74, the page picks, History, the band** (owner, 2026-11-26: "the sheet is interactive … he can change this only to these sections, and make a proper version history also like the flat does"). Why each place: the pick on the page because the music is the object acted on (Flat and Dorico select on the score, then the panel acts); the scope segments at the Accompaniment card's head because they say what the card's rows change (proximity); the honey dot on the chord it concerns; History behind the save state in the band because Flat puts "Last save … ago" there and it opens Document History; Restore in the history band's trailing end as Flat's; Audio a rail panel because Flat's new Audio is a panel and the mixer is its shortcut; the editor's accompaniment read-only with a link because the whole song's accompaniment has one home, Practice (one home per setting). Replaces the Volume popover and the glass bar.
- **R74, rows in cards** (owner, 2026-11-26: "i dont like these buttons in these cards"). Why: a row's own acts behind its ··· (ui-and-mockups, Actions); a value chosen from a few is a pop-up button showing the value (Apple HIG, Pop-up buttons), so a card reads as one list with one shape of row; S and M per part as a mixer's strip (Flat's Volume settings, a DAW's channel). Replaces the segmented strips in the Accompaniment card and the popovers, and the text buttons under Versions.
- **R74, Flat's header, refactored** (owner, 2026-11-26; feedback-log "Player and editor together"). Why each place: Flat's new band, its order exactly (title, Go to start, Play ▾, metronome, loop, volume, MIDI, Edit ▾; the owner's Flat 26.11 screenshots, not the old 099 and 143), because the owner asked for Flat's header and the transport acts on the whole song as the title does; Listen · Wait and Hands under Play's ▾ because they say how Play plays (Flat's Audio options under the same ▾); the metronome one button cycling modes (Flat's "Change metronome mode"); Volume a popover of parts (Flat's Volume settings), so the Audio panel keeps only the room (one home); Piano keys at the Player bar's end and Export, Print at the editor toolbar's end, as Flat's keyboard toggle and file acts end its toolbar. Replaces the one glass transport bar (R74 above) and the three floating capsules; laptop only, the phone waits.
- **R74, two modes, one menu, versions in the sidebar, one transport** (owner, 2026-11-26; feedback-log "Player and editor together"). Why each place: Practice · Edit beside the title because Flat sets its mode in the title's group (the owner's Flat screenshots) and the owner ruled the switch stays in one place; a segmented control for two exclusive modes (Apple HIG, Segmented controls); Practice first because practice is the app's goal. The title's menu holds what acts on the whole song (Google Docs' File menu, Flat's title menu); the versions are content you switch between while working, so they sit in the sidebar's Song panel beside the music (Flat's and Dorico's panels, the owner's words). Record and Play at the editor bar's end, as Flat's top bar carries its playback. The transport one bar because three capsules of different fills read as three focus points (one honey control, DESIGN.md); flowkey's and Chordify's players use one bar. Replaces the version menu beside the name, Edit as its own button, the separate song acts menu and the three floating capsules.
- **R74, versions and the accompaniment in the editor** (owner, 2026-11-26: "a song can have multiple versions of itself … we should merge the accompaniment paterns in the editor so that the user can add a pattern for this specific measure that he has selected"). Why each place: the version menu stays beside the name (Flat's version list under the title; the owner's earlier ruling "the version beside the name"); its acts after a hairline, the loss last in crimson (ROWMENU's rule); Rename a centred form, the one thing a laptop centres (ui-and-mockups); the patterns at the head of the Notation panel because they act on the selection the strip above names (proximity; Band-in-a-Box's style per bar range, Flat's Insert on a selection), one row each as the Pattern library's rows, 44 high; Edit on every version since any version can now be written. Replaces "versions Accompaniment and Score, Edit only beside Score". Boards: PlayerDesk, PlayerApp, Editor, EditorLaptop, EditorDraft, EditorDraftLaptop.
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
    natural spacing, scrolled sideways, as Dorico's galley. The continuous vertical view is gone; the menu's
    "Score view" row went with it (the toolbar holds the view).
  - **Note spacing everywhere the kit engraves** (`calm_parts.score_grand`): each onset's space is 3½ spaces × √(time
    to the next onset in quarters), at least 1½ spaces, widened where its syllable needs room; a justified system
    shares the spare room among the notes' spaces, the bar's lead and tail fixed.
  - Replaces "Laptop: no sidebar; the palette docked at the right (380)" (canvas 123) and the palette's place at the
    right in round 34.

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

- **R74, the version and Edit two controls** (owner, 2026-11-26: "i dont like this edit button with this accompaniment
  … inside this control"): replaces the one "Version and mode" capsule above. The version is a glass menu button
  beside the name (kit `VERSW`, as wide as "Your arrangement"); Edit a glass button right beside it (kit `EDITB`), as
  the owner's Flat screenshots put "✎ Edit ▾" in the title's group after the transport; pressed while editing, the
  same place in Play and Edit on both sizes; no Done.

- **R74, the song's acts in the name's menu** (owner, 2026-11-26: "fix the settings: it doenst make sense with this
  window popup"): Share link, Export › (formats in a submenu), Print | Duplicate, Archive; a toast answers each,
  Archive with Undo. No Settings row, no window over the Player.

- **R74, Edit only with the Score; the views in the View panel** (owner, 2026-11-26: "the edit button belongs only to
  the score view … we dont need this your version"; "the switch between the view sheet or diagramms … in the right
  … doesnt make so much sense"): versions Accompaniment and Score; Edit beside the version only on Score; Your
  arrangement and Edit the original gone; the accompaniment's settings and credit only with it. The view switch heads
  the View panel as cards (chordify 002, "Pick your view"). Replaces "Arrangement … Your arrangement" above.

- **R74, the laptop Player as the editor: rail and panel** (owner, 2026-11-26: "make the player like the editor with
  its sidebard"; "concentrate on the laptop version"): rail Song (Accompaniment: Pattern, inversion, voicing;
  Transpose; Sections) and View (the view's settings), 352 panels, Song open at first; no gear; the version only in
  the bar; the song's acts in "Amazing Grace ▾". Pattern, Transpose, Sort and filter are pages in the panel.
  The phone is next, after the owner's word on the laptop.

- **R74, the editor's bar as Flat's, Credits a page** (owner, 2026-11-26: "port the flat editor more precisely also on
  the laptop. like the title in the header and clickin on its edit button with pen icon we go to the credits page";
  "it should open properly on a proper page this credits like in the flat, and be carefull when you use teh popups").
  Flat's top bar (`flat-score-editor` 099, 126): the score's name after the way out. On a laptop the bar reads ✕,
  Amazing Grace, a pen (Credits); the version-and-mode capsule in the middle; "Saved on this device" and ··· at the
  end. The pen, the printed title and the menu's Title and credits open one Credits page (owner, 2026-11-26: "why the credits are still a popup and not a proper page like i said?"):
  the whole screen, its own bar (Back, Credits), the fields and Save in one centred 560 column (the kit's THINGPAGE),
  on a laptop and a phone alike, as Flat's Credits (087). Never a popover, a sheet or a window. The Page view fits the score's width beside the palette and follows its width as it is
  dragged (Flat's auto-fit zoom); 100 % is that fit.
- **R74, one engraving for every score** (owner, 2026-11-26: "this accompaniment sheet doesnt look like a
  professioanal score we talked about"; "on the phone the accompaniment doesnt look like a real sheet score"). The
  Player prints the editor's page (`A4PAGE`, in the kit): on a laptop the A4 page on its grey desk at 140 %; on a
  phone a page of the phone's width on the desk, three bars a line, with the credits as the page prints them. The
  accompaniment is credited under the music's credit, in italic, at the right, as an engraver prints "Arr.".

- **R74, the laptop editor as Flat's new editor: a rail, one panel, the title a menu** (owner, 2026-11-26: "this now are
  the new settings, the images I sent you earlier were the legacy settings … we dont need legacy settings. refactor to
  the new settings"; "the header look like this and the title like this with these options"; "I dont like how this
  arrangement is centered"; "make proper wordings not takes"). Sources: the owner's Flat 26.11 screenshots (measured:
  rail 64, panel 352, panel head 64, section rows 48 and a hairline, 16 inset, toolbar 56);
  `FLAT_UI_SHELL_AND_MOTION.md` §1.1–1.2 (the rail's registry: Notation, Instruments, Layout, Audio; Search and
  Shortcuts at its foot as acts; the active entry again folds the panel);
  `FLAT_SETTINGS_TOOLS_FLOWS.md` §1.3, §2.3.
  - **Bar:** ✕, then "Amazing Grace ▾" (the score's menu) and the Version and mode capsule beside it, as Flat's title,
    transport and Edit sit together; nothing centred, no pen, no ···, no status in the bar.
  - **The title's menu:** the name and "Saved on this device"; Credits, Transpose, Recordings (Versions on a draft);
    Export › (Printable PDF, MusicXML .mxl, MusicXML .musicxml, MIDI .mid), Print; Keyboard shortcuts. Credits opens the
    Credits page (THINGPAGE). Instruments, Layout and the sound are the rail's, so not here.
  - **Rail (76: its 12 labels need the room Flat's 11 do not):** Notation (the palette), Instruments (Voice, Piano:
    handle, Solo, Show, ···; New instrument, its list in the panel with Back), Layout (Pages, Staves, Hide empty
    staves, Measures, Measure numbers, Chord symbols, Text styles, each folding in place; the score beside it stays the live, editable page), Audio (Room: Off, Studio, Hall, Cathedral; Volume: Master, then each
    instrument's Solo, Mute and volume); Search (Flat's: a field over the score, Suggested acts) and Shortcuts.
  - **Gone:** Flat's legacy Document settings page drawn earlier this day (tabs Credits, Instruments, Layout, Takes and
    a preview), the toolbar's Palette switch (the rail folds the panel), the laptop ···. "Takes" is "Recordings"
    everywhere (a take, Recording 3; No recordings yet).
  - **The Player's laptop bar the same:** ✕, the song's name, the capsule beside it, at the editor's places, so Play and
    Edit move nothing (its song acts stay in its gear, so the name there is a title, not a menu).
  - **No Done** (owner, 2026-11-26: "what is with this done button. why is it here"): the capsule ends in Edit on
    both sizes and in both modes, pressed (sand) while editing; a tap goes back to playing. ✕ leaves the song.
  - **The phone the same model:** its ··· sheet holds the title menu's rows with the rail's places (Instruments,
    Layout, Audio) between them, each a sheet with the laptop panel's body; Export a sheet of the four files.
  - Built since (owner, 2026-12-09: "check whether you removed other features with such excuses"): Note heads
    (Notehead ▾), Music font, Templates (New song's Piano · Melody · Voice and piano), and Tuning: Audio's Tuning after
    Room, Concert pitch A = 440 Hz on a stepper from 415 to 466 (Flat's, MuseScore's and Sibelius's master tuning),
    app-wide (`sound.tuning`, Settings 66), every pitched sample and the audio export shifted by its cents; the drums
    keep their pitch. Low-CPU playback is built (2026-12-10, below).

- **The editor's ··· is Flat's ≡ menu** (owner, 2026-11-16: "new completely new design"; `flat-score-editor` 083–090):
  headed by the song's name and its save status; one card of Credits, Instruments, Version history, Layout, Playback
  sound, MIDI keyboard and Takes, each with its value; one of Export and Print; then Publish in Explore as its own card
  (one line on what it means, Publish to the song's Publish page). Credits is a form (Title, Subtitle, Words, Music,
  Arranged by, Copyright) with Save; Instruments lists each instrument with Solo and Show, and Add an instrument. The
  same menu on the editor and a built-in song's draft. It replaces "Score settings".

One home for each thing; only what applies shown, hidden not greyed; the palette and its menus as Flat's, every section
in one scroll; the piano from the editor's bar on a phone; professional terms; laptop a docked side panel, phone a
bottom sheet that shrinks the score; everything printed is edited on the score (the title and credits are typed where they print, the
printed time and key signatures open their categories); the gear holds only what the score does not print.

- The editor's draft of a built-in song (canvas 135, ADR 0116, from "no roles, no edit mode for the pages"): an editor opens it from the song's ··· Edit the original. Under the bar, a Publishing pill and the save state (Saved · not published, Saving…, Offline: not saved yet, Not saved). Publishing holds Publish… (asks, as it reaches every learner), Versions (each published one, Restore asks) and Discard changes (asks; cannot be undone). Opening, opening offline, can't open and not an editor are full-screen states.

## Everything printed is edited where it prints (2026-12-04)

### Source

Owner, 2026-12-04: "you should build all the score interactions, dragging all the things possible and all other
interactions, all things on the score should be possible to edit like the other editors do". The standing rulings:
"Everything printed is editable where it prints" (ui-and-mockups, The score); "Drag a note up and down" (feedback log,
Editing on the score). Research: Flat's gestures (`flat/FLAT_SETTINGS_TOOLS_FLOWS.md` §1.2: verticalDragPitch,
horizontalDragRhythm, doubleTapUndo, tripleTapRedo, partNameDoubleTap), its loop bounds dragged
(`FLAT_PLAYER_AND_PIANO.md` §1.5, `updateLoopRegionBound`), its tutorial "You can click on all existing elements to edit
them" (§5.5 C); Dorico's pitch drag, ⌥-arrow moves by the grid and a dragged item moving rhythmically in Write mode,
graphic offsets only in Engrave (`dorico/ui-flow/APP_FLOW.md` §3.4, §4.1).

### Today (the audit of 2026-12-04)

A notehead or grace takes the caret; empty space the nearest room; ⇧-click extends; a held finger drags the chosen bars;
a double-click writes a note at the pitch; the caret's note drags up and down by its grip; the chord row opens the chord
field, a syllable the lyrics field; clef, key and time open their palette section; the tempo mark its popover; a
section's label its menu; a staff's name its menu; the title Credits. Nothing else printed is a target: dynamics,
articulations, ornaments, slurs, hairpins, the pedal, octave lines, fingering, text, tempo changes, Roman numerals,
swing.

### Will build, one commit each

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
   8va stays 8va); one Undo step for the drag.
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
22. **A chosen slur flipped with ⇧X** (built; Sibelius's X on a slur, `EDITING_BY_OBJECT.md` §1.9): with a slur chosen
    on the score, ⇧X (X alone is the piano's) turns it to the other side of the notes, above or below, read from its
    drawn arc; the side is kept with the music (MusicXML's `placement`), kept when an end is dragged, and a new slur
    takes Verovio's own side. One Undo step. Listed in Shortcuts.
23. **A chosen mark copied with R and ⌥-click** (built; Sibelius's Repeat and ⌥-click copy on any object,
    `EDITING_BY_OBJECT.md` §0 U-R and U-COPY): with a dynamic, articulation, ornament, text or other mark of one note
    chosen, ⇧R copies it to the next note of its staff and ⌥-click to the note nearest the click on that staff; the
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
27. **⇧X flips a note's stem** (Sibelius's X on a note, `DRAG_INTERACTIONS.md` §3 N7: "Use X to flip"): with notes chosen,
    or the note at the caret, ⇧X turns each chord's stem to the side opposite the one drawn (voice 2 down, voice 1 up
    beside it, else by the clef's middle line); pressed again, the stem goes back to its own side. A note under a beam
    turns the whole beam, judged by all its notes, from any of them (Sibelius: "flip one note … the beam", Ref p.461),
    and the engraving gives a beam the side set on its first note that has one. The side is kept with the music, saved
    and written to MusicXML as `<stem>`; a chosen slur is flipped by the same key (item 22). One Undo step.
28. **⇧X flips a chosen articulation** (Sibelius's X on articulations, Ref p.479): with a staccato, staccatissimo,
    accent, tenuto, portato or marcato chosen on the score, ⇧X moves the note's articulations to the other side of the
    note, read from where they are drawn; kept with the music (MEI `place`, MusicXML `placement`) and gone with the last
    articulation. One Undo step. Fermata, breath mark and caesura keep their own place.
29. **⇧X flips a chosen tie** (Sibelius's X on a tie, Ref p.491): with a tie chosen on the score (item 16), ⇧X turns
    its arc to the other side, read from its drawn arc; every tie of that held note follows, and the side is kept with
    the music (MEI `curvedir`, MusicXML `orientation`). One Undo step.
30. **The chord and lyrics fields walk along with Space** (Sibelius: chord symbols Space to the next beat, Tab to the
    next bar; lyrics Space and ⇧Space to the next and previous note, `DRAG_INTERACTIONS.md` §1 and §5 T8; Dorico's
    chord popover the same): in the chord field Space writes the chord and goes to the next beat, ⇧Space the beat
    before, Tab the next bar's first beat, ⇧Tab the bar before; in the lyrics field ⇧Space goes back a note as Space
    goes on.
31. **Flip in the palette** (Flat keeps flip in its slur and tie tools, `FLAT_SETTINGS_TOOLS_FLOWS.md` §3.4 "flip tie;
    slur placement Auto / Above / Below"): Articulations carries Flip after Slur, the up-and-down glyph, named "Flip"
    with ⇧X in its tooltip; it does what ⇧X does (items 22 and 27–29), so the phone, with no keyboard, turns a stem,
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
    nearest articulation"; ⌘⌥↑ ⌘⌥↓ "the staff above or below", `SELECTION.md` §4.1, Ref p.205): ⌥↑ walks the chord at
    the caret up its notes and, past the top one, on through the marks printed at that note, the articulations first,
    then the ornament, arpeggio, glissando, slur, hairpin, octave line, dynamic, expression, tempo change, swing,
    Roman numeral, text and pedal; ⌥↓ walks back, the first mark returning to the top note. A mark reached so is chosen
    as a click chooses it (Delete, ⌥← ⌥→, R). ⌘⌥↑ and ⌘⌥↓ take the caret to the staff above or below, as ⌥ alone did
    past the chord's end. Listed in Shortcuts as two rows.
34. **A chord symbol respelled** (Sibelius's Respell Chord Text, "cycles spellings", `EDITING_BY_OBJECT.md` §4.3):
    with the caret on a chord symbol, ⇧J or the Enharmonic spelling key in Pitch respells its root as a note's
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
39. **⌥⇧↑ ⌥⇧↓ step to the other voice** (Sibelius: "Highest or lowest note in the next used voice on the same
    staff", `SELECTION.md` §4.1, Ref p.205): on a hand's staff that has a second voice, ⌥⇧↓ takes the caret into
    voice 2 and ⌥⇧↑ back to voice 1, at the note sounding at the caret or the nearest before it, choosing the note of
    a chord nearest the other voice (voice 2's top, voice 1's bottom); what is written next goes into that voice, as
    ⇧V sets it, and the spoken line names it ("Left hand · Voice 2 · Bar 1, beat 1 …"). Listed in Shortcuts.

## F8 · Voice 2 on a staff, and F9 · Cross-staff notes

### Source

- Research F8 and F9 (`.claude/skills/owner-way/references/feedback-log.md`, Score editor, loop round 61): Flat's V and ⇧V, Dorico's ⇧V Create Voice; Dorico's cross-staff,
  "piano music needs it constantly" (`PIANO_TRAINER_VS_DORICO.md` §5 M1, M2).
- Loop round 61 (2026-11-17): the research's last two editor items.

### Will build

#### A note dragged sideways moves in time (2026-12-10)

The chosen note's grip (a move cursor now, titled "Drag up or down to change the pitch, sideways to move it in time")
takes its axis from the first 6 of movement: up or down steps the pitch as before; sideways, each neighbouring onset of
the staff it passes swaps the note with that neighbour, as ⌘⌥← → (Dorico's rhythmic move with ⌥ arrows), the whole
drag one Undo (`swap` with `joins`). A part whose notes overlap (a chord held under later notes) no longer blocks the
swap: an onset inside a sounding slot joins that slot (`swap.ts`), so ⌘⌥← → works there too.

#### Ties and slurs drawn as arcs (2026-12-10)

The owner's pen-and-paper ask: the chosen note carries an arc grip at its head's right, below a stem-up note and above a
stem-down one, in the selection's ink (`--ring`), titled "Drag to a note: a tie or a slur". Dragged, the arc follows
the pointer; dropped within 14 of a notehead on the same staff, it ties when that is the next note and the same pitch,
and otherwise chooses the notes between and slurs them (`tie`, `line: 'slur'`), one Undo each; dropped elsewhere,
nothing. Keyboard shortcuts › On the score lists Tie or slur · Drag the arc to a note (`ArcGrip`).

#### A tuplet made from a chosen note (2026-12-10)

Found in the loop: Triplet on a chosen quarter only shortened it to a triplet quarter, so the notes after it fell off
the triplet grid and the bar printed dotted values under one 3. As Sibelius ("after selecting the first note, which must
have the tuplet's unit length … the correct number of rests is created"): the chosen note becomes the group's first,
and the rest of the group's span (the note's tuplet length times the tuplet's number, to the end of the music at most)
is cleared to the tuplet's rests, one Undo. A passage of several chosen onsets only takes the tuplet value, as before.

#### A line's end dragged (2026-12-10)

From the gesture audit (Sibelius Y2, the system's right-end handle: "Pulled left, it … moves bars to the next system"):
every line has a 16-wide grip over its final barline, the staves' height, a 4 bar in the selection's ink on hover,
titled "Line end: drag left to move bars to the next line, right to bring them back". Released more than half a bar to
the left, the bars passed go to the next line, which they join (its own break lifted where it was a break, not a
section's start); released more than 16 to the right, the next line's break is lifted and its bars come back
(`lineEnd`, push or pull, one Undo). Keyboard shortcuts › On the score lists Move bars to the next line · Drag the
line's end left.

#### A mark ⌥-dragged is copied (2026-12-10)

From the gesture audit (Sibelius's ⌥-click copy, MuseScore's ⌃⇧-drag): any mark on a note but the pedal, dragged with
⌥ held, stays where it was, and a copy goes to the note nearest the drop on the staff nearest it (`copyTo`), one Undo;
a drop on its own note copies nothing. Keyboard shortcuts › On the score lists Copy a mark to a note · ⌥ Drag.

#### A note dragged onto the other hand's staff (2026-12-10)

From the gesture audit (Dorico's cross-staff notes; Sibelius D0.6, a drag that touches another staff re-attaches): the
chosen note's grip, dragged up or down until the pointer is within a space of the other hand's staff, stops changing the
pitch (the steps already taken are undone) and shades that staff in the selection's ink; released there, the note
crosses to it at its own pitch (`cross`, upper or lower, as ⌘⇧↑ ↓), the whole drag one Undo (`cross` now takes
`joins`). Pulled back out of that band, the pitch drag goes on. Keyboard shortcuts › On the score lists Cross a note to
the other staff · Drag it onto that staff.

#### A tuplet's number dragged across its notes (2026-12-10)

From the gesture audit (Sibelius N20: "Don't drag it to the other side; press X", which the pen does here): a tuplet's
number or bracket, a tap still choosing its notes, dragged past its noteheads to their other side, puts the number and
bracket there on release (`tupletSide`, kept on its first note as `tup^` or `tupv`, written as `bracket.place` and
`num.place`), one Undo. Keyboard shortcuts › On the score lists Flip a tuplet · Drag its number across the notes.

#### A slur's arch dragged (2026-12-10)

From the gesture audit (Sibelius L9's middle handles; MEI `bulge`): a chosen slur shows a third knob at its apex,
between its two end knobs, the same 10 dot in a 44 grip, titled "Slur arch: drag to deepen or flatten", a north-south
cursor. Dragged, the slur's depth follows in half spaces from the line joining its ends (1 to 16), redrawn as it goes,
one Undo for the drag (`arch`, kept as the start note's `vo:arch=` and written as `bulge="n 50"`).

#### A tie dragged across its notes (2026-12-10)

From the gesture audit (Sibelius N14, the tie's middle dragged): a tie, which no drag moved before, chosen and dragged
more than 1.5 spaces toward the other side of its notes, flips there on release (`flip` on the chosen tie), one Undo.
A slur keeps its free drag in both axes (MuseScore's), and Flip (X) turns it. Keyboard shortcuts › On the score lists
Flip a tie · Drag it across the notes.

#### A beam dragged across its notes (2026-12-10)

From the gesture audit (Sibelius N8, the beam dragged; the stem flip for a whole beam): every beam of two or more notes
is a grip over its span, from its stems' tips 2 half spaces toward the heads, under the stem tips (which keep joining
and breaking), titled "Drag across the notes to flip the beam", a north-south cursor. Dragged, a copy of the beam in the
selection's ink follows; released past the heads on the other side, its notes are chosen and their stems set to that
side (`stem` over the beam's span), one Undo; anywhere else, nothing. Each tip carries its beam's id from the engraving
(`tip.beam`). Keyboard shortcuts › On the score lists Flip a beam · Drag it across the notes.

#### A stem's length dragged (2026-12-10)

From the gesture audit (Sibelius N7, the stem end dragged vertically; MEI `stem.len`): an unbeamed note's stem tip,
dragged along its stem (within 8 of it, and not past the head nearest the tip), previews the stem in the selection's
ink and, released, sets its length in half spaces from that head (`stemLength`, kept as the note's `vo:stem=` offset
from the 7 of a plain stem, 2 at least, 20 either way), one Undo. Dragged past the head the stem still flips; a beamed
note's stem still beams or breaks. Keyboard shortcuts › On the score lists Lengthen or shorten a stem · Drag its tip
along it.

#### A rest dragged up or down (2026-12-10)

From the gesture audit (Sibelius N3, a rest dragged vertically; MEI `loc`): every printed rest is a target (its glyph
and 4 around it, named "Rest, bar n"); a tap chooses its place, a drag up or down moves it by staff positions (half
spaces), the whole drag one Undo. The place is kept in the piece's layout as `rest-<staff>-<tick>` (`restKey`) beside
the labels' and bar marks' places, and drawn by moving the rest's glyph after engraving (`placeBarMarks`), so its
target and the Player follow. Keyboard shortcuts › On the score lists Move a rest · Drag it up or down.

#### A palette tile dragged onto a note (2026-12-10)

From the gesture audit (MuseScore drags a palette cell onto the score; Flat and Dorico apply to the selection): any
palette tile, the toolbar's and the phone bar's too, dragged past 8 lifts a copy of its face (a 44 card with a soft
shadow) that follows the pointer; released over a notehead, that note is chosen and the tile acts on it as a click
would, its own Undo; released elsewhere, nothing. A tile greyed for want of a note still drags, so a mark goes straight
onto any note. On touch the tile lifts after a 350 ms hold, so a swipe still scrolls the palette. Every bar's target
registers its notes (`noteDropTarget`, `chooseNoteAt`), the tile's drag is `useTileDrag`. Keyboard shortcuts › On the
score lists Put a mark on a note · Drag its tile to the note. The chosen note's wedge grips stand below any dynamic it
carries, so they never cover it.

#### Hairpins drawn from wedge grips (2026-12-10)

The owner's pen-and-paper ask, as a pen draws a hairpin out from under a note: the chosen note carries two wedge grips
under its staff (1.6 spaces below the bottom line), < before it and > after it, in the selection's ink, titled "Drag to
a note: crescendo" and "Drag to a note: diminuendo". Dragged, the hairpin follows the pointer from the chosen note;
dropped within 2 spaces of an onset on the same staff, it chooses the notes between and adds the crescendo or
diminuendo (`line: 'cresc'` or `'dim'`), one Undo; dropped elsewhere, nothing. Keyboard shortcuts › On the score lists
Crescendo or diminuendo · Drag a wedge to a note (`WedgeGrips`), as MuseScore's and Dorico's hairpin drawn across a
selection, Sibelius's hairpin dragged to its end (`sibelius/` score interactions).

#### Beams drawn stem to stem (2026-12-10)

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

#### A section's words, and its menu on release (2026-12-10)

As MuseScore's and Dorico's free section text: the printed section name's menu (Intro to Ending, then Words…, then
Merge with previous section after the first) gains Words…, which opens Section words at the section's first bar,
holding the words printed after the name ("Verse 1 slowly"), up to 40 characters; Enter writes them, an empty field
removes them, Undo restores; a change of kind keeps them (`setSectionWords`, `SectionWordsField`). The name both drags
and opens its menu, so the menu opens on the click and never on the press (`ActionMenu releases`): a drag moves the
name and opens nothing. Before this the label's drag took the press and the menu never opened. Canvas v1084.

#### Typed popovers open on the value (2026-12-09)

As Dorico's popovers opened on an existing item (`dorico/ui-flow/UX_PATTERNS.md`, popovers): Type a tempo, Type a key
and Type a time signature open holding what is there now (the song's tempo as `Andante ♩ = 80`, the key at the
caret as `E♭` or `Cm`, the time at the chosen bar as `3/4`), selected, so typing replaces it and Enter on it unchanged
writes nothing (`typedTempoSaid`, `TypedFields.tsx`). A double-click on a dynamic opens Type a dynamic on it, as a
double-click on a text opens its words. Canvas v1083.

#### Full screen (2026-12-09)

As Flat's fullscreen (⇧⌘F, `flat/FLAT_SETTINGS_TOOLS_FLOWS.md`, shortcuts) and Dorico's View › Full Screen
(`dorico/ui-flow/COMMANDS.md`, `View.FullScreen`): the laptop toolbar's Full screen (Lucide maximize) sits after the
zoom; pressed, the browser gives the whole display to the editor and the button becomes Exit full screen (minimize);
⇧⌘F does the same, and Keyboard shortcuts › View lists it. Shown only where the browser can go full screen
(`useFullScreen`, the Fullscreen API), so not on an iPhone, where the installed app already fills the screen. A
button whose label turns is not also pressed. Canvas v1082.

#### The panel popped out (2026-12-09)

As MuseScore's undockable palettes and panels (Sibelius's float or dock by the title bar): every rail panel's head has
Pop out (Lucide picture-in-picture-2) before Fold. Popped out, the panel floats over the score as a window, its width
kept, 640 high at most, 16 round with the floating elevation, 32 from the right and 152 from the top; its head drags
it; the page fits the freed width; the width grip hides; the same button, now Dock the panel, puts it back
(`RailPanelFloat` from `EditorRail`, read by `RailPanel`). Canvas v1080.

#### Articulations dragged freely (2026-12-09)

As MuseScore's: a chosen articulation (staccato, accent, tenuto, marcato…) drags in both axes like an ornament or a
dynamic, kept in its note's `offsets`/`shifts` under the articulation's name and written as the `<artic>`'s `vo`/`ho`;
Reset position returns it. Ornaments, glissandos and arpeggios already were; an octave line (8va, 8vb) drags the
same way, the whole line with its number, kept under `octave` (2026-12-10).

#### The toolbar as Flat's essentials and actions, with a Lasso (2026-12-10)

**Audit.** Flat's `essentials` bar (`FLAT_SETTINGS_TOOLS_FLOWS.md`, Top pill bars) holds durations, dot, tie, tuplets,
rest, then voices, ♮ ♯ ♭, quarter tones and switchEnharmonic; its `actions` bar delete, undo and redo, then lasso,
copy, cut, paste, the view and export. Ours lacked the voice, the enharmonic switch and the lasso. Quarter tones stay
in Pitch and representation (Flat's is a dropdown of four, rarely used on a piano); Page · Panorama stays in View
(the owner's ruling R74); the 32nd, 64th and breve stay in Note, past the toolbar's values, as before.
**Built.** The input group reads rest, whole to sixteenth, dot, tie, triplet | Voice 2, ♮, ♯, ♭, Respell (⇧J); the
two leave the palette (one way to each act), on the phone's input row too. The actions gain Lasso (Lucide
`lasso-select`) before Select, as Flat's lasso before copy: pressed, the score takes a crosshair, a drag draws a dashed
box in the selection's sky, and on release the notes and rests inside it are selected, from the first to the last on
the staff most of them stand on, as Dorico's and Sibelius's marquee; then the Lasso lets go, so no click is trapped.
Each bar reports what lies in the box (`lassoTarget` beside the palette drop's `noteDropTarget`); `LassoLayer` lies
over the sheet only while the Lasso is pressed. Listed in Keyboard shortcuts › On the score.

#### The chord popup and the menus over the score (2026-12-10)

The chord field's suggested chords wrap in rows instead of a sideways scroller that hid all but four, at most three
and a half rows (164) so the half row shows there are more, scrolling down for the rest. ⌘K opens the chord field, as
Flat's Chord mode (`FLAT_SETTINGS_TOOLS_FLOWS.md`: `toggleChordMode` KeyK+Meta), Sibelius's and MuseScore's; the
editor's rail Search takes Flat's Quick search key `/` alone, where it had taken ⌘K first and the chord field never
opened. A menu over the score (Section, the right-click menus, every select) wears `glass-menu`, 94% paper, so the
staff behind no longer smears into a grey cloud (`DESIGN.md`, glass).

#### The title and the credits dragged up or down (2026-12-10)

As Sibelius's title-type, page-aligned text (`sibelius/score-editing/DRAG_INTERACTIONS.md` T3: "Vertical only"): the
printed title, and the credits under it (subtitle, words and music, arranger), each drag up or down on the page, the
music staying where it is; a click without a drag still types in place. The move is kept on the song's layout as
`title` and `credits` label shifts, in 4px steps, ±80, and drawn wherever the title prints (the editor, the Player's
pages and lines, print) by `SheetTitle` and the credits through `useHeadShift`; Undo steps it back. Listed in
Keyboard shortcuts › On the score as Move the title or the credits · Drag it up or down.

#### A lyrics line and the chord names dragged up or down (2026-12-09)

A chord name dragged up or down moves the song's row of chord names (`chords` in the label shifts, on the Player and
the editor alike); sideways it still moves the chord to another beat. As Dorico's lyric line and MuseScore's lyrics offset: a syllable dragged sideways still moves to another note; dragged
up or down (the first move decides), its whole verse line moves, every syllable, hyphen and extender of that verse
on the song (`verse<n>` in the layout's label shifts, half staff spaces, ±80), carried on each bar's `places` and
applied to the verse's groups in the drawn SVG; the targets follow, Undo steps it back.

#### A slur and a pedal mark dragged freely (2026-12-09)

As MuseScore's and Dorico's: a chosen pedal mark (Ped., *, the change) drags in both axes, kept on its pedal event
as `place` (saved as `down@2/x,y`, half staff spaces) and written as the pedal's `ho`/`vo`. A chosen slur drags in both axes like a dynamic or a hairpin (`placeMark`, kept in the
start note's `offsets.slur` and `shifts.slur`), written to MEI as the slur's `startvo`/`endvo` and `startho`/`endho`;
Reset position returns it, Undo steps it back; its end handles still move its ends from note to note.

#### How a transposing part is printed, on import (2026-12-09)

Flat's changelog (Nov 13, 2026; Oct 6, 2026): transposing parts ask "How is this part printed?" on import, and a part's
name sets its transposition. A MusicXML part with no `<transpose>` whose name names a transposing wind instrument
(Clarinet in B♭, Horn in F, Cl. in A, Alto Sax, B♭ Trumpet; `namedTransposition`, never a string "Violin in D") stops
the Import sheet at How is it printed?: a segmented row per part, For B♭ (the instrument's key, first) · Concert
pitch, then Import. For the instrument's key, the notes sound at concert pitch and the staff keeps its transposition;
Concert pitch reads them as written. A part with `<transpose>` never asks. Canvas v1079 (Songs, the Import sheet's
Transposed part state).

#### Duplicate in the song's menu, / for Search (2026-12-09)

Flat's changelog (Dec 2, 2026): the score title is a menu (credits, version history, import, duplicate, help) and / or
Search at the rail's foot types a tool or an act. Checked against ours: the rail with Search and Shortcuts at its foot
and the name as the menu were built (The bar, the menus and Credits); version history is the rail's Versions, import is
Songs' +, help is Keyboard shortcuts. What was missing is built: Duplicate in the name menu before Share link, on the
Player and the editor, phone and laptop ("… (copy) added to your songs", Undo), one `useDuplicateSong` shared with
the song's Settings; and / opens Search beside ⌘K. Canvas v1078.

#### Ties into each ending (2026-12-09)

Flat's changelog (Nov 3, 2026): a note held at the end of a repeated passage is tied into each repeat ending, as most
scores print it. Tie (`,`) on the last note before a 1st ending ties it into the 1st ending's note and marks the same
pitch at the head of each later ending `tieIn` (`notes.ts`, `laterEndings`), drawn as a tie from the ending's barline
into the note (MEI `<tie tstamp="0" endid>`). Playback holds the note on every pass (`heldIntoEndings`, unfolded
repeats). MusicXML writes the tie-in as a tie stop with no start, and reads an unpaired stop as one. The look is
Verovio's tie; no control changes, so the canvas, whose score has no endings, is unchanged.

#### The score's menu by key (2026-12-09)

Flat's changelog (Dec 1, 2026): Shift+F10 opens the context menu at the selection. ⇧F10, and the keyboard's Menu key,
open the score's right-click menu at the chosen notes, or at the caret when none is chosen, with the item's acts
(`ScoreMenu.tsx`, `fromKeys`); Esc closes it. Not while recording. Keyboard shortcuts › Editing lists Menu at the
caret ⇧F10. Canvas v1077.

#### Audio with click (2026-12-09)

Flat's changelog (Oct 26, 2026): the metronome click can be included in MP3/WAV exports. Export gains Audio with click
(.wav) after Audio (.wav), in the laptop's Export submenu and the phone's Export sheet alike: the same render, the
metronome's clicks scheduled in (`exportAudio(audio, music, click)`). A second row, not a switch, as Export is a list of
files. Canvas v1076.

#### Repeats after D.C. and D.S. (2026-12-09)

Flat's changelog (Nov 13, 2026): a Playback section in Audio with repeats after D.C./D.S.; Sibelius and MuseScore
call it "Play repeats on D.C./D.S.". Playback options gains Repeats after D.C. and D.S. under Play repeats, off by
default, in the Player and the editor on both sizes. Off, a D.C. or D.S. plays each repeated passage once and takes its
last ending, as the convention; on, the repeats and their endings play again (`playOrder(bars, again)`). App-wide
(`playback.repeatsAfterJump`, home: the Player); it shows and acts while Play repeats is off too, and then changes
nothing, as no setting hides another. Canvas v1075.

#### The palette's Tempo section and tempo words (2026-12-09)

Flat's changelog (Nov 3, 2026): tempo words, Grave to Prestissimo, on tempo marks, and a Tempo section in the Notation
sidebar. The palette gains Tempo after Bars (♩= in the category bar): the tempo change (♩ = n) and Type a tempo move
there from Bars, then Larghissimo to Prestissimo (`TEMPO_TERMS`), each a tempo change at the chosen note set to the
middle of its range and printed with its word in bold before the mark ("Allegro ♩ = 138"), its meaning in the tooltip.
The word is the mark's (`tempoWord`, saved as `tw:allegro`), engraved before the metronome mark and written to MusicXML
as bold words beside the metronome; changing the number in the tempo change's popover clears the word. Opens only on
the notes' rows, as the tempo change does. Canvas v1074.

#### Stem up and Stem down (2026-12-09)

Flat's changelog (Nov 23, 2026): Stem up and Stem down buttons in the Pitch and Representation section, K flipping the
stem. Pitch and representation gains Stem up and Stem down after Cross to lower staff: each sets the chosen notes'
stems, and their beamed group's, to that side and keeps it (`stemsTo`, `{ type: 'stem', side }`); Flip (⇧X) still
swaps a stem or returns it to the engraver's choice. No key of their own: ⌥⇧↑ and ⌥⇧↓ are the voices'. Grey with
"Choose a note" while no note is chosen. Canvas v1073.

#### The palette's sections by key (2026-12-09)

Flat's changelog (Dec 7, 2026): Ctrl+3, Ctrl+4 and Ctrl+5 open the articulations, ornaments and dynamics sections. Here
⌘⌥1 to ⌘⌥9 (Ctrl+Alt on Windows; ⌥ and a digit alone are the app's places) open Note, Pitch, Articulations, Ornaments,
Dynamics, Bars, Clef, Key and Time: the Notation panel opens on a laptop, the palette sheet on a phone, the section
unfolds, scrolls to the top and its first key takes the focus. Listed under Palette sections in Keyboard shortcuts.
Canvas v1072; app `use-section-keys.ts`, mounted by the rail and the palette sheet, which never stand together.

#### Bar marks dragged freely (2026-12-09)

Owner: "and things like tempo or verse are also text that is freely movable and also other things on the score"; as
MuseScore drags any element and keeps its offset. A rehearsal mark, segno, coda, Fine, To Coda, D.C./D.S. and a repeat's
times are dragged anywhere on the page (8 px before a drag starts; a tap still opens their category). The place is the
song's layout, beside the line labels' (`labelShifts`, keyed by the mark and its bar, as `rehearsal12`), in half staff
spaces up to 80 either way; the drawn mark moves as a whole in the engraving (`placeBarMarks`), box and all, on the
line view, the page view and the print, and its target follows. One Undo returns the drag. Verovio's own `ho`/`vo`
were tried and left the rehearsal box behind, so they are not used for bar marks. An octave line (8va, 8vb, 15ma, 15mb, 22ma, 22mb) is dragged up
or down as the marks are, its offset written on the engraved line; its ends stay on its notes, as Verovio places them.

#### The palette's names on or off (2026-12-09)

Owner: "what about the pallete menus or options with names and with no names switch like flat. how do other editors do
this". Flat's panels show icons with tooltips (its changelog and help name no labels switch); MuseScore sizes its palette
cells and Sibelius offers a Compact View; Dorico's panels are icons with tooltips. So the palette keeps the icons by
default and gains a Names switch (Lucide `letter-text`, pressed in sand): in the Notation panel's head before Fold, and
beside Recently used in the phone's open sheet. On, every section's table turns from 8 across into two columns of the
sign and its name, 44 high, the name truncated; off, the icons alone, named in their tooltips. Saved app-wide
(`paletteNames`), not a Settings preference. Canvas v1071; app `NamesKey.tsx`, `KeyGrid`'s `NAMED` form.

#### F8, Voice 2

1. **Model.** `DraftNote.voice?: 2` (absent is voice 1). `PerformanceNote.voice?: 2`, carried by `arrangeDraft`.
   The song's saved music keeps it (bump the store's version, no migration: CLAUDE.md "Saved stores read one
   version").
2. **Engraving.** `separateVoices` takes the written voice where a note has one: voice 2's chords go to the
   second voice, stems down; notes with none are placed as today. A voice-2 gap is the invisible rest the type
   already has (`types.ts:146`).
3. **Writing.** Editor state `voice: 1 | 2`. With voice 2 on, a note written at the caret replaces only voice 2's
   notes it overlaps, never voice 1's. Delete in voice 2 removes voice-2 notes alone.
4. **Control.** In Note's Input mode group, after Chord: "Voice 2", a toggle key (pressed while on), ⇧V (V alone
   is the piano's). Its tooltip "Voice 2 · ⇧V". Greyed with "Choose a note on a staff" in the chord row (F1's
   rule).
5. **Words.** The strip's line: "Bar 4 · beat 1 · Lower staff · voice 2". en and ru (`голос 2`).
6. **Canvas first.** The Voice 2 key in the Editor boards' Input mode group, drawn as the app's pictures (Replace,
   Insert, Chord, Voice 2), and a "Voice 2 on" state whose strip says "· voice 2": canvas v372–v373.
7. **Built (2026-11-17).** On the piano's two staves only (a single staff is one line, ADR 0097): greyed there.
   Saved as `v2:` tokens in the hands; MusicXML's other voices read as voice 2. Checked in the browser: a half
   note written in voice 2 under bar 1's rest and chords, stem down, voice 1 kept.

#### F9, Cross-staff

1. **Model.** `DraftNote.cross?: true`: drawn on the other piano staff, still its hand's (heard, fingered and
   scored as written). `BarNote.crossing` is the finger crossing (a thumb passing under), not this: a new `cross`
   goes through `HandNote`, `PerformanceNote`, `TimedNote`, `BarNote` and `WrittenNote` to MEI's `@staff`.
2. **Keys.** ⌘⇧↑ "Cross to upper staff", ⌘⇧↓ "Cross to lower staff" on the notes chosen of the piano's two
   staves; ⌘⇧ with the arrows no longer repeats the octave move.
3. **Palette.** Two keys in Pitch after the octave pair, greyed off the piano's staves with "Available on the
   piano staves only. Select a note on the upper or lower staff." (the Fingering field's `reason.hand`).
4. **Canvas first,** as F8: two keys after Pitch's octave lines on the four editor boards and a "Crossed to the
   lower staff" state (canvas v374).
5. **Built (2026-11-17).** Saved as `C4*`. Checked in the browser: bar 2's left-hand note, ⌘⇧↑, engraved on the
   upper staff with its stem from the lower; ⌘⇧↓ brings it back.

## Score editor: what the Flat and Dorico research asks of it

The findings built with no ruling in the feedback log, from r61 `research-editor.md` (removed; `git show f7e9ef0b9:.scratch/r61/plan/research-editor.md`); the
others are the log's "Loop round 61" rulings (Score editor).

**Source.** `piano-data/research/flat/*.md` (Flat 26.11.0, read from its bundle), `piano-data/research/dorico/**`
(Dorico 6.2.31), `piano-data/research/_shared/app-ready-data/`. Held against the editor as built
(`src/pages/score-editor`, `src/widgets/score-sheet`, `src/widgets/mode-switch`, `src/features/score-editor`,
`src/features/edit-piece`, labels from `src/shared/i18n/locales/en/editor.ts`) and the standing rulings
(`.claude/skills/owner-way/references/feedback-log.md`: Score editor, Pickers and tempo, Player and editor together,
Sheet, selection and playhead).

**Scope.** Only what a piano learner's notation editor needs. Ranked by impact. Each item: the research, the editor
today, the change. "Flat" = Flat's desktop editor; "Dorico" = Dorico's Write mode.

### 1. Findings that apply

#### F1. One hide-vs-disable rule for every key (high) (built, e5587c708)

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

#### F2. One disabled look (high, part of F1) (built, e5587c708)

- **Research.** Flat's editor tools grey by colour token, not opacity: icon `--icon-general-secondary-disabled`,
  `cursor: not-allowed`, hover suppressed; opacity (.4/.5) only on cards and sliders
  (`FLAT_UI_SHELL_AND_MOTION.md` §2.3).
- **Change.** One rule in `ToolKey` and `SignTile`: `aria-disabled:text-muted-foreground/40
aria-disabled:cursor-not-allowed aria-disabled:hover:bg-transparent`; no opacity on the cell, so the ruled table's
  hairlines stay full strength.

#### F3. Space plays from the caret, as in the Player (high) (built, be47399cb)

- **Research.** Flat: Space play/stop, Shift+Space resume where stopped (`FLAT_PLAYER_AND_PIANO.md` §1.1;
  `FLAT_SETTINGS_TOOLS_FLOWS.md` §3.3 `togglePlayStopResume`). Dorico: Space start/stop, P play from selection
  (`SHORTCUTS_BY_MODE.md`, Global).
- **Change.** In the editor Space = "Play from here" / "Stop" (`togglePlay`), listed in the shortcuts sheet as "Play
  from here, or stop", shown in the button's tooltip ("Play from here (Space)"). `EditorKeyboard` passes
  `spacePedal={false}`; while a take records Space still stops it (`STOPS_A_TAKE`, unchanged).

#### F4. Shortcuts in every tooltip of the bar and strip (high) (built, be47399cb)

- **Research.** Flat's play tooltip names its keys ("Play or stop ({{playShortcut}})…", `FLAT_PLAYER_AND_PIANO.md`
  §1.1); the owner: "Shortcuts in every tooltip" (Score editor, "Notation we have").
- **Change.** Through `useKeyTip`: "Undo (⌘Z)", "Redo (⇧⌘Z)", "Delete (⌫)", "Play from here (Space)", "Diatonic step
  up (↑)", "Semitone up (⇧↑)", "Octave up (⌘↑)" and their downs; Ctrl on Windows and Linux, as `modifierCaps` prints.

#### F15. One word for a bar (medium, labels) (built, e5587c708)

- **Research.** Dorico writes "bar" throughout (Insert Bars, bar numbers, "Move Caret Left by Bar",
  `SHORTCUTS_BY_MODE.md`; `PALETTES.md` barsbarlinespanel). The app already says "bar" everywhere the learner reads a
  place ("Bar 4 · beat 1", "Add bar after", "Delete bars", "Write from bar 3").
- **Change.** `palette.category.measures` "Bars"; `layout.groups.measures` "Bars"; "Bar numbers"; "Bars per system";
  "Fewer bars per system" / "More bars per system"; "Every bar". `ru` already says такт.

#### F17. Dynamics named as the musician names them (low-medium, labels) (built, e5587c708)

- **Research.** Flat: sfz "Sforzando", sf "Sforzando (sf)", sffz "Sforzando-fortissimo", rfz "Rinforzando", rf
  "Rinforzando (rf)", fp "Fortepiano", pf "Pianoforte" (`FLAT_SETTINGS_TOOLS_FLOWS.md` §3.1 dynamics).
- **Change.** As Flat, the commoner terms: sfz "Sforzando", sf "Sforzando (sf)", sffz "Sforzando-fortissimo", rfz
  "Rinforzando", rf "Rinforzando (rf)", fp "Fortepiano", pf "Pianoforte".

## Today

Phone: ✕ and Done both, then a filled piano circle, a filled honey Play, Undo, Redo and the gear, all in one row with
two filled circles; the score; a palette with durations over a row of icon-only category tabs; the piano.
Files: `src/pages/score-editor`, `src/widgets/score-sheet`, `src/features/score-editor`.

## Will build (drawn, canvas [The ideal Songs](https://claude.ai/artifact/Ana84hFnmzQCBFuvNZRmXB), row 3)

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

## Canvas 123 (2026-11-11): the editor is the Player in Edit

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

## References (2026-11-08)

The reference apps each page was refactored to, in the calm language (owner: "refactor them properly and look at
the example apps and websites"):

- Score editor: Flat (named category tabs over their tools), Sibelius for iPhone (Back, Play, Undo in one bar).
- The palette's look, Flat's value for value: `palette-flat-look.md`.

## Open from research

From r61 `research-editor.md` (removed; `git show f7e9ef0b9:.scratch/r61/plan/research-editor.md`), §2 "Data to import":

### 2. Data to import

| File (`piano-data/research/_shared/app-ready-data/`) | Use                                                                                                                             | Target in our code                                                                                                                                                                       |
| ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `engraving-defaults-verovio.json`                    | Dorico 6's 21 line thicknesses in staff spaces, as Verovio's `engravingDefaults`; spacing `spacingStaff 12`, `spacingSystem 20` | `src/shared/ui/score/verovio/toolkit.ts` (the screen options at l.105-121 set `spacingSystem: 4`, Dorico's 10 spaces is 20); check every field against the installed Verovio types first |
| `tempo-words.json`                                   | Each word's own BPM (Adagio 66, Andante 80, Moderato 108, Allegro 140, Presto 172…) where a word is chosen on the dial          | `src/shared/lib/music/tempo-words.ts`: a `bpm` per `TempoTerm`, used when the tempo ruler lands on a word (today the range's `from`)                                                     |
| `clefs.json`, `octave-lines.json`                    | Names and octave transpositions to check ours (17 clefs, 4 octave lines)                                                        | `editor.clef.*`, `lines.*`; 22ma and 22mb added after 15mb, Loco a technique word (2026-12-10)                                                                                           |
| `ornaments.json`                                     | `realisation` steps (Mordent `0,1`, Turn `1,0,-1`, Inverted turn `-1,0,1`)                                                      | a check of `src/shared/lib/schedule/marks.ts`'s ornament playback                                                                                                                        |

#### Join beams and No beam (medium) (built 2026-12-09)

**Research.** Flat keeps Force beaming and Force unbeaming in Pitch and representation (`FLAT_SETTINGS_TOOLS_FLOWS.md`
§187, `toggleForceBeam`, `toggleForceUnbeam`); MuseScore's beam properties are Join beams and No beam; Sibelius's
keypad has Start beam and No beam (`NOTE_ANATOMY_EDITING.md` §5). The editor beamed by the meter alone.
**Built.** Pitch and representation ends with Join beams (♫) and No beam (♪), greyed until a note is chosen and pressed
while every chosen note carries it. Join beams beams each chosen note to the one before it, past the beat's group;
No beam flags the chosen notes alone; a second press takes either off. A note keeps it as the mark `beam` or
`nobeam`; the engraving, MEI and MusicXML follow one `beamPlan`.

#### Regroup rhythms (medium) (built 2026-12-09)

**Research.** MuseScore's Tools › Regroup rhythms rewrites the chosen notes and rests by the time signature; Flat's
beaming options keep "Custom auto beaming" beside Force beaming (`FLAT_SETTINGS_TOOLS_FLOWS.md` §3.4). In this editor a
tied note is one note, split and tied by the engraving at the beat and the bar's middle, and a rest is the gap
between notes, so both already follow the meter; what a learner can set against it is the beaming.
**Built.** Pitch and representation's Regroup rhythms, after No beam: the chosen notes' Join beams and No beam are taken
off, so they beam by the time signature again. Greyed with "Select one or more notes first." until notes are chosen,
and with "The chosen notes already follow the time signature." when none carries a beam of its own.

#### The number pad (low) (built 2026-12-09)

**Research.** Sibelius's keypad (`TAKEAWAYS.md` 14, Reference p.826): 1 32nd … 6 whole, 0 rest, . dot, Enter tie,
7 8 9 ♮ ♯ ♭, / * − accent, staccato, tenuto. The number pad's keys clash with nothing here.
**Built.** The number pad does exactly that beside the top row's digits; Shortcuts lists it on one line.

#### Chord symbols typed as Sibelius reads them (medium) (built 2026-12-09)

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

#### Equivalent chord (low) (built 2026-12-09)

**Research.** Sibelius's Equivalent Chord Text (⌘⇧K, Reference p.543–544; `TAKEAWAYS.md` 12) cycles the chord symbol
through the other names of the same notes; its Respell Chord Symbol is this editor's Enharmonic spelling (⇧J), which
already reaches a chord symbol. ⌘⇧K is the Roman numeral here.
**Built.** Text's Equivalent chord (C⁶⇄, ⇧K), after Chord symbol: the chord at the caret takes the next name the chord
finder gives its notes over the same bass, every note kept (C6 → Am7/C → C6; Cm7♭5 → E♭m6/C; C°7 → D♯°7/C → F♯°7/C
→ A°7/C). Greyed with "Select a chord symbol whose notes have another name." when there is none. Text now shows on
the chord-symbol row too, so the chord tools are reachable there by touch; its note marks wait for a note, greyed.

#### Replay and half speed in the Player (low) (built 2026-12-09)

**Research.** Sibelius's Replay (⌥Space: play again from where playback last started) and Play at half speed
(⇧Space), Reference p.594–595, p.831 (`TAKEAWAYS.md` 3). Neither key was taken in the Player.
**Built.** In the Player, ⌥Space plays again from where the learner last pressed Play, stopping first if it plays;
⇧Space listens from the caret at half the song's tempo (the Listen speed shows it, 50 for a song at 100), and stops
when pressed again. Both are in the Player's shortcuts list.

#### Half mute (low) (built 2026-12-09)

**Research.** Sibelius's mixer mutes a staff in two steps, half muted then muted (Reference p.614, p.621;
`TAKEAWAYS.md` 4), so a learner can play along with a part kept quietly in the ear.
**Built.** A part's Mute in Audio cycles Half mute, Mute, then sound again: half muted it plays at half its level, the
button sand with the one-wave speaker (aria-pressed mixed), its name saying what the next press does (Half mute Upper
staff, Mute Upper staff, Unmute Upper staff). The Player's address keeps it (`staves=uhs1`), as it keeps a muted part.
The canvas draws the same cycle in Audio and the Volume popover.

#### Audio export (low) (built 2026-12-09)

**Research.** Sibelius's Export › Audio writes WAV, 16-bit, 44.1 kHz (Reference p.144–145; `TAKEAWAYS.md` 13); the
Chord player already bounces its band to a WAV through `audio.bounce` and `wavFile`.
**Built.** Export, in the Player's and the editor's name menu, ☰ Export and the library's Export sheet, ends with
Audio (.wav): the song as Play sounds it, every part at full level and no clicks, bounced off-line with two seconds to
ring out and saved as "<song>.wav". "Making the audio…" shows while it works, then "Audio saved"; a failure says so
with Try again.

#### A recording written as Sibelius's Flexi-time writes it (medium) (built 2026-12-09)

**Research.** Sibelius's Flexi-time (Reference p.336, p.347–351; `TAKEAWAYS.md` 6–8) ignores notes shorter than 10
ticks of a 256 quarter, writes the sustain pedal it heard as pedal marks, and marks a note released before 35 % of
its value staccato (tenuto past 110 %). A take kept its pedal presses, but Save to score and MIDI import dropped them,
and every stray touch became a note.
**Built.** Save to score (and MIDI import, which quantises the same way) leaves out a note held under 10/256 of a beat
or struck softer than velocity 8; a note released before 35 % of the time to the next onset, when that is longer than
one grid step, is written to the next onset with a staccato; the sustain pedal's presses are written as Ped. and its
release on the grid, replacing the pedal marks inside the bars written, whenever a piano staff is written. Tenuto is
not marked: a note is written as long as it is held, so a note held past its value is simply the longer value.

#### Chord detection (low) (built 2026-12-09)

**Research.** Sibelius lets the learner set how far apart the keys of one step-time chord may be struck (Reference
p.336, `TAKEAWAYS.md` 5); Dorico's default window is 100 ms. The editor fixed it at 100 ms "with no setting", a ruling
made without the owner, who has since asked for what such reasons left out.
**Built.** Settings › MIDI keyboard gains Chords: Chord detection, Tight · Normal · Loose (60, 100, 160 ms), Normal at
first, its one home (`midi.chordWindow`); the editor writes keys struck within it as one chord, from the keys of a
MIDI keyboard, the computer's keys and the on-screen piano alike. Settings v65.

#### Halve and Double durations (low) (built 2026-12-09)

**Research.** Dorico's Write › Halve Note Durations and Double Note Durations (`dorico/ui-flow/COMMANDS.md` §821–822,
`EventEdit.DurationHalve`, `DurationDouble`, no default key) and MuseScore's Tools › Halve and Double durations.
**Built.** Pitch and representation gains Halve durations (♩÷2) and Double durations (♩×2) after Invert: the chosen
notes keep their first onset and every onset and length after it is halved or doubled, ties and marks kept. Doubled
music writes over what it now covers, as Dorico does outside Insert, and adds bars where it runs past the end; halved
music leaves rests where it was. Halve greys with "The chosen notes are too short to halve." when a note is already
the shortest value; both grey until a note is chosen.

#### Notes out of range (medium) (built 2026-12-09)

**Research.** Sibelius's View › Note Colors › Notes out of Range colours a note bright red outside the instrument's
professional range and dark red outside its comfortable range (Reference p.226, `sibelius/library-data/INSTRUMENTS.md`
§165); Dorico colours them in Write mode from each instrument's standard and advanced range
(`dorico/data-model/DATA_MODEL.md` §77; `PIANO_TRAINER_VS_DORICO.md` M5: "grep = 0").
**Built.** In Edit, a note past its instrument's comfortable range is dark red, past its professional range red
(the notehead, stem and accidental), from Dorico's ranges in `instruments-en-ru.json` (the piano A0 to C8, the six
voices, Flute, Clarinet, Guitar, Violin, Viola, Cello); a staff that is not a known instrument is never coloured.
View's On the page gains Notes out of range, on at first, in the editor alone (`scoreView.outOfRange`, Settings 67):
the Player and every print show the notes in ink.

#### Articulations from Sibelius's keypad (medium) (built 2026-12-09)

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

#### Four-stroke tremolos and Remove articulations (small) (built 2026-12-09)

**Research.** Flat's Ornaments: 1- to 4-beam tremolo and 2-note tremolo with 1 to 4 beams
(`FLAT_SETTINGS_TOOLS_FLOWS.md` §3.1); Sibelius's keypad layout 4, 0 Remove articulations
(`sibelius/ui-flow/KEYPAD.md`).
**Built.** Ornaments' tremolos run one to four strokes, single and two-note, the fourth "Tremolo, four strokes
(64ths)", played in 64ths, saved and read in MusicXML. Articulations ends in Remove articulations, which takes every
articulation off the notes chosen in one step (Undo puts them back); greyed while none of them carries one.

#### Four-bar repeat (medium) (built 2026-12-09)

**Research.** Sibelius's keypad layout 5: Repeat Bar, 2 bar Repeat Bar, 4 bar Repeat Bar (`sibelius/ui-flow/KEYPAD.md`);
2- and 4-bar repeats centred on the barline between their bars (Reference p.488).
**Built.** Bars gains Four-bar repeat after Two-bar repeat (and the board draws Page break, the bar repeats and
Multi-bar rest, which the app had and it lacked). The four bars take the four before them and print as one sign with
its 4, moved after Verovio engraves onto the barline between the second and third bars; a run that crosses a line
prints the sign at the start of its first line. Saved, carried in MusicXML (`measure-repeat` 4) and the chart (`%%%%`).
A repeat no longer fails to save when a note from the bar before holds into the repeated bar: that note is cut at the
barline. Repeated bars match without their words, so a verse's bars repeat as a sign.

#### Breve and triple dot (small) (built 2026-12-09)

**Research.** Sibelius's keypad layout 2 (More notes, F8): Double whole note (breve), Double dot, Triple dot
(`sibelius/ui-flow/KEYPAD.md`); Dorico's durations run to the breve.
**Built.** Notes gains Breve before Whole note and Triple dotted after Double dotted, on the board and in the app's
note keys. A breve longer than its bar is tied across the barlines as any long value; a triple-dotted value is seven
eighths more than itself. The caret line names them ("G4 breve", "B4 triple-dotted quarter"); MusicXML carries
`breve` and three dots.

#### The section and tempo label dragged freely (built 2026-12-09)

**Research.** MuseScore drags a tempo text or a rehearsal-style section name anywhere and keeps it there; Dorico's
Engrave mode drags system text with its offset kept. Owner, 2026-12-09: "things like tempo or verse are also text
that is freely movable".
**Built.** A line's label ("Intro ♩ = 123", "Verse", a tempo change) dragged in Edit moves freely by half spaces and
stays, one Undo for the drag; Shift+drag still moves a section to another bar; a tap still opens its menu. Saved in
the song's layout (`labelShifts`, keyed by section, else bar; kept out of Use for new songs) and drawn wherever the
label prints: the Player, the editor, both prints (`LabelShiftsShown`).

#### Marks dragged freely (built 2026-12-09)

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

#### Type a tempo, a key, a time signature (built 2026-12-09)

**Research.** Dorico's popovers (`dorico/ui-flow/APP_FLOW.md`, Write mode: ⇧T tempo, ⇧K key, ⇧M meter; typed codes
such as `q=96`, `Allegro`, `Eb`, `f#`, `3/4`, `c`); Sibelius's typed tempo text. Owner, 2026-12-09: "did you port
every features from the other editors … the adding chord popup and other popups". Replaces the Decided-against row
that kept the popovers out: ⇧ with T and K are the app's trill and Equivalent chord, so the popovers take ⌥⇧.
**Built.** Bars gains Type a tempo (⌥⇧T) after the tempo marks, Key signature Type a key (⌥⇧K), Time signature Type a
time signature (⌥⇧M): each opens a field over the caret (`TypedFields.tsx`, the sheet's one field). Tempo reads
`q = 96`, `h. = 60`, `♩=80`, `96`, a tempo word alone (its range's middle) or both (`Andante q = 76`); key reads
`Eb`, `E♭`, `F#m`, `f#` (lower case is minor, as Dorico), `B flat minor`; time reads `3/4`, `C` (common), `C|`
(cut). Enter writes and closes, a code it cannot read keeps the field open; Esc closes. The parsers are
`shared/lib/music/typed.ts`.

#### The title and credits typed in place (built 2026-12-09)

**Research.** Flat's title and credits edited on the page (`FLAT_SETTINGS_TOOLS_FLOWS.md`, the tutorial "You can
click on all existing elements to edit them"); Sibelius's text typed on the score (`sibelius/score-editing/
TEXT_AND_CHORD_SYMBOLS.md`); MuseScore's double-click into a title frame. Owner, 2026-12-09: "is the text itself
editable inline and also everything should be editable directly also on the score sheet".
**Built.** On the page (laptop Page and the phone's page) the title, the subtitle and each credit's names take the
caret where they print (`InlineText`, the shared part): hover tints them, focus rings them in the selection's sky,
Enter writes, Esc puts the text back, Undo steps it back; "Words and music:" writes both names. The label before a
name stays printed. The menu's Credits page keeps every field (arranger, copyright). Panorama prints no title.

#### Right-click menus (built 2026-12-09)

**Research.** Sibelius's `ITEM_CONTEXT_MENU` and `CREATE_CONTEXT_MENU`
(`sibelius/score-editing/CONTEXT_MENUS_AND_INSPECTOR.md` §1–2: Copy, Voice, Hide or Show on a selection; Bar, Barline,
Chord Symbol, Rehearsal Mark, Text on empty paper); MuseScore's and Dorico's context menus on the score. Owner,
2026-12-09: "what about the right click menus also". Replaces the Decided-against row that kept it out for having its
acts elsewhere: a direct way at the pointer is how every notation app edits, so both stay.
**Built.** A right-click with the mouse on the score chooses what is under the pointer (unless it is already chosen)
and opens a menu there, to the right of the pointer, shifted up to fit (`ScoreMenu.tsx`, the kit's dropdown with an
anchor at the point). On a note or a mark: Cut, Copy, Paste · Semitone up, Semitone down, Octave up, Octave down,
Enharmonic spelling · Tie, Voice 2, Flip, Hide · Delete, crimson, last. On blank paper: Paste · Chord symbol, Lyrics,
Dynamic, Text, Rehearsal mark · Add bar after, Add bar at end, System break · Start repeat, End repeat. Each row
carries its keys; a choice that cannot act greys (Copy with nothing at the caret, Paste with its reason). A touch keeps
its hold-to-choose; while recording there is no menu.

#### Organ (built 2026-12-10)

New instrument holds Organ after Guitar (owner, 2026-12-09: "such exuses are not correct"; the board's list), as
Dorico's and MuseScore's organ manuals: it adds two staves named Organ, treble then bass, under one brace with
barlines through, named once (Org. on later lines), the instrument's range C2 to C7 comfortable; its minus takes the
pair away in one step, and Undo brings it back. No saved field marks the pair: any two adjacent staves of one name,
the lower in a bass clef and the upper not, print as one instrument under a brace (MEI's nested `staffGrp
symbol="brace"`), as Dorico groups a keyboard instrument's staves; a staff renamed or moved apart prints alone again.
MusicXML writes the pair as one part of two staves before the piano's; on import the last two-staff part is the
piano, so an organ before it reads back as its two named staves. It sounds as the app's one piano voice, as every
instrument does. Board: New instrument on EditorLaptop, EditorDraftLaptop, Editor, EditorDraft (already drawn).

#### Low-CPU playback (built 2026-12-10)

Playback options ends in Low-CPU playback, off (owner, 2026-12-09: "such exuses are not correct"; the spec had said
the sampler had no costly mode), as Flat's Audio options' "Low-CPU playback" (`FLAT_PLAYER_AND_PIANO.md` §1.10,
default false, kept per learner) and Sibelius's "Use convolution reverb (sounds better, uses more CPU)": on, the
convolution reverb leaves the live sound, so the Room plays dry while the switch holds; an audio export keeps the
Room. The reverb is now joined to the output only while a Room is chosen, so Off costs nothing either. Saved as
`playback.lowCpu` (home: the Player), on both sizes' Playback options. Boards: PlayerDesk, PlayerApp, Editor,
EditorDraft, EditorLaptop, EditorDraftLaptop.

#### Lines (built 2026-12-10)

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

#### Brackets (built 2026-12-10)

Articulations holds Bracket, Dashed bracket and Dotted bracket after Slur (owner, 2026-12-09: "add features from the
musescore dorico flat sibelius"; Dorico's `line-styles.json`: Solid line with inward-pointing hooks, Dashed line
(short) with inward-pointing hooks), as Dorico's Lines panel and MuseScore's Lines palette, for a phrase or a group
marked over the staff. It toggles over the chosen notes, else from the caret to the bar's end, as the octave lines
do: each note carries `bracket` (saved `bkt`, `bkt-`, `bkt.`), a run of the same style is one line, kept through ties;
MEI's `bracketSpan` (func analytical, lform solid, dashed or dotted), MusicXML's `<bracket line-end="down">` with its
`line-type`, both ways. A printed bracket (named "Line, bar 1") is chosen, dragged in both axes, its ends stretched and
deleted as an octave line is. Board: Articulations on Editor, EditorDraft, EditorLaptop, EditorDraftLaptop.

#### Triple flat and Triple sharp (built 2026-12-10)

Pitch holds Triple flat and Triple sharp after Double sharp (owner, 2026-12-09: "such exuses are not correct"; Dorico's
`accidentals.json`, its 12-ET western set), as Dorico's and MuseScore's accidentals: the chosen notes take three flats
or three sharps on their letter and sound three semitones off it. The kernel's accidental runs −3 to 3, spelled
♭𝄫 and ♯𝄪 (the caret's line says D♯𝄪4), MEI's `tf` and `ts`, MusicXML's `triple-flat` and `triple-sharp` with an
alter of ±3 both ways; interval spelling still stops at doubles, so no scale or chord is spelled with a triple. A saved
run's staff note keeps ±3. Board: Pitch on Editor, EditorDraft, EditorLaptop, EditorDraftLaptop.

#### 22ma, 22mb and Loco (built 2026-12-10)

Pitch's octave lines run 8va, 8vb, 15ma, 15mb, then Ventiduesima alta (22ma) and Ventiduesima bassa (22mb) (owner,
2026-12-09: "such exuses are not correct"; the spec had left them out as "nothing to add for a pianist"), as
Sibelius's, Dorico's and MuseScore's lines: three octaves, written 36 semitones from where they sound, Verovio's
`dis="22"`, MusicXML's `octave-shift size="22"` both ways, the tiles Bravura's `ventiduesimaAlta` and
`ventiduesimaBassaMb`. Loco joins the technique words after ord. ("Play at the written pitch again"), as Sibelius's
Technique text, read from MusicXML's words "loco". Board: Pitch on Editor, EditorDraft, EditorLaptop,
EditorDraftLaptop, which also drew 15ma and 15mb for the first time.

#### Turkish and Persian accidentals (built 2026-12-10)

Pitch, after the quarter tones, holds the Arel-Ezgi-Uzdilek accidentals of 53-EDO Turkish music, as Dorico's
53-EDO Turkish accidental system (`accidentals.json`): Koma, Bakiye, Küçük mücenneb and Büyük mücenneb, sharp then
flat, each a tile of its SMuFL sign (E440–E447) at the accidentals' size. A koma replaces the note's sharp, flat or
quarter tone on its natural letter and toggles off when pressed again; it sounds 1, 4, 5 or 8 commas of 1200/53 cents
from the natural, prints through Verovio (MEI `ks`, `bs`, `kms`, `bms` and the flats), and travels in MusicXML as its
alter in semitones with `<accidental smufl="accidentalKomaSharp">other</accidental>`, read back the same. The
17-EDO Persian Sori and Koron follow them, as Dorico's 17-EDO Persian system: a step of 1200/17 cents up or down,
MEI `sori` and `koron`, SMuFL E461 and E460. All ten are one table in the kernel (`MICROTONES`, its cents, MEI and
SMuFL), saved on the note as `mt:<kind>`.

#### Quarter tones: Stein-Zimmermann or Arrows (built 2026-12-10)

Layout › Accidentals ends in Quarter tones, Stein-Zimmermann (the default: the reversed flat, the one-stroke and
three-stroke sharps) or Arrows (Gould's: a natural, sharp or flat with an arrow up or down), as Dorico's accidental
systems for quarter tones (`accidentals.json`). The song's own, kept in its layout; Verovio draws both (MEI `nu`,
`nd`, `su`, `sd`, `fu`, `fd`); the sound is unchanged. 53-ET Turkish and 17-ET Persian are their own section above.

#### Parts (built 2026-12-10)

Export lists Parts (.pdf) after Printable PDF, as MuseScore's part export and Dorico's part layouts
(`dorico/piano-trainer-comparison`, M9: "print one singer's or one hand's part; same music"): each instrument's staves
on their own A4 pages with the song's title, credits and layout, one PDF per part (`<song> - Organ.pdf`), zipped. An
instrument is the piano's two staves, a braced pair (Organ) or a single staff; the row shows only when a song has
two or more, in the Player's and the editor's export, the song's Settings and the library's Export.

#### One scroller on the Player and the editor (built 2026-12-10)

Owner, 2026-12-10: "there are also problems with scrolling like you see here and we have two scroll bars" (the editor
on a laptop, a second scrollbar beside a bare page under the score and keys). The full-screen layout's `main` scrolled
under the band screens: the foot's reach under the home indicator (`SCORE_FOOT`) ran 8 past it everywhere and Audio 328. A screen with a band now clips its `main` (`FullScreenLayout`), so only the score, the panel and the keys scroll,
each inside itself. Checked at 1710, 1024 and 402, the editor, Audio and the Player: no page scroll, no second bar.

#### The panel as a window (built 2026-12-10)

Owner, 2026-12-10: "the pallete should be also when poppe dbe able to be doccked to the right left bottom like a normal
window on windows should behave or even maximize or proper close bottom. here examples also from jetbrains rider."
JetBrains Rider's tool windows (the owner's screenshots: View Mode › Dock Pinned, Undock, Float, Window; Move to; Hide
⇧Esc; a floating window's maximise and close) and Dorico's panels give the model.

- **Five places, one panel:** Dock left (the default, beside the rail), Dock right (after the score, its grip between
  them and dragged the other way), Dock at the bottom (360 high over the keys, the rail kept, its sections in columns
  of 340 that scroll sideways), Float (moved by its head, resized by its left and bottom edges and their corner, 280
  to 520 wide and 240 high at least) and Maximise (the whole work area beside the rail, its sections in columns of 340,
  as Dorico's wide panels). A column never splits a section.
- **The head:** Pop out (float ↔ dock left) as before; Maximise beside it while floating; then the View mode ⋮ menu: Dock
  left, Dock right, Dock at the bottom, Float, Maximise, the current one checked, then after a hairline Hide, which folds
  the panel as the rail's own button does; Fold last. The ⋮ is EllipsisVertical, apart from the app's ··· (More).
- Why: Rider's View mode menu is the one place a tool window's place is chosen, the window's own buttons only for the
  common two (float, maximise); a wide palette reads in columns, as Dorico's maximised panels, never as rows stretched
  across 1,600 pixels.
- App: `shared/ui/Rail.tsx` (`PanelMode`, `PanelWindow`, `RailPanelWindow`; the board's `asidePos` as `PANEL_PLACE`,
  its wide bodies as `PANEL_BODY`), `ResizeGrip`'s `flip` for the right dock, `EditorRail.tsx` holding the mode, place
  and height. Board: EditorLaptop, EditorDraftLaptop (States: The panel docked right, docked at the bottom, floating,
  maximised, The panel's View mode menu).

#### Tab walks the whole editor (built 2026-12-10)

Owner, 2026-12-10: "there are still a lot of things you didnt account for the tab walking and all the palete actions"
(screenshots: the ring cut round "Andante", a huge ring round the staff name "Piano", the Accompaniment fold's ring cut
by the panel's scrollbar).

- A printed text's ring is drawn round the text itself, 2 out and rounded 3, never round its 44 target (`ScoreTarget`'s
  `ring`: the staff name, the tempo word, a section's heading); a line leaves 6 above its first row for it
  (`SheetLine`'s `RING_ROOM`), so no scroller cuts it.
- Every grid of keys whose corners are clipped opens while it holds the focus (`has-focus-visible:overflow-visible`):
  the palette's key grids, the time signature tiles, `PickerGrid` and the key signature table.
- Checked: `shots.mjs`, TABS=400, phone and laptop, the editor, Layout and Audio open: 0 rings cut (was 14). The ties'
  SMALL stays by the ruling that keeps them curve-tight.

#### Build a chord as Flat's Chord panel (built 2026-12-10)

From the chord's autocomplete, "Build a chord…" puts Flat's Chord panel (`flat-score-editor` 045–061: Degree,
Quality, Degree Mod., Inversion tabs, Add) in the list's place, 288 wide: three tabs, Root · Quality · Bass, the
chosen one in ink, 600, a 2 ink underline, the others soft; Root a grid of the seven letters and ♭ ♮ ♯; Quality the
families as one line of quiet pills that scrolls sideways, then the chords on this root four to a row; Bass Root
and each chord tone. Cells are 36 (44 on touch), the bold serif at 15, an 8% ink fill when chosen, no border.
Choosing a root goes to Quality, a quality to Bass, as Flat's arrows; the chord updates in its box as it is built;
Add at the foot, the one honey act. Why the old one failed: five rows of 40-tall bordered chips with no headings, the
families wrapping beside the chords they hold.

#### Layout live (built 2026-12-10)

Owner, 2026-12-10: "why it says preview when i can edit all of this. remove the preview and make proper
implementation of the layout to be live." With Layout open the editor stays whole: the toolbar, the score's page,
editable, and the keys; each Layout choice shows on that page at once. Gone: "Preview of your score" over the page,
the toolbar and keys hidden for it, and the page thumbnail at the panel's head (a second, smaller copy of the page
beside the page itself). Why the old one failed: it called the live page a preview, so the learner thought they could
not edit it, and hid the tools they edit with.

#### Chords typed in their own box (built 2026-12-10)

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

#### Chord symbols as text boxes (built 2026-12-10)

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

#### Feathered beams (built 2026-12-10)

Sibelius's keypad (Feathered beam accel. and rit.), Dorico's and MuseScore's feathered beams. Beams' keys after the beam keys: Feathered beam, accel. and Feathered beam, rit., each a toggle on the chosen notes that clears the other (saved as `facc` and `frit`). The MEI beam carries `form="acc"` or `"rit"` and an id `feather-…`; Verovio 6.4.1 ignores `form` (tested: three groups drawn alike), so the app redraws the beam after engraving (`featherBeams`, `draw.ts`): the primary beam stays, the secondary segments go, and full-length beams fan from the primary at the slow end to their spread at the fast end, at least three beams. MusicXML writes no beams, so it carries none. Board: the two tiles after Start secondary beam.

#### Five-stroke tremolos (built 2026-12-10)

Sibelius's keypad (third layout) runs tremolos to five strokes (`sibelius/piano-trainer-comparison`, rows 109–110), as MEI's `stem.mod` and MusicXML's `<tremolo>` do. Ornaments gain Tremolo, five strokes (128ths) after four strokes, and the two-note tremolos Two-note tremolo, five strokes (128ths); saved as `trem5` and `ftrem5`, MusicXML both ways. Fixed with it: a two-note tremolo of four strokes was saved as `ftrem4` and never read back (the reader took 1 to 3), so it vanished on reopening; the reader now takes 1 to 5. The keys' strokes close up to fit five above the head. Board: the two tiles after the four-stroke ones.

#### Ossia (built 2026-12-10)

MuseScore's Add › Ossia, Dorico's Create Ossia Staff Above, Sibelius's Ossia Staff: a small staff over chosen bars of a piano staff holding another way to play them (an easier passage, a variant), printed in the editor, the Player and the PDF, never played. Verovio engraves MEI `<ossia>` (tested with 6.4.1); a measure carries its ossia voices per staff, written by a second MEI writer so its ties and ids (`o-…`) never touch the staff's own; only ties, slurs and fingering go with it, as dynamics and words are the staff's. Bars holds, after Reset positions: Ossia (the chosen bars' notes of the chosen piano staff copied over them, a note held past the bars cut at their end), Swap with ossia (the staff and its ossia trade notes, whole, so every tool edits the ossia and a second Swap puts it back) and Remove ossia. Both right-click menus hold Paste as ossia after Paste into voice 2: the copied notes become the ossia at the caret. Saved with the song as `ossia` (each hand's text, `-` for a bar where no ossia note sounds), read by the chart's bars, carried by the Performance beside its notes and left out of the schedule. MusicXML has no ossia element, so its export leaves it out. The icons draw a short staff over a long one, with arrows to swap and a cross to remove. Board: the three tiles after Reset positions; Paste as ossia in both menus, their height clamp grown by 44.

#### Reset positions (built 2026-12-10)

MuseScore's Format › Reset shapes and positions (Ctrl+R), Dorico's Reset Position over a selection. Reset position (⌘⇧P) puts the one chosen mark back; with no mark chosen it now acts on the chosen bars, and Bars holds it as Reset positions after Chord symbols from the notes: every mark dragged or nudged on the notes there (dynamics, words, hairpins, fermatas, articulations, slurs and their arches, stems' lengths), the pedal's marks, the section labels, the bar marks (rehearsal marks, segno, coda and the rest) and the moved rests go back where the app places them. One way to the act: the same shortcut and the same LocateFixed icon as the mark's Reset position. Greyed with "Choose bars with a mark you moved." Undo takes it back. Board: the tile after Chord symbols from the notes.

#### Swap staves (built 2026-12-10)

Dorico's Swap Staves (`dorico/ui-flow/COMMANDS.md`, `EventEdit.SwapStaves`), Sibelius's and MuseScore's exchange of two staves' music. Notes' key after Exchange voices trades the chosen bars' notes between the upper and the lower staff of the piano, each note keeping its voice, marks, fingering and any cross-staff mark; a note held from a chosen bar into the next goes with its onset, as a tie is one long note. Greyed with "Choose bars with notes on the piano staves." Undo takes it back. The icon draws two staves with an arrow between them each way. Board: the tile after Exchange voices.

#### Extend and Shorten to next note (built 2026-12-10)

Dorico's Extend To Next Event and Shorten To Next Event (`dorico/ui-flow/COMMANDS.md`, `EventEdit.ExtendToNextEvent`, `EventEdit.ShortenToNextEvent`). Notes' keys after the Scissors: Extend to next note lengthens each chosen note to the next note of its own voice, filling the rest between, or to the end of its last bar when nothing follows; Shorten to next note cuts a note held past the next note of its voice back to where that note starts. A tie is one long note here, so an extended note crossing a barline prints tied. Greyed with "Select notes with a gap or another note after them." Undo takes it back. The icons draw a held line meeting a barline, and one pulled back to it. Board: the two tiles after the Scissors.

#### Chord symbols from the notes (built 2026-12-10)

Dorico's Generate Chord Symbols from Selection (`dorico/ui-flow/COMMANDS.md`), MuseScore's chord symbols from a selection. Bars' key after Realize chord symbols names the chord the chosen bars' notes make, beat by beat, across both staves and both hands, through the same naming the keys use when a chord is played into the chord row (`chordOfKeys`); a symbol is written only where the chord changes, and the chosen bars' old symbols give way to the new. Greyed with "Choose bars whose notes make a chord." The icon is Realize's notes with an arrow rising to the chord row. Undo takes it back. Board: the tile after Realize.

#### Paste into voice 1 and 2 (built 2026-12-10)

Dorico's Edit › Paste Into Voice (`Edit.PasteIntoVoice`). Both right-click menus hold Paste into voice 1 and Paste into voice 2 after Paste double duration: the copied notes go into that voice of the piano staff at the caret, only that voice's notes in their span are replaced, and the other voice is left as it was, so a copied tune becomes a held line under another. Greyed off a piano staff or with nothing copied. Board: the two rows after Paste double duration on both menus, the menus' height clamp grown by their 88.

#### Scissors (built 2026-12-10)

Dorico's Scissors (U) and Scissor With Multiple Splits (⌥U), `dorico/ui-flow/COMMANDS.md` `NoteInput.Scissor`. Dorico cuts at its grid caret; the app's caret stops at onsets, so its Scissors cut by the chosen value instead: Scissors (⇧U) cuts each chosen note once after the chosen value, Scissors, into the chosen value (⌥U) cuts it into that value throughout. The pieces are separate notes, sounded again, as Dorico's; the first keeps the note's marks, words and finger, the rest keep only what belongs to the pitch and the head (quarter tones, microtones, the natural signs, notehead, cue size, slashes, stem). Greyed with "Select notes longer than the chosen value." Cut already wears Lucide's scissors, so the keys draw a held line cut once, or into equal parts. Notes after Force duration; listed in Shortcuts. Board: the two tiles after Force duration and a Scissors row in the shortcuts card.

#### Bar number (built 2026-12-10)

Sibelius's Text › Bar number change, Dorico's bar number change, MuseScore's Measure properties › Add to measure number. Bars' key after Not counted shows the chosen bar's printed number with ▾; its popover's stepper (1 to 999) sets the number that bar prints, and the bars after it count on from there until the next change or movement. Set back to the number the bar would have, the change goes. A changed bar prints its number over the staff even mid-line, as the two editors show a change; the caret's "Bar n", the spoken bars and the Player count the same way. Saved as `No<n>` in the chart. Board: the tile after Not counted.

#### Auto beam (built 2026-12-10)

MuseScore's Beam properties palette opens on Auto, and its Format › Reset beams; Dorico's Reset Beaming. Pitch's beam keys open with Auto beam: the chosen notes lose every beam set by hand (Join beams, No beam, Start beam, Start secondary beam, a stem-to-stem drag) and beam by the meter's groups again. Greyed with "Select notes with beams set by hand first." when none is set. Board: the tile before Join beams, two quavers under a dashed beam.

#### Nashville number (built 2026-12-10)

MuseScore's Add › Text › Nashville number. Text's key after Roman numeral writes the chord symbol over the chosen note as its degree in the key, under the staff as the Roman numeral prints: the degree's digit with ♭ or ♯ when it leaves the key, the chord symbol's own suffix, and a slash chord's bass as its degree (G/B in G is 1/3, Em7 is 6m7). Pressed again it goes. Moved, hidden and deleted as every mark; saved as `nn:`; MusicXML words under the staff both ways, read back only when the words parse as a degree and a chord suffix. Board: the tile after Roman numeral.

#### Remove system breaks (built 2026-12-10)

MuseScore's Tools › Add/remove system breaks › Remove current system breaks. Bars' key after System break takes every system break out of the chosen bars, or out of the whole song when nothing is chosen, as MuseScore applies it to the selection or the score; a section's own new line stays, being the section's. Greyed with "No system breaks here." when there are none. MuseScore's "Break every n bars" is Layout › Bars per system; its "Lock layout" needs the engraved lines, which the draft does not hold, so it is drawn by pressing System break where a line should start. Board: the tile after System break, the return arrow struck through.

#### Suppress courtesy accidental (built 2026-12-10)

Sibelius's Suppress cautionary accidental (keypad . on its Accidentals layout, `sibelius/score-editing/NOTE_ANATOMY_EDITING.md` §7, Ref p.473). Pitch's toggle after Remove accidentals marks the chosen notes so the automatic courtesy accidental that Layout › Accidentals › Courtesy accidentals (Show) would print on them is left off; the note still counts as stated, so the next note of its letter and octave in the bar prints none either. It and Courtesy accidental (the bracketed one) exclude each other: one turns the other off. Saved as the note's `unc` mark. Board: the tile after Remove accidentals, the bracketed sharp struck through.

#### Remove accidentals (built 2026-12-10)

Sibelius's keypad 0 on its Accidentals layout ("Remove all on the selected notes", `sibelius/score-editing/NOTE_ANATOMY_EDITING.md` §7, Ref p.472). Pitch's key after Courtesy accidental takes each chosen note back to its letter in the key at that bar, so no accidental prints: sharps, flats, naturals against the key, quarter tones, microtones, the older ♮♯ ♮♭ and the courtesy brackets all go; a note that would leave the piano stays. Greyed with "Select notes with accidentals first." when nothing chosen carries one. Board: the tile after Courtesy accidental, a sharp struck through.

#### Remove selected range (built 2026-12-10)

MuseScore's Remove selected range (Ctrl+Del): ⌘Delete, and the note's right-click menu before Delete, take the chosen
span's time out of the score on every staff, with its chords, pedal and marks: the bar shortens (bar 2 of
`cum-va-fi` becomes 7/8 when its first eighth goes, its time signature printed and 4/4 back after), a bar wholly inside
the span goes, and the music after closes up. With no range chosen, the span is the chosen note's or chord's length.
One Undo. ⌘⌫ stays Delete bars. `bars.ts` (`removeTime`), `remove-time.ts` (`timeSpan`, `canRemoveTime`), action
`removeTime`, tool `removeTime`.

#### The board's palette level with the app (2026-12-10)

A key-by-key comparison of the app's palette (its keys' names, section by section, at 1710) against the Editor boards'
tiles found the boards drawing a sample: Note lacked Tuplets and Acciaccatura; Pitch the diatonic, semitone and
octave steps; Ornaments the arpeggios, Lower mordent and Inverted turn; Dynamics sf, sffz, fz, rf, rfz, fp, sfp, sfpp,
pf and the three pedal marks (one "Pedal" before); Tempo the eleven tempo changes (rit. to rubato); Barlines and
repeats Repeat ×N, the 2nd to 4th endings, To Coda, Fine and the six D.C. and D.S. jumps; Text the 28 technique
words (dolce to loco). Each is drawn now in the app's order; Double, Final and Single barline moved from Bars to
Barlines and repeats, where the app keeps them; "Straight" reads Straight eighths and "Tempo" Tempo change, the
app's names. The Clef, Key and Time tables stay a sample on the board (the full tables are the app's, ruled "bare
tables").

#### Five caesuras (built 2026-12-10)

Dorico's Holds and Pauses: Articulations hold Caesura, Thick caesura, Short caesura, Curved caesura and Single-stroke
caesura after the Breath mark, one at a time on a note (rivals, as the fermatas); each shortens its note by half in
playback. MEI `<caesura glyph.name="caesuraThick">` and the others (Verovio draws each SMuFL glyph); MusicXML 4's
`<caesura>thick</caesura>`, `short`, `curved`, `single` both ways; chart words `caes`, `caes!`, `caes,`, `caes(`,
`caes/`. The board's Articulations brought level with the app's: Portato after Tenuto, Breath mark and the caesuras
after Fall. Breath-mark shapes wait: Verovio ignores a breath's glyph name (tested: tick and comma both print E4CE).
`marks.ts` (`CAESURAS`, `caesuraOf`), `mei.ts`, `musicxml`, `MarkKeys`' `CAESURA_KEYS`.

#### Paste half duration, Paste double duration, Swap with clipboard (built 2026-12-10)

MuseScore's Edit menu: the right-click menu holds Paste half duration and Paste double duration after Paste (on a
note and on blank paper), and Swap with clipboard on a note: the copied notes pasted at half or twice their values,
or put in place of the chosen notes while those go to the clipboard. No keys: MuseScore's ⌃⇧W is the browser's Close
window. Half grey when a value would fall under the 64th; all grey where Paste is. `clip-edits.ts` (`scaled`,
`canPasteScaled`, `canSwapClip`), `ClipEdit` `pasteHalf`, `pasteDouble`, `swap`, `ScoreMenu`.

#### Natural sharp and Natural flat (built 2026-12-10)

MuseScore's accidentals palette and Sibelius's keypad (Natural sharp, Natural flat): Pitch's keys after Triple sharp
spell the chosen notes sharp or flat and print the older ♮♯ or ♮♭ before them, as a copyist cancelled a double
accidental; pressed while every chosen note carries it, pressed again back to the key. Any other accidental, quarter
tone or microtone replaces it. MEI `accid="ns"`/`"nf"`, MusicXML `natural-sharp`/`natural-flat` both ways, chart word
`nat`. `notes.ts` (`toggleNaturalSign`, `carriesNaturalSign`), action `naturalSign`, `NoteKeys`' `NaturalSignKeys`.

#### Replay in the editor (built 2026-12-10)

Sibelius's Replay (⌥Space, Ref p.595): the editor plays again from where Play last started, the caret put back there,
whether it is playing or stopped, as the Player's ⌥Space already does; before anything has played it is Play. Listed
in Shortcuts under Play. `use-score-editor.ts` (`replay`, `startedAt`), `use-editor-shortcut-list.ts`.

#### Force duration (built 2026-12-10)

Dorico's Force duration (O in note input): Notes' toggle after Laissez vibrer tie writes the chosen notes' values as
they are, one value each where one fits, instead of splitting them at the beats and the bar's middle (a dotted half
from the second eighth stays one dotted half, not three tied pieces). Pressed while every chosen note is forced; chart
word `forced`; MusicXML and the print follow what is written. `rhythm.ts` (`spellSpan`'s `forced`), `notate.ts`,
`NOTE_FLAGS`, `NoteKeys`' `FlagKey`.

#### Exchange voices (built 2026-12-10)

MuseScore's Exchange voice 1-2 and Dorico's Swap Voice Contents: Notes' key after Voice 2 turns the chosen bars'
voice 1 on the piano staff at the caret into voice 2 and voice 2 into voice 1, so the held note under a moving tune
can lead; stems and rests follow the voices. Greyed, "Choose bars with a voice 2 on a piano staff.", while those bars
hold no second voice. `voices.ts` (`exchangeVoices`, `canExchangeVoices`), action `exchangeVoices`, `NoteKeys`.

#### Realize chord symbols (built 2026-12-10)

MuseScore's Tools › Realize chord symbols: Bars' key after Fill with slashes writes each chord symbol of the chosen
bars as a close, root-position chord on the staff at the caret, held until the next symbol; a slash chord's bass
stands under it. The chord sits just above the staff's lowest line (C4 E4 G4 on a treble staff, C3 E3 G3 on a bass
staff); the staff's voice-1 notes in those bars give way, voice 2 stays; one Undo. Greyed, "Choose bars with chord
symbols, on a staff.", while the chosen bars hold no symbol or the chord row is chosen. `realize.ts`
(`realizeChords`, `canRealizeChords`), action `realize`, `BarKeys`.

#### Chord targets grow both ways (built 2026-12-10)

A chord symbol's target grew only rightward from the symbol, so one crowded on its right stayed narrow though its left
was free: "G/B, bar 4" was 18 wide on a phone on its side (`shots.mjs`). Each target is now centred on its symbol, at
least the touch target wide, inside the half-gaps to the symbols beside it, so none overlaps; a symbol a beat from both
neighbours at the smallest zoom still takes only the room between them.

#### Boxed text (built 2026-12-10)

Text gains Boxed text after Text, as Sibelius's Boxed text style and MuseScore's text frame: a toggle, pressed while
the chosen note's text is framed, greyed with its reason when the note has no text. The frame is the `textBox` mark
(the chart word `boxed`), drawn by Verovio's boxed `rend`, written to MusicXML as `enclosure="rectangle"` and read back;
it moves, copies and deletes with its text, and typing the text empty removes both.

#### The score pans to a Tab's focus (built 2026-12-10)

The page canvas pans itself (no native scroll), so the app-wide focus reveal could not reach a printed target under
the keys: Tab left the second line's Piano staves 148 under the canvas's edge, its ring cut (`shots.mjs`, laptop). The
canvas now moves its own view to any control that takes the keyboard's focus inside it, the ring's 5 included
(`RING_REACH`, one value with the app-wide reveal).

#### Bar length (built 2026-12-10)

Bars gains Bar length after Join bars, as MuseScore's Measure properties › Actual duration: a key showing the chosen
bar's length (4/4, pressed when it differs from the time signature) opens a popover with one stepper, 1 to 32 units of
the time signature's beat note; every chosen bar takes the length, notes past a shortened bar's end are cut, a
lengthened bar gains rests. A pickup stays a pickup while shorter than a full bar.

#### Delete empty bars at end (built 2026-12-10)

Bars gains Delete empty bars at end after Join bars, as MuseScore's Tools › Remove empty trailing measures: the bars at
the song's end with no note, held note or chord on any staff are deleted, one bar always kept; greyed with its reason
while the song ends on a bar with music; Undo takes it back. Bars now reads as the board: Add bar before, Add bar after,
Delete bars, Split bar, Join bars, Delete empty bars at end, System break, Page break, New movement, Not counted, New
section, then the bar repeats.

#### Rhythmic slashes (built 2026-12-10)

Pitch and representation gains Rhythmic slashes after Notehead, as MuseScore's Tools › Toggle rhythmic slash notation:
the chosen notes print as slashes on the middle line with their stems, beams and flags, so a rhythm reads without
pitches; pressed again, they are notes again. The `slash` mark has two kinds, `beat` (Fill with slashes, stemless; the
chart word `slash`) and `rhythm` (the chart word `rslash`); both are silent and left out of MIDI, and MusicXML writes
each as a slash notehead, the beat kind with no stem. A slash takes the place of a chosen notehead.

#### Fill with slashes (built 2026-12-10)

Bars gains Fill with slashes after Multi-bar rest, as MuseScore's Tools › Fill with slashes and Dorico's slash
regions: each chosen bar with no notes on the staff takes one slash per beat (a dotted quarter in 6/8, the last one
shortened in an odd bar), on the staff's middle line, stemless, in the key so no accidental prints. A slash is the
`slash` mark (the chart word `slash`): drawn with a slash head and no stem, silent in the Player and Wait mode, left out of
MIDI, and written to MusicXML as a slash notehead with no stem, read back the same. The key is greyed with its reason while no chosen bar is empty; it sits in Bars because the Note category greys
while no note is chosen, and an empty bar has none.

#### Lyrics (.txt) export (built 2026-12-10)

Export gains Lyrics (.txt) after MIDI, on a song with words, as Sibelius's Export Lyrics and MuseScore's Copy lyrics:
the title, then each verse's words as plain text, a paragraph per section of the score, a repeated bar's words written
once. A section's break waits for a sentence's end and a capital, so a pickup's words stay with their phrase; elision
ties print as spaces. The toast says "Exported as text". In the editor's Export and the Player's, the same list.

#### Unroll repeats (built 2026-12-10)

Barlines and repeats gains Unroll repeats after Play on pass, as MuseScore's Tools › Unroll repeats: the score is written
out in the order it plays (repeats, 1st and 2nd endings, D.C., D.S., To Coda and Fine, from the same play order the
Player follows), and the repeat signs, endings and jumps go. A bar played again keeps its notes, chords and pedal; a
note with several verses takes the verse of its pass; a section's heading starts again with its copy, so a repeated
verse reads Verse 1, Verse 2. A rehearsal mark, page break or movement stays on its first pass only; the final
barline moves to the new last bar. The key is greyed with its reason while the song has no repeats; Undo takes it back.

#### Figured bass (built 2026-12-10)

Text gains Figured bass (⇧G) after Text, as MuseScore's Add › Text › Figured bass (Ctrl+G). The figures are typed in
one field over the chosen note, a space or a slash between figures ("6 4#", "7/5"), and print stacked under the lowest
staff at that note's place, `#`, `b` and `n` drawn as ♯, ♭ and ♮; the chart writes `fb:` on the note. The printed
figures are a mark: chosen, moved, deleted and opened again where they print, as every text.

#### Not counted (built 2026-12-10)

Bars gains Not counted after New movement, as MuseScore's Measure properties › Exclude from measure count and
Dorico's bar number changes: the chosen bar keeps the number before it and the bars after count on without it, on
the page (Verovio's `n`, the line's first number), in every printed thing's name and in the caret's "bar n"; a
not-counted bar that opens a line prints no number. One function numbers every bar (`printedBarNumber`: from the
last movement, a pickup and the not-counted bars left out), the movements' restart included. Chosen again it counts
again. Saved as `Uncounted` among the bar's words. Board: the Bars palette's `uncount` tile.

#### Text after the music (built 2026-12-10)

Credits gains Text after the music after Licence text, four rows, up to 2,000 characters, kept line by line, as
MuseScore's text frame after the last system and a hymnal's further verses printed as text under the music. It is
the song's header's `endText`, saved with the credits (`withEndText`, `savedHeader`), and prints under the last line
in the page's text style at 22 px rows from the music's left margin: on the editor's pages (a page item of its own,
its height counted by `endTextHeight`, so it turns to a new page when the last has no room), on the phone's page, and
in the Player's pages, phone page and lines view. A built-in song's edit is a content draft, so the Player shows
the text once the draft is published. Board: the Credits dialog's field.

#### Split bar and Join bars (built 2026-12-10)

Bars gains Split bar and Join bars after Delete bars, as MuseScore's Tools › Measures (Split measure before
selected note, Join selected measures) and Sibelius's irregular bars. Join merges the chosen bars into one whose
length is their sum (an irregular bar, its time signature printed as its length: two 4/4 bars join as 8/4), the
chord symbols kept where they were, the first bar's start marks and the last bar's end marks (barline, repeat
times, D.C. and D.S., Fine, To Coda); it joins only within one section. Split cuts the bar at the caret: the head
keeps its start marks, the tail takes the end marks, its ending and clefs, and the chord sounding at the cut is
written again at the tail's start, as the accompaniment plays a bar from its own first chord. Notes are not moved:
they sit on the song's ticks, and a note across the new barline is drawn tied over it. A short first bar reads as
a pickup, as before. Board: the Bars palette's `splitbar` and `joinbar` tiles.

#### Chord symbols by playing move on (built 2026-12-10)

With the caret in the chord symbols, keys struck together (within 100 ms, from a MIDI keyboard or the keys on
screen) name a chord at the caret, and the caret then steps on by the chosen value, as Sibelius's chord-symbol
input by playing (Ref p.543; `PIANO_TRAINER_VS_SIBELIUS.md` §2.6: "the caret advances"), so a song's chords are
played in one after another. A key joining the same stroke renames that chord where it was struck, not at the
moved caret (`keys-played.ts`). Nothing drawn changes; the board's chord row is as before.

#### Search runs every shortcut (built 2026-12-10)

Search at the rail's foot (/, ⌘K) lists, after its Suggested acts, every shortcut the screen holds under Shortcuts
(the keyboard glyph, its keys at the end), and Enter or a click runs it, as Dorico's Jump bar (J) runs any command
by name (`dorico/piano-trainer-comparison`, M6). The rows are the screen's registered shortcuts (`useRunnableShortcuts`,
the screen, view and app groups, never the piano's letters) and the editor's own key table, each row that is one
tool running that tool (`actions.runTool`, the one `perform` the keys use) and Play from here, or stop the
transport. Typing filters both groups; the list scrolls inside the card, the chosen row kept in view. A row a key
range only names (1–7, ←→) is not listed. On the Player the same Search lists the Player's shortcuts. Board: the
search card's Shortcuts group.

#### Movements (built 2026-12-10)

Bars gains New movement after Page break, as Dorico's flows (Setup › Add Flow, ⇧F; `dorico/piano-trainer-comparison`,
M10: a method book's page of several exercises, a suite's movements). It marks the bar it is chosen on (never the
song's first) and, turned on, ends the bar before with a final barline and starts a new line there; chosen again it
takes the mark off and leaves the barline. A movement counts its bars from 1, as Dorico numbers each flow: the
printed numbers (Verovio's `n`, the line's first number), the caret's "bar n" and every printed thing's name
("Tie, bar 1", the line's `numbers`) restart, and its first line prints
no number, the staves' full names and the time signature again, as the song's first line does. Playback leaves the Gap after final barlines between movements.
The mark is saved as `Mvt` among the bar's words. A movement's title is its section's heading, set by New section.
Board: the Bars palette's `mvt` tile.

#### 2-up and Booklet (built 2026-12-10)

Export gains 2-up (.pdf) and Booklet (.pdf) after Parts, as Dorico's Print mode page arrangements (Normal, 2-up,
Booklet; `dorico/piano-trainer-comparison`, M16): a browser's print dialog has no booklet, and Safari no pages per
sheet. Both turn the song's paper on its side and set two of its 300 dpi pages on each sheet, each scaled to half
the sheet and centred. 2-up runs the pages in order; Booklet pads the pages to a multiple of four with blank pages
and orders them so the sheets, printed on both sides and folded, read in order (the first sheet's front holds the
last page and page 1, its back pages 2 and the second last). Files: `Title - 2-up.pdf`, `Title - booklet.pdf`;
toasts "Making the PDF…", then "Exported as 2-up" or "Exported as a booklet". Board: the one export list.

#### Test sound (built 2026-12-10)

Each staff's card in Audio › Volume gains a Play button before S, "Test sound of Upper staff", as Sibelius's Mixer
Test sound (Ref p.614; `PIANO_TRAINER_VS_SIBELIUS.md` §3): it plays C, E, G and C an octave up from that staff's
register (middle C, or the C below for the lower staff) at the staff's level, the master and its pan, so a level or
a pan is heard at once without playing the song. A recording's card has none: it is already a sound to hear.

#### Scrub (built 2026-12-10)

Sibelius's Scrub (Play › Transport, `[` and `]`, its step play; `SHORTCUTS.md` 488–489) steps the playback line and
sounds what is under it. The Player's ← and → already do this, stepping a beat and sounding it. In the editor, where
the arrows move the caret in silence and `[` `]` write repeat barlines, ⇧] and ⇧[ step the caret to the next or
previous beat of any staff and sound every staff there, as the Player's step does (`beatGroupSounds`); held, they
repeat. They rest while the song plays. Keyboard shortcuts lists them after Play.

#### Gap after final barlines (built 2026-12-10)

Playback options gains Gap after final barlines after Repeats after D.C. and D.S., a stepper of seconds (0 to 10 by
0.5, 2 s at first), as Sibelius's Performance option (Ref p.644; `PLAYBACK.md` §8): play pauses that long before the
bar after each final barline that is not the song's last, the playhead waiting with it, and no note is lengthened by
the pause (a note's end is read before the gap, its start after). Sibelius's "Also play gaps after section ends"
waits for sections of their own: a song's movements (Dorico's flows, in the plan) each end in a final barline, so
the gap already falls between them. One app-wide preference (`playback.finalGap`), in the Player and the editor.

#### All notes off (built 2026-12-10)

Playback options ends in All notes off, with ⇧O beside it on a laptop, as Sibelius's All Notes Off (Play ›
Transport, ⇧O; `PIANO_TRAINER_VS_SIBELIUS.md` §3: "kills hanging notes"): it stops play, lifts every key still held
(a stuck MIDI note, the typing piano) and every pedal down, and says "All notes off" in a toast. The Player and the
editor share it through the band (`features/all-notes-off`); ⇧O works anywhere on either screen, the typing piano
ignoring Shift.

#### Live tempo's options (built 2026-12-10)

A second card under Play live tempo holds Sibelius's Live Tempo Options (`sibelius/playback-and-midi/PLAYBACK.md`
§6.2), saved with the song's live tempo and kept by Clear: Count-in (on: a bar of taps, each a click, the first
accented, sets the starting tempo, and the music sounds from the next tap; the toast says "Tap a bar in, then each
beat"), Beat multiples (on: a tap well under three quarters of the beat is a subdivision, by 2 in simple time and 3
in compound, one over 1.6 beats is two beats), and Sensitivity, Smooth to Follow in tens (50: each tap moves the
tempo half the way to what it measured; Smooth is a tenth of the way, Follow all of it). Tap points, after Count-in, says
how much music each tap sounds, Beat · Half bar · Bar (Sibelius's Frequency of tap points, §6.3: every beat, every
half-bar, the start of every bar); playback waits at each point for the next tap, as Sibelius's tap points do, and
the count-in is a bar of points, two at least. Record and Clear follow the card, so the options are set before the
take.

#### Live tempo's graph (built 2026-12-10)

Once a live tempo is kept, its card shows it under Play live tempo, as Sibelius's Live Tempo Display (Play › Live
Tempo › Display; `sibelius/playback-and-midi/PLAYBACK.md` §6.1): a line of the tempo each tapped beat took, over the
written tempo as a dashed line, the bars as hairlines, the written tempo and the reach either side on the value axis
(a multiple of 4 beyond the furthest beat), the first, middle and last bar numbered. It sits in the Audio panel, not
over the top staff, because Page and Panorama both show it there and the panel is where the tempo is recorded.
Sibelius's Calibrate is not built: the owner's ruling deleted Calibrate timing from the MIDI settings (2026-11-26),
and the tempo is read from the gaps between taps, which a steady delay leaves unchanged. Tap points stay in the plan.

#### Live tempo (built 2026-12-10)

Audio holds Live tempo after Tuning, as Sibelius's Play › Live Tempo (`sibelius/playback-and-midi/PLAYBACK.md` §6):
Play live tempo (a switch, grey until a tempo is kept), then Record and Clear. Record turns into Stop; Space taps
each beat from the song's start and the beat sounds at once at the tempo of the last two taps, so the music follows
the hand as Sibelius's orchestra does; Esc or Stop keeps it ("Live tempo kept · bars 1–8", Undo). The taps become a
tempo per beat, held after the last tap to the end (Sibelius keeps the last tempo), kept with the song
(`pt-pieces`' `liveTempo`, by song, read when present, so no saved song is set aside), and played in the Player and
the editor while the switch is on, over the tempo marks and rubato (Sibelius: the performance wins). Clear goes at
once with Undo. Not built from Sibelius's: Calibrate, Tap Points and the Display graph.

#### Shape notes (built 2026-12-10)

View › On the page holds Shape notes after Note colours, off, as Flat's view option (`FLAT_SETTINGS_TOOLS_FLOWS.md`,
view options), Sibelius's Apply Shape Notes and Dorico's Aikin 7-shape noteheads. Each notehead takes Aikin's shape
for its degree in the key signature's major (minor keys read from their relative major, la-based): do a triangle,
re a dome, mi a diamond, fa a right triangle, sol the oval, la a square, ti a cone; open on half and whole notes.
Verovio draws only the diamond and the square (`head.shape`) and no SMuFL shape glyph, so the app draws each head
over its oval (`svg-shapes.ts`), in the Player, the editor and both prints; Note names win over it, Note colours
paint it. App-wide, as Note colours (`scoreView.shapeNotes`, the root's `data-shape-notes`).

#### Pan per part (built 2026-12-10)

Audio › Volume gives each staff's card a Pan row under its level (owner, 2026-12-09: "add features from the musescore
dorico flat sibelius"), as MuseScore's Mixer, Dorico's Mixer and Sibelius's Mixer pan each instrument: "Pan" in 13
soft, a range from L 100 to R 100 in steps of 10, its value (C, L 30, R 30) in a 40-wide tabular label at the end, as
the board's `_APAN` (`kit.py`). The setting is the song-wide `sound.pans` (a staff to −100…100, Settings' sound,
home: the Player), the Recording's card has none. Playing, each note goes through a StereoPannerNode for its staff's
pan (`pannerOf` in `web-audio.ts`, one per value per context, before the output); Flat's own player pans with the
same node (`FLAT_PLAYER_AND_PIANO.md`, the legacy engine's `StereoPanner`). The audio export is left centred.
Boards: AUDPANEL on EditorLaptop, EditorDraftLaptop, Editor, EditorDraft, PlayerDesk, PlayerApp.

#### Printable PDF (built 2026-12-10)

Export opens on Printable PDF (.pdf) (owner, 2026-12-09: "improve the export or print"), as Flat's Export › PDF, first
in its menu, Dorico's Print mode › Graphics › PDF and MuseScore's PDF export, in the Player's name menu, its Export
sheet, the editor's and the library's export: one file, `Title.pdf`, a page for each page of the song's layout at its
size and orientation, drawn as the Image export draws it (300 dpi, so the fonts, the credits and the hidden marks are
exactly the sheet's) and written by `shared/lib/pdf.ts` (each page a JPEG in a PDF 1.4, no package). Toasts: "Making
the PDF…", "Exported as a PDF", "Couldn’t make the PDF. Try again." with Try again. A page range and copies are the
print dialog's (Print sends the same pages to the browser's); the staves printed are those in sight (Instruments),
the paper Layout's Page size and Orientation, so neither Print nor Export repeats them. Board: the one export list
(`EXPORT_LIST` in the kit) on PlayerApp, PlayerDesk, Editor, EditorDraft, EditorLaptop, EditorDraftLaptop.

#### Image export (.png) (built 2026-12-09)

Export gains Image (.png) after Graphics (.svg), in the Player's name menu, its Export sheet, the editor's and the
library's export of chosen songs, as Dorico's Graphics export in PNG and MuseScore's PNG export. Each page is the
Graphics export's SVG drawn on white at 300 dpi (an A4 page is 2480 × 3508); one page downloads as `Title.png`,
several as `Title.zip` of `Title-n.png`. Toasts: "Making the image…", then "Exported as an image", or "Couldn’t make
the image. Try again." with Try again. One export, `exportGraphics(music, names, format)`, makes both. Board: PlayerApp,
PlayerDesk, Editor, EditorDraft, EditorLaptop, EditorDraftLaptop · v1065.

#### Note names: C D E · Do Re Mi · C D H (built 2026-12-09)

Settings › General › Notes gains Note names after Middle C, three choices: C D E (letters, the default), Do Re Mi
(fixed-do syllables: Do Re Mi Fa Sol La Si; in Russian До Ре Ми Фа Соль Ля Си) and C D H (German: B is H, B♭ is B), as
Flat's Piano Key Naming (`flat/FLAT_PLAYER_AND_PIANO.md`, Key labels: english, solfege, german) and Sibelius's Add Note
Names with its en, ru and German variants (`sibelius/plugins/PLUGINS.md`, takeaway 2). It spells the keys' names (the
C labels, every key's name for a screen reader) and the named noteheads (View › Note names), app-wide, through one
speller (`noteSpeller` in `shared/lib/music`, given by the `NoteNames` provider). Chord symbols stay in letters, as every
reference prints them. The editor's sheet now draws Note names too: the switch reached only the Player before. A
three-letter name (Sol, Соль) is set smaller to keep in its head. Board: Settings, SettingsLaptop · v1064.

#### Note colours (built 2026-12-09)

View › Sheet options gains Note colours (off) after Note names, as Flat's Note heads › Color › Boomwhackers
(`flat/FLAT_SETTINGS_TOOLS_FLOWS.md`, Note heads) and Sibelius's Boomwhacker Note Colors and Color Pitches
(`sibelius/plugins/PLUGINS.md`, p.383; its takeaway 3, "map to per-note colour in Verovio"). On, every notehead takes
its Boomwhackers colour by pitch, edged in ink so yellow reads on the paper: C red, C♯ red-orange, D orange, D♯ amber,
E yellow, F light green, F♯ green, G dark green, G♯ teal, A purple, A♯ violet, B pink (the sharps from bimbadi's chart,
bimbadi.com/en/color-chart). A note being played or chosen keeps its hand's or the selection's colour. A named head
(Note names) is coloured too. One setting for the Player and the editor (`scoreView.noteColours`, the Player's home);
each drawn note carries its pitch class (`data-pc`) and `score.css` colours it while the root holds
`data-note-colours`. Board: Editor, EditorDraft, EditorLaptop, EditorDraftLaptop · v1063.

#### Graphics export (built 2026-12-09)

Export ends in Graphics (.svg) after Audio (owner, 2026-12-09: "add features from the musescore dorico flat
sibelius"), as Dorico's Graphics export, MuseScore's SVG and Flat's image export, in the Player's, the editor's and the
library's Export: each page of the song's layout as an SVG sized in millimetres (one page an `.svg`, several a `.zip`
of `Title-1.svg`, `Title-2.svg`…), "Making the graphics…" while it engraves, "Exported as graphics" after, Try again on
a failure. The pages are the Layout preview's own (`pageGraphics` beside `drawPage`, one finishing pass): the title,
the credits (Words at the left margin, Music and the arranger at the right, as the sheet sets them), the hidden marks
left out, no Verovio mark at any page's foot (the Print's pages lost it too). The zip writer is `shared/lib/zip.ts`,
shared with `.mxl`; a file's name trims the dashes an unsafe character leaves at its ends.

#### Accidentals in Layout (built 2026-12-09)

Layout holds Accidentals after Tuplets (owner, 2026-12-09: "add features from the musescore dorico flat sibelius"), as
Dorico's Notation Options › Accidentals: Rule (Common practice · Every note, default Common practice: an accidental
lasts to the bar's end in its octave) and Courtesy accidentals (Show · Hide, default Show, as Dorico's cautionaries: a
note in the next bar, or in another octave of the same bar, after an altered one carries its accidental in
parentheses, once, the bracket as the editor's Courtesy accidental key). Every note gives each note its accidental but
a tied continuation, as Dorico's modernist rule. The song's layout holds `accidentals` and `courtesy`; the notation
style (`NotationStyleShown`) respells the score (`respelledAccidentals`) before MEI and MusicXML are written, so the
editor, the Player, Print and an export agree.

#### Play on pass (built 2026-12-09)

Barlines and repeats ends in Play on pass ▾ (owner, 2026-12-09: "add features from the musescore dorico flat
sibelius"), as Sibelius's Inspector › Playback › Play on pass and Dorico's Play on pass: a popover of passes 1 to 8 for
the chosen notes, each pressed while they sound on that pass; the ▾ key is pressed while any chosen note leaves a pass
out, and the last pass cannot be taken away. The notes keep `passes` in their marks (the saved word `pass:1+3`, absent
when every pass plays), MusicXML's `time-only`. The arrangement counts each written bar's passes as the repeats unfold
and leaves a note out where it does not play; with Play repeats off every bar is its first pass. The score prints the
note as written.

#### Tuplets in Layout (built 2026-12-09)

Layout holds Tuplets after Beam groups (owner, 2026-12-09: "add features from the musescore dorico flat sibelius"), as
Dorico's Engraving Options › Tuplets and Sibelius's tuplet number and bracket styles: Number (3 · 3:2 · None, default 3)
and Bracket (Auto · Always · Never, default Auto). Auto leaves a bracket where the notes are not beamed together, as
engravers do. The choice is the song's layout (`tupletNumber`, `tupletBracket`) and reaches every engraving through one
notation style (`NotationStyleShown`, with Beam groups): the editor, the Player, Print and the Layout preview. MEI
writes it as `num.format`, `num.visible` and `bracket.visible`; MusicXML as the tuplet's `show-number` and `bracket`.

#### Move up, Move down and Reset position (built 2026-12-09)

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

#### Beam groups (small) (built 2026-12-09)

**Research.** Dorico's Notation Options › Beam Grouping sets, per meter, whether eighth notes beam across the half bar
or by the beat; Sibelius's Notations › Beam and Rest Groups does the same per time signature
(`dorico/piano-trainer-comparison/PIANO_TRAINER_VS_DORICO.md` R3 and M8: "beam grouping per meter … method-book styles
vary"). The app beamed by the meter alone: half bars in 4/4, the whole bar in 3/4, dotted quarters in 6/8.

**Built.** Layout holds Beam groups after Bars (Standard · Each beat, default Standard), the song's own like its chord
symbols and text styles (`beams` in the layout). Each beat beams eighths beat by beat in simple meters (a dotted
quarter in compound ones, as Standard already does); the Player, the editor, the Layout preview, every print and the
MusicXML export follow it, and Join beams and Regroup rhythms in the editor reckon by it.

#### Hide (built 2026-12-09)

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

#### Balance voices (small) (built 2026-12-09)

**Research.** Dorico's Playback Options › Note expression › Automatically balance voices of polyphonic instruments, on
by default: the melody's outer notes 0.2 of a dynamic louder, the bass's 0.5 softer, inner notes 0.6 to 0.85 softer, so
the tune sings over the accompaniment (`dorico/piano-trainer-comparison/PLAYER_AND_PIANO_SETTINGS.md` §1.1, rated high
in §3: "hearing the melody stand out is a core teaching aid").

**Built.** Playback options holds Balance voices (on) after Rubato, in the Player and the editor on both sizes
(`playback.balance`, Settings 77, home Player). At each onset the upper staff's top note sounds 12% louder and its
other notes 18% softer; the lower staff's bottom note 8% softer and its other notes 22% softer (`voiceBalance` in
`shared/lib/schedule/feel.ts`). A Melody staff and the drums are untouched.

#### Espressivo and Rubato (built 2026-12-09)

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

#### MIDI export as it is played (small) (built 2026-12-09)

**Research.** Sibelius exports MIDI with the performance baked in: swing, articulation lengths, fermatas
(`sibelius/piano-trainer-comparison/PIANO_TRAINER_VS_SIBELIUS.md` F20: "Exported MIDI ignores swing and staccato"). The
app's export carried tempo changes, fermatas, dynamics and accents, but every note at its written length and straight.

**Built.** Export › MIDI file writes each note as the Player plays it: the score's swing marks move the off-beats (2:1
for Swing eighths), and staccato, staccatissimo, marcato and portato shorten the note by the Player's own shares (half,
a quarter, three quarters), one function for both (`heldShare` in `schedule/marks.ts`). No screen changes.

#### Play repeats (small) (built 2026-12-09)

**Research.** MuseScore's Play repeats toggle in the playback toolbar, Dorico's Play › Repeats and Sibelius's Play ›
Interpretation › Repeats (`sibelius/piano-trainer-comparison/PIANO_TRAINER_VS_SIBELIUS.md` F18, "Don't play repeats").
The Player always played the repeats.

**Built.** Playback options gains Play repeats, on, in the Player (canvas v1051) and the editor (v1053): after Hands in
the laptop's popover, after Metronome in the phone's sheet (`playback.repeats`, settings version 75). Off, every bar
plays once in the order written: no repeat, ending, D.C. or D.S. is taken. On, the editor's Play follows the repeats too:
it starts at the caret bar's first pass, and its playhead maps each played bar back to the bar written
(`written-ticks.ts`), so it jumps back at an end repeat as the Player's does; a loop over a selection plays it as
written.

#### Ignore notes softer than (small) (built 2026-12-09)

**Research.** Sibelius's Note Input › Omit wrong notes, "Notes with velocities higher than x"
(`sibelius/piano-trainer-comparison/PIANO_TRAINER_VS_SIBELIUS.md` §2, "gap", and F5: "Ghost notes from brushed keys
pollute takes"). The app kept every velocity from a MIDI keyboard; only a recording's notation dropped those under 8.

**Built.** Settings › MIDI keyboard › Input gains Ignore notes softer than, after Filter out controllers (canvas v1050):
Off, then velocity 4 to 64 in fours, a stepper (Softer, Louder). A key struck softer is dropped at the keyboard's port,
so step input, recording, Wait mode and the piano all ignore it, and its release with it (`MidiChoice.softest`,
settings version 74).

#### Overdub, and the written toast (small) (built 2026-12-09)

**Research.** Sibelius's Flexi-time Overdub previous material and Record into multiple voices
(`sibelius/piano-trainer-comparison/PIANO_TRAINER_VS_SIBELIUS.md` F12: "Record into multiple voices + Overdub … adding
the second hand later | high"). Save replaced the bars it wrote; the board's toast "Written into bars 3–10" was not
ported.

**Built.** Review your recording gains Overdub, off, after Split hands automatically (canvas v1049). On, Save keeps
what is written: on a piano staff the recording goes into voice 2 (stems down beside voice 1), its voice 2 in those
bars replaced, the pedal kept and joined; on a single staff the notes are added beside the ones there. Save now says
what it did, with Undo: Written into bars 3–10, Written into voice 2, bar 1 (one bar or a span, plural in `en` and
`ru`).

#### Split hands automatically (small) (built 2026-12-09)

**Research.** Sibelius's Flexi-time Keyboard Staves, Automatic or Fixed split point
(`sibelius/piano-trainer-comparison/PIANO_TRAINER_VS_SIBELIUS.md` §2 "`Keyboard Staves`: `Automatic` split / `Fixed
split point` … diff (no Automatic)", and F17: crossing hands, wide arpeggios). The app split only at a fixed key.

**Built.** Review your recording gains Split hands automatically, off, after Hide raw notes (canvas v1048). On, the
roll's Split point handle goes and each chord is shared between the hands by where each hand last played: the hands
start at G4 and C3, every way of cutting the chord is weighed by how far its notes lie from each hand, a hand reaching
more than a ninth is avoided, and each hand moves to the middle of what it took. The roll and the preview colour each
note by its hand, and Save writes it so (`entities/take/model/hands.ts`, `handsOf`).

#### Detect staccato and Detect tenuto (small) (built 2026-12-09)

**Research.** Sibelius's Flexi-time options, Notate › Staccato when shorter than 35% and Tenuto when longer than 110%,
both on (`sibelius/piano-trainer-comparison/PIANO_TRAINER_VS_SIBELIUS.md` §2, "`Notate` › `Tenuto` + `When longer
than` % | on, 110% | Ref p.351 | absent | gap", and F4). The app detected staccato always and tenuto never.

**Built.** Review your recording gains Detect staccato and Detect tenuto, both on, after Detect grace notes (canvas
v1047). A note held under 35% of the time to the next note is written staccato; one held past 110% of it is written
tenuto. Turning either off writes the note plain; the preview shows what Save writes. MIDI import keeps its notes plain.

#### Start beam and Start secondary beam (small) (built 2026-12-09)

**Research.** Sibelius's keypad, beam group (F9): Start beam ("Breaks the beam from the previous note"), Middle of beam,
No beam, Start secondary beam ("Joins to the previous note with just a single (primary) beam")
(`sibelius/piano-trainer-comparison/PIANO_TRAINER_VS_SIBELIUS.md`, keypad rows 102–107).

**Built.** Pitch and representation's beam keys run Join beams, No beam, Start beam, Start secondary beam (canvas
v1046), each a toggle on the chosen notes, saved with the song (`beamstart`, `beamsec`). Start beam begins a new beam
at the note; Start secondary beam keeps the primary beam and breaks the ones under it before the note (MEI `breaksec`).

#### Type a dynamic, the dynamics popover (small) (built 2026-12-09)

**Research.** Dorico's popovers (`dorico/piano-trainer-comparison/PIANO_TRAINER_VS_DORICO.md` §3, "Popovers
(type-to-create)"): Shift+D opens the dynamics popover at the note, where p, mf or sfz is typed.

**Built.** Dynamics opens with Type a dynamic (f…, ⇧D; canvas v1045): a field under the note at the caret, set in
the dynamics' italic, holding the dynamic already there. Enter writes what is typed when it is one of the palette's
dynamics (ppp to fff, sf, sfz, fp…; any case), an empty field takes the dynamic away, and the field closes; Esc
leaves it unchanged. Greyed, with why, where there is no note.

#### Fixed velocity while editing (small) (built 2026-12-09)

**Research.** Dorico's Preferences › Play › Auditioning: Audition at fixed velocity, off
(`dorico/piano-trainer-comparison/PIANO_TRAINER_VS_DORICO.md` §1).

**Built.** View › While editing gains Fixed velocity (off) after Play the whole chord (canvas v1044). Off, a note
heard while editing sounds at the dynamic in force on its staff at the caret (p softer, f louder, through the
playback's own dynamic levels); on, every note sounds alike (Settings 73).

#### MIDI input: Suspend in the background, Filter out controllers (small) (built 2026-12-09)

**Research.** Dorico's Preferences › Play › MIDI Input: Suspend MIDI input when application is in background and
Filter out MIDI controllers, both off (`dorico/piano-trainer-comparison/PIANO_TRAINER_VS_DORICO.md` §1).

**Built.** Settings › MIDI keyboard gains Input before Sound (canvas v1043): Suspend in the background (off) drops a
key pressed while the app is hidden, its release still let through so nothing sticks; Filter out controllers (off)
drops the pedals, so they neither sound nor record, while a learned command still answers its pedal (Settings 72).

#### Transposing score (medium) (built 2026-12-09)

**Research.** Sibelius's Transposing Score (Home › Setup) and Dorico's Concert pitch toggle; MuseScore's Concert pitch
button. Named Sibelius's way because Audio › Tuning already says Concert pitch for A = 440.

**Built.** View › On the page gains Transposing score (off) after Notes out of range, in the editor. A staff keeps its
transposition with the song (`PieceStaff.transposition`, semitones written above the sound; `pt-pieces` 16): New
instrument and New song's Clarinet is Clarinet in B♭ (Кларнет in B), written a major second up. With Transposing
score on, that staff alone prints its notes and its key signature at written pitch (G major becomes A major); the
piano, playback and the keys stay at concert pitch, Notes out of range shift with it, and a note clicked is mapped
back to its sound. MusicXML import keeps a part's `<transpose>` (its key read at concert pitch) and export writes the
written pitch with its `<transpose>`, as the format expects (Settings 71).

#### Select filters: Top note and Bottom note (small) (built 2026-12-09)

**Research.** Dorico's Edit › Filter, Notes in chords from top and from bottom
(`dorico/ui-flow/COMMANDS.md`, Filter: `Filter.NotesInChordsFromBottom`); Sibelius's Select group and its filters.

**Built.** The toolbar and the phone's acts row gain Select after Paste (Lucide's square-dashed pointer), a menu at
its button: All of the staff, More, a hairline, Top note and Bottom note, a hairline, Voice 1 and Voice 2 (canvas
v1042; Sibelius's Select › Filters). Top and Bottom keep only the highest or lowest note at each onset of the
selection, Voice 1 and Voice 2 only the notes of that voice, so Delete, the arrows and the palette act on them alone;
with no selection Top and Bottom pick the chord's note at the caret, and the voices need a selection. Not offered on
the chord symbols.

#### MIDI import options (medium) (built 2026-12-09)

**Research.** Dorico's Import MIDI dialog (split point, quantize; `dorico/piano-trainer-comparison/PIANO_TRAINER_VS_DORICO.md`
§2 "MIDI file import dialog | 30 options … ⚠️ no options", M18) and MuseScore's MIDI import panel (Split staff,
Quantization Auto).
**Built.** Import shows a MIDI file's step before it makes the song: the file's name, Split point (a stepper by
semitone, C4 at first, named as Settings › General › Middle C names it) and Quantize (Auto · 1/8 · 1/16 · 1/8t; Auto
keeps the guess between sixteenths and triplets, a value the meter lacks falls back to it), then Import. MusicXML goes
straight on, as before. The split point divides a piano part played on one track between the staves.
Feathered beams stay out: the engine ignores MEI's `beam@form`, so it would print a plain beam.

#### Laissez vibrer tie (small) (built 2026-12-09)

**Research.** Dorico's laissez vibrer tie (Edit › Ties; `dorico/piano-trainer-comparison/PIANO_TRAINER_VS_DORICO.md`
§4, Dorico's Notes panel), Sibelius's tie into nothing, MuseScore's l.v. tie, MusicXML's `<tied type="let-ring">`.
**Built.** Notes holds Laissez vibrer tie after Cue size (the Text palette's l.v. stays the written term): the chosen
notes take a short tie into nothing, half a beat long or to the barline (Verovio's `<lv>`), and ring on for at least
three seconds; again takes it off. Written and read as MusicXML's let-ring tie. Cue size and it are one toggle
(`flagNotes`), one key shape.

#### Detect grace notes (small) (built 2026-12-09)

**Research.** Dorico's quantize preference Detect grace notes, on by default
(`dorico/piano-trainer-comparison/PIANO_TRAINER_VS_DORICO.md` §2 "Detect grace notes | on | — | absent";
`dorico/ui-flow/UX_PATTERNS.md` P20).
**Built.** Review your recording gains Detect grace notes, on, after Fill gaps: a note held less than half the
quantize step and struck less than half a step before the next note of another key, alone at its moment, is written
as that note's grace note (a run of them as a group), instead of a note of its own that crowds the beat. The review's
score shows the grace notes and staccatos Save writes. MIDI import keeps every note as it was.

#### MIDI Learn (medium) (built 2026-12-09)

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

#### Rotate (small) (built 2026-12-09)

**Research.** Dorico's Write › Transform › Rotate (`dorico/piano-trainer-comparison/PIANO_TRAINER_VS_DORICO.md` §4,
M12: "invert, retrograde, rotate").
**Built.** Pitch and representation gains Rotate after Invert: the chosen notes keep their rhythm, marks and words,
and each beat takes the pitches of the next, the first beat's going to the last (a chord moves as one). Greyed
until notes on two beats are chosen; one Undo puts them back.

#### Bar numbers every 5 and 10 bars (small) (built 2026-12-09)

**Research.** Dorico's bar-number frequency and interval (Layout Options; the comparison's "Bar numbers … 26 options"
against our three), Sibelius's Every n bars; Verovio's `mnumInterval`.
**Built.** Layout › Bar numbers lists Every bar, Every 5 bars, Every 10 bars, Every system, None; the song keeps its
choice and every print follows it. The board's Layout section shows only the chosen value, so the canvas is unchanged.

#### Fill gaps (small) (built 2026-12-09)

**Research.** Dorico's quantize preferences: Fill gaps, on by default
(`dorico/piano-trainer-comparison/PIANO_TRAINER_VS_DORICO.md` §2, "Fill gaps | on | — | absent").
**Built.** Review your recording gains Fill gaps, on, before Hide raw notes: each note is held on to the next note
played, so a hand lifted early writes no rest; a note found short enough to be staccato keeps its dot. The notes
shown and saved follow it. A MIDI file's import keeps its rests as written.

#### Buzz roll (small) (built 2026-12-09)

**Research.** Sibelius's keypad layout 3 (Beams/tremolos, F9): key 6, Buzz roll (Z on stem)
(`sibelius/ui-flow/KEYPAD.md`); MusicXML `<tremolo type="unmeasured">`; MEI `stem.mod="z"`.
**Built.** Ornaments gains Buzz roll after the four-stroke tremolo: a Z on the stem, played as a roll of 64ths, one
ornament of a kind on a note as every tremolo; read and written in MusicXML.

#### Cue size (small) (built 2026-12-09)

**Research.** Sibelius's keypad layout 2 (More notes, F8): Enter, Cue size on/off (`sibelius/ui-flow/KEYPAD.md`);
MuseScore's small notes; MusicXML `<type size="cue">`; MEI `@cue`.
**Built.** Notes gains Cue size after Triple dotted: the chosen notes engrave small, as an optional or a cue line, and
press again to return them to full size; they still sound. Saved, read and written in MusicXML.
The 128th note on the same keys is not built: the tick grid (5040 a quarter) has no whole 128th, so it would
change every saved song's timing.

#### Quarter tones (medium) (built 2026-12-09)

**Research.** Sibelius's keypad layout 6 (Accidentals, F12): Quarter sharp, Quarter flat, Three quarter sharp, Three
quarter flat (`sibelius/ui-flow/KEYPAD.md`); Flat's toolbar `quarterAccidental` dropdown of four
(`FLAT_UI_SHELL_AND_MOTION.md` §1.5); MEI `1qs 3qs 1qf 3qf`; MusicXML `alter` ±0.5 with `quarter-sharp`,
`three-quarters-sharp`, `quarter-flat`, `three-quarters-flat`.
**Built.** Pitch gains Quarter sharp, Three-quarter sharp, Quarter flat and Three-quarter flat after Double sharp, on
the board and in the app. A note keeps its key and spelling and takes a quarter tone up or down (`marks.quarter`):
printed with Bravura's quarter-tone accidental, always shown; sounded 50 cents off its key by the sampler (and the
oscillator), in playback and the audio export; read and written in MusicXML. Pressed again it returns to the key's
spelling; any other accidental clears it.

#### Bracketed notehead (small) (built 2026-12-09)

**Research.** Sibelius's keypad layout 2 (More notes, F8): Bracket notehead (`sibelius/ui-flow/KEYPAD.md`);
MusicXML's `<notehead parentheses="yes">`; Verovio's `head.mod="paren"`.
**Built.** Pitch's Notehead ▾ ends in Bracketed, a note's head in round brackets, as an optional or ghosted note is
printed; one head per note, so it replaces another shape. Saved, read and written in MusicXML. The board's Notehead
tile draws no menu, so the canvas is unchanged.

#### Explode and Implode (medium) (built 2026-12-09)

**Research.** MuseScore's Tools › Explode and Implode, Dorico's Write › Explode and Reduce: a chord's notes spread
over the staves below, or the staves' notes gathered into one.
**Built.** Pitch and representation gains Explode (Split) and Implode (Merge) after ♩×2. Explode takes the chords at
the caret or in the selection on the staff in hand and gives the top note to that staff, the next to the staff below
and so on in score order (the melody staves, then the piano's upper and lower staff); the last staff keeps whatever
notes are left, and the notes it replaces in those staves go. Implode gathers the notes of the staves below into the
staff in hand where they fit, a note of the same start and length joining the chord, a note under silence filling
it; the other staves are left as they are. Both greyed when they would change nothing.

#### Auditioning while editing (small) (built 2026-12-09)

**Research.** Dorico's Preferences › Note Input and Editing › Auditioning: play notes during note input and selection
(on) and audition the whole chord when one note is selected (off) (`PIANO_TRAINER_VS_DORICO.md`, Auditioning rows).
**Built.** View gains While editing under On the page, in the editor alone: Play notes while editing (on) sounds each
note written, moved or chosen; Play the whole chord (off) sounds every note of the chord when one of its notes is
chosen (`scoreView.hearNotes`, `scoreView.hearChord`, Settings 69).

#### Retrospective record (medium) (built 2026-12-09)

**Research.** Dorico's Play › Retrospective Record (`Play.RetrospectiveRecord`, Ctrl+Alt+R) "recalls what you just
played even without Record armed" (`dorico/midi-and-staff/MIDI_SETTINGS.md`; `PIANO_TRAINER_VS_DORICO.md` M3:
"Learners play first and decide afterwards", grep = 0).
**Built.** While the Player or the editor is open, what the MIDI keyboard plays is kept (the last ten minutes).
MIDI keyboard's Retrospective record, under Record (⌘⌥R; ☰ › MIDI keyboard on a phone), makes a recording of the last
phrase, from the first key after a silence of six seconds to the last key let go, at the song's tempo from the
caret's bar: the editor opens Review your recording, the Player says "Recording kept · Open". A recording made with
Record, or recalled, starts the next phrase afresh; nothing played says so as Record does.

#### Short staff names after the first system (small) (built 2026-12-09)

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

#### Playback as Sibelius plays it (medium) (built 2026-12-09)

**Research.** Sibelius's playback (`sibelius/piano-trainer-comparison/TAKEAWAYS.md` 1, 2, 9, 10; Reference p.638–646).
**Built.**

- A fermata holds every staff: the time under it is stretched 1.5 times, not only its own note.
- rit. and accel. go to their word's own tempo over two beats: molto rit. 50 %, rit. and rall. 75 %, poco rit. 90 %,
  poco accel. 110 %, accel. and string. 133 %, molto accel. 150 %; Tempo's words gain poco rit., molto rit.,
  poco accel. and molto accel. (en, ru).
- An appoggiatura plays on the beat, taking half of its note (two thirds of a dotted one); an acciaccatura stays
  before the beat.
- Metric emphasis, Sibelius's Light: a bar's downbeat 8 % louder, its other strong beats 4 %, off-beats 4 % softer.

#### Piano techniques (medium) (built 2026-12-09)

**Research.** Dorico's playing techniques for the piano (`_shared/app-ready-data/playing-techniques.json`, `onPiano`):
of its techniques the editor lacked Laissez vibrer, Una corda, Tre corde (Natural), the Sostenuto pedal and ord.
**Built.** Text's techniques after m.s.: l.v., una corda, tre corde, Sost. Ped. and ord., each with its meaning in its
tip, saved as `lv`, `unacorda`, `trecorde`, `sostped`, `ord`; MusicXML reads their printed words and Laissez vibrer,
Ordinario, Sostenuto pedal. Una corda plays every note after it at 80 % of its loudness until tre corde.

#### Noteheads (medium) (built 2026-12-09)

**Research.** MuseScore's Noteheads palette, Dorico's notehead sets (`_shared/app-ready-data/notehead-sets.json`) and
Flat's notehead tools (`FLAT_SETTINGS_TOOLS_FLOWS.md` §3.1 essentials: Normal, X, Slash, Diamond, Triangle, Square):
a shape per note for spoken or unpitched notes, harmonics and rhythm slashes.
**Built.** Pitch and representation's Notehead ▾, after Invert, a menu of Normal, Cross, Diamond, Slash, Triangle and
Square, greyed until a note is chosen, the chosen notes' shape pressed. Saved as `head:diamond`; MEI's `head.shape`
engraves it; MusicXML writes and reads `<notehead>`.

#### Page sizes (medium) (built 2026-12-09)

**Research.** Dorico's 19 page sizes (`_shared/app-ready-data/page-sizes.json`): ISO A3, A4, A5, B4, B5, C4; US Letter,
Legal, Tabloid, Executive, Folio, Statement; the music trade's Band, Concert, Hymn, Octavo, two Part sizes and Quarto.
**Built.** Layout › Pages' size is a pop-up of all 19 in three groups (ISO, US, Music), as the board's Size row, in
place of the three-way segmented row; the preview, the Page view and Print take the size chosen.

#### Swing feels (medium) (built 2026-12-09)

**Research.** Dorico's eleven rhythmic feels (`_shared/app-ready-data/swing-feels.json`): Light, Medium and Heavy swing
eighths and sixteenths, eased from their slow ratio to their fast one as the tempo rises (Light 1.5:1 to straight,
Medium 2:1 to 1.5:1, Heavy 3:1 to 1.5:1; eighths from ♩ = 90 to 250, sixteenths from 45 to 125), 2:1 and 3:1 fixed,
and Straight. Flat has Swing Eighths and Swing Sixteenths (§3.1 tempo). The editor had Swing eighths, Swing sixteenths
and Straight, the swing's strength the Player's.
**Built.** Bars keeps three keys after the tempo marks: Swing eighths ▾ and Swing sixteenths ▾, each a menu of Light,
Medium, Heavy, 2:1 and 3:1 as the tuplets' key, then Straight. The mark prints its feel (Heavy swing ♪♪, Swing ♪♪ 3:1)
and plays it at Dorico's ratio for the tempo played; Medium is the plain Swing ♪♪ and keeps the Player's swing
setting. Saved as `swing8light` … `swing16fixed3`; MusicXML writes and reads the printed words.

#### Retrograde and Invert (medium) (built 2026-12-09)

**Research.** Dorico's Write › Transform holds Retrograde and Invert (`PIANO_TRAINER_VS_DORICO.md` §4 Pitch, M12);
MuseScore's Tools › Retrograde; Sibelius's Arrange plug-ins. The editor had neither.
**Built.** Pitch and representation ends with Retrograde (⇆) and Invert (⇅), greyed until two or more notes are
chosen ("Select two or more notes first."). Retrograde plays the chosen notes backwards in the span they fill, each
keeping its value, a slur turned with them; Invert mirrors each note's written step about the lowest note at the first
chosen beat, in the key at that note, so E D C over E reads E F G.

#### Rehearsal marks (medium) (built 2026-12-09)

**Research.** Flat's Text holds Letter rehearsal (`toggleAutoRehearsal`, `FLAT_SETTINGS_TOOLS_FLOWS.md` §3.1 text);
MuseScore's Text palette and ⌘M, Sibelius's Text › Rehearsal Mark, Dorico's ⇧A: a boxed letter over a bar, lettered
in order, A to Z, then AA. A section's name is not one: a rehearsal mark names a place to start from, at any bar.
**Built.** Text holds Rehearsal mark (the boxed A, ⌥M, as ⌘M minimises the window in every Mac browser): it toggles a
mark at the caret's bar, printed in bold in a box at the barline over the top staff, its letter from its place among
the song's marks, so taking one off reletters the rest. A tap on a printed mark opens Text. Saved as `Reh` in the
chart; MusicXML writes and reads `<rehearsal enclosure="square">`, a mark of one to three capitals being a rehearsal
mark and other words a section's name.

## Decided against

From r61 `research-editor.md` (removed; `git show f7e9ef0b9:.scratch/r61/plan/research-editor.md`), §2 and §3:

`instruments-en-ru.json` (2026-12-09, owner: "check whether you removed other features with such excuses"): New
instrument offers the board's instruments in score order, Flute, Clarinet (at concert pitch), the six voices, Guitar
(treble 8vb), Violin, Viola (alto clef), Cello (bass clef), then Staff, each its Dorico clef and its name in en and ru;
an instrument wears the music glyph, a voice the microphone. A staff is known by its English name, so Viola and Alto,
both Альт in Russian, stay apart. Organ, the board's two-staff instrument, is built (2026-12-10, below).
`accidentals.json` (2026-12-10): its 12-tone western set adds Triple flat and Triple sharp after Double sharp, its
Stein quarter tones were built; its Gould arrows, 53-ET Turkish and 17-ET Persian signs were built after. `line-styles.json` (2026-12-10): its hooked lines are the three brackets after Slur; its plain lines, arrows and
wavy lines follow them (Lines, below).

### 3. Rejected

| Research item                                                                                                    | Why not                                                 | The ruling                                                                                                                                                          |
| ---------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A–G type the pitch; ⇧A–G add a chord tone; single-letter commands S, T, P, J, L, Q (Flat §3.2; Dorico P9)        | Letters play the piano                                  | `CLAUDE.md`: "A letter alone is the piano's."                                                                                                                       |
| Notes A–G only while a note-input caret is on (Dorico's context model, `PIANO_TRAINER_VS_DORICO.md` R2)          | Same                                                    | as above                                                                                                                                                            |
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
