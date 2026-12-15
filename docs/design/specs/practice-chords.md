# R39-5 · Chords, redesigned

Premium here means standing beside Piano Companion's and musicca's chord pages: the chord readable at a glance (name,
spelling, staff, keys), every choice one tap away in a picker with its whole list, and the chord sounding the moment it
changes.

Canvas: The ideal Piano Trainer, v16 (https://claude.ai/artifact/9J6uVajsp9EDULa5zsKwJH), boards Chords and
ChordsLaptop. Generator: `piano-data/design/canvas/chords.py` (run by `build.py`, last).

## How this spec is kept

This file is the index. Each ruling as it stands is one line here and in full in `practice-chords/rulings.md`; the history,
research and ports are in `practice-chords/history.md`. A change rewrites its line here and its ruling there.

## The rulings (in full: `practice-chords/rulings.md`)

- One chord, a clean page
- The Key drawer moves the one chord
- Canvas Version 109: the musician's words, suggestions only, nothing cut
- Canvas Version 102: no line under the chord's name
- Canvas Version 99: the hidden UI
- Canvas Version 98: scan first
- Canvas Version 96: Night, larger text, a keyboard unplugged, and the seven questions
- Canvas Version 94: the states nobody had drawn
- Canvas Version 91: one spacing scale, one card radius
- Canvas Version 90: the review's findings, the arpeggio on the staff, a note that sounds
- **v82 (canvas Version 83): the bar is symmetric and inside its margins; a board is looked at and checked be…
- **v62 (canvas Version 62): no staffs or label over the notes; Hand and Fingering in the Chord sheet; the ke…
- v54: the bar becomes Apple's glass groups; Play the one tinted action, standing alone
- v52: the inversion is its own stepper; one Play, its ⌄ choosing Block chord or Arpeggio
- **v31: Tensions go into the Chord sheet; the staff's choice sits on the staff; Practise is on the page; the…
- v32: no gear; the keyboard's own button; Hands inside Voicing; the fingering on the staff
- "now refactor the chords page from practice in the style of the songs player" (2026-11-08): the Chords page…
- One home for each setting
- Corners nest, and the chosen view stands out
- Apple's toolbar and segmented control
- Every control says, in words, what it is set to
- The inversion is in the chord's name; the bar is grouped by what it changes
- The page in three places: the chord is chosen on the chord, the bar plays it, the gear shows it
- No Inversions view
- Chord sheets read symbol first, and the Chords page's Chord type is filterable (canvas 148, "make better th…
- The chord list, checked against the owner's two books (canvas 149, "read this whether our chords are correc…
- Canvas Version 115: ♭ ♮ ♯ changes only the chosen letter; every move is spelled the way it goes
- Canvas Version 111: a chord's name changes it, the bar plays it; one Key drawer; the same picker for every…
- **Canvas Version 107: a letter and ♭ ♮ ♯ for a chord's root, the keyboard only for moving to a key, the key
- Canvas Version 106: one staff size, one octave root picker, a Transpose that reads
- Canvas Version 86: the chord's three edit options open real drawers; the hand is settled except the build
- Canvas Version 84: the hands can be hidden; labels in every view; the chord name reads as buttons
- v81 (canvas Version 81): design A is the Chords page; the bar's left button reads "Voicing"
- v80 (canvas Version 80): the redesign as two working designs side by side, to be picked from
- **v68 (canvas Version 68): more voicings, each checked against the transcripts; Arpeggio up and down; Scale…
- v61 (canvas Version 61; the staffs and label removed in v62): each bass note shows the chord it makes, draw…
- v60 (built on by v61) (canvas Version 60): choose the bass note; nothing moves
- v56 (canvas Version 56): the heading reads as a lead sheet: name, what it is, its inversion, its notes
- v45: every root starts in the octave from middle C
- v40: the root picker is two rows of six, as GarageBand's Key Signature
- v39: no "Add a note"; every extra note is a named chord in the Chord list
- "every chord type, fingering by hand and inversion, voicings to choose. Add, add2, add9 named as chords are…
- "A key or root is one of shared/ui/pickers": Root opens the root grid; "No strip hides options": no chip st…
- Fingers on the keys, by choice; Chords to transpose (canvas 151, "I want to have a fingerings option in the…
- Chords to transpose, chosen in the ink fill (canvas 153, "when It is white its means not selected and when…
- **Canvas Version 113: the name over its notes, every chord painted, nothing selected by a long press, an empty
- **Canvas Version 112: a chosen chord is coloured as the score colours a selection; the key is its own and c…
- **Canvas Version 110: each action beside what it acts on; keys by − / + and the keyboard; suggestions that
- Canvas Version 108: the chords as a lead sheet, nothing that moves the screen
- Canvas Version 89: Intervals is a fourth label, and several chords are written in their key
- Canvas Version 87: the staff is on the first screen, larger, and names its notes
- v35: fingering settings; the numbers beside the notes, per inversion
- v34: checked in the canvas's own runtime
- v33: one grand staff, one hand, the fingering engraved
- "No finger numbers on or under keys": the keys show only the chord's colours (right hand honey, left hand v…
- Canvas Version 104: the left hand low on roots and fifths, the right hand moving least
- **Canvas Version 103: the hands split as pianists play big chords; voicings by where they come from; the staff
- Canvas Version 88, and the app's hands: a resting finger hangs between its neighbours
- The hand's look is chosen (2026-11-09)
- Canvas Version 85: Piano settings rebuilt: a switch for on and off, two view cards, Hands inside 3D
- v79 (canvas Version 79): the 3D piano loads without the network; Hands is one button beside Play
- v78 (canvas Version 78): the app's own 3D hands play the chord; the hands control is the Player's
- v77 (canvas Version 77): the hands are at the keys
- v76 (canvas Version 76): finger numbers as the teaching sources draw them
- v74 (canvas Version 74): the staff shows how the chords connect; Practise is what the teachers drill
- v70 (canvas Version 70): two hand cards say what each hand plays, with which fingers
- v38: fingering where each picture is set; the hand on its own
- Practise on the topic's own page, results after the run, history in Profile (canvas 160, the grilling: "rem…
- A chord practised through the keys (canvas 150, "I selected the c seventh diminished chord and I want to be…
- Random chords' Roots on the page, no drawer (canvas 147, "no circle"): under Chord types and Inversions, a…
- Random chords has no piano button in its bar (canvas 142, "what Is the meaning on the piano settings in the…
- Random chords: chord types and roots, chosen apart (canvas 141, "I dont like this selected. look at the exa…
- **Canvas Version 105: no ties, the staff in C, Transpose moves the chords, adding stays open, Random chords…

## History (`practice-chords/history.md`)

- Today
- Will build (canvas row 2)
- Port from the board's code (2026-11-13, owner: "follow the design artifact and read its code")
- Port to the app (loop round 10, 2026-11-13)
- Chords: research for the redesign (2026-11-09)
- Settled with the owner before this research (grilling, rounds 1–2)
- Hand models
- How chord tools choose and show a chord
- Piano settings in other apps
- Platform guidance (Apple HIG)
- Two whole-page concepts proposed
- Not read
- The hand comparison (rendered 2026-11-09)
- Skin variants for the MakeHuman hand (rendered 2026-11-09)
- Smooth, non-photographic hand variants (rendered 2026-11-09)
- Chord detection and vocabulary (r61 research, built)
- 1. Detection
-     1.1 How each researched detector works
-     1.2 What ours does today
-     1.3 The algorithm to adopt (best of the four)
-     1.4 The cases, run
-     1.5 Tests to add
- 2. Vocabulary and spelling
-     2.1 Our vocabulary today
-     2.2 What the research covers and we lack
-     2.3 Symbol style: ours against the research
-     2.4 The finder names chords the parser cannot read
-     3.4 The fixture rows
- Decided against
