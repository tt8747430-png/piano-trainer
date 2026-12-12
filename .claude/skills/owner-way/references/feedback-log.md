# What the owner has asked for, by area (history)

Written no more (owner, 2026-12-10: "write in the one place spec"): every decision now goes only into its area's spec
(`design/specs/<area>.md`, The rulings as they stand). This file is history: searched with `grep` for the thing in
hand (a control's name, a "Never"), never read whole, never added to. Where it and a spec differ, the spec wins.


## Score editor

### The bar, the menus and Credits

- **One scroller (owner, 2026-12-10: "we have two scroll bars"):** the Player and the editor never scroll as a page;
  only the score, the panel and the keys scroll inside themselves. Never a bare page under the keys.
- **The panel as a window (owner, 2026-12-10: "docked to the right left bottom like a normal window … or even
  maximize or proper close", Rider's tool windows):** a View mode ⋮ in the panel's head docks it left, right or at the
  bottom, floats it (moved by its head, resized by its edges) or maximises it, and Hides it; wide places lay its
  sections in columns. Never a panel that can only float or dock left.
- **Tab walks the whole editor (owner, 2026-12-10: "a lot of things you didnt account for the tab walking"):** a printed
  text's ring hugs the text, never its 44 target; clipped key grids open while focused. Never a ring cut by a line, a
  grid or a scrollbar.
- **Build a chord as Flat's Chord panel (the loop, 2026-12-10, from the owner's "proper styles and layout"):** Root ·
  Quality · Bass tabs, quiet grids, each choice advancing to the next tab, Add at the foot. Never rows of bordered
  chips.
- **The chord autocomplete (owner, 2026-12-10: "make proper refactor with proper styles and layout"; "i dont quite
  like the styles of the autocomplete and the text box"):** under the chord's own box, a list of chords with their
  notes, ↑ ↓ and Enter, "Build a chord…" at its foot, as Dorico's popover and Flat's quick entry. Never bordered chip
  walls, never a card wrapping the box and its list as one shape.
- **Layout live (owner, 2026-12-10: "remove the preview and make proper implementation of the layout to be live"):**
  Layout keeps the toolbar, the editable page and the keys; no "Preview of your score", no thumbnail. Never call the
  live page a preview, or hide the tools for a panel.
- **Chords typed in their own box (owner, 2026-12-10: "i want to type direclty in the chord box and not in a separate
  box"):** the printed chord becomes its text box, in its own face and size, growing as it is typed; suggestions and
  the wizard in a strip under it. Never a field card laid over the chord.
- **Chord symbols as text boxes (owner, 2026-12-10: "selected like a text box and double click to edit … drag and
  drop freely … like in powerpoint"):** a click frames the chord, a double click types it in place, a drag moves it
  freely with PowerPoint's guides (row line, beat centre, even gaps) and a tip naming the place. Never again a click
  that opens a field, a caret bar beside a chosen thing, or a grey box round typed text.
- **Feathered beams (the loop, 2026-12-10, Sibelius's keypad, Dorico's, MuseScore's):** Beams' toggles fan a beam
  group for accel. or rit., drawn by the app as Verovio ignores the beam's form.
- **Five-stroke tremolos (the loop, 2026-12-10, Sibelius's keypad):** Ornaments and the two-note tremolos run to five
  strokes; a four-stroke two-note tremolo now survives reopening.
- **Ossia (the loop, 2026-12-10, MuseScore's, Dorico's and Sibelius's ossia staff):** Bars' Ossia, Swap with ossia
  and Remove ossia, and the menus' Paste as ossia, print another way to play chosen bars on a small staff over them,
  never played.
- **Reset positions (the loop, 2026-12-10, MuseScore's Reset shapes and positions):** ⌘⇧P with no mark chosen,
  and Bars' key after Chord symbols from the notes, put every moved mark in the chosen bars back.
- **Swap staves (the loop, 2026-12-10, Dorico's Swap Staves):** Notes' key after Exchange voices trades the chosen
  bars' notes between the piano's upper and lower staff.
- **Extend and Shorten to next note (the loop, 2026-12-10, Dorico's Extend and Shorten To Next Event):** Notes'
  keys after the Scissors fill the rest after the chosen notes, or cut a held note back to the next note of its voice.
- **Chord symbols from the notes (the loop, 2026-12-10, Dorico's Generate Chord Symbols from Selection):** Bars'
  key after Realize chord symbols names the chosen bars' chords from their notes, beat by beat, where they change.
- **Paste into voice 1 and 2 (the loop, 2026-12-10, Dorico's Paste Into Voice):** the right-click menus paste the
  copied notes into one voice of the piano staff, the other voice kept.
- **Scissors (the loop, 2026-12-10, Dorico's U and ⌥U):** Notes' keys after Force duration cut the chosen notes after
  the chosen value (⇧U) or into it (⌥U), as separate notes.
- **Bar number (the loop, 2026-12-10, Sibelius's and Dorico's bar number change):** Bars' key after Not counted sets
  the number a bar prints; the bars after it count on from there.
- **Auto beam (the loop, 2026-12-10, MuseScore's beam palette, Dorico's Reset Beaming):** the first beam key returns
  the chosen notes to the meter's beaming.
- **Nashville number (the loop, 2026-12-10, MuseScore's Add › Text):** Text's key after Roman numeral prints the
  chord as its degree in the key under the staff (4, 6m7, 1/3).
- **Remove system breaks (the loop, 2026-12-10, MuseScore's Tools):** Bars' key after System break clears the
  breaks in the chosen bars, or the whole song when nothing is chosen.
- **Suppress courtesy accidental (the loop, 2026-12-10, Sibelius's keypad .):** Pitch's toggle after Remove
  accidentals leaves the automatic courtesy accidental off the chosen notes.
- **Remove accidentals (the loop, 2026-12-10, Sibelius's keypad 0):** Pitch's key after Courtesy accidental returns
  the chosen notes to the key's pitches, every printed accidental gone.
- **Remove selected range (the loop, 2026-12-10, MuseScore's Ctrl+Del):** ⌘Delete takes the chosen span's time out
  of every staff; the bar shortens.
- **Five caesuras (the loop, 2026-12-10, Dorico's Holds and Pauses):** Articulations hold Caesura, Thick, Short,
  Curved and Single-stroke after the Breath mark; MusicXML 4's caesura values both ways.
- **Paste half and double duration, Swap with clipboard (the loop, 2026-12-10, MuseScore's Edit menu):** the
  right-click menu after Paste.
- **Natural sharp and Natural flat (the loop, 2026-12-10, MuseScore's palette, Sibelius's keypad):** Pitch's keys
  after Triple sharp print ♮♯ and ♮♭; MusicXML both ways.
- **Replay in the editor (the loop, 2026-12-10, Sibelius's Replay):** ⌥Space plays again from where Play last
  started, as the Player's.
- **Force duration (the loop, 2026-12-10, Dorico's Force duration):** Notes' toggle after Laissez vibrer tie writes
  the chosen notes as one value each, never split at the beats.
- **Exchange voices (the loop, 2026-12-10, MuseScore's Exchange voice 1-2, Dorico's Swap Voice Contents):** Notes'
  key after Voice 2 swaps the chosen bars' two voices on the piano staff.
- **Realize chord symbols (the loop, 2026-12-10, MuseScore's Tools):** Bars' key after Fill with slashes writes the
  chosen bars' chord symbols as close chords on the staff at the caret, each held to the next symbol.
- **Boxed text (the loop, 2026-12-10, Sibelius's Boxed text, MuseScore's frame):** a toggle after Text that frames
  the chosen note's text; MusicXML's rectangle enclosure both ways.
- **Bar length (the loop, 2026-12-10, MuseScore's Actual duration):** Bars' key with a units stepper; and the
  score now pans to a Tab's focus, so no ring is cut under the keys.
- **Delete empty bars at end (the loop, 2026-12-10, MuseScore's Remove empty trailing measures):** Bars' key after
  Join bars; the app's Bars order brought to the board's.
- **Rhythmic slashes (the loop, 2026-12-10, MuseScore's Toggle rhythmic slash notation):** the chosen notes as
  slashes on the middle line, stems and beams kept, silent; a toggle beside Notehead.
- **Fill with slashes (the loop, 2026-12-10, MuseScore's Tools, Dorico's slash regions):** Bars' key fills each
  empty chosen bar with a stemless, silent slash per beat on the middle line.
- **Lyrics (.txt) export (the loop, 2026-12-10, Sibelius's Export Lyrics, MuseScore's Copy lyrics):** Export's
  row after MIDI on a song with words; each verse as plain text, a paragraph per section.
- **Unroll repeats (the loop, 2026-12-10, MuseScore's Tools › Unroll repeats):** the score written out as the Player
  plays it, repeat signs and jumps gone, each pass taking its verse; greyed while there are no repeats.
- **Figured bass (the loop, 2026-12-10, MuseScore's Add › Text › Figured bass):** Text's ⇧G field over the chosen
  note, the figures stacked under the lowest staff, ♯ ♭ ♮ from # b n; editable where they print.
- **The laptop editor as Flat's new editor: a rail, one panel, the name a menu (owner, 2026-11-26: "this now are the new
  settings … we dont need legacy settings"; "the header look like this and the title like this with these options"; "I
  dont like how this arrangement is centered"; "make proper wordings not takes"):** a rail beside one panel (Versions,
  View, Notation, Instruments, Layout, Audio; Search and Shortcuts at its foot). The song's name with ▾ is the score's
  menu: Credits, Transpose, Recordings, then after a hairline Share link, Export ›, Print, and Keyboard shortcuts. The
  mode sits beside the name, never centred. Flat's legacy Document settings page
  is not built. "Takes" is "Recordings" everywhere (a take, Recording 3; No recordings yet).
- **No Done in the bar (owner, 2026-11-26: "and what is with this done button. why is it here"; "we are now on the
  player and editor not finished"):** the ink Done, which read as a save the app already makes and outshone the music,
  is gone on every board, in both modes and on both sizes; the Practice | Edit tabs are the way back to playing.
- **Credits opens as a proper layer, never a popover or sheet (owner, 2026-11-26: "like the title in the header and
  clickin on its edit button with pen icon we go to the credits page"; "it should open properly on a proper page … be
  carefull when you use teh popups"; "why the credits are still a popup and not a proper page like i said?"):** the name
  menu and the printed title open Credits. On a phone it is a page of its own (Back, Credits, the fields and Save in one
  centred 560 column), its Back returning to the menu it was opened from. On a laptop it is Flat's Edit Score Credits
  dialog, 640 over the score with Cancel and Save, never a page that hides the editor. The Page view fits its width
  beside the palette.
- **The menu says where the song is kept (2026-11-17, 2026-11-27):** under the song's name at the head of the laptop's
  name menu and the phone's ☰: "Saved on this device", or "Saved to your account" when signed in. A draft says where it
  stands there instead: Published · no changes, Saved · not published, Saving…, Offline: not saved yet, Not saved
  (crimson when not saved). A status goes in the bar or its menu, never in a row hung under the bar.
- **A menu's groups carry no titles (2026-11-17; the Player's ruling "i don't like the headings or titles of the
  settings sections"):** no "Settings" or "Publishing" label over the editor menu's groups.
- **Print from the editor (2026-11-17):** Print prints the draft on A4 pages through the Player's one print, with the
  editor's chord names, words, fingering, staves in sight and section headings, then asks the browser's print.
- **No Playback sound row (2026-11-17):** the app has one piano sound, so the row could change nothing ("if a control's
  effect cannot be seen or heard, it is wrong").
- **A laptop sub-page in one bar (2026-11-16):** the laptop Recordings page sets Back and its title in one bar, as every
  laptop sub-page's LTITLEBAR, and its list starts level with the review panel.
- **The editor's gates under its own Close (2026-11-20):** opening, offline and failed stand centred under the editor's
  Close, never at the top of a bare screen with one button and no way out. A song that is not there says so (This song
  can’t be found, Back to Songs), not that the connection failed.
- **A laptop's card heads as the kit's POPOVER (2026-11-20):** a sheet that is a card on a laptop sets its title at the
  start, 16 in, with no Done; a click outside or Esc closes it. A page under the first keeps its Back and centred title,
  as POPOVER's `back`.
- **Deleting an instrument goes at once (R38, 2026-11-15):** deleting an instrument (or hiding the piano) happens at
  once, "Deleted Voice · Undo" in its toast; Undo steps the score back and restores the staves' view; no question, no
  "Delete…".
- **The editor's draft (2026-11-11: "no roles, no edit mode"):** a built-in song's original is edited by an editor as a
  draft, with Publish…, Versions and Discard changes in its menu; what reaches every learner asks first.

### The page and the score

- **One engraving for every score (owner, 2026-11-26: "this accompaniment sheet doesnt look like a professioanal score";
  "on the phone the accompaniment doesnt look like a real sheet score"):** the Player prints the editor's page: the A4
  page with Dorico's spacing on a laptop, a page of the phone's width on the desk on a phone (three bars a line), the
  accompaniment credited in italic under the music's credit.
- **The page view as Flat's (owner, 2026-11-15: "also the page view"):** the pages' canvas reaches the screen's edges
  with no rounded frame round it; each page's number stands at its head's outer corner, right on an odd page and left on
  an even one, as Flat and an engraver print it (the Player's pages too).
- **Panorama hangs from the top (2026-11-27):** Panorama's one system hangs 16 under the toolbar, as Dorico's galley and
  Flat's horizontal view, never centred between the toolbar and the palette.
- **The score's line labels (2026-11-20):** a line's label ("1 · Verse · ♩ = 80") is never under 12 (14 on a laptop),
  with a space each side of "=". The chord names over the staff are bold in the book serif, one look in Play and Edit.
- **The boards draw the song's real staves (2026-11-20):** each system is Melody with its chords and words, then the
  Piano's treble and bass under a brace, as the app engraves the song; names on the first system, a bar number on the
  rest; the key signature's sharp on F; the heading as the song names its section ("Verse").
- **The score stays under the eye (2026-11-17):** hiding or showing the keys leaves the caret's line where it was
  mid-score; only at the score's end, with no room to scroll, does the music settle down.
- **Export opens on a Printable PDF (2026-12-10, owner: "improve the export or print"):** a real `.pdf` of the
  song's pages, first in every export list as Flat's; page range and copies stay the browser's print dialog's, the
  staves and paper their own homes (Instruments, Layout).
- **The toolbar holds Flat's essentials and a Lasso (2026-12-10, owner: "what about the toolbar at the top, do we use
  it properly"):** Voice 2 and Respell join ♮ ♯ ♭; a Lasso draws a box over the score and selects what it covers.
- **The chord popup and the menus read at once (2026-12-10, owner: "the adding chord popup and other popups"):** the
  suggested chords wrap, three and a half rows at most; ⌘K is the chord field, the editor's Search `/`; menus wear a
  thicker glass so the score behind never smears into a grey cloud.
- **The title block moves, as Sibelius's (2026-12-10, owner: "everything editable and draggable on the score"):** the
  title and the credits each drag up or down on the page (Sibelius's page-aligned text moves vertically only); a click
  still types in place.
- **Use for new songs in Layout (2026-12-09, owner: "check whether you removed other features with such excuses";
  replaces the ruling of 2026-11-17 that left it out):** Layout's foot holds Use for new songs and Reset, as Dorico's
  Layout Options' Save as Default and Reset to Default: the song's layout becomes the one every new song starts from
  ("New songs will use this layout · Undo"), and Reset returns the song to it; both grey while the song already has it.
- **The editor's foot reaches the screen's edge, as Flat's:** what stands last (the keys, else the palette) runs on
  under the home indicator, its own paper filling the inset, instead of a bare band of page under it.
- **Laptop and phone:** on a laptop a docked side panel and a note-entry toolbar, never a folded bar at the foot
  ("annoying and not movable"). On a phone a bottom sheet that shrinks the score, usable as Sibelius, with no page
  overflow. All staves the same width.
- **One home each, as Flat (2026-11-05: "we can at the same time edit the time signature from the settings and from the
  palette which is strange"):** the time signature, key and clef are set in the palette's category, which their printed
  signs open; the title opens Credits.
- **Editing on the score:** everything printed is editable there. No staff selector. A note chosen, then a value tapped,
  changes that note, and the edge between editing and adding is obvious. Delete goes back note by note. Drag a note up
  and down. Chords typed, or chosen with the app's full chord interface.
- **Staves** are plain: add, remove, rename, hide. Hiding never deletes notes; a toggle never clears the score. A song
  can be a single staff.
- **Every song is editable.** Where something cannot be, the learner is told why.
- **Professional wording (2026-11-05: "write professionally, not plain words"):** precise notation terms and concise
  sentences, as Apple, Flat, MuseScore and Dorico write them, in English and Russian.
- **A real notation app ("proper scores, proper functions like a real music notation software"; "the same features and
  same music notation and same icons and styles"):** like Flat's. No hand separation or verse adding inside it.

### The toolbar and the palette

- **A real toolbar, panes that resize, Page and Panorama only (owner, 2026-11-26: "reserach the flat editor workflow …
  we need real toolbar like on the laptop, real resizable interactions … remove the vertical scroll and leave only the
  page and panorama view and make proper layout for the sheet"):** Flat's 56 toolbar under the bar: the note-input pill
  at its start; Delete, Undo, Redo, Copy, Cut, Paste, zoom, Piano keys, Export and Print at its end; on a phone the same
  row scrolls sideways. The palette is a panel at the left dragged from 280 to 520; the keys are dragged from 96 to 260.
  Page lays the song on A4 (17.2 mm margins, 7 mm staff, Words left and Music right, systems justified), Panorama one
  system at its natural spacing; the vertical view is gone. Note spacing as Dorico's: 3½ spaces a quarter, √2 per
  doubled value, 1½ at least. Spec: `design/specs/score-editor.md`, R74.
- **The palette as Flat's, its menus too (2026-11-05: "this menu in the palette doesn't follow how the flat editor does
  this … as close as possible as the flat editor and its ui and its management and features"; owner, 2026-11-15: "why
  don't you make the design exactly like the flat editor"):** every section in one scroll; Time signature as Flat's
  tiles with Customize; Key signature and Clef bare tables; Tempo in Measure. Under the music, at the sheet's foot, the
  categories are Flat's tab bar of signs (♩, ♭♯, >, tr, ppp, the barline, 𝄞, ♯♯, 4/4, the repeat, Aa) in a sand pill,
  each named in its tooltip, with the button that unfolds the palette beside it; unfolded, every section is a ruled
  table of 44px cells in a hairline box, a wide key two cells. The tabs carry no short names (en, ru).
- **The palette's eleven categories (2026-11-15):** each item where `EditorPalette.tsx` keeps it: the slur and fingering
  in Articulations, the pedal in Dynamics, the octave lines in Pitch.
- **Hide what can never apply; grey what cannot act now, as Flat's (2026-11-05: "show only the actions relevant at that
  time like the write as common in the 5/4 is not relevant and is weird that it is shown but is disabled"; owner,
  2026-11-15: "make the design exactly like the flat editor"):** a tool that can never act in this place is not shown
  (write as common in 5/4). With no note chosen, Pitch, Articulations, Ornaments, Dynamics and the tempo marks keep
  every key in its place at 40%, disabled, "Choose a note" their tooltip; the phone's row the same; no line of text
  stands in their place. Replaces R32-B's "only the tools that act on what is chosen are drawn".
- **Publish in batches (owner, 2026-12-10: "do you really need to publish the artifact so often, don't you have it locally?"):** boards are checked locally from their shots; the canvas is published once a queue item is finished or about five ledger lines are pending, never after each change.
- **A tuplet from a chosen note (the loop, 2026-12-10):** the note opens the group and the rest of its span becomes the tuplet's rests, as Sibelius; it no longer knocks the bar off the grid.
- **A line's end dragged (owner's ask, real-life gestures, 2026-12-10):** left moves bars to the next line, right brings them back.
- **A mark ⌥-dragged is copied (owner's ask, real-life gestures, 2026-12-10):** the copy lands on the note nearest the drop.
- **A note dragged onto the other hand's staff (owner's ask, real-life gestures, 2026-12-10):** it crosses there at its own pitch, the other staff shaded while it hovers.
- **A tuplet dragged across its notes (owner's ask, real-life gestures, 2026-12-10):** its number and bracket go to the other side.
- **A slur's arch dragged (owner's ask, real-life gestures, 2026-12-10):** a chosen slur's middle knob deepens or flattens it.
- **A tie dragged across its notes (owner's ask, real-life gestures, 2026-12-10):** a chosen tie dragged toward the other side of its notes flips there.
- **A beam dragged across its notes (owner's ask, real-life gestures, 2026-12-10):** the beam is a grip; dropped past the heads it flips every stem under it.
- **A stem's length dragged (owner's ask, real-life gestures, 2026-12-10):** an unbeamed stem's tip dragged along it lengthens or shortens it, released where the preview ends.
- **A rest dragged up or down (owner's ask, real-life gestures, 2026-12-10):** a printed rest drags by staff positions, kept in the layout as the labels' places are.
- **A palette tile dragged onto a note (owner's ask, real-life gestures, 2026-12-10):** MuseScore's drag from the palette: the tile's face follows the pointer and, dropped on a note, chooses it and acts; a 350 ms hold on touch.
- **Hairpins drawn out from a note (owner's ask, real-life gestures, 2026-12-10):** the chosen note's wedge grips under its staff, dragged to a note, draw a crescendo (<) or a diminuendo (>).
- **A note dragged sideways (owner's ask, real-life gestures, 2026-12-10):** the chosen note's grip moves it in time past its neighbours; swapping no longer fails in parts with overlapping notes.
- **Ties and slurs drawn as arcs (owner's ask, real-life gestures, 2026-12-10):** the chosen note's arc grip, dragged to a note, ties (next note, same pitch) or slurs.
- **Beams drawn stem to stem (owner's ask, real-life gestures, 2026-12-10):** a drag from a stem's tip to another stem's tip beams the notes between, as a pen would.
- **A section's words (owner's ask, everything typed in place, 2026-12-10):** the section name's menu has Words… for the text after the name; the menu opens on release, so the name still drags.
- **Typed popovers open on the value (owner's ask, everything editable in place, 2026-12-09):** tempo, key and time popovers hold the current value, selected; a double-click on a dynamic opens it.
- **Full screen (owner's ask on the layout, 2026-12-09):** the laptop toolbar's Full screen after the zoom, ⇧⌘F, as Flat and Dorico; Exit full screen turns it back.
- **The panel popped out (owner's ask, 2026-12-09):** Pop out in each panel's head floats it over the score as a window moved by its head; Dock puts it back.
- **Articulations dragged freely (2026-12-09):** a chosen staccato, accent or any articulation drags in both axes.
- **A lyrics line and the chord names dragged (2026-12-09):** a syllable or chord name dragged up or down moves its whole line; sideways it still moves to another note.
- **A slur and a pedal mark dragged freely (2026-12-09):** a chosen slur or pedal mark drags in both axes; Reset position and Undo return it.
- **How is it printed? (Flat's release notes, 2026-12-09):** importing a part named Clarinet in B♭ with no transposition asks For B♭ · Concert pitch.
- **Duplicate and / (Flat's release notes, 2026-12-09):** the song's name menu has Duplicate before Share link; / opens Search.
- **Ties into each ending (Flat's release notes, 2026-12-09):** Tie on the note before a 1st ending ties it into every ending; playback holds it each pass.
- **The score's menu by key (Flat's release notes, 2026-12-09):** ⇧F10 and the Menu key open the right-click menu at the chosen notes or the caret.
- **Audio with click (Flat's release notes, 2026-12-09):** Export lists Audio with click (.wav) after Audio, on both sizes.
- **Repeats after D.C. and D.S. (Flat's release notes, 2026-12-09):** a switch under Play repeats, off by default; on, repeats and endings play again after a jump.
- **Tempo section and tempo words (Flat's release notes, 2026-12-09):** Tempo after Bars in the palette; Larghissimo to Prestissimo print their word before the mark.
- **Stem up and Stem down (Flat's release notes, 2026-12-09):** in Pitch and representation after the cross-staff keys; set the chosen notes' stems and their beam's.
- **The palette's sections by key (Flat's release notes, 2026-12-09):** ⌘⌥1 to ⌘⌥9 open Note to Time, unfolded, at the top, the first key focused.
- **Bar marks dragged freely (owner, 2026-12-09: "also other things on the score"):** rehearsal marks, segno, coda, Fine, To Coda, D.C./D.S. and repeat times dragged anywhere, kept in the song's layout, one Undo.
- **The palette's names on or off (owner, 2026-12-09: "options with names and with no names switch like flat"):** a Names switch in the Notation panel's head and the phone's open sheet turns the icon tables into two columns of sign and name; off, icons with tooltips.
- **The palette's section titles in the sans (2026-11-15):** 15, 600, ink, as the Editor boards draw them, never the
  book serif.
- **The palette's marks in the boards' serif (2026-11-18):** dynamics, ornaments and articulations (mf, p, tr, >) keep
  their engraved bold italic in Iowan Old Style, never a third face.
- **No fog at a strip's end (owner, 2026-11-15: "and such fog at the end of the stripe for scrolling is not good"):**
  the palette's category strip and its row of values scroll sideways with no fade at either edge; the next item is
  simply cut by the edge, as Flat's palette is (`flat-score-editor` 01–03).
- **Palette:** a real card that keeps its height between tabs and never flickers. Folded, one scrollable row; open, the
  sections as structured, animating well. Tools that only repeat a tap on the sheet go. Navigation and delete leave the
  note tools.
- **The palette folds without a jump (2026-11-17):** folding and unfolding cross-fade the tool row and the sections in
  150 ms on the app's curve, the sections rising 8; instant under reduced motion.
- **A key in a grid narrows to its cell (2026-11-19):** every key in a grid narrows to its 44 cell, so no key overlaps
  the next (the Recent row's keys included).
- **Menus:** names fit and say what they do. Bar length and clef change are not "Add". Text terms (dolce) read before
  opening. Real terms: crescendo. Each action its own meaningful icon, never one eye for all. Repeat icons fit.
- **Fingering** is an option where it belongs, never a palette mode.
- **Notation we have, as Flat has:** 64ths, tuplets, octave lines, glissando, every articulation and dynamic, repeats
  ×N, endings 3–4, page breaks, bar repeats, multi-bar rests, tempo changes, Roman numerals, free text, two-note
  tremolo, grace notes of both kinds. Shortcuts in every tooltip; the chord wizard.
- **The tempo's pickers say their name once (2026-11-15):** Beat and Tempo text stand at the row's start, so their
  pickers show the value alone (♩, None), in the editor's Tempo sheet and the New song sheet alike.

### Note input and the keys

- **The keys as Flat's (owner, 2026-11-15: "it doesnt make ant sense for the keyboard to close like thet, make like the
  flat editor does"):** unfolding the palette never folds the keys into a strip; they step aside under the open palette
  and come back as it folds, their own state untouched; the piano button is their one switch, and hidden they leave
  nothing behind.
- **One keyboard as the boards draw it (owner, 2026-11-15: "the keyboard is not consistent across the app with new
  design"):** a plain key's name ("C4") is 12, medium, in the key's own ink at 60% (so "C3" reads on every keyboard, Day
  and Night); a lit or marked key's label bold in its own ink, on every keyboard (Practice, the Player, the editor); a
  white key is never narrower than 26 (about two octaves across a phone), the editor's keys included.
- **The keys hold middle C when the caret has nothing:** with no note at the caret (a new score, an empty bar, a rest
  with no hand under it), the editor's keys centre on C3 to C5; with notes at the caret they follow them.
- **The keys beside the docked panel (2026-11-15):** on a laptop the keys run from the panel's edge to the screen's edge
  and the panel runs on to the screen's foot; the keys never pass under the panel.
- **A slower hand's chord written as one (2026-11-17; the setting 2026-12-09, owner: "check whether you removed
  other features with such excuses"):** keys struck within the chord window are one chord: Settings › MIDI keyboard ›
  Chords › Chord detection, Tight 60 ms · Normal 100 ms (Dorico's default) · Loose 160 ms, as Sibelius's step-time
  chord tolerance.
- **Go to bar (2026-11-17; Flat's and Dorico's ⌘G):** ⌘G hangs a small card under the sheet's head, the caret's bar in
  its field and "of 16" beside it; Enter takes the caret to that bar's first beat; listed in the shortcuts sheet.
- **Tie writes the next note tied (2026-11-17):** with the caret after a written note or chord, `,` holds it on at the
  value chosen and moves on, as Dorico's Tie in note input; a note after it of the same key is still joined.
- **Accidentals reach the note just written (2026-11-17):** with nothing chosen, ♮ ♯ ♭ (0 = −) and Respell change the
  note or chord the caret last wrote, as Flat's and Dorico's do; no new key.
- **Chords by interval (2026-11-17):** ⌥2 to ⌥8 add a note a 2nd to an octave above the chord chosen or just written, in
  the key, ⇧⌥ below, as Flat's; listed in the shortcuts sheet.
- **A bar on Cmd (2026-11-17):** ⌘← ⌘→ the previous or next bar and ⇧⌘ extend to it, as Flat and Dorico; Home and End
  keep the score's ends; Alt with ← → does nothing.
- **⌘A chooses the whole staff (2026-11-17):** Cmd or Ctrl with A selects every note of the staff at the caret, as
  Flat's and Dorico's, so an accidental, a value or Delete reaches all of it; listed in the shortcuts sheet.
- **The bar keys as Flat's (2026-11-17):** ⌥Enter adds a bar after, ⌘⇧Enter one at the end, ⌘Enter the system break, one
  key pressed where a line starts there and pressed again to join it (no "Join lines"); ⌥. the double dot; the shortcuts
  sheet says the palette's words.
- **Repeat (2026-11-17):** a key after Rest and ⇧R write the notes chosen, else the note or chord just written, again
  right after them, the copy chosen, as Flat's and Dorico's R; the clipboard is untouched.
- **Voice 2 (2026-11-17):** a key after Chord in Input mode and ⇧V write the piano staff's second voice, stems down
  under the first, as Flat's and Dorico's V: a held note under a moving tune; each voice's edits leave the other's
  notes; greyed on a single staff.
- **Cross-staff (2026-11-17):** Cross to upper staff and Cross to lower staff after the octave pair in Pitch, ⌘⇧↑ ⌘⇧↓,
  as Dorico's: the notes drawn on the piano's other staff, still their hand's; the key toward their own staff brings
  them back.

- **Turkish accidentals (2026-12-10, owner: "add features from the musescore dorico flat sibelius"):** Pitch gains
  Koma, Bakiye, Küçük and Büyük mücenneb, sharp and flat, after the quarter tones, as Dorico's 53-EDO Turkish set;
  they sound in commas of 1200/53 cents and round-trip through MusicXML. Sori and Koron follow, Dorico's 17-EDO
  Persian pair.

- **Quarter tones as arrows (2026-12-10, owner: "such exuses are not correct"):** Layout › Accidentals gains
  Quarter tones, Stein-Zimmermann or Arrows (Gould's), as Dorico's accidental systems.

- **Parts (2026-12-10, owner: "add features from the musescore dorico flat sibelius"):** Export gains Parts (.pdf)
  after Printable PDF: each instrument's part on its own pages, zipped, as MuseScore's and Dorico's; shown only for a
  song of two or more instruments.

- **Not counted (2026-12-10, owner: "implement all the musescore features"):** Bars gains Not counted, a bar left
  out of the numbering, as MuseScore's Exclude from measure count.

- **Text after the music (2026-12-10, owner: "implement all the musescore features"):** Credits gains a text
  printed under the last line, as MuseScore's text frame, for a hymn's further verses.

- **Split bar and Join bars (2026-12-10, owner: "implement all the musescore features"):** Bars gains Split bar
  (at the caret) and Join bars (the chosen bars into one irregular bar), as MuseScore's Tools › Measures.

- **Chord symbols by playing move on (2026-12-10, owner: "add features from the musescore dorico flat sibelius"):**
  a chord played into the chord symbols is written, then the caret steps on, as Sibelius's.

- **Search runs every shortcut (2026-12-10, owner: "add features from the musescore dorico flat sibelius"):**
  Search lists the screen's shortcuts after its suggested acts and runs the one chosen, as Dorico's Jump bar.

- **Movements (2026-12-10, owner: "add features from the musescore dorico flat sibelius"):** Bars gains New
  movement, as Dorico's flows: a final barline before it, a new line, its bars counted from 1 with full staff names.

- **2-up and Booklet (2026-12-10, owner: "improve the export or print"):** Export gains 2-up (.pdf) and Booklet
  (.pdf) after Parts, as Dorico's page arrangements, two pages a landscape sheet, the booklet folded in order.

- **Test sound (2026-12-10, owner: "add features from the musescore dorico flat sibelius"):** each staff's card in
  Audio › Volume plays a short arpeggio at its level and pan, as Sibelius's Mixer.

- **Scrub (2026-12-10, owner: "add features from the musescore dorico flat sibelius"):** ⇧[ and ⇧] step the
  editor's caret beat by beat and sound every staff, as Sibelius's scrub; the Player's arrows already do it.

- **Gap after final barlines (2026-12-10, owner: "add features from the musescore dorico flat sibelius"):**
  Playback options gains it, 2 s at first, as Sibelius's Performance option; play pauses after a final barline
  inside the song.

- **All notes off (2026-12-10, owner: "add features from the musescore dorico flat sibelius"):** Playback options
  ends in All notes off (⇧O), as Sibelius's, silencing every held key and pedal.

- **Live tempo's options (2026-12-10, owner: "add features from the musescore dorico flat sibelius"):** Count-in, Tap
  points (Beat · Half bar · Bar), Beat multiples and Sensitivity (Smooth to Follow) in a card before Record, as Sibelius's Live Tempo Options, saved
  with the song.

- **Live tempo's graph (2026-12-10, owner: "add features from the musescore dorico flat sibelius"):** the Live tempo
  card draws the kept tempo beat by beat over the written tempo, as Sibelius's Live Tempo Display; Calibrate stays out
  by the ruling that deleted Calibrate timing.

- **Live tempo (2026-12-10, owner: "add features from the musescore dorico flat sibelius"):** Audio gains Live
  tempo after Tuning: Record, tap Space on each beat, the music follows; Play live tempo plays it back, Clear with
  Undo, as Sibelius's Play › Live Tempo.

- **Shape notes (2026-12-10, owner: "add features from the musescore dorico flat sibelius"):** View gains Shape notes
  after Note colours: Aikin's seven heads by the note's degree in the key, as Flat's view option and Sibelius's Apply
  Shape Notes; Note names win over it.

- **Organ (2026-12-10, owner: "such exuses are not correct"):** New instrument's Organ adds a treble and a bass staff
  under one brace, named once; two adjacent same-named staves, the lower in bass clef, are one instrument.

- **Low-CPU playback (2026-12-10, owner: "such exuses are not correct"):** Playback options ends in Low-CPU playback,
  as Flat's: the Room plays dry while it is on; exports keep it.

- **Lines (2026-12-10, owner: "add features from the musescore dorico flat sibelius"):** Line, Dashed line, Line with
  arrow, Dashed line with arrow and Wavy line after the brackets, as Dorico's Lines panel; the app redraws Verovio's
  bracket as each.

- **Brackets (2026-12-10, owner: "add features from the musescore dorico flat sibelius"):** Bracket, Dashed bracket and
  Dotted bracket after Slur, as Dorico's hooked lines; dragged, stretched and deleted as an octave line.

- **Triple flat and Triple sharp (2026-12-10, owner: "such exuses are not correct"):** Pitch's accidentals reach
  three after Double sharp, as Dorico's and MuseScore's.

- **22ma, 22mb and Loco (2026-12-10, owner: "such exuses are not correct"):** Pitch's octave lines reach three
  octaves after 15mb; loco is a technique word after ord.

- **Pan per part (2026-12-10, owner: "add features from the musescore dorico flat sibelius"):** each staff's card in
  Audio › Volume has Pan under its level, L 100 to R 100 in tens, C in the middle, as every editor's mixer.

- **Tuning in Audio (2026-12-09, owner: "check whether you removed other features with such excuses"):** Audio's
  Tuning after Room, Concert pitch A = 440 Hz on a stepper (415–466), as Flat's, MuseScore's and Sibelius's master
  tuning, for playing along with a piano or a recording that is not at 440; app-wide, the drums untouched.

- **Retrospective record (2026-12-09, owner: "add features from the musescore dorico flat sibelius"):** MIDI
  keyboard's Retrospective record under Record (⌘⌥R), as Dorico's: the last phrase played without Record armed becomes a
  recording, reviewed as any other.

- **Transposing score (2026-12-09, owner: "add features from the musescore dorico flat sibelius"):** View › On the
  page holds Transposing score (off); Clarinet in B♭ prints a tone up with its own key when it is on.

- **Select filters (2026-12-09, owner: "add features from the musescore dorico flat sibelius"):** Select after
  Paste holds All of the staff, More, Top note, Bottom note, Voice 1 and Voice 2, as Dorico's Edit › Filter and
  Sibelius's Select.

- **MIDI import options (2026-12-09, owner: "add features from the musescore dorico flat sibelius"):** Import
  asks a MIDI file's Split point and Quantize before it makes the song, as Dorico's Import MIDI dialog.

- **Laissez vibrer tie (2026-12-09, owner: "add features from the musescore dorico flat sibelius"):** Notes holds
  Laissez vibrer tie after Cue size, as Dorico's laissez vibrer and Sibelius's tie into nothing.

- **Detect grace notes (2026-12-09, owner: "add features from the musescore dorico flat sibelius"):** Review your
  recording holds Detect grace notes, on, after Fill gaps, as Dorico's quantize option.

- **Labels dragged freely (2026-12-09, owner: "tempo or verse are also text that is freely movable"):** a line's
  label with its tempo drags anywhere and stays, in every view and print; Shift+drag moves a section to another bar.
- **Marks dragged freely (2026-12-09, owner: "freely movable on the score like the musescore does"):** a drag moves a
  dynamic, word, tempo change, fermata or hairpin anywhere by half spaces and it stays; Shift+drag moves it to another
  beat; Reset position returns it.
- **Dorico's popovers (2026-12-09, owner: "the adding chord popup and other popups"):** Type a tempo ⌥⇧T, Type a key
  ⌥⇧K, Type a time signature ⌥⇧M: a field at the caret reads q = 96, Allegro, E♭, f♯, 3/4, C.
- **The title and credits typed in place (2026-12-09, owner: "is the text itself editable inline"):** a click on the
  printed title, subtitle or a credit's names types there, Enter writes and Esc restores, as Flat and Sibelius; the
  Credits page stays in the menu.
- **Right-click menus (2026-12-09, owner: "what about the right click menus also"):** a right-click on a note or mark
  opens Cut, Copy, Paste, the pitch acts, Tie, Voice 2, Flip, Hide and Delete at the pointer; on blank paper Paste,
  Chord symbol, Lyrics, Dynamic, Text, Rehearsal mark, the bar acts and the repeats, as Sibelius's Item and Create
  menus; each with its keys.
- **Image export (2026-12-09, owner: "implement all the musescore features"):** Export gains Image (.png) after
  Graphics (.svg): each page at 300 dpi, several zipped, as Dorico's and MuseScore's PNG export.
- **Note names C D E · Do Re Mi · C D H (2026-12-09, owner: "implement all the musescore features"):** Settings ›
  Notes gains Note names after Middle C, as Flat's Piano Key Naming: the keys and the named noteheads spell each note in
  letters, fixed-do syllables or German; chord symbols stay in letters. Note names now print in the editor's sheet too.
- **Note colours (2026-12-09, owner: "implement all the musescore features"):** View gains Note colours after Note
  names: each notehead in its Boomwhackers colour by pitch, as Flat's Note heads › Color and Sibelius's Boomwhacker
  Note Colors; the played and chosen notes keep their own colours.
- **Graphics export (2026-12-09, owner: "add features from the musescore dorico flat sibelius"):** Export ends in
  Graphics (.svg): each page as an SVG, several zipped, as Dorico's, MuseScore's and Flat's image export.

- **Accidentals (2026-12-09, owner: "add features from the musescore dorico flat sibelius"):** Layout holds
  Accidentals after Tuplets: Rule (Common practice · Every note) and Courtesy accidentals (Show · Hide), as Dorico's
  Notation Options.

- **Play on pass (2026-12-09, owner: "add features from the musescore dorico flat sibelius"):** Barlines and repeats
  ends in Play on pass ▾, passes 1 to 8 for the chosen notes, as Sibelius's and Dorico's Play on pass.

- **Tuplets (2026-12-09, owner: "add features from the musescore dorico flat sibelius"):** Layout holds Tuplets after
  Beam groups: Number (3 · 3:2 · None) and Bracket (Auto · Always · Never), as Dorico's and Sibelius's tuplet styles.

- **Move a mark (2026-12-09, owner: "make everything on the score editable"):** ↑ ↓ move a chosen dynamic, word,
  hairpin or fermata by half a space, ⌘ with them by two; Move up, Move down and Reset position (⌘⇧P) after Hide, as
  Sibelius's nudging and Reset Position.

- **Beam groups (2026-12-09, owner: "add features from the musescore dorico flat sibelius"):** Layout holds Beam
  groups (Standard · Each beat) after Bars, as Dorico's Beam Grouping and Sibelius's Beam and Rest Groups.

- **Hide (2026-12-09, owner: "make everything on the score editable"; "add features from the musescore dorico flat
  sibelius"):** Articulations holds Hide (⌘⇧H) after Flip, as Sibelius's Hide or Show: a hidden mark is grey in Edit,
  printed nowhere, still played.

- **Balance voices (2026-12-09, owner: "add features from the musescore dorico flat sibelius"):** Playback options
  holds Balance voices, on, after Rubato, as Dorico's automatic voice balancing: each chord's top note sings over the
  rest.

- **Espressivo and Rubato (2026-12-09, owner: "add features from the musescore dorico flat sibelius"):** Playback
  options holds Espressivo (default Espressivo) and Rubato (default Meccanico) before Play repeats, as Sibelius's
  Performance: each phrase swells and slows at its end.

- **MIDI export as played (2026-12-09, owner: "add features from the musescore dorico flat sibelius"):** a MIDI file
  keeps the score's swing and the articulations' lengths, as Sibelius's export.

- **Play repeats (2026-12-09, owner: "add features from the musescore dorico flat sibelius"):** the Player's and the
  editor's Playback options hold Play repeats, on, as MuseScore's, Dorico's and Sibelius's; off, every bar plays once
  as written; on, the editor's Play follows repeats from the caret.

- **Ignore notes softer than (2026-12-09, owner: "add features from the musescore dorico flat sibelius"):** MIDI
  keyboard › Input holds Ignore notes softer than (Off, velocity 4 to 64), as Sibelius's Omit wrong notes.

- **Overdub (2026-12-09, owner: "add features from the musescore dorico flat sibelius"):** Review your recording
  holds Overdub, off, after Split hands automatically: Save keeps what is written and puts the recording in voice 2,
  as Sibelius's Overdub; Save says Written into bars 3–10, with Undo.

- **Split hands automatically (2026-12-09, owner: "add features from the musescore dorico flat sibelius"):** Review
  your recording holds Split hands automatically, off, after Hide raw notes, as Sibelius's automatic keyboard split.

- **Detect staccato and tenuto (2026-12-09, owner: "add features from the musescore dorico flat sibelius"):**
  Review your recording holds Detect staccato and Detect tenuto, both on, after Detect grace notes, as Sibelius's
  Notate options.

- **Beam keys (2026-12-09, owner: "add features from the musescore dorico flat sibelius"):** Start beam and Start
  secondary beam join Join beams and No beam, as Sibelius's keypad.

- **Type a dynamic (2026-12-09, owner: "add features from the musescore dorico flat sibelius"):** Dynamics opens
  with Type a dynamic (⇧D), a field at the note, as Dorico's dynamics popover.

- **Fixed velocity (2026-12-09, owner: "add features from the musescore dorico flat sibelius"):** While editing holds
  Fixed velocity (off): a note is heard at the dynamic in force, as Dorico's auditioning.

- **MIDI input (2026-12-09, owner: "add features from the musescore dorico flat sibelius"):** MIDI keyboard's
  Input holds Suspend in the background and Filter out controllers, both off, as Dorico's MIDI Input.

- **MIDI Learn (2026-12-09, owner: "add features from the musescore dorico flat sibelius"):** Settings › MIDI
  keyboard › Commands learns a pedal or pad for Play or stop, Next bar, Previous bar and Undo, as Dorico's MIDI Learn,
  acting in the Player and the editor.

- **Rotate (2026-12-09, owner: "add features from the musescore dorico flat sibelius"):** Pitch and representation
  holds Rotate after Invert, as Dorico's Transform.

- **Bar numbers every 5 and 10 bars (2026-12-09, owner: "add features from the musescore dorico flat sibelius"):**
  Layout's Bar numbers adds Every 5 bars and Every 10 bars, as Dorico's interval and Sibelius's Every n bars.

- **Fill gaps (2026-12-09, owner: "add features from the musescore dorico flat sibelius"):** Review your recording
  holds Fill gaps, on, before Hide raw notes, as Dorico's quantize option.

- **Buzz roll (2026-12-09, owner: "add features from the musescore dorico flat sibelius"):** Ornaments holds Buzz roll
  after the tremolos, as Sibelius's keypad (F9).

- **Cue size (2026-12-09, owner: "add features from the musescore dorico flat sibelius"):** Notes holds Cue size after
  Triple dotted, as Sibelius's keypad (F8) and MuseScore's small notes.

- **Quarter tones (2026-12-09, owner: "add features from the musescore dorico flat sibelius"):** Pitch holds Quarter
  sharp, Three-quarter sharp, Quarter flat and Three-quarter flat after Double sharp, printed and sounded, as
  Sibelius's keypad (F12) and Flat's quarter-tone accidentals.

- **Bracketed notehead (2026-12-09, owner: "add features from the musescore dorico flat sibelius"):** Notehead ▾
  ends in Bracketed, as Sibelius's keypad (F8).

- **Breve and triple dot (2026-12-09, owner: "add features from the musescore dorico flat sibelius"):** Notes holds
  Breve before Whole note and Triple dotted after Double dotted, as Sibelius's keypad (F8).

- **Four-bar repeat (2026-12-09, owner: "add features from the musescore dorico flat sibelius"):** Bars' repeats run
  one, two and four bars, as Sibelius's keypad, the sign on the middle barline.

- **Tremolos to four strokes, Remove articulations (2026-12-09, owner: "add features from the musescore dorico flat
  sibelius"):** single and two-note tremolos of one to four strokes, as Flat's; Remove articulations, as Sibelius's
  keypad 0.

- **Every articulation of Sibelius's keypad (2026-12-09, owner: "add features from the musescore dorico flat
  sibelius"):** Articulations holds Short and Long fermata, Up-bow, Down-bow, Stopped, Open, Scoop, Plop, Doit and
  Fall beside the app's own, as Sibelius's keypad, Flat's and Dorico's palettes; one of a kind on a note at a time.

- **Notes out of range in Edit (2026-12-09, owner: "add features from the musescore dorico flat sibelius"):** a note
  past its instrument's comfortable range dark red, past its professional range red, as Sibelius's and Dorico's; View
  › Notes out of range turns it off, in the editor alone; never in the Player or a print.

### Recordings

- **The recordings as drawn (the Recordings board):** the list (Play in a quiet circle, the name to its page, length and
  tempo, ··· with Review, Download, Delete), its empty state, and Review your recording as its page with Back in the
  header: the take as notes, the roll with its split point, Quantize as one row of five (1/4 1/8 1/16 1/4t 1/8t, never 3
  + 2; a segmented control wraps five only past 20 characters, words, never values), Hide raw notes, Into ›, then
  Discard and Save to score. A flush group pads its switch rows 16 itself, so no row touches the card's edge.
- **A recording's Delete and Discard go at once, with Undo (R38):** from a row's ···, its page or the review's Discard,
  "Take deleted · Undo" puts it back in its place; no "Delete this take?" or "Discard this recording?". Toasts sit above
  every sheet and dialog (z-60), so an Undo said from a sheet is seen and pressed.
- **A recording's Delete stands apart (2026-11-16):** Delete is its own section, the page's gap from Download, as every
  destructive act stands apart, on both sizes.
- **Every recording's Play on its circle (2026-11-16):** on a phone each row keeps the grey circle; only the laptop's
  chosen row turns it paper on its sand.
- **Recording:** the learner chooses what plays along and what shows. The pedal prints one mark per press.

### Profile (filed here)

- **Profile's sections stand on the page (2026-11-16):** no card round Badges, Achievements and Practice history; each
  section is its own, and the laptop holds Badges and Achievements in its right column.

## Pickers and tempo

- **Time signature:** Current and Pickup columns, numbers stacked large on staff lines as wheels; a cut or common
  switch; ✗ ✓ at the bottom right. Every meter, such as 2/2, 3/2, 5/4, 6/4, 7/4, 3/8, 9/8.
- **Key:** a key-signature grid like the music editors', 1–7 sharps over 1–7 flats, the chosen tinted. **No circle of
  fifths as a picker.** C♯/D♭ written as the reference apps write them.
- **Clef:** a bottom sheet with a grid of every clef and its 8va, 8vb, 15ma, 15mb.
- **Tempo:** a large accent circle with BPM and its word, beat units below; hold and swipe to a full-screen ruler, Largo
  to Presto.
- **One control each,** one key picker, one stepper and menu style.
- **The Player's small buttons reach 44 (2026-11-19):** on the phone and the laptop alike, the tempo's − + and Tap, a
  pattern row's heart and Listen, and the Pattern sheet's Sort and filter are 44, the size of every other touch target.

## Player and editor together

### Two modes of one screen

- **Practice and Edit, two modes of one screen (owner, 2026-11-26: "i dont like how this clicking on the title has
  different options when switching the edit or non edit mode … refactor how we switch to the editor mode … our app goal
  and main is not the editor but practice"; "i dont want the edit score to be a separate workspace: i want it to be a
  mode like read only or edit mode"; "in the title are general options and in the sidebar there will be the switch like
  change the versions or add a new version … add a version with this accompaniment … change the accompaniment … for the
  whole song like we did before"):** the bar is ✕, the title (the song's name over the open version) and the mode beside
  it, Practice first and chosen by default, in the same place in both modes; Edit adds the toolbar and panels. The
  title's menu is the song's general options alone, the same rows in both modes. The versions live in the sidebar in
  both modes. The page prints the open version in both modes.
- **Edit is a mode of the song, not of the Sheet (owner, 2026-11-26: "why from the view options in the edit mode i go to
  for example to the diagrams view and it doesn't work and also i want the such things as when i switch back to the
  sheet view it is still in edit mode and such things"):** Diagrams, Grid and Lyrics in Edit are the Player's views in
  Edit: Edit chosen in the mode tabs, the acts on what is chosen under the header (the editor's row on a phone; the
  toolbar's Delete | Undo Redo | Copy Cut Paste on a laptop). Practice | Edit keeps the view, and a view keeps the mode.
  Never again: a view card or a mode tab that drops the mode or the view.
- **One score in two modes ("I don't like how the header looks with this bar under the header"):** one designed header,
  the same transport, Edit straight from the Player, nothing jumping.
- **One honey fill in the band; one page in both modes (2026-11-26):** a looping Loop is the white circle with its glyph
  honey-deep, so Play keeps the one honey fill (Von Restorff). Practice and Edit print the A4 page at one size, 1.5, the
  title-to-credits space 16 (4.2 mm). The editor's Notation panel body starts 12 under its head, as every panel's.
- **Floating controls** hide when the learner taps elsewhere, reliably (the phone's auto-hide). Nothing traps a click.

### The laptop band and rail

- **Flat's header, refactored, not moved (owner, 2026-11-26: "the floating actions there on the laptop doesnt make sense
  … and the palete with its play buttons … doesnt follow the flat editor header and toolbars"; "refactor properly: why
  did you put them there and just moved the location but didnt refactor them properly?"; "dont use old kits or builders
  at all"):** on a laptop, in Practice and in Edit alike, the bar is ✕, the song's menu, then Flat's transport, one
  round button per act: Go to start, Play with ▾ Playback options (Listen · Wait and Hands in Practice; Playback speed
  0.2–2.0× by 0.1), the metronome (a press cycles Count-in, On, Off, as Flat's), Loop, MIDI; then the mode. The Player's
  Piano keys sit at the bar's end, as Flat's keyboard toggle ends its toolbar; the editor's toolbar ends with Export and
  Print, as Flat's. No floating capsules, no ‹ › (Go to start replaces them), no Listen, Loop, Both hands or 3D labels,
  no Practice, Parts or Piano dialogs with tempo in BPM and the loop's repeats. Built new as kit parts, never cut from
  old ones.
- **The new band is the reference; nothing hides on a laptop; the keys docked (owner, 2026-11-26: "why does this menu
  button in the header open the audio tab. flat editor doesnt have this there"; "and reference the new style header not
  the old"; "on laptop doesnt make sense to hide all controls while playing"; "the piano should also be the same as the
  flat and should be the same in the editor and also in the player: but keep the 3d version"; "did you find the new
  style images for the flat editro header and sidebar: serch them in the chat not in the repo"; "it doesnt make sense
  with these midi button goes to the settings popup: fix all the redirections from the player and editor pages"):** the
  header follows the owner's five Flat screenshots of 26.11 in the chat, never the old flat-score-editor 099 and 143: Go
  to start, Play (with ▾), the metronome (crossed while off) and Loop are white-filled circles; then MIDI, a bare cable
  glyph, opening its own popover under it (Record a row there); then the mode. The band has no Volume and no Record: the
  Audio panel (Room, then Volume: a Master volume card and a card per part with solo, mute and level) is the one home of
  the levels. On a laptop the band, rail and panel stay while playing. The keys are one strip at the foot, the whole
  width beside the panel, a hairline above, 2D resized by its grip (96–260), 3D as tall as its picture. Every link goes
  where its words say: ✕ to Songs, Recordings to the recordings, the mode to the other mode.
- **Transpose in the band; no Section page (owner, 2026-11-26: "add all the thigns that are relevant to the header like
  the transpose. remove the section page compeltely"; "no leave the accompaniment as it is"):** Transpose acts on the
  whole song as the transport does, so it joins the band after Loop, a white-filled pill naming the key (G major ▾)
  whose popover holds Semitones with − and +, the key it lands in, and Back to G major once moved; the same in Practice
  and Edit. No circle of fifths, no Apply. No Sections row and no section page.
- **MIDI complete in its popover; Practice | Edit as tabs; the accompaniment in Notation alone; View in the editor
  (owner, 2026-11-26: "the midi settings still go to the wrong settings page … remove all the unneeded midi settings … i
  dont like this showing one settings and then things like all settings"; "make the switch between the player and the
  editor a tab switch not combobox"; "why all the pattern goes to be all pattern page and not opens the all patterns in
  the sidebar like the player does"; "i dont like that we have two different controls to add a accompaniment: they
  should be the same"; "when switching to the editor the view settings go: they should stay"; "remove the accompaniment
  settings from the player and move to only to the notation … they should be like the players ones"):** MIDI keyboard
  holds what a learner at a piano needs and no link: Keyboard (the keyboard heard, or None), Sound from the app (off by
  default: a digital piano sounds itself), Record; with no keyboard, how to connect one. Settings › MIDI keyboard keeps
  the same two and the Bluetooth how-to; no MIDI output, octave shift, Touch, Pedal, Calibrate timing or MIDI log. The
  mode is two tabs, Practice | Edit, the current one filled white on the band (Apple HIG, Segmented controls), never a
  menu. The accompaniment lives only in the editor's Notation, as one control in the Player's shape: where it writes
  (Bar 4, Phrase 1, Whole song), then Pattern › (the library, with its search, Sort and filter, books, Listen and
  hearts, docked in the panel's place with Back; in the phone's open palette the same), First chord's inversion,
  Voicing, and the way back to the wider scope's. The Player keeps nothing of the accompaniment: no card, no picking a
  chord or bar on the page, no Pattern page. The editor's rail holds View, the Player's panel, the Sheet chosen
  (Diagrams, Grid and Lyrics open the song in Practice), its Layout the one Page | Panorama switch. Never again: a "…
  settings ›" row after one setting, a mode menu, two ways to set an accompaniment.
- **The laptop Player as the editor: a rail and one panel (owner, 2026-11-26: "i dont like that all that we have in the
  player is hidden in the settings. like make the player like the editor with its sidebard"; "we added a easier way to
  switch between the versions … and we stil have this in the settings"; "concentrate on the laptop version"):** no gear.
  A 76 rail at the left (Versions, View, Audio) opens each place's 352 panel beside the music; the active entry again
  folds it, the music and the transport moving beside it. A choice with its own list opens in the panel's place with
  Back. The song's acts are the name's menu. The rail and panel head are the kit's, one implementation with the editor.
  Settings are never scattered over several menus.
- **The Player's rail ends as the editor's (2026-11-26):** Search for an act and Shortcuts at its foot, with the
  Player's own acts and keys; both cards from the kit with the one scrim.
- **The rail moves with the arrow keys (2026-11-26):** ArrowUp and ArrowDown move between the panels, wrapping, as
  Flat's rail.
- **A rail tooltip only where it says more (2026-11-26):** Flat's rail shows a tooltip only for a label cut short; ours
  keeps one only where it adds a shortcut (Search · ⌘K, Shortcuts · ?).
- **The band holds at 1024 (2026-11-27):** under 1280 Version history folds to its clock (its time in its tip) and the
  name gives way first, to 120, every act kept; under 768 the phone's header takes over. A bar's last control names
  itself flush with the screen's edge, never centred past it.
- **The band on the scale (2026-11-27):** the band's pills 12 in on the glyph's side and 16 on the word's, 8 between
  glyph and word, the transport's circles 8 apart.
- **Piano keys on, one sign on both sizes (2026-11-26):** while the keys show, the toggle is the honey-deep glyph
  (Flat's keyboard glyph turns blue), never an ink-filled square competing with Play.
- **Instruments wear the piano (2026-11-27):** the editor's Instruments (rail and ☰) and the Player's Parts wear
  Lucide's piano; the keys glyph is the Piano keys toggle's alone.

### Versions, menus and Version history

- **A song and its versions; the accompaniment written in the editor (owner, 2026-11-26: "now remove the acompaniment
  and score switch: now we have a song and a song can have multiple versions of itself like just a score or my own
  version of this score with accompaniment: and when opening a songs now it open the default version. this versions can
  be edited as the user wants and the title of this versions … and also we should merge the accompaniment paterns in the
  editor so that the user can add a pattern for this specific measure that he has selected"):** no Accompaniment · Score
  switch. The versions list the song's versions, each a name and a line (Original: melody, chords and words; My version:
  with a piano accompaniment), the default marked Default and opened first, the current checked; then New version (a
  copy of the current, "My version 2"), New version with accompaniment (while the open one has none). A version's ···
  holds Rename… (a dialog: the name, Cancel, Save), Set as default and Delete version in crimson (at once, Undo in its
  toast). Original prints the melody alone, as a lead sheet; Edit stands beside every version. In the editor's Notation
  (the phone's open palette), Accompaniment heads the panel with the selected bars ("Bar 4"); a pick writes the pattern
  into those bars ("Bass + chords written in bar 4 · Undo"), as Band-in-a-Box and Flat apply a style to a range. The
  editor's draft of a built-in song edits its Original.
- **A card holds rows, not buttons (owner, 2026-11-26: "i dont like these buttons in these cards very much. refactor
  this also"):** a version's acts sit behind its row's ··· (Rename…, Set as default, then Delete version in red after a
  hairline), never as loose text buttons under the card. A choice of a few values inside a card or popover is the row's
  value with a pop-up of the values, the current checked (Apple HIG, Pop-up buttons; iOS Settings), never a grey
  segmented strip: First chord's inversion, Voicing, Mode, Hands; Playback speed a row with − and +; a part's volume one
  row with its level, S (solo) and M (mute), as a mixer's channel strip.
- **The song's acts in its name's menu, no Settings window (owner, 2026-11-26: "fix the settings: it doenst make sense
  with this window popup: make proper controls or popup"):** the name's menu, "Amazing Grace ▾", holds the acts
  themselves: Share link, Export › (a submenu beside the menu: MusicXML, Compressed MusicXML (.mxl), MIDI), Print. Each
  answers in the toast over the music (Link copied). No Settings row or window over the Player.
- **No "Song" option; every act its own row (owner, 2026-11-26: "I dont like that teh option is called songs because a
  song actually is a score with words but it can also be just a musical piece without words like moonlight sonata … and
  I dont like very much the all these options are now hidden just under this option"; "I meant the option in the player
  and editor"):** the phone ☰ lists each in its own row, as Flat's ☰ (flat-score-editor 083): Versions (its value the
  open version) with its own page titled Versions, then the places (View, Instruments, Layout, MIDI keyboard),
  Transpose, Credits, Recordings, Version history, and after a hairline Share link, Export, Print; every page's Back
  returns to ☰. The laptop rail's entry is **Versions** with the layers glyph, its panel titled Versions, the list bare
  under the title with no fold head repeating it.
- **The name menu in ☰'s shape (2026-11-26):** the laptop's name menu sets the file's acts (Share link, Export, Print)
  apart after a hairline, as the phone's ☰; Export's submenu level with its row.
- **The song's name heads ☰; a menu's hairline never shrinks (2026-11-17, 2026-11-27):** the menu is titled with the
  song's name on both sizes, as Flat's ≡ menu (083), the save state under it. Every separator in a scrolling flex column
  is `flex: none`.
- **A menu row that acts wears no arrow (2026-11-20, 2026-11-27):** menu rows are plain, with no paint tiles; only a row
  that opens a page keeps the → (laws, Which component 14; Apple's menus); Share link, Print, Publish… and Discard
  changes act and wear none. No row that opens nothing.
- **A menu holds its acts as rows; the loss last (2026-11-27):** ☰ rows are 48 tall as a menu's (Apple HIG, Menus);
  Publish… and Publishing history are a group of rows of their own, as the laptop's name menu lists them; Discard
  changes stands last, alone, after a hairline. Never a card or a primary button at a menu's foot, or a loss among the
  other rows. Version history's value says when it was saved (Today at 13:42).
- **One menu box (2026-11-27):** the name menu, Export, the versions' ··· and the panels' pop-up lists are the kit's one
  glass menu; a menu anchored at its right grows from its top right. Never a second menu box, or a menu growing from the
  corner away from its trigger.
- **An open menu is not named over (2026-11-26):** a control whose menu or popover is open shows no tooltip. The
  laptop's Playback options card reads in the phone page's order: Playback speed, then Mode and Hands.
- **The versions read as one list (2026-11-26):** a version's mark takes a settings row's 24 glyph slot, 16 from its
  name, so the versions and the rows under them share one column.
- **Version history as Flat's Document History (owner, 2026-11-26: "make a proper version history also like the flat
  does and not only the undo and redo actions"; "the header and the sidebars should follow the new styles"):** the
  band's "Saved today at 13:42" clock opens it: Close version history, the moment's date, the page with the bars it
  changed in honey, the list of saved moments with what changed, Restore this version with Undo.
- **Version history, one name (2026-11-27):** every place says Version history (Close version history in the band),
  never History; its page draws at the Player's 1.5, so the page is one size in Practice, Edit and the history.
- **Version history without "You" (2026-11-27):** a learner's song has one author, so each row is its time and what
  changed.
- **Publishing history as Version history (2026-11-27):** one model for restoring a saved moment: the row picks, Current
  marks the newest, one Restore this version at the foot, asking because it reaches every learner, the question over the
  page.
- **One way to say when (2026-11-26, 2026-11-27):** a moment reads as the app's `momentSaid` in English (en-GB), "9 Nov
  2026, 18:41", this week's still relative ("Today at 13:42"); a recording is "recorded 9 Nov 2026".

### The phone

- **The phone as Flat's phone editor (owner, 2026-11-26: "refactor the mobile version the same way and to be like the
  flat editor the same"; "if you don't know what done icons mean, research the flat editor documentation"; "but the
  header should also be the same as the flat"; "mobile only: no it doesnt look good, the header and the toolbar doesnt
  look like flat, and the play edit switch not it the header but in the setting or in the menu"):** the phone Player and
  editor wear Flat's mobile header: a light bar, never a dark band, with ← at the start, View, the transport in one
  outlined pill of bare glyphs (Go to start, Play, Loop and the speaker, which opens Playback options), the piano-keys
  glyph, ☰ at the end; every glyph bare ink, no grey circle behind any, the one whose sheet is open (or the keys while
  they show, Loop while it loops) honey-deep; a hairline under it inset 8 from each side; the status bar its colour.
  Flat's purple flame tile is its paid Power badge and is not drawn. In Edit Flat's second row follows: Delete, Undo,
  Redo, Copy, Cut, Paste as soft-ink glyphs spread across the width, no separators, a soft shadow under the row over the
  page. Practice | Edit is at the top of ☰, the song's name heading it. The note input is the palette's row, its
  durations bare glyphs over the category pill and the round expand button beside it, as Flat's (017, 018). Never again
  on a phone: a dark band, filled transport circles, grey circles behind header glyphs, a mode switch in the header, a
  title in the header, a floating transport, the metronome in the pill.
- **View beside ←, Parts inside it; Back pages, never ✕ drawers (owner, 2026-11-26: "what about the button to show or
  not the parts beside the back button"; "but it doesn look like flat and the sheet also doesnt look like that"; "can we
  merge this parts button beside the back button with the view option, and also i don't like that all these options and
  settings have these drawers with x button and not back button. fix all such inconsistencies"):** on a phone the button
  after ← is View (honey-deep while open); its page holds the Views cards, the view's options, then Parts as Flat's
  instruments sheet (004, 084): "All" with its switch first (off keeps the melody alone); each part a filled card with
  its glyph (the voice's microphone, the piano's keys), its name, S (solo) and the eye (shown or hidden on the page;
  hidden, the name and glyph soft; the last part shown keeps its eye, greyed); in the editor Edit instruments. Every
  settings page a row or a header button opens is a full page under the status bar with ← and its title centred, Back
  going where it came from. Never again on a phone: a ✕ drawer for settings, a Parts button of its own.
- **The band's phone settings are drawers, their controls in place (owner, 2026-12-09: "and make proper drawers and
  proper componentns librraries. these current controls are very bad and not good ui"):** on a phone, Playback options,
  Piano keys, Transpose and MIDI keyboard rise from the foot as the kit's bottom sheet (BSHEET: grabber, title centred,
  no ✕ and no Done; a swipe, the backdrop or Esc closes it), as Flat's phone tools (`FLAT_UI_SHELL_AND_MOTION.md`,
  useToolBottomSheet: a tool opens a bottom sheet under 768). A value is set where it shows, never on a page of its
  own: Playback speed is the − 1.0× + stepper, Mode (Listen · Wait), Hands (Both hands · Right hand · Left hand) and
  Metronome (Count-in · On · Off) are segmented rows in one card, as Flat's MobilePlaybackSettings keeps speed's − / +
  and the metronome's three buttons in the sheet (`FLAT_PLAYER_AND_PIANO.md` 1.2, 1.4); Piano (3D · 2D · Off) and
  Labels (None · C only · All notes) the same. Only Audio, a list of its own, opens inside the drawer with ←, as does
  MIDI keyboard's Keyboard. Replaces "Playback options is a page of rows, each opening its own page"; ☰ stays Flat's
  panel. Never again: a page for one choice of three.
- **☰ and the settings pages as Flat's; no Duplicate or Archive (owner, 2026-11-26: "and also the settings pages, and
  also remove the duplicate and archive the song, and also refactor the hands setting and the metronome and other
  settings"):** on a phone ☰ is Flat's menu (flat-score-editor 083): a panel dropping from ☰ under the header, never a
  bottom sheet; Practice | Edit at its top; each row its glyph, its name, its value soft and an arrow. No Done on a
  phone settings page. Playback options is a drawer since 2026-12-09 (below). Duplicate song and Archive song are not in the song's menu on either size (the
  library's row keeps them). Never again: a bottom-sheet ☰, pop-up values inside a phone settings sheet, Done on a phone
  settings page, Duplicate or Archive in the song's menu.
- **Audio in Playback options; Version history in ☰ (owner, 2026-11-26: "i dont like that we have the audio in the menu
  and not in the playback options, and fix all such issues"; "there are no version history and other options are not
  correct, and also the song option really has only the versions and no the other things, refactor all"):** on a phone
  Playback options opens on Flat's three, Audio, Metronome, Playback speed, then in Practice Mode and Hands; Audio is
  the laptop's Audio panel inside it, with 44 solo and mute, the one implementation. In Edit ☰ holds Version history
  (Flat's menu row): a page of the saved moments, the chosen one's Restore this version at its foot.
- **Piano keys one page on a phone (2026-11-27):** Piano (3D, 2D, Off) and Labels (None, C only, All notes) as two
  headed lists of checked rows on one page, as the laptop's popover shows both lists at once. Never again: a page whose
  only rows each open a page of three choices.
- **One settings row on a phone page (2026-11-27; craft-details, Phone):** every phone settings page's rows are 16 at 48
  on the 16 inset, one kit transform (PHROWS). Never again: a phone page's rows taken from the laptop popover at its
  size.
- **Playback options in a card (2026-11-27):** a phone settings page holds its rows in the kit's card, as MIDI keyboard,
  Versions, Transpose and Audio do. Never again: a settings page whose rows take a second shape.
- **A page fills the screen as it opens; Audio one name (2026-11-27):** focus moves into a page without scrolling
  (preventScroll), so a sliding page never lands off the screen's edge. The Playback options row is "Audio", the laptop
  panel's name for the same Room and Volume.
- **No keyboard key on a phone (2026-11-27):** a shortcut is printed on the laptop alone; a phone page or tooltip prints
  none.
- **Every octave in reach on a phone (2026-11-27):** as Flat's on-screen piano, the phone editor's keys scroll sideways
  over C2 to C6, each key as wide as before, and open centred on the chosen note. Never again: a keyboard for typing
  notes that cannot reach the song's range.
- **The phone Player's keys docked; no floating frame (2026-11-27):** the keys are docked at the foot as the laptop's
  and the editor's (the phone's whole width, square, a hairline above, the music ending 16 over them); no floating frame
  or grips on either size. Never again: grips for a layer that is not on screen.
- **The chosen duration as Flat's (2026-11-26):** on a phone the chosen glyph is honey-deep with nothing behind it, the
  rest ink; the laptop toolbar's chosen tile is white and lifted, the segmented control's chosen look.
- **Recently used where Flat keeps it (2026-11-26):** the clock sits at the right end of the durations row, after a
  hairline, the row fading under it (flat-score-editor 017, 086); it opens the palette on Recent (honey-deep while it
  shows); the categories start on Notes; the durations row stays above the open palette.
- **The palette's categories go somewhere (2026-11-26):** in the open phone palette a category tab brings its section
  (unfolded) to the palette's top, as Flat's category bar; instant under reduced motion.

### Panels

- **The Song and View panels as Flat's (owner, 2026-11-26: "can you improve and refactor the song and view tabs
  completely: use best practices and examples and improve this"; "the switch between the view sheet or diagramms … in
  the right … doesnt make so much sense"; "we dont need this your version"):** every section of a panel is a fold, as
  Flat's Layout and Audio panels: a 56 head with the section's glyph, its name and a chevron at the right, the body
  under it, a hairline between sections, open by default, each fold remembered. View: Views, the four ways to read the
  song as picture cards (a staff, keys with a chord, a grid, words with chords; Chordify's Pick your view), the chosen
  one ringed in ink, never filled black (one honey act per screen); then the chosen view's options: Layout, Bars per row
  and Text size as segmented switches, and what shows On the page as switches in one card. No Your arrangement and no
  Edit the original. Never again: grey segmented strips or black-filled tiles in a panel, a bare 12px Show label.
- **Page · Panorama in the sidebar, as a switch (owner, 2026-11-26: "and move the page panorama switch to the sidebar
  and remove this combobox swtich from the sidebar"):** the View panel's choices (Layout: Page | Panorama; Bars per row;
  Text size: Small | Medium | Large) are segmented switches headed by their names, never pop-ups, in the Player and the
  editor alike. The phone editor keeps its view button in the toolbar, having no sidebar.
- **Parts a fold of filled cards (2026-11-26):** Parts is a fold like Views and the view's options (the Instruments
  glyph, the chevron), each part a filled card with its hairline ring, as Flat's instruments sheet (004, 084).
- **Every layer board opens its layer (2026-11-26):** a board named for a sheet or panel opens on it. The laptop Audio
  panel folds as Flat's (Room, Volume). Layout's preview page draws at 0.75, so its margins land on the 4/8 scale.
- **Layout keeps one home per setting (2026-11-27):** no Measures fold (View's Bars per row sets the bars a line);
  Spacing is a fold of its own (Note spacing; Stretch last line, past half full, as Dorico justifies the last system);
  "Bar numbers", the word every other screen uses.
- **One glyph per part on the Instruments page (2026-11-27):** each row wears the Parts sheet's glyph (the voice's
  microphone, the piano's keys, an added part a note). A list to pick from reads in ink, never link blue (Apple HIG,
  lists).
- **Solo is one glyph (2026-11-27):** the ruled S (Flat's instruments sheet) is the kit's one Solo, app-wide; never
  headphones.
- **One section head in one panel (2026-11-27):** a section moved into a panel takes its siblings' head (Notation's
  Accompaniment as the palette's sections, 15 semibold, the chevron at the edge).
- **A head nearer what it names (2026-11-27):** a section head reaches into the gap under it, nearer its own tools than
  the section above, on the laptop panel and the phone's palette.
- **A panel fades in; one panel element (2026-11-27):** as Flat's panel column, a rail panel fades in over 200ms on the
  one curve when it opens or changes, never on a fold inside it, instant under reduced motion. The panels are the
  editor's aside, a tabpanel named for what it holds (Versions, View, Audio).
- **The layers close clean (2026-11-27):** a choice offers the values the screen sets (a phone's Bars per row 2 and 3);
  its head is sentence case; a laptop card closes on a click outside, with no Done. Never again: a choice whose value is
  not among its options.

### The page: playhead, loop and keys

- **A playhead on the page (2026-11-27; ui-and-mockups, The score: "The playhead is one line across the staves in
  sight"):** while playing, a 2px Deep Sky line stands at the beat that sounds, from its system's top line to its bottom
  one, moving beat by beat and staying where a pause leaves it (Flat's playback cursor), the same colour as a key down
  so the page and the keys light together; none at rest. One kit part on both sizes.
- **The editor's playhead; the page follows; the bar named as printed (2026-11-27):** the editor's Play sounds from the
  selection beat by beat with the Player's one line, over Page and Panorama. On both screens the page follows the line
  as Flat's scrolls to its cursor: a system at a time down the page, along Panorama's line, never under the glass
  header, moving only the score's own scroller. Every word for a bar uses the number the page prints. Never again: a bar
  named by a count other than the one the page prints.
- **The loop on the page (owner, 2026-11-15: "the drag holders to loop doesnt work"; 2026-11-27):** the looped bars
  carry a honey wash behind the notes (38%, the notes and words still ink), one kit part beside the playhead on both
  sizes. Two honey-deep grips, 44 to touch, drag the ends onto any bar of the page, across lines (the start from the
  first bar to the loop's end, the end from its start to the piece's last bar; the ends never cross), or move by the
  arrows, each a slider saying its bar; the click a drag ends with is swallowed. The editor loops its selection, so it
  carries no grips. Never again: a loop told only by a lit button, or one whose bars the learner cannot choose.
- **A loop that loops, in Edit too (2026-11-27):** the editor's Loop turns back at the bar's end as the Player's does.
  Never again: a control whose sign is on while what it names does not happen.
- **The editor's keys light what sounds (2026-11-27):** with Play running the editor's keys light the beat's notes in
  the hands' paints from the Player's own table, the chosen note's sky coming back at rest. Never again: Practice and
  Edit sounding the same bars with two keyboards that disagree.
- **A key down and the chosen note's keys in sky (2026-11-15):** every keyboard paints a key down `#85B8DC`
  (`--key-down`), the score's selection colour, never honey. The editor's credits line reaches 44 under the title.
- **Bar numbers at the floor (2026-11-27):** the printed bar numbers are 12, the type floor (the laptop's A4 page, drawn
  at 1.5, carries them at 18).
- **The score as written, nothing added (owner, 2026-12-04: "why on every score there is automatically a pedal. fix
  this, the score should be so how we imported or wrote it and not some automatic change of the score"):** the Player
  plays and prints a song's pedal only where the song marks it (imported, or written in the editor); a song with no
  Ped. marks has none, as Flat and Dorico play a score. The learner's own pedal (MIDI or Sustain) still sounds. Never
  again: a pedal, or any mark, the app adds to a score on its own.
- **The score's systems keep Verovio's spacing (2026-11-18):** the gap between systems is the engraving's own
  (`spacingSystem`, the learner's Space between systems on a page), set by ink and not by the 4/8 scale; an engraver's
  spacing outranks a screen's grid (LilyPond, Verovio).
- **The next lyric line readable (2026-11-17):** under the Diagrams view's current line the next one is soft ink
  (#685E56, 4.5:1 and over), its lighter weight keeping it second (WCAG 1.4.3).
- **The Pattern list holds the library's shape (2026-11-17, 2026-11-18):** one implementation with Accompaniment's
  library: place chips 44 tall that wrap (nothing is cut in a sheet); Close all 44 tall in #A8551F; each pattern's hands
  line ("LH: Octave, whole note · RH: Chord on every beat") takes two lines before an ellipsis, each hand's label bound
  to its first word; the favourite heart the library's red #B84A3E (rest #B4AAA0). Texture and Feel filters wait for the
  patterns to carry that data.
- **A recording's playhead (2026-11-27):** the Recording page's roll carries the one line, moving beat by beat from the bar
  picked and followed sideways on a phone, with no words repeating it under it. Its bar strip is a real slider: the
  arrow keys, Home and End, saying its bar (WAI-ARIA APG, Slider). Never again: playback shown in words where the
  picture can show it.
- **A chip's reach is not its look (2026-11-27; craft-details, Hit area):** the recording's bar chips are 32 to see with
  a 6 pseudo-element over and under to touch, reaching into the card's padding (12 and 12), the strip 8 under the roll.
  Never again: a hit area made of transparent border that the layout must then cancel.

### Kit, motion and focus

- **One motion for the Player and editor (2026-11-26):** a menu grows from its button (the title's from the left, ☰'s
  from the right), a popover from the button above it, a page slides in from the right as Flat's PanelStack pushes, the
  toast rises and the scrim fades, on the one curve; leaving is instant and nothing moves under reduced motion.
- **One tooltip, no press scale (2026-11-27):** the Player and the editor use the app's one tooltip, and no button moves
  on press, the band darkening under the pointer; under reduced motion no transition runs.
- **A disabled tool says why and stays still (2026-11-26, 2026-11-27):** a greyed Undo, Redo, Zoom in or Zoom out, or
  the last shown staff's eye, is dimmed to half strength, stays hoverable with its not-allowed cursor, does not darken
  under the pointer (as Flat guards hover with :not(._disabled)), and its tooltip names the reason ("Undo: nothing to
  undo", "Zoom in: at the largest size"). Undo and Redo are greyed until there is something to take back or bring back,
  on both sizes and in every view in Edit.
- **A modal takes the focus and gives it back (2026-11-27; WAI-ARIA APG, Dialog (Modal)):** a modal focuses its field
  (Search's search, Credits' Title) and returns the focus to the control that opened it when it closes.
- **Esc closes the top layer (2026-11-27):** Esc presses the top layer's own way out (its scrim or catcher, else the
  control naming Esc, else the page's Back), so a page off ☰ goes back to ☰ and the next Esc closes ☰.
- **One focus ring (2026-11-27):** every Player and editor board carries the app's one ring, 3px of Deep Sky 2px out,
  drawn inside on a control as wide as its column (a rail entry, a panel's row) so nothing clips it.
- **Corners from DESIGN.md's own list (2026-11-27; DESIGN.md, Shape):** a sidebar row and an item inside a control are
  10 (`thumb`), a control 12: the rail's chosen tile and the category tabs 10, the pop-up values 12, the printed title's
  Credits target 12, the segmented control 12 with 10 inside. A corner is looked up in DESIGN.md's list, never taken
  from the nearest number.
- **One switch (2026-11-26):** every switch is on in grass-deep #44684A (DESIGN.md: grass deep is on; 3:1 against the
  knob), a part that cannot be hidden its half shade; the app's `--switch-on` follows. A row's switch is the kit's row
  and switch ("All parts").
- **The kit's values, not near ones (2026-11-27):** hairlines and fills are LINE and FILL, never a colour one step off a
  kit constant; a helper's look changes through its parameters, never by patching its output.
- **One kit name, one part (2026-11-27):** on the canvas a generator's own glyph never takes a kit name;
  `checks/shadow.py` fails the build on any kit name assigned again.
- **Each field brings its keyboard (2026-11-26; laws, a phone is not a small laptop, 5):** Credits' name fields
  capitalise words and step Next, the licence capitalises sentences, Search for an act is a search field with the Search
  key and no capitals, Version name ends Done. One Rename version dialog for both sizes.
- **Shortcuts lists every key the tooltips teach (2026-11-26):** each once, in Flat's groups (Playback, Notes, Editing,
  View); a control shows one key (Zoom in ⌘+).
- **The Player shows its states too (2026-11-27):** PlayerApp and PlayerDesk list their moments in the States box
  (playing, looping, recording, transposed, Playback options, the menu or Version history), as every other board.
- **The Grid's bar numbers readable (2026-11-26):** 12px in soft ink, as every other secondary figure, never under the
  type floor.
- **A refused publish never stops the loop (owner, 2026-11-27: "the artifact publish is not a reason to stop: there is
  no reason to stop at all"):** a refusal of any wording is one line, the ledger lines stay pending and the next item
  follows. Never again: a stop for a publish.
- **Nothing but "stop" ends a loop, an Artifact block included (owner, 2026-12-09: "fix all instructions that tell
  you to stop or to report something. there is no reason existing for you to stop. publishing an artifact block is
  also not an excuse or reason to stop"):** a published, refused or blocked artifact, a skill's STOP or report step,
  and a finished item are each one line, then the next tool call. No feature another editor has is excused.

### The Chord player

- **The band as sheet music (owner, 2026-12-06: "view the chords or styles that are being played as score sheet and not only as chords"):** Chart › Show as Chords · Sheet music; the style's piano part engraved by the Player's sheet music, the chord symbols over it, the Player's playhead following the band, a bar tapped plays from there. In the URL as `show=sheet`, remembered with the screen.
- **The Chord player's sheets in the Player's heads (2026-11-27):** the section sheet (Verse on the Genos), Share and
  the chord's sheet hold each choice under a sentence-case head over its control, 24 apart, in the Player's white card;
  the passes named as a musician says them (Main, 1st time); no explanation line. Never again: a grey group or a caption
  in capitals in a sheet of the area.
- **A hairline between the sheets and New sheet (2026-11-27):** in the name menu the acts stand after a hairline, as
  every menu in the area (the kit's ROWMENU `sep` row).
- **The Genos panel without crimson; MIDI without a link away (2026-11-27):** the chosen section lamp is the rail's wash
  with an ink ring, the next a honey-deep ring; no explanation paragraph under Follow a MIDI arranger. The MIDI row is
  the Player's popover: Keyboard and how to connect one, then Follow. Never again: crimson for a choice, or a MIDI
  control that sends the learner to Settings.
- **The Chord player's pages in the Player's shape (2026-11-27):** its Audio and Chart pages are the Player's shape,
  phone and laptop panel alike; ☰'s Style opens the styles as checked rows on a page with ←. Never again: two shapes for
  one kind of settings page in one area.
- **No line under the Chord player's chords (2026-11-27; ui-and-mockups, Words: explanations go in ⓘ, never under a
  control):** each tile's tooltip says "Tap or drag into a bar"; no line under the panel repeats it.

## Sheet, selection and playhead

- **Names:** Page view and Panorama (the vertical scroll is gone, R74).
- **Quality:** always sharp at every zoom. The page view looks printed: margins, line breaks, chord sizes. Study real
  scores, LilyPond and abcjs. Verovio, the owner's choice.
- **The page canvas** floats in infinite space, dragged and pinch-zoomed.
- **Selection:** tight to the notes, padded from neighbours, the same everywhere; one note of a chord can be chosen; a
  range is exactly the bars chosen; it works from the keyboard. A note clicked in the Player jumps to that note. The
  editor's chosen note wraps the note's head and stem alone, as Dorico and Flat mark the note itself, never a column
  over its chord symbol and the empty staff (2026-11-16).
- **Two marks:** what is chosen and what is playing are separate; playing is one line across the staves in sight.
- **A score's words never touch (2026-11-16):** each note advances at least half of its word and the next one's plus a
  gap, the rest of the line shared by duration, as an engraver widens a bar for its lyrics; wherever the melody is
  drawn.
- **A chord after a line's last word stays on the chord row (2026-11-16):** each word keeps its line's height, so every
  chord stands over the line, phone and laptop.
- **Chord names** are not cluttered or too big; a long chord never breaks the layout.

## Player views and settings

### The views

- **Diagrams as its board draws it (owner, 2026-11-16: "why did you wrongly refactored and implemented the flow and the
  functions of the diagram view of the player"):** a row of every change, the one sounding at the start and the rest at
  38%, swiped a chord at a time (the music follows) or tapped; the beat strip one row of cells following the beat a
  third of the way in, every beat 44 square on a phone with or without the keys (52 on a laptop; Fitts); the line sung
  under it; the title's credits under the title, 8 apart; one framed chord tile app-wide. Diagrams animate; the strip
  and diagrams swipe by themselves, the page never moves; no odd scroll bar; a swipe goes to the next chord.
- **Taps on chords** move the player there and open no dialog.
- **Every Chordify feature but guitar.** Plain which view a setting belongs to; Layout is the sheet music's alone.
- **Lyrics as PlayerApp's Lyrics view draws it (2026-11-19):** a chord over the words is a chip in the sans at 700, 13
  to the words' 16, 21 tall, 5 round, 7 in, its extensions raised (G⁷), 2 over the words; the line playing bold and the
  others in ink at 400; lines 8 apart; a verse's head in the sans caps 12 at 700, 0.04em, 8 over its first line and 24
  under the last verse.
- **Lyrics' pinned diagrams as the board's row (2026-11-19):** each chord's framed keys 42 tall, its name 8 under them
  in the sans at 500, 14, in ink with its extensions raised, the chords 16 apart, the one sounding named bold.
- **The Grid's Bars per row (2026-11-19):** the Grid lays the chosen number of bars (`scoreView.gridBars`, its home the
  Player's View), never as many as the width holds. On a laptop the Grid stands 120 in from the window's sides, its
  cells 66 tall with the chord 28 and 14 in, the head 32 in, the numbers' gutter 26, as PlayerDesk measures.
- **The Grid's rows as PlayerViewGrid draws them (2026-11-18, 2026-11-19;
  `chordify/004-player-grid-view-chord-table.png`):** a section's head in the sans caps, 12 at 700, soft, 22 in and 14
  under the credits (later ones 24 under the last row), no bar range; each row's first bar number in a 16 gutter, 8
  before the cells; every beat a white cell 44 tall, 3 round, 1 apart as Chordify's, so a row reads as one ruled bar, a
  bar opening on a 3 ink rule, its chord 8 in and centred; rows 4 apart. A song's chart keeps its own shape.
- **The Grid's chords in its board's face (2026-11-19):** the Player's Grid sets a chord in the sans at 500, 19 at most,
  its seventh raised (G⁷); a song's chart and its print in the book serif at 700, 22. The one `CellChords` takes its
  chart's face; both raise the extensions at max(12px, .6em).
- **The score's title as its boards print it (2026-11-17, 2026-11-19):** the title 24 at 1.1 on a phone and 36 on a
  laptop, centred, the same in Play and Edit and at the same height, so switching Play and Edit changes the tools, not
  the page (consistency, Jakob); the editor's title keeps its 44 reach.
- **Who wrote it, on every song (2026-11-14):** a built-in song's credits fill the score's lines where it has none, so
  every song prints them.
- **The views' headings on the scale (2026-11-18):** Lyrics, Grid and Diagrams set the title and credits 8 apart, the
  first verse 12 under the beat strip, each later verse 24, so no gap is off the 4/8 scale (proximity).
- **The title block on the scale (2026-11-17):** the title block sits 16 above the first system on a phone and 24 on a
  laptop.
- **The Player's small type on the scale (2026-11-18):** nothing under 12 (the transport's labels, caps heads, beat
  numbers, the pattern badge); caps heads tracked at 0.04em; chord superscripts max(12px, .6em); the lyrics put a chord
  2 over its word, lines 8 apart by the ink and verses 24, the chips 8 apart.
- **Chord symbols raised as the boards set them (2026-11-14):** over the staff, in the Player and the editor, and in the
  engraving, a symbol's numbers and alterations are raised (G⁷, C♯m⁷♭⁵) and its accidentals printed as signs, one
  splitter (`symbolParts`) shared with the symbols in a line (`ChordText`).
- **A view starts under the bar (2026-11-16):** with the keys on or off, Lyrics and the Grid start under the bar, never
  under the status bar and the bar.
- **Nothing under the bar (2026-11-15):** no progress line along the score's head; the bar stands bare over the paper.
- **No pedal under silence:** music with no chord symbols and no pedal marks is pedalled bar by bar only where a bar
  sounds a note; a new song's empty bars, or a bar of rests, carry no Ped. and no pedal is held.
- **No coach tip over the Player's music (2026-11-19):** no first-visit tip floats over the notes; the transport and the
  score say what to do.
- **The boards say what the song says (2026-11-20):** Amazing Grace's credit is "New Britain (American folk tune)" and
  its one section "Verse", as the song, its page and the app say, phone and laptop.

### Practice, Wait and Played through

- **The Player opens playing (2026-11-20):** a song opens playing at its tempo, never on Wait mode, which needs a piano.
- **The Player's Pace and metronome (2026-11-07, R37):**
  - Two modes, Wait and Play, no Follow, no group titles.
  - The learner's own marks always show, and are removed by deleting them: no Your marks switch.
  - A song's recording has no settings anywhere in the Player: it plays along, and a wrong start is fixed in the
    content.
  - The Player's Pattern page is a library: Search; place chips at the top (All, Favourites, Recently used, each book,
    Mine; the owner likes them); a Sort and filter page (Sort by, Level, Texture, Feel, Reset · Show n) with its count
    on the button and removable chips; folders that fold by their header (Recently used and Favourites open, each book
    closed, its groups inside, Mine's own folders), Close all / Open all; rows with roll, hands line, level, Listen,
    heart. Never chips by kind, stars or cards two a row.
  - The Player keeps Print and Share link.
  - No My recordings, no How did I play, no Voice commands, anywhere; no Tuner in the Player.
  - No cursor or scrolling settings at all, neither a switch nor choices (rejected twice). The cursor moves by note and
    the score scrolls when needed; a scroll by hand shows a Back to the music pill.
  - No ask-on-open, no skin tone (one neutral hand), no resume-following setting.
  - One setting never disables another.
  - The meter and accents come from the score: no beat squares, no subdivision in the Player.
  - Sounds named for what they are, and every one plays.
  - References are sheet-music players, never recording software.
  - No pedal setting: "remove it". Playback pedals as marked or automatically.
  - What the page shows is named with the app's names.
  - The full list is in `design/specs/player-pace-and-settings.md`, "The rulings as they stand".
- **No Song information and no Song page row in the Player** ("no song information", "no song page in the settings"): no
  My recordings, How did I play, Voice commands, Rhythm game or Tuner in the Player; the recording's Tuning is a chip on
  the song page's fact line.
- **Settings:** a song with written staves plays its staves; patterns, inversion and voice leading belong to a chord
  chart alone; "Melody" goes. A section can have its own pattern. Old settings nobody needs go.
- **Drum grooves:** Chordify's.
- **Wait mode waits for keys (2026-11-16):** the keys as written, not their names; the right name in another octave says
  "Play it an octave higher" or "lower" (Chordio, Metronaut).
- **A Wait pass counts its pauses (2026-11-17):** a step that takes over two beats at the chosen tempo is a pause for
  its bar; Played through says it under the four bars' slips ("No slips · 2 pauses", soft ink, only when there are
  some), the score never counts it, and of two equally weak pairs of bars the one with more pauses is the one to
  practise.
- **A lesson done from a good pass (2026-11-16):** a Wait pass counts a lesson done only at 80 % or more, a loop's lap
  scored on its own bars.
- **Played through: what happened and what next (2026-11-07, 2026-11-16, 2026-11-17):** at the song's end only, never
  after a loop ("song only"), a Wait pass opens Played through: the score ("Played through · Score 40%") and New best or
  Best n%, the tempo and its word, the bars four at a time painted by their slips (each four a button that loops them,
  the weakest ringed; one hardest-bars rule with the recordings'), Practise bars n–m at 70 %, Play again, Try it in
  Play. Wait mode's line keeps only the score.
- **Played through ends on its acts (owner, 2026-11-26: "remove all the thigns that i didnt asked for"):** no line under
  Play again (no "min added to today’s practice" or streak), on both sizes; it ends on its acts, as Quizlet's end screen
  does.
- **Played through floats on a laptop (2026-11-17):** a 440 card 112 above the window's foot, clear of the transport, 16
  round with its soft shade; the phone keeps its sheet. One sheet, a `floating` choice.
- **Played through on the cards' edge (2026-11-17):** the title, Done and the Bars label sit on the cards' edges; the
  two result cards stand 12 apart; Play again and Try it in Play are 48 as Practise bars is (one size for alike
  buttons). The laptop's Played through has its own board beside the phone's.

### Pianos and the keys

- **A laptop's Piano is a popover (2026-11-20):** never the phone's bottom sheet across the laptop's foot: in the Player
  under the band's Piano keys; on Chords and the Practice pages the card hung at the bar's right, as their boards draw
  it. A phone keeps the sheet.
- **The keys button wears one glyph and says what the keys show (2026-11-15, 2026-11-16):** the keys, whatever the place
  shows, never a hand, a crossed eye or a grand piano; its caption 3D, 2D or Off at every size, as the PlayerDesk
  board's `kbCap`, never "Piano".
- **A scrolling keyboard opens on a whole key (2026-11-19):** the opening scroll lands on the nearest white key's edge
  (`onWhiteEdge`), everywhere the piano scrolls.
- **A phone on its side keeps 44 targets (2026-11-19):** the transport's buttons and the editor's palette keys and acts
  never shrink under 44 on a phone on its side (Fitts; 44 on touch).
- **A volume reads quiet to loud (2026-11-16):** the speaker at a volume slider's start is the one-wave speaker at every
  level (the muted mark while muted), the two-wave one at the loud end, on both sizes.
- **Proper pianos, proper pedals (2026-11-05: "i need proper pianos with proper pedal and implementations"; musicca,
  piano.org):** ivory and ebony keys with felt and depth everywhere; the sustain held, latched (a lit indicator) or the
  score's, every key under it released together with a real damper; soft quieter and darker, sostenuto as a piano's.
  Record and Mark not repeated on the keys (the editor's Record, the Chord finder).
- **Songscription's keyboard (2026-11-05: "it doesn't still look good with these, and this rail at the bottom, look at
  the songscription piano implementation"; "i don't want finger number under the keyboard and no piano roll yet"):** no
  rail, the keys slim and edge to edge, the chord held; no finger numbers under the keys; no piano roll.
- **One thing, one markup, imported by every page that has it (R43: "merge them and make proper one piano settings"):**
  the Player's and the Chords page's piano settings are one markup for both; only the choices follow the page (a chord's
  octaves, a song's own piano).
- **A segmented control as the board's SEG (2026-11-15):** each segment as wide as its words, never wrapped, the room
  left shared.
- **A sheet's height is checked, not assumed; a tiny target the tap ignores becomes the real target (R43: "the piano
  settings in the player are not correct height and the rows don't have enough place"):** every sheet's children are
  `flex: none`; a phone sheet stops below the bar. Where a small target's tap acted on a larger group anyway (Played
  through's bars, four at a time), the group is the button.

### Settings, popovers and menus

- **Settings a learner understands, ordered by what matters to them (2026-11-05):** a view's settings usable; nothing
  reserves a band above the keyboard, nor a tip; proper pedals, not a lever at the keys' corner (piano sites as the
  reference); the Player smooth with many notes. Build the approved mockup whole, "not only half". No
  `/settings/player`: the Player's settings live in the Player.
- **A menu is named by what it holds, from the references, not the owner's draft word (R43: "research and what
  professional terms should we use and dont take my advice as such"):** Hands became **Parts** (Yamaha, Synthesia,
  Flat); the rows are Right hand and Left hand, not "Piano left hand", and the hand's picture is the same in the bar and
  the menu; an on or off is a switch row, never a chip.
- **One icon, one meaning, defined once (R43: "why the icons of the play mode differ in the drawer and in the toolbar";
  2026-11-15):** a mode's picture is one map read by every place that shows the mode: Play is the board's metronome
  (case, pendulum and bar, `PlayAlongIcon`), Wait an hourglass, everywhere.
- **A style carried over means every sheet and control, not the bar alone (R43: "but you didnt do the proper refactoring
  of the settings of the buttons of the styles and so on"; "update the player with the same style updates and
  instructions"):** a pattern settled on one page is carried to every page that has the same thing, every sheet and
  control included.
- **A key chosen as every key picker does (2026-11-16):** the chosen letter wears the sand fill with no ring, never the
  honey wash, on both sizes and by Night.
- **No explanation under a pattern (2026-11-15):** a Pattern row is its name alone (a mix still says "Left hand
  changed"); the Pattern list shows each pattern's two hands as bars, with a line only for why one cannot be chosen
  ("Needs a melody staff"); what a pattern is stays in Pattern's ⓘ.
- **One laptop popover (2026-11-20, "fix all"):** every laptop popover is one shape, 16 round, 16 in, 12 between parts,
  its title 17 in the sans, the kit's `PanelPopover`; its title stands on its cards' edge, never 4 in from them.
- **A laptop's settings hang where their bar is (2026-11-20, "fix all"):** a page's settings on a laptop are the card
  hung under its gear, never the phone's bottom sheet over a dimmed page: the boards' POPOVER, 380 wide, under a page's
  bar 64 down and 40 in. `Sheet`'s `hung` names the bar.
- **Each tool's settings in place, as its board (2026-11-20, "fix all"):** Intervals, a progression and the Chord finder
  open their settings in place (Interval settings, Progression settings, Chord finder settings), a sheet on a phone and
  the card hung under the gear on a laptop, one `SettingsGear` named by the sheet's title; no settings pages of their
  own. The Chord finder's card is its board's one group (Slash chords for inversions, Keys that contain the chord, Key’s
  scale on the keyboard, Remember the chords played, Forget the chords played, dimmed while nothing is kept) and MIDI
  devices ›; a link to the piano's page is named as the page, MIDI devices.
- **The account menu leads each item with its picture, as Claude's (2026-11-20):** Profile, Settings, Language, Sign out
  and Sign in each lead with their Lucide picture (16, ink), 12 before the word; Language keeps its value at the end.

### Kit and code

- **One kit part per choice (2026-11-20, "fix all, and use best practices and skills"):** radio tiles are the kit's
  `ChoiceTiles`, on the same radio group as `Segmented` (the arrows move and choose; a tile under the pointer takes the
  muted fill); picture choices the kit's `PictureTiles`; a list property (level, genre, language) chooses from the kit's
  `Listbox`, as every picker does.
- **One named field (2026-11-20, "fix all"):** every named choice is the kit's `Labelled` (the canvas's LABELLED), its
  name in the kit's soft caps 16 in.
- **The layers' motion (2026-11-20, "run the /code-review in loop for the whole app … check the new researches"):**
  dialogs grow from 0.98 and popovers, menus and the select from 0.97 over 200ms on the app's one curve, closing in 150,
  the tooltip in 120 from 0.98, none under reduced motion; menus stand 6 from their button; a toast stays 6 seconds,
  paused while the pointer is on it. Forget the chords played happens at once with Undo in its toast. Every Practice
  gear is one `GearButton` saying whether its settings are open. A sheet's parts stand 16 apart on a phone and 12 in the
  laptop card, as BSHEET and POPOVER.
- **One bar for how much, on Base UI's Meter (2026-11-20, "check what libraries and components that already exist we can
  use"):** every progress bar is the kit's `ProgressBar`, named and voiced where it stands alone, its paint the row's
  (learned, honey, ink, soft), its width not animated. What the researched apps take from libraries, and what we keep:
  `design/specs/libraries-from-research.md`.
- **Choices on the kit's radio group, captions in the sans (2026-11-20):** a one-of-several list is Base UI's radio
  group, one tab stop, the arrows moving and choosing (the octave grid keeps its own two-way arrows over its four
  columns). A menu section's caption is set in the sans, as the boards' captions, never the h2 serif.
- **A toolbar behaves as one (2026-11-20):** every bar that says `role="toolbar"` is the kit's `Toolbar`, on the
  palette's one roving focus: one Tab stop, ← → along the buttons (↑ ↓ on an upright bar), Home and End, a radio group
  or field inside keeping its own stop and arrows.
- **Reduced motion is instant everywhere (2026-11-20):** `theme.css`'s base layer sets every transition and animation to
  0.01ms under `prefers-reduced-motion` (not 0, so Base UI's layers still hear their end and close); a sheet opens and
  closes at once.
- **One check, one clock, no casts (2026-11-20):** a chosen thing wears one `CheckMark` (24 round, a 2 ring, ink while
  chosen), as the boards' CHECKBOX. "Today", "3 days ago", "Synced 2 min ago" and a streak's today read one minute clock
  (`useNow`), outside render and again as the app comes back into view; nothing calls `Date.now()` while rendering. What
  the render can work out is worked out in render, not set by an effect; no ref is read while rendering. No type casts
  in `src`: a guard or a typed finder. A helper written twice has one home (`isLocalText`, `isWrittenText`, `isCount`,
  `readsAsNumerals`, `isRecord`, `lowestFirst`, `eighthTicks`, `RaisedSymbol`, `statusError`).

### References and process

- **Measure before saying a turn is done (R43: "did you check the paddings, the spacing and all other?"):** a screenshot
  is not a check. Each publish runs `spacing_measure.js`, `layout_check.js` and the hit-area count on every board the
  turn touched, and the report quotes the numbers.
- **Reference exports are read, written up, and kept out of the repo (2026-11-11: "will this help you", "ok document
  this"):** Songscription's score page is a Player reference in `design/specs/player-reference-songscription.md`
  (Endless tall, tempo by dragging, the song's keys only, shortcuts beside their names, Reset in the Key sheet);
  Musicca's chord player is compared with ours in `design/specs/practice-chord-player.md` (Reference). The exports
  themselves never enter the repo: they show the owner's account and carry recordings.

## Song page

### The song and its score

- **The song page gone; one capsule for version and mode (owner, 2026-11-26: "remove the song overview page"; "make
  it more visible … that its an accompaniment … somehow maybe we can merge this two"):** a song opens in the Player;
  its Settings open as a window over it, and Edit the original sits in its menu. The bar's capsule names the version
  (Accompaniment ▾, the Arrangement "None written for this song yet", Your arrangement) and ends in Edit, Done in the
  editor. The score prints "Accompaniment from the chords" under its credits.
- **One credit line (loop, 2026-11-16):** a song is credited "Words: John Newton · Music: New Britain" as the score,
  the Player and the editor print it, never "Words by"; its Title and credits row reads Words beside Music. A printed
  score sets the credit right-aligned on its own line under the centred title, as an engraver sets it; a long one ends
  in an ellipsis, never over the title.
- **A score drawn on a board is set as the engraving sets it (loop, 2026-11-20):** the chord names and the words in
  the book serif, as Verovio sets both, and a word hyphenated across its notes ("A - ma - zing"), the hyphen centred
  between its syllables, never separate words ("A ma zing grace").
- **Amazing Grace as hymnals print it (port, 2026-11-19):** the song holds New Britain as hymnals print it
  (Wikipedia's score of the hymn and the tune's ABC: a pickup, the slurred eighths on "zing" and "a", the held "me"
  and "see") with its first verse under it. A board draws the app's chart bar by bar: the three progressions the song
  uses (Gospel hymn, Authentic cadence, Plagal cadence), one section (Verse, bars 1–16), its Details as a built-in
  song reads them (its course's Intermediate, the rest Not set). Bars are numbered from the first full bar, never
  counting the pickup as bar 1.
- **Calm:** too much at once is wrong. Descriptions short or behind ⓘ.
- **A long value takes two lines, then an ellipsis (loop):** a row's value wraps between words and stops at two lines,
  as every title does.
- **A table's sort heading reaches 44 (loop, 2026-11-19):** a sort heading (Name, Level, Last played) is 44 tall under
  a finger (`SortHeading`).
- **The Player's Grid cells (loop, 2026-11-17):** with the keys showing, a Grid cell is 44 tall (Fitts).

### A song's Settings and Publish

- **A song's Settings in every thing's shape (loop, 2026-11-15; owner, 2026-11-18: "refactor all the settings"):** the
  head is the kit's ThingHead with the song's own library tile (the 64 PieceMark, 10 round), its name 20/700 and its
  line, 8 under the bar on a phone and 24 on a laptop, where the 1180 column is centred under the 56 bar and Library
  and Share stand 32 apart. Its groups stand 24 apart, as the lesson's and the course's Settings; Delete song stands
  40 apart at the foot, on a laptop its own card across both columns (the loss of the whole thing apart, last).
  Library holds Folder, then Favourite (a switch running the ♡'s own command, "В избранном"), then Duplicate and
  Archive. A built-in song shows Duplicate, Archive, Share link and Export…; "Your own copy" adds Folder, Publish and
  Delete. The Chord player's Settings take the same head, its second column's first card level with the first's.
- **A song's Settings window holds its pages, never a sheet over it (code review, 2026-11-20):** Export, Move to and
  New playlist (from Move to: a name and Create) are pages of the window with Back, as Publish; a page the song has not
  (Publish on one of the app's songs) shows Settings. Back steps through the window's pages in history; Create goes
  back to Settings with Undo in its toast. Publish's why ⓘ sits by its standing inside the window.
- **A barred place in Move to says why when tapped (2026-11-20):** a built-in playlist, or a playlist into itself,
  stays in sight greyed, and a tap says its reason in a toast (a hover title alone did nothing on a phone).
- **An item's Settings in plain rows (loop, 2026-11-15):** a song's, a course's, a lesson's and a progression's
  Settings carry no coloured tiles; what acts there and then (Duplicate, Archive, Share link, Reset progress) is a row
  in the link's blue, 16 regular, as the kit's action row everywhere; a row that opens a choice says its value at its
  end with a chevron (Folder, Export… MusicXML, MIDI). The app's Settings keep their tiles, as the Settings board
  draws them.
- **A group heading with an ⓘ (port, 2026-11-19):** it is the boards' 28 S9CAPS row in the app's `SettingsGroup`, on
  every screen.
- **A song's Publish as the SongSettings board (port, 2026-11-19):** its head is the one ThingHead a song's Settings
  wears, the song's library tile at 64 and its byline ("John Newton · Your song", one `useSongByline` for both
  pages), 8 under the bar on a phone and 24 on a laptop, the card 16 under the head. Signed out it says "Sign in to
  publish your songs." with Sign in, no icon. The kit's 44 button pads 20 at its sides, as the board's BTN, on every
  screen; there is no separate `pill` size (it is `lg`). The own copy's row reads Playlist · Library.
- **Duplicate makes the copy at once (port, 2026-11-19):** a copy is no loss, so it is made at once and the page
  stays, its toast "Amazing Grace (copy) added to your songs" with Undo, which deletes the copy again.
- **A song's Settings and its takes draw their states (2026-11-15):** Settings: Published, and Offline (Publish
  greyed under the ochre line "You’re offline. Publishing needs a connection."); Takes: No takes yet; a take: Playing
  from bar 4, Bars 3–10 kept, Deleted. One kit part, `SHOWSTATES`, hands each board's list to the States box.

### Takes

- **The takes a page (port, 2026-11-19):** a page over the editor, held by the URL's `takes` (a review writes into
  the editor's live draft): Back to the editor, Takes, Select at the right, the list 8 under the bar, Review your
  recording a page of it with Back to the takes. Rows 64, the Play glyph 20, dates as the app prints them ("Nov 9,
  2026, 6:41 PM"), and a take's "recorded November 9".
- **The takes on a laptop (loop, 2026-11-17; port, 2026-11-19):** the board's row of three cards across the top, the
  picked take filled (its Play on the paper), its review under them on the paper, never a card holding cards; the
  column on the title's edge after Back (96 in, 40 out). The review's Discard is the quiet button on the fill, and
  Into is a row in Hide raw notes' group, its value at its end.
- **Takes has Select (owner, 2026-11-17: "why dont we have a select mode in such pages"):** Select in the bar (Cancel
  while on, the title "n selected" or "Select takes"), a checkbox leading each row in Play's place and the row's ···
  hidden, and the floating selection bar with Download and Delete on what is picked, or Download all and Delete all
  when nothing is, glyph over word; Delete happens at once with Undo ("2 takes deleted"), phone and laptop.
- **A take's page (loop, 2026-11-17; port, 2026-11-19):** the page stands 8 under its bar (24 on a laptop, on the 56
  bar as a song's Settings). Name wears the soft caps 16 in, the field's words start 16 in under it; every name field
  is the kit's NAMEFIELD (52, 14 corners, 17), the Take, Pattern, New pattern and progression boards' too. Keep bars'
  rows are 56; Delete stands 24 apart from Keep bars. The roll's notes line 16 high, each bar a finger's 44, the take
  scrolling sideways under its card; on a laptop the roll is the page's width with Keep bars and Delete under it. A
  take's Download is in its bar, the page's own act; Delete is its foot card.
- **Takes judged by the beat (loop, 2026-11-17):** on the beat within a tenth of a beat (40 to 120 ms), close to a
  quarter (a third off), further off two thirds off, wrong or missed all; the share and each bar's are what the
  penalties leave, whole from 96 %, at every tempo alike.

## Library, adding, publishing

### My songs and its places

- **Songs are playlists, every link says where it goes (owner, 2026-11-17: "the shared with me title it goes to the
  groups page which is very misleading … all songs in the menu on the top right corner, what does such things do
  there … i dont like htis folders what about copiing the flat layout and its playlists … i dont want misleading
  links"; Flat's My scores and flat.io/library):** a folder is a **playlist** in every string (en and ru), drawn as a
  square of its paint holding its first four songs' openings two by two (`PlaylistCover`), Favourites the rose square
  with its heart. A playlist shared with the learner sits among their own with the sharer's face and name and opens
  itself; there is no Shared with me section, no See all to Groups and no empty card for it, and Groups' first run
  draws a group, not a folder.
- **Songs built to the boards (2026-11-17):** a phone's My songs is the title, the search, All songs (every song, the
  latest played first, See all), the Playlists as one inset list (hairlines from the name, never a card a row),
  Archive and Trash as one group, Explore, the +. A laptop's is every song as a table on the paper under All songs,
  its count and the search.
- **Songs' places in the sidebar, one frame for all of them (owner, 2026-11-17: "this two boxes dont feel realted …
  what about subdivisions in the sidebar … the pages change to much from the all songs to explore teh page chagnes
  completely adn the user doesnt understand where it goes"; Apple Music's sidebar, HIG Sidebars, Jakob's law):** on a
  laptop, while Songs is current, its places are sub-items under it: All songs with its count, Explore, Playlists with
  + and each playlist with its paint, a hairline, Archive and Trash with theirs; no pane card on the page. All songs,
  a playlist, Explore, Archive and Trash share one bar (`LPLACEBAR`): the name at 56 in 30 bold with its count, the
  acts, Select beside the search, the search 320 wide at the trailing edge (Finder, Apple Music). Explore's Songs |
  People, its kinds as chips and the order stand in one row under the bar. Every part of the frame stays in place
  from All songs to Explore, Archive, Trash and a playlist.
- **Songs drawn by the lines (owner, 2026-11-17: "learn to make such lines and to check what is wrong"):** the +
  floats at the bottom right over the tab bar, as Flat's (Material 3: one FAB, lower right); the playlists are one
  inset list with hairlines from the name's edge (NN/g: alike items are a list, not a card each); section heads stand
  on the cards' edge; the laptop's songs table stands on the paper with its hairlines, no box round it.
- **Every Songs page through the lines (owner, 2026-11-17: "continue with all the songs pages and subpages until you
  finish"):** the sidebar's playlist rows and their + are 40 (Fitts, laptop); the phone tab bar's quiet labels and
  every keyboard's C3, C4 labels reach 4.5:1 (WCAG 1.4.3); a playlist shared with the learner names itself in the
  bar, on a phone as on a laptop's place bar, the head under it its cover and who shared it (an empty bar is a hole);
  the editor palette's tabs reach 44; a Create with no name yet is marked disabled.
- **Songs holds at every width (2026-11-17):** the table beside the sidebar starts at 1280, a single column below it,
  and the Composer and key column shows from 1536.
- **Two panes from 80rem, one breakpoint (`WIDE`, 2026-11-17):** Settings and Songs stand in two panes from 1280 and
  keep one column under it, from one constant.
- **The sidebar's count is the library's (2026-11-18):** All songs in the laptop sidebar says the count the page
  beside it says.
- **The key never cut off (loop):** in the laptop's table a long credit ("New Britain (American folk tune)") wraps to
  a second line, so the key at its end stays read.
- **No blank cell in the songs table (loop, 2026-11-20):** a cell with no date shows a quiet dash, read out as "Not
  played yet" (`songs:row.notPlayed`), as a table does.
- **The laptop table's Progress (loop, 2026-11-14):** Progress says where a song stopped part way, "Bar 9 of 16", before
  Learning and Learned; the column shows once any song has one of the three.
- **All songs on a phone as its board (port, 2026-11-19):** the search stands 4 under the bar, and the search, count
  and list 12 apart (LISTPAGE). A song's row is SONGROW's 88, the title on 20, its lines at their normal height 2
  apart.
- **All songs on a laptop as its board (port, 2026-11-19):** the sidebar's Songs places stand 8 under Songs; a table
  row's cover stands 16 from its title, the title on its normal line, the rows 60.
- **All songs sorts as SORTMENU (loop, 2026-11-17):** the sort menu is Last played · Title · Composer · Added, then
  Ascending · Descending (Title and Composer start A to Z, the dates newest first); a learner's song keeps when it
  came in ("Not started · Added today"). Favourites opens All songs on the favourites. No place chips, no Sort and
  filter page, no Key or Level filter, no Move songs here.
- **The count and its sort as COUNTROW (loop, 2026-11-16):** "5 songs" then the sort ⇅ as a menu over the list, the
  sort never in a Filter sheet; a playlist's name in its bar, no head.
- **"A real library"** like Mindscape: built-in folders and the learner's, nested to any depth; a real archive,
  folders archivable; deleting a folder deletes its songs. Move works at any depth.
- **No "Chords I know" or "With chords" chips.** Swipe actions on rows. Drag into folders and onto the Archive, by
  finger and mouse.
- **Every page behind the library (owner, 2026-11-11: "you missed so many features"):** a public song (rating, Add to
  my library, Report), Groups and a shared playlist, a playlist's Settings and Card style, Archive and Trash, a song's
  Settings and Publish are each drawn, reached from where the app reaches it.
- **Practice's remaining pages (owner, 2026-11-11: "no edit mode for the pages"):** a progression and a pattern each
  get an editor with Draft, Settings, Publish and Discard; a trainer gets its setup, run and Results; a song's Check;
  a take's page; a setup sheet over the Player for a walk, chromatic, a progression and an exercise; every Practice
  gear opens full settings.
- **Music on a canvas is checked as music (2026-11-11):** clefs on their lines, stems on filled heads, a verdict
  naming only what the staff shows, a progression's motion named truly (V to vi is never "a 3rd down").
- **Noji's way:** one Export… sheet (MusicXML, MIDI, Share link); Publish its own page.

### Rows, covers and Select

- **Rows show their music (2026-11-11):** a song's row shows its first notes; no Open all; every target 44.
- **Each cover shows its own opening (loop, 2026-11-16):** a song's cover engraves its own first notes, the same
  incipit its row's picture draws, never one shared line.
- **A library row's title wraps to two lines before it is cut (loop):** the row grows to fit; the clamp is in the one
  library row (`LIB_ROW`), so Songs, a playlist, Explore and the Practice libraries all follow.
- **A library row 64 (loop, 2026-11-15):** `LIB_ROW` is border-box, so Songs and the Practice libraries draw the 64
  the app's standard Spacing has; Roomy stays the learner's 80.
- **A song's row as SONGROW (loop, 2026-11-16):** each song its own card 88 tall, a 56 tile, "Bar 9 of 16 · Today" its
  third line, ··· only (Favourite in its menu); no place chips in a playlist.
- **Select keeps the card (loop, 2026-11-17):** a song chosen in Select is the same 88 card with its three lines, the
  24 check before its picture, no handle (the songs follow the sort; playlists keep theirs).
- **A song's ··· (loop, 2026-11-17):** Practise, Edit score, Add to a folder, Favourite, Settings, Archive; Share link,
  Export and Delete live in the song's Settings.
- **The selection bar carries each act's glyph over its word, everywhere (owner, 2026-11-17: "make the toolbar icons
  not just text. the selection toolbar"):** every selection bar and Settings' Selection toolbar preview set the act's
  glyph (folder, heart, archive box, restore arrow, bin) over its 12 word, the loss in crimson glyph and word alike,
  through one helper (`SELACT`); the preview spans the column as the bar spans the screen.
- **A chosen row is never cut (owner, 2026-11-15: "the select borders are clipped, and this doesnt look as
  folders"):** in Select a chosen row takes a soft fill, no inset ring, so nothing square pokes past the card's
  rounded corners.
- **A favourite's heart red (loop, 2026-11-15):** #B84A3E, as every board paints it. A library row's ♡ rests faint
  (#B4AAA0) and fills red once chosen; a song's or pattern's ♡ in its bar fills red with no sand wash under it; the
  small mark in Select is red. One `--heart` token, by Night the crimson's light shade.
- **Every library tree's rows (owner, 2026-11-15: "features that the artifact doesnt have"):** every library tree
  (Practice's books too) takes the board's rows: 40 tall, 15, 9 corners.
- **Sort and filter wears the two sliders, Settings the gear (loop, 2026-11-15):** one glyph each, app-wide and on the
  canvas; a learner's lesson and course menus' Settings wear the gear.
- **One chord diagram app-wide (loop, 2026-11-15):** the dotted keys the Player's Diagrams board draws.
- **A cover's owner initial stands at the type floor (2026-11-19):** a shared playlist's 20 badge sets its initial at
  12, the smallest type on any board.

### New, Import, Record

- **One New: the floating + (owner, 2026-11-13: "proper floating actions for the new lessons or courses or also
  other things"; owner, 2026-11-15: "the new floating actions should be on the right"; owner, 2026-11-17: "why in the
  songs page it opens as drawer and in all songs it opens as popup"; "the add menu for me means add something"):**
  every library creates from one honey + at the bottom right, on a phone and a laptop alike; on a phone it opens its
  card of rows above it on every Songs page, never a bottom sheet; on a laptop its menu opens over it. The bar's New ▾
  is gone (one way to each act; one honey act a screen). Songs' rows are one list everywhere: New song · Record ·
  Import · New playlist; a Practice library's are its New and New folder. The Public library is a place, never an add
  option.
- **Every New … is a proper sheet:** "the new lessons and new courses still have the old ui with just the text".
- **New song is one sheet, Flat's (loop, 2026-11-17):** Name; Staves as three tiles (Piano, Melody, Voice and piano);
  Tempo ♩ = 80 and Bars 8 stepped; Key as sharps over flats, its name beside the label; Time from six tiles; Create
  pinned. "Make" is a non-word; no second Customize sheet; no clipped strip of meters. On a laptop it, New folder and
  New group are dialogs centred on the screen, one `MakeSheet`.
- **New folder as NEWNAME (loop, 2026-11-17):** a sheet of a name and Create, Cancel in its header, no colour picker;
  the colour is the next paint, changed from the playlist's ··· › Colour. New group's sheet takes the same Cancel and
  Create.
- **Record as RECFORM (loop, 2026-11-17):** its own sheet, no name asked: Input (the piano connected, else Not
  connected, never a promise the screen keys record), Tempo, Click, Count-in, and Start recording with its red dot,
  straight into the editor recording "Recording".
- **Import as IMPFORM, one sheet (loop, 2026-11-17; the report replaced 2026-12-12):** New › Import opens the sheet on
  Choose a file (its kinds under it); the song's name and that everything came in, then Open song; Close in its
  header once the song is made.
- **Imports keep everything (owner, 2026-12-12: "fix the import so that it doesnt left out any voices or anything …
  never should happen something like that"):** every note, voice, chord, verse and mark; tuplets, any tempo, tempo
  and meter changes. A thing the song model cannot hold yet is a gap in the model, closed in the same change; never
  listed as left out, never dropped. Replaces "what cannot be held is listed, never dropped", which let an import
  keep a single staff's first voice and one staff's verses.
- **The library's laptop sheets are the kit's (loop, 2026-11-19):** New song, Import and Record on a laptop are the
  kit's `LAPSHEET` (New song 480 × 746), never a copy with its own width and box model.
- **Every sheet dims the window alike (loop, 2026-11-19):** a sheet's scrim is 32% on every board, and on a laptop it
  dims the sidebar too; every icon-only button names itself in a tooltip after the half-second wait. The scrim and
  tooltip passes run last, after every generator.

### Playlists

- **A playlist's bar (loop, 2026-11-17; port, 2026-11-19):** Back, its name, ··· (Rename, Colour, Share with a group,
  Archive folder, then Folder settings) and Select, Select keeping the trailing place on every list, on a phone as on
  a laptop; no gear and no ✎. Select leaves a list with nothing to choose. The name and colour panel stands 520 wide
  on a laptop. A bar's word button (Select) has its glass ring alone, no border beside it.
- **A playlist holds what it counts (loop, 2026-11-16):** it lists every song its count names, the archived ones apart
  under Archived (n), and deleting it names its songs.
- **A folder's Card style (owner, 2026-11-15: "remove all things that you didnt refactor ... all the features that the
  artifact doesnt have like the card style"; "what the trash does in the archive", "features that the artifact doesnt
  have like the card style"):** Card style is a folder's alone, from its Settings, never Home's. The preview on its
  sand card (Phone · Laptop, the folder's own rows), then Presets (Plain · Soft · Bold · Paper) and Layout (List · Grid
  · Covers) bare under their headings, Card contents, and a last group of Apply to… and Reset to default. Each change
  takes effect at once; no style editor of corners, borders, shadows, colours and padding, no bar reset and no docked
  Apply in the library (a lesson block keeps its editor).
- **An empty place invites (loop, 2026-11-17):** an empty playlist (and Favourites) is one card: a 72 tile in its
  paint with 18 corners, "Nothing in this folder yet" at 20, its line, and the link Add songs from your library; an
  empty library says "Your songs live here", the three ways in, and Find a song in Explore. One `Said invite` shape
  for both.

### Archive and Trash

- **Archive and Trash: Select, and a ··· that opens a menu at its button (owner, 2026-11-17: "why the archive still
  has this trash inside it … why dont we have a select mode in such pages as trash and archive. and what kind of
  nonsense is to put this delete in this cnetered popup with doen button. fix all such bugs and also fix all the
  instructions that lead you to do such things"):** Trash is its own place (its own boards, a sidebar item, the
  phone's ··· row), never a row at Archive's foot; Archive holds only what was archived. Both have Select in the bar, a
  checkbox leading each row and the floating selection bar: Restore and Move to Trash (Archive), Restore and Delete
  (Trash, asking, as it cannot be undone), on what is picked or on all when nothing is (Apple Photos' Recently
  Deleted). No Restore pill on each row and no Restore all or Empty Trash in the bar. Every row's ··· in Songs, the
  Practice libraries and Your lessons is one menu (`ROWMENU`) placed at its button by `ANCHOR`, on a phone as on a
  laptop: no title, no Done, the loss last in crimson after a hairline (HIG Pull-down buttons; Material 3 Menus). A
  phone sheet never turns into a centred dialog on a laptop. The sidebar's Ctrl K reaches 4.5:1.
- **Archive and Trash as their boards (2026-11-18; port, 2026-11-19):** they are All songs' table. On a phone ARCHROW's
  rows are 64, a 44 cover with 8 corners 12 from the title over its line, each at its normal height, the list (or the
  empty state) 8 under the bar. On a laptop ATABLE's 2.2fr · 1.6fr · 120 · 44, rows 60, 15px cells, the head on the
  row's edge, "Composer and kind" (it holds playlists too), and the day said as the library says it (Today, 3 days
  ago, then 12 Nov), one `daySaid` for both.
- **Archive acts at once (loop, 2026-11-15; R38):** archiving a song, a playlist or what Select chose happens at once
  with Undo in its toast, never asked first; a row's ··· in Soft Ink.
- **A board's Archive and Trash hold what My songs does not (loop, 2026-11-16):** a song archived or in the Trash is
  never also listed in My songs, Continue or Search, and is worded as the library words it (Trash: Waltz sketch,
  Written by you · A minor; Archive: Greensleeves, Traditional · Folk).
- **Archive and Trash draw their empty states (2026-11-15):** Nothing archived and Trash is empty, each the one empty
  state, phone and laptop.

### Explore and a public song

- **Explore is Flat's search list (owner, 2026-11-17, flat.io's search and community screenshots):** every song is a
  row: its opening chord on its paint, title over composer; on a phone composer · type and who shared it with ♥ saves
  under the title. No Play on a row: it would only open the page, a misleading label. People are two to a row.
  Loading draws rows.
- **Explore on a laptop is All songs' table (owner, 2026-11-17: "the pages change to much from the all songs to
  explore"):** the same grid as All songs, a heading row (Title · Composer · Type · Shared by · Saves), 60 rows on
  hairlines, the 40 tile with the opening chord, Composer in its own column, Original or Arrangement a badge in its
  paint (sky, lilac). A song opened from a link is the States box's "Opened from a link", never a row drawn under the
  list. The sort's word is Newest, never New (one term per act).
- **Explore on a phone as its board (port, 2026-11-19):** it is a page My songs opens: Back and its name at 17 in the
  bar, no tab bar. The search stands 8 under the bar, Songs | People 16 under it in the one 44 segmented control, the
  kinds 12 under that. The kinds are the app's: Hymns among them, no Other; Amazing Grace and Be Thou My Vision under
  Hymns.
- **Explore's search, kinds and People (loop, 2026-11-17):** the search finds songs and people; Songs | People under
  it; the kinds as chips found by tags (Hymns and Studies with the rest, no Other); each song's ··· reports it; People
  lists who publishes with their count, each opening their songs alone behind a By chip.
- **Explore's kinds stay one row at 1024 (loop, 2026-11-19):** below 1280 the chips take their own row under Songs ·
  People, beside it from 1280 (`ExploreScreen`).
- **Explore's search says what it finds (loop, 2026-11-15):** "Search songs and patterns", never the bare "Search"; it
  fits a 393 phone in Russian.
- **Explore's loading is its list's shape (loop, 2026-11-20):** the loaded list in sand, fading: on a phone the one card
  of six 88 rows (the 56 tile, two lines, the hairline from the title's edge), on a laptop the table's head and eight
  60 rows (the 40 tile, the title, composer, the type's badge, who shared it, the saves). The count and its order show
  only once songs are found.
- **Explore's failure (loop, 2026-11-15):** Try again is the screen's one honey pill; Offline keeps its sand My songs
  and Nothing found its sand Clear search.
- **Explore offline says it once (2026-11-15):** "You’re offline" over "Explore needs the internet. Your own songs are
  all here." and My songs; ru «Нет подключения к интернету».
- **A public song opened offline (loop, 2026-11-15):** it says what Explore says offline, "Explore needs the internet.
  Your own songs are all here.", and its way out is My songs.
- **A broken link opens the shared song's page (loop, 2026-11-16):** A shared song with "This link holds no song".
- **A public song: one focus, its act floating (owner, 2026-11-17, with lines drawn over the board: "the header is for
  some reason empty … the spacing between the amazing grace card and the side bar feels to big … the white card on
  this background … two different focus points with the add to library and play in one box … use proper floating
  actions … what is with this pedal"):** Add to my library is the one honey floating action (Material 3: one FAB per
  screen); Play sits at the head of the music it plays (NN/g, closeness of actions and objects); the title stands in
  the bar; the info is a plain column, no white card, its top on the music's top; no pedal and no keyboard strip on
  this page.
- **Explore's song page in the canvas's faces; every laptop floating action 16 in and 32 up (2026-11-18):** its
  section names and chord cells are the kit's SERIF and FONT (Iowan Old Style, Instrument Sans); Add to my library,
  a section's Practise, Your lessons' + and every library's + stand 16 in and 32 up on a laptop. Every hover tooltip is
  set in the sans.
- **Explore's cover is a picture (loop, 2026-11-19):** a shared song's miniature first page is `aria-hidden`; the
  card's own words are what is read.
- **Not built from research (loop, 2026-11-17):** Explore has no Most saved page, only Sort's Most saved, since a
  window of time would be a second control over a small catalogue; a copy saved from Explore keeps its credits and
  has no "From Explore" row, since Explore's song already says "In your library" and opens it.
- **Publish, Flat's discoverability form (loop, 2026-11-17):** the song's head, "How easily it is found" n of 5, Title,
  Composer, Type (Original · Arrangement · Other), Tags as chips with × and suggestions with +, Description with its
  count, Licence a sheet of four, As others will see it, the rights, Publish; two columns on a laptop. No Category and
  no Why publish ⓘ sheet (tags carry the kind; an option explains nothing). Published: In the Public library, Copy
  link, View in library, Publish new version, Unpublish apart in crimson.

### Groups and sharing

- **Groups signed out and with none (port, 2026-11-19):** the kit's one empty state (the 72 honey tile, the title, its
  line, centred, no box), Sign in its honey way on, and No groups yet's Join with a link (quiet) before New group
  (honey; `Said`'s `pair`). The page stands 8 under its bar on a phone and 24 on a laptop. They say playlists, never
  folders; Join with a link is not in the bar while signed out (it cannot work then); New group shows once.
- **A playlist shared with you, signed out (port, 2026-11-19):** "Sign in to see this playlist" · "A playlist shared
  with you in a group opens once you sign in." with Sign in, the kit's one empty state; one no longer shared says so in
  the same shape. The page takes Groups' shape (Back on the page's edge, the 880 column, 8 under the bar). The tab bar
  shows on the four places alone, never on a playlist opened from Songs.
- **Groups on a laptop is two lists, not a grid of cards (loop, 2026-11-17):** Your groups and Shared with me take the
  phone's rows (faces or playlist, name, members · playlists, chevron) in one column 880 wide under the title (NN/g,
  cards).
- **Groups' + on the floating actions' line (2026-11-18):** New group stands 32 above the screen's foot, as every
  other phone board's +.
- **Groups' + only where a group can be made (2026-11-15):** never signed out or offline.
- **The invite toggle says what it does (loop, 2026-11-16):** one row labelled "Anyone with the link can join" with
  Share invite link under it, no card inside a card and no line beneath a control.
- **One playlist, one name (loop, 2026-11-16):** the library's Hymns row opens Hymns, in the library's sky, in its
  settings, toasts, Archive and Search too; Maria's shared playlist is Choir hymns so the two are never confused, and
  Share with a group offers the library's own playlists.

### States

- **Every library's states in its States box (owner, 2026-11-15: "all the states should be properly made like the
  chords page does in this box outside of the phone frame"):** My songs, Progressions, Accompaniment, Finger
  technique and Jazz vocabulary, phone and laptop, draw Loading (the page's shape in sand rows, fading) and Nothing
  found (the one empty state: the search mark, "No songs match “Chopin”", how to look again, Clear search); the
  laptop's column heads leave with the rows.
- **One empty state (loop, 2026-11-15):** the board's EMPTY: a 64 mark on sand, an 18 bold title, a 15 line, its way on
  a 48 pill (Try again, To Songs, New group, every honey way out of a said state; a quiet one, Clear, stays 44).
  Songs, the practice libraries and Your lessons all use `Said`. A search that finds nothing says how to look again:
  "Check the spelling, or try a song’s title or its composer."
- **One progress, said one way (loop, 2026-11-16):** a song's progress reads the same on every row and shelf (Für
  Elise at Bar 3 of 24 everywhere), and a learned song is never offered as one in progress.

### Progress, search and sort

- **A song's place (loop, 2026-11-14):** the Player keeps where each song stopped, the bars played through and the
  song's bar count.
- **Learning is what was played (loop, 2026-11-15 and 2026-11-17):** a song counts as practised, for Recently played
  and Learning, from its first Play or Wait mode's start, never from opening the Player alone; Learning holds the
  songs practised and not yet learned, a song never played is in neither, and an empty Learning says "No songs you
  are learning here yet."
- **Recently played says one progress and one clock (loop, 2026-11-16):** it skips a learned song, as the table calls
  it Learned, and orders by when each was last played, kept with its place (Flat's Recent scores).
- **Search reads what the learner wrote about a song (loop, 2026-11-16):** the library's search also finds a song by
  its tags, its genre's name and its score's subtitle, word by word (Flat indexes tags and subtitle).
- **One search and one list of words (loop, 2026-11-17):** Explore's search reads each word in a title or a composer,
  as the library's does; a first Publish starts with the song's genre as its tag (Hymn, Classical, Study…) and its
  library tags, the words Explore's chips find.
- **Your practice shows Wait mode (loop, 2026-11-17):** a row "Wait mode · Best 92% · Both hands" (both hands where
  played so, else one hand's).

### Across the app

- **One laptop sub-page bar (loop, 2026-11-19 and 2026-11-20):** every sub-page on a laptop has the one ScreenHeader
  bar, 56 tall, flush at the top, Back 40 in and the title 30 bold 12 after it (the kit's LTITLEBAR), its content 24
  under it; never an 88 head. Groups and Shared with me stand 24 under their bar.
- **A laptop's search in the bar (loop, 2026-11-15):** a library's search and its sort stand in the bar before its
  acts, not a row of their own over the table; a phone keeps its row under the title.
- **A group's label on its rows' inset (loop, 2026-11-14; 2026-11-17; HIG grouped lists):** the small-capital label
  over a group (APP, PIANO, LIBRARY) is 13px semibold, 4% tracking, 16 tall, starting on the rows' own inset, 8 above
  its group, on every board (`CAPS`) and in the app (`SettingsGroup`), every settings page, Search's groups and the
  Chord player's alike. The bar's title shares the 672 column with its page at every width (`ScreenHeader column`).
- **A section's heading belongs to what it heads (2026-11-17; proximity):** Levels, Courses, Your lessons and courses
  and every `H2` and `FoldSection` heading stand 32 above, 12 below, on the content's edge; an eyebrow reads as part of
  its heading. LearnLaptop's page gap is 16, and Profile's figure tiles 12 apart.
- **Four weights and three trackings, at the source (2026-11-19):** the piano sheet's key labels and the Chords list's
  check are written 700 where they are made, never patched after the build; the Player's results figures take the
  tempo's -0.03em.
- **One label style on a form (2026-11-18):** on Publish, and on Explore, Groups and a section's forms, every field's
  label is the small capitals FIELD wears (similarity: two label styles on one form).

## Learn and the editors

### Learn's overview

- **Lessons, courses and levels, and Learn's structure (owner, 2026-11-18: "what is the difference between them … how
  can we improve this learn page structure. research more and check the examples"):** a lesson is one page of sections
  learned in one sitting; a level is the main path, its Journey of lessons in order; a course is a short focused topic
  (reading, rhythm, the pedal) taken beside the path, with its own progress. Learn keeps the examples' one order:
  Continue first (flowkey's Continue Learning), then the path (Duolingo's sections, the journey app's "0/20
  complete"), then the courses on a shelf (flowkey's Courses). A course card's eyebrow says its progress ("3 of 8
  lessons", "8 lessons", "Done") in sentence case, never its level in capitals. Examples: `piano-data/reference-apps/
  flowkey` 001–003, `duolingo-music` 001, `courses-app/001-home`, `journey-app/001-beginner-journey-foundations`.
- **Learn and a level on one laptop screen, no rows cut in two (2026-11-17):** Levels are four cards in a row, then
  Courses, then the learner's own as three cards, the phone's order, each card ending where its words end. A level's
  page starts on its title's edge, its head as wide as a line of reading, each chapter's lessons in a row of three with
  no spine or far chevron, Next beside the title, the chapter's count beside its name. "Across the app" draws Learn
  from the same parts.
- **Continue reads as one row on a laptop (2026-11-17):** Continue spans the page as its one focal thing; the level's
  progress track fills the space between its words and its button, its lesson count above its right end
  (goal-gradient), with no line under the title saying the same. The phone keeps its card, the button beside the
  words.
- **Learn to its boards (loop, 2026-11-17):** level rows show the book alone; Continue on a phone has no meter; a
  course cover prints Next beside its shelf's short name ("Beginner"), 16 across, on its shelf's paint (beginner
  grass, intermediate sky, technique sand, chords yellow, method books lilac), one paint a shelf on every course row,
  tile and page (`SHELF_PAINT`).
- **The overview pages' sections fold (loop, 2026-11-17):** Learn's Levels, Courses and Your lessons and courses,
  Practice's Theory, Exercises and Tools, and Profile's Badges, Achievements and Practice history are `FoldSection`s
  with a remembered `useFold`; the heading is the 44 button with its chevron, See all at the heading's end (`action`).
- **Learn and Your lessons get the floating + (owner, 2026-11-17: "why don't we have floating actions for adding
  lessons or courses"):** the honey + at the bottom right opens New lesson and New course, on Learn and on Your
  lessons, phone and laptop; no "New lesson or course" row and no laptop New ▾ (one way to each act). Continue's Open
  the lesson is ink, so the + is the one honey act.
- **One count for a lesson's place (loop, 2026-11-15 and 2026-11-26):** Continue, Search and the lesson say "Lesson 7 of
  11": Foundations holds 11 lessons and 2 checks, and a lesson's number counts lessons alone. The level's ring and bar
  count its 13 steps ("0 of 13" the steps learned).
- **Learn and a level draw their states (2026-11-15):** First visit (nothing learned: every level 0 of n, Continue
  becomes "Start · Foundations", nothing finished, Introduction to the Piano Next, first on Learn's strip and ringed on
  Courses) and Foundations learned (every lesson ticked, the meter full, "Review · Foundations"), phone and laptop.
- **Learn's own lessons agree with Your lessons (loop, 2026-11-16):** the overview lists the learner's courses and
  loose lessons, and their learned marks, as Your lessons holds them.
- **Continue's lines as the board (loop, 2026-11-15):** the eyebrow and the lesson's line 13/16, the title 22 at 1.15,
  so a two-line title sits as tight as the board's.
- **Learn's course covers as COURSECARD (loop, 2026-11-15):** 128 tall, 12 by 14 inside, the shelf 11px bold at 6% in
  soft ink, the title 19 in the serif in ink, its line 13 on 1.35; 168 wide on a phone, 18 apart on a laptop.
- **A place's title and its progress as the boards set them (loop, 2026-11-15):** the large bar title (Learn, Courses,
  a level, Profile) is 28 bold at -1% tracking, line height 1.15; a meter's count ("Beginner · 0 of 13 learned") is 13.
- **Learn and Profile start where their boards do (loop, 2026-11-19):** every place board starts its content 8 under
  the head's 56 band on a phone and flush under the 88 head on a laptop, at 126 and 88, as Songs. A laptop level,
  course or own row is the board's 64 content and 10 pads, 84 tall.
- **"A library, not a path":** "why is it called a journey when it is not a journey anymore"; every lesson opens from
  any state, the word "journey" stays out of the interface, and no days practised on Learn.

### Levels

- **A level's lessons, one line of tiles (2026-11-11; loop, 2026-11-17):** a level's lessons are one line of tiles in
  order, learned in sage with a check, the next ringed in honey with honey ink (#7A5418) and "Next", never filled, so
  Continue is the one filled honey (Von Restorff); checks as rounded squares; still a library (every lesson opens), and
  no days practised here.
- **A level's line as PATHROW (loop, 2026-11-14):** each lesson a 68-tall row, its tile 44 round with its number in
  15px bold, the title 16 over its detail; a chapter's name on the gutter with its count in 13px; the goal 15px.
  Courses and Your lessons wear the same row.
- **A level and a course share one edge and one lesson timeline (loop, 2026-11-17):** both pages start on the 16 edge
  and their lessons wear the one timeline (a 44 circle on the edge, the title 16 after it), phone and laptop.
- **A level's page as its board (port, 2026-11-19 and 2026-11-20):** the stage and progress line stands 18 tall; a
  chapter's rows tuck 2 into its 28 band; on a laptop the column starts 32 under the bar and 40 in, the chapters stand
  40 apart and 40 under the head, and Start runs the column's full width. A single-skill lesson's line says "Not known
  yet" or "Known"; a scale tile wears stairs.
- **A level's lessons wrap their titles at 1024 (loop, 2026-11-19):** a lesson's title wraps in its cell
  (`LessonRow`), never running under Next and the next column.
- **A level's side as LVSIDE (loop, 2026-11-15):** "Levels" in the soft caps every group wears, each level a 52-tall
  row with 10 corners, its name 15 over its book 13, the count 13 in still figures.
- **A chapter's ··· opens the chapter (loop, 2026-11-16):** a Chapter sheet on a phone and a popover under it on a
  laptop, its Name in a field and Remove chapter in red, which happens at once with Undo ("The keyboard and the staff
  removed from Foundations").
- **One way to count lessons (loop):** every count of lessons reads "n of m", never "3/3" or "6/13".
- **A course's count stays whole (loop, 2026-11-15):** "0 of 13 learned" never breaks over two lines; Next gives way,
  cut short. A tile's number is set in plain figures. The lesson line keeps the level board's 44px tiles, 68px rows.
- **Static counts in plain figures (loop, 2026-11-15):** a level's counts, Learn's levels, the progress meters, Songs'
  and Profile's static numbers (Explore's count, "Bar 9 of 16", Profile's stats, a streak, a run's results) and the
  kit's static counts (a fold's and a tree's count, a fact card, a bar number over the score) set their numbers in
  plain figures. Tabular figures stay for values that change in place (a tempo, a timer).
- **The next lesson looks the same in a level and a course (loop):** a course's next lesson wears the lesson mark in
  its honey ring, its number in the line under the title.

### Courses

- **Courses on a laptop: shelves one under another, their courses in rows of three (owner, 2026-11-17: "the method
  books box crosses this lines that define where a box finishes"):** each shelf is full width, its heading 12 above
  its courses and 40 below the last shelf, each course a card 64 tall in a grid of three 16 apart, so every row shares
  its tops and bottoms; never masonry columns.
- **The Courses' page as its board (port, 2026-11-19):** an editor's Edit is the bar's glass word beside the ⓘ, as on a
  course's page; a shelf's name on its own line height, 26 over its card; on a laptop the shelves start 88 down, under
  the title. The board's shelves hold the app's real courses, five shelves in their paints.
- **Course cards on a laptop carry no chevron (2026-11-17):** a card is tapped whole and ends where its words end, on
  Learn and Courses alike.
- **A course wears the course's glyph (loop, 2026-11-16):** the shelf of books, on Courses as on Learn; one thing, one
  icon.
- **A course's row keeps its counts (loop, 2026-11-15):** a course row on Courses keeps "4 lessons · 6 songs · 4 weeks"
  until each course has a line short enough to stand in its place without an ellipsis.
- **Courses lists only the states it shows (loop, 2026-11-16):** its States box keeps "First visit: nothing learned"
  alone; a state that changes nothing on a page is not offered there.
- **A course's page as its board (port, 2026-11-19 and 2026-11-20):** a guided song wears its first notes as its cover
  (40 on a phone, 44 on a laptop) in a 76 row; the lesson rows stand right under "Lessons", 68 as a level's; the facts
  and the learned line on their own line height. On a laptop the name is 36, the head on the bar's 8, Start runs the
  head's 640, and the lessons stand in four columns 24 apart. The board draws the real course's words, lessons and
  songs.
- **A course's facts are a line, not chips (loop, 2026-11-17):** one soft line "Beginner · 3 songs · 4 weeks" under
  the description, phone and laptop.
- **A course's name under its cover (loop, 2026-11-17):** on a phone the name is the page's serif heading, as a
  lesson's; the laptop's bar keeps its 30 bold.
- **What the lines missed, now flagged (owner, 2026-11-17, a course page marked: "why don't you flag such this
  things"):** on a laptop a course's cover takes its head's height; the lessons are four columns in reading order
  (1–4, then 5–8), each row ending where its words end, Next beside the title, no far chevron (the row is the link);
  the songs a row of three without chevrons; the whole course on one laptop screen. The lines fail boxes side by side
  sharing a top whose content ends 48 apart, and a list row whose words stand more than 240 from its trailing mark.
- **A course counts its lessons (loop, 2026-11-15):** "0 of 7 learned" beside "7 lessons", never counting the guided
  songs, on the course's page and wherever Continue names a course.
- **A course's guided songs wear their covers (loop, 2026-11-16):** each its own first notes, as every song in Songs;
  Amazing Grace credited to John Newton, as everywhere.
- **One title for a song (loop, 2026-11-16):** "Twinkle, Twinkle, Little Star" in full everywhere, a course row
  wearing its cover.
- **A course is edited in place as a lesson is (2026-11-11):** its lessons keep their order by a grip, Remove is undone
  from its toast, Add lesson opens a New sheet; Learn's Courses get the same Edit mode and New course.

### A lesson

- **A lesson has no tools, and its Settings hold only settings (owner, 2026-11-18: "i dotn like that the settigs and
  hte tools are united … what is the meaning and value for teh metronome or tuner or otehr tools in the lessons? where
  the user just learn. remove them"; "i dont like the structure of these settings"):** no Tools button, sheet or
  popover; the bar is Share link · Settings · Edit. Settings reads The lesson (Place), Publishing (Status as its value,
  Versions, and Publish changes with Discard changes only while there are changes), Your progress (Reset progress),
  Delete lesson apart. Share link is in the bar: an act, not a setting.
- **A lesson's place is where it sits (owner, 2026-11-17: "these settings like the read first in or the level? what
  are they found in the course of lessons content, record properly"):** no Read first, Level or Chapter chips on a
  lesson, and no Shelf, Level or Length on a course: the eyebrow ("Lesson 7 of 11 · Foundations") and After: say
  where a lesson stands, and it is moved by dragging it in its level's Edit; a lesson's Settings holds one Place row
  linking there. A course's shelf is where it sits on Courses; its length follows from its lessons.
- **A lesson's head (loop, 2026-11-14; port, 2026-11-19):** the eyebrow "Lesson 3 of 11 · Foundations" in the
  eyebrow's rust on its own line height (18), the title, what it teaches, After: its links; on a laptop the title 36
  and the head 16 under the bar. The board's count, summary and Russian title are the real lesson's.
- **The lesson's bar and its "After:" (loop, 2026-11-15):** one gear for Settings on every board; a lesson's
  prerequisites read "After: 7 · Chord functions…", numbered along the level or course, each its own 44px link in a
  row that wraps whole.
- **A lesson's place reaches 44 (loop):** "Lesson 7 of 11 · Foundations" opens its level from a 44-tall reach (6 over
  the line, 20 under, into the title, which takes no tap).
- **A lesson's head 28 above its first section (loop),** as the board's document spaces head and sections.
- **A lesson's words as the board's (loop, 2026-11-14):** each section's heading in the sans, 22 bold, tracked 1%
  tighter; its text 17 on 1.55; 12 between a section's parts; the title 30 on 1.15; the editor's document the same, so
  Edit looks as it reads.
- **A lesson measured against its board (loop, 2026-11-20):** what it teaches is not held to 65ch inside the 760
  column, so on a laptop it stands on one line as the board sets it; a scale stands 20 under its words; an example's
  keys are 101 tall on a phone and 155 on a laptop (the keys and their 5 of felt); a section's heading on its own line
  height (27), in the editor too.
- **A lesson reads in one centred column on a laptop (owner, 2026-11-18, over Obsidian's note: "the lessons should
  also be more centered like this"):** its words, example and chips stand in one column 760 wide at most, centred in
  the page, as Obsidian's readable line; the foot's bar shares its centre. The bar's Back and acts stay at the page's
  edges.
- **A lesson on the page's gutter, nothing kept for what is not shown (owner, 2026-11-17, a screenshot marked at the
  band under the bar and the lesson's left edge: "dont you see that they are not correctly aligned … the drag handle
  reserves space … other controls else can have this issues? fix all the instructions that made you do this"):** the
  lesson's column starts on the 16 gutter; a block's Move and ··· are the floating toolbar's, for the selected block
  (ringed in honey, outline only, nothing moves; Craft and Notion on iOS); a floating bar's spacer is a border, so
  every page starts 8–16 under its bar on every board. No control reserves space it does not use; the lines fail a
  column off the gutter with nothing at its left, and more than 24 bare under the bar.
- **A lesson's steps are a numbered list set as a writing app sets one (owner, 2026-11-18: "the text of the lessons
  should be correctly structured and formatted", over Obsidian's note):** the list is indented 8, each number muted
  (`SOFT`) and right-aligned in its own 28 column so the words hang on one edge, 8 between items (the 4/8 scale), each
  item 65ch at most and wrapped so no last word stands alone (`text-wrap: pretty`). Phone and laptop.
- **A lesson's In short under its example (owner, 2026-11-17, the yellow boxes circled at the right edge: "i dont like
  this alignment of these yellow explanations on the right side"):** In short follows the section's example on the
  column's left edge, sized to its words (65ch at most), in the phone's order: words, example, In short.
- **A lesson's examples on their own keys (loop, 2026-11-20):** no pinned keyboard, no Piano button in a lesson's bar,
  no Fingers and Note names toggles, no Answer to open a question. Each scale is its name, Play and its own keys, named
  key by key, the tonic in its own colour as the Scales page paints a scale; an interval, a quality on twelve roots and
  voicings get their own keys too; the question stands open on its keys with "Choose on the keys", "n of 7 notes",
  Again and Show the answer.
- **A lesson's keys are the Player's (loop, 2026-11-17):** the dark frame, the felt line, keys rounded at their foot,
  20 corners; no card round an example or a question: its name, ⓘ and Play on a row, the keys under it.
- **A lesson's keyboard (owner, 2026-11-17: "these keyboards dont make any sense, make other layout for the
  keyboards"):** a section's keyboard stands under its words, three octaves at a real key's proportion with the
  example lit in the middle octave, as the Player's keys; never an octave and a half of giant keys squeezed into a half
  column. The question's keys the same.
- **A lesson's line of notes and its Note (loop, 2026-11-20):** a line of notes is headed by its notes by name ("C D E
  F G A B C", 17 bold on a 44 row) with Play at the row's end, the staff under it; no Note names toggle. A Note is the
  board's aside: sized to its words, "Note" in the soft caps over them, 16 on 1.45, 12 corners, 12 by 16 inside.
- **A lesson's links and question (loop, 2026-11-20):** a link stands on the paper, a 60 row from the column's edge
  with its 44 tile on its paint's wash (Layers on sky, List checks on lilac). Show the answer is the pill on the sand
  wash. The answer's keys print the musician's sharp (F♯, never "F#").
- **A lesson's question answered shows itself (loop, 2026-11-16):** choosing the state scrolls the question into view,
  and once the answer is right, Show the answer goes, leaving Correct and Again.
- **A lesson's sections follow the page (loop, 2026-11-16):** the contents scroll the lesson to the section, the count
  and the contents' mark follow the scroll; the section in view stands on sand in semibold, its number on white, as
  Legal's On this page marks its own.
- **Learned leaves the bar; Next lesson in reach (owner, 2026-11-17: "i dont like this learned chip … in the header
  and i dont like that i need to scroll to the end to go to the next lesson"):** the foot's glass bar holds Section n
  of 2 with its name (it opens the contents) and the honey Next lesson; going on marks the lesson learned, Undo in its
  toast. No Previous and Next at the lesson's end: the head's After: link is the way back.
- **No side column that runs out on a laptop (owner, 2026-11-17: "these empty spaces on the left under the sections
  should not be and also the same for the courses and lessons. you should flag this with the line tool"):** a lesson's
  contents and Next lesson are the foot's glass bar on a laptop as on a phone (the contents open over it). A course's
  head is a band across the top (cover, name, goal, progress, Continue), its guided songs in a row of three. Legal's
  contents are a band of links at the top, the text in two columns; New pattern has the name and how it plays across
  the top, the two hands side by side, Cancel and Save at the name's foot, level with the preview's. The lines fail a
  bare band of 160 or more under a column whose neighbour goes on.
- **The Lesson boards read the real lesson (loop, 2026-11-20):** they draw `major-scales.ts` block for block, never an
  invented lesson: five sections, each scale (C, G, F) named on its own keys, the degrees' line of notes and the
  fingering's grand staff in Bravura's heads, a Note, the D major question (seven notes in any octave), its two links
  on their tiles. The foot's "Section n of 5" counts them.
- **Lessons:** several staves show as one score. A takeaway per section, progress and prerequisites, SATB on voicings.
  More content: rootless voicings, locked hands, modulation, slash chords, cadences.
- **The lesson's icon is Lucide's book (2026-11-17):** Lucide's `book` wherever a lesson appears (Continue, the lesson
  rows, Your lessons, Search); Settings' User guide wears `circle-help`: one icon, one meaning.

### Editing and publishing

- **Real editors:** "an endless editor like a simple text editor but with all of our features like the obsidian app
  does", no edit-and-preview split. The toolbar floats, distinct from the bar.
- **Open:** "maybe the page enters the edit mode and not a new page … look the same like it looks in preview".
- **Manage as a library:** group, drag, add; "not just text reorder and no ui".
- **Edit becomes Done in its place; Publish is one tap (owner, 2026-11-17: "i dont like this publish button and why it
  opens a third … drawer"; "why do we need this en ru switch. refactor this. and this menu and publish"; "the lessons
  still have this old publish layout, and the edit should morf into the done and not into the publish, and also fix
  all the other lessons and couses pages"):** entering Edit keeps the bar (Back, the title or none, the gear); Edit's
  glass word becomes Done where it stood, and Publish, a glass word, not honey, stands just before it (the kit's
  `EDITR`, Apple HIG, Edit buttons). A tap publishes, Undo in the toast, and the word reads Published until the next
  change. No ··· in Edit's bar (Versions and Discard changes live in the lesson's and the course's Settings), no status
  line under the bar, no Publish page and no sheet over a sheet. The same on a lesson, a course, a level and Courses,
  phone and laptop. A level's name is its page's serif heading under the bar, as a lesson's and a course's, so Publish
  and Done never cut it. Every menu opened from a control on the left opens along that control's left edge
  (`ANCHOR`).
- **No language control on a lesson (owner, 2026-11-17: "i don't like this language thing, do we need this?"):** the
  editor writes in the app's language (Settings › Language, its one home); with the app in Русский the same page edits
  the Russian text. No "Written in" property, menu or Settings row.
- **No "Lessons read as" (owner, 2026-11-17: "the one section or one page settings don't make sense. remove"):** not in
  a lesson's Settings, its ···, or your own lesson's Settings.
- **Every Insert kind is drawn (loop, 2026-11-17):** Insert is a list, each kind its glyph and name in its group
  (Notion's / menu); a tap adds the block where the learner is and scrolls to it: Text, Steps, Note, Rule, Chords
  (tiles), One chord on every root (12 roots and the keys), Scale, Interval and Voicings (the keys), Notes (a staff),
  Pattern (a roll), Progression (numerals over chords), Versions (chips and Add), Question, Link (a lesson's row),
  Picture (Add a picture).
- **The editor's credit line reaches 44 (loop):** "Music: Traditional" under the title opens Title and credits from a
  44-tall reach grown into the room under it, never over the title's.

### Your lessons and courses

- **Your lessons and courses, a library page (owner, 2026-11-13: "organizing my lessons and cources … the new lessons
  or new courses actions … their settings"):** the learner's own get a library page (search, kinds, sort, courses
  folding to their lessons, ⋯ per row, +), and Settings whose rows say their value and open in place.
- **One piano; New a choice of two; popovers carry facts (owner, 2026-11-13: "this piano doesn't look like the piano …
  from the piano player or chords play"):** one piano, the app's keys, on every board; New a choice of two (the dial on
  a phone's +, a menu elsewhere), each its own short sheet; popovers carry facts (a legend's swatches, shelves with
  counts), never a line under a control.
- **Your lessons on a laptop is the libraries' table (owner, 2026-11-15: "the empty space should be properly used"):**
  the list runs the pane's width as Songs and Accompaniment do, a heading row (Name · Length · Progress) over plain
  rows on the page, each row's subline split into those columns. No Kind column: the tile and the All · Lessons ·
  Courses chips already say it. A course's lessons indent under its tile; loose lessons sit on the course tiles' edge.
  In Select the Name heading moves with the names, and the selection bar centres on the table.
- **Your lessons' search in the laptop bar (loop, 2026-11-16):** the search and its sort stand in the bar, as the
  Practice libraries carry theirs, and Sort opens under them.
- **Your lessons' sort and Learn's mark (loop, 2026-11-20):** the sort is `SortMenu`'s field face, the word in ink by a
  chevron, never a boxed ⇅ behind a divider; its table head reads on its own line height. Learn is marked in the
  sidebar on Your lessons and a level's page, as on Courses and a lesson.
- **Your lessons and courses get Select (loop, 2026-11-17):** every list of the learner's things has Select. Select in
  the bar (Cancel while on, the title "n selected"), a checkbox leading every row in one column (a course's lessons
  keep their indent after the box), the row's ··· and the + gone meanwhile, the floating glass bar with Duplicate and
  Delete (Duplicate all and Delete all when nothing is picked) centred on the list's column on a laptop; Delete happens
  at once, "8 lessons and 2 courses deleted" with Undo; a list emptied by Delete all shows the first-run empty state,
  never "No results for “”" (Apple Photos' Select).
- **Your lessons' first run in the boards' pills (loop, 2026-11-15):** New lesson the honey pill, New course the quiet
  one, 44 tall and bold.
- **Your lessons' column as its board (port, 2026-11-19):** 8 under the bar on a phone and 16 on a laptop, so the empty
  state stands where the board's does.
- **Made by you's rows one height (2026-11-18; similarity):** on a phone a course's row and a lesson's are 60 at least
  with the same 6 padding, so every row is 72.

### Settings of a lesson and a course

- **Your own lesson's and course's Settings (loop, 2026-11-17; port, 2026-11-19):** both sizes read in the phone's
  order in one column, Reset progress then Delete last and apart, 24 under Progress (rare and dangerous last). A
  heading sits 8 over its group and the groups stand 24 apart, as the song's Settings. Every list row is 48 tall at
  least, 6 above and below, as the kit's GROUP (`ROW_CLASS`); the head's name and line on their own line heights, its
  line saying what it holds ("Your lesson · 2 sections", "Your course · 4 lessons"); the group is "Your progress"; In
  courses opens with its chevron and wears no tile; a course's Cover is its colour alone, five squares wearing the
  folder (52, 13 corners, 12 apart), the same on the New course sheet, no picture choice. The four lesson and course
  Settings pages share one shape: the 56 bar, the centred 1180 column, 8 under it (24 on a laptop).
- **A lesson's and a course's Settings (owner, 2026-11-13: "refactor also their lessons pages and controls and features
  and the editing … and their settings"):** Settings titled in the bar, Reset progress with Undo, Delete asking, no
  line under a row; a course's lessons are a level's line.

### Elsewhere

- **Profile on a laptop (loop, 2026-11-15):** two equal columns from the title's edge, 32 apart, filling the page;
  never a centred block that leaves the title alone at its left.
- **Profile's tiles hold any time (loop, 2026-11-14):** the units at the label's 13 under figures of 22, and from ten
  hours the time in hours alone ("12 h"), so "9 ч 45 мин" fits a 393 phone's third.
- **A scale's name as a musician writes it (loop, 2026-11-15):** the title's picker shows the name as it follows its
  tonic, "G major", "D Dorian" (`scaleName`), its menu keeping the list's names; a long name (half-whole diminished)
  wraps inside the screen instead of being cut.
- **Legal is one document a page (owner, 2026-11-17: "the tabs in the legal are also bad"):** no Privacy Policy | Terms
  of Service tabs (Settings has a row for each document). The page carries its document's name in the bar, its date,
  its contents (on a laptop a band of links, the text in two columns), and the other document as one link row at its
  end.
- **No old canvas to mislead (owner, 2026-11-17: "what happened to the chords page … where did you take it? fix,
  remove all the old canvas that can mislead you"):** a canvas no board uses is deleted; every helper is exec'd in its
  own namespace, never imported as a module that runs an old generator again; `checks/regress.py` prints any board
  that shrank or changed its title after a rebuild, and nothing it prints is published.

## Practice

### Where practice lives

- **Practice lives on its topic's page; results after a run; history in Profile (owner, canvas 160, 2026-11-11:
  "remove the quiz page completely", "i dont want this from c to am, i dont understand what this is", "I like shuffle
  better than random order", "i want this history but not in the practices page"):** a page studies a thing and
  practises it in the Player; a run ends in a full-screen results page, your best beside it; every run is kept in
  Profile › Practice history. No Chord trainer. Exercises is a group (Finger technique, Jazz vocabulary), never a page
  called Exercises under a heading that does not fit it. Never a separate trainer or quiz beside the topic's page.
- **No Quiz page (owner, 2026-11-13: "no quiz page"):** the Quiz page, My gaps and every list of trainers are gone
  (Practice, Search, Intervals' Train your ear, Progressions' Test yourself); a trainer opens only from the lesson that
  practises it, at `/practice/trainer/$trainerId`, Back to Practice. Never a Quiz or trainer list beside a topic's page.
- **Clean: nothing the owner did not ask for (owner, 2026-11-26: "remove all the thigns that i didnt asked for, make
  more clean interface"):** each board keeps what a ruling asked for and what the page cannot work without; a feature
  drawn on our own initiative, or a second home for what another page does, goes. On Chords the run of chords (the
  staff's +, its empty bar, the name over the staff) is the Chord player's job. This withdraws what the R42 entries of
  canvases 109 to 114 say of several chords on the staff (the Next chord suggestions, the name over each chord's notes,
  a chosen chord among others, fingers on every chord); their general rules stand. The Key drawer's Chords to transpose
  went on 2026-12-03 (`design/specs/practice-chords.md`, "The Key drawer moves the one chord").

### The overview

- **Practice's places name themselves alone (owner, 2026-11-26: "remove all the thigns that i didnt asked for, make
  more clean interface"):** a Theory row says no line of what its page holds ("Chord types, voicings, inversions")
  under a picture that already shows it, and a Tool carries no description, none of its own settings ("120 BPM · 4/4",
  "A4 = 440 Hz") and no history ("Last: Cmaj7"). The Exercises keep their counts, the size of each collection.
- **Rows show what they hold (loop round 11, the Practice board's `pic`):** each place of Practice wears a small
  picture of its music instead of a glyph: the chord's keys lit, a scale on a staff, a leap, I IV V, a bass under its
  pattern, a Hanon bar, swung eighths, a chord sheet, the Metronome, the Tuner's needle, the finder's lens, the circle.
  One set (`PAGE_PICTURES`), on the rows and the laptop's cards.
- **The Progressions tile reads I IV V (loop round 48, 2026-11-16):** its numerals stand apart, 10.5 bold with wider
  word spacing, wherever the tile is drawn.
- **The overview where its boards set it (loop, 2026-11-20):** a place row's tile stands 12 in (`PROW`). A laptop card is 14 round,
  16 in, its name 12 under the picture, name and line at normal height, the cards 16 apart (`PCARD`). The board's
  counts are the app's (Jazz vocabulary 10: Barry Harris 5, Piano With Jonny 5).
- **The overview's cards across (canvas 126, 2026-11-11; loop, tablet widths, 2026-11-19):** on a laptop the cards run
  three across from 1024 and five from 1280, each card free to shrink so none is cut (`PracticePage`); every subtitle
  whole on a phone.

### The libraries (Progressions, Accompaniment, Finger technique, Jazz vocabulary)

- **One frame for every library on a laptop (loop round 63, v439, 2026-11-17):** no second Places pane beside the
  sidebar; the phone's place chips sit under the title on Back's edge, one column from the sidebar, the table under
  them (balance; Jakob: one frame for every library).
- **The search 8 under the large bar, as Songs' (loop, 2026-11-20):** the search stands 8 under the large title's bar
  (126) with the place chips 12 under it, on the boards (`lib.py`) and in the app. The small bar's pages (All songs)
  keep their 4.
- **The libraries as their boards, and the boards' data the app's (loop, 2026-11-19; owner, 2026-11-16: a folded
  list's Show all is a quiet link under the card):** the boards read the app's own data at build (Progressions' 57 from
  `library.ts` in their nine styles, the Key filter's counts from them). Show all n is the kit's quiet link (`ShowAll`,
  15/600 in the link's ink with its ›), 8 under the card, in the Practice libraries and Songs alike; each shelf folds
  at five. On a phone a shelf's head is 44 with its words 6 under the section's top and the card 8 under it, shelves
  16 apart, a row's name 16/600 at 1.25; cards 14 round (`DESIGN.md`). On a laptop the table's rows stack flush, 56
  with the hairline inside, the columns at the board's shares (`shares`: Name 2 · Numerals 3 · Key .6; Accompaniment
  2 · 3.4 · .8; Exercises 2 · 3 · 1), the header's words 13/600 8 over its line. The headings do not sort: the Sort
  and filter sheet is the one way to sort.
- **A library's phone row as the board's (loop, 2026-11-19):** the row pads 12 and keeps 12 between its parts. A
  row's picture mark (1–20, 6°, 251) is ink at 700 on its paint's wash, 13 in the laptop's 40 tile.
- **The laptop table as the board's rows (loop, 2026-11-19):** a row is 56, a 40 picture with a 9 corner 16 from the
  name in 15 semibold, the header in 13 on the name's own edge, each book's fold head 40 tall 8 under the last row,
  the columns at the board's shares (the name 38%, a level 14%, a key 10%). The head is the one `LTITLEBAR` (88, Back
  44 in) on the 56 column, as every laptop board. A place chip reads in ink on sand and the chosen one in paper on
  ink, as the kit's `chipsOf`. The play split's word (Play scale, Play P5, Play chord) is 17 bold, as `PLAYSC`.
- **One heart, Lucide's; a row's line cut at the letter (loop, 2026-11-20):** every board's heart is Lucide's, with
  its round caps. A library row's line is cut at the letter with an ellipsis ("plays the ch…"), at its normal 18, two
  under the name (`ROW_LIBRARY_FACE`), never clamped at a word.
- **A library row's acts, one box on a laptop (loop, 2026-11-19):** a row's ··· holds Rename…, Move to… (a shelf)
  and Hide (with Undo) beside Favourite, acts with no other home; in Edit the grip takes the ♡'s place and the ···'s
  room is kept, the shelf's grip over the rows'. Both carry the acts in one 92 box at the row's end, the header
  keeping the same room, so every row's columns stand under the header's (`LibraryTable`'s `widths`: the cells share
  the width less 208). The place is named as its chip everywhere: Add to Favourites, Remove from Favourites, added to
  Favourites.
- **Edit arranges in place, as the boards (loop, 2026-11-19):** every shelf and row stays where it reads, a row's heart
  giving way to its grip, a shelf's ··· (Rename, Hide or Show) and grip at its head's end, over the rows' grips, a
  hidden shelf marked · Hidden, the search and place chips inert at half. On a laptop it is the same table: the shelf a
  head row, each row an item row with its grip in the heart's column (`FoldHeadRow`, `ItemRow`, `TableFrame`, used by
  `ArrangeList`). Never a second list for Edit, or a row that moves on entering it.
- **A folded section stays folded (loop, the Practice review, 2026-11-20):** a shelf's fold is kept in Settings as
  every other Practice page's (`useFold`), one place per library and section (`library:<kind>:<section>`,
  `libraryFoldId`), shared by the phone's runs, the laptop's table and Edit, so a shelf folded on one size is folded on
  the other.
- **Every head and tile on the column (the lines sweep, 2026-11-18; loop round 67):** the library's fold heads stand on
  the column, their hit area pulled back by a matching margin; on a laptop a folder head starts on its rows'
  hairlines' edge, the tiles inset 12 in their rows and the names on the header's column (`lib.py` `library`). The
  progression tiles span their column with an 8 gap; Scales' On the circle of fifths link stands flush, its card's
  rules drawn as a 1px gap; the chords grid has no pad; the Metronome's figure is 1.75 its size wide and its row spans
  the column. Every section head (h3, h4) over a card stands flush, not 4 in (spacing scale; one edge).
- **Sort and filter, one sheet in every library (loop rounds 22, 24 and 60, 2026-11-15 and 16; loop, 2026-11-20):** Show
  n alone closes it (no Done in its head), and names what it keeps: "Show 54 progressions" (exercises, patterns), as
  Songs' "Show 93 songs", never "Show: 54", its two buttons wrapping where the words need the room. The sorts are As
  arranged and Name; Recently used is a place chip, not a sort. Every Level filter and laptop table names the stage in
  words (Beginner … Professional); every phone row carries "Level n" at its right, as Learn numbers the levels, the
  line under the name what it plays alone. Every filter choice carries its count, at 60% after the name.
- **Progressions filter by key (loop, the Practice review, 2026-11-20):** Sort and filter holds Key (Major key 45 ·
  Minor key 25, each with its count), in the URL (`mode`), with its chip and in Clear filters; under Minor key a
  progression written in both keys shows its minor line and says Minor.
- **The Progressions library's bar has no gear (loop round 24, 2026-11-15; owner, IMG_6045–6056: "remove all things …
  that the artifact doesnt have"):** a progression's settings (names, voicing, inversion) stay on its own page's gear,
  one gear for them.
- **Every table column has a heading (the lines' sweep, 2026-11-17):** the exercise tables' third column is headed
  "Focus"; Progressions' third column is Key (Major, Minor, the Key filter's word), phone and laptop. `lines.mjs` reads
  a table's rows down their columns under a header row.
- **A shelf's row says what it is for (loop, 2026-11-19):** the row's line is the board's few words ("Finger
  independence", "Eight notes to the octave", `focus` on an exercise, en and ru); the "trains" sentence is kept for
  the exercise's page.
- **The exercise books as two shelves (loop, 2026-11-19; canvas round 58's FingerTechnique and JazzVocabulary):**
  Practice lists Finger technique (a Hanon bar on sage) and Jazz vocabulary (6° on lilac), each its own page titled by
  the shelf (`/practice/exercises?book=jazz`), its sources folded (The Virtuoso Pianist, Five-finger position; Barry
  Harris, Piano With Jonny), each row leading with its mark on its source's paint (1–20, 1–5, 6°, D2, 251, 12). An
  exercise's page names its source then its shelf ("The Virtuoso Pianist · Finger technique"), and Back goes to its
  shelf.
- **The exercise shelves hold the app's exercises; + makes a folder (loop, 2026-11-19):** the boards read
  `data/exercises.json` (`app_data.mjs`: Barry Harris 5, Piano With Jonny 5, The Virtuoso Pianist and Five-finger
  position 1 each). No Mine and no New exercise (loop round 54's ruling is withdrawn): a learner's own study is a song,
  in Songs, and the + on these shelves makes a folder alone, acting at once (`NEWFAB` for one thing to make, never a
  menu of one item). The large bar with Back ends its last act 28 from a laptop's edge, as every sub-page bar
  (`ScreenHeader`'s `lg:pe-7`).
- **Accompaniment holds the app's patterns, each its roll (loop round 44, 2026-11-16; loop, 2026-11-19):** the board
  reads the app's 48 from `data/accompaniment.json` (Called to Play 17, Called to Play 2 3, Bobrova 8, Gorshkov 6,
  Rhythm styles 14), the Level filter counted from them. A row's picture is its pattern as a small roll, the left hand
  low in lilac ink and the right hand high in ink, timed as its line says (`PatternTile`), never a font's note glyph.
  A row's level sets its figures tabular (`LevelMark`); a drawn picture shrinks to the laptop table's 40 with its 9
  corner (`LibraryTile small`).

### Chords

- **Chosen is filled, not chosen is white (owner, R42 canvas 153: "when It is white its means not selected and when
  selected it should change color"; 2026-11-13: "yes" to the ink fill):** every chosen chip, tile, row check or octave
  cell wears the chosen fill in ink (`INK` #332921 by Day, Night unchanged) with an umber tick (`DESIGN.md`, the
  Neutral Choice Rule); an unchosen one is plain white. Honey stays the screen's one main action. Never mark the
  unchosen with a word ("Stays") or a fainter look.
- **Fingers are a label the learner can pick; a checkbox list says what ticking means (owner, R42 canvas 151: "I want
  to have a fingerings option in the piano labels"; "keep all, transpose all is not clear"):** finger numbers on the
  keys are allowed when chosen in Labels, never by default. A list of checkboxes says what ticking means in its
  heading, counts "n of m" and offers Select all / Clear all; never a verb pair that reads as two actions.
- **A drill names the chords it plays (owner, R42 canvas 150: "practice it chromatically or diatonically. how can I do
  this"):** a row with "or" in it hides a choice; each way of moving a chord through the keys is its own row, showing
  its first chords. Diatonic means the key's own chords, from the key the chord belongs to.
- **Chords checked against the owner's books (owner, R42 canvas 149: "read this whether our chords are correct", "fix
  all"):** a chord's notes are checked against Chord Theory for Piano and Piano Chords Practice before it is drawn;
  ♯11 chords sit with the alterations; a chord is drawn as played, the app's table keeps it stacked in full. The theory
  book's interval table counts semitones from 1 (a minor 3rd as 4); never copy its numbers.
- **A chord list reads like the chord finder (owner, R42 canvas 148: "make better the sheets consistent with the
  chords finder so that first the chord names and then the their full name. and make also the chords in the chord
  finder filterable"):** everywhere a chord is chosen from a list, the symbol comes first, then the full name, then the
  mark; a long chord list has the group chips on top. Never a name before its symbol.
- **One way to choose on a page (owner, R42 canvas 145: "we also dont have consistency in the page. different controls
  for selecting"):** every list of options on a screen is the same row (checkbox for several, radio for one, name,
  example) with the same group heading; the result of the choices is shown where the learner looks first.
- **No invented presets (owner, R42 canvas 144: "what is the meaning of easy roots or white keys or all roots. I dont
  like this"):** a list the learner can tick needs only Select all; named shortcuts that need explaining go.
- **A bar carries only what works on its page (owner, R42 canvas 142: "what Is the meaning on the piano settings in the
  header in this page"):** a header copied from a sibling page keeps nothing that does nothing here; a page that shows
  no keys has no piano button.
- **A multiple choice looks like one (owner, R42 canvas 140: "what is this chose chords… what is with this show
  another… in a key is also not very understandable"):** several things picked from a list are checkboxes with
  "Select all" and "n selected", never coloured tiles; no button that only demonstrates (Show another); no filter that
  needs a second choice to mean anything (In a key).
- **Choosing chords is choosing chords (owner, R42 canvas 139: "make proper chords choosing… select all the chords and
  also filter them by type like these scrollable chips on top of the drawer"):** a set of chords is picked from one
  list of every chord, filtered by chips, with Choose all per type, never through modes ("From a key or Chord types")
  or a Triads/Sevenths switch. An inversion is named by the note at the bottom and shown.
- **An accidental belongs to one letter; a move is spelled the way it goes (owner, R42 canvas 115: "the selects flat or
  sharp or natural only change the current key and not all of them"; "why when transposing from c i go to d flat and
  not to c sharp, fix this and all such issues"):** up in sharps, down in flats, unless that key does not exist;
  chords spelled from the new key's scale, never a double accidental where an enharmonic root avoids it. Walk all
  twelve keys both ways in the runtime before saying spelling works.
- **What is printed for one chord is printed for all (owner, R42 canvas 114: "why the fingers are only on the selected
  chord, it should be on all"):** selection colours a chord; it never decides what the staff prints.
- **The default is quiet, the exception marked (owner, R42 canvas 113: "the chord name and the chord alignment is still
  not correct. and the empty state is looking weird. and i dont like now that other chords are not colored"; the Key
  drawer "can be more intuitive and simple"):** a symbol is centred on its notehead, not its hit area; an empty state
  keeps its room and offers one way on; in a multi-select where all are on by default, mark the one turned off. Test
  taps on iOS Safari's terms: no text selection or grey tap box, and nothing in a scroller paints over a sheet.
- **A chosen chord looks chosen, not pressed (owner, R42 canvas 112: "clicking on the chord, feels more like clicking on
  a button that on a chord and look how our real app does this"; "d remains d and not d flat f for example must remain
  f and not f flat"; "this is a transpose for the key ... we need to find a way to take the chords as well"):** on a
  staff, what is chosen is coloured in the ring as the app's score does, never a filled bar; the clef opens Key where
  it prints. Never a label over the clef, words explaining a signature, or a switch for showing the key.
- **A chord's name changes it, the rest plays it; one picker for every key and root (owner, R42 canvas 111: "when I
  click on the chord name ... I will get this next chord drawer to change the chord but clicking anywhere else would
  just work as now"; "it uses different controls with different features"; "I dont like how the staff jumps"; "the e
  should remain e and not e sharp disabled"; "the keys should change chromatically like on the keyboard"; canvas 106:
  "there is not possibility to switch between like the c sharp or d flat"; "it just lists all of this keys without
  good structure"):** one picker for every root and key; one Key drawer (− / + half steps, letters and ♭ ♮ ♯); Remove
  in the drawer that changes the chord. Never a second layout for one chord, a disabled letter, a staff that scrolls
  on a tap or shrinks as chords are added, − / + round the circle of fifths, or a list of tiles that repeats the chord
  ("move cmaj7 to cmaj7").
- **An action sits beside what it acts on (owner, R42 canvas 110: "make more clear how this buttons ... relate to the
  chords"; "I dont like how we need to switch these d flat of C sharp in written as row"; "+ or − buttons also in the
  key signature"):** never an enharmonic switch row, "First chord on", or a wrapped list of chord symbols.
- **The musician's word; nothing cut (owner, R42 canvas 109: "diatonically is more clear than in the key"; "the staff
  is clipped ... make sure this doenst happen"):** never a plain paraphrase of a musician's term, a second chord
  picker, a chord symbol in capitals, text or a drawing cut by its box, or text showing through behind a floating bar.
- **Nothing moves under the finger; the whole chord is the target (owner, R42 canvas 108: "I dont like such controls or
  options that change the ui so radically"; "only this pill is clickable and not the whole chord"):** a row that comes
  and goes keeps its place; no "Back to …" links. Never pills or chips for chords on a staff, a control that appears
  and pushes the layout, or a disabled section hidden rather than dimmed.
- **A chord's root is a letter and ♭ ♮ ♯; a keyboard only for moving to a key (owner, R42 canvas 107: "it is
  interesting for transpose but not for picking a chords"; "I dont like the split note between the C sharp and d
  flat"; the key signature "like the transpose"):** the key signature is a ♭/♯ stepper. Never a black key split into
  two names.
- **Both hands follow pianochord.org's recipe (owner, R42 canvas 104, four of its pages sent without words):** the left
  hand plays root and 5th from C2 to B2; the right hand the 3rd and 7th in close position, starting on the note that
  moves least between chords; the bass of a slash chord in the left hand.
- **A chord in two hands is split, never doubled (owner, R42 canvas 103: "the two hands still dont work like it should
  like the cm11 chords are not correct"):** one hand stays inside a ninth (5th, then 9th left out; pianochord.org's
  Cm11 is C E♭ F B♭). Voicings are grouped by source (Music theory, Jazz piano, Gorshkov's course); the Voicing button
  names the chosen one ("Close position", never "Close"); Transpose is the key over the clef, with no buttons above
  the staff.
- **A chord in the left hand (loop round 22, the Chords board's Hands menu):** Hands offers Both hands, Right hand and
  Left hand; the left hand holds the close chord an octave under the right's, on the bass staff, with its own
  fingering and the 3D left hand. Kept in the URL (`hands=lh`) as the others.
- **The practise rows show their music (loop, canvas 193):** Inversions shows the rotations (C E G B · E G B C · …)
  and Arpeggio its notes (C E G B C …); never words ("Root position, 1st, 2nd", "Two octaves") where the music fits.
- **The laptop Practise list in one column; the name on the left edge (loop, 2026-11-19):** "Practise … in the
  Player" is one column, each row with its chevron, as Scales, Intervals and a progression. The chord's name stands on
  the column's left edge, its pickers 8 apart, as Scales' name (`ChordName.tsx`).
- **The laptop column 24 apart, opening on Cmaj7 (loop, 2026-11-20):** on a laptop the name stands 24 under the stage
  and the staff's card and Practise rows 24 apart (the phone keeps 16). Both sizes open on Cmaj7. Chords' staff lines,
  barlines and ledgers are 1.3, 1.4 and 1.4 in its 10-unit space (0.13 of a space), as Scales' and Intervals'.
- **The card on the board's column (loop, 2026-11-19):** the explorer's laptop column is `max-w-[55rem]` (the board's
  880 less its padding).
- **The staff on the board's geometry (loop, 2026-11-19):** a chord's bar stands 86 units after the clef's 54, the
  lines 14 in from the card's sides, 1.5 a unit on a phone and 1.75 on a laptop, the chord centred in its slot from
  the clef's room, Verovio's extra room under the staff given back (the card 204 on a phone). No reserve kept for note
  names the staff does not print.
- **The engine's filled whole head; a lone staff has no opening line (loop, 2026-11-20):** a chord's tones are
  Bravura's filled whole head (E0FA, 1.69 spaces) in the tone's paint, outlined in ink (40 units) and in sky when chosen
  (55), on the board as `wholeFilled` (1.6 and 2.2 in its 10-unit space). A treble staff alone starts bare; the engine
  prints an opening line only to join two staves.
- **The staff's ring and the hands, as the board (loop, 2026-11-20):** the chord drawn as a block has its heads (and
  accidentals) ringed in sky; the outline and the ring sit on the head's edge at 0.16 and 0.22 of a space, never
  under the head as hairlines. The board's 3D hands are the app's stage, clay; its Angle is the stage's own `angle`.

### Scales and keys

- **Scales and keys in the Chords page's shape (loop, 2026-11-14):** one piano, one bar, one picker shape across
  Practice: keys edge to edge at the top, the name as its pickers (tonic ⌄, scale ⌄), the run with its fingers,
  Practise in the Player rows, one floating bar Tempo · Play scale ⌄ · Hands. Never Formula chips, a Structure line or
  a Fingers · Degrees · Steps switch beside the staff. The Scale · Chords · Key tabs are gone ("One page, no tabs",
  `design/specs/practice-scales.md`).
- **Scales as its boards (loop round 24, 2026-11-15; loop, 2026-11-19):** the page opens with both hands, each on its
  staff with its fingering line under the run (Right hand, Left hand), and the exercises' heading names the scale,
  "Practise G major in the Player". The staff prints the scale up one octave, spanning the card at 7 units a space of
  a 360-unit view in the view's 168/360 height (6.7 a space on a phone, 12.4 at the laptop's 640), the direction and
  octaves what plays (`ScaleSheet`, `fill`); the laptop's card is the column's 880. The practise rows are the app's six
  exercises, each with the music it opens on (Scale, In 3rds, In 6ths, In groups, Contrary motion, Daily scale
  routine). The keys start on the staff's tonic. The key slice's corner signature is 500 at normal line height; its On
  the circle of fifths link takes 20 in the flow, the 44 reach kept.
- **A scale's keys carry their names alone (loop, the Scales board):** the tonic rose, the rest sand, each key its
  note's name (G A B C D E F♯); no degree numerals and no fingers on the keys, which the staff carries. One
  `scaleShown`, so Scales and keys, a key's view and the examples change together.
- **A key's tonic rose, its notes honey sand (loop round 17, 2026-11-15; loop, 2026-11-20):** the tonic is painted as a
  chord's root and the other notes honey sand (#F3D9A8), on Scales, an exercise's first position and a lesson's
  examples; `--key-tonic` and `--key-scale` follow (`--key-scale` the honey 70% into the ivory), full paint when
  sounding. Never yellow and sky.
- **Every major key shows its own fingering (loop round 47, 2026-11-16):** each major key carries its standard
  fingering over the staff and in its Right hand and Left hand lines, the thumb on the white keys (F 1234 1234; B LH
  4321 4321; F♯ RH 234 123 12, LH 4321 321 4; D♭ 23 1234 12; A♭ 34 123 123; E♭ 3 1234 123; B♭ 4 123 1234; the flat
  keys' LH 3214 3213). The modes keep C's on a white tonic.
- **Scales and keys draws its states (2026-11-15):** Playing, F♯ major with six sharps and a minor pentatonic; every
  page with a Play shows Playing in its States box. A long scale's name takes its own line under the tonic, never cut.
  "No standard fingering for this scale" is said only of the scales that have none (pentatonics, blues).
- **Scales' Hands is its picture (loop round 39, 2026-11-15):** the round Hands piece is its picture alone (the two
  hands or one), its name spoken and in its tip, no word under it, as the board's `HANDSSC`; `FloatingPiece`'s word is
  optional for this.
- **Scale settings is the gear's sheet, in place (loop, canvas 196):** the view's choices leave the page for one sheet:
  Fingering (As the scale · From the thumb), Start on, Compare with, Rhythm (in the board's order); the Chords view's
  size, inversion and what the keys play; then On the staff › (Off, or the layers on) to its one home in Settings. No
  Count-in: Play scale is a listen. The practise rows follow the staff.
- **The chord cards show the boards' mini keys (loop, 2026-11-19):** each chord of the key is the kit's MINIKEYS (F3 to
  E5, 104 × 46, a 6 corner, the ivory and ebony faces under the felt, the chord's keys in a brick wash, honey while it
  sounds), one `MiniKeys` in the kit (`shared/ui/MiniKeys.tsx`, `--key-chord`); the Player's Diagrams view keeps its
  `KeyDiagram`.
- **The run engraved where the engine engraves it (loop, 2026-11-20):** the run is its 8ths in 4/4 as played
  (`scaleRun`, `ScaleSheet`): a brace before the system's line, 4/4 after the key signature, each half bar's four notes
  beamed, stems up under the middle line and down over it, a beam sloped at most a space. The board has the engine's
  geometry: the bass staff six spaces under, the lines ending at the system's barline, the run spread as Verovio
  justifies it, Bravura's black heads, a group's shortest stem 2.9 spaces where its note nearest the beam is past the
  middle line and 3.4 where not, each finger just over its beam or over the top line where the beam lies in the staff
  (under for the bass), the app's room of 168/360 of the width around it. The left hand is an octave under the right
  (G3 to G4, stems down, beamed under, the fingers under the beams). Key signatures, accidentals and the time are
  Bravura's own glyphs (`bravura_glyphs.py`, SIL OFL) scaled to the space.
- **The staff card as deep under the music as over it (loop, the lines sweep, 2026-11-27):** the grand staff's view
  ends at the lowest finger (`scales.py`), 33 over and 33 under.
- **A scale wears stairs (loop round 19, canvas 182's `SCALESI`, 2026-11-15):** Scales and keys is one staircase icon
  everywhere (its tile, a level's scale step, the Circle's Scales piece), never a bar chart.

### Intervals

- **Intervals in the Chords page's shape (loop, 2026-11-14):** the keys edge to edge at the top, the name with its ⓘ,
  its notes on the staff with Sounds like, the tiles (the chosen one in ink), one floating bar From · Play P5 ⌄
  (Ascending, Descending, Harmonic) · Play all, Interval settings behind the gear. Never a keyboard pinned at the foot
  or honey on a chosen tile. Spec `design/specs/practice-intervals.md`.
- **The intervals in the musician's two groups (loop, the lines' Hick note, 2026-11-19; port, 2026-11-19):** the tiles
  stand in Simple (P1 to P8, 14) and Compound (m9 to P15, 13), each under its 13px caption, 8 over its tiles and 16
  between the groups, as theory books divide them; still one choice, no tabs. Compound is m9 to P15 (m10, M10, d12,
  P12, m14, M14 and the double octave in the kernel's `INTERVALS`, A9 left to the chord symbols), each named in en and
  ru (Perfect twelfth, Double octave); its Sounds like says "A major third, an octave wider" ("The same note, two
  octaves apart" for P15). A compound interval widens the phone's keys to two octaves and gives the staff room for
  the ledger lines. `degreeLabel` counts an octave for each 12 semitones (P15 writes as 15). The kit's `CAPS` takes
  `inset=0` for a caption over tiles that start on the column.
- **A4 and d5 are two tiles (loop, 2026-11-15, canvas 197):** each named in words (Augmented fourth, Diminished
  fifth); the upper note is spelled from the interval's letter step, so d5 from C is G♭ on the keys, the staff and "C
  up to G♭", A4 is F♯; the full name stays "Perfect fifth". The staff draws its accidental as a path. The chosen tile's
  semitones keep their contrast by Night.
- **Intervals' keys named by their notes (loop, 2026-11-15):** the two keys are named by their notes (C, G) in the
  root's rose and the 5th's sage, as `intervals.py` paints them.
- **The interval leads Intervals; its staff spans the column (2026-11-18; loop, 2026-11-19 and 20):** the staff is
  framed to the staff and the two notes at reading size, on the paper with Sounds like under it (laws, "The page's
  subject is its largest thing"). It is engraved to the column's width, to 560 (`STAFF61`, `IntervalHero`, `fill`), its
  notes where Verovio spaces them (63 and 163 of 238), engraved whole notes, ledger lines 15.4 wide; its top line
  stands 48/238 of the width down, so it holds still whichever interval it shows.
- **An interval's ⓘ as its board's INFO61 (loop round 24, 2026-11-15):** a 20px glyph in a 44px reach, 12 clear of the
  name.
- **Interval settings hold Play all and Speed alone (loop round 60, 2026-11-16):** no link to the piano's settings,
  which the bar's piano button already opens.
- **Play all says it is playing (loop round 46, 2026-11-16):** while it plays the button is a stop square over "Stop",
  as the transport's Play turns to Stop.

### A progression's page

- **A progression's page in the Chords page's shape (loop, 2026-11-14):** the keys at the top, the name with its ♡ and
  Key, the role tiles and the staff, Practise rows through the keys, Passing chords, Songs; the floating bar Loop ·
  Play ⌄ (chord size, approach chords). Never Chord size or Approach chords as fields, or the keys docked at the foot.
  Spec `design/specs/practice-progressions.md`.
- **A progression is practised one way (loop, 2026-11-19; the board's ruling of loop round 58):** no floating
  Practise; Play keeps the bar's centre with the third place left empty (BAR62), and the Practise rows open with "In C
  major · C G Am F, round and round" under the heading "Practise in the Player" (en and ru).
- **A progression's page opens on a chord, its keys in the chord-tone paints (loop, 2026-11-15; loop round 63, v438,
  2026-11-17):** one chord of the row is chosen, the first until another is tapped; its tile keeps the ink ring while
  nothing sounds and its keys show, so the keys are never blank on arrival. The keys keep the chord-tone paints (root
  rose, 3rd sky, 5th sage, the bass its root; `DESIGN.md`, chord tones only on the keys), never the function's colour,
  which stays on the tiles and the legend (one colour, one meaning). A lesson's rows and Passing chords' cards choose
  nothing.
- **The page as its board (loop, 2026-11-19):** six Practise rows, each with the chords it plays first: In C major,
  Chromatically rising and falling, In whole steps rising, Circle of fifths falling, In minor thirds (`PAGE_WALKS`); the
  Player's setup keeps every walk. The circle's walks are named "Circle of fifths, falling" and "…, rising", the row's
  line showing the chords. The staff is the grand staff, the left hand's root a whole note on the bass staff (C3 to
  B3). A built-in progression offers Make your own from it (under Passing chords), never Edit: a learner edits a copy.
- **The staff at the board's size, engraved as the app plays (loop, 2026-11-20):** the staff spans the column at 7
  units a space of a 246-unit view (10.45 a space on a phone, 560 wide and centred on a laptop), bare of symbols,
  numbers and bands (`RowStaff spans`, `TappableStaff bands`), a later line without its time again, 16 under the legend
  (20 on a laptop); a lesson's rows keep their symbols and fit. The board engraves the voice-led voicing (C3 | C4 E4
  G4; G3 B3 | D4 G4; A2 A3 | C4 E4; F3 A3 | C4 F4, moved with the key), the brace, both clefs, Bravura's 4/4, the staves
  six spaces apart; it opens on I and names F to C "5th up", as `rootMove` counts.
- **Tiles, moves and legend at the board's spacing (loop round 39, 2026-11-15; loop, 2026-11-19):** the role tiles take
  14 corners, 8 apart, on the column; each root's move stands 8 under its tile at 14, the legend the column's gap under
  it (16 on a phone, 20 on a laptop) at normal line height, 8 from dot to word and 16 between roles (`TILES62`,
  `RoleChips`, `RowRoles`, a lesson's progression row too). On a laptop the keys stand 28 over the name.
- **A progression's Loop starts off (loop round 60, 2026-11-16):** glass at rest and ink once pressed, as a pattern's,
  so Play is the one filled piece of the bar at rest.
- **A progression's numerals read I – IV – V – I, in the row's sans (loop, 2026-11-19):** one `numeralsLine` joins with
  spaced en dashes, set in the row's soft sans everywhere (the song page, the Progressions library, the Chord player's
  library), printed once spaced.
- **One setting, one order and one word (loop, the Practice review, 2026-11-20):** Written as is Chords · Numerals ·
  Nashville (the chord first, as a musician reads a chart; `PROGRESSION_NAMES` the one list), Voicing is Voice-led ·
  Block, on a progression, in the Chord player, on the boards and in the app.
- **Edit progression is a form (loop, 2026-11-19):** Name (the kit's 52 name field), How it sounds (the 48 form
  field), Style as wrapping chips, Lines (ⓘ at the heading's end) as one card of two 48 rows, each key's numerals typed
  at the row's end in the serif, a line that does not read said under the card; sections 24 apart, 8 under the bar on
  a phone, 24 on a laptop, the column on the 56 edge at 704, the bar naming the page (Edit progression, 30 bold). The
  draft's acts stay in the bar (the glass ··· Publishing, the honey Publish, the gear), never a Draft pill or an
  explanation line under it; the draft's ··· is the glass circle on every editor. A form field's words are 16 on a
  laptop too (`FormField`).
- **An editor's form has one label style on one edge (loop round 63, v443, 2026-11-17):** every field of Edit
  progression and a pattern's editor wears the CAPS heading and its words start on the same 16 inset as the rows below
  (similarity; alignment, HIG).
- **An editor that cannot open says why (loop, 2026-11-19):** every editor's gate is one `NotOpen` on the kit's
  `Said`, its reason's picture and line (an editor's pencil, an admin's lock, opening's spinner, offline's struck wifi,
  a failure's alert): Opening…, You’re offline (quiet, with the way back), It couldn’t be opened (Try again), en and
  ru. Edit progression's says "Ask an editor, or use Make your own from it at the foot of the progression’s page." with
  the honey Back to Progressions, the title without a full stop. The gate stands where the boards' column starts, 8
  under the bar on a phone and on its foot on a laptop.

### A pattern's page

- **A pattern's page in the Chords page's shape (loop, 2026-11-14):** the keys at the top, the name with its ♡, its bar
  on the staff, Used in, one floating bar Loop · Play ⌄ (Play over). Never a star or the keys at the foot. Accompaniment's library holds patterns only. Spec `design/specs/practice-accompaniment.md`.
- **A pattern's page as its boards, and the boards true (loop, 2026-11-19):** the board plays what the pattern plays
  (Broken chords' right hand plays the upper notes together and then the lowest: E G, C); its Practise rows are the
  progression's own six (C G Am F in C major and the five walks); its name keeps the book's number (2 · Broken chords)
  and its line says no level the data does not hold. The bar is engraved across the column at 7 units a space of a
  254-unit view (to 560); on a laptop the column stands 24 under the keys.
- **New pattern as its boards (loop, 2026-11-19):** the editor offers the app's 45 right-hand and 27 left-hand figures
  by `RIGHT_FIGURE_GROUPS` and `LEFT_FIGURE_GROUPS`; a new pattern opens unnamed on Whole-note chord over Root, whole
  note, its roll drawing them. The form stands 8 under the bar on a phone, a family's name at normal line height,
  Cancel · Save each half the row in the quiet sand and the honey; on a laptop the form keeps the sub-page's 56 edge,
  stands 24 under the bar, the hands 16 under the band, and the roll's card has its "How it plays" caption over a roll
  drawn in the board's 280 units (`PatternRoll`'s `units`, en and ru).
- **A pattern's Publish is a window over the pattern (loop, the Practice review, 2026-11-20):** no thing's Settings or
  Publish has an address of its own; ··· › Publish… opens it over the pattern as a song's and a progression's do
  (`SettingsWindow`: on a laptop the 720 window centred, on a phone a tall sheet with Done), held in the history entry,
  so Back closes it. Its head says "Your pattern".

### An exercise's page

- **Real exercises, named as the books name them (owner, canvas 156, 2026-11-11: "see a chord and play it doesnt make
  any sense… the names are very bad… real practices that do make sense"):** a trainer's exercises come from the owner's
  books (Piano Chords Practice, 400 Piano Chord Progressions), each named for what is played ("Major seventh chords in
  all inversions", "The I–IV–V–I cadence") and shown engraved; never invented drill names, "Start here", "Find more"
  or options a pianist would not say ("inversions up and back"). The theory pages are Theory, never Harmony; no Up
  next, recent practice or progress the app cannot stand behind; a sheet's groups never shrink to fit.
- **An exercise's page in the Chords page's shape (loop, 2026-11-15, canvas 185):** the keys at the top with the first
  position lit, the name with its ♡, its first bars on the staff with what it trains, The exercise as one group
  (Number, Hands, Rhythm, Next key, Tempo and its ladder), How to play in words, one floating bar Key · Start · Listen.
  Never the hand drawing with finger numbers. Spec `design/specs/practice-exercises-quiz.md`.
- **An exercise's score leads its page (owner, 2026-11-18: "the score in the exercises is very important but it gets so
  little space … check also all other practice pages"):** two systems, bars 1–4, on the paper, no card, the setup
  following it. The rule, with NN/g's Scale, HIG's Layout and Material's Cards, is in
  `edge-lines/references/laws.md`, "The page's subject is its largest thing".
- **Hanon as the book prints it (loop, 2026-11-19):** Hanon's Nos. 1 to 20 are 2/4 in sixteenths (dotted pairs a dotted
  16th and a 32nd, either way round), as the book's M.M. counts; each system is justified to the column at the board's
  size (12.3 a space at 370, 13 at 880, scale `width / 301` up to 1.3). The line under the title names the book first,
  "The Virtuoso Pianist · Finger technique" (`book` on an exercise, en and ru).
- **An exercise's bars engraved as the app (loop, 2026-11-19 and 20):** each system is 138 with the staff 49 under its
  top, 146 apart (10 over, 4 under). The board draws Hanon No. 1 as Verovio engraves it, measured at 370 and 880
  (`hanon68`: each head where it justifies, Bravura's black heads, the two beams of each 16th group, each beam sloped
  a space at most, bar 4's high group turned down); it opens on C E F G A, unfavourited. No band of bar numbers
  (`bands={false}`); the caption "Bars 1–4 of 30" says where they stand.
- **Headings by proximity on an exercise (loop 63, 2026-11-17, canvas v459):** "The exercise" and "How to play" each
  stand 24 under what is above and 8 over their group, as every Settings page.
- **An exercise's choices sit at the row's end on a laptop (loop round 63, v440, 2026-11-17):** Hands, Rhythm and Next
  key sit at the end of their rows, sized to their words (the kit's `segr` row), as Number and Tempo hold their
  steppers, so the group reads as one list of name and value (Apple HIG, segmented controls sized to their segments).
  The phone keeps them under the name.
- **A labelled group row and a page's small heads at normal line height (loop, 2026-11-19):** a row with its control
  under its label (Hands, Rhythm, a Fingering) is 100, its 16px label at its normal 20 (`GroupField`); an exercise's
  heads (The exercise, How to play) and its Bars 1–4 of 30 at 17 and 16. A segmented choice whose word is wider than
  its share (Reverse dotted) takes its word's width rather than be cut.

### Runs and their results

- **The chord runs in their own view (loop, 2026-11-19):** walk the chords, the chromatic walk and a progression
  through the keys open in a run view in the shell beside the sidebar (`RunLayout`, `RunStaff`, `run-music`): the bar
  (Close, the run's name, the gear), the run's chords as whole notes on the treble staff from the Performance's voiced
  right hand (two lines of four on a phone 4 under the bar, eight at 1.35 in a 1177 column centred between the bar and
  the keys on a laptop, stacked accidentals in columns), where it stands under them (Chord 1 of 15, Key 1 of 13, en and
  ru), the keys docked edge to edge (F3–G5 at 112, C2–C7 at 170 under a hairline) with the chord sounding in its
  tones' paints and names, and the floating Setup · honey Play · Tempo 12 over them (16 on a laptop), centred on the
  column. Setup is a sheet open as the run starts (Start at its foot) and, on a laptop, a 620 card rising 250 over the
  foot with every row in sight, Play beside it starting the run. The walk's Setup holds Root (the kit's root grid,
  `RootGrid`, all twelve in two tracks of six) and Chord size; the chromatic walk's Chord types, Root and Direction; a
  progression's Chord size and Keys as wrapping chips. The gear keeps how it plays (pattern, figures, feel) and
  Playback. A progression's title is its numerals in its key; the walk is said by the Setup and the progress row. The
  kit's sheet ends 40 over a phone's foot (`BSHEET`).
- **The run boards hold the app's real choices (loop, 2026-11-19):** Chord size Triads · 7ths · 9ths, every key walk
  as a chip, Chord types a multi-select list, Direction with Circle of fifths, the walk's 15 chords (Chord 1 of 15; a
  progression in one key Chord 1 of 4, through the keys Key 1 of 13), the app's titles (Chromatically: Cm7, I – V – vi
  – IV in C major), the laptop bar's 30 title as every sub-page (`LPAD`), a chord's accidentals stacked in columns
  (`RS_CELL`).
- **An exercise in the run view; Tempo in every run's Setup (loop, 2026-11-19):** an exercise opens in the run view,
  its real line engraved on the grand staff (two lines in sight on a phone, one on a laptop, the playhead bringing its
  line), Key k of 12 round Next key's order with Next key › at the row's end after a pass, the keys lighting the notes
  sounding now. Its Setup holds the exercise's own choices, Rhythm, Hands and Next key under their names. Every run's
  Setup ends with Tempo, a stepper; an exercise's with the tempo ladder's ⓘ (no rung picker, a second control for the
  tempo).
- **Every run in Wait mode too (loop, 2026-11-19):** every run's Setup opens on its Pace (Play · Wait mode, the
  musician's word for each), Wait mode said in the bar beside the gear while it is on, Wait mode's line under the
  music, and a pass to its end opens Played through, the song Player's own (one implementation). The Tempo group is the
  kit's fill.
- **A chord run plays the exercise the app plays (loop, 2026-11-20):** "Inversions: Cmaj7" is the Inversions exercise,
  a chord each half note in both hands on the grand staff, walking the twelve keys ("Key 1 of 12"): root position, the
  1st, 2nd and 3rd inversions, the octave and back, the left hand an octave under, two lines of two bars on a phone and
  one of four at 1.35 in the 1177 column on a laptop. Its results keep the run's chords as whole notes.
- **A run's transport floats, as the Player's (owner, 2026-11-18: "what is wrong with these controls under the
  keyboard? the floating actions guidelines are broken by that implementation"):** a run's transport floats over the
  keys, reserving no space, the keys at the foot; the music scrolls to an end 80 clear of it, and on a phone on its
  side keys and transport drop 14 together. The foot is the Practice pages' bar of pieces (`PIECE`, `PLAYCAP`, the one
  copy in `chords.py`): a glass piece with its icon over its caption, the honey Play capsule at the centre, a glass
  piece, 12 apart, never one capsule holding a honey circle; Setup a `plain` button on the glass, so the honey Play is
  the one fill (Apple HIG, toolbars: one prominent act; Flowkey's `reference-apps/flowkey/009`). The laptop's Setup
  popover opens 8 above the pieces.
- **Every run says where it stands (2026-11-18, reference apps):** every run draws its progress row under its music, on
  the music's edges ("Chord 1 of 8", "Key 1 of 12"), as Duolingo's run bar (`reference-apps/duolingo-music/005`;
  goal-gradient). The progress bar is 8 grass, as the Check's and a course's.
- **Every run's music on the paper (laws, "The page's subject is its largest thing" and Cards, 2026-11-18):** no run's
  staff stands in a card; the phone's lines under the bar, the laptop's bars at 1.35 centred in the band over the
  transport (one run, one look).
- **A run's Play turns to Stop (loop round 46, 2026-11-16):** a run's Play plays and turns to Stop while it does; a
  perfect run opens the results it changes.
- **A run's Setup groups by heading (loop, v549, 2026-11-18):** Chord type, Root, Direction, Chord size, In all 12
  keys stand 24 apart (laws, spacing 3), their headings 8 over their controls, on the phone's sheet and the laptop's
  popover.
- **The tempo ladder is a row of the tempo's group (loop round 63, v453, 2026-11-17):** the ladder is the third row of
  Octaves and Tempo, its ⓘ beside its name and the switch at the row's end, 56 tall as its neighbours, never a heading
  that says its name twice.
- **A run kept and read back as its results (loop, 2026-11-19):** a pass played to its end is kept (its title, the
  route that plays it again, its tempo, each bar clean, slipped or paused, its chords, its accuracy) and the run opens
  its results: the verdict, Accuracy · Pauses · Tempo, The run with each bar's mark, Practise mistakes over Retry and
  Done at the foot on a phone, the personal best and its attempt, All practice in Profile ›; Profile's row reads "72
  BPM · 2:20 PM" and opens the same page with Back. Every bar draws its chord as written (Wait mode keeps a slip, not
  the keys). The tiles' rows at normal line height, the acts 50 tall, the clef's cell 34.
- **A run's results say only what Wait mode measures (loop, 2026-11-19):** no Timing tile and no early or late marks;
  Wait mode keeps a slip (a wrong key) and a pause (a step that took over two beats, shown, never scored). The tile is
  Pauses, "2 · of 12 chords", the marks ✓, Wrong notes and Paused, the legend Correct · Wrong notes · Paused, both
  sizes.

### The Check

- **The Check in the shell, as its board (loop round 36, 2026-11-15; loop, 2026-11-19):** the Check opens in the
  app's shell under a `ScreenHeader` (Close and "Check: Minor blues", 30/700 on a laptop), the rounds' bar with "Round 1
  of 4" beside it, the tally as two chips (right in grass, wrong quiet), the prompt centred 40 in the book serif. Show
  answer · Clear · Check are one row of 50-tall pills on the sand, Show answer on one line, Check the honey and the
  wider (1.4), their words wrapping rather than cut in Russian; no floating Check, no link-buttons, in a trainer's run
  too. The keys are C3 to C5 on a phone (15 white keys, 26.8 each, none cut), C2 to C7 at 170 on a laptop, each C
  named, widened to the round's answer and turned to it once answered (`roundRange`'s `least`, `inView`). The verdict
  is one centred line, "The answer: C E♭ F G♭ G B♭" (a build names its notes), 8 under the prompt, with no line of
  reasons; on a phone on its side it drops its 44 floor so the page fits 393. Every printed note name wears ♯, not "#"
  (`printedNote`); a two-letter name never breaks on a black key.
- **Feedback never lifts the keys (owner, 2026-11-18: "something appears under the keyboard as feedback … it lifts the
  keyboard and puts background under it"):** the verdict is said under the question in its colour (green right,
  crimson wrong, ink for a shown answer), and Next takes the buttons' slot at 50, so the keys stay put in every state.
  The rule is in `edge-lines/references/laws.md`, "The keys never move".
- **The Check's prompt stands centred, with no line explaining it (loop round 63, v451, 2026-11-17):** the prompt is
  centred in the space between the tally and the keys, phone and laptop; no "Choose the keys … then Check." under it
  (the keys and Check say it, Hint helps). The Check button's honey is the kit's ACCENT, never a second honey.
- **The Check is of a chord or scale step (loop, 2026-11-19):** a Check opens from its panel in Chords or Scales, never
  of a song; the board checks Triads (Build D♭, Em, F♯°, A♭+ …, Round 2 of 28), Close and Done back to Chords. The
  results stand over the score at 56: a card saying where the step stands (marked learned with the sage check, or "2
  chords to practise first, then check again."), Skills listing only what is still to practise, each a link row to its
  explorer, Again beside the honey Done (Again draws the check afresh from the evidence); the progress row leaves with
  the run. Show answer, Clear and a waiting Check share one disabled look, the sand with ink at 45%; the question's block
  keeps no gap for its empty verdict.
- **The Check's chips and spacing; one grass ink (loop, 2026-11-20):** the "right" chip is the grass paint
  (`paint-grass`, `on-paint-grass`); the chips and the rounds' bar stand on the column, the prompt's line 51, on a laptop
  the rows 16 apart. The board's keyboard is the kit's (a plain key's name 500 in the soft key ink). Text on the grass
  paint is the app's one grass ink, #44684A.

### The tools

- **The Metronome in the Practice pages' language (loop, 2026-11-14, canvas 179):** Back · Metronome as glass
  buttons; Allegro · BPM over −10 −1 120 +1 +10; the slider; the beats as tall tiles, filled to their level
  (accent ink, beat grey, silent empty), a tap cycling them; one group of rows (Time signature stepper, Subdivision,
  Sound, Speed trainer, Silent bars); one floating bar Tap · Start. On a laptop the tempo and beats on the left, the rows
  on the right. Never an ⓘ in the bar, Rhythm and Practice aids headings, or a capsule round Tap tempo and Start.
- **The Metronome's tempo as its board's TEMPO (loop round 41, 2026-11-15):** the number keeps the font's own line
  height, so its word (Allegro · BPM) stands 2 over it; on its page the word stands 13 under the bar's buttons. The
  Player's tempo, the same TempoSteps, keeps its place.
- **The Metronome's slider (loop rounds 21 and 50, 2026-11-15 and 16; craft-details, Controls: "a slider labelled at
  both ends"):** its row is 28, as tall as its thumb, the beats 20 under it; it names its range, 20 at its start and 300
  at its end, in the soft tabular figures beside the track, on both sizes.
- **The Metronome draws its states (2026-11-15):** Playing, 40 BPM and 7/4 with accents and rests, phone and laptop; an
  accent beat's number is light on its ink bar.
- **The Metronome's laptop column as its board (loop, 2026-11-19):** the column starts 16 under the bar with its parts
  24 apart (`metronome.py`); the phone keeps its 8 and 20.
- **The Metronome's switch and stepper as the kit's (loop, 2026-11-19):** Flash on the beat is the kit's switch, sand
  off, sage on; every stepper draws Lucide's minus and plus at 20, stroke 2, as the app.
- **The Tuner in the Practice pages' language (loop, 2026-11-14, canvas 180):** Back · Tuner as glass buttons, no gear;
  the note large (A₄), how far in words (6 cents flat, In tune in grass) and its Hz; the needle on an arc ±50 cents
  with the in-tune band; Play or sing a note; one group, Reference pitch − 440 Hz +; on a laptop the reading left, the
  row right. Without the microphone the app's words and Try again. Never a floating bar, Temperament, Show or Note
  names settings the app does not have.
- **The Tuner draws its states (2026-11-15):** In tune (the needle in the green band, the words in grass), 18 cents
  sharp, Nothing heard (the note a soft dash, "Listening", the needle at rest in the line's colour; the page does not
  move between them) and No microphone, phone, laptop and Night.
- **The Tuner's No microphone is the one empty state (loop round 46, 2026-11-16):** the EMPTY shape: the microphone
  struck through on a 64 sand mark, No microphone, "Allow the microphone in the browser to use the tuner." and Try
  again as the honey 48 pill. A board copies no kit part by hand: the line wraps as the kit's (`text-wrap: pretty`).
- **The Chord finder in the Practice pages' language (loop, 2026-11-14, canvas 181; loop round 19, 2026-11-15):** the
  bar is Back · Chord finder · Settings · Piano, glass, the gear before the Piano; the keys edge to edge at the top, the
  input; the name large with what it is in words and Spelled in as a progression's Key; its notes as tiles with their
  degrees; one group: Also read as, Played, In these keys; one floating bar Clear · Play · Chords. Empty: Play a chord,
  "Hold three or more keys, here or on your piano", three chords to try. Under the name its root and kind and its
  inversion (a close voicing goes unsaid). Tiles name the chord
  tone (root, 3rd, 5th, 7th; ru прима, терция…); an altered 5th or tension keeps its sign. Also read as lists only the
  other readings. A bar's title keeps 8 from its buttons. Never a MIDI button or four icons in the bar, a sustain
  pedal or keys toggle, a Speed dial, or a card round the name.
- **The Chord finder reads the chord truly (loop round 47, 2026-11-16; loop, 2026-11-19):** with E3 C4 G4 B4 held, it
  reads Cmaj7/E as C major 7th, 1st inversion · Drop 3 (the close voicing's 3rd voice dropped an octave) in C major, G
  major, A minor, E minor and D minor (a minor key's raised 6th and 7th counted, as the kernel reads a key); the board
  says what the app says. Also read as shows only for a chord with a second name, and only a true one (C6 also reads
  Am7/C, I6 in C major). The kit's link row keeps its label whole and cuts a long value with an ellipsis, as
  `GroupLink`.
- **The Chord finder's laptop as its board (loop, 2026-11-19):** the keys start 8 under the bar with the name 16 under
  them; the column's parts stand 20 apart. A picker field's value (Spelled in's key, a progression's Key) is bold
  (`PickerShell`).
- **The Circle of fifths in the Practice pages' language (loop, 2026-11-14, canvas 182):** Back · Circle of fifths as
  glass; the wheel large (majors outside, their relative minors inside, the chosen key and its neighbours lit); one
  floating bar Play the chords · Scales. Never signatures or enharmonic twins crowded on the wheel, an ⓘ in the bar,
  or a page with no key chosen.
- **The Circle opens on C major (loop, 2026-11-20):** the board and the app open on C major (No sharps or flats), so
  the two are measured on one key.
- **The Circle's wheel where its boards centre it; its washes the board's (loop, 2026-11-19):** on a laptop the wheel
  is centred in the room 8 under the bar and 112 over the foot (`circle.py`, `lg:mb-1`); the phone's room starts 24
  under the bar and ends 120 over the foot. The washes are mixed over the card (honey 43, 70 and 26%), the board's
  #F6E7C8, #F3D9A8 and #FAF0DC within 2.
- **The tools' parts 16 apart on a phone (loop round 24, 2026-11-15):** the Chord finder's tones and Also read as, the
  Metronome's beats and its settings, the Tuner's dial and Reference pitch, as the boards' `body` (14); "Keep counting"
  is a pill over the beats while a bar is silent, taking no room.
- **Round glass buttons in a bar 8 apart; a picker field's soft hairline (loop round 26, 2026-11-15):** on every page
  that has them (Scales, Intervals, Chord finder, a progression); a picker's field (Spelled in, every key picker) wears
  the soft hairline, not the control line.

### The Practice pages' shared parts

- **One piano, painted and sized as the boards (loop, 2026-11-15):** a chord tone, a key's tonic and its other notes
  wear their full paint at rest, as every board's keys (`calmKeys`); sounding, the key sinks under the felt. The hands
  keep their wash at rest (the Player). A page's pinned keys stand 150px on a phone and 180 on a laptop, whatever their
  width, with no divider: the resize divider is the Player's and the editor's alone (R34). The 3D keys take the same
  paints.
- **The keys' feet 9 and 6 round, the black keys 62% long (the loop, 2026-11-29):** as `DESIGN.md` and the app, on every
  board with keys.
- **The boards' keys by Night (canvas 198, 2026-11-15):** a white key has its own white in `calmKeys`, drawn by Night
  as the app's dusk key (#D4D0CB), never the night card.
- **The piano wears the board's keys (loop round 19, `KEYSI`, 2026-11-15):** one glyph for the piano everywhere it is
  shown or opened (the Piano buttons, the Player's keys view, the editor's keys, a MIDI keyboard, a lesson's
  play-it): a keyboard seen from above, never Lucide's grand piano.
- **One Piano button on every Practice page (loop round 19, TOP60, 2026-11-15):** Scales and keys, Intervals, an
  exercise, a pattern, a progression and the Chord finder end their bar with Settings then Piano, both glass
  (`PianoButton`, `SettingsGear variant="glass"`); Piano opens the one Piano sheet (Show the piano, Sound, MIDI
  keyboard; its 3D/2D cards only where the hands are offered). No sustain pedal or keys toggle in these bars; Space and
  a MIDI pedal hold the sustain. An exercise and a pattern have no gear.
- **The keys show their computer letters only once typed on (loop round 17):** the on-screen piano is plain on a laptop;
  the letters that play each key appear after the learner first types a key or moves the octave (Z, X). One piano: the
  Chord finder, the Chords page, the Player and the editor alike.
- **A Practice page's laptop keys 8 under the bar (loop, 2026-11-19):** on every board and in the app. Intervals' Sounds
  like ▶ is 14; Play all wears Lucide's list-video, on the board and in the app.
- **The Practice pages' floating bar, one shape (loop, 2026-11-19):** three places, Play on the screen's centre and a
  piece either side (an empty place kept), 8 apart (the tools' 12). The honey Play is one piece, 176 and growing to its
  words (so Сыграть аккорды keeps its ▶), its word 16 in, the chevron 48; a piece grows from 72 to its one-line word
  with 12 a side and no border; Loop is the round 56. On a laptop the bar stands 24 over the foot (a lone floating
  action 32) and centres beside the 248 sidebar.
- **Round pieces where the boards draw them (loop round 19):** an exercise's Key and Listen, Scales' BPM and Hands,
  Intervals' From and Play all, and a pattern's Loop are 56 round glass pieces (Chords keeps its 72-wide
  pieces for Voicing and Hands); a word too long for the circle (Тональность) widens it into a pill.
- **Practise in the Player wears the keys (loop round 17):** a floating Practise is the keys glyph (`KeysIcon`, the
  board's `PRACTI`), never a dumbbell.
- **The Practise rows' play circles are quiet (loop round 63, v450, 2026-11-17):** every Practise in the Player row
  leads with a sand circle and an ink triangle, so the floating Play is the one honey act (Von Restorff; M3, one
  primary per screen).
- **A Practise row and its heading at normal line height (loop, 2026-11-19 and 20):** a row's name and line take normal
  line height, 2 apart, as `PRACTISE`; the Practise in the Player heading 14 at its normal 18.
- **A name's pickers wear the board's ⌃⌄ (loop, 2026-11-20; Chords, Scales):** the title's parts (a chord's root, type
  and bass; a scale's tonic and kind) take `title` (`PickerShell`): the name's look and the board's `CHEV_UD`, 6 by 10
  with a 1.5 line in a 12 by 18 box.
- **One Play glyph on every board, the app's (loop, 2026-11-20):** Lucide's play, filled.
- **The boards' washes (loop round 39, 2026-11-15):** the paint washes are the kit's, PEACH #F3D2C8, SKY #D3E5F2, SAGE
  #DCE9D6, HONEY #F6E7C8, LILAC #E4DCF1.
- **One serif, the boards' (loop, 2026-11-20):** every serif in the app is the display face, Iowan Old Style
  (`font-display`), never Tailwind's `font-serif`; the names of a pattern, an exercise, a progression and an interval
  at -0.01em; a pattern's and an exercise's line under the name at the face's normal line height (`/[normal]`).
- **A title's letters sit where the boards set them (loop, 2026-11-20):** the text stacks name 'Text Music Signs', Noto
  Music limited to the music ranges (U+2669–266C, U+1D000–1D24F), which sets no line's metrics.
- **A section head is one face everywhere (2026-11-18):** the kit's `H2` names its own face, the bold sans (the serif
  is for names, the sans for heads).
- **A chord's superscript is never under 12px (type anatomy 1, 2026-11-18; loop, 2026-11-20):** every chord
  superscript is max(12px, .6em), on the Chord player, Songs and Practice boards and in `LeadSymbol`; what follows the
  root and its m is raised (B°, G7), never the m of Dm, set by position so the line does not grow.
- **The type laws on results and Scales (2026-11-18):** a result tile's unit (BPM, on time) is tracked at 0; a 12px
  label (the key signatures on Scales' circle of fifths) is the sans.
- **Every board's noteheads are Bravura's (loop, 2026-11-20):** the kit's one `HEADG` (`calm_parts.py`) and the runs'
  `RS_HEAD` (`results.py`) draw Bravura's black, half and whole heads (`bravura_glyphs.py`) at the staff's space,
  centred on the note, in its colour (selected honey, a played note soft, a wrong note's head filled in crimson); never
  drawn ellipses.
- **A staff as an engraver prints it (loop, 2026-11-20):** the clefs are a font of four spaces sitting on the bottom
  line, the bass clef 4.46 spaces. A staff's lines and barlines take the ink, 0.13 of a space thick, ledger lines 0.14.
  The floating actions and the keys carry a view-transition name only while the keys fold (`morph`'s
  `data-morphing`), so the glass blurs what is under it.
- **A score's fingers as the boards print them (loop, 2026-11-20):** every finger alike, the sans at 700 in ink; no
  crossing mark.
- **A stepper's − or + dims at its bound (loop, 2026-11-20; the loop, 2026-11-29):** the kit's `STEPPER` takes its bound
  (`dis`, `{dn}Dis`, `{up}Dis`) and dims as the app's `Stepper` (muted at 50%): the Metronome's Volume 10 to 100, the
  Tuner's Reference pitch 415 to 466 Hz, the Chord player's Duration at 1 beat. Never a stepper drawn without its
  bounds.
- **One segmented control and stepper, 44 high (canvas 127, 2026-11-11):** a choice of two or three in a settings
  group stands under its label, full width; the Player's segmented control everywhere.
- **A laptop group's rows one height (2026-11-18, v551):** a row with a segmented choice at its end (`GROUP`'s `segr`)
  takes 4 of padding, 56 like the stepper rows beside it.
- **Wrapped chips stand 8 apart, one helper (2026-11-18):** `CHIPS` takes `wrap` and `bleed`; every chip row is one of
  its three shapes.
- **No layer past the screen (the layers walker, 2026-11-17):** every popover's height is capped by the room left from
  where it opens, it stays 16 inside the screen's edge, and one near the foot opens above its button. Chips in a sheet
  reach 44 and wrap, never cut.
- **No button squashed in a full sheet (the layers walker, 2026-11-17):** every kit button holds its height
  (`min-height`). A group's heading row with an ⓘ is 28, so its 44 reach and the first row's never overlap.
- **No patch on a kit helper's output (laws, design-system layers, 2026-11-18):** a change to the kit's output is the
  helper's own parameter (`KEYS(edge, ring)`, `PLAYBTN(glyph)`, `BTN(fg, attrs)`, `BSHEET(back, maxh)`,
  `POPOVER(back)`, `POPOVER(h=)`), never a `.replace()`; a patch that stops matching drops a ruled value unseen
  (`checks/dead_replaces.py` finds them).
- **An icon at another size is the kit's `ICON(svg, px)` (loop, 2026-11-18; `craft-details`, Icons):** it changes the
  width and height alone, never the `viewBox`.
- **A board's row says the height it draws (loop, 2026-11-20):** a row with a min-height and vertical padding is
  border-box with its min-height raised by its padding (60 and 8 + 8 is 76), so a port read from the code gets the
  right number.
- **Every board opened before a publish (canvas 157, 2026-11-11: "the progressions page is broken"):** every board the
  change can reach is opened in the runtime, not only the ones drawn this turn; generator helpers carry their file's
  prefix.
- **Learn's laptop board in the place frame (loop, 2026-11-20):** a place's own page has the 88 bar (`LPLACEBAR`), as
  Practice's board and the app. A level row's name and line take their normal 20 and 18, 2 apart.
- **The laptop Profile's rows take their own height (loop, 2026-11-18):** the page's grid is `align-content: start`:
  every row 32 apart, each card hugging its content, the free height at the page's foot.
- **The editor's board held to its own rulings (loop, 2026-11-19):** the palette opens on Recent (loop round 57,
  Flat's); the phone's keys D3 to E5 at 26 a white, never under the kit's 26 floor.

### The Chord player: its model and band

- **The Chord player next, every feature, timings the learner's (owner, 2026-11-13: "continue with the chords player
  … make all of its features … starting from whatever chord … count in … duplicating the chord … when I reorder
  something and it has wrong timings accept the edit with this exclamation sign … and not change all the other chords
  timing automatically … auto scroll … easier timing adjustment. look at the musicca … the chord sheet is not being
  saved … the drag and drop bug, research the memory palaces drag and drop … connecting to the midi piano Yamaha
  Genos"; "and also dragggin into other sections should be possible"):** an edit never retimes other chords; a bar
  that no longer adds up is marked ! and kept. A chord drags into any section, empty ones too. Spec
  `design/specs/practice-chord-player.md`.
- **The Chord player in the Player's model (owner, 2026-11-27: "now begin with the refactoring of the chords player
  the same way you did with the laptop and mobile layout and such things"; canvas R77):** on a laptop the dark band
  (the sheet's name and its menu, the transport, Key · Tempo · Style, MIDI, Undo, the keys), a rail of panels (Chords,
  Styles, Genos, Audio, Chart) and the keys docked at the foot; on a phone Flat's header (←, transport, keys, ☰) with
  ☰'s rows. No Edit layout, no floating dock, no gear, no app frame. The Genos panel says who plays and the connection
  as the app's `ArrangerStrip`.
- **One panel head (loop, one shape per thing, 2026-11-27):** the rail's panels wear the kit's head (64, a 44 « named
  Fold the panel), as the Player's and the editor's; the chart's first section level with the title.
- **Audio, one word for the sound panel (loop, one word per thing, 2026-11-27):** Audio everywhere (rail, ☰, its page),
  as the Player and the editor. The Chord player's Chart is a page of text, not the editor's Layout table.
- **Export and icons in the Player's shape (loop, one shape per thing, 2026-11-27):** one Export row whose formats open
  beside it (a page with ← on the phone, a submenu on the laptop); the file acts read Share…, Export ›, Import chart…
  on both sizes. Layers is Versions' glyph alone; Style is the drum; Save to my progressions and Open in Progressions
  are list-plus and list-music.
- **The panels on their own edge, and nothing built that nothing opens (loop, 2026-11-27):** on a laptop each panel's
  title stands on the 16 edge and its card is 12 in all round. A feature a ruling took away is deleted from both
  boards and the app.
- **The section head and the laptop grid as the boards (loop, 2026-11-19):** a section's head keeps a spacer and its
  grip on the row's edge, the name shrinking (99 on a phone). On a laptop the grid ends 40 from the window's edge, the
  chart's scroll pads it 4, the heading 8 under the bar.
- **The keys light the hands (loop, 2026-11-20):** the root or slash bass in the left hand, G2 to F♯3, ringed lilac,
  the tones in the right in the octave just above, brick, a wash while waiting and full while sounding (`litKeys`), on
  keys that never move: F2 to A4 on a phone, 26 a white with a part of F2 and A4 at the edges (`CHORD_PLAYER_KEYS`),
  C2 to C7 on a laptop (`CHORD_PLAYER_LAPTOP_KEYS`), each C named; the unlit Cs named in the soft key ink. The add-a-chord
  + is Lucide's plus at 24.
- **The add-a-chord place one column (loop, 2026-11-20):** the + takes one of a laptop's sixteen columns; on a phone
  the bars stand 8 apart.
- **A new sheet, drawn (loop, 2026-11-20):** New chord sheet opens on one empty Verse (× 1, Variation 1, its +), Tempo
  100, Repeats ∞ (Until Stop, the wheel's first choice), no Live mark, Undo and Play at half strength with nothing to
  undo or play, the keys unlit; drawn in the States box as New sheet (first run). Add section is the board's `ADDCARD`,
  a 56 row in its own card with the + in a 36 sand circle and the words in the link colour.
- **A new sheet rests the controls that cannot act (the loop, 2026-11-29):** on an empty Verse, Go to start and Loop
  rest with Play. Never one control of a group rested while its neighbours, as idle, stay live; rest the group by what
  each can act on.
- **The band's pills in tabular figures (the loop, 2026-11-29):** a number that changes in place is tabular, so a pill
  keeps its width as the tempo steps (`BandPill`).
- **A pill names its value first (the loop, 2026-11-29):** Key, Tempo, Style and a chord's Root are named by what they
  show, then their kind; the repeat pill is named by its words ("× 1, repeat"), never "Plays × 1". Walk every button's
  name against its words.
- **The name's ⌄ held to its last word; the name in two lines, never cut (the loop, 2026-11-29):** the ⌄ runs with the
  last word on the band and the phone, never beside a wrapped text's box or alone on a line; the band's name takes two
  lines before an ellipsis.
- **The band's speaker shows Playback options open (the loop, 2026-11-29):** honey while open, measured on the board,
  not taken as drawn.
- **☰ shows open on its pages (the loop, 2026-11-29):** a trigger is marked open for its list and for the pages the list
  leads to, honey on the board as in the app.
- **☰ beside its button on a phone on its side (the loop, 2026-11-29):** never a phone's drawer stretched across a phone
  on its side when a half beside its trigger holds it.
- **The compact Genos row in the header on a phone on its side (the loop, 2026-11-29):** Full floats over the chart in
  one row. A strip at the foot of a short screen is checked on its side too.
- **☰'s pages at a phone's sizes; Tempo's steps named; the root grid on the scales (loop, 2026-11-28):** the pages take
  PHROWS (a phone page's 16), Tempo's steps the app's names, the kit's root grid 17 and 10 round, on every board.
- **A ☰ page holds the drawer's height (loop, 2026-11-28):** as the app's `holdTallest`; the phone's name button 44,
  the band's Tempo pill 106, the Genos group names at line-height normal.
- **A sheet stops at 86%, its padding inside (loop, 2026-11-28; the kit):** every board's bottom sheet stops at the cap
  and scrolls. The phone's Playback options take a phone page's 16 (PHROWS).

### The Chord player: the chart

- **The Chord player as Musicca's (owner, 2026-11-14: "make the ui of the chords like the musicca does"; "one tap on
  the chord selects it and plays from there … double click opens this chord settings"; "the currently played chord
  should be selected like this"; "the drag so change the timing like the musicca does"; the dock "doesnt stand above
  the content like pinned above the keyboard"; "improve the genos actions bar"):** chords are boxes as wide as their
  beats with beat ticks; a tap selects and Play starts from it; the chord sounding is selected likewise; the edge drags
  the length. Never a strip that scrolls sideways or cuts a group.
- **The Chord player asks for no gesture alone (laws, A phone is not a small laptop 6 and Cognitive biases 1,
  2026-11-18):** a tap selects a chord and a tap on the chord already chosen opens its sheet (Numbers' and Keynote's
  tap, then tap again to edit), at any pace; each of the key's chords is a button that puts it in the chosen chord's
  place, dragging kept as the shortcut, its tooltip "Tap or drag into a bar", with no line under them. A bar's length
  keeps its drag handle and its twin, the sheet's Duration.
- **Chords of one bar 4 apart, bars 8 (the loop, 2026-11-29; Chordify's grid):** a bar of two chords never reads as two
  bars.
- **The length handle stays off the next chord (the loop, 2026-11-29).**
- **One set of columns for the chart, its bars near equal (loop, 2026-11-28):** the chart is laid out once, so bar lines
  never break between sections, and a row takes only as many bars as stand within a half of each other.
- **Bars even under a long name (the loop, 2026-11-29):** type the longest symbol into the shortest tile at the smallest
  phone.
- **The sections are headings (the loop, 2026-11-29):** a page's parts are named by headings a reader can jump between;
  a heading wrapped round a control keeps its face (`font-sans`).
- **The empty section says Add a chord (the loop, 2026-11-29):** never an empty state whose act is an unlabelled glyph.
- **A chord's sheet says "Bar 4 holds 6 beats, not 4" under Duration while its bar is off (the loop, 2026-11-29):** the
  error stands beside the control that fixes it, never only in a tooltip.
- **A section's name button is "Verse settings" (the loop, 2026-11-29).**
- **The look-ahead no more than a quarter of the screen (the loop, 2026-11-29):** a scroll margin is checked on a short
  screen.
- **Space plays from a picked chord (the loop, 2026-11-29):** the chord moves by ⌥ ← →; Shortcuts lists Space once.
  Never a drag library's default key bound over the screen's own shortcut.
- **Backspace leaves the focus on the next cell (the loop, 2026-11-29):** a keyboard delete hands the focus on.
- **The first letter typed is taken at once, and types on the + too (the loop, 2026-11-29).**
- **A typed chord is never autocorrected (the loop, 2026-11-29):** the field asks for no word correction and its return
  key says Done.
- **A 2/4 part opens as 4/4 bars (the loop, 2026-11-29):** two short bars that fill one are joined.
- **A song on a pickup opens at its first full bar (the loop, 2026-11-29):** never a pickup read as a bar of the wrong
  length.
- **A song's B part opens as its Bridge (the loop, 2026-11-29):** never a section kind every unmapped part falls to.
- **A minor key's chords are its own scale's (the loop, 2026-11-29):** D minor offers F and C, as the editor and the
  Circle of fifths; V and V⁷ stay the harmonic minor's. One thing, a key's chords, built one way.
- **Numerals write ♯, not # (the loop, 2026-11-29).**
- **Written as rewrites the chart; numerals raise their figures (the loop, 2026-11-29):** on the board too, V⁷ and 5⁷.
- **A section's Delete, then Undo; Duplicate section says so (loop, 2026-11-28):** Delete toasts with Undo, on the board
  as in the app; Duplicate toasts "Section duplicated", since the copy can land out of sight.
- **Delete removes the chord, then Undo (loop, 2026-11-28):** it removes the chord alone, closes the sheet and says
  "Deleted Am · Undo".
- **The sheet's controls named as one (loop, 2026-11-28):** Root and Quality under Chord, Duration's Shorter and Longer.

### The Chord player: the chord's sheet and its pickers

- **A chord changed sounds (the loop, 2026-11-29):** a chord changed in its sheet sounds once while stopped, as
  Chordify's chord sheet.
- **Quality says diminished (the loop, 2026-11-29):** never one choice of a list a glyph while its neighbours are words.
- **Suggested chords follow the key, on the board too (the loop, 2026-11-29).**
- **The board's pickers are the app's lists (the loop, 2026-11-29):** Root is the kit's split octave grid; Quality, Bass
  note and section kind are the app's lists, and the keys light the chord picked. Never a picker on the board that sets
  nothing or offers other options.
- **The Key grid names each key as its pill (the loop, 2026-11-29):** C♯ picked reads D♭ major on grid and pill, one
  key under one name.
- **A picker opens its own layer, as the app's (the loop, 2026-11-29):** a sheet over the chord's sheet on a phone, a
  popover at the button on a laptop, on the board too; the kit's anchor keeps a tall popover on the screen.
- **A picker's sheet and list stand on the keys (the loop, 2026-11-29):** on a phone, upright or on its side, a picker
  opened inside the chord's sheet ends over the keys the chord's sheet stands on, on the board too (the kit's BSHEET
  takes `foot` and `z`). Never a layer opened in a sheet that stands on something left to run under it.
- **A picker's list rows 2 apart (the loop, 2026-11-29):** `MenuPicker`'s gap on the rows' own parent.
- **The chord stays over its sheet on a short phone (the loop, 2026-11-29):** checked at 393×695.
- **On its side, a sheet stands beside its chord and Full steps aside (the loop, 2026-11-29):** at 852×393 the chord's
  sheet never covers the chord it changes, and the Full Genos steps aside for it. Never a float left over the content
  a modal sheet is about.
- **Popovers line up within the chart, not the screen (the loop, 2026-11-29):** a layer's side is chosen by the region
  its control lives in (the kit's ANCHOR).

### The Chord player: sheets, the library and files

- **Chord sheets saved, synced and migrated (owner, 2026-11-13: "I want to be able to save the like this as chord
  sheets and sync to my account and also the older ones should be able to migrate to this new structure
  effortlessly"):** a section is bars of chords, saved as text (`kind xN vN: C | F:2 G:2`) and synced; old sheets read
  into bars. A learner's chord sheets are never dropped by a shape change.
- **A shared chord sheet is live, the chord playing too (owner, 2026-11-14: "I also mean live updates meaning the chords
  being played online … what chords is currently played"):** Share makes the sheet an online sheet (an account needed;
  View only or Can edit); every copy with the link takes each save, merged bar by bar, and lights the chord, beat and
  keys another copy is playing. Never a link that carries the sheet's text, never chords sent to a copy that is playing
  itself.
- **Songs in the Chord player (owner, 2026-11-21: "add this chordsheet to the chords player", Chordify's PDF of David
  Preuteasa Band's Isus s-a născut):** the library (Chord sheets, from the sheet's name › All chord sheets) holds Songs
  between My chord sheets and Progressions, each a row of its name and who it is by; a tap puts the song in hand with
  its tempo, Undo in the toast. Isus s-a născut is F major at 130, bar for bar from the chart: A♯ and D♯ written B♭ and
  E♭ as the key spells them, the three-beat opening a whole bar of F, three Verses in F and the Chorus in G from bar 71,
  the closing rests left out. The songs are `entities/chord-sheet/content/songs.ts`.
- **Save as my chord sheet starts on the sheet's name, selected, 440 wide (the loop, 2026-11-29):** a field filled for
  the learner is selected on focus, so typing replaces it, on every form, board and app. One form width, the kit's 440.
- **A sheet's title on the kit's 20 line (the loop, 2026-11-29):** every sheet and popover heading sets its own line,
  never `normal` or `snug`.
- **Share on an unsaved sheet says Save and share (the loop, 2026-11-29):** a form opened on the way to another act
  names both; a board flow is measured from every way in.
- **Empty My chord sheets offers Save as my chord sheet… (the loop, 2026-11-29):** the empty state gives the act, never
  words describing the way to it, and stands 4 under its head, no empty container left in the column beside it.
- **The saved sheet's menu, words alone, 240 wide (the loop, 2026-11-29):** one area's menus in one shape, at the kit's
  240.
- **A saved sheet's row keeps its ··· 8 away (the loop, 2026-11-29):** a row's second target never closer than 8 to its
  first.
- **The piano patterns stand by their shelves (the loop, 2026-11-29):** grouped under heads, never a tag repeated down a
  list.
- **Print, the Player's (loop, 2026-11-29):** Print stands after Export on both sizes once a bar holds a chord, printing
  the chart as written as the Player's Grid prints, then its chords as diagrams (`SongPrint`).
- **A printed chart says its key, time and tempo (loop, 2026-11-29):** it heads itself as the text chart does, C major
  · 4/4 · 92 BPM, on the Chord player's print and the Player's chord views.
- **Print writes the chart as Written as says (the loop, 2026-11-29):** never a printed chart in other names than the
  screen's.
- **Export hides on an empty sheet, as Print (the loop, 2026-11-29):** show only what works here.
- **The band exports as audio (the loop, 2026-11-29):** Export › Audio (.wav), Musicca's Download MP3 from the spec's
  reference table. Walk every take of a reference table before calling an area finished.
- **Audio (.wav) renders in seconds (the loop, 2026-11-29):** voices struck a little ahead of the render, never every
  voice placed in the offline graph at once; time the longest content the app holds.
- **Audio (.wav) fails rather than save silence (the loop, 2026-11-29):** a made file is checked sounded in every part;
  break it offline before calling an export done.
- **Making the audio… stays until the file is made (the loop, 2026-11-29):** the result upserted in place (`sayWhile`),
  never a second toast crossing it.
- **A failed export offers Try again, which turns its toast in place (the loop, 2026-11-29):** never an error that names
  a next step without the control for it; an action in a toast that starts a wait turns that toast, never lets it
  leave behind a new one.
- **The phone board shows what the audio export ends in (the loop, 2026-11-29):** a timed state is walked on both sizes
  (the kit's `set`).
- **The phone's Export closes ☰ on a pick (the loop, 2026-11-29):** as the board and the laptop's menu.

### The Chord player: the Genos

- **The Genos follows Play, and the app's band stands in for it (owner, 2026-11-13: "set the transitions for the
  sections … two times the verse … a b c or d … the endings and the intro"; "the chords player should support these
  controls also of the Operating Style Playback"; 2026-11-27: "the genos connection doesnt work … i cant click on the
  play button"; "the mode with the aranger should work the same as with no … only … sends to the genos what styles to
  play … the chords are not sent"; "imitate the styles when no genos is connected and let me play even if no genos is
  connected, and the status no connection is like in this midi menu"):** Play leads in every mode: a connected Genos
  gets MIDI Start, the app's clock and each bar's Section Control (each section's Intro, Main per pass, Fill-in or
  Break and Ending at the bar before; unset sends nothing), never a chord; with none, the app's band plays Main A–D,
  Fill-in, Break, Intro and Ending itself, a section pressed taken at the next bar. The strip carries only what the
  Genos takes over MIDI, as the Genos panel names and lights them, each message from the Data List; ACMP, Sync
  Start/Stop, Auto Fill, Fade and OTS Link are left out until a message for them is found. The panel's status is the
  MIDI keyboard popover's line with Try again. Never chords or notes sent to the Genos (Chord Control was tried and
  removed); never the app's Play waiting on the arranger.
- **The Genos lamps keep their gap at 393 (the loop, 2026-11-29):** no minimum width inside a grid's fixed share; a
  reach past the edge keeps 44.
- **Opening the Genos place sets nothing (the loop, 2026-11-29):** never a panel that changes a setting as it opens.

### The Chord player: layers, toasts and the count-in

- **Every layer clears the toast left from before (the loop, 2026-11-29):** every sheet, popover, centred dialog
  and the count-in closes a toast as it opens (`MakeSheet`, `SettingsWindow`, `ConfirmDialog`, Shortcuts, Search,
  Settings, `PanelPopover`, the Player and editor too). A layer rule is held once; when one layer kind is fixed, grep
  every `Dialog`, `AlertDialog` and `Sheet` for it.
- **A toast comes and goes in place (loop, 2026-11-28):** it rises 16 and fades in, and leaves 8 down in 200ms,
  app-wide.
- **The count-in counts as the Player's (the loop, 2026-11-29):** the beats left stand large over the screen, one
  `CountInBeat` in the kit for both, centred on the chart as its toast is, never on the window beside a rail.
- **The count-in stands over Full's Genos (the loop, 2026-11-29):** a layer that must be read is above what floats.
- **The count-in's beats and the learned dot grow from 0.95 (the loop, 2026-11-29):** never an entrance from under 0.95.
- **The Shortcuts card is 22 round, as every centred dialog (the loop, 2026-11-29):** never a corner off the radius
  scale.
- **The Chord player passes axe (the loop, 2026-11-29):** one main, an h1 on every size, a label that starts with what it
  shows; axe runs with the visual pass.
- **The board as the app for a reader (loop, 2026-11-28):** the keys a Keyboard of named key buttons, a section's grip a
  button Move Verse, Loop named by its section, every sheet's and popover's title a heading, on every board.

### How the owner works, and the canvas

- **A canvas is grouped by page and by device (owner, R42: "group the screens by page and by device and not so
  scattered"; "put them in a row like the all the flows screens pages in one row for phone then the dark mode and
  after that the same for laptop"):** one canvas page per area; on it four rows: the flow's phone screens in its
  order, their Night boards, the laptop screens, their Night boards (`design/canvas/index.py`).
- **The hidden UI is part of the design (R42, the dashboard video):** every icon-only control has a tooltip on a
  pointer; rare actions sit low on the spectrum of explicitness, never on their own page; a first run is sequenced.
  Each report names the one decision only Piano Trainer would have made (Tim Gabe).
- **Scan first (R42, two transcripts on edges and emphasis):** a value row shows its value grey at the default and in
  ink once changed; every control has hover, pressed and focus. Kept as the `seven-questions` skill's Scan first, read with
  `seven-questions` on every screen.
- **Every screen answers the seven questions (owner, R42: "check this"):** a video's seven things: one focal point, a
  spacing scale, hierarchy by weight and colour, one accent, real content, matching details, motion from where the
  user acted. Never set a chord symbol in capitals (E♭m7 becomes E♭M7, another chord). Every layer moves from where it
  was asked for, eases out and leaves at once. Night is drawn from the app's dark roles, never inverted.
- **Missing states are drawn in the app's own words (owner, R42: "continue with missing states"):** read the `en`
  strings and the code first; a state the app cannot reach is not invented (sound never "fails": offline, a lighter
  piano plays). A state is reached from a dashed States tool outside the screen, never by a fake control in the
  product.
- **Outside skills are kept, rewritten for the canvas (owner, 2026-11-10: "save all this figma skills and add them to
  be loaded from the Claude.md. and rewrite them to our Claude design match. dont remove them rewrite to Claude
  design"):** a pasted skill is installed under `.claude/skills/`, its Figma mechanics replaced by the generator, the
  kit and the runtime checks; `CLAUDE.md` lists when each loads. Never drop a pasted skill because it names another
  tool.
- **A pasted review skill is run as a review; "implement all" builds every finding (owner, R42: "implement all you
  proposals"):** a review skill pasted with no words is applied read-only to the screen in hand, then every finding is
  built. Before publishing, measure what a review would: 44px targets, a switch that is one named control, Escape and
  focus in sheets, one type scale.
- **A short yes is a ruling; build it the same turn (owner, R42: "3. intervals is good. .4. yes"):** Intervals is a
  Labels option (keys and staff). Check a long staff with six sharps, not only C major.
- **A fault in the 3D hands is the app model's, fixed there with a test (owner, R42: "something is not correct with
  the third finger in the model"):** reproduce at 3× in the runtime and find the finger at fault (it was the resting
  4th, not the 3rd named), fix `piano-hands` and rebuild the canvas bundle; never patch the canvas copy alone.
- **Look at it before it is sent (owner, R42: "can you look at the websites before you send them … paddings and
  voicing button placed weirdly"; "why this is looking so not centered"):** a bar's button once ran off the screen's
  edge because only the changed part was screenshotted. Every publish: the layout check in every changed state, then
  the eye on the whole screen, the floating bar and the edges, phone and laptop. A floating group is centred as one
  (a button beside a centred button pulls the pair off centre) and symmetric around its main button.
- **Ask, then draw the choices side by side (R42):** numbered questions, a recommendation with each ("yes" accepts),
  settle a page's job in minutes where rounds of guesses do not; the look, which talk cannot settle, goes up as two
  working designs to pick from. Research is capped at about 50 Firecrawl credits a round.
- **A canvas feature is proven where the owner sees it, in its own runtime (owner, R42: "the settings arent working
  and the fingering still doesn't work"; "the 3d piano doenst work"):** a local renderer or look-alike is no proof:
  tap every control in `design/canvas/checks/run.mjs` (the real Design runtime) before saying it works, and test a
  board under a policy that allows no connection (CSP `connect-src 'none'`); inline assets are parsed, never fetched.
- **Use the app's real thing, never a redrawing of it (owner, R42: "DONT you see how awful this looks … proper
  implementations like the 3d piano does"):** when the app already has the component, the canvas runs it (bundled
  with Vite into the board), and its settings reuse the component's own control (Left · Both · Right).
- **Research until the convention is known, then draw it (owner, R42: "make proper implementation of the finger
  numbers colors and research more", "you didn't research enough"):** one saved page is not research. Before drawing
  a teaching diagram, view how at least three teaching sources draw it and cite them. Finger numbers are upright bold
  numerals in fingertip circles (Hoffman, Faber, Pianote), never italic, never floating badges.
- **Research the owner's material first, then one decision (owner, R42: "research more first and use the piano data
  and its transcriptions and examples"):** the owner's transcripts and courses before the web; cite file and
  timestamp; say what no source gives (seventh-chord inversion fingering). Practise rows are the teachers' drills
  (blocked, broken, 12 keys; each change, then the whole).
- **Ask before removing a double the owner liked (owner, R42: "the chords choosing in both places was pretty
  good"):** some doubles are kept on purpose.
- **One canvas holds every place (owner, v15: "did you merge also the song player"):** a place drawn elsewhere is
  merged into The ideal Piano Trainer, not left in its own canvas; the Player is its section, in the calm colours,
  opened by the song page's Continue and From the start, its Close back to the song.
- **Calm is a language, not a layout (owner, R41: "i meant this minimalistic not that all the pages should look like
  it, refactor them properly and look at the example apps"):** the calm Chords page gives the language (tokens, a bare
  bar, inset grouped rows, a floating glass bar, a quiet type scale, honey for the one main act), never the layout;
  each page keeps its own layout from its reference (iReal Pro's chart, Tenuto's answers, Soundbrenner's beats,
  Cleartune's needle, muted.io's circle, Flat's palette). Never one layout for every page.
- **What a ruling replaced leaves the code, its values too (the loop, 2026-11-28):** a replaced feature is deleted in
  the app and the boards, not left unreachable (R76's Edit layout strings and the keys' grip had outlived R77), and no
  value is computed from a layout a later ruling removed (the Chord player's phone board still padded its chart 330
  for R76's floating dock).
- **A ruling reaches every face (the loop, 2026-11-28):** when a ruling lands, every place its setting shows is opened
  and checked ("Styles by family" was drawn on the rail panel and ☰ page while the band's Style popover kept the wheel
  it replaced).

### The Chords page

- **Chords (owner):** every chord type, fingering by hand and inversion, voicings to choose. Add, add2, add9 named as
  chords are.
- **No explanation line under a chord's name (owner, R42: "is it good that this text is there. I dont know if it is
  very good there: C major seventh · Close voicing"):** a line that repeats the pickers goes; the name in words is the
  type picker's tooltip and spoken name.
- **A practice page can take the Player's shape (owner, R42: "refactor the chords page from practice in the style of
  the songs player"):** the keys edge to edge, the subject as the title, one floating bar, sheets like the Player's; a
  page's views sit in the title's place (`TitleTabs`, owner 2026-11-13: "yes"). Spec `design/specs/practice-chords.md`.
- **Never: a practice page turned into a long builder of chip rows (owner, R42: "no, the previous layout directions
  were better"):** Chords keeps the keys, the chord, the views and a bar at the foot.
- **What matters is on the first screen (owner, R42: "the staff is very important and now the user needs to scroll to
  see it fully"):** before a publish, check that the page's main pictures are whole above the fold on a phone; make
  room by dropping what repeats them (a facts card beside a staff that says the same) and drawing only what is in use
  (one staff for one hand).
- **A choice opens a real drawer (owner, R42: "I want the chord edit options to get real drawers"):** no floating menu
  under a control on a phone; a bottom sheet with grabber, title and Done, the pick applied at once behind it; a
  titled popover on a laptop.
- **Off is a switch; a sub-choice lives in its parent's card (owner, R42: "I dont want a fourth option I want to be
  able to show them from the 3d keys options … research more how a off options should be made"):** never "Off" as one
  more tile beside the views, and never a combination ("3D with hands") as its own option. A switch turns the thing on
  or off (Apple HIG, NN/g); the chosen radio card holds its own switch.
- **Text never touches its control's edge (owner, R42: "these piano table options still have padding issues. use
  proper skills"):** the layout check fails any label under 6px from its control's edge; a row whose segments do not
  fit beside its label puts the label above.
- **A setting works in every view (owner, R42: "I dont like the labels settings and that they are only available in
  2d"):** Labels draw on the 3D piano as on the 2D keys.
- **A value never reads as a command (owner, R42: "on the close voicing it looks like a close button"):** check every
  value a control can show for a word that reads as a command (Close, Open, Off, Back, Clear).
- **A control shows what it does (owner, R42: "be more creative and clear … ux ui best principles"):** R.H./L.H.
  chips and a 123 toggle were not understood; no abbreviation or bare icon where a word and the result fit.
- **Name the result, not the mechanism (owner, R42: "what bass only means"):** each hand shows the chord it plays
  (G + B♭maj7).
- **Hands belong at the keys (owner, R42: "I dont like it, be creative and think outside of the box"):** of a hand
  diagram beside the staff, however correct its numerals: the hands lie under the keyboard and each finger reaches its
  key (flowkey, the courses app). When a correct drawing is still rejected, change where the thing lives, not its
  styling.
- **Hands is a menu button, not a row (owner, R42: "I dont like the hand controls and settings"):** no segmented row
  or cards on the page; one button by Play opens Both · Right · Left (flowkey). A choice about sharing notes between
  hands is a voicing.
- **A hand alone plays the chord, fingered (owner, R42: "I want to play the c major chord in left hand with its
  fingerings and not c g c"):** a setting named for a hand plays the chord in that hand; reduce only past what a hand
  holds. A setting lives where its effect shows.
- **The hand setting changes the voicing, as pianists do (owner, R42: "what relevance have the hands settings in …
  nineth chords and bigger … research the transcriptions"):** research the owner's transcripts before the web.
- **Voicings checked against the owner's transcripts (owner, R42: "check that our current are correct are match the
  researches"; "leave out the alt"):** every voicing cites a transcript; Rootless on a dominant takes the 13th, not
  the 5th. Spread, So What, Kenny Barron and Upper structure are offered, greyed where the chord does not take them.
- **Scales in every key with a key signature (R42):** 15 per scale, spelled for the key, never D♯ major.
- **A chord sits where a chart puts it (owner, R42: "why some chords like the f sharp are shown one octave lower"):**
  root position starts in the octave from middle C for every root; no hidden register rule.
- **An extra note is a chord with a name, picked from the one list (owner, R42: "I dont like this add a note how this
  looks, and is not understandable"):** no add-on chips beside the chord list, no avoid notes struck through; C7♭9 is
  a row in Altered, as iReal Pro lists qualities.
- **The inversion is a still choice of the bass note (owner, R42: "I dont like this tab switch, be more creative and
  think outside of the box"; "not understandable how it moves"; "it still moves too much"; "better"; "I dont like …
  remove them"):** an inversion is invented from the music; its controls stay put and only the selection changes; the
  slash in the name wears the bass note's colour; no small staffs over the choices and no "Bass note" header. Rejected
  for it: a segmented track, ‹ ›, a stepper pill, a pull-down, a ring, a moving stack.
- **Choices one tap away, named by what they give (owner, R42: "make the inventions easier to switch"):** a pull-down
  that hides a few related choices is two taps too many: show them side by side, each with its result (Root Cmaj7 ·
  1st Cmaj7/E). Notes are set as a theory table sets them (note over role), not dots with words. Research outside
  sites too (musictheorylessons.net), not only piano-data.
- **A heading is text, not chips and pills (owner, R42: "I dont like inversions and the chips how they look"):** the ♭
  in a chord name is set as music. Never ‹ › for the inversion, never filled note chips.
- **Show the choices, don't hint at a gesture (owner, R42: "the chord root switch looks interesting but you could
  improve it and make more clear"; "no I don't like this"; "this icon look like reset and is misleading"; "now it can
  be interpreted as the c can be called c sharp"; "is this a permanent or just a tooltip"):** never widen a segment
  into sub-buttons; no turn arrow for a choice (it means reset or reload); a hidden gesture's action is named in words
  (a glyph or "or" is read as something else), in a tip gone for good once the gesture is used.
- **Play centred, alone, honey kept; a bar label never cut (owner, R42: "the play button is too appealing …
  centered"; "no revert the play button color"; "now the names get cut off"):** Play is one centred capsule in its
  honey tint. A bar label is never truncated: measure the longest name in the runtime.
- **No filled button inside a bar; groups of glass, one tinted primary (owner, R42: "I dont like how this yellow button
  looks inside this toolbar. research the apple guidelines"):** Apple iOS 26: grouped glass items, the one primary
  action prominent in its own group.
- **Arrows sit beside the words they change; one action with a choice of how is one split button (owner, R42: "the
  inversions can be interpreted as go to next chord … I'd put the play together with the arpeggiate"; "the keyboard
  settings should be like separate from this play chord"):** [▶ Play chord | ⌄] with Block chord · Arpeggio; the bar
  is the sound only.
- **A bar follows Apple's toolbar (owner, R42: "apple guidelines provide more guides to toolbars"):** at most three
  groups, each a capsule with concentric items; text only where no symbol can say it (a chord's name); one tinted
  primary action. A switch of views is an equal-width segmented control of nouns, placed above what it switches.
- **Group by what a control changes (owner, R42: "block chords or arpeggios change the player but they are in separate
  groups"):** a choice sits in the same group as the action it changes (Play beside Block or Arpeggio): proximity,
  common region, similarity. A chord's inversion is written in its name as a slash chord (Cmaj7/E).
- **A page's bar holds its actions, not its settings (owner, R42: "i dont like the bottom bar of the chords page …
  remove all the redundant things"):** what you choose sits on the thing it changes (the chord's name opens the
  chord). One control per choice.
- **An icon alone is not enough; words beat symbols (owner, R42: "make more clear"; "not all icons are very
  clear"):** a switch of views is words; a bar's buttons carry a caption under the icon; an icon draws what it does
  (stacked notes for a block chord, rising notes for an arpeggio). Only ‹ ›, Play and Back stand alone.
- **Corners nest; a chosen tab contrasts (owner, R42: "the inner corners doesn't match the roundness of the outer
  corners"):** an inner corner is the outer radius less the inset (a pill in a pill is a pill). The chosen item of a
  switch is filled in ink with white text, never a faint tint; tabs are named for what they show.
- **No setting twice on a page (owner, R42: "we have now duplicate settings"):** before publishing, list every control
  with its one home; a second control for the same choice goes (Chords: block or arpeggio one choice, the piano's
  settings only behind the Piano button).
- **Moved means removed from the old place too; a control lives on what it controls (owner, R42: "you didn't remove
  the old settings"):** the keyboard's settings sit behind a keyboard button; a gear left with one group goes.
  Fingering belongs on the staff beside the notes, not in its own view.
- **A setting sits on what it changes; practice sits on the page (owner, R42: "the staff settings are not very good …
  the practice in the player are too hidden"):** the ways to practise a chord are rows on its page. A bar holds one
  prominent action (Apple HIG).
- **A setting must earn its place; draw notation as engravers do (owner, R42: "why do we need them … this setting is
  also weird"):** piano gets the grand staff with no clef choice. A switch whose effect contradicts the page (a
  left-hand root under a slash chord) goes.
- **Chords' settings live where they act (R42):** Fingering in the Chord sheet after Voicing; the keyboard button at
  the header's right.
- **A keyboard's settings are the Player's Keyboard panel, everywhere (owner, R42: "I want like a piano settings like
  the player does. and in the header remain all other settings"):** the keyboard's button opens the tiles, Keys and
  the piano's links; the page's own settings stay apart. Never mix the two in one sheet.
- **A setting lives with the picture it changes; one label per key (owner, R42: "I dont like these fingering settings
  … where can we put them"):** what a key reads is one choice (Synthesia's Key Labels), in the Keyboard panel; the
  staff's finger numbers under Staff (Roland's notation settings); the hand that plays is its own row, not a
  fingering option.
- **A label on a key is one type step above its neighbour, not a headline (owner, R42: "why the fingers numbers look
  so big"):** 14px on a white key over a 12px name.
- **Fingering as printed charts set it (owner, R42: "look at the examples where the fingering should be"):** Vita
  Piano: a number beside each note, right of the chord, the left hand on the bass staff; fingering changes with the
  inversion.
- **The 3D piano plays (owner, 2026-11-15: "the 3d keyboard should also be interactive"):** on the Chords page and the
  Chord player, a press on the live 3D keys finds the key under the finger from the stage's own projection (a black
  key's top first, then the white key's), sounds it and holds it down in the pressed colour until the finger lifts, as
  the 2D keys do. One implementation in the shared stage (`piano_sheet.py`'s `HANDS3D`); the stage reports each key's
  corners (`pthands.bundle.js`, `__ptProj`).
- **Chords' 3D keys 8 under the bar (2026-11-19):** on the board as in the app, with no spacer after the bar (no
  control reserves space it does not use); the 2D keys of the other pages stand 8 under it too.

### Practice's overview and libraries

- **Practice ordered by relevance (2026-11-05):** learning before tools, with a clear purpose; the Metronome's
  settings in place as Chordify's; tools' settings never a single-option page or a redirect to app Settings; the
  Chord player simple, Apple-like, its drag and drop working (memory-palaces' fix); selection popups that say what is
  selected and why; the libraries editable like Songs, the built-in ones too; content kinds never mixed (patterns,
  method-book lessons, songs); Continue useful or gone; the sidebar like Claude's.
- **Grouped rows with a picture, a name and a line; no strip hides options:** a key picker and menus.
- **Every Practice page has its own settings;** the app's Settings holds only what is app-wide.
- **Every control says what it belongs to:** "Root B" says of which scale; octaves are a stepper; formulas are
  computed; hands drawn as real hands; no half-empty top.
- **The overview takes the library's row shape (loop):** each group a heading over one card of rows on a phone
  (`PlaceRow`: a 44px wash tile, the name bold), large-tiled cards on a laptop.
- **Practice's overview as its board (loop, 2026-11-19):** the bar is Search alone; the Tools have their section on
  the page and no bar holds a Tools menu. The first heading stands 22 under the title. A board's fold pass matches the
  heading row as written, so a spacing change never drops the folds.
- **The tiles in the board's paints (loop):** the drills sage, the jazz books sky, the Chord player honey, and the four
  tools on the page's quiet fill (`plain`), the Tuner's needle in copper and the circle's C wedge in honey.
- **The libraries take Songs' row shape (loop):** Exercises, Accompaniment and Progressions show one search with Sort
  and filter (the sort first on a phone), place chips All · Favourites · Recently used · Mine, each book or style a
  heading with its count that folds, its rows in one card with hairlines: a 44px tile, the name bold over one line
  ("I – V – vi – IV"), the level, a ♡ one tap; More only under a mouse. No chord chips or description line on a row; a
  progression's character is still found by the search. One `HeartToggle` for every library's ♡.
- **A library row's level in words (loop, 2026-11-15):** "Intermediate", as the Level filter names it, never pips and
  a number; on a phone it leads the row's line ("Advanced · Eight notes…") so a long Russian title keeps its width, in
  the laptop table its own column.
- **Recently used in the Practice libraries (loop, 2026-11-15):** the last eight rows opened, newest first, kept per
  library (`pt-practice-library` v3); a chip after Favourites and a place in the laptop's tree once anything was
  opened; at All the last three lead the page above Favourites. An exercise's, a pattern's or a progression's page
  marks it as it opens.
- **Progressions' rows as their board (loop, 2026-11-19):** each progression's picture is its chords as columns on
  the card's paper in their roles' paints (tonic, predominant, dominant), 28 tall and 2 apart in a 44 tile ringed by
  the line; its key (Major, Minor) at the row's right on a phone, as the laptop's Key column.
- **Accompaniment's rows show how each pattern plays, in lilac (loop, 2026-11-15 and 2026-11-19):** a pattern's
  picture is its bar's roll in small on its lilac tile, the right hand in ink over a faint line, the left in the
  lilac's ink under it (`PatternTile`, drawn by the page from the pattern's sample), the learner's own patterns too;
  one thing in one paint, as Accompaniment's own tile on Practice.
- **The ♡ beside a page's name is bare (port, 2026-11-19):** a progression's, an exercise's and a pattern's heart is
  one kit part, `NameHeart`: a 44 target, the 22 heart in soft ink, filled crimson once a favourite; never a glass
  circle (the bar's surface on content).
- **Sections fold on every overview (2026-11-19):** Learn's Levels, Courses, Made by you and Profile's Last 7 days,
  Practice history, Badges and Achievements are each a `FoldSection` with a remembered `useFold`. The fold's heading
  is the boards' value for value: a 24 line in a 44 reach, the chevron 18 at stroke 2.2 in ink at 55%, the body 12
  under the line.

### Scales, Intervals, progressions, patterns and exercises

- **Scales (owner):** fingerings as the printed books give them, more kinds, Hanon 1–20, a tempo ladder.
- **Harmony (owner):** draw the roles and moves on the chords (a Function · Root motion switch changed only letters).
- **One title picker, Chords' and Scales' (loop, 2026-11-19):** a name made of its pickers is the kit's one part, 44
  serif (56 on a laptop), 54 tall, 12 in at the start and 8 at the end, its one faint up-down chevron 8 from the
  name. Scales opens at 72 BPM, as its board.
- **Scale settings is the board's one group of rows (loop, 2026-11-15, the Scales board's `SC_SET`):** Fingering a
  segmented row, then Start on, Compare with and Rhythm as rows with their value and a chevron, each opening its list;
  On the staff in its own group below. Never labelled boxes.
- **Keys named as the boards name them (loop, 2026-11-15):** where a page has no Labels setting (the Chord finder, a
  progression, a pattern) a chord's keys wear their paint and the note's name alone (`nameMark`), the degree left to
  the tiles and chips; a page's keys grow to every key they light, never shrinking, so a chord found from A3 keeps its
  root on the keyboard.
- **Scales' and Intervals' keys as their boards draw them (2026-11-19):** Scales stands a fifth under the run's first
  key to a twelfth over it on a phone (C major: G3 to G5) and an octave under to three over on a laptop (C3 to C7);
  Intervals a fifth under its lower note to an eleventh over (a compound one a tone under to two octaves and a tone
  over) and the same laptop span (`keysAround`, an end on a black key moved down to its white). The keyboard grows only
  for a key outside its range, a range that fits the view opens edge to edge, and Scales' keys are the run's lit
  octave, not the left hand's too.
- **An exercise's, a progression's and a pattern's keys as their boards (2026-11-19):** an exercise a fifth under its
  first key to a twelfth over on a phone (five-finger: G3 to G5), an octave under to three over on a laptop (C3 to
  C7); a progression C3 to C5 and C2 to C6; a pattern C2 to A4 and F1 to C6. Where the music reaches past the phone's
  range the keys grow and scroll, never cutting a lit key.
- **Intervals as its board, at every width (port, 2026-11-17):** the keys a band edge to edge, 28 over one centred
  column 880 wide at most (name and ⓘ, the music card, every interval in one grid of seven, 24 apart); no tabs, no size
  line, the ⓘ holding the meaning, Down and Inverts to. Scales' keys are one band on a laptop too, with no card.
- **Intervals' staff holds still (loop, 2026-11-19):** the staff stands in the board's picture, a room 238 by 102 of
  its units with 7 between the lines, so it grows with the width (159 tall and 11 between the lines on a phone, 240
  on a laptop) and holds still whichever interval it shows. The tiles' names and semitones and the Simple and Compound
  heads at normal line height.
- **Modal progressions (loop, research 3.4, 2026-11-17):** the Modal style holds Dorian i–IV–v–i, Lydian I–II–vii–I
  and Phrygian i–♭II–III–i, each "… progression" (a Phrygian cadence is iv⁶–V), with Mixolydian's and Aeolian's; the
  walk-up is also named the Mario cadence.
- **A key walk is named as musicians name it (2026-11-18):** a progression's Setup chips are the Player's own words
  (One key · Chromatically, rising · Circle of fifths, rising · Circle of fifths, falling) under the heading Keys (en
  Keys, ru Тональности); the title names only the key, and One key counts Chord 1 of 4.
- **A progression's page as its board (loop, 2026-11-19):** no sentence under the staff restating its tiles; the about
  line and the tiles' numerals and chords at normal line height. Tonic · Predominant · Dominant stand alone under the
  tiles, with no ⓘ. Edit on a built-in progression stays a content editor's alone.
- **Passing chords as the board's rows, one column on a laptop (port, 2026-11-19):** one card of the walks' play rows
  (Play's circle, "D7 into G" over its why) for the row's first change, with no pair picker or In the key only switch.
  On a laptop the page is one centred column 880 wide, the practise rows after the music (`PlayRow`, `RowPlayLine`).
- **A progression's songs and its other ways as the board's rows (port, 2026-11-19):** Songs with this progression is a
  14px ink heading over one card of link rows, each the song's name with its bars in Soft Ink and a chevron (no tile, no
  chords line); under it its own card, Open in the Chord player and Make your own from it (the typed line page, its
  fields open; not on a line already typed). `GroupLink` takes a link as well as a sheet's button.
- **A pattern's keys show its chord (loop, 2026-11-15):** a pattern's page marks C major's tones, C · E · G, in the
  chord-tone paints over its bar of C; a song tune stays unmarked. A key's name label ("C4") keeps one line.
- **A pattern's page as its board (port, 2026-11-15 and 2026-11-19):** the name, its bar on the grand staff with its
  one line, then Practise in the Player (In C major round and round, and the walks through the keys, the
  progression's own rows; a tune's pattern in its song), then Used in, a small heading over one card of rows folded
  after five with Show all n. No The hands' card, no "Over a bar of C major" caption and no floating Practise; Play's
  menu says what it plays over. On a laptop, one centred column 880 wide.
- **A pattern's line names its book alone (loop, 2026-11-19):** "Called to Play", never "Built-in" (a word no learner
  uses) or a level the data does not hold.
- **New pattern as its board (port, 2026-11-19):** the name, how it plays as a piano roll (the right hand amber over
  the line, the left blue under it, a line on every beat; `PatternRoll`), then each hand's figures as chips under
  their family's name, Cancel · Save at the foot; no dropdowns, no staff card with its Play, no keys at the foot. On a
  laptop the name with Cancel · Save and the roll are a band across the top, the two hands side by side under it. A
  chip with a long name truncates within the row, never past the screen (`ChoiceChips`).
- **A pattern's style chips reach 44 (loop, 2026-11-17):** New pattern's and a pattern's hand chips are the kit's 44
  chips, 8 apart, as every chip row on a phone (Fitts).
- **An exercise's opening bars print plain (port, 2026-11-19):** no key's chord over bar 1 and no 4/4 on a drill's
  line (A41); its tap bands go by the bars' numbers.
- **A drill's Root is the one root picker (loop, 2026-11-17):** Walk the chords and the Chromatic walk use the kit's
  root grid, all twelve roots in two even rows of six, as Intervals, a progression and an exercise do; never a wrapped
  row of chips.

### The tools

- **Metronome (owner):** BPM large with −10 −1 +1 +10, a slider, Tap tempo, sound and meter, one Play; beats you set
  (accent, normal, silent), any meter, subdivisions, recorded sounds; one engine for the page, the Player and the quick
  metronome.
- **The Metronome's settings in one home (round 63):** no gear on its bar, as on the Tuner; its rows under the beats
  are Time signature, Subdivision, Sound, Volume, Flash on the beat, Speed trainer, Silent bars, by how often they are
  wanted (CLAUDE.md: each tool's settings in place; one home per setting). Flash on the beat is a honey wash over the
  screen on each beat, opacity alone, none under reduced motion; Volume runs 10 to 100%, every click and drum scaled;
  no Count-in, a metronome alone having nothing to count in to; the rows sit 24 under the beats, never stretched.
- **The Metronome's sound is a Woodblock (loop, 2026-11-15):** named as the board and a drummer name it, "Вудблок" in
  Russian, never "Click".
- **The Metronome as its board, measured (loop, 2026-11-19):** the slider runs 20 to 300; the tempo's word stands 8
  under the bar, the slider 20 from the tempo and the beats; a beat's number 12 semibold, paper on the accent; every
  floating piece's word 12 semibold and the floating Start 17 bold. The tempo's figures are tabular (a value that
  changes in place) and the word over them (Allegro · BPM) at normal line height; the Player's tempo sheet shares the
  part.
- **The Tuner's states as its board (loop, 2026-11-19):** nothing heard is a faint dash with no octave, Listening in
  soft ink and the needle at rest in the line colour, Play or sing a note under the arc; a heard note hides that line.
  No microphone is the kit's one empty state (No microphone, Allow the microphone in the browser to use the tuner.,
  Try again in honey) in the readout's place, filling the column with Reference pitch at its foot. The note stands 24
  under the bar, 168 on a laptop with its 720 arc, and its row 32 under the arc.
- **The Tuner's No microphone placed, and one card edge (loop, 2026-11-19):** on a phone Reference pitch ends 40 above
  the screen's foot, the empty state centred over it; on a laptop the state stands in the column, 40 around it, its row
  32 under it. The kit's empty state takes EMPTY's values everywhere: the title 18 at normal leading, the way out 16
  under the line and 12 apart. Every card's edge is the kit CARD's ring, taking no room: `card` is a ring, its
  overrides `lg:ring-0`, `hover:ring-input`, the Summary's current chord `ring-foreground`.
- **The Chord finder as its board (loop, 2026-11-19):** the chord's name in the book serif, 44 bold on both sizes; its
  numeral leads the key picker, Imaj7 in C major, that key's one home, and is not repeated under the name; with no
  chord held the picker reads "Spelled in C major"; the line under the name at normal line height; its rows are the
  white ringed card; on a laptop one centred 880 column with the rows under the notes.
- **The Chord finder's values as its board's chips (loop, 2026-11-19):** Also read as and Played are the kit's
  `GroupChips`, each value a 32 sand pill 8 apart, a reading reaching 44 by its `::before`; the group 12 top and foot;
  the chord's tones at 24.
- **The Chord finder's keys as its boards draw them (2026-11-19):** C3 to C5 on a phone (15 whites at 26.8), C2 to C6
  on a laptop (29 at 50.4). `PinnedKeyboard` takes the range it starts from (`least`), grown as a chord needs; a
  fitted white may reach 52.
- **Practice pages' keys 8 under the bar, floating bars on the safe area (loop, 2026-11-19):** on the Scales,
  Intervals, Progression, Pattern and Chord finder boards the keys stand 8 under the bar, as on Chords and in the app;
  the floating bars stand on the phone's 34 safe area.
- **The Circle of fifths as its board, one focus (loop, 2026-11-19; the board's ruling "the page has one focus"):** the
  key's name (the serif, 22, 36 on a laptop) and its signature, at normal line height, stand in the wheel's empty
  centre; no "relative A minor" line and no chord tiles under the wheel, since the wheel lights the relative minor and
  the key's chords and Scales and keys holds the chords with their keys drawn. The wheel is the page alone, 370 on a
  phone (its 16 gutters kept) and up to 640 on a laptop, centred in the board's room 24 under the bar and 120 above the
  screen's foot. The honey play piece pads 24 a side (Play the chords 200, Start 176).

### Runs and results

- **A chord run's music on the paper (round 63):** in the Player's chord run (`PlayChord`, `PlayChordLaptop`) the
  staff is the page's subject, never in a lone card (edge-lines law 3); on a laptop it is set larger (zoom 1.35, 1018
  wide with its progress bar) and centred in the band over the transport; on a phone its cells widen to 84 so staff
  and progress bar share both edges.
- **A run's results, tidied (round 63):** the stat tiles carry the same three rows each (the figure with its unit
  quieter, one line of context, the label), 16 inset and 16 apart on a laptop, never a label pushed to the tile's foot
  by a stretch; Timing reads "9 on time · 2 early · 1 late", Tempo "72 BPM · In Wait mode"; The run stands on the paper
  under its heading, on the column's edge. `PlayChord`, `PracticeResult` and their laptops.
- **A run's Setup opens from its button, and Start starts (loop, 2026-11-17):** on a laptop the Setup of walk the
  chords, the chromatic walk, a progression and an exercise rises from Setup, over the empty middle (a tall one
  scrolls under the staff), with no Start, since Play stands beside it. On a phone the sheet covers Play, so its foot
  keeps Start, and Start starts the run, never an Apply named as an act it does not do (closeness of action and
  object; Von Restorff).
- **Check's Hint reaches 44 (loop, 2026-11-17):** as every target on a phone (Fitts).

### Across the app

- **The app's tab bar is a symbol over a word (owner, R42: "i don't like the bottom bar … of the app"; "did you
  research the apple guidelines"):** each tab the app's own filled icon over its name, the current place in a lens;
  content peeks softly through the glass (scroll-edge blur). Read a guideline in full before citing it.
- **No dim under what floats (owner, 2026-11-19: "remove this dimming across the floating controls. is should be no
  dimming like the artifact does"; "i dont like this dimm under the floatign actions, fix this"):** no gradient fades
  the page under a page's floating pieces or the phone's tab bar; only an open dial's scrim, which a tap closes,
  dims. The bars, the tab bar, the floating actions and bars cast a tight lift (0 1px 2px and 0 2px 6px -2px, ink at
  10%; the kit's FLOAT, `--elevation-float` in the app: `glass`, `glass-honey`, the + and the mini actions, Back to
  playhead), never a pooled three-layer shade, and a pointer over the + does not deepen it. The same lift on everything
  that floats: Songs' selection bar, the lesson editor's floating toolbar, the score editor's selection actions and
  palette, the Player's annotate bar and a trainer's Start. Sheets, menus and dialogs keep their shade.
- **Every bar button its own glass circle, 8 apart (loop, 2026-11-19):** never icons joined into one capsule (Profile's
  bell and gear stand apart). The Player's and editor's view pills keep their own segmented glass.
- **The transport's captions at the 12 floor (loop, 2026-11-19):** Play, Loop, Both and 3D under their icons are 12
  at normal line height, as the type floor ruled.
- **Spacing on the scale across Practice (round 63):** a laptop card drops an empty third line so its insets balance
  (16 and 16); every chip row's pills are 36 in a 44 target (4px rings, -4 margins), the boxes 12 from the search and
  the heading and 16 apart; a library's fold heading (Songs, Progressions, Accompaniment) sits 4 over its card; the
  Chord player's sections stand 16 apart; on Intervals the interval's name sits 8 over the card it names and 24 under
  the keys (a heading nearer what it heads than what is above, edge-lines). Scales keeps 16 under its name, which is
  two picker pills, not a heading.
- **Every gap on the scale (2026-11-17; `design-consistency`'s spacing audit):** a generator's 6, 10, 14 and 18 gaps go to 8, 12, 16 and 16
  (a chip's icon and word, Explore's saves, a public song's facts, the playlists' cards, the theme thumbnails, the Add
  row at 12, the song page's facts column, the Learn courses grid, the practice pages' left column). The 6 left in the
  boards is the drawn iPhone's status bar.
- **Focus leaves by the bar, never over the keys (owner, 2026-11-17: "the focus mode and the other features from the
  design. improve them"):** the sidebar's head holds its toggle and Focus (its name stepping to 18 on one line so both
  fit). Focus hides the sidebar and the side panels of content (the Chord player's chords and styles, Songs' library
  pane), never a page's own list of sections (Settings', which holds its Back and title); the screen and its docked
  keys and transport take the window. Exit focus is the bar's first button while Focus is on, a 44 glass circle before
  Back (or the title), its tip "Exit focus (Esc)", never a capsule over the keys; Esc leaves; it lasts the session.
- **A route state's title belongs to its line (loop round 63; edge-lines, a heading nearest what it heads):** Page not
  found, This screen could not open and offline: the title 16 under the mark and 4 over its line, the ways on 20
  below; the board's 72 yellow tile, 18 title and 15 line.
- **The Streak calendar's card holds its month in its middle (edge-lines, balanced insets):** the foot is 4, the last
  row's cells 8 from the edge as the arrows are (Streak, StreakLaptop, and the app).
- **Learn's rows 80 tall (loop, 2026-11-19):** a level's, a course's and the learner's own rows on Learn take 80 (the
  board's 64 of content with 8 above and below), as Practice's overview rows.
- **Songs' playlist names at the board's size (loop, 2026-11-19):** a playlist's name 16 and its line 14, both at
  normal line height (the Songs board's PLAYLISTROWS).
- **Songs' search 8 under the title, its shelf 32 under the search (2026-11-19):** on a phone, as the board.
- **The status bar in the header's colour; notices from the foot (owner, 2026-11-28):** the installed app's status bar
  takes the header's card while a full screen's phone header shows; notices (a new version ready) stand at the foot with
  the toasts and rise from below. Never a status bar in another colour than the bar under it, or a notice from the
  top.
- **A class's text size holds beside a colour (loop, 2026-11-28):** `cn` knows the theme's text sizes (`text-footnote`,
  `text-subhead`, `text-place`, `text-name`) and corners (tile, thumb, mark, keys), registered in `shared/lib/cn.ts`,
  so a size beside a `text-*` colour in the same call is never dropped.
- **A class that never applied (loop, 2026-11-28):** the computed style, not the class list, is what a port measures
  (the Chord player's ☰ shadow class lost to the popover's own `layer-shadow`). Never a value called ported because the
  class is in the source.
- **A note that says level, measured (loop, 2026-11-28):** never an alignment claimed in a comment and not measured.

### The Chord player

- **Chord player (owner):** Musicca's controls and options, with the best free sounds.
- **The Chord player exports, opens on the last sheet by its name, and keeps up with a long song (owner, 2026-11-21:
  "make me export, and that it opens in the last opened and improve performance"):** Export MIDI writes the band once
  through as a Standard MIDI File (the meter and tempo's track, then Piano, Bass on General MIDI's bass program, Drums
  on channel 10, a part turned off in Settings left out, the piano's swing written in; named "Song (130 BPM).mid");
  Export chart writes the chart as text (title, key · time · tempo, each section under its name with ×n, four bars to
  a line between bar lines, `B♭:2` for a chord shorter than its bar). A song or a progression put in hand keeps its
  name (the store's `scratchName`): the bar, the recent sheets' menu and Save as name it, and the Chord player reopens
  on it from Practice or a reload. The chart is drawn as memoised sections and boxes held by stable acts, sections
  shared from one reading of the text to the next, the drag sensors held for good, and a long song is timed for long tasks
  (the 112-bar Isus s-a născut). Every download's name passes one `fileTitle`.
- **The Chord player imports a chart (owner, 2026-11-21: "and import"):** Import chart… comes before the exports: a
  text file of the chart as Export chart writes it (or typed by hand: a title, `F · 4/4 · 130 BPM`, section names in
  English or Russian with ×n, bars between bar lines), or the app's one-line form, is put in hand under its title (else
  the file's name) at its tempo, with Undo; a file with no chords says "No chords could be read from junk.txt" and
  changes nothing. Export then Import gives back the same chords, tempo and name.
- **The library's Songs are the app's songs with chords (loop, 2026-11-28):** its 85 songs with chords, by collection,
  each opened as a sheet from its chart; Voi cânta among them. Not asked in words: found because the owner plays it
  there.
- **Start is Play, from the chord picked (owner, 2026-11-28: "doesnt start from where i select but always start from
  the last two chords"):** the Genos row's Start played the stand-in's Intro (the sheet's last two bars); one act, one
  implementation.
- **Duplicate actions (owner, 2026-11-28: "check whether we dont have duplicate actions"):** the section's sheet does
  not loop the section (the bar's Loop does), ☰ does not open the transport's Playback options again, and the
  laptop's metronome button is the click alone, on or off, Count-in set only in Playback options. Each act has one
  home. Never a row or button whose act another control on the same screen already does; list every act on both sizes
  before a port is called done.
- **☰ and its places, drawers with Back (owner, 2026-11-28):** the phone's ☰ is a bottom drawer and each place opens
  in it with ‹ Back and Done; no Chords place repeating + and Suggested chords; Audio sits in Playback options on both
  sizes. Never a phone menu's places as pages, or the parts' sound apart from Playback options.
- **One key, one act (the loop, 2026-11-28):** Space plays, as in the Player, and never also holds the pedal; the
  board's Shortcuts opens the real list. Never one key bound to two acts on one screen, or a board naming a shortcut
  the app does not have.
- **A chord's name never cut (owner, 2026-11-28: "but this is the problem with the chords player no with the grid";
  "fix first the croped cords"):** a name shrinks to fit its tile, down to 12, and a beat's tile takes a 4 inset; a
  beat column is never narrower than its names at 12, the raised part is never clipped at the top. Before a name
  falls to the 12 floor, its row takes fewer bars (at 744 two bars a row at the chart's 21; on a laptop a one-beat
  chord's columns take the room for 21 first). A grid's count follows the width it has, never the layout shown. Read
  which screen the owner means before fixing (the Player's Grid was fixed first by mistake). Never an ellipsis on a
  chord's name where a smaller size would show it whole.
- **The chart looks ahead; the keys on a phone on its side (the loop, 2026-11-28):** playing, the sounding chord keeps
  two rows of room under it, never kept just above the keys with nothing ahead in sight. On a phone on its side the
  keys dock 80 high.
- **The Chord player's metronome and Playback options (loop, 2026-11-27, R77 port):** On is a click on every beat (a
  sheet field added later, so old saves read it off); Playback options is one white card of rows on both sizes, the
  phone's with the Metronome switch, since its header has no metronome; Randomize chords is drawn in the name menu and
  ☰. Edit layout and its page-layout store are gone, their save untouched on the device. The chord's sheet takes the
  board's white card and sentence-case Suggested chords.
- **The Chord player's Key, a key picked (loop, 2026-11-27):** the band's pill reads "A major" and opens the twelve
  keys (the kit's root grid), never a semitone stepper over "G major → G major". A flat key's chords keep their
  extension.
- **The Chord player's Tempo, the Metronome's (loop, 2026-11-28):** Tempo is the Metronome's face (`TempoSteps` at 40,
  its word and BPM, −10 −1 +1 +10, the slider 40 to 240) on both sizes. `TempoSteps` takes a `size` (the Metronome's
  large, a tool's small).
- **The Chord player's styles by family (loop, 2026-11-28):** the app's catalogue under family heads, the feel (swing,
  3/4) only where a style departs from straight 4/4; never invented styles.
- **The Chord player's phone pages as the boards, and a switch in the boards' green (loop, 2026-11-28):** Chart's Time
  signature is a head over the five meters, as Written as; MIDI says Keyboard and how to connect one. Every switch is
  on in grass-deep #44684A by Day (sage #7fb685 kept by Night, where grass-deep would sink into the paper).
- **A phone's pages at a finger's size (the loop, 2026-11-28):** on a phone the pages' heads and rows are 16 and 16 in,
  never the laptop panel's 15 heads and 15 rows 12 in.
- **The Chord player's ☰ as its board, measured (loop, 2026-11-28):** its rows end in an ink → (`FROW`), their parts
  16 apart, set values at 16 tabular, MIDI with its value (Not connected); the board's link and the arrows to and from a
  line for Share, Download and Upload, Music for Chords; the progressions after their own hairline and Open in
  Progressions carrying its →. Its row glyphs at 24.
- **The Chord player's MIDI word and its popovers (loop, 2026-11-28):** MIDI with no keyboard says Not connected, as
  Settings, ☰ and the Player say. The band's popovers start at their pill's edge, are capped at 760 and scroll, and the
  Genos lamp of the chosen section wears the rail's wash with an ink ring.
- **MIDI's words at the board's sizes (the loop, 2026-11-28):** Not connected at 16 as the label beside it; the
  how-to-connect line 16 on a phone and 15 in the band's popover.
- **A picker's glyph, one on the canvas (loop, 2026-11-28):** a picker draws the up-down pair of a pop-up button, as
  the kit's select and the app's Select, never a single chevron down. The kit's ActionMenu takes `wide` (280) for the
  sheet's name menu.
- **A section's sheet without the head's acts (loop, one way to each act, 2026-11-28):** a section's name opens one
  sheet: Section ⇕, Duplicate section, the chord sheet's card and act; how often it plays, its variation and Delete
  stay on the head. Never a second door to the Genos marks, which their own chip opens.
- **A switch row is the kit's 48 (the loop, 2026-11-28):** never 56.
- **Two things, two glyphs, on the rail (loop, one icon one meaning, 2026-11-28):** the Genos wears keyboard-music,
  Shortcuts a computer keyboard. The rail's words are 600 chosen and 500 else, as the editor's.
- **New sheet starts at once, with Undo (loop, R38's rule, 2026-11-28):** "Started a new chord sheet · Undo", never
  "Start a new chord sheet?", board and app. A board's toasts have one key each.
- **One value, every face (loop, consistency, 2026-11-28):** Repeats says Until Stop wherever it shows; a new sheet has
  a one-bar count-in; toasts stand over the keys, never on them; every drag's grip is the kit's 18.
- **A new chord sheet saved from its name (the loop, 2026-11-28):** the name menu leads with the sheet checked and ends
  on Save as my chord sheet… (the kit's New form, Name and Save), on both sizes. The kit's ROWMENU takes an `html` row
  for a row shown in one state, so no menu's output is patched.
- **A pill's label one phrase (the loop, 2026-11-28):** a label with a value in it ("Genos · Main A") is one string in
  the board's state. Never text and a binding as siblings in a flex row with a gap.
- **A popover measured to its trigger (the loop, 2026-11-28):** a band popover's x is its trigger's, its y the band's
  foot plus 8, checked by numbers on board and app.
- **A panel's title on the chart's line (the loop, 2026-11-28):** the rail's head sets its title at the font's own
  leading, as the board's head and the app's popovers, in every rail panel, level with the chart's first section.
- **A spread bar strands its parts when wide (the loop, 2026-11-28):** from 440 the phone header's transport follows ←
  and the keys sit beside ☰. A bar drawn at one width is checked at the others for what drifts apart.
- **A rising layer clears the toast (the loop, 2026-11-28):** the kit's bottom sheet and the phone's ☰ close any toast
  as they open (one hook, `useClearsToast`, for every phone layer that rises); on the board the kit's state remembers
  the sheet a toast was raised over, and the phone's toast shows only over that one.
- **A form's Create is its last part (the loop, 2026-11-28):** in the kit's `NewSheet`, 16 under the form, round,
  sticky with the paper round it; never in a footer under a hairline.
- **An empty sheet's Play rests, on the board too (the loop, 2026-11-28):** a new sheet dims Play and reads Not saved;
  the kit's transports take a key that rests Play.
- **A segmented control's track rounds round its segments (the loop, 2026-11-28):** the app's `Segmented` track is 12
  round over segments of 10, everywhere. The panel heads take the font's leading.
- **The Genos lamps a finger's size (the loop, 2026-11-28):** 44 tall and 10 round on board and app.
- **A chord added comes up with its sheet, 16 over it (the loop, 2026-11-28):** "+" picks the new chord and opens its
  sheet; the chart takes the least scroll that stands the chord 16 over the sheet, and on a phone keeps room under its
  last rows while the sheet is open, so the last chord comes up too.
- **A popover opens over its control when the room under is short (the loop, 2026-11-28):** where its height would pass
  the screen's foot, as the boards' ANCHOR, everywhere a sheet pops over.
- **Repeats' bounds rest (the loop, 2026-11-28):** − rests at half strength at Until Stop, + at 8 times, board and app.
- **A sheet's acts as wide as their words (the loop, 2026-11-28):** each act starts at its words' width and shares the
  rest, never an even split that cuts Play from here.
- **A toast's place (the loop, 2026-11-28):** on a phone it stands 12 over the keys or the Genos row, and every full
  screen drops the tab bar's reserve; on a laptop it centres on the chart, beside the rail or the rail and its panel,
  28 up, over the keys docked at the foot where there are some (the app's `toast-foot`).
- **The Genos marks sheet in the board's heads; a laptop's sheet popover at its trigger (the loop, 2026-11-28):**
  sentence-case heads over segmented controls, 24 apart, in the board's order, the passes Main, 1st time. A laptop's
  sheet popover sits at its trigger's nearer edge, 4 under, 12 between its parts (POPOVER, ANCHOR). Never a sheet's
  choices in grey groups under a capital caption, or a popover fixed on the screen away from what opened it.
- **A long chart keeps Add section (the loop, 2026-11-28):** the chart's parts keep their height. Never a scrolling
  flex column whose clipped card can shrink; check every screen with the longest real content.
- **A toast in two lines (the loop, 2026-11-28):** every toast, app and boards, holds its words to two lines, a long
  name ending in …. Never a toast that grows with the name it quotes.
- **No Main lit at rest (the loop, 2026-11-28):** a stopped Genos lights no Main until one is set or pressed, the pill
  reading Genos. Never a board's default that a ruling has already settled otherwise.
- **A title that names what plays (the loop, 2026-11-28):** the Genos title names the Main the arranger plays, or none.
  Never a label read from a state nothing writes.
- **The Genos panel as its board (loop, 2026-11-27):** the strip in the rail's Genos panel shows no Compact or
  Minimize of its own there and keeps its title on one line; its lamp groups are sentence case, never capitals, board and
  app.
- **A section's Genos tag, never an empty chip (loop, 2026-11-28):** with Follow on and nothing set, the tag reads
  Genos in soft ink, ink once set, 12 in.
- **The docked Genos as its board (the loop, 2026-11-28):** over a laptop's keys the row is Start/Stop in words at 88,
  Main A–D filling the 560 row, ⌃ alone; never the phone's ▶.
- **The Genos card's padding and Try again (the loop, 2026-11-28):** 12 all round, Try again a quiet 36 pill at
  14/600. Never a recovery act shouting over the status it belongs to.
- **The Genos row at 744 (the loop, 2026-11-28):** it keeps the dock's 560, centred. Never a phone row stretched across
  a tablet with a gap in its middle.
- **A state worn as drawn (the loop, 2026-11-28):** the phone sheet's Draft and Live wear the board's colours (honey
  ink, a grass dot from the tokens). Never a colour on a board that no token holds, or a token the app leaves off.
- **Shortcuts, the boards' card on a laptop (the loop, 2026-11-28):** from the laptop width up, a centred card of two
  columns (640×284), never the phone's sheet of keycaps.
- **The board's Search opens the palette (the loop, 2026-11-28):** the rail's Search opens the app's search palette at
  rest (640×488). Never a rail place on a board that only toasts what it would do.
- **Lucide's check, not a ✓ (the loop, 2026-11-28):** the chosen style and sheet wear Lucide's check at 20. Never a
  font's symbol standing in for an icon on a board.
- **The chord sheet's pickers at the board's widths (the loop, 2026-11-28):** Root, Quality and Bass note at 72, 120
  and 136, the chevrons at the end.
- **The stepper's value as the board's (the loop, 2026-11-28):** the kit's `Stepper` sets no padding round its value (162
  wide), the value 16 on a phone's page.
- **Volume in place in Audio (the loop, 2026-11-28):** one Volume head over Master and each part's level, never a
  sub-page inside a panel (a second Back, the word twice); the slider's box as tall as its thumb (the kit's `Slider`).
- **The Chord player's Share as the board's (the loop, 2026-11-28):** one form: the head over View only · Can edit,
  Copy link 24 under, no explanation line; signed out, Sharing needs an account with Sign in; offline, "You’re
  offline. Connect to share." over Copy link, on both. Never a state the app shows that no board draws.
- **A sheet from a closing form stands at the form's opener (the loop, 2026-11-28):** Share after Save as my chord
  sheet… stands at the name, as its menu. Menus stand 4 under their button, board and app.
- **The board's sliders are the app's (the loop, 2026-11-28):** a level marked `data-level` takes the kit's 4 track and
  white 28 thumb, never a native range.
- **The Chord player's library drawn, its Delete with Undo (the loop, 2026-11-28):** All chord sheets opens the
  library on the board as in the app; a chord sheet's Delete goes at once with Undo. Never a menu row on a board that
  leads somewhere the app does not, or a question for a loss Undo can take back.
- **An empty list says so on the board too (the loop, 2026-11-28):** My chord sheets carries the app's empty line.
  Never a list drawn with no empty state.
- **The phone library a page (the loop, 2026-11-28):** All chord sheets on a phone is a page with ←, and no toast stays
  over a page that rises. Never a drawer with Done for a phone's page.
- **A form opened from a list keeps the list under it (the loop, 2026-11-28):** Rename rises over the library. Never a
  form that drops the place it was opened from.
- **The library on one edge (the loop, 2026-11-28):** its heads, chips and rows share one left edge, a row's wash
  reaching past it. Never three left edges in one list.
- **A tapped chord shows on the keys (the loop, 2026-11-28):** the chord picked (else the first) shows as a wash while
  it waits. Never a selection that shows nothing of what was selected.
- **The board's Undo undoes (the loop, 2026-11-28):** it takes back the last edit and rests until there is one. Never
  a live control on a board whose click changes nothing.
- **The Chord player's keys keep a phone's size and the chord in sight (the loop, 2026-11-28):** from 600 they keep a
  phone's 26 and show C2 to C7, scrolled to the chord; at 1024 the chord shown stays in sight. Never a fixed range
  filling a wider screen by growing its keys, or keys that light a key out of view.
- **Stop as it is pressed (the loop, 2026-11-28):** Play draws the board's square at once and the chord in full where
  it is shown. Never a button whose glyph and name disagree, or a press that answers a bar later.
- **The band at a finger's size on a tablet (the loop, 2026-11-28):** on touch each target reaches 44. Never a laptop
  band that a finger on a tablet cannot reliably hit.
- **A menu's hairline from the kit (the loop, 2026-11-28):** the kit's `MENUSEP` is the menu hairline, ROWMENU's too.
  Never a helper's output patched to reach a value another helper already holds.
- **Corners on the scale, by their names (the loop, 2026-11-28):** the bars are 8 round, never 6; the ☰ card and the
  rail's and ☰'s rows take the scale's names (sheet 22, thumb 10), never `rounded-[22px]`. Never a corner written
  outside the scale on a board, or a scale value written by number in a class.
- **A key hint, not a coin (the loop, 2026-11-28):** `Kbd` is the scale's mark, 4 round, on board and app. Never a
  primitive's corner left to a shadcn class that maps onto a larger step.
- **A gap off the scale on one size (the loop, 2026-11-28):** the laptop chart's bars stand 8 apart, as the phone's.
  Never a size's gap that leaves the 4/8 scale because the other size's was not looked at.
- **Strings nothing reads (loop, 2026-11-28):** a string no code reads is deleted in en and ru. Never a string kept
  after the screen that said it is gone.
- **A popover that climbs over its trigger (loop, 2026-11-28):** a band's popover stays at its trigger and scrolls in
  the room below, 16 above the foot. Never a long popover checked only on a tall screen.
- **A tab list is one Tab stop (loop, 2026-11-28):** the kit's Rail is one stop with ↑ ↓ Home End between its places,
  in the Player and the editor too. Never a role="tablist" whose tabs all take Tab.
- **Focus in sight and seen (loop, 2026-11-28):** Tab lands on a key shown, and the toast wears the app's outline.
  Never a Tab stop off screen, or a focusable layer whose `outline-none` hides the one ring.
- **A switch that moves when switched (loop, 2026-11-28):** what a switch reveals appears below it (Follow a MIDI
  arranger). Never content revealed above the control that revealed it.
- **A phone's chord sheet stands on the keys (the loop, 2026-11-28; Chordify's chord sheet):** the sheet that changes a
  chord never hides the keys that show it; it ends at their top, they stay lit and playable over its scrim. Any sheet
  over a screen whose picture is at its foot does the same (`SheetContent`'s `foot`).

## Sounds

The best free ones: CC0 (VCSL) for the metronome and kit, Salamander (CC-BY, credit in About) for the piano. Musicca's files
are reference only, but progressions are facts.

## PWA and touch

- **It feels like a real app:** no browser bubbles, loupe or callouts when installed.
- **The keyboard** swipes while a key is held, so no mini-map; it folds the same everywhere.
- **Fields stay above the phone's keyboard** as memory-palaces does it: field, label and buttons in sight, nothing jumping.
- **The Update button must work:** checked with two real builds.
- **Show what the device has:** Computer keys only on a computer.

## Navigation and bars

### Bars and Back

- **Compact bars:** "why the headers take like a half of the screen". One row.
- **Nothing under the bar:** "i dont like how this published is under the header it looks awful".
- **Titles are never cut;** two lines before an ellipsis.
- **Tabs that make a header taller are rejected;** a page's views sit in its content or take the title's place.
- **One place current:** "not such things as two highlights, this is bad ui".
- **Search is a palette,** never a page. **Back means up,** to where the learner came from, else the parent.
- **The pencil means one thing:** edit what the screen shows.
- **The title is in the bar, never an empty bar over it (owner, 2026-11-13: "I dont like that the header is occupied only by
  these two buttons no the right and the rest is just empty"):** the title sits at the bar's left, the actions at its
  right, one row, on every place and page, phone and laptop.
- **One bar on every board (owner, 2026-11-15: "the headers" inconsistent):** every bar's buttons are 44 glass circles
  8 apart (the kit's `IB`); Back is the same glass circle with a chevron at the leading edge, and a modal task (the
  Check, a chord run, Sign in) leaves by the same circle with a ✕ (`CLOSEB`), never a text "Close" or "‹ Explore" link;
  a word in the bar (Edit, Learned) is the glass capsule 44 tall (`TB`, `LEARNEDT`). A page that names itself large
  under the bar (a song, a lesson, a folder, the Chord player) has no bar title. A place keeps its large title at the
  leading edge (`TITLEBAR`). On a laptop the same bar, 40 in at its start (`LPAD`, `LTOP`). Apple HIG, Toolbars: "Use
  the standard Back and Close buttons … consistently implement it throughout your app". The Player's and editor's
  floating bar stay their own (`ScoreBar`).
- **One glass bar button; a sub-page's title after Back (2026-11-17):** every bar button is the kit's IB, a 44 glass
  circle with the line ring and the float's shade, 8 apart, Done and Tools the same glass as capsules; the bare `bar`
  and the separate `glass` variants are one, and a row's or page's own button (Restore, Restore all, Empty Trash) is
  `secondary`, never glass. A sub-page's bar is the kit's TOP: 56 tall, its title leading 8 after Back's glass (4 with
  none), 17 semibold, ending in an ellipsis, never centred (bars.md); a place's own page keeps its large title at the
  left (`TITLEBAR`), as an iPhone app's list and its pushed page differ. On a laptop `LPAD` gives that title 30 bold,
  12 after Back; on the page's paper with no line.
- **A Back on every page that is not a place, the glass circle (owner, 2026-11-15: "make proper back buttons where this
  is needed"):** no text links: Administration's Back on a laptop and an Explore shelf's Back are the glass chevron
  beside their title, named for where they lead ("Back to Settings", "Back to Explore"), as a level's and Courses' say
  "Back to Learn". The four places, Settings and Search keep none; the Player and editor leave by their bar's ✕.
- **One glass, every control, and bars with no background (owner, 2026-11-16: "look and research the apple Liquid
  Glass guidelines for when the buttons should be together or not" and "record the glass buttons rule for all buttons
  and the header background rule"):** one glass, `GLASSFX` in `kit.py`: the warm sheet at 86%, 24px blur at saturation
  1.8, the line as a 1px ring and the soft shadow, on every bar button, floating action, transport and view switch,
  phone and laptop. Apple's rules for grouping (Toolbars, Liquid Glass, December 2025) are the spec's rulings
  (`design/specs/bars.md`): Back or Close alone and leading; at most three groups; a text button never shares glass with
  a symbol; one honey action, trailing; glass never on content. Recorded in `DESIGN.md` (Placement) and
  `ui-and-mockups.md`.
- **The Player's bar is the editor's, with one Play · Edit switch (owner, 2026-11-16: "why the header in the player has
  background and the buttons are not glass" and "proper way to switch from the player to editor not like this two
  different controls in the editor and in the player"):** no band; Close a glass circle leading; Play · Edit one glass
  capsule where the editor's stands, the same pixels in both, each half 65 wide so nothing moves; the trailing group
  View · Settings on a phone, the four views beside Settings on a laptop. The title prints on the score in the book
  serif, regular, as the editor prints it, and the other views print the same head. The song sheet has no Edit score:
  one way into the editor. Built from the kit's `MODESW` and `MODEBAR_*` by `player/base` (`onebar`), never a hand edit
  to a built board.
- **Nothing behind what floats (owner, 2026-11-15: "the floating buttons dont make sense when they have background, you
  should refactor the content properly so that it fits the floating buttons"; "the same for the headers"):** no fade or
  band behind the tab bar or a page's dock, and the bar is no band: its glass buttons float over the page, which starts
  under them at rest and scrolls beneath them; the bar's title belongs to the top of the page and fades as it scrolls
  under (a scroll-driven fade over 40px), the buttons alone staying. Every page ends with room for its floating
  buttons, so its last item rests clear of them.
- **The boards' status bar is the phone's 62 (2026-11-19):** the owner's iPhone 17 Pro, and the app's safe-area inset,
  is 62 (testing.md); the kit's status bar is 62 on every phone board, the bar centred at 90 as in the app.
- **A laptop page's bar ends 28 from the window's edge (2026-11-19):** the kit's `LPAD` pads a page's 56 bar 40 at its
  leading edge and 28 at its trailing one; `ScreenHeader` pads 28 at the trailing edge from a laptop's width.
- **A large title after Back stands 12 off it on a phone, 8 on a laptop (2026-11-19):** `TITLEBAR` and `LTITLEBAR`
  (Progressions, Accompaniment, Finger technique, Courses, a level).
- **The laptop's three heads as the boards' (2026-11-19):** `ScreenHeader` takes each: a page's 56 bar flush with the
  window's top, Back 40 in (`LPAD`); a large title after Back in an 88 head, Back 44 in and 22 down (`LTITLEBAR`:
  Courses, a level, Your lessons); a place's 88 head, its title on the 56 column (Practice, Learn, Profile). The
  sidebar as `lapwin.py`'s: 24 over its head row of 44, Search 16 under it and 16 over the places, the places 6 apart
  (50), the account row 24 off the foot. The name is 20 where the board's is 24: the app's serif is wider, and at 24 it
  was cut to "Piano Tra…".
- **A column bar keeps the page's gutter on a laptop (2026-11-20):** a bar on the page's column (`ScreenHeader column`:
  Badges, Achievements, Streak) keeps the page's even gutter, so bar and content stand on one column and Back's circle
  sits 4 out from the cards, its optical inset, as on a phone. A bar across the window (Legal's, a level's) keeps the
  board's 44 and 28.
- **A laptop place's bar ends on its column (2026-11-18):** the place bar (`LPLACEBAR`: All songs, Explore, a folder,
  Archive, Trash, a shared folder) is 56 in at both ends, as the content's column, and the last act ends where the
  content ends (alignment, HIG).
- **A bar's word is 16 a side (2026-11-20):** the boards' bar pills are `padding: 0 16px`; the `bar` variant's default
  size is 16 a side (All songs' Select 77 wide).
- **One laptop sub-page bar (2026-11-16; bars.md: "a title sits after Back"; seven-questions' Scan first 1):** a take, Edit progression,
  a pattern's New and Edit, Publish a pattern and A shared song have All songs' bar, Back then the title, and the
  column starts on the title's edge (`LCOL`). Archive, Trash and Groups too: Restore all, Empty Trash, Join with a link
  and New group stand in the bar beside the title, and Archive's and Trash's tables run to the bar's edge.
- **A Settings page's title stands level with Settings (2026-11-17):** on a laptop, Back, the title and the actions are
  one row, the title level with the list's; never an empty row of Back and actions over the title.
- **Settings reads as the sub-page it is (2026-11-16):** on a phone it has the bar's title beside Back, as every page
  opened from another. The one Administration row stands alone in its card, with no ADMINISTRATION heading over it, as
  the account card does.
- **Profile's sub-pages on a laptop wear the kit's bar, in one column (2026-11-16):** Back and the title in one bar
  (`LTITLEBAR`), the content one column from the title's edge (`LCOL`), Achievements' records four across over the
  milestones; a badge's and a milestone's page leave the bar's title empty, as the phone does, since the name stands
  under the medal.
- **Legal names itself in its bar, not twice under it (2026-11-16):** the bar reads Legal (`LTITLEBAR` on a laptop),
  the tab names the document, and no title under it, leaving "Last changed 4 November 2026".
- **Across the app draws the bars the places have (2026-11-16; one home per thing):** no MIDI keyboard button and no
  Shortcuts in a place's bar: MIDI is connected in Settings › MIDI devices and Shortcuts open from Settings › General.
- **Practice's bar has no Tools (2026-11-16; owner: "the same act reachable two ways"):** the five tools' home is
  Practice's own Tools section, and no bar has a Tools menu (a lesson has no Tools, 2026-11-18). A tool's line says its
  state, as the Metronome's "120 BPM · 4/4": "A4 = 440 Hz", "Last: Cmaj7".
- **Edit stands in the bar, never in a menu of one (2026-11-16; ui-and-mockups: "explanations go in ⓘ popups"; "one way
  to each action"):** a level's and Courses' Edit stands in their bar as a glass text capsule, as on a course; no ···
  that holds Edit alone, and no explanation paragraph opens an editor's page (a level's Publish, a lesson's, both
  Versions pages, the draft editor's menu, Preview as learner).
- **A progression's bar carries Edit; its Back goes up to Progressions (2026-11-16):** Edit is a word in its own glass
  capsule, trailing, as on a lesson, and Back leads to the Progressions library, the page's parent, not the Practice
  overview.
- **The Courses keep Back in Edit (2026-11-20; the LearnCourses boards, "Edit looks as it reads: entering it moves
  nothing"):** Back stays in both states; only the trailing ⓘ and Edit give way to the editing controls.
- **A lesson's bar keeps its gear, no ··· of Share and Reset (2026-11-20):** a lesson's Settings holds its Share and its
  progress (THINGSET, 2026-11-18), so a ··· beside it would be a second way to both (`ui-and-mockups`: one way to each
  action); the app keeps one gear to Settings in both modes, and the board's ··· is to be redrawn as the gear.
- **The Profile is a tab.** Settings opens from its gear on a phone and sits at the sidebar's foot under Search.

### The laptop window and sidebar

- **Every laptop window stands centred, one size, as claude.ai's Settings (owner, 2026-11-20: "place the dialogs
  correctly and have you researched the claude ai ui flow"):** claude.ai's Settings (saasui.design's screens of it,
  2026) is a window 922 by 720 centred both ways on a 1729×1081 screen, its nav on the left and × at the top right, the
  same height on every page; its small dialogs are centred too. The app's Settings and a thing's Settings are both
  centred on the window and one height, `--window-height` (720, less on a short screen): the app's Settings 960 wide, a
  thing's 720; a page turned inside never moves or resizes the window. The confirmations and New sheets are centred.
  Canvas: SETDLG and THINGWIN.
- **Every laptop screen adapts: the sidebar folds, Focus hides the rest (owner, 2026-11-15: "make the ui very adaptable
  like the main focus of the page and the other things can be easily hide or show … for every screen"):** the
  sidebar's head holds Hide sidebar and Focus after the name, one glass capsule of two 44 circles, stacked when the
  sidebar folds. Hide sidebar (Apple HIG, Sidebars: people can hide it; macOS puts the toggle at the window's top
  leading edge) folds it to a 76px rail of the same places, icons only, the profile its avatar (Material 3, Navigation
  rail). Focus hides the sidebar and every side panel (a tool's settings column, the library's Places, a list pane) so
  the page's one thing fills the window, as macOS full screen and Ulysses' distraction-free mode do; Exit focus, a glass
  capsule at the foot's leading corner, or Esc brings them back. No letter shortcut: a letter alone is the piano's. One
  implementation for every laptop board (`design/canvas/lapwin.py`, run by `index.py`).
- **The laptop sidebar and a place's title as the boards (2026-11-19):** the sidebar is the boards' 248 (`lg:w-62`,
  `pl-sidebar` with it), its places 16 in, a place in `--nav-foreground` (#4A433C) and the current one in
  `--nav-current-foreground` (#1A1612), each with its Night value; a place's large title is 30 on a laptop (28 on a
  phone), as every laptop board's. The note names over the 3D hands are 700, as the boards', not 800.
- **The sidebar's rows are one ink (2026-11-20; the kit's side rail, `calm_kit.py`):** every sidebar row is #4A433C at
  500 and the current one #1A1612 at 600 on #EAE2D7; the sidebar reads its own chosen as the `nav-current` token, and
  every row (the places, Songs' places, the account row) takes the nav inks.
- **The laptop sidebar on the 16 gutter (2026-11-19, the laws' 4/8 spacing):** the sidebar is 16 in at its sides,
  folded or open, the gutter every column keeps, and the account menu's email line 8 × 12 as the menu's rows.
- **The sidebar reaches 44 on a touch screen (2026-11-19):** under a coarse pointer (`pointer-coarse:`) the sidebar's
  rows (Songs' places, New playlist's +, the recents, the account menu's items) and the song table's title links take
  44, the mouse keeping the denser 40 (craft-details, Hit area).
- **The sidebar's foot as Claude's (owner, 2026-11-17: "the side bar is not done like the for example claude
  sidebar"):** the account row (picture, name, ⌃⌄) opens a menu above it: the email, Profile, Settings, Language ·
  English, Help, then Sign out apart (proximity: the one exit set off by a hairline); never a link to Profile with a
  "Profile" subline, the place's name said twice. It stands at the sidebar's foot whether or not recents show above
  it. Every laptop board, from `lapwin.py`.
- **The sidebar changes with the page, never before it (2026-11-20; the owner: "the settings switch between the pages
  flicker and all such things"):** the sidebar, the account row, Songs' places and the shell read the page on screen
  (`useShownLocation`, the router's resolved location), not the address still loading, so every move between places,
  sidebar and tab bar included, changes the whole screen in one frame.
- **One laptop width, one name (2026-11-20; `CLAUDE.md`: one implementation of a thing):** where a screen turns into its
  laptop shape is `LAPTOP` (64rem), read everywhere. Every sheet takes a laptop shape (a popover at its control, a card
  hung under its bar, a centred form, or the Player's floating card); none rises as a phone drawer on a laptop.
- **One focus per page; what floats is centred on it (owner, 2026-11-16: "the floating controls like in the scales page
  should be centerd by the main focus content … the practices on the right robs the focus from the main content … all
  of the main content should be correctly focudsed"):** on a laptop the main content is one centred column that leads;
  what follows from it (Practise in the Player, the key's rows) reads after it in that column, not in a rival column
  beside it; the floating bar is centred on that column (`ui-and-mockups.md`, Layout).
- **A mouse's click never hides the floating controls (owner, 2026-11-20: "components that are not correctly used on
  laptop but are good on mobile like floating actions"):** a tap on the page's paper folds a screen's floating bar or +
  out of the reading's way on a phone; `FloatingHost` folds them only on a finger's or a pen's tap, so a laptop click
  leaves them.

### Sheets, windows and Settings

- **A phone sheet as the boards' BSHEET (2026-11-19):** a sheet is at most 86% of the screen (a tall one exactly that),
  its top at 122 on the 874 phone with the bar in sight. Its title is centred 44 under the sheet's top, in the sans,
  Done at its right in the link's ink, and the body starts at 79, as BSHEET's 6 + handle + 16 + 36-row (`Sheet`); no X
  and no large serif title. The handle is 36 × 5 in the line colour (#DAD1C8, #453E38 by Night). Its body and foot sit
  16 from its sides, the head 4 closer to the content; Done stands 4 in from the 16 edge. The sheet is on the page's
  paper with its cards white on it.
- **A sheet's page has its Back in the header (2026-11-15):** across from Done, beside the title, never a lone chevron
  row under the header nor a sticky "‹ Back" over a list; one way in every sheet with pages (the editor's gear, the
  Player's settings and its lists).
- **The page under a sheet dims in warm ink, unblurred, as the board's BSHEET (2026-11-14):** every sheet, dialog and
  confirmation lays `--scrim` (ink at 28%, by Night near-black at 84%) over the page, never a black blur; Search's
  laptop panel wears the board's line and lifted shadow.
- **A sheet keeps its own scroll; a tap answers at once (2026-11-16, Apple HIG Sheets and the Web Interface
  Guidelines):** every dialog and its scrolling body has `overscroll-behavior: contain`, and every button, link,
  switch, radio and slider `touch-action: manipulation`, so a tap never waits on double-tap zoom.
- **A settings sheet holds its height between its pages (2026-11-20; owner: "the settings switch between the pages
  flicker"):** every sheet and laptop card (`Sheet`'s `holdTallest`) keeps the tallest height it has had while open, as
  an iOS sheet keeps its detent, set before paint and never past the room it may take.
- **On a laptop a sheet opens at what opened it (owner, 2026-11-20: "whether drawers that we use are good for laptop,
  all the components that are not correctly used on laptop but are good on mobile"):** a sheet with no bar to hang
  from (a row's Move to… and Export, Share, a licence, Bluetooth, the Chord player's pickers, the Metronome's choices, a
  run's Tempo, Hands, In this lesson, a block's Style and the rest) is `Sheet at`: the boards' POPOVER at the control
  that opened it (a ··· menu's item at its ···), on its side, no taller than the room there; a phone keeps the bottom
  sheet. Shortcuts hang by the bar, the Player's Sections by its bar.
- **Join with a link is a form, as New group (owner, 2026-11-20: "whether drawers that we use are good for laptop"):**
  what a laptop shows centred is a form (`ui-and-mockups`): every form of a name and a Create or Open (New group, New
  song, New playlist, Join with a link) is the kit's `MakeSheet`, Cancel in its head, its act the footer submitting the
  form, a sheet on a phone.
- **A lesson's Insert opens at its button (owner, 2026-11-20: "whether drawers that we use are good for laptop"; the
  board's `insOn`, a 420 popover):** `Sheet at`, 420 wide over the Insert button in the floating toolbar, its search
  focused; the phone's sheet as before.
- **Settings never changes the address (owner, 2026-11-20: "why when we swirch a settings page alit also changes the
  path in the url: the claude.ai doesn't make that"; "make an index for the each settings"):** on a laptop the
  Settings dialog's place is held in the history entry's state, so the address stays the page's while Settings opens,
  moves between General, Appearance, MIDI devices… and closes; Back still steps through the places. A thing's own
  Settings (a song's, a lesson's, a course's, a progression's) opens over its page like the app's Settings, not as a
  page of its own: every settings surface is listed in `design/specs/settings-index.md`.
- **Closing Settings leaves no trail in history (2026-11-20; Back is Up):** closing goes back past every entry the
  dialog added (`SettingsDialogHost`), so the page never stands in history twice and Back never reopens Settings; a
  Settings address opened cold replaces.
- **Settings never flickers (owner, 2026-11-20: "the settings switch between the pages flicker"):** the places load
  once as one (`SettingsDialogHost`), their chunk with the laptop's first page; the dialog draws only once its place
  can, keeping the place shown before while another's chunk loads, and stays up while the address passing through is a
  Settings place, so it opens with General in one frame and every switch between places, on the dialog and on the
  phone's pages, changes in one frame with no blank between. A page that reads the browser (Storage's two cards) draws
  its own rows while it reads, values not yet in, so it holds still.
- **A song's Settings is a window over the song (owner, 2026-11-20: "why dont we do such things like the app settings
  in such popup window"; the SongSettings boards):** the song's ··· › Settings and a library row's ··· › Settings open
  `SettingsWindow` (the kit's, one shape for every thing's Settings) over the song's page: on a laptop the app Settings'
  window, 720 wide, the page dimmed, Settings and ×; on a phone the tall sheet with Done. The address stays
  `/songs/<id>`; a row's link says "open its Settings" in the history entry's state (`OPEN_SETTINGS`), cleared as the
  window closes, so a reload or a Back never reopens it. Publish is a page inside the window: the Publish row turns
  the window to Publish, its title Publish with Back (named Settings) before it; the publish screens draw no bar of
  their own in a window. A lesson's and a course's Settings (the learner's own too, and Your lessons' row ··· ›
  Settings) and a progression's (the editor's gear, and its honey Publish opening the window on Publish, its draft kept
  first) open the same window; no thing's Settings or Publish has an address of its own. A row in the window that
  turns it to a page is a button, and every row reads from its left (`ROW_CLASS` `text-start`). The laptop window
  holds its tallest height while open, as a sheet does (`holdTallestUnder`), and opens afresh at its own height.
- **A thing's Settings is one shape (2026-11-20; `ui-and-mockups`, one shape per sibling page):** a song's, a lesson's,
  a course's and a progression's Settings put Back at the bar's left on a laptop, the thing's 64 picture with its name
  20 bold over its line (`ThingHead`), and one column 8 under the bar; a progression's head is its list picture and its
  name over its numerals (I – V – vi – IV).
- **Your lesson's and course's Settings open with what they are for (2026-11-16):** the same head as a song's (64
  picture, name in 20 bold, "Your lesson · 2 sections" or "Your course · 4 lessons"), a lesson in Learn's book circle,
  a course in its cover. A course's Settings has Cover, the same five swatches as the New course sheet, the head
  following the pick.
- **A song's Settings: favourite once (2026-11-16; ui-and-mockups: "one way to each action"):** no Favourite switch in
  a song's Settings; the ♡ in the song's bar is the one way.
- **The Chord player's settings open in place, as every tool's (owner, 2026-11-20: "unported pages to settings popups";
  the boards' `setOn`):** its gear opens the settings by the gear: the card hung under it on a laptop (380, 40 in, 64
  down), a bottom sheet on a phone; Volume, Count-in and Time signature are pages inside it with their Back; Edit layout
  closes it and gives the panels their grips. No route of its own.
- **Scales' On the staff opens inside Scale settings (owner, 2026-11-20: "unported pages to settings popups"):** it is
  the sheet's own second page (`ScaleLayout`): Back to Scale settings, the Tonic and leading note and Tetrachords
  switches in the sheet's filled group, the card opening on its first page again; no route of its own, and
  `settings-homes.test.ts` names `ScaleLayout` the switches' home.
- **Appearance says its name once (2026-11-20; `ux-writing` 1, every string has a job):** the phone's Appearance page
  has no "APPEARANCE" head under its bar's "Appearance"; the radio group keeps it as its label, so the screens stand 8
  under the bar.
- **One question before a loss, every board (2026-11-19, one implementation):** `ASK` is the kit's, with a field slot
  and a bound act for Delete account's typed DELETE; every question's title balances its lines and its act never wraps.
  The centred form beside it is one `DIALOGBOX`, its 20 inset and its 48 margin (the welcome, Explore's Report this
  song).
- **One ⓘ on every board (2026-11-15):** an explanation is the 20 ⓘ glyph in a 44 target (`INFOB`), and tapped it opens
  one small card anchored under it: paper, 16 corners, a ring and the float's shadow, 300 wide, 15 text, closed by a
  tap outside (`INFOTIP`), as Material 3's rich tooltip and HIG's popover.
- **Every icon-only control names itself on a pointer (2026-11-16; seven-questions' Scan first 8; HIG help tags, Material 3 plain
  tooltips):** each button or link that holds an icon and no words has its label as a tooltip, in the one style the
  Chords page set (ink pill, 12px, after 500ms, none while a layer is open), on every board (`tips.py`). Piano keys and
  beat cells hold no icon and get none.
- **A switch row is the switch, in the kit (2026-11-16, Web Interface Guidelines: controls need a name):** the kit's
  GROUP makes the row the switch (`role="switch"`), named by its label, the pill its picture, on every board.
- **One switch knob (2026-11-19, the seven questions' ink-tinted shadows):** the kit's `TOGGLE` draws the paper face
  (`SHEET`) with the ink shadow `rgba(51,41,33,.2)`, on every board.
- **One list card on a sheet (2026-11-19, the laws: a copy of a kit part is a drift):** a list in a sheet (Scales'
  Scale, the Metronome's Subdivision, a take's Into, the Chords Bass, the Piano sheet's cards) is the kit's `GROUP`
  card, 14 corners with the hairline ring.
- **One segmented control (2026-11-19, the laws' similarity and 44px target):** every `SEGC` is 44 tall in its 48
  track, 14px, as the app's `Segmented` (`min-h-11`, `text-sm`); Scales' and Intervals' tabs keep their ruled 38 with a
  reach of 44.
- **One search box (2026-11-19; craft-details, same part same look):** the kit's `SEARCHBOX` in `kit.py`, as the app's
  `SearchField`: 44 tall, the control's 12 corners, sand, 12 in, the kit's magnifier 8 before the words, 16px text;
  the place's laptop box (`PSEARCH`) is the same at 320 wide. The Player's Pattern sheet keeps the app's `sheet` box
  (40, on card), and the palette its own 48 field.
- **One control corner (2026-11-19, the laws' similarity):** every 44-tall control is 12 (`--radius-control`), the Chord
  player's Root, Quality and Bass pickers, Duration stepper and Delete included (`rounded-control`). Menu items and
  sidebar rows keep 10, concentric inside their 16 popover.

### Search

- **Search built to the canvas (AppLayers, 2026-11-13):** on a phone the app's tall bottom sheet (Search, its Close),
  one height while typing; on a laptop a panel 640 × 488, the field fixed, the results scrolling under it, and ↑ ↓
  Move · ↵ Open · Esc Close along its foot, one height so it never jumps while typing. A framed field with Clear;
  before typing, Recent searches as chips and three Suggestions (Continue: the next lesson, Chords, Metronome) in a
  card; results grouped in cards under small capitals, a bold title over a small grey line, a Pages group heading them
  (Chords, Scales and keys, Intervals, Progressions, the five Tools, each with its place, "Practice · Theory"); Nothing
  found says so with Clear search. No list of every Practice page with icons and descriptions. Every result opens its
  laptop board on a laptop.
- **Search's palette has no line of keys under it (2026-11-15):** no explanation sentence ("Up and down move through
  the results…") under the results; it is the dialog's description for a screen reader alone.
- **Search's rows are one row, 60 (2026-11-19):** a result and a suggestion are the same row (SROW9, SUG), 60 tall with
  a 44 picture and a chevron: the title and line at normal leading, the hairline drawn inside the row (an inset shadow,
  not a border adding 1); the Archived badge 24 tall. The headings and chips stand on the 16 inset; Recent searches
  carries Clear at its heading's end. Scales and keys and "C major" wear the staff, as in Practice; Accompaniment is
  among its pages.
- **Search's recent searches clear (2026-11-16):** Recent searches carries Clear at its heading's end (a link, as See
  all), as iOS's search does. A lesson's suggestion keeps the white circle a lesson wears in Your lessons and a course
  (a place wears its square): the same thing, the same picture. Phone and laptop.
- **Search shows a lesson and a chord as everywhere else (2026-11-16):** a lesson's row (its result and its suggestion)
  wears Learn's picture, the book on paper in a circle; a chord's result is set in the book serif, as every chord
  symbol is (DESIGN.md, the Serif Names Rule).
- **Search names a song as the library does (2026-11-15):** a song result shows its printed title, else its composer,
  under its title (Amazing Grace over "New Britain (American folk tune)"), from the one `entryAuthor` the library's
  rows use.
- **Search's results speak Learn's words (2026-11-16):** a lesson found reads "How major scales work · Foundations ·
  Lesson 7", as the level's page; its Continue suggestion counts the lessons as Learn does: "Continue · Lesson 7 of 13".
- **Every search matches as Search does, through `matchesQuery` (2026-11-20; one implementation):** every search
  (the libraries, the palette, Explore's People, the Archive, Your lessons, Settings' search, a lesson's Insert sheet
  and / menu, the editors' Add rows) folds accents, reads ♭ as b and takes the words in any order, so «ё» finds «е»,
  Bb finds B♭ and "appéarance" finds Appearance.
- **No match has one Clear, the board's quiet pill (2026-11-20; `ui-and-mockups`, one way to each action; the board's
  NOMATCH draws `BTN('Clear search', kind='quiet', h=48)`):** every no-match is `Said quiet` with the search mark on its
  honey tile, the title, the line and "Clear search" ("Clear filters" when only filters hide the list) as the 48 sand
  pill; the filter line stays silent when it hides everything, as the empty state then says so.

### Toasts, notices and said states

- **One toast, every board (2026-11-19):** the kit's `TOAST(bottom, undo, z, laptop)`, never a hand-written toast or a
  `.replace()` patch: ink, 14 round, 52 tall, its line 15px in the sheet's colour, 16 in from the gutters on a phone
  and 460 wide centred on a laptop, its Undo 44 at its end in honey, only for a removal; no ×, it goes by itself or by
  a swipe. By Night the toast is light and Undo the deep honey (`--toast-action`), since the board's honey on cream
  reads at under 2:1. It sits above every sheet and dialog (z-60).
- **A toast names the thing, then what happened (2026-11-16):** "New lesson created", "Scale deleted", "Ode to Joy
  removed from the course", with no quotes. As Material 3's snackbar writes them, a toast of one short statement has no
  full stop (Silent Night restored, Link copied, Profile saved) and one of two sentences keeps them (Published.
  Learners will receive it the next time they open the app.). Publishing a progression says what the course, lesson
  and editor say.
- **A toast's Undo is one word in one place (2026-11-20):** the kit's `sayUndo(line, undo)` carries `common:undo`.
- **Share link copies, and a toast offers Undo only for a loss (2026-11-16):** a lesson's and a course's Share link is
  an action that copies and says "Link copied", as a song's does. Undo shows only after a deletion, a removal or a
  reset, never after Published, Added or Created.
- **The app's layers as the AppLayers board (2026-11-20):** the deletion gate is the board's 354 box, 20 in on every
  side (24 above), its title 24, Sign out and Keep account side by side, Keep account the one honey act. The notices on
  a phone stack at the top under the status bar, 12 in from each side; on a laptop they stand centred at the foot, 460
  wide. A new version is an ink band 52 tall with the card's 14 corners ("A new version is ready", Later, the honey
  Update pill; "Restarting…" alone once tapped). The out-of-room notice is 16 in, 12 at its foot, its parts 8 apart and
  the menu's 16 corners. A save that failed is a crimson wash (`--alert`) in its deep ink: the line 16 bold, the help
  14, Close and a deep Settings pill at its foot; the editor's unsaved notice wears the same. A screen that cannot open
  (Page not found, Something went wrong, offline) keeps the place's Search in its bar and the tab bar on a phone; its
  mark is the board's icon (a circled ?, a circled !, no Wi-Fi), centred between the bar and the tab bar, its ways on
  50 tall.
- **A screen that will not open says which way it failed, as the AppLayers board (2026-11-20):** "This screen could not
  open" over "Reloading usually fixes it. The error has been sent so it can be fixed." with Back and Reload; "You’re
  offline" over "This screen opens once you’re back online. Your songs and lessons on this device still open." with
  Back and Try again; Page not found says "The link may be old, or the song or lesson was deleted.", and an unknown
  address leads to Learn. A draft's failed publish, restore or discard says "It didn’t go through. Try again." (ux-writing:
  no generic error).
- **Loading is the page's shape, as the board's (2026-11-15):** while a screen's chunk loads, six sand blocks (36, 96,
  24, then three 56) with 14 corners, 12 apart, fading from 90% to 40%, in place of a lone spinner.
- **A list being read is its rows' outlines, one kit part (2026-11-20):** `RowsLoading` is the kit's, used by every list
  being read (Groups, the Administration's tabs, Share folder's groups), never a grey "Loading…" line.
- **A list that didn't load says so one way (2026-11-20):** `Said` as Explore's offline: the title alone (You’re offline
  · Groups didn’t load · This didn’t load · The server declined), its line under it, a cloud-off or alert mark, Try
  again the honey way on.
- **One empty state, every board and the app (2026-11-19):** one `EMPTY` in `kit.py` and the app's `Said`: the mark (its
  Lucide icon, never a text glyph) on the 72 honey rounded square (Flat's `096`), the title 18 bold with no full stop
  over a 15 soft line, the way out 16 below in one centred row; the search picture is `EMPTYICON['⌕']`. Every empty,
  no-results, offline, error, no-microphone and route state wears it (sign in: a person, primary; a broken link: a
  music note with To Songs, quiet; no account matches: search-x with Clear search, quiet). A no-match's Clear search is
  quiet everywhere; Songs' no-match above "In Explore" keeps its compact form, since results follow it.
- **An empty list offers the other way in, as a link (2026-11-16, from Flat's empty playlist, `flat-score-editor/096`):**
  an empty library or folder shows its picture, a short title, one true line and one link to the next step that is not
  the + (Find a song in Explore; Add songs from your library); the floating + stays the one way to create, so no honey
  button repeats it. Select hides while there is nothing to select. Your lessons and courses' empty state: “Write a
  lesson … with +” and Browse the courses.
- **Why an act failed is one line, the kit's `Problem` (2026-11-20):** crimson, 14, read out at once, its inset the
  caller's.
- **A notice's day is said as every day in the app (2026-11-20):** relative for a week, then the date, by `daySaid`
  ("Yesterday", "2 days ago"), today's their time. The spinner and the import's busy bar do not move under reduced
  motion.
- **Favourites speaks as every folder (2026-11-17; one word per state):** an empty Favourites reads "Empty", its line
  from the folders' own ("Empty", "2 songs").
- **No See all over nothing (2026-11-17; seven-questions' Scan first 8):** an empty Practice history offers no See all; it shows once a
  run is kept. Achievements keeps its See all, its page listing what can be earned.
- **A footnote says a consequence, never a note to the designer (2026-11-16):** a shared folder's Stop sharing ends on
  "Members can open these songs and save a copy of each", what sharing gives others; who sees a button, or a rule for
  the build, is never a footnote. Footnotes that state what a report carries, what deleting an account loses, or a limit
  (four toolbar actions) stay.
- **No explanation line under a Delete or a Stop sharing (2026-11-16; ui-and-mockups: "explanations go in ⓘ popups,
  never under a control"):** what each does is said once, where it happens: the toast with Undo (a song to the Trash),
  or the dialog that asks first (a folder, sharing, the account's 30 days). Signed out, the card's line reads "Your
  songs and progress stay on this device. Sign in to sync them across your devices."
- **Selection toolbar and Swipe actions carry no footnotes (2026-11-16):** what the slots show is not said again; that
  Archive and Delete happen at once with Undo is an ⓘ on Trailing swipe (left), where those two sit.
- **Groups carries no footnote under the shared folder (2026-11-16):** its row already names the group it came through.
- **Score settings carry no footnote (2026-11-16):** no "Title, key, time signature and tempo are edited where they
  print…" line, on the phone sheet, the laptop popover or the draft boards.

### Floating actions, the tab bar and the piano

- **Floating actions at the bottom right (owner, 2026-11-15: "the new floating actions should be on the right"):**
  every floating action stands at the bottom right, over the tab bar on a phone, its menu opening up from it. One
  shape: the 56 honey + 16 in from the edge (`NEWDIAL` for a choice, `NEWFAB` for one thing, Groups' New group too), 40
  over the home indicator where no tab bar stands; Material 3: "the best place for the FAB is typically the lower right
  corner … easy to reach and less likely to cover important content". A page's tool dock (Play, Hands) is a toolbar,
  not a FAB, and stays centred; on a laptop New stays in the bar.
- **The tab bar floats, as the board's TABBAR (2026-11-14):** a glass capsule 64 high, 16 in from the phone's edges,
  over the home indicator, the current place on the chosen fill. A chosen chip is filled in ink, every `ChoiceChips`.
- **The phone's tab bar wears the board's filled icons (2026-11-15):** Learn's cap, Songs' notes, Practice's metronome
  and the Profile's figure filled at 25, as the kit's TABBAR (Apple's HIG: filled symbols in a tab bar); the laptop's
  sidebar keeps Lucide's outlines; a signed-in learner's picture stays the Profile's tab.
- **One piano on every board (owner, 2026-11-15: "the keyboard is inconsistent across the app"):** the instrument wears
  `keyface`'s keys and stands edge to edge, never in a rounded card: a band at the top of a study page (Scales, Chords,
  Intervals, the Chord finder, a progression, a pattern, an exercise), flush under the bar on a laptop and across the
  whole pane (four octaves), the page's columns under it; docked at the foot where the learner plays along (the Player,
  the editor, the Chord player, the Check, a chord run), real keys with the chord's tones lit. Only a diagram inside a
  lesson's card keeps a card. The Chord finder draws Nothing played as a state.
- **One Piano sheet on every page with keys (2026-11-15):** the Practice pages' Piano sheet is the one sheet's 2D part
  (`PIANO_SHEET_2D` in `piano_sheet.py`): Labels, then Sound and MIDI keyboard, in the same blocks, segments and rows as
  the Chords page and the Player; its 3D and 2D cards only where the hands are offered. Each choice shows on the keys:
  Note names or None there, None clearing the keys' names. Sound and MIDI keyboard rows open Settings, their one home.
- **Sections fold on the overview pages (owner, 2026-11-15, the adaptable UI):** on Learn, Practice and Profile, phone
  and laptop, each section's heading is a disclosure (Apple HIG, Disclosure controls; Material 3's expandable list
  sections): a 44px button, the title and a chevron that points down when open and to the side when folded. The content
  goes, the heading stays, so the page becomes a short list of what can be opened again; See all stays beside it.
  `design/canvas/folds.py`, run by `index.py`.
- **One play circle on a playable row (2026-11-16):** every playable row's 36 circle is honey, on both sizes.

### Kit parts and code

- **A card's edge is never cut (owner, 2026-11-20: "why all the cards in the app are clipped"):** a card's 1px ring
  (`.card`, `ring-1`) is drawn outside its box, so a scroller never sits flush with it: `FoldBody` gives what it slides
  4 of room on each side (only while open, so a folded body still closes to nothing), and the horizontal shelves (All
  songs, Explore, the courses' covers) 4 above.
- **A list's lines take no room, as the boards' GROUP draws them (2026-11-15):** the line between two rows is drawn over
  the row's foot (`rows-line`, `rows-hairline`, one utility for every list that parts rows), so five 80 rows stand 400.
- **One section head (the boards' H2, 2026-11-15):** a section's name and its See all sit on one baseline in a row the
  name's height, See all reaching 44 without growing it (`SectionHead`, `SeeAll`): Learn's Courses and Your lessons,
  Profile's sections and Explore's shelves.
- **A song page's sections stand as the board's H2 places them (2026-11-20; `kit.py`'s `H2`):** the section heading
  stands 16 into its section and 8 above its content, 24 tall; one kit rhythm, `HEADED_SECTION` beside `SectionHead`,
  and `SettingsGroup`'s heading mode takes it.
- **A song page's rows are the kit's one row (2026-11-20; `kit.py`'s `GROUP`):** every GROUP row is 48 at least, 6 above
  and below, 16 in at the left and 12 at the right; a progression's, a section's and the read-only Level row wear the
  kit's `ROW_CLASS` (exported from `shared/ui`).
- **Two-line rows as the boards (2026-11-15):** a row's title over its detail is 16 semibold (Courses, Badges,
  Milestones, the song and lesson lists); a one-line row (Settings) stays regular.
- **One row height for a list on Profile (2026-11-16):** list rows are border-box, 60px, on Profile, its laptop board and
  the history page.
- **The kit's card pads 16 (2026-11-19, the laws' 4/8 spacing):** `CARD` is 16 all round; Settings' Paused card 12 × 16,
  and a group's fold opens 16 under its rows.
- **The public song's chart on the card and spacing scales (2026-11-19):** its card is 14 and its bar cells 8 and 12.
- **One soft ink and the kit's weights only (2026-11-16):** text takes the kit's soft ink `#685E56`, never a hand-typed
  near value, and weights 400 to 700 only.
- **Sizes and corners are the theme's steps (2026-11-20):** a size the theme names is written by its step
  (`text-[1.0625rem]` is `text-lg`, 1.375 `2xl`, 1.75 `3xl`, 2.125 `4xl`, 2.75 `5xl`, 0.875 `sm`), each with its own
  line height; a laptop bar's plain title takes the large one's 1.15 line. A card is the theme's `card`, never
  `rounded-[14px] bg-card ring-1 ring-border` by hand; the Settings dialog is `rounded-sheet`, a panel popover
  `rounded-menu`, a control `rounded-control`, a menu row `rounded-menu-item`, a number circle `rounded-pill`. Next
  chord's All chords row is the same card as its tiles. Kept on purpose: the 44 tiles' 11 corners (LearnYours) and the
  covers' `dark:` ring, their outline's Night value (`craft-details`, Images).
- **One stacking scale (2026-11-20; `ui-craft`'s baseline, a fixed z-index scale):** the bars, the edit layer and the
  Chord player's Edit layout are 40, a slim key's name 1; `DESIGN.md`'s Stacking names each step, the toast alone at 60.
- **The 672 reading column is one utility, `page-column` (2026-11-20; one implementation):** `theme.css` holds it once,
  and `DESIGN.md`'s Placement names it; Legal's laptop override (`lg:mx-0 lg:max-w-none`) still wins.
- **A large button is the Button's `lg`, written once (2026-11-20; one implementation):** the Button's base is the pill,
  16 bold, and its `lg` the 50 height and 20 inside; a large button says `size="lg"` and keeps only its own width.
- **A Button says only what differs from the Button (2026-11-20):** no Button or ButtonLink repeats what its base or
  size already sets (the pill, 16 bold, `h-11` on the default size, `size-11` on `icon`, the 50 height on `lg`,
  centring), so a change to the Button reaches every one.
- **A sheet's group heads are the kit's MenuSection (2026-11-20; one implementation):** the 14 semibold soft head; its
  `inset` sets the head 4 in, on the words of the rows under it.
- **One selection bar, in the kit (2026-11-20; one implementation):** `SelectAct` and `SelectDock` are `shared/ui`'s,
  used by Songs, Archive, Trash, the takes and Your lessons; Your lessons' laptop width the board's 440 (`YSELBAR_L`,
  centred on its table) where Songs' DOCK is 520.
- **A run's results are one hero and one tile, whatever the run (2026-11-20; one implementation):** a played run and a
  trainer's quiz run use `RunHero` and `StatTile` from `widgets/run-results`, a quiz's tile without the context line;
  Retry is the Button's `lg`, and the hero stands 80 under the top on a phone and a laptop.
- **A run's progress is the kit's `ProgressBar` (2026-11-20):** grass, 8 tall, for the Check, a played run and the
  trainer; no shadcn `Progress`.
- **A page's name is one heading (2026-11-20; `seven-questions` 3, large headings tighten):** a level's, a lesson's and
  a course's name are the kit's `PageName`, the serif at 30 on a phone and 36 on a laptop, -1%.
- **A name at the boards' 24 on a phone (2026-11-15):** a large title that is a name and may wrap (Your lessons and
  courses, a course, your own course; `named`) takes the step down `TITLEBAR` gives it, 24 to the 28 of a fixed page
  such as Courses, so Your lessons and courses reads on one line at 402.
- **Figures by the laws, 15 and 16 (2026-11-20; `edge-lines/references/laws.md`, Type anatomy):** a number inside a title
  or a line of words is proportional (a level's count after its name, a course's "n of m learned", a level's progress
  line, a course cover's state); the columns read down (the levels' counts on a phone, a chapter's "n of m", Your
  lessons' table, the numbered circles) keep tabular digits.
- **A component file exports components only (2026-11-20; `react-refresh/only-export-components`):** hooks and helpers
  beside a component are files of their own in their slice, so a change reloads in place.
- **The example keys' case is the black keys' ebony (2026-11-20):** a lesson's example keyboard is `bg-key-black`, so
  the case and its black keys are one wood in both themes, as `DESIGN.md` names it.
- **Flipping a key in a set is `flipped`, once (2026-11-20; one implementation):** `shared/lib/toggled.ts` holds
  `flipped` beside the list's `toggled`.
- **Every date shape is one call in `day-said.ts` (2026-11-20; one implementation):** a time of day is `clockSaid`, a
  date in full `dateSaid`, "9 November" `monthDaySaid`, day heads and chart labels `weekdaySaid` and `shortDateSaid`, a
  moment `momentSaid`, beside `daySaid`, made once per language and shape; never a hand-built `Intl.DateTimeFormat`.
- **One test for a learned step (2026-11-20; one implementation):** `entities/progress`'s `isLearned(learned, id)`, which
  `selectIsLearned` uses too.
- **No string kept that no screen says (2026-11-20):** a string in `en` and `ru` that no code reads goes, with any kernel
  helper only a test called.
- **No part kept that no screen uses (2026-11-20):** a part nothing passes, only a test, goes, with its lines in
  `DESIGN.md` and its ADR (`TitleTabs` and the bar's `views` are gone).
- **What is sized from its width is drawn at its size from the first frame (2026-11-20; `ui-and-mockups`, Motion: no
  flash of the other layout):** `useElementSize` watches from before the first paint and draws the size it is told in
  that same frame (`flushSync` in the observer's report), so every part sized by it (staves, covers, the Chord player's
  grid, the editor) is at its size on its first frame.
- **Songs opens in under half a second (2026-11-20; `ux-principles`, Speed: under 400ms from tap to response):** the
  meter's figures are read once per meter, a cover notates its opening and one bar past it (`openingOf`), and each
  song's first notes are kept while the song is unchanged.
- **What Your lessons shows is in its URL (2026-11-20; `CLAUDE.md`, State):** its search, All · Lessons · Courses and its
  sort are `q`, `kind` and `sort` on `/your-lessons` (`readYoursSearch`, the curriculum's `OwnLibraryView`), written in
  place as each changes; the sort is remembered between visits, as the Practice libraries' is, the search and kind one
  visit's.

### Learn and lessons

- **Learn's Continue names the lesson, the level row its progress (2026-11-16):** Continue reads "Lesson 7 of 13", as
  the lesson's own head, with no meter; the Beginner row keeps "6 of 13" and its ring.
- **Continue says Start, Continue or Review, as the board (2026-11-20; `places.py`'s `contT`):** its eyebrow is "Start ·
  Foundations" while nothing on the track is learned, Continue while learning, and "Review · …" once all is
  (`startTrack`, `reviewTrack` in en and ru); once everything is learned it opens the first journey's first lesson
  under Review (`reviewStep`).
- **Learn's Levels count once (2026-11-16; owner: "duplicate content"):** a level's row is its name, the line under it the
  level's name alone, the count at its right.
- **Learn's own group shows three (2026-11-20):** Learn's last group, Your lessons and courses, shows three rows (the
  board's `OWNGROUP`, the app's `SHOWN`, ADR 0053).
- **A course wears its cover on every page (2026-11-16):** Learn's course cards, the Courses page's tiles and the course's
  own page wear the course's cover (the Beginner shelf sage, Intermediate sky), never a status colour, its staff and
  notes in the cover's own greens; a finished course shows the check in its tile, as a learned lesson does on a level's
  page.
- **A course's cover carries its line, not its summary (2026-11-17):** under each cover on Learn a line of a few words
  ("The keys, posture and your first tunes"), in en and ru, kept with its record and written in the course editor's
  Properties as Line; the summary stays on the course's page.
- **Courses names a shelf once (2026-11-16; owner: "duplicate content"):** the shelves read Beginner and Intermediate (in
  a course's Shelf setting too), and About the courses keeps its one sentence.
- **A level opens as its sibling the course (2026-11-16; owner: "check between the pages"):** a level reads its goal,
  the count over the meter, then "Continue: How major scales work" (Start: on a first visit, Review: once learned), the
  width of the column on a phone and 360 at least, not the column, on a laptop, as a course's beside its cover.
- **A level's laptop page has no side column (2026-11-16; owner: "duplicate content", "the page has one focus"):** the
  path stands alone in one centred 880 column, as on the phone; no Continue card repeating the Next row and no Levels
  list repeating Learn's.
- **A level's path numbers each lesson once (2026-11-16; owner: "duplicate content"):** the circle is the lesson's state
  alone, a tick, the current lesson's book, or a small dot for one to come, and "Lesson 9" stays under every name.
- **A course's laptop page as a song's (2026-11-16; owner: "the page has one focus"):** one 880 column, its head the
  cover beside the line, chips, progress and Continue, then Lessons and Guided songs under it.
- **A course says each thing once (2026-11-16; owner: "duplicate content"):** no "8 lessons" chip and no About heading:
  its one fact, "Each lesson ends with a song to read", joins the summary under the cover; the meter keeps the count
  ("3 of 8 learned"), and a lesson not started wears the level's small dot. The summary and a level's goal share one
  size, 16 in Soft Ink.
- **A lesson's cell keeps room for its name and Next (2026-11-20; every width holds):** the lesson grids and a course's
  guided songs take a least cell of 304 (19rem), on the boards and in the app, every name on one line.
- **The way back from a level's last lesson names the level (2026-11-20; ux-writing):** "Back to the level" (ru
  "Вернуться к уровню"), as a course's last lesson says "Back to the course".
- **A lesson's ways on lead somewhere (2026-11-16):** Previous lesson, Next lesson, "After: 6 · Half steps…" and Read
  first each open a lesson. The editing properties (Written in, Read first, Level, Chapter) reach 44, as every chip.
- **A lesson says its pattern once in words (2026-11-16; seven-questions' Scan first 3, a picture does the reading):** the paragraph says
  "the same pattern of whole and half steps" and leaves the steps to the keys and the summary.
- **A lesson's keys name only their key, and follow its chips (2026-11-16):** the label is the key alone and the keys
  light the chosen scale, G to G with F♯, F to F with B♭.
- **A lesson's example works (2026-11-16):** the example's Edit sheet is the one root grid, Scale chips (Major, Natural
  minor, Harmonic minor, Melodic minor), Clef as Treble · Bass, the notes' format in an ⓘ beside Notes, and Opens as
  chips that choose.
- **A section's menu acts in place (2026-11-16):** Turn into is a segmented choice inside the menu (Text · Steps · Note ·
  Rule), as a note's kind is chosen in Flat's menu. Duplicate copies the section at once and says "Section
  duplicated", with no Undo, since nothing was lost. The lesson's ··· Settings and "Lessons read as" open the lesson's
  settings.
- **Nothing on a lesson goes nowhere (2026-11-16):** a section's Style is one Look choice (Plain · Soft · Bold · Paper),
  its value shown on the menu's Style row, and Reset to default says "Style reset" with Undo. A section's menu is titled
  by that section. The phone's "In this lesson · Section n of 2" opens the lesson's sections, as the laptop's column
  lists them. The property chips under the title, in Edit, open the lesson's settings; there "Written in" is a value.
- **A lesson's block tools are the toolbar's, no margin kept for them (owner, 2026-11-17: "the drag handle reserves
  space"; the board's dock):** the dock: Bold, Undo, Redo | Move (dragged by mouse or finger, the honey line where it
  lands), ··· (Turn into, Style, Duplicate, Delete) for the caret's block, dimmed on the title and summary | Insert, the
  ink pill, last. The column starts on the gutter; no per-block ＋ and ⋮⋮ and no bubble over selected words.
- **One "Previewing as learner" (2026-11-16):** one kit part, `PREVPILL`: an ink pill 52 high floating at the foot, above
  a phone's dock, with a 44 Exit in honey.
- **Publish… on a level and on Courses publishes (2026-11-16):** in Edit, Publish… opens Publish Foundations (or Publish
  Courses), a sheet on the phone and a popover on the laptop, which says what publishing does and holds one Publish;
  the bar's status then reads Published.
- **A level's and the Courses' Edit bar is Publish and Done (2026-11-20; the kit's `EDITR`):** the glass word Publish,
  one tap with Undo in its toast, reading Published until the next change, before Done, as the lesson's editor
  (`PublishWord`). The level is edited in the app's language.
- **Removing a chapter is undone, never asked (2026-11-20; R38, `CLAUDE.md`: a loss that can be undone happens at
  once):** a level's ⋯ Remove chapter goes at once with "Removed: …" and Undo in its toast, the chapter put back where it
  stood in the level as it is by then.
- **A Publish page names what changed and nothing twice (2026-11-16; owner: "duplicate content"):** a course's Publish
  takes the pattern's card (WHAT CHANGED · Summary, Lessons · Edited today by Ana Popescu); no View or Copy link beside
  Learner preview and Settings' Share link; a lesson's published Publish has no Copy link (its ··· has Share link), and
  no explanation lines under a lesson's and a pattern's Publish.
- **Your lessons is one list, on both sizes (2026-11-16; owner: "duplicate content", "the page has one focus"):** on a
  laptop the list stands in one 880 column on the title's edge with no side pane, a row opens its lesson or course as on
  the phone, and a lesson's line has no "· learned", the check saying it.
- **Your lessons' row menu opens what it names (2026-11-16):** Open and Settings open the lesson or course and its
  Settings.
- **One menu for a row of Your lessons (2026-11-20; one implementation):** a lesson's and a course's More (Open,
  Duplicate, Settings, Delete with Undo) is one hook, `useOwnRowActions`, taking the row's lesson or course by its id.
- **Deleting the learner's own is one command, its Undo in order (2026-11-20; ADR 0053):** `deleteOwn`
  (`widgets/curriculum/model/delete-own.ts`) deletes lessons and courses, forgets the lessons' progress and returns one
  Undo that restores in reverse order.
- **Your lessons' rows keep one edge in Select (2026-11-20; `seven-questions`, Scan first 1):** the fold's margin in Select is 12 on a
  phone and 4 on a laptop, so every picture and name stands on one edge.
- **A table's head stands over its column (2026-11-20; `seven-questions`, Scan first 1, edges; LearnYoursLaptop):** a head's indent is on
  the word (`headPad` on an inner span), never on the column, so each head stands over its values.
- **One Add row (2026-11-16):** the kit's `ADDROW`, the last row of what it adds to, a plus in a soft circle in the rows'
  picture column, the words in the link colour (on the timeline the circle is a node of it); `ADDCARD` holds it alone
  where it adds a whole group (Add chapter, New course, Add section).
- **One New sheet (2026-11-16):** every New sheet opens with the kit's `NAMEFIELD` (the caps Name over a 52 field), its
  few properties as chips that wrap (`WCHIPS`, nothing cut), one Create at the foot, honey once named, and Cancel at the
  top.

### Songs, Explore and the editor

- **My songs is new, from Flat's library (owner, 2026-11-16: "I want new completely new design"):** the overview is
  Recently played (engraved covers, See all), Folders as cards with Favourites first; All songs is its own page with
  search, the count, a sort menu (Last played, Title, Composer, Added · Ascending, Descending) and a card per song with
  ···; Select checks cards and brings a bar of Add to folder, Favourite and Archive; New folder is a sheet of a name and
  Create. No place chips, no Sort and filter page and no Archive icon in the bar (`flat_songs.py`; spec
  `songs-library.md`).
- **A folder is All songs under its own name (Flat's playlist):** the same search, count, sort menu, cards and Select,
  with ··· for Rename, Colour, Share and Archive folder; empty, it is one card, "Nothing in this folder yet", with Add
  songs.
- **A playlist has no Settings page or Card style (2026-11-20; the owner's "unported pages"):** the playlist ··· holds
  Rename, Colour, Share and Archive playlist, the loss last; every place draws the one list the boards draw. A song's
  row in Select keeps its 88 height, so entering Select moves nothing. The kit's `MoreMenu` never opens a menu of one
  item: one act alone is its own bar button (a built-in playlist's Share with a group).
- **Songs reaches the Trash through Archive (2026-11-16):** Songs keeps the Archive row alone, Archive ends in "Trash · 2
  songs", and a song's Delete note reads "The song moves to the Trash, under Archive in Songs…".
- **Recently played holds only what was played (2026-11-16):** the laptop shelf holds the five songs played, as the
  phone's, five covers across the column.
- **A song never played says when it came in (2026-11-16; ux-writing, Clarity):** "Not started · Added 4 Nov". My songs'
  See all carries its count on a phone too, "See all 8", as on a laptop.
- **My songs and Explore hold their title still on a laptop (2026-11-16; ui-and-mockups: "controls never jump"):**
  Explore takes My songs' bar and full page, its columns running to the same edges.
- **Explore is Flat's feed:** search songs and people, Songs | People, chips, then one card per song (who shared it, its
  first notes with Play, title and level, saves, rating, Original or Arrangement); People lists who publishes. No
  comments are drawn, as the app has none (`songs_more.py`).
- **Explore's table in the board's columns (2026-11-20; ExploreLaptop's grid):** `EXPLORE_COLUMNS` holds minmax(200,
  2.2fr), 1.4fr, 128, 1.2fr, 72 and 44.
- **Shared with me says what Groups holds (2026-11-16):** the row reads "1 folder · Choir hymns".
- **A song's ··· leads to Settings, never beside it (2026-11-16):** the ··· holds Edit score, Edit the original and
  Settings, on both sizes; Settings holds Publish, Share link, Export… and Archive.
- **A song's laptop page is one centred column (2026-11-16; owner: "all of the main content should be correctly
  focused"):** 880 and centred, its head the cover beside the name and Continue, the rest under it.
- **One name for a cadence (2026-11-16):** the song page uses the Progressions library's name, numerals and type
  ("Perfect cadence I – IV – V – I" in the sans).
- **A song's chords raise their extension (2026-11-16):** "G⁷", "D⁷" on the song page's tiles, as the score and the
  Player.
- **One credit for the tune (2026-11-20; one word per thing):** Amazing Grace's tune is "New Britain (American folk
  tune)" everywhere, the credit fields included.
- **Bars are numbered from the first full bar (2026-11-20):** one kernel function, `barNumber`, says every bar as Dorico,
  MuseScore and Sibelius number it (the pickup goes with bar 1): the score, a section's bars, the song page's strip (16
  cells, the pickup's joined to the first), Your practice, the Player's loop and Sections, Played through (its fours
  from bar 1), the chord views, a progression's songs, the editor's caret, Copy and signs, and a take's roll and Keep
  bars; the systems number as the app counts (5 and 9 on a laptop, 2 and 4 on a phone, for a pickup song). A song's
  saved place keeps whether it opens on a pickup.
- **The Player boards draw the song the app engraves (2026-11-20; `seven-questions` 5, every piece of content real):**
  the Player boards hold the app's own Verovio systems of Amazing Grace (on a phone its seven systems: the pickup and
  bar 1, then 2–4, 5–6, 7–8, 9–10, 11–12, 13–16): the pickup, the Melody with John Newton's words over the Piano's grand
  staff, the pedal marks, and the chord names and headings where the app sets them. Each staff view and the one-line
  view draw from that engraving, so the playhead and loop know which bars each system holds. There is one verse of 16
  bars; the playhead starts on the pickup; no invented second verse. Played through says "Both hands · Play"
  (`design/specs/player-score.md`).
- **The Player's playhead stands on its own system (2026-11-16; ui-and-mockups: "the playhead is one line across the
  staves in sight"):** it runs from the treble's top line to the bass's bottom line of the system it plays.
- **A song wears its first notes in the Player too (2026-11-16):** the Player's song sheet heads a song with its incipit,
  as the library, a folder, Search and a song's Settings show it.
- **Played through says each thing once (2026-11-16; owner: "duplicate content"):** no line repeating the ringed card and
  Practise bars 5–8; its subtitle reads "Both verses · Wait · 2:24", not repeating the bar's title.
- **The Player's links lead somewhere (2026-11-16):** Played through's "4 min added to today’s practice · 23 days in a
  row ›" opens the Profile; Manage patterns opens Accompaniment; Sound and MIDI keyboard open Settings; Sections opens
  the song's page; each on the laptop's own board on a laptop.
- **A song's Publish is Flat's form (owner, 2026-11-16: "new completely new design"; `flat-score-editor` 089–090):** no
  Why publish card; under the song, a meter "How easily it is found" (n of 5) fills as the learner completes Title,
  Composer, Type (Original · Arrangement · Other), Tags (chosen chips with ×, suggestions with +) and a description of
  20 characters or more; Licence is a row opening a sheet (All rights reserved, CC BY, CC BY-SA, Public domain); then As
  others will see it (with its type and tags), the rights box and Publish. A first visit starts with the description
  empty, so Publish waits for it.
- **New song is Flat's new score, in one sheet (owner, 2026-11-16: "new completely new design"; `flat-score-editor`
  072–079):** the New dial's New song opens a sheet: Name; Staves as three tiles (Piano · two staves, Melody · one
  staff, Voice and piano · three staves); Tempo ♩ = 80 and Bars 8 as steppers; Key as Flat's grid, a row of sharps (G to
  C♯) over a row of flats (F to C♭), each tile its key and its count, C major when none is chosen and named beside Key;
  Time as 2/4 3/4 4/4 6/8 3/8 12/8; Create pinned at the foot, honey once named, opening the editor. A dialog of the
  same on a laptop.
- **Import says what it kept (2026-11-16; "Imports keep everything"; since 2026-12-12 nothing is left out to list):**
  the New dial's Import opens a sheet with one Choose a file (MusicXML or MIDI); after the file, the song's cover and
  facts, what came in (notes, tuplets and ties: All; tempo and metre changes; pedal marks), the marks kept as text named
  in ochre, and Open song. A dialog on a laptop.
- **Record starts from one sheet (2026-11-16):** Input (the connected keyboard, its home in Settings), Tempo, Click and
  Count-in (None · 1 bar · 2 bars), then a honey Start recording with a red dot, into the editor. A dialog on a laptop.
- **New folder is one sheet in every library (2026-11-16):** a name, Create honey once named, on Songs, Progressions,
  Accompaniment and the exercise books. A laptop's dialog carries no drag handle.
- **A learner's own study is a song (2026-11-19):** it lives in Songs; the exercise shelves have no Mine and no New
  exercise.
- **The editor's ··· is Flat's menu:** the song's own menu: Credits, Instruments, Version history, Layout, Playback
  sound, MIDI keyboard, Takes; Export and Print; and a Publish in Explore card. Credits is a form with Save;
  Instruments gives each instrument Solo and Show. The draft editor shares it (`editor.py`, `editor_draft.py`).
- **The editor's Undo, Redo, Delete and Add an instrument act (2026-11-16):** Undo and Redo step back and forward through
  what was just done; Delete turns the chosen note into a rest of its value, as Flat and MuseScore do, and the input line
  reads "Half rest". Add an instrument opens the instruments by name (Violin, Viola, Cello, Flute, Clarinet, Guitar,
  Organ); the one picked joins the Instruments sheet with its staff (Cello, Bass staff) and its Solo and Show. The same
  on the draft editor and the laptop.
- **Where the song is saved, beside Close on a laptop (2026-11-17):** the laptop editor's bar says "Saved on this
  device" (or "Saved to your account") in 13 soft ink after the Close circle, for the learner's own song; its ··· menu
  does not repeat it, and the phone's menu says it, its bar having no room.
- **The editor's score lies on the page, no paper sheet (2026-11-17):** Play and Edit show the score in the same place,
  on the page itself.
- **A section's mark is spelled once (2026-11-16):** the editor's score carries the Player's label and glyph ("1 · Verse
  1 · ♩ = 80", a drawn crotchet).
- **One tempo spelling in the editor (2026-11-16):** "♩ = 80" everywhere, the palette's Measures chip included.
- **The editor's palette opens on Recent (2026-11-17, Flat's `017`):** Recent, a clock tab, is first in the strip and
  the first group of the open palette and the laptop's panel: the eight tools used last from every tab (values, modes,
  marks, lines, dynamics, chord symbol), the latest first, seeded with quarter, eighth, staccato, accent, slur, mf, p
  and the chord symbol; each still lives in its own tab, and a tool used from Recent keeps its place there, so nothing
  moves under the finger. The folded row shows Note's input modes before its values.
- **The palette's groups fold, as Dorico's panels (2026-11-17, `dorico/142`):** in the laptop's panel and the phone's
  open palette each category's heading (Recent, Notes, Pitch, Articulations …) is a 44 row with a chevron; tapped, the
  group folds shut and stays so on the device (`palette.<category>` in the folded sections); the folded row has no
  headings.
- **The palette's sections in Flat's names on the boards (2026-11-20; owner, 2026-11-16: "i want to copy the look of the
  flats palete"):** Note, Pitch and representation, Key signature, Time signature and Barlines and repeats (`flat-score-editor`
  099, 121–125), each on one line.
- **The takes stand in the editor's frame (2026-11-20; the app's `/edit/<id>?takes`):** a page over the full-screen
  editor with no sidebar (`full_laptop`), its Back to the editor.
- **A named take keeps its date (2026-11-16):** "9 November, 18:41 · 0:41 · 92 BPM".
- **A take counts its bars once (2026-11-16):** under the piano roll, whose ruler numbers the bars, the line reads "212
  notes".

### Practice

- **Every Practice page on a laptop as one centred column (2026-11-16):** Intervals, a progression, a pattern, an
  exercise and the Chord finder each read down one 880 column under the keys, the subject first and the rest after it,
  the bar centred on the column; no rival column.
- **Chords takes the theory pages' column and their name's edge (2026-11-16):** the laptop column is 880 with 24 gaps,
  as Scales, Intervals, a progression, an exercise and a pattern, and the name (root · type · bass) starts on the
  column's left edge.
- **The Metronome and the Tuner on a laptop are one centred column (owner, 2026-11-16: "the practices on the right robs
  the focus from the main content"):** the tool leads a centred column, 760 for the Metronome and 560 for the Tuner,
  its rows under it as on the phone, and Subdivision's popover opens under its row.
- **A practice result on a laptop is one centred column (owner, 2026-11-16: "the page has one focus"):** one 760 column
  centred: the verdict, the figures, the run, then Practise mistakes and Retry 400 wide with the personal best under
  them.
- **A practice result says each number once (2026-11-16):** "11 of 12" stands under 92% in the Accuracy tile, as the
  Timing tile carries its detail, with no line repeating them. In Finger technique, Hanon's line reads "Finger
  independence".
- **Scales and keys is one page, ported to its board (owner, 2026-11-16: "are the tabs correct? do we need them …
  should we somehow merge them"; 2026-11-17: "what is wrong with the scales and keys? didnt we refactor them?";
  piano-chords-and-scales-app `006`–`013`):** no tabs, no signature line, no note list, no Left/Right hand lines and no
  Songs in this key; one column: the keys, Tonic ⌄ Scale ⌄, the run on its grand staff ("No standard fingering for this
  scale" only where none is), Chords in G major as the chord cards (keys drawn, name and numeral; a strip on a phone,
  seven across on a laptop), On the circle of fifths › as the key's IV · I · V slice, then Practise in the Player; on a
  laptop one centred 880 column under the full-width keys, the staff 640, Tempo · Play scale · Hands centred on the
  column. The lessons' "Harmonise E in C major" links open the key's page as "Chords in C major".
- **Scales draws the key on the circle of fifths, not in words (owner, 2026-11-16: "what is with this relative minor,
  refactor htis. and on the circle of fifths. this doenst make any sense"):** the key's slice of the circle, IV · I ·
  V, each major over its relative minor with its signature, the scale's own cell lit and each a tap to that key; the
  heading opens the Circle of fifths, the one home of the whole circle.
- **The run on a grand staff, each hand's fingers on its own staff; the key's facts computed (2026-11-16,
  piano-chords-and-scales-app `006`):** the left hand has its bass staff two octaves under the right, its fingers under
  it, and no text lines of fingers. The key's facts are the scale's own (F♯ major: D♯ minor, between B and C♯), shown
  for major and minor keys only.
- **Scales says the signature once (2026-11-16; owner: "duplicate content"):** no "1 sharp" line under G major. The Hanon
  row's line names its book, "The Virtuoso Pianist, part one".
- **The Chords staff says each thing once (2026-11-16; owner: "duplicate content"):** no letters beside its noteheads and
  no "Right hand 1 2 3 5" under it. The chord symbol over the staff stays: it is the button that changes that chord
  once the staff holds several.
- **The Circle of fifths is the wheel alone (2026-11-16; owner: "duplicate content", "the page has one focus"):** the
  key's name and signature sit in the wheel's empty centre, the wheel centred alone on both sizes, Play the chords ·
  Scales centred under it. Its Practice row reads "Every key and its signature".
- **Roman numerals in one type (2026-11-16):** the sans everywhere, the Circle of fifths included.
- **The Chord finder names its key once (2026-11-16; owner: "duplicate content"):** the picker reads "Imaj7 in C major
  ⌃", the line under the name says only what the chord is, and the settings have no Spelled in row.
- **Intervals in one grid, no Simple · Compound tabs (owner, 2026-11-16: "are the tabs correct? do we need them …
  should we somehow merge them"):** the compound intervals follow the simple ones in the same grid, four rows of seven.
- **Intervals says each fact once, the same on both sizes (2026-11-16; owner: "duplicate content"):** no "7 semitones · C
  up to G" line; the ⓘ holds the meaning; Down and Inverts to on both sizes, with no laptop card under the grid.
- **The Tuner asks only when it hears nothing (2026-11-16):** "Play or sing a note" shows only in the Listening state,
  and keeps its line so nothing moves.
- **Practice's Exercises list the pages they open (2026-11-16; owner: "check between the pages"):** Finger technique (2
  exercises) and Jazz vocabulary (4), one row per page, the books named on the page.
- **An exercise reads in one order on both sizes (2026-11-16):** the staff, The exercise, then How to play.
- **What a page says twice goes (2026-11-16; owner: "duplicate content"):** a pattern has no "The hands" rows, a
  progression no sentence restating its tiles, an exercise no staff caption repeating How to play.
- **A progression is practised one way (2026-11-16; ui-and-mockups: "one way to each action", "one icon, one
  meaning"):** no floating Practise; "Practise in the Player" is the heading and its first row "In C major · C G Am F,
  round and round"; "Circle of fifths, falling" has no notes its line already spells.
- **A pattern is practised as a progression is (2026-11-16; one icon, one meaning):** no floating Practise; a "Practise
  in the Player" group stands over Used in, as on a progression, a chord and a scale: In C major · C F G C, round and
  round; Chromatically, rising · C D♭ D E♭ ….
- **A progression's page, held against piano-chords-and-scales-app (2026-11-16, `024`):** a passing chord is the same
  playable row as the walks above it (the honey play at its start, its name, one line; it plays in place, so no
  chevron); Open in the Chord player is a row of its own, not under “Songs with this progression”.
- **A progression's row wears its chords as a picture (2026-11-16, seven-questions' Scan first 3):** the row's tile draws each chord as a
  column in its role's paint (Tonic peach, Predominant sky, Dominant sage), the progression page's tiles in small, phone
  and laptop; Search's result for a progression wears the same picture; the Progressions page keeps its numerals.
- **Edit progression on a laptop is one column, in the phone's order (2026-11-16):** one 704 column at the title's edge:
  Name, How it sounds, The progression, Style, Lines.
- **Edit progression holds the line the progression's page prints (2026-11-16):** one text, the page's ("Bright and
  singable, the sound of a thousand hits").
- **A learner makes their own progression from its page (2026-11-16):** the page's foot carries Make your own from it
  beside Open in the Chord player, and Edit progression's notice points there.
- **Progressions makes one way (2026-11-16; one way to each action):** New progression, opening the progression's editor,
  beside New folder.
- **Recently used is one list, never a row twice (2026-11-16):** every Practice library leads All with its Recently used
  when nothing is searched or filtered, and it is the whole of the Recently used place, newest first.
- **A pattern lives in its book folder, and its page names the same book and level as its row (2026-11-16):** "Called to
  Play · Level 1", no "Built-in".
- **The learner's own row carries its ··· (2026-11-16):** in every Practice library a row the learner made has a trailing
  ··· in place of the heart (one trailing control per row), opening its sheet on a phone and a menu on a laptop: Add to
  Favourites, Rename (the one name sheet, Save), Delete in crimson, gone at once with “… deleted · Undo”. Built-in rows
  keep their heart.
- **The Chord player rests on its chart (2026-11-16; owner: "the page has one focus"):** Follow a MIDI arranger is off at
  rest, and the panel is drawn as the state "Following the Genos".
- **The Chord player's palette writes chords as its bars do (2026-11-16):** the extension raised, in the bars' sans
  ("G⁷").
- **The Chord player's acts all act (2026-11-16):** + Add section adds Section D with four bars and the last section's
  Genos panel; Share's Copy link answers "Link copied" on the button. The ··· menu has one "Save to my progressions",
  which says "Saved to My progressions" in a toast clear of the transport. The menu's rows are white on the sheet, as
  every menu's are.

### Profile, Groups and Administration

- **Profile to its board (2026-11-17):** each tile leads with its figure and its mark at the right on one row, the name
  one line under it in 13 soft ink, 12 padding; no Next badge card; Practice history follows the week in the first
  column, Badges and Achievements in the second.
- **Profile reads in one order on both sizes (2026-11-16; ui-and-mockups: "phone and desktop have the same features,
  text and layout logic"):** the week's chart, Practice history under it, then Badges and Achievements.
- **Profile's badges say how near the next tier is (2026-11-16; owner: "duplicate content"):** each badge row says it,
  "Silver · 2 more days to Gold", "Bronze · 1 more song to Silver"; no Almost there card.
- **An achievement is never a badge's tier, and a record never a Profile tile (2026-11-16):** a milestone reached as a
  badge's tier is that tier (the notification reads Bronze Repertoire); the Achievements page's records are Level,
  Longest streak, Best accuracy and Days practised.
- **Notifications read newest first, everywhere (2026-11-16).**
- **Actions where they belong; a group looks like a group (owner, 2026-11-16: "the actions should be properly placed and
  the groups dont look like groups at all, and such thigns like actiona correct placement should be across the app";
  "why add member is not at the bottom, and have you looked the examples?"; "why the show all is not under the add
  member, do they need to be together"):** as Noji's Participants and deck settings draw it, a list of groups is rows
  with up to three of its members' avatars overlapping (the app's one avatar: the initial on sand), the name and its
  count, a chevron; New group and New flag are the floating honey + on a phone (a New button in the laptop's bar), each
  the one New sheet; a group is its own page: Members (avatar, name, email, its ··· holding Remove from group, which
  asks first since it reaches another person), Add member as the card's last row, "Show all 14 ›" a quiet link under
  the card; Feature flags (no explanation line, a new flag starting at No one); Delete group alone at the foot. Never an
  inline New field above a list, loose Add or Delete links, or Add above the people it adds to.
- **One group, drawn once (2026-11-16):** the learner's Groups and Administration draw `FACES`, the members' avatars on
  sand; both group pages end with Delete group alone at the foot, Share a folder… is the shared folders' Add row, and New
  group is the one `NEWNAME` sheet with Create honey once named.
- **Administration's overview leads on (2026-11-16):** each figure opens its section (the account figures Accounts, Errors
  the Error log, Open reports Content reports, Unpublished drafts Drafts), and each draft opens its editor, the laptop's
  on the laptop.
- **Accounts wears one person, Groups two (2026-11-16).**

### The canvas and the way of working

- **Ports copy the board's code, not its picture (owner, 2026-11-13: "why dont you follow the design artifact and dont read its
  code how it implements and does things to create accurate redign of our app. the chords page doesnt look like the
  design at all, and the same with other components like the piano or the floating actions what is with this white
  border around the actions"):** every port reads the board's generator and its kit helpers and copies their values;
  the dock is the board's glass capsule (68 tall, 8 inside, 50px pills, the 52px honey circle), never an opaque white
  rim round grey pills.
- **Question every part before polishing it (owner, 2026-11-16: "you shouldnt just take the current app design as so it
  should be … question every decision and every component … so that we dont have unneded components unneded pages,
  duplicate content … are the tabs correct? do we need them … what is already know by the user"; "you should also
  check between the pages for these thigns and across the app"):** each page, tab, section, control and explanation is
  asked whether it is needed, said elsewhere, better merged, moved or shown as a picture, or already known; what fails
  is removed or merged in the same turn, and only what survives is polished (`ui-and-mockups.md`, Building a screen,
  step 2; `SKILL.md`, Loops and refactors). The same is asked between pages and across the app: two pages showing the
  same thing, a page repeating a section of another, a tab or page that could be its parent's section, one act
  reachable two ways; one home is kept, the rest link to it or go.
- **Examples first, by file name and on the web (owner, 2026-11-16: "remove the all examples of the piano-trainer
  app"):** before refactoring a control, component or page, its examples in `piano-data/reference-apps` are found by
  file name and opened, and screenshots of it in shipped apps are searched on the web. Dorico and Flat looked at most;
  `piano-chords-and-scales-app` welcome; `music-theory-book-app` for learning content only, never UI. Piano Trainer's
  own old screenshots are not in `piano-data`.
- **Testing is in English only (owner, 2026-11-16: "stop testing in russian ... only in english"):** the harness shoots
  `en` by default, every check and pass reads English; the Russian strings are still written for every change, never
  shot.
- **The canvas draws Day only (owner, 2026-11-16: "remove all the night versions"):** no Night board on the canvas, its
  index or its generators.
- **The canvas holds only what it builds (owner, 2026-11-16: "remove all the stale code from the canvas, all that is not
  needed anymore, and clean up them"):** no script no build runs, and no helper nothing calls.
- **A laptop board never opens a phone board (2026-11-16):** every link on a laptop board points at its laptop board
  (`laptop_links.py`).
- **The app's layers lie over the real Learn (2026-11-17):** the board of search, MIDI, the notices and the route states
  lays them over Learn itself, built from Learn's own parts with its data (Continue, Levels, your lessons, Courses),
  phone and laptop. The search sheet's Recent searches and Suggestions each sit 8 over what they head, the groups 24
  apart.
- **The Chords boards on the kit's type scale (2026-11-19, the laws: a post-process is a drift):** no post-build rewrite
  of sizes; the Chords boards take the kit's sizes (sheet titles and Done 17) as their siblings do.

## Actions and menus

### Actions, losses and menus

- **One way to each action (owner: "why are there duplicate buttons and actions"):** an act has one control; no second
  button or menu item for the same act.
- **Drag, never Move up or down (owner: "why dont drag and drop"):** order is changed by dragging.
- **Short menu items; change it everywhere (owner: "and not just in one place"):** a changed pattern changes in every
  place it occurs.
- **Only what works here; a menu leaves out what cannot be done (owner: "only the relevant actions and ui should be
  shown and not ui that doesn't work"; loop, 2026-11-13):** only the relevant actions and UI show, and a choice never
  moves you to another tab. A menu or a gear has no greyed item with a reason (Feedback before a take, Voice commands
  without a voice, Sections with one, Hide on the last staff in sight); an in-place control may still grey.
- **One icon, one meaning; one home per idea:** the page shows what you look at, its Settings how it always behaves.
- **Floating buttons:** the main action a honey 56px circle, a second a raised 48px; a dial opens as a card of rows.
- **Cards whole (owner: "don't you see how bad this looks with these cut borders"):** a card is never drawn with its
  borders cut.
- **Undo instead of asking (owner, 2026-11-07: "adopt also this"):** a loss that can be undone happens at once with Undo
  in its toast; only what cannot be undone, or reaches other people, asks first.
- **A loss is shown as a loss (owner, 2026-11-07: "i don't like your rejection", of leaving out loss framing):** name
  what goes, by name or count, and let the way out name its cost; always true, never a fake countdown. A delete toast
  names the loss ("Lesson deleted", "Course deleted"), never a bare "Deleted".
- **Duplicate asks nothing (R38):** a copy loses nothing, so a song's Duplicate makes it at once, "Amazing Grace (copy)
  added to Church. · Undo"; no "Duplicate Amazing Grace?" dialog.
- **In Edit, a row's Remove is a red minus, not a red word (loop, 2026-11-15; Apple HIG, Lists and tables: editing):**
  the iOS delete control, a 22px red circle with a white minus in a 44px target beside the drag handle, named "Remove
  <title>" with its tooltip; Undo follows in the toast.
- **Filter chips show their counts** ("Advanced 6"); a chip with none is dimmed, not hidden.
- **Progress, by best practice (owner, 2026-11-07: "use the best practices"):** one practice record (time this week
  against last week, one bar per day on a value axis), a streak with milestones and rest days earned by practising (one
  per 7 days, two at most), and the week shared in a group. Drawn, not built.
- **A New sheet opens with its name focused (loop round 18):** New song, a New folder, a New group and every `NewSheet`
  put the caret in their name field as they open, the phone's keyboard up, as iOS's New Folder does.

### Layers: toasts, dialogs, menus, popovers

- **One toast (2026-11-18, 2026-11-19; Material 3, snackbars):** on a laptop every toast, the update banner too, is
  centred on its pane, 460 wide, 28 up, and over a lesson's floating foot bar 116 up, clear of it by 15. Inside, one
  shape on every board: an 8 gap, a 4·4·4·16 inset, Undo a plain 44 button; the update toast takes the toast's 14
  corners and 52 height.
- **Every confirm as the board's ASK (loop 24, 2026-11-15):** 372 wide on the page's paper, 20 corners, 20 in; the
  question 18 bold sans at the start, its line 15 on 1.45; Cancel (sand) and the act as two equal 44 pills, a loss
  filled in crimson; no band under them. One primitive, so ConfirmDialog, the deletion gate and every ask follow.
- **One menu shell on every board (2026-11-17):** every `role="menu"` wears the kit's `MENUSHELL`: 6 in, 16 corners, its
  10-round rows concentric, the glass with its ring (the rows' ···, Sort, New, Play as, Play over, What it plays, Hands,
  the Player's View and Song, the laptop's account menu). Menus are exempt from an area's spacing snap.
- **The account menu says only what is true (2026-11-17):** no Help in it (it opened Legal; the User guide's home is
  Settings › Support); Profile, Settings, Language, Sign out.
- **One dialog shape and one popover shape (2026-11-17; similarity, one shape per kind of layer):** every centred dialog
  is the sheet's 22 corners all round with the kit's ring and shadow and 20 inside, its top and bottom insets equal; one
  helper, `LAPSHEET`, makes a laptop dialog from a phone sheet (no grabber inset, no home-indicator foot). The Settings
  dialog on a laptop wears the 22 too, its deeper shadow kept as the largest window. Popovers are the menu shell's 16;
  Search's palette is 22. Surfaces otherwise: cards 14, fields and controls 12.
- **Every form on a laptop is the centred dialog (2026-11-17):** New song, New folder, New group, New course, New lesson
  and Rename all go through `LAPSHEET`, never a popover pinned to a corner. A caption stands 8 from its control
  (`LABELLED`), the sheet's 16 between fields (proximity).
- **Every popup's captions held to their controls (2026-11-17; proximity):** a caption sits 8 over what it names, never
  as near the group above as its own (Sort and filter's Sort by and each filter's name, Join with a link's Invite link,
  the Chord player's settings groups, a section's Main, each time through, a chord's Suggested chords, New course's
  Cover, Rename's Name). Titled menus (Play as, Play over, What it plays) keep their caption's own margin.
- **Every icon-only control names itself on hover (2026-11-17; `seven-questions`, Scan first 8):** every icon-only button has one tooltip
  (the library's floating + says New), never two.
- **Every sheet, dialog and the search palette is `aria-modal` (2026-11-18, WCAG 4.1.2):** a modal layer says so, so a
  screen reader stays inside it and the lines tool measures only the open layer.
- **One scrim (loop round 42; Material 3's scrim):** every modal layer dims the page by 32% (90% by Night), over the
  whole window on a laptop, the sidebar included.

### Lists, cards and rows

- **One list row on every board (2026-11-17; similarity):** a two-line row is a 16 title over a 14 line everywhere; a
  level's current lesson keeps its 700, its emphasis.
- **One hairline between rows (loop round 42; DESIGN.md: "a group's rows part by hairlines"):** all rows part by the
  soft sand line; a table's header rule keeps the firmer line, as it marks the columns.
- **One card corner, 14 (loop rounds 41 and 42; DESIGN.md `rounded.card` 14):** every card the kit draws and every
  surface over 120×60 that is a card is 14, and a group of rows on the card paper is one shape, 14 corners and the
  hairline ring (`BOXG`'s); a filled group on a sheet keeps its fill alone. Sheets (20), menus and pills keep theirs.
- **A list ends on its last row (loop round 67; closure):** the last row draws no hairline; the card's own edge closes
  the list.
- **A song list on a phone is one list, not a card per song (2026-11-18; edge-lines: "rows of Explore: a list, not a
  card each"; NN/g Cards; M3):** All songs, a playlist, a shared playlist, search results and Explore are one card
  holding their rows, a hairline from the title's edge (84: 12, the 56 tile, 16), moving right with the title in Select;
  Explore's rows take the same 56 tile and 84 edge (`SONGROW`, `SONGLIST`, `FEEDROW`).
- **A shared playlist is All songs' table on a laptop, and its songs' menu is a viewer's (2026-11-18):** View only, its
  song menu holds Practise, Add to a playlist and Favourite (`VIEWITEMS`), never Edit score, Settings or Archive.
- **An empty list has one shape (2026-11-18; `craft-details` Empty):** the kit's one empty state (`EMPTY`: a 72 honey
  tile, an 18/700 title, a 15 line, gap 8, 56 above and below, at most one link, no box), for Songs' first run, an empty
  playlist, Archive, Trash and Notifications. On a laptop the first run hides the sidebar's counts and every playlist
  but Favourites; on a phone Songs' first run has no Explore link (the Explore shelf below is the way there).
- **The kit's gallery shows the kit as it is (2026-11-18):** Admin › Component gallery shows the one empty state, and
  its Actions row only the button kinds the kit has (no Secondary beside Quiet, no `ink`).
- **Your lessons on a phone: siblings on one edge, a course's lessons indented (2026-11-18; HIG Layout):** every
  top-level tile, loose lesson or course, starts at 68 in the chevron's column, as on the laptop's table, and a course's
  lessons step in 16 more.
- **A switch row as its neighbours (loop round 37):** 16px and 52 tall, level with the link rows beside it, everywhere a
  switch row is used.
- **A switch that is off still shows its track (loop round 47):** every switch carries a faint inset ring, so off reads
  as a switch on any ground.
- **A chip reaches 44 both ways (loop round 41):** the one chip (`CHIPS`) is at least 44 wide, so a one-letter root
  reaches as far as it is tall.

### Targets and sizes

- **44 to touch (loop rounds 41 and 42, 2026-11-15; craft-details, Hit area):** every small target reaches 44 (40 at
  least on a laptop), widened by a ::before where the mark is smaller: Scales' and Intervals' tabs (a 44 track, each tab
  38), the Publishing pill, Your lessons' folder chevron (44 wide), a take's name, the bar's quiet title link (My songs
  · Explore), See all, the draft pill and a take's bar strip. Piano keys are left as drawn.

### Bars and places

- **The phone's bar stays while the page scrolls (loop 64, 2026-11-18; craft-details):** a bar stays on screen, glass,
  while the page scrolls under it; no hide-on-scroll.
- **Sibling pages wear one title size (loop 64 and 66, 2026-11-18; Jakob):** the learner's own lessons and courses are
  "Made by you", on the Learn overview's heading, its page and the board, one line at 402 (its chips still All · Lessons
  · Courses), its bar title every place title's 28 on one line, as Courses, Songs and Progressions. The app's `learn.ts`
  title follows, in `en` and `ru`.
- **On a laptop, Profile's place shows in the sidebar (2026-11-18, HIG Sidebars):** on Profile, a run's results,
  Settings, Administration and Legal the account row wears the current wash and `aria-current`, as Learn, Songs and
  Practice do on theirs.
- **Signed out, the sidebar says so (2026-11-18; ux-writing, Trust):** signed out, the account row is a person's outline
  and Sign in, current on that page; its menu reads Not signed in, Settings, Language, then Sign in apart.
- **Sign in's name is in its bar (2026-11-18; one bar shape, one title):** the bar names the page (Sign in, Create an
  account, Check your email…) beside Close, phone and laptop; the phone's form starts on the 16 gutter; the laptop's
  column starts with the app's mark and the ways in.
- **A lesson's laptop bar as its phone's (loop, 2026-11-15):** Back and the lesson's acts, no centred parent name.
- **Chords wears the one bar; a group on a page is the white card (loop round 43):** every page uses the kit's TOP, 56
  tall, its title centred, Chords too. Groups on a page are the white card with a hairline ring (the fill belongs to
  groups inside a sheet): the Metronome's settings, the Tuner's Reference pitch, the Chord finder's Also read as ·
  Played · In these keys.
- **Chords keeps the app's sidebar on a laptop:** every laptop board draws the one sidebar (`SIDEBAR` in `calm_kit.py`).
- **Shortcuts only where there is a keyboard (loop, 2026-11-15):** a phone's bar has no Shortcuts button or sheet; the
  laptop keeps them beside MIDI.

### On a laptop

- **Every laptop screen uses its width (owner, 2026-11-15: "the empty space should be properly used"):** no laptop board
  is a phone column in an empty window. As ruled per page:
  - **Takes:** the takes in a 372 column, the chosen one on sand; Review your recording beside it in a card filling the
    rest (the take across two bars, the piano roll with its split point, Quantize, Hide raw notes, Into, Discard · Save
    to score). ··· keeps Download and Delete. Focus folds the list away. The phone keeps its list and its Review page.
    On the chosen row the Play circle turns to paper, so it still reads as a button.
  - **Courses:** the shelves side by side (Beginner courses, Intermediate courses, Chords and improvisation in three
    columns, Method books under the first); Edit keeps the same columns with its red minus and handles, New course
    across the foot.
  - **A practice run's results:** the verdict, its three figures, the personal best and Practise mistakes · Retry in a
    400 column on the left; The run written out large beside it (six chords a line, 116 each, the marks under them). The
    phone keeps its one column with the actions at its foot.
  - **A folder:** the library's table (Title · Composer and key · Progress, the heart last), the window's width;
    Archived (2) closes the table.
  - **A song's section:** under the 2 × Verse card, Chords and In time on the left, One change at a time and Patterns on
    the right, in a 1180 page; Practise floating at the foot.
  - **New pattern and a pattern's Edit:** the name and the hands' choices on the left; How it plays on the right, twice
    as tall and kept in sight, Cancel · Save under it.
  - **A take's page:** the name, Play and the piano roll (720 × 220 with its bar strip) on the left; Keep bars, Download
    and Delete in a 380 column on the right.
  - **Edit progression:** Name, How it sounds and Style on the left; The progression and its Lines on the right, under
    the draft's pill.
  - **A song's Settings:** its groups side by side under the title: what it is on the left, sharing, progress and Delete
    on the right.
  - **Publish:** why publish, Category and Description on the left; As others will see it, the rights box and Publish on
    the right, kept in view as the left scrolls, in a 1180 page.
  - **Archive and Trash:** a 1180 table, Title · Composer and kind · Archived (or Deleted), Restore and ··· on each row,
    the page's one act (Restore all, Empty Trash) beside the title; on both sizes the Archive ends with a Trash · n
    songs row.
  - **Groups:** the groups and the folders shared with you are cards four across (a tile with the group's initial, or
    the folder's stack, over its name and line); a group's page in two columns, its name, invite link and shared folders
    left and its members right, 1180 wide.
  - **Explore's shelves:** New, Most saved and Top rated hold six songs each, a row of six in a 1180 page; a cover fills
    its cell, square, and the shelf runs edge to edge under its heading. The phone keeps its sideways shelves.
  - **A song's chords:** one row, a six-column grid across the column.
- **Running text at most 65ch on a laptop (loop round 43; craft-details, Text):** a lesson's paragraphs, a level's
  description and a pattern's or progression's note stop at 65ch; the figures beside them keep the column's full width.
- **A table's headers stand over their columns (loop round 43; seven-questions' Scan first 1):** the header row shares the rows' edges;
  each header starts on its column's first letter.
- **The laptop Player's views wear the Play · Edit switch's shape (2026-11-17; similarity):** Sheet, Diagrams, Grid,
  Lyrics take `MODESW`'s values: 44 high, hugging the word, 15 on 600 in ink, off 500 in soft ink.
- **Focus folds a reading page's contents (loop, 2026-11-15):** on Legal and a lesson on a laptop, Focus hides On this
  page (In this lesson) and leaves the reading column (680, 704) centred.
- **The laptop Profile's stats stand beside the name (2026-11-18, 2026-11-19; alignment):** the three stat cards fill
  the right half of the name's row, their first card on the Badges column's edge; the phone keeps its three tiles under
  the name. From 1024 to 1280 the learner and the tiles each take the whole row, so no label is cut; side by side again
  from 1280.

### Every width

- **Grids keep their count and wrap below a least width (2026-11-18; craft-details 5):** each grid is `repeat(auto-fill,
  minmax(max(least, (100% − gaps) / n), 1fr))`: the same n across at 1710, fewer when a cell would fall under its least
  width (Levels 220, Courses 176, Your lessons 240; the course's lessons, a level's lessons, the Courses page, the
  course's guided songs and Takes 200–240; Practice's tiles 140). The Chord player's chord palette takes min(420px,
  40%).
- **The practice runs hold at 1024 (2026-11-18):** the run's column is min(1180px, 100%) (also the lesson and the
  course), its bars start at the card's edge when they overflow and are clipped by it, and Setup is centred over the
  transport that opens it.
- **Explore's table holds at 1024 (2026-11-18):** Title keeps at least 200, Shared by shares the rest with Composer, the
  headings on one line.
- **The phone layout holds at 744, an iPad upright (2026-11-18; craft-details 5):** every 2D keyboard places its keys in
  percent of its own width; the Player's score region centres on a 402 column, the floating piano with it, and the
  sheets' scrim covers the whole screen.
- **The Metronome's last row clears its floating Start on a laptop (loop 64, 2026-11-18):** one centred column, the
  beats 112 high, the last row ending above the Tap · Start bar.
- **Played through holds its column and its gaps (loop 64, 2026-11-18):** the sheet's title starts on its 16 column, and
  its two- and four-column grids stand 12 apart.
- **The Theory pages pin their keys, as Chords (loop round 66, 2026-11-18; Jakob):** Chords, Scales, Intervals,
  Progression and Exercise hold their keys under the bar, 150 on a phone and 180 on a laptop, and only what follows
  scrolls, the first content 16 under the keys on a phone and 28 on a laptop.
- **On its side, the keys scroll with the page (loop round 66):** on a screen under 520 high (a container query) the
  pinned pages scroll keys and page as one column; upright, the keys stay pinned.
- **The editor docks its palette from 48rem, a phone on its side too (loop round 66):** from 768 wide the score stands
  at the left and the palette, its keys inside it, docks 380 wide at the right, no grabber, its rows keeping their
  height and the panel scrolling; upright and at 744 it stays the bottom sheet. A practice result on its side sets
  Practise mistakes and Retry in one row.
- **The Player's keys and transport hang from the foot (loop round 66):** both stand at the same distance from the
  screen's foot whatever its height.
- **A chord run on its side keeps its music, keys and Play (loop round 66):** the music scrolls in what is left, the
  keys and Play stay at the foot, and on a short screen Play stands left of the centred music.
- **On its side, the tab bar is a compact capsule (loop round 66, 2026-11-19; Apple HIG, Tab bars, compact height):**
  under 520 high it stands 440 wide and 52 tall, centred, each icon beside its word, its places 44 tall, 4 in, 24 above
  the foot; the + of Learn and Songs level with it at the right, its menu above. It steps away on a sub-page at every
  phone width. Upright nothing moves.

### Pages

- **Continue shows the level's progress on a phone too (2026-11-18; seven-questions' Scan first 3; goal-gradient):** both sizes draw one
  `CONTBAR` (6 high, METER's track, the one FILL).
- **Continue opens its lesson (2026-11-18):** the Continue card's round button opens the lesson.
- **Archive and Trash hold only their own empty state (2026-11-18):** no "Empty folder" state.
- **A course's Versions opens its versions, as a lesson's (2026-11-18):** a sheet on a phone, a popover under the row on
  a laptop (right edge on the card's), with Restore on each.
- **A course's button names the lesson (loop round 42, ux-writing):** "Continue: The bass clef", as Your course's
  "Continue: Warm-up before church"; no separate "Next: …" beside the progress.
- **A course card names its level, not its shelf (loop round 43; craft-details):** the badge is the level alone
  (Beginner, Intermediate); the Courses page keeps the shelf headings.
- **A course's songs stand on its lessons' grid (loop round 67; NN/g):** on a laptop the guided songs stand bare on the
  lessons' four columns, their pictures 44 as the lessons' marks; the phone keeps its grouped list.
- **A lesson's steps stand on its column (loop round 67; seven-questions' Scan first 1):** the numbers sit on the column's edge in a 24
  column of their own, a wrapped step hanging under its words (phone, laptop and the editor's Steps block).
- **A section's own name stands on the paper (loop round 67; NN/g):** "2× Verse · bars 1–16" stands on the paper on the
  column's edge, 8 under the bar and 24 above Chords, never in a lone card (phone, laptop and the song settings' section
  page).
- **A person in Explore has a page (2026-11-18; Flat's profile page):** Back to Explore, their name in the bar, their
  initial and "2 songs in Explore · classical studies" beside it, then their songs in Explore's rows (the table on a
  laptop); a song opened there comes Back to them. The public song page follows the song (Shared by, Composer, Type,
  Level, the chips, About), and the people rows count the songs truly.
- **A public song's chart is its own (2026-11-18, real content):** each carries its own key, metre, tempo and sections
  in the musician's names (Canon in D: Ground and Variation over D A Bm F♯m G D G A; Gymnopédie No. 1: Gmaj7 and Dmaj7
  in D major, 3/4).
- **One cover for a song and one for a folder, everywhere in Songs (loop, 2026-11-15):** a song its first notes on a
  staff, a folder its stack of pages in its paint, never a treble-clef tile or a key letter; Explore's cards and a
  public song's page show its first page in small on the card's paint.
- **Recently used in every Practice library (loop, 2026-11-15):** Progressions, Accompaniment and the Exercises say
  "Recently used"; Songs keeps "Recently played".
- **Each book of exercises its own picture (loop round 43):** Barry Harris wears "6°" on lilac; the swung eighths stay
  with Piano With Jonny.
- **Fingering in ink on every staff (loop round 43):** as engravers print it.
- **The Chord finder names its chord in the serif (loop round 67; one type scale):** Literata 44 on both sizes (the
  siblings' 36 is for a name under a picture that leads).
- **The Profile's tiles wear one ink, the streak alone its flame (loop round 67; seven-questions 4):** the tiles' icons
  are Soft Ink; only the flame keeps its paint.
- **One piano, two places, one size each (owner, 2026-11-15: "one keyboard"):** the piano that shows (Scales, Intervals,
  Progression, Pattern, Exercise, Chord finder) stands at the page's top, 150 on a phone, 1462 × 180 edge to edge on a
  laptop; the piano you play stands at the foot, 112 on a phone and 170 on a laptop, flush with a hairline above, across
  its whole column (Check a song: phone 128, laptop a 760 card; a chord run: a 760 card; the Chord player: 160, a
  rounded card; the score editor: 132). On a laptop the run's staff and transport stay in a 760 column above the keys.
- **The Chord player's keys as every board's (loop, 2026-11-15):** on a laptop the playing piano runs the window's width
  at its foot, under the chart and the Style column, showing at least C2–C7 when the Range fits; the phone keeps its 2½
  octaves at 112.
- **The Chord player's dock is its controls, the gear its settings (loop, 2026-11-15):** Key, Tempo and Repeats each
  open their own wheel (a popover rising from the dock on a laptop); Key rewrites the chart, the palette and the keys.
  Settings hold no Transpose or Repeat; the laptop's side column has no second Style.
- **The Chord player's Genos strip in the laptop's right column (loop round 41):** under the key's chords as a card with
  its ring; a phone keeps it over the dock. Every laptop dock (`DOCK_L`) blurs what passes under it.
- **The Player's runs drawn, not sketched (loop round 41):** walk the chords, the chromatic walk, a progression in 12
  keys and an exercise take the run view's parts: their own music engraved on the treble staff, the one piano edge to
  edge with the first sound in its chord-tone paints, Setup · tempo · Play centred over the keys, the staff 1180 wide on
  a laptop.
- **The Player's piano grips only with the piano (loop round 41):** the grip and corner handles show only while the
  piano does.
- **The editor's palette tables end square (loop round 41):** on the laptop's docked palette a section short of a full
  row of eight is filled out with blank cells that take no focus and show no tooltip.
- **A take's words and Check's Clear (loop round 41):** a take reads "212 notes · 14 bars", its action "Keep bars 3–10";
  Check's Clear is dimmed, as Check, until a key is chosen.
- **An achievement not yet earned wears a lock (loop round 41):** Lucide's lock in soft ink (88 square, 36 lock on its
  own page), on the Profile, the Achievements page and the achievement's page.
- **Errors say what failed (loop round 42, ux-writing):** the error screen reads "This screen could not open" (Reloading
  usually fixes it…); offline is no error: "You’re offline", its body adding that songs and lessons on this device still
  open, its button Try again.
- **A song's page on the scale (loop round 42):** its sections set their title 12 above the card; the chord diagrams and
  Continue · From the start stand 8 apart.
- **The Profile's figures on the scale (loop round 42):** the three tiles pad 12 all round and their icon sits 4 from
  its label.
- **States in the States box (loop, 2026-11-15):** every board's states are drawn in the box beside its frame: your
  lesson's and course's Settings (Rename open, In courses open, Deleted with Undo, Progress reset with Undo); Check a
  song (keys chosen, a wrong answer "Not quite: it's C E G" with the count at 1 wrong, a right answer, the answer shown,
  Results); the score editor (the palette open, a rest chosen, a clef waiting for its place "Treble clef: tap the score
  where it goes · Cancel", the piano hidden, Score settings open); Administration (below).

### Search

- **Every Search opens the one palette (loop, 2026-11-15; 2026-11-18):** on a laptop Search is the sidebar's field (Ctrl
  K), with no second Search in a bar; on a phone, with no sidebar, Search stays in the bar. Every Search control opens
  the palette; the page drawn under it is Learn, its chapter rows carrying the lesson's marks (a tick on sage done, 7 on
  honey "7 of 18" in progress, 8 and 9 on sand next). The page drawn under the app's layers stacks Learn's Continue card
  over the level's lessons.
- **Search's rows wear their pictures (loop rounds 41, 42 and 62; seven-questions' Scan first 3):** every row, suggestion or result, is
  60 tall with its 36px picture at its head (a song's incipit, a lesson's white circle, a folder's stack, a course's or
  a Practice page's tile, a chord or scale the tile of the page it opens on), its title semibold, its line under it
  saying where it lives ("Continue · Lesson 1 of 11", "Practice · Theory") and a chevron. The lesson count is one helper
  (`continuePlace`) for Learn's Continue and Search.
- **The phone's Search sheet holds still (loop round 42):** it stays at the large detent (86%) whatever is typed, as
  iOS's search sheets do.
- **The laptop palette holds still (Raycast, Linear):** one height (600), its field pinned at the top and its keys at
  the foot on a hairline, the results scrolling between; the foot is keycaps: ↑ ↓ Move · ↵ Open · Esc Close.
- **Search's Recent searches belongs to its chips (2026-11-18):** the heading 21 above, nearer its chips than the field.

### Night

- **Night for every page (loop, 2026-11-15; loop round 41):** every board has its Night drawing beside it, through the
  one map in `night.py`; a cover's paper is the night's card and its ink the night's ink. Settings' Appearance previews
  keep their own theme by Night.
- **No Night or Russian checks (owner, 2026-11-15: "dont check the design in night mode and russian language"):** the
  visual passes look at Day and English only; Night boards are drawn, never inspected.
- **No earlier drafts on the canvas (loop, 2026-11-15):** no legacy shape is kept on the index beside the ruled one. The
  pattern list says "Repeated chords (8ths)", never "Pulsing chords".

## Profile and Settings

### Profile

- **memory-palaces' Profile:** the initial, three figures, Activity, badges. The Account is Settings' first row; Sign
  out and Delete are rows asking in a dialog.
- **Canvas 128 (2026-11-11):** Profile shows the week as one bar a day and the next badge as a ring; Settings rows carry
  coloured squares and grey values, Appearance is three small screens.
- **Profile to its board's colours (loop round 13, 2026-11-14):** the week's bars and the next badge's ring in the
  board's copper (today full, the other days at half), "Next badge" in the eyebrow's rust, the week card's 15px bold
  title and 14/12 padding; a tile's figures outrank their units ("2 h 45 min" in a third of a phone).
- **The Profile's tiles even (loop round 60, 2026-11-16):** each icon sits at the right of its figure and the label is
  one line under it, phone and laptop.
- **The three tiles all answer (loop round 46, 2026-11-16; 2026-11-18, against Noji's Activity):** Day streak opens its
  page, Practice time Practice history, Songs learned All songs; alike things act alike (seven-questions' Scan first 4).
- **The figures add up (loop round 48, 2026-11-16):** the Practice time tile is never less than the week's minutes (over
  38 days, 12 h 40 min in the records; the tile, which must fit a 393 phone, says 12 h). Best accuracy reads 94%, as
  every other percentage.
- **Last 7 days reads as a chart (loop rounds 34 and 49; craft-details, Charts):** the card is "Last 7 days", a rolling
  week with today last; a value axis at 0, 20 and 40 minutes with hairline gridlines and a baseline, the minutes in the
  header, the bars' ends flat (2px), from the one WEEK drawing.
- **Last 7 days never contradicts itself (loop 23, 2026-11-15; loop round 62, 2026-11-17):** a day practised with no
  timed minutes counts and shows as a short stub in the played paint; "Play anything today and it shows here." shows
  centred over the flat days only for a week with no day practised.
- **Profile's week under its own heading on the phone (loop 63, 2026-11-17; consistency):** "Last 7 days" and its
  summary head the card from outside, as every section on both sizes.
- **The week's chart fills its box on a laptop (loop round 67; edge-lines):** 3.6px a minute (150 tall, the 20 and 40
  lines with it), so both boxes of the row keep one height; the phone keeps its 72.
- **Profile on a laptop in rows that meet (loop round 63, 2026-11-17; 2026-11-18; 2026-11-19; edge-lines, boxes side by
  side):** the learner and the stats span the page, then Last 7 days beside Badges and Practice history beside
  Achievements, each pair's headings and cards level, the rows 32 apart and the columns 32. Each row's two boxes stretch
  to one bottom edge, a box inside a fold included, the chart centred in its box; a caption that is no target takes its
  text's height.
- **Profile on a laptop without rows cut in two (2026-11-17):** Practice history's score leads the row in a 52 tile,
  phone and laptop; the laptop's rows in Badges, Practice history and Achievements carry no chevron, each the link.
- **The learner's picture stands on the page's column (loop round 67):** no inset on the hero, signed in or guest; the
  picture starts on the column the title and every box start on.
- **Profile's guest head as its board (loop round 37):** the picture centred on the words, the title 22, the line
  14/1.4, Sign in a 44 bold honey pill.
- **Signed out wears the person (loop round 46, 2026-11-16):** Settings' Sign in card and Profile's guest show a person,
  one glyph for someone not signed in.
- **The Profile's pages use a laptop's width (loop round 41; the owner: "the empty space should be properly used"):** in
  a 1180 page: Streak's month beside Longest streak and Days this month (380); the badges two to a row in one table;
  Personal records (420) beside the Milestones; the 30 days' chart (480, held in view) beside the runs by day.
  Notifications and a badge's or milestone's own page keep the 704 column.
- **Profile's pages on a laptop keep the phone's bar (loop round 46, 2026-11-16):** Streak, Badges, Achievements,
  Practice history and Notifications carry Back (and ··· on Notifications), no bell or gear; the bell and the gear stay
  on Profile.
- **Profile's sub-pages as their boards (2026-11-20):** Achievements, Badges, Practice history and the Streak page stand
  8 under the bar; their lists are Profile's rows (60, an inset hairline, 8 over and under); Achievements' records read
  Level, Longest streak, Best accuracy and Days practised; an unearned achievement's name in Soft Ink, each way to earn
  one a plain instruction ("Record a take in the score editor."); the week's empty line set in the chart's plot. A
  first-run streak flame is unlit at 0, outlined in Soft Ink.
- **Profile's first run on the board (2026-11-19; craft-details, Empty):** the tiles at 0, the week's flat baseline
  under "Play anything today and it shows here." on a 0 · 5 · 10 axis, no notifications, Badges not started over empty
  bars, every achievement locked, and Practice history's empty card with Open Practice, its one next step. Badge tiers
  are the app's table: streak 3 · 7 · 30 · 100 days, lessons 1 · 10 · 30 · 75, keys 3 · 8 · 15 · 24, days practised 7 ·
  30 · 100 · 365, songs or playlists made 1 · 5 · 15 · 40.
- **A badge says how near its next tier is, in its own unit, over a bar (loop round 62, 2026-11-17; Tiny Instrument's
  locked-badge progress):** "Silver · 14 more days to Gold", "1 more song to Bronze" before the first, "Gold · every
  tier earned" at the top; a 6px bar in the learned paint under it, no "16 of 30" beside it, on Profile's three and the
  Badges page, both sizes.
- **A badge's notification wears its medal (loop round 46, 2026-11-16):** the star medal in its tier's colour, as the
  Badges page.
- **The streak's line is true to the day and names its reward (loop round 62, 2026-11-17; 2026-11-18, laws "One outcome
  per screen" 12a):** once today is practised: "Today counts. 2 more days to the Gold badge.", the true next step;
  before it, "Keep the flame alive…"; with none, "Practise today to start a streak."
- **Rest days keep a streak (loop round 62, 2026-11-17):** each seven days in a row earn a rest day, two kept at most; a
  missed day uses one and the streak holds. The Streak page's month rings a rested day in the practised paint (filled),
  today in copper; Rest days n of 2 with its ⓘ stands under Longest streak and Days this month in the card with its
  ring, 16 under the month.
- **Pressure to practise (owner, 2026-11-12: "I want to put pressure on the user"):** the streak holds the learner to
  daily practice (PRODUCT.md, principle 6), always true, never locking or charging.
- **Profile's Streak and Achievements to their boards (loop round 22, 2026-11-15):** Streak is the flame in a 64 sand
  wash beside "n day streak" (28 bold sans) and its line, the calendar, then Longest streak and Days this month as value
  rows on white; the records' figures 22 bold sans, not the serif.
- **A badge's and a milestone's pages to their boards (loop round 22, 2026-11-15):** the medal 88, the name 26 bold
  sans, its tier line 15; How to earn it and Personal records in small capitals; Tiers and Milestones 20 bold heads with
  their value at the right; tier rows 60 high with 36 medals, locked ones dimmed, the date reached in green; a
  milestone's picture a rounded square (12 in a row, 24 at its head); 44 marks in lists.
- **Notifications to its board (loop round 22, 2026-11-15):** groups headed in small capitals, rows 64 with the title
  medium (bold while unread) over a 13px time, soft hairlines; the empty state's one action, Practise now, to Practice.
- **A person's face is the kit's peach (2026-11-20):** every face, on the canvas and in the app, is PEACH (#F3D2C8), the
  app's `paint-sand`.

### Practice history and a run's results

- **Practice history (loop round 10; loop round 36):** every practice run kept on Profile: the last three on Profile,
  all of them by day under a 30-day chart, each opening its results (Accuracy, In a row, Per answer, the personal best,
  Retry at that level). Timing, Tempo, the run on the staff and Practise mistakes wait for the trainer to keep each
  answer.
- **Practice history's chart reads its axis true (loop round 44, 2026-11-16):** 0, 30 and 60 min each stand on their own
  line.
- **A run's results as the board (loop round 36; 2026-11-20):** the run's name on the page (26, tightened), tiles of
  tabular figures (24) over 13 labels, sections 20 apart on a phone, Retry a 50 bold pill at the foot (the text button's
  height). A run is named one way, the exercise then what it was played on: "Inversions: Cmaj7".
- **A run's result names its run in the bar (loop 63, 2026-11-17; edge-lines 8):** the bar title is "Today, 14:20" on
  phone and laptop; its Early and Late marks are the darker ochre `#8A5D16` (4.5:1 on the card, WCAG 1.4.3), shared by
  the Chord player's result marks.
- **Dates and times in British English (2026-11-19):** every date and time the interface formats goes through one
  `formatLocale`, English as `en-GB` ("4 November 2026", "Today, 14:20"), Russian as it was.

### Settings

- **Settings ("these are very heavy to read"):** one column on a phone, two panes on a laptop; five kinds of row;
  destructive last, alone, red; pictures for visual choices.
- **Built as drawn, no old shapes kept (owner, 2026-11-13: "you should refactor with no backwards compatibility, you
  should do the design and ui as the design artifact says and as close as possible"):** each area's app is rebuilt to
  its canvas boards, measured against them. Settings' rows are 52 tall with a 30px solid square and a regular 16px name,
  group names in small capitals, the account card bold with its green sync line.
- **Settings refactored and audited (2026-11-05):** a Back on every page; on a laptop the section list and the page
  scroll apart; each preference checked for whether it belongs in app Settings or its screen's gear; professional
  wording.
- **Middle C (2026-12-09, owner: "add features from the musescore dorico flat sibelius"):** Settings › General › Notes ›
  Middle C, C3 · C4 · C5, as Dorico's preference; it renames the octaves shown, never the engraving.
- **Settings on a laptop is a dialog, as Claude's (owner, 2026-11-17: "make all the settings like the claude.ai does
  with all the settings in the popup like this", four screenshots of claude.ai's Settings; "the settings are still
  not"):** the gear opens Settings over the page it came from, the page dimmed behind; the dialog's bar is the word
  Settings and a close ×. The nav at the left is a plain list 300 wide: a search field, the account a plain row (avatar
  36, name, email, sync), then each group's small heading and its places as 40 rows with their glyph in Soft Ink, the
  open one on the sand wash, Administration the last row; no cards and no coloured tiles. The pane beside it,
  left-aligned, is the place's title (28, on Settings' line) and its sections, each a heading in sentence case and plain
  rows, the name at the start and its value or control at the end, parted by hairlines, no cards and no capitals. The
  phone keeps its page.
- **Settings paired with its boards (2026-11-19):** on a phone the list's rows are 52 (`SROW`, 8 over and under). In the
  laptop dialog the pane's groups have no outline or ring and run the pane's width, 28 apart; App language's row is 72;
  the nav's group heads take normal line height. MIDI devices reads Not connected (en and ru).
- **Settings placed where Apple places them (owner, 2026-11-17: "it doenst make sense for the check for updates to be in
  the about page … look where the apple puts its settings and fix all the not correct placed settings"):** General holds
  Software update (its status and Check for updates), Language and, on a laptop alone, the computer keyboard (Play with
  computer keyboard and Shortcuts; a phone has no letter keys); Appearance is its own place (the theme); About holds
  only the app: version, licence, legal, acknowledgements; Storage and backup stays its own place. The list shows
  Appearance's value and, only when there is one, "Update available" beside General.
- **General by use, Language one control (2026-11-18, "refactor all the settings"):** Language first and Software
  update, the rarest, last, on both sizes. Language is one segmented English | Русский, in its group on the phone and at
  the row's end on a laptop.
- **Every Settings page in one structure (owner, 2026-11-18: "refactor the account settings and also refactor all the
  settings"):** Account opens with who it is (the 64 avatar, the name, the email), then Profile (Edit profile, Privacy),
  Sign-in and security (Email ›, Change password ›), Sync, Editorial access for editors, Sign out, and Delete account…
  alone 16 further down. Email has one home, its own page under Sign-in and security (Apple's Sign-In & Security ›
  Email). Sync and Software update are plain groups of 48 rows. Storage and backup reads Device storage, Backup, Piano
  sound, then both losses together at the foot and apart (Remove downloaded piano, Reset progress); no card in a card.
- **Settings' phone bar is a sub-page bar (loop round 62, 2026-11-17):** Back, then Settings at 17 semibold 8 after it,
  as every page under it; no large title on a page reached from the Profile.
- **Settings' gaps as the board (loop round 19, 2026-11-15):** on a phone the list sits 4 under the bar and a page 8
  under it, its groups 16 apart.
- **Settings' values at the kit's 16 (loop round 34, 2026-11-15):** a row's grey value (Match system, Up to date) is 16,
  as every group's row.
- **Settings' footers and free-text fields on the rows' inset (loop round 63, 2026-11-17; HIG):** every footer, label
  and text box starts on 16, as iOS sets a group's footer under its cells' text.
- **Check for updates on the Settings rows' edge (loop 63, 2026-11-17):** it starts on the same edge as every row of the
  pane.
- **Settings' pictures (loop round 13, 2026-11-14):** MIDI devices a plug (and so wherever MIDI is), User guide a closed
  book (an open book is a course), Report a problem a warning triangle.
- **The board's glyphs everywhere (loop round 19, 2026-11-15):** the keys glyph on every picture of the piano (a
  folder's, a course's, an avatar's, the guide's), the stairs on Profile's Scales, and Selection toolbar a bar of
  actions under rows.
- **No On-screen piano page (owner, 2026-11-15: "the on screen piano settings are also weird and doesnt seam necessary";
  loop round 62, 2026-11-17):** the keys' choices live once, in the Piano sheet beside the keys (Keyboard, Labels: Note
  names | None where a screen offers no chord labels). Key size, Pedals, Chord symbol, Note names on highlighted keys,
  Swipe gesture, Placement, Volume and Play on selection are gone; every on-screen piano is Fit, Scroll, sustain alone,
  the held chord always named, a choice always sounding. Storage and backup holds Piano sound; Settings' Piano group is
  MIDI devices alone. No line explains under a control there either (Protect from clearing, Reset progress).
- **MIDI devices to its board (loop round 25, 2026-11-15):** MIDI keyboard a headed group of plain switch rows (no
  tiles, no ⓘ); Playing's Octave shift a − 0 + stepper at its row's end, Touch and Pedal segmented rows, Calibrate
  timing a plain link row with its value; Bluetooth and the MIDI log plain link rows with chevrons.
- **Report a problem to its board (loop round 25, 2026-11-15):** Description in 13 semibold over a 12-cornered field on
  the card's white, its soft line, no resize grip, its example "What were you doing, and what happened?"; the footnote
  in 13, true to what the report carries; Send report a 50-tall pill, sand with soft ink until there is something to
  send.
- **The User guide to its board (loop round 25, 2026-11-15):** each part a card whose head (17 semibold sans, the
  chevron at the far edge) opens it; one part open at a time, the first to begin with; the steps plain paragraphs, the
  tile icon beside each, no dividers.
- **About to its board (loop round 25, 2026-11-15):** the app's 56 tile with its name (20 bold) and version beside it on
  the page's left edge; Licence in regular weight; Legal plain link rows; the acknowledgements keep each work's maker
  and licence. Software update (in General) stands beside a dot (grass current, honey waiting, ochre at work) over Check
  for updates, or Install and restart when one waits.
- **Storage and backup's Device storage to its board (loop round 25, 2026-11-15):** the size used in bold over a bar
  parted into Songs and takes (sky) and Piano (green) with its legend; Protect from clearing a switch, on and still once
  the browser grants it, what the browser said in a line under the card.
- **The piano sound says its state once (loop round 44, 2026-11-16):** a part-downloaded grand shows "54 of 88
  downloaded" over its bar alone; Downloading…, Available offline and Not downloaded still show.
- **Offline, the piano download waits and says why (loop round 18):** Download for offline use is dimmed offline with
  "Needs the internet" (ru "Нужен интернет") beside it, and comes back the moment the network does.
- **Selection toolbar to its board (loop round 25, 2026-11-15; owner, 2026-11-17: "make the toolbar icons not just text.
  the selection toolbar"):** the toolbar previewed on top as a selection shows it (a 60-tall pill, "2 selected" and the
  bar's icons in 44 circles, live as acts change), then the acts as 60 rows (red −, the grip), each wearing the glyph it
  wears in the toolbar (heart, folder, archive box, bin, pencil, share) on a 36 sand tile before its name; Available
  with "All slots are in use" under its heading, an act that cannot be added dimming its tile and its +, its name
  readable; Restore defaults and the footnote; the sections 16 apart.
- **Swipe actions to its board (loop round 25, 2026-11-15; loop round 41; owner, 2026-11-17: "the swipe actions are
  still not updated"):** Songs | Folders, then the row as its leading swipe opens it, then Leading swipe (right) and
  Trailing swipe (left), each a white group of First and Second whose value, its act's glyph before its name, opens the
  side's acts and No action (the ban sign) in a sheet on a phone, a popover on a laptop; emptying First moves Second up.
  The swiped row shows the act's icon over its name, white on its colour, the copper darkened to 4.5:1. The footnote
  reads "Up to two actions on each side. Archive and Delete happen at once, with Undo." (R38).
- **A lesson's and a course's Settings are one shape (owner, 2026-11-18: "refactor the courses settings like the lesons
  settings with better structure and also place the delete button apropriately … i dont want the share button to be in
  the header like in the lessons"):** one helper (`THINGSET`): the thing at the head (its picture, its name, "Lesson 7
  of 13 · Foundations" / "Course · 8 lessons · Beginner"), its facts (Place; Shelf), Share (Share link), Publishing
  (Status, Versions; Publish changes and Discard changes while there are changes), Your progress (Reset progress), and
  Delete alone at the foot, 40 below the rest. No share button in the bar. The phone title is the bar's (17, 600); on a
  laptop one column, never Delete at the top right. The learner's own lesson and course settings use the same words and
  the same Delete placement.

### Sign in and the account

- **No welcome on arrival; a first visit points at Start; Sign in says why (owner, 2026-11-22: "make proper sign in
  screen and make this popup welcome not no annoying, and make proper and intentional highlighting of the right action …
  or do we need really such thing"; Apple HIG, Onboarding; seven-questions' Scan first 8):** no welcome dialog. The language follows the
  device and is Settings' Language; Sign in is Profile's and the sidebar account row's; starting is Learn's first card.
  While nothing is learned, Continue reads Start · Foundations and its act is the honey pill Start with its book, the
  screen's one honey act, and the floating + steps back to the paper (a white 56 with its hairline); once a lesson is
  learned, Continue is the ink round button and the + is honey again. Sign in and Create an account open on the app's
  mark (64) over "Keep your songs and progress on all your devices.", on both sizes, then Google, or, the form and its
  one honey act; no Apple button.
- **The account pages as the SignIn board (loop round 36, 2026-11-15):** Close (an X) in the bar, everything 16 apart;
  the Google pill 50 tall; the honey action a 50 pill; Forgot password?, Create an account, Back to sign in, Terms and
  Privacy in the link colour reaching 44. Forgot password? sits 8 under its field.
- **The kit's field and the sign-in pills ringed in the hairline (loop round 40, 2026-11-15; 2026-11-20):** every field
  the kit's `FormField` draws and the Google pill wear the 1px hairline (`LINE`); fields 48 tall; "or" 18.
- **Every field wears one label (loop round 63, 2026-11-17; one implementation):** every field (the score's credits, a
  song's Title and Composer, the account's fields, Sign in's Email and Password) takes the CAPS heading on the 16 inset,
  its words, notes and errors starting on that edge.
- **The account pages offline say one true thing (loop 23, 2026-11-15):** "You’re offline. Your account needs a
  connection." over Sign in, Create an account, Forgotten password and New password alike.

### Administration

- **Canvas 129 (owner, 2026-11-11: "there are admin controls, no roles, no edit mode for the pages"):** Administration
  drawn in full in Settings; three roles; Edit mode is the page itself (Done · English | Русский · Publish…), Learn's
  level edited in place; Preview as learner.
- **Canvas 131 (2026-11-11):** Preview as learner is in Settings › Account › Editorial access (with Role), its pill
  "Previewing as learner · Exit"; Administration a group of its own, hidden while previewing. Every Settings page drawn
  with its real strings; explanations behind ⓘ; a picture where a choice is visual (the keys' note names, the selection
  toolbar, a swiped row).
- **Administration opens inside the Settings dialog (owner, 2026-11-17: "the administration is still not correctly
  opened in the popup"):** on a laptop the same dialog (`SETDLG`), its nav "‹ Settings" over the Administration places
  in Settings' rows, the ‹ chevron on the items' icons' edge and its word on theirs, the pane titled as Settings' panes.
- **Administration's pane is a Settings pane (loop 63, 2026-11-17):** sentence-case headings, the lists as rows on the
  pane with hairlines, the week's tiles three across and 16 apart, their figures centred (`CSET`).
- **Administration's list is one group of Settings rows (2026-11-19):** on a phone one group of Settings' 52 rows
  (`SETTINGS_ROWS`), 8 under the bar.
- **Administration wears its icon on a phone (loop round 41):** Lucide's shield on a walnut square, as every other row
  its own.
- **Administration's nav carries what waits (2026-11-19):** Content reports, Error log and Drafts carry their counts
  (the open reports, the week's errors, the unpublished drafts) in the laptop dialog's nav as in the phone's list, from
  one `waitingIn`.
- **Administration's Overview answers what needs doing, each fact once (loop round 42; loop round 63, 2026-11-17;
  2026-11-19):** This week's three tiles (Accounts with "+n this week", New this week with its difference "on last
  week", Active this week with its share), each opening Accounts, the comparisons in soft ink, not green; then Needs
  attention: Content reports ("2 open · the oldest 3 days ago", or None open), Error log ("6 this week · 2 kinds") and
  Drafts ("4 unpublished", or All published), rows 60 tall opening their sections. Settings' rhythm: each heading 8 over
  its group, groups 16 apart, the page 8 under the bar.
- **Accounts as its board (2026-11-19):** one card of accounts, each its face, name, email and "Joined 2 March 2025 ·
  last sign-in today", then its role among three chips; a search that finds nobody says No account matches “zz”, Search
  by another name or email, Clear search. Faces 36 in the sans, chips FILL 36 tall; emails under a name take normal line
  height.
- **Groups as its board (2026-11-19, 2026-11-20):** the groups as rows (their first members' faces, the name, how many)
  opening the group's own page; New group as the floating + on a phone, a button in the pane's title row on a laptop,
  opening a New sheet. A group's page (`/admin/groups/$group`, in the dialog too, Back to Groups) lists its members (60
  rows) with their email and ··· › Remove, Add member as the list's last row (`ADDROW`: 56 tall, a 36 sand circle with
  its +, the words in the link colour, as in the lesson, course and level editors) finding an account by name or email,
  Show all n past five, the flags it turns on, and Delete group alone at the foot, asked first; sections 16 apart.
- **Feature flags as its board (2026-11-19):** one card of flags (what it turns on, its key in mono, Enabled for
  Everyone · No one · Groups, 44 tall, and with Groups the groups as chips, the chosen filled in ink, a tap toggling
  each); New flag as the floating + on a phone (in the pane's title row on a laptop) opening a New sheet: What it turns
  on, and its Key, made from those words until typed. No bin.
- **Content reports as its board (2026-11-19):** one card of reports, each the song (a Hidden chip once hidden), "by
  Ioana Pop · “the reporter's words”", then Hide or Restore and Dismiss as words in the link colour and Suspend
  publishing in crimson, 44 tall; none open shows a tick with "A song or lesson a learner reports shows here."; Dismiss
  says Report dismissed. The crimson is one token (#B3261E) for every loss, wrong note and Delete.
- **Feedback, Error log, Audit log and Drafts as their board (2026-11-19):** each one card of the board's rows: Feedback
  the day over the learner's words, its note under the card; the Error log the message in mono, how often in crimson,
  the latest's day, place and build, Stack trace in the link colour folding the stack open on the sand; the Audit log
  each act, who did it and to what, its day at the end (Today 09:14, Yesterday, 7 Nov); Drafts the kind as a chip, the
  name, Edited today and, never published, Not yet published in rust, opening its editor. Days are said the library's
  way ("10 Nov").
- **Administration's states in the States box (loop, 2026-11-15):** Accounts with nobody found, Content reports all
  dealt with (a tick: "No open reports"), removing an administrator asked, an error's stack open; empty states are the
  one empty state.
- **A closed editor or Administration says so as the route states do (loop round 36, 2026-11-15):** a 72 lock on the
  sand, its line 17 semibold, what to do 48 tall.

### Legal

- **Legal as its board (loop round 36, 2026-11-15; 2026-11-17):** Privacy Policy · Terms of Service one switch over the
  page spanning the column (Конфиденциальность · Условия in Russian); on a phone the title leaves the bar for the page,
  30 bold, the date 13 under it; each section's heading 20 bold in the sans, the group heading's size.
- **Legal uses the laptop's width (loop, 2026-11-15):** an "On this page" contents (240, sticky, the one in view on
  sand) beside the 680 text; the text on the 56 gutter both sides; sections 24 apart; the date and headings in normal
  line height. Terms of Service is its state in the States box.

## Words

- **Offline said one way (loop round 22, 2026-11-15; loop 23):** "You’re offline. <What> needs a connection." everywhere
  a screen needs the network (the account pages: "You’re offline. Your account needs a connection."); ru «Нет
  подключения к интернету. Для … нужна сеть.».
- **Professional wording, everywhere (owner, 2026-11-05: "refactor all the text and string and all names and write
  professionally, not plain words. write professional wording and sentences and not plain like you did before"):**
  labels, settings, tips and empty states read like Apple, Chordify, Flat or MuseScore, in en and ru; this replaces the
  earlier "plain words".
- **The term a musician uses, never a paraphrase, never an explanation line (owner: "check all the strings … use
  professional terms"; owner, 2026-11-11: "why do you keep inventing bad and unprofessional names like in every key
  round the up by half steps and not chromatically or diatonically. check the contradicting instructions"):**
  Chromatically, Circle of fifths, Diatonically, Wait mode, Hands together, Inversions, Arpeggio, Alberti bass, Diatonic
  triads, Lead-sheet reading. Failed: Move smoothly, Between two chords, Starting position, Who wrote it, Through the
  keys, Hear notes as you edit, Tune, First chord, In every key up by half steps, Round the circle, Through the key of,
  Waits for you, With the metronome, Missed chords come back, The four chords of a thousand songs, every "what it means
  in a line" under an option.
- **No ubiquitous-language glossary (owner, 2026-11-05: "i dont want the ubiquitous language anymore").**

## Process

How work runs is owner-way's `SKILL.md`, which holds the owner's words on design first (2026-11-13), design only and
the canvas made consistent (2026-11-15), the laptop's space used (2026-11-15), the four phases (2026-11-17, in
`ui-and-mockups.md`), no questions (2026-11-13) and no tests (2026-11-14) in a loop, plan before building, Supabase,
secrets and learners' data; `testing.md` holds the shots, the sizes and the two passes. What only this log holds:

- **Interrupting means wait:** take in the new message and continue from it; a message is not a stop.
- **Don't decide UI trade-offs silently (owner: "dont make such bad decisions for yourself"):** a look the owner may
  weigh differently is drawn both ways and asked, outside a loop (`SKILL.md`, Whose decision is it).
- **The references show what to add (owner: "didn't I add screenshots for you to add what we don't have").**
- **Preserve the owner's edits** to these files when rewriting them (2026-11-05).
- **Skills** come from their official source; superpowers is `obra/superpowers`.
- **A signed-in learner is never asked to sign in again** after an update (2026-11-05).
- **No ubiquitous-language glossary** (Words, above).

## The canvas, its kit and spacing

### The canvas and its kit

- **Patched helpers folded into the kit (2026-11-18; laws, the design system as layers 1–2):** a `.replace()` patch on a
  helper's output becomes the helper's own parameter (`DOCK(…, w=440 | 'auto')`, `BSHEET(…, tall=True)`, `SEGC(…,
  fill=True)`); one-off patches with no sibling stay.
- **Targets side by side stand 8 apart or join (2026-11-18; laws, A phone is not a small laptop 4):** a row and its ···
  join (0 apart, one row); chart boxes on a phone stand 8 apart (a laptop's 6 is within a pointer's floor of 4). A
  capsule of controls says so (`role="toolbar"`, with its name). The lines tool notes targets side by side 2–7 apart.
- **A text button is 50, or 44 in a row (2026-11-18; laws, similarity):** `BTN` has two heights, 50 for a page's or
  sheet's act and 44 compact in a row, and snaps any other; the Player's end-of-song Practise bars, Play again and Next
  and its pattern sheet's Show n are `BTN`'s pill. The round Play (52) and the + (56) are other shapes and keep theirs.
- **Every field names its keyboard (2026-11-18; laws, A phone is not a small laptop 5):** the kit's `KB` holds each kind
  once (search, title, text, name, username, email, person, url, code, a password's current or new autocomplete) and
  every field names one: search fields `type="search"` with the search key; a song's, folder's, group's, lesson's or
  course's name capitalised by words with Done; a description or tag by sentences; Your name and Username their
  autocomplete; Name or email and the invite link without capitals; the notes field and "Type DELETE" in capitals with
  no correction; Sign in's password current, Create account's and Settings' new-password. The field helpers take the
  kind as a parameter.
- **Every board passes the layout check (loop round 60, 2026-11-16):** each staff has room above and below for the
  treble clef; the Tuner's −50 and +50 fit inside the gauge; the Take board's bars are one bar scrubber, a slider 44
  high across the strip.
- **A States box names each state once (loop round 46, 2026-11-16):** the States tool keeps the first of each name and
  adds no Playing where the board names its own.
- **The lines tool reads true (2026-11-18):** a ruled table's rules are its drawn edge; a washed row's cousins count
  only when each row is wrapped alone; centred words have no left edge; h3 heads are measured.
- **Type rules applied on every board (canvas v543, 2026-11-18; laws, Type anatomy):** no text under 12px (the tab bar's
  labels, the docks' captions, key letters, avatar initials and unread counts are 12), the inactive tab 500, titles
  -0.01em, small capitals +0.04em; 700 sets names, titles and the active tab (the board is the spec; `DESIGN.md` moves
  to 700 at the port). The song cover's miniature printed title stays, being the picture.
- **Import reads before it shows (2026-11-18; laws "Cognitive biases" 9):** a reading step first: the file's cover,
  "Reading Fantaisie-Impromptu.mxl", "Bar 84 of 138 · about 2 seconds left" in tabular digits and an ink progress bar
  (`role=status`), then the result with Open song, phone and laptop.
- **Search opens on recent searches and suggestions, never a blank (2026-11-18; laws "Cognitive biases" 3).**
- **Learn's and Songs' columns end clear of the + (2026-11-18):** scrolled to the end, both columns end 176 above the
  screen's foot, so the + covers nothing.

### Spacing

- **Spacing on the 4/8 scale everywhere (owner, 2026-11-16: "read more about layout rules and such things and all the
  paddings and spacings"; Apple HIG Layout, Atlassian's spacing scale, the 8pt grid):** gaps 8/12/16 (never 6/10/14),
  paddings 12/16 (never 10/14); the sidebar's inset 12; a heading sits closer to its own content than to the section
  above; a group's inside is no larger than its outside. `checks/rhythm_measure.js` flags a card padded more than its
  gap to sibling cards, and a heading nearer the content above than its own. Kept on purpose: the browser's own button
  padding, the status bar, the 2px title and subtitle stack, the 6px concentric inset of the tab bar and menus.
- **Spacing by ratio, researched with numbers (owner, 2026-11-18: "how much spacing should they have to be related and
  how much to differentciacte from other, but not too much spacing? … take more specific and precise instructions"):**
  `edge-lines/references/laws.md`, "Spacing: how close groups things, how far separates them, how far is too far"
  (Kubovy & Wagemans 1995, Nielsen 2026, Refactoring UI, Atlassian, Material 3): between ÷ within at least 1.5, aim 2;
  no more than about 3× (over 4× and 56 or more cuts a thing off); a heading's space above 1.5–3× its space below; outer
  ≥ inner; no two neighbouring steps for one job; levels 4–8 / 0–12 / 16–32 phone, 24–48 laptop / 48–64; spacing agrees
  with the lines and boxes. `lines.mjs` notes a heading under 1.5× or over 4×.
- **One section gap, whatever the head holds (2026-11-18; spacing laws rule 6):** on Learn, Songs and Profile every
  section head is 32 above and 12 below (2.7×) on both sizes; See all keeps its 44 reach with `margin: -12px 0`
  (`SEEALLH`, `SEEALL`, `SEEALL9`, `SHELF`), and a shared playlist's laptop page is 32 too.
- **A lesson's example is named on its keys (2026-11-18; spacing laws rules 1 and 3):** the example's name (C major,
  with ⓘ and Play) stands about 40 under the text and 15 over its keys (2.7×), on both sizes and on a question's figure
  too; sections 32 apart.
- **The song page's laptop sections 20 apart (2026-11-18; spacing laws rule 2):** the column's gap is 20, as the phone's
  16 plus the head's own.
- **ProgressionEdit's sections stand 24 apart, 8 inside (canvas v541, 2026-11-18; laws, Spacing):** every heading 3×
  nearer what it heads, phone and laptop.
- **Course and the level's headings group with what they head (2026-11-18):** on a course the lesson list starts 12
  higher, so "Lessons" stands nearer its first lesson than Continue, and the cover has 8 more under it, so the title
  groups with its line; on a level, chapters stand 32 apart and their rows 6 nearer their heading. Phone and laptop.

### Rules written into laws.md

- **The Uxcel lessons as exact rules (owner, 2026-11-18: "add this to our rules and guidlines skills … not summaries but
  exact instructions and precise instructions"):** `edge-lines/references/laws.md` holds them as numbered checks, each
  quoting its lesson: "Information architecture" (15 checks) and "One outcome per screen" (14 checks, 10–12a carrying
  the landing-page screenshots' pairs: a quiet ⌄ scroll cue, a picture that proves the headline, true social proof, a
  reward that names its concrete thing), from "What is UX Design?", "What is UX Writing?", "Basic Components of IA" and
  "How to Design Landing Pages That Convert"; `ux-writing` gains six checks; which component for which job (rules 1–24,
  "Common UI Components" Part I and Design Terminology); predictions and suggestions (8 rules, "What Is AI-Powered
  UX?"); cognitive biases (11 rules); Type anatomy (18) and A phone is not a small laptop (8), from "Characters in
  Typography" and "Designing for Mobile Interfaces", `seven-questions` 3 pointing to them; Composition (7) and The
  design system, as layers, from "Intro to Design Composition" and "What is a Design System?". The lines tool measures
  heading gaps ink to ink, and a head that opens its section against what stands before it.
