# T8: the song in the Dorico format, everything a Dorico project saves

Task: `tasks.md` T8; the owner: "every setting that a Dorico song has". Source: Dorico's data model
(`piano-data/example-data/research/dorico/data-model/DATA_MODEL.md`), `research/data-models.md` B2,
`research/pages-and-placement.md`. Starts 2026-12-18 after T7.

## Dorico (read 2026-12-18)

- A project is players, flows, layouts, library, options. Content (flows) is separate from presentation (layouts).
- A flow is one piece of music with its own time signatures, key signatures, tempo, bar numbering and notation
  options. Four stream levels: global timebase (time and key signatures, tempo, rehearsal marks, repeats), player,
  stave (clefs, ottavas, stave text), voice (notes, rests, tuplets, slurs, dynamics).
- Events have a position and a duration in exact crotchet fractions; durations are logical and notated at render
  time. Pitch is concert MIDI plus a spelling property.
- Any property can be global or scoped to one layout (move a slur in the part only).
- Layouts: master pages of frames (music, text, image) in chains; page and staff size, options per layout.

## The song today (`entities/piece/model/types.ts`, `ChartPiece`)

Sections (kind, label, repeats in marks, key and meter per section, lines of chord tokens) carry the structure;
staves hold notes as compact text per section line; players, groups and layouts (score, custom, a part beside
the score) exist; lyrics, words, pedal line, header, notation rules. So: structure is sections, not bars; key and
meter change only at a section; two voices a staff; slurs and hairpins are marks on notes; no pages, no flows, no
instrument change within a player, no divided sections, versions are whole copies.

## End state, in order (one commit or a short series each; every one moves pt-pieces by a tested step and the

catalog by a content migration with a backup; import and export keep up)

1. **Bars carry the structure.** A song is a run of bars; a section is an optional label on its first bar, like a
   rehearsal mark; bars carry marks (repeat start/end, endings, segno/coda, rehearsal mark, tempo, and the band
   marks a chord sheet needs: variation, fill, break). This unblocks T8b (chord sheets become songs).
2. **Meter and key at any bar** (Dorico's global timebase), not only at a section.
3. **Marks on rests; slurs and hairpins as start and end positions** (spans), not marks on notes.
4. **Voices 3 and 4.**
5. **Text styles as Dorico's**: a style library with parents, character styles, page boxes by token.
6. **Pages**: master pages of music, text and image frames; title, text and blank pages; a music frame on a blank
   page (`pages-and-placement.md`).
7. **An instrument change within one player; divided sections.**
8. **Flows**: several pieces in one song file, each with its own meter, key, tempo and numbering.
9. **Versions that share their music** (differences over one music), not whole copies.

Each step starts by writing its exact saved shape here, with the Dorico element it mirrors, before code.

## Step 1 saved shape (2026-12-18)

Today: `ChartPiece.sections: Section[]`, each `{kind, n?, label?, last?, detail?, key?, meter?, pattern?, lines:
string[], words?}`; a line is bar tokens (`parse-chart.ts`/`write-chart.ts`), bar marks (`BarMarks`,
`shared/lib/music/bar-marks.ts`: repeats, endings, segno, coda, rehearsal mark, jumps, page break…) are tokens in
the line; staff notes (`PieceStaff.notes`) are one run of bars for the whole song, independent of sections.

End: `ChartPiece.lines: readonly string[]` (the systems as written, bar tokens as today) replaces `sections`; a
section is a mark on its first bar, `BarMarks.section?: { kind, n?, label?, last?, detail?, pattern? }` (Dorico's
rehearsal mark with a name), written as a token at the bar's start; `key` and `meter` move to bar marks in step 2
(until then the section mark keeps them); `words` follow their line (`lineWords?: Record<line, string[]>` or on
the line, chosen by the reader's needs). The chord player's band marks (variation, fill, break) are bar marks too
(T8b uses them). Everything that walks sections (parse-chart, write-chart, arrange-piece, notate, the editor's
section menu, the chord player's `chartToSheet`/`sheetToChart`, MusicXML/MIDI import and export, lyrics, versions,
harmonies) reads sections from the marks. pt-pieces moves by one tested step (sections flattened to lines with a
section mark on each first bar); the catalog's songs by one content migration generated from that same step
(backup in `private.content_rollback`), shipped with the next main push.

## Step 2 saved shape (written 2026-12-18, built after step 1)

Dorico: time and key signatures are events on the flow's global timebase stream at any position (BarDivision,
TonalityDivision), with a time signature's beat grouping (`beatUnit`, `beatLengthsInUnits`, e.g. 7/8 as 2+2+3) and
the common/cut symbol. Today: the song's `key`, `meter`, `timeSymbol` and `tempoUnit` are fields of the song, and a
change is possible only on a section (`Section.key`, `Section.meter`, read in parse-chart.ts `sectionKey`,
`sectionMeter`).

End: the song's opening `key` and `meter` stay on the song (Dorico's first events); a change is a bar mark,
`BarMarks.meter?: { meter, grouping?: number[], symbol?: 'common' | 'cut' }` and `BarMarks.key?: KeyText` (plus
`BarMarks.tempo?` for a tempo change with its text and unit, mirroring ImmediateTempoChange), written as tokens at
the bar's start; the section mark from step 1 loses its key and meter. Beat grouping is saved where the meter is
(the song's opening meter gets `grouping?` too) and drives beaming in notate. pt-pieces: one tested step moving each
section mark's key and meter onto its bar's own marks; the catalog by the same rule in one content migration.

## Step 3 saved shape (written 2026-12-18)

Dorico: a slur, hairpin, ottava line or pedal line is an event in a voice (or stave) stream with a `position` and a
`duration` in exact crotchets; dynamics, fermatas and text can sit at any position, on a rest too. Today
(`note-marks.ts`): slurs are `(` / `)` flags on the notes that start and end them, hairpins `cresc`/`dim` …
`/hairpin` flags, so a span cannot start or end where no note sounds, nesting is read by order, and a rest takes no
marks.

End: each staff gets `spans?: readonly Span[]`, `Span = { kind: 'slur' | 'hairpin' | 'ottava' | 'pedal' | 'line',
voice?, from: BarBeat, to: BarBeat, ...the kind's own options (slur placement and dash; hairpin cresc/dim, niente,
poco/molto, words) }`, where `BarBeat` is the bar number and the beat as an exact fraction (the `n:d` text
`beats.ts` already writes). Rest tokens accept the same position marks a note takes (dynamics, fermata, text,
tempo). pt-pieces: one tested step turning each slur and hairpin flag pair into a span at its notes' positions; the
catalog by the same rule; MusicXML reads and writes spans (its `<slur>`/`<wedge>` start/stop numbers map one to one).

## Step 4 (read 2026-12-18): no saved-shape change

The saved notes already take voices 1 to 4 (`shared/lib/music/voice.ts` `NOTE_VOICES = [1, 2, 3, 4]`, a note's
`voice?: OtherVoice`). The limit is in engraving and editing: `shared/lib/notation/voices.ts` `MAX_VOICES = 2`
(voice splitting for notate/Verovio) and the editor's voice commands (`features/edit-score/model/voices.ts`,
`state.ts`, `clip-edits.ts`). Step 4 lifts both to four as Dorico does (voices 1 and 3 stems up, 2 and 4 down by
default; a new voice from the selection; rests per voice; the voice colours), with tests, and the MusicXML
reader/writer keep `<voice>` 3 and 4 instead of folding them.

## Step 5 saved shape (written 2026-12-18)

Dorico: the library holds paragraph styles (21 in `research/dorico/.../paragraph-styles.json`), each `{id, name,
parent, fontname, size (absolute or stave-relative), alignment, indent, leading, fontStyle, letterSpacing,
underline, border…}` inheriting from its parent (`paragraph.defaulttext`), plus character styles for runs; every
text item names a style; page frames show tokens (`{@flowTitle@}`). Today: text items carry their own flags
(`textBold`, `textItalic`, `textUnderline`… on a note's words, `features/edit-score/model/marks.ts`), layouts have
one `TextStyle` (`piece-layout.ts`), page text uses a fixed context style (`shared/ui/page-text.ts`).

End: a song's `styles?: { paragraph: ParagraphStyle[], character: CharacterStyle[] }` holding only the song's own
changes to the app's built-in library (the built-in 21 Dorico paragraph styles in `shared/lib/notation/data/
paragraph-styles.json`, each with a parent); every text item (staff text, system text, tempo, rehearsal, lyrics,
chord symbols, header fields, page text) names a paragraph style and may hold character-style runs; the old per-item
flags become a character style the step creates. Layouts may override a style. pt-pieces: one tested step mapping
each item's flags to a named character style; the catalog by the same rule.

## Step 6 saved shape (written 2026-12-18, from research/pages-and-placement.md suggestions 2-3)

Each layout gets `pages?: { templates?: PageTemplate[], inserted?: InsertedPage[], overrides?: Record<page,
Frame[]> }`: `PageTemplate { id, kind: 'first' | 'default' | 'custom', frames: Frame[] }`; `Frame { id, kind:
'music' | 'text' | 'image' | 'blankStaves', box (mm from the margins), chain?, content?: token text }` with the
tokens `{title} {composer} {lyricist} {arranger} {copyright} {page} {student} {date}`; `InsertedPage { id, after:
page | 'start', template? }` (no template = a blank page). Built-in custom templates: title page, text page (our
document editor), blank page, worksheet (music frame + blank staves + name/date). The app's built-in first and
default templates reproduce today's pages, so a song without `pages` engraves exactly as now: no save step is
needed, only the reader of the new field; Verovio still breaks systems inside a music frame.

## Step 1 done 2026-12-18 (f257726d2, 6e7979142): all 96 catalog songs identical before/after (chart, notes,

MusicXML, harmonies, versions). Follow-up (no compatibility code): the read-side sections step still converts old
rows in public_items, shared_folders, shared links, content_drafts and content_versions, and the public library
list query falls back to `body->sections`; migrate those tables once and delete the read-side step and the fallback.
Decided 2026-12-18 after counting (public_items 2, content_drafts 0, content_versions 455 rows in sections): the
read-side step stays as the carry-forward for what is not rewritten: learners' published songs and shared folders
(rewriting means reading a learner's data, which we do not), content history (a record of what was published, kept
as written), and exported files. Everything the app owns (the catalog) is migrated.
Exported score files' embedded data (app-data v1) stay readable: files on a learner's disk cannot be migrated.

## Steps 7-9 saved shapes (written 2026-12-18)

7. **Instrument change, divided sections.** Dorico: a player holds several instruments in order and the music
   switches with an instrument-change label; a section player's staff can divide (divisi) into extra staves for a
   passage. Today `Player { id, name?, short?, kind, instrument, staves, chords? }`, one instrument. End:
   `Player.instruments: { instrument, staves, name? }[]` (first = today's one) and a bar mark
   `instrument?: { player, index }` where it switches; `divisi?: { staff, parts: number, until: bar }` as a bar mark
   on that staff. Step: `instrument` → `instruments: [{ instrument, staves }]`.
8. **Flows.** Dorico: a project holds flows, each with its own players' music, meter, key, tempo, numbering and
   heading. End: a song file is `flows: { id, title?, music }[]` around today's music, the players and layouts
   shared at the song level; a song with one flow engraves and plays as now. Step: today's music becomes the one
   flow.
9. **Versions that share their music.** Today a `PublishedVersion` and a saved version hold a whole `PieceMusic`.
   End: a version is `{ id, name, from: 'original' | version id, changes }` where `changes` are the edits as bar
   ranges of replaced lines and staff bars (as harmonies already store `lines` by index); reading a version applies
   its changes to its source; a change to the original shows in every version that did not change that bar. Step:
   each whole-copy version becomes the difference from the original, checked to read back to the same music.

## Step 2 done 2026-12-18 (c8cb95a2b, a87e98e51): 96/96 catalog songs identical; tokens `{meter=7/8 group=2+2+3}`,

`{key=D}`, `{tempo=96 unit=4. text="Più mosso"}`; marks `meterChange`/`keyChange`/`tempoChange`. Ruled 2026-12-18:
tempo has ONE shape, as Dorico's global-timebase tempo event: `tempoChange` gains an optional beat (`at`), the
note-level `marks.tempo` goes, and a step moves each note tempo mark to the bar mark at its bar and beat (no
position lost). Also from step 2's leftovers: the bar-tempo command gets its menu field; the time picker offers
groupings; grouping drives metronome accents; a per-bar common/cut symbol shows on later systems' first scoreDef.
Migration order (applied 2026-12-18): 20261218175000 (schemas), 20261218190000 (with Romashki's numerals, once 180000), 20261218200000, 20261218210000.

## Step 4 done 2026-12-18 (7162bd960..d391bb135): four voices were mostly there (editor V/⇧V, engraving layers

with stems 1,3 up and 2,4 down, MusicXML voices 3-4); added: numbered voices show their rests (Dorico default;
whole-bar rests left out of secondary voices), Dorico's voice colours as tokens, Move to voice 1-4 (Edit › Voices
› Change Voice), the overdub message names its voice. Left: merging matching rests across voices; stems normal
when a voice is alone in a bar; a MusicXML piano file numbering the left hand 3-4 (needs a sample).

## Step 2 follow-up done 2026-12-18 (d32f27596, ba3baa7c6, d94a18217): one tempo shape, `BarMarks.tempoChanges`

(a list per bar, each at an optional beat: real scores change tempo more than once in a bar; one per bar lost 44-54
changes in the corpus); note tempo marks moved by step (pieces 34→35, history 6→7); the picker offers beat
groupings and the metronome follows them; a later line opens with the common/cut time in force. 1059 unit tests.

## Review of T7 + T8 steps 1-4 (2026-12-18), before the next main push

Fixed: 1 migration 200000 guard (257d11664); 2 tempo step wrote unreadable lines (d5943f07b); 3 unknown section
pattern crashed playback (cf24e508e); 4 first-note tempo becomes the song's tempo (65bf87449); 6 opening grouping
checked (e16454f93); 7 dead exports (d05da18f8). After step 3 lands (same files): 5 harmony lines keep their words;
the editor keeps words under chords on edit (also broken on main: readDraft strips words, writeDraft writes none).

## Step 3 done 2026-12-18 (branch worktree-agent-a4817d46d687ffcff): slurs and hairpins are spans

Saved: `PieceStaff.spans`, `ChartPiece.handSpans` / `ossiaSpans` (`{ rh?, lh? }`), each `Span<BarBeat>` =
`{ kind: 'slur' | 'hairpin', voice?, from, to, hidden?, offsets?, shifts?, …options }`, `BarBeat = { bar, beat }`
(bar 1-based over the song's written bars, a pickup is bar 1; beat from the bar's start as `beatsText` writes it,
`'0'`, `'1.5'`, `'1:3'`). Slur: `side?`, `dashed?`; hairpin: `form: 'cresc' | 'dim'`, `niente?`, `words?`,
`pocoAPoco?`, `poco?`, `molto?`. Rest tokens take marks (`r/1[mf,ferm]`, voice 1). The note flags `(` `(^` `(v` `)`
`slurdash` `cresc` `dim` `/hairpin` `hpwords` `niente` `hppoco` `hpless` `hpmore` are gone from the reader.
Step: `spansOfFlags` (pieces 35→36, history 7→8, and the read-side `sharedMusicInBars`); catalog: migration
`20261218210000_content_spans.sql` (cum-va-fi, silent, voi-canta; batch `t8-spans`). Migration order for the next
main push: …200000, 210000.

Proof: 95 catalog songs (+ their published versions) through readDraft → draftMusic → notate → MEI and through
arrangePiece (unfolded) → schedule, old code on the old body vs new code on the migrated body: notes and the
scheduled sound identical for 95/95; MEI byte-identical for 94/95; voi-canta adds one hidden (not printed) dim
hairpin, see below. `npm run corpus` identical before/after (choir 320/320 whole).

Decided, as Dorico does:

- A span ends at a position. A slur's `to` is its last note's onset and the slur is drawn to that note's last tied
  note; a hairpin's `to` is the onset where it ends. Engraving uses startid/endid on the note or rest at the position
  and falls back to tstamp/tstamp2 where nothing starts (span-plan.ts).
- A hairpin or slur flag that was opened and never closed (voi-canta's closing `mp, dim`) becomes a hidden span to
  the part's last note: it printed nothing before and played to the end, and it still does; unhiding it is one click.
- Unpaired closing flags are dropped (they drew and played nothing).
- Spans move with the music when bars or time are inserted, removed, unrolled or rescaled; a span whose start or end
  falls in removed time is removed. Merging tied notes keeps span positions; retrograde mirrors spans inside it.
- The editor knows one slur (and one hairpin) per kind, layer and start position: drawing again over the same start
  replaces it. Nesting is explicit (different starts).
- Span options are span properties: Properties and the palette toggle them on the chosen slur/hairpin (or those
  starting in the selection), action `spanFlag` (`dashed`, `niente`, `words`, `pocoAPoco`, `poco`, `molto`).
- Ottava and bracket lines stay as they are: they are per-note runs, not flag pairs; pedal is already its own line.
- Marks on rests: voice 1 only (voiced rests are not written today); notate splits a gap at a marked rest so the
  rest exists to carry it.

Left: MusicXML does not read or write marks on rests, span offsets/shifts, or ossia spans; a MusicXML slur ending
where no event starts snaps to the nearest event. The editor has no command yet to put a dynamic/fermata/text on a
rest from the caret (the saved shape, reader, writer, engraving and playback take them). Ossia rests take no marks.
Rest marks in condensed staves show only on the first staff.

## Leftovers done (2026-12-18)

- Step 4: a voice alone in its bar is stemmed as a single voice (9e2909eb7); matching rests across voices are drawn once, the others written as spaces (dd822ad2c).
- Step 3: MusicXML reads and writes a rest's dynamic and fermata (this commit's successor).
  Still open from step 3: a caret command to put a mark on a rest in the editor; MusicXML span offsets/shifts and ossia spans; rest marks in condensed staves past the first.

## Step 5 done 2026-12-18 (branch worktree-agent-a170fb060f52d437c): text styles as Dorico's

Library (`shared/lib/notation/data/paragraph-styles.json`, `character-styles.json`, `text-styles.ts`): Dorico's 21
paragraph styles, each with its parent (`paragraph.defaulttext` at the root, `flowtitle` under `title`, the inner and
grid staff labels under `stafflabels`), plus the four kinds Dorico draws with font styles: `paragraph.tempo` (bold),
`paragraph.rehearsalmarks` (bold, border), `paragraph.lyrics`, `paragraph.chordsymbols`. Fields kept: `font`
(`serif` for Academico, `sans` for Source Sans Pro), `size`, `sizing` (`absolute` | `staff`), `align` (`left`,
`centre`, `right`, `outside`), `bold`, `italic`, `underline`, `strikethrough`, `border`. Character styles: one per mix
of bold, italic, underline, strikethrough (15, `character.bold-italic`…), no parents, as Dorico's.

Saved: `ChartPiece.styles?` (also in versions' music) and `LayoutFormat.styles?` (replaces `text`), each
`{ paragraph?: ParagraphStyle[], character?: CharacterStyle[] }` holding only changes by id or new styles with a
`name`. Resolution: built-in, then the song's changes, then the layout's, then the parent chain. A staff or system
text names its paragraph style (`tpara:<id>`, absent = Default Text) and holds character runs (`tchar:<id>` over
the whole text, `tchar:<id>@<from>-<to>+…` for a range). The note words `tbold` `titalic` `tunder` `tstrike` are gone.
Step `textStylesOfFlags` (pieces 36→37, history 8→9, the read-side `sharedMusicInBars`, versions inside songs,
`newLayout`): each text's flags become the one character style with those flags; a layout's `text` becomes
paragraph changes (title → Title, credits → Composer, words → Lyrics, chords → Chord symbols, tempo → Tempo and
Default Text, since the old tempo size and font also drew staff text and expressions).

Catalog: no song holds text flags or a layout `text` (counted in the snapshot: 0 texts at all), so no content
migration. The piece schema changed (`styles`, layouts' `styles`), so `20261218215000_content_schemas_text_styles.sql`
(generated); ajv: all 635 snapshot bodies pass it, a body with styles passes, a body with a layout `text` is refused.
Migration order for the next main push: …210000, 215000.

Proof: catalog MEI (96 songs + 1 version, readDraft → draftMusic → notate → scoreToMei with title and credits),
before (38b4e5426) vs after: 96/96 byte-identical; romashki throws the same error on both (already broken before this
step). A synthetic song with every flag mix plus box, erase, below and system text: old code on the flagged body and
new code on the stepped body give byte-identical MEI.

Decided, as Dorico does:

- Only staff and system text name a style per item (Dorico's text items). Tempo, rehearsal marks, lyrics, chord
  symbols and the header use their kind's paragraph style, changed in the song's or layout's library (Dorico's font
  styles work the same way: per kind, in the library).
- Box, erase, below and system stay item properties (Dorico's Properties: Border, Erase background, Above/Below).
- The editor's B/I/U/S keys and menu items keep their place and toggle the whole text's character style; Erase and
  Below are text flags; Edit › Text › Paragraph style lists every style (built-in names in en and ru, song styles by
  their name). The layout panel's text rows write paragraph changes on the layout; a sixth row, Text and expressions,
  edits Default Text.
- Engraving: staff text writes weight, style, size (as a percentage of Default Text), alignment (`halign`) and font
  (a `font-sans`/`font-serif` class) from its resolved style; whole-text underline/strikethrough stay classes on the
  dir; a ranged run with a decoration or font is a `rend` whose id names them and the drawing styles that tspan.
  Tempo, rehearsal marks, lyrics (`syl`) and chord symbols take weight and style from their paragraph style; their
  sizes and fonts still come from the page-text scale and CSS variables, now resolved from the styles.
- MusicXML: `<words>` writes font-weight, font-style, underline, line-through, font-size (when not 12) and justify
  from the resolved look; reading maps the four flags to the character style and a font-size/justify pair to the
  built-in paragraph style with that size and alignment, if one has it.

Left: no Library dialog to create or edit styles (the saved shape, reader, resolution and engraving take them);
ranged character runs are not typed in the editor (its text field is plain) and MusicXML writes only the paragraph
look for them (several `<words>` in one direction are not read as runs); the page header (Verovio `pgHead`) takes
size and font, not weight or alignment; absolute and staff-relative sizes are drawn alike inside the music; per-item
styles for tempo, rehearsal marks, lyrics and chord symbols; text frames and tokens wait for step 6.

## Step 6 done 2026-12-19 (branch worktree-agent-a92e10a4bf8d83159, ce0dd04cc): pages as Dorico's

Saved: `LayoutFormat.pages?: { templates?: PageTemplate[], overrides?: Record<page, { template }> }`;
`PageTemplate { id, kind: 'first' | 'default' | 'custom', name?, frames: PageFrame[] }`;
`PageFrame { id, kind: 'music' | 'text', box: { left?, right?, top?, bottom?, width?, height? } (mm from the
margins), text?, style? (a paragraph style id) }`. Built-in (`shared/lib/notation/page-templates.ts`, Dorico's
Default Full Score set, points turned to mm): First = title (`{@flowTitle@}`, Title), lyricist (left,
`{@lyricist@}`), composer (right, `{@composer@}` + `{@arranger@}`), copyright (foot), music; Default = page number
(`{@page@}`, Page Number, outside), music; Title page and Blank page as custom templates (no music frame). A
template saved under a built-in id replaces it; others are the song's own. Tokens: flowTitle, projectTitle,
flowSubtitle, composer, lyricist, arranger, copyright, layoutName, page. A frame break is the bar mark
`frameBreak`, token `{frame}` (was `pageBreak` / `Page`). `barsPerLine` and `pageNumbers` are gone.
Step `framesOfPageBreaks` (pieces 37→38 `pageBreaksBecomeFrames`, history 9→10, the read-side
`sharedMusicInBars`, versions inside songs, `newLayout`): `Page` → `{frame}`; the score layout's bars per system
cut each line evenly into lines of at most that many bars (harmony lines cut alike, keyed by the new indices);
every layout loses `barsPerLine`; `pageNumbers: 'none'` becomes a Default template without its page-number frame.
Older steps still know the `Page` token (`WRITTEN_PAGE_BREAK`), since they run before this one.

Catalog: no song holds `Page`, `barsPerLine` or `pageNumbers` (counted in the snapshot), so no content migration.
Schemas: `20261219010000_content_schemas_pages.sql` (generated); ajv: all 635 snapshot bodies pass, a body with
templates and overrides passes, `barsPerLine` and `pageNumbers` are refused. Migration order: …215000, 20261219010000.

Proof: catalog MEI (96 songs + 1 version; readDraft → draftMusic → notate → scoreToMei with title, credits and the
song's styles), base fefff94eb vs this branch with the frames of each song's First and Default pages: after
removing `<pgHead>`/`<pgFoot>` the MEI is byte-identical 96/96 (romashki throws the same error on both, broken
before). What the frames add, the same for every catalog song (none has layout pages, styles or a copyright):
`<pgHead func="first">` title centre/top 231%, lyricist left/middle 100%, composer + arranger right/middle 100%;
`<pgHead func="all">` the page number right/top 77% with id `pf-all-page-outside`. Changed by design, seen in
Verovio: before, the header was Verovio's own (`header: auto`): title x-large, every credit stacked on the right
and the words credits moved left by `creditsAside`; page 2 on showed "– 2 –" centred at the top; `footless`
removed the auto footer. Now the header is the templates' frames (`header/footer: encoded`): sizes from the
paragraph styles (relative to Lyrics, Verovio's base for running text), lyricist and composer side by side, page
numbers on the outside (odd pages right; `numberPage` puts them left on even pages and writes the real number),
a copyright in the foot when the song has one. The first system starts slightly higher on page 1 (2338 vs 2383
in Verovio units for cum-va-fi). Checks: tsc -b, lint, unit 1126 passed (10 expected fails), laptop + phone 166 passed.

Decided, as Dorico does:

- System breaks are the song's written lines, as they already were: the editor's System break (`newLine`), the
  MusicXML `new-system`, the page view's systems. No second system-break mark; bars per system became lines.
- Frame breaks start a new page in the page view (as before) and now in the engraver too: `pageGraphics` engraves
  runs of bars (`scoreToMei` takes `bars: { from, to }`), a run ending at a frame break or at a page whose template
  is not Default; that page's template is the run's `func="first"` head. A page whose template has no music frame
  (Title page, Blank page) is drawn with its frames only and the music moves on to the next page.
- Parts ignore frame breaks (Dorico's breaks are per layout; the full score's do not reach the parts).
- The page view draws a page's text frames (`SheetPage` `frames`), the First page's title and credit frames still
  through the rich title block (`SheetTitle`, `PageCredits`, the editor's heading).
- Editor: Layout › Pages › Page template: a page number and its template (First, Default, Title page, Blank page,
  the song's own), the list of overrides with Reset. Frame break in the bar palette and in the Score menu › Bars
  (en "Frame break", ru "Разрыв фрейма").

Left: inserted pages (`InsertedPage`), image and blank-staff frames, the worksheet and text-page templates, a
dialog to edit a template's frames; music-frame boxes are saved but Verovio still sets the music's top from its
own header height; frame text boxes place frames (head or foot, side, row) but Verovio stacks rows by its grid;
the engraver does not honour written lines as systems (it balances systems itself, as before; changing that
changes every catalog song's MEI); a tie, slur or ottava crossing a frame break or overridden page is cut there;
the phone page (one scrolling page) still shows only the copyright at its foot.

## Step 7 saved shape (written 2026-12-19, before code)

Read: Dorico `DATA_MODEL.md` §3 (a player's `instruments[]`; a section player can divide; Dorico inserts instrument
change labels when the player switches), §4.1 (`flowPlayerInstruments[].staveStreamInfos[]`: each instrument owns its
own stave streams, a divided staff's extra streams carry a `divisiIndex`); `LAYOUT_OPTIONS.md`
`playerInstrumentTransitionOptions` (`shouldInsertTransitions` true, `instrumentChangeLabelType` kTo,
`showWarningLabels` true, `showInstrumentChangeLabelAtStartOfFlows` false in the full score) and `divisiLayoutOptions`
(`showDivisiLabels` true, section names and numbers shown in the score, not in parts, `divisiStaveGapType` kStave);
`paragraph.instrumentchangelabels` (Academico, 12 staff-relative, left); `Edit.AddDivisi`. Sibelius
(`EDITING_BY_OBJECT.md` 4.17, `NOTATIONS.md`): an instrument change is an object placed at a note that changes sound,
name and clef, with a warning "To …" at the last note of the previous instrument (`text.staff.instrumentchange` and
`…warning`). MuseScore 4 (from its source, `engraving/dom/instrchange.*`, `part.h`): a Part keeps
`InstrumentList`, a map tick → Instrument, and an InstrumentChange element at the tick switches it; divisi is done
with extra (hidden-when-empty) staves. Chosen: Dorico's model (each instrument owns its staves, the switch follows the
music, no saved change mark), not MuseScore's (one staff whose instrument changes by a mark).

1. **Instruments.** `Player.instruments: readonly PlayerInstrument[]` (1 to 8) replaces `Player.instrument` and
   `Player.staves`: `PlayerInstrument { instrument: Instrument, staves: readonly StaffId[], name?: StaffName,
divisi?: Divisi }`. The first is the player's opening instrument (today's instrument and staves). Each
   instrument's staves are ordinary staves of the song (`staves[n]`, Dorico's instrument stave streams) holding that
   instrument's music. `playerStaves(player)` lists all of them (instruments in order, each with its division staves).
   No bar mark for the switch (the plan's `instrument?: { player, index }` is dropped, as Dorico saves none): in a
   layout that allows instrument changes, a player whose instruments each have the same number of single staves at
   the same transposition is drawn on its first instrument's staves; from each bar where another instrument's music
   starts, that instrument's music is drawn there with its clef, its name above the staff at the change and
   "To <name>" above the previous instrument's last note (Dorico's kTo label and warning). If two instruments sound
   in the same bar, the player keeps a staff per instrument in that layout. Layout option
   `LayoutFormat.instrumentChanges?: 'allow' | 'ownStaff'` (Dorico's Layout Options › Players › Instrument changes:
   allow instrument changes, the default, or show each instrument on its own staff).
2. **Divisi.** `PlayerInstrument.divisi?: { staves: readonly SingleStaff[], changes: readonly { bar: number,
parts: number }[] }` on a section player's one-staff instrument: `staves` are the extra division staves 2..N
   (ordinary staves of the song right after the home staff, Dorico's extra stave streams with divisiIndex 1..);
   `changes` are Dorico's divisi changes in bar order: from `bar` (1-based written bar, as spans' `BarBeat.bar`) the
   staff is divided into `parts` (2..N) or back in unison (`parts: 1`). Song text: each division staff is a staff's
   notes text over the whole song like any other (rests outside the divided bars); the changes are fields of the
   player, not tokens. Engraving (Dorico's divisiLayoutOptions defaults): division staves are drawn only in systems
   where divided (MEI `scoreDef@optimize`, Verovio hides the staves with nothing to play), the home staff shows
   "div." at a divisi change and "unis." where it returns, the division staves are labelled "2.", "3."… (section
   numbers); outside divided bars a division staff's music is not drawn. Playback plays every staff.
3. **Step** `instrumentsOfPlayers` (pieces 38→39, history 10→11, the read-side `sharedMusicInBars`, versions inside
   songs): each saved player `{ instrument, staves }` becomes `{ instruments: [{ instrument, staves }] }`. newLayout
   holds no players: nothing to move there.
4. **Catalog:** one body holds players (`silent`, its Choir version): a content migration rewrites it by the same
   step, guarded by the row's version, backed up in `private.content_rollback` and under
   `piano-data/archive/backups/database/2026-12-19-player-instruments/`.

## Step 7 done 2026-12-19 (branch worktree-agent-a105ba06038f60281): instrument changes and divisi as Dorico's

Saved (as the step-7 saved shape above): `Player.instruments: PlayerInstrument[]` (`{ instrument, staves, name?,
divisi? }`, 1 to 8) replaces `instrument` and `staves`; `divisi: { staves, changes: { bar, parts }[] }` on a one-staff
instrument; `LayoutFormat.instrumentChanges?: 'allow' | 'ownStaff'` (default allow). `playerStaves(player)` lists a
player's staves (each instrument's, then its division staves). Step `instrumentsOfPlayers` = pieces 39→40
(`playersHoldInstruments`) and history 11→12, after develop's key-rename step 38→39 / 10→11; also in the read-side
`sharedMusicInBars` and versions inside songs (newLayout holds no players).

Catalog: one body held players (`silent`, its Choir version). Migrations: `20261219200000_content_schemas_instruments.sql`
(generated; numbered after develop's 150000-190000 schema migrations, which replace the whole schema table, so it must
run last) and `20261219200100_content_player_instruments.sql` (the step's output for `silent`, guarded by version
`398c4d272018e99c`, batch `t8-instruments` in `private.content_rollback`, fails if any piece still holds player
`staves`); backup `piano-data/archive/backups/database/2026-12-19-player-instruments/`. ajv: all 635 snapshot bodies
pass with `silent` migrated (634 + the old `silent` refused before), a body with divisi, a second instrument and
`instrumentChanges` passes, `instrumentChanges: 'never'` is refused. Not applied.

Proof: catalog MEI (96 songs and versions; parsePieceRecord → readDraft → draftMusic → notate(score layout) →
scoreToMei, catalog content kept), base 92dddb21a (and again e244230a7 after the last rebase) vs this branch with the layout words passed: 96/96 byte-identical, no
errors; with `silent` migrated by the step: 96/96 identical. Tests: the step and its store carry-forward
(`instruments-step.test.ts`, `steps.test.ts`), reading players with instruments and divisi (`players.test.ts`), the
engraving of an instrument change and of a divisi passage, MEI included (`files/model/instrument-changes.test.ts`),
playback of each instrument's and division's staff (`arrange-piece.test.ts`), the editor's instrument and divisi
edits (`edit-score/model/instruments.test.ts`). Seen in Verovio: the division staff is hidden in systems where the
staff is not divided, "To Piccolo" over the flute's last note, "div." at the change. Checks: tsc -b clean, lint (two literal-string errors in develop's `MarkKeys.tsx`,
not this step's; cycles clean), unit 1183 passed (10 expected fails), laptop + phone 166 passed.

Decided, as Dorico does:

- The switch follows the music, no saved mark: in a layout that allows changes, a player whose instruments have the
  same number of single staves at the same transposition is drawn on its first instrument's staves; from each bar
  where another instrument's music starts, that music is drawn there with that instrument's clef, its name above the
  staff at its first note ("Piccolo", `paragraph.instrumentchangelabels`) and "To Piccolo" over the previous
  instrument's last note. If two instruments sound in one bar, or staff counts or transpositions differ, the player
  keeps a staff per instrument in that layout. No label at the start of the flow (Dorico's full-score default).
  MusicXML export keeps a staff per instrument (no `<instrument-change>` yet).
- Divisi: a section player's one-staff instrument divides by divisi changes; division staves are ordinary staves
  right after the home staff, named "2.", "3."…; outside divided bars a division staff is blank, and the MEI asks
  Verovio to hide staves with nothing to play (`scoreDef optimize`, toolkit `condense: encoded` + first page when
  hide-empty is Never: unchanged for songs without divisi). "div." at a divisi change, "unis." where it returns.
- Playback: every instrument's and division's staff plays from its own music (the app has only the piano sound for
  staves, so each instrument sounds as piano; per-instrument sounds wait for samples).
- Editor: Players › a player's menu › Add instrument (the instrument list; a new staff after the player's staves),
  Move instrument earlier, Remove instrument (its staves go); Score menu › Divisi (on a section player's staff, for
  the chosen bars): Divide into 2, 3, 4, and Unison. Layout › Instrument changes: Allow instrument changes / Each
  instrument on its own staff. Strings in en and ru (ru: «Взять: Piccolo», div., unis., «Divisi», «Унисон»).

Left: with divisi in a song, Verovio's optimisation also hides any other staff with nothing to play in a system, and
draws a system divider; the staff label shows the player's first instrument, not the one in force at the system
start; no section labels "1." on the home staff, no custom section names, no nested divisi; labels are drawn in
Verovio's italic for `dir`; no command to insert an instrument change by hand (not needed, as Dorico); a song with
instrument changes exports to MusicXML one staff per instrument.

## Step 8 saved shape (written 2026-12-19, before code)

Dorico (research/dorico/data-model/DATA_MODEL.md §4; options/LAYOUT_OPTIONS.md): a project holds flows, each "a
complete section of music for a number of instruments" with its own time and key signatures, tempo, bar numbering and
notation options (`flow.notationOptions`); `flowInfo` holds a flow's title and credits (`{@flowTitle@}`);
`flowPlayers[]` says who plays. Players, instruments, layouts and the library stay at the project level. Layout
options: `flowBreakBehaviour` (`kStartNewPageForFlows` in scores and parts, `kNoFlowBreaks` in custom layouts),
`flowHeadingBehaviour` (`kAlwaysInsertHeadings`), `firstPageBehaviour` (`kUseFirstPageForFirstFlowOnly`),
`flowFirstSystemIndent`. Bar numbers restart in each flow. Our word: "Movement", ru «часть»; the code name is `Flow`.

- **Song level:** `players`, `groups`, `layouts`, `styles`, credits and title, `recording`, `lyricsOn`, `leadSheet`,
  `harmonies`, `versions`. **Flow level:** `key`, `meter`, `timeSymbol`, `grouping`, the tempo fields, `pattern`,
  `lines`, `staves`, `hands`, `ossia`, `handSpans`, `ossiaSpans`, `lyrics`, `words`, `pedal`, `header`, `notation`.
- `Flow { id ('f1', 'f2'…), title?, players? (omitted = every player), music }`; a song body is `{ …song-level,
flows: Flow[] }`, at least one flow.
- Layouts gain `flows?` (omitted = every flow), `flowBreak?: 'page' | 'none'`, `flowHeading?: boolean`.
- Step (pieces +1, history +1): today's body moves into `flows: [{ id: 'f1', music }]`; the `movement` bar mark
  splits a song into flows at that bar, each taking the bar's section label as its title.

## Step 8 done 2026-12-20 (branch worktree-agent-a1b7fbc7544114bd4): songs hold movements, as Dorico's flows

Saved: every song body, saved song, saved version, published version, history moment, shared link and folder song
is `{ …song-level fields, flows: [{ id, title?, players?, music }] }` (`FLOW_FIELDS` in `types.ts` list the
flow-level fields; `savedMusic`, `savedPiece`, `readSavedMusic` in `flows.ts`). `LayoutFormat` gains `flows`,
`flowBreak`, `flowHeading`. The `Mvt` token and `BarMarks.movement` are gone: a movement is a flow, not a bar mark.

In memory a song shows one movement at a time (`ChartPiece.flow?: FlowFocus { id, title?, players?, before: Flow[],
after: Flow[] }`): the flat fields are the movement shown, the others wait in `before`/`after`, nothing held twice. A
song of one untitled movement `f1` holds no `flow` at all, so every reader, the engraver, playback and the editor see
it exactly as before. `focusFlow`/`focusPiece` show another movement; `songFlows`/`flowCasts` list them.

Step `songsHoldFlows` = pieces 41→42 and history 13→14 (`flowsOfMusic` wraps, light, in the read-side
`sharedMusicInBars` too; `movementsSplit` splits at `Mvt` with the editor's own draft (`flow-split.ts`: bars between,
key, meter and tempo in force at the split become the movement's), run in the stores' steps and in `readSharedSong`;
the split stays out of `sharedMusicInBars` because the draft reader would close a cycle through the pattern book).
Versions inside songs move too. `newLayout` holds no song: nothing to move. The stores now write through
`write: savedPieces` / `savedHistory`; `musicOfSaved` reads only the flows shape (old saves reach it by the steps).

Catalog: no song held `Mvt`; all 95 chart songs (and `silent`'s Choir version) move into one movement. Migrations:
`20261220010000_content_schemas_flows.sql` (generated after develop's 240000 French clef schema) and
`20261220010100_content_flows.sql` (bodies from `flowsOfMusic` on the snapshot, each guarded by its version, `silent`
by its body as develop's 230000 ru-word migration leaves it; batch `t8-flows` in `private.content_rollback`; stops if
any non-progression piece lacks `flows`); backup `piano-data/archive/backups/database/2026-12-20-flows/`. ajv: all
635 snapshot bodies pass with the 95 migrated (the 95 old bodies are refused), a two-movement body with layout
options passes, empty `flows` and an unknown `flowBreak` are refused. Not applied.

Proof: catalog MEI (96: 95 songs + `silent/choir`; parse → musicOf → readDraft → draftMusic → notate(score layout)
→ scoreToMei), develop 26116ab1e vs this branch: 96/96 byte-identical, no errors; with the migrated bodies: 96/96
identical, and each migrated body parses to the same piece as the old one. Tests: `flows-step.test.ts` (the step,
the split, the store and history carry-forward, the write), `flows.test.ts` (focus, add, rename, move, delete,
split, saved catalog body), `layout-flows.test.ts`, `files/model/movements-files.test.ts` (MusicXML per movement,
movement titles read). Checks: tsc -b clean, lint on the changed files clean, cycles clean, unit 1234 passed (2
expected fails). Browser suites not run (the owner's rule: once before main).

Built, as Dorico:

- **Player:** a Movement page in the player's settings when a song has several (the `flow` search param, kept with
  the others; choosing one clears `bar` and `loop`); the player opens the first movement when none is chosen, and
  everything in it (score, playback, practice, loops) is that movement.
- **Editor:** Players › Movements list (show, New movement, Rename, Move earlier/later, Delete), the caret in the
  movement shown (switching puts it at the start); New movement in the bar palette now splits the
  movement at the chosen bar into a new one. Undo crosses movements (the draft holds the focus).
- **Export:** PDF/pictures engrave each movement on its own (bar numbers afresh), each later movement from a new page
  with its title as the First page's heading (none when `flowHeading` is false), page numbers running on; a layout's
  `flows` chooses which. MusicXML: one file per movement in a zip, `work-title` the song, `movement-title` the
  movement. Import: a file whose `movement-title` differs from its `work-title` gives the movement its title.
- Strings: en "Movements", "New movement", "Movement {{n}}", "Movement title"; ru «Части», «Новая часть», «Часть
  {{n}}», «Название части».

Left: `flowBreak: 'none'` still breaks the page (movements are engraved apart, so two cannot share a page yet); no
flow-heading page template frame of its own (a later movement's heading is the First template's title); a movement's
`players` is saved and read but no layout or engraving leaves non-playing players out yet, and the editor has no
control for it; practice progress, annotations and loops are still counted per song, not per movement; MIDI and audio
export the movement shown, not every movement in order; a MusicXML opus or several files do not import as one song of
movements; the page view and the player's score show one movement (no joined view); a lesson example edits only its
one movement; per-movement credits (`header`) show only the first movement's in the title block.

## Step 9 saved shape (written 2026-12-19, before code)

### The reference apps

- **Sibelius** has File › Versions, which keeps whole snapshots and a Compare command that lists the differences.
- **Dorico** keeps no versions inside a project. Its nearest idea is flows and layouts sharing one set of music.
- **MuseScore** keeps none either.

Our versions are a teaching feature: a simpler arrangement, a choir's edition, a learner's own changes. So the model
follows Dorico's principle that music is written once and shared, and keeps Sibelius's Compare as the way to show the
difference.

The app already stores harmonies this way: `Harmony.lines` replaces bar lines by index over the original.

### Today

- A song's `versions?: PublishedVersion[]` hold `{ id, name, music: PieceMusic }`, each a whole copy.
- The learner's saved versions sit in the store's `versions: Record<PieceId, PieceMusic>` and `SongVersions.list`
  (`SavedVersion.music?`), also whole copies.

### End shape (as designed)

```ts
interface MusicChanges {
  readonly fields?: Partial<Pick<FlowMusic, 'key' | 'meter' | 'tempo' | 'pattern' | 'leadSheet' | …>>
  readonly lines?: Readonly<Record<number, string>>                      // replaced bar lines, as harmonies
  readonly staves?: Readonly<Record<number, Readonly<Record<number, string>>>> // staff → bar → that bar's notes text
  readonly hands?: Readonly<Partial<Record<'rh' | 'lh', Readonly<Record<number, string>>>>>
  readonly spans?: …                                                     // spans wholly inside a changed bar go with it
  readonly added?: …                                                     // staves or players the version adds
}
interface PublishedVersion { readonly id: string; readonly name: LocalText; readonly from?: string; readonly changes: MusicChanges }
// SavedVersion.music → SavedVersion.changes; store.versions: Record<PieceId, MusicChanges>
```

`from` is either the original (the default) or another version's id, with no cycles.

### Behaviour

- **Reading:** a version is its source with its changes applied, bar by bar. A change to the original shows in every
  version that left that bar alone.
- **Saving:** saving a version stores the bars that differ from its source; a bar back to the source is dropped.
- **Compare** (Sibelius): the version list shows how many bars differ, and the score can mark changed bars.
- **The original moves:** bars inserted or deleted in the original renumber the versions' bar keys. Inserting and
  deleting bars therefore renumber every version, and the bar-structure edits apply that to versions too.

### Step

- Each whole-copy version becomes its difference from its source, checked to read back to the same music. A version
  that fails the check keeps its whole music as `changes` covering every bar, so nothing is lost.
- pt-pieces +1, pt-history +1, and the learner store's steps.
- A content migration for the catalog's published versions (backup first). The schemas migration comes before it.

## Step 9 done 2026-12-20 (branch worktree-agent-a3243c24039ae27f1): versions share their music

Saved: a version is its changes over the music it comes from, never a whole copy. `MusicChanges` (`types.ts`):
`set`/`cleared` for the song-level fields (title, leadSheet, lyricsOn, players, groups, layouts, styles, playback),
`movements` (the version's flow casts, only when they differ), and `flows: { [flowId]: FlowChanges }`, where a
`FlowChanges` has `set`/`cleared` for the whole flow fields (key, meter, tempo, words, lyrics, notation, spans…),
`lines` (`{ length?, at: { [line]: text } }`, as `Harmony.lines`), `staves` (`{ length?, at: { [staff]: { set?,
cleared?, notes?: { length?, at: { [bar]: text } } } } }`), `hands`/`ossia` (`{ cleared?, rh?, lh? }`). Bars are the
notes text split at `|`, so diff and apply are exact inverses. `PublishedVersion { id, name, from?, changes }` (`from`
another version's id; cycles and unknown sources are refused); `SavedVersion.changes`; the store's
`versions: Record<PieceId, MusicChanges>`.

Code: `music-changes.ts` (pure JSON: `changesBetween`, `changesApplied`, `checkedChanges`, `wholeChanges`,
`changesRenumbered`/`barsMoved`, `changesOf` the reader, `versionBodies` for the schema check), `version-changes.ts`
(typed: `versionChanges`, `musicWithChanges`, `versionMusic` cached per changes and source, `publishedMusic`,
`versionRenumbered`), `versions-step.ts`. Readers resolve with their source: `selectVersion` (the catalog entry),
`selectVersionMusic` (a saved version: the personal song or the catalog entry; `built:x`: the published version),
`publishedVersionMusic`; writers diff against it (`saveMusic`, `restoreMoment` via `catalogChanges`,
`addMusicVersion`/`saveVersionMusic` via `selectVersionSource`). The original moving: `originalWith` (the content
editor) and a personal song's `saveMusic` renumber their versions' bar keys by aligning the old and new bars (LCS per
line list, staff and hand), so a bar inserted or deleted in the original moves every version's changed bars with it.

Step `versionsShareMusic` = pieces 42→43: the store's `versions` (catalog songs, whose music the store does not hold)
become `wholeChanges` (every bar, so nothing is lost); `songVersions` of a personal song become their real difference
from the song, checked to read back; `built:*` copies become whole changes. `versionsOfMusic` runs in
`sharedMusicInBars` (catalog bodies not yet migrated read as before). **pt-history stays 14:** moments are snapshots
of one song at moments in time; a difference over a song that keeps changing would make old moments read differently,
so their shape does not change and no step is needed (a deliberate change from the design's "pt-history +1").
Also fixed on the way: `songMusicOf` dropped develop's new song-level `playback`, so saved songs lost it.

Compare (Sibelius): the version list's second line counts the bars that differ from the version's source ("Choir
(SATB)": "Soprano, Alto, Tenor and Bass · 12 bars differ"; your score "Your score · 3 bars differ"; an edited
published version against the published one), from `draftChanges` (notes and chords per bar). en "{{count}} bars
differ", "No bars differ"; ru «{{count}} такта отличаются» (one/few/many), «Все такты совпадают».

Catalog: one body holds a version (`silent`, Choir). Migrations: `20261220020000_content_schemas_versions.sql`
(generated after develop's playback, modal keys and senza misura schemas) and `20261220020100_content_versions.sql`
(the step's body, guarded by version `c857151e9b733d8e`, batch `t8-versions`, stops if any piece keeps a version as a
whole copy); backup `piano-data/archive/backups/database/2026-12-20-versions/`. ajv: all 96 snapshot piece bodies pass
with `silent` migrated, the old `silent` is refused, a version `from` another passes, a non-numeric bar key is
refused. Not applied.

Proof: catalog MEI (96: 95 songs + `silent/choir`; parse → musicOf / publishedMusic → readDraft → draftMusic →
notate(score layout) → scoreToMei, the real snapshot), develop vs this branch: 96/96 identical, no errors; with
`silent` migrated by the step: 96/96 identical. Tests: `music-changes.test.ts` (only changed bars kept, a fix to the
original shows through, song fields, new staves and movements, whole changes, the reader, renumbering),
`versions-step.test.ts` (the step, the v42 carry-forward keeping the old save, catalog bodies read as changes, `from`,
broken changes refused), `compare-versions.test.ts`, and the updated store, flows and saved-version tests.

Left: the score does not yet mark the changed bars (Compare shows the count only); a catalog update does not renumber
the learner's own changes of that song (the old catalog music is gone by then); renumbering follows bars within a
staff, not staves inserted or removed in the original; spans move with their staff as a whole field, not with the
bars they lie in; the editor has no "New version from this version" (`from`) command yet; moments stay whole.
