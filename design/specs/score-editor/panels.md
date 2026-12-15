# Score editor: Panels, the rail and the screen

The reasoning and history behind the rulings in [`../score-editor.md`](../score-editor.md), moved there unchanged on 2026-12-10; searched by heading, read for the item in hand.

### A chord symbol is a 44 target on a phone

- **A chord symbol is a 44 target on a phone** (the loop, 2026-12-09). Why: targets 44px on touch (craft-details, Hit area), measured at 402 in `/edit/cum-va-fi`: a chord's target was its printed symbol, G 8 × 35 on screen, D/F♯ 33 × 35. It reaches 3.5 times the label's size (44 at Panorama's 0.8), never past the next chord, and grows evenly over and under its row; the chord row holds no notes, so it covers nothing. A tie (32 × 18) keeps its reach of 6 and is reached through its note. A dynamic's reach of 6 was replaced on 2026-12-10 by [layout.md](layout.md)'s ruling: on touch every printed mark reaches 44, grown about its centre. App.

### The phone Player's keys docked at the foot

- **The phone Player's keys docked at the foot** (the loop, 2026-11-27). Why: one keyboard in one place in Practice and Edit on both sizes (owner, 2026-11-26: "the piano should also be the same … in the editor and also in the player: but keep the 3d version"); the phone's 3D keys lay under the page with the floating keyboard's grips over the music. Docked: the whole width, square, a hairline above, the music ending 16 above; the floating frame is gone on both sizes.

### The band under 1280

- **The band under 1280** (the loop, every width, 2026-11-27). Why: at 1024 (a small laptop, an iPad on its side) the Player's band overflowed by about 70 and the Chord player's by about 30; every act stays, so what gives way is what can say less: Version history folds to its clock (its time in its tip), the song's or sheet's name shrinks first to 120 and truncates. Under 768 the phone's header takes over. A bar's last control names itself flush with the screen's edge, never centred past it (HIG, help tags). Built as a container query on the band (`BANDNARROW`, `kit.py`; `tips.py`).

### No "Song" option; ☰ lists every act; Versions its own row, page and rail entry

- **No "Song" option; ☰ lists every act; Versions its own row, page and rail entry** (owner, 2026-11-26: "I dont like that teh option is called songs … all these options are now hidden just under this option"). Why: a piece may have no words, so "Song" misnames it, and a menu row that only opens another menu hides the acts a learner looks for; Flat's ☰ (083) lists Credits, Instruments, Version history, Layout, Export and Print each as a row; the versions are named for what they are. Replaces "Song the song's page" below.

### Piano keys one page on a phone

- **Piano keys one page on a phone** (the loop, 2026-11-27): Piano (3D, 2D, Off) and Labels (None, C only, All notes) as two lists on one page, each headed as the Audio page's Room and Volume. Why: Flat has no such page to follow; the laptop's popover shows both lists at once (one model on both sizes), and three choices need no page of their own (Hick). Replaces "Piano keys the same (Piano, Labels)" in the ☰ ruling below; Playback options keeps Flat's row-to-page model (005).

### R74, the phone as Flat's phone editor

- **R74, the phone as Flat's phone editor** (owner, 2026-11-26: "refactor the mobile version the same way and to be like the flat editor the same"; "the header and the toolbar doesnt look like flat, and the play edit switch not it the header but in the setting or in the menu"). Why each place: a light header with ←, the transport pill, the keys glyph and ☰ because Flat's mobile header is exactly that (help.flat.io mobile screenshots: paste-mobile-copy, addvoice-mobile-voices); the acts row of bare glyphs under it because Flat's help puts copy, cut and paste "after Undo and Redo" in "the toolbar under the transport"; the pill's fourth glyph the speaker opening Playback options (with Metronome as a row) and bare glyphs that turn honey-deep while their sheet is open because Flat's header is exactly that (flat-score-editor 004, 005, 018, 084: the speaker opens Playback options with Audio playback, Metronome, Playback speed; the open sheet's glyph turns blue); Parts' sheet as Flat's instruments sheet (004, 084: no title, ✕, All with its switch, a filled card per part with its glyph, S and the eye, Edit instruments at the foot's right) because the owner said the sheet did not look like Flat's; Flat's purple flame tile left out because it is Flat Power's paid badge (the same mark on its Playback speed row); Practice | Edit at the top of ☰ because the owner put it in the menu and Flat's menu opens on its editor switch; MIDI as a ☰ row because Flat's menu has MIDI input; the song's name heads ☰ because Flat's header carries no title; the selection strip went because its Play and Record repeated the header and MIDI (one way to each act).

### R74, Page · Panorama moves to the View panel as a segmented switch

- **R74, Page · Panorama moves to the View panel as a segmented switch** (owner, 2026-11-26: "move the page panorama switch to the sidebar and remove this combobox swtich from the sidebar"). Why: how the page is laid out is a view setting, so it sits with the views (Flat sets its view mode in the layout panel); two or three short exclusive values are a segmented control (Apple HIG), both in sight, not a pop-up; the toolbar keeps the acts on notes. Bars per row and Text size follow, one shape in the panel.

### R74, Song and View panels refactored

- **R74, Song and View panels refactored** (owner, 2026-11-26: "can you improve and refactor the song and view tabs completely: use best practices and examples and improve this"). Why: Flat's panels (the owner's 26.11 screenshots) are sections that fold under a glyph, a name and a chevron, so a long panel scans by its heads and the learner hides what they do not use; the views are pictures because the difference between them is visual (Chordify's Pick your view; seven-questions' Scan first 3); the chosen card is ringed, not filled, so Play keeps the one accent (seven-questions 4); a few exclusive values are a pop-up row (Apple HIG, Pop-up buttons; the owner's "no buttons in cards" ruling); Panorama is the editor's word for the same layout.

### R74, Transpose in the band, the Section page gone

- **R74, Transpose in the band, the Section page gone** (owner, 2026-11-26: "add all the thigns that are relevant to the header like the transpose. remove the section page compeltely"; "no leave the accompaniment as it is"). Why: Transpose changes what the whole song sounds and prints in, as Play and the metronome act on the whole song, so it sits in the transport, naming the key; a stepper for semitones (a frequent, precise value, craft-details Inputs), no Apply. The accompaniment stays in the Song panel as it was.

### R74, the band as the owner's Flat 26.11 screenshots in the chat

- **R74, the band as the owner's Flat 26.11 screenshots in the chat** (owner, 2026-11-26: "did you find the new style images for the flat editro header and sidebar: serch them in the chat not in the repo"). Why: the five screenshots show ⏮, ▶ ▾, the metronome and Loop as white-filled circles, then a bare MIDI cable glyph, then the Read-only pill, and no Volume or Record in the band; the Audio panel holds Room, then Volume (Master volume card, then each part with headphones, mute and its level). So the band lost Volume and Record, MIDI became the bare glyph opening its popover (Keyboard, Record, MIDI settings ›), and the Master volume card came back to Audio.

### R74, Volume as Flat's, the laptop keeps its controls, the keys docked

- **R74, Volume as Flat's, the laptop keeps its controls, the keys docked** (owner, 2026-11-26). Why: the new Flat band has a Volume button and no mixer, so the header's button is Volume and its popover holds the master, with a row to Audio for the parts (one home each); a laptop has room, and Flat's player keeps its bar while playing; the Player's keys at the editor's place and shape so Practice and Edit move nothing. Replaces "the mixer opens Audio" and the floating keyboard on a laptop.

### R74, the page picks, History, the band

- **R74, the page picks, History, the band** (owner, 2026-11-26: "the sheet is interactive … he can change this only to these sections, and make a proper version history also like the flat does"). Why each place: the pick on the page because the music is the object acted on (Flat and Dorico select on the score, then the panel acts); the scope segments at the Accompaniment card's head because they say what the card's rows change (proximity); the honey dot on the chord it concerns; History behind the save state in the band because Flat puts "Last save … ago" there and it opens Document History; Restore in the history band's trailing end as Flat's; Audio a rail panel because Flat's new Audio is a panel and the mixer is its shortcut; the editor's accompaniment read-only with a link because the whole song's accompaniment has one home, Practice (one home per setting). Replaces the Volume popover and the glass bar.

### R74, Flat's header, refactored

- **R74, Flat's header, refactored** (owner, 2026-11-26; feedback-log "Player and editor together"). Why each place: Flat's new band, its order exactly (title, Go to start, Play ▾, metronome, loop, volume, MIDI, Edit ▾; the owner's Flat 26.11 screenshots, not the old 099 and 143), because the owner asked for Flat's header and the transport acts on the whole song as the title does; Listen · Wait and Hands under Play's ▾ because they say how Play plays (Flat's Audio options under the same ▾); the metronome one button cycling modes (Flat's "Change metronome mode"); Volume a popover of parts (Flat's Volume settings), so the Audio panel keeps only the room (one home); Piano keys at the Player bar's end and Export, Print at the editor toolbar's end, as Flat's keyboard toggle and file acts end its toolbar. Replaces the one glass transport bar (R74 above) and the three floating capsules; laptop only, the phone waits.

### R74, Edit only with the Score; the views in the View panel

- **R74, Edit only with the Score; the views in the View panel** (owner, 2026-11-26: "the edit button belongs only to
  the score view … we dont need this your version"; "the switch between the view sheet or diagramms … in the right
  … doesnt make so much sense"): versions Accompaniment and Score; Edit beside the version only on Score; Your
  arrangement and Edit the original gone; the accompaniment's settings and credit only with it. The view switch heads
  the View panel as cards (chordify 002, "Pick your view"). Replaces "Arrangement … Your arrangement" above.

### R74, the laptop Player as the editor: rail and panel

- **R74, the laptop Player as the editor: rail and panel** (owner, 2026-11-26: "make the player like the editor with
  its sidebard"; "concentrate on the laptop version"): rail Song (Accompaniment: Pattern, inversion, voicing;
  Transpose; Sections) and View (the view's settings), 352 panels, Song open at first; no gear; the version only in
  the bar; the song's acts in "Amazing Grace ▾". Pattern, Transpose, Sort and filter are pages in the panel.
  The phone is next, after the owner's word on the laptop.

### R74, the laptop editor as Flat's new editor: a rail, one panel, the title a menu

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
    Export › (Printable PDF, MusicXML .mxl, MusicXML .musicxml, MuseScore .mscz, MIDI .mid), Print; Keyboard shortcuts. Credits opens the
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

### Full screen (2026-12-09)

As Flat's fullscreen (⇧⌘F, `flat/FLAT_SETTINGS_TOOLS_FLOWS.md`, shortcuts) and Dorico's View › Full Screen
(`dorico/ui-flow/COMMANDS.md`, `View.FullScreen`): the laptop toolbar's Full screen (Lucide maximize) sits after the
zoom; pressed, the browser gives the whole display to the editor and the button becomes Exit full screen (minimize);
⇧⌘F does the same, and Keyboard shortcuts › View lists it. Shown only where the browser can go full screen
(`useFullScreen`, the Fullscreen API), so not on an iPhone, where the installed app already fills the screen. A
button whose label turns is not also pressed. Canvas v1082.

### The panel popped out (2026-12-09)

As MuseScore's undockable palettes and panels (Sibelius's float or dock by the title bar): every rail panel's head has
Pop out (Lucide picture-in-picture-2) before Fold. Popped out, the panel floats over the score as a window, its width
kept, 640 high at most, 16 round with the floating elevation, 32 from the right and 152 from the top; its head drags
it; the page fits the freed width; the width grip hides; the same button, now Dock the panel, puts it back
(`RailPanelFloat` from `EditorRail`, read by `RailPanel`). Canvas v1080.

### F4. Shortcuts in every tooltip of the bar and strip (high) (built, be47399cb)

- **Research.** Flat's play tooltip names its keys ("Play or stop ({{playShortcut}})…", `FLAT_PLAYER_AND_PIANO.md`
  §1.1); the owner: "Shortcuts in every tooltip" (Score editor, "Notation we have").
- **Change.** Through `useKeyTip`: "Undo (⌘Z)", "Redo (⇧⌘Z)", "Delete (⌫)", "Play from here (Space)", "Diatonic step
  up (⌥↑)", "Semitone up (⇧⌥↑)", "Octave up (⌘⌥↑)" and their downs; Ctrl on Windows and Linux, as `modifierCaps` prints.

### One scroller on the Player and the editor (built 2026-12-10)

Owner, 2026-12-10: "there are also problems with scrolling like you see here and we have two scroll bars" (the editor
on a laptop, a second scrollbar beside a bare page under the score and keys). The full-screen layout's `main` scrolled
under the band screens: the foot's reach under the home indicator (`SCORE_FOOT`) ran 8 past it everywhere and Audio 328. A screen with a band now clips its `main` (`FullScreenLayout`), so only the score, the panel and the keys scroll,
each inside itself. Checked at 1710, 1024 and 402, the editor, Audio and the Player: no page scroll, no second bar.

### The panel as a window (built 2026-12-10)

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

### Tab walks the whole editor (built 2026-12-10)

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

### Build a chord as Flat's Chord panel (built 2026-12-10)

From the chord's autocomplete, "Build a chord…" puts Flat's Chord panel (`flat-score-editor` 045–061: Degree,
Quality, Degree Mod., Inversion tabs, Add) in the list's place, 288 wide: three tabs, Root · Quality · Bass, the
chosen one in ink, 600, a 2 ink underline, the others soft; Root a grid of the seven letters and ♭ ♮ ♯; Quality the
families as one line of quiet pills that scrolls sideways, then the chords on this root four to a row; Bass Root
and each chord tone. Cells are 36 (44 on touch), the bold serif at 15, an 8% ink fill when chosen, no border.
Choosing a root goes to Quality, a quality to Bass, as Flat's arrows; the chord updates in its box as it is built;
Add at the foot, the one honey act. Why the old one failed: five rows of 40-tall bordered chips with no headings, the
families wrapping beside the chords they hold.

### The score pans to a Tab's focus (built 2026-12-10)

The page canvas pans itself (no native scroll), so the app-wide focus reveal could not reach a printed target under
the keys: Tab left the second line's Piano staves 148 under the canvas's edge, its ring cut (`shots.mjs`, laptop). The
canvas now moves its own view to any control that takes the keyboard's focus inside it, the ring's 5 included
(`RING_REACH`, one value with the app-wide reveal).

### Dorico's Properties panel in the lower zone (2026-12-10)

Read: the manual's Properties panel page whole (groups per notation item, only the groups in common for a mixed
selection, Search, Show Active · All, Show Local only · Global only · All, Set local properties Locally · Globally, a
switch per property); `ui-flow/APP_FLOW.md` §3.6 and `PANELS_AND_BUTTONS.md` `lowerzone/*` whole. Not found in the
manual or the research: the rows of Dorico's Common group, so none is copied.

- **Where:** the laptop's lower zone has Dorico's tabs, Keyboard · Properties (`?lower=properties`); the right-click
  menu's Properties opens it. On a phone, Properties is a page in the ☰ menu, its groups stacked.
- **What:** only what the editor reads per note, so every switch tells the truth: Notes and rests (Stem direction,
  Notehead, Cue size, Force duration), Accidentals (Suppress courtesy accidental), Beams (Beam, Feathered beam), Ties
  (Laissez vibrer tie). A switch on means the chosen notes carry the property; off clears it; on picks the first
  choice. An on/off property is its switch alone. Search and Show All · Active filter the rows.
- **Left out:** the Local · Global scope (the app has no per-layout overrides, so it would change nothing: no setting
  that shows no difference); Common and Cross staff (no reader of their state yet; they stay in the right-click menu).
- **Kit:** the kit's `Switch` and `Segmented`, so the board's small switch gives way to the kit's.

### Dorico's status bar on the laptop (built 2026-12-10)

Read: `ui-flow/APP_FLOW.md`'s status bar (view type, zoom, selection info at the window's foot). The laptop editor
ends in one band in the zone's tone, 48 high, under the rail, the music and the Notations panel: on the left the caret
line (staff, bar and beat, the note or rest under it), the same line a screen reader hears; on the right Page view ·
Panorama and the zoom (−, the percent, +), moved down from the toolbar, which keeps only edit acts. The phone keeps
its view and zoom where they were. One zoom implementation (`ZoomKeys`), used by the toolbar under 1280 and the bar. The percent opens Dorico's zoom menu (its Custom Zoom button, `APP_FLOW.md` §1): 50, 75, 100, 125, 150
and 200%, the one in use ticked, then Fit width (⌘0); the wheel and ⌘± still zoom between them.

### One side panel at a time under 1600 (built 2026-12-10)

Measured at 1024×768: the rail's panel (352), the Notes zone (176), the Notations panel (320) and its strip left the
music 40 wide. Dorico toggles its zones whole (`UX_PATTERNS.md` P21) and can close the side zones when another opens
(`closeSidePanelsWhenLowerPanelOpened`). Under 100rem (`ROOMY`) the editor keeps one side panel open: the Notations
panel starts folded behind its strip; opening it folds the rail's panel (`?panel=none`), and opening a rail place folds
it again. From 1600 both stay open, as the board's 1710 draws them. Dorico's ⌘7 · ⌘8 · ⌘9 are the browser's tab keys,
so each zone folds from its own control.

### Properties for a chosen mark: Dorico's Common group (built 2026-12-10)

With a mark chosen (a dynamic, a slur, an articulation, a text…), the Properties panel shows Dorico's Common group
(`dorico/score-editing/CONTEXT_MENUS_AND_INSPECTOR.md` P3.1, P3.2, P3.5): Placement (Above · Below, for what flips),
Hidden, and Offset (its X and Y in staff spaces while set; switching it off resets the position). Each row is a
switch and its value, as the note rows: off is the default, nothing stored. Dorico's Locally/Globally scope (P4) waits
on a song having more than one layout.

### Follow playhead (built 2026-12-11)

Dorico's View › Follow Playback, Flat's "follow the cursor". A switch in the View panel's parts (Follow playhead,
saved in the score view's settings). On, the score scrolls to keep the playhead in sight while it plays; off, the
score stays where the learner left it, so they can read or edit elsewhere while it plays
(`FollowPlayheadContext`, `canvas-reveal.ts`).
