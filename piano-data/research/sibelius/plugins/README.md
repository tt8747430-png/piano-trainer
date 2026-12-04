# Sibelius 26.8 - plug-ins

This folder covers the plug-ins that ship with Avid Sibelius 26.8.0.12116 (macOS app bundle) and the ManuScript plug-in language. It is meant as a blueprint for Piano Trainer features.

## Files

| File | Content |
|---|---|
| [PLUGINS.md](PLUGINS.md) | How plug-ins are organised (folders, ribbon tabs, menus). Counts per category. One table per category covering all 141 bundled plug-ins: English and Russian menu name, file, what it does, Reference page, dialog, version guard. An overview of the ManuScript language: structure, syntax, object model, global functions, dialogs, debugging, persistence and limits. Takeaways for Piano Trainer. |
| [plugins.json](plugins.json) | The same plug-in data in machine-readable form. It has `countsByCategory` plus one record per plug-in with these fields: `category`, `categoryRu`, `ribbonTab`, `file`, `menuName`, `menuNameRu`, `registeredInMenu`, `sizeBytes`, `lines`, `description`, `descriptionKey`, `author`, `minProgramVersion`, `hasDialog`, `dialogCount`, `usesProgressDialog`, `methodCount`, `manualSummary`, `referencePage`, `referencePagePrinted`, `referenceMatch`. `fieldNotes` explains each field. |

## Sources

- **English plug-ins:** `/Applications/Sibelius.app/Contents/Resources/en.lproj/Plugins/<category>/*.plg`, 141 files in 13 categories. The files are ManuScript text in UTF-16 BE. A Node script converted them to UTF-8 in a temp folder and read only metadata:
  - the menu-name string
  - the first sentence of the help or intro string
  - `_Author`
  - version-guard constants
  - dialog names
  - file size and method count
- **Russian names:** `.../ru.lproj/Plugins` gives the Russian category folders and menu names. They are matched to the English ones by identical file name. 137 of 141 matched; the 4 helper libraries have no menu name.
- **Other languages:** de, es, fr, it, ja, pt, ru and zh also ship plug-in folders, with 141 files each.
- **Sibelius Reference Guide** (text extraction), cited as "Reference p.N". N is the PDF page marker; the printed page is N - 56.
  - Pages were found through the manual's index entries ("X plug-in N"), its table of contents, or a heading search.
  - The plug-ins those searches missed were checked by hand.
- **ManuScript Language Guide** (218 pages), cited as "ManuScript p.N". N is the PDF page marker; the printed page is N - 12.

## Exact vs inferred

- **Exact** (read directly from the files or the manual):
  - file names, categories, sizes and line counts
  - menu names in English and Russian
  - plug-in help strings and authors
  - `minProgramVersion` constants
  - whether a plug-in has a dialog
  - the mapping from category to ribbon tab (Reference p.177-178)
  - Reference page numbers for 130 plug-ins
  - all ManuScript facts, each with a page number
- **Paraphrased:** `manualSummary` (the "What it does" column) is my own one-line summary of the manual text, not a quote.
- **Inferred:**
  - 7 plug-ins are not described in the manual. Their summaries come from the menu name and help string and are marked "(Not in manual ...)". They are:
    - Convert Folder of Scores to MusicXML
    - Export Folder of Scores As PDF
    - Convert Folder of Scores to Web Pages
    - Groovy Music Markup
    - Merge Bars
    - Repitch
    - Rerhythm
  - Repitch and Rerhythm are hidden because their menu registration is commented out. The idea that they power the Transformations gallery is a guess.
  - 4 files are helper libraries with no menu item: utils, tupletsplit, SelectionLib and StreamLib.
  - The takeaway priorities are my own judgement.
- **Null descriptions:** `description` is null for 88 of 141 plug-ins. Either the plug-in has no usable help string, or the string is a placeholder or a developer note.
- **Reference pages:** most come from the manual's index or table of contents. A few are marked in `referenceMatch` as a text mention, a related built-in feature (Split Bar) or a fuzzy title match (Convert Folder of Scores to Earlier Sibelius Version).

## Licensing

The `.plg` files are copyrighted code by Avid and the authors they credit. This folder contains **no plug-in source code** and no copies of `.plg` files. It holds only:

- names and file names
- sizes
- the first sentence of each help string
- version numbers
- my own descriptions

The manual is paraphrased. The only quoted text is short UI labels.
