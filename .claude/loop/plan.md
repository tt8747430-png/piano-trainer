# The loop's plan

The loop's state, read from this file and never from a summary. How it runs (asks first, one item a step, commit,
never stop) is the `work-loop` skill; finished items move to `done.md`. The history before 2026-12-17 is in
`piano-data/archive/claude-loop-2026-12-17/`, kept for the record and never read as instructions.

## Now

- Loop: running
- Session: cb71ef1c-a431-4a3f-a34e-ea8b275553ae
- Area: `design-system`
- Item: [design-system] the new look: vivid flat colour, grades, roles, type, motion, merged components, the site
- Reached: design site and shared components closed; next: watch every moving part of the kit (press, switch, menu, picker, dialog, sheet, toast, tooltip, playback) and fix what feels wrong; then [score-quality] and [dorico-around] stay paused, design system only
- Checklist: Build the new design system
- Steps: Study Duolingo, Geist, shadcn and others (100%); Map which components to merge and rename (100%); Build colour grades, roles, type and motion (100%); Restyle and merge the components (100%); Redesign the design system site (100%); Check every page, test, commit and push (85%)

## The owner's asks, verbatim (open)

- [ ] (owner, 2026-12-28; local session) "now you need to ignore the app in this loop and to improve the design ssystem and each component. we need proper colors proper color grades, proper styles proper roles and proper compontents, proper interaction, proper animations and so on. read the skills for the design systems and other skills for the ui and components and so on. and also read these design systems i dont know whether these the original ones or just a remake, they are open source. and also check the websites that have such components like shadcn or vercel and other websites and improve the design system website look and also vercel.design.md linear.design.md. and ask me now the questions you need because then i wont be available". ANSWERS (owner, 2026-12-28, verbatim): look: "i want more vibrant colors like the duolingo or flat colors and not these default claude colors and beige and all these default colors. be creative."; the app: "we just improve the components and the design system and ignore how the app will look like if we change this component."; font: "yes, geist, and everything you need"; going live: "we now develop and you continue in loop and dont stop and everthing is on the develop for now. ignore the main"; corners: small (6 px controls, 8 to 12 px cards and windows, full round only for avatars and switches); motion: quick and clear (100 to 250 ms, buttons react when pressed, nothing for decoration); serif: "make proper typography across the app"; merging: "yes, and also check proper names, and descriptive names that are correct and mean what the components does and why does it exist. and merge the existing components that do same or similar thing and merge and make like an interface with multiple deep options(i dont know how this principle is called, correct me)" (it is called a deep module). Later the same day: "do you need somehting else to ask?" (answered: no) and "so now im am not available and continue in loop and dont stop". Files: ~/Downloads/vercel.design.md, ~/Downloads/linear.design.md (third-party interpretations) (Read as: [design-system] and [design-docs] become one job: the new look itself, in `packages/tokens` and `packages/ui`, and the site. The app's own screens are not worked on.)
- [ ] (owner, 2026-12-27; local session) "and log a bug with low quality on the score in the editor or player" (Read as: the engraved score is drawn blurry or coarse in the editor or the Player. Logged, not yet reproduced. Queue: [score-quality].)
- [ ] (owner, 2026-12-27; local session) "we need now to make a new design siystem" (Read as: the next job, before the rest of [dorico-around]. Queue: [design-system].)
- [ ] (owner, 2026-12-27; local session) "and i want to be able to see each voice separately and the thing with the dorico features like merge open score to a closed score and other features like tabs and openings parts in tabs and other features" (Read as: see any one voice alone, quickly; condense or reduce an open score, a staff per voice, to a closed score on two staves, and back; tabs in the editor, with parts and layouts opened in their own tabs, as in Dorico; then Dorico's neighbouring features that we lack.)
- [ ] (owner, 2026-12-26; local session) "and also this page and skeletons and also it behaves very strangely, doesnt have the correct music engraver engine and look at this should be everywhere, we should use the same correct engraver and also" (With two iPhone pictures of Explore › Fantaisie-Impromptu: the skeleton, a card and a grey block unlike the page that follows; and the page, its score with a blue Ped., loose systems and the "Open in my library" button over the music.)
- [ ] (owner, 2026-12-26; local session) "you fixed it wrong, why did you think that the keyboard should be pinned, refactor properly, research properly, check other apps and examples and so on and make proper refactor. and also are this groups hardcoded or properly made , and also these floating buttons workflow and design should be refactored, i dont like how they are floating like this although i scroll, propose a better solutions. and make proper skeletons like in this administrations pages and all other pages so that the pages dont flicker, and in this storage page can happen that the text excceds the widgh and then is wrapped while downloading ... and the text flickers then . and check all kinds of such bugs" (With four iPhone pictures: Settings at rest and scrolled, where the round Back button floats over the account card and the search field blurs under the clock; Feature flags, empty, with both "New flag" and a floating +; Storage and backup, "Download for offline use Downloading… 83%". Groups: answered, ordinary database rows.)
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

- [ ] [score-quality] BUG: the score looks low quality in the editor or the Player (owner, 2026-12-27). Not reproduced yet; the owner did not say which screen, device or zoom. Compare both at rest, while and after pinching or zooming, in Page, Lines and Panorama, on phone and laptop, by Day and Night; suspect first: the score kept as a scaled picture after a zoom (`PageCanvas` pans and zooms by transform).
- [ ] **[design-system]** A new design system (owner, 2026-12-27: "we need now to make a new design siystem"). Comes before the rest of [dorico-around]. Audit today's tokens, kit and screens; gather the owner's earlier words on looks; research reference apps and Mobbin; draw the system on the canvas (colour, type, space, shape, motion, every component and state, phone and laptop); then port it.
- [ ] [dorico-around] Dorico's features next to these that we lack, from its manual: list, then build in order of use

## Parked

- Postponed on the owner's word (2026-12-18): the other 153 choir songs and the alto "O noapte sfântă".
- Ruled out for now: falling notes, mode guides, Harmonise a melody note, a Verovio fork, our own engraver, share-alike sources.
- Small leftovers found when the old plans were removed (2026-12-27): a shared playlist still writes a personal song as `kind: 'own'` (needs a migration, `content-model.md`); `LOWER_TAILS` and `onRaisedDegree` in `src/shared/lib/music/numerals.ts` are still written by hand; the old canvas kit has colours typed into its boards and private names shared between modules (goes with the old look); the choir score builder's refactor (its README). What the score editor, lessons and practice still lack is under "Not built yet" in their specs.
