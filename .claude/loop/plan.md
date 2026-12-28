# The loop's plan

The loop's state, read from this file and never from a summary. How it runs (asks first, one item a step, commit,
never stop) is the `work-loop` skill; finished items move to `done.md`. The history before 2026-12-17 is in
`piano-data/archive/claude-loop-2026-12-17/`, kept for the record and never read as instructions.

## Now

- Loop: running
- Session: cb71ef1c-a431-4a3f-a34e-ea8b275553ae
- Area: `app`
- Item: [creative-ui] Screens that still look like a default UI
- Reached: Courses and Learn done and pushed (opening notes on full colour); Explore's wave icons and the empty Profile next
- Checklist: Give Explore and Profile their own idea
- Steps: See Explore and Profile, phone and laptop (0%); Draw Explore's songs from their own music (0%); Fill the empty Profile with a real start (0%); Try them in Chrome, commit and push (0%)

## The owner's asks, verbatim (open)

- [ ] (owner, 2026-12-20; local session) "And you should be creative with all the UI, not like this default UI, like this cloud look, beige look, and such things. We should be more creative."

## Questions for the owner (recorded, not asked; the loop built its recommendation)

- [ ] (2026-12-26) Sixteen songs keep their English names in Russian because no Russian original is confirmed: `came`, `face`, `fellow`, `glory`, `heaven`, `house`, `lift`, `mercy`, `nojs`, `soon`, `together`, `wander`, `wonder` (Called to Play, level 1), `wonderful`, `swing-low`, `michael-row`. Which Russian names do you sing them under? Recommendation: keep the English until you name them.

1. (T2, 2026-12-18) Delete the draft course `add` from the database? It is an empty placeholder (titled "add", no
   Russian title, no lessons, made 2026-10-29, nothing refers to it). The backup and `revert.sql` are ready in
   `piano-data/archive/backups/database/2026-12-18-draft-course-add/`; the delete asked for a confirmation that
   expired unanswered, so the row is still there. Recommendation: delete it.
2. (T5, 2026-12-18) The task said cadences, drill levels and fingerings become database rows. Built instead: the
   cadence voicings and scale fingerings are JSON in the app (fixed theory tables, like the chord and scale data),
   and the drill levels stay code (each is a recipe built by rules, not a list). Hanon became a row as asked, and
   the guide, legal and credits are `document` rows. Say if any of these should be rows the admin can edit.

## Queue (open)

- [ ] [creative-ui] The ask of 2026-12-20: screens that still look like a default UI, seen fresh on the new design system, phone and laptop; the plainest ones get an idea of their own

## Parked

- Postponed on the owner's word (2026-12-18): the other 153 choir songs and the alto "O noapte sfântă".
- Ruled out for now: falling notes, mode guides, Harmonise a melody note, a Verovio fork, our own engraver, share-alike sources.
- Small leftovers found when the old plans were removed (2026-12-27): a shared playlist still writes a personal song as `kind: 'own'` (needs a migration, `content-model.md`); `LOWER_TAILS` and `onRaisedDegree` in `src/shared/lib/music/numerals.ts` are still written by hand; the old canvas kit has colours typed into its boards and private names shared between modules (goes with the old look); the choir score builder's refactor (its README). What the score editor, lessons and practice still lack is under "Not built yet" in their specs.
