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
