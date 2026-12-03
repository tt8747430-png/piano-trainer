# R39-5 · Chords, redesigned

Premium here means standing beside Piano Companion's and musicca's chord pages: the chord readable at a glance (name,
spelling, staff, keys), every choice one tap away in a picker with its whole list, and the chord sounding the moment it
changes.

Canvas: The ideal Piano Trainer, v16 (https://claude.ai/artifact/9J6uVajsp9EDULa5zsKwJH), boards Chords and
ChordsLaptop. Generator: `design/canvas/chords.py` (run by `build.py`, last).

## The rulings as they stand

### The page, its bar and its settings

- **One chord, a clean page** (owner, 2026-11-26: "remove all the thigns that i didnt asked for, make more clean interface"): the staff holds the one chord the pickers name, with no name over it, no + and no second bar; a run of chords is the Chord player's. On a laptop the staff and Practise in the Player stand side by side. Replaces the staff's + (Add a chord, the Next chord sheet) and "Practise these chords".

- **Canvas Version 109: the musician's words, suggestions only, nothing cut.** Owner: "use proper wordings like
  diatonically is more clear than in the key I thing. research more of how you should write text in the ui in
  professional way and read the skills and find contradictions in your instructions"; "I dont think triads or seventh
  are relevant in the next chords options, these are only suggestions and I dont want another chord picker beside the
  all chords page"; "I dont like the spacings between the close chord button and the chords name, they overlap"; "the
  staff is clipped in the key signature. make sure this doenst happen in the future".
  - The floating bar (Close position · Play · Hands) sits on solid page: the page fades out above it and nothing reads
    through behind its buttons.
  - The key signature's staff shows its whole clef, 92px high, so the sheet still fits "Written as".
  - The layout check now fails a drawing cut by its frame and text cut by a box that does not scroll; it caught the old
    clef (proved by restoring the old frame) and a 3D note name half cut at the piano's edge, now hidden off the view.
  - Why "In the key" was written: `ux-writing` said "prefer familiar and concrete words over jargon", which reads a
    musician's term as jargon and contradicts `CLAUDE.md` ("the musician's term always wins"). `ux-writing` now says so.

- **Canvas Version 102: no line under the chord's name.** Owner: "is it good that this text is there. I dont know if
  it is very good there: C major seventh · Close voicing". No: it repeated the pickers above it and the Voicing
  button below. Removed; the name in words ("C major seventh") is the chord type picker's tooltip and part of its
  spoken name, so it is still there for whoever looks for it. Taste rule: no explanation line under a control.

- **Canvas Version 99: the hidden UI.** Owner: three transcripts (the dashboard video's three tells, Tim Gabe on
  looking human-made, the seven things again). Tooltips on the icon-only controls (Back to Practice, Piano settings,
  Play as, Remove a chord), on a pointer only, after half a second, eased in; Back's starts at its own edge so it
  stays inside the screen. Checked and kept: the data drives the form (fingering digits tabular, the staff for the
  notes, chips for the voicings); rare actions low (Remove on the staff, Transpose in a sheet). The one decision only
  Piano Trainer would make on this page: the hands at the keys, playing the chord shown, its tones in their paints.

- **Canvas Version 98: scan first.** Owner: two transcripts from a UI-design channel ("weirdly perfect": edges,
  differentiated content, pictures over words, emphasis as a difference, no cards in cards; "every UI concept":
  signifiers, states, feedback, dark depth) and four Figma files, then "use the figma connector".
  - **Values on the rows:** Piano settings › Sound and MIDI keyboard show their value on the right: grey at the
    default ("Grand piano", "None"), ink once changed ("Lighter piano" offline, "Roland FP-30X" connected, which
    replaces the "Connected:" line).
  - **Every control answers:** hover on a pointer, pressed at 0.96 (the split Play darkens instead), a 2px Deep Sky
    focus ring for the keyboard (Night: Sky Light); nothing moves under reduced motion.
  - **Kept, checked:** edges (centred only the chord's name, which is the screen's one thing); pictures do the reading
    (staff, lit keys, hands); one honey control; by Night cards lighter than the page.
  - **The Figma files:** the connector reads only files already in Figma, by link; the `.fig` files could not be
    opened from here (`Swipe_Anims.fig` arrived cut off). Asked for their links.

- **Canvas Version 96: Night, larger text, a keyboard unplugged, and the seven questions.** Owner: "continue but I dont
  need the russsian now and also check this", with a transcript of a video on the seven things every good UI has (focal
  point, spacing scale, hierarchy by weight and colour, one accent, real content, matching details, motion from where
  the user acted).
  - **Night:** two new boards, "Chords, Night" phone and laptop, under "Practice by night". Every colour is the app's
    dark role (`src/styles/tokens.css`, `html[data-theme='dark']`): dusk papers, dusk ink, the keys' dusk ivory and
    felt, honey a step lower with its dark ink kept on Play, the switch knob the light thumb, a chosen segment raised a
    step lighter, shadows deeper. The chord paints stay as they are.
  - **Larger text (130%):** a States entry. The reading and every sheet scale as rem does in the app; the bar scales
    less (110%) so Voicing, Play and Hands still fit a phone; the staff card's head wraps, Add chord under the key.
  - **A MIDI keyboard unplugged while playing:** the toast "Roland FP-30X is not connected." (`common.midi.away`), and
    the same line on its row in Piano settings.
  - **Seven questions, answered on this page:** (1) one focal point: the chord's name over the hands, Play the one
    honey control: kept. (2) spacing: on 4/8 since Version 91: kept. (3) hierarchy: kept. (4) one accent: honey only
    on Play and what is chosen: kept. (5) **real content: fixed.** The caption over Practise was set in capitals, so
    "E♭m7" read "E♭M7", a different chord; it is now sentence case, "Practise E♭m7 in the Player". A chord symbol is
    never transformed. (6) details: 16 cards, one knob, one icon set: kept. (7) **motion: added.** There was none.
    Menus grow from the bar (160ms), the phone's sheets rise from the edge (280ms), the laptop's popovers grow from
    their side (180ms), the scrim fades, the toast slides up (220ms); all ease out, all leave at once, none under
    reduced motion.
  - **Not drawn:** Russian (not needed now, owner); keys played on a connected keyboard lighting the piano.

- **Canvas Version 94: the states nobody had drawn.** Owner: "continue with missing states". Found with
  `state-expander`, each said in the app's own words where it has them (`common.midi`, `player.handsAtKeys`,
  `settings.piano`).
  - **The hands, in the piano's place:** "Getting the hands ready…" while they load; "The hands didn't load." with
    Try again and Show the keys; "This device can't draw the hands." with Show the keys (which turns on 2D keys).
  - **MIDI keyboard,** a second line on its row in Piano settings: "No MIDI keyboard found." · "Connected: Roland
    FP-30X" · "This browser can't connect a MIDI keyboard." (an iPhone has no Web MIDI). Not asked yet: no line.
  - **Offline,** on the Sound row: "Offline: a lighter sampled piano plays". Sound never fails outright: the grand's
    samples download as each note is first played, and offline the lighter piano plays (Settings › Offline piano).
    The wording of this one line is new and wants the owner's eye.
  - **A toast with nothing to undo has no Undo,** and wraps inside the screen.
  - **A States tool** (dashed, outside the screen, top left of each board) switches the board into each state; it is
    the canvas's, not the app's.
  - **Not drawn then:** Russian, Night, large text, a keyboard lost mid-session; Night, large text and the lost
    keyboard are drawn in Version 96.

- **Canvas Version 91: one spacing scale, one card radius.** Owner, after a consistency audit of the page against
  its own tokens: "fix all".
  - **Spacing is on 4/8 steps** (4, 8, 12, 16, 24): the 5, 6, 7, 9, 10, 14, 18 and 22 are gone. Kept: 2 inside
    segmented rows (the hairline between segments, concentric with their 9-in-11 corners).
  - **Cards are 16 round everywhere:** the sheet's groups were 12 beside 16 cards.
  - **The switch knob** sits on the page's surface colour with an ink shadow; **no 800 weight;** "root position" in
    the name is exactly 16.
  - Applied to the Chords boards only; the other Practice boards still carry the shared kit's values.

- **Canvas Version 90: the review's findings, the arpeggio on the staff, a note that sounds.** Owner, after two
  reviews of the page (wording; accessibility, layout, type): "implement all you proposals".
  - **Wording:** the Piano sheet's switch is "Show the piano" (it sat under the title "Piano" saying "Piano");
    "+ Chord" is "Add chord"; Range's "Fit" is "Fit the chord"; Labels reads Note names · Degrees · Intervals · None
    again, in two rows of two.
  - **Targets 44 high:** key · Transpose, Add chord, the chord names over the staff, the Range and Labels segments.
  - **Sheets and menus by keyboard:** focus moves into the sheet, Tab stays in it, Escape closes it, focus returns to
    the button that opened it. A switch row is one control: the row is the switch and carries its name. The app's own
    sheet and switch must do the same when this is ported; check them then.
  - **Two hands fit the first screen on a phone:** the grand staff of one chord is drawn smaller, so the fingering
    line is no longer behind the Play bar.
  - **One type scale:** 11, 13, 14, 16 and the name's 44; 15 and 17 are gone from this page.
  - **Play as Arpeggio writes the chord as an arpeggio** (up, or up and down): the notes in a row, right-hand finger
    numbers over them, left-hand under, labels under each note (an interval under the step between two notes).
  - **A note sounds when tapped,** where the notes stand apart (the arpeggio). Stacked in a block chord the notes are
    17px apart, too close for a finger, so there the chord's name plays the chord. Owner's to say if that is enough.
  - **The "show on staff" circles in the Chord type drawer stay.**

- **v82 (canvas Version 83): the bar is symmetric and inside its margins; a board is looked at and checked before it
  is sent.** Owner, of v81's bar (the Voicing pill ran off the left edge and sat against Play): "can you look at the
  websites before you send them. use best design guidelines and skills we have to not run into such issues with
  paddings and voicing button placed weirdly".
  - **The bar:** Voicing · Play · Hands, the two side buttons the same width (68), each a symbol over its name, equal
    gaps (10 on a phone, 12 on a laptop), Play at the screen's centre, 16 from the edges. The page fades out under
    the bar so the staff never shows through it (the tab bar's rule, v24).
  - **Before every publish** (now in `redesigning-a-screen`): run `design/canvas/checks/layout_check.js` in the board
    in every state changed (controls inside the screen's margin, tap targets, a toolbar's gaps equal and its middle
    centred), then open the screenshots and look at the bar, the edges and each open menu, phone and laptop.

- **v62 (canvas Version 62): no staffs or label over the notes; Hand and Fingering in the Chord sheet; the keyboard
  button in the header, no gear.** Owner: "I dont like the bass note header and the staffs above the notes. remove
  them . and also put the hand settings and fingering settings in the chords pill after the voicing and the keyboard
  button move in the right header and the gear icon button removed".
  - The header: Back · Chords · the keyboard button on the right (opens Keyboard: Off · 2D, Keys, Labels, Connect a
    piano ›, All piano settings ›; on the laptop a popover under it). The gear and its Settings sheet are gone; it
    held only Hand and Finger numbers, which now live in the Chord sheet.

- **v54: the bar becomes Apple's glass groups; Play the one tinted action, standing alone.** Owner: "I dont like how
  this yellow button looks inside this toolbar. research the apple guidelines and improve".
  - Research (Apple, iOS 26 Liquid Glass; WWDC25 "Get to know the new design system" and "Build a UIKit app with the
    new design"; HIG Toolbars): items sit on glass in groups, a spacer starts a new group; only one primary action is
    prominent, tinted glass, in its own group on the trailing side; "when every element is tinted, nothing stands
    out". A filled button inside another capsule is the thing the guidelines avoid.

- **v52: the inversion is its own stepper; one Play, its ⌄ choosing Block chord or Arpeggio.** Owner: "the inversions
  can be interpreted as go to next chord like from c to c sharp, it is good but we should refactor them and make
  more clear. and also the toolbar it not that clear. I'd put the play together with the arpeggiate like merge them
  and we will have only the play button with this arrow to chose to play it in block or to arpeggiate it".
  - The bar: **Cmaj7 ⌃** · **[▶ Play chord | ⌄]** · keyboard. One honey split button: the main part plays; ⌄ opens a
    menu, **Block chord** ✓ · **Arpeggio**; picking one plays it and the button becomes **Play arpeggio**. Stop (■)
    while it sounds. The separate Arpeggio button is gone. A split button is the convention for one action with
    a choice of how (Apple's pull-down button; Material's split button).

- **v31: Tensions go into the Chord sheet; the staff's choice sits on the staff; Practise is on the page; the bar
  per Apple.** Owner: "Shall I? yes and i don't like how the bottom bar looks. research more the apple guidelines. and
  also the staff settings are not very good. and the practice in the player are too hidden".
  - **Practise Cmaj7 in the Player**, a card of three rows under the view: Arpeggio, up and down · Inversions, one
    after another · Chromatic walk. The gear no longer has Practise.

- **v32: no gear; the keyboard's own button; Hands inside Voicing; the fingering on the staff.** Owner: "but you
  didn't remove the old settings. and do we need share, and the keyboard settings in the header to hide and show the
  and all its settings including connect a piano. and also the hands settings are weird. and do we need the fingering
  or can be directly show this on the staff."
  - The gear and its Settings sheet go, with Share and ··· (More). The header holds Back and a **Keyboard** button:
    Show the keyboard, Keys (Chord · 61 · 88), Note names, Connect a piano ›, All piano settings ›.
  - **Fingering** as a view goes: the finger numbers stand beside the notes on the staff, as printed music does. The
    view switch goes with it; the page has one staff.

- "now refactor the chords page from practice in the style of the songs player" (2026-11-08): the Chords page takes
  the Player's shape, as drawn in R37 and merged in v15:
  - **At the top**, three glass controls: Back (to Practice) · the views · the gear (Chord settings). The views sit in
    the title's place (`TitleTabs`, owner 2026-11-13) and are **Staff · Inversions · Fingering · Tones**, words on both
    sizes (v18). Staff's one setting is in the gear (v17).
  - **The keys run edge to edge** under them, where the Player's keys are, the chord coloured by its role (root,
    3rd, 5th, 7th, tensions) and named on its keys; no finger numbers on the keys.
  - **The chord is the title**, as the song is: the symbol in serif, its full name, its inversion and voicing, its
    notes as coloured chips. The chosen view's content sits under it.
  - Every chord sounds when it changes and on Play; Arpeggio plays it broken.
  - On a laptop the whole screen is the page, as the Player's, with no sidebar; the sheets are popovers above the bar
    or under the gear.

- **One home for each setting** (owner, 2026-11-08: "we have now duplicate settings. research more and refactor").
  The audit of v16 found four: Inversion in three places (the Chord sheet, ‹ › on the bar, the Inversions view);
  Arpeggio split in two (on and off on the bar, its direction in the gear); All piano settings in the gear and in
  Keyboard; Play the chord when it changes in the gear, though the piano's page is its home. Now (v17):
  - **The piano's settings** are only behind Keyboard (Keys, Note names, Connect a piano ›, All piano settings ›).
    Play the chord when it changes stays on the piano's page, its one home.
  - Research: the Player's own rulings (one gear, the transport's buttons each opening their own sheet, the
    piano's settings behind Keyboard, view by view); Piano Companion keeps only display choices (staff and keyboard
    size) in its Settings and the chord's own choices on the chord page (App Store listing); CLAUDE.md, "each
    preference has one home; elsewhere a link row to it, never a second control".

- **Corners nest, and the chosen view stands out** (owner, 2026-11-08: "the inner corners doesn't match the
  roundness of the outer corners, and the toolbars names at the top aren't also very clear"). Every inner shape takes
  the outer radius less the inset: the bar is 68 tall with radius 34, so its buttons (56 tall, 6 in) are full pills
  at 28; on a laptop the 48 buttons are pills at 24; an inversion card's piano (12 in from a 16 corner) is 4. The
  views are named for what they show, Staff · Inversions · Fingering · Tensions (Tones read as a sound); the chosen
  one is ink with white text, the others ink on the sheet, so which view is on is seen at a glance.

- **Apple's toolbar and segmented control** (owner, 2026-11-08: "apple guidelines provide more guides to toolbars
  and to corners and their radius and buttons inside the toolbar … names are still not very clear or should they be
  icons instead"). Read: HIG Toolbars, Segmented controls, Buttons, Tab bars, SF Symbols
  (developer.apple.com/design/human-interface-guidelines). Taken, in its words:
  - "Prefer simple, recognizable symbols for items instead of text", "without borders"; "aim for a maximum of three"
    groups; "Only specify one primary action"; "Keep actions with text labels separate"; standard items "have corner
    radii that are concentric with bar corners"; a 44 by 44 hit region; capsules in a row.
  - Segmented: "all segments are usually equal in width", "either text or images — not a mix", "nouns", "no more than
    about five segments on iPhone"; it switches "closely related subviews".

- **Every control says, in words, what it is set to** (owner, 2026-11-08: "research more and refactor. make more
  clear"). Replaces the symbols-only phone bar of v20.
  - Research: NN/g's icon-usability study (Aurora Harley): "text labels are necessary to communicate the meaning and
    reduce ambiguity"; only home, print and search are read the same by everyone. Apple's tab bar: "Supply a symbol
    and a text label for each tab". Material 3's floating toolbar: actions icon-only or icon and label, stadium
    corners, 8 inside. Piano Companion plays a chord as a loop or an arpeggio, a choice beside the chord.

- **The inversion is in the chord's name; the bar is grouped by what it changes** (owner, 2026-11-08: "can you embed
  the inversions in the big chord name … how each element of the toolbar relates to each other is unclear: like the
  block chords or arpeggios change the player but they are in separate groups … research more on laws of proximity
  and other laws of ux ui"). Replaces v21's stepper under the name and its bar.
  - Research (lawsofux.com, after NN/g's Gestalt articles): Proximity, "objects that are near … tend to be grouped
    together … perceived to share similar functionality"; Common Region, "elements … sharing an area with a clearly
    defined boundary" read as a group; Similarity, alike things read as related; Uniform Connectedness, "group
    functions of a similar nature so they are visually connected"; Fitts, big, well-spaced targets; Jakob, the
    musician's slash chord, read everywhere else.

- **The page in three places: the chord is chosen on the chord, the bar plays it, the gear shows it** (owner,
  2026-11-08: "i dont like the bottom bar of the chords page, research more and improve the bottom bar. refactor
  the options properly and remove all the redundant things"). Replaces v18–v22's bars.
  - Research: Apple's toolbar items "act on content in the view"; "only specify one primary action"; a tab bar is
    for navigation, "not to provide actions"; segmented controls switch "closely related subviews". Laws of UX:
    proximity (a choice beside what it changes), Hick (fewer choices, faster), Fitts (two big targets in the thumb's
    reach). Piano Companion: "play a chord in the loop or arpeggio" (two ways of hearing, not a setting).

- **No Inversions view** (owner, 2026-11-08: "do we need this inversions when we already have them on piano?"). The
  big keys show the inversion you are on and ‹ › steps it; the view only added four small keyboards side by side.
  Views: **Staff · Fingering · Tensions**.

### The chord: its name, root, type and voicing

- Chord sheets read symbol first, and the Chords page's Chord type is filterable (canvas 148, "make better the sheets consistent with the chords finder so that first the chord names and then the their full name. and make also the chords in the chord finder filterable"): every chord row, on Chords and in Random chords' Chord types, is the symbol (Cmaj7), then its full name (C major seventh), then the mark on the right. The Chords page's Chord type sheet gets the chips Random chords has (All · Triads · Added notes · Sevenths · Extended · Altered), which stay put while the list scrolls; the sheet keeps its height while a chip filters it. Never a name before its symbol in a chord list.
- The chord list, checked against the owner's two books (canvas 149, "read this whether our chords are correct and also check the c major seventh sharp eleventh", then "fix all"): every chord was right by Chord Theory for Piano and Piano Chords Practice (pianochord.org). Cmaj7♯11 (C E G B F♯) moves from Extended to Altered, beside C7♯11, where the book files the ♯11 chords. Added: Cadd4 and Cm6/9 to Added notes, C9sus4 to Extended, C7♭5, C7♯5 and C13♭9 to Altered. 11ths and 13ths are shown as played (C11 without its 3rd, 13ths without the 5th and 11th), as both books play them; the app's chord table keeps them stacked in full, as the theory book first gives them, and the Chords page's port plays the played form.

- **Canvas Version 115: ♭ ♮ ♯ changes only the chosen letter; every move is spelled the way it goes.** Owner: "make
  the root key select drawer the selects flat or sharp or natural only change the current key and not all of them.
  and why when transposing from c i go to d flat and not to c sharp, fix this and all such issues".
  - One picker (Root, Key, Random chords' key): the letters are always plain, the chosen one wears its accidental;
    ♭ ♮ ♯ changes that letter alone, and one that makes no root or key for it (E♯, F♭, D♯ major, G♭ minor) is dimmed
    in place. A new letter starts natural. Replaces v112's letters renamed by the switch.
  - − / + spell the next key the way it moves: up in sharps (C → C♯ major), down in flats (D → D♭ major), the other
    spelling where that one is no key (D♯ major is E♭ major). Major | Minor keeps the pitch (D♭ major → C♯ minor).
  - Transposed chords are spelled from the new key's scale (C♯m7 in D major is F♯m7, not G♭m7); a chord outside the
    scale takes the key's side, and its enharmonic root where its own would need a double sharp or flat (A♭maj7 in
    G♯ minor, not G♯maj7 with F𝄪), except on the fifth degree (D♯7 in G♯ minor, as written). No chord takes E♯, B♯,
    F♭ or C♭ for its root (E♯m7 in C♯ major is written Fm7). A bass that is a chord tone keeps its spelling
    (C♯maj7/E♯).
  - Checked in the runtime: + twelve times from C through all twelve major keys back to C, − three times, Minor, a
    letter, ♯, and the Chromatic list.

- **Canvas Version 111: a chord's name changes it, the bar plays it; one Key drawer; the same picker for every root and key.**
  Owner: "when I click on the chord name on the staff I will get this next chord drawer to change the chord but clicking
  anywhere else would just work as now and play the chord or separate notes of it and the clicking on the chords doesnt
  work when only one chords it seams that it uses different controls with different features. fix this"; "I dont like
  the spacing here like the half of the sections is just empty"; "the transpose buttons still isnt very good. refactor
  it. I dont like how it sits there"; "I dont like how the staff jumps when clicking different chords"; "I would want to
  be able to switch between the d flat or C sharp major. look at the root key picker and also other options ... so they
  dont contradict each other ... I want more consistency"; "the remove buttons is ok but it could be better". Then:
  "research how the choosing sharp of flat applied to other chords like the e should remain e and not e sharp
  disabled. make more meaningful choices"; "the keys should change chromatically like on the keyboard and not how it
  works now with this button going up the circle of fifth".
  - The staff never scrolls when a chord is chosen; only when one is added, removed or played through. It runs the
    card's width (the laptop card is as wide as the list under it), a lone chord fits a phone, and its note names keep
    clear of the barline.

- **Canvas Version 107: a letter and ♭ ♮ ♯ for a chord's root, the keyboard only for moving to a key, the key
  signature stepped like Transpose.** Owner: "it is interesting for transpose but not for picking a chords. and I dont
  like the split note between the C sharp and d flat. look at the examples and websites and make best decisions. and
  the key change also doest make sense why you did like that. I want something like the transpose."
  - The chord's Root drawer: seven letters in a row, then ♭ | ♮ | ♯ under them, as a chord chart is written and as
    chart editors take a root (letter, then accidental). E♯, F♭, B♯ and C♭ are greyed out, never roots. Replaces R39-5's root grid for a chord's Root.
  - Replaces v106's split black keys, and its octave picker in the Root drawer.

- **Canvas Version 106: one staff size, one octave root picker, a Transpose that reads.** Owner, on the D♭ triad's
  staff: "I dont like how it scales and the staff is getting smaller and smaller and it is clipped. and the transpose
  buttons is not good and doenst make very much sense. like move cmaj7 to cmaj7 and other is not good and there is not
  possibility to switch between like the c sharp or d flat and such things. and in the chords picker it just lists all
  of this keys without good structure."
  - The staff keeps one size (1.5× on a phone, 1.75× on a laptop): more chords make it scroll sideways, never shrink.
    Nothing is clipped above the clef. The chord shown is scrolled into view, and the + with it when it is the last.
  - A key is written as musicians write it: D♭m7 sits in C♯ minor for Next chord, never "D♭ minor" with B𝄫maj7.

- **Canvas Version 86: the chord's three edit options open real drawers; the hand is settled except the build.**
  Owner: "I want the chord edit options to get real drawers. use proper skills to do things and to prevent all the
  weird paddings and looks. also only the medium light as default. 2. yes enough. 3. not build yet".
  - **Drawers, not floating menus:** tapping `C`, `maj7` or the bass part opens a bottom sheet on a phone (grabber,
    title, Done) and a titled popover on a laptop: **Root** (17 spellings as tiles, six a row), **Chord type** (the
    whole grouped list, Triads to Altered, each row its symbol, name and the staff's check), **In the bass** (Root
    position · 1st inversion · G♭ in the bass …). A pick applies at once, the piano and name change behind the
    drawer, and the drawer stays until Done. Replaces Version 80's floating menus and "More chord types…".
  - **Checked:** the layout check in seven states on the phone and three on the laptop, then looked at; the chord
    symbols got a wider column (96) so "E♭m(add9)" no longer runs into its name.
  - **The hand:** S3; **medium-light (#d9a77f) is the default skin tone**; 53,774 triangles a hand is enough, with a
    lighter level for slow phones; **not to be built yet**: no app code for the hand until the owner says so.

- **Canvas Version 84: the hands can be hidden; labels in every view; the chord name reads as buttons.** Owner: "I
  want to be able to hide the hands from the 3d piano. make proper settings. and I dont like the labels settings and
  that they are only available in 2d and refactor them also properly how do we need them and are the options
  relevant or good. make the chord that it is editable more clear". Of the hand model: "I dont want such realistic
  hand texture but it should feel real and have as many triangles as possible" (renders in progress).
  - **Labels work in every view:** **Note names · Degrees · None**. On the 3D piano each sounding key carries a small
    round label at its far end, above the hands, in the key's colour; on the 2D keys the label is on the key.
    **Degrees** counts chord tones as chord symbols do, 1 ♭3 5 ♭7 9 (Gorshkov, 01-seventh-chords), replacing "Chord
    tones" (R 3 5 7), which hid the flat of a minor third or seventh. Finger numbers stay out (standing rule).
  - **The chord name is three pop-up buttons that look like buttons:** each part a filled pill with the up-down
    chevrons, 48 high, a gap between them: `C ⌃⌄` `maj7 ⌃⌄` `root position ⌃⌄` (Apple HIG, pop-up buttons). The
    underline alone did not say "tap me".
  - **App note:** labels over the 3D keys and keys coloured per chord tone are two small options the Player's stage
    does not have yet; the canvas builds the stage with them patched in (`pthands_vite.config.mjs`).

- **v81 (canvas Version 81): design A is the Chords page; the bar's left button reads "Voicing".** Owner: "I like the
  design a with the tappable chord but I dont like how the voicing button looks because it is a little bit unclear
  especially on the close voicing it looks like a close button." And of the hands: "I like the third but make a
  better and more beautiful skin texture."
  - **A is chosen:** the chord name as three pop-up buttons (root, chord type, the note in the bass). B, the chord
    shelf, is removed from the canvas and not to be redrawn.

- **v80 (canvas Version 80): the redesign as two working designs side by side, to be picked from.** After the owner's
  answers to three rounds of questions (`design/specs/practice-chords.md` has them): "1. yes 2. yes 3. yes. 4. yes . yes" to
  drawing both, the hand comparison, the piano settings, fingering in words and the research budget. **Open: A or B.**
  - **Shared by both:** the 3D piano on top, pressed keys coloured per chord tone (the stage built with one
    expression swapped, `pthands_vite.config.mjs`); fact rows **Notes · Right hand · Left hand** with the finger
    numbers in words; the staff card; Practise; Play with the Hands button; the piano button top right.
  - **A, "the name is the control"** (Chords, ChordsLaptop): the chord name is three pop-up buttons read as one
    symbol, `C` `maj7` `/E`: **Root** (17 spellings as tiles), **Chord type** (Triads, Sevenths, then "More chord
    types…" to the full list), **In the bass** (Root position · 1st inversion · E in the bass …). The bar: Voicing ·
    Play · Hands. The note circles and the chord sheet are gone.
  - **Firecrawl:** about 50 credits a research round; no PDF extraction unless asked.

- **v68 (canvas Version 68): more voicings, each checked against the transcripts; Arpeggio up and down; Scales in
  all 15 keys; no altered chord.** Owner: "1. dont understand the question. 2. yes I want more voicings and also
  check that our current are correct are match the researches you did from the transcriptions 3. yes up and down.
  yes for the scales. and leave out the alt"
  - **Q1 answered, nothing changes:** C11 is already voiced 1-5-♭7-9-11 with no 3rd, as pianists play it, since
    "avoid the 11th over a major 3rd" (watch-later/008 @05:24); m11 keeps its minor 3rd, which is fine.
  - **The voicings we had, checked:** Close, Drop 2 (exercises/017), Drop 3 and Shell (exercises/148 @02:07,
    exercises/116 @29:11) match. **Fixed:** Rootless A and B on a dominant now use the 13th in place of the 5th
    (C9 A = E A B♭ D): "the 5th becomes the 13th on a dominant" (exercises/116 @31:17; jps-podcast/292 @02:10,
    G7 = 7-9-3-13).
  - **Four voicings added**, each for both hands (choosing one sets Hand to Both, root position):
    - **Spread:** root and 7th low, 3rd, 5th (13th on a dominant) and 9th above (jps-podcast/245 @12:32; piano/369
      @43:49).
    - **So What:** three 4ths and a major 3rd on top; minor sevenths only. Dm7 = D3 G3 C4 | F4 A4
      (watch-later/008 @07:00).
    - **Kenny Barron:** 1-5-9 under ♭3-♭7-11; minor sevenths only (watch-later/008 @07:00).
    - **Upper structure:** the major triad a tone up over 3rd and 7th; dominant sevenths only. C7 = E3 B♭3 | D4 F♯4
      A4 (exercises/069, two stacked triads). Greyed in the list where the chord does not take it.
  - **Play menu:** Block chord · Arpeggio · **Arpeggio up and down**; All chords, in order with two or more.
  - **Altered chord (C7alt): left out**, at the owner's word.
  - **Scales:** the tonic is a letter plus a tap-again accidental, offering only the 15 keys each scale has a key
    signature for (G♭ major, F♯ minor; no D♯ major); the staff draws the key signature, accidentals only where the
    key does not give them; note names spelled for the key (C♭ in G♭ major, E♯ in F♯ harmonic minor); the Chords
    tab's triads built from the scale with roman numerals (i ii° III in minor; ♭III ♭VII in modes). One root picker,
    shared by Chords and Scales.

- **v61 (canvas Version 61; the staffs and label removed in v62): each bass note shows the chord it makes, drawn as a textbook draws inversions.** Owner
  on v60: "better but still could be more creative and research more and improve it".
  - The slash in the name takes the bass note's colour (Cmaj7/**E** in the 3rd's blue, /**G** in the 5th's green),
    so the name, the chosen note, the keys and the staff all say the same thing.
  - Research: musictheorylessons.net (inversions named by position, notes set out as a table; its worksheets mix
    "root position with 1st and 2nd inversions, and 3rd inversion for 7th chords"); Chord Trainer's chord builder
    (piano-data/reference-apps/chord-trainer 04–09: Root position · 1st inversion · 2nd inversion chips with the
    inversion's pitches under them, G4 C5 F5, and the chord on a staff); the slash-chords lesson in
    piano-data/transcriptions (005: "a slash chord … simply means there's a different note in the bass than the
    root"). pianochord.org and scales-chords.com refused automated reading, so they were not used.

- **v60 (built on by v61) (canvas Version 60): choose the bass note; nothing moves.** Owner on v59's stack: "I dont like this. it
  still moves too much and is not good. make something new that is more stable and more understandable".
  - Gone: v59's stack and its arc. Never redrawn for the inversion: tabs or a segmented track (v26, v57), a
    pull-down (v56), ‹ › (v22), a stepper pill (v52), a ring (v58), a moving stack (v59).

- **v56 (canvas Version 56): the heading reads as a lead sheet: name, what it is, its inversion, its notes.** Owner,
  with a screenshot of D♭maj7: "I dont like inversions and the chips how they look. I dont like how this section
  looks. improve and make it better. research and use all nedded guidelines and skills".
  - The name: the accidental drawn as music (Noto Music, raised, 0.78 of the letter), as a lead sheet sets D♭maj7;
    before, the serif had no ♭ and a fallback glyph stood apart from the D.
  - Skills applied: impeccable's craft floor (one type scale, no decoration without information), Apple's
    pop-up button and menus, Laws of UX (Proximity: the inversion sits with the name it changes; Jakob: the lead
    sheet's symbol).

- **v45: every root starts in the octave from middle C.** Owner: "why some chords like the f sharp are shown one
  octave lower".
  - Before, roots F♯ to B started an octave down (F♯3 to B3) to keep the chord near the middle; the jump between F
    and F♯ read as a mistake. Now C4 to B4 holds every root, as chord charts draw root position; the chord climbs
    with the root, and Both hands still adds the left hand an octave below.

- **v40: the root picker is two rows of six, as GarageBand's Key Signature.** Owner (with a GarageBand screenshot):
  "look at these notes grid , but i dont think we need the major minor switch here and the follow songs key".
  - The 4 × 3 grid of boxed buttons becomes two segmented tracks, C to F and F♯ to B, the chosen note a raised
    thumb on the track. One implementation (`ROOTGRID` in `kit.py`): Scales' Tonic, Intervals' From, a
    progression's and an exercise's Key. _(Chords' Root: letter and accidental since v41.)_
  - Not taken from GarageBand: the major | minor switch (the chord or scale list already says which) and Follow Song
    Key (a recording setting; no recordings here), nor the explanation lines under them.

- **v39: no "Add a note"; every extra note is a named chord in the Chord list.** Owner: "I dont like this add a note
  how this looks, and is not understandable and I would like you to refactor them. search more and refactor them
  properly and make more clear".
  - The chips (add 9 D, add ♯11 F♯, add 13 A, a struck-through 11 F) are gone, and so are the avoid notes. Two
    reasons: a chip read "add 9 D" names neither a chord nor an action a musician says, and most of them made a
    chord the list already had (Cmaj7 add 9 = Cmaj9), so they were a second way to the same thing.
  - The Chord list gains what only the chips reached: **Extended** gains Cmaj7♯11; a new group, **Altered**, holds
    C7♭9, C7♯9, C7♯11, C7♭13, each with its full name (C dominant seventh, flat ninth). The Chord sheet is Root,
    Chord ›, Voicing ›, nothing else.
  - Research: iReal Pro picks a chord as root plus one quality from a list in which 7♭9, 7♯9, 7♯11 and 7♭13 are
    qualities of their own (irealpro.com/learn/chord-symbols). Piano Companion's chord dictionary is root, then a
    chord type, which then shows its notes and fingering; an extra type is added to the list, never built from
    add-ons (blog.songtive.com/?p=1272, ?p=858).
  - Which note clashes (the avoid note) is theory for a lesson, not a control.
  - Fixed on the way: the staff's finger digits 2 to 5 were centred, 1 was not; all now start beside the note.

- "every chord type, fingering by hand and inversion, voicings to choose. Add, add2, add9 named as chords are": the
  Chord picker lists Triads, Added notes (add2, add9, madd9, 6, m6), Sevenths and Extended (9 to 13), each by its symbol
  on the root chosen and its full name; Voicing is a picker of its own; Fingering is a table by hand.
- "A key or root is one of shared/ui/pickers": Root opens the root grid; "No strip hides options": no chip strips.

### The staff and the key

- Fingers on the keys, by choice; Chords to transpose (canvas 151, "I want to have a fingerings option in the piano labels. and also the keep all, transpose all is not clear what it means rewrite it"): the piano's Labels are Note names · Degrees · Intervals · Fingers · None, two rows (three over two) so none is cut; Fingers puts each note's finger on its key, the same numbers as the Fingering table. In the Key sheet the chords are "Chords to transpose", "3 of 4" and Select all / Clear all, as every checkbox list; a chord left out says "Stays". Replaces "Transpose with the key" with Keep all / Transpose all. Replaces v90's Labels in two rows of two.
- Chords to transpose, chosen in the ink fill (canvas 153, "when It is white its means not selected and when selected it should change color"; owner 2026-11-13, the ink fill over honey): a chord chosen to transpose has the chosen look of every choice (the chosen fill, ink, an umber tick in its corner); one not chosen is plain white with a hairline. "Stays" is gone. Honey stays the page's one main action.

- **Canvas Version 113: the name over its notes, every chord painted, nothing selected by a long press, an empty
  state with a way on, a simpler Key.** Owner, with four phone screenshots: "the chord name and the chord alignment
  is still not correct. and the empty state is looking weird. and i dont like now that other chords are not colored
  like this. and also you could further improve the key transpose: i like it, but it can be more intuitive and simple
  and use best practices and skills".
  - Every chord keeps its chord-tone paints; the chosen one is ringed (stroke and accidentals) and its name is ring.
  - A tap never selects the name's text or flashes Safari's grey box (`-webkit-tap-highlight-color`, `user-select`,
    `-webkit-touch-callout` on buttons). The staff's + is isolated inside its card, so Safari no longer paints it
    over a sheet.
  - Laptop: the Key popover opens left of the staff card, so the whole staff, its signature and the kept chord stay in
    sight while the key changes.

- **Canvas Version 112: a chosen chord is coloured as the score colours a selection; the key is its own and carries the
  chords you choose.** Owner: "clicking on the chord, feels more like clicking on a button that on a chord and look how
  our real app does this in the player or editor. and also i dont like how this c major label is there, and the
  explanations for the staff with these 1 shar or this, i dont like this. and the switches between the shapr or flat
  dont change the relevant keys, d remains d and not d flat f for example must remain f and not f flat. and also
  signature on the key switch is not understandable. this is a transpose for the key so it should transpose naturally
  the key. we need to find a way to take the chords as well, like a select section in this drawer or something else."
  - No label over the clef: the clef and its signature open Key where they print ("Key: C major" as its tooltip and
    spoken name).
  - The key is its own: C major at the start (the staff in C, v105), its signature always drawn, changed only in the
    Key drawer. No "Key signature on the staff" switch, no "1 flat" words, no "Original key" line.
  - The Key drawer: − [the signature drawn, "D major"] + (half steps) · Major | Minor · the letters and ♭ ♮ ♯ ·
    **Chords to transpose**, every chord on the staff a tile with a check, all chosen at first, "Select all | Select
    none". Changing the key moves the chosen chords with it, as MuseScore's Transpose to key with "Transpose chord
    symbols" (handbook.musescore.org, Transposition); the others stay and are written against the new signature; with
    none chosen only the key changes.

- **Canvas Version 110: each action beside what it acts on; keys by − / + and the keyboard; suggestions that
  leave.** Owner: "should be made more clear how this buttons in the bottom of the staff relate to the chords"; "I like
  the key signature approach better with the d flat or c sharp with these major minor but I dont like how we need to
  switch these d flat of C sharp in written as row"; "the list of the chords should be exclusive ... when I add a chord
  from the list it disappears ... like filter chips"; "I would like such plus or minus buttons also in the key
  signature controls"; "I also dont like how this row with multiple chords looks"; "this first chord on is also not
  very understandable and clear".
  - ♭ ♮ ♯ come from the app's Text Accidentals font (src/styles/fonts), embedded in each board: Safari's fallback had set
    "D ♭maj7" apart.

- **Canvas Version 108: the chords as a lead sheet, nothing that moves the screen.** Owner: "I dont like such
  controls or options that change the ui so radically like when I click on the d flat or c sharp It changes the layout
  and the whole piano keyboard is lifted up and this back to cmaj7 I also dont like very much. I also dont like how this
  looks or interacts like only this pill is clickable and not the whole chord or note and also this chips I dont like
  very much like better the whole chord with this name selected properly or maybe something else." And: "the key change
  is not the clear and understandable and also the ordering of the option in the settings i dont like. this menu was for
  the keyboard settings and now we have two mixed things there"; "I dont like how all the elements are disappearing
  when disable the piano"; "alway check that the text is not exceeding its barrier"; the range strip "should also be
  dragable"; the next chord "of its family like chromatically ... and maybe also diatonically"; "any chord is not very
  good text".
  - Nothing appears or vanishes under a finger: "Written as" keeps its row (hidden on a white key); "Back to Cmaj7" and
    "No key signature" are gone (the original key is one tap on the keyboard picker; C major is the C key); the Next
    chord sheet keeps one height across In the key | Chromatic.
  - The Keyboard sheet holds only the keyboard (Show the piano; 3D piano with Hands on the keys, or 2D keys; Range;
    Labels; Sound; MIDI keyboard). The key signature is the clef's own, chosen as a key with Major | Minor and drawn.
  - Show the piano off dims the piano's settings in place (40 %, not tappable), never hides them. Replaces Version 85's settings not shown with the piano off.
  - Range: a strip of the 88 keys, dragged or moved with the arrow keys, and Fit the chord | 2 octaves | 4 octaves; a
    fixed range starts and ends on white keys ("C2 – B3"). The 3D camera draws a white key no smaller than 22 px, so a
    phone shows about two and a half octaves and follows the hands past that; 4 octaves fits whole on a laptop.
  - The layout check now fails any button whose text runs past its edge.

- **Canvas Version 89: Intervals is a fourth label, and several chords are written in their key.** Owner, answering
  the staff questions: "3. intervals is good. .4. yes".
  - **Labels: Notes · Degrees · Intervals · None** (one setting for the keys and the staff). Intervals are spelled
    from the notes as written (C to E♭ is m3, C to D♯ is A2): on the staff each sits between the two notes it
    measures; on the keys each hand's lowest note keeps its name and every other key shows its interval from the key
    under it. "Note names" is now "Notes", so four choices fit the row on a phone.
  - **Fixed on the way:** labels over neighbouring keys (D and E♭) no longer cover each other; chord names over the
    staff are smaller with several chords so they do not run together; a long staff scrolls to the chord shown.

- **Canvas Version 87: the staff is on the first screen, larger, and names its notes.** Owner: "the staff is very
  important and now the user needs to scroll to see it fully. how can we improve this and maybe make the staff have
  more features and things to show".
  - **It fits without scrolling on a phone,** in every hands setting: the piano is 220 high (was 250); the separate
    Notes · Right hand card is gone; **only the staves in use are drawn** (a right-hand chord shows the treble staff
    alone, a left-hand chord the bass alone, both hands the grand staff).
  - **One chord is drawn larger** (the staff is the page's second picture after the piano).
  - **The Labels setting names the notes on the staff too:** Note names (C E G B) or Degrees (1 3 5 7) left of each
    notehead, the finger numbers on the right; one setting for the keys and the staff. With several chords on the
    staff the labels step aside for the voice-leading lines.
  - **Fingering in words** is one quiet line under the staff ("Right hand 1 2 3 5"), no longer a card of its own. Replaces R39-5's Fingering table by hand.

- **v35: fingering settings; the numbers beside the notes, per inversion.** Owner: "i want fingering settings, and
  research more and look at the examples where the fingering should be".
  - Reference: Vita Piano's chord pages (`piano-data/web-references/saved-pages/vita-piano/the-d-major-chord.webarchive`;
    drawing `ref-vita-piano-d-major.png`). Each inversion has its own chart: the grand staff with the right hand's
    chord on the treble and the same chord an octave lower in the left hand on the bass, a finger number beside each
    note to the right of the chord; the keys carry the numbers too. Its table: root RH 1 3 5 / LH 5 3 1; 1st inversion
    RH 1 2 5 / LH 5 3 1; 2nd inversion RH 1 3 5 / LH 5 2 1. Chordify, Journey's chord builder and Ultimate Piano show no
    chord fingering (Ultimate Piano's numbers under the keys are scale degrees).
  - On the staff each number stands beside its note, right of the chord. Triads take Vita Piano's table; four-note
    chords put adjacent fingers on the 2nd (Cmaj7/E right hand 1 2 4 5); five notes 1 2 3 4 5.

- **v34: checked in the canvas's own runtime.** Owner: "the settings arent working and the fingering still doesn't
  work and where are its settings". Two faults the local renderer hid:
  - A value inside SVG `<text>` is drawn by the canvas as an HTML span, which SVG does not show: the finger numbers,
    the staff's sharps and flats, and the Circle of fifths' key names were missing. Each is now literal text (one
    `sc-if` per value), or HTML over the drawing.
  - Show the keyboard's condition was written with single braces, so it was always true. Fixed.
  - Every board is now checked with `design/canvas/realrt.mjs`, the canvas's own runtime (read from the
    artifact, `RT=` its path), before a publish.
  - The fingering has no settings: it is shown, as in printed music.

- **v33: one grand staff, one hand, the fingering engraved.** Owner: "the fingering doesn't work, and the both clefs
  and treble clef setting are weird, why do we need them. and the bass in the left hand, how does this work, this
  setting is also weird".
  - Bass in the left hand goes: it put the root under every chord, so Cmaj7/E had C in the bass, against the slash.
    The chord is one hand's shape; the inversion is that shape. Voicing is the list alone.
  - The fingering is stacked as engraved, the top number for the top note: above the treble staff when the chord
    reaches it, under the bass staff when it sits low. The staff's height fits it.

### The hands, the fingering and the piano

- "No finger numbers on or under keys": the keys show only the chord's colours (right hand honey, left hand violet)
  and C4; the fingers are in the Fingering table, each over its note. Amended by canvas 151: the fingers may be shown on the keys when the learner picks Fingers in the piano's Labels; never by default.

- **Canvas Version 104: the left hand low on roots and fifths, the right hand moving least.** Owner: four
  pianochord.org pages, no words (Chord Trainer, Chord Progression Explorer, PlayAlong Studio progressions and
  arpeggios). Taken from the Explorer's "How should I play these on piano?": "left hand playing root–5th or
  root–5th–octave in the low–mid register (about C2–A2) and right hand playing close voicings that feature the 3rd
  and 7th… Use inversions to decrease the hand movements… Cmaj7 – Am7 – Dm7 – G7: right hand stacks [B E G], [G C
  E], [C F A], [B F G]; left hand plays roots and fifths"; and for a slash chord, "the note after the slash in the
  left hand as the bass and the chord before the slash in the right hand", as v103 already did.
  - The left hand's root now sits C2 to B2 (was F2 to E3).
  - A four-note chord in both hands leaves its root to the left hand: Cmaj7 = C2 G2 | E4 G4 B4.
  - Not taken: the Chord Trainer's info line ("Basic C major triad in close position"), since we never put an
    explanation line under a control; its random Next with tags is the Quiz's, and PlayAlong's count-in and
    highlighted bar are already the Player's.

- **Canvas Version 103: the hands split as pianists play big chords; voicings by where they come from; the staff
  without buttons.** Owner: "also I dont like that the voicings button is always the same and the user doesnt see
  what voicing he has picked but be careful with the changing the name because it might look like close button when
  choosing close voicing. and also the voicing still dont make very much sense how they are ordered and how should
  they correctly be like what are my voicing or what are from the music theory and what from other cources. also the
  two hands still dont work like it should like the cm11 chords are not correct and all other big chords. research
  more and make correct chords and correct split for the hands. and also I dont like the transpose button and the
  add chord buttons and that we have so much space left above the staff and chord name". With pianochord.org's
  and Musicca's Cm11 pages.
  - **One hand** plays every chord inside a ninth: past four notes the perfect 5th goes first ("the fifth (G) is
    often omitted", Musicca), then the 9th under an 11th or 13th (Cm11(no9), pianochord.org), and a note still out
    of reach comes down an octave. Cm11 = C E♭ F B♭, exactly pianochord.org's voicing; C13 = C E A B♭; C9 = C E B♭ D.
  - **Both hands:** the left hand the bass, the right the chord. Up to four notes, root and 5th below and the whole
    chord above (Cmaj7 = C3 G3 | C4 E4 G4 B4); more, root and 5th below and the rest above (Cm11 = C3 G3 | E♭4 F4 B♭4
    D5, C9 = C3 G3 | E4 B♭4 D5); with a 13th the 7th goes below (C13 = C3 B♭3 | E4 A4 D5). Another bass is the left
    hand's alone (C/E = E3 | E4 G4 C5). The left hand's root sits F2 to E3, never over middle C. Before, Both doubled
    the whole chord an octave down, so Cm11 needed an eleventh in each hand. The left hand's Chord · Root choice is gone.
  - **The voicing list in three groups by source:** Music theory (Close position, Drop 2, Drop 3), Jazz piano (Shell,
    Rootless A and B, Spread, So What, Kenny Barron, Upper structure: Levine and the jazz transcripts), Gorshkov's
    course, which is in Learn (Bass and chord: "с басом в левой и в правой — септаккорд", 02-ninth-chords p. 4; Two
    triads, for m11: "состоит из двух простых — до минорного и си♭ мажорного трезвучий", extra-jazz-voicings p. 3;
    his Cm11 in fifths is the Kenny Barron voicing). Only the voicings this chord takes are listed; each row's
    second line is its formula for this chord, hands split by a bar (Spread on Cm7: 1 ♭7 | ♭3 5 9). Drop 2 and Drop 3
    are two-handed: the dropped note is the left hand's.
  - **The Voicing button names the voicing,** under a picture of its notes on a little staff. The default is called
    **Close position**, the musician's name, so it never reads as a close button.
  - **The staff has no buttons above it.** Add a chord is the empty place on the staff where the next chord will stand,
    a dashed circle with a +; Transpose is the key's name over the clef, shown once the staff holds two chords (one
    chord is transposed with its root picker). A single chord has no name above the staff: the pickers above say it.
    The space above the top line is cut from 26 to 12 units.

- **Canvas Version 88, and the app's hands: a resting finger hangs between its neighbours.** Owner, of F♯maj7 on the
  3D piano: "something is not correct with the third finger in the model look here". The 3rd was right, on C♯; the
  4th, with nothing to play, hovered at its fixed five-finger place, which fell beside C♯, so two fingertips sat on
  one key. Fixed in the app's model (`src/widgets/piano-hands/model/choreography.ts`, ADR 0117), since the canvas
  runs it: a finger with nothing to play goes half-way between the fingers either side of it that hold keys. The
  Player gets the same fix.

- **The hand's look is chosen (2026-11-09):** owner, of the v84 hand-smooth drawing: "I like the s3 medium
  light". S3: the MakeHuman hand (CC0) smoothed to 53,774 triangles, a painted skin with no photo (rosier tips and
  knuckles, plain lighter glossy nails), shown in the medium-light tone (#d9a77f). S4 and the photographic skins are
  not to be drawn again. **Open:** whether medium-light becomes the default tone, whether 53,774 triangles a hand is
  enough, and the "ok" to build it into the app (re-rig to the app's joints, re-tune the poses).

- **Canvas Version 85: Piano settings rebuilt: a switch for on and off, two view cards, Hands inside 3D.** Owner: "I
  dont want a fourth option I want to be able to show them from the 3d keys options. and these piano table options
  still have padding issues. use proper skills to prevent such things. and research more how a off options should
  be made." Replaces Version 84's four tiles (3D with hands · 3D keys · 2D keys · Off), not to be redrawn.
  - **Off is a switch, not an option among pictures.** Top row: **Piano** with a switch. Apple HIG, Toggles: "A toggle
    lets people choose between a pair of opposing states, like on and off"; "Use the switch toggle style only in a
    list row"; a switch suits turning "on or off a group of settings". NN/g, Toggle-Switch Guidelines: toggles are
    for on/off and "should take immediate effect". With the piano off, its view, range and labels are not shown,
    since they have nothing to act on (iOS's own pattern); Sound and MIDI keyboard stay.
  - **View is two radio cards,** each a picture, its name and a round check: **3D piano** · **2D keys**. The chosen
    3D card holds its own switch, **Hands on the keys** (the owner's radio-card rule: a card holds its own control).
  - **Range** and **Labels** each take a full-width row, the label over its control. Labels beside its segments left
    "Note names" 2.6px outside its segment.
  - **How it was checked:** the layout check now also fails a label closer than 6px to its control's edge; it found
    the Labels overflow. Run in 11 states on the phone and 2 on the laptop, piano on and off, then looked at.
    `baseline-ui` and `make-interfaces-feel-better` applied: concentric corners (card 16 = picture 6 + padding 10),
    rows 48 high or more, tabular numerals in the range caption.

- **v79 (canvas Version 79): the 3D piano loads without the network; Hands is one button beside Play.** Owner: "the
  page still has bugs and the 3d piano doenst work and I dont like the hand controls and settings. research more and
  refactor and improve it". Replaces v78's Left · Both · Right row and the "Left hand plays the Chord | Root" row.
  - **The 3D piano:** the hand models were fetched from data URLs, which a published page may refuse; they are now
    decoded and parsed in place, with no request. Checked under a policy that allows no connection at all. If 3D
    still cannot be drawn the page shows the flat keys.
  - **Hands:** one round button at the right of Play, its icon the hands that play; it opens **Both hands · Right
    hand · Left hand**, each with its icon and a check: flowkey's "Select a Hand" ("Practice right and left hands
    separately", flowkey.com; piano-data/reference-apps/flowkey/008-player-hands-menu.png: Right Hand · Left Hand ·
    Both Hands). The dock reads chord · Play · hands, Play at the centre.
  - **Nothing under the piano** but the chord's name: no row of hand controls on the page.

- **v78 (canvas Version 78): the app's own 3D hands play the chord; the hands control is the Player's.** Owner, of
  v77's drawn hands: "DONT you see how awful this looks, can you make proper implementations like the 3d piano does
  and the left and right hand settings refactored." Replaces every drawn hand (v72–v77) and the hand cards.
  - **The piano at the top is the Player's 3D piano, live:** the app's stage itself (`createStage`,
    src/widgets/piano-hands: its keyboard, hand models, pose table and choreography), bundled and run in the board,
    so the hands are the real ones, each finger on its key by the chord's fingering; it follows root, chord,
    inversion, voicing and hands. Keys under a hand take that hand's colour (right brick, left lilac), as in the
    Player. One implementation: the app's Chords page mounts `PianoHands` with the chord's fingered notes.
  - **Fingering** is read off the hands and the staff's numbers; no numbers on keys (standing rule).

- **v77 (canvas Version 77): the hands are at the keys.** Owner, of v76's separate hand drawings: "I dont like it,
  be creative and think outside of the box". Replaces the hand pictures under the staff (v72–v76); v76's numeral
  rules (upright, bold, in a fingertip circle) stand.
  - **Sources:** flowkey and the courses app film the hands on the keys with the note over the lit key
    (piano-data/reference-apps/flowkey/008-player-hands-menu.png, courses-app/03-playing-with-both-hands/01.png);
    Pianote's overhead photo puts the numerals at the fingertips on the keys; Hoffman repeats the fingertip circles
    on the keys; Vita Piano draws the fingers over the keys they play (web-references/saved-pages/vita-piano). Every chord source
    read puts fingering at the keys (Pianote, Yamaha, pianochord.org).
  - **The standing rule holds:** no finger numbers printed on or under keys; the number is on the fingertip, which
    sits on the key.

- **v76 (canvas Version 76): finger numbers as the teaching sources draw them.** Owner: "I dont like this, make proper
  implementation of the finger numbers colors and research more for how to do it", then "but you didn't research
  enough". Replaces v75's badges and floating italic numbers.
  - **Research** (images viewed, URLs in the history line's sources): Faber Piano Adventures Primer p. 6
    (primerguide.pianoadventures.com/units/finger-numbers), Hoffman Academy's Finger Numbers sheet, Pianote's
    beginner pages, pianoscales.org/fingerings.html, pianochord.org, Yamaha Hub's keyboard-fingering page, Synthesia,
    Soundslice and LilyPond's manuals, WCAG 1.4.1; and the owner's saved Vita Piano pages
    (piano-data/web-references/saved-pages) and reference apps (flowkey 08, courses-app 03). Not readable: Skoove,
    Yousician, MuseScore's forum, Dorico's manual (403), Gould's _Behind Bars_.
  - **What three or more agree on, and what we draw:** hands from above, thumbs inward (Faber, Hoffman, pianoscales,
    Pianote); 1 is the thumb in both hands; the numeral **upright and bold, never italic**, about a finger wide, on or
    just past the fingertip; Hoffman sets each in a **fingertip circle**, drawn only where a finger is used.
  - **Colour is per note, not per hand or per finger,** against the sources' habit (Hoffman, Synthesia, Soundslice
    colour by hand; Faber by finger): this page already colours each chord tone the same on the keys and the staff,
    so the fingertip takes that colour and the three pictures read as one.
  - **Added with Firecrawl (2026-11-09):** pianoguidelessons.com/fingering-chords-on-piano confirms the triad
    fingerings and gives the triad with its octave: LH 5-4-2-1, RH 1-2-3-5 (as Nikolaev's table). Seventh-chord
    inversion fingering is still unsourced: the one page that might give it (music.stackexchange.com) refused (403).
  - **Not taken:** every chord source prints the fingering on or under the keys (Pianote, Yamaha, pianochord.org);
    the owner's standing rule is no finger numbers on keys, so the hands carry them.

- **v74 (canvas Version 74): the staff shows how the chords connect; Practise is what the teachers drill.** Owner:
  "improve the current chords page with the best practices and research more first and use the piano data and its
  transcriptions and examples". Research: 15 reference-app screens, the chord books, 4 transcripts read and the rest
  of the 1,616 grepped (paths under piano-data/).
  - **Fingering, checked:** triads match Nikolaev's table (books/nikolaev/scales-chords-and-arpeggios-table.pdf p. 1:
    RH 1-3-5, 1-2-5, 1-3-5; LH 5-3-1, 5-3-1, 5-2-1) and Pianote (watch-later/036 @01:04). **Open:** no source in
    piano-data gives finger numbers for seventh-chord inversions (Pianote's guide draws them without fingers); ours
    are the standard 1-2-3-5 / 5-3-2-1 with the second closed up.
  - **Not taken, with reasons:** a chord quiz (chord-trainer 01) and a levels ladder (ultimate-piano 09) belong to
    Quiz and Exercises, not this page.

- **v70 (canvas Version 70): two hand cards say what each hand plays, with which fingers.** Owner: "it is ok, but be
  more creative and clear and think outside of the box to make it more clear and understandable. research the correct
  guidelines and ux ui best principles". Replaces v69's R.H./L.H. chips and the 123 toggle.
  - **Fingering is no setting:** the finger numbers are part of the answer, so they always show in the cards and
    beside the current chord on the staff (fewer settings; one home, now none to find).

- **v38: fingering where each picture is set; the hand on its own.** Owner: "I dont like these fingering settings.
  refactor them. where can we put them?. research more and how this should be done and where to put them."
  - Research. Synthesia: "To open the label controls menu, click the La icon on the toolbar"; its Key Labels list
    (Octaves, Finger Hint Numbers, English Note Names, Scale Number, Fixed-Do, Movable-Do …) is what a key reads
    (synthesia.app/support/guide/labels). Playground Sessions: finger numbers are switched on "on the toolbar above
    the interactive sheet music". Roland HPi pianos: **Finger Numbers** sits in the notation view's settings. So the
    keys' fingering belongs with the keys' labels, the staff's with the staff, and the hand is not a fingering setting:
    it changes what is played.

### Practise in the Player, and Random chords

- Practise on the topic's own page, results after the run, history in Profile (canvas 160, the grilling: "remove the quiz page completely", "i do want results how the chords practice for example was", "i dont want this from c to am… but i do want more chords pratice", "I like shuffle better than random order", "i want this history but not in the practices page"): no Chord trainer, no Quiz, no Trainer, no Train your ear. Chords practises the chords chosen on it, in the Player. One chord: Inversions, Arpeggio, Over the root (LH C · RH C E G B), Chromatically, Circle of fifths, Diatonically. Several: Chord changes, Inversions, Arpeggio, Over the root, Chromatically, Circle of fifths, Shuffle; each row shows its music, never a paraphrase. A run ends in a full-screen results page (memory-palaces' ResultScreen): "Cmaj7 · Inversions", "11 of 12 correct · 72 BPM", tiles Accuracy, Timing (on time, early, late), Tempo; the run on the staff, each chord marked ✓, Wrong notes, or Early or Late with its ms; "Personal best 96% · Attempt 5"; Practise mistakes, Retry, Done (a perfect run: Retry at 80 BPM, Done); "All practice in Profile". Profile › Practice history: the last 30 days' minutes as a chart, the runs by day, each opening its results; "Stored on this device", and kept on every device when signed in. The Practice overview: Theory (Chords, Scales and keys, Intervals, Progressions, Accompaniment) · Exercises (Finger technique, Jazz vocabulary) · Tools (Chord player, Metronome, Tuner, Chord finder, Circle of fifths). Scale Master counts scales whose run on Scales and keys ends with every key correct.
- A chord practised through the keys (canvas 150, "I selected the c seventh diminished chord and I want to be able to practice it chromatically or diatonically. how can I do this"): Practise in the Player lists, after Blocked and Broken, three drills, each saying the chords it plays: Chromatically (C°7 · C♯°7 · D°7 · D♯°7 … all 12), Round the circle of fifths (C°7 · F°7 · A♯°7 …), and Diatonically, in the key the chord belongs to, each step the key's own chord, up the scale and back (Cmaj7 in C major: Cmaj7 · Dm7 · Em7 · Fmaj7; E♭m7 as ii of D♭ major; C°7 as vii°7 of D♭ harmonic minor: C°7 · D♭m(maj7) · E♭ø7 · F♭+maj7). A chord with no home key (sus, added notes, altered) has no diatonic row. Replaces "In all 12 keys: up by half steps, or round the circle of fifths", where the choice could not be made.
- Random chords' Roots on the page, no drawer (canvas 147, "no circle"): under Chord types and Inversions, a Roots card: "Roots", "3 of 12", Select all or Clear all, and the twelve notes in keyboard order as two rows of six round toggles (ink when in), the way an alarm picks its days: one tap each, all in view. Replaces the circle of canvas 146; never a circle, a keyboard, named sets or twelve rows for roots. Replaces the Roots of canvases 141 and 144.
- Random chords has no piano button in its bar (canvas 142, "what Is the meaning on the piano settings in the header in this page"): the page shows no keys, so the button changed nothing here; the keys and their settings are the Player's, where the drill is played.
- Random chords: chord types and roots, chosen apart (canvas 141, "I dont like this selected. look at the examples of the chords choosing and improve this"): as musictheory.net's and ToneDear's chord exercises (a checklist of chord types and of inversions) and pianochord.org (chords by category, then by note) do. Which chords is Chord types · Roots · Inversions. Chord types is a checklist by group (Triads, Added notes, Sevenths, Extended, Altered), each row the type's name, its symbol on C and a checkbox, each group with "2 of 6" and Select all; chips on top (All and the five groups) stay in place while the list scrolls; "2 types · 24 chords in all" and Clear all. Roots is one octave of the keyboard, every key tapped in or out (the ink fill when in), with All 12 · White keys · Black keys above it. The drill plays every chosen type on every chosen root. Default: Major and Minor triads on all 12 roots. Replaces the chord-by-chord checklist of canvases 139–140.

- **Canvas Version 105: no ties, the staff in C, Transpose moves the chords, adding stays open, Random chords is its
  own page.** Owner: "I dont like this ties that tie the chords. and improve the adding a chords and the transpose is
  means to transpose the chords no to transpose the key, the staf is always in c and there will be a setting to change
  the staff key in the settings. and also I do want a random chord to practice the chords, but maybe in the player or
  somewhere else and not in the chords finder, where we can practice the chords like in a key or in general practice
  the chords by selecting what types of chords we would likee to practices and also the voicing and so on". Sent with
  pianochord.org's "Practice in piano playing" (structured practice after Ericsson).
  - The ties between held notes are gone.
  - **Random chords** is a page of its own, reached from Practice › Harmony under Chords, never from the chord finder.
    The chord now and "Try one" at the top; Chords from: A key (twelve keys, Major | Minor, Triads | Sevenths, the key's
    seven chords to pick with their numerals) or Chord types (the five groups, All 12 roots | White keys), with "n chords
    to draw from"; Voicings (any of them); Inversions: Root position | All inversions; Hands: Right | Left | Both;
    Session: 16 chords | 5 minutes | No end, with Missed chords come back on. Start opens the Player in Wait mode, so
    each chord waits for the learner and is marked right or wrong. From the structured-practice page: a measurable goal,
    feedback on every chord, the missed ones asked again.

## Today

`src/pages/chords/ui/ChordsPage.tsx` → `widgets/chord-explorer` (`ChordHead`, `ChordBuilder`, `VoicingField`,
`TopNote`, `ChordSheet`, `ChordFingering`, `ColourNotes`, `ChordPractice`), strings in `practice.ts` `chords.*`.
Root, Chord and Voicing as selects with ⓘ, a size strip (Triad … 13th), Inversion and Hands, a fingering table, colour
notes, "In the Player" rows, Play and Arpeggio floating over the content, finger numbers on the keys
. There is no Chords settings page.

## Will build (canvas row 2)

Phone, one scroll between the bar and the keys:

1. Bar: Back (to Practice), "Chords", the gear (Chord settings).
2. The chord card: the symbol in serif, its full name (with any tensions added), the inversion and voicing, "Also
   written …", the notes spelled; the grand staff beside it.
3. Root (root grid sheet) · Chord (sheet grouped Triads, Added notes, Sevenths, Extended).
4. Voicing (sheet: Close, Drop 2, Drop 3, Shell, Rootless A, Rootless B, Locked hands, So What, each with its one-line
   formula; those the chord cannot take faded with the reason).
5. Inversion: Root · 1st · 2nd (· 3rd for four notes), each with its stack of dots, the bass dot honey.
6. Hands: Right · Left · Both (Both adds the root and 5th in the left hand to a close chord).
7. Fingering: one row per hand, each finger over its note.
8. Colour notes ⓘ: Chord tones; Tensions (tap to add, again to take off); Avoid (struck through).
9. Practise this chord: Arpeggio, Inversions, Chromatic walk, each opening the Player.
10. Play (Stop while sounding) and Arpeggio in a bar of their own above the keys, covering nothing; the keys at the
    foot.

The size strip goes: the Chord picker holds every size by name. Laptop: three columns (what you build | the chord with
Play and Arpeggio | Colour notes and Practise this chord), the keys across the foot.

Sources: Piano Companion's chord page (symbol, notes, staff, keys, inversions); musicca's chord pages (root and chord
pickers, the chord on staff and keys); Mark Levine, _The Jazz Piano Book_ (rootless A and B, So What, locked hands).

## Port from the board's code (2026-11-13, owner: "follow the design artifact and read its code")

Ported, measured against `Chords.dc.html` / `ChordsLaptop.dc.html` (chords.py, piano_sheet.py, kit.py):

| Board part | App |
| --- | --- |
| PH_HEAD: glass Back, title, glass Piano | `ChordsPage`, button variant `glass`, `BackButton variant="glass"` |
| STAGE3D 220 / 286, keys held in role colours, lettered tags | `ChordStage`, stage `pressedPaint: 'tone'`, `onDrawn`, `PianoHands tags` |
| NAME_A: root · chord type · in the bass (54 high, 14 round, fill) | `ChordName` (type list in the board's five groups, symbol then name) |
| STAFFCARD: treble alone, no time, name in sky, fingers; hands' fingers under | `ChordSheet`, `chordBar(placed, { symbol, fingers })`, ScoreView `chordSymbols` |
| PRACTISE rows (honey 36 circle, 16/600, 13 soft, chevron) | `PractiseRows` / `PractiseRow` in the kit |
| DOCK_A: Voicing · PlaySplit · Hands pieces, 148px fade | `FloatingPieces` (fade inside) |
| Piano sheet: Show the piano, CARDV view cards, SWITCH | `features/live-keyboard/PianoSheet`, `RadioCards` (CARDV), `Switch` (51×31, #7FB685) |
| Symbols read maj7 | the chord table's suffixes |

Still to port, in this order:

1. ~~The staff's noteheads in their tone colours and each finger beside its note~~ (5e3259be: heads solid in their
   tones' paints, names left and fingers right of the chord, the name at 17px over it, the staff at the board's size
   across the card; a single staff keeps no brace room). Left: the chord placed mid-bar, which comes with item 3's
   second bar.
2. ~~The Piano sheet's rows~~ (ce3be88c, 969a2af9 and after): the 3D card's Angle (Seat · Above, the camera at 62° or
   78°) and Hands on the keys; Range, the 88-key strip that drags (14 or 28 white keys from the C under the chord or
   where it was dragged; a drag on Fit the chord shows two octaves); Labels in two rows; Sound (Grand piano, offline
   a second line) and MIDI keyboard (the keyboard heard) as link rows, in the Player's sheet too.
3. The staff's + (Add a chord: the Next chord sheet) and "Practise these chords" for several. From the board
   (chords.py `addChord`, `nextList`, `chromList`, `editChord`, `pickChord`, `removeChord`, `playSeq`, B_NEXT):
   - **The URL** holds the chords (`chords`, up to 8, each root, type and inversion) and the one chosen (`at`);
     the pickers, the hands, the keys and the fingers show the chosen one; voicing and hands are the page's.
   - **The staff** writes a bar per chord, each name over its bar: the chosen in sky at 700, the others in soft ink
     at 600 (13px name when several); the chosen chord's heads ringed in sky. A tap on a bar chooses and plays it;
     a tap on its name opens the Next chord sheet titled "Change Am7", which also holds "Remove Am7" (gone at once,
     "Am7 removed · Undo"). The staff scrolls sideways to keep the chosen bar in view.
   - **The +** sits after the last bar, a 36 dashed circle in a 44 target (honey-deep), up to 8 chords. It opens
     **Next chord**: Diatonic · Chromatic. Diatonic, "In C major" (the first chord's key: its root, minor when the
     chord is), six of the key's chords, the likeliest after the chosen one first then by degree, sevenths when the
     chosen chord has a 7th, each a 72-high tile (symbol 22 serif bold, numeral 14 soft), two across; those on the
     staff left out; none left: "Every chord of C major is on the staff" and Chromatic chords. Chromatic, "From
     Cmaj7", the same type a half step, whole step and minor 3rd up and down ("half step up"). Then All chords ›
     (the Chord type sheet, adding the chord it picks). A pick adds the chord in the inversion that moves least from
     the one before, plays it, and keeps the sheet open; Done closes it.
   - **Play** becomes Play all for several, its menu adding "All 3 chords, in order" and "Only Am7"; the chords
     sound one after another, the sounding one chosen.
   - **Practise** is headed "Practise these chords in the Player" for several.
   Built (this round): the chords in the URL, a bar each, the chosen one ringed, the staff scrolling sideways;
   each chord mid-bar and the empty bar's +; Next chord (Diatonic, Chromatic, All chords, Change and Remove with
   Undo); Play all with "All 3 chords, in order" · "Only Dm7"; Practise these chords with Chord changes (the
   progression Player, the chords as numerals in the staff's key). Left: the sounding chord chosen while Play all
   plays; Shuffle and the several-chord drills come with item 4.
4. ~~The drills Over the root and Diatonically~~ (d52f93a5): one chord adds Over the root (LH root · RH chord, the
   Player's whole-note figures) and Diatonically, in the key it belongs to (a major key's I ii V7 vii, a °7 on vii
   of harmonic minor), up to its octave and back; several chords Over the root, Chromatically and Circle of fifths
   (the progression walked through the keys) and Shuffle.
5. ~~The name's width~~: the parts' gaps were 8 where the board's are 6 (between parts and inside each), and the
   chevron side 8 where the board's is 9; with the board's values Cmaj7 · root position fits one line at 402.

## Port to the app (loop round 10, 2026-11-13)

| # | canvas ruling | app today (files) | port |
| - | ------------- | ----------------- | ---- |
| 1 | The chord's name is its pickers: "C ⌃ maj7 ⌃" large in the serif, each opening its picker | a big "C" heading, then Root and Chord as labelled fields in the builder (`ChordExplorer`, `ChordBuilder`) | Root and Chord leave the builder's row and become the name (bare pickers, the Chord picker showing the suffix); the quality's full name and Also written under it |
| 2 | Voicing, Play ▾ (Block · Arpeggio) and Hands in one floating bar at the foot | Voicing a field in the builder; Play and Arpeggio a floating bar; Hands a segmented row | Voicing and Hands join the floating bar as named buttons, Arpeggio a choice in Play's menu |
| 3 | Fingering on the staff beside every chord's notes, "Right hand 1 2 3 5" under it | a Fingering table (`ChordFingering`) | fingers drawn on the staff, the table goes |
| 4 | Several chords on the staff, + to add, Next chord suggestions, the Key drawer with Transpose with the key | one chord | the chord list on the staff, its + and sheet |
| 5 | Keys on top with the hands, by the piano's settings | the keys docked by the app-wide Keyboard setting | none: the dock and 3D are the learner's settings, one piano |

## Chords: research for the redesign (2026-11-09)

Two research passes run after the owner's "research properly using fire crawl … a redesign of all the menus and
settings and the piano settings". Local paths are under `piano-data/reference-apps/`. Decisions are in `design/specs/practice-chords.md`.

### Settled with the owner before this research (grilling, rounds 1–2)

- The page is for one chord at a time; several chords on the staff are secondary.
- The 3D piano with the hands is the main picture, on by default; the flat keyboard is a setting.
- Pressed keys are coloured per chord tone (root, 3rd, 5th, 7th), not per hand. The stage paints a pressed key in its
  hand's colour (`stage.ts`, the `paints.hand[by.side]` lerp), so this needs an option on the stage.
- Fingering is shown by the 3D hands and the staff's numbers; no separate hand diagram.
- Hands are chosen from one button beside Play (Both · Right · Left).
- Settings have two homes: the chord (root, type, voicing, inversion) and the piano (Off · 3D · 2D, range, labels).
- The owner sees the 3D piano in the published canvas; "it is not that good hands".

### Hand models

- The models are the WebXR generic hands (MIT, Amazon): 1,360 vertices, 2,314 triangles, 25 joints, no textures. The
  material already has sheen, nails, an environment and shadows.
- No better hand was found that is both rigged to the WebXR joints and clean to ship. MANO and SMPL-X forbid commercial
  use (mano.is.tue.mpg.de/license.html); Meta's licence could not be read; Mixamo warns against serving raw models.
- CC0 sources: MakeHuman/MPFB ("The exported models end up being licensed CC0"), Blender Studio's Human Base Meshes.
  Both need cutting at the wrist and a rig built to the 25 WebXR joint names in headless Blender (`pip install bpy`
  is available; Blender is not installed), then the pose table re-tuned. Estimate 3–6 days; risk at the knuckles.
- Polishing the current mesh: subdivide offline (keeps weights), taper the fingers and slim the palm by bone scale,
  softer contact shadows. About a day; it smooths, it adds no anatomy.

### How chord tools choose and show a chord

- Root first, then type, in five sources (chord-trainer, piano-chords-and-scales-app, Ultimate Piano, musicca, pianochord.org).
- Controls show their value as words: chord-trainer's row of pop-up buttons `C · Natural · Major · Triads`; Ultimate
  Piano's `ROOT C · TYPE Major`; Chordify's `PIANO ⌄ · TRANSPOSE · SIMPLIFY`.
- Inversion: chips (chord-trainer), separate diagrams named as slash chords "C/E (1st inversion)" with each hand's
  fingering (pianochord.org), a stepper (Scaler). None uses a segmented control.
- Fingering per hand as numbers in text: "Left hand: 5-3-1", "Right hand: 1-3-5" (pianochord.org; Piano Companion).
- Hands and tempo are quick menus beside Play (flowkey 08, 09).
- Voicing is its own menu only in Scaler (Dynamic, Open, Drop 2/3/4).

### Piano settings in other apps

- Ultimate Piano (18): range as "Start octave" and "Octaves" with a "C2 – B5" readout and a miniature 88-key strip
  with the visible window lit. piano-chords-and-scales-app: "Key Size" with the caption "Showing 36 keys (C3 – B5)".
- OnlinePianist: Sounds, Sustain, Visible Keys, Octave Shift, Transpose, letter notes, Metronome, MIDI.
- Yamaha Smart Pianist: a gear for the current function's settings and a global "Utility".

### Platform guidance (Apple HIG)

- Pop-up button: "a flat list of mutually exclusive options or states"; "Give people a way to predict a pop-up
  button's options without opening it."
- Segmented control: "closely related choices that affect an object, state, or view"; about five at most.
- Menus: keep them short; an ellipsis when more input follows.
- Settings: "prefer letting people modify task-specific options without going to your settings area."

### Two whole-page concepts proposed

1. **The name is the control:** the big chord name is three pop-up buttons read as one symbol (`C` `maj7` `/E`):
   root, chord type (common ones, then "More chord types…"), bass/inversion named in words. Facts rows, the staff,
   and a floating bar with Play, Hands, Voicing and the piano gear.
2. **The chord shelf:** a docked panel is the chord's one home: a root strip, a grid of chord-type tiles, and
   inversions and voicings as small keyboard thumbnails; collapsed it shows the name, Play, Hands and the gear.

### Not read

Material 3's menus page, pianochord.io, Scaler 2's manual (Scaler 3's guide was read through an extraction, 116
Firecrawl credits in one call), flowkey's and Chordify's help centres (search snippets only), musicca's Settings
pop-up. No source was blocked by a bot check.

### The hand comparison (rendered 2026-11-09)

the v80-hand-comparison.png drawing (in git history): the current hand beside MakeHuman's (MPFB 2.0.18, `bpy` 5.2.3,
headless), from above and from the seat.

- MakeHuman's hand: 3,374 triangles (current 2,314); 128 KB without its texture, 3.8 MB with the 2048² skin. The skin
  `young_caucasian_male` says "explicitly released as CC0 in september 2020"; the base mesh's own licence file was
  not read.
- With the app's flat skin the two look close: better knuckles, taper and modelled nails, not a different class. The
  gain is the skin texture (nails, veins, tone), which the app's four skin tones would have to replace or tint.
- Its rig is 21 bones named `finger1-1.R` … `finger5-3.R`, no tip bones, a relaxed rest pose: every pose would be
  retargeted and the pose table re-tuned.

### Skin variants for the MakeHuman hand (rendered 2026-11-09)

the v82-hand-skin-variants.png drawing (in git history). All skins are from `makehuman_system_assets_cc0.zip`; each
`.mhmat` says "explicitly released as CC0 in september 2020".

- A the young male skin unchanged; B the same cleaned (blotches and veins reduced, even tone); C is B with a relief
  map derived from the texture, sheen and glossy nails; D a young female skin, E a middle-aged male skin, F a dark
  skin, each cleaned; T1–T4 one cleaned texture tinted to the app's four tones.
- The UVs were re-mapped to a hand-only atlas, so a skin is 8–11 KB as WebP at 1024² (3–4 KB at 512², which holds
  all the source's detail), not megabytes. The earlier 3.7 MB figure was the whole-body texture.
- The tinted dark tone (T4) looks flat beside the real dark skin (F); tinted palms come out as dark as the backs.

### Smooth, non-photographic hand variants (rendered 2026-11-09)

the v84-hand-smooth-variants.png drawing (in git history), after the owner's "I dont want such realistic hand texture but
it should feel real and have as many triangles as possible".

- Subdivision levels of the MakeHuman hand, weights and UVs kept: level 0 is 3,374 triangles (129 KB), level 1
  13,462 (465 KB), level 2 53,774 (1.78 MB; about 300 KB with meshopt and quantisation, estimated, not run), level 3
  214,942 (8.3 MB, not rendered).
- S2 is level 2 with a flat skin; S3 adds a painted map with no photo (rosier tips and knuckles, warm between the
  fingers, plain lighter glossy nails, lighter palms on dark tones; 7–9 KB); S4 is flatter with deeper creases and
  matte nails and reads more like a toy.
- Two level-2 hands are about 108k triangles skinned; expected fine on a current phone, not measured on one.
- The four tones render lighter than their swatches under the soft light.
