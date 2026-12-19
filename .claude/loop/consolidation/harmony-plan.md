# Harmony — theory computed by rule, not typed

Owner, 2026-12-20: "I still don't like this, like 'voicings are done' … such things like this [NATURAL_MINOR = {
quality: {...}, numeral: {...} }] … there are a lot of cases like this in the whole codebase."

## Finding

The rules already exist: `shared/lib/music/scale-chord.ts` `scaleChords(root, kind, notes)` stacks thirds on a
scale and names each chord through `qualityWithIntervals` (`data/chord-qualities.json`); `numerals.ts`
`numeralOf(chord, key)` + `numeralText()` print `IVmaj7`, `viiø7`, `♭VI`. Yet ~35 hand-typed tables repeat them
(full table: the research report of 2026-12-20, summarised here).

| Kind | Examples |
| --- | --- |
| Computable now | next-chords `QUALITIES`, `NUMERALS`, `NATURAL_MINOR`, sign code; progression-random `CHORDS`; ladders/keys major/minor sets; `MAJOR_STEPS` ×3 (key-of-chords, key-of-notes, nashville); `MODE_FIFTHS`/`MODE_AT`/`MODE_OF_DEGREE` (3×); `GROWN_SEVENTH`; `TRIAD_INTERVALS`; voicing `DORIAN`; barry-harris `BEBOP_DOMINANT` (= scales.json); chord-drills `HOME`; WHITE/NATURAL/TunerReadout `NAMES` |
| Rule not yet written | minor-key rule (natural minor, V and vii° from harmonic: replaces `MINOR_DOMINANTS`, `onRaisedDegree`); numeral marks °/+/ø and `LOWER_TAILS` from the quality; `INTERVALS`/`INVERSIONS` by rule; up-and-back walk (typed twice) |
| Curated data → `data/*.json` | `LIKELY` + `USUAL` → one `chord-moves.json`; voicing recipes → `voicings.json` (one interpreter, no switch per name; voicing-kind reads the same recipes); `SIXTH_DIMINISHED` → scales.json; chord-parts sizes/adds; add/alteration spellings typed twice (write and read) → one table inverted |

Research: suggester-2 THEORY_ENGINE §6.1, §2.3, §11 (thirds stacked on the scale, numerals computed, progressions as
degree data); chordio THEORY_ENGINE §4; GarageBand's degree×quality table is the pattern to avoid
(_shared/…/THEORY_RULES.md §4).

## Steps (one commit each)

1. Golden tests: today's tables as expected output in C, F♯, E♭ and B♭ minor.
2. `harmony/diatonicChords(key, size)` → `{ degree, root, quality, numeral }`, and the minor-key rule.
3. `borrowedChords(key, size)`; next-chords loses its tables and only orders.
4. `data/chord-moves.json` for LIKELY/USUAL; progression-random reads it.
5. The small duplicates above.
6. `data/voicings.json` + one interpreter; voicing-kind from the same recipes; the exercise `VOICINGS` renamed.
7. Intervals and spellings by rule.

Risks: the minor-key mix needs one explicit option; double-accidental spellings (E♯, C♭, G♯ minor) tested;
`scaleChords.roman` vs `numeralText` unified; SIXTH_DIMINISHED m6 vs A5 settled before merging.
