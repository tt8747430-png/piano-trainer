# The loop's plan

The loop's state, read from this file and never from a summary. How it runs (asks first, one item a step, commit,
never stop) is the `work-loop` skill; finished items move to `done.md`. The history before 2026-12-17 is in
`piano-data/archive/claude-loop-2026-12-17/`, kept for the record and never read as instructions.

## Now

- Loop: running
- Session: cb71ef1c-a431-4a3f-a34e-ea8b275553ae
- Area: `consolidation`
- Item: [consolidation-T8] The song in the Dorico format, everything a Dorico project saves
- Reached: MusicXML instrument changes merged; T12 step 8: 2 of 3 two-way entity links removed; re-export files deleted. Agents: T12 step 1 registry, rename-folders
- Checklist: Whole plan 13/56 (23%) · T8 wrap-up, then T12
- Steps: Merge T9, movement players, English strings 1 (0%); Merge T8b: chord sheets become songs (0%); Merge MusicXML instrument changes (0%); T12 step 1: one editor command registry (0%); T12 step 2: the twins become one widget (0%); T12 step 3: editor panels leave the page (0%); Rename Folder to Playlist in code (0%)

## The owner's asks, verbatim (open)
- [ ] (owner, 2026-12-20; local session) "Why, after refactoring, do we still have such things and two-line files with nothing but exports? Is this what, or should it be, the factor of that?" + "I also mean the book file. All other files" (Done: 5 one-page route files and LessonIcon.ts deleted; 8 route files that group several pages kept; the 37 @x files are FSD cross-imports, and the two-way book↔piece links become T12 step 8.)
- [ ] (owner, 2026-12-20; local session) "But how did you get to this T18? Did you do the T12?" (Answered: no; T18 was out of order and dropped. Order: T8b + MusicXML instrument changes merge, rename-folders, rename-lines, T12, then T18. T12 waits for T8b: same widgets/features.)
- [ ] (owner, 2026-12-20; local session) "And report your progress." (Answered: T9 merged and live; T8 ~90%; T8b and en strings part 1 resumed.)
- [ ] (owner, 2026-12-19; local session) "Also, commit the new skills and check whether other skills have updates." (Done: make-interfaces-feel-better update committed; all other skills up to date; new skills offered upstream listed for the owner, not installed.)
- [ ] (owner, 2026-12-19; local session) "Also, make it so that Vercel doesn't automatically start the deployment only when you allow this or want to check something, because then we blow up with our whole branch. Now you commit all the plans and something like that, and this all starts vercel  deployment. How can we improve this?" / "And remember this." (Done: vercel.ts git.deploymentEnabled main + preview only; memory feedback-vercel-deploys.)
- [ ] (owner, 2026-12-19; local session) "What do you mean by flows?" (Answered: Dorico's flow = a movement (ru «часть»): several pieces in one song file, each with its own key, time, tempo, title and bar numbers; the app says Movement.)
- [ ] (owner, 2026-12-19; local session) "What do you mean by \"T8 is waiting on step 9\"? Do you mean the step 9 from the T8B? What are the T8 steps you have left to do?" (Answered: T8 steps 7 (running), 8 (flows, shape written), 9 (versions as differences); T8b is a separate item after T8.)
- [ ] (owner, 2026-12-19; local session) "Report your whole T8 progress, including the TB and T8B." (Answered: T8 ~60%: steps 1-6 done, 7 running, 8-9 and T8b left; parity 8/18.)
- [ ] (owner, 2026-12-19; local session) "And it's not very clear what this means.  Конец системы" (Fixed: «строка» for a system app-wide in ru; glossary-ru updated.)
- [ ] (owner, 2026-12-19; local session) "Also, report your progress and how much is left until you get to the T9." (Answered: ~29%; T9 after step 7 (running), 8, 9, T8b ≈ 1.5-2 days.)
- [ ] (owner, 2026-12-19; local session) "With that refactoring, you forgot to also fix the keys for the JSON files. Here, you refactored the head notes with covers, but the key you left is a legacy leftover.        \"quavers\": \"Eighth notes\"," / "And check also the other ones." (Plan: [i18n-keys] rename every key whose name keeps a term the glossaries replaced, and the code values behind dynamic keys, in the same pass.)
- [ ] (owner, 2026-12-19; local session) "And also record the thing with the user typing a URL, like something like an admin root, and then you give the pop-up with \"Admin, you don't have access to this.\" Why do you even give this? The user doesn't need it, can't, and is not allowed to have access to this, completely. Make a more secure way, or research how other apps do this with these admin panels and something like this. Record this as later refactoring or improvement. so that it doesn't block our plan" (Queued [admin-hidden] after T12; owner decides security, so research + proposal first.)
- [ ] (owner, 2026-12-19; local session) "Also, when you do implementations from other apps (like you do now with the cross stuff or something like this), I see here crossing or other things. You can look directly to the research folder and their code: how did they do this to have a better implementation? The Dorico app, or MuseScore, or Sibelius" / "And you can remember this." (Saved as memory feedback-reference-implementations; parity-5 checked against Sibelius EDITING_BY_OBJECT: Above/Below within one instrument — matches; follow-up: accidentals of a crossed note follow the destination staff, Sibelius rule.)
- [ ] (owner, 2026-12-19; local session) "And also, give me a perspective on how big the T90, T10, and T11 are compared to the T12, because" (Answered: T9+T10+T11 ≈ one T12.)
- [ ] (owner, 2026-12-19; local session) "I meant to start the research where you already finished the T11, and then you start the research." (Done: the early research agent stopped; [t12-research] queued right after T11.)
- [ ] (owner, 2026-12-19; local session) "Also, before you do the T12 with the components and all of this, research also the other apps' components. How do they manage their components and other routes, widgets, or features? How do they manage this, and how do they implement such things to have a better perspective, from the research folder? You also can research the internet, I think, but the main point should be on the research folder and other apps. Some of them I'm not sure about, but other apps than Dorico, MuseScore, and Sibelius are proven, I think, with a lot of decades of development and a better structure. Other apps may be written also by AI and not have the best practices, I think, but you can show, you can look, and he can look at what the best practices of these apps are." (Plan: after T11, research → piano-data research/_shared/COMPONENT_ARCHITECTURE.md, then T12.)
- [ ] (owner, 2026-12-19; local session) "Also, report your progress. Also, when will you get to the components, improving and consolidation? What are the main refactorings of this plan? Give me" (Answered: ~26%; components = T12, after T8 steps 7-9, T8b, T9-T11; listed the refactorings T8-T21.)
- [ ] (owner, 2026-12-19; local session) "But the English localization strings also should be rewritten and improved." (Plan: an agent reviews every en string as the ru review did: a musician's word, one term per thing, Dorico/MuseScore usage, plain sentences, consistency; glossary-en in ux-writing; ru follows where a term changes.)
- [ ] (owner, 2026-12-19; local session) "cleanup the processes running on this mac to spead it up" (Done: stopped the 21-hour dev server; the rest are the owner's apps (Siri Shortcuts daemon, VS Code) and the step 6 agent's finishing tests. Rule: start the dev server only when needed, stop it after.)
- [ ] (owner, 2026-12-19; local session) "Should also research how the other apps load the internationalization strings so that we have better performance." (Researched: piano-data research/_shared/TRANSLATIONS.md. Ruling: keep per-language/namespace chunks; routes preload their namespaces in parallel with their code; bundle the saved language's shell words; stop loading English beside Russian.)
- [ ] (owner, 2026-12-19; local session) "Well, my Memory Palaces app is also in development. Also, it can have not the best practices." (Saved: memory-palaces is a UI reference only.)
- [ ] (owner, 2026-12-19; local session) "Heh, and why are the translations also in the TypeScript files? Heh, check how other apps do it. Didn't we say that we want to remove from the TypeScript, like JSON or other things? Heh, how do other apps do this? How do they manage translations? Is this a good practice to keep the translations in TypeScript files?" (Answer: not decided before (T5 was music data). Other apps keep translations as JSON/PO, one file per language and namespace; i18next recommends JSON; TS locale files are not good practice. Decision: move all 30 locale files to locales/{en,ru}/{ns}.json, typed keys from the en JSON, lazy loading kept, parity by the locale test; right after the ru review agent lands.)
- [ ] (owner, 2026-12-19; local session) "Translate and improve all the strings in the app. Make proper words and proper professional words like this. Notestan is better than Notenotes." (Plan: an agent reviews every ru string against en with a musician's glossary (нотный стан, такт, штиль, лига, вилка…), fixes wording app-wide, writes the glossary into the ux-writing skill.)
- [ ] (owner, 2026-12-19; local session) "Name Notanosis is not correct. I don't understand: where did you take this?" (Answer: «нотоносец» was already the app's word; it is an old textbook term. Replaced app-wide by «нотный стан», every case form, 89 strings.)
- [ ] (owner, 2026-12-19; local session) "When you make a translation, make sure that you use proper translations, not like this slop. Как у нотоносца" (Fixed every ru string of the night; standing rule in memory: natural musician's Russian, from the meaning.)
- [ ] (owner, 2026-12-19; local session) "Report your progress." (Answered.)
- [ ] (owner, 2026-12-18; local session) "You should do as much work as possible and test less, or at least test only once before merging with main, and not everything tested because it's very slow." (Standing rule: per change run only its own test file; typecheck, lint and the full suites once, before a merge to main.)
- [ ] (owner, 2026-12-18; local session) "How many commits, how many lines of code, and how much work did you do in the last hour? You should prove your work." (Answered with git log counts: last hour 3 commits +128/-9; last 3 hours 32 commits +3578/-808.)
- [ ] (owner, 2026-12-18; local session) "Why does it take so long, and what did you do the last hour? Why does it take so long, huh? Did you stop? What happened?" (Answer: not stopped; five fixes; slow because two agents loaded the machine, a 10-minute wait on agents, and the full suite after each small fix. Rule now: no waiting on agents; targeted tests per item, full suite before a merge.)
- [ ] (owner, 2026-12-18; local session) "Hi, what's your progress?" (Answered with the whole-plan view.)
- [ ] (owner, 2026-12-18; local session) "and not only voices, but all the customizations of the score and all other things" (Plan: a parity audit of every voice feature and score customization in Dorico, MuseScore and Sibelius against the app, written to .claude/loop/consolidation/score-parity.md as numbered gaps; each gap becomes a queue item after T8, built in order.)
- [ ] (owner, 2026-12-18; local session) "And all things like Verovio, like Dorico does, where we can see a separate voice separately, and all things like this, and all that Dorico, MuseScore, and Sibelius voices do: all features, you should implement all features." (Plan: T8 step 4b, voices complete: research every voice feature in Dorico, MuseScore and Sibelius, list them in t8-plan, build each.)
- [ ] (owner, 2026-12-18; local session) "Run everything, every migration, everything you need, and ignore the production build because nobody uses it, actually. You can do everything you need." (Standing: apply each migration as its step lands; production build not watched.)
- [ ] (owner, 2026-12-18; local session) "Do you still need something from me?" (Answer: no.)
- [ ] (owner, 2026-12-18; local session) "What's the state of the songs refactoring, and what have you still left to do?" (Answered: T8 steps 1-4 done, review fixed, shipping now; steps 5-9 left.)
- [ ] (owner, 2026-12-18; local session) "Hi, what's the progress? Don't stop. Don't be like that."
- [ ] (owner, 2026-12-18; local session) "And ignore the Vercel deploy limit. Why do you care about this, huh?" (Ruling: deploy when the work is ready, not by Vercel's clock: step 3 + word fixes, suite and build, apply the three content migrations, push main.)
- [ ] (owner, 2026-12-18; local session) "Report your whole progress, and don't stop."
- [ ] (owner, 2026-12-18; local session) "When you wait for a command and I don't respond, that's not a reason to stop because I may not be available. Therefore, you can continue. You should maybe think whether you really need to ask me or not." (Standing: only "stop" stops; interrupted or unanswered = decide and continue.)
- [ ] (owner, 2026-12-18; local session) "Report your whole progress." / "Hey, why did you stop?" (Answer: a stopped command carries an instruction to wait; the loop was paused, now resumed.)
- [ ] (owner, 2026-12-18; local session) "Yes, continue and continue reporting."
- [ ] (owner, 2026-12-18; local session) "And when will you? What is the point of the T7 and T8?" (Answer: push main after the Vercel limit resets, about 2026-12-19 16:45; T7 = one music model so every feature works for songs, progressions and chord sheets alike; T8 = the song model holds what a Dorico project saves, which T9-T11 build on.)
- [ ] (owner, 2026-12-18; local session) "Leave this. Continue with the work because when the limit is reset, it will automatically be deployed, and we can continue our work." (Vercel builds on the next push to main; push develop to main after the limit resets, about 2026-12-19 16:45, then check the live site: lessons sync, a published song.)
- [ ] (owner, 2026-12-18; local session) "Why did it take so long?" (Answer: the collections rework (~18 min agent), the full suites before the deploy, and a wait for Vercel that ran into a command time limit and came back 10 minutes later.)
- [ ] (owner, 2026-12-18; local session) "Why is there still something like this?   isPersonalCollectionId,"
- [ ] (owner, 2026-12-18; local session) "And don't forget to report your progress." (Standing: every step reports on the checklist and in the chat line, with the whole-plan view.)

- [ ] (owner, 2026-12-18; local session) "What is the state of the consolidation plan and the songs' consolidation to be like the Dorico format, and what is the current state?" (Answer given: whole plan 7/36; T8 not started as a task, about a third exists: players, groups, layouts and parts built; layout options partial; sections still structural; meter/key per section only; no pages, flows, voices 3-4, instrument changes, divided sections or shared-music versions.)
- [ ] (owner, 2026-12-18; local session) "The database deploys, and you can merge to main after we finish the T6 and run a code review agent for all the tasks up to T6." (Plan: finish T6 (ids, Collection); then a code-review agent over everything from T1 to T6 (main..develop); fix what it finds; full suite and build; apply the database migrations; merge develop to main.)

- [ ] (owner, 2026-12-18; local session) "I agree with the deploy." (Read as: the own_lessons → personal_library table and key rename and the public_items.source_id rewrite ship with a deploy to main, applied together with the client that reads the new names, once the id migration passes the full suite and the build.)
- [ ] (owner, 2026-12-18; local session) "Report your progress. Why don't you do this?"
- [ ] (owner, 2026-12-18; local session) "How much of the consolidation plan is still left? Report the whole progress also." (Answer given: 7 of 36 items, about 22%; P1 consolidation about 31% by items; T6 about 80%.)
- [ ] (owner, 2026-12-18; local session) "I need you to add this also in the checklist as the first task, like an overview, and all other tasks are the current tasks, or something like that, or propose a better design." (Design: the checklist title carries the whole plan (done/total items and percent), the steps are the current item's; an overview step cannot sit first, because the tool works through steps in order and a first step at 22% would block the others. Mirrored in Now as Checklist.)
- [ ] (owner, 2026-12-18; local session) "But we still have these personal songs or other songs. Is this correct, or didn't we properly refactor it?" (Answer: screens ask the repository, but three leftovers still split songs: repertoire.personalSongs (two lists glued back in search and the explorer), libraryCatalog({ personalSongs }) in the library arrangement and trash (should be the songs whose editing allows removal), and the added date read from the pieces store around the repository (should be a field on the song). Being fixed now.)

- [ ] (owner, 2026-12-18; local session) "Whether I don't understand or you just renamed all this and didn't really refactor this, I see everywhere that you just changed from `own` to `personal` or something like that, but didn't really refactor the codes. There was "make own" or "make from" in the progression explorer change. Is this really a refactoring, or did you just change the names?" (Answer: both. Lessons, courses and patterns are real refactors (one type, one repository, screens ask editing(id)). Songs (OwnSong→PersonalSong) and folders (OwnFolderId→PersonalFolderId) were renames only: 18 screens still call isPersonalSongId. Progressions not yet done. Plan: songs and progressions repositories (agents running), folders through the one Collection step; every remaining commit is checked for structure, not names.)

- [ ] (owner, 2026-12-18; local session) "Record every question, and I won't be able to answer tonight, so you should start and build, not ask." (The go: the loop runs the queue in order; every choice that would be the owner's is decided on the recommendation, built, and recorded under Questions for the owner below.)

- [ ] (owner, 2026-12-18; local session) "Why do we still have the own lesson or normal lessons and such separation for other things ? Why do we still have this? Didn't we choose to merge this?" (Answer: yes, decided as A2/A3/A5; never built until T6, started today. T6 now merges types and screens, not only folders: one Lesson, one Course, one Pattern, one Progression, one Song, told apart only by where each is saved.)

- [ ] (owner, 2026-12-18; local session) "Will you also refactor the names?" (Answer: yes. Every Own* name in code goes with the merge: OwnLesson, OwnCourse, OwnPattern, OwnProgression, OwnSong, useOwnLessons, selectOwnCourse, createOwnLessonsStore, OwnCoursePage and the rest become the one name of their kind; where it is saved is a field, `saved: 'app' | 'device'`, and the device store is named for what it holds (`DeviceCourses`, `useDeviceCourses`). Saved ids (`own-lesson-N`, `my-N`, `mine-N`) are data in learners' saves and progress keys; they change only with a carry-forward step, in the ItemRef stage.)

- [ ] (owner, 2026-12-18; local session) "Why do we still have this? I don't understand. OwnItemRows OwnDeleteGroup" (Answer: they should not exist. The merged settings windows still used own-only parts under Own names. Fix: one set of item rows and one delete group for every item, the action chosen by where it is saved, and every remaining Own* name in code renamed in one sweep.)

- [ ] (owner, 2026-12-18; local session) "Make proper refactoring without these legacy leftovers, backwards compatibility, or other workarounds." (Ruling for T6: the end state is written first in t6-plan.md and each kind is taken all the way to it in one pass; no Own*/my/mine name, no own-only component, no adapter between old and new shapes. Saved data still moves forward by a tested step (CLAUDE.md), which is a migration, not a compatibility layer.)

- [ ] (owner, 2026-12-18; local session) "Remember that when you refactor, you should also refactor the names, everything that is old or legacy or something like that." (Standing rule: a refactor renames every name, file, component, i18n key and id it makes stale, in the same pass.)

- [ ] (owner, 2026-12-18; local session) "And also check from the previous tasks what you refactored and what is still left, like: - names and other renamings - other refactorings - other legacy leftovers - workarounds - backwards compatibility Everything must be clean." (Plan: an audit of every commit since T1 for stale names, leftover old code, shims, workarounds and compatibility paths; each finding becomes a queue item and is fixed after T6's current kind.)

- [ ] (owner, 2026-12-18; local session) "finish this wiht lessons then fix the cleanup audit in full and then continue, and dont stop, why did you stop" (Order: lessons and courses to the T6 end state, then every line of cleanup-audit.md, then T6's next kinds and the queue. The stop was a turn ended on a summary; every turn ends in a tool call.)

- [ ] (owner, 2026-12-18; local session) "and why dont you make the progress report?" (Answer: the checklist was not updated through the last stretch. Every step now reports its percent as it moves and 100 when it ends.)

- [ ] (owner, 2026-12-18; local session) "But it is still this separation, or I don't understand something. LearnerCoursesStore" (Answer: right. The two places stay (the app's content database, the learner's saves), but only inside each entity: one API per kind (useCourses, useCourse, saveCourse, deleteCourse; the same for lessons) routes by `saved`; the learner store is not exported and no Learner*/Device* name appears outside the entity.)

- [ ] (owner, 2026-12-18; local session) "be should make propeer separations like the SOLID principles, because the app doesnt care where the courdse comes from it just needs a course and we need to improve this architecture" (Design in t6-plan.md › Architecture: a repository port per kind that screens depend on, two sources behind it (the app's content, the learner's saves) composed into one, injected at the composition root; screens ask what an item allows, never where it is from.)

- [ ] (owner, 2026-12-18; local session) "make so that the progress report survives compactiosn" (Plan: the checklist's title, steps and percents are written to plan.md's Now block by loop.mjs; the session-context hook prints them at every start and compaction with the instruction to lay the same checklist again.)

- [ ] (owner, 2026-12-18; local session) "The made name is very bad. It's not understandable." (Answer: the two places are named the app's catalog and the learner's personal library: catalogCourseSource / personalCourseSource, PersonalStore, PersonalCourse, the screen's parts PersonalLibrary…; "made" is gone everywhere.)

- [ ] (owner, 2026-12-18; local session) "why i dont see your progress in the chat repor t" (Answer: after the compaction the checklist was kept only in plan.md (loop.mjs --progress) and not laid again with plan_steps. Fixed: laid again; each step now goes to both report_progress and loop.mjs --progress.)

- [ ] (owner, 2026-12-18; local session) "Make this also survive compaction." (Answer: the session-context hook now opens with a FIRST ACTION line holding the exact plan_steps title and steps and the percents to report, built from Now's Checklist/Steps; and a memory rule says the same.)

- [ ] (owner, 2026-12-18; local session) "Since when do we have a separate screen for "Made by Me" lessons? And also, there are still leftovers from the refactoring, like this. const made = new Set(all.map((lesson) => lesson.id))" (Answer: it is in the repository's first commit, 486365648 of 2026-12-15, so older than the history; its removal is T6b. The made/own/mine locals in the personal store and sources are renamed in this pass, and a grep for made|own|mine|learner|device gates the commit.)

## Questions for the owner (recorded, not asked; the loop built its recommendation)

1. (T2, 2026-12-18) Delete the draft course `add` from the database? It is an empty placeholder (titled "add", no
   Russian title, no lessons, made 2026-10-29, nothing refers to it). The backup and `revert.sql` are ready in
   `piano-data/archive/backups/database/2026-12-18-draft-course-add/`; the delete asked for a confirmation that
   expired unanswered, so the row is still there. Recommendation: delete it.
2. (T5, 2026-12-18) The task said cadences, drill levels and fingerings become database rows. Built instead: the
   cadence voicings and scale fingerings are JSON in the app (fixed theory tables, like the chord and scale data),
   and the drill levels stay code (each is a recipe built by rules, not a list). Hanon became a row as asked, and
   the guide, legal and credits are `document` rows. Say if any of these should be rows the admin can edit.

## Queue (open)

In the owner's order (2026-12-18); each item's full text, reasons and dependencies are in `.claude/loop/consolidation/tasks.md`. Nothing starts before the owner's go.

- [ ] [consolidation-T8] The song in the Dorico format, everything a Dorico project saves (`.claude/loop/consolidation/tasks.md` T8)
- [x] [i18n-json] Translations out of TypeScript into JSON: locales/{en,ru}/{ns}.json, typed keys from en, lazy loading, parity test; after the ru review
- [x] [i18n-en] Rewrite and improve every English string (agent)
- [x] [i18n-load] Words load faster: routes preload their namespaces with their code (and on link intent), the saved language's shell words bundled, no English loaded beside Russian (research/_shared/TRANSLATIONS.md)
- [x] [parity-1] Show one voice alone in a view or a layout (6, 93) (`.claude/loop/consolidation/score-parity.md`)
- [x] [parity-2] Choose the voice pair to swap and the default stem of a voice (4, 9) (`.claude/loop/consolidation/score-parity.md`)
- [x] [parity-3] Write rests in voices 2-4 so they can be hidden, deleted, moved and marked (13, 11/89, 40) (`.claude/loop/consolidation/score-parity.md`)
- [x] [parity-4] Implode staves into voices and explode voices onto staves (18, 19, 17) (`.claude/loop/consolidation/score-parity.md`)
- [x] [parity-5] Cross notes and beams between any staves of one player (15, 16) (`.claude/loop/consolidation/score-parity.md`)
- [x] [parity-6] Give dynamics a voice: one voice or all, placed by voice (22) (placement by voice done 6e91dd670; the all-voices choice left) (`.claude/loop/consolidation/score-parity.md`)
- [x] [parity-7] Play voices on their own: mute, solo and sound per voice (27, 99, 98) (`.claude/loop/consolidation/score-parity.md`)
- [ ] [t8-step8-leftovers] Step 8 gaps: flowBreak 'none' still breaks the page. Design: Verovio 6.4's mdivAll engraves several <mdiv>s on one page (probed in Node, scratchpad vrv/mdiv.mjs); our pipeline draws one Score per movement, so either mei.ts writes one <mdiv> per movement with movement-scoped ids, or engravedPages composes the next movement's first systems into the free space of the last page (Verovio select measureRange). Needs a browser check of the PDF before it ships; no movement-heading frame; movement players applied (editor control for them left); progress, annotations and loops per movement; MIDI and audio export of every movement done; MusicXML opus/several files as movements; a joined view; lesson examples beyond one movement; later movements' credits (done)
- [ ] [after-step8] All done (T10 merged 2026-12-20). Done: endings 1.,3. (7b13d3087), senza misura (653f79087), playback options (2a205eb2c), Key.mode (e410b7637)
- [ ] [t8-step7-leftovers] Step 7 gaps: divisi hides other empty staves too (Verovio's optimize; T20); MusicXML instrument changes done (merged 2026-12-20; left: mid-bar changes read bar by bar; doublings between differently transposing instruments stay separate parts). (Labels upright: done. The label of the instrument in force at a system start: Verovio keeps the first label through any later scoreDef or staffDef, checked in Node; moved to T20.)
- [x] [parity-15] Fill editing gaps: swap with clipboard, select similar, exclude kinds, velocity per note (34, 35, 36, 87) (`.claude/loop/consolidation/score-parity.md`)
- [ ] [t8-step9-leftovers] Step 9 gaps: mark changed bars on the score in Compare; renumber a learner's catalog-song changes when the catalog song changes; staves inserted/removed in the original; slurs and hairpins per bar; New version from a version (`from`) in the editor
- [ ] [t10-leftovers] T10 gaps: the editor's Recordings sheet (add, rename, delete, default) and sync mode (tap bars, drag markers on a waveform, Reset sync), audio upload; choosing among recordings in the player; tempo marks and rubato applied to the recording's timing
- [x] [cross-accidentals] A crossed note's accidentals follow the staff it is drawn on (Sibelius Engraving Rules › Cross-staff Accidentals)
- [x] [i18n-keys] Rename every locale key that keeps a replaced term (quavers → eighthNotes, measures → bars, meter → timeSignature, actSearch → actionSearch, chordNames → chordSymbols, flowtitle → movementTitle, wizard → builder, hideRaw → hidePlayed, act → action…), with the code values behind dynamic keys
- [ ] [rename-folders] Folder → Playlist in the library's code model (entities/library, pt-library v11 step, routes /songs/folders, table shared_folders, search kind), ~120 files; with T12
- [ ] [rename-lines] "Line" meaning a system deeper in code (Draft.sections[].lines, line-music, LineOverlay, lineEnds) → system; with T12
- [ ] [consolidation-T12] Routes, widgets and features to one implementation each (`.claude/loop/consolidation/tasks.md` T12)
- [ ] [admin-hidden] Admin routes invisible to non-admins: no "you don't have access" page; research how apps hide admin panels (separate app/subdomain, server-side gate, 404 for non-admins, code not shipped in the learner bundle); proposal to the owner (security is the owner's call)
- [ ] [consolidation-T18] Engraver speed (`.claude/loop/consolidation/tasks.md` T18)
- [ ] [consolidation-T19] Magnetic Layout (`.claude/loop/consolidation/tasks.md` T19)
- [ ] [consolidation-T20] (done: tick/short/invisible/thick-double barlines 922e0f26c; 8 fermatas and 4 breath marks were already in) (also: staff label per system after an instrument change, which Verovio can't draw; also from parity-13: per-bar width and leading space, spacers between staves on one system, per-staff size; parity-16 voice column order) Engraver features and customisation from Dorico (`.claude/loop/consolidation/tasks.md` T20)
- [ ] [consolidation-T21] The score editor's review pass 4 (`.claude/loop/consolidation/tasks.md` T21)
- [ ] [consolidation-T22] Lesson blocks where you play and the app checks, and listen (`.claude/loop/consolidation/tasks.md` T22)
- [ ] [consolidation-T24] All the content found in other apps, in our own words (`.claude/loop/consolidation/tasks.md` T24) (done: 4 progressions as content (rock cadence, vi–IV–I–V, Aeolian cadence, Hey Joe; backup 2026-12-20-progressions); left: an augmented-sixth progression needs parseNumerals to read It+6/Fr+6/Ger+6, whose degree depends on the line's mode; tempo words all 78 (57 with BPM + 21 changes as expressions); 10 chord types 736c802bb 1697159d7; 12 scales edde5050d, 7 chord types 736c802bb)
- [ ] [consolidation-T25] Sounds (`.claude/loop/consolidation/tasks.md` T25)
- [ ] [consolidation-T26] Pattern Texture and Feel filters; Practice history kept per answer (`.claude/loop/consolidation/tasks.md` T26)
- [ ] [consolidation-T27] The 3D piano (`.claude/loop/consolidation/tasks.md` T27)
- [ ] [consolidation-T29] One inline editor on free Tiptap (`.claude/loop/consolidation/tasks.md` T29)
- [ ] [consolidation-T30] Lessons and courses to Markdown sources (`.claude/loop/consolidation/tasks.md` T30)
- [ ] [consolidation-T31] Worksheets with an answer sheet (`.claude/loop/consolidation/tasks.md` T31)
- [ ] [consolidation-T32] Graded public-domain pieces (Anna Magdalena Bach, Burgmüller, Gurlitt, Czerny, Schumann op. 68, Tchaikovsky op. 39; CC0 and CC BY only) (`.claude/loop/consolidation/tasks.md` T32)
- [ ] [consolidation-T33] Rhythm by taps, a Player mode that judges timing only (`.claude/loop/consolidation/tasks.md` T33)
- [ ] [consolidation-T34] Borrowed chords as a Chords page option; Songs in this key as a key filter (decided when built) (`.claude/loop/consolidation/tasks.md` T34)
- [ ] [consolidation-T35] Chords from the microphone (`.claude/loop/consolidation/tasks.md` T35)

## Parked

- Postponed on the owner's word (2026-12-18): the new design system (last of all), then the whole canvas; the kit (C) and the visual tokens (D) until then; the other 153 choir songs and the alto "O noapte sfântă".
- Ruled out for now: falling notes, mode guides, Harmonise a melody note, a Verovio fork, our own engraver, share-alike sources.
