# The loop's done items and answered asks

Moved from `.claude/loop/plan.md` when ticked; searched with `grep`, never read whole. Before 2026-12-17:
`piano-data/archive/claude-loop-2026-12-17/done.md`.

## Done

- [x] [score-tabs] Tabs in the editor: several layouts and parts, and several songs, open side by side, as in Dorico
- [x] [voices-alone] See each voice separately: one tap from the score, on phone and laptop, in the editor and the Player
- [x] [page-view-rest] The phone's Page view at 320 px, with several movements, and with Add note on drag
- [x] [subtitles] A score's subtitle comes in from MusicXML and MuseScore files, and goes out again (found on the owner's Clair de lune, 2026-12-27)
- [x] [pop-ups] Pop-ups across the app: Chords' kind and Scales' scale list run off the screen; song page and chord player not swept yet
- [x] [collapsible] The editor's collapsible sections use one proper kit component and look right, everywhere they occur
- [x] [phone-page] The phone's editor and Player can show the score as real pages, not only one line; as the reference apps do
- [x] [back-foot] On the phone, Back to a tab page scrolled to its end lands 76 px too high: the tab bar's room (`--nav-bar`) returns after the router restores the scroll, because `useShownLocation` reads `resolvedLocation`. Read the shown page from the committed match instead (`src/shared/lib/use-shown-location.ts`; used by TabBar and AppShell). Test first.
- [x] [chord-tip-edge] The chord tooltip on the score has its 1px edge by Night, as every other panel (`ChordChip.tsx`; `night.md`)
- [x] [large-text-editor] At the largest text the editor shows more than a strip of music: measure with `le1.mjs`, then fix (`large-text.md`)
- [x] [run-chord-staff] The chord staff of walking and chromatic runs is engraved like every other score: today its accidentals are too small and those of stacked chords are cut off at the edge between chords (D♭ major shows one flat of two)
- [x] [text-over-fingers] A word over the staff keeps clear of the finger numbers beside it: on Scales, "Characteristic" touches a finger in C♯ Phrygian, G Dorian and B♭ Locrian (12 px of overlapping boxes, 5-6 px elsewhere; `$S/char.mjs` measures it)
- [x] [chrome-check] (waits for the Mac's restart: its sound is stuck) Play the Jam to its result in the owner's Chrome; the rest is checked
- [x] [same-start-slurs] Two slurs that start on one note share an ID, so the editor selects, flags and drags only the first (spanStarting, spanXmlId, markIdsAt); give each its own
- [x] [consolidation-T32] (download approved 2026-12-26; list in `piano-data/specs/graded-pieces.md`) Graded public-domain pieces (Anna Magdalena Bach, Burgmüller, Gurlitt, Czerny, Schumann op. 68, Tchaikovsky op. 39; CC0 and CC BY only) (`.claude/loop/consolidation/tasks.md` T32)
- [x] [fingerings] Check and improve the fingering of every song: playable by a hand, by the fingering research, wrong ones fixed, missing ones added; as content data with a backup
- [x] [video-editor-tools] The editor's left side: three columns into one clear one; modes, switches and actions told apart
- [x] [video2-panels] The player's Versions, View and Audio panels and all they hold, redone (contents and look)
- [x] [video2-beam-drag] Pulling a beam or a stem to join notes: works or explains itself in place; Undo looks right; how to make eighths is plain
- [x] [video2-slur-drag] A slur's ends and middle move freely, as in MuseScore; it looks right after Undo
- [x] [video2-piano-panel] Chords: the piano button closes the panel it opened; the Seat/Above move quicker with more life; Sound never leads to Storage and backup
- [x] [video-nav] Left bar refactored: playlists belong to Songs; search field, hover sizes, order and the Sign in button
- [x] [video-piano-views] The 3D piano's views can be chosen again: from above, from the seat
- [x] [video-tooltips] Tooltips appear fast, with the right motion, and never stay while dragging (seen on the selection toolbar's drag handle)
- [x] (owner, 2026-12-19; local session) "And also record the thing with the user typing a URL, like something like an admin root, and then you give the pop-up with \"Admin, you don't have access to this.\" Why do you even give this? The user doesn't need it, can't, and is not allowed to have access to this, completely. Make a more secure way, or research how other apps do this with these admin panels and something like this. Record this as later refactoring or improvement. so that it doesn't block our plan" (Queued [admin-hidden] after T12; owner decides security, so research + proposal first.)
- [x] [mic-self] (approved 2026-12-26) `Permissions-Policy: microphone=(self)` in `vercel.ts`, with its test
- [x] [tablet-sheets] Every sheet, menu and panel opened on a tablet, upright and on its side, in Russian: nothing covered, cut or stretched
- [x] [tablet-sweep] Every kind of page on a tablet, upright (820x1180) and on its side (1180x820): nothing covered, cut or stretched
- [x] [unchecked-spots] Check the spots noted as unchecked: wheel traps on every route, the exercise player's own settings panel beside Setup, Escape from the Tuplets key
- [x] [laptop-setup] Settings popups on the laptop: research how other apps show them, then redo them everywhere (owner, 2026-12-25)
- [x] [laptop-popups] Every popup, menu and side sheet on a laptop, by Night
- [x] [T32-list] Find the T32 scores online (CC0 or CC BY only) and send the owner a list: piece, source, licence, format, size. No downloads
- [x] [left-nav] The left navigation bar: find its faults by clicking, study other apps' sidebars, redesign its look and flows, build it
- [x] [search-look] Search with letters at 200% on a phone: titles and their second lines are cut ("Как ориентиров…", "Продолжить ·…"); results of every kind, by Night too
- [x] [check-look] The course check and its result, by Night and with letters at 200% on a phone
- [x] [test-storage] Browser tests start with empty storage (a playlist left behind by an earlier file failed move-sheet.test.tsx; a fake navigator left behind crashed saved-stores.test.ts), and find why the phone run sometimes loses its frame ("Frame was detached", 2 of 8 shard-1 runs)
- [x] [player-look] The Player in every view (Sheet, Diagrams, Grid, Lyrics), playing, with its results, by Night and with letters at 200% on a phone
- [x] [drills-look] Every drill while it runs, answered right and wrong, and its result, by Night and with letters at 200% on a phone
- [x] [sheets-look] Every sheet and menu opened by Night and with letters at 200% on a phone: readable, nothing cut off or out of reach
- [x] [large-text] Every main screen with the browser's letters at 150% and 200%, phone and laptop: nothing cut off, covered or out of reach
- [x] [night-walk] Every main screen by Night, phone and laptop: contrast measured, nothing left in Day colours, the score and the 3D piano readable
- [x] [keyboard-walk] The app used with the keyboard alone on a laptop: every main screen reached and left, nothing skipped or trapped, the focus always seen
- [x] [offline-walk] The app used without a connection: every main screen, a song, a lesson, sounds, the editor; reopened offline; what needs the network says so
- [x] [bad-links] Every page opened from a wrong or old address: bad ids, bad values, missing parts; each one opens or says what is wrong, none crashes
- [x] [phone-side] The rest of the app on a phone turned on its side: Learn, a lesson, a course, Songs, a song's page, Practice, the chord, scale, interval and progression pages, Search, Profile, Settings; fix what gets in the way
- [x] [phone-tools] The practice tools on a phone, upright and on its side: chord player, metronome, tuner, chord finder, circle of fifths; fix what gets in the way. Found on its side: the circle of fifths is tiny and its centre text overflows; the metronome's Start covers the beats
- [x] [phone-drills] Every kind of drill played on a phone by touch, and with the phone turned mid-drill; fix what gets in the way. Found: on its side the keys and Next/Reveal fall below the screen (reading, degrees, cards, by ear); the answer's top key is cut at the edge (F A C); the title is off centre where a question can be heard
- [x] [phone-practice] A song practised in the Player on a phone, by touch only: play, loop, slower, one hand, every sheet; fix what gets in the way (own fresh look, 2026-12-25)
- [x] [movement-files] MusicXML, MuseScore, MIDI and lyrics: a song with one titled movement loses its title; every movement's file carries the open movement's section headings and credits (review wf_5410b094-d54, all confirmed)
- [x] [phone-song] A short song written on a phone from nothing, by touch only: notes, chords, words, playback, closed and opened again
- [x] [phone-fields] Chord, lyric and fingering fields on a phone: Space, "-" and "_" from an Android keyboard are kept as text and the next words are lost; fingering has no way on to the next note nor a "-"; undo after a chord leaves the caret on the chord row; opening Chord symbols mid-bar moves the note caret to the bar's start; Back with a field open loses what was typed; "_" on a held note breaks the held line (review wf_5410b094-d54, all confirmed)
- [x] [untried-1] Things built and never tried by use: selecting and dragging a bar rest in the editor, and a song with movements exported to PDF, MusicXML and MIDI and opened again
- [x] [narrow-phone] Every screen on the narrowest phones (320 and 360 px): nothing scrolls sideways or is cut
- [x] [findings-1] Faults noted during the fresh looks and left: a finger row breaking after a dash, a Russian dash opening a line, the 44-round sevenths check, long section names cut in the lesson's lower bar, the credit «Сэмплы фортепиано без сети», course song titles breaking before the key, a sung line ending in half a word under Diagrams
- [x] [rests-in-three] Rests in 3/4 and dotted rests are spelled as Dorico does (bz8 prints a half rest on beats 2-3)
- [x] [consolidation-T30] Lessons and courses to Markdown sources (`.claude/loop/consolidation/tasks.md` T30) (done 2026-12-20: all 217 lessons and 20 courses have their source, checked by compiling back; migration 20261220080000 applied, backup 2026-12-20-content-sources; lessons and courses publish only through their source (editing-through-sources). whole-and-half-steps' stray unpublished m3 (under 'E to F is a half step') set back to m2. Left: a database guard in publish_content (owner); DraftBar shows a generic message for the two refusals (after T12 step 3))
- [x] (owner, 2026-12-18; local session) "Why is there something like this? route /your-lessons" (Answer: it is the "Made by you" screen, a page of only the learner's own lessons and courses: the split again, at screen level. Plan: draw on the canvas one Learn where personal courses sit on the Courses shelves ("Your courses") and personal lessons beside the levels, with no separate route; port after the board, then delete /your-lessons, PersonalLibrary's page, YoursPage and learn-search's YOURS_* names. Queued as [consolidation-T6b].)
- [x] [consolidation-T5b] The `group` kind: progression styles, style families, exercise shelves and groups, figure groups as rows, so a new one is a row, not code (`.claude/loop/consolidation/tasks.md` T5b)
- [x] [consolidation-T5] Music data out of TypeScript into JSON (`.claude/loop/consolidation/tasks.md` T5)
- [x] [consolidation-T4] Restore the choir builder (`.claude/loop/consolidation/tasks.md` T4)
- [x] [consolidation-T3] Golden tests for the engines (`.claude/loop/consolidation/tasks.md` T3)
- [x] [consolidation-T2] Housekeeping (`.claude/loop/consolidation/tasks.md` T2)
- [x] [consolidation-T1] Silent Night as one song with two versions (`.claude/loop/consolidation/tasks.md` T1)
- [x] (owner, 2026-12-18; local session, answering the grilling round 1 on `.claude/loop/consolidation/tasks.md`) "q1: These are two separate songs. q2: Every song in the app should have the Dorico format or another improved format. Q3, for now, leave these songs. Q4, I agree, but you should improve it or refactor somehow. Q5: Yes, and we should improve the performance of this because the app is very slow with this. Q6: Okay, but we need to improve our engraver and its performance, and also we lack a lot of features and customizability. Q7, I don't really know what you mean by that, but okay. Q8, okay, we can add the MIT sounds. Q9, we can maybe add written by tabs. We don't need falling notes, actually. Mode guides for now, you can leave it as planned, and app text size settings, maybe. I don't know, but we, okay. Q10. We would not rule them out, but move them or remove them from the scales and keys. Harmonize a melody note: nice feature, but for now, you can leave it as planned. Song sitting in this key, I don't know, perhaps. Q11. Well, I don't really know what you mean by that, and what was this feature? I don't know anymore. Q12, we still need to plan a lot of things before this. Q13. Actually, I planned to make a new design system for this, so we can leave it as planned, maybe. Q14: Why do we need this? Everything's already done. Q15: Why do we need that? Leave this as an unidentified dark piano app." and "a lot of our content actually is baked up in TypeScript, which is not very good at all, like all these chord qualities and other voicings. … I think the scales, voice kind, note namings, and other things you find in the content file. Also, we researched the data models, and we should do this like other apps do. We should improve. I don't like that we make so much content in the TypeScript files at all. This is not very good. We should refactor this." (Grilling continues; nothing built until the owner confirms the shared understanding.) Settled: the answers are in `.claude/loop/consolidation/tasks.md` (rewritten 2026-12-18, f7a50a934) and `plan.md` › Order.
- [x] (owner, 2026-12-18; local session, grilling round 8, on the list of what is still missing) "I'd like the voices 3 and 4 also." and "the textiles, like dolico; all other marks on rests, meter, and key changes at any bar; the condensing by phrase with the divided voices, the slurs, and hairpins; the start and end positions; the layout tools; the Doremi notation sets; polychords, also we need; chord symbol array alignment, also the score; editors' review pass, maybe. We need to fix all the import, the recording sync, and playback values as editable data, maybe. And also: an instrument change within one player; divided sections; flows or versions sharing their music" and "Also, we need proper tests. You should not write thousands of tests, but write proper tests. Also, the number 17, we need to fix this. Also: All the readings; All the other notes; We should add all the missing context, all the content, all the chords, all the other progressions, and all the content we took and found in other apps; The MIDI import; The missing Roman numerals; The Dorian chord input options, level-aware; Chord naming; The well chord from the microphone, we can put last; The lesson blocks where you play" and "Also: The piece facts; A glossary of our contact music. I don't really know what that is. This also could be useful.; Voicings, number 29; The 30 number; The choir songs, we can leave for now or take only the Silent Night choir version; 32, you can also put at last; 33, we can do this; 34 is in my account private library also" and "Then: The 3D piano: we should also fix this.; The 36, the engraver speed, also should we improve.; The consolidation plan should also be prioritized ahead.; The lesson edit.; Music data out of the script also should be prioritized.; The lesson editor, I don't know. It can also be somewhere after this place.; Rhythm by tab also can be at last somewhere.; Put chords and songs in this key.; We can do this out also.; The group kind was not ruled out. It was just postponed.; The canvas and kit also were postponed until we have a new design." Settled: the answers are in `.claude/loop/consolidation/tasks.md` (rewritten 2026-12-18, f7a50a934) and `plan.md` › Order.
- [x] (owner, 2026-12-18; local session, grilling round 7) "Q1, yeah, I'd like the Doric base, Doric sway, and also I'd like the Sibelius magnetic layout. Although I don't really know what this means: a magnetic layout and a miscore at a place. And also, other features like the four voices or third or fourth voice, and other things that we ruled out: point out what we still miss." Settled: the answers are in `.claude/loop/consolidation/tasks.md` (rewritten 2026-12-18, f7a50a934) and `plan.md` › Order.
- [x] (owner, 2026-12-18; local session, grilling round 6) "q1: yes q2: yes q3: yes q4: well, yes but also look how other apps do this like dorioc or sibeliub. q5: Yes, and look at other apps and how they do this." Settled: the answers are in `.claude/loop/consolidation/tasks.md` (rewritten 2026-12-18, f7a50a934) and `plan.md` › Order.
- [x] (owner, 2026-12-18; local session, grilling round 5, with a screenshot of tiptap.dev's DOCX editor template, kept as `piano-data/example-data/reference-apps/tiptap/001-docx-editor-ribbon-properties-pages.png`) "Q1. I like the GPT tab, but I would like a Notion-like style with docs-like editor features from Notion, like backslash and all this stuff. Also, like this ribbon with all these cool features, like this. Q2, yeah, but we should also consider the consolidation plan for things like my own lesson or built-in lesson, so that we don't have two types or two models, but one model with two different places to save. Q3, yeah, but also research how Sibelius or Dorico deals with these song options, like blank page or other types of pages, and how it manages all these types: how to add notes to the blank page or how to create lessons, blank pages like Sibelius does, and to turn, and so on Yeah, Q4, and also check how other apps like ToriConspelit do this so that we have a proper implementation and a proper solution." Settled: the answers are in `.claude/loop/consolidation/tasks.md` (rewritten 2026-12-18, f7a50a934) and `plan.md` › Order.
- [x] (owner, 2026-12-18; local session, grilling round 4) "1. Q1: Well, I don't like. Maybe we leave this for now as a ProVion engraver and improve it with what I told you. Improvements we need still to do and features we lack 2. Q2: Yes, you could do these two versions. 3. Q3 Q3: Yeah, as cheap as JSON. You should also research more about what content we still have in our code and also the rules that compute interval spelling and naming. I don't know what you mean by naming, like you have: "Paste the chord names in the chord and not ship as JSON," or something like this. Research this also, and also Q4. I don't know whether this is the best option. Find also other editors like Taildraw or TipTap, or what we have now, CodeMirror, with the best features we could have and improve." Settled: the answers are in `.claude/loop/consolidation/tasks.md` (rewritten 2026-12-18, f7a50a934) and `plan.md` › Order.
- [x] (owner, 2026-12-18; local session, grilling round 3) "Well, I don't like this option at all. Why don't we write our own engraver? What does this Verovio engraver consist of, and what features does it have? Why don't we build this from scratch ourselves? How much code does it require? Also, the Doricos engraver and other submitters: we could just rewrite it from the facts it has, because it would be easier than proposing a solution, maybe. We can. I don't know. Q2. This is not a built-in song. Yeah, we could merge this, or we could replace this at all with our song, or we can also add this as a second version of this song. Propose a better solution." Settled: the answers are in `.claude/loop/consolidation/tasks.md` (rewritten 2026-12-18, f7a50a934) and `plan.md` › Order.
- [x] (owner, 2026-12-18; local session, grilling round 2, answers in three messages) "Q1: I don't really understand what you mean by Torico song. Choir song is itself a choir song. If you mean the built-in song that we already have, Silent Night, we could merge these songs with our choir song, which we already have a license for. Actually, the song format should be like Dorico. Q2: I mean, by every song in the Dorico format, everything: every setting that a Dorico song has, like the layout, the notes, the other things. When I open a Dorico song format in the Dorico app, all that it saves, like the layout of the app, or maybe what the song opens, like the tabs or other things that are set up in this song." Then "All of this, you can take from the research that we did, like all the data models and this. We researched them all." Then "Q3, I already added it to the app through the app import. Maybe it should already be synced with the database, but I'm not sure. Q4. Well, by that, I mean you should put it maybe in the scripts like a tool, and then flag it as planned for refactor or something like that. Q5: Okay, but you can do this also on desktop. Also, when the score is actually playing, it is very laggy. Also, while it plays, I can't click on notes that he already played to go back. I don't know whether it's a bug or it was implemented like this. Maybe on laptop I can, but I'm not sure. You should test this also. Q6. I actually think about forking the Virovio, but I'm not sure what downsides it has. I also quite like option A: keep Virovio but make it faster. Or we can merge the A and B options with option C because then, when we fork with the Viravia, we also will have our own engraver. I don't know about licensing, but we could, because when the Viravia is updated, we can also merge the updates from its open source version, and so we can maintain it better, I think. But we need to improve its performance and all the options and customizing that Doryco has, or we have researched from the Doryco and other apps. And also add to this that we should also improve all the chord recognizing from the MIDI options, like the Dorico has and all other options from other apps. We should improve them and add them, and enhance our chord detector engine and chord detector itself. Q8. This is also an option we could do, but I don't quite like this option. I don't know why, but we can add this and also add something like a switch-off to this. I don't know. Q7, what? Where did you take this option at all? But it's quite interesting. Maybe we could add something like this. Q9. I don't like the borrowed chords into the chords page. Next chord picker. This can be an option: borrowed chords. In the chords page, "songs in this key" becomes a key filter. The songs level: maybe this can also be an option. Okay, but we will see when we'll do this, whether it is actually okay or good. Q10, I don't know. Maybe we could do something like this from scratch, from Dorykos model and findings. Also, like I said, all the text and other things should behave and be freely movable horizontally and also vertically, but for now, we only have that. The titles are only movable vertically and not horizontally, and other things like this. Also, our engraver and music scores don't look like professional scores because we still have other leftovers, like the song sections (like intro) or other things that are hard-coded or necessary for a song right now, or required for now. These are actually not things that should be by default on the song. We could add this, but it's not necessary, and it should not be required. It should also be freely movable. Q11: The data model and all the refactoring should be first, then we need the engraver. After we refactor all of this, the design system, you can put it last because when we would start the loop, I want to be reachable for answers, or at least for this night. I don't really know what you mean by the 4-point, with only importing the kids sheet and so on. I don't really know what you mean by that. q12: Well, the new design system will be a whole refactor, like all the components, looks, all the colors, spacings, and so on. For this, our canvas design will be, for now, like it is, and the kit should be, for now, like it is. Before we finish the new design system, after that, we will need to refactor our whole canvas. Q13. Actually, we need to look at how other apps do it, like baked-in JSON data or read from the database. I don't quite like this admin\admin thing because it doesn't really make any sense for me. Why don't we do the editor inline? Why do we need to go through these settings, then text, other things to edit? That doesn't really make sense with this. Why don't we have what Obsidian does with code mode or preview mode and things like this? Also, the markdown doesn't really work very well. It has so many bugs, and it doesn't even support other headings or something like this. I don't quite like this format. We should refactor that." Settled: the answers are in `.claude/loop/consolidation/tasks.md` (rewritten 2026-12-18, f7a50a934) and `plan.md` › Order.
- [x] (owner, 2026-12-17, sixth; local session) "disable this risky command lock" (the owner's own setting: auto mode's check is changed only through /permissions allow rules or /config; Claude may not change its own safety settings)

- [x] (owner, 2026-12-17, ninth; local session) "reveert my changes to revert" (example-data and backups restored from git), then "put hte backup in teh archive as it needs" (piano-data: backups/database/* moved to archive/backups/database/) Answered 2026-12-18: auto mode's check is the owner's own setting, changed only by the owner through /permissions or /config; Claude may not change it.
- [x] (owner, 2026-12-17; cloud session 01BrtnH1) "PROGRESSION_STYLES, STYLE_FAMILIES but what if i add new progression styles or new shelf groups?" then "continue" (answering: add the group kind after the figures?) After the figures: a `group` kind (id, of, name en/ru, order, shelf) for progression styles, style families, exercise shelves and groups, and figure groups; adding one is a row, not code. Queued 2026-12-18 as [consolidation-T5b], the `group` kind (owner: "postponed", not ruled out; back in the consolidation, P1).
- [x] (owner, 2026-12-17, ~18:48; cloud session zfn4BTmw, carried 2026-12-17) two PDFs of "Дремлют в поле пастухи" (a piano solo, and voices S.A. with piano): "makes me this as proper format but in the app i want to import them as one song with two version". The versions feature is built (1be012bf7); the two scores were never committed: transcribe both, add the song with its two versions. Parked 2026-12-17: the two PDFs were uploads to the cloud session only and are not on this computer; waits for the owner to send them again. Settled 2026-12-18 (grilling): the owner imported it through the app; it stays in the owner's private library, not a built-in song.
- [x] (owner, 2026-12-16, eighteenth to twenty-second; cloud session MabVU7, carried 2026-12-17 from piano-data/archive/claude-loop-2026-12-17) "now i want you to extract all the strings from the code…" (checked 2026-12-17: done; `i18next/no-literal-string` and the text-prop rules in eslint.config.js forbid literal words on screen, lint passes; only the dev-only Explore samples and the author-facing source-parser messages are English); lessons and courses "like the babel mo and po files" (A6 in [consolidation-left]); "i want a full dorico song with all its features and also including the separate chour voices…" (checked 2026-12-17: the features are built on main — Players panel, condensing, a part beside the score, custom layouts — and a built-in piece record holds `players`, `groups` and `layouts` (piece-schema.ts), but no built-in piece uses them yet. Path: import an SATB score (all 115 mixed-choir songs are done in MuseScore with a part per voice and words), give it players and a two-staff condensed and a four-staff layout, and publish it as a `piece` row (`pieceRecordBody`), backed up first). Each to be checked against the code and reopened or ticked. Settled 2026-12-18: the strings are done (lint forbids literal words); the lessons and courses format is [consolidation-T29], [consolidation-T30]; the full Dorico song is [consolidation-T1] (Silent Night's choir version).
- [x] (owner, 2026-12-12; cloud session zfn4BTmw, carried 2026-12-17) "give also the o noapte sfanta": only the alto file was sent; the full SATB "O, noapte preasfințită" is still to give. Checked 2026-12-17: both are in piano-data, `choir/musescore/Cântări corul mixt/Colinde/`: "O, noapte preasfințită (SATB).mscz/.mxl" (full, four voices) and "O noapte sfanta, binecuvantata - alt.mscz" (alto only, with its PDF); which one the owner meant is still unanswered.

- [x] (owner, 2026-12-17, twelfth; local session) on which branches remain: "main + develop" (cleanup_branch, fully merged into main, deleted on GitHub and locally) Settled 2026-12-18 (grilling): two separate songs; "O, noapte preasfințită (SATB)" is Silent Night and becomes its choir version ([consolidation-T1]); the alto "O noapte sfântă" waits with the other choir songs.
- [x] (owner, 2026-12-17, thirteenth; local session) "stop ofr now and give all the list of tasks" Done 2026-12-18: the list is `.claude/loop/consolidation/tasks.md`.
- [x] [consolidation] The revised consolidation plan and its task list, 2026-12-18: `.claude/loop/consolidation/INDEX.md` (start there; `tasks.md` waits for the owner's approval before anything is built). It replaces the `[consolidation-left]` measure below. Replaced 2026-12-18 by the queue of [consolidation-T…] items from `.claude/loop/consolidation/tasks.md`.
- [x] [consolidation-left] What the consolidation plan (piano-data/archive/specs/consolidation.md, archived by the restructure) still leaves, measured 2026-12-17 (cloud session 01BrtnH1), about 45% done overall:
  - A8: the figures as a `figure` kind (done 2026-12-17, 72 rows); then the `group` kind (progression styles, style families, exercise shelves and groups, figure groups), so a new style or shelf is a row, not code.
  - A6: lessons and courses as Markdown sources with a catalog per language (gettext .po style, the owner's 2026-12-16 twenty-first ask), Markdoc prose in text fields and `document` (B2).
  - C (kit): C3 `Sheet`, `confirm()` and `Menu` (measured, not built); then `Button` and `Field`; then the rest.
  - A1: progressions and chord sheets into `PieceMusic`; the compact notation only for input; then `score-view`, `player`, `edit-score`, `playback` (B2, B3).
  - A2: one model each for built-in and own, `own-lessons` folded in; then the item and edit routes (B1).
  - A3, A5: `Collection` and `ItemRef`; then `collection`, `manage-items`, `share`.
  - D leftovers that change what is seen (through the canvas): the four radii, three elevation levels, the off-scale sizes, the `leading-[…]` values, the hairline colour, breakpoints and icon sizes, local z values, the lint rule.
  - The archived spec's Order step 3 still names the recording, band styles and order lists as left; all three are done (done.md).
  - The restructure (cleanup_branch) waits for this session to finish before it merges into main and makes `develop`; this session's branch claude/brave-brahmagupta-3wiu54 is fully in main and may be deleted. Replaced 2026-12-18 by the queue of [consolidation-T…] items from `.claude/loop/consolidation/tasks.md`.

- [x] [import] MIDI meter changes (2026-12-17): the MIDI import times every bar on the first meter's beat, so a change between simple and compound time (bog-est-lyubov: a 3/8 pickup into 3/4), a meter the app lacks (21/16 in sprosi-samaryanku; 7/2 in v-minutu-zhizni) or a 10/8 bar is left out. Build: each bar on its own beat, as `musicxml/read.ts` does (`quarterIn`), through `takeOf`'s quantising; a short first bar is a pickup Done 2026-12-17 (0e7fc47eb): 7 of 9 arrangement MIDI files whole; the two left have a 21/16 or 27/16 bar the app cannot write.
- [x] (owner, 2026-12-17; cloud session 01BrtnH1) "finish this and records what you still left into the loop plan and check that the restsructrue doesnt have anything left from our session" Done by the cloud session 2026-12-17: figures pushed, [consolidation-left] written, the restructure checked.
- [x] [import] PROBLEM (seen 2026-12-17, phone check of bog-est-lyubov.mid): a meter change starts a new section, and the MIDI import heads every section "Verse", so the score prints "Verse" again at the change (bar 2). The MusicXML import letters its sections A, B instead. Decide one rule for both: a section that only changes meter or key keeps the heading of the one before and shows none (as Dorico shows no rehearsal mark there), through `useHeadings` and the importers' headings.
- [x] (owner, 2026-12-17, second; local session) "now i need you to setup the claude the repo and the inscturctions/ keep in mind that you can read now the pinao data repo but not the archive folder. make sure you refacor the skills marked for refactor. alwyas load hte modern web guidance. these are for refactor adn also refactore them in context with the other skills, and those are autoupdated but ours not: [Pasted text #1] and also make proper skills, proper formating, proper skills. you can read the example data and the research folder that should be read for references, and other reference apps for images and other folders and so on. and you should cleanup hte loop rewrite refactor make proper skill for it so that our loop is a skills. you should check and keep in mind the performance and best pracitces and skills needed. make proper setups, indexes of needed things so that it can be easier to find. and we need a proper sturcture of the design canvas and more performant, proper structure for the actual design and the scripts that are buidling it, the app content, and other bottlenecks should be considered"; the list, sent again: choir-scores, code-review, design-consistency, edge-lines, interface-review, owner-way, redesigning-a-screen, research, seven-questions, shadcn, ui-craft, ux-writing (from `piano-data/archive/.claude/skills/`), then "are allowed to read only those from archive. and use proper skills also for setting up the claude"
- [x] (owner, 2026-12-17, third; local session) "and cleanup also all the local skils history like the loop or other owner way history and move to archive in the piano data, we need clean start" Checked done 2026-12-17: 70d4a7f73 (skills set up, loop as a skill, CLAUDE.md) and restructure-1..8.
- [x] (owner, 2026-12-17, fourth; local session) "and all the skills that cite me directly improve and refactor and so on, and by owner skills history i make such things like feedback log and other. check across all the skills"
- [x] (owner, 2026-12-17, fifth; local session) "now start the loop and commit properly", then "no, what i meant is to start the refactoring of the design and other thigns we talked about" Checked done 2026-12-17: 70d4a7f73 (no owner citations or feedback history in any skill).
- [x] (owner, 2026-12-17, seventh; local session) "but why are you fixing buggs", "why arent you reporting your progress in percent as you should", then "finish this adn stop before hte restructure 6" Checked done 2026-12-17: progress reported in percent; stopped before restructure-6, then it was done.
- [x] (owner, 2026-12-17, eighth; local session) "continu eand start hte loop" Checked done 2026-12-17: the loop running since.
- [x] [import] MIDI meter changes (2026-12-17): the MIDI import times every bar on the first meter's beat, so a change between simple and compound time (bog-est-lyubov: a 3/8 pickup into 3/4), a meter the app lacks (21/16 in sprosi-samaryanku; 7/2 in v-minutu-zhizni) or a 10/8 bar is left out. Build: each bar on its own beat, as `musicxml/read.ts` does (`quarterIn`), through `takeOf`'s quantising; a short first bar is a pickup

- [x] (owner, 2026-12-17, tenth; local session) "fix the problem, and then we need to cleanup the otehr four branches so that we have only these two main and this cleanup branch. and after you clean up all hte branches and merge them into this branch, you neeed to check the what the other session is doingn on the main adn its progress and when it finihsed to merge this branch into the main and after that make a new branch called develop from the newes main commit and and the work would continue from this branch" Done 2026-12-17: the four branches gone (WIP ported as 1be012bf7, old history bundled in piano-data/archive, ignored), main fast-forwarded to 07759502b, develop made from it.
- [x] (owner, 2026-12-17, eleventh; local session) on the two old-history branches (keen-gates, piano-trainer-cor): "Port the WIP, then delete" (bundle them into the archive, rebuild the unfinished song-versions change on cleanup_branch, delete all four extra branches) Done 2026-12-17: the four branches gone (WIP ported as 1be012bf7, old history bundled in piano-data/archive, ignored), main fast-forwarded to 07759502b, develop made from it.
- [x] [branches] Merge the other four branches into cleanup_branch, then delete them, leaving only main and cleanup_branch (owner, tenth ask) Done 2026-12-17: the four branches gone (WIP ported as 1be012bf7, old history bundled in piano-data/archive, ignored), main fast-forwarded to 07759502b, develop made from it.
- [x] [branches] Watch the main session until its work is finished, then merge cleanup_branch into main (owner, tenth ask) Done 2026-12-17: the four branches gone (WIP ported as 1be012bf7, old history bundled in piano-data/archive, ignored), main fast-forwarded to 07759502b, develop made from it.
- [x] [branches] Make `develop` from the newest main commit; work continues there (owner, tenth ask) Done 2026-12-17: the four branches gone (WIP ported as 1be012bf7, old history bundled in piano-data/archive, ignored), main fast-forwarded to 07759502b, develop made from it.
- [x] (owner, 2026-12-17; cloud session 01BrtnH1) "Figures to the database" (answering: move the pattern figures (422 lines) to a figure kind next?) `src/entities/pattern/model/figures.ts` becomes rows of a `figure` kind, read from the snapshot; the file goes.
- [x] (owner, 2026-12-17; cloud session 01BrtnH1) "cotninue and finish fast" (answering: replace the four order lists with an order field next?) The four order lists (collection, pattern, exercise, progression) become an `order` field on the rows; the default pattern ids and the default style move to the rows too; A8 done.
- [x] [import] PROBLEM (ties across voices fixed in the export, 2026-12-17; 4 of 5 still change, plus both choir MIDI files): MIDI imports lose on their MusicXML export: all 5 MIDI files in `hymns/arrangements` come back with changed notes (`npm run corpus -- ../piano-data/example-data/scores/hymns/arrangements`), and 3 leave out meter changes and up to 34 tempo changes (`leaves out {"meters":3,"tempos":15}`). Found 2026-12-17. Done 2026-12-17: ties across voices (a9ce2e1e1, 2259f7975), tempo changes on staves (901a400b0); no MIDI file changes on export; meter changes queued apart.
- [x] (owner, 2026-12-17; cloud session 01BrtnH1, merged in from `main`) "continue with the a8 content to the database" Done on `main` (A8 finished there; merged 2026-12-17).
- [x] [content] A8 leftovers: the recording to Storage, the order field, default pattern ids. Band styles are done on `main` (b46d17b87); the cloud session on `main` is doing the rest, so this branch leaves them to it and merges `main` in. Done on `main` by the cloud session (order field and defaults, the recording to Storage; merged 2026-12-17).
- [x] (owner, 2026-12-17; cloud session 01BrtnH1) "cotninue and finish fast": the order field, default pattern ids and default style on the rows; A8 done (on `main`, merged 2026-12-17).
- [x] [restructure-5] Smaller boards: shared style classes instead of inline styles (`piano-data/specs/restructure.md`, Will build 5)
- [x] [restructure-6] Incremental build and checks by input hash (`piano-data/specs/restructure.md`, Will build 6). Plan (read 2026-12-17): the build is 1 s; the time is in the checks. (1) `checks/regress.py` reads the committed boards with one `git cat-file --batch` instead of 148 `git show`; (2) `checks/dead_replaces.py` (a full instrumented copy and rebuild) runs only when a `.py` changed since its last pass, keyed by a hash of the sources in a git-ignored stamp; (3) `rebuild.sh` skips everything when the hash of every input (`.py`, `data/*.json`, `tokens.json`, `player/base/`) matches the last good run. Measure `rebuild.sh` before and after. Start after the 4c agent reports (it runs these checks)
- [x] [restructure-2b] Split the canvas kit by role: `kit/base.py` and `kit/core.py` into tokens, icons, frames and parts (`piano-data/specs/restructure.md`, left for part 2)
- [x] [restructure-4c] Canvas tidy after 4b: move the parts the moved boards still use (`SC_SHEETS`, `IV_SET`, `TILES`, `CF_NOTES`, `CIRCLE`, `CP_KEYS`…) out of `practice_pages.py` into their boards' modules, delete the dead `MODEBAR_L`; then fold the editor's 12 patches by letting the editor's body and script take the draft editor's additions (`piano-data/specs/restructure.md`, What stays patched)
- [x] [canvas] (handed to the restructure-4b agent) PROBLEM: on Pattern and Exercise the back button's tooltip says "Back to Practice" while it goes to Accompaniment or Finger technique (`TOP(tip=…)`). Found 2026-12-17.
- [x] [restructure-4b] Drop the nine wasted first writes (Scales, Intervals, Progression, Exercise, Metronome, Tuner, ChordFinder, CircleOfFifths in `practice_pages.py`; Settings in `places.py`) and their page bodies, then fold the 35 version patches they leave (`piano-data/specs/restructure.md`, part 4's next step)
- [x] [restructure-7b] `npm run content -- pull` also writes the canvas's `piano-data/design/canvas/data/*.json` (accompaniment, exercises, progressions) from the snapshot, in place of today's frozen copies (`piano-data/specs/restructure.md`, part 7's open end)
- [x] [setup] PROBLEM: `.claude/hooks/agent-report.mjs` writes its record into the agent's working folder (an untracked `piano-data/.claude/loop/agents/`), not piano-trainer's `.claude/loop/agents/`. Found 2026-12-17.
- [x] [restructure-4] Fold the 590 output patches into the kit (`piano-data/specs/restructure.md`, Will build 4)
- [x] [import] PROBLEM: `npm run corpus -- piano-data/example-data/scores/hymns/choir/isus-iubit` throws `RangeError: No value writes 40320–40362 in 4/4` (shared/lib/notation/notate.ts:357) for isus-iubit-cand-vei-veni-piano (.mscz and .mxl); an import must never throw or drop notes. Found 2026-12-17.
- [x] [restructure-7] One content script server (the content itself is out of the bundle on `main`: A8) (`piano-data/specs/restructure.md`, Will build 7)
- [x] [restructure-8] Locales loaded per route (`piano-data/specs/restructure.md`, Will build 8)
- [x] [restructure-3] No build input from build output (calm_kit.py reads Main/Laptop.dc.html) (`piano-data/specs/restructure.md`, Will build 3)
- [x] [restructure-2] The canvas as a Python package with imports, not exec (`piano-data/specs/restructure.md`, Will build 2)
- [x] [restructure-1] Tokens in one place: tokens.json feeding src/styles and the canvas kit (`piano-data/specs/restructure.md`, Will build 1)
- [x] [setup] Finish the Claude setup: `CLAUDE.md`, settings, `.claude/SKILLS.md`, the design-review, piano-ui, ux-writing and canvas-design skills checked and committed.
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
- [x] [consolidation-T6b] No separate "Made by you" screen: personal courses on the Courses shelves, personal lessons beside the levels; canvas board first, then port; /your-lessons, YoursPage, YOURS_* go. Done 2026-12-18 (080225983, canvas v1162).
- [x] [consolidation-T6] One model for built-in and own, told apart by where it is saved — done 2026-12-18: repositories per kind, per-kind ids, one Collection with collection repositories, two reviews fixed, migrations applied, main at ed6ff56a4 (Vercel production build waits on its daily limit)
- [x] [consolidation-T7] Progressions become songs — done 2026-12-18: the band takes a chart (c041adeb6), one numeral notation with Romashki checked chord for chord (c750f3448; its migration ships with the next main push), a progression plays as a song (9ad748fd5); chord sheets moved to T8b after T8's bar marks
- [x] [consolidation-T13] Chords named in the song's key, spelled by the key (done c7a01cb39 and the leading-tone dim7; Key.mode moved to [after-step8]) (`.claude/loop/consolidation/tasks.md` T13)
- [x] [consolidation-T17] The missing Roman numerals (`.claude/loop/consolidation/tasks.md` T17)
- [x] [consolidation-T14] All the readings (`.claude/loop/consolidation/tasks.md` T14) (dyads, tritone shell, C9sus4 done; rootless 13ths and level-aware ranking left)
- [x] [consolidation-T15] "Name chords" as a windowed analysis (`.claude/loop/consolidation/tasks.md` T15)
- [x] [t8-step7] Instrument changes within a player; divisi (agent running)
- [x] [t8-step8] Flows as movements (`.claude/loop/consolidation/t8-plan.md` › Step 8)
- [x] [consolidation-T16] MIDI import: key over time (chord symbols done, 650663c95) (`.claude/loop/consolidation/tasks.md` T16)
- [x] [t8-step9] Versions that share their music (`.claude/loop/consolidation/t8-step9.md`)
- [x] [consolidation-T28] Follow the system's text size (`.claude/loop/consolidation/tasks.md` T28)
- [x] [consolidation-T23] Piece facts (`.claude/loop/consolidation/tasks.md` T23)
- [x] [chord-level] Level-aware chord naming (T14 G17): a learner level or naming profile in Settings (Piano Companion's profiles), then alternatives ranked by it
- [x] [consolidation-T11] Fix every import (`.claude/loop/consolidation/tasks.md` T11)
- [x] [senza-misura-mid] A hidden time signature that starts mid-song (MeterChange.hidden), and MEI for it
- [x] [consolidation-T10] Recording sync by bar (`.claude/loop/consolidation/tasks.md` T10)
- [x] [consolidation-T9] One way to save a move (`.claude/loop/consolidation/tasks.md` T9) (merged 26d150301, 2026-12-20)
- [x] [parity-18] Scope note and span overrides to one layout (78), after T8 step 6 (`.claude/loop/consolidation/score-parity.md`) (merged 26d150301, 2026-12-20)
- [x] [consolidation-T8b] Chord sheets become songs, on T8's bar marks (`.claude/loop/consolidation/t7-plan.md` step 3) (merged 2026-12-20; cloud chord_sheets row read into songs on sync)
- [x] [rename-folders] Folder → Playlist in the library's code model (entities/library, pt-library v11 step, routes /songs/folders, table shared_folders, search kind), ~120 files; with T12 (merged 2026-12-20; library 12, settings 86, views 4; migration 060000 live; open: ids folder-N → playlist-N, playlist icon)
- [x] [consolidation-T34] Songs filter by key (573a71f38) and borrowed chords in the Next chord sheet (0cc4d9479), 2026-12-20
- [x] [consolidation-T26] Pattern Texture and Feel filters (fcecc6c98); answers kept (65b95cc4c); Practise mistakes and the run drawn on a staff (7421e796e), 2026-12-20
- [x] [consolidation-T25] Sounds: electric piano, organs, brushes (29755c6db); migrations applied; a score's Organ player plays the church organ (2b4880a76), 2026-12-20
- [x] [harmony] Theory computed by rule: harmony module, chord-moves.json, voicings.json, ~27 hand-typed tables removed (4532fa455…c2bc506f7), 2026-12-20
- [x] [consolidation-T31] Worksheets: mark as answer, Answers Shown/Hidden, Student copy, a PDF per custom layout (c64dc5d2b); migration 20261220150000 applied, 2026-12-24
- [x] [consolidation-T27] The hands at the keys: MakeHuman CC0 hands, left-hand fingering by anatomy, too-wide line (1872e7914); credits migration waits for main, 2026-12-24
- [x] [consolidation-T18] Engraver speed: no redraws while playing (ea49067a0), system cache, worker; checked in Chrome: a tap on a note while playing jumps there within 30 ms on phone and laptop, typing or undoing a note redraws one system, 2026-12-24
- [x] [consolidation-T12] One implementation each: command registry, panels out of the page, one-way entity links, one Collection, one favourites; settings searchable by setting on phone and laptop, 2026-12-24
- [x] [consolidation-T33] Rhythm by taps: a Player mode judging timing only, tuner-style needle, tap pad, results with rush/drag (d002bce59); spec practice-rhythm.md, 2026-12-24
- [x] [consolidation-T24] The content from other apps: scales, chord types, progressions, tempo words, glossary, gospel and Barry Harris voicings (voicings.json, sources cited), C7omit3, eight accompaniment styles (20261224100000 applied), 2026-12-24
- [x] [consolidation-T8] The song in the Dorico format: steps 1-9 (t8-plan.md); movements' leftovers stay queued as t8-step8-leftovers, instruments' as t8-step7-leftovers, 2026-12-24
- [x] [t8-step9-leftovers] Compare marks the changed bars; New version copies the open version, 2026-12-24
- [x] [consolidation-T22] Lesson blocks where you play and the app checks (questions, microphone, counted sections) and Listen first (`listen` on chords, notes, interval, scale and progression examples; switch in the lesson editor; schema 20261224110000 applied), 2026-12-24
- [x] [consolidation-T35] Chords from the microphone: Chord Finder > Listen, 97.2% of 2,160 test chords (spec practice-listening.md), 2026-12-24
- [x] [consolidation-T21] The editor's review pass 4: a song written from scratch and an existing one edited, phone and laptop; fixed: a tap beside a chosen note tied the two, Properties column overflow, phone menu icons and names, New song without minor keys or C, 2026-12-24
- [x] [consolidation-T19] Magnetic Layout: dynamics on one line per system; imported scores no longer collide (Chopin 150 to 52, the rest in the file itself); no pass or switches of our own needed (t19-plan.md), 2026-12-24
- [x] [consolidation-T29] The lesson editor on free Tiptap: glossary words explained in lessons, bold/italic/links, subheadings, bullets, tables, a ribbon on a laptop, Insert first on a phone. Left out: a separate Properties panel (fields stay on the block) and nested lists (no lesson has one), 2026-12-24
- [x] [consolidation-T20] Engraver features from Dorico: labels after an instrument change, staff sizes, extra space above a staff, chords over chords (D/C7). Dropped: a bar's own width (Verovio ignores it, checked 2026-12-24); which voice stands left stays a move by hand, as in MuseScore, 2026-12-24
- [x] [t10-leftovers] Audio recordings: add, rename, delete, choose, sync by tapping bars or dragging markers on the waveform, in the player and the editor; kept on the device, 2026-12-24. Tempo marks and rubato inside a pass went to [t10-rubato]
- [x] [t10-rubato] A recording follows the score's real clock beat by beat: tempo marks, rubato, the pause after a final barline (was up to 0.39 s off at molto rubato; now under 1 ms over the whole catalog), 2026-12-24
- [x] [t8-step8-leftovers, part] Each movement has its own annotations, comments, live tempo, audio recordings, scores and last bar played (they were shared by position), 2026-12-24
- [x] [t8-step8-leftovers, part] Movement titles on the sheet and in the PDF, song subtitle in the PDF, Edit and Practice keep the movement, 2026-12-24
- [x] [t8-step8-leftovers, part] Several files, a .zip or a MusicXML opus import as movements; the app's own .zip comes back whole, 2026-12-24
- [x] [t8-step8-leftovers, part] The player's sheet goes on into the later movements, 2026-12-24
- [x] [t8-step8-leftovers] Closed 2026-12-24. Decided: a lesson example stays one movement (it is a short excerpt); the editor shows one movement at a time, chosen in Players > Movements, while the player's page view and the PDF show them all
- [x] [t8-step7-leftovers, part] A MusicXML instrument change in the middle of a bar is read at its note, 2026-12-24
- [x] [clair-de-lune-export] Rounded tuplets no longer lengthen a bar, and a voice crossing onto the other staff keeps a voice of its own; all 8 pieces and 342 hymns survive import and export, 2026-12-24
- [x] [t8-step7-leftovers] Closed 2026-12-24: instruments in different keys share the player's staff and one MusicXML part, the key signature changing with the instrument; the player, print, version history and later movements now follow the layout (transposition was dropped there). Verovio's two limits stay: divisi hides other empty staves, and the first instrument label repeats at later systems
- [x] [movements-play-on] Listen goes on into the next movement after two seconds and stops after the last, 2026-12-24
- [x] [movements-transposed] Later movements' pages follow the player's key and are not rebuilt while playing, 2026-12-24
- [x] [clair-tempos] Imported playback tempos are hidden, tempo words shown, Clair de lune in D flat major, 2026-12-24
- [x] [import-part-names] Imported scores get sections only at the file's own rehearsal marks; no heading over a lone verse, 2026-12-24
- [x] [last-barline] The barline at the end of a line is no longer cut off at the page's edge, 2026-12-24
- [x] [words-over-hairpin] Words under a hairpin move down with it when the dynamics are lined up, 2026-12-24
- [x] [line-bleed] Marks and words just outside a line's box are drawn whole in the player, 2026-12-24
- [x] [screen-tour] 55 screens walked on laptop (en) and phone (ru): glossary letters are full-size targets, the app name is no longer cut in the sidebar, 2026-12-24
- [x] [fresh-look] 485 detail pages walked on phone (ru) and laptop (en): Russian key and scale names in syllables, crowded chord symbols stay on the sheet, long titles wrap, 2026-12-24
- [x] [words-past-the-line] Words near the end of a line are measured in their own font and pulled back to its last barline; words moved by hand stay, 2026-12-24
- [x] [fresh-look-2] 138 menus, sheets and dialogs opened at both sizes: the song level hint shows its text, Russian metronome says уд/мин, shortcuts print the key’s character, scale titles in syllables, 2026-12-24
- [x] [fresh-look-3] Score editor walked button by button at both sizes (196 laptop states, about 89 on the phone): tool names show again beside their signs, no empty cell among recent tools, grid values on one line, 2026-12-24
- [x] [fresh-look-4] Lesson editor walked with all 18 kinds of block, both sizes: progressions stay in a row while editing, block tools sit above the block, unwritten blocks and sections stay out of the reading view and the section count, the last button names where it goes, 2026-12-24
- [x] [fresh-look-5] A learner's own course, playlists and recordings walked at both sizes: a course wears its own colour, an empty playlist fills from a sheet, a new playlist opens when made, the + menu clears the message over it, recording waits for a MIDI keyboard, 2026-12-24
- [x] [fresh-look-6] Editor marks that could not be clicked: no fault. Every mark (59 laptop, 194 phone) scrolls clear of the panels; the time-outs were the walking script's. Opening the editor takes about 2 s to the first notes when warm (median of 7, loaded Mac); removing the router's 500 ms pending minimum did not help and was reverted, 2026-12-24
- [x] [fresh-look-7] Practice used as a learner: ten trainers and six tools opened and started at the phone size, tools at the laptop size too; by-ear drills keep the keys dark until answered, Russian answers read as sentences, 2026-12-24
- [x] [fresh-look-8] Profile and Settings changed as a learner: Note names reach lit keys and note lists; Profile chart and tiles, selection toolbar fixed on the phone in Russian, 2026-12-25
- [x] [fresh-look-9] Search and the Player used as a learner, both sizes: Search finds intervals, settings, numerals in order, one-letter typos, and chords and scales on the typed root; Grid, Lyrics and Diagrams keep a margin in the Player; Wait and Rhythm read cleanly on the phone in Russian (aec540846, f3b7713e0 and the commit after them; 2026-12-25)
- [x] [fresh-look-10] Learn and Songs used as a learner, both sizes: a lesson and a four-lesson course read through, songs searched, sorted and filed. Fixed: broken lines in steps, wrong glossary links, Again before a try, composer column, cut Russian headings, greyed playlists, doubled count, 2026-12-25
- [x] [words-past-the-line] Long words at the end of a line run past its last barline (Clair de lune bar 19 on a phone); end them at the line's end, measured in the real font (992ef6cac)
- [x] [fresh-look-11] The score editor used fresh, both sizes: Enter ends typing, Shift+F shows fingerings, Russian key buttons named in syllables (60818565b), 2026-12-25
- [x] [pdf-like-the-page] Exported pages print chord symbols, fingerings, headings and the app's fonts; long titles fit; bar rests centred, 2026-12-25
- [x] [pdf-dynamics] A PDF puts dynamics above the staff in every system once one system has lyrics, and prints a two-voice dynamic twice (cum-va-fi bar 1); the screen puts them between the staves, once, 2026-12-25
- [x] [fresh-look-12] The Player used fresh on the laptop, its panels and menus opened: the page stands in the middle of the desk, Expression and Lighter playback in plain words, hidden rests no longer printed on exported pages, 2026-12-25
- [x] [export-kinds] Every kind of export looked at in Russian and English (PDF, 2-up, booklet, parts, PNG): lyrics no longer touch, the title has room above the credits, a part no longer replaces another in the .zip, Russian file names open, 2026-12-25
- [x] [fresh-look-13] Practice tools and all ten trainers used at both sizes and languages: an empty page after a failed script now reloads itself, titles break between words, trainer staff and answers stand in the middle, Russian buttons fit, verdicts say only what was asked, 2026-12-25
- [x] [fresh-look-14] Learn, courses, lessons, exams and checks used at both sizes: chords and voicings fit a phone, symbols clear the notes, maj7 spelled one way in 24 lessons, a finished course opens at its songs, the next question starts in silence, 2026-12-25
- [x] [fresh-look-15] Profile, Settings, Search and Glossary used at both sizes, languages and themes: a MIDI keyboard turns on from Settings, lessons finished in Learn count towards their badge, one app icon, backup, reset and restore tried by use, Settings opens without a ring on Close, Russian dates and percentages read right, 2026-12-25
- [x] [step-strip] The lesson step's strip on Practice pages: says what it is and how to go back, no alert blue (owner, 2026-12-25)
- [x] [check-buttons] The check's and drills' answer buttons: one clear main action, the others quiet (owner, 2026-12-25)
- [x] [sideways-sweep] Every kind of page on a phone turned on its side: nothing covered by floating buttons, no needless scroll (2026-12-25: 30 kinds of pages seen at 844x390; nothing further to fix)
- [x] [drag-handles] The round drag handles on the score (slur, tie, hairpin, stem, beam, text) replaced with one better family, after Dorico and MuseScore
- [x] [video-metronome] The metronome button shows which state it is in (three clicks, one icon today)
- [x] [video2-toast] The large message at the bottom (the beam one) small and near its place
- [x] [video-sign-in] Sign in as other apps do it, not a page inside the app's shell
- [x] [video-midi] MIDI keyboard: the picker's hover and order, None that can be changed back, and settings a learner understands (background, controllers, softest note, app's sound, timing, commands)
- [x] [video-settings] Settings on the laptop: no phone-only pages (Selection toolbar, Swipe actions), clearer Computer keyboard, shortcuts, Notes and Appearance
- [x] [video-editor-bottom] The editor's Keyboard and Properties row and the properties themselves, refactored after Dorico and others (2026-12-26)
- [x] (owner, 2026-12-26; local session) "i dont like that it is a solid bar under the floating buttons which is wrong , refactor, and the keys popover is still bad" (Read as: no opaque band behind the floating buttons over the keyboard; the music runs on behind them. And redraw the Key popover again, not only regroup it.)
- [x] (owner, 2026-12-26; local session) "and this popover is also not right" (With a picture of the Key popover on an exercise's page. Read as: redraw the key picker: it names both modes beside a Major/Minor switch, mixes sharps and flats in the rows, and its small signatures spill over their staves.)
- [x] (owner, 2026-12-26; local session) "this bar over the keyboard doesnt look right, fix it" (With a picture of the Hanon run in Wait mode: the progress line runs behind Setup, Stop and 60 BPM. Read as: the line and the buttons over the keyboard must never overlap, in any run, mode or window height.)
- [x] After the merge to main, once the deployment is live: publish the 34 slurs from grace notes (8 graded pieces; `grace` in a slur). First the content schemas with the new fields (`grace`, and `barNumberFrame` in a layout), then the pieces. Not before: the app on main refuses a slur with `grace`. (Done 2026-12-26.)
- [x] At the merge to main: apply migration 20261220160000_content_credits_makehuman_hands (backup in piano-data 2026-12-20-credits-hands). (Done 2026-12-26.)
- [x] (owner, 2026-12-26; local session) "where do i find this group" (Done 2026-12-26.)
- [x] After the merge to main: mark the first ear examples `listen` through the lesson sources (and only then use bold, italic, links, subheadings, bullets and tables in published lessons) (Intervals: the two thirds; Major and minor chords; interval-quality). Not before: the live app's strict lesson schema refuses the field. (Done 2026-12-26.)
- [x] (owner, 2026-12-26; local session) "and also fix these bugs" (With two iPhone pictures. 1: a chord's page with the 3D keyboard open, F#m7: the keyboard covers the staff and the list, content shows above and below it. 2: Songs, Playlists: the small song pages in each playlist's cover are too tall, overlap and hang out of the cover.) (Done 2026-12-26: live at b0b77c1bb.)
- [x] (owner, 2026-12-26; local session) "merge and and add all the choir songs to a private groupp and add me there as only member" (Read as: yes to merging develop into main, which updates the live site, with the steps planned for after it; then a private group holding all the choir's songs, the owner its only member.) (Done 2026-12-26: live at b0b77c1bb.)
- [x] [dead-code] Removed what nothing used (2026-12-26): hasChanges, NO_CHANGES, movesOfMusic, setTrackLink, REST_PLACE, PAGE_TEXT, PageSection, withoutSyncPoint. use-chart-playback.ts stays until the owner says.
- [x] (owner, 2026-12-27; local session) "i dont like the collapsible looks on the editor, dont we use the correct components? and also i dont like that on phone we dont have an option to also see the score as real score and not this hardcoded one line, look how other apps do and also check the example files from the downloads and example websites and from out piano data referenced apps and websites how they do this" (Done 2026-12-27: fold-outs 6ee6e94c7/ffe6e6f9b/f1f2c4f1b, phone Page view 6ee6e94c7, example files 0a9d295fe/78d627503/5c2422172/ebf312e0b. On develop; live with the next release.)
- [x] [open-closed] Merge an open score to a closed score on two staves (SATB on treble and bass) and open it again, as a view or layout and as an edit
