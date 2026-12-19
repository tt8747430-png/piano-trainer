# Content still in code, and the rules that name notes, intervals and chords (research, 2026-12-18)

Owner, 2026-12-18: "research more about what content we still have in our code and also the rules that compute
interval spelling and naming. I don't know what you mean by naming." Extends `music-data-in-typescript.md` (the music
vocabularies) and `vocabulary-and-editing.md`; nothing listed there is repeated. Paths are under `src/`. Worked
examples were run against the real functions from a scratch script outside the repo.

## 1. Other authored content in `src/`: facts

There is no `entities/*/content/` folder any more: pieces, lessons, courses etc. are already rows.

| Item                                                                                                                                  | Where                                                                           | Size                   | Who would edit |
| ------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- | ---------------------- | -------------- |
| Badge definitions (6 badges, 4 tier goals each)                                                                                       | `entities/progress/model/badges.ts`:21-28                                       | 6 rows                 | owner          |
| Milestones ("first lesson", "perfect take")                                                                                           | `entities/progress/model/milestones.ts`:14-24                                   | 5 rows                 | owner          |
| User guide: sections and step order                                                                                                   | `pages/how-to-use/model/guide.ts`:7-64 (text in `settings.howToUse`)            | 6 sections, 26 steps   | owner          |
| Credits list (Verovio, samples, fonts, lesson authors)                                                                                | `pages/about/ui/AboutPage.tsx`:8-30                                             | 13 rows, names in code | owner          |
| Legal section order and "updated" date                                                                                                | `pages/legal/ui/LegalPage.tsx`:7-20 (text in `legal`)                           | 9 + 7 keys             | owner          |
| Chord finder "Try" examples                                                                                                           | `pages/chord-finder/ui/ChordFinderPage.tsx`:42-46                               | 3                      | owner          |
| Section-heading words for imports, **en and ru words in code, two lists that disagree** (`outro` → ending in one, outro in the other) | `features/files/model/draft-of-score.ts`:42-49; `song-of-pasted-chart.ts`:30-40 | 6 and 9                | owner          |
| Section kinds and which lists offer them                                                                                              | `shared/lib/arrangement/chord-sheet.ts`:16-48                                   | 12 kinds, 2 subsets    | owner          |
| Available tensions per chord (theory table)                                                                                           | `shared/lib/music/colour-notes.ts`:3-17                                         | 9 rows                 | owner          |
| Settings defaults                                                                                                                     | `entities/settings/model/types.ts`:61-420, `bars.ts`:27                         | ~20 objects            | developer      |
| Explore sample library (**fake people**: "Maria Ionescu"…), dev only behind `VITE_EXPLORE_SAMPLES`                                    | `app/explore-samples.ts`:13-117, `shared/config/build.ts`:3                     | ~8 songs               | developer      |
| Note colours per pitch                                                                                                                | `shared/ui/score/score.css`:183-~240                                            | 12                     | designer       |
| Keyboard shortcuts                                                                                                                    | registered by the code that handles them, `shared/lib/shortcuts/registry.ts`    | —                      | developer      |

Not found: onboarding/tour, search synonyms (search indexes the data itself), question banks (trainers generate
questions; their levels are in the earlier inventory), canned feedback beyond i18n templates.

**Locale namespaces that are really content** (`shared/i18n/locales/en`, lines; ranges are a key's start to the next):

| Namespace part                                                     |          Lines | Kind                                      |
| ------------------------------------------------------------------ | -------------: | ----------------------------------------- |
| `legal` (privacy, terms)                                           |             79 | long prose                                |
| `settings.howToUse`                                                |  273-329 (~57) | how-to prose                              |
| `editor.meaning` (Italian terms explained)                         |  642-719 (~78) | glossary                                  |
| `quiz.levels`                                                      | 194-298 (~105) | curriculum names                          |
| `account.profile.badges`, `.achievements`                          |    10-99 (~90) | badge texts                               |
| `music.quality`, `scaleKind`, `scaleName`, `interval`, `tempoWord` |           ~150 | vocabulary names                          |
| `practice.about`, `quiz.about`, `quiz.how`                         |            ~60 | page blurbs                               |
| `quiz.why`                                                         |        300-340 | explanation **templates** filled by rules |

The big namespaces (`editor` 1,684, `practice` 1,015, `player` 617, `songs` 610) are mostly UI strings.
Note: `music.interval` names 27 intervals; `INTERVALS` has 31 (`A2`, `d5`, `A5`, `d7` have no name). Whether they
are ever shown by name: **[unverified]**.

## 2. The computing rules, plainly

### (a) Interval naming and spelling

An interval has two numbers: **letter steps** (C→E is 2 letters up: a "3rd") and **semitones** (C→E♭ is 3).
`intervalBetween` (`shared/lib/music/interval.ts`:98-103) counts both; the name is the table entry with that pair:
`INTERVALS` (`interval.ts`:40-72, e.g. `m3 = (2 steps, 3 semitones)`, `A2 = (1, 3)`); the lookup is in
`widgets/explorer/model/chord-labels.ts`:13-22. So C–E♭ is a minor 3rd **because E is the third letter from C**;
C–D♯ has the same sound but D is the second letter, so it is an augmented 2nd. Run: `C→E♭ = {2,3} → m3`,
`C→D♯ = {1,3} → A2`.

The other direction, writing the upper note, is `spellAbove` (`interval.ts`:83-87): move the letter by the steps,
then add whatever ♯/♭ makes the semitones right. `m3 above C = E♭`, `m3 above F♯ = A`. If that would need a triple
accidental it falls back to a plain spelling (`spelledOn`, :75-81).

### (b) Note spelling in a key (F♯ vs G♭)

A played key is only a number (pitch class 6). `spellInKey` (`scale.ts`:295-300) looks for that sound among the
key's own scale notes (`keyTones`, :285-288; minor keys add melodic minor's raised 6th and 7th); found → that
spelling. Not found → sharps if the key signature has sharps, else flats (`keyPrefersSharps`, `key.ts`:57).
Run: pitch 6 in D major → F♯ (in the scale); in D♭ major → G♭ (in the scale); in C or F → G♭ (not in the scale,
no sharps). Which tonic to write
(F♯ or G♭ major) is "fewer accidentals" (`tonicSpelling`, :68-73); the fixed preferences D♭, E♭, F♯, A♭, B♭
are a 12-case rule (`rootSpelling`, `note.ts`:154-169).

### (c) Chord naming: played notes → "Cmaj7/E"

`nameChords(keys, key?)` (`chord-finder.ts`:222-266):

1. **Catalogue of shapes, built once by rules.** `CHORD_PARTS` (`chord-parts.ts`:348-368) generates every chord from
   parts: triad × size (7th, 9th…) × seventh × added tones × alterations, using small tables (`TRIAD_INTERVALS`,
   `SEVENTH_INTERVAL`, `ADDED_INTERVAL`, `ALTERED`, `SIZES`, `TRIAD_ADDS`, :44-125). 197 chords. Each also gets
   versions with a 3rd, 5th, 9th or 11th left out where players omit them (`leavable`, `chord-finder.ts`:50-65).
2. **Try each played note as the root**: shift the notes so that note is 0 and look the set up (`readingsOn`,
   :140-165). A bass that is not the root must be the 3rd, 5th, 7th or 6th (`plainInversion`, :115-128), else it is
   read as a chord over a foreign bass (:182-206).
3. **Rank** (:229-249): fewer odd alterations, fewer missing notes, simpler chord, root position before slash.
4. **Spell** the root from the key if given, else the plainer spelling (`spelledChord`, :294-302).
5. **Suffix**: if the intervals match an entry of the `QUALITIES` table, its `suffix` (`partsSuffix`,
   `chord-parts.ts`:310-313; `qualityWithIntervals`, `chord-quality.ts`); otherwise composed by rules
   (`ruleSuffix`, :250-308, with the triad/seventh name tables in `chord-name.ts`:12-36). Then
   `root + suffix + "/" + bass` (`writtenSymbol`, `chord.ts`:43-48).

Runs:

- E3 G3 B3 C4 → `Cmaj7/E` (1st inversion). C E G B → `Cmaj7`, then `Em/C`.
- A C E G → `Am7`, then `C6/A`, `C/A` (same notes, three honest readings; rank puts the root-position one first).
- C E B♭ D → `C9`, 5th left out. F♯ A♯ C♯ in G♭ major → `G♭`; with no key → `F#`.

The **words** ("Major 7th") come from i18n `music.quality.<id>` (`locales/en/music.ts`:52-99), used e.g. in
`pages/score-editor/ui/ChordWizard.tsx`:160. The chord finder page shows the symbol only. A chord built by rules
with no `QUALITIES` entry has a symbol but no word name **[unverified]**.

**What "naming stays code" means.** The algorithm (steps 2-5, the shape catalogue, left-out rules, ranking,
spelling) stays TypeScript with its tests. The list it reads, `QUALITIES` (46 entries: id, family, suffix,
aliases, intervals), becomes data; the words stay in i18n. The part tables in `chord-parts.ts`:44-125 are grammar
of the generator, not a list a musician curates: they stay code.

## Suggestions

| Item                                                                     | Home                                                        | Why                                                      |
| ------------------------------------------------------------------------ | ----------------------------------------------------------- | -------------------------------------------------------- |
| `QUALITIES`, scales, instruments, marks (earlier inventory)              | JSON in `src/`                                              | engine reads them; checked at build                      |
| Available tensions (`colour-notes.ts`)                                   | JSON, a field of each quality                               | theory table per chord type                              |
| Section kinds + import synonyms (en/ru)                                  | JSON in `src/`, one list                                    | merges two disagreeing lists; words per language         |
| Badges, milestones (goals)                                               | JSON in `src/`                                              | owner tunes numbers; code checks ids                     |
| User guide, legal, credits                                               | database rows (text kinds, like lessons)                    | prose the owner edits without a release; inline editable |
| `editor.meaning` glossary                                                | i18n now; later with the expressions JSON                   | belongs to the expression vocabulary                     |
| `quiz.levels`, vocabulary names                                          | i18n                                                        | display names                                            |
| `quiz.why`, UI strings                                                   | i18n                                                        | templates filled by rules                                |
| Settings defaults, shortcuts, note colours (tokens)                      | code / `tokens.json`                                        | behaviour and design, not content                        |
| Explore samples                                                          | removed 2026-12-20 (a dev-only fake library; dev reads the real one) | no shims, no fake people                                  |
| Interval/spelling/key rules, chord-finder algorithm, chord-parts grammar | code                                                        | rules, not lists                                         |

## Decision (2026-12-20, owner's ask: "why do we need to write them down one more time … read them once")

Checked again: every list a musician curates is read once from data — rows (pieces, lessons, courses, progressions,
patterns, styles, exercises, figures, Hanon, guide, legal, credits) or JSON in `src/` (chord qualities, scales,
fingerings, cadences, expressions, tempo words, instruments, section kinds, goals, playback, text styles). What is
still written as a list in code names an algorithm: `VOICINGS` (each name is a way to stack the notes, a case in
`voiceChord`), `EXERCISE_DRILLS` (each a generator), the trainers (each a question maker). A row refers to one by
that name (an exercise's `drill: "five-finger"`), so the name has to exist in code; the `as const` list is the one
place it is written, and the TypeScript type and the content schema's enum are derived from it. Moving these names
to data would split one thing across two places with nothing checking that they agree, the opposite of the goal.
The one real duplicate found, the dev-only fake public library, is deleted.
