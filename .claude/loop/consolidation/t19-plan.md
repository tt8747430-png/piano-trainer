# T19 — Magnetic Layout

Sibelius's Magnetic Layout (research: `piano-data/example-data/research/sibelius/engraving/ENGRAVING_RULES.md`
§ Magnetic Layout, 109 object types with factory traits): every mark avoids collisions by default within a freedom
per type (articulations move only vertically, up to 2 spaces; bar numbers only horizontally; dynamics and hairpins
line up per system in one group, at most 16 spaces apart); a minimum distance around each type; the owner's drags
apply on top; a global switch, one per type, one per item.

## Today (2026-12-20)

- Verovio places what it engraves and keeps it off notes and staves. `toolkit.ts` already maps our distance rules
  onto its options: `topMarginArtic`/`bottomMarginArtic`, `dynamDist`, `harmDist` (Sibelius's "minimum distance
  around object" for those types). Further options it offers and we leave at default: `slurMargin`,
  `bottomMarginOctave`, `bottomMarginHarm`/`topMarginHarm`, `lyricTopMinMargin`.
- What we draw after Verovio has no collision check: `svg-jazz.ts` (jazz articulations), `svg-smufl-dirs.ts`
  (SMuFL directions), `drawStresses`, `svg-chord-align.ts` (chord symbols moved left/right).
- Dynamics are placed one by one: a crescendo and the dynamic that ends it can sit at two heights in one system.
- The owner's drags are kept as offsets on each mark (moves), applied after engraving.

## Baseline (2026-12-20, step 1)

All 96 catalog songs engraved as the printed score (153 pages), boxes compared in Chrome:

| Pair | Overlaps |
| --- | --- |
| lyrics × notes | 13 |
| dynamics × lyrics | 4 |
| slur × tempo | 1 |

Marks seen: 477 lyric syllables, 385 bar numbers, 180 pedal marks, 95 tempos, 21 dynamics, a few hairpins,
fermatas and arpeggios. (romashki, written as a progression, was fed raw by the probe; read as the app reads it, it engraves). The catalog is light on marks, so
step 2 is measured again on the corpus of imported scores (`npm run corpus`) before it is built.

## Closed 2026-12-24, measured on real scores

Counted in Chrome on the printed page: every kind of mark against every other and against the notes.

| Score | Before | After |
| --- | --- | --- |
| Catalog songs with words (954 syllables) | 0 | 0 |
| Two choir arrangements (2,270 syllables) | 0 | 0 |
| Chopin, Fantaisie-Impromptu (MusicXML) | 150 | 52 |
| Debussy, Clair de lune (MusicXML) | 14 | 6 |
| Pachelbel, Canon in D; Joys of Beethoven | 0 | 0 |

The cause was not missing avoidance but moves read by mistake: MuseScore writes its style's place on every dynamic and
word (77e19ea03). What remains in the Chopin is in the file itself: two hairpins and "dim." on the same notes. So the
collision pass of our own (step 2) and the switches (steps 5 and 6) are not built: nothing the app draws needs them.
Steps 1, 3 and 4 are done.

## Steps

1. **Measure.** (done, above) A corpus script (scripts/content.mjs `corpus` pattern, headless Chrome) engraves every catalog song
   and counts overlapping bounding boxes per pair of mark types. Gives the baseline and shows which of our passes
   collide. Check: a table in this plan.
2. **One collision pass for our own marks** — measured: none of the 18 catalog overlaps involve a mark we draw, so this waits for the corpus count to show one.
   Was: (`shared/ui/score/verovio/svg-magnetic.ts`): after the finishing passes,
   each mark we drew moves within its type's freedom (Sibelius's table: direction and limit) until it clears notes,
   stems, beams, staff lines it may not cross, and other marks; lower priority moves first. Pure geometry on the
   page's boxes from glyph metrics, no DOM layout. Check: unit tests on synthetic boxes; corpus count drops.
3. **Dynamics on one line per system** — done 2026-12-20 (78040208a, `svg-dynamics-line.ts`; dragged marks keep their place). Also done (9cd15e5ab): a staff with lyrics takes its dynamics and hairpins above, which is the catalog's dynamics × lyrics case.
   Was: (Sibelius's dynamics group): the dynamics, hairpins and expression words of a
   staff within a system share one baseline when no more than 16 spaces apart; a group splits under duress. Check:
   browser test on a song with p < f.
4. **Drags on top.** A dragged mark keeps the owner's offset from its magnetic position, and drops out of others'
   avoidance only if the owner turned its Magnetic off. Check: the move tests.
5. **Switches.** Layout › Magnetic layout (on by default, per layout); Engraving options › Magnetic layout, one row
   per type (on/off, minimum distance); Properties › Magnetic, per item. Saved: a `magnetic` field in the notation
   rules and a flag on a mark (pieces step with its test; content schemas). Canvas first.
6. **Verovio's own options** for the types it places: `slurMargin` and the harm/octave margins exposed through the
   per-type minimum distance of step 5.
