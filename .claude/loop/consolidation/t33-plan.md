# T33 — Rhythm by taps: a Player mode that judges timing only

Research: Metronaut's rhythm game (research/metronaut/PIANO_TRAINER_TAKEAWAYS.md #5, PRACTICE_AND_SCORE_FOLLOWING
§4.5: tap when the cursor reaches each note; same timing classes as its score following), Tiny Instrument's
`rhythmTap` step (content.md L1), content rank 7 (tap a rhythm).

## Today

Player modes are `listen` and `wait` (`features/playback/practice-mode.ts`); Wait judges pitches per moment
(`practice-machine.ts`); runs end in `RunResults` with accuracy, streak and pace.

## Build

1. `rhythm` joins PRACTICE_MODES: the music plays at the chosen tempo (count-in on), the learner taps space,
   the screen's tap pad, or any MIDI key / microphone onset; each onset of the chosen part (a hand, a staff or
   all) is matched to the nearest tap within a window.
2. Timing classes (Metronaut): on time ≤ 40 ms, close ≤ 100 ms, early/late beyond, missed; extra taps counted.
   Pure judge with a golden table; ms scaled with tempo kept constant.
3. On the score: each note's head tinted by its class as it passes (the Wait colours), a slim early/late meter.
4. Results: accuracy = on time + close, mean offset (you rush / you drag), the run saved like other runs
   (progress store step if the shape grows).
5. Works with no instrument (tap pad on phone, space on laptop), en and ru, both sizes.
