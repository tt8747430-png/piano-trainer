# Sibelius reference for a music editor

Recovered statically from **Avid Sibelius 26.8.0.12116** (`/Applications/Sibelius.app`; the app was never launched) as a blueprint for Piano Trainer's score editor and player.
Sources: the bundled manuals (*Sibelius Reference* 928 pp, *Tutorials*, *ManuScript Language*, *What's New*), the bundle's XML data (chord types, sound sets, MIDI input maps), the factory default score and Qt `.ui` dialogs compressed inside `MacOS/Sibelius`, and the decoded shortcut sets.

**Citations:** "Reference p.N" / "Ref p.N" is the PDF page; the printed page number is N − 56. Every row is tagged **exact** (with its source) or **inferred** (with the reason).

## Contents

| Path | What |
|---|---|
| `score-editing/` | **Start here for the editor.** Selection, every drag (`DRAG_INTERACTIONS.md`, incl. pulling a piano's lower staff away), each part of a note (`NOTE_ANATOMY_EDITING.md`), editing per object for 73 types, text and chord symbols, note input, layout on the score, context menus and Inspector; `score-interactions.json` |
| `ui-flow/` | App flow and every ribbon tab, keypad (6 layouts), shortcuts (274 from the manual + decoded `.sfs` sets), 257 dialogs, UX patterns, colour presets and tokens |
| `preferences/` | 23 preference pages, 267 controls, with defaults and plist keys |
| `engraving/` | Engraving Rules (23 pages, 387 controls, factory values), Document Setup, note spacing, Magnetic Layout; notations (clefs, lines, 944 symbols, noteheads, 100 text styles, Word Menus, Playback Dictionary) |
| `library-data/` | 725 instruments, ensembles, families, staff types; 767 chord types and 2,140 chord diagrams; manuscript papers, score starters, house styles, arrange styles, worksheets |
| `data-model/` | ManuScript object model (58 classes) and units: 256 ticks per crotchet, 1/32 staff space, sounding MIDI pitch + diatonic pitch; `.sib` notes |
| `playback-and-midi/` | Playback, mixer, transport, espressivo, swing, dictionary; MIDI input and Flexi-time; 49 sound sets, 10,007 Sound IDs, GM2; controller maps; audio assets |
| `plugins/` | The 141 bundled plug-ins and a ManuScript overview |
| `piano-trainer-comparison/` | Piano Trainer against Sibelius: gap tables, 26 ranked missing flows, ready-to-use values |
| `RESOURCES_CATALOGUE.md` | Every bundle folder, formats, licences, fonts, Qt versions, localisations (Russian in detail) |

## Licensing
Sibelius is Avid's commercial software. These docs are original; the JSON holds facts extracted from Avid's data (names, values, ranges), to be treated as reference material — write your own data set before shipping it in a product. No Avid files, fonts, sounds, stylesheets, plug-in code or manual pages are copied here. Openly licensed items in the bundle: the Quicksand font (SIL OFL), libxml2 (MIT), the MusicXML schemas (W3C).
