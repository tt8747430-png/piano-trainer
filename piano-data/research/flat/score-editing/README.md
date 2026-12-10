# Flat 26.11.1 — everything you can do ON the score

This folder covers how a user selects, enters, edits, drags, lays out and inspects music directly on the score in **Flat desktop 26.11.1** (`flat-desktop` package 26.11.1, Electron, macOS). It is reference material for Piano Trainer's score editor and copies the layout of [`../../sibelius/score-editing/`](../../sibelius/score-editing/).

**Method: static analysis only.** Flat was **not** launched, nobody signed in, and no score or account data was read. The source is the shipped `app.asar`, unpacked into a scratch folder: the renderer's JavaScript chunks (2,402 files in `out/renderer/assets/`), the main process (`out/main/`) and the bundled en-US strings. Minified chunks were pretty-printed for reading. Only labels, values, identifiers and paraphrase are recorded here; no code or long passage is copied.

The earlier Flat files in [`../`](../) were read from the 26.11.0 build. Chunk hashes differ between builds (for example `Keyboard-ew5AK_5D.js` there, `Keyboard-roDb8mrR.js` here); behaviour cited from them was not re-checked unless stated.

## Files

| File | Lines | What it covers |
|---|---|---|
| [SELECTION.md](SELECTION.md) | 107 | Kinds of selection (cursor, notehead, range with anchors, single object, lasso set, part name, credit, loop region). Colours. Every mouse, keyboard and touch gesture (tap, double tap, long press). What each selection allows. Read-only and assignment limits. |
| [DRAG_INTERACTIONS.md](DRAG_INTERACTIONS.md) | 146 | Rules D0.1–D0.19 (dead zones, snapping, no free offsets, placement by height, preview colours, edge auto-scroll constants, anchors, touch lock, magnifier, haptics). Note pitch and chord-move drags, touch add-note drag, range and anchor drags, lasso, every line object, point marks, text (not draggable), staves and brackets, view gestures, keyboard equivalents. |
| [NOTE_ANATOMY_EDITING.md](NOTE_ANATOMY_EDITING.md) | 133 | Each part of a note: notehead, accidental, dot, stem/flag/ledger, beam, tie, articulations, fingering, grace notes, chord notes, rests, tuplets, tremolo/arpeggio/8va. Only the notehead is a hit target. |
| [EDITING_BY_OBJECT.md](EDITING_BY_OBJECT.md) | 118 | About 50 object kinds in six tables (notes, lines, point marks, text, measure-level, system-level): create, select, move, what shows when selected, edit, delete. §7 lists the gaps against Sibelius. |
| [TEXT_AND_CHORD_SYMBOLS.md](TEXT_AND_CHORD_SYMBOLS.md) | 154 | Text kinds and their shortcuts; the in-place field (font, commit on leave, keys); lyrics (Space, `-`, `_`, verses); staff text; chord symbols: two input methods, keys, the full **input grammar**, canonical display, the step builder, suggestions; Roman numeral grammar; figured bass. |
| [NOTE_INPUT.md](NOTE_INPUT.md) | 105 | Input methods; the cursor; mouse input with the hover ghost and "add to the previous chord"; touch input (piano, add-note drag, auto-zoom); editing after input; objects added during input; measures; what is missing. |
| [LAYOUT_ON_SCORE.md](LAYOUT_ON_SCORE.md) | 89 | Page / Horizontal / Flexible views; system and page breaks and their selectable markers; measures per line (with the API-only `forbiddenCounts`); spacing (all numeric); + / − measure buttons; multirests; brackets, names, credits; zoom. |
| [CONTEXT_MENUS_AND_INSPECTOR.md](CONTEXT_MENUS_AND_INSPECTOR.md) | 76 | No right-click menu (proof from the renderer and main process). The range and paste action menus, their items and where they show. Popovers per object. The sidebar as inspector. Search, shortcuts, help, the Assistant's region picker. |
| [score-interactions.json](score-interactions.json) | 4 063 | Machine-readable merge of every table row: `meta`, `selection` (58), `drags` (79), `noteParts` (54), `objects` (58), `text` (40), `chordSymbols` (6 sub-sections), `noteInput` (53), `layout` (42), `contextMenusAndInspector` (35). Each row has `section`, `file`, its columns and `tag`. Validated with `JSON.parse` in Node. |

Related, already in this folder's parent (cite, do not repeat):
- [`../FLAT_SETTINGS_TOOLS_FLOWS.md`](../FLAT_SETTINGS_TOOLS_FLOWS.md): §1.3 every Layout setting with values; §3.1 every sidebar tool; §3.2 input modes, voices, durations; §3.3 all default shortcuts; §3.4 tool sub-panels.
- [`../FLAT_UI_SHELL_AND_MOTION.md`](../FLAT_UI_SHELL_AND_MOTION.md): panels, hide vs disable, animations, breakpoints.
- [`../FLAT_PLAYER_AND_PIANO.md`](../FLAT_PLAYER_AND_PIANO.md): on-screen piano, MIDI, playback.

## Citation and tagging convention

- Rows cite the chunk by its base name (`ScoreDrawer`, `ScoreSelectedTools`, `ScoreTextTools`, `list` = the action catalogue, `voiceRO` = the select and text-stepping actions, `vue-data` = en-US strings, `EduAssignmentSidebarToggle` = a shared chunk holding the lasso overlay, the measure +/− buttons and the range menu, `AudioReload` = the paste menu) and the **method, action or string key** read. Minified class names are not cited because they change every build.
- `editor:x.y` is a key of the `editor` i18n namespace; its English text is quoted when it is a label.
- Tags:
  - **E / exact**: read from code or a string.
  - **I / inferred**: a deduction, with the reason.
  - **ND / not documented**: not found in the bundle.
  - In the JSON, `tag` is `exact`, `inferred`, `not documented` or `exact/not documented`. Counts: 385 exact, 13 inferred, 50 not documented, 2 mixed.
- Keys are Mac (⌘ ⌥ ⇧). Flat binds Meta and Ctrl to the same action.

## Read whole, read by section, searched

- **Read whole:** `getMouseContext`, `getSelectedEntityContext`, `gestureSettings`, `addNoteZoom`, `EditionModes`, `modeSelectorConfigs`, `useActionMenuFloating`, `layout`, `spacing`, `ActionMenuIcons`, `ScoreTextTools` (905 lines pretty-printed), `getDegreeModifications`.
- **Read by section (pretty-printed):** `ScoreDrawer` (15,238 lines): the touch recogniser, the page mouse handler, the mouse manager and its dispatch, every interaction mode (default mouse, default touch, notehead, add-note, range, range anchor, loop region, dynamics, mute, pizzicato, slur and its anchors, hairpin, 8va, pedal, palm mute, rit./accel., text kinds, bracket), the edge scroller, the adapter from gestures to actions. `ScoreSelectedTools` (9,999 lines): the dispatcher, the chord text panel and parser, the chord builder's keys and steps, the suggestion library, the Roman numeral parser and builder keys, the bracket and generic popovers. `ScoreEditor`, `ScoreEditorDesktop`, `ScoreEditorMobile`, `ScoreEditorTablet`: where menus and popovers are mounted and what a click on a part name or credit opens.
- **Searched only:** `list` (402 KB action catalogue: action names, parameters, requirements, `removeSelectedEntity`, break toggles, `setSystemBreakPolicy`, `editSelectedSlur`), `voiceRO` (select and `go*Text` actions), `vue-data` (1.2 MB; the en-US `editor` namespace was extracted to 771 keys and searched, plus the `flat` strings), `EduAssignmentSidebarToggle` (lasso overlay, measure controls, range menu), `AudioReload` (paste and text menus), `Cursor` (break toggle helper), `measureUtils_attrs` (line range), `Keyboard-roDb8mrR`, `main/main-*.js` and `main/index.js` (context menu).

## Could not be recovered (and why)

- **The engine's drawing and hit-testing.** Rendering and hit data come from the score engine (`Adagio`, drawn through PIXI/SVG renderers and a worker). Only its outputs (hovered entities, note columns, staff lines) were read, so the size of hit areas, how break markers look, and collision handling are not known.
- **Actual colours** of voices, the moved colour and the error colour: passed in at run time, not constants in the chunks read.
- **The mobile gestures list screen** ("Find the full gestures list in the side menu"): its labels are not in the desktop bundle; it belongs to the native iOS/Android shells. The six gesture switches and their defaults are recovered (`gestureSettings`).
- **Keys pressed with a non-note object selected** (for example ← on a selected dynamic): no handler specific to it was found; ND.
- **The octave chosen when typing a letter**: the rule lives in the engine; recorded as inferred.
- **A UI for `forbiddenCounts`** (measure counts per line to avoid): only the action parameter exists.
- **Whether the bundled chord-suggestion library is used outside the fretboard-diagram editor**: only that caller was found.
- **Web-only behaviour** (flat.io in a browser) where it differs from the desktop shell: not studied.

## Top 15 interactions Piano Trainer could copy

| # | Interaction | Flat behaviour (source) |
|---|---|---|
| 1 | **Hover ghost + click to add** | Over the cursor column a ghost note of the current duration follows the pointer line by line; a click writes it. In Melody mode the previous column shows a ghost too and a click there adds to the chord just written. (NOTE_INPUT §3) |
| 2 | **One drag, two meanings** | A notehead dragged within its column re-pitches by line; dropped on another slot it moves the whole chord in time. Re-decided on every move; refused targets drawn in an error colour. (DRAG §1) |
| 3 | **Touch drag-to-add with a loupe** | "Add note on drag": touch the cursor column, a new note follows the finger with a magnifier, an 8 ms haptic tick per line and auto-zoom to ≥ 12 px per space. (DRAG D1.7–D1.8) |
| 4 | **Placement by drop height** | Dynamics, hairpins, 8va, pedal: drop in the upper half → above, lower half → below; slurs: above / below / auto by line. No offsets to store or reset. (DRAG D0.8) |
| 5 | **Edge auto-scroll while dragging** | 70 px (mouse) / 60 px (touch) zones, quadratic ease to 10–18 staff spaces per tick, faster in the horizontal view. (DRAG D0.13) |
| 6 | **Range with draggable anchors and a menu on release** | Drag, Shift-click or long-press a range; both ends become anchors; on release a floating menu offers Remove, Copy, Cut, Paste, Select all, Loop, Comment (desktop: Loop, Comment). (SELECTION, CONTEXT_MENUS §2) |
| 7 | **Multi-finger shortcuts** | Two-finger tap undo, three-finger tap redo, two-finger swipe down fits the page width, each a switch in settings. (DRAG §8) |
| 8 | **Double tap → paste menu** | Paste, Select all, Select all parts at the cursor; tap timing 300 / 500 ms and 30 px. (SELECTION S5.2) |
| 9 | **Lyric keys** | Space commits and advances; `-` adds a hyphen and advances; `_` adds a melisma; ↑/↓ change verse (6); the field uses the score's lyric font; IME-safe; ⌘Z blocked while typing. (TEXT §2–3) |
| 10 | **Text fields step by note onsets** | ←/→ at the edges and Enter move to the next time with a note onset in any voice or an existing item; empty means delete. (TEXT T2.10) |
| 11 | **Chord grammar with longest match** | `maj`/`M`/`^` = maj7, `m`/`-`/`min`, `o`/`dim`, `+`/`aug`, `ø`/`1/2`, `sus`, `add`, `no`/`omit`, `#`/`b` degrees, `/bass`, `alt`; live preview; canonical re-spelling. (TEXT §5.3–5.4) |
| 12 | **Chord builder for touch** | Degree → Quality (by size 5–13) → Degree mods → Bass; Space next step, Enter add; typing works in every step. (TEXT §5.5) |
| 13 | **Breaks as selectable objects** | ⌘↩ toggles a system break at the measure; the break itself is clickable and deletable. (LAYOUT §2) |
| 14 | **+ / − beside the last measure** | Add or remove the final measure in place; hidden when the staff is drawn under 20 px. (LAYOUT L4.1) |
| 15 | **Click a credit or part name to edit it** | The title opens the credits dialog; an instrument name opens its settings; on mobile a double tap focuses that part. (SELECTION S3.9–S3.11) |

## Status

Complete. Files are written but **not committed**.
