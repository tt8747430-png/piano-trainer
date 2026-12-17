# Competitors and engines (Part 1)

Dorico, Sibelius and MuseScore 4 first; Flat, Soundslice, MusicXML/MEI (Finale's line), Chordify, Hooktheory,
iReal Pro and the twelve apps in `piano-data/example-data/research/` beside them. Three research files hold the
detail, each with its sources and its own coverage table:

| File                                                             | Part                                                                                        | Lines |
| ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------- | ----: |
| [`research/data-models.md`](research/data-models.md)             | 1a: how each represents a score, against our model                                          |   296 |
| [`research/chord-key-engines.md`](research/chord-key-engines.md) | 1b: chord and key detection from MIDI, live and from files; microphone in one short section |   420 |
| [`research/content.md`](research/content.md)                     | 1c: chords, scales, progressions, pieces, lessons, exercises, sounds; licence of each item  |   315 |

This page is the summary the plan needs. **Facts found** cite the research file's section, which cites the
primary source (manual, source code, UI strings, our `file:line`). **Suggestions** are ours. Where the research
agents' claims were checked here, it says so.

## Facts found

### 1a. Data models

- **Our song is a chord chart with staves of note tokens** (`pitch/beats@at[marks]`), 10,080 ticks a crotchet,
  turned into a draft, then a render model, then MEI for Verovio (data-models A0). The 10,080 grid avoids
  Sibelius's tuplet rounding (A2).
- **Already Dorico-like:** players apart from staves, player groups, full score plus parts plus custom layouts over
  one music, concert or written pitch per layout, condensing (A4, A5; `players.ts`, `song-layouts.ts`,
  `piece-schema.ts`:148-186).
- **Condensing is all-or-nothing per piece:** a group is refused if any of its staves has its own voices
  (`condense.ts`:21-23, checked here). Dorico condenses phrase by phrase (A5).
- **Marks cannot sit on a rest** (`parse-staff.ts`:47, checked here); on MusicXML import a dynamic or tempo over a
  rest moves to the next note (`read.ts`:1566-1574). The corpus check compares notes and words only, so it never
  counts those moves (A6, A13).
- **Meter and key change only at a section start; tempo is a mark on a note.** Dorico, Sibelius and MuseScore hold
  all three on a score-wide stream at any bar (A8).
- **Lines are paired flags on notes** (`slurStart`/`slurEnd`, a hairpin's `end`); the others store a start and an
  end or length (A6).
- **No stable ids:** rendered ids come from staff, tick, layer and index; players name staves by position; the
  layout's `labelShifts` is keyed by raw tick and already needed a migration (`ticks-doubled.ts`) (A11).
- **Nudges, hidden marks, stems and spelling are per note, for every layout;** Dorico and Sibelius scope them to a
  layout or part (A5).
- **Playback numbers are code constants** (`schedule/marks.ts`:80-95); Dorico keeps them as Playback Options (A9).
- **A recording maps to the score by one start and one tempo** (`schedule/recording.ts`:4-9); Soundslice syncs bar
  by bar with several recordings a song (A9, from search summaries: **unverified** beyond them).
- **Each song version is a full copy of the music;** MEI keeps variant readings inside one encoding (A10).
- **Undo keeps 200 whole snapshots;** MuseScore uses undoable commands (A12). Keeping ours is recommended.
- **The SATB "O, noapte preasfințită"** (checked here from its `.mxl`): four parts Soprano, Alto, Tenor, Bass, one
  voice each, 12 bars, 132–139 lyric syllables a part, no divisi. So today's condensing (S+A, T+B) can take it whole.

### 1b. Chord and key engines

- **None of the engines has a test, now or ever:** `chord-finder.ts`, `key-of-notes.ts`, `key-of-chords.ts`,
  `numerals.ts`, `harmony.ts` (checked here: no test file beside them, none in `git log --all`).
- **The editor names chords without the score's key** (`keys-played.ts`:13 calls `nameChords(keys)`, checked here;
  `named-chords.ts`). D♯ F♯ A♯ reads E♭m with no key, D♯m in E major (chord-key-engines §3, G2).
- **Spelling fails where the key's root needs a double accidental** (A♭ C D F♯ in C minor reads G♯7♭5), and dim7
  and augmented chords never take their root from the key (B D F G♯ in A minor reads B°7) (G3).
- **Under three pitch classes the editor writes nothing** (dyads, shells, C D E); only the Chord finder page shows
  intervals. Dorico and ChordLab name them (G4, G6).
- **Rootless and sus voicings come out as other chords** (B♭ D E A → B♭maj7♭5; C B♭ D F → B♭/C, where ChordLab
  gives C9sus4) (G5).
- **"Name chords" reads only the notes sounding on each beat:** arpeggios, Alberti bass, passing tones and pedalled
  chords are misread; no minimum length. Dorico's Generate Chord Symbols dialog has those options, read from the
  installed Dorico 6's UI strings (§2.1; the online manual did not load).
- **MIDI import writes no chord symbols and one key for the whole file;** an A natural-minor scale reads C major
  (G9, G10).
- **Key from chords finds no modulation** (C then D ties G, D and A minor) (G13).
- **Roman numerals cover applied dominants only:** no Neapolitan, augmented sixths, vii°7/x, subV or borrowed
  chords; music21 gives It6, Ger65, Fr43, bII6 (G14).
- **On a par with the others:** bass-first inversions, slash chords over a foreign bass, omission rules, up to three
  alternative names, cycling equivalents, a 100 ms window for keys struck together (Dorico's too) (§1.2, §2.1).
- **Microphone:** one note at a time by YIN (`shared/api/audio`); Chordify works from audio with neural networks;
  Spotify's Basic Pitch (Apache-2.0) is on npm (§2.7). Ranked last.
- **Unverified:** Sibelius's Reharmonize plug-in, any MuseScore MIDI chord-symbol input, music21's default key
  finder (§6).

### 1c. Content

- **What we have** (`content_items`, read 2026-12-17; checked here): 96 pieces, 217 lessons, 20 courses and one
  draft, 57 progressions, 36 styles, 48 patterns, 72 figures, 20 exercises, 13 collections, 4 journeys, 1 catalog,
  1 template. One piece is classical (Minuet in G); pieces carry no composer, era, difficulty or licence field
  (content §1.1).
- **No choir song is in the app** (checked here: no piece has players or an SATB voice), though 155 choir scores
  are finished in `example-data` (115 SATB, 40 TTBB; one TTBB still has no score, `left-behind.md` F11).
- **Lessons only explain:** 15 block kinds, none where the learner plays and is checked, no listen or rhythm block;
  Tiny Instrument has 26 step types (§2.5).
- **Scales:** 21. Missing the modes of melodic and harmonic minor, altered, Phrygian dominant, Lydian dominant and
  about 13 more that Suggester 2 and Scale Runner ship; `scale.ts` assumes every mode's parent is major (§2.2).
- **Chords:** 46 named qualities plus 183 generated; of Sibelius's 767 chord types 482 cannot be named by us;
  augmented sixths, `maj7sus4`, `7sus2`, `maj9#11` missing; the parser misses `omit`, `N.C.`, `add13`, `halfdim`
  and reads `dim9`/`dim11` as half-diminished (§2.1).
- **No glossary,** though `research/_shared/app-ready-data/` holds 765 EN→RU notation terms; 15 of Dorico's 78 tempo
  words (§2.8).
- **Sounds:** one drum kit (sticks); no electric piano, organ or choir. Openly licensed: Greg Sullivan e-pianos
  (CC BY 3.0), fulltines (CC0), MS Basic and FluidR3 kits with brushes (MIT, which our sample-licence check does not
  yet allow) (§2.9).
- **Public domain:** OpenScore Lieder (CC0, 1,200+ songs); Mutopia (PD, CC BY or CC BY-SA a piece); CPDL (its own
  copyleft licence); When in Rome analyses (CC BY-SA) (§2.4).
- **Hooktheory:** next-chord probabilities and songs per progression by API with an account token, no data dump,
  terms not read: inspiration only. **iReal Pro:** a public chart format with 75 qualities (`^ - h o`); importing it
  needs N.C., repeat-bar cells and endings in our chart model (§2.3).
- **Two claims corrected here:** the content file's rank 12 lists "Jam Mode" as missing and rank 7 proposes rhythm
  taps. Jam is built (`en/player.ts` `jam`, the JAM board, 2026-12-17), and rhythm by taps was ruled against by the
  loop on 2026-12-17 (`left-behind.md` R1). Both are left out of the plan except as the owner's decision D9.

## Suggestions

The ranked lists are in each research file (data-models B2, chord-key-engines §4, content §3). Merged and ordered
for the plan:

1. **Test the engines before changing them** (golden tables for the chord namer, both key finders and numerals),
   then **pass the key everywhere a chord is named** and **spell by the key**. Cheap, and every later engine change
   rests on them. → plan F1–F3.
2. **The choir song model is ready;** what it needs is the import and a publish, plus a corpus check of marks so
   no mark moves silently. → plan E0, E4, T1.
3. **Marks on rests and a score-wide stream; meter and key at any bar.** The two largest fidelity gaps in imports,
   and both behind the owner's "imports keep everything". → plan E2, E3.
4. **Condensing by phrase, with voices.** Needed for divisi choir songs (not for O noapte). Needs a Verovio spike
   first. → plan E1.
5. **Windowed "Name chords", then chord symbols on MIDI import, then key over time.** → plan F4–F6.
6. **Content that most changes a learner's day:** the choir songs, lesson blocks that check playing, graded
   public-domain pieces with composer, era, difficulty and licence fields, a glossary, the missing scales, voicings
   as content. → plan A9, A10, G1–G6.
7. **Not adopted:** tonal or music21 as an engine (oracles in tests only); command-pattern undo; Hooktheory data;
   share-alike sources until the owner rules (D7).
