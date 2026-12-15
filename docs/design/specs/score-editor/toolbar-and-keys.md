# Score editor: The toolbar, keys and menus

The reasoning and history behind the rulings in [`../score-editor.md`](../score-editor.md), moved there unchanged on 2026-12-10; searched by heading, read for the item in hand.

### R74, two modes, one menu, versions in the sidebar, one transport

- **R74, two modes, one menu, versions in the sidebar, one transport** (owner, 2026-11-26; feedback-log "Player and editor together"). Why each place: Practice · Edit beside the title because Flat sets its mode in the title's group (the owner's Flat screenshots) and the owner ruled the switch stays in one place; a segmented control for two exclusive modes (Apple HIG, Segmented controls); Practice first because practice is the app's goal. The title's menu holds what acts on the whole song (Google Docs' File menu, Flat's title menu); the versions are content you switch between while working, so they sit in the sidebar's Song panel beside the music (Flat's and Dorico's panels, the owner's words). Record and Play at the editor bar's end, as Flat's top bar carries its playback. The transport one bar because three capsules of different fills read as three focus points (one honey control, piano-data/DESIGN.md); flowkey's and Chordify's players use one bar. Replaces the version menu beside the name, Edit as its own button, the separate song acts menu and the three floating capsules.

### R74, the song's acts in the name's menu

- **R74, the song's acts in the name's menu** (owner, 2026-11-26: "fix the settings: it doenst make sense with this
  window popup"): Share link, Export › (formats in a submenu), Print | Duplicate, Archive; a toast answers each,
  Archive with Undo. No Settings row, no window over the Player.

### The editor's ··· is Flat's ≡ menu

- **The editor's ··· is Flat's ≡ menu** (owner, 2026-11-16: "new completely new design"; `flat-score-editor` 083–090):
  headed by the song's name and its save status; one card of Credits, Instruments, Version history, Layout, Playback
  sound, MIDI keyboard and Takes, each with its value; one of Export and Print; then Publish in Explore as its own card
  (one line on what it means, Publish to the song's Publish page). Credits is a form (Title, Subtitle, Words, Music,
  Arranged by, Copyright) with Save; Instruments lists each instrument with Solo and Show, and Add an instrument. The
  same menu on the editor and a built-in song's draft. It replaces "Score settings".

### The toolbar as Flat's essentials and actions, with a Lasso (2026-12-10)

**Audit.** Flat's `essentials` bar (`FLAT_SETTINGS_TOOLS_FLOWS.md`, Top pill bars) holds durations, dot, tie, tuplets,
rest, then voices, ♮ ♯ ♭, quarter tones and switchEnharmonic; its `actions` bar delete, undo and redo, then lasso,
copy, cut, paste, the view and export. Ours lacked the voice, the enharmonic switch and the lasso. Quarter tones stay
in Pitch and representation (Flat's is a dropdown of four, rarely used on a piano); Page · Panorama stays in View
(the owner's ruling R74); the 32nd, 64th and breve stay in Note, past the toolbar's values, as before.
**Built.** The input group reads rest, whole to sixteenth, dot, tie, triplet | Next voice, ♮, ♯, ♭, Respell (⌥=); the
two leave the palette (one way to each act), on the phone's input row too. The actions gain Lasso (Lucide
`lasso-select`) before Select, as Flat's lasso before copy: pressed, the score takes a crosshair, a drag draws a dashed
box in the selection's sky, and on release the notes and rests inside it are selected, from the first to the last on
the staff most of them stand on, as Dorico's and Sibelius's marquee; then the Lasso lets go, so no click is trapped.
Each bar reports what lies in the box (`lassoTarget` beside the palette drop's `noteDropTarget`); `LassoLayer` lies
over the sheet only while the Lasso is pressed. Listed in Keyboard shortcuts › On the score.

### Duplicate in the song's menu, / for Search (2026-12-09)

Flat's changelog (Dec 2, 2026): the score title is a menu (credits, version history, import, duplicate, help) and / or
Search at the rail's foot types a tool or an act. Checked against ours: the rail with Search and Shortcuts at its foot
and the name as the menu were built (The bar, the menus and Credits); version history is the rail's Versions, import is
Songs' +, help is Keyboard shortcuts. What was missing is built: Duplicate in the name menu before Share link, on the
Player and the editor, phone and laptop ("… (copy) added to your songs", Undo), one `useDuplicateSong` shared with
the song's Settings; and ⌘K opens Search (/ on the Player; in the editor / is Dorico's grace note). Canvas v1078.

### The score's menu by key (2026-12-09)

Flat's changelog (Dec 1, 2026): Shift+F10 opens the context menu at the selection. ⇧F10, and the keyboard's Menu key,
open the score's right-click menu at the chosen notes, or at the caret when none is chosen, with the item's acts
(`ScoreMenu.tsx`, `fromKeys`); Esc closes it. Not while recording. Keyboard shortcuts › Editing lists Menu at the
caret ⇧F10. Canvas v1077.

### The palette's sections by key (2026-12-09)

Flat's changelog (Dec 7, 2026): Ctrl+3, Ctrl+4 and Ctrl+5 open the articulations, ornaments and dynamics sections. Here
⌘⌥1 to ⌘⌥9 (Ctrl+Alt on Windows; ⌥ and a digit alone are the app's places) open Note, Pitch, Articulations, Ornaments,
Dynamics, Bars, Clef, Key and Time: the Notation panel opens on a laptop, the palette sheet on a phone, the section
unfolds, scrolls to the top and its first key takes the focus. Listed under Palette sections in Keyboard shortcuts.
Canvas v1072; app `use-section-keys.ts`, mounted by the rail and the palette sheet, which never stand together.

### Score editor: what the Flat and Dorico research asks of it

The findings built with no ruling in the feedback log, from r61 `research-editor.md` (removed; `git show f7e9ef0b9:.scratch/r61/plan/research-editor.md`); the
others are the log's "Loop round 61" rulings (Score editor).

**Source.** `piano-data/research/flat/*.md` (Flat 26.11.0, read from its bundle), `piano-data/research/dorico/**`
(Dorico 6.2.31), `piano-data/research/_shared/app-ready-data/`. Held against the editor as built
(`src/pages/score-editor`, `src/widgets/score-view`, `src/features/edit-score`,
`src/features/edit-score`, labels from `src/shared/i18n/locales/en/editor.ts`) and the standing rulings
(`piano-data/.claude/skills/owner-way/references/feedback-log.md`: Score editor, Pickers and tempo, Player and editor together,
Sheet, selection and playhead).

**Scope.** Only what a piano learner's notation editor needs. Ranked by impact. Each item: the research, the editor
today, the change. "Flat" = Flat's desktop editor; "Dorico" = Dorico's Write mode.

### F3. Space plays from the caret, as in the Player (high) (built, be47399cb)

- **Research.** Flat: Space play/stop, Shift+Space resume where stopped (`FLAT_PLAYER_AND_PIANO.md` §1.1;
  `FLAT_SETTINGS_TOOLS_FLOWS.md` §3.3 `togglePlayStopResume`). Dorico: Space start/stop, P play from selection
  (`SHORTCUTS_BY_MODE.md`, Global).
- **Change.** In the editor Space = "Play from here" / "Stop" (`togglePlay`), listed in the shortcuts sheet as "Play
  from here, or stop", shown in the button's tooltip ("Play from here (Space)"). In note input with Letter keys
  Dorico's, Space advances the caret by the note value instead (Dorico's `NoteInput.MoveAdvance`, Step input), and
  P plays; on the chord row and outside note input Space plays. `EditorKeyboard` passes `spacePedal={false}`; while a
  take records Space still stops it (`STOPS_A_TAKE`).

### Open from research

From r61 `research-editor.md` (removed; `git show f7e9ef0b9:.scratch/r61/plan/research-editor.md`), §2 "Data to import":

### The keys are Dorico's (owner, 2026-12-11)

**Ruling.** The score editor's keys are Dorico's Write mode defaults (`dorico/ui-flow/SHORTCUTS_BY_MODE.md`, Write
mode and Step input; `COMMANDS.md`; `score-editing/NOTE_INPUT.md` N1–N4, `SELECTION.md` §3 and §5; the tutorials'
images 002, 006, 009, 015–018). The editor's View panel, While editing, holds Letter keys: Dorico's (the default) or
The piano (`editorLetters`, one home, `score-editor`). Whatever it says, the non-letter keys are Dorico's; with The
piano the letters and the piano's typing row (A–' and Z X) play the computer-keyboard piano as on the Player, and
Dorico's letter commands move to the modified keys below. The Player and practice screens keep the piano.

**Letters, Dorico's.** A–G write the note nearest the last one written (Dorico's `NoteInput.Pitch`), spelt in the key;
⇧⌥A–G the one above it, ⌃A–G (Ctrl+Alt off a Mac) the one below; on an empty staff the nearest to its middle line.
T tie, S slur, R repeat, U scissors (⌥U at every grid point), I Insert on or off (Ins too), Q chord input on or off,
L lock note durations on or off, K pitch before duration on or off, O force note durations on or off, ⇧N start note
input, ⇧S stop the slur, F flip the chosen item while note input is off (Dorico's `Edit.FlipItem`; with the caret
shown F is the pitch), V next voice, ⇧V new voice, ⇧⌥V new slash voice, N and M cross to the staff above or below,
P play from here or stop, Z X zoom in and out on the laptop's page. ⇧ with a letter opens Dorico's popovers: ⇧A rehearsal mark, ⇧B bars, ⇧C clef, ⇧D dynamic,
⇧F fingering, ⇧G figured bass, ⇧H holds, ⇧I intervals, ⇧K key, ⇧L lyrics, ⇧M time, ⇧O ornaments, ⇧P playing
techniques, ⇧Q chord symbol, ⇧R repeats, ⇧T tempo, ⇧X text; ⇧⌥X system text, ⌥I insert scope, ⇧⌥I lock the caret.

**Letters with The piano.** Tie ⌥T, slur ⇧S, repeat ⇧⌥R, scissors ⇧U, Insert Ins, chord input ⌥Q, lock duration ⌥L,
pitch before duration ⌥K, force durations ⌥O,
next voice ⇧V, cross ⌘⇧↑ ⌘⇧↓, the tuplet popover ⇧;, marcato ⌥'; P, ⇧S stop slur, : end tuplet, F alone to flip
(⌥F flips) and Z X zoom have no key (Space plays, the piano's letters and Z X are its typing row), the pitch letters
none (the piano writes). The piano's letters play whenever the editor holds the focus: with the keyboard folded, with Properties in the
lower zone, and whatever "Computer keyboard plays" says (`use-piano-letters.ts`; the on-screen keyboard's own typing
takes over while it is shown and typing).

**The rest, Dorico's in both.** 2 to 9 the 64th to the breve; 1, Dorico's 128th, says "The 128th note can't be
written yet": the tick grid's 5040 a quarter has no 128th. . dot, ⌥. one, two, three dots then none (the score
holds three; Dorico's fourth is not here). , Rests on or off. ; the tuplet popover, ⇧2–⇧8 a tuplet at once, : ends
it. / grace note, slashed or not as the Grace notes tool is set, ⌥/ slashed. 0 − = natural, flat, sharp, in Dorico's
order (the Notes panel's keys the same); ⌥= ⌥− respell; ⇧⌥= courtesy accidental. [ accent, ] staccato, ' marcato, { stressed, } staccatissimo, \ tenuto, | staccato-tenuto,
" unstressed. Return starts note input when the caret is hidden, else moves to the next line (⇧Return the line
before); on a focused button Return and Space press it. ⇧, ⇧. hairpins, ⇧⌥, messa di voce, ? stops the growing
hairpin. ⌥[ ⌥] the rhythmic grid. The number pad as the top row (1–9, 0 − =, . and ⌥., / and ⌥/). Esc stops note
input (Dorico's `NoteInput.Exit`, the caret hides); with the caret hidden Esc clears the selection, as Dorico's second
Esc; ⌘D clears it. A held key repeats only the pitches, the arrows' moves, Delete and Backspace, undo and redo, the
scrub and Space's advance; a held toggle (I, Q, L, K, O, , , T, ., ⇧↓) acts once. Redo is ⌘⇧Z or ⌘Y (Ctrl+⇧Z or
Ctrl+Y off a Mac). ⇧Space plays from where the last play started, ⌥⇧Space from the start, each stopping a playing
score; ⌥⌘S a system break (Dorico's).

**Arrows, Dorico's.** ← → the caret (⇧ extends, ⌘ by a bar); ⌥← ⌥→ move the chosen notes or mark by the grid;
⇧⌥← ⇧⌥→ shorten or lengthen the chosen notes by the rhythmic grid, ⌘⇧⌥← ⌘⇧⌥→ by the chosen note value (Dorico's
`DurationShorten` / `DurationLengthen`). ↑ ↓ walk the chord's notes and marks, then the staff above or below; ⌘↑ ⌘↓ the staff
above or below; ⇧↓ the caret over both staves (Dorico's extended caret); ⇧↑ is kept for extending a selection upward. ⌥↑ ⌥↓ a diatonic step, ⇧⌥↑ ⇧⌥↓ a
semitone, ⌘⌥↑ ⌘⌥↓ an octave; on a chosen mark ⌥↑ ⌥↓ nudge it half a space, ⌘⌥↑ ⌘⌥↓ two.

**The app's own, on keys Dorico leaves free.** Trill ⇧⌥T, pedal ⇧⌥P, flip ⌥F whatever the caret (F alone is the pitch
while it shows), equivalent chord ⇧⌥K, Roman numeral ⌘⇧K, move by ⇧⌥L, start and end repeat ⇧⌥[ ⇧⌥], scrub ⌘⌥[ ⌘⌥],
the voice above or below ⌘⇧⌥↑ ↓, swap with the next note ⌘⌥← →, add a note a 2nd to an octave above ⌥2–⌥8 (⇧⌥ below),
octave lines ⌘⇧8 ⌘⇧9, hide ⌘⇧H, reset position ⌘⇧P, the marks at the caret ⌥Tab ⇧⌥Tab (⌘⌥. ⌘⌥, off a Mac), bars
⌥Enter, ⌘⇧Enter, ⌘⌫, ⌘⌦. Search is ⌘K in the editor; / is the grace note.

**Not built.** J the jump bar (Search is ⌘K). H the hand tool: the page view already pans by a drag on the paper and
by the wheel, and a hand mode over the music needs the canvas to take it. ⇧↑ ⇧↓ extending a selection to the staff
above or below and ⌘⇧↑ ⌘⇧↓ to the top or bottom staff: a selection holds one staff, so ⇧↓ stays the caret over
both staves in and out of note input and ⇧↑ does nothing yet. Home and End move the caret, not the view: the page
canvas has no way to scroll by a step yet. ⌥⌘F a frame break: the score has no frames. ⌥. a fourth dot: a duration
holds three. ⌥N ⌥M move to the staff above or below: no such edit (N and M cross). ⇧⌥. messa
di voce down: the score has one messa di voce. Tab: it moves the focus, the app's rule; Dorico's Tab (the next item at
the same position) is ⌥Tab here.

### Right-click menus (built 2026-12-09)

**Research.** Sibelius's `ITEM_CONTEXT_MENU` and `CREATE_CONTEXT_MENU`
(`sibelius/score-editing/CONTEXT_MENUS_AND_INSPECTOR.md` §1–2: Copy, Voice, Hide or Show on a selection; Bar, Barline,
Chord Symbol, Rehearsal Mark, Text on empty paper); MuseScore's and Dorico's context menus on the score. Owner,
2026-12-09: "what about the right click menus also". Replaces the Decided-against row that kept it out for having its
acts elsewhere: a direct way at the pointer is how every notation app edits, so both stay.
**Built.** A right-click with the mouse on the score chooses what is under the pointer (unless it is already chosen)
and opens a menu there, to the right of the pointer, shifted up to fit (`ScoreMenu.tsx`, the kit's dropdown with an
anchor at the point). On a note or a mark: Cut, Copy, Paste · Semitone up, Semitone down, Octave up, Octave down,
Enharmonic spelling · Tie, Voices › (Next voice, Exchange voices), Flip, Hide · Delete, crimson, last. On blank paper: Paste · Chord symbol, Lyrics,
Dynamic, Text, Rehearsal mark · Add bar after, Add bar at end, System break · Start repeat, End repeat. Each row
carries its keys; a choice that cannot act greys (Copy with nothing at the caret, Paste with its reason). A touch keeps
its hold-to-choose; while recording there is no menu.

### Search runs every shortcut (built 2026-12-10)

Search at the rail's foot (⌘K) lists, after its Suggested acts, every shortcut the screen holds under Shortcuts
(the keyboard glyph, its keys at the end), and Enter or a click runs it, as Dorico's Jump bar (J) runs any command
by name (`dorico/piano-trainer-comparison`, M6). The rows are the screen's registered shortcuts (`useRunnableShortcuts`,
the screen, view and app groups, never the piano's letters) and the editor's own key table, each row that is one
tool running that tool (`actions.runTool`, the one `perform` the keys use) and Play from here, or stop the
transport. Typing filters both groups; the list scrolls inside the card, the chosen row kept in view. A row a key
range only names (1–7, ←→) is not listed. On the Player the same Search lists the Player's shortcuts. Board: the
search card's Shortcuts group.

### Insert's three scopes (built 2026-12-11)

Pass 2 of the editor review, from Dorico's Insert mode (`dorico/ui-flow`, Write: Insert's scopes). ⌥I cycles
Voice · Player · Global, as Dorico's does; the status line says which ("Insert mode", "Insert, both piano staves mode",
"Insert, all staves mode"). Voice moves only what follows in the voice written; Player moves both piano staves and the
pedal and leaves chord symbols and the other instruments where they are; Global moves every staff and the bars. A
paste in Insert makes room in the same scope (`makeRoom`, `notes.ts`).

### A selection over several staves (built 2026-12-11)

Dorico's ⇧↑ and ⇧↓ extend a selection to the staff above or below, ⌘⇧↑ and ⌘⇧↓ to the top or bottom staff; the
opposite key draws it back. Without keys, the Select menu's Into the staff above and Into the staff below do the same, and
the lasso takes every staff it crosses, as Dorico's marquee. In note input with nothing chosen, ⇧↓ stays the Both staves input. The band and the
chosen notes cover every staff in it. Delete, a rest, a pitch step or shift, accidentals and spelling, articulations,
ties, stems, noteheads, hiding and fingering act on each staff in it, one undo step for all (`acrossStaves`,
`editor.ts`); Copy and Cut take every staff in it, and a paste fills the caret's staff and the ones below, chosen after as one selection; the selection's other acts keep to the staff it started on.
