# Score editor: Export and print

The reasoning and history behind the rulings in [`../score-editor.md`](../score-editor.md), moved there unchanged on 2026-12-10; searched by heading, read for the item in hand.

### R74, View beside ←, Parts in it, Back pages

- **R74, View beside ←, Parts in it, Back pages** (owner, 2026-11-26: "can we merge this parts button beside the back button with the view option … all these options and settings have these drawers with x button and not back button"). Why: Parts is what the page shows, as the views are, so one button and one page hold both (Flat's instruments glyph after ← opens what is on the page); a drill-down of settings is a navigation stack with Back to its parent (Apple HIG, Navigation; Flat's 005 pages), never a modal to dismiss.

### How a transposing part is printed, on import (2026-12-09)

Flat's changelog (Nov 13, 2026; Oct 6, 2026): transposing parts ask "How is this part printed?" on import, and a part's
name sets its transposition. A MusicXML part with no `<transpose>` whose name names a transposing wind instrument
(Clarinet in B♭, Horn in F, Cl. in A, Alto Sax, B♭ Trumpet; `namedTransposition`, never a string "Violin in D") stops
the Import sheet at How is it printed?: a segmented row per part, For B♭ (the instrument's key, first) · Concert
pitch, then Import. For the instrument's key, the notes sound at concert pitch and the staff keeps its transposition;
Concert pitch reads them as written. A part with `<transpose>` never asks. Canvas v1079 (Songs, the Import sheet's
Transposed part state).

### Audio export (low) (built 2026-12-09)

**Research.** Sibelius's Export › Audio writes WAV, 16-bit, 44.1 kHz (Reference p.144–145; `TAKEAWAYS.md` 13); the
Chord player already bounces its band to a WAV through `audio.bounce` and `wavFile`.
**Built.** Export, in the Player's and the editor's name menu, ☰ Export and the library's Export sheet, ends with
Audio (.wav): the song as Play sounds it, every part at full level and no clicks, bounced off-line with two seconds to
ring out and saved as "<song>.wav". "Making the audio…" shows while it works, then "Audio saved"; a failure says so
with Try again.

### Parts (built 2026-12-10)

Export lists Parts (.pdf) after Printable PDF, as MuseScore's part export and Dorico's part layouts
(`dorico/piano-trainer-comparison`, M9: "print one singer's or one hand's part; same music"): each instrument's staves
on their own A4 pages with the song's title, credits and layout, one PDF per part (`<song> - Organ.pdf`), zipped. An
instrument is the piano's two staves, a braced pair (Organ) or a single staff; the row shows only when a song has
two or more, in the Player's and the editor's export, the song's Settings and the library's Export.

### Lyrics (.txt) export (built 2026-12-10)

Export gains Lyrics (.txt) after MIDI, on a song with words, as Sibelius's Export Lyrics and MuseScore's Copy lyrics:
the title, then each verse's words as plain text, a paragraph per section of the score, a repeated bar's words written
once. A section's break waits for a sentence's end and a capital, so a pickup's words stay with their phrase; elision
ties print as spaces. The toast says "Exported as text". In the editor's Export and the Player's, the same list.

### 2-up and Booklet (built 2026-12-10)

Export gains 2-up (.pdf) and Booklet (.pdf) after Parts, as Dorico's Print mode page arrangements (Normal, 2-up,
Booklet; `dorico/piano-trainer-comparison`, M16): a browser's print dialog has no booklet, and Safari no pages per
sheet. Both turn the song's paper on its side and set two of its 300 dpi pages on each sheet, each scaled to half
the sheet and centred. 2-up runs the pages in order; Booklet pads the pages to a multiple of four with blank pages
and orders them so the sheets, printed on both sides and folded, read in order (the first sheet's front holds the
last page and page 1, its back pages 2 and the second last). Files: `Title - 2-up.pdf`, `Title - booklet.pdf`;
toasts "Making the PDF…", then "Exported as 2-up" or "Exported as a booklet". Board: the one export list.

### Printable PDF (built 2026-12-10)

Export opens on Printable PDF (.pdf) (owner, 2026-12-09: "improve the export or print"), as Flat's Export › PDF, first
in its menu, Dorico's Print mode › Graphics › PDF and MuseScore's PDF export, in the Player's name menu, its Export
sheet, the editor's and the library's export: one file, `Title.pdf`, a page for each page of the song's layout at its
size and orientation, drawn as the Image export draws it (300 dpi, so the fonts, the credits and the hidden marks are
exactly the sheet's) and written by `shared/lib/pdf.ts` (each page a JPEG in a PDF 1.4, no package). Toasts: "Making
the PDF…", "Exported as a PDF", "Couldn’t make the PDF. Try again." with Try again. A page range and copies are the
print dialog's (Print sends the same pages to the browser's); the staves printed are those in sight (Instruments),
the paper Layout's Page size and Orientation, so neither Print nor Export repeats them. Board: the one export list
(`EXPORT_LIST` in the kit) on PlayerApp, PlayerDesk, Editor, EditorDraft, EditorLaptop, EditorDraftLaptop.

### Image export (.png) (built 2026-12-09)

Export gains Image (.png) after Graphics (.svg), in the Player's name menu, its Export sheet, the editor's and the
library's export of chosen songs, as Dorico's Graphics export in PNG and MuseScore's PNG export. Each page is the
Graphics export's SVG drawn on white at 300 dpi (an A4 page is 2480 × 3508); one page downloads as `Title.png`,
several as `Title.zip` of `Title-n.png`. Toasts: "Making the image…", then "Exported as an image", or "Couldn’t make
the image. Try again." with Try again. One export, `exportGraphics(music, names, format)`, makes both. Board: PlayerApp,
PlayerDesk, Editor, EditorDraft, EditorLaptop, EditorDraftLaptop · v1065.

### Graphics export (built 2026-12-09)

Export ends in Graphics (.svg) after Audio (owner, 2026-12-09: "add features from the musescore dorico flat
sibelius"), as Dorico's Graphics export, MuseScore's SVG and Flat's image export, in the Player's, the editor's and the
library's Export: each page of the song's layout as an SVG sized in millimetres (one page an `.svg`, several a `.zip`
of `Title-1.svg`, `Title-2.svg`…), "Making the graphics…" while it engraves, "Exported as graphics" after, Try again on
a failure. The pages are the Layout preview's own (`pageGraphics` beside `drawPage`, one finishing pass): the title,
the credits (Words at the left margin, Music and the arranger at the right, as the sheet sets them), the hidden marks
left out, no Verovio mark at any page's foot (the Print's pages lost it too). The zip writer is `shared/lib/zip.ts`,
shared with `.mxl`; a file's name trims the dashes an unsafe character leaves at its ends.

### MIDI export as it is played (small) (built 2026-12-09)

**Research.** Sibelius exports MIDI with the performance baked in: swing, articulation lengths, fermatas
(`sibelius/piano-trainer-comparison/PIANO_TRAINER_VS_SIBELIUS.md` F20: "Exported MIDI ignores swing and staccato"). The
app's export carried tempo changes, fermatas, dynamics and accents, but every note at its written length and straight.

**Built.** Export › MIDI file writes each note as the Player plays it: the score's swing marks move the off-beats (2:1
for Swing eighths), and staccato, staccatissimo, marcato and portato shorten the note by the Player's own shares (half,
a quarter, three quarters), one function for both (`heldShare` in `schedule/marks.ts`). No screen changes.
