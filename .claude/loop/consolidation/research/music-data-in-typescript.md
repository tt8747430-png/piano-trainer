# Music data written as TypeScript (inventory, 2026-12-18)

Asked by the owner on 2026-12-18 ("a lot of our content actually is baked up in TypeScript … chord qualities and
other voicings … scales, voice kind, note namings … we should refactor this"). Read-only audit of `src/` by an
Explore agent; counts from loading the modules or `grep`. Not yet checked line by line in the main session:
treat the line numbers as pointers.

Already data (content kinds in `content_items`, checked by `app/content/content-json-schemas.ts`): progressions,
patterns, exercises, styles, figures, pieces, lessons, courses, collections, journeys, templates, the catalog.

## Facts found: tables still in TypeScript

| Table                                                                                                                      | Holds                                                                 |          Entries | Engine depends on it                                                  | Ids as a type            | Editable without a release?            |
| -------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- | ---------------: | --------------------------------------------------------------------- | ------------------------ | -------------------------------------- |
| `QUALITIES` `shared/lib/music/chord-quality.ts`:16-243                                                                     | chord qualities: family, suffix, aliases, intervals                   |               46 | yes: symbol parser, numerals, colour notes; ~48 literal ids elsewhere | `ChordQuality`, 33 files | yes                                    |
| `SCALES`, `SCALE_KINDS` `scale.ts`:10-32, 62-187                                                                           | scale and mode intervals, family, related scale                       |               21 | fingering, ladders, key logic                                         | `ScaleKind`, 33 files    | yes                                    |
| `HANON` `shared/lib/exercise/hanon.ts`:62-196                                                                              | Hanon 1–20                                                            |               20 | exercise builder                                                      | `HanonNumber`, 4 files   | yes                                    |
| `VOICES` `features/edit-score/make-song.ts`:25-106                                                                         | instruments (clef, range, transposition), **en/ru names in the file** |               13 | New song                                                              | `keyof`, 2 files         | yes                                    |
| `EXPRESSION_GROUPS`, `EXPRESSION_TEXT` `marks.ts`:249-411                                                                  | tempo and character words, printed text                               |               76 | tempo marks, typed input                                              | `Expression`, 9 files    | yes                                    |
| `ARTICULATIONS`, `ORNAMENTS`, `DYNAMICS`, `FERMATAS`, `SWING_MARKS`, microtones `marks.ts`:7-610                           | notation vocabularies                                                 | 33 / 14 / 71 / … | playback, editor, MusicXML                                            | each a type              | partly                                 |
| `CADENCES`, `SHAPES` `features/trainer/ladders/cadences.ts`:14-109                                                         | cadence voicings                                                      |                7 | trainer                                                               | `Cadence`                | yes                                    |
| `RUNS` `fingering.ts`:37-94                                                                                                | scale fingerings by start key                                         |           4 × 12 | `fingeringsOf`                                                        | internal                 | yes                                    |
| `DYNAMIC_PLAY`, `LEVEL` `shared/lib/schedule/marks.ts`:29-91                                                               | playback velocity and length per mark                                 |              20+ | scheduler                                                             | by `Dynamic`             | yes                                    |
| `TEMPO_TERMS` `tempo-words.ts`:29-45, and a **duplicate** in `shared/ui/pickers/tempo-field.tsx`:11                        | tempo words with BPM                                                  |          15 (+6) | typed input                                                           | `TempoWord`, 6 files     | yes                                    |
| Drill lists and levels (`INTERVAL_GROUPS`, `PASSING_KINDS`, `KEY_WALKS`, `CHORD_LEVELS`, `NOTE_LEVELS`, `INTERVAL_LEVELS`) | curricula                                                             |        5–18 each | drills                                                                | yes                      | yes                                    |
| Small feel tables (`PRACTICE_RHYTHMS`, `SWING_SHARE`, random-progression tables, Barry Harris tables)                      |                                                                       |         4–8 each | yes                                                                   | some                     | some                                   |
| `VOICINGS` `voicing.ts`:7 and `VoicingKind` `voicing-kind.ts`:4                                                            | voicing ids; **two lists that disagree** (8 vs 7)                     |                  | each id is an algorithm                                               | yes                      | names only                             |
| `TRAINERS` `features/trainer/trainers.ts`:142-276                                                                          | trainer set-up with functions                                         |               10 |                                                                       | `TrainerId`              | no                                     |
| `chord-grammar` `WORDS`, `SIGNS`, `ALTERED_DEGREES` `chord-grammar.ts`:27-174                                              | parser rules (regex and handlers)                                     |              ~15 |                                                                       |                          | no (logic; its alias lists could move) |
| `INTERVALS` `interval.ts`:40-72, `LETTERS`, pitch spelling                                                                 | theory everything rests on                                            |               31 | everywhere                                                            | `IntervalName`           | no                                     |
| `CLEFS` `clef.ts`:3-50, `DRUM_VOICES` `arrange-style.ts`:20                                                                | rendering and MIDI ids                                                |           17, 12 | engraver, audio                                                       | yes                      | no (names can be data)                 |

Display names come from i18n (`shared/i18n/locales/en/music.ts`: quality, scaleKind, scaleName, interval,
tempoWord) except `make-song` `VOICES` and the printed texts `EXPRESSION_TEXT`, `QUALIFIER_TEXT`, `SWING_TEXT`
(`marks.ts`:165, 195, 478). Note naming systems are code (`NOTE_NAMINGS`, `noteSpeller`, `keyboard.ts`:15-34);
solfège syllables come from `common` i18n.

## Facts found: ready data in piano-data

Dorico keeps its vocabularies as `Resources/*.xml` entities `{name, entityID, parentEntityID, inheritanceMask}`
with inheritance (`research/dorico/DATA_MODEL.md`:247-262). Ready files in `research/_shared/app-ready-data/`:
`chord-qualities.json` (42), `instruments-en-ru.json` (624), `tempo-words.json` (78), `swing-feels.json` (11),
`clefs.json` (26), `octave-lines.json` (7), `ornaments.json` (45), `playing-techniques.json` (298, `onPiano`),
`accidentals.json` (66), `notehead-sets.json`, `line-styles.json`; in `research/dorico/library-data/`:
instruments, playing techniques (with mutual-exclusion groups), ensembles, score orders, templates, paragraph styles,
master pages. Nothing ready for scales, fingerings, Hanon, cadences, voicings, drill levels or playback values.

## Suggestions (the agent's ranking)

Move to data: 1 chord qualities; 2 scales and modes; 3 instruments; 4 tempo words (the 78, removing the duplicate);
5 Hanon (an `exercise` row); 6 cadence shapes and drill levels; 7 scale fingerings (alternatives); 8 expressions
with their tempo factors; 9 playback per mark (a sound profile, like an expression map); 10 playing techniques,
ornaments and articulation groups in Dorico's shape (mutual exclusion replacing `RIVALS`).

Stay code: intervals, letters and spelling; the chord grammar (its alias lists move); voicing algorithms (merge the
two lists; names as data); trainers; clef and drum ids (names as data); `CHORD_PARTS` (built by rules). What moves
turns its union type (`ChordQuality`, `ScaleKind`, `Expression`) into a string id checked when the data loads; code
that tests particular ids refers to named constants.
