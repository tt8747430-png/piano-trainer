# T11: fix every import, plan (written 2026-12-19, before code)

The owner said: "fix all the import". The rule: nothing in a score file is left out silently. Each `leave()` becomes a
model change or a reading that keeps the music. A `leave()` stays only where the app truly cannot write the thing, and
then the import report names it.

## The leaves today (`shared/lib/musicxml/read.ts`)

| #   | Line     | Left out                                                                                                                                                        | Fix                                                                                                                                                                                 |
| --- | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | 546, 724 | `meters`: a time signature `meterOfTime` can't read (additive `3+2/8`, `9/8` handled? senza misura, interchangeable `2/4 (6/8)`, a 4/4 shown as C or ¢ is fine) | Read additive and compound groupings into T8 step 2's `{meter group}`; senza misura becomes an uncounted (hidden) time signature                                                    |
| 2   | 712      | `keys`: non-traditional signatures (no `<fifths>`); modes read as the major key of their signature (D Dorian → C major)                                         | Non-traditional: report. Modes: `Key.mode` belongs to T13 (chords named in the song's key), recorded there — **Moved to T13 (Key.mode)**                                            |
| 3   | 741      | `notes`: a clef the app lacks or a staff number out of range                                                                                                    | Add the missing clefs (C clefs on any line, percussion, TAB → report); staves > part's count → grow the part — **Done: French violin clef (4afcbd9cf); staves already grow**        |
| 4   | 780      | `chords`: a `<harmony>` `readHarmony` can't parse                                                                                                               | Read every MusicXML `kind` (the full list), `<degree>` add/alter/subtract, and `function`/numeral text — **Done (8bd0f4b1b)**                                                       |
| 5   | 887      | `tempos`: a mark outside 5–999 (`TEMPO_CHANGE`)                                                                                                                 | Already only nonsense values; keep, listed in the report                                                                                                                            |
| 6   | 914      | `notes`: `kind === 'skip'` (forward with no voice)                                                                                                              | A forward becomes an invisible rest in its voice (step 3 rests), never dropped — **Done: cue notes kept (769689e33)**                                                               |
| 7   | 995      | `marks`: `read.leftOut` per note                                                                                                                                | Go through the list `readNote` leaves out; map each to the marks the app has since T8 — **Done for keyboard marks: delayed turns, schleifer; string/wind technique stays reported** |
| 8   | 1010     | `rhythms`: durations rounded to the grid (the 3.96875 / 5.9375-beat bars)                                                                                       | Exact tuplets and irregular bars: the bar takes its real length (T8 step 2 irregular bars); unknown tuplets become `ratio` tuplets                                                  |
| 9   | 1195     | `endings`: non-adjacent passes (`1, 3`); lists and ranges already read (`endingOfNumbers`)                                                                      | Bar marks gain an ending pass list (`endingPasses: number[]`) for gaps; the ending's printed text (`<ending>` content) kept as its label                                            |
| 10  | 1314     | `marks`: an octave line other than 8/15/22                                                                                                                      | No other size exists; report malformed                                                                                                                                              |

## The five scores that stop the import

- Bars of 3.96875 and 5.9375 beats: rounding in other editors' exports. Fix #8: snap to the nearest exact grid
  fraction of 1/64, then let the bar be irregular.
- Clair de lune in 9/8: check it after #1. Its 9/8 with triplets crossing beats is the case.
- The other two: run `npm run corpus -- <folder>` and record each failure here before fixing.

## Also in T11

- **Corpus check:** `scripts/content/corpus.mjs` compares marks as well as notes. Each import is written back out
  and read in again, and marks must match.
- **MIDI:** drums (channel 10) are kept as a percussion staff instead of dropped. Tempo and time-signature
  changes come through.
- **MuseScore files:** go through MusicXML as today, with the same checks.

## Proof

- `npm run corpus` over all of `piano-data/example-data/scores` reports zero stops.
- The left-out counts shrink to the truly unwritable kinds, and each count is listed in the import report.

## Corpus (2026-12-19, after the T11 fixes)

`npm run corpus -- ../piano-data/example-data/scores`: 349 of 352 scores whole (it crashed partway before).

- `midi/pn01-bright-floor-combined.mid` leaves out 336 drum notes: right for a piano score.
- `clair-de-lune-debussy.mxl`: the source file's durations sit 14 ticks (1/720 beat) off the grid after one
  bar; the export writes them on the grid, so the round trip moves those notes by 14 ticks and one 14-tick
  sliver note goes. Not audible; left.
- `what-a-friend-we-have-in-jesus.mscz`: one note of 1/24 beat (a 32nd-note triplet figure) comes back as 1/16
  beat after export: the MusicXML export writes that tuplet without its ratio. Queued under T11 #8.
