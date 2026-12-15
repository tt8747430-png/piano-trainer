# R39-1: the Songs library

## Premium, for this area

It should stand beside **forScore's library** and **Apple Music's Library**, with Mindscape's folders. What makes those
feel finished: (1) the music is the picture: every score has a cover you recognise at a glance; (2) what you are working
on comes first, before any filing; (3) one quiet row shape, with search, sort and filter in one place.

## The rulings as they stand (carried over; feedback-log "Library, adding, publishing" and "Song page")

- **One New, opened one way** (owner, 2026-11-17: "the floating actions should also be consistent how they open. why in the songs page it opens as drawer and in all songs it opens as popup … and also you should fix this in the design artifact first"; Material 3 FAB menu; canvas 169's dial): on a phone the honey + at the bottom right opens its card of rows above it, on Songs, All songs and a playlist alike, never a bottom sheet; on a laptop the honey New ▾ at the bar's end opens the same rows as a menu, on the overview too (the strip of Import · Record · New song went). The rows are one list everywhere: New song, Record, Import, New playlist. Canvas v390.
- **One focus, one floating act; lists, not cards** (owner, 2026-11-17, lines drawn over the boards: "learn how to correctly use cards … two different focus points … use proper floating actions"; `edge-lines`, citing NN/g Cards and Common region, Material 3 Cards and FABs): a public song's title stands in its bar; its facts are a plain column on the paper, its top on the music's; Play heads the music it plays; Add to my library is the page's one floating action. Songs' New is the floating + at the bottom right (Flat's My scores), not a bar button; the playlists are one inset list of rows, not a card each; the laptop's table stands on the paper, not in a box. Canvas v388.

- **Explore as Flat's list** (owner, 2026-11-17, Flat's search and community lists): rows not cards; laptop pane of Songs | People and Kinds with counts; type badge, author with face, saves, ··· Report; no Play (it only opened the page). Canvas v386, `ExploreFeedCard`, `ExplorePane`.
- **Playlists, honest links (owner, 2026-11-17; canvas v383, the Songs and SharedFolder boards; Flat's My scores 091–097 and flat.io/library):** folders are playlists with mosaic covers; phone: search, New song · Record · Import, Recently played with All n songs, Playlists as rows, Explore; ··· is Archive and Trash only. Laptop: the Playlists pane (Archive, Trash at its foot) beside every song. A shared playlist opens itself, never Groups. This replaces the drawn folders, the Shared with me section, All songs in ···, and the four-card create strip.
- **My songs is Flat's library, new, with no backwards compatibility** (owner, 2026-11-16: "look at the example apps
  and improve the design with no backwards compatibility … I want new completely new design"; `flat-score-editor`
  091–097). The overview: the title (My songs · Explore) and a glass Search; Recently played as a shelf of engraved
  covers with See all; Folders as cards (Favourites first, a heart on rose; the learner's folders; Shared with me);
  Archive and Trash as one card of two rows with their counts; the floating New. A first-run library says "Your songs
  live here" with one New song. **All songs** (See all, Search) is its own page: Back, All songs, Select; a search field;
  the count and a sort menu (Last played, Title, Composer, Added · Ascending, Descending, Apple's pull-down menu, as
  Flat); each song a card (its first notes, title on two lines, composer · key, progress · last played) with ··· for
  Practise, Edit score, Add to a folder, Favourite, Settings, Archive. Select puts a check before each card and a glass
  bar of Add to folder, Favourite and Archive in the New's place. New folder is a sheet: a name and Create.
  A folder is the same page under its own name (Flat's playlist, 095–096), with ··· for Rename, Colour, Share and
  Archive folder; an empty folder is one card: "Nothing in this folder yet" and Add songs, which opens All songs.
- **Explore is Flat's feed** (owner, 2026-11-16, the same words; `flat-score-editor` 080–082, 098): the search
  (songs and people), Songs | People, the kinds as chips, then a card per song: who shared it with ··· (Report), the
  song's first notes with Play, title, composer · level, then its saves, its rating and Original or Arrangement. People
  lists who publishes, with their count. No comments: the app has none. This replaces the New, Most saved and Top
  rated shelves below; a public song's page, the shared link and Explore's states stay.
  This replaces, for Songs: the place chips and the Sort and filter page (Favourites is a folder now; Learning and
  Learned show on each card), the Archive icon in the bar, and Continue as the shelf's name.
- **New song is one sheet, Flat's new score** (owner, 2026-11-16; `flat-score-editor` 072–079): Name, Staves (Piano, Melody, Voice and piano), Tempo and Bars steppers, Key as sharps over flats (C major by default, named beside Key), Time tiles, Create pinned, opening the editor; a centred dialog on a laptop.
- **Record is one sheet:** Input, Tempo, Click, Count-in, Start recording into the editor.
- **Import keeps everything** (owner, 2026-12-12: "fix the import so that it doesnt left out any voices or anything … never should happen something like that"): Choose a file (MusicXML, MuseScore, MIDI), then the song, "Everything in the file came in", and Open song. Every note, voice, chord, verse and mark comes in: a single staff holds chords, voices 1 to 4, fingers and clef changes as a piano staff does (its text a superset of the old one: `+` chords, `^` fingers, `v2:` to `v4:` voices at an absolute `@beat`, `clef:name@beat`); every staff and voice keeps its own verses (the tune's in `lyrics`, the rest in `words` by staff or hand and voice); a piano's third staff becomes a staff of its own; any tempo from 5 to 999; an ending over several passes (`[1-3`, "1.–3."). A verse number typed into a syllable ("1. Da") is kept and not printed twice. What the model cannot hold yet is a gap closed in the same change, never a "Left out" list: `import-keeps-everything.test.ts` imports all 314 choir scores and checks every note and word. A time that changes between simple and compound (4/4 to 6/8, three choir songs) comes in on a tick grid per bar, the tempo carried over in the new beat. A note outside the 88 keys comes in an octave inside them; a dynamic the app has no sign for comes in as its text. A MuseScore irregular bar (a short bar, no new time) is written to MusicXML without a time change, as MuseScore writes it, and a tie is joined within its voice first: every choir score comes back whole from its MusicXML export (the same test). Still reported, as the model has no place for them: unpitched drums in a MIDI file, an ending over passes that are not one run ("1, 3") and an octave line of a size MusicXML does not define.
- **MuseScore in and out** (owner, 2026-12-11: "make me also the mcsz import and export"): Import opens a MuseScore 3 or 4 score, zipped (`.mscz`) or bare (`.mscx`), told apart by its first bytes (the file picker takes any file, since iOS greys out a `.mscz` it has no type for, and the bytes decide); it is read as MusicXML (`mscxToMusicXml`, `shared/lib/musicxml/mscx.ts`) and comes in as one, keeping everything a MusicXML import keeps. Export's sheet and the score's menu gain MuseScore (.mscz) after Compressed MusicXML: the music as written, turned into a MuseScore 4 score (`musicXmlToMscx`) and zipped with its container (`writeMscz`), named `<title>.mscz`. It carries the parts and staves, credits, up to four voices a staff, tuplets, ties, slurs, graces, lyrics, chord symbols, dynamics, hairpins, the pedal and octave lines, articulations, ornaments, tremolos, arpeggios, fermatas, fingers, repeats, endings, signs and jumps, barlines, key, time and system breaks; a mark between notes stands on a hidden rest in the staff's fourth voice. Every catalog piece exports and imports back as the same song, and the files open and re-save in MuseScore 4.7.
- **Publish is Flat's discoverability form** (owner, 2026-11-16: "new completely new design"; `flat-score-editor` 089–090): the song's head, a meter "How easily it is found" (n of 5: Title, Composer, Type, Tags, a description of 20 characters), Title and Composer fields, Type as Original · Arrangement · Other, Tags as chips with × and suggested tags with +, Description with its count, Licence a row opening a sheet of four, then As others will see it, the rights box and one Publish. No Why publish card: an option explains nothing under it. This replaces Category (Tags carry it).
- "A real library" like Mindscape: built-in and own folders nested to any depth; a real archive in the header; deleting a
  folder deletes its songs; Move at any depth. Swipe actions on rows; drag into folders and onto the Archive.
- Filter by key. No "Chords I know" or "With chords" chips.
- The + adds: New song, Record, Import, New folder. The Public library (Explore) is a place, never an add option.
- Noji's way: search, chips, shelves, the full list; one Export… sheet.
- A collection is a library in the app's library shape (redesign skill, from the Player's Pattern page): search; place
  chips on top; a Sort and filter page with its count on the button, removable chips and Show n; folders with counts;
  Recently used and Favourites first; a heart, not a star.
- Undo, not a question, for a loss that can be undone (R38). Shadows on cards (2026-11-07).
- Card style (R29 B9) stays: a place's rows' look and contents.
- Every page behind the library drawn (canvas 133, from "still not all of the screens have all the functions … you
  missed so many features"): Explore is the title beside My songs and its own place, shelves New, Most saved, Top
  rated with See all; a public song shows who shared it, a five-star rating of your own (stars here are a rating, not a
  favourite) and Report. The Archive icon opens Archive, with the Trash inside it; a folder's gear opens its Settings,
  with Card style one level down. A song's ··· Settings opens its Settings page; the old "Song settings" sheet (Version,
  Hands, Count-in) went, as each has its home in the Player. A song's Sections open a section's page.
- **New is one dial on every library** (canvas 169, loop, from "proper floating actions for the new lessons or
  courses or also other things" and "consistency between the components across the app"): on a phone a centred honey +
  that turns to × and opens a card of rows above it over a dimmed page; on a laptop a honey New ▾ in the bar opening the
  same rows as a menu. Songs: New song, Record, New folder, Import, New group. A Practice library: its own New (a
  pattern, a progression) and New folder, which no longer hides in Edit. The Add sheet and the bar's + are gone.

## Today (main b98aea88)

- Phone: My songs · Explore as large tabs, then three round buttons (Select, Archive, ···); Search with the sort's
  button (Manual ⇅) and a Filter button; **Folders** as tall cards (icon, name, count, a preview line of titles, ···);
  the + floats in the middle and covers the last folder's text (`COVERED` in the harness). Nothing of the songs
  themselves shows until a folder is opened; no Continue.
- Laptop: the app's sidebar; a library tree (All songs 92, Favourites, Folders…, Groups, Archive, Trash); a search and a
  Filter button; a table: Title, Key, Chords, Level, Learned, Last played, ···, most cells "–"; the + over the table.
- Files: `src/pages/songs/ui/LibraryScreen.tsx`, `LibraryHeader.tsx`, `LibraryFilters.tsx`, `FilterSheet.tsx`,
  `ContinueShelf.tsx`, `LibraryTree.tsx`, `NewActions.tsx`, `widgets/collection/ui/SongRow.tsx`, `FolderRow.tsx`.

## Research

- forScore: each menu has search at its top; scores sort by title, newest, rating, difficulty, time or key; setlists
  sort manually, alphabetically or "fresh" (not played in a while) ([forscore.co/?p=1014](https://forscore.co/?p=1014),
  [?p=1016](https://forscore.co/?p=1016), [menu search and filters](https://forscore.co/kb/using-menu-search-and-filters/)).
- MuseScore's app: Library tab › Scores, with Favourites for quick access
  ([help](https://intercom.help/musescore/en/articles/8535960)).
- Flat for Education: folders or list view ([help.flat.io](https://help.flat.io/en/education/resource-library)).
- Noji (`piano-data/reference-apps/noji`): a Continue card first, then My decks; Recently Deleted at the top of the
  library; Edit mode with drag handles; Explore with category chips and shelves with counts and See all.
- Chordify (`reference-apps/chordify`): Discover's "Get right into it" shelf of big pictures, then the lists.
- Lessons from the videos (UX Peak, list and filters): pictures big enough to want; one shape language; chips plus one
  Filter and Sort; counts per option; Show n.

## Will build (canvas)

**Phone** (`/songs`):

1. Bar: **My songs · Explore** (the two places, as today), and at the right **Archive** (the ruling's header archive) and
   **···** (Select, Card style, Trash). Three round buttons become two.
2. **Search songs** with **Sort and filter** beside it, showing its count when anything is on (one button replaces
   Manual ⇅ and Filter).
3. Place chips, one row that scrolls sideways: **All · Favourites · Recently played · Learning · Learned**.
4. **Continue**: a shelf of the last songs played, each a big engraved cover (the first bars), its name, "Bar 9 of 16"
   and a thin progress line. Tap opens the Player where it stopped.
5. **Folders**: compact rows (the folder's tile, name, count, ›), not tall cards; a **New folder** row last.
6. **All songs** (or the place's name), with its count: rows with a small engraved cover, the title, "Composer · Key ·
   Level", the heart. Swipe left: Archive (Undo); swipe right: Favourite.
7. The **+** floats bottom right, above the tab bar, and the list ends with room under it, so it never covers a row.
   It opens **New song · Record · Import · New folder**.
8. Sort and filter is a page with Back: **Sort by** Manual · Name · Recently played · Key · Level; **Level** All ·
   Beginner · Intermediate · Advanced, each with its count; **Key** chips with counts; **Show n songs** and **Reset**.

**Laptop**: the app's sidebar; the library tree (All songs, Favourites, Recently played, Folders with counts, Groups,
Archive, Trash) with **New folder**; the page: the same bar, search and Sort and filter; **Continue** as four big
covers; then the list as a table whose columns are only those that hold something: cover + Title (composer under it),
Key, Level, Progress, Last played, heart. The **+** floats bottom right, as on the phone (one layout logic), clear of
the table's last row.

## Drawn (canvas [The ideal Songs](https://claude.ai/artifact/Ana84hFnmzQCBFuvNZRmXB), v4)

- Phone (`Main`) and laptop (`Laptop`), in the Player canvas's frames, both working: place chips or the tree filter the
  list, search narrows it, Sort and filter changes order, level and key with counts and Show n, the heart favourites, the
  ··· and Add menus open, an empty result says why and offers Show all songs.
- Changed from the plan on looking: on the laptop the **+ became an Add button in the bar**, beside ···, because a floating
  - sat on the hearts column (the fault today's phone has over the last folder). The phone keeps the floating +, above
    the tab bar, with the list ending clear of it. The laptop drops the bar's Archive, since the tree holds it.

## Canvas 124 (2026-11-11): every row shows its music; one library shape, 44 targets

Owner: "all the pages … all components … fully functional designs"; seven-questions' Scan first: "a picture where a thing is
referenced". The one library shape (Songs, Progressions, Accompaniment, Exercises) changed for all four.

- **A song's row shows its first notes** on a white page (its incipit), in place of a coloured key letter; the key is
  already in "Composer · Key".
- **A folder shows a stack of pages** on its colour, and its line says what it holds ("23 songs · 4 learned"); the
  repeated count on the right goes.
- **Open all / Close all** goes: each section folds by its own heading.
- **Laptop:** Places are quiet rows, only the chosen one tinted; the second list is the folders (a swatch, name, count),
  not a repeat of the table's sections.
- **Targets:** place chips, search, Sort and filter and section headings 44 high; Back sits 12 from the edge.
- Loop round 10 (built to the Songs board): the search is filled and borderless, 44 tall, the filter button beside it the same; place chips are pills on the muted fill, the chosen one keeps the one chosen fill (R15, kept over the canvas's solid ink); section heads (Folders, Practice's groups) in the bold sans; My songs · Explore two bold titles, the other faded, no underline. All are kit parts, so every library changed with them.
- Archive (loop round 10, built to canvas 133): the bar's Archive icon opens the Archive; Restore all a soft pill under the bar; the rows in one card on their small covers with Restore as a soft pill; Deleted songs › Trash inside it; Empty Trash likewise under the Trash's bar; on a laptop the column centred. The empty state's round mark everywhere.
- Folder (loop round 10, built to canvas 133): its head as the board draws it: the folder's tile at 64, its name large in sans, what it holds ("22 songs · 4 learned"); the bar keeps Back, Select and the gear, the name for a screen reader. Kept against the board: the search, the place chips and the rows' heart (the library's one row).
- Groups (loop round 10, built to canvas 133): Join with a link is the bar's link icon (no one-item More); Your groups; Shared with me lists the folders others shared, "12 songs · Shared by Maria · Choir"; New group is the one honey + on a phone, New in the bar on a laptop (one dial, kept over the board's pill). Not shot signed in: the dev build has no fake account.

## References (2026-11-08)

The reference apps each page was refactored to, in the calm language (owner: "refactor them properly and look at
the example apps and websites"):

- My songs: Apple Music Library (Sort, Recently Added), forScore's library, Simply Piano (heart, search), Mindscape.

## Decided against

From r61 `research-player-songs.md` (removed; `git show f7e9ef0b9:.scratch/r61/plan/research-player-songs.md`), §3 (the Songs rows; the Player's are in
`player-pace-and-settings.md`):

### 3. Rejected

Research items that conflict with a ruling, with the ruling quoted.

- **Difficulty dots or level on a library row** (Metronaut `showDifficulty`, `level1..3`).
  - Ruling: a song row is "its small cover (its first notes on a printed staff), 'Composer · Key', a ♡ one tap".
  - Level lives in the filter and sort instead (Songs items 3 and 6).
- **A "Recently played" place chip or section beside Continue** (Metronaut "Already Played", Flat "Recent").
  - Ruling: "the place chips All · Favourites · Learning · Learned (no Recently played)".
- **Filters as chips (Created by Me / Community, privacy, With chords)** (Flat B6).
  - Rulings: "No 'Chords I know' or 'With chords' chips"; the place chips are "never repeated as removable chips or in the button's count".
- **A delete or archive dialog first** (Flat B5 "Delete score?").
  - Ruling: "archiving a song, a folder or what Select chose happens at once with Undo in its toast, never asked first".
- **"Explore the community" / Browse as an empty state's way out, or in the add menu** (Flat B8).
  - Ruling: "The Public library is a place, never an add option."
- **Card style at Home** (Flat playlist covers, Metronaut playlist art).
  - Ruling: "Card style is a folder's alone, from its Settings, as the board draws it."
- **A changed empty-search line naming tags** (Songs item 4).
  - Ruling (loop round 24): the line is "Check the spelling, or try a song’s title or its composer." It stays word for word.
