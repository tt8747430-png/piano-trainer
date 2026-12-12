# R39-3: the score editor (`/edit/$pieceId`)

## Premium, for this area

Beside Flat for iPhone and the web, Dorico for iPad and forScore: the page is the work, one quiet bar, and a palette
that is a real instrument (Flat's categories and tiles), not two toolbars and a header.

## How this spec is kept

This file is the index: one line per ruling or built feature, grouped by topic, each pointing to its full text in
`score-editor/<topic>.md`. A finished item adds or rewrites its line here and its section in the topic file; nothing is
appended at this file's foot.

One home for each thing; only what applies shown, hidden not greyed; the palette and its menus as Flat's, every section
in one scroll; the piano from the editor's bar on a phone; professional terms; laptop a docked side panel, phone a
bottom sheet that shrinks the score; everything printed is edited on the score (the title and credits are typed where they print, the
printed time and key signatures open their categories); the gear holds only what the score does not print.

## Export and print (`score-editor/export.md`)

- R74, View beside ←, Parts in it, Back pages
- How a transposing part is printed, on import (2026-12-09)
- Audio export (low) (built 2026-12-09)
- Parts (built 2026-12-10)
- Lyrics (.txt) export (built 2026-12-10)
- 2-up and Booklet (built 2026-12-10)
- Printable PDF (built 2026-12-10)
- Image export (.png) (built 2026-12-09)
- Graphics export (built 2026-12-09)
- MIDI export as it is played (small) (built 2026-12-09)

## Panels, the rail and the screen (`score-editor/panels.md`)

- A chord symbol is a 44 target on a phone
- The phone Player's keys docked at the foot
- The band under 1280
- No "Song" option; ☰ lists every act; Versions its own row, page and rail entry
- Piano keys one page on a phone
- R74, the phone as Flat's phone editor
- R74, Page · Panorama moves to the View panel as a segmented switch
- Dorico's status bar on the laptop: caret line, Page · Panorama, zoom (built 2026-12-10)
- One side panel at a time under 1600 (built 2026-12-10)
- R74, Song and View panels refactored
- R74, Transpose in the band, the Section page gone
- R74, the band as the owner's Flat 26.11 screenshots in the chat
- R74, Volume as Flat's, the laptop keeps its controls, the keys docked
- R74, the page picks, History, the band
- R74, Flat's header, refactored
- R74, Edit only with the Score; the views in the View panel
- R74, the laptop Player as the editor: rail and panel
- R74, the laptop editor as Flat's new editor: a rail, one panel, the title a menu
- Full screen (2026-12-09)
- The panel popped out (2026-12-09)
- F4. Shortcuts in every tooltip of the bar and strip (high) (built, be47399cb)
- One scroller on the Player and the editor (built 2026-12-10)
- The panel as a window (built 2026-12-10)
- Tab walks the whole editor (built 2026-12-10)
- Build a chord as Flat's Chord panel (built 2026-12-10)
- The score pans to a Tab's focus (built 2026-12-10)
- Dorico's Properties panel in the lower zone (2026-12-10)
- Properties for a chosen mark: Dorico's Common group (built 2026-12-10)
- Follow playhead (built 2026-12-11)

## Chord symbols (`score-editor/chords.md`)

- The chord popup and the menus over the score (2026-12-10)
- A lyrics line and the chord names dragged up or down (2026-12-09)
- Chord symbols typed as Sibelius reads them (medium) (built 2026-12-09)
- Equivalent chord (low) (built 2026-12-09)
- Chord detection (low) (built 2026-12-09)
- Chords typed in their own box (built 2026-12-10)
- Chord symbols as text boxes (built 2026-12-10)
- Chord symbols from the notes (built 2026-12-10)
- Realize chord symbols (built 2026-12-10)
- Chord targets grow both ways (built 2026-12-10)
- Chord symbols by playing move on (built 2026-12-10)
- Lyrics typed as Flat and Dorico type them (checked 2026-12-10)

## Audio and playback (`score-editor/audio.md`)

- R74, Audio in Playback options; Song the song's page; Version history
- Audio with click (2026-12-09)
- Repeats after D.C. and D.S. (2026-12-09)
- Replay and half speed in the Player (low) (built 2026-12-09)
- Half mute (low) (built 2026-12-09)
- Low-CPU playback (built 2026-12-10)
- Replay in the editor (built 2026-12-10)
- Test sound (built 2026-12-10)
- Scrub (built 2026-12-10)
- Gap after final barlines (built 2026-12-10)
- All notes off (built 2026-12-10)
- Live tempo's options (built 2026-12-10)
- Live tempo's graph (built 2026-12-10)
- Live tempo (built 2026-12-10)
- Pan per part (built 2026-12-10)
- Play on pass (built 2026-12-09)
- Playback as Sibelius plays it (medium) (built 2026-12-09)

## Text, marks and drags on the score (`score-editor/text-and-drags.md`)

- R74, MIDI complete in its popover; Practice | Edit tabs; the accompaniment in Notation alone; View in the editor
- R74, MIDI's popover and the redirections
- R74, the editor's bar as Flat's, Credits a page
- A note dragged sideways moves in time (2026-12-10)
- The score scrolls at its edge while dragging (built 2026-12-10)
- Haptic ticks on touch, as Flat's (built 2026-12-10)
- Increase and Decrease dynamic intensity, as Dorico's (built 2026-12-10)
- A line's end dragged (2026-12-10)
- A mark ⌥-dragged is copied (2026-12-10)
- A note dragged onto the other hand's staff (2026-12-10)
- A tuplet's number dragged across its notes (2026-12-10)
- A slur's arch dragged (2026-12-10)
- A tie dragged across its notes (2026-12-10)
- A beam dragged across its notes (2026-12-10)
- A stem's length dragged (2026-12-10)
- A rest dragged up or down (2026-12-10)
- A palette tile dragged onto a note (2026-12-10)
- A section's words, and its menu on release (2026-12-10)
- Typed popovers open on the value (2026-12-09)
- Articulations dragged freely (2026-12-09)
- The title and the credits dragged up or down (2026-12-10)
- A slur and a pedal mark dragged freely (2026-12-09)
- The palette's Tempo section and tempo words (2026-12-09)
- Bar marks dragged freely (2026-12-09)
- F15. One word for a bar (medium, labels) (built, e5587c708)
- F17. Dynamics named as the musician names them (low-medium, labels) (built, e5587c708)
- The section and tempo label dragged freely (built 2026-12-09)
- Marks dragged freely (built 2026-12-09)
- The title and credits typed in place (built 2026-12-09)
- Reset positions (built 2026-12-10)
- Boxed text (built 2026-12-10)
- Text after the music (built 2026-12-10)
- Move up, Move down and Reset position (built 2026-12-09)
- Type a dynamic, the dynamics popover (small) (built 2026-12-09)
- Printed bar numbers wherever a bar is named (built 2026-12-11)
- A dynamic's words inside its mark (built 2026-12-11)

## Layout and engraving (`score-editor/layout.md`)

- R74, ☰ and the settings pages as Flat's
- R74, the editor as Flat's: a toolbar, panes that resize, Page and Panorama only
- R74, one song page, the Player; its version and mode in one control
- R74, one engraving for every score
- F1. One hide-vs-disable rule for every key (high) (built, e5587c708)
- Layout live (built 2026-12-10)
- Dorico's note spacing, slurs and ties (built 2026-12-10)
- Layout's values as real fields (2026-12-10)
- Swap staves (built 2026-12-10)
- Remove system breaks (built 2026-12-10)
- Shape notes (built 2026-12-10)
- Note names: C D E · Do Re Mi · C D H (built 2026-12-09)
- Note colours (built 2026-12-09)
- Accidentals in Layout (built 2026-12-09)
- Tuplets in Layout (built 2026-12-09)
- Hide (built 2026-12-09)
- Page sizes (medium) (built 2026-12-09)

## The toolbar, keys and menus (`score-editor/toolbar-and-keys.md`)

- R74, two modes, one menu, versions in the sidebar, one transport
- R74, the song's acts in the name's menu
- The editor's ··· is Flat's ≡ menu
- The toolbar as Flat's essentials and actions, with a Lasso (2026-12-10)
- Duplicate in the song's menu, / for Search (2026-12-09)
- The score's menu by key (2026-12-09)
- The palette's sections by key (2026-12-09)
- Score editor: what the Flat and Dorico research asks of it
- F3. Space plays from the caret, as in the Player (high) (built, be47399cb)
- Open from research
- The number pad (low) (built 2026-12-09)
- Right-click menus (built 2026-12-09)
- Search runs every shortcut (built 2026-12-10)
- Insert's three scopes (built 2026-12-11)
- A selection over several staves (built 2026-12-11)

## The palette (`score-editor/palette.md`)

- The palette's names on or off (2026-12-09)
- The board's palette level with the app (2026-12-10)
- Dorico's two zones in the app, on a laptop (2026-12-10)
- Comments: Dorico's comments, conductor and function symbols (built 2026-12-10)

## Notation (`score-editor/notation.md`)

- Instruments wear the piano
- Each layer board opens its layer
- R74, the mode kept across the views
- R74, rows in cards
- R74, versions and the accompaniment in the editor
- R74, the version and Edit two controls
- The editor's draft of a built-in song (canvas 135, ADR 0116, from "n
- Source — Everything printed is edited where it prints (2026-12-04)
- Today (the audit of 2026-12-04) — Everything printed is edited where it prints (2026-12-04)
- Will build, one commit each — Everything printed is edited where it prints (2026-12-04)
- Source — F8 · Voices on a staff, and F9 · Cross-staff notes
- Ties and slurs drawn from a ring handle (2026-12-10, redrawn)
- A tuplet made from a chosen note (2026-12-10)
- Hairpins from a dynamic's handle (2026-12-10, redrawn)
- Beams drawn stem to stem (2026-12-10)
- Ties into each ending (2026-12-09)
- Stem up and Stem down (2026-12-09)
- F9, Cross-staff
- F2. One disabled look (high, part of F1) (built, e5587c708)
- Today
- Will build (drawn, canvas [The ideal Songs](https://claude.ai/artifact/Ana84hFnmzQCBFuvNZRmXB), row 3)
- Transform scale (built 2026-12-11)
- Map pitches (built 2026-12-11)
- A dynamic's own words (built 2026-12-11)
- Linked dynamics (built 2026-12-11)
- The 128th note (built 2026-12-11)
- The centred beam (built 2026-12-11)
- Partial beam direction (built 2026-12-11)
- Stress and unstress drawn (built 2026-12-11)
- The turn with slash and Haydn's ornament (built 2026-12-11)
- Split pedal line (built 2026-12-11)
- Canvas 123 (2026-11-11): the editor is the Player in Edit
- References (2026-11-08)
- 2. Data to import — Open from research
- Join beams and No beam (medium) (built 2026-12-09)
- Regroup rhythms (medium) (built 2026-12-09)
- A recording written as Sibelius's Flexi-time writes it (medium) (built 2026-12-09)
- Halve and Double durations (low) (built 2026-12-09)
- Notes out of range (medium) (built 2026-12-09)
- Articulations from Sibelius's keypad (medium) (built 2026-12-09)
- Four-stroke tremolos and Remove articulations (small) (built 2026-12-09)
- Four-bar repeat (medium) (built 2026-12-09)
- Breve and triple dot (small) (built 2026-12-09)
- Type a tempo, a key, a time signature (built 2026-12-09)
- Organ (built 2026-12-10)
- Lines (built 2026-12-10)
- Brackets (built 2026-12-10)
- Triple flat and Triple sharp (built 2026-12-10)
- 22ma, 22mb and Loco (built 2026-12-10)
- Turkish and Persian accidentals (built 2026-12-10)
- Quarter tones: Stein-Zimmermann or Arrows (built 2026-12-10)
- Feathered beams (built 2026-12-10)
- Five-stroke tremolos (built 2026-12-10)
- Ossia (built 2026-12-10)
- Extend and Shorten to next note (built 2026-12-10)
- Paste into a voice (built 2026-12-10)
- Scissors (built 2026-12-10)
- Bar number (built 2026-12-10)
- Auto beam (built 2026-12-10)
- Nashville number (built 2026-12-10)
- Suppress courtesy accidental (built 2026-12-10)
- Remove accidentals (built 2026-12-10)
- Remove selected range (built 2026-12-10)
- Five caesuras (built 2026-12-10)
- Paste half duration, Paste double duration, Swap with clipboard (built 2026-12-10)
- Natural sharp and Natural flat (built 2026-12-10)
- Force duration (built 2026-12-10)
- Exchange voices (built 2026-12-10)
- Bar length (built 2026-12-10)
- Delete empty bars at end (built 2026-12-10)
- Rhythmic slashes (built 2026-12-10)
- Fill with slashes (built 2026-12-10)
- Unroll repeats (built 2026-12-10)
- Figured bass (built 2026-12-10)
- Not counted (built 2026-12-10)
- Split bar and Join bars (built 2026-12-10)
- Movements (built 2026-12-10)
- Beam groups (small) (built 2026-12-09)
- Balance voices (small) (built 2026-12-09)
- Espressivo and Rubato (built 2026-12-09)
- Play repeats (small) (built 2026-12-09)
- Ignore notes softer than (small) (built 2026-12-09)
- Overdub, and the written toast (small) (built 2026-12-09)
- Split hands automatically (small) (built 2026-12-09)
- Detect staccato and Detect tenuto (small) (built 2026-12-09)
- Start beam and Start secondary beam (small) (built 2026-12-09)
- Fixed velocity while editing (small) (built 2026-12-09)
- MIDI input: Suspend in the background, Filter out controllers (small) (built 2026-12-09)
- Transposing score (medium) (built 2026-12-09)
- Select filters: Top note and Bottom note (small) (built 2026-12-09)
- MIDI import options (medium) (built 2026-12-09)
- Laissez vibrer tie (small) (built 2026-12-09)
- Detect grace notes (small) (built 2026-12-09)
- MIDI Learn (medium) (built 2026-12-09)
- Rotate (small) (built 2026-12-09), left and right (built 2026-12-10)
- The rhythmic grid, as Dorico's (built 2026-12-10)
- Trill line, as Dorico's (built 2026-12-10)
- Bar numbers every 5 and 10 bars (small) (built 2026-12-09)
- Fill gaps (small) (built 2026-12-09)
- Buzz roll (small) (built 2026-12-09)
- Cue size (small) (built 2026-12-09)
- Quarter tones (medium) (built 2026-12-09)
- Bracketed notehead (small) (built 2026-12-09)
- Explode and Implode (medium) (built 2026-12-09)
- Auditioning while editing (small) (built 2026-12-09)
- Retrospective record (medium) (built 2026-12-09)
- Short staff names after the first system (small) (built 2026-12-09)
- Piano techniques (medium) (built 2026-12-09)
- Noteheads (medium) (built 2026-12-09)
- Swing feels (medium) (built 2026-12-09)
- Retrograde and Invert (medium) (built 2026-12-09)
- Rehearsal marks (medium) (built 2026-12-09)
- Decided against
- 3. Rejected — Decided against
- Marks and flags across staves, decided once (built 2026-12-12)
