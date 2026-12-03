# R39-11 · Exercises and Quiz, redesigned

Premium here means an exercise reads like the page of the book it comes from (its bars engraved, its technique in a
line) and a quiz shows how far you have come at a glance, as Tenuto's and Functional Ear Trainer's lists do.

## The rulings as they stand

- Exercises is one library with Accompaniment and Progressions (R30-4), in the Songs library's shape: search, place
  chips, Sort and filter with its count and Show n, folders that fold with counts, a heart. Never stars or chips by kind.
- "Quiz: one setup and four drills for every trainer; a cadence trainer."
- Every Practice page has its own settings (a gear). A key is the root grid. Play controls sit above the keys.
- No finger numbers on or under the keys; no explanation line under a control (an ⓘ at most).
- A trainer has its setup page (canvas 134): Drill, Shown, Level, Custom chord qualities, Timing, the best score, Start; its run plays on keys (Show answer, Clear, Check, Next) and ends on Results. A song's Check is the same run over the song's chords, Close back to the song. Exercise's Start opens the Player with a setup sheet.
- **An exercise's page in the Chords page's shape (canvas 185, loop, 2026-11-15; `exercise.py`):** one piano, one
  bar, one shape across Practice. The keys edge to edge under Back · Exercise · Piano (no gear: count-in and waiting
  are the Player's settings), the first position lit in the Scales page's tones, named; the name in the serif with its ♡ and its book; one card of its first
  bars on the staff with what it trains; The exercise as one group (Number, Hands, Rhythm, Next key: Circle of fifths ·
  Chromatic, Octaves where it has them, Tempo, Target tempo); How to play in words. One floating bar: Key (the root
  over its caption, opening the key picker) · Start (honey, the Player) · Listen (the Player in Listen). The card writes
  the playing hand's staff alone, "Bars 1–2 of 30" under it. Built 2026-11-15. Never the hand drawing with finger numbers, the Key as a row as well as in the bar, or Listen
  and Start as a dock of two buttons.

From r61 `research-player-songs.md` (removed; `git show f7e9ef0b9:.scratch/r61/plan/research-player-songs.md`), §1 item 5:

5. **The exercise tempo ladder climbs by itself, as its ⓘ promises.** (built, 11e15e1bc)
   - **Research:** Tiny Instrument TAKEAWAYS #16: `BPMGoalRecord` with "next rung after a goal" [exact name]. 03 §3: `MasteryRule … cleanRuns(count)` [exact]. Metronaut UI §6.3: "Score above %u%% to validate this step" [exact].
   - **Change:**
     - In `useExercisePlayer`, on each counted Wait pass (`passes` increments):
       - 0 slips: `cleanRun += 1`. At 4, `setTempo(rungAbove(tempo))` and reset the count.
       - ≥ 1 slip: set the tempo to the rung below `rungOf(tempo)` (not below 60) and reset the count.
     - The machine must report whether the last pass was clean before `moveTo` clears `slips` (add `lastPassClean: boolean`).
     - Wait mode measures no evenness, so the ⓘ becomes: "Climb one rung once four passes in a row are clean. After a slip, step back a rung. The exercise opens at the tempo you last played it at."

## Today

`src/pages/exercises` (the library, `widgets/practice-library`), `src/pages/exercise` (an exercise's page),
`src/pages/quiz` (`widgets/trainer-list`), `src/pages/trainer`; strings `practice.ts` `exercisePage`, `quiz.ts`.
Exercises: rows with a book icon, a long line and ···, a pencil in the bar. Quiz: rows with coloured icons and an
explanation line, My gaps behind a target icon in the bar.

## Will build (canvas rows 9 and 10)

Exercises: the library as Accompaniment's (place chips All · Favourites · Recently used · Finger technique · Barry
Harris · Piano With Jonny · Mine; filter Level and Focus); each row a roll of the figure, name, what it trains, its
level, Listen, the heart. An exercise's page: book, name, what it trains; its first bars engraved (No. 1 · bars 1–2
of 28 · C major); Number − No. 1 +, Key ▾ (root grid; Next key: This key · Circle of fifths · Chromatic); Hands Left
hand · Both · Right hand; Rhythm Even · Dotted · Reverse dotted (Hanon); Tempo and Target tempo, a bar showing how
near; Completed today (what was played, the next key); Technique. Listen and Start above the keys, which show the
position. Settings: Count-in, Metronome sound, Wait for the right note, All piano settings. Laptop: the library left,
the exercise right.
Quiz: My gaps first (its count, the skills named, Start); the trainers by group (Chords and intervals, Scales and
keys, By ear, Reading), each row with its best score in a ring, what it asks, Best · runs or Not tried yet. A trainer
opens its setup: name and record, Drill Flashcards · Name it · Play it · By ear with ⓘ (how it asks), Level, Options
(Chord qualities 4 of 16 ›, Keys ›, Inversions), Rounds 10 · 20 · Until stopped, Timing (Time limit ›, Advance
automatically), Start. A run: × End the run, Round 3 of 10, the tally, progress, the chord on the grand staff and on
the keys, four answers on one root, the verdict (Not quite: it's F major, with A lowest) and Next. Laptop: the
trainers left, the setup right.

## History

- 2026-11-08: drawn (canvas v9); waiting for the owner.

Sources: Hanon, The Virtuoso Pianist (No. 1); Tenuto and musictheory.net's exercise setup (drill, range, rounds);
Functional Ear Trainer's progress rings; `catalog.ts`, `quiz-groups.ts`, `quiz.ts`.

## Canvas 127 (2026-11-11): one segmented control, one stepper, 44 high

- **A choice of two or three in a settings group stands under its label,** across the group's width, so "Ascending ·
  Descending · Harmonic" and "Even · Dotted · Reverse dotted" read whole; it was squeezed beside the label and cut.
- **The segmented control is the Player's:** 44 high, 11 outside and 9 inside; the stepper's − and + are 44 square.
  Changed once in the kit, so Scales, Intervals, Progression, Exercise, Metronome, Tuner and the libraries' Sort and
  filter all follow.
- **Hear it** buttons 44; End the run 12 from the edge.

## References (2026-11-08)

The reference apps each page was refactored to, in the calm language (owner: "refactor them properly and look at
the example apps and websites"):

- An exercise: Hanon Pro (Listen, a metronome, tempo).
- Quiz and a run: Tenuto (named answers), Functional Ear Trainer (levels, accuracy), Duolingo Music (the verdict bar).
