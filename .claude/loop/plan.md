# The loop's plan

Every ask the owner sends mid-loop is written here first, verbatim, as a queued item, before any other work; the
loop then works the queue top to bottom, one item a turn of the steps below, keeps Now current as each step ends, and
moves each item to `.claude/loop/done.md` when committed. The session-context hook prints Now, the open asks and the queue
after every compaction, so the plan is read from the file, never from a summary.

## Steps for each item

1. Research: the reference apps' example images first (`ls piano-data/reference-apps/<app>/ | grep -i <word>`, each
   opened), then `piano-data/research`, the area's spec rulings; `grep` the feedback log, history, for the thing in hand.
2. The canvas generator in `piano-data/design/canvas`; `piano-data/design/canvas/rebuild.sh`.
3. Shoot the board (`checks/run.mjs`); ledger line **pending** in `piano-data/design/canvas/CHANGES.md`; commit.
4. Check the boards locally (shots from `checks/run.mjs`); the ledger line stays **pending**. Publish in one batch
   when a queue item is finished or about five lines are pending (owner, 2026-12-10: "do you really need to publish
   the artifact so often, don't you have it locally?"); then move the lines to Changes with the version.
5. Port to the app from the board's code; `npm run typecheck`; check it in the browser at 402 and 1710.
6. The decision written once (owner, 2026-12-10: "write in the one place spec"): its line in the area's index
   (`piano-data/specs/<area>.md`) and its section in the topic file (`piano-data/specs/<area>/<topic>.md`); Prettier on touched
   files.
7. Commit by path, push to the session branch. One line, then the next item. Only "stop" ends the loop.

## Now

- Loop: stopped
- Area: `content`
- Item: Kit C2 Choice and Picker (agent), then the loop stops (owner)
- Reached: C2 merged (db30fb8ef) and published (v1161); stopped at the owner's word after C2

## The owner's asks, verbatim (open)

- [x] [db] Owner, 2026-12-17: "i appropve teh changes" / "continue with the database" (the pending database changes: read policies, collection and template kinds, the content schema check, the A6 source tables; publishing My practice plan asked separately for its draft overwrite).
  - Done 2026-12-17: all ten kind schemas (md5 checked; every published row passes: 187 lessons, 94 pieces, 19 courses, 4 journeys), the source tables, the three read policies folded into one a role (guest and account still read 304), types match, migrations in `supabase/migrations`, advisors: nothing new. Left: three drafts fail their schema (course `add`, progression `let-it-be`, catalog `courses`), so their publish is refused until fixed; publishing My practice plan still asked separately.
- [x] (owner, 2026-12-17; cloud session 01BrtnH1) the Vercel build log of 515ef09: "Error: Cannot find module '/vercel/build/scripts/content.mjs'" (`.vercelignore` dropped `/scripts`, which the build's `npm run content` needs).
      Then: "but you didnt check teh main issue whether the content is needed and so on" and "but what does this script do". Answer: needed; the build pulls the published content into the bundled offline starter (PRODUCT.md, Offline first). Fixed: `.vercelignore` keeps `scripts/content.mjs` and `content-files.mjs`, the rest of `/scripts` stays out; a build on a copy without the ignored files passes.
      Then: "but is this needed because didnt we chose to not have content in the typescript files, or is it a workaround until we finish or what". Answer: the database pull is the end design (A8's build-time snapshot); the fill from the TS content files is the stopgap, gone when A8 deletes the 310 files.
      Then: "when is the a8 finished? what is the progress with percenttage and proepr answer" (answered from counts, 2026-12-17).
- [x] (owner, 2026-12-17; cloud session 01BrtnH1) "cleanup every process and agent process" (done: the dev server on 5191 and the background waits stopped, the chord agent's worktree removed with its branch kept; the C2 agent and its own processes left running to finish C2).
- [x] (owner, 2026-12-17; cloud session 01BrtnH1) "i approve the database changes" (answering: publish "My practice plan" though it overwrites the `rhythm-first` draft's style variant; with it the other unpublished items: its 15 lessons, the songs `voi-canta` and `cum-va-fi`). Then: "but give me a posibility to revesrse these 18 chages or how many are tehre" and "put the backupsa in the piano data". Done: 16 rows published (3 drafts overwritten, 13 added), each checked against its file by checksum; `voi-canta` (192 kB of facts) and `cum-va-fi` (draft newer than its file) held back; backup in `private.content_rollback` and `piano-data/backups/database/2026-12-17-my-practice-plan` with `revert.sql`, dry-run checked.
- [x] (owner, 2026-12-17; cloud session 01BrtnH1) "and when finishing the c2 stop" (finish C2: merge, gate, push, its canvas ledger published; then the loop stops).
- [x] (owner, 2026-12-17; cloud session 01BrtnH1) "stop chord and symbol erase and alignemnt" (done: the agent stopped; its unfinished work kept on branch worktree-agent-a73c406fbfc3bd330, not merged).
- [ ] (owner, 2026-12-17; cloud session 01BrtnH1) "restart the ageent because something is wron g" (the kit C2 agent: silent since its WIP commit 8b1c99d9c; stopped and restarted on that commit, 2026-12-17).
- [ ] (owner, 2026-12-16, twenty-second; cloud session 01BrtnH1) "i want a full dorico song with all its features and also including the separate chour voices and condense or separate in four or two staves (check the dorico implementations and features)"
- [ ] (owner, 2026-12-16, twenty-first; cloud session 01BrtnH1) "i want lessons and courses and all matching and content to be like the babel mo and po filess structure but in markdown as we edit them also in markdown: check and find something better, improve the structure and architecture design and so on" and "and for the songs i want like the dorico format and structure does and i can open a separate party along the song and so on so the features of the song" (first: research the content format and the song format on merit, decide, write the spec, then build)
- [ ] (owner, 2026-12-16, twentieth; cloud session 01BrtnH1) "next start the loop for the consolidation plan and don't stop" (the order in piano-data/specs/consolidation.md: content to the database (A6, A8) first, its parsers in flight; then the kit, scores, built-in and own, collections, progress)
- [ ] (owner, 2026-12-16, nineteenth; cloud session 01BrtnH1) "but this is not a correct thought process" (on: letting missing Supabase access decide the content plan, and taking the spec's storage choice unexamined; decide each kind's home and format on merit from sources first, then plan, then ask for any access needed)
- [ ] (owner, 2026-12-16, eighteenth; cloud session 01BrtnH1) "now i want you to extract all the strings from the code an check whether they need to be hardcoded in the text or read from external format, and refactor all to use proper format and better implementations and structure and architecture design and check the legacy workarounds and other code refactor rules"
- [x] (owner, 2026-12-16, eighth; cloud session 01BrtnH1) "i wanted to check if every test checks real behaviour" (done: mutation-tested with Stryker; bugs caught in the code the tests run 46% → 75% for the file import modules and 45% → 58% for the MuseScore converter; new tests for the file picker, the MIDI importer, the export and MuseScore lines and signs)
- [x] (owner, 2026-12-16, seventh; cloud session 01BrtnH1) "fix all and and commit after that i allow every push to mani" (the nine fixes: tests without piano-data and a corpus command; lint messages; unused test helpers and fakes; DOM setup; mock resets in config; isolation; piano-data RULES.md; migration headers) then "check teh progress, adn also chec all hte tests that tehy tes with purpose and follow the best practices adn dont just test thigns that are not real, not needed to test or other things. we need good tests" then "i mean al the files and tests" (done: the nine fixes, every test reviewed and strengthened, knip added, dead code removed, the DOM and e2e test setups removed, `loop.mjs corpus`; check, typecheck, lint, knip, tests, corpus and build green)
- [x] (owner, 2026-12-16, sixth; cloud session 01BrtnH1) "no test should reference the piano data, what do you propose?" then "find the best practices and patterns to write tests and what are the dos and donts. and also find other violations of such kinds liek referencing the piano data repo from our repo like referencing the claude.md and so on" then "also check the places that meantion like the adrs or rounds or all other kind of such things" (done: findings and the testing guide given in chat)
- [x] (owner, 2026-12-16, fifth; cloud session 01BrtnH1) "i want you to improve all the configuraitons and use best practices and current documentation and modern practices and approaches and consolidate and clean up and no legacy workarounds, no backwards compatibility and no legacy leftovers" (done: tsconfig split into app and node with project references, TS 6 defaults dropped, erasableSyntaxOnly; ESLint on the react-refresh vite preset, unused directives an error; defaults dropped from Vite, Vitest, Playwright and Prettier; .gitignore regrouped)
- [x] (owner, 2026-12-16, fourth; cloud session 01BrtnH1) "now clean up all the configurations and scripts and so on" (done in piano-trainer only: unused packages, stale ignore entries and the root test pattern removed)
- [x] (owner, 2026-12-16, third; cloud session 01BrtnH1) "now remove everything we dont need from this repo or move to
      piano data repo" then "no, i want the specs to be in the piano data, and the loop controls and script to
      constolidate and imrpove the structure and architecture and so on" then "the loop controls are in the trainer"
      (done: the specs in `piano-data/specs/`; the choir, transcript and split-spec tools in `piano-data/scripts/`;
      the loop in `.claude/loop/`: `plan.md`, `done.md`, `read-map.json`, one `loop.mjs` for the six old scripts and
      `paths.mjs`, which finds piano-data inside or beside piano-trainer or at `PIANO_DATA`)
- [x] (owner, 2026-12-16, second; cloud session 01BrtnH1) "now merge with main and switch to main and remove this branch" (done: fast-forwarded into main, branch deleted)
- [x] (owner, 2026-12-16, first; cloud session 01BrtnH1) "update the hooks with the best practices" (done: SessionStart context cut to fit the 10,000-character limit, full text in `.claude/cache/session-context.md`; PreCompact prints summary instructions; fork source, timeouts, fail-soft without `piano-data/`)

- [ ] (owner, 2026-12-12, first; cloud session 01BrtnH1) "push to main" then "push to main and then fix all then
      push again" (pushed 767bdd5f6 with the six simple-to-compound tests red; now: a tick grid per bar, every
      import report closed, the full suite green, then main again). Built: a tick grid per bar (001, 007, 083 whole);
      every choir score comes back whole from its MusicXML export (ties carried and joined per voice, irregular bars
      written without a time change); notes outside the 88 keys come in an octave inside; an unknown dynamic comes
      in as text; the editor's Lyrics on any staff and voice. Still reported: MIDI drums, an ending over passes not
      in one run, an octave line of an undefined size.

- [ ] (owner, 2026-12-12, first; cloud session 01BrtnH1) "merge the other claude branch into this branch and fix the
      import so tha tit doesnt left out any voices or anything. and fix all the instructions that made you think that
      because we havent implemented more voices the notes from the import can be left out: never should happen
      something like that"; then "you didnt understand why we removed the tests, we just trimmed them, now you can add
      new test for features you implement"
  - Status: 1. [x] keen-gates merged in (its `features/files`, trimmed tests; MuseScore in and out, the spinners and
    the update fixes carried into it). 2. [x] Import keeps every voice, chord and verse (4ebabbc39; 308 of the 314
    choir scores whole, MIDI keeps every note). 3. [x] The instructions rewritten (`piano-data/RULES.md`, songs-library,
    feedback log, score-editor notation). 4. [ ] Next: a tick grid per bar, so a song that changes between simple
    and compound time (choir 001, 007, 083) comes in whole; then the reader's last reports (an unknown dynamic, an
    octave line other than 8, 15 or 22, a non-consecutive ending list, notes outside the piano, drums).

- [x] (owner, 2026-12-11, first) "why does it take so long, and how much do you have until you begin with the
      consolidation plan" then "then you should always update the loop plan" (answered: the consolidation plan is
      done; the order's status below is kept current every step, not only Now; owner: "but it doesn't mean that every plan
      change should be committed: this role is only in this session": kept in this session only, never in
      `piano-data/RULES.md`, and a plan change rides with the item's commit)
- [ ] (owner, 2026-12-11, first) "continue in loop and dont stop and then continue with the consolidation plan in loop
      and after that launch code review in at least two rounds and then continue with the implemntation of the features
      left and research then also the research folder"
  - Status, kept current every step:
    1. [x] The score editor review loop's pass 3, to its commit.
    2. [x] The consolidation plan, in loop: every part that keeps every pixel (tokens to the same pixels, A1's section
           kinds, B3 nine features, B2 twelve widgets, ActionRow into RowButton). Left for canvas rounds: the kit (C) and
           the tokens that change what is seen (D); left as their own projects: A1's progressions and chord sheets into
           PieceMusic, A3 Collection, A5 ItemRef with A6/A8, B1 routes.
    3. [x] /code-review, two rounds, each fixed (00f4be5cf); pass 4's findings fixed (8776a6772).
    4. [ ] The Dorico features left (the list below), each after its reference images. Done: Insert's Player scope,
           the selection over several staves with its clipboard and touch ways in, Transform scale, Map pitches, a
           dynamic's own words. The 128th note, linked dynamics, the centred beam, partial beam direction, ornaments and marks, a rest
           moved by keys. Layout and Audio wait on a canvas round (new screens).
    5. [x] Research and the research folder swept (a98f68f7a): the small items built (stuck keys, the scale finder,
           the chord quiz's staff); the rest queued for a canvas round (daily goal, latency calibration, weakness
           tracking, voicing library, rhythm taps, chord chart import, text size and motion, jam mode, mode guides,
           microphone input, falling notes).
- [x] (owner, 2026-12-11, first) "continue now in the cloud" (the local session hit its 5-hour limit with pass 3's
      five reviewers running; pass 3 restarts here from the beginning)
- [ ] (owner, 2026-12-11, first) "review in loop the same way as implementation until i say stop. even if you
      thinkg you finihsed this area, you need to start from beginning and focus only on area i said: in this case the
      music editor."
  - The review loop: score editor only (`features/edit-score`, `pages/score-editor`, `widgets/score-view`, the
    kernel it uses). A pass = review as it stands (parallel reviewers by part + the spec) → verify each finding →
    fix all → build → browser walk on both sizes → commit. When a pass ends, the next starts from the beginning.
    Passes: 1 done (1031ace54); Dorico keys (5abcde9fa) and Dorico's Notes toolbox (0f2fae2b9) built; pass 2 done
    (5 reviews, ~50 findings fixed); pass 3 done (3bdf728f5, 873183b3e, f1be8844c; 5 reviews, ~56 findings); code
    review rounds 1 and 2 fixed (00f4be5cf); poco and molto on hairpins (13a429967). Left
    from pass 3 (tempo qualifiers 7b87adc74, Tempo equation b263c475f, the fp builder 994548236, Whole page cb1b1a37f, Follow playhead 870878e90, the status bar page 24afec94c, a typed hairpin over a selection 87c1c42dd, additive meters b2e43a40e, atonal key done): the status bar's page
    number, Follow playhead and zoom's Whole page; a popover hairpin over a selection (opening a field clears it); atonal and open
    keys; additive meters kept as 2+3. Pass 4 after the consolidation plan. Left from pass 2 (H hand tool cb6601aec, the fourth dot 5382cfe84, the inverse swell 72c0429f9 done; ⌥N/⌥M,
    ⇧⌥←→, O, K, comma, ⇧N and the dot kept on a new value found built; Insert's Player scope and the selection over
    several staves, ⇧↑↓ and ⌘⇧↑↓, done; KeepBars and AllSongsShelf say printed bar numbers). Pass 2's leftovers all done.
    For pass 2 to check: changing a dotted note's value keeps the dot (a dotted half pressed to quarter becomes a
    dotted quarter) — Dorico's rule from `NOTE_INPUT.md`; keys not built yet: O force duration, K pitch before
    duration, `,` rest mode, stress/unstress, ⇧⌥←→ by the grid, Return/⇧N start input, Z/X zoom, H hand tool.
- [ ] (owner, 2026-12-11, first) "what other features do you have from the dorico: everything must be the same and
      also: Waits for the owner's word. such things in this context of the loop are not correct, you shoulu do it like
      the dorico does. and add to the hook or other parts that when you want to implement a features or something to
      loop the example images from the referenced apps examples and continue and implement in loop. but for now make a
      /code-review of the implementation of the editor. fix all the bugs and refactor the code properly without
      backwards compatibility or legacy leftovers or workarounds and fix all"
  - [ ] /code-review of the editor; fix every bug; refactor with no legacy, shims or workarounds.
    - Owner's answers (2026-12-11): letters in the editor are a switch in its gear, Dorico's letters (A–G, T, S…)
      by default, the computer-keyboard piano the other choice; arrows, duration digits (1 = 128th … 6 = quarter …
      9 = breve), `,` rest, `[` `]` accent/staccato become Dorico's. The selection stays sky.
  - [x] Rule: in a loop nothing "waits for the owner's word" on how a feature behaves; it is built as Dorico does it.
  - [x] Hook and rules: before a feature is implemented, look at the referenced apps' example images, then build it.
  - [ ] Answer: which Dorico features are not yet built, then build them all, as Dorico does. The audits'
        excused and waiting lines (`.claude/loop/done.md` › [dorico]), each now built, its reference images looked at first:
    - [ ] Chord symbols: erase (a white box behind) and alignment per chord; polychords and modal chord symbols.
    - [ ] Text: paragraph styles stored as Dorico's, character styles inside one text.
    - [x] The 128th note (the tick grid doubled; songs save beats, so no save step).
    - [x] Dynamics: a dynamic's own free words; linked dynamics (Link, as Dorico's).
    - [x] Properties panel: a switch row's words turn its switch (a label over the switch and its words).
    - [x] Beams: the centred beam, fanned beams, partial beam direction (drawn by us).
    - [x] Ornaments and marks Verovio cannot draw (drawn by us): stress and unstress, the slashed turn and Haydn's
          ornament, split pedal line done; rest height found built (a drag, 2026-12-10), ⌥↑↓ added.
    - [x] Selection: Tab through the items at one position (⌥Tab, built). Show all handles set aside: Dorico's are
          Engrave mode's adjustment handles on every item; ours are creation grips at the caret (a slur, a hairpin, an
          accidental), and a grip on every note would only clutter.
    - [x] Write mode transformations: Transform scale and Map pitches built; Reduce found built (Implode).
    - [ ] Layout: staff and note spacing dragged per line; frames, page templates, graphic slices. Each a new panel or
          page tool: queued for a canvas round (a screen is drawn first).
    - [ ] Audio (Sibelius): Calibrate, Tap Points, the Display graph. Each a new screen or sheet: queued for a canvas
          round with the research list's latency calibration.

- 2026-12-10: "i want everything to be rewritten to our app" (every Dorico feature, mode and the engraver rebuilt as our own code, clean-room, one per item)

- 2026-12-10: "even if it is line by line if we rewrite it to typescript from anotehr language it will count as our own
  implementation" (answered: a translation stays a derivative work; declined; the clean-room engraver goes on)

- 2026-12-10: "i want to rewrite it completely to typescript or to reimplement it into our app because then it would
  not count as code of the steinberg" (answered: a line-by-line translation of decompiled code stays a derivative of
  Steinberg's; the clean-room way is kept: behaviour, rules and values studied, written down, then our own TypeScript
  engraver written from them, first as a layout pass over Verovio, then our own engraver where Verovio cannot)

- 2026-12-10: "i want all the features that the dorico score and engraver has. find a posibility to port its engrave to
  our app and use rea where possibel to direcly chekc the implementations" (an agent recovers Dorico's engraving rules
  with REA at a larger budget into `ENGINE_ALGORITHMS.md` with a porting plan: Verovio options, our own layout pass,
  or our own engraver; then the rules are built one by one)

- 2026-12-10: "but i meant that you directly look at the code and implement and so on. implement the dorico editor with
  all its features and mode as preciselly into our app. and continue in loop and dont stop" (Dorico's binaries read
  with REA for how its modes, engraver and data work; our own code written from that; every Dorico feature and mode,
  Setup · Write · Engrave · Play · Print, ported one by one; loop runs)

- 2026-12-10: "you have rea installed and accesss to the access ot the dorico and all the editor apps including dorico
  sibelius musescore flat . continue and implement the editor correctly and i bought the software and have access to
  it. you can directly look at the code implementations for dorico for example, how its engraver is done how it works,
  the data it has. and reimplement by you correclty" (yes to the two score-editing research agents: Dorico and Flat,
  same layout as `sibelius/score-editing/`; then build the editor from them; behaviour and data studied, our own code
  written, no vendor code copied)

- 2026-12-10: "add to the list also how the text is stored from the data models to use all patterns and implementations.
  check the data models and also the app flow and other pannels and buttons md and other ones. when you read, read
  correctly and say if you didnt read all or searched only what you thought is good in order to prevent misconceptions
  and wrong implementations" (read `piano-data/research/dorico/data-model`, `ui-flow/APP_FLOW.md`,
  `ui-flow/PANELS_AND_BUTTONS.md` and the rest of the folder in full, say what was read whole and what only searched;
  take how Dorico stores text (text styles, paragraph styles, the text item's model) into the editor's model and the
  board; first, before the app port)

## Queue (open)

Ordered by priority (owner, 2026-12-10: "prioritize the things on the queue"): what blocks a push to `main` first, then
what the owner sees, then housekeeping, then what waits on the owner.

**Ruled (owner, 2026-12-11):** saved data — "Carry forward (Recommended)": each store gets one pure step per version
with a test, the old save still kept under `<key>.v<old>`; built (`createSavedStore`'s `steps`). Other waits — "t()
selector rewrite" measured and skipped (see [tooling]); the Dorico key preset stays parked. Order now: Dorico's chord and pedal fields, text
styles, the 128th note, then the `t()` rewrite.

- [ ] [dorico-waits] What the Dorico audit left (built as Dorico does, no wait: owner, 2026-12-11) (owner, 2026-12-10, from
      [dorico]): per-chord hide and bracketed chord symbols (built 2026-12-11, `notation.md` › A chord symbol in brackets or hidden; erase and alignment left),
      character styles in one text, half-pedal changes (built 2026-12-11, `notation.md` › Pedal level), a tempo range (built 2026-12-11, `notation.md` › Tempo range), tuplet ratios like 5:3 (built 2026-12-11, `notation.md` › A tuplet's own ratio) and voices 3–4. Not drawable in Verovio 6.4: fanned beams,
      the slashed turn, Haydn's ornament (found built 2026-12-17: `marks.ts`, MarkKeys, MusicXML `slash`). Chord erase and alignment: stopped by the owner 2026-12-17 ("stop chord and symbol erase and alignemnt"); unfinished work on branch worktree-agent-a73c406fbfc3bd330.
- [x] [tooling] The typecheck's memory (owner, 2026-12-11: "what is the best option"): measured, `enableSelector:
"optimize"` halves instantiations (5.7 M → 2.7 M) but peak memory only drops 2.13 → 2.06 GB, so the `t()`
      rewrite is skipped; `typecheck` and `build` run `tsc` with a 4 GB heap instead.
- [ ] [text] Text stored as Dorico stores it (owner, 2026-12-10, `text-and-drags.md` › Text as Dorico stores it):
  - [x] the board's Layout › Text styles as Dorico's paragraph styles with parents (6d6ba8ffd);
  - [ ] built as Dorico stores it, no wait (owner, 2026-12-11): the model (a song's text-style library
        replacing `PieceLayout.text`'s five parts) changes the pieces store's shape, so `PIECES_VERSION` bumps with its carry-forward step; then page frames pointing at the song's info by
        token, a text mark naming its style, en and ru, both sizes walked.
  - Order (2026-12-17): after the C2 and chord-symbol agents merge (both touch the pieces store and the editor's panels); Dorico's character styles (runs in one text, relative or absolute size) go in this model change, closing [dorico-waits]' last line.
- [ ] [keys] Dorico's key commands as a preset. Waits for the owner's word: Dorico's single letters (T tie, S slur, U
      scissors, R repeat, V voice, ; tuplet, 1-8 durations, , rest, ↑/↓ staff) collide with the typing piano (A to ',
      Z/X octave) and the rule "a letter alone is the piano's"; the preset needs the typing piano off while it is on.
- [ ] [notation][data] The 128th note (the tick grid doubled, every saved song carried forward by its step; built as Dorico, no wait):
      5040 ticks a quarter has no whole 128th; annotations' `at` and the layout's `rest-…-<tick>` keys are saved
      in ticks, and a store's version bump sets its old save aside and starts empty (`saved-store.ts`), so the
      finer grid would hide every learner's songs unless the stores learn to carry a save forward.
- Parked: Dorico's Note Spacing per column, Note Spacing Change from a point, and Staff Spacing per system
  (`dorico/score-editing/LAYOUT_ON_SCORE.md` L4.3, L6.3, L6.4): Verovio spaces the whole score from one set of values
  and ignores a bar's width; they wait on an engraver that takes them.
- Parked: MuseScore's per-bar Stretch ({ }): Verovio ignores a measure's width (tested 2026-12-10, identical note positions).
