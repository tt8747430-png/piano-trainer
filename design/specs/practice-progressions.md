# R39-8 · Progressions and a progression's page, redesigned

Premium here means the library looks and behaves like Songs (one library shape), and a progression's page shows the
harmony itself: what each chord does and how the root moves, in any key, heard at once.

## The rulings as they stand

- "the libraries editable like Songs, the built-in ones too" and the library shape (taste table): search; place chips
  All · Favourites · Recently played · Mine; a Sort and filter sheet with its count on the button, Sort by (As
  arranged, Name, Recently played), Key (Major key · 18, Minor key · 8), Reset and Show n; styles that fold with counts;
  a heart, not a star; + Add (Type numerals or chords, Build from chords, New folder). The laptop is the library tree
  and a table, Add in the bar.
- "Harmony: draw the roles and moves on the chords (the Function · Root motion switch changed only letters)": every
  numeral is coloured by its role (Tonic, Predominant, Dominant, Borrowed, Secondary dominant), the legend says so,
  and between two chords the root's move is drawn (5th down, 3rd up, step down…). No switch.
- "A Progression is the library's, never a piece": its page is a Practice page, Back to Progressions.
- "A key or root is one of shared/ui/pickers": Key opens the root grid; Numerals of: Major · Minor when it has both;
  Voicing: Voice-led · Block.
- The edit form stays the owner's (editors only); a learner edits a copy (··· Edit a copy).
- A progression's own pages drawn (canvas 134, from "no edit mode for the pages … you missed so many features"): ··· Edit the progression opens its editor (Name, How it sounds, The progression, Style, Lines) with a Draft pill, Settings, Publish and Discard; a built-in one offers Edit a copy instead. Practise in the Player opens the Player with a setup sheet.
- A progression's keys take the colour of the chord's function, the legend's colour, not three chord-tone colours (canvas 136); each move under a tile is named truly, the last one back to I; the phone's dock reads Loop · Practise · Play, so nothing is cut off.
- **A progression's page in the Chords page's shape (canvas 177, loop, 2026-11-14):** one piano, one bar, one shape
  across Practice, as Scales and Intervals. The keys edge to edge at the top under Back · Progression · Settings ·
  Piano (glass); the name (serif, its ♡ beside it), how it sounds · its style, and Key as a picker; the chords as
  tiles coloured by role with each root's move, the legend, and one card of the chords on the staff with what it
  teaches; Practise through the keys in the Player as the Scales page's Practise rows; Passing chords; Songs with this
  progression and Open in the Chord player. One floating bar: Loop (lit while it loops) · Play ⌄ (Chords: Triads ·
  7ths · 9ths, where a chord grows; Approach chords: None · Secondary dominants · ii–V) · Practise (the Player). On a
  laptop the keys run across the top, the progression on the left, the practice and its passing chords and songs on
  the right. Never Chord size or Approach chords as fields on the page, the keys docked at the foot, or the name in
  the bar.

Roman numerals, from r61 `research-theory.md` (removed; `git show f7e9ef0b9:.scratch/r61/plan/research-theory.md`), §3.2:

| Research rule                            | Ours                                               | Plan                                  |
| ---------------------------------------- | -------------------------------------------------- | ------------------------------------- |
| Suggester 2 `subV7` (tritone substitute) | `♭II7` (`harmony.ts:38-39` reads it as a dominant) | Keep `♭II7`; read `subV7` as an alias |

(built, f344e1d3f)

## Today

`src/pages/progressions` → `widgets/practice-library` (tree, rows, search, sort, filter), `pages/progression`
(`ProgressionScreen`, `ProgressionLinePage`), content `entities/progression-library/content/library.ts`. Rows are cards
with ··· and role chips; the page has a pencil in the bar and a gear.

## Will build (canvas rows 5 and 6)

The library as above. A progression's page: Back, the heart, ··· (Edit a copy, Add to folder, Share, Hide from the
library); its style, name in serif and how it sounds; Key, Numerals of, Voicing; the chords as tiles (numeral in serif,
chord in the key) four to a row like bars, coloured by role, the chosen one filled, the root's move between them; the
chosen chord named with its role; About this progression; Practise it (In all 12 keys, In the Chord player); More like
it; Play with tempo above the keys, which light the chord (left hand root, right hand voiced).

## Sources

the app's progression library (names, numerals, notes); Hooktheory's function colours; Chordify's chord
tiles four to a bar.

## Ported (loop, 2026-11-14), canvas 177

Built to `progression.py`:

- **Bar:** Back (glass) · Progression · the keys' tools · the gear (`ProgressionScreen`); the name left the bar.
- **Keys** at the top, edge to edge (`PinnedKeyboard place="top"`), across the page on a laptop over a 3fr | 2fr grid.
- **Hero:** the name in the serif, 36 bold, its ♡ beside it; how it sounds · its style, 15 soft; Key as the picker.
- **Tiles** (`shared/ui/RoleChips`: `RoleTiles`, `RoleTile`): four to a row, 96 tall (120 on a laptop), 12 round, in
  the role's wash (Tonic peach, Predominant sky, Dominant sage: `ROLE_PAINT` home sand, away sky, tension grass), the
  numeral in the serif 26 (34) over the chord 15 bold, ringed in ink while it sounds; under each its root's move on to
  the next ("5th up →"), the last back to the first. The legend Tonic · Predominant · Dominant, 13 soft, with the ⓘ.
  The arrows between chips and the role words on the chips went; so did the chord diagrams under the row.
- **Music card:** the chords on the staff and what the progression teaches in one card (16 round, the sheet, a ring).
  The staff stays the grand staff: the left hand's root is on it, which a treble staff alone would lose.
- **Practise through the keys in the Player:** the Scales page's `PractiseRows`, one row a sequence, the chords it
  plays first in its line (truncated). The canvas's soft circle became the kit's honey one, as on Chords and Scales.
- **Passing chords:** a 14 heading; the pair and In the key only in one row; each way a card ("D7 into G", its kind,
  why it works, Play), no staff; the explanation line and the category headings went.
- **Songs with this progression**, then Open in the Chord player as the group's last row (alone where no song has it).
- **Floating bar** (`RowPlay variant="pieces"`): Loop (ink while it loops) · Play ⌄ (What it plays: Chords Triads ·
  7ths · 9ths where a chord grows; Approach chords None · Secondary dominants · ii–V) · Practise (`FloatingPieceLink`,
  a dumbbell: the piano icon is the bar's keyboard). Chord size and Approach chords left the page.
- Strings: `harmony.role` Tonic · Predominant · Dominant (ru Тоника · Субдоминанта · Доминанта), moves "5th up"
  (ru "квинта вверх"), `progressions.title`, `plays`, `chords`, `inPlayer`, `throughKeys`, `inChordPlayer`,
  `passingChords.into`. Lessons' rows of roles take the same tiles.

## References (2026-11-08)

The reference apps each page was refactored to, in the calm language (owner: "refactor them properly and look at
the example apps and websites"):

- A progression: Hooktheory (chords by function, the likelier moves).

## Open from research

From r61 `research-theory.md` (removed; `git show f7e9ef0b9:.scratch/r61/plan/research-theory.md`), §3 and §4 (its §1 and §2, chord detection, vocabulary
and spelling, are the Chords spec's):

### Research: chord detection, chord vocabulary and progressions (r61)

The plan for naming the keys held, the chords we can name and spell, and the progression data, from the owner's
research in `piano-data/research/`. Every claim names its file and section. Every test case below was **run**, not
inferred: `/tmp/claude-0/r61/run.ts` (tsx) calls our `nameChords` and Piano Companion's `nameChord`;
`/tmp/claude-0/r61/merge.py` runs ChordLab's `chord_detector.py` and GarageBand's `gb_chord_detector.py` on the same
keys. Nothing under `src/` was changed.

### 3. Progressions and keys

#### 3.1 Key detection

| Who          | Method                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | Source                                                                |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------- |
| Ours, chords | `keysOfChords` (`key-of-chords.ts:215-238`): +2 per chord whose notes are all the key's, +1 if the tonic chord opens, +2 if it closes, +1 per applied dominant; ties to the key nearest C, then major                                                                                                                                                                                                                                                                                            | used by `widgets/progression-explorer/model/typed-progression.ts:35`  |
| Ours, notes  | `keyOfNotes` (`features/files/model/song-of-midi.ts:35-79`): Krumhansl–Kessler correlation over duration-weighted pitch classes, 24 keys                                                                                                                                                                                                                                                                                                                                                         | MIDI import without a key signature (`:199-205`)                      |
| Chordio      | the same Krumhansl–Kessler profiles and Pearson correlation, drums (channel 10) ignored, minor returned as its relative major + flag                                                                                                                                                                                                                                                                                                                                                             | THEORY_ENGINE.md §7; `data/engine_tables.json` `keyProfiles`          |
| GarageBand   | (1) tonic progressions weighted: V7→I 9; V→I, I→IV, vii°→I, ♭II7→I, ii→V→I, vi→ii→V→I 8; iv→V→I 6; IV→iiø7→I 10; minor ii→V→i 8, V→i 4; (2) cadence progressions 8/4/2; (3) for undecided regions a weight per key: +duration for each chord wholly in the scale (natural minor), +10% if its root is the tonic, +10% more if first or last; parallel keys: the one whose tonic triad occurs wins; then fewer accidentals; (4) merge equal neighbours, the song's key = the most frequent centre | `_shared/piano-theory-and-libraries/theory-engine/THEORY_RULES.md` §5 |
| Suggester 2  | each scale scored by the share of the song's chords it contains (`matchingRatio`), "Best matches" and "All results"                                                                                                                                                                                                                                                                                                                                                                              | THEORY_ENGINE.md §9                                                   |

Plan:

2. **`keysOfChords` takes durations where they are known** (a chart's chords have lengths): GarageBand's
   duration-weighted membership, and its parallel-key tie (the key whose tonic triad sounds) before "nearest C".
3. **Cadence weights instead of a flat +1 per applied dominant**: GarageBand's tonic-progression table (V7→I 9, ii→V→I
   8, iv→V→I 6, minor ii°→V→i 8). Test: Amazing Grace and the library's `jazz-cadence`, `andalusian`, `picardy` lines
   in every key find their written key.
4. Regions (GarageBand step 4) wait until a song shows modulation in the Player; not now.

#### 3.2 Roman numerals

| Research rule                                                       | Ours                                      | Plan                                                                                                  |
| ------------------------------------------------------------------- | ----------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| Suggester 2 `I7` = the diatonic 7th (Jazz 251 `ii7 – V7 – I7`, §11) | `I7` = dominant 7th, as a chart writes it | When importing, a `DiatonicSeventh` step becomes the explicit quality (`Imaj7`, `ii7`, `V7`, `viiø7`) |

#### 3.3 "What comes next"

Piano Companion's `ChordSuccessors` (THEORY_ENGINE.md §9; `chord-detection.ts:909-1041`): a 7×7 degree-to-degree weight
table (from I: IV 0.9, V 0.9, vi 0.7, ii 0.7, iii 0.4, vii 0.3; from V: I 1.0, vi 0.7 …), a root-motion bonus (4th
up 0.35, 2nd/6th up 0.2, same root −0.5), +0.05 a common tone, −0.12 a 7th chord, summed over the 24 keys where the
chord is diatonic. After C: F 5.00, Am 4.10, Dm 3.90, G 2.40. Ours: `randomProgression` walks a function graph
(`progression-random.ts`, `NEXT`: tonic → subdominant/tonic, subdominant → dominant/subdominant, dominant → tonic).
Adopt the weights as `nextChords(numeral, key)` in the kernel, to rank the Progressions page's next chord and weight
Randomize; its `successorExamples` (`piano-companion/data/progressions.json`) are the test's expected values.

#### 3.4 Progression data worth importing

Our library: 54 entries (`entities/progression-library/content/library.ts`): pop 10, rock 4, jazz 11, blues 6,
classical 10, soul 1, gospel 5, modal 4, theory 3 (ids in the file's `LIBRARY`).

| Data                             | Path                                              | Count                                                                                                                 | Overlap with ours                                                                                                                                                                    | Licence                                                                                                                                | Plan                                                                                                                                                                                                                                                                                                                                                                                                |
| -------------------------------- | ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Suggester 2 classic progressions | `suggester-2/data/classic_progressions.json`      | 28 in 7 groups, en + fr titles, step kinds `DiatonicTriad`, `DiatonicSeventh`, `Degree`, `DegreeOfMajor`, `Semitones` | 50s, pop-punk (axis), royal road, ii–V–I, I–vi–ii–V, 12-bar, jazz 251, tritone sub, iii–vi–ii–V, Andalusian, ragtime, circle, Pachelbel, Neapolitan, authentic, plagal, minor plagal | Proprietary app (RESOURCES_AND_LICENCES.md §1, strings "Proprietary text"); the numeral sequences are theory facts, the titles generic | Import as our own entries, en + ru written by us: **V–IV–I turnaround** (`V IV I`), **retrograde Andalusian** (`V ♭VI ♭VII i`), **Super Mario cadence** (`V ♭VI ♭VII I`), **backdoor A** (`ii7 ♭VII7 I`), **root-movement hotline** (`Imaj7 IVmaj7 viiø7 iii7 vi7 ii7 V7 Imaj7`), **jazz I–ii–iii–vi** (`Imaj7 ii7 iii7 vi7`); the three **augmented-sixth resolutions** once 3.2 adds the numerals |
| Piano Companion successor model  | same file → `successorModel`, `successorExamples` | 7×7 weights, 12 root motions, worked examples                                                                         | none                                                                                                                                                                                 | as above; numbers are facts                                                                                                            | Section 3.3                                                                                                                                                                                                                                                                                                                                                                                         |

The GarageBand material (`garageband/README.md` Notes, `THEORY_RULES.md`) is a description of Apple's software,
whose licence restricts reverse engineering: use its ideas (the cadence weights, the parallel-key tie), not its tables
verbatim in shipped code without the owner's say. That is a licence question, the owner's.
_(Settled 2026-12-03 by what is built: `keysOfChords` (`key-of-chords.ts`) takes the two ideas, cadences weigh more and a
tie goes to the key whose tonic sounds, with Gorshkov's own weights; no GarageBand table ships.)_

#### 4. Order of work

4. `keyOfNotes` into the kernel; `keysOfChords` with durations and cadence weights (3.1).
5. Numerals `N`, `subV7`, `It+6 Fr+6 Gr+6` (3.2); `nextChords` (3.3).
6. Library entries from 3.4, en and ru, each with its note.

Every screen this reaches (the Chord finder's name and chips, the held chord over the piano, the editor's Chord mode,
Progressions) is drawn on the canvas first, per the owner's 2026-11-13 ruling (`owner-way`, Loops and refactors); this
spec is the kernel's side.

## Decided against

From r61 `research-theory.md` (removed; `git show f7e9ef0b9:.scratch/r61/plan/research-theory.md`), §3.2 and §3.4:

### 3.2 Roman numerals

Ours (`numerals.ts`): upper case for a chord without a minor 3rd, lower case with one, the tail a symbol without its
`m` (`ii7`, `imaj7`), `°`, `°7`, `ø7`, `ø9` (`LOWER_TAILS` 77-92); ♭/♯ shifts; applied `/x` (`APPLIED` 62); a bass as
`/3 /5 /7` (64); a minor key's vi° and vii° on the raised degrees (243-249); borrowed flats from the major scale
(304). This matches Piano Companion's `RomanQuality` (THEORY_ENGINE.md §4.2 rule 8: `°`, `°7`, `ø7`, `+`, minor-type
lower case) and Suggester 2's (§2.3).

| Research rule                                                                   | Ours                                                                                   | Plan                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| ------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Suggester 2: lower case unless a major 3rd, so a sus chord is lower case (§2.3) | `Vsus4` upper                                                                          | Keep ours: a sus V is a dominant (`harmony.ts:30-53`)                                                                                                                                                                                                                                                                                                                                                                                                                            |
| Suggester 2 `N` (Neapolitan), `It+6`, `Fr+6`, `Gr+6` (§2.3, §5)                 | `♭II`; `borrowedName` has `neapolitan` (`scale-chord.ts:186-189`); no augmented sixths | `N` read as `♭II` (built). **Augmented sixths not built (loop round 61, decided):** a numeral needs a chord quality, and three new qualities (`r M3 A6`, `r M3 A4 A6`, `r M3 P5 A6`) would join the quality table's 28 uses (pickers, the finder, Skills), where the finder would name A♭ C E♭ F♯ both A♭7 and Gr+6; the app writes chord symbols, and a lead sheet writes an augmented sixth as its dominant 7th (A♭7 in C). Suggester 2's three resolutions stay out with them |
| Suggester 2 tertiary `V/V/x`                                                    | one slash only (`APPLIED`, `numerals.ts:62`)                                           | Not now: no library line needs it                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| GarageBand Riemann functions T, S, D, Tp, Sp… (`THEORY_RULES.md` §4)            | home · away · tension (`harmony.ts:59-65`)                                             | Keep ours (the learner's words)                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| Piano Companion: ♭III in C spelled D♯ (THEORY_ENGINE.md §8, a bug)              | E♭                                                                                     | Keep ours; fix theirs on import                                                                                                                                                                                                                                                                                                                                                                                                                                                  |

| Data                | Path                                                                     | Count                                                                                                        | Overlap with ours          | Licence                             | Plan                                                                                              |
| ------------------- | ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------ | -------------------------- | ----------------------------------- | ------------------------------------------------------------------------------------------------- |
| Chordio chord packs | not in the repo: `chordio/data/content_stats.json` holds statistics only | 7 packs, 556 progressions, 6149 chords                                                                       | —                          | PROPRIETARY (RESOURCES_LICENCES.md) | Do not import; use its quality frequencies (1.1) to order vocabulary work                         |
| Suggester 2 roles   | `suggester-2/data/chord_roles.json`                                      | 9 roles with build rules (`V/x` = root + P5, dominant 7th; `vii°/x` = root + M7, °7; `ii/x` = root + M2, m7) | ours: applied `/x` generic | as above                            | Rules confirm ours; its `ii/x` over a minor target building °7 is a decoded bug (§5), do not copy |
