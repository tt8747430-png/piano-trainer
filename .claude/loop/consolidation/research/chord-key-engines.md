# Chord and key detection engines (Part 1b)

How Piano Trainer names chords, inversions, spellings, keys and Roman numerals from notes (MIDI keyboard, the
score, imported MIDI files, the microphone), compared with Dorico 6, Sibelius 26.8, MuseScore 4, music21, tonal and
the app engines we decompiled (ChordLab, GarageBand, Piano Companion, Chordio, Suggester 2). Written 2026-12-17.

How to read it: sections 1 to 3 are **facts found**, each with its source (our code as `path:line`, research files
by path and heading, web pages by URL). Section 4 is **suggestions** (mine). Anything not checked is marked
**UNVERIFIED**. "Probe" means I ran the named engine on the chord in a scratch script (our engine with `jiti`
against `src/`, tonal 6 and music21 10.5.2 installed in a scratch folder, the ChordLab and GarageBand Python ports
from `research/`). No app code was changed.

---

## 1. Our engines today (facts)

### 1.1 Map: who names what

| Engine                       | File                                                                             | What it does                                                                                                                | Called from                                                                                                                                                                                                                                                                                                                                                   |
| ---------------------------- | -------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Chord namer                  | `src/shared/lib/music/chord-finder.ts:222` `nameChords(keys, key?)`              | MIDI keys → up to 3 `FoundChord` readings (symbol, bass, inversion, left-out tones)                                         | chord finder page (`widgets/explorer/model/finding.ts:50`), editor's chord-from-keys (`features/edit-score/model/keys-played.ts:13`), editor's "Name chords" (`named-chords.ts:34` via `chordOfKeys`), caret readout (`pages/score-editor/model/caret-said.ts:114`), voicings (`captured-voicing.ts:41,54`), "Equivalent chord" cycle (`chord-symbol.ts:189`) |
| Chord shape table            | `chord-parts.ts:269` `CHORD_PARTS`                                               | 197 chord shapes (probe: `CHORD_PARTS.length = 197`), from triad × size (5/7/9/11/13) × seventh × added tones × alterations | `chord-finder.ts:89` builds `SHAPES` from it                                                                                                                                                                                                                                                                                                                  |
| Triad/seventh suffix names   | `chord-name.ts:12-36`                                                            | interval set → suffix (`m`, `°`, `+`, `sus2`, `ø`…)                                                                         | `chord-parts.ts`                                                                                                                                                                                                                                                                                                                                              |
| Quality table (typed chords) | `chord-quality.ts:16-247`                                                        | 49 qualities with aliases, used by the typed-symbol parser                                                                  | `chord-symbol.ts`, `chord-grammar.ts`                                                                                                                                                                                                                                                                                                                         |
| Key from notes               | `key-of-notes.ts:28` `keyOfNotes(notes)`                                         | Krumhansl–Kessler profiles, one key for the whole input                                                                     | MIDI import only (`features/files/model/song-of-midi.ts:162`)                                                                                                                                                                                                                                                                                                 |
| Key from chords              | `key-of-chords.ts:94` `keysOfChords(chords)`                                     | scores all 24 keys from a chord list                                                                                        | pasted chord charts (`song-of-pasted-chart.ts:81`), typed progressions (`shared/lib/typed-progression.ts:27`), progression library (`entities/progression-library/model/in-songs.ts`)                                                                                                                                                                         |
| Roman numerals               | `key-of-chords.ts:66` `readInKey`, `numerals.ts:275` `numeralOf`                 | chord + key → numeral, applied dominants (V/x)                                                                              | `numeral-find.ts`, typed progressions                                                                                                                                                                                                                                                                                                                         |
| Numeral search               | `numeral-find.ts:52` `findNumerals`                                              | finds a numeral line (e.g. ii–V–I) in a chord list                                                                          | progression library "in songs"                                                                                                                                                                                                                                                                                                                                |
| Harmonic function            | `harmony.ts:14` `harmonicFunction`, `:48` `chordRole`                            | numeral → tonic / subdominant / dominant, "home / away / tension"                                                           | progression views                                                                                                                                                                                                                                                                                                                                             |
| Jam judge                    | `features/jam/model/judge.ts:31-53`                                              | did the player strike the asked chord? template match against a small pool                                                  | jam player                                                                                                                                                                                                                                                                                                                                                    |
| Mic pitch                    | `pitch-detect.ts:6` `detectPitch` (YIN), `hear-notes.ts:23` `hear` (onset logic) | one pitch at a time from the microphone                                                                                     | `features/playback/use-microphone-notes.ts:56-64`, tuner (`widgets/explorer/ui/TunerReadout.tsx:62`)                                                                                                                                                                                                                                                          |

**Tests:** none of `chord-finder.ts`, `chord-parts.ts`, `chord-name.ts`, `key-of-notes.ts`, `key-of-chords.ts`,
`numerals.ts`, `numeral-find.ts`, `harmony.ts`, `judge.ts` has a test beside it, and `git log --all` shows none ever
existed (searched for `*chord-finder.test*`, `*key-of*.test*`). The only tests in `src/shared/lib/music/` are
`captured-voicing.test.ts`, `hear-notes.test.ts`, `keyboard.test.ts`. `song-of-midi.test.ts` exists for the importer.

### 1.2 The chord namer (`chord-finder.ts`)

How it works, read from the code:

1. **Input**: a list of MIDI keys; fewer than 3 distinct pitch classes gives no chord (`FEWEST_TONES = 3`, `:72`,
   `:224`). Two-note input is handled one level up as an interval or a power chord (`finding.ts:42-48`), but only
   on the chord finder page; the editor gets nothing.
2. **Templates**: every shape in `CHORD_PARTS` is built on C; for each, the ways of leaving tones out are added
   (`leavable`, `:50-65`): 3rd only from plain major 7ths, 5th from 7ths and 6/9, 9th from 11ths/13ths, 11th from
   13ths; never 3rd and 5th together (`:70`). Shapes are keyed by their pitch-class set (`SHAPES`, `:89-105`).
   Exact set match only: a played set must equal a template's set (`readingsOn`, `:143`).
3. **Candidates**: every played pitch class is tried as the root (`:226`). A non-root bass is kept only when it is
   a "plain inversion" (3rd, 5th, 7th or 6 in the bass of a complete or near-complete chord, `plainInversion`,
   `:115-128`). Then **foreign-bass** readings: the notes above the lowest form a plain major/minor triad, 6, add9
   or 7th chord, and the bass is not in it (`foreignReadings`, `:182-206`, `overForeignBass`, `:170-177`).
4. **Ranking** (`:229-236`), lexicographic: flat-5 over tensions last; added tones over a 7th last; fewer left-out
   tones; voicing fit (`add2` vs `add9` by where the added note sits, `voicing`, `:284-292`); a named quality
   first; fewer tones. Then groups (`:244`): root-position readings, then inversions, then foreign-bass readings;
   foreign-bass readings jump first when the best root-position reading is "weak" (no third: sus or power,
   `isWeak`, `:208-212`).
5. **Output**: the first reading plus alternatives that leave nothing out and carry at most one alteration
   (`worthShowing`, `:217-218`), at most 3 (`MOST_READINGS`, `:220`). Duplicate names are dropped (`sameChord`,
   `:250-258`).
6. **Spelling**: with a key, the root takes the key's spelling of that pitch class (major scale, or natural +
   melodic minor for minor keys: `scale.ts:285-288`), unless that spelling forces a double accidental somewhere in
   the chord, in which case the chord's own spelling wins (`spelledChord`, `:294-302`). A foreign bass is spelled
   in the key, or else by the chord's key signature side (`:194`, `foreignBassSpelling`, `:179-180`).

Probe results (our engine, `nameChords`):

| Played                          | Ours                     | ChordLab port | GarageBand port | tonal `Chord.detect`         | music21 `chordSymbolFigureFromChord` |
| ------------------------------- | ------------------------ | ------------- | --------------- | ---------------------------- | ------------------------------------ |
| C E G                           | C                        | C             | C               | CM                           | C                                    |
| E G C                           | C/E                      | C/E           | C/E             | CM/E                         | C/E                                  |
| A C E G                         | Am7, C6/A, C/A           | Am7           | Am7             | Am7, C6/A                    | Am7                                  |
| C3 E G A                        | C6, Am7/C                | C6            | C6              | C6, Am7/C                    | Am7/C                                |
| C E B♭                          | C7 (no 5th)              | C7            | C7              | C7no5                        | cannot be identified                 |
| C B♭ E A (C13 shell)            | C13 (no 5th, 9th)        | C13           | C13             | C7add6no5                    | Am/CaddB-                            |
| G F A B E (G13 voicing)         | G13                      | G13           | Em(♭9)/G        | G13no5                       | Em/GaddF,A                           |
| C B♭ D F (C9sus4)               | B♭/C                     | C9sus4        | B♭add9/C        | — (not run)                  | — (not run)                          |
| B♭ D E A (C13 rootless)         | B♭maj7♭5                 | B♭maj7(♯11)   | B♭maj7(♭5)      | BbM7b5                       | cannot be identified                 |
| E B♭ D (C9 rootless, left hand) | B♭(♭5)/E                 | —             | —               | —                            | —                                    |
| C E (dyad)                      | none                     | C             | C               | none                         | cannot be identified                 |
| C D E (cluster)                 | none                     | Cadd9         | Cadd9           | none                         | cannot be identified                 |
| D G C F (quartal)               | Dm11 (no 5th, 9th)       | Dm11          | Csus4/D         | Csus24/D, G7sus4/D, Dquartal | cannot be identified                 |
| B F (tritone)                   | none                     | G7 (no root)  | C♯7/B           | —                            | —                                    |
| C D♭ E G B♭                     | C7♭9                     | —             | —               | C7b9                         | C7addD-                              |
| C E G B D F♯ A                  | Cmaj13♯11, D13/C, Am13/C | —             | —               | —                            | —                                    |

Key-context probes (our engine with a key):

| Played, key                          | Ours                | What a musician writes                                                                        |
| ------------------------------------ | ------------------- | --------------------------------------------------------------------------------------------- |
| A♭ C D F♯ in C minor (French sixth)  | G♯7♭5, D7♭5/A♭      | Fr+6, or A♭7♭5 — the root is A♭ in C minor; ours spells it G♯                                 |
| A♭ C E♭ F♯ in C minor (German sixth) | A♭7                 | Ger+6 (as a chord symbol A♭7 is right; no analysis label)                                     |
| A♭ C F♯ in C minor (Italian sixth)   | A♭7 (no 5th)        | It+6 / A♭7(no 5)                                                                              |
| A♭ C E in A minor                    | A♭+, C+/G♯, E+/G♯   | C+/G♯ (III+ with the leading tone in the bass) or G♯+; ours writes A♭ although the key has G♯ |
| B D F G♯ in A minor                  | B°7, D°7/B, F°7/B   | G♯°7/B (vii°7, the leading tone is the root)                                                  |
| C E♭ G♭ A in E♭                      | C°7, D♯°7/C, F♯°7/C | C°7 or E♭°7/C; ours offers D♯°7 in E♭                                                         |

The `symbol` strings mix glyphs (`G#7♭5`, `C7#9`, `B♭/C`): sharps come out as `#`, flats as `♭`. Whether the
screens convert `#` before display (`printedSymbol` in `caret-said.ts:115` suggests so) is **UNVERIFIED**.

Why the wrong spellings happen: `spelledChord` (`:294-302`) falls back to the chord's own spelling when the key's
root spelling would need a double accidental anywhere in the chord (A♭7♭5 needs E𝄫; G♯+ needs D𝄪), and the own
spelling picks the other enharmonic. Symmetric chords (dim7, aug) always take the lowest-ranked root, which is the
bass when the bass is a chord tone, so the key never decides the root of a dim7 or aug chord.

### 1.3 Live input (MIDI keyboard)

| Place                      | What it does                                                                                                                                                                                                                        | Source                                                     |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| MIDI port                  | keeps held keys per device; a key held over 60 s is released as stuck; sustain and other pedals are parsed                                                                                                                          | `shared/api/midi/web-midi.ts:35`, `:76-155`                |
| Held keys hooks            | `useKeysDown` = keys physically down; `useHeldKeys` = keys down **or** sustained by the pedal                                                                                                                                       | `features/playback/use-held-keys.ts:6-41`                  |
| Chord finder page          | names `useKeysDown` (pedal ignored) in the key the user chose in the URL (`view.key`)                                                                                                                                               | `pages/chord-finder/model/use-chord-finder.ts:50,77,88`    |
| Rolled chords              | while no key is released, new keys merge into the newest logged chord, so an arpeggiated or rolled chord grows into one chord                                                                                                       | `widgets/explorer/model/chord-log.ts:15-29`                |
| Editor, chord-symbol layer | keys struck within 100 ms form one chord (`STRUCK_TOGETHER_MS`); named with `nameChords` **without the score's key**; the first reading that the symbol parser accepts is written; fewer than 3 pitch classes writes nothing        | `features/edit-score/model/keys-played.ts:10-18`, `:63-83` |
| Editor, both staves        | split by middle C: keys ≥ C4 to the right hand                                                                                                                                                                                      | `keys-played.ts:41`                                        |
| Jam                        | notes struck within a window around each downbeat (`strikeReach = 30/tempo` s) are judged against the asked chord: every struck pitch class must be a chord tone, every chord tone must be struck except the 5th of a 4+-note chord | `features/jam/model/judge.ts:31-42`, `:55-60`              |
| Jam key marks              | the held-keys display uses `useHeldKeys` (pedal-sustained keys included)                                                                                                                                                            | `pages/player/ui/JamPlayerPage.tsx:82`, `:196-198`         |

### 1.4 File and score analysis

| Place                 | What it does                                                                                                                                                                                                                                                                         | Source                                                      |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------- |
| MIDI import, key      | the file's first key signature if any; otherwise `keyOfNotes` over every note, weighted by length in file ticks                                                                                                                                                                      | `song-of-midi.ts:158-164`                                   |
| MIDI import, spelling | every note spelled in that one key (`spellInKey`)                                                                                                                                                                                                                                    | `song-of-midi.ts:175-180`                                   |
| MIDI import, hands    | tracks named piano/RH/LH (EN and RU words) or ≤ 2 tracks are the piano; a single piano track is split at a fixed key (default C4, user can change)                                                                                                                                   | `song-of-midi.ts:33`, `:42`, `:95-114`, `:170-173`          |
| MIDI import, chords   | no chord symbols are made: every bar starts with `chords: []`                                                                                                                                                                                                                        | `song-of-midi.ts:228-231`                                   |
| Editor "Name chords"  | for each beat of the chosen bars, the notes sounding **at that instant** on every staff and both hands are named; a symbol is written when it differs from the last (or every bar with "every bar"); no key passed; no minimum duration; no passing-note, arpeggio or pedal handling | `features/edit-score/model/named-chords.ts:22-43`, `:48-57` |
| Caret readout         | names the notes at the caret when all of them are taken                                                                                                                                                                                                                              | `pages/score-editor/model/caret-said.ts:113-115`            |

### 1.5 Key detection

`keyOfNotes` (`key-of-notes.ts:5-46`): pitch-class histogram weighted by duration (`:32`), Pearson correlation with
the Krumhansl–Kessler major/minor profiles (`:5-6`) over 24 keys (`:8-10`), best one returned. One key for the whole
input: no windows, no modulations, no modes, no confidence returned. Empty input returns D♭ major (probe: the first
key in `KEYS` wins at correlation 0); the importer never calls it empty (`song-of-midi.ts:138`).

Probes: C major scale → C; A harmonic minor scale → A minor; A natural minor scale → C major (relative-key tie
goes to major); C Mixolydian → C major; one note D → D major.

`keysOfChords` (`key-of-chords.ts:94-115`): for each of 24 keys, score = 2 × chords in the key + 1 if the first
chord is the tonic + 2 if the last is + 1 per applied dominant + 2 per V–I cadence (`:101-106`); ties by tonic
heard, fewer accidentals, major first (`:108-114`). Minor keys accept natural and melodic minor tones
(`scale.ts:285-288`). One key per list; probe `C F G C D A7 D G D` gives G, D and A minor tied at 17: no
modulation found.

### 1.6 Roman numerals and function

`readInKey` (`key-of-chords.ts:66-73`) respells each chord in the key, then gives an applied numeral when a
non-diatonic **dominant** (major 3rd + minor 7th, or a major triad) resolves a fifth down to a diatonic chord
(`appliedNumeral`, `:51-64`), else the plain numeral (`numeralOf`, `numerals.ts:275`). Probes:

| Chords, key               | Ours                      |
| ------------------------- | ------------------------- |
| C A7 Dm G7 C, C major     | I V7/ii ii V7 I           |
| C Fm C, C major           | I iv I                    |
| C B♭ F C, C major         | I ♭VII IV I               |
| D♭/F G7 Cm, C minor       | ♭II/3 V7 i (no "N6")      |
| A♭7 G, C minor            | VI7 V (no "Ger+6"/"It+6") |
| Am E7 Am G♯°7 Am, A minor | i V7 i vii°7 i            |

Not covered by the code (read from `appliedNumeral` and `numerals.ts`): applied leading-tone chords (vii°7/V), tritone
substitutes as "subV", augmented sixths, the Neapolitan label, cadential 6/4, borrowed-chord marking (the numeral is
written, "borrowed" is not said), modulation and pivot chords. `harmony.ts:14-34` maps numerals to
tonic/subdominant/dominant (T/S/D) only.

---

## 2. How others do it (facts)

### 2.1 Dorico 6

Source: `research/dorico/score-editing/TEXT_AND_CHORD_SYMBOLS.md` §B1, §B6 (project defaults `D6`), and the UI
strings of the installed Dorico 6 (`/Applications/Dorico 6.app/Contents/Resources/l10n/strings_de.qm`, source
texts of contexts `ChordSymbolInputOptionsWidget` and `GenerateChordSymbolsFromNotesDialogForm.ui`, read with a
Qt `.qm` parser; wording paraphrased here).

**Live MIDI chord-symbol input**: chords played while the chord popover is open are recognised and written; a chord
is collected for 100 ms (`chordSymbolInputDeadTimeMs = 100`), then the popover advances to the next beat. Modal chord
symbols can come from MIDI too. **Recognition options** (Preferences, all user settings):

| Option                              | Choices (default first where known from `D6`)                                                                                                                        |
| ----------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Omissions                           | Ignore in extended chords (default) / Always consider omissions (C+E → C(omit5)) / Ignore in all chords (C+E → C)                                                    |
| Inversions                          | Consider played inversion (default) / Ignore played inversion (then playing the root first or last still marks the inversion)                                        |
| Inversions or altered bass notes    | Include the lowest note in the chord (B C E G → Cmaj7/B) / Exclude it (→ C/B)                                                                                        |
| Altered bass vs more complex chord  | Prefer simpler chord with altered bass (C E G♯ B → E/C) / Prefer more complex chord (→ Caug(maj7))                                                                   |
| Sixth or minor seventh in inversion | Prefer sixth chords / Prefer minor seventh chords                                                                                                                    |
| Suspended seconds                   | Prefer sus2 / Prefer sus9 / Follow context (by position relative to the 5th)                                                                                         |
| Added ninths, added elevenths       | Prefer add2 or add9 / add4 or add11 / Follow context                                                                                                                 |
| Ninth without third                 | Prefer suspension (Csus9) / Prefer addition with omit3 (C9(omit3))                                                                                                   |
| Omission vs addition                | Prefer omissions (C13omit9) / Prefer additions (C7add13)                                                                                                             |
| Augmented with seventh              | Prefer augmented (Caug7) / Prefer sharpened fifth (C7♯5)                                                                                                             |
| Diminished major seventh            | Prefer m(maj7)♭5 / Prefer dim(maj7)                                                                                                                                  |
| Flattened sixth without seventh     | Prefer ♭13 (default) / Prefer ♭6                                                                                                                                     |
| Root spelling                       | Allow all roots (the harmonically right root for the key's scale degree, default) / Disallow double accidentals / Disallow double and remote accidentals (no B♯, E♯) |
| Root ↔ altered bass interval        | Prefer simpler interval (E♭/G) / Allow complex interval (D♯/G), example given: the dominant of G♯ minor                                                              |
| Polychords                          | Ignore or consider played inversion; play one chord, hold it, play the other                                                                                         |

**Generate Chord Symbols From Selection** (Write menu; dialog strings): Detect inversions: Always / Below a specific
pitch (the lowest note must be at or below it) / Never; Ignore omitted fifths: Never / In major/minor triads / In
major/minor triads and chords with 7th; Allow creation of major and minor thirds (dyads); Allow creation of open
fifths; Harmonic rhythm: Every beat / Every bar / Fixed (how single notes and dyads are grouped horizontally for one
analysis); Minimum duration of chords eligible for chord symbols; Minimum duration of single notes following chords
to include in analysis (short notes may be skipped); Only create chord symbols from horizontal passages when
unambiguous; Only use downbeats when combining notes from several positions; Try to detect and handle passing
notes; Use vamp detection (minimum length of vamp chords, maximum separation between vamp onsets). It also has
"Generate Notes from Chord Symbols" and "Paste Chord Symbols as Notes" (`TEXT_AND_CHORD_SYMBOLS.md` B1.8).
Its exact algorithm is not public: **UNVERIFIED** beyond what these options say.

Typed chord grammar, "Reset Enharmonic Spelling", polychords, modal chords, N.C., root-only and pedal symbols:
§B2 of the same file.

### 2.2 Sibelius 26.8

Source: `research/sibelius/library-data/CHORD_SYMBOLS.md` ("How chord recognition and priority work", Takeaways)
and `research/sibelius/score-editing/TEXT_AND_CHORD_SYMBOLS.md` §13, §16.4 (Reference pages cited there).

- **767 chord types** in `ChordTypeLibrary.xml`, each a semitone set with per-note **Vital** and **OnlyOnce** flags,
  a suffix-token set and a **Priority**. 192 groups share one interval set; the lowest Priority wins (priorities
  differ by ≥ 10). A user-defined MIDI voicing for a type makes Sibelius prefer it.
- **MIDI input**: the played pitch-class set is matched against the semitone sets; the voicing decides the type and
  the inversion (D/F♯); **spelling follows the key signature**; an unknown chord writes the played note names in
  red (Ref p.543).
- **Equivalent Chord Text** (Ctrl/Cmd+Shift+K) cycles through the types sharing the interval set; **Respell Chord
  Symbol** cycles root spellings (C → B♯ → D𝄫).
- **Automatic chord completion (AI)**: suggests the next chord, trained on public-domain classical music, with a
  confidence shown as High/Medium/Low or a percentage (Ref p.542–543, p.550).
- **Add Chord Symbols plug-in** (Ultimate): at the start of every bar or every given note value; insert at every
  position / only when the root changed / only when the name changed; choose the staff to write on (Ref p.560–561).
  **Realize Chord Symbols** generates piano/guitar parts in block, Alberti or arpeggio styles.
- Sibelius's "Reharmonize" plug-in named in the brief: not found in our research files; **UNVERIFIED**.

### 2.3 MuseScore 4

- No built-in "chord symbols from notes" and no chord recognition from MIDI in the app (the installed MuseScore 4
  bundles plugins `intervals`, `lilyrics`, `new_retrograde`, `note_names`, `tuning`, none of them a chord namer:
  `/Applications/MuseScore 4.app/Contents/Resources/plugins/`). That MuseScore has no MIDI chord-symbol input at all
  is **UNVERIFIED** (not checked in its source).
- The community plugin **Chord Identifier (Pop & Jazz)** (GPLv2) writes chord symbols above the top staff for the
  whole score or a selection; options: chord symbol or Roman numeral, bass note when not the root, inversion
  notation, colour notes by role, mark incomplete chords (red or "??"), and "Use Entire Note Duration" (consider
  sustained notes, or only notes that start at the position). Source:
  https://musescore.org/en/project/chord-identifier-pop-jazz.

### 2.4 music21 (Python, BSD-3)

Probed with music21 10.5.2 (table in §1.2 and below).

- `chord.Chord.commonName` / `pitchedCommonName` name any pitch-class set (Forte set-class names for non-tertian
  sets: "quartal tetramirror", "whole-tone trichord"), so every input gets a name.
- `harmony.chordSymbolFigureFromChord` is strict tertian: it returned "Chord Symbol Cannot Be Identified" for C E B♭,
  dyads, clusters and quartal chords, and odd names for rich voicings ("Am/CaddB-" for a C13 shell).
- `roman.romanNumeralFromChord(chord, key)` gives augmented sixths and the Neapolitan: probes in C minor gave `It6`,
  `Ger65`, `Fr43`, `bII6`; in C major D F♯ A C gave `II75#3` rather than `V7/V` (no secondary-dominant preference by
  default; a `preferSecondaryDominants` option exists in recent versions: **UNVERIFIED**).
- Key finders in `analysis.discrete`: `KrumhanslSchmuckler`, `AardenEssen`, `BellmanBudge`, `TemperleyKostkaPayne`,
  `SimpleWeights` (https://www.music21.org/music21docs/moduleReference/moduleAnalysisDiscrete.html). Probe on an A
  natural-minor melody (A B C D E F G A): Krumhansl, Aarden, Temperley, Simple → A minor; Bellman → C major. Which
  one `analyze('key')` uses by default: **UNVERIFIED** (it returned A minor). music21 also has windowed key analysis
  (`analysis.windowed`): **UNVERIFIED**, not opened.

### 2.5 tonal (TypeScript, MIT)

`Chord.detect(pitchClasses, { assumePerfectFifth })` (probed with tonal 6): a pitch-class template match that returns
every rotation that fits, slash names for non-root bass, `no5` omissions, `quartal` and `sus24` names; nothing for
dyads except power chords, nothing for clusters. `assumePerfectFifth: true` adds readings that assume the missing
5th. It ignores octaves and voicing (no inversion ranking beyond bass-first), and spells from the given note names
(no key context). Source: probe; `research/_shared/piano-theory-and-libraries/open-source/LIBRARIES.md` §3 says the
same ("a simple template match").

### 2.6 Decompiled app engines (our research)

| App             | Method                                                                                                                                                                                                                                                                                                                                                                                                                        | Notable rules                                                                                                                    | Source |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- | ------ |
| ChordLab 1.0.6  | bass-as-root first if plausible; else slash triad over bass; else every root scored: `(root − bass) mod 12 + 12 × (5 × missing tones + 3 no 7th + 4 (5 and ♭6) + 10 (M3 + ♭7 + 11) + 6 awkward bass + name length)`; 14 implausibility rules; **dyads named** (C+E → C); **tritone alone → rootless dominant 7** (B F → G7)                                                                                                   | `research/chordlab/DETECTION_RULES.md` §1–5, `chord_detector.py`                                                                 |
| GarageBand 10.4 | rule vote: every pitch class 0–11 (even unplayed) scored by a table indexed by note count and interval (root 18, 5th 14, 3rd 12…); 5 special interval sets; **a neural net** (24 → 15 → 15 → 12) for audio/MIDI note recognition; key ("harmonic centre") from tonic progressions with weights, cadence patterns, then chord-in-scale duration weights; **several centres over time** merged, overall key = most frequent     | `research/garageband/DETECTION_RULES.md`; `research/_shared/piano-theory-and-libraries/theory-engine/THEORY_RULES.md` §1, §4, §5 |
| Piano Companion | algorithm B (`ChordNamer.Name`): pitch-class masks; kinds Root / Inversion / Omitted / ForeignBass; scores from a **difficulty per chord** and a **level profile** (Beginner caps difficulty 4, Advanced halves difficulty weight); omittable 5th only with a 3rd, 9th only with 11/13, 11th only with 13; spelling by fewest key accidentals, minor chords lean flat on ties                                                 | `research/piano-companion/CHORD_DETECTION.md` §B; port `chord-detection.ts`                                                      |
| Chordio         | one candidate per played pitch class; cost = bass penalty (0 / 0.5 / 1.0 with the bass dropped as a slash bass) + best of **27 templates** with missing-5th penalties + extra-tone penalties (♭9 on a dominant 0.5, on a triad 1.4…); alternatives shown only for ≥ 4 pitch classes and cost ≤ 3.0; MIDI-import key by Krumhansl–Kessler on a duration histogram (same profiles as ours); live "Hold Last Chord" on the pedal | `research/chordio/THEORY_ENGINE.md` §1–3, §7                                                                                     |
| Suggester 2     | Roman numerals with `N` (Neapolitan), `It/Fr/Gr +6`, secondary `x/y`, tritone `sub` prefix; chord matching `Strict` or `TolerateOmittedIntervals`; rootless voicings labelled "(no1)"; voice leading = closest voicing by summed semitone moves; scale detector from a song's chords ranked by matching ratio                                                                                                                 | `research/suggester-2/THEORY_ENGINE.md` §2.1–2.3, §7.1, §9                                                                       |

### 2.7 Microphone (audio) detection

- Chordify recognises chords from recordings with deep neural networks on a spectrogram, plus a separate beat
  tracker that places chords on beats (https://chordify.net/pages/technology-algorithm-explained/,
  https://support.chordify.net/hc/en-us/articles/360002221018-What-is-Chordify). Model details: not public.
- GarageBand's note-recognition path uses its neural root finder (`research/garageband/DETECTION_RULES.md`, "Algo 1").
- Spotify **Basic Pitch** is published on npm as `@spotify/basic-pitch` 1.0.1, Apache-2.0, "takes audio and converts
  it to MIDI with machine learning" (`npm view @spotify/basic-pitch`); that it runs fast enough in a phone browser
  for live chords is **UNVERIFIED**.
- Ours: YIN single-pitch detection every 50 ms on 2048-sample frames (`pitch-detect.ts:6-44`,
  `use-microphone-notes.ts:19-20`, `:56-64`) with a two-reading steadiness check and a level-jump re-attack rule
  (`hear-notes.ts:23-49`). One note at a time; no chords from the microphone.

---

## 3. Gaps in our engines (facts, with reasoned failing examples)

Each row: what is missing, the evidence, and an example traced through the code or probed.

| #        | Gap                                                                                                        | Evidence                                                                                                                                           | Failing example                                                                                                                                                                                                                       |
| -------- | ---------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| G1       | **No tests at all** for the chord namer, key finders, numerals                                             | §1.1                                                                                                                                               | every behaviour in §1.2 can change unnoticed                                                                                                                                                                                          |
| G2       | **Editor ignores the score's key** when naming played or written chords                                    | `keys-played.ts:13` and `named-chords.ts:34` call `nameChords` with no key; Sibelius spells by key signature (§2.2), Dorico by scale degree (§2.1) | probe: D♯ F♯ A♯ with no key → E♭m, with the key E major → D♯m (iii). The editor passes no key, so a song in E gets E♭m written from the keyboard and from "Name chords"                                                               |
| G3       | **Key-blind root choice for symmetric chords**, and the double-accidental fallback flips spellings         | `spelledChord` `:294-302`; ranking puts bass-root first                                                                                            | B D F G♯ in A minor → B°7 (vii°7 is G♯°7/B); A♭ C D F♯ in C minor → G♯7♭5; G♯ C E in E major → A♭+ (the key's G♯ is lost); A♯ C♯ E G in B major → A♯°7 with alternatives "C♯°7/B♭", "E°7/B♭" (one pitch spelled two ways in one list) |
| G4       | **Dyads and clusters name nothing** in the editor and "Name chords"                                        | `FEWEST_TONES = 3` (`:72`); only the chord finder page names intervals (`finding.ts:42-48`)                                                        | playing C+E in the chord layer writes nothing; Dorico writes C(omit5) or C by option, ChordLab writes C                                                                                                                               |
| G5       | **Rootless voicings and sus voicings** read as other chords                                                | exact-set match, root must be played (`:143`)                                                                                                      | B♭ D E A → B♭maj7♭5 (pianist means C13 rootless); C B♭ D F → B♭/C only (no C9sus4 alternative; ChordLab: C9sus4)                                                                                                                      |
| G6       | **Tritone shell** (B+F) names nothing                                                                      | 2 pitch classes                                                                                                                                    | ChordLab: G7 (no root)                                                                                                                                                                                                                |
| G7       | **"Name chords" samples one instant per beat**                                                             | `named-chords.ts:29-33`                                                                                                                            | Alberti bass C G E G under a melody: at each beat only C+melody or E+melody sound → no chord or a wrong one; a passing tone on the beat (C E G + D) becomes Cadd9/Cadd2; a pedalled arpeggio is never seen as one chord               |
| G8       | No minimum chord length, no passing-note handling, no vamp handling, no "only when changed by root" option | same file; Dorico §2.1 options; Sibelius plug-in §2.2                                                                                              | a quick neighbour chord on beat 2 gets its own symbol                                                                                                                                                                                 |
| G9       | **MIDI import writes no chord symbols**                                                                    | `song-of-midi.ts:228-231`                                                                                                                          | an imported pop song has an empty chord row; Chordio's importer makes chord cells (§2.6)                                                                                                                                              |
| G10      | **One key per file**, no modulation                                                                        | `key-of-notes.ts:28-46`, `song-of-midi.ts:158-164`                                                                                                 | a song that moves up a tone for the last chorus is spelled in the first key throughout (sharps where flats belong)                                                                                                                    |
| G11      | Relative-minor bias in key-from-notes                                                                      | probe: A natural minor scale → C major                                                                                                             | a minor melody without the raised 7th imports in the relative major (no key signature in the file)                                                                                                                                    |
| G12      | No key confidence, no runner-up                                                                            | `keyOfNotes` returns one `Key`                                                                                                                     | the importer cannot ask the user when two keys are close                                                                                                                                                                              |
| G13      | `keysOfChords` cannot find a modulation; ties left to accidentals                                          | `key-of-chords.ts:94-115`; probe tie G / D / Am                                                                                                    | pasted chart in C that ends in D is given G                                                                                                                                                                                           |
| G14      | **Roman numerals miss common chromatic chords**                                                            | `appliedNumeral` `:51-64` only dominants; probes §1.6                                                                                              | A♭7→G in C minor = "VI7" (Ger+6); D♭/F = "♭II/3" (N6); F♯°7→G in C = no applied label (vii°7/V); D♭7→C = "♭II7" (subV7)                                                                                                               |
| G15      | No modes in key detection                                                                                  | 24 keys only (`key-of-notes.ts:8-10`, `key-of-chords.ts:22-25`)                                                                                    | a D Dorian vamp Dm–G is read as D minor (probe), which is fine for the signature but cannot be named "D Dorian"                                                                                                                       |
| G16      | Live chord-symbol input has no "ignore inversion" option and no "include/exclude the bass" choice          | `keys-played.ts:63-83`                                                                                                                             | a beginner playing C/E in the chord layer writes C/E whether or not a slash was meant                                                                                                                                                 |
| G17      | No level/difficulty filter for alternative names                                                           | ranking `:229-236` has no difficulty term; Piano Companion has profiles (§2.6)                                                                     | a beginner can be shown "Am7/C" as the second reading of C6                                                                                                                                                                           |
| G18      | Microphone hears one note at a time                                                                        | §2.7                                                                                                                                               | strumming or a piano chord into the mic yields one noisy pitch                                                                                                                                                                        |
| G19      | Jam judging is strict about extra tones                                                                    | `judge.ts:37-40`                                                                                                                                   | asked C, player plays Cadd9 or C6 → "wrong"                                                                                                                                                                                           |
| G20      | Pedal is unused in analysis of written or imported music                                                   | `named-chords.ts` ignores `draft.pedal`; the live chord finder uses keys down only (`use-chord-finder.ts:50`)                                      | an arpeggio held with the pedal is not one chord in "Name chords"; on the live finder the chord log does merge rolled keys (`chord-log.ts:15-29`) so live use is covered                                                              |
| G21      | **Symbols mix glyphs**: sharps come out as `#`, flats as `♭` in one list (golden tests, 2026-12-18)        | `chord-finder.test.ts`                                                                                                                             | `D#m` in E major next to `B♭` in F; T13 spells chords by the key and should settle one form                                                                                                                                           |
| G11 note | Re-probed 2026-12-18: the A natural minor scale now reads **A minor**; G11 no longer holds                 | `key-of-notes.test.ts`                                                                                                                             | —                                                                                                                                                                                                                                     |

What is already at parity (facts): bass-first inversion naming like Sibelius/Dorico "consider played inversion";
foreign-bass slash chords (C/A) like Piano Companion's ForeignBass and ChordLab step 2; omitted 5th/9th/11th rules
close to Piano Companion's omittable rules; up to 3 alternative readings like Chordio; "Equivalent chord" cycling
(`chord-symbol.ts:180-199`) like Sibelius's Equivalent Chord Text; the 100 ms struck-together window equals Dorico's
`chordSymbolInputDeadTimeMs = 100`; Krumhansl–Kessler profiles identical to Chordio's importer; applied dominants
V/x that music21 does not prefer by default.

---

## 4. Suggestions: ranked engine changes (mine)

Ranked by value to a learner over cost. Size: S (< 1 day), M (1–3 days), L (a week or more). Risk = chance of
changing names users already see.

| Rank | Change                                                                                                                                                                                                                                                                                                                                                                                                        | Why (ties to)                                           | Files                                                                                                                                                             | Size      | Risk                                           |
| ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- | ---------------------------------------------- |
| 1    | **Golden tests for the chord namer and key finders**: a table of played keys → expected first reading and alternatives, in and out of a key, built from §1.2's probes, Piano Companion's worked examples (`CHORD_DETECTION.md` §A.3/B.7) and ChordLab/GarageBand ports as a second opinion. Pin today's behaviour before changing it                                                                          | G1; project rule "a bug fix starts with a failing test" | new `chord-finder.test.ts`, `key-of-notes.test.ts`, `key-of-chords.test.ts`, `numerals.test.ts` beside the code                                                   | M         | none (tests only)                              |
| 2    | **Pass the score's key everywhere a chord is named** (editor chord layer, Name chords, caret readout); key changes inside the piece use the key at that bar                                                                                                                                                                                                                                                   | G2; Sibelius and Dorico spell by key                    | `keys-played.ts:12-18`, `named-chords.ts:22-43`, `caret-said.ts:114` (key at tick from the draft)                                                                 | S         | low (spelling only)                            |
| 3    | **Key-aware spelling and roots**: choose the root of symmetric chords (dim7, aug) by the key's leading tone / scale degree; when the key's root spelling needs a double accidental, keep the key's root and allow the double accidental (Dorico's default "allow all roots"), or offer Dorico's three-way setting                                                                                             | G3                                                      | `chord-finder.ts:294-302`, ranking `:229-249`                                                                                                                     | M         | medium (changes some names; covered by rank 1) |
| 4    | **Rethink "Name chords" as a windowed analysis**: gather notes over a harmonic-rhythm window (beat / half bar / bar), weight by duration and metric position, include pedal-sustained notes, skip notes shorter than a threshold, drop a non-chord tone when a simpler chord explains the rest, write a symbol only when the chord changes; options modelled on Dorico's dialog (§2.1) and Sibelius's plug-in | G7, G8, G20                                             | `named-chords.ts` (rewrite), new `shared/lib/music/harmony-window.ts`, `chord-finder.ts` (a scored "best explanation of a note set with extra tones" entry point) | L         | medium (new results for an existing button)    |
| 5    | **Chord symbols on MIDI import** using rank 4, as an import option (off by default for piano pieces, on for lead-sheet-like files)                                                                                                                                                                                                                                                                            | G9                                                      | `song-of-midi.ts` (fill `chords`), import choice UI                                                                                                               | M after 4 | low                                            |
| 6    | **Dyads, tritone shells, clusters**: name dyads as Dorico's options do (C+E → C or C(omit5), C+G → C5), B+F → G7 (no root) as an alternative, C D E → Cadd9(no5) / Cadd2; keep the page's interval view for two notes                                                                                                                                                                                         | G4, G6                                                  | `chord-finder.ts:72`, `:222-266`, `keys-played.ts:66`                                                                                                             | S–M       | low                                            |
| 7    | **Rootless and sus readings as alternatives**: when a reading with the root added below matches a 9th/13th chord, offer it ("C13 (no root)"), and offer C9sus4 for C B♭ D F next to B♭/C. `captured-voicing.ts:45-50` already adds the root when it is known: reuse that idea                                                                                                                                 | G5                                                      | `chord-finder.ts` (`readingsOn`), `captured-voicing.ts`                                                                                                           | M         | low (alternatives only)                        |
| 8    | **Key over time**: windowed key-from-notes (e.g. 4–8 bar windows, smoothed, with a switching cost) to place key changes on import; return a confidence and runner-up so the importer can ask; try Aarden–Essen or Temperley–Kostka–Payne profiles next to Krumhansl–Kessler and keep the one that wins on our corpus (`npm run corpus`)                                                                       | G10, G11, G12                                           | `key-of-notes.ts`, `song-of-midi.ts:158-180`                                                                                                                      | M–L       | medium (import spelling changes)               |
| 9    | **Modulation in chord lists**: segment `keysOfChords` with GarageBand's approach (tonic and cadence patterns first, duration-weighted fit for the rest, merge equal neighbours)                                                                                                                                                                                                                               | G13                                                     | `key-of-chords.ts`                                                                                                                                                | M         | medium                                         |
| 10   | **Roman numerals for chromatic chords**: N6, It/Fr/Ger+6, vii°7/x, subV7, cadential 6/4, "borrowed" marking from the parallel key; Suggester 2's labels (§2.6) as the vocabulary; music21's results as a test oracle                                                                                                                                                                                          | G14                                                     | `numerals.ts`, `key-of-chords.ts:51-73`, `harmony.ts`, i18n `en`/`ru`                                                                                             | M         | low                                            |
| 11   | **Live input options** (settings): ignore played inversion, include or exclude the bass in the chord, sus2/sus9 and add2/add9 by context — the Dorico list (§2.1), only the few a learner meets                                                                                                                                                                                                               | G16                                                     | `keys-played.ts`, settings entity, i18n                                                                                                                           | M         | low                                            |
| 12   | **Level-aware ranking**: a difficulty per chord shape and a level profile (Piano Companion §B.2–B.3) so beginners see C6 → "C6", advanced users see the jazz alternatives first                                                                                                                                                                                                                               | G17                                                     | `chord-parts.ts` (difficulty), `chord-finder.ts` ranking, settings                                                                                                | M         | medium                                         |
| 13   | **Jam tolerance**: accept added 6/9 and doubled tones as "right, with extras", report them                                                                                                                                                                                                                                                                                                                    | G19                                                     | `judge.ts:31-53`                                                                                                                                                  | S         | low                                            |
| 14   | **Modes in key-from-chords** (Dorian, Mixolydian) for naming only, not for key signatures                                                                                                                                                                                                                                                                                                                     | G15                                                     | `key-of-chords.ts`, `modal.ts`                                                                                                                                    | M         | low                                            |

Not suggested: adopting tonal or music21 as the engine. Ours already does more than tonal (voicing-aware ranking,
foreign-bass readings, key spelling) and the project forbids duplicate implementations; both are useful as **test
oracles** in a scratch script, not as dependencies.

**Licences of what we would reuse**

| Item                                                                                  | Source                                         | Use                                                                  |
| ------------------------------------------------------------------------------------- | ---------------------------------------------- | -------------------------------------------------------------------- |
| Krumhansl–Kessler, Aarden–Essen, Temperley–Kostka–Payne, Bellman–Budge profile values | published research; music21 (BSD-3) lists them | usable as is (numbers)                                               |
| Dorico's option list                                                                  | Dorico 6 UI strings (proprietary)              | inspiration only; write our own words                                |
| ChordLab, GarageBand, Chordio, Piano Companion rules and weights                      | decompiled proprietary apps                    | inspiration only; derive our own weights and test against our corpus |
| Suggester 2 numeral labels (N, It+6…)                                                 | standard theory notation                       | usable rewritten                                                     |
| tonal                                                                                 | MIT                                            | usable as is, but only as a test oracle (no second engine)           |
| music21                                                                               | BSD-3                                          | usable as a test oracle                                              |
| Basic Pitch model                                                                     | Apache-2.0                                     | usable as is, if rank 15 is ever built                               |

## 5. Microphone chord detection (ranked low)

Facts: §2.7. Suggestion (rank 15, L, high risk): a polyphonic path only if the owner asks for "play a chord into the
mic". Two ways: (a) chroma (12-bin pitch-class energy from an FFT, several frames) matched against our chord
templates, cheap and offline but weak on piano overtones and inversions; (b) Basic Pitch notes → our `nameChords`,
better notes but a model download and CPU cost on phones (**UNVERIFIED** speed). Either way the existing single-note
YIN path stays for the tuner and note drills. I would not start it before ranks 1–8.

---

## 6. Coverage

**Our code, read whole:** `chord-finder.ts`, `chord-name.ts`, `hear-notes.ts`, `key-of-notes.ts`,
`captured-voicing.ts`, `key-of-chords.ts`, `harmony.ts`, `numeral-find.ts`, `pitch-detect.ts`,
`features/files/model/song-of-midi.ts`, `features/edit-score/model/keys-played.ts`, `named-chords.ts`,
`widgets/explorer/model/finding.ts`, `chord-log.ts`, `pages/chord-finder/model/use-chord-finder.ts`,
`features/playback/use-held-keys.ts`.
**Read in part:** `chord-parts.ts` (lines 1–80 and 269–301, and grep of the rest for sizes/sevenths/alterations;
skipped the suffix builders in between), `chord-quality.ts` (lines 1–40 and the export list; skipped the remaining
table entries), `chord-symbol.ts` (`equivalentChord`, 180–199), `scale.ts` (283–306), `passing-chords.ts` (category
list, `chordInKey`), `numerals.ts` (export list only; `numeralOf` behaviour taken from probes), `key.ts` (Key type,
exports), `web-midi.ts` (60–165), `features/jam/model/judge.ts` (30–93), `use-microphone-notes.ts` (40–80),
`JamPlayerPage.tsx` (190–202), `use-jam.ts` (100–130), `caret-said.ts` (100–125), `song-of-pasted-chart.ts`
(60–100), `typed-progression.ts` (15–45).
**Not read:** `chord-grammar.ts`, `chord.ts`, `voicing*.ts`, `voice-lead.ts`, `nashville.ts`, `modal.ts`,
`interval*.ts`, `simple-chord.ts`, `scale-chord.ts`, `entities/progression-library/model/in-songs.ts` (only its
call to `keysOfChords` seen), `hear-notes.test.ts`, `captured-voicing.test.ts`, `song-of-midi.test.ts` (tests were not
run).

**Research files, read whole:** `research/README.md`, `chordlab/DETECTION_RULES.md`,
`garageband/DETECTION_RULES.md`.
**Read in part:** `piano-companion/CHORD_DETECTION.md` (first 200 lines: §A, §B, §C; the rest not read),
`chordio/THEORY_ENGINE.md` (§1–8; §9 is a pointer), `suggester-2/THEORY_ENGINE.md` (§2.1–2.4, §7.1, §8–10; skipped
§1, §2 tables, §3–6, §11–14), `_shared/piano-theory-and-libraries/theory-engine/THEORY_RULES.md` (§1, §4, §5;
skipped §2 scales, §3 chord naming), `_shared/.../open-source/LIBRARIES.md` (grep for detect/tonal only),
`dorico/score-editing/TEXT_AND_CHORD_SYMBOLS.md` (Part B only), `dorico/ui-flow/DIALOGS_AND_SCREENS.md` (grep),
`sibelius/library-data/CHORD_SYMBOLS.md` (recognition section and takeaways; skipped the 767-type list and diagram
data), `sibelius/score-editing/TEXT_AND_CHORD_SYMBOLS.md` (§13, §16.4, §17), `chordlab/chord_detector.py` and
`garageband/gb_chord_detector.py` (run, function list read, bodies not read).
**Not read:** `piano-companion/chord-detection.ts` and its test, `piano-companion/THEORY_ENGINE.md`,
`chordio/CONTENT_FORMATS.md`, `suggester-2/tools/`, `sibelius/.../PIANO_TRAINER_COMPARISON` (§4 chord vocabulary
comparison, would be worth a look for the typed-chord side), `dorico/piano-trainer-comparison/`,
`theory_engine.py`, `practice_engine.py`, the rest of `example-data/` (books, scores, courses): not needed for
engines. `reference-apps/chordify/` holds screenshots only (listed, not opened).

**Web:** Chordify technology page and support article (search excerpts, not scraped whole); MuseScore Chord
Identifier page (scraped whole); music21 `analysis.discrete` page (summary only), `harmony` and `roman` pages
(summaries only, too thin to cite for details; facts above come from the probes instead); Steinberg's online Dorico
manual could not be loaded (the help site redirected or errored), so Dorico facts come from the installed app's UI
strings and our research; npm registry entry for `@spotify/basic-pitch`.
EOF
cd /Users/kristianbraila/projectsGIT/Personal/piano-trainer && git status --short
