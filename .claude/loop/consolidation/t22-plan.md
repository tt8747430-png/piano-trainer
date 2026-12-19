# T22 — Lesson blocks where you play and the app checks, and listen

Plan A9; research `research/content.md` L1 (Tiny Instrument's 26 step types: `staffPlay`, `readStaff`, `rhythmTap`,
`listenExample`…), T2 (Chordio's quizzes: play a named chord in any octave, a pitch-class check). Every lesson today
explains; none checks.

## Today (2026-12-20)

- Lessons are Markdown sources with Markdoc tags (`shared/lib/content-source/tags.ts`, 20 block tags: staff, chord,
  scale, interval, progression, voicing(s), grid, pattern, steps, question/answer, image, callout, link, variants,
  takeaway, step) compiled to the lesson body; since T30 every lesson and course has its source and publishes
  through it.
- The Player's Wait mode (`features/playback/practice-machine.ts`, `practice-mode.ts`) already waits for the notes
  of each moment and judges a held set against them; the trainer (`features/trainer`) judges a played chord by
  pitch classes.

## Steps

1. **`play` tag.** `{% play notes="C4 E4 G4" /%}`, `{% play chord="Cmaj7" /%}` or `{% play staff="…" /%}` (a short
   staff text, several moments); `octave="any"` when only the pitch classes count (Chordio), exact keys otherwise
   (`registerMatters`); `hands`. Compiles to a `play` block; the lesson JSON Schema and the source round trip
   (`text-kinds` test) cover it. Check: the source test and the schema migration.
2. **`listen` tag.** (Steps 1 and 2 land with step 4: a block kind needs its renderer in `widgets/document`.) `{% listen notes=… /%}` / `chord=` / `progression=`: a sound to hear first, the notation hidden
   until shown (ear-first lessons). Same checks.
3. **One matcher.** The judging of a held set against the asked moment moves to one place both the Player's Wait mode
   and the `play` block use (exact keys or pitch classes); no second implementation in the lesson. Check: its golden
   table, and the Player's Wait tests unchanged. (Read 2026-12-20: the Player's Wait mode checks exact keys per
   moment, `practice-machine.ts` `isComplete`; the trainer checks pitch classes with missing and extra marks,
   `round-machine.ts`, `round-keys.ts`. The `play` block needs both, so the one matcher is built with step 1, not
   before.)
4. **The blocks on the page** (`widgets/document`): MIDI keyboard, the on-screen keys and the microphone where the
   Player accepts them; the asked notes lit, each moment ticked as it is played, Done when all are; Try again. Canvas
   first (the lesson board), phone and laptop, en and ru.
5. **Lesson progress.** A lesson with `play` blocks counts as practised when they pass; course steps with completion
   rules (`reachBPM`, `cleanRuns`, `accuracy`) come after (plan, content rank 13).
6. **Content.** Add `play` and `listen` blocks to the first lessons where the text already asks the learner to play
   (introduction, intervals, chords), through Texts and translations so the sources stay the only way they change.
