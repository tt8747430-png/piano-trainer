# Sibelius 26.8 — text and chord symbols

How Sibelius handles text and chord symbols: how each kind is created, where the caret lands, what keys do while typing, how text is moved, dragged and sized, and how chord symbols are typed, parsed, engraved and transposed.

**Sources and tags**
- **exact (Ref p.N):** stated in the *Sibelius Reference Guide 2026.8*. N is the PDF page marker in `scratchpad/sibelius/text/Sibelius Reference.txt`. The printed page number is N − 56: printed p.442 is marker p.498.
- **exact (bin):** a UI string read from `/Applications/Sibelius.app/Contents/MacOS/Sibelius` with `strings`.
- **inferred:** my reading of the above. The reason is given each time.
- **not documented:** the manual says nothing about it.

Shortcuts are given for Mac: Cmd = ⌘, Option = ⌥, Control = ⌃. On Windows, Cmd becomes Ctrl and Option becomes Alt. The full shortcut table is at Ref p.828–830.

Related files:
- `SELECTION.md` covers selection colours and Select More/filters.
- `EDITING_BY_OBJECT.md` covers per-object move/hide/reset.
- `../library-data/chord-types.json` holds the 767 chord types, the suffix vocabulary and the text-input names parsed from `ChordTypeLibrary.xml`.
- `../library-data/chord-diagrams.json` holds the 2140 default chord diagrams.

---

## 1. The three types of text (exact, Ref p.505)

| Type | What it applies to | Appears in parts | Can be converted to |
|---|---|---|---|
| **Staff text** | One staff; directions for one instrument | Only in that staff's part | Other staff styles only. Lyrics ↔ non-lyrics is not allowed (Ref p.500) |
| **System text** | All staves, though drawn above only one or a few. Selected in purple (`SELECTION.md` §2) | All parts | Other system styles only (Ref p.500) |
| **Blank page text** | Only a blank page (front matter) | not documented | It cannot be created on pages with music, and staff or system text cannot be pasted onto a blank page (Ref p.709) |

- The Text > Format **Paragraph** menu lists only compatible styles, so an incompatible change cannot be picked (exact Ref p.500).
- The Edit Text Style dialog caption says **Staff Text Style**, **System Text Style**, **Blank Page Text Style** or **Character Style** (exact Ref p.524).
- A style's type cannot be changed. A new style inherits the type of the style it is based on (exact Ref p.524).
- **Character styles** are applied to part of a text object from the Text > Format **Character** menu. The most important is **Music text**, used for dynamics glyphs and the notes in metronome marks (exact Ref p.505, p.523).

## 2. Creating text — every route

### 2.1 Generic rules

| Rule | Detail | Source |
|---|---|---|
| Something is selected (note, rest or other object) | The text is created at that point; the caret appears at once | exact Ref p.498 |
| Nothing is selected | The mouse pointer changes colour ("contains" the object; turns blue, Ref p.519). Click in the score to place the text | exact Ref p.498, p.519 |
| Mouse-created text position | Uses **Create at default horizontal position** / **Create at default vertical position** (Default Positions dialog, Creating With Mouse). When on, the text snaps to the style default and not to the click point | exact Ref p.519, p.754 |
| Which styles snap by default | Chord symbols, figured bass, fingering and lyrics snap both ways. System text such as Title, Composer, Copyright and Footnote snaps vertically. Tempo and Metronome mark are recommended with both off | exact Ref p.754 |
| Keyboard-created text position | **Horizontal position relative to note** and **Vertical position relative to staff** (score and parts values), measured from Above top of staff / Below bottom of staff / Above middle of staff / Below middle of staff | exact Ref p.753–754; labels exact (bin) |
| Vocal staves | **Different default position on vocal staves**. It is on by default for Expression text and hairpins: above on vocal staves, below on instrumental staves | exact Ref p.754 |
| Text frame by drag | Press Esc (nothing selected), choose the style, then **click and drag** a rectangle. The caret appears inside the fixed-size frame. Type something at once, or the frame disappears on click-away/Esc | exact Ref p.519 |
| Copy the caret | Double-click existing text so the caret shows, then Option-click elsewhere. This starts new text in the same style | exact Ref p.498 |
| Copy text | Option-click copies the selected text to the click point; **Option+Shift-click** puts the copy at the style's default vertical position | exact Ref p.498, p.735 |
| Multicopy | Cmd+C, select several staves, Cmd+V pastes onto each staff | exact Ref p.507 |
| Paste from another program | Create a caret (for example Cmd+T), then Cmd+V | exact Ref p.500 |
| Several staves at once | Select a passage across staves, then choose the style from Text > Styles, or press **Cmd+Control+E** (Expression) / **Cmd+Control+T** (Technique). A caret appears under (Expression) or over (Technique) the first note of each staff. The text is added to each staff's first selected note. **System text and lyrics cannot** be entered this way | exact Ref p.504 |
| Edit several at once | Select text objects of one style, press Return, Enter or F2, and type. The edit applies to all of them | exact Ref p.504 |

### 2.2 Shortcuts and gallery routes per style

| Style | Staff/system | Mac shortcut | Gallery route | Where the caret lands | Source |
|---|---|---|---|---|---|
| Expression | staff | **Cmd+E** | Text > Styles > Style > Common | Below the staff. Above on vocal staves with lyrics. Voice 1 of two voices goes above, voice 2 below. Its left edge sits just left of the note | exact Ref p.498, p.507 |
| Technique | staff | **Cmd+T** | Common | Above the staff (voice 2: below) | exact Ref p.498, p.507 |
| Lyrics line 1 | staff (lyrics) | **Cmd+L** (upper part of Text > Lyrics > Lyrics button) | Text > Lyrics > Lyrics | Under the selected note | exact Ref p.498, p.529 |
| Lyrics line 2 | staff (lyrics) | **Cmd+Option+L** | Text > Lyrics > Lyrics gallery | Under line 1 | exact Ref p.498, p.530 |
| Lyrics line 3 / 4 / 5 | staff (lyrics) | none | Text > Lyrics > Lyrics gallery | Under the previous verse (inferred from line 2's behaviour) | exact Ref p.530 |
| Lyrics (chorus) | staff (lyrics) | none | Text > Lyrics > Lyrics > Lyrics (chorus). It is italic by default | Line 1 position (inferred) | exact Ref p.530 |
| Lyrics above staff | staff (lyrics) | none | Text > Lyrics > Lyrics > Lyrics above staff (for voice 1 when the staff has two voices) | Above the staff | exact Ref p.535 |
| Block lyrics | staff (inferred, as a lyrics style; the manual does not say) | none | Text > Lyrics > Lyrics > Block lyrics. Fixed-width frame by default | Where clicked. Press Return at each line end | exact Ref p.518, p.539 |
| Tempo | system | **Cmd+Option+T** | Common | Above the top staff, plus duplicates lower down | exact Ref p.498, p.508 |
| Metronome mark | system | none | Common | Above the selection, or click when nothing is selected | exact Ref p.508 |
| Metric modulation | system (inferred: grouped with Tempo marks, Ref p.718) | none | Common. Uses the Opus Metronome font | Above the staff | exact Ref p.509 |
| Repeat (D.C./D.S./To Coda) | system, right-aligned | none | not documented which category | End of bar (right-aligned) | exact Ref p.509 |
| Title / Subtitle / Composer / Lyricist / Dedication | system | none | Common or Catalog information | Page-aligned left/centre/right. They can only be dragged up and down | exact Ref p.506, p.509 |
| Copyright | system | none | Catalog information. Create it on bar 1 | Bottom centre of the page. It stays on page 1 because it is attached to bar 1 | exact Ref p.511 |
| Header / Header (after first page) | system | none | Headers and footers | Top of the page. It repeats on that page and all later pages, not earlier ones | exact Ref p.511 |
| Footer (outside edge) / Footer (inside edge) | system | none | Headers and footers | Bottom of the page, outside or inside edge | exact Ref p.511 |
| Footnote | staff (inferred: "only in the part of the staff in question") | none | Headers and footers | **The foot of the page**, even though the selected note is elsewhere | exact Ref p.511 |
| Plain text | staff (table, Ref p.506; inferred from the reconstructed table layout) | none | Common | At the selection | exact Ref p.510 |
| Boxed text | staff (inferred, as above) | none | Common | At the selection | exact Ref p.510 |
| Small text | staff (inferred, as above) | none | not documented | not documented | exact Ref p.506 |
| Fingering | staff | none | Techniques | Centred on the note. Return stacks the next number; Space goes to the next note | exact Ref p.510 |
| Guitar fingering (p i m a) | staff | none | Techniques | At the note. Space goes to the next note | exact Ref p.510 |
| Percussion stickings | staff (inferred) | none | Techniques | Above percussion staves. Space goes to the next note | exact Ref p.510 |
| Drum set legend | staff (small) | none | Techniques | not documented | exact Ref p.510 |
| Figured bass | staff | none | Harmony | Below the bass note (inferred from the Magnetic Layout ordering, Ref p.717) | exact Ref p.512 |
| Roman numerals | staff | none | Harmony | Below the staff (inferred, as above) | exact Ref p.512 |
| Function symbols | staff (inferred) | none | Harmony | Below the staff (inferred) | exact Ref p.513 |
| Nashville chord numbers | staff | none | not documented | not documented | exact Ref p.506 |
| Musical structure | system (inferred from the reconstructed table layout, Ref p.506) | none | General | not documented | exact Ref p.506, p.510 |
| Rit./Accel. (text) | system | none | Tempo | Prefer rit./accel. **lines**, which play back | exact Ref p.506, p.508 |
| Title / Subtitle / Composer / Dedication / Plain text **(on blank page)** | blank page | none | Title and blank pages. These are the only styles allowed on title or blank pages | On the blank page, where clicked | exact Ref p.506, p.511 |
| Worksheet… (4 styles) | not documented | none | used by Worksheet Creator | not documented | exact Ref p.511 |
| Rehearsal mark (real) | system | **Cmd+R** (Consecutive) | Text > Rehearsal Marks | Above the barline at the start of the **next** bar when a note is selected; otherwise click above a barline | exact Ref p.566–568 |
| Rehearsal mark (special, any text) | system | none | Text > Styles > Style, *Special…* categories | Same look and duplication as a real mark, but not in the sequence | exact Ref p.501–502 |
| Time signature / Tuplet / Page number / Tab letters (special) | special | none | *Special…* categories | not documented | exact Ref p.502 |
| Instrument name at top left | system | none | Instrument names (special). Type `\$PartName\` then Esc | Top left of page 1 | exact Ref p.517 |
| Instrument / staff names | special | none | Double-click the name, or just left of a staff | In the name. Return gives a new line | exact Ref p.514–516 |
| Chord symbol | staff | **Cmd+K** | Text > Chord Symbols > Chord Symbol | Above the staff (§13) | exact Ref p.540 |
| Legacy chord symbol | staff | none (assignable) | Chord symbols (special) > Chord symbol | Above the staff | exact Ref p.550 |
| Bar number change | system object | none | Text > Numbering > Bar Number Change | At the selected bar | exact Ref p.573 |
| Page number change | page object | none | Text > Numbering > Page Number Change | Page of the selection. It also adds a page break | exact Ref p.575–576 |

### 2.3 Text > Styles > Style gallery categories (exact, Ref p.507–511)

| Category | Contents named in the manual |
|---|---|
| Common | A preset of the most used styles. The gallery has a category filter in its grey bar |
| Techniques | Drum set legend, Expression, Fingering, Guitar fingering (p i m a), Percussion stickings, Technique |
| Tempo | Tempo, Metronome mark, Metric modulation, Rit./Accel. (the manual says "discussed separately above") |
| Harmony | Figured bass, Roman numerals, Function symbols |
| General | Mixed staff and system styles, for structure text and worksheets |
| Catalog information | Title, composer, lyricist, arranger, copyright and similar |
| Title and blank pages | The (on blank page) styles |
| Headers and footers | Header, Header (after first page), Footer (outside edge), Footer (inside edge), Footnote, and the four Worksheet… styles |
| Instrument names (special) | Instrument name at top left (Ref p.517) |
| Chord symbols (special) | Chord symbol (legacy) (Ref p.550) |
| Special… categories | Rehearsal marks, Time signatures, Page numbers, Tab letters/numbers, Tuplets (Ref p.502) |

The full list of categories in the gallery is not enumerated in the manual.

## 3. Typing behaviour (edit mode)

### 3.1 Edit-mode keys (exact, Ref p.499, p.829–830)

| Action | Mac | Source |
|---|---|---|
| Start editing | Return (main keyboard) / F2 / double-click | exact Ref p.499, p.829 |
| Stop editing | **Esc** | exact Ref p.499 |
| Move by character | Left/Right Arrow | exact Ref p.829 |
| Move by word | Option+Left/Right Arrow | exact Ref p.829; inferred from the column layout of the extracted table |
| Move to start/end of line | none on Mac (Windows Home/End) | exact Ref p.829; inferred from the column layout |
| Move to start/end of text | Cmd+Left/Right Arrow | exact Ref p.829; inferred from the column layout |
| Select word | Double-click | exact Ref p.829 |
| Select next/previous character | Shift+Left/Right Arrow | exact Ref p.829 |
| Select to end/beginning of word | Option+Shift+Left/Right Arrow | exact Ref p.829 |
| Select to end/beginning of text | Cmd+Shift+Left/Right Arrow | exact Ref p.829 |
| Select all text in the object | Cmd+A | exact Ref p.499 |
| Delete previous character | Backspace (no separate forward delete is listed for Mac) | exact Ref p.829 |
| Delete previous/next word | Option+Backspace / Option+Delete | exact Ref p.829 |
| Replace selected text | Type | exact Ref p.829 |
| New paragraph (applies Gap after paragraph) | Return / Enter | exact Ref p.518, p.520, p.829 |
| New line (no paragraph gap) | Shift+Return | exact Ref p.518, p.520 |
| Bold / Italic / Underline toggle | Cmd+B / Cmd+I / Cmd+U. Affects the selected chunk or the text about to be typed | exact Ref p.499 |
| Reset to the style's default font | **Control+Option+Space** (p.829) — p.499 prints Cmd+Option+Space, see §17 | exact Ref p.499, p.829 |
| Word menu | **Control-click** (Windows: right-click or Shift+F10) | exact Ref p.498, p.829 |
| Font / style / size / alignment | Text > Format group: **Paragraph** (text style), **Character** (character style), **Font**, **Style**, **Size**, and alignment buttons | exact Ref p.499 |

### 3.2 Advancing keys (styles that jump note to note)

| Key | Effect | Applies to | Source |
|---|---|---|---|
| Space | To the next note, or the next beat, whichever comes first, per Default Positions **Lyric-style input** | Lyrics, chord symbols, figured bass, fingering, Roman numerals, function symbols, guitar fingering, stickings | exact Ref p.510, p.512–513, p.755, p.829 |
| - (hyphen) | To the next note and draws a lyric hyphen | Lyrics | exact Ref p.529, p.829 |
| _ (underscore) | Elision character on the same note | Lyrics | exact Ref p.536, p.829 |
| Option+Space / Option+- | Non-breaking space / hyphen; the caret stays on the note | Lyrics, chord symbols | exact Ref p.536, p.829 |
| Return | Fingering: next number in the stack. Figured bass: new line in the column. Plain styles: new paragraph | Fingering, figured bass | exact Ref p.510, p.512 |
| Tab / Shift+Tab | Next bar / previous bar start | Chord symbols | exact Ref p.540 |
| Backspace (at an empty caret) | Back to the previous chord symbol | Chord symbols | exact Ref p.540, p.542 |
| Default Positions **Space moves to next note** / **Hyphen moves to next note** / **Space moves to next beat** | Per-style switches. With both Space options on, the caret goes to whichever comes sooner | all text styles | exact Ref p.755; labels exact (bin) |

### 3.3 Dynamics and special characters

| Item | Mac | Source |
|---|---|---|
| Dynamic letters f / m / n / p / r / s | Hold Cmd and type the letters (for example Cmd+M then Cmd+F = **mf**). They use the Music text character style (Opus Text) | exact Ref p.507, p.829 |
| Dynamic z | **Cmd+Option+Shift+Z** (p.507) vs **Cmd+Shift+Z** (p.830) — see §17 | exact Ref p.507, p.830 |
| cresc. / dim. (Expression) | Cmd+Shift+C / Cmd+Shift+D. They do **not** play back | exact Ref p.507, p.830 |
| Note and accidental glyphs y / x / e / q / h / w / f / # / b | Cmd+1/2/3… **on the keypad** (also for metronome marks). Which key gives which glyph is not documented | exact Ref p.508, p.830 |
| © | Cmd+Shift+C (same keys as cresc., see §17) | exact Ref p.830 |
| \| (Lyricist / Title / Copyright) | Cmd+Shift+P | exact Ref p.830 |
| $ (Tempo) | Cmd+Shift+4 | exact Ref p.830 |
| Ø (Tempo) | Cmd+0 | exact Ref p.830 |
| < / > in metric modulations | Cmd+[ / Cmd+] | exact Ref p.830 |
| Harp pedal diagrams (Technique) | Cmd+Option+7/8/9/+ on the keypad | exact Ref p.830 |
| à è ì ò ù | Option+` then the letter | exact Ref p.830 |
| á é í ó ú | Option+E then the letter | exact Ref p.830 |
| ä ë ï ö ü | Option+U then the letter | exact Ref p.830 |
| â ê î ô û | Option+I then the letter | exact Ref p.830 |
| ç / Ç | Option+C / Option+Shift+C (the table prints "Option+C / U") | exact Ref p.830 |
| " " | Option+] / Option+Shift+] | exact Ref p.830 |
| ' ' | Option+[ / Option+Shift+[ | exact Ref p.830 |
| … | Option+; | exact Ref p.830 |
| Other characters | Keyboard Viewer or Character Viewer (Insert / Insert with Font, or drag in) | exact Ref p.504, p.830 |
| Non-Roman scripts | OS input methods. Preference **Automatically switch font to match chosen input source** (Font Equivalents page, off by default) | exact Ref p.503–504 |
| Hidden text | Any text after **~** is hidden and does not print (used for MIDI messages) | exact Ref p.501 |
| Music-font characters in word menus | Taken from the Music text font. Figured bass uses Opus Figured Bass | exact Ref p.503 |

### 3.4 Word menus

| Item | Detail | Source |
|---|---|---|
| Open | Control-click while creating or editing text. Each style has its own menu (Expression gives dynamics, Tempo gives metronome-mark parts, Metric modulation gives modulations and swing marks) | exact Ref p.498, p.509 |
| Edit | File > Preferences (Cmd+,) > **Word Menus** page | exact Ref p.502 |
| New menu | Type a name in **Menu name**, click **New** under the menu list | exact Ref p.502 |
| Rename menu | Edit **Menu name**, then **Apply** | exact Ref p.502 |
| New word | **New** under the Words list, type in **Text**, **Apply** | exact Ref p.503 |
| Change word | Select it, edit **Text**, **Apply** | exact Ref p.503 |
| Reorder | **Move Up** / **Move Down** | exact Ref p.503 |
| Shortcut | Click in **Shortcut**, press the keys. Avoid OS combinations such as Cmd+Option+M | exact Ref p.503 |
| Music font | **Use music text font** for words like mf | exact Ref p.503 |
| Delete word / delete menu | **Delete** under the word list / under the menu list | exact Ref p.503 |
| Display size | **Menu font size** | exact Ref p.503 |
| Assign to a style | Edit Text Style > General > **Word menu** | exact Ref p.503, p.525 |
| Wildcards | The System text word menu lists all wildcards | exact Ref p.590 |

### 3.5 Figured bass keys (exact, Ref p.512)

| Want | Type |
|---|---|
| Plain number | The number |
| Number followed by ♮ (for example 2♮) | Lower-case letter in the row **W…O** under that number (W = 2♮) |
| ♮ before the number | Shift + that letter |
| Number followed by ♯ | Letter in the row **S…K** (S = 2♯). Shift puts the ♯ first |
| Number followed by ♭ | Letter in the row **X…M** (X = 2♭). Shift puts the ♭ first |
| Slashed number | Cmd + the number on the main keyboard. Exception: slashed 7 = **Shift+7** |
| New line in the column | Return |
| Next note or beat | Space |
| Other characters | Word menu |

### 3.6 Roman numerals keys (exact, Ref p.513)

| Want | Type |
|---|---|
| Letters | Type them (for example V) |
| Accidental on the superscript | X (♯), Y (♭), Z (♮) |
| Accidental on the subscript | Shift+X / Shift+Y / Shift+Z |
| Advance past the accidentals | "Shift-" followed by a character lost in extraction (probably **Shift+.**; inferred) |
| Superscript number | The digit |
| Subscript number | Shift + the digit |
| Slashed superscript number | Letters **M…U** (M = 1, N = 2, …). Shift gives a slashed subscript |
| Next note or beat | Space |

### 3.7 Function symbols keys (exact, Ref p.513–514)

| Want | Type |
|---|---|
| Next note or beat | Space |
| Square brackets / parentheses | U and I / Shift+U and Shift+I |
| Subscript number below the main symbol | Type it **first**: Option+1…9, then the main symbol |
| Main symbols | d D t T s S g G (on the expected keys) |
| Special characters | "a" and "A" (baseline and superscript), Shift+F, Option+F, Option+D. The glyphs are pictures in the PDF and cannot be read in the text extraction |
| Two rows of numbers | Upper (super-superscript) first, then lower. Numbers come before < or > |
| Superscript 1–9 / v / < > | 1–9, v, comma and period |
| Super-superscript 1–9 / v / < > | Shift+1…9, V, < and > |

## 4. Wildcards (exact, Ref p.586–591)

The syntax is `\$Name\`. The editor shows the code while you edit; the value appears once you stop editing.

| Wildcard | Value |
|---|---|
| `\$Title\` | File > Info (Backstage) **Title** |
| `\$Subtitle\` | Info **Subtitle** |
| `\$Composer\` | Info **Composer** |
| `\$Arranger\` | Info **Arranger** |
| `\$Artist\` | Info **Artist** |
| `\$Copyright\` | Info **Copyright** |
| `\$PartName\` | Info **Part name**. Score: "Full Score". Part: instrument list, Return-separated. Used top left of page 1 |
| `\$InstrumentChanges\` | Score: initial instrument of each staff plus all changes. Part: instruments in the part. Return-separated |
| `\$HeaderPartName\` | Like `\$PartName\` but comma-separated. Used in the running header on page 2 onwards |
| `\$HeaderInstrumentChanges\` | Like `\$InstrumentChanges\`, comma-separated |
| `\$Lyricist\` | Info **Lyricist** |
| `\$Copyist\` | Info **Copyist** |
| `\$Publisher\` | Info **Publisher** |
| `\$Dedication\` | Info **Dedication** |
| `\$OpusNumber\` | Info **Opus number** |
| `\$ComposerDates\` | Info **Composer dates** |
| `\$YearOfComposition\` | Info **Year of composition** |
| `\$MoreInfo\` | Info **More info** |
| `\$DateShort\` | Current short date in OS regional format |
| `\$DateLong\` | Current long date in OS regional format |
| `\$Time\` | Current time hh:mm:ss (24 h) |
| `\$User\` | Logged-in user name |
| `\$FilePath\` | Path and file name (only after a save) |
| `\$FileName\` | File name without the path (only after a save) |
| `\$FileDate\` | Last save date and time in locale format |
| `\$PageNum\` | Current page number |
| `\$NumPages\` | Estimated page count. It is correct when printing or exporting PDF |
| `\$concertpitch\` | "Concert Pitch" or "Transposing Score" depending on view. Override with `\$concertpitch=A;B\` (semicolon) or in Backstage fields |

| Rule | Source |
|---|---|
| The 16 Info wildcards can differ between the score and each part | exact Ref p.587 |
| Case-insensitive. The wildcard's own case does not change the output | exact Ref p.590 |
| No spaces allowed (`\$Composer Dates\` fails) | exact Ref p.590 |
| An empty value can make the text object disappear when you stop editing | exact Ref p.590 |
| Do not type wildcards into dialogs (for example Info). One wildcard cannot define another | exact Ref p.590 |
| Format a wildcard like text: select the code with Shift+Arrow, then Cmd+B/I, font or size | exact Ref p.589 |
| **Define in the score:** `\$Title=Bright Sunny Day\` in System text sets the value score-wide and writes it back to Backstage. Not in tempo or metronome marks | exact Ref p.590 |
| Editing text that contains substituted Backstage text gives a prompt to go to the Info page | exact (bin): "The text you are about to edit contains some substituted text from the Info page of the Backstage…" |

Formatting codes allowed inside File > Info fields (exact, Ref p.590–591):

| Code | Effect |
|---|---|
| `\B\` / `\b\` | Bold on / off |
| `\I\` / `\i\` | Italic on / off |
| `\U\` / `\u\` | Underline on / off |
| `\n\` | New line |
| `\f\` | Back to the style's default font |
| `\fFontName\` | Switch font (for example `\fArial\`) |
| `\sN\` | Font height N × 1/32 space (`\s64\` = 2 spaces) |
| `^` | Next character uses the Music text character style |

## 5. Selecting, editing, hiding and copying text

| Operation | How | Source |
|---|---|---|
| Edit | Double-click, or select and press Return (main keyboard) | exact Ref p.499 |
| Select all text of one style along a staff | Select one, then Home > Select > More (**Cmd+Shift+A**) | exact Ref p.500 |
| Select by style | Home > Select > Advanced (Cmd+Option+Shift+F) > Text, then pick the style. Tempo and Metronome mark only combine if they share an object | exact Ref p.509, p.531 |
| Dynamics filter | Home > Select > Filters > Dynamics (**Option+Shift+D**) | exact Ref p.507 |
| Lyrics filter | Home > Select > Filters > Lyrics | exact Ref p.532 |
| Change style | Text > Format > **Paragraph** menu (compatible styles only) | exact Ref p.500 |
| Hide or show | Home > Edit > Hide or Show (**Cmd+Shift+H**). Show in Parts from the same menu | exact Ref p.501, p.517 |
| Delete one duplicate of system text | Select a lower copy, press Delete. Delete the top copy to remove all. Reset Design restores them | exact Ref p.508 |
| Copy to another program | Cmd+C. Several objects paste space-separated; lyrics with hyphens; fonts are lost | exact Ref p.500 |
| Multiple bits over notes | Use separate text objects, not spaces. For a word split across bars, use a dashed line (L) instead of typed hyphens | exact Ref p.501 |
| Text left of a system | Allowed. Add a system break at the end of the previous system | exact Ref p.501 |
| Text between staves | Attachment is guessed from the style's default vertical position (lyrics go to the upper staff). Check the attachment | exact Ref p.501 |

## 6. Moving and dragging text

| Gesture | Effect | Source |
|---|---|---|
| Drag | Moves the text. The attachment point is re-chosen if dragged far enough | exact Ref p.204, p.736 |
| Shift-drag | Constrains to the first direction moved | exact Ref p.204 |
| Option-drag | Moves **without moving the attachment point** | exact Ref p.204 |
| Cmd-drag | Turns off Magnetic Layout for the drag. The text pops back to the avoided position on release | exact Ref p.204 |
| Arrow keys | Nudge by Default Positions **Arrows move** | exact Ref p.754; label exact (bin) "&Arrows move" |
| Cmd+Arrow keys | Nudge by **Ctrl+arrows move** (Command-arrows move) | exact Ref p.754; label exact (bin) "&Ctrl+arrows move" |
| Step sizes | Set in Default Positions > Moving Object, separately for text styles and lines, **not per style**. These are global preferences, not saved in the score. **Default values not documented** | exact Ref p.754 |
| Mouse drag threshold | Distance before a drag starts. Default not documented | exact Ref p.754 |
| Title / Composer / Lyricist (page-aligned) | **Vertical drag only.** **Snap to margin** blocks horizontal drag away from the margin | exact Ref p.509, p.526 |
| Rehearsal marks | Snap horizontally to barlines. Use the Inspector General panel **X** for small offsets | exact Ref p.568 |
| Bar numbers | Drag or arrows (Cmd for bigger steps). Dragging one also moves its copies on other staves | exact Ref p.572 |
| Bar number change | Can move up to 3 spaces from its barline; further snaps to the nearest bar | exact Ref p.574 |
| Lyrics syllable | Select it (dark blue, not caret) and press **Space / Shift+Space** to move it one note right or left. Same for the right end of a lyric line or hyphens | exact Ref p.529, p.833 |
| Lyric hyphen | Click the rightmost hyphen and drag left or right | exact Ref p.538 |
| Lyrics line | Cmd+Shift+A, then Up/Down Arrow (Cmd+Up/Down for big steps) | exact Ref p.538 |
| Text frame size | Drag a handle; or Option+Arrow to pick a handle, then Arrow (Cmd+Arrow larger) | exact Ref p.519 |
| Align row / column | Appearance > Align > Row (**Cmd+Shift+R**) / Column (**Cmd+Shift+C**). The line goes to the average position. Works on system text, but not system with staff text, and not between styles with different default vertical positions | exact Ref p.500, p.736 |
| Reset Position | Appearance > Design and Position > Reset Position (**Cmd+Shift+P**). Re-aligns text with notes and rows of lyrics and chord symbols. It also turns a fixed frame back to auto width | exact Ref p.501, p.520, p.735 |
| Reset to Score Position | In a part, takes the score position | exact Ref p.735 |
| Attachment display | Dashed grey arrow to the staff and rhythmic position. View > Invisibles > Attachment Lines. Red tint in parts when moved far | exact Ref p.736 |
| Existing text after a Default Positions change | System text: retroactive. Staff text: new objects only. Use filters plus Reset Position | exact Ref p.755 |
| Edit Text Style page alignment vs Default Positions | Page alignment wins | exact Ref p.755 |

### 6.1 Magnetic Layout for text (exact, Ref p.717–722)

| Category | Grouped along the system | Grouped vertically (same rhythmic position) |
|---|---|---|
| Lyrics | yes (no maximum gap: the whole system) | no |
| Dynamics (Expression text and hairpins) | nearby ones only | adjacent staves (Grouped dynamics (vertical), max gap 16 spaces) |
| Chord symbols | yes | no |
| Rehearsal marks | yes | yes |
| Tempo marks (Tempo, Metronome mark, Metric modulation, rit./accel. lines) | yes | yes |
| Bar numbers | yes | no |
| Figured bass | yes | no |
| Roman numerals | yes | no |
| Function symbols | yes | no |

| Rule | Source |
|---|---|
| Stacking order out from the staff: notes → lyrics, dynamics, techniques → chord symbols → tempo, endings, rehearsal marks. Below: figured bass and Roman numerals, then pedal lines | exact Ref p.717 |
| A light-blue dashed line shows a selected object's group. Toggle with View > Magnetic Layout > Groups | exact Ref p.718–719 |
| Per object: Layout > Magnetic Layout > Object = Default / On / Off (also in the Control-click menu) | exact Ref p.719 |
| Freeze Positions makes the Magnetic Layout position real and turns it off for that object | exact Ref p.720 |
| Magnetic Layout Options per type: **Pri.**, **Object Type**, **Order** (0–31), **Mag.**, **Avoid collisions by moving (spaces)** Up/Down/Left/Right, **Minimum distance around object (spaces)**, **Group similar objects in primary group** / **secondary group**, **Grouped objects must be within n spaces horizontally / vertically**, **With a maximum gap between objects of n spaces**, **Split group under duress**, **Restore Defaults** | exact Ref p.721–722 |
| Expression text is in two groups: Grouped dynamics (horizontal) and (vertical) | exact Ref p.722 |
| Per-type default numbers (other than the 16-space gap) are not documented | — |

## 7. Text size

| Mechanism | Detail | Source |
|---|---|---|
| Units | Points: 1 pt = 1/72 inch ≈ 0.35 mm. Measured from the top of the highest letter to the bottom of the lowest (about 1.5 × cap height) | exact Ref p.518, p.524 |
| Relative size | Edit Text Style **Size**, left number **(rel. to 7mm staff)**: the size at a 0.28 in / 7 mm staff | exact Ref p.524; label exact (bin) |
| Absolute size | Right number **(absolute)**: the real size at the current staff size. Editing one updates the other | exact Ref p.524; label exact (bin) |
| Staff size | All text scales with the staff size (Layout > Document Setup > Staff Size) unless Keep absolute is on | exact Ref p.524, p.705 |
| **Keep absolute** | The style keeps the same size regardless of staff size (for example titles in parts, rehearsal marks over small staves) | exact Ref p.524 |
| Score vs parts | Separate **Score:** and **Parts:** sizes (Rehearsal marks use "Parts size" to shrink in parts) | exact Ref p.524, p.568; labels exact (bin) |
| One object or part of one | Text > Format **Size** (also Font, Style) | exact Ref p.499, p.518 |
| Per-character size | Select the characters, then Size, or Inspector Text **Text scale X/Y**, or **Superscript/Subscript** (which shrinks) | exact Ref p.521–522 |
| In lyrics while typing | An Inspector change applies to all later syllables until switched off or typing stops | exact Ref p.538 |
| Info fields | `\sN\` = N/32 space | exact Ref p.591 |
| Back to the style | Reset Design (**Cmd+Shift+D**) resets font, size and formatting. Cmd+Option+Space resets the font while typing | exact Ref p.501, p.499 |
| Recommended | Change the style, not single objects. Change Plain text to change every inheriting font. Text > Format dialog launcher opens **Edit All Fonts** for older non-hierarchical scores | exact Ref p.499 |
| Default text font | Plantin (Opus house styles). Reprise or Inkpen2 handwritten styles use their own fonts | exact Ref p.518, p.527 |
| Default style point sizes | Not documented in the manual | — |

## 8. Inspector Text panel (exact, Ref p.270–271)

| Control | Values |
|---|---|
| Character Styles | Bold, Italic, Underline, Subscript, Superscript |
| Vertical align | Top / middle / bottom inside a fixed frame |
| Alignment | Left, Center, Right, Justified |
| Spacing | Line spacing (leading), % (100% = the font's own) |
| Angle | Rotation. Positive = counter-clockwise; 90° reads bottom to top, 270° top to bottom (Ref p.522) |
| Tracking | Letter spacing. Use it on two characters for kerning (Ref p.521) |
| Text scale | X and Y (non-proportional) |
| Text frame | **Fixed** / **Auto** |
| Width / Height | Fixed-frame size in **spaces** |
| Erase background | Opaque background. **Erase** plus a colour swatch |

Fixed frames have a solid outline. A **red cross** at the bottom right means the text overflows. Fixed frames never auto-resize (exact Ref p.519). Alignment buttons in Text > Format: **Align Left**, **Center Text**, **Align Right**, **Justify Text** (the last line of each paragraph stays left-aligned) (exact Ref p.520).

## 9. Edit Text Styles dialog

Open it with Text > Styles dialog launcher or **Cmd+Option+Shift+T**. The style of the selected text is preselected. Paragraph and character styles have different icons. **Edit**, **New** (based on the selection, with a confirmation; the new style has the same staff/system/blank type), and **Delete** (not for predefined or in-use styles) (exact Ref p.522–524, p.527).

At the top are the **Name:** field (renaming does not change special behaviour) and **Based on**. Inherited settings appear disabled or indeterminate until the override checkbox is ticked (exact Ref p.524).

The manual says "six pages" and describes Font, Border, Indents, Horizontal Position, Vertical Position and Repeat. The binary has five tab resources: **General**, **Border**, **Horizontal Posn**, **Vertical Posn**, **Repeat**. The indent fields are in Horizontal Posn (exact bin). A character style shows only the font page (exact Ref p.523).

| Tab (bin title) | Field | Meaning and default | Source |
|---|---|---|---|
| General | **Font:** (family plus style menu) | Mac lists every weight; Windows lists Regular/Bold/Italic/Bold Italic | exact Ref p.524; label exact (bin) |
| General | Bold, Italic, **Underline** | Underline is "exceedingly rare" | exact Ref p.524; exact (bin) |
| General | Size **Score:** / **Parts:**, (rel. to 7mm staff) / (absolute) | See §7 | exact Ref p.524; exact (bin) |
| General | **Keep absolute** | See §7 | exact Ref p.524 |
| General | **Line spacing:** | % of point size; 100% suits music, 120% books | exact Ref p.525 |
| General | **Gap after paragraph:** | In points; applied by Return (the binary lists it in the Vertical Posn resource) | exact Ref p.525; exact (bin) |
| General | **Tracking:** | Letter spacing | exact Ref p.525 |
| General | **Horizontal scale:** / **Vertical scale:** | Non-uniform scaling | exact Ref p.525 |
| General | **Angle:** | Rotation | exact Ref p.525 |
| General | Text colour (**Foreground color...**) | Swatch, then colour picker | exact Ref p.525; exact (bin) |
| General | **Baseline:** | Character-style baseline shift (inferred). Meaning not documented | exact (bin) |
| General | Use paragraph font / height / baseline / horizontal scale / vertical scale / line spacing / tracking | Character-style "inherit from paragraph" switches (inferred) | exact (bin) |
| General | **Transpose chord/note names** | Changes names when the music transposes (chord symbols) | exact Ref p.525 |
| General | **Interpret during playback** | Playback Dictionary reads this style | exact Ref p.525 |
| General | **Word menu:** | The menu shown on Control-click | exact Ref p.525 |
| Border | **Circled** / **Boxed** | Both allowed together. Line thickness comes from Engraving Rules > Text > **Text borders** | exact Ref p.525 |
| Border | **Erase background** plus **Background color** | For text over staff lines or barlines | exact Ref p.525 |
| Border | Size: **Above text:** / **Below text:** / **Left of text:** / **Right of text:** | Box or circle and erase size. "Sensible defaults", values not documented | exact Ref p.525; labels exact (bin) |
| Border | **Newly-created text has a fixed size frame**, **Width:** / **Height:** | Default frame (manual: "Default Frame Size") | exact Ref p.525; exact (bin) |
| Border | **Vertical alignment:**, **Position (%age of height)** | Not documented | exact (bin) |
| Horizontal Posn | **Align to note:** Left / Centered / Right | Only choice for staff text. Also aligns multi-line text | exact Ref p.526 |
| Horizontal Posn | **Align to page:** Left / Centered / Right / **Inside edge** / **Outside edge** | System and blank-page text. Page-aligned text attaches to the first bar of the system, or of the page if page-aligned vertically | exact Ref p.526 |
| Horizontal Posn | **At left of page, align to 'No Names' staff margin** | For page numbers | exact Ref p.526, p.578 |
| Horizontal Posn | **Snap to margin** | Blocks horizontal dragging | exact Ref p.526 |
| Horizontal Posn | **Relative to first page margins only** | Ignores later margin changes | exact Ref p.526 |
| Horizontal Posn | **Specify horizontal text alignment** (Left / Centered / Right / Justified) | Text alignment inside the object, separate from the object's alignment | exact Ref p.526 |
| Horizontal Posn | **Indent of first lines:** / **Indent of subsequent lines:** | Fixed-frame indents (manual's "Indents" tab) | exact Ref p.526; exact (bin) |
| Vertical Posn | **Snap to top or bottom of page:**, **mm from top margin** / **mm from bottom margin**, Score / Parts | For headers, footers, page numbers, footnotes. 1 in = 25.4 mm | exact Ref p.526 |
| Vertical Posn | **Relative to first page margins only** | As above | exact Ref p.527 |
| Vertical Posn | **Multiple system object positions:** Top staff / 2nd position / 3rd position / 4th position / Bottom staff | System text only. Which staves are 2nd–4th is set in System Object Positions. Bottom staff also needs Below bottom staff there | exact Ref p.527 |
| Vertical Posn | **All staves**, **Allow anywhere on the page** | Not documented | exact (bin) |
| Repeat | **Repeat on** All pages / Left pages / Right pages, **Hidden on first page** | System text only (headers, footers, copyright). Option meanings inferred from the labels | exact Ref p.527; labels exact (bin) |

Text style distance from the note or staff is set in Default Positions, not here (exact Ref p.526).

## 10. Typography defaults and advice

| Item | Default or advice | Source |
|---|---|---|
| Line length | No fixed length. The object grows as you type. Block lyrics uses a fixed frame by default | exact Ref p.518 |
| Line spacing | Most styles 100% | exact Ref p.520 |
| Character scaling | Up to about 3% is invisible | exact Ref p.521 |
| Fonts | Use 2 or at most 3 families. Serif text. Georgia or Arial house styles are better starting points than Plantin or Times for changing the font | exact Ref p.527 |
| Expression | Italic, not bold. Dynamics in the music font | exact Ref p.528 |
| Technique | Not italic, not bold | exact Ref p.528 |
| Lyrics | Times or Plantin. Translation or chorus in italics | exact Ref p.528 |
| Tempo / Metronome mark | Tempo bold and larger. Metronome mark not bold | exact Ref p.528 |
| Bar numbers | Italic (non-italic if boxed) | exact Ref p.528 |
| Rehearsal marks | Bold, not italic, boxed | exact Ref p.528 |
| Tempo text plus metronome mark | Type both in one Tempo object; set the mark regular weight and smaller via Text > Format | exact Ref p.508 |
| Metronome mark spacing | Space on both sides of "=" | exact Ref p.508 |

## 11. Lyrics extras (exact, Ref p.528–539)

| Topic | Behaviour |
|---|---|
| Hyphen | Press - after each syllable within a word |
| Word end | Space |
| Held syllable | Space or - once per extra note (draws a lyric line or hyphens) |
| Punctuation | Type it before Space. It goes before the lyric line |
| Verse number | "1. The" as one object with a non-breaking space (Option+Space). The plug-in Add Verse Numbers does this |
| Verses | Five predefined lines (Lyrics line 1–5). More via Edit Text Styles |
| Italic toggle while typing | Cmd+I |
| Delete a syllable | Also deletes its lyric line or hyphens to the right |
| Paste syllable by syllable | Cmd+L caret, then Cmd+V pastes up to the next space or hyphen. Space or - extends. Undo puts the syllable back on the clipboard. Unhyphenated text is syllabified automatically. Language options are on the **Others** page of Preferences |
| Whole line paste | Select More, Cmd+C, select the first note, Cmd+V (without Cmd+L). Then Reset Note Spacing (Cmd+Shift+N) |
| Verse to verse | Filter the line with Advanced Filter, copy and paste, change the Paragraph style, then Reset Position |
| From Text File | Text > Lyrics > From Text File: **Browse**, **Lyrics are in** (English, French, German, Italian, Spanish, Latin), **Automatically syllabify ambiguous words**, **Lyrics text style**, **Delete existing lyrics text**, **Use apostrophes to show combined syllables** (recommended on), **Warn when lyrics won't fit the music**. The **Choose Syllabification** dialog has **Syllabify similar words consistently**. `{German}` switches the language mid-file. Typed hyphens force a split. Melismas come from slurs; check the slurs first |
| Elision | _ (underscore). Also used as a slur in block lyrics. Automatic for Spanish/Italian files |
| Several words on one note | Option+Space / Option+- |
| Alignment | Centred if the next syllable is on the next note. Left-aligned with a line or hyphens if the next word or syllable is 2+ notes later. Engraving Rules > Text **Center all syllables followed by hyphens** (off) changes this |
| Hanging punctuation | "Oh," centres on "Oh". "1. The" centres on "The". Engraving Rules > Text **Hanging punctuation** |
| Spacing | Option+Shift+Left/Right narrows or widens (Cmd+Option+Shift for big steps). Note Spacing Rule: **Allow space for lyrics**, **Allow first syllable to overhang barline**, **Allow extra space for hyphens** |
| Lyric line position | Standard position below the staff; Magnetic Layout moves the whole system's line together. Default position in Default Positions |
| Two voices | Voice 1: Lyrics above staff. Voice 2: select a voice-2 note, then Cmd+L |
| Stems | Stem direction with lyrics is set via the staff type (Edit Instruments) |
| Engraving Rules > Text | **Use text hyphens (not symbols)** (on), **One hyphen maximum** (off), **Hyphens allowed at start of systems** (off), **Hyphens allowed to disappear when syllables are too close together**, **Hanging punctuation**, **Center all syllables followed by hyphens** (off), **Center all syllables containing East Asian characters** (on), **Draw slurs between East Asian characters** (on) |
| Plug-ins | Add Slurs to Lyrics, Traditional Lyrics Beaming, Align Lyrics, Add Verse Numbers, Export Lyrics, Check Lyrics Hyphenation |

## 12. Rehearsal marks, bar numbers and page numbers (text-like system objects)

| Item | Behaviour | Source |
|---|---|---|
| Rehearsal Mark dialog | Opens from the menu part of the Text > Rehearsal Marks > Rehearsal Mark button > Restart Sequence. Options: **Consecutive**, **Start at** (lower case accepted; letters/numbers checked against the scheme), **New prefix/suffix** **Prefix** / **Suffix**, **Override defaults** | exact Ref p.566–567 |
| Sequence | Delete or insert re-letters later marks. Deleting the top copy deletes the copies lower down | exact Ref p.567–568 |
| Engraving Rules > Rehearsal marks | A-Z, A1-Z1, A2… / A-Z, AA-ZZ, AAA… / 1, 2, 3… / Bar number / Hide all. **Prefix**, **Suffix**, **Edit Text Style** | exact Ref p.568 |
| Bar numbers quick access | Text > Numbering: **Every system** (default), **Every n bars**, **No bar numbers** | exact Ref p.569 |
| Engraving Rules > Bar numbers | **Show on first bar of sections** (off), **Hide at rehearsal marks**, **Count repeats** (off; formats 10 / 10 (20) default / 10/20 / 10–20), **Show range of bars on multirests**, **Center ranges on multirest**, **Distance below staff n spaces**, Show on Staves (All staves / Specific staves up to 5 incl. Below bottom staff), **Center in the bar**, **First bar number of system** (Left-align with initial barline default / After clef / Same as other bar numbers), **Other bar numbers** (Centered default / Left / Right), Vertical Position (Above top / Above middle / Below middle / Below bottom of staff, **Relative to staff n spaces**) | exact Ref p.569–572 |
| Bar numbers | Cannot be copied or deleted, only moved or hidden. Pick-up bar = 0 | exact Ref p.572, p.575 |
| Bar Number Change | **New bar number** / **Follow previous bar numbers** / **No bar number (and don't count bar)**, **Add text** (before/after), **Change format** 1, 2, 3… / 1a, 1b, 1c… / 1A, 1B, 1C… / a, b, c… / A, B, C… | exact Ref p.573–574 |
| Page Number Change | **New page number**, Format 1, 2, 3… / a, b, c… / A, B, C… / i, ii, iii… / I, II, III…, Show page numbers / Hide first page number / Hide page numbers / Hide page numbers until after next page of music | exact Ref p.575–576 |
| Page 1 number | Hidden by default (grey "1" with Hidden Objects shown) | exact Ref p.577 |
| Go to Bar / Go to Page | Cmd+Option+G / Cmd+Shift+G | exact Ref p.574, p.579 |

## 13. Chord symbols — creation

A chord symbol is **chord text** plus a **chord diagram**; either can be hidden (exact Ref p.540).

| Step | Detail | Source |
|---|---|---|
| Start | Select a note or rest, then Text > Chord Symbols > Chord Symbol (**Cmd+K**, "kord"). A flashing caret appears **above the staff** | exact Ref p.540 |
| First use in a score | A prompt offers **automatic chord completion** (Yes). Can be changed in Preferences | exact Ref p.542 |
| AI suggestion | Ultimate and Artist only. The most likely chord is suggested; several are offered when confidence is split. **Cmd+K** cycles. **Esc** accepts and exits, **Tab** accepts and goes to the next bar, **Space** accepts and goes to the next note. Trained on public-domain classical sets | exact Ref p.542–543 |
| Preferences > Other > Chord Symbols | **Chord Symbol Suggestions** (enable); **Display Confidence Values** (off by default): **As Category (High, Medium, Low)** / **As Percentage** | exact Ref p.549–550 |
| Typing | Plain text, for example `Cmaj7`. Special symbols are generated | exact Ref p.541 |
| MIDI input | With the caret showing, play the chord. The caret advances by itself. The voicing decides the type **and** the inversion (a played inversion gives an altered bass, for example D/F#). The spelling follows the key signature. An unknown chord writes the played note names in **red** | exact Ref p.543 |
| Transposing instruments (MIDI) | Interpreted per Note Input > **Input pitches** (Sounding/Written) and Transposing Score | exact Ref p.545 |
| Space | Next note or beat, whichever is first (Default Positions **Space moves to next beat** for Chord symbol) | exact Ref p.540, p.542, p.755 |
| Tab / Shift+Tab | Start of the next / previous bar | exact Ref p.540, p.542 |
| Backspace | To the previous chord symbol | exact Ref p.542 |
| Esc | Stops input | exact Ref p.542 |
| Non-breaking space or hyphen | Option+Space / Option+- | exact Ref p.536, p.829 |
| Legacy input | Preferences > Other **Use legacy chord symbol input**. Legacy symbols ignore the Text > Chord Symbols commands and Engraving Rules | exact Ref p.550 |

### 13.1 Typing grammar (exact, Ref p.541–542)

| Part | Grammar |
|---|---|
| Root | Note name plus optional # or b (`C#`, `Bb`). Always English names, even if Language is German, Scandinavian or Solfège (Ref p.549) |
| Altered bass | `/` plus a note name (`/E`) |
| Slash only | `/E` alone keeps the **previous chord's type** with the new bass |
| Suffix elements (45, any order, no parentheses needed) | `halfdim` `dim11` `sus2` `13` `9` `add6/9` `maj9` `add2` `11` `7` `sus2/4` `add9` `maj` `#9` `6` `omit5` `maj7` `dim` `b9` `5` `omit3` `dim9` `6/9` `b6` `4` `maj13` `dim7` `aug` `#5` `2` `add13` `sus9` `alt` `b5` `m` `maj11` `sus4` `b13` `#4` `/` `dim13` `add4` `#11` `nc` `%` |
| `nc` | "No chord" symbol |
| `/` alone | Rhythm slash |
| `%` | Repeat-bar symbol |
| Display order | Typed order is ignored. Alterations display in **descending** order by default |
| Unknown suffix or impossible combination (for example "banana", "Dmaj9b11") | Shown **red**. The caret still advances |
| Custom text input name | Edit Chord Symbols > **Text input name:** plus **Apply** (no root). Conflicts prompt a transfer (bin: "The text input name '%1' is already being used by %2 chords. Do you want to transfer it?") |
| Parsing data | The full chord-type list with text-input names is in `../library-data/chord-types.json` (767 types, suffix vocabulary with usage counts) |

## 14. Chord symbols — editing commands

| Command | Mac | Effect | Source |
|---|---|---|---|
| Edit | Return / double-click | Retype the text, or play a new chord | exact Ref p.540, p.543 |
| **Equivalent Chord Text** | **Cmd+Shift+K** | Cycles equivalent spellings (Cm7(b5) ↔ CØ7). A user MIDI voicing sets the preferred type | exact Ref p.541, p.544 |
| **Revoice Chord Diagram** | **Cmd+Option+Shift+K** | Next available voicing. Preferences > Other **Revoice Chord Diagram should prefer user-defined chord diagrams** | exact Ref p.544 |
| **Respell Chord Symbol** (Ribbon) / **Respell Chord Text** (context menu, p.540 label) | none | Cycles all spellings of the root (C → B♯ → D𝄫 → C) and bass. Double accidentals on the bass only if the root has one | exact Ref p.540, p.544; exact (bin) "&Respell Chord Text" |
| **Add/Remove Chord Diagram** | none | Per symbol | exact Ref p.541, p.545 |
| **Add/Remove Chord Text** | none | Per symbol | exact Ref p.541, p.545 |
| **Add/Remove Chord Text Root** | none | C/E ↔ /E | exact Ref p.541 |
| **Edit Chord Diagram** | none | Opens the diagram editor for this symbol; OK updates it | exact Ref p.558 |
| Reset Design | Cmd+Shift+D | Back to the default appearance (text and diagram) | exact Ref p.545 |
| Context menu | Control-click | Respell Chord Text, Edit Chord Diagram…, Add/Remove Chord Text Root and the commands above | exact Ref p.543; exact (bin) |
| Transposition | — | Follows transposition and concert/transposing pitch. **Not** changed by changing the pitch of the note below. Diagrams never transpose | exact Ref p.545 |
| Playback | — | Chord symbols do **not** play back. Use Realize Chord Symbols | exact Ref p.545 |

## 15. Chord symbols — position, size and font

| Item | Detail | Source |
|---|---|---|
| Text size, all symbols | Point size of the **Chord symbols** text style | exact Ref p.545 |
| Text size, one symbol | Text > Format group | exact Ref p.545 |
| Diagram size, all | Engraving Rules > Guitar **Default size** slider (also scales guitar scale diagrams) | exact Ref p.545 |
| Diagram size, one | Inspector General panel **Scale** | exact Ref p.545 |
| Fonts (only these six) | **Opus Chords** (standard), **Opus PlainChords** (non-superscript), **Opus Chords Sans** (default with Arial styles), **Opus Chords Sans Condensed**, **Inkpen2 Chords**, **Reprise Chords**. Any other font needs legacy symbols | exact Ref p.545–546 |
| Changing the font | Edit Text Styles, double-click Chord symbols, change it on the General tab | exact Ref p.546 |
| Vertical default | Default Positions > **Other objects** > Chord Symbol | exact Ref p.546 |
| Horizontal default | Centred on the note. For left alignment: Edit Text Style > Horizontal Posn > Align to note **Left**, accept the prompt (or set **Horizontal position relative to note** = 0 for both **Text styles > Chord symbol** and **Other objects > Chord Symbol**, score and parts), then Reset Position on existing symbols | exact Ref p.547 |
| Row alignment | Select one, Cmd+Shift+A, then Align > Row (Cmd+Shift+R) and arrows, or Reset Position (Cmd+Shift+P; p.547 prints "Shift+P" for Mac) | exact Ref p.546–547 |
| Drag | As text (§6). Grouped along the system by Magnetic Layout | exact Ref p.718 |
| Note spacing | Note Spacing Rule **Chord Symbols** options: whether to allow for them (default yes) and the minimum gap | exact Ref p.749 |
| Font text styles for diagrams | **Chord diagram fingering**, **Chord diagram fret** ("5fr"), **Chord diagram fret numbers**, **Chord diagram string names** | exact Ref p.559 |

## 16. Chord symbols — dialogs and engraving rules

### 16.1 Engraving Rules > Chord Symbols page

The manual explains the Appearance and Parentheses groups and Language. The Suffix Elements group is shown only as a picture (Ref p.547–548), so its labels come from the binary. Which option belongs to which row is inferred from string order.

| Group | Control | Choices and default | Source |
|---|---|---|---|
| Appearance | **Show by default:** / **Show:** | **Chord text and diagrams** / **Chord text only** / **Chord diagrams only** | exact (bin); behaviour exact Ref p.544 |
| Appearance | **Only show chord diagrams on guitar notation staves** | Default: diagrams only on guitar or fretted **notation** staves (not bass guitar). Non-fretted staves show a 6-string standard-tuning diagram | exact Ref p.544; label exact (bin) |
| Appearance | **Edit Text Style...** | Opens Chord symbols | exact Ref p.547 |
| Suffix Elements | **Root notes:** | Baseline root accidentals / Superscript root accidentals | exact (bin) |
| Suffix Elements | **Major / minor triads:** | C / Cm, CM / Cm (baseline), CM / Cm (superscript), CMA / CMI, Cma / Cmi, Cmaj / Cmin, C^ / C- (baseline), C^ / C- (superscript) | exact (bin); row mapping inferred |
| Suffix Elements | **Major 7th chords:** | Cmaj7, Cma7, CMA7, CM7 (baseline), CM7 (superscript), C^7 (baseline), C^7 (superscript), C^ (baseline), C^ (superscript) | exact (bin); row mapping inferred |
| Suffix Elements | **Augmented, diminished and half-diminished chords:** | aug / dim / half-dim, + / O / Ø (half-dim glyph lost in strings), Baseline symbols (large) / Superscript (small), Caug7 / C+7 vs C7aug / C+7 | exact (bin); row mapping inferred |
| Suffix Elements | **Show "7" in dim. 7th and half-dim. chords** | checkbox | exact (bin) |
| Suffix Elements | **Alterations / extensions:** | Use # / b alterations, Use + / - alterations, Use linear arrangement / Use stacked arrangement, **Invert numerical order**, **Move alterations to end of chord:** always / (if alterations occur directly after root), After numbers | exact (bin); row mapping inferred |
| Suffix Elements | **Word modifiers:** | SUS, ADD, OMIT / sus, add, omit; **Use "no" instead of "omit"**; **Show "4" in suspended fourth chords** | exact (bin) |
| Parentheses | **Alteration / extension suffix elements for n or more alterations / extensions** | Default n = 1 | exact Ref p.549 |
| Parentheses | **Word-modifiers (sus, add, omit)** | Default on | exact Ref p.549 |
| Parentheses | **Major 7ths on minor chords** | Default on (Cm(maj7) vs Cmmaj7) | exact Ref p.549 |
| — | **Language:** | **English** (default; B and B♭), **German** (Fis, Es, H = B, B = B♭), **Scandinavian** (H = B, B♭ stays), **Solfege (do, re, mi…)**, **Solfege (do, ré, mi…)**. Display only | exact Ref p.549 |
| — | Per-type overrides | Edit Chord Symbols overrides Engraving Rules for that type, permanently | exact Ref p.549, p.555 |

### 16.2 Edit Chord Symbols dialog

Opened from the Text > Chord Symbols dialog launcher. Changes are saved in a **library** shared by all scores. Engraving Rules settings are per score and move with house styles (exact Ref p.550).

| Area | Controls | Source |
|---|---|---|
| Chord list | Categories **Common Chords** (~100), **More Major Chords**, **More Minor Chords**, **More Dominant Chords**, **Other Chords** (~500 in all) | exact Ref p.551 |
| Search | Type a suffix without the root (for example `maj13#11`), then **Go To** | exact Ref p.551 |
| Text Input | **Text input name:** plus **Apply** | exact Ref p.552; exact (bin) |
| Chord Text | **Edit Suffix...** opens **Edit Chord Text Suffix** | exact Ref p.553; exact (bin) |
| Chord Diagram | **Instrument:**, **Root:**, **Bass:**, **Choose Preferred...** | exact Ref p.555; exact (bin) |
| MIDI Input | **Voicings (for a chord built on root of C):**, **New Voicing...**, **Edit Voicing...**, **Delete Voicing...** | exact Ref p.552–553; exact (bin) |
| Other | **Import...**, **Close** | exact Ref p.551; exact (bin) |

| Sub-dialog | Controls | Source |
|---|---|---|
| New Voicing | Play the chord as if on C, or click the keys. **Play in any octave** (on by default; off shows octave numbers in **Chord notes**). Octave arrows. Conflicts prompt a transfer | exact Ref p.552–553 |
| Edit Chord Text Suffix | **Suffix element:** (Added, Altered, Augmented, Diminished, Diminished 7/9/11/13, Flat alterations, Half-diminished, Major, Major 7/9/11/13, Minor, No chord, Omissions, Sharp alterations, Suspended, Suspended 2 and 4, Repeat bar, Rhythm slash, plus a 6/9 entry whose label was not found), **Override appearance** plus the Suffix Appearance list, Parentheses **Use Engraving Rules (with/without parentheses)** / **Place suffix in parentheses** / **Do not place suffix element in parentheses**, Alterations / Extensions (2+ only) **Use stacked arrangement** / **Use linear arrangement** with **In ascending order** / **In descending order**, **Use baseline extension number** | exact Ref p.553–555; exact (bin) |
| Choose Chord Diagram | **Default chord diagrams** (about 3 per type: near the nut, 5th fret, 9th fret), **User-defined chord diagrams**, **Auto-generated chord diagrams** with **Max. stretch n frets** (default 3), **New** / **Edit** | exact Ref p.556 |
| Edit Chord Diagram | **Horizontally** / **Vertically**; **Always display n frets per diagram** (3–15). Click adds a dot; Shift-click cycles six dot shapes; Control-click removes. Click at the nut gives O, again gives X. Double-click a dot to type a finger or note (word menu gives accidentals). Grey numbers give fingering (Space next string, Backspace back). Drag across strings gives a barré (bin) | exact Ref p.557; exact (bin) |
| Import Chord Library | **Specify the location of a Sibelius 6/7 chord symbol library (.xml)** plus options; **Choose a chord diagram library from a previous version**; **Specify the location of a chord diagram library from a previous version (.scl)**; **Identify chords by name or pitches** (recommended) | exact Ref p.559 |

### 16.3 Engraving Rules > Guitar (diagram options)

| Control | Default | Source |
|---|---|---|
| **Default size** slider (Chord and Scale Diagram Design) | not documented | exact Ref p.558 |
| **Extend strings n spaces below diagram** | not documented | exact Ref p.558 |
| Fret Number **At left/bottom** / **At right/top** | At right/top | exact Ref p.558 |
| **Chord text n spaces above diagram** | not documented | exact Ref p.558 |
| **Draw fingering text** Below diagram / Above diagram | Below | exact Ref p.558 |
| **Fingering text n spaces from diagram** | 0.5 | exact Ref p.559 |
| **Show string pitches at left-hand side** | off | exact Ref p.559 |
| **Number 3rd, 5th, 7th, 9th, 12th frets** | on | exact Ref p.559 |

### 16.4 Chord symbol plug-ins (Ultimate only)

| Plug-in | Options | Source |
|---|---|---|
| Add Capo Chord Symbols | Capo fret (shows the key), bold / italic / parentheses, text style (default Chord symbols) | exact Ref p.559–560 |
| **Add Chord Symbols** | **Add chord symbols:** at the start of every bar / every [note value] from the start of the bar. Notation options: **Insert chord symbol at every specified position** / **Only insert chord symbol if the root note has changed** / **Only insert chord symbol if the chord name has changed**. **Put chord symbols on the following staff**. Defaults are not named | exact Ref p.560–561 |
| Chord Symbols As Fractions | **Use Separate Underscore Character** / **Use Font Underlining**, **Engraving Rules** button. Turns the symbols into legacy chord symbols | exact Ref p.561 |
| Nashville Chord Numbers | Key override, convert back, superscripts. Output is legacy | exact Ref p.561 |
| **Realize Chord Symbols** | Instrument **Piano** / **Piano (left-hand only)** / **Guitar (notation)** / **Guitar (tab)**. **Chord style** Chord every chord symbol / Chord every beat / Chords follow score rhythm / 8th note Alberti / 16th note Alberti / 8th note arpeggios / 16th note arpeggios. **Options for 'Chords follow score rhythm'** (staff and voice), **Do not arpeggiate final chord**, **Warn about unrecognized chord symbols**. Creates a new instrument each run | exact Ref p.562–563 |
| Guitar Scale Diagram | Text > Chord Symbols > Guitar Scale Diagram: **Instrument**, **Default scale diagrams** / **User-created scale diagrams**, **Key**, **Type**. Library file `Scale library.scl` | exact Ref p.564–566 |

## 17. Contradictions and gaps found

| # | Item | Detail |
|---|---|---|
| 1 | Default-font shortcut | p.499: Cmd+Option+Space. Table p.829: **Control+Option+Space**. Control+Option+Space is likely correct because Cmd+Option+Space is the macOS Finder search shortcut (inferred) |
| 2 | Multi-staff entry | p.504 prints Windows "Control+**Start**+E/T" (a typo); Mac is Cmd+Control+E/T |
| 3 | Dynamic z | p.507: Cmd+Option+Shift+Z. Table p.830: Cmd+Shift+Z (which is also Redo) |
| 4 | Cmd+Shift+C | Means both cresc. and © in edit mode (p.830), and Align Column outside edit mode (p.736) |
| 5 | Cmd+Shift+P | Means "\|" in edit mode (p.830) and Reset Position outside it. p.547 prints Mac Reset Position as "Shift+P" (typo) |
| 6 | Edit Text Style tabs | Manual: "six pages" (Font, Border, Indents, Horizontal, Vertical, Repeat). Binary: 5 tabs (General, Border, Horizontal Posn, Vertical Posn, Repeat). Indents are in Horizontal Posn |
| 7 | Respell command name | p.540: "Respell Chord Text". p.544: "Respell Chord Symbol". The binary has "Respell Chord Text" |
| 8 | Chord Symbols page reference | p.550 points to "Aligning a Row of Chord Symbols" as the explanation of Engraving Rules (wrong cross-reference) |
| 9 | Not documented | Arrow and Cmd+Arrow step sizes and drag threshold defaults; per-style default point sizes; Border size defaults; Magnetic Layout per-type numbers (except the 16-space vertical dynamics gap); the full gallery category list; the meaning of each Cmd+keypad note glyph; the Chord Symbols Suffix Elements group (picture only) |
| 10 | Lost in extraction | Function-symbol special glyphs (p.514); Roman-numeral "advance" key (p.513) |
