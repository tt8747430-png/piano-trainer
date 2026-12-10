# Dorico 6 — everything you can do ON the score

This folder covers how a user selects, enters, edits, drags, lays out and inspects music directly in the score of **Steinberg Dorico 6.2.31** (macOS, `/Applications/Dorico 6.app`). It is reference material for Piano Trainer's score editor, laid out like `../../sibelius/score-editing/`.

**Method: static analysis only.** Dorico was **not** launched, and no function was decompiled (see "Could not be recovered"). The sources are:
1. `Resources/keycommands_en.json`: every default shortcut, with its context (Global, Write, Step input, Engrave…).
2. `Resources/l10n/strings_en.qm`, decoded (14,252 strings with their UI class): panel, dialog and preference labels and help texts.
3. The guided tutorials' text (`Resources/guidedtutorials/*-desktop.dorico` → `guidedtutorial_en.xml`): Dorico's own step-by-step wording for the caret, the grid, editing notes and adding markings.
4. The app binary: string tables (property IDs and Properties-panel labels, enum values, menu labels, command IDs), 11,664 C++ RTTI class names, and QML sources embedded as text.
5. Defaults already decoded in this repo: `../midi-and-staff/` (Dorico 6 preferences and note-input options) and `../options/` (engraving and layout options).

No proprietary code, images or long manual passages are copied; labels, IDs and values are quoted, behaviour is paraphrased.

## Files

| File | Lines | What it covers |
|---|---|---|
| [SELECTION.md](SELECTION.md) | 94 | The selection model, colours, mouse and keyboard selection, Tab through items at one position, filters (Select/Deselect), what a selection allows, Engrave-mode fragments and handles. |
| [DRAG_INTERACTIONS.md](DRAG_INTERACTIONS.md) | 120 | Rules for every drag, the 24 drag-handle categories with the properties they write, Write-mode rhythmic moves (⌥-arrows by the grid), Engrave-mode nudges (four named sizes), Staff Spacing and Note Spacing drags, frames. |
| [NOTE_ANATOMY_EDITING.md](NOTE_ANATOMY_EDITING.md) | 137 | Notehead, stem, flag, beam, accidental, rhythm dot, tie, articulations, ledger lines, grace notes, voices and rests: how to reach, edit, store and reset each. |
| [EDITING_BY_OBJECT.md](EDITING_BY_OBJECT.md) | 109 | The popover for every object kind with its key and example codes; about 45 object kinds with create / Write edit / Engrave edit / properties / reset; generic commands. |
| [TEXT_AND_CHORD_SYMBOLS.md](TEXT_AND_CHORD_SYMBOLS.md) | 154 | Staff text, system text, text frames and tokens; the text editor; paragraph, character and font styles; text properties and storage. Chord symbols: popover and its moves, MIDI input, typing grammar, appearance, position, visibility, transposition, capo, recognition defaults. |
| [NOTE_INPUT.md](NOTE_INPUT.md) | 94 | The caret and the rhythmic grid, durations, pitch, accidentals, chords, rests, ties, tuplets, grace notes, force/lock duration, insert scopes, voices, mouse and MIDI input. |
| [LAYOUT_ON_SCORE.md](LAYOUT_ON_SCORE.md) | 86 | The Engrave toolbox, Format and Bracketing buttons, casting off and breaks, staff spacing, frames, note spacing, page setup and views. |
| [CONTEXT_MENUS_AND_INSPECTOR.md](CONTEXT_MENUS_AND_INSPECTOR.md) | 93 | The right-click menu (model, QML, 40 submenu IDs with contents), the menu bar, the Properties panel (switches, Locally/Globally, Show filter, 52 groups) and how local vs global properties work. |
| [ENGINE_FROM_BINARY.md](ENGINE_FROM_BINARY.md) | 125 | What the binary shows about the engine: actions and processors, modes and mouse states, drag overlays, how graphical offsets are stored, the property catalogue, caret and selection logic, spacing engines, the text and chord-symbol data model. |
| [score-interactions.json](score-interactions.json) | 4 306 | Every table row of the files above, as JSON. Top-level keys: `meta`, `selection` (48), `drags` (74), `noteParts` (68), `objects` (73), `textAndChordSymbols` (79), `noteInput` (52), `layout` (42), `contextMenusAndInspector` (58), `engineFromBinary` (58). Each row has `section`, `file` and its table's columns. Validated with `JSON.parse` in Node. |

Cited, not repeated: `../ui-flow/COMMANDS.md` (1,366 commands), `../ui-flow/SHORTCUTS_BY_MODE.md`, `../ui-flow/APP_FLOW.md` (panels and buttons per mode), `../palettes/PALETTES.md` (panel contents), `../options/*` (option defaults), `../data-model/DATA_MODEL.md` (events and property contexts), `../library-data/MASTER_PAGES_AND_TEXT_STYLES.md` (page templates and paragraph styles).

## Tags

| Tag | Meaning |
|---|---|
| **E keys** | Default shortcut in `keycommands_en.json`. Mac keys: ⌘ = the file's `Ctrl`, ⌥ = `Alt`, ⌃ = `Meta`. |
| **E strings** | UI string in `strings_en.qm` (the UI class is named where useful). |
| **E bin** | String, enum value, property ID, menu ID, QML text or RTTI class name in the app binary. |
| **E prefs / E opts / E opts D6** | Default from the decoded preference or option files. |
| **E tut** | Dorico's guided-tutorial text. |
| **I** | Inferred, with the reason. **I (manual)**: from Dorico's published manual, which is not in the bundle (help is online), so not verified here. |
| **ND** | Nothing in the bundle says. |

In the JSON the tags are kept as written in the tables.

## What was read whole and what was only searched

- **Read whole:** `keycommands_en.json` (357 bindings, all contexts); the four desktop guided-tutorial XMLs; the decoded `strings_en.qm` classes for the Properties panel, its scope controls, the Engrave toolbox, Graphic Editing panel, Frames panel, text-edit popover, text styles dialog, note-spacing-change dialog, copy-staff-spacing dialog, editing/note-input/view preferences and the chord-symbol option pages; the binary's property-label block, the property-group enum, the menu-label block, the context-menu submenu IDs, the chord-symbol popover navigation enum, and the two context-menu QML files.
- **Searched, not read whole:** the rest of `strings_en.qm` (14,252 strings); the binary's 457,743 strings (by keyword: properties, drag, nudge, caret, spacing, frame, text, chord, popover); the 11,664 RTTI class names (by keyword); the existing decoded option and preference JSON files.
- **Not read:** anything under the user's documents or projects.

## Could not be recovered (and why)

- **Function bodies.** No decompilation: the binary is stripped; the arm64 slice (140 MB) was opened with REA's Ghidra provider, the only one installed, and Ghidra's import and analysis did not finish within its 330 s startup deadline at a 2 GB heap. A one-off persistent Ghidra project (hours of analysis) would be needed. So the **formulas** of note spacing, vertical justification, casting off and collision avoidance, and the **distances** of the four nudge sizes, are not recovered.
- **Popover grammars** (codes typed into the clef, dynamics, tempo, bars, chord-symbol popovers). Parsed in compiled code, not stored as tables. Clef codes and a few chord tokens (`halfdim`, `nothird`, `nochord`, mode names) are in the binary; the rest is tagged I (manual).
- **The exact items of the right-click menu for each kind of selection.** The menu is built at run time by `ScoreContextMenuModel`; only the submenu IDs and labels are static.
- **The difference between ⌥→ (`EventEdit.MoveRight`) and ⌘⌥→ (`MoveRightByGrid`).** Both exist; the tutorial says ⌥→ moves notes by the grid; what ⌘⌥ adds is inferred.
- **Popover-internal key bindings** (Space/Tab in the chord-symbol and lyrics popovers): not in `keycommands_en.json`.
- **The bundled manual.** There is none: `helpconnections.json` points at steinberg.help.
- **Cursor shapes** during drags.

## Five behaviours most worth building that Piano Trainer's editor likely lacks

Checked against `src/features/score-editor/model` and `src/pages/score-editor/ui` by name only; each is "likely", not proven absent.

| # | Behaviour | Dorico (where) | Why it matters |
|---|---|---|---|
| 1 | **Rhythmic vs graphical moves as two separate things.** ⌥-arrows move music by a user-set rhythmic grid (⌥[ / ⌥], default an eighth); graphical moves only change offset properties and never the music. | `DRAG_INTERACTIONS.md` §2–3; `NOTE_INPUT.md` N1.3–N1.4 | Our editor has a nudge for marks and caret moves but no adjustable grid that both the caret and item moves use. |
| 2 | **Handles on curves and beams.** Slurs and ties have start, end and two control points; beams have two end heights; each is a stored delta that Tab selects and ⌥-arrows nudge, and Reset Appearance clears. | `DRAG_INTERACTIONS.md` §1; `ENGINE_FROM_BINARY.md` §4 | Our marks store one Y offset and one X shift per kind; no control-point editing found. |
| 3 | **Property switches with Locally/Globally scope.** Each property is "unset = default" until its switch is turned on; values carry a layout + frame-chain context, so a part can differ from the score; the panel filters All / Active / Local / Global. | `CONTEXT_MENUS_AND_INSPECTOR.md` §3–4 | Makes defaults visible without storing them, and makes "reset" trivial; ready for parts and phone/laptop layouts. |
| 4 | **Manual staff and note spacing as stored adjustments.** Drag a staff (concertina or independent) or a rhythmic column; Note Spacing Change events alter the rules from a point on; Reset per tool. | `LAYOUT_ON_SCORE.md` §4, §6; `ENGINE_FROM_BINARY.md` §7 | Our layout holds one global note-spacing value; no per-column or per-staff adjustments found. |
| 5 | **Tab cycles the items stacked at one position** (note → dynamic → slur → text) in Write mode, and the handles of one item in Engrave mode. | `SELECTION.md` S3.9–S3.10 | Keyboard reach to marks that overlap, without precise clicking; pairs with 2. |

## Exact vs inferred

- **Exact:** shortcuts; UI labels; property IDs and labels; enum values; menu and submenu IDs; class names; preference and option defaults; tutorial statements.
- **Inferred:** how commands behave where only their names exist (Select More levels, ⌘⌥ move, Make Into System's locking, the meaning of `Pitch=X` on Y); which properties may be local; the pairing of property labels with IDs (by name, not by table index); popover codes and in-popover keys (I (manual)); that offsets are deltas in staff spaces; tempo stored as microseconds; one Undo step per drag.

## Status

Complete. Written, **not committed**. `INDEX.md` in the parent folder is regenerated by `node scripts/research-index.mjs`.
