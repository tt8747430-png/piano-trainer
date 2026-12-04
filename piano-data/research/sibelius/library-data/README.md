# Sibelius 26.8 — library data

Data that ships inside `/Applications/Sibelius.app`, extracted with Node scripts run outside the repo. No Sibelius files are copied here, only names, numbers and structure.

| File | What | Items |
|---|---|---|
| `CHORD_SYMBOLS.md` | **Chord symbol library.** File/DTD schemas, how recognition and priority work, the 45 typed suffix tokens, every chord type (one row each), the 192 same-interval groups (the candidates for "Equivalent Chord Text"), the legacy index map, and factory chord diagrams per type | 767 types |
| `chord-types.json` | Every chord type: id, priority, OrderForUI, NameForUI, semitones (vital / only-once), suffix blocks, complexity, legacy indices. Also statistics, the legacy map and the Pro Tools remaps | 767 + 80 legacy |
| `chord-diagrams.json` | All factory guitar (1,905) and ukulele (235) chord diagrams: root, bass, frets per string, barre strings, raw states | 2,140 |
| `INSTRUMENTS.md` + `instruments.json` | Every factory instrument: names, family, ensembles, staves, clefs, transposition, comfortable and professional ranges, staff type, sound ID. Also ensembles/score orders, staff types and clefs (decoded from the factory score embedded in `MacOS/Sibelius`) | 725 instruments, 8 ensembles, 82 families, 249 staff types |
| `LIBRARIES.md` | **Every bundled library, one row per item**: manuscript papers, score starter templates, house styles, arrange styles, ideas, Worksheet Creator, textures, syllabification dictionaries. Also the file formats found | see below |
| `manuscript-papers.json` | Manuscript papers with folder, en and ru names | 76 |
| `score-starter-templates.json` | QuickStart score starters: genre, style, instruments, key, tempo, time signature, file | 41 (43 files) |
| `house-styles.json` | House styles: type, music font, text font, what differs; ru renames | 22 |
| `arrange-styles.json` | Arrange styles, fully decoded: en/ru names, descriptions, sections, instruments, doubling children, voice and stream limits | 149 in 17 categories |
| `worksheets.json` | Worksheet Creator index as a tree, plus templates | 1,726 worksheets, 295 categories, 27 templates |
| `misc-libraries.json` | Textures (66), syllabification dictionaries (8), Ideas (226 encrypted databases; genres and tags from the manual) | — |

## Exact vs inferred
- **Exact** (parsed from the files): chord types and diagrams; arrange styles; worksheet index; score starters; all names; syllabification headers; instruments (raw values).
- **Inferred**:
  - meaning of the chord-diagram FretState/StringState/Symbol codes;
  - en↔ru pairing of manuscript-paper names (by meaning);
  - what each manuscript paper contains (from its name);
  - fonts of the house styles Handwritten, Moderna and Podium;
  - instrument pitch encodings (see INSTRUMENTS.md).
- Manual citations ("Reference p.N") use the PDF page marker. The printed page number is N − 56.

## Not recoverable statically
`.sib` (manuscript papers, templates, worksheets), `.lib` (house styles) and `.ideas` files start with `0x0F "SIBELIUS"` and an offset table, followed by a high-entropy body (≈ 8 bits/byte) with no zlib stream. The body is probably compressed and then encrypted; see `../data-model/DATA_MODEL.md`. As a result:
- manuscript-paper instrument lists are unknown;
- house-style values are unknown beyond the factory default (`../engraving/`);
- idea names are unknown.

Music Color Presets are covered by another part of this research.
