# R37 — Pace and Settings, simplified (canvas)

## How this spec is kept

This file is the index. Each ruling as it stands is one line here and in full in `player-pace-and-settings/rulings.md`; the history,
research and ports are in `player-pace-and-settings/history.md`. A change rewrites its line here and its ruling there.

## The rulings (in full: `player-pace-and-settings/rulings.md`)

- The Player's Piano sheet
- The Chord player has a piano (1. yes)
- Chords' chord names 44 high (2. yes)
- Hands stays Hands on the Chords page (3.1, the recommendation)
- Played through's bars are four-bar buttons (3.2 yes)
- The Player by Night (3.3 yes)
- Measured
- Piano
- Show the piano
- Range
- Labels
- Sound ›
- Above works on the Chords page's live 3D
- Measured
- Rows
- Spacing
- Corners
- Targets
- The transport's middle on the centre line
- Arrangement · Accompaniment drawn as Wait · Play
- The 2px inside a segmented track: the hairline design-consistency's spacing audit exempts
- The browser's default button padding (Share, More)
- The score's own engraving margins
- Content targets, still open: the beat strip's cells (36), the lyrics' chord names (25 by 21) and Played thr…
- Yamaha
- Synthesia
- Flat
- flowkey
- The menu is Parts,
- Each row is the hand's name
- The toolbar button names what sounds
- One picture per part, the same everywhere
- Each part is one card
- Sheet › Show is a card of switch rows,
- New boards
- the page's sand under the sheet, white groups with a hairline and no lift, rows of 16px text;
- a phone sheet's title centred with **Done** at its right (sky-deep), a laptop popover's title at its left;…
- the Chords switch (51 by 31, green when on), sentence-case captions ("Tempo", "Loop bars 5–8"), › as the ch…
- Wait
- Keyboard
- the loop's word when on is deep honey, the old orange's last use gone
- The bar's Close, views and gear are the Chords page's light glass on every view, the 3D keys included; the…
- The transport is the Chords bar's glass groups (Apple's toolbar, at most three groups, one primary): **Wait ·
- Transpose
- The chord names over the staff take the Chords page's book serif; taps leave no grey box and select no text…
- In the drawing the staff stays engraved in G; the key, the song's line and the lit keys follow Transpose
- Two tiles, **Wait** and **Play**, no group headers ("i don't like the mods titles")
- No Follow mode
- Practice never disables or hides one setting because of another; each works in both modes ("why it is disab…
- The meter and accents come from the score: no beat squares, no accent dots, no subdivision in the Player. T…
- References come from sheet-music players (Flat, forScore, MuseScore, Soundslice, flowkey), never recording
- References: flowkey sells each song in arrangements by level, Beginner · Intermediate · Advanced · Pro
- Will build: the Song gear holds two cards, a radio group: **Arrangement** with **Level** Beginner · Interme…
- Source: the app's own patterns, one implementation with Practice › Accompaniment: `entities/pattern` (53 bu…
- References: Band-in-a-Box's StylePicker (favourites, a genre/feel filter, a double-click preview; pgmusic.com
- Second pass ("research more and improve this"): the page now takes the shape of the app's own library
- Third pass ("make more like a library and better filtering and better structure, research properly")
- Will build: Back · **Pattern**; **Search patterns** (name and both hands' figures) and the **Sort and filter**
- The list by Book is folders (owner: "but what about foldable sections or folders"), each a card whose header
- No Voicing and no Swing
- Flat, for parts
- Sheet
- No cursor or scrolling settings
- Research: Chordify keeps a song's choices on the song (Transpose · Capo · Simplify tabs) and its acts in a…
- Will build: the drawer's head is the song, as a sheet in Chordify or Apple Music: a cover tile, **Amazing G…
- Practice, not Pace
- Recording: no settings
- Ask which view on open: dropped
- Hands skin tone: dropped
- Resume following after a scroll: dropped

## History (`player-pace-and-settings/history.md`)

- Source
- Research
- Will build (canvas, phone and laptop)
- The pedal (owner, 2026-11-07: "what is the purpose of this pedalling thing it is very weird")
- The song's versions (owner, 2026-11-07: "make the song versions more understandable … why is it so important")
- The keyboard's own button (owner, 2026-11-07: "make the keyboard settings more accessible like in the toolbar at
- The Keyboard panel, by what matters (owner, 2026-11-07: "refactor them properly and how they should look and what
- One home for a hand (owner, 2026-11-07: "I can disable the hand in the keyboard settings and also in the hands
- Keys: the learner's own piano (owner, 2026-11-07: "the piano range is not very understandable", then "I want the
- Note names and Keys on the 3D piano too (owner, 2026-11-07: "I want to be able to show the notes and change size
- Modes named for what happens (owner, 2026-11-07: "make more understandable and useful modes. look at all the
- Tempo for every mode that moves (owner, 2026-11-07: "make more understandable options, why only the play along has
- Wait for me keeps its settings; the metronome is the learner's (owner, 2026-11-07: "why the wait for me doesn't have
- The Sheet's own settings (found while checking)
- R37-1: what the app still has to port (audit of `main` b98aea88, 2026-11-07)
- Simple Pace, supersedes the three sections above (owner, 2026-11-07: "i don't like the mods titles and the tempo
- Two modes, Wait and Play (owner, 2026-11-07: "for me the in time and follow mode sounds the same or i don't
- No Follow; the tempo is the metronome's (owner, 2026-11-07: "no follow my tempo, the tempo can be set from
- The metronome one tap away (owner, 2026-11-07: "refactor the metronome settings and make it easier to enable")
- Pace in a musician's order (owner, 2026-11-07: "the order in the settings doesn't make sense and how the count in
- The Player's metronome is the Metronome tool's (owner, 2026-11-07: "but the tempo belongs to the metronome and i
- Metronome by relevance, its beats from the score (owner, 2026-11-07: "i don't like how the time signature or
- Independent settings, none disabled by another (owner, 2026-11-07: "now it is not understandable how the
- One Metronome group, sounds that work (owner, 2026-11-07: "but now the metronome sounds don't work and the names
- A professional metronome (owner, 2026-11-07: "still not good and make professional names ... research now how a
- References from sheet-music players, not recording software (owner, 2026-11-07: "but use examples for music and
- Versions chosen like the modes (owner, 2026-11-07: "make the versions switch like the mods switch")
- Open from research
- Decided against
- 3. Rejected
