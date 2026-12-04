# Sibelius 26.8 — everything you can do ON the score

This folder covers how a user selects, enters, edits, drags, lays out and inspects music directly in the score of **Avid Sibelius 26.8.0.12116** (macOS). It is reference material for Piano Trainer's score editor.

**Method: static analysis only.** Sibelius was **not** launched. The sources are:
1. The text of the Sibelius Reference manual (about 836 PDF pages).
2. `strings` of the app binary: menu resources, dialog labels, Magnetic Layout object types and Inspector panels.
3. Key names and default-looking values from the local preferences plist, such as `DefaultPositions` drag thresholds and steps. No paths or account data were copied.

No proprietary files, images or long manual passages are reproduced.

## Files

| File | Lines | What it covers |
|---|---|---|
| [SELECTION.md](SELECTION.md) | 271 | Selection kinds (single, multiple, staff passage, system passage) and their colours. Every mouse and keyboard selection gesture. The Home > Select group. Quick filters and the Advanced Filter dialog. Find. What Esc does. What each selection allows. Status-bar read-outs. |
| [DRAG_INTERACTIONS.md](DRAG_INTERACTIONS.md) | 213 | One row per drag: universal drag rules D0.1–D0.14, arrow-key equivalents, staves (including the piano LH-from-RH case), systems and margins, notes, lines, text, system objects, view drags. |
| [NOTE_ANATOMY_EDITING.md](NOTE_ANATOMY_EDITING.md) | 381 | Each part of a note (notehead, stem, flag, beam, accidental, dot, tie, articulation, ledger lines, grace notes and more): how to select it, drag it, nudge it, its properties and how to reset it. Noteheads 0–30. |
| [EDITING_BY_OBJECT.md](EDITING_BY_OBJECT.md) | 1137 | About 77 object types. For each: create / select / move / edit / handles / flip / hide / reset / copy / delete / Inspector / Magnetic Layout. §6 lists the gaps. |
| [TEXT_AND_CHORD_SYMBOLS.md](TEXT_AND_CHORD_SYMBOLS.md) | 663 | Adding, typing, formatting, sizing, moving and styling text. The text-style list. Word menus. Lyrics. Chord-symbol input grammar, editing, diagrams and transposition. |
| [NOTE_INPUT.md](NOTE_INPUT.md) | 301 | Every input method: mouse, A–G letters, MIDI step-time, Keyboard window, Fretboard window, tab, Flexi-time. Duration-first vs pitch-first. Caret rules. Chords, rests, ties, tuplets, grace notes, voices, cross-staff notes, Re-input Pitches. Objects created during input. Bar commands, Transpose, Arrange, Paste as Cue. |
| [LAYOUT_ON_SCORE.md](LAYOUT_ON_SCORE.md) | 275 | Document Setup. Breaks. Format (Make Into System/Page/Bar, Lock Format). Auto Breaks. Multirests. Staff-spacing rules and justification. Hiding staves and Focus on Staves. Indents. Note spacing. Magnetic Layout and its Options dialog. Default Positions. System Object Positions. Order. Align. Reset. Attachment. View aids. |
| [CONTEXT_MENUS_AND_INSPECTOR.md](CONTEXT_MENUS_AND_INSPECTOR.md) | 208 | The item and create right-click menus (from the binary), other menus, the Mac menu bar, word menus, every Inspector panel and field, Command Search and the Commands gallery. |
| [score-interactions.json](score-interactions.json) | 10 492 | Machine-readable merge. Top-level keys: `objects` (73), `noteParts` (16), `text` (53 styles), `chordSymbols` (13 keys), `drags` (148 rows), `selection` (145), `noteInput` (165), `layout` (146), `contextMenusAndInspector` (105). Validated with `JSON.parse` in Node. |

Related folders, maintained by other agents:
- [../ui-flow/](../ui-flow/): Keypad layouts, the full shortcut list, dialogs.
- [../preferences/](../preferences/): every preference.
- [../engraving/](../engraving/): Engraving Rules and their defaults.
- [../library-data/](../library-data/): chord types and chord diagrams.
- [../data-model/](../data-model/)
- [../playback-and-midi/](../playback-and-midi/)
- [../plugins/](../plugins/)
- [../piano-trainer-comparison/](../piano-trainer-comparison/)

## Citation and tagging convention
- **Ref p.N** is the PDF page marker of the Reference manual text. The printed page number is **N − 56**.
- Tags used:
  - **E / exact** (with a page): stated in the manual.
  - **E bin / exact bin**: label string found in the app binary.
  - **E-pref**: plist key or value.
  - **I / inferred**: our deduction, with the reason.
  - **ND / not documented**: the manual is silent.
  - In the JSON, these appear as `(exact Ref p.N)`, `(exact bin)` and `(inferred)`. The JSON tags were normalised to these forms.
- Keys are given for Mac. ⌘ = Command, ⌥ = Option, ⇧ = Shift, Ctrl = Control.

## Exact vs inferred
- **Exact:** almost every shortcut, label, dialog option, default value and behaviour row cites a manual page.
- **Exact (binary):** context-menu contents, Magnetic Layout dialog labels and object types, and Inspector panel labels and break options.
- **Inferred, the main items:**
  - Units of the plist `DefaultPositions` (Threshold 48 / Step 1 / LargeStep 32, read as 1/32 space). This gives a drag threshold of 1.5 spaces, an arrow step of 1/32 space and a ⌘-arrow step of 1 space.
  - Which context-menu submenus appear for which selection.
  - Whether Cut, Paste and Delete appear in the item context menu.
  - Labels reconstructed from command IDs.
  - Cursor shapes.

## Could not be recovered (and why)
- **The Re-input Pitches shortcut.** The manual's shortcut-table row is garbled in the text extraction. The `.sfs` shortcut files are binary data.
- **Keypad pictures and button glyphs.** These are images in the manual (see `../ui-flow/KEYPAD.md`).
- **The contents of the Student/First context menus and parts of the item menu.** The binary string table is deduplicated.
- **Default Pri./Order/Mag. values per Magnetic Layout object type, and the Auto Breaks *n* defaults.** These are in the score/house-style data and not in the manual.
- **Arrow-step defaults in the manual** (only the plist values are known). **Staff Size arrow step.** **Cursor shapes during drags.**
- **Manual contradictions** (recorded in the files):
  - Draw layers are given as 1–32 and as 0–31.
  - Timeline and Navigator are both given ⌘⌥N.
  - Hairpin split vertical adjustment: p.422 vs p.424.
  - Dynamic `z` key: p.507 vs p.830.
  - Edit Text Styles has 5 tabs in the binary vs 6 in the manual.
  - Keypad layout typos for F9/F10/F11/F12.

## Top 25 interactions Piano Trainer should copy

| # | Interaction | Sibelius behaviour (source) |
|---|---|---|
| 1 | **Three selection kinds with distinct colours** | Single/multiple, staff passage (light-blue box), system passage (purple double box). The selection decides what every later command affects. (SELECTION §1–2, Ref p.204) |
| 2 | **One Esc key that leaves the current mode** | Esc while typing text during input returns to note input. Esc during input ends input. Esc with a selection clears it. Esc also stops playback, the zoom tool and the Inspector edit. (SELECTION §7) |
| 3 | **Duration-first keypad input** | Choose a value (keypad 1–6, 4 = quarter), then press A–G or play a MIDI note. The caret advances. Modifiers stay set, except accidentals. (NOTE_INPUT §4) |
| 4 | **Post-entry pitch nudges** | ↑/↓ = diatonic step, ⌘↑/↓ = octave, Return = respell. The same keys work on any selected note. (NOTE_INPUT §4, Ref p.302) |
| 5 | **Chord building from the keyboard** | ⇧+letter adds a pitch above. 1–9 adds an interval above, ⇧1–9 below. This also works on passages, e.g. adding octaves. (NOTE_INPUT §5) |
| 6 | **Delete → rest, then hide, then remove** | Delete during input turns the note into a rest of the same length. Delete on a rest hides it; a second Delete removes it. (NOTE_INPUT §6) |
| 7 | **Cross-staff notes** | ⌘⇧↑/↓ moves a note or chord between the RH and LH staves. Beams across staves are horizontal by default and can be angled by dragging; flip them with X. (NOTE_INPUT §11, NOTE_ANATOMY, Ref p.462–465) |
| 8 | **Voices 1–4 with colours and fixed stem directions** | ⌥1–4. Voices 1 and 3 stems up, 2 and 4 down. ⇧V swaps voices 1 and 2. (NOTE_INPUT §10) |
| 9 | **Auto-extending slurs and hairpins during input** | S / H start them, the next notes extend them, ⇧S / ⇧L end them (NOTE_INPUT §16) |
| 10 | **Sticky tuplets** | ⌘3 makes a triplet from the first note. ⌥⇧K repeats it automatically. (NOTE_INPUT §8) |
| 11 | **Drag a note vertically = re-pitch; horizontally = spacing** | Modifier drags don't apply to notes. ⌥⇧←/→ nudges. (DRAG §3, NOTE_ANATOMY) |
| 12 | **Staff drag: normal vs independent** | Drag or ⌥↑/↓ changes the gap above and the staves below follow. ⇧-drag or ⌥⇧↑/↓ moves only this staff. The scope is the selection (one system or the whole score). This is the "pull LH away from RH" gesture. (DRAG §2, LAYOUT §6) |
| 13 | **Grand-staff gap not justified** | The piano RH–LH gap stays fixed while the systems are justified. 65% fill threshold, 97% contraction. (LAYOUT §6) |
| 14 | **Drag threshold + arrow steps per object class** | A dead zone before a drag starts, a small arrow step and a large ⌘-arrow step, set per class (DRAG §0, LAYOUT §10) |
| 15 | **Collision avoidance with an escape hatch** | Magnetic snapping while dragging. Hold ⌘ after the drag starts to bypass it. Per-object Default/On/Off. Unresolved collisions turn red, with Find Next. (LAYOUT §9) |
| 16 | **Attachment arrow** | A dashed arrow to the staff and beat. Drag the object to touch another staff to re-attach it. An object between notes keeps its proportional position. (LAYOUT §12) |
| 17 | **Reset Position (⌘⇧P) vs Reset Design (⌘⇧D)** | Two universal undo-my-tweaks commands, one for placement and one for shape (LAYOUT §11) |
| 18 | **Barline breaks with a 3-state cycle** | Return = system break, ⌘Return = page break. auto → suppressed → manual. Selectable layout marks. (LAYOUT §2) |
| 19 | **Make Into System/Page + Lock Format** | Force N bars onto a line or page and stop them reflowing; Unlock Format undoes everything (LAYOUT §3) |
| 20 | **Note-spacing nudge + Reset Note Spacing** | ⌥⇧←/→ squashes or stretches a passage. ⌘⇧N restores it. Auto-Respace can be turned off. (LAYOUT §8) |
| 21 | **Text creation keyed to the selected note** | ⌘E expression, ⌘T technique, ⌘K chord symbol. Space jumps note to note (or beat to beat for chord symbols). Right-click shows a word menu. (TEXT_AND_CHORD_SYMBOLS) |
| 22 | **Chord symbols typed as plain text** | e.g. `Cmaj7/E`, or played on MIDI, with automatic formatting, respelling and transposition (TEXT_AND_CHORD_SYMBOLS) |
| 23 | **Two right-click menus** | **Create** on empty paper (everything you can add). **Item** on a selection (Voice, Hide/Show, Magnetic Layout, Order, Color, Inspector). (CONTEXT_MENUS §1–2) |
| 24 | **Selection-aware properties panel** | Its title says what is selected. Only the relevant sections are shown. X/Y in spaces. Tie shape fields with "Def" reset. Tab/Return/Esc keyboard flow. (CONTEXT_MENUS §6) |
| 25 | **Command Search on one key** | "," opens a search over every command, so rarely used commands need no UI (CONTEXT_MENUS §7) |

## Status
Complete. The files are written but **not committed** (the coordinator commits).
