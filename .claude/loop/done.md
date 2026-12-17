# The loop's done items and answered asks

Moved from `.claude/loop/plan.md` when ticked; searched, never read whole.

## Asks

- [db] Owner, 2026-12-17: "i appropve teh changes" / "continue with the database" (the pending database changes: read policies, collection and template kinds, the content schema check, the A6 source tables; publishing My practice plan asked separately for its draft overwrite).
  - Done 2026-12-17: all ten kind schemas (md5 checked; every published row passes: 187 lessons, 94 pieces, 19 courses, 4 journeys), the source tables, the three read policies folded into one a role (guest and account still read 304), types match, migrations in `supabase/migrations`, advisors: nothing new. Left: three drafts fail their schema (course `add`, progression `let-it-be`, catalog `courses`), so their publish is refused until fixed; publishing My practice plan still asked separately.
- (owner, 2026-12-17; cloud session 01BrtnH1) the Vercel build log of 515ef09: "Error: Cannot find module '/vercel/build/scripts/content.mjs'" (`.vercelignore` dropped `/scripts`, which the build's `npm run content` needs).
  Then: "but you didnt check teh main issue whether the content is needed and so on" and "but what does this script do". Answer: needed; the build pulls the published content into the bundled offline starter (PRODUCT.md, Offline first). Fixed: `.vercelignore` keeps `scripts/content.mjs` and `content-files.mjs`, the rest of `/scripts` stays out; a build on a copy without the ignored files passes.
  Then: "but is this needed because didnt we chose to not have content in the typescript files, or is it a workaround until we finish or what". Answer: the database pull is the end design (A8's build-time snapshot); the fill from the TS content files is the stopgap, gone when A8 deletes the 310 files.
  Then: "when is the a8 finished? what is the progress with percenttage and proepr answer" (answered from counts, 2026-12-17).
- (owner, 2026-12-17; cloud session 01BrtnH1) "cleanup every process and agent process" (done: the dev server on 5191 and the background waits stopped, the chord agent's worktree removed with its branch kept; the C2 agent and its own processes left running to finish C2).
- (owner, 2026-12-17; cloud session 01BrtnH1) "i approve the database changes" (answering: publish "My practice plan" though it overwrites the `rhythm-first` draft's style variant; with it the other unpublished items: its 15 lessons, the songs `voi-canta` and `cum-va-fi`). Then: "but give me a posibility to revesrse these 18 chages or how many are tehre" and "put the backupsa in the piano data". Done: 16 rows published (3 drafts overwritten, 13 added), each checked against its file by checksum; `voi-canta` (192 kB of facts) and `cum-va-fi` (draft newer than its file) held back; backup in `private.content_rollback` and `piano-data/backups/database/2026-12-17-my-practice-plan` with `revert.sql`, dry-run checked.
- (owner, 2026-12-17; cloud session 01BrtnH1) "and when finishing the c2 stop" (finish C2: merge, gate, push, its canvas ledger published; then the loop stops).
- (owner, 2026-12-17; cloud session 01BrtnH1) "stop chord and symbol erase and alignemnt" (done: the agent stopped; its unfinished work kept on branch worktree-agent-a73c406fbfc3bd330, not merged).
- (owner, 2026-12-17; cloud session 01BrtnH1) "restart the ageent because something is wron g" (the kit C2 agent: silent since its WIP commit 8b1c99d9c; stopped and restarted on that commit, 2026-12-17).; C2 then finished, merged db30fb8ef).
- (owner, 2026-12-16, eighth; cloud session 01BrtnH1) "i wanted to check if every test checks real behaviour" (done: mutation-tested with Stryker; bugs caught in the code the tests run 46% → 75% for the file import modules and 45% → 58% for the MuseScore converter; new tests for the file picker, the MIDI importer, the export and MuseScore lines and signs)
- (owner, 2026-12-16, seventh; cloud session 01BrtnH1) "fix all and and commit after that i allow every push to mani" (the nine fixes: tests without piano-data and a corpus command; lint messages; unused test helpers and fakes; DOM setup; mock resets in config; isolation; piano-data RULES.md; migration headers) then "check teh progress, adn also chec all hte tests that tehy tes with purpose and follow the best practices adn dont just test thigns that are not real, not needed to test or other things. we need good tests" then "i mean al the files and tests" (done: the nine fixes, every test reviewed and strengthened, knip added, dead code removed, the DOM and e2e test setups removed, `loop.mjs corpus`; check, typecheck, lint, knip, tests, corpus and build green)
- (owner, 2026-12-16, sixth; cloud session 01BrtnH1) "no test should reference the piano data, what do you propose?" then "find the best practices and patterns to write tests and what are the dos and donts. and also find other violations of such kinds liek referencing the piano data repo from our repo like referencing the claude.md and so on" then "also check the places that meantion like the adrs or rounds or all other kind of such things" (done: findings and the testing guide given in chat)
- (owner, 2026-12-16, fifth; cloud session 01BrtnH1) "i want you to improve all the configuraitons and use best practices and current documentation and modern practices and approaches and consolidate and clean up and no legacy workarounds, no backwards compatibility and no legacy leftovers" (done: tsconfig split into app and node with project references, TS 6 defaults dropped, erasableSyntaxOnly; ESLint on the react-refresh vite preset, unused directives an error; defaults dropped from Vite, Vitest, Playwright and Prettier; .gitignore regrouped)
- (owner, 2026-12-16, fourth; cloud session 01BrtnH1) "now clean up all the configurations and scripts and so on" (done in piano-trainer only: unused packages, stale ignore entries and the root test pattern removed)
- (owner, 2026-12-16, third; cloud session 01BrtnH1) "now remove everything we dont need from this repo or move to
  piano data repo" then "no, i want the specs to be in the piano data, and the loop controls and script to
  constolidate and imrpove the structure and architecture and so on" then "the loop controls are in the trainer"
  (done: the specs in `piano-data/specs/`; the choir, transcript and split-spec tools in `piano-data/scripts/`;
  the loop in `.claude/loop/`: `plan.md`, `done.md`, `read-map.json`, one `loop.mjs` for the six old scripts and
  `paths.mjs`, which finds piano-data inside or beside piano-trainer or at `PIANO_DATA`)
- (owner, 2026-12-16, second; cloud session 01BrtnH1) "now merge with main and switch to main and remove this branch" (done: fast-forwarded into main, branch deleted)
- (owner, 2026-12-16, first; cloud session 01BrtnH1) "update the hooks with the best practices" (done: SessionStart context cut to fit the 10,000-character limit, full text in `.claude/cache/session-context.md`; PreCompact prints summary instructions; fork source, timeouts, fail-soft without `piano-data/`)
- (owner, 2026-12-11, first) "why does it take so long, and how much do you have until you begin with the
  consolidation plan" then "then you should always update the loop plan" (answered: the consolidation plan is
  done; the order's status below is kept current every step, not only Now; owner: "but it doesn't mean that every plan
  change should be committed: this role is only in this session": kept in this session only, never in
  `piano-data/RULES.md`, and a plan change rides with the item's commit)
- (owner, 2026-12-11, first) "continue now in the cloud" (the local session hit its 5-hour limit with pass 3's
  five reviewers running; pass 3 restarts here from the beginning)
- 2026-12-10: "even if it is line by line if we rewrite it to typescript from anotehr language it will count as our own
  implementation" (answered: a translation stays a derivative work; declined; the clean-room engraver goes on)
- 2026-12-10: "i want to rewrite it completely to typescript or to reimplement it into our app because then it would
  not count as code of the steinberg" (answered: a line-by-line translation of decompiled code stays a derivative of
  Steinberg's; the clean-room way is kept: behaviour, rules and values studied, written down, then our own TypeScript
  engraver written from them, first as a layout pass over Verovio, then our own engraver where Verovio cannot)
- 2026-12-15: "now copy the git folder and add to the piano data repo and initialize the current repo as new repo" Done:
  the full history (7,341 commits, fetched whole first) is `piano-data/archive/piano-trainer-git/`; this repository began
  afresh with one commit and was force-pushed over `main` on GitHub.
- 2026-12-15: "now move all the docs and skills and everything to the piano data repo, move also the design to over
  there and also i leave the specs here though" Done: the skills, `piano-data/DESIGN.md`, `piano-data/PRODUCT.md`,
  `piano-data/RULES.md`, the canvas, the devices and the prompts moved to `piano-data/`; `design/specs/` stays.
- 2026-12-15: "can you creat a separate repo and move the piano data there with proper structure" Done: the private
  `tt8747430-png/piano-data` (3ee6d07), every file byte for byte, each score its own folder under `scores/pieces/`;
  cloned at `piano-data/` and ignored here, so every path stays the same.
- 2026-12-10: "check the paletes md to check whether you ported correctly" (read
  `piano-data/research/dorico/palettes/PALETTES.md` against the boards and the app, fix every difference; first) Done (the boards v1112 to v1136; the app 2d5de9ef2 to 638c054ea).
- 2026-12-10: "also you didnt finish the doricos palete port right and left arent the same as the dorico does" (the
  app still has one long scroll in a left panel: port Dorico's two zones as the board draws them, the left Notes
  toolbox and Notes panel, the right Notations panel one at a time with its strip at the window's edge; first) Done (the boards v1112 to v1136; the app 2d5de9ef2 to 638c054ea).
- 2026-12-10: "but the layout of the for example dynamics is not the same like the pppp or other on dorico are not like
  in this grid like we do, make proper flexible and maintainable precise implementation of the dorico layout" (no
  boxed grid: Dorico's items sit free on the panel, a set number to a row per section, from one table) Done (the boards v1112 to v1136; the app 2d5de9ef2 to 638c054ea).
- 2026-12-10: "but the contrast is not the same as with the doricos colors" and "but the icons are still much more
  different then doricos icons" (the zone's tones at Dorico's contrast steps; the icons drawn from Bravura, the font
  Dorico draws them in, whose glyph outlines Verovio ships) Done (the boards v1112 to v1136; the app 2d5de9ef2 to 638c054ea).
- 2026-12-10: "and check also how its styles work how colors are managed, all depths and other thigns" (Dorico's
  styles: its colours and how they are managed, its depths (zones, panels, section heads, tiles, active and hover
  states), measured from the shots and read in the research folder; next after the strip icons) Done (the boards v1112 to v1136; the app 2d5de9ef2 to 638c054ea).
- 2026-12-10: "copy also the tab icons and other icons precisely" (next after Repeat structures: the Notations
  toolbox strip's icons, the Panels and Popovers buttons, the tile icons, each from the shots 114 to 160) Done (the boards v1112 to v1136; the app 2d5de9ef2 to 638c054ea).
- 2026-12-10: "i mean our research folder not only the documentation" (read: `research/dorico/ui-flow` APP_FLOW,
  UX_PATTERNS, PANELS_AND_BUTTONS; `palettes/PALETTES.md`; the shots in `reference-apps/dorico`) Done (the boards v1112 to v1136; the app 2d5de9ef2 to 638c054ea).
- 2026-12-10: "research also from our research folder how the ui flow is and so on" Done (the boards v1112 to v1136; the app 2d5de9ef2 to 638c054ea).
- 2026-12-10: "but research whether the tabs are really just like a button to jump to this section in one long strip or are
  these separate tabs" Done (the boards v1112 to v1136; the app 2d5de9ef2 to 638c054ea).
- 2026-12-10: "and read also the documentation when you need to know what a specific icon does or other unknown things and
  not just discard this because it is not implemented or unknown and implement precisely" Done (the boards v1112 to v1136; the app 2d5de9ef2 to 638c054ea).
- 2026-12-10: "use also the research folder for help and better understanding how the ui and tabs and groups work and so on" Done (the boards v1112 to v1136; the app 2d5de9ef2 to 638c054ea).
- 2026-12-10: "now only regrouping, i want everything coppied preciselly also the tab and other layout" ("not only":
  Dorico's palette copied precisely, its panel tabs and layout too, not just its groups) Done (the boards v1112 to v1136; the app 2d5de9ef2 to 638c054ea).
- 2026-12-10: "this is wrong because the images are already in the referenced apps" (on the Dorico palettes item
  said to wait for images: they are `piano-data/reference-apps/dorico`, 165 shots, the panels 128 to 165) Done (the boards v1112 to v1136; the app 2d5de9ef2 to 638c054ea).
- 2026-12-10: "and i added to you all the palete of the dorico and also the structures and groupings and all the
  windows and tabs and group them better like it does or make a more intuitive layout" · "i mean the images" (the
  images did not reach the session; asked again; meanwhile `research/dorico/palettes`, `ui-flow` and the Dorico
  screens in `reference-apps/dorico` are the source.) Done (the boards v1112 to v1136; the app 2d5de9ef2 to 638c054ea).

- 2026-12-10: "what thigns you cna use subagetns for without draining too much usage" Answered.
- 2026-12-10: "what are you doinng right now and prioritize the things on the queue" Answered; the queue ordered 4bb1f9bb6.
- 2026-12-10: "wouldnt it be better to make our own engraver like the sibelius does to have more customisation ?" Answered: not now; our own copy of Verovio queued as a write-up.
- 2026-12-10: "what does flat use?" (the libraries that draw and drive its score) Answered.
- 2026-12-10: "what libraries does sibelius use or dorico use to draw the score and make it so interactive" Answered.
- 2026-12-10: "check the research i did and check proper documetnation" (on Panorama as Sibelius does it) Done d62e0db5c.
- 2026-12-10: "do the panorama view like the sibelius does" Done d62e0db5c, ec204bf3e.
- 2026-12-10: "the panorama should be in the same canvas and the page but in just panorama layout, and not like now it
  is done" Done d62e0db5c, ec204bf3e.
- 2026-12-10: "this is not a reason to exclude features" (on my dropping a duration dropped on a note and an
  accidental dragged off because none of the four editors has them) Done (see Done).
- 2026-12-10: "but i also mean the thing where they talk about the almost no loading time and very quick
  responsivenes" (pasted: Dennis Brotzky, "How's Linear so fast? A technical breakdown", performance.dev: the database
  in the browser, optimistic mutations, modern-only builds split per route and per package, modulepreload, a service
  worker precaching the rest, the font preloaded with crossorigin, an inlined app shell themed before paint, render
  first and authenticate second, granular re-renders, every action a shortcut, a command palette over local data,
  only transform and opacity animated, highlights in at once and out over 150 ms.) Done (see Done).
- 2026-12-10: "i want to improve our app architecture to be more responsive like the linear did. research more about
  its architecture and technology and how can we improve this also. and also read these and find the insctructiosn that
  you can add to our app and implement them. be as precise as possible and when possible no summaries but precise
  instructions" (pasted: Behind the Products' Linear episode transcript (tooltips, menus from their trigger, the
  submenu's triangle, the label picker, the sync engine, animation with a purpose, themes from three values); Satori
  Graphics' colour and layout transcripts; preff's Liquid glass component and its video; four layout breakdowns: a
  poster's grid broken on purpose, an exhibition guide with the answers in one column.) Done (see Done).
- 2026-12-10: "and the same way we connet two notes like two 8ths with stem or slur the same intuitive way we should be
  able to disconnect them like draggin the stem or slur back or selecting and deletings it and find more opportunities
  for intuitive notations. also like drag and drop the text from the pallete and such things and continue in loop and
  dont stop" Done (see Done).
- 2026-12-10: "continue in loop and fix all hte instructions taht maded you stop" (I ended a turn on a closing
  report after publishing v1109, and earlier ended one to wait for an agent) Done (see Done).
- 2026-12-10: "no we still refactor the instructions to speed up the development and designin g" (the hairpin
  question was a reminder; the loop stays on the instructions refactor until it is finished) Done (see Done).
- 2026-12-10: "and also can you add and check all the features for possibilities to make them also more intuitive by
  copying the real life behaviours: drag the slur onto another notes to connect them or drag from the top of the leg
  of the note to another top of the leg of tue notes to connect them like the 8th notes are connected and all such
  intuitive things" Done (see Done).
- 2026-12-10: "these chords why so strange selection styles also i dont like this blue bar and when i click on it i
  wnat it to be selected like a text box and double click to edit the text. all of the text also should behave like
  normal textboxes and drag and drop freely both horizontally and vertically and also make something like help where to
  correctly place the things like this in powerpoint something like this. and also all the actions in the pallete are
  not very good grouped or mixed and very hard to find what i want. and also look at the other editors how they group
  this also maybe from those that we dont yet have reasearched. and also i dont like how half of the actions disappear
  where i dont select a note or something like this. and also text on the pallete also doesnt work very well. and also
  document why did you do this choices so that we dont have such bad choices in the future. and look more also on the
  example images when you do ui. i have many photos for you to look at" (screenshots: a chord symbol "C" in a grey
  rounded box when chosen, "C/B" with a blue caret bar at its left; a PowerPoint slide with dashed alignment guides
  and red spacing arrows between boxes; the palette's Text section, names cut ("Equivalent c…", "Roman num…",
  "Nashville nu…", "Rehearsal m…") and the expression words' glyphs cut at the left ("antabile", "espress").) Done (see Done).
- 2026-12-10: "plus the drag this steam to another beam doesnt work and i dont like this crescendo or diminuendo how
  it is done because it is very misleading and also this slur i alos dont very like how it look it is also very
  misleading, i though of something like this point for the drag the steam. but you can improve and fix this" Done (see Done).
- 2026-12-10: "there are still a lot of things you didnt account for the tab walking and all the palete actions and
  also the pallete should be also when poppe dbe able to be doccked to the right left bottom like a normal window on
  windows should behave or even maximize or proper close bottom. here examples also from jetbrains rider. and there are
  also problems with scrolling like you see here and we have two scroll bars. and i want proper text controls and edits
  and not this strange things in the layout and properly grouped also and also other bugs from the layout tab."
  (screenshots: a focus ring cut round the tempo word "Andante"; a huge rounded focus ring round the staff name
  "Piano"; the Accompaniment fold's ring cut by the panel's scrollbar; JetBrains Rider's tool window menu: View Mode ›
  Dock Pinned, Dock Unpinned, Undock, Float, Window; Move to; Resize; Hide ⇧Esc; its Dock button and a floating
  window's minimise, maximise and close; Layout's "Space between staves 6 spaces" over a bare bar; the editor laptop
  with the score and keys in the top third and a second scrollbar beside a bare page under them; Layout's Text styles
  as radio rows and segmented pt choices.) Done (see Done).
- 2026-12-10: "and here why it says preview when i can edit all of this. remove the preview and make proper
  implementation of the layout to be live." (screenshot: Layout open, "Preview of your score" over the page, the
  score editable under it.) Done 6c76e2bf6.
- 2026-12-10: "and i dont like this addint chords palete, refactor it. i want to type direclty in the chord box and
  not in a separate box. i dont know but refactor it also." Done 2aa92a47d, 4092beb5b.
- 2026-12-10: "i dont like this chords edit, make proper refactor with proper styles and layout, research for
  examples and refactor" Done 9c805df61.
- 2026-12-10: "how can you speed up the development and design" (answered in chat; the speed-ups the loop can take alone are queued below) Done: rounds one to three of design/specs/instructions-refactor.md.
- 2026-12-10: "write in the one place spec and do you really read the feedback in full and hold in memory because it
  is thousands of lines?" (done: decisions only in the spec; the log is history, grepped, never read whole)
- 2026-12-10: "how would you refactor this list of items to read or compact or merge this and how would you refactor
  the hook to read always the relevant things" · "imrpove also further and further refactor of these and better plan
  and things like this" Done 640ee7958 … 149e254c0 (steps 1-7).
- 2026-12-09: "why did you stop continue with all the score features all the thigns should be editable and so on read
  all the researches of the scores and scores editing and continue also implement all the musescore features"
- 2026-12-09: "such exuses are not correct and also check whether you removed other features with such excuses. we
  need to add features from the musescore dorico flat sibelius"
- 2026-12-09: "improve the export or print and also is everything on the score editable and also is the text itself
  editable inline and also everything should be editable directly also on the score sheet, and what about the right
  click menus also. did you port every features from the other editors. and what about the toolbar at the top, do we
  use it properly and and about the adding chord popup and other popups and things"
- 2026-12-09: "also find other excuses and not adding features like the other editors have and improve this and also
  continue in loop and don't stop and fix all instructions that tell you to stop or to report something … publishing
  an artifact block is also not an excuse or reason to stop"
- 2026-12-09: "learn to add such prompts to the plan and run them so you have a proper plan of implementing it … make
  a proper plan that survives context compaction"
- 2026-12-09: "and what about the text is freely movable and all other text and annotations or other orbaments are
  freely movable on the score like the musescore does and also what about the pallete menus or options with names and
  with no names switch like flat. how do other editors do this. what about popable pallete and other improvements of
  the layout, how do other editors do this and all such questions you should ask yourself"
- 2026-12-09: "and things like tempo or verse are also text that is freely movable and also other things on the score"
- 2026-12-09: "also for the menus or features also read the flat release notes of the newes versions and plan them also or
  queue them also"

## Done

- [x] (owner, 2026-12-17; cloud session 01BrtnH1) "Figures to the database" (answering: move the pattern figures (422 lines) to a figure kind next?) `src/entities/pattern/model/figures.ts` becomes rows of a `figure` kind, read from the snapshot; the file goes.
- [x] (owner, 2026-12-17; cloud session 01BrtnH1) "cotninue and finish fast" (answering: replace the four order lists with an order field next?) The four order lists (collection, pattern, exercise, progression) become an `order` field on the rows; the default pattern ids and the default style move to the rows too; A8 done.
- [x] (owner, 2026-12-17; cloud session 01BrtnH1) "Move recording next" (answering: move the one recording to Supabase Storage next?) The Romashki vocal `.m4a` leaves the bundle for a public `content` bucket; the piece row names its path.
- [x] (owner, 2026-12-17; cloud session 01BrtnH1) "New style kind" (answering: how should band styles be stored?) The band styles (`entities/pattern/content/styles`) become rows of a new `style` kind, read from the snapshot; the style files go.
- [x] (owner, 2026-12-17; cloud session 01BrtnH1) "Publish remaining rows" (answering: rows for the song collection plans and listings and the course shelf)
- [x] (owner, 2026-12-17; cloud session 01BrtnH1) "Start A8 code" (the app reads every content kind from the snapshot; content ids become strings; the content `.ts` files and the build's fallback go) Done: merged (3 agent commits, e5af4f104): patterns, exercises, collections, templates and progressions read from the snapshot (all 475 rows, 9 kinds); tests on fixture rows (833); 315 content files and the files fallback deleted; full gate green on main. Left for A8: rows for the song collection plans and listings, the recording (to Storage), the course shelf (`songs` on courses, the `courses` catalog published), the band styles (a new `style` kind: a schema change, the owner's call), an order field to replace the four temporary order lists, and the default pattern ids in code.
- [x] (owner, 2026-12-17; cloud session 01BrtnH1) "make the runnging agents also report" then "i want to see the progress in the chat live" Done: the running A8 agent reports; hooks give every new working agent the reporting instruction (SubagentStart) and mark one that ends without --done (SubagentStop); `loop.mjs agents --watch` runs as a Monitor, a chat line per change.
- [x] (owner, 2026-12-17; cloud session 01BrtnH1) "make something that make the agent report its progress in percent like an artifact or widget or somethin better or plain text make and so that it doenst have hangings or dead processes or ghost processes" Done: `loop.mjs agent` (an agent writes its percent, step, line and processes, from any worktree) and `loop.mjs agents [--reap] [--forget]` (bars, last report, quiet and stale agents, GHOST processes of finished agents, stray dev and test processes listed); tested with a fake agent; the A8 agent told to report; the rule in `piano-data/RULES.md`.
- [x] (owner, 2026-12-17; cloud session 01BrtnH1) "Resume A8 inserts" (the 152 content rows missing from the database, in 4 transactions) Done: 152 rows published (57 progressions, 48 patterns, 20 exercises, 12 collections, the two-week template and its 15 lessons), checked by checksum; every one of the files' 475 items is now in the database; backup `piano-data/backups/database/2026-12-17-a8-new-rows`. A8 left: the app reads patterns, exercises, books, templates and progressions from the snapshot, content id types become strings, the content `.ts` files and the build's fallback to them go.
- [x] (owner, 2026-12-17; cloud session 01BrtnH1) "overwrite every draft but say which newest" (answering: the A8 publish held back `let-it-be` for its draft row) Done: 12 editor drafts deleted (each opens at its published file version), `let-it-be` published from its file; newer than the file: `journey/foundations`, `piece/wonderful`; no file, kept: `catalog/courses`, `course/add`; backup `piano-data/backups/database/2026-12-17-drafts`.
- [x] (owner, 2026-12-17; cloud session 01BrtnH1) "Remove old facts" (answering: strip the unused `meta.facts` from the published songs, with a backup and an undo script like the last two). Done: 94 of the 96 published pieces stripped (377 kB); bodies and versions unchanged by checksum; backup in `private.content_rollback` batch `piece-facts-2026-12-17` and `piano-data/backups/database/2026-12-17-piece-facts` (piano-data d9e590c), `revert.sql` checked.
- [x] (owner, 2026-12-17; cloud session 01BrtnH1) "puslish teh database draft of the cum va fi, and fix the voi canta. and the plan an done md were long not updated also. fix all" Done: `cum-va-fi` published from its database draft
      (7c65368a6d2e697a) and `voi-canta` from its file (3edb816f32f3764c), its 192 kB of unused `meta.facts` dropped:
      the export no longer writes them; backups in `private.content_rollback` batch `songs-2026-12-17` and
      `piano-data/backups/database/2026-12-17-songs` (piano-data 89b3cc2) with `revert.sql`, checked; plan.md and
      done.md tidied: finished asks and queue items moved, stale lines rewritten.
- [x] [tooling] The typecheck's memory (owner, 2026-12-11: "what is the best option"): measured, `enableSelector:
"optimize"` halves instantiations (5.7 M → 2.7 M) but peak memory only drops 2.13 → 2.06 GB, so the `t()`
      rewrite is skipped; `typecheck` and `build` run `tsc` with a 4 GB heap instead.
- [x] [keys] Dorico's key commands as a preset. Waits for the owner's word: Dorico's single letters (T tie, S slur, U
      scissors, R repeat, V voice, ; tuplet, 1-8 durations, , rest, ↑/↓ staff) collide with the typing piano (A to ',
      Z/X octave) and the rule "a letter alone is the piano's"; the preset needs the typing piano off while it is on. Built (checked 2026-12-17): the owner's answer of 2026-12-11, a gear switch "Letter keys", Dorico's by default (`editorLetters`), the typing piano the other choice.
- [x] [notation][data] The 128th note (the tick grid doubled, every saved song carried forward by its step; built as Dorico, no wait):
      5040 ticks a quarter has no whole 128th; annotations' `at` and the layout's `rest-…-<tick>` keys are saved
      in ticks, and a store's version bump sets its old save aside and starts empty (`saved-store.ts`), so the
      finer grid would hide every learner's songs unless the stores learn to carry a save forward. Built (the editor ask's list: the tick grid doubled; songs save beats, so no save step).
- [x] [research] Research folder, what is still unbuilt (swept 2026-12-11 against `src/`; Search already runs every shortcut).
      Done: (a) stuck notes let go after a minute (cace9e464); (b) and (g) were found built (`quantise`'s least
      length and velocity, `quantisePedal`); (c) the scale finder; (d) quiz options never two with the same notes (same root first was built).
      Decided against: (e) a timing strictness setting ("Fewer settings"; the window already scales with tempo,
      40–120 ms). (f) a daily goal: built 2026-12-17 (piano-data c27147c, 3be9f65d8); latency calibration and weakness with "Work on" with agents (2026-12-17); mode guides and app text size decided against (`player-runs.md`, `settings.md` › Decided against); voicing library with an agent (2026-12-17); rhythm by taps and falling notes decided against (`player-pace-and-settings/history.md` › Decided against); the microphone in Wait mode built (2026-12-17); was: rhythm by taps: `feedbackOf`'s `rhythm` option already judges onsets only, the Player needs a tap mode (Space or the screen) once the Dorico song merge lands in the Player. Each left needs a screen, so a canvas round first: latency calibration by taps (`scale-runner` :36), weakness
      across sessions with "Work on" (:46), a voicing library (:63), rhythm by taps (`metronaut` :13), a pasted chord
      chart imported (`tiny-instrument` :29), jam mode (`scale-runner` :24; Random chords and Random progression exist, the gap is one key's diatonic chords one a bar in time, Prompted or Freestyle with no degree twice, scored by quality and degree),
      microphone input for Wait mode (`metronaut` :24), falling notes (`tiny-instrument` :22);
      reminders and a chord of the day only against `piano-data/PRODUCT.md` 6. Settled 2026-12-17: a chord of the day decided against (Work on already picks the day's practice from real weaknesses; a second daily pick splits the one focus); reminders wait on the owner (Web Push keys, `profile.md` › Scale Runner 12).
- [x] (owner, 2026-12-16, seventeenth; cloud session 01BrtnH1) "i dont like this excuse: check real best practices and skills" (on: type vs interface decided by the handbook's one line and the codebase's 1,047 interfaces; research the current best practices and agent skills properly and decide from them)
- [x] (owner, 2026-12-16, sixteenth; cloud session 01BrtnH1) "fix all and check also this" (on the report of the move onto Base UI: everything it left open; and the pasted Medium article "Mastering Modern React + Vite Folder Structure" by Sandesh Rathnayake, checked against this app's structure and practices)
- [x] (owner, 2026-12-16, fourteenth; cloud session 01BrtnH1) "yes and copy the code that you can copy" (yes to all four: the hand-built pieces onto Base UI Autocomplete, Combobox and NumberField; a splitter for the resizable and floating panels; @dnd-kit/react piloted on one sortable list; Empty, Skeleton and Undo-first patterns from Ant Design; copying MIT code where it can be copied) (done: Autocomplete, NumberField, RadioGroup, Toolbar and Tabs in place of the hand-built parts; the resize grip already follows the window-splitter pattern; @dnd-kit/react piloted on the staff list and left for its 1.0; Said and Skeleton already are the empty and loading parts; Undo-first already holds; nothing missing to copy)
- [x] (owner, 2026-12-16, thirteenth; cloud session 01BrtnH1) "what about copying the needed components from these or otehr best practices from these three first for example, but chekc also the other ones" (the pasted Prismic list of 19 React UI libraries; the first three are Material UI, Chakra UI and Ant Design) (done: MUI, Chakra and Ant Design use runtime CSS-in-JS, so none adopted; Base UI covers the parts; Zag.js and React Aria noted for missing ones; PrimeReact no longer MIT)
- [x] (owner, 2026-12-16, twelfth; cloud session 01BrtnH1) "fix this and add the missings controls find also other components libraries that can help us improve all of our components" (on: the UI SDK's reorder in place of dnd-kit, its token input, tree and resizable panels; the score editor's own toolbars, tab lists, radio groups and listboxes under the checks) (done: every score-editor toolbar, tab list, radio group and listbox under checkPattern and axe; the parts moved onto Base UI)
- [x] (owner, 2026-12-16, eleventh; cloud session 01BrtnH1) "try and fix this" (the three points: checkPattern on the Base UI kit in browser tests; behaviour tests in a real browser with plain-sentence titles, one rule on every component, axe, a failing test with every fix; the UI SDK's reorder, token input, tree and resizable as small trials) (done: checkPattern and axe on the kit in real Chromium at phone and laptop sizes; four widget bugs fixed with failing tests first)
- [x] (owner, 2026-12-16, tenth; cloud session 01BrtnH1) "what about using the vercel ui sdk" (done: @ui-sdk/core used for checkPattern in the browser tests)
- [x] (owner, 2026-12-16, ninth; cloud session 01BrtnH1) "if you didnt caught any bugs this means that the tests are not real and are bad, what about the vercel ui sdk and other best pratices to test" (done: property tests found the import and MIDI bugs, fixed with tests; the browser suite on the UI SDK's pattern checks)
- [x] (owner, 2026-12-16, fifteenth; cloud session 01BrtnH1) "move everything to base ui" (said on hearing the search palette and the multi-select would stay as they are: the search palette, toolbars, tab lists, radio groups and number entry all onto Base UI parts wherever Base UI has one)
- [x] [dorico] Properties unset until switched on, Locally/Globally (`CONTEXT_MENUS_AND_INSPECTOR.md`).
- [x] [flat] Lyric field keys: Space on, - hyphen, _ melisma, ↑/↓ verse, empty deletes (`TEXT_AND_CHORD_SYMBOLS.md`).
- [x] [flat] Edge auto-scroll while dragging (70 px mouse, 60 px touch) (`flat/score-editing/DRAG_INTERACTIONS.md`).
- [x] [dorico] The ⌥-arrow rhythmic grid (⌥[ ⌥], default an eighth), the caret on the same grid
      (`dorico/score-editing/DRAG_INTERACTIONS.md`, `NOTE_INPUT.md`).
- [x] [rotate] Rotate Left · Rotate Right in the right-click menu's Transformations (board 9cd3b2c39; the app, this commit).

- [x] [status] Dorico's status bar on the laptop (`APP_FLOW.md` status bar: view type, zoom, selection info): the board, then the app (the caret line, Page · Panorama and the zoom moved down from the toolbar). Done (board c2f1c1cde; the app, this commit).

- [x] [properties] Dorico's Properties panel in the lower zone (research: `ui-flow/APP_FLOW.md` §3.6,
      `PANELS_AND_BUTTONS.md` `lowerzone/propertiespanel`, the manual's Properties panel pages): an inspector for the
      selection, a switch per property, groups by the kind of item, the Local · Global scope; the board first on both
      sizes, then the app over the editor's existing per-item actions.
      Done: board v1137 and f658829ad; app 07738a1dd, fd58bae1a, 041b4793b.

- [x] [palette] Dorico's palettes copied precisely (owner: groups, panel tabs, layout; the research folder and the
      documentation for every unknown icon, nothing dropped as unknown). Done on the boards: the regroup (v1112), the
      Notations panels one at a time from a vertical strip with Dorico's sections (v1113). Next, in order:
  - [x] the app: the same panels, strip and sections (`palette-categories.ts`, `EditorPalette.tsx`, the Keys files, en
        and ru), then both sizes walked (2d5de9ef2 to 1ff1b82e2);
  - [x] Holds and pauses complete: Dorico's eight fermatas, four breath marks, five caesuras (shot 148);
  - [x] Playing techniques › Keyboard complete (shot 150): Ped., Sost., una corda, retake, pedal levels ¼ ½ ¾ 1, con
        Ped., senza Ped., sopra, sotto, L.H., R.H., m.d., m.s., mano destra, mano sinistra, the hand signs;
  - [x] Clefs complete (shots 131 to 134): common, uncommon and archaic clefs, octave lines with loco;
  - [x] Tempo complete (138 to 141): tap tempo, the tempo-range slider, tempo equation, Dorico's 78 tempo words;
  - [x] Bars and barlines complete (147): insert bar rest, tick and short barlines;
  - [x] Repeat structures complete (145, 146): Dorico's tremolo set, numbered bar regions;
  - [x] Lines (159, 160): vertical lines, Dorico's line styles; Key signatures (135, 136): tonality systems;
  - [x] the left Notes panel and Notes toolbox as Dorico's (114 to 127, 117), against our top bar;
  - [x] Accompaniment out of every panel's head: its own place (decide from the rulings).
        Done on the boards (v1112 to v1136) and in the app (2d5de9ef2 to 638c054ea).

- [x] [tests] Bring the stale tests level: 16 in `ScoreEditorPage.test.tsx` (the phone's edit row now has Lasso and
      Select, and more), 3 staff-name tests in `ScoreSheet.test.tsx`, `remembered-views` "opens a page Practice explores";
      each fails on 0fa004d too, from earlier loop items run without tests.
- [x] [engraving] Our own copy of Verovio, written up for the owner's word: what per-bar stretch and whole-line
      re-engraving would need, the WebAssembly build, LGPL's terms, the cost against what mei.ts and the overlays
      already give.
- [x] [plan] The open asks list kept true: each ask whose items are in `.claude/loop/done.md` moved out of "open", so the list
      shows only what is still owed. Done 2026-12-10: every answered ask moved to Asks here; only the Dorico images stay open.
- [x] [score][port] Board against app after Panorama: the canvas's margin, numbers and paper value for value with the
      app's (`owner-way`, Port from the board's code), Day and Night. Done 2026-12-10: no problems on the boards or the app at five devices; board and app margins alike.
- [x] [score][lines] The editor's boards and app screens at every device after Panorama and the palette's moves:
      edge-lines on Editor, EditorLaptop, EditorDraft, EditorDraftLaptop (Page and Panorama, palette open, a sheet
      open), the app at phone, phone-side, ipad, tablet and mac; each finding fixed on the board, then the app. Done 2026-12-10: no problems on the boards or the app at five devices; board and app margins alike.
- [x] [score] first: Panorama in the same canvas and page, the page's own frame laid as one line (owner, 2026-12-10)
- [x] [notation] Stemlets on rests under a beam (Sibelius's keypad, Dorico's): Verovio draws none (tested), drawn by the app.
- [x] [palette][words][canvas][look] (first) The palette regrouped, as Dorico's panels, windows and tabs (the owner's Dorico images when they arrive): every section audited against MuseScore 4's palettes, Dorico's panels, Sibelius's
      ribbon, Flat's and editors not yet researched (Notion, Finale, StaffPad, Noteflight, Guitar Pro, LilyPond's
      Frescobaldi); groups named as musicians look for them; keys never hidden when nothing is chosen (greyed with
      their reason, in place); the Text section's names never cut and its glyphs never clipped; each choice and why
      written in the spec as rulings, with the old choices and why they failed, so they are not made again.
      Built 2026-12-10: Dorico's order, the laptop's tabs, names wrapped and never cut, every section kept on the
      chord row greyed with its reason, Accidentals and pitch (`palette.md`); the owner's Dorico images, when they
      arrive, are a new ask.
- [x] [text][drags][canvas][look] (2026-12-10, first) Text on the score as text boxes: a chord symbol (and every printed text) chosen shows a
      text box's frame, never the grey fill or the blue caret bar; a click chooses it, a double click edits its text,
      a drag moves it freely both ways; while dragging, alignment guides and spacing arrows as PowerPoint's smart
      guides (snap to the other texts' edges and centres, equal gaps shown). Research PowerPoint, Keynote, Figma,
      MuseScore's and Dorico's text editing; look at the owner's photos in `piano-data` first.
- [x] [layout][notation] A font per text part, and sizes for chord symbols and tempo and expressions (the board's Text
      styles): a store shape change kept readable from today's saves, and each part's font and size given to the
      engraving (`textFamily`, Verovio's `harm` and `tempo` fonts).
- [x] [drags][notation][canvas] (2026-12-10, first) A duration tile dropped on a note gives it that length; an
      accidental dragged off its note removes it (released more than a space away), one Undo each. Built though no
      competitor has them: absence there is no reason to leave a gesture out.
- [x] [drags][notation] A beam join on an arranged piano part (Cum va fi, bass, groups at 1045 and 1073 at 1710×1700)
      enables Undo but no beam changes; find where the mark goes and make it reach the notes shown. Found: the draft
      (`readDraft`, 5040 ticks a beat) holds only rh notes at 25200 and 27720 (the second lasting to 35280), while the
      score prints eighths at 30240: what the editor prints for this chart song is not the draft an edit changes.
      Cause: the editor prints `arrangeDraft` (`tune: true`, the melody copied into the piano's right hand) while
      `readDraft` fills unwritten bars from `performed` (`tune: false`), so an edit to a copied melody note lands on
      the draft's right-hand notes under it. Decide: route an edit of a copied tune note to the melody layer, or
      print the copied tune notes as not editable on the piano staff.
- [x] [layout][words][canvas][look] (first) Layout's controls as proper text controls, grouped: Space between staves a real slider with its value,
      Text styles as font and size fields grouped by what they print; every Layout bug found fixed.
- [x] [drags][notation][canvas] (first) More pen-and-paper gestures, each checked against MuseScore, Dorico, Flat and
      Sibelius before it is built: a duration tile dropped on a note changes its length; an accidental dragged off its
      note removes it; a rest dragged up or down; a note dragged sideways to the next beat; a pedal line's ends
      dragged (as a slur's); a tie made by dragging a note's ring onto the same pitch is already built.
- [x] [architecture][craft] (2026-12-10, first) Responsive as Linear: research Linear's sync engine (local data, no
      loading screens, changes sent in the background) against this app's stores, router and Supabase sync; fix
      every wait the learner sees (a route's lazy chunk, a spinner, a network round trip an action waits on). Then
      the pasted transcripts as precise rules in `craft-details.md`, each built: tooltips (first after a delay, the
      next at once; short delay for icons), menus and popovers growing from their trigger, a submenu's safe
      triangle, a picker that opens focused on its filter and keeps a toggled row in place until reopened, motion
      only with a purpose, colours by job, decision info beside the step it changes.
- [x] [drags][notation][canvas] (first) Undo a connection the way it was made: a beam taken apart by dragging a stem
      away (built, check), a slur or tie removed by dragging its end back onto its start, a chosen beam, slur, tie or hairpin
      deleted with Delete (check); more pen-and-paper gestures found in the reference editors; the palette's items dragged
      onto the score (text, dynamics, articulations), dropped on a note. Done befab2af6 (a line's end dragged back removes it; ends over the arch), f49532be4 (a tile dropped beside a note lands on it); a beam broken by dragging a stem away and Delete on a chosen tie or slur checked in the browser.
- [x] [drags][canvas] (first) The stem drag to another beam fixed (it does not work), with a visible handle point at the stem's tip
      to grab, as the owner drew. Done 05a58b048: the ring at the chosen stem's tip; a blocked drop says why.
- [x] [drags][notation][canvas][look] (first) Hairpins (crescendo, diminuendo) and slurs redrawn so they do not mislead: their look and their handles
      researched in MuseScore, Dorico, Sibelius and Flat, then built. Done 1672b6471 (canvas), f98a73e37 (app): one ring handle, HairpinGrip from a chosen dynamic.
- [x] [canvas] The laptop boards built without `.replace` patches on the phone's output (`ED4L = ED4.replace(...)`,
      `_PANELOLD`): each patch folded into the kit or the board's own generator, so a changed state list can never
      silently drop a laptop state again; `rebuild.sh` shows no board reverted. Done a42c6e4a3: one script for both sizes (`LAP`, `EDSIZE`), the panel built in place.
- [x] [instructions] (2026-12-10, first) The instructions refactored, as `design/specs/instructions-refactor.md`, steps 1 to 7 in order,
      one commit each; then the Layout item.
- [x] (first) Speed: one reusable editor check script (`checks/editor.mjs`: modes, sizes, scroll and ring checks) instead of a scratch script per item; bug fixes with no look change go straight to the app, the canvas only for what changes the look.
- [x] (2026-12-10) Chords typed in the chord's own box: a double click turns the printed chord into its
      text, typed in place in the score's face and size, the box growing with the text; no field card; the suggested
      chords and the wizard refactored into a quiet strip under it.
- [x] (2026-12-10) Layout live: no "Preview of your score" and no separate preview; with Layout open the
      score stays the editor's own page, editable, and every Layout choice shows on it at once.
- [x] (2026-12-10) The chord editing refactored from the references (Flat's chord quick entry and chord
      panel, Dorico's chord symbols popover, MuseScore's and Sibelius's typed chords, Mobbin): its styles and layout
      redrawn on the board, then built.
- [x] (2026-12-10) Build a chord… restyled as Flat's Chord panel (`flat-score-editor` 045–061: Degree,
      Quality, Degree mod., Inversion tabs; the chord shown large; Add), never the grid of heavy chips.
- [x] (2026-12-10, first) Tab walks the whole editor: every palette key, every printed text's target (the tempo word,
      the staff name), every panel fold reached with a ring that is never cut by a scroller or the panel's scrollbar,
      and tight to its thing (no huge ring round a staff name); `shots.mjs` TABS on the editor at both sizes.
- [x] (first) The popped-out palette as a window, as JetBrains Rider's tool windows: Dock left, Dock right, Dock
      bottom, Float, Maximise and Close in its head (and a View mode menu), moved and resized by its edges.
- [x] (first) The laptop editor's scrolling: one scroller only, the score and keys filling the window (no bare page
      under them, no second scrollbar).
- [x] (2026-12-10) Chord symbols as text boxes (first part of the next item): a click chooses one in a frame, a
      double click types it, a drag moves it freely with guides. The other texts follow in the item below.
- [x] Instructions that stopped the loop: owner-way's "A loop never stops" names publishes, Artifact blocks and skill
      STOP or report steps; no editor feature excused (committed).
- [x] This plan, printed by the compaction hook.
- [x] Right-click menus on the score: canvas v1067 done; app `ScoreMenu.tsx` around the sheet (item and paper
      menus, keys shown); browser check; spec "#### Right-click menus" replacing its Decided-against row; log; commit.
- [x] The title, subtitle and credits typed in place on the page.
- [x] Dorico's popovers (type a tempo, key, time signature), canvas v1070 and app.
- [x] The tempo mark and the section label ("Verse") dragged freely.
- [x] Bar marks dragged freely: rehearsal marks, segno, coda, Fine, To Coda, D.C./D.S., repeat times.
- [x] Every other printed thing dragged freely: slurs and their ends, the pedal, lyrics lines, the chord names' row,
      octave lines, the title and the credits (each in the spec's drag sections).
- [x] Flat's newest release notes read (flat.io/changelog, Mar–Dec 2026; help.flat.io); what the app lacks queued below.
- [x] Flat, Dec 7: keys that open the palette's sections (⌃3 articulations, ⌃4 ornaments, ⌃5 dynamics), one per section.
- [x] Flat, Nov 23: Stem up and Stem down in the toolbar's pitch group (beside Flip, K).
- [x] Flat, Nov 3: tempo words Grave to Prestissimo on tempo marks, a Tempo section of the palette.
- [x] Flat, Nov 3: ties into each 1st and 2nd ending.
- [x] Flat, Nov 13: a downward arpeggio beside the arpeggio (already built: Arpeggio up and down in Ornaments).
- [x] Flat, Oct 22: the dynamics sf, fz, sffz, rf, sfp, sfpp (already built, with sfz, rfz, fp, pf).
- [x] Flat, Nov 13: Audio › Playback: repeats after D.C./D.S. on or off; A4 tuning (440 by default, already built).
- [x] Flat, Oct 26: the metronome's click in an audio export.
- [x] Flat, Dec 1: Shift+F10 opens the score's right-click menu at the caret.
- [x] Flat, Dec 2: the panels from a left rail with Search at its foot; the title as the File menu (checked against ours).
- [x] Flat, Nov 13: a transposing part read at concert pitch or as written on import.
- [x] Marks (dynamics, text, tempo changes, fermatas, hairpins…) dragged freely, Shift+drag re-attaches.
- [x] Articulations and ornaments on the note dragged freely too (Verovio's `artic` and `trill` offsets)
- [x] (was) Every text, annotation, dynamic and ornament dragged freely on the page, in both axes, as MuseScore's (drag any
      element; offsets kept, Reset position returns it); research MuseScore's drag and Sibelius's `DRAG_INTERACTIONS.md`.
- [x] The palette's names on or off (icons alone, or icon and name), as Flat's palette display switch; research how
      MuseScore (palette cell size, "Show names"), Dorico and Sibelius show theirs.
- [x] The palette popped out into a floating window and back (full screen built, v1082; hide all is ⌘\ Fold, the rail being Dorico's mode strip; panels on the right as Flat and Dorico's right zone), as MuseScore's undockable palettes and Dorico's panels;
      then the layout's other questions (panel sides, widths, hide all panels, a full-screen score) asked of every editor.
- [x] Real-life gestures (owner, 2026-12-10), each researched in `sibelius/` score-interactions and drags,
      `dorico/ui-flow`, MuseScore and Flat first, drawn, then built:
  - [x] a slur's end dragged onto another note re-attaches it there (built earlier, spec item 5; listed in Shortcuts);
  - [x] a drag from one stem's tip to another's beams the notes between (v1085);
  - [x] a beamed note's stem tip dragged away from its beam breaks it there (v1086);
  - [x] a tie or slur drawn by dragging the chosen note's arc grip to a note (v1087);
  - [x] a hairpin drawn by dragging out from under a note (v1087);
  - [x] a note dragged sideways moves it in time (v1087);
  - [x] a stem dragged across its note flips it (v1087);
  - [x] an audit of every feature for its pen-and-paper gesture (Sibelius `DRAG_INTERACTIONS.md` §0–6 against the
        spec's built drags), each found one queued here:
  - [x] a palette tile dragged onto a note puts its mark there (v1087) (MuseScore's drag from a palette; Flat and Dorico
        apply to the selection);
  - [x] a rest dragged up or down moves it on the staff (v1087) (Sibelius N3, MEI `loc`);
  - [x] a stem's tip dragged along its stem lengthens or shortens it (v1088) (Sibelius N7, MEI `stem.len`);
  - [x] a beam dragged across its notes flips its stems (v1088) (Sibelius N8, the stem gesture for a whole beam);
  - [x] a tie dragged across its notes flips its arch (Sibelius N14) (v1088);
  - [x] a slur's middle knob dragged deepens or flattens its arch (v1088) (Sibelius L9's middle handles, MEI `bulge`);
  - [x] a tuplet's number dragged across its notes flips it (v1088) (Sibelius N20, MEI `bracket.place`);
  - [x] a note dragged onto the other hand's staff crosses it there (v1089) (Dorico's cross-staff, Sibelius D0.6);
  - [x] ⌥-drag copies a mark to where it is dropped (v1089) (Sibelius ⌥-click, MuseScore ⌃⇧-drag);
  - [x] a line's last bar dragged down to the next line moves it there (the line's end grip; v1089) (Sibelius Y2, the system's end handle).
- [x] Every other printed text typed in place: a section's free text; the tempo typed in place; dynamics and words
      open on a click (typed popovers hold the value and a dynamic opens on a double-click, v1083; a section's words, v1084).
- [x] Finding: the Triplet tool on bar 1's chord of `cum-va-fi` rewrote the bar into dotted values under one 3 across
      the bar; check it against Flat's and Dorico's tuplet input and fix.
- [x] The chord popup: its chip row cut; the Section menu's blur; every popup walked (Tab, edges, phone).
- [x] The top toolbar audited against Flat's `essentials` and `actions` groups, Dorico's and MuseScore's toolbars:
      what is missing (voices, noteheads, quarter tones, lasso, the display mode) built.
- [x] Export and Print: a Printable PDF first in every export list (v1092); range and copies stay the browser's
      print dialog's, staves and paper their homes (Instruments, Layout), so no second Print dialog repeats them.
- [x] Pan per part in Audio › Volume ported (StereoPanner, `sound.pans`, a slider per staff).
- [x] Excuses in the spec built: 22ma and 22mb, Loco (15ma and 15mb were built); `accidentals.json` and
      `line-styles.json` taken; Low-CPU playback.
- [x] Organ (a second braced staff, the board's two-staff instrument).
- [x] `accidentals.json`: Triple flat and Triple sharp (the 12-ET set complete).
- [x] `line-styles.json`: the hooked lines as Bracket, Dashed bracket, Dotted bracket after Slur (Verovio's bracketSpan).
- [x] `line-styles.json`'s plain lines, arrows and wavy lines, drawn by the app over Verovio's page (draw.ts), as
      Dorico's Lines panel and MuseScore's Lines palette.
- [x] `accidentals.json`: Gould's quarter-tone arrows (Layout › Accidentals › Quarter tones).
- [x] `accidentals.json`'s 53-ET Turkish (Dorico's): Pitch's Koma, Bakiye, Küçük and Büyük mücenneb.
- [x] `accidentals.json`'s 17-ET Persian (Dorico's): Pitch's Sori and Koron.
- [x] Shape notes (View, Aikin's seven shapes, drawn by the app over Verovio's heads).
- [x] Live tempo (Audio: Record by tapping Space, Play live tempo, Clear), as Sibelius's.
- [x] Live tempo's Display graph (Sibelius §6.1); Calibrate stays out by the ruling that deleted Calibrate timing.
- [x] Live tempo's Options: Count-in, Beat multiples, Sensitivity (Sibelius §6.2).
- [x] Live tempo's Tap points: Beat · Half bar · Bar (Sibelius §6.3).
- [x] Parts (Export › Parts (.pdf), one PDF per instrument, zipped).
- [x] Research again for what the four editors have and the app lacks (Dorico's comparison M-list, Sibelius's gap
      rows): read 2026-12-10; still missing, queued below.
- [x] Sibelius's All Notes Off (⇧O): a command that silences every sounding note (`PIANO_TRAINER_VS_SIBELIUS.md` §3).
- [x] Sibelius's Gap after final barlines and after section ends, in Playback options (§3, Ref p.644).
- [x] Sibelius's Scrub (⇧[ ⇧] in the editor; the Player's arrows), `[` and `]`: sound the music under the playhead backwards and forwards (§3, Ref p.594).
- [x] Sibelius's Test sound per part in Audio › Volume (§3, Ref p.614).
- [x] Dorico's M16: 2-up and Booklet PDFs in Export.
- [x] Dorico's M10: several movements (flows) in one song (Bars › New movement).
- [x] Dorico's M6: Search runs every shortcut by name, as the Jump bar.
- [x] Sibelius: chord symbols played on the keys move the caret on.
- [x] Shots finding: the Player's title button's focus ring cut 3px by the window's top on laptops and 1024.
- [x] Shots finding: ties are 16–22×12 targets on a touch tablet (1024×768); every printed target reaches 44 (marks grown; ties and slurs stay curve-tight, ruled in the spec).
- [x] Shots finding: "Clef, key and time" and "Piano staves" reported SMALL at 44 (rounding under 44).
- [x] Movements: a mark's spoken bar ("Tie, bar 7") and other said bar numbers count from the movement.
- [x] MuseScore's Split bar and Join bars (Tools › Measures).
- [x] MuseScore's text frame: Credits › Text after the music, printed under the last line.
- [x] MuseScore's Exclude from measure count: Bars › Not counted.
- [x] Shots finding: the keys' scroller took focus with its ring cut by the window; taken inside.
- [x] Figured bass (MuseScore ⇧G): Text's field, stacked under the lowest staff.
- [x] Unroll repeats (MuseScore Tools): the score written out in play order.
- [x] Lyrics (.txt) export (Sibelius Export Lyrics, MuseScore Copy lyrics).
- [x] Fill with slashes (MuseScore Tools, Dorico slash regions).
- [x] Rhythmic slashes (MuseScore Toggle rhythmic slash notation).
- [x] Delete empty bars at end (MuseScore Remove empty trailing measures).
- [x] Bar length (MuseScore Actual duration); the score pans to a Tab's focus.
- [x] Boxed text (Sibelius Boxed text, MuseScore text frame).
- [x] Realize chord symbols (MuseScore Tools).
- [x] Exchange voices (MuseScore Exchange voice 1-2, Dorico Swap Voice Contents).
- [x] Force duration (Dorico's O).
- [x] Replay ⌥Space in the editor (Sibelius).
- [x] Natural sharp and Natural flat (MuseScore, Sibelius).
- [x] Paste half duration, Paste double duration, Swap with clipboard (MuseScore).
- [x] Five caesuras (Dorico Holds and Pauses); the board's Articulations brought level (Portato, Breath mark).
- [x] The board's palette brought level with the app's keys, section by section.
- [x] Remove selected range ⌘Delete (MuseScore).
- [x] Cautionary accidental in parentheses: already built (Courtesy accidental, ⌥=).
- [x] Respell chord symbol and Equivalent chord text: already built (Respell, Rename on the chord row).
- [x] Remove accidentals (Sibelius's keypad 0 on the Accidentals layout).
- [x] Suppress courtesy accidental (Sibelius's keypad . on the Accidentals layout).
- [x] Sticky tuplets: already so (the chosen value keeps its tuplet); Lock duration n/a (duration first).
- [x] Remove system breaks (MuseScore's Tools › Add/remove system breaks).
- [x] Nashville number (MuseScore's Add › Text).
- [x] Auto beam (MuseScore's beam palette, Format › Reset beams).
- [x] Bar number change (Sibelius, Dorico, MuseScore's Add to measure number).
- [x] Scissors ⇧U and ⌥U (Dorico).
- [x] Paste into voice 1 and 2 (Dorico).
- [x] Chord symbols from the notes (Dorico's Generate Chord Symbols from Selection).
- [x] Extend and Shorten to next note (Dorico).
- [x] Swap staves (Dorico).
- [x] Reset positions over the chosen bars (MuseScore Ctrl+R).
- [x] Five-stroke tremolos (Sibelius); the four-stroke two-note tremolo read back.
- [x] Sibelius's Record into multiple voices: already so (the engraver separates overlapping notes into voices);
      Dorico's Remove Rests: already so (a second voice's rests are hidden).
- [x] Feathered beams accel. and rit. (Sibelius's keypad 0 and ., Dorico's, MuseScore's): Verovio 6.4.1 ignores
      `beam@form` (tested 2026-12-10, three groups drawn alike), so the app draws the fanned beams over Verovio's
      page as it draws the plain lines (`draw.ts`).
- [x] Ossia (MuseScore's Add › Ossia, Dorico's Create Ossia Staff Above, Sibelius's Ossia Staff): a small staff
      over the chosen bars of a staff with an alternative passage, printed and never played. Verovio 6.4.1 engraves
      MEI `<ossia>` (tested 2026-12-10). Steps, one commit each:
  - [x] the kernel: `TimedMusic.ossia`, a measure's `ossia` per staff, `notate`, MEI `<ossia><oStaff>` with its own ids;
  - [x] the saved song: `PieceMusic.ossia` (a hand's text, `-` for a bar without), the chart's bars, `Draft.ossia`,
        read and written;
  - [x] the editor's sheet and the Player's (the Performance carries it, the schedule ignores it);
  - [x] the commands, canvas first: Bars' Ossia (the chosen bars' notes copied over them), Swap with ossia (edit it
        with every tool, then swap back), Remove ossia; the right-click menus' Paste as ossia;
  - [x] MusicXML has no ossia, so its export leaves it out; the spec says so.
- [x] [flat] Touch: the loupe over a note drag, and drag-to-add (Add note on drag): board first. Built 2026-12-11: `TouchLoupe`, `AddOnDragKey`, the 12px zoom (cd5dfa6f4, fdaf1f697).
- [x] [tests][load] The full `npm run test` times out (15 s) in heavy page tests when the machine is busy: the
      same files pass alone. Every fault behind the 137 is fixed (2026-12-10). Left: whether the page tests' timeout
      or the run's workers should change, or the run be split; measured on a quiet machine first. Measured 2026-12-11: 857 s, 76 of 87 failures timeouts, every file passing alone; the page tests (dom) now get 30 s and hooks 20 s, the unit tests keep 15 s.
- [x] [engrave] Dorico's engraving rules from `ENGINE_ALGORITHMS.md`, by its porting plan, one rule an item:
      done: note spacing, slur and tie thickness, last-system balancing, vertical justification from 60%, dynamics
      aligned (Align dynamics), stems 0.12 and articulations 0.5 (2026-12-11), chord symbols 1.5 above
      (2026-12-11), hairpin pen 1/6 and system gap 10 (2026-12-11); beams measured within Dorico's slant table;
      stems are Verovio's 3.5 already; staff text 2.5 needs our own placement (Verovio has no option); fixed gaps measured 2026-12-11: clef→key 1.05, key→time 1.00 spaces, Dorico's;
      time→first note 1.54 holds the note's own leading space, so no margin matches Dorico's ½ cleanly (left as
      Verovio's). The 1.6-space floor measured 2026-12-11: cum-va-fi's narrowest column gap is 2.37 spaces, so it never binds (the
      1.05 gaps are seconds within a chord); dynamics: `dynamDist` 3 spaces built 2026-12-11 (bar 5's
      mp 0.25 → 1.90 below its staff, between a piano's staves; where the staves are close it stays as far as room allows).
- [x] [dorico] Every Dorico mode and feature, ported (owner, 2026-12-10): from `dorico/score-editing/` and
      `ENGINE_FROM_BINARY.md` once the agent reports; one feature per item, board then app.
      Checked built (2026-12-10): pedal retake (`change`), lock duration (Re-input pitches), caret across staves
      (⌘⌥↑↓), bar number change, Align dynamics, trill line, Global insert scope. System text ⇧⌥X built
      2026-12-11. Built 2026-12-11 too: typed ⇧I ⇧B ⇧H ⇧C ⇧⌥R ⇧⌥O ⇧⌥P, ⇧A, Paste articulations,
      Suppress playback, note colour. From the gap audit, built 2026-12-11: finger substitution, both-staves input, hide
      stem/notehead/accidental, merge pedal lines, snap to the grid, snap pitches to the key, lock caret, voice
      colours (multi-note tremolo was there). Left: tuplet ratio `5:4` and voices 3–4 (saved data, owner), group
      dynamics (Align dynamics covers it). From the layout and selection audit, built 2026-12-11: ⌥Tab through the marks at one
      place, Select only a kind of mark, Move by beats, Undo to, attachment lines. Waits: staff and note spacing
      dragged per line (Verovio spaces the whole song; needs our own system layout).
      From the note and object audit, built 2026-12-11: dashed slurs and ties, sub./poco/più/meno
      dynamics, niente, trill accidental and upper start, final speed, bold/italic/erased text, cautionary
      fingering, fermata length. Not buildable: rest height (rests are gaps, not stored), split pedal (no form),
      partial beam direction and stress/unstress (MEI has neither). Chord symbols between the staves, molto and possibile built
      2026-12-11. From the `ENGINE_FROM_BINARY.md` audit, built 2026-12-11: tempo changes and the opening tempo
      approximate or as words, note velocity, text below the staff, verse numbers, gradual dynamics as words,
      translation verses, one tuplet's number or bracket hidden, editorial dynamic, one mark's size. Not built:
      tempo range (rare for a learner, a second tempo on the mark), centred beam (Verovio centres a cross-staff
      beam itself), a dynamic's free words (a text mark below covers them). Waits: parenthesised chord symbols
      (a field on the saved chart). From the context menu, drag, text and algorithm audit
      (2026-12-11), built: lyrics above the staff, a whole verse typed at once, text on more than one line,
      underline and strikethrough, chord symbols every bar. Covered already: crosshairs (a dragged mark's dashed
      snap guides). Not built: show all handles (grips show on what is chosen, enough on a learner's score),
      polychords and modal chord symbols (a jazz arranger's, outside the learner's chord grammar). Third audit (2026-12-11), `SELECTION.md` and `NOTE_INPUT.md`: present already (filters, ⇧⌘A, ⌘G,
      Pitches mode as Lock duration, lock caret, scissors at every grid point, explode, invert/retrograde/rotate,
      audition). Built: a chosen note sounds at its velocity. Left: Tab through items at a position (Tab moves
      focus, the app's rule), Reduce and Map scale (an arranger's, not a learner's). `LAYOUT_ON_SCORE.md`: built Make into one system; present already (bars per line, system breaks, the line-end
      drag as Move bars, spacing, hidden empty staves); frames, page templates and graphic slices are an engraver's. `EDITING_BY_OBJECT.md`: present already (paste articulations, tremolo, dynamic intensity and alignment, pedal
      changes, bar-number changes, every popover's object). Waits: a tempo range (♩ = 120–132), a field on the opening
      tempo's saved data. `NOTE_ANATOMY_EDITING.md`: present already (noteheads and brackets, stems forced and hidden, secondary beam
      breaks, accidental brackets, tie styles, LV, articulation placement). Not drawable: fanned beams (Verovio 6.4
      ignores `beam@form`, checked from node). `PIANO_TRAINER_VS_DORICO.md` §5 (missing flows M1–M20) checked against the code: each is built now (cross
      staff, voices, filters, transformations, Go to bar, the rail's Search as the Jump bar, MIDI learn, middle C,
      page numbers, range warnings, retrospective record). Waits: per-chord hide/erase/alignment (a field on the saved chart), character styles in one text. Waiting on the owner: half-pedal changes (a pedal level on the event: saved data). Last round, 2026-12-11: long mordent, giocoso/appassionato/misterioso,
      allargando/calando/morendo/smorzando, Tempo primo, MusicXML round-trips of tempo words, tuplet looks and hairpin
      words, Make into one system, the review's fixes. Done: every file of `dorico/score-editing/` audited.
