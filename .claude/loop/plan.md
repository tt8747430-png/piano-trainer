# The loop's plan

The loop's state, read from this file and never from a summary. How it runs (asks first, one item a step, commit,
never stop) is the `work-loop` skill; finished items move to `done.md`. The history before 2026-12-17 is in
`piano-data/archive/claude-loop-2026-12-17/`, kept for the record and never read as instructions.

## Now

- Loop: stopped
- Area: `design-docs`
- Item: [design-docs] a design system site at /docs/design-system
- Reached: every part of packages/ui has its page; next: pages for the app's own blocks (navigation, player, score, editor), showing the real ones
- Checklist: Put every component in the package
- Steps: Map what the music parts depend on (100%); Move the music code into its own package (100%); Move the music parts into the kit (100%); Move the design site's own pieces (100%); Give each a page with switches (92%); Check, try in Chrome and push (0%)

## The owner's asks, verbatim (open)

- [ ] (owner, 2026-12-28; local session) "what about the widgets and all other components?" (Read as: [design-docs] after the shared music parts: reusable parts inside widgets, features and pages move into `packages/ui`; blocks that need accounts, saved songs or sound stay in their layer and still get a page on the site with the real component; one-screen parts stay with their screen. Counted 2026-12-28 after the move of `src/shared/ui`: 51 parts outside the package need nothing of the app and are used in two or more places: they move next. Asked again the same day: "arent all the tsx file to move to packages?" Answered: no, screens and app-tied blocks stay.)
- [ ] (owner, 2026-12-28; local session) "does it also contain the compontents used for the design page. all teh components should be in the compononents package, save this" (Read as: a standing rule. Every reusable component moves into `packages/ui`: the music parts of `src/shared/ui` and the design site's own pieces, each with its page on the site.)
- [ ] (owner, 2026-12-28; local session) "does this contain all the components of the app?" (Read as: [design-docs] it should. Answered: the kit is complete, but only 5 of the 126 shared music parts in `src/shared/ui` are shown. Next: add the reusable ones; parts of one screen stay out.)
- [ ] (owner, 2026-12-28; local session) "and the code sections doesnt seem to show the correct code" (Read as: [design-docs] the code under each example must be what one would really write.)
- [ ] (owner, 2026-12-28; local session) "i dont like the playground, improve it and fix everything" (Read as: [design-docs] the live component with switches on each component page gets a better layout, and every flaw seen on the way is fixed.)
- [ ] (owner, 2026-12-28; local session, with a screenshot) "why do we have this bug so often" (Read as: explain and end the recurring error the screenshot shows.)
- [ ] (owner, 2026-12-28; local session, with a screenshot) "something is wrong on this webstie when i click" (Read as: [design-docs] clicking something on the design system site goes wrong; the screenshot shows what.)
- [ ] (owner, 2026-12-28; local session, with a screenshot) "make proper switches to switch all the buttons states and other things. also look how other websites do this" (Read as: [design-docs] each component page gets live controls for its options and states, as Storybook, Mantine and Radix have, changing the real component and its code.)
- [ ] (owner, 2026-12-27; local session) "make proper page and improve it and also look at how other webistes to this and the webistes i added to you and how they look" (Read as: [design-docs] the page at /docs/design-system must look and work like Geist, shadcn, Spectrum and Apple's HIG: a front page, search, a page per component with its options, foundations drawn properly.)
- [ ] (owner, 2026-12-27; local session) "And only the admin has access to this page." (Read as: `/docs/design-system` uses the same admin guard as `/admin`; it is linked from Administration. Replaces my plan to leave it open.)
- [ ] (owner, 2026-12-27; local session) "But we need real components. We don't need to duplicate all our code just to show this in the docs. UI docs is just a root. We don't need to do a separate whole package for this. All our components should be displayed on this page, not separate components duplicated (example components). We need real components on this site to make a proper design system." (Read as: [design-docs] has no docs folder in the package and no example files; `src/pages/design-system` renders the real components from `@piano/ui` and `src/shared/ui` directly, all of them, and prints the code from the props.)
- [ ] (owner, 2026-12-27; local session) "so now look at this session and the components refactor proposal and these web sites and we need to make like something like this with a /docs/design-system route and with a look something like the vercel gist website or like the shadcn website […] https://vercel.com/geist/introduction […] https://spectrum.adobe.com/foundations/brand https://ui.shadcn.com/docs/components https://developer.apple.com/design/. code structure like the phase 1 and also propose maybe also a better solutions. and also check the websites and how they look and we need to do like such a website for our components and design system instead of the one from the admin panel. we need a proper site" (With pasted text: Figma's 12 design system examples, Vercel's Web Interface Guidelines, Apple's design principles, and an earlier session's proposal: npm workspaces, `packages/tokens`, `packages/ui` as `@piano/ui`, `apps/web`; a repo of its own only when a second app exists. Queue: [design-docs].)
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

- [ ] **[design-docs]** A proper design system site at `/docs/design-system`, in the manner of Geist and shadcn, in place of the admin panel's page; the kit and tokens as packages inside this repo (phase 1 of the proposal, or better).
- [ ] [score-quality] BUG: the score looks low quality in the editor or the Player (owner, 2026-12-27). Not reproduced yet; the owner did not say which screen, device or zoom. Compare both at rest, while and after pinching or zooming, in Page, Lines and Panorama, on phone and laptop, by Day and Night; suspect first: the score kept as a scaled picture after a zoom (`PageCanvas` pans and zooms by transform).
- [ ] **[design-system]** A new design system (owner, 2026-12-27: "we need now to make a new design siystem"). Comes before the rest of [dorico-around]. Audit today's tokens, kit and screens; gather the owner's earlier words on looks; research reference apps and Mobbin; draw the system on the canvas (colour, type, space, shape, motion, every component and state, phone and laptop); then port it.
- [ ] [dorico-around] Dorico's features next to these that we lack, from its manual: list, then build in order of use

## Parked

- Postponed on the owner's word (2026-12-18): the other 153 choir songs and the alto "O noapte sfântă".
- Ruled out for now: falling notes, mode guides, Harmonise a melody note, a Verovio fork, our own engraver, share-alike sources.
- Small leftovers found when the old plans were removed (2026-12-27): a shared playlist still writes a personal song as `kind: 'own'` (needs a migration, `content-model.md`); `LOWER_TAILS` and `onRaisedDegree` in `src/shared/lib/music/numerals.ts` are still written by hand; the old canvas kit has colours typed into its boards and private names shared between modules (goes with the old look); the choir score builder's refactor (its README). What the score editor, lessons and practice still lack is under "Not built yet" in their specs.
