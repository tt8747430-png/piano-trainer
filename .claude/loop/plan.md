# The loop's plan

The loop's state, read from this file and never from a summary. How it runs (asks first, one item a step, commit,
never stop) is the `work-loop` skill; finished items move to `done.md`. The history before 2026-12-17 is in
`piano-data/archive/claude-loop-2026-12-17/`, kept for the record and never read as instructions.

## Now

- Loop: running
- Session: cb71ef1c-a431-4a3f-a34e-ea8b275553ae
- Area: `app`
- Item: [reviews-only]
- Reached: practice tools and editor comments seen on laptop and phone, nothing to fix; two reviewers running. Next: the New player sheet, then the editor reviewer's report and report round 47
- Checklist: Review round 47
- Steps: Fix what the editor review left open (0%); Try recordings and exercises at random (100%); Click every place on the score (100%); Fix what round 47 finds (80%); Look at the fixes in the browser (90%)

## The owner's asks, verbatim (open)

- [x] [speed-10x] (done d7fae87dd: drags and panel edges 702-1706 ms frozen to 0, editor second visit 1800 to 478 ms, first visits 1.0-1.4x; table told in chat) 2027-01-02, while the two review agents were at work: "i need you to imprcod the app performance and the player and editor percormance and speed by 10x". Then, minutes later: "if possible up to 20x faster". Then: "and all the dragging and other interactions should be without lagging and up to 10-20x faster and efficient" (dragging notes, panels, rows, chart chords, scrolling, menus: late frames measured before and after). My reading: performance goes before the reviews; 10x is the goal to measure against for opening scores, editor keys, playback and app start, each reported honestly with its real factor.
- [x] [speed-again] (done d7fae87dd: libraries looked at, none switched; real factors told in chat) 2027-01-02, after the first real-speed numbers (note drag 738 to 61-74 ms frozen, panel edge 1384 to 0): "try to improve it now for another 10x all these and not only but as fast as possible also check other libraries and other best practices". My reading: go on with [speed-10x] over the whole app, and research libraries and current practice (rendering, React, engraving, lists, loading); a library is changed only where a measurement shows the gain.
- [x] [grab-true] 2027-01-02, during the React Compiler trial: "and also improve that the dragging elements correctly are dragged and like the more click correctly drags from the these squares from the slows and not from the place beside it and check this also for all dragable components". My reading ("slows" = slurs, "more click" = mouse click): pressing a square handle of a slur picks up that handle, exactly where it was pressed, and it stays under the pointer; the same for every draggable thing in the app. DONE 919428f93: slur squares, hairpin and stem ends, arc, accidental, line end, system and loop handles, chord symbols and notes are caught by a mouse only where drawn (fingers keep 44 px); checked with a real mouse: slurs, a chord, chart chords, toolbar rows stay under the pointer. Not tried: Arrange lists in Songs/Practice, course parts, players list, layout tabs, palette signs, lasso.
- [ ] [speed-up-work] 2027-01-02, during review round 32: "speed up" (my reading: work faster; bigger steps, one look per round)
- [ ] [reviews-only] 2027-01-01, while "Each hand, then both" was being tried: "finish and from now on run only code reviews and if needed you can do whatever refactor you want ignoring the cost"
      And right after: "no leftovers or legacy code"
      Then: "or backwards compatibility". Conflict named to the owner: CLAUDE.md keeps carry-forward steps for saved data; they stay unless the owner says otherwise.
      Asked: may ScoreBar.tsx, EditorHeader.tsx and use-chart-playback.ts (unused, deletion refused earlier) be deleted? Wait for a yes for those three only.
      Asked 2027-01-01: may the three server functions (request-account-deletion, admin, purge-account) be put live? On develop, tried against a pretend server only. Until then Delete account fails in a browser on the live site (its preflight answers 405).
      To ask with the pass's report: the database still has an empty table `profiles` (also named in `push_documents`) and an empty file store `takes`; the app reads neither. Dropping them is permanent, so wait for a yes. The file store `content` holds 1 file, origin not checked: leave.
      Findings of the 2027-01-01 reviews (check each in the code, failing test first for a bug, one commit each; tick when done):
  - [x] P1 SightReadingPage.tsx:41: shownHand turns both hands into the right hand in Wait; pass the view itself (keep shownHand for walk, chromatic, progression)
  - [x] P2 mode-feedback.ts:126 passReport ignores My part (`mine`); count by practisedBy; a part's run is not saved as best.both
  - [x] P3 practice-machine.ts:338 Rhythm end keeps the old Wait pass's lastPassSlips/lastPassPauses; set null
  - [x] P4 use-next-song.ts:36 + remember.ts:52: Next song (cause stay) neither restores the song's view nor keeps it; restore when the pathname changed, tempo left out
  - [x] P5 practice-machine.ts:229 a loop where the hand only rests counts as a clean pass; count only when something was played; turns skip a hand without notes
  - [x] P6 use-practice.ts:558 Play and Hear this bar share one request counter; a sample still loading isn't ended
  - [x] P7 use-practice.ts:607 Hear this bar is silent when the staff is at 0 in Audio (songs.md:303 says it sounds)
  - [x] P8 run-music.ts:74 the run's record key holds display params (panel, layout, turns...); key from the params that change the music; carry-forward step
  - [x] P9 use-player.ts:205 turns used with My part or a one-hand song
  - [x] P10 loops.ts:27 a growing loop removes every remembered loop inside it; only the one it grew from, only in Wait
  - [x] P11 use-heard-first.ts:42 back() sounds the first notes before the tune
  - [x] P12 use-midi-commands.ts:13 commands still run while a pedal is being learned (route from the Player not confirmed)
  - [x] P13 use-practice.ts:90 repeats/passes only ever 1: a boolean `once`
  - [x] P14 use-pace-choices.ts:73, RunLayout.tsx:332: mode list written out; PRACTICE_MODES
  - [x] P15 playback/index.ts:15 judgeTaps, RhythmOnset exported only for a test
  - [x] U1 verovio/draw.ts:394 respaced widths cover the whole score, not the run: short systems after a page break with note spacing changed
  - [x] U2+U17 use-range-choice.ts:12 `last` outlives the selection; one useListChoice hook for range + slide (TakesPage, VoicingsPage, AddSongsSheet, LibrarySelect, ShelfList)
  - [x] U3 moved-paths.ts, its test, songs-routes.ts:72,150, parents.ts:162, views/index.ts:27: old folder addresses, delete (no backwards compatibility)
  - [x] U4 remember.ts:67 remembered(): staticData written twice at all 11 uses
  - [x] U5 align-catalog.ts only a test uses; tests to alignCatalogs
  - [x] U6 inline-markup.ts:49 plainInline; U7 LOW_PHONE; U8 theme.css voice colours; U9 learn.json edit.doc.takeaway; U10 PrintedScore Omit; U11 round-keys.ts:260 defaults; U12 player-routes.ts:84-117 same beforeLoad twice; U13 AccidentalKeys MICROTONE_GLYPHS copy
  - [x] U15 SharedPlaylistShape and SharedPlaylistPage skeleton twice; U16 shared playlist row twice
  - [x] U18 score-view: ScoreSheet, EngravedPages, SheetSystems, SheetAcross rebuild one measuring chain
  - [x] M1 edit-score bars.ts:869 lengthenBar (notes.ts:274): Insert into Bar has no limit, past longestBar musicToSave is null and nothing saves; fall back as makeRoom does; test on musicToSave
  - [x] M2 clip-edits.ts:74-98 pastedAcross + clip.ts:235: with an insert stop only the top staff clip is cut; cut the whole clip, below included, once (not scope Bar)
  - [x] M3 notes.ts:97-111 doublesJoined: drops the shorter note's lyrics, finger, courtesy and one articulation list
  - [x] M4 files practice-tracks.ts:33,:56, export-graphics.ts:238: an extra piano staff counts as an instrument; use plays / playersOf; likely also performance-midi.ts:69
  - [x] M5 piece flow-split.ts:50-72 endIn/spanIn: a cross-staff slur split by a movement keeps endsOn/endVoice though its end is looked up in the start staff
  - [x] M6 draft parsers only tests call: book/collection-schema.ts:44, course/personal/template.ts:41, exercise-schema.ts:141, pattern-schema.ts:31, with their drafted halves and the published parameter
  - [x] M7 no production caller: music text-styles.ts:348 wholeRun; piece selectors.ts:162 collectionPieces, flows.ts:175 readSavedMusic; lesson selectors.ts:120 bundledLessons; edit-score score-menu.ts:273 menuCommands (move into its test)
  - [x] M8 index exports nobody outside uses: music theory EXPRESSION_GROUP_IDS, ROMAN_NUMERALS, readInKey, BaroqueOrnament, BassFigure, ChordHolding, NoteLineSpan, TiedPitch; notation characterFlags, StaffSungLines; piece markedSections, soundOfInstrument; edit-score combosOf
  - [x] M9 same helper twice: chords-holding.ts:40 nextAbove = chord-diagram.ts:13 aboveKey; lines.ts:58 OCTAVES = OCTAVE_LINES; properties.ts:115 BEAMS = BEAM_MARKS; notes.ts:896 sameSpelling = mode-feedback.ts:47 sameName; keptText x3; last part of a path x3
  - [x] M10 isCurve written again: mark-edits.ts:349, pasted-lyrics.ts:25; spans.ts:20 retypes CURVE_FLAGS
  - [x] M11 JSON.stringify compare instead of sameValue: extra-staves.ts:39, editor.ts:2042-2065, staves.ts:189,195
        My reading: finish the feature in hand, start no new ones, then review the code area by area and refactor what the reviews find; cost is no limit. It replaces [more-features]. Not a release: main still needs its own ask.
        Round 2, findings of the first reviewer (player, sound, recordings), 2027-01-01. Done = ticked.
  - 2027-01-01, later: "continue" (twice), and "continue the loop: [reviews-only], sixteenth round; take the two reviewers' reports (the Player; lessons and syncing), fix what is real, report, lay the next checklist". Round 16 is done; round 17: chord player, Jam and live tempo; files in and out; then a browser look at what was never seen.
- [x] [improvement-q] 2027-01-02: "how much improvement have you made since the code review" (answered in chat with the counts)
- [x] [speed-report] (done: the table of 2027-01-02 told in chat) 2027-01-02: "i need real reports and improvements like speed and other improvements". My reading: measure live (73d57e905) against develop on the same machine (opening, downloads, score drawing, playing, editor keys, memory), fix the slowest, report before and after in numbers. Newer than [reviews-only]; said so in chat.
- [x] [learn30] (done: a2bd9e936, 589533c58, cf3efb104, 1ef9959e4, e60386010; 14 waits for the owner) lessons/courses/sharing review, to verify and fix: 1 a device lacking a song shrinks the shared playlist (playlist-share.ts:28); 2 own course title >80 lost, summary >200 cut (personal/sources.ts:169, CourseParts maxLength); 3 online-sheet.ts:194 second failed save drops another's change; 4 online-sheet.ts:93 save while link is made never sent; 5 LessonSettingsWindow.tsx:109 course row opens the editor for learners; 6 LessonPage.tsx:95 placeless built-in lesson shown with Edit; 7 editing-through-sources.ts:88 publishes/restores a list with a deleted lesson; 8 selectors.ts:145 course with a missing song can't be finished; 9 duplicate of a long name says full; 10 SharedPlaylistRow.tsx:23 + Playlists.tsx:120 count missing songs; 11 CourseEditor.tsx:201, JoinGroupPage.tsx:47 slow answer pulls you back; 12 continue-step.ts ignores own courses; 13 empty own lesson read at once (selectIsReadThrough); 14 writeSongs unused (kept: owner's "Can edit" question)
- [x] [draw30] (done: 7a4327700, 96031b9ab, 78da10c78, 2ec1d34a8, cf1412afe, 89c37254f) score drawing review (probes rev/draw30), to fix; V = packages/ui/src/music/score/verovio: 1 svg-dynamics-line.ts:115,126 + svg-glyphs.ts:84 textBox sizes all letters by the last run (words before a dynamic push it off its beat, cut the hairpin); 2 mei.ts:1093,1222 hairpin/slur ending in a multi-rest or % bar not drawn; 3 svg-words.ts:76 one bar's lyrics raised lowers the rest; 4 svg-glyphs.ts:36,54 widths of ppp fff sfz fp... missing; 5 svg-dynamics-line.ts:146 + svg-words-end.ts:12 dynamic words past the staff end, scale origin; 6 svg-dynamics-line.ts:224,126 two dynamics in the gap overprint; 7 svg-glyphs.ts:93 staffSpace reads the first staff only; 8 svg-words-end.ts:13, svg-words-clear.ts:15 Fine/D.C. can't be dragged right; 9 mei.ts:1159, svg-pedal-line.ts:81 depth sign left behind; 10 svg-dynamics-line.ts:223 hairpin through a nudged dynamic's words; 11 mei.ts:906,1257 ossia marks dropped; 12 mei.ts:861 feathered beam's lift; 13 svg-labels.ts:67 two-line name after an instrument change; 14 svg-suspensions.ts:59 gap over three systems; svg-fingers.ts:70,94 dead filters
- [x] [round30] (done: see learn30, draw30) 2027-01-02: reviewers on the score drawing (packages/ui/src/music/score, notation/mei.ts; rev/draw30) and lessons, courses, edit-text, share, groups (rev/learn30); mine: pages/piece, pages/chords, manage-voicings, primitives' use. Findings go here as they come in.
- [x] R2-1 recordings lost on reload when the tempo is a fraction (take/model/store.ts:144)
- [x] R2-2 a note hangs when one MIDI input sends a key twice (web-midi.ts:129)
- [x] R2-3 Chord player: a newly opened song takes the old transposition
- [x] R2-4 Between repeats does nothing in 5/8, 7/8, 3/16
- [x] R2-5 arranger: an Ending is cut off at once
- [x] R2-6 arranger plays 3 s past the end
- [x] R2-7 Chord player: the looped section does not follow edits or a new sheet
- [x] R2-8 Chord player: the selected chord goes stale the same way
- [x] R2-9 Chord player: loop passes count as plays
- [x] R2-10 sampler: a failed manifest is never asked again
- [x] R2-11 recording-player: a failed recording stays silent
- [x] R2-12 count-in between repeats ignores the metronome sound
- [x] R2-13 a muted note sounds in exported MIDI
- [x] R2-14 Chord finder: Played shows another name than the heading
- [x] R2-15 chords page: the lit chord runs ahead of the sound
- [x] R2-16 recording past the end: added bars lose their metre
- [x] R2-17 the pedal sticks when controllers are filtered
- [x] R2-18 swing: note ends are not swung
- [x] R2-19 to R2-22 doubles: swung, fetchManifest/refusal/DENIED, web-audio + metronome, sameChord
- [x] R2-23 suspicions: dynamic on one chord note, a second ?p= or ?link=, disconnect during a permission request, grace notes before the first note

Round 2, second reviewer (settings, admin, lessons, panels, sync). Full report: transcript, agent a19d4bd35cd68bb5f.

- [x] R2-S1 an edit made while a sync runs is lost (sync/runner.ts)
- [x] R2-S2 a mistyped chord in a lesson link breaks the published lesson
- [x] R2-S3 a chord sheet saved offline is overwritten by the other copy (online-sheet.ts)
- [x] R2-S4 admin text editor: text typed during Save is thrown away
- [x] R2-S5 changing a value back after a sync never reaches the account
- [x] R2-S6 translation rows vanish while typing; a refused translation is dropped
- [x] R2-S7 lesson block fields show a removed block's text
- [x] R2-S8 sharing a playlist cannot be stopped until you leave the page
- [x] R2-S9 a refused share update repeats for ever
- [x] R2-S10 Publish new version can wipe a public song's details
- [x] R2-S11 Time palette rewrites a pick-up shorter than a beat (check first)
- [x] R2-S12 offline, a published lesson reads as never published
- [x] R2-S13, S14 switches form: taken or empty key, errors behind the window, two groups chosen quickly
- [x] R2-S16 to S22 password refusals, failed account download, empty song title, admin overview, page shapes while loading, language twice, palette strip
- [x] R2-S23 to S25 doubles, leftovers, React
- Question for the owner (R2-S15): "Can edit" on a shared playlist does nothing, no screen lets members edit. Build it, or take the choice away? Nothing removed until answered.

Round 2, third reviewer (score files, 3D piano, scripts). Full report: transcript, agent a2a2d3151f275ea25.

- [x] R3-1 to R3-7, Songs and Archive: stale Explore results, archive then leave, Delete all by what was counted, one message for several restored, names sorted by language, dead branch, useLibraryView (ce0013c8f)
- [x] R3-8 New song and Record repeat make + move + open: one hook, after the files agent is done
- [x] R3-9 features/preferences mixes root files and folders (low)
- [x] R3-10 content removal: any failure reads as unpublished; a failed language download is remembered; auth onChange leaves a failed load unhandled
- [x] R4-1 song page: loops and sections counted in played bars, so a song with repeats opens the wrong bars; bar numbers everywhere; one draft for the page; dead branches
- [x] L1 a new lesson in a catalog course has no Publish in its editor; Admin Texts opens the blank body over its draft
- [x] L2 clearing a personal course title drops every other edit of that save
- [x] L3 two course lessons with one id keep the first one's answers (key by course too)
- [x] L4 a failed read of the published text opens the device copy as current (use-content-draft)
- [x] L5 a nameless author's placeholder is saved in the interface language (PublicSongPage)
- [x] L6 Done on an unpublished catalog course or lesson leads to Not found
- [x] L7 ListenFirst: Show does not cancel a play still loading
- [x] L8 RateStars: late first read and older failure overwrite a newer rating
- [x] L9 a lesson can't take the name of one just removed from its course
- [x] L10 public item page keeps the previous item while the next loads
- [x] L11 course button says Start where Learn says Continue
- [x] L12 RunBars ignores the song's own bar numbers
- [x] L13 practice totals fall after 366 days (saved shape)
- [x] L14 ActionMenu loses focus when one action is left (low)
- [x] L15 Duplicate and Add say nothing when refused (low)
- [x] L16 (the slug of an unpublished lesson still open) calendar day label without its year; unpublished lesson listed by slug (low)
- [x] LR1-LR10 leftovers of the lesson, course and profile pages; refuse // in a saved run's href
- [x] T1 Scales crashes on Hungarian minor and Double harmonic major (scaleHasChords)
- [x] T2 switching language in the catalogue progression editor loses edits (one latest value in useContentDraft)
- [x] T3 the metronome can start after its page is left
- [x] T4 Undo of a removed chord writes to whatever page is open
- [x] T5 Between on a progression ignores the mode
- [x] T6 All chords offers the wrong root when another chord is changed
- [x] T7 Shuffle with two chords is the same drill as Changes
- [x] T8 interval labels missing on altered chords
- [x] T9 changing Play over while a pattern plays lights the wrong notes
- [x] T10-T13 circle walk drops an octave; scale sounds on after leaving; nearest measures from the last chord; Skip after a right chord counts as missed (low)
- [x] TR1-TR4 dead staff marks in Scales, circle of fifths doubles, two small ones
- [x] R6-1 chord symbols on a written-pitch part print at concert pitch (mei.ts, after the engraving agent)
- [x] R6-2 MusicXML export writes concert-score together with a non-octave transpose, which the standard rules out
- [x] R8-1 (low) a lesson's Next lesson skips the level's scale and chord steps; they are only listed on the level page, and those pages have no way on to the next lesson
- [x] [round18-T] tools, sound, MIDI (reviewer, 2027-01-01): T1 a run at a fractional tempo leaves history on reload; T2 a live key silences the app's coming note; T3 microphone deaf under F#1; T4 metronome settings disturb the beat; T5 End run leaves the sound; T6 a lost microphone still says listening; T7 one miss in 200 is 100 % and perfect-take; T8 All notes off with two sources; T9 stand-in tone ignores A4
- [x] [round18-E] score editor commands (reviewer, 2027-01-01, all proven): E1 a new time signature or accompaniment throws on a song with words; E2 a new time signature cuts a pickup's first notes; E3 copy, repeat, move and octave lose the spelling; E4 Alt+arrow leaves the old slurs, hairpins, pedal; E5 write out repeats and insert bar cut held notes; E6 tempos and barlines inside a bar don't follow bar edits; E7 deleting a repeat's bar loses its sign; E8 a dynamic is lost under a longer note; E9 voice 2 takes voice 1's dynamic; E10 crossed notes after changing hands; E11 commands on where they do nothing; duplicates withBarMarks/withBar, editedInVoice/editedInStaffVoice FIXED 2027-01-01 (37e361dfa), with the recorded pedal, slashes (91b84e08b), Lyrics speed (fe6851df1) and rest marks that land on a note
- [x] [round19-A] piece model and notation package: review (agent), then fix. REPORT IN 2027-01-01: 14 proven, 1 read
- [x] [round19-A1] (agent, src/entities/piece/model) 1 open score deletes voices 3 and 4; 3 offsets dragged in one layout stay behind when staves change; 4 a layout showing one voice is blank after the split; 5 splitting copies one instrument's slur onto another; 6 merge then split loses words under a slur; 11 piano reduction writes a unison twice; 13 merge, split and reduce are quadratic and the Players panel runs all three on every edit; 15 copied helpers. DONE
- [x] [round19-A2] (mine, packages/music/src/notation) 2 multi-bar rests swallow tempo, fermata, text, dynamic, inner barline, bar number; 7 two voices holding one note over a barline get one tie; 8 no verdict on a note doubled by a held one; 9 reminder accidentals go at a line break on screen; 10 no natural after a quarter tone; 12 a learner's text replaces the composer's; 14 breakSystems is cubic. DONE, with condensing's words indexed once. Left for the next round: `isRecordLike` in packages/music and `isRecord` in src/shared/lib/saved.ts are one function twice (114 files import the second)
- [x] [round19-B] score panels, the editor page's model and the UI package: review (agent), then fix. REPORT IN 2027-01-01: 8 proven, 7 suspected
- [x] [round20-A] reviewed 2027-01-01, 15 findings
- [x] [round20-G] (my reading, 2027-01-01) edge scrolling, key fold (14e69c27c); search for % and _ in public songs, 1,000-row limit of published content (3b71980a1); recordings silent after the first Stop, never freed. Sound: shared/api admin, groups, auth, sync, profile, chord-share, content, content-editing, content-sources, audio, midi; shared/lib sync and page hooks; services except use-playback (B1). Open from it: measure finishPage's whole-score work per printed page; musicxml read/write/mscx unread
- [x] [round20-A1] DONE 2027-01-01 in 54ce102d1. Open: 14, left-hand arpeggio fingering 5 4 2 1 in D A E B F#, needs a source. findings of the theory and arrangement review (agent's report, 1-13 proven):
      1 Easy throws for five built-in songs (arrange-piece.ts:58 writtenIn)
      2 band bass wrong over slash and sus chords (arrange-style.ts:119)
      3 pattern 3rd/5th by position (chord-context.ts:67,233)
      4 scale patterns ignore key and alterations (chord-context.ts:146,177)
      5 keySeventh ignores the mode (chord-context.ts:52)
      6 playOrder after a 1,3/2 ending (bar-marks.ts:416)
      7 rootless drops #11 (voicing.ts:279)
      8 quartal against altered dominants, m6 (voicing.ts:182)
      9 tieNotes quadratic (arrange.ts:260)
      10 raised 3rd of minor spelled flat (scale.ts:229)
      11 a title naming another minor key (infer-mode.ts:67)
      12 six notes in the right hand (voice-lead.ts:67)
      13 easy/new chords keep spans of removed notes (easy-chart.ts, reharmonize.ts)
      14 left-hand arpeggio fingering on a black 3rd: needs a source first (fingering.ts:186)
      15 duplicates and names: keyFrom, onThePiano, TENSIONS, PERFECT_STEPS, gcd, two voiceLead, two Voicing, capoChord; noteParam, c. 120
- [x] [round20-B] supabase/functions: review (mine), then fix; no deployment without the owner's yes. READ 2027-01-01: sound, nothing to fix
- [x] [round20-E] read by me 2027-01-01: 3D piano, every file of music/score/verovio, half of shared/lib (saving, MIDI, zip, wav, drag, press). Fixed: unknown MIDI chunks, a MIDI file with no ticks, slowest tempos. The rest sound
- [x] [round20-D] reviewed 2027-01-01, 14 findings
- [x] [round20-D1] DONE 2027-01-01 in 6213f7aff, with Undo of removed rows ending with the editor. findings of the review of lists, lesson pages, settings (agent's report; 1-5, 9, 10 proven):
      1 ShelfEditor.tsx:28 a course published after the order was saved is on no shelf -> inCourseOrder(allCourses(), order)
      2 song-versions.ts:113 Restore on an edited published version resets which opens first -> only when publishedOfVersion is null
      3 lesson-question.ts / QuestionBlock: screen keys turn a right answer wrong -> stop at right too
      4 document/ui/menus.ts:148 Undo after the lesson editor closed throws; say.ts keeps acting set -> changed on destroy, try/finally
      5 use-live-tempo.ts:100,161 Undo takes back later settings -> third argument of sayUndo
      6 SlashMenu closedAt never cleared -> clear when slashQuery is null
      7 focus lost: BarEditor, Waveform, PatternCard -> useRowFocus / handOnFocus
      8 NewLearnItemSheet, PlayerSettingsSheet change while closing -> useHeldWhile
      9 glossary-words-context: a sentence twice loses its word -> do not overwrite
      10 LinkTool: me@site.com accepted as a web address -> refuse
      11 PracticeLibraryEmpty:35 Clear search clears filters -> pass filtered
      12 KeyboardCards pick: chord late after leaving -> ticket
      13 LevelEditor:151, ReorderableList:257 Undo after unmount -> expire
      14 leftovers: AccompanimentSettings from, FigurePage ids, ListPage children, SheetViewFields parts, VersionsPanel onRename, TrainerSetup SetupGroup, SidebarAccount fragment, PracticeTable whole settings, ExploreFeedCard dialog per card
- [x] [round20-F] scheduler quadratic in the song's length (mine): 523 -> 42 ms at 240 bars; prove equal, commit
- [x] [round20-C] `isRecordLike` (packages/music) and `isRecord` (src/shared/lib/saved.ts) are one function twice. DONE: three copies in the app are one; the music package keeps its own (it cannot import the app), same name
- [x] [round20-C] (mine) chord player read whole (engine, arranger, chart edits, panels, dialog, sections, tiles): a2079e8b1 clock follows a new tempo with the chords; piano-only style plays; band changes start from what is stored. Rest sound
- [x] [round20-H1] shared helpers and routes (reviewer a431's report): 1 Practise/Continue and loop-only links take the remembered movement and version (EditorPlayerBar:111, remember.ts:20, SongPlace:42, SectionPage:40, PlayedLoops:36, ProgressionSongs:78, EditorRail:227); 2 Back from a level's scale goes to Practice (parents.ts:42); 3 an invite code of digits is read as a number (InviteCard:24); 4 Chords forgets a line of chords, keeps its place (remember.ts); 5 PO files with CRLF, a byte-order mark or wrapped obsolete entries refused (po.ts:61). Leftovers: `show` on scale links, `edit=1`, two `when`, `text()` beside readText
- [ ] [feature-switches] (owner's, would take a feature away) the admin's Switches control nothing: no code reads a switch, yet each start asks for them (`src/shared/lib/features`, App.tsx:69). Remove both, or keep for later?
- [x] [round20-V1] score view (reviewer afe2's report; 1-7 and 9 proven in a browser, 8's behaviour proven, 10-12 from reading): 1 layout tabs dead by keyboard, then links elsewhere dead (LayoutTabs:80); 2 typed words lost when a sign is pressed next (use-mark-drag:182, use-field-text:34); 3 a called-off drag keeps its change (NoteDrag, LassoLayer, other grips); 4 with a second layout beside, loop handle and next line read the wrong pane (bar-under, next-line); 5 loop handles stay when Bars per row changes (GridView:117); 6 double click at the caret writes two notes (BarTaps:165); 7 a quick sideways drag falls short (NoteDrag:134); 8 a typed tempo, key, bars is dropped by a press elsewhere (TypedFields:98, no ruling found); 9 every line draws again on each caret step (ScoreSheet:140); 10 a line that fails to engrave blocks Print (EngravedPages:98); 11 chord strip jumps under a resting finger (ChordDiagramStrip:79); 12 the caret's page looked up on every style change (use-caret-page:33). Leftovers: dead checks in sheet-gestures:234, footRoom twice, unused className, double imports, EditSheetLine/SheetLine/chords-from names
- [x] [round20-T1] a shared chord sheet saved after working offline overwrites the tempo and style someone else changed (online-sheet.ts `send`, `takeOnline`)
- [x] [round20-S1] score files (reviewer aa69's report, all proven but 6 and 12's format, which are from knowledge). M = mscx.ts, W = write.ts: 1 8va with two voices on export; 2 repeat-bar signs read as silence; 3 triplet in a triplet; 4 tempo change inside a bar exported at its start; 5 four voices plus a mid-bar chord symbol overfill the bar; 6 grace notes after a note land before it; 7 pedal under the wrong instrument in MusicXML; 8 voices swap when voice 2 sounds first; 9 held-word lines lose their middle (118 lines in 33 scores); 10 hairpins in two voices; 11 marks on a chord's second note; 12 MuseScore 3 trills and turns; 13 both hands singing share held words; 14 smaller: hidden hairpins, niente, N.C., slur to a rest, grace ties, half = quarter, <sym> names, half-note tempo in <b>, bar numbers after a section break. Leftovers: instrumentId and elementsOf twice, cue skip and pedal resume unreachable. Slow: spanEdges per slur
- [x] [round20-F14] left-hand arpeggio fingers, finding 14 of round20-A1, done with two sources; texts in [release-arpeggios]
- [x] [round20-P] (mine) places set by hand in one layout follow their mark and go with it (layout-places.ts); reading a 20,000-note file timed: 0.66 s, linear, nothing to change
- [x] [round19-B1] DONE 2027-01-01 in 1a91b524c. (agent, score-editor page, score-panels, packages/ui) 1 Loop restarts the piece after any stop, even after leaving the editor; 2 Insert bars Before with several bars needs two Undos; 3 every edit re-renders the whole editor; 4 arrangement and proofreading computed several times per edit; 5 Record in the empty list skips the full check; 6 dead branch in ExampleBar; 7 same job twice (scrollerOf, isTyping, rename field, Undo toast); 8 needless exports; to prove first: 9 stale engravings, 10 record=true while MIDI connects, 12 sheet saves a gone field, 13 split handle drift, 14 solo lost when a staff is removed, 15 Ribbon reason
- [x] [round19-C] (mine) Invert on a sung chord moves the word to another note after saving; exchange voices, step, semitone and swap hands sometimes drop a tie: find out whether it is meant, fix what is not. DONE 2027-01-01: no tie or word is dropped by these commands (300 random songs; the losses needed the same note or two words on one beat twice). Every command was then run on random songs (4,448 changes): one fault found and fixed, a rest with a dynamic kept its old length after Remove time
- [x] [round18-M] a mark moved, copied or deleted by its own sign takes its words, qualifier, brackets, trill signs, fermata length, place and hidden state with it; one list in note-marks.ts (2027-01-01). Linked dynamics keep the link on the beat, as before
- [ ] R7-1 (low) unpublishing something published since the last release does not warn when a published lesson links to it; the next build refuses and names both. Shipped content cannot be unpublished, so it is rare.
- [ ] [unpublished-delete] (found 2027-01-01, a new feature, so only noted) a lesson made in a level and never published has no page but its editor, and Delete is only in the reading page's settings: it cannot be deleted in the app. The admin can only take it out of the level.
- [x] [shared-done-mark] (2027-01-02: no fault. These lessons play the same bars, and the mark means those bars were played) (found 2027-01-01, noted, not asked yet) lessons over the same bars of a song (a chord sequence, a chord change, a pattern; `section-lessons.ts:137,150,177`) share one done mark: finishing one marks the others. No ruling found.
- [x] [round16-P] Player review 2027-01-01 (fixed; only the owner question is open): runs counted by `finishes`; take keeps the music it began with and loop controls rest while recording; `turns` holds the hand in turn; `firstLoop`; best from the setup's own record; rest without a loop; pedals turn by played bars; `playListening`; the pause before the next song ends on recording or another mode; hear bar ends on leaving. Refuted: a song is in one playlist only. Owner question: Listen counts as practice (practised, streak, minutes): keep for acoustic pianos or stop?
- [x] 2027-01-01, after the report: "continue" and "dont ask" (my reading: put no questions to the owner, decide and go on; it is no yes to the earlier questions about deleting, deploying, main or security)
- [x] [round17-C] chord player, Jam, live tempo review 2027-01-01, to fix, most severe first: C1 undo toast of one sheet writes into another (use-chord-track step/write, one `latest` for all sheets); C2 live tempo beats saved as bare ticks land on wrong bars with repeats (written tick + time through, carry-forward step); C3 arranger with an Intro: Play cannot be stopped without reports, intro over the chart from a picked chord; C4 edit of an earlier section during play jumps (engine queue, cursor by section/time/bar/beat); C5 band silent when an arranger connects during play; C6 arranger clock in 6/8 and 12/8 two thirds of the speed; C7 live tempo taps on an even grid, not the song's beats; C8 Record does not stop the song and goes on after its panel closes; C9 each tap strikes held notes again; C10 Jam: sus4 read as sus2 a fourth above; C11 panel chord replaces the sounding chord, a dragged one changes in the hand; C12 a shared sheet opening late pulls back; C13 chord window misnames the bass; C14 undo after a style in another metre restores half; C15 leftovers: bpm in use-tap-tempo, ChordTrackInHand.saved, ROMAN and VARIATIONS twice, metre change twice
- [x] [round17-F] files in and out review 2027-01-01, to fix: F1 tempo mark equal to the one in force dropped, stays slow after a rit. (read.ts:1254); F2 MIDI titled "Piano"; F3 gliss on a tied note lost on import, drawn and written to its own tie; F4 notation plus tab read as a piano; F5 MuseScore drums come in as low notes; F6 hidden/bracketed chord symbols in MuseScore both ways; F7 MIDI lyrics, markers, text vanish uncounted; F8 MIDI reader quadratic, parsed twice; F9 PDF/PNG pages all at once; F10 2-up of landscape half size; F11 rehearsal mark over 12 characters becomes a letter; F12 slur ending on a grace dropped; F13 pasted chart with tabs; F14 silent failures of export and import; F15 old limits in the report, TEMPO ranges thrice, midiFileTitle wrapper, 32nds at low resolution, first MIDI tempo, backup date
- [x] [round16-L] (fixed 2027-01-01: 612857286, 450f6b91f, 4ee3ccd84; L4 live in the database) lessons and sync review 2027-01-01, most severe first: L1 use-content-draft: saves one at a time, a failure puts back the last value, never an older one; L2 flush awaits saves in flight, leave keeps an unsent value, opening waits for it; L3 typing while Publish runs is held, then sent, the draft delete only for the published one; L4 Undo after Publish takes the version live before, not versions()[0] (trigger keeps the old date); L5 source written but publish broken: openText must not pass over a newer draft, a retry must work; L6 sync answer lost counts practice twice: journal what was sent; L7 open editor of an own lesson or course over a change from another device; L8 saveDraft with the updated_at it read; L9 ShelfEditor key needs the locale; L10 a course without a short description publishes and never shows; L11 syncNow during a run must run once more, a failed run retries; L12 remember(): repeated hashes refuse the batch, page memory(), report failure; leftover ContentPort.has. Owner question: in a course made from the template one letter typed in English replaces that lesson's Russian.
- [ ] R6-3 clefs inside a bar and grace chords in files: counted as left out, not placed (needs the notation text)
- [x] R6-4 MuseScore InstrumentChange neither read nor written (07c35e910)
- [x] R6-5 (read, left as it is: its records cascade) course/model/personal/sources.ts may share personal-records.ts
- [x] R5-E1, E8 a bar with an ossia gives its staff to the wrong hand; wrong name after an instrument change (staves found by name, not place)
- [x] R5-E2 after an export the staves on screen are pushed apart (options left in Verovio)
- [x] R5-E3, E4 in print a slur, hairpin or 8va over a page break is lost on the page before
- [x] R5-E5 a third movement prints on top of the second
- [x] R5-E6 hidden signs still print: jazz marks, upright lines, later pieces of a line
- [x] R5-E7 held pedal missing at the start of later printed systems
- [x] R5-E9 invisible and dotted barlines upset bars per system in print
- [x] R5-E10 a note stays lit through a hidden rest
- [x] R5-E11 (low) arrowhead at every system's end; a lifted tie's halves
- [x] R5-R1 to R10 engraving doubles (report in the agent's hand-back, kept in $S/review-E.md)
- [x] R2-F1, F2, F8 transposing instruments in MuseScore files and chord symbols of transposing parts
- [x] R2-F3 .mscz export breaks grouped and additive times
- [x] R2-F4 a MuseScore 1/2 file loses every note silently
- [x] R2-F5, F6 clef changes: after a bar's last note, inside a bar
- [x] R2-F7 extra bars of a later part pile up at the start
- [x] R2-F9 Da Capo, Dal Segno in long words are not jumps
- [x] R2-F10, F19 MIDI: pedal on its own track, names not in UTF-8
- [x] R2-F11 to F15 c. 80, late first key, whole-bar rest in 3/4, grace chords, N.C. in MuseScore
- [x] R2-F16 to F18, F20, F25 empty title on the score, keyboard glide, hand-poses script, 3D leftovers in memory
- [x] R2-F21 bar length in .mscz export
- [x] R2-F22 to F24 doubles and leftovers

- [x] [more-features] (replaced by [reviews-only]) 2027-01-01, ~02:10, while the editor was being tried: "check also and add more features and nice interactions"
  - My reading: keep checking, and add features that help a musician plus better interactions, chosen from the researched apps; the whole app, practice first.
  - Built: sight-reading (a57ce3171); double-click loop, M, N (dda442f63); loop gestures in Shortcuts (482483fc8).
  - Built: From memory in the Player. Next: look at it on the phone and at night, then lessons and practice tools by use.
- [x] 2027-01-01: "how many lines of code do i have" → answered: about 338,000.

- [x] [action-colours] 2026-12-31, evening: "but why it is like this i want the new to be blue: and we should have consistency for actions across the app: one thing or action should not have more colours. refactor and research more on best practices for colours and use best skills for this. refactor the lern page and other pages if you need more primary colours on one page"
  - New is blue on every page again (replaces my outlined New on Learn, 58c148a54). One table: each action has one colour everywhere. A page with two blue acts is laid out again so only one is needed.

- [x] [one-blue] 2026-12-31, evening, with a picture of Learn at night (New and Start both blue) and Jam's Setup (white chosen buttons beside yellow Play): "also now are two colliding primary colors on one page"
  - My reading: one blue button a page (New is plain on Learn), and softer chosen buttons at night. Undoes part of "every plus blue" (15:15).

- [x] [next-line] 2026-12-31, 16:14, with a picture of /play/wonderful (bar 53 laid over the left half of the line still playing): "[Image #38] and it is very confusing how this next part or sections works or is displayed and should be more customizable and dont change strangely from one look to another and also add more icons to the settigns like turns page or scroll is not very understandable what does this mean."

- [x] [blue-sparingly] 2026-12-31, evening: "but dont you know tha tyou should carefully use the primary color, why is there so much blue on the page: use best practices and skills and research how you should properly use colours"
  - Goes against my reading of 15:15 (every plus blue). The latest words win: blue is used sparingly.

### 2026-12-31, 15:15, with 6 iPhone screenshots of the live app (comes before everything else)

> this is from main production: the theme status bar is not correct and has this blur at the top, the splash screen doesnt work on iphone 14 pro but works on iphone 17 from my brother, also i dont like this mark as learned button, it doesnt look coorect and is not very understandable. also make more consistency for popups like this view popup is not correct like it should be refactor and make properly and consistent across all the controls and across all the components and across all the app. also the primary buttons and colors are not correctly assigned like the blue color on the learn page and not on the plus buttons: fix this across the app. and also this preview for the next section on the scroe is not working always coreectly and not very intuitive : refsctor and make properly. refactored the top bar also from the player, and make proper calls, proper all.

Pictures: `/Users/kristianbraila/.claude/uploads/cb71ef1c-a431-4a3f-a34e-ea8b275553ae/` b2d7c488 and d92c74b9 (Player at rest), 9ea1a28e (song page), d53725b7 (View), 4380a2a5 (Player counting in, next line on top), da1becba (Learn).

Added at about 15:40:

> and also refactor across the app all the components, all the buttons, all the borders, so that it looks correctly and good, and make proper definition of good.

- [x] [good-definition] A checkable definition of "good" in `../piano-data/specs/design-system.md`, then every component, button and border held to it.
- [x] [ios-status] The light blurred band over the Player's dark bar; the bar's colour under the status bar.
- [ios-splash] No splash screen on the iPhone 14 Pro (393 x 852 at 3x).
- [x] [learned-button] "Mark as learned" looks wrong and is unclear.
- [x] [popups-one] View and every other popup: one consistent sheet.
- [x] [primary-colours] Blue and yellow on the right buttons: Learn's Continue, the plus buttons, everywhere.
- [x] [next-line] The preview of the next line: always right, and easy to understand.
- [x] [player-bar] The Player's top bar redone.

- (2026-12-31, 13:15) "now i need you to sleep merge to main the current work" → my reading, said in chat: commit piece 15, full checks once, merge develop into main (goes live), then pause. Corrected at 13:18: "not to sleep i need to merge" → merge, then the loop goes on.
- (2026-12-31, ~13:25) "not to sleep i need to merge"; "don't pause after merge" → done: develop merged into main as 9cd5fd7a2, build fixed in 73d57e905, live and checked. Later commits stay on develop until the owner asks again.

- (2026-12-31, 13:05) "dont check the russian for now, and try to speed up the development" → no Russian screens checked until the owner says so (words are still written in both languages); one browser look per piece; separate agents for pieces in different files.

- (2026-12-31) "and all other functions also research" (my reading, said in chat: every function in the Dorico manual compared with our editor: have, partly, missing)
- (2026-12-31) "check also the doricos manuals from the example data folder in downloads or in piano data, and how much left till running the impeccable"
- (2026-12-31) "if needed you can use the browser extension"
- (2026-12-31) "and also check that the palete is like the doricos and has all its features"
- 2026-12-31: "can you run the impeccable skills with the instructions i gave you? just answer my question" (answered in chat: yes, in the order of step 7; not started yet for this plan, no starting scores saved)
- 2026-12-31: "what were my forgotten" (answered in chat: the list of forgotten asks, finished, open and the owner's to decide)

- **2026-12-30, 23:02, the plan in hand** (screenshots: `piano-data/example-data/owner-feedback/2026-12-30/`), verbatim:

  > Find everything I asked for that was forgotten, fix the spacing across all components, then improve the whole app: every component, screen, feature, interaction and animation. When that is done, continue in a loop until I write "stop".
  >
  > Screenshots (30 Dec). Copy them into the project's reference folder first, because they are in a temporary folder:
  >
  > - '/var/folders/c9/srhdn4pn1d79rfxldrl2bjkc0000gn/T/TemporaryItems/NSIRD_screencaptureui_jmccio/Screenshot 2026-12-30 at 22.43.30.png' (AccompanimentSettings)
  > - '/var/folders/c9/srhdn4pn1d79rfxldrl2bjkc0000gn/T/TemporaryItems/NSIRD_screencaptureui_VO5i3B/Screenshot 2026-12-30 at 22.44.34.png' (Choice)
  >
  > ## Before starting
  >
  > - Finish or safely park the current item in .claude/loop/plan.md, then add this whole message to the plan word for word.
  > - Load piano-way, work-loop, piano-ui and modern-web-guidance. Where a general design skill disagrees with piano-ui or my earlier decisions, those win.
  > - Show the whole plan as a checklist with percentages and keep it current.
  >
  > ## 1. Recover my forgotten feedback
  >
  > - Read all my messages from the last day and earlier days: session transcripts, plan.md, done.md, and the review files in .claude/loop.
  > - Look closely at my asks from 28 Dec. Many are still under "open" in the plan, but the queue has no items for them. They include:
  >   - pickers and steppers: popovers wider than their control, strange spacing, the plus and minus buttons
  >   - the Properties panel, and side panels that can be resized and minimized
  >   - focus rings that are cut off or do not follow rounded corners
  >   - the ribbon and its pinned state, drag handles, block borders and the style pop-up in the text editor
  >   - hovering over notes and lessons, and empty or badly placed space around them
  >   - song previews and covers, the search button, the focus mode button, navigation
  >   - duplicate or unclear components: dialogs, keyboards, song bars, diagrams, info tips, explorers
  >   - Metronaut's preview of the next part
  > - Check each ask in the running app and in the code. A note saying "done" is not proof.
  > - Make one table: my words, the date, done / partly / not done, and the evidence. Queue everything unfinished and do it first.
  > - If two of my asks contradict each other, name both, follow the latest one and continue. Never remove a feature unless you can quote me asking for it.
  >
  > ## 2. Fix the spacing everywhere
  >
  > - List every component on /docs/design-system and every app screen, and tick each one off. The screenshots are only examples.
  > - Problems visible in them:
  >   - it is unclear which label belongs to which control or group ("Pattern", "First chord's inversion")
  >   - hovered and selected sidebar items touch
  >   - text in neighbouring rows starts at different left edges
  >   - a leftover divider sits above the selected "Left hand" row
  >   - the "field" and "multiple" switches are far from their labels
  > - Use only the spacing scale: 4, 8, 12, 16, 24, 32, 48 px. The code also uses gap-0.5, 1.5, 2.5, 3.5, 5, 7 and 10, and similar paddings. Replace each one, or give the reason it must stay, such as optical alignment.
  > - The space between groups must be clearly larger than inside a group, about twice as large.
  > - Check padding inside controls, icon to text, label to control, rows, cards, section gaps, page edges, sheets and popovers.
  > - Align edges and baselines. No near-misses, cards inside cards, pointless empty areas or doubled dividers.
  > - Measure with design-review's lines.mjs and shots.mjs as well as looking. Fix the shared component or token, then check every place that uses it.
  > - Repeat the full pass until it finds nothing new.
  >
  > ## 3. Components and consistency
  >
  > - One component per job. Merge duplicates, remove unused options and leftovers, and give unclear components clear names.
  > - The same kind of thing looks and behaves the same everywhere: chosen, hover, disabled, error, loading, empty.
  > - Compare all the ways "chosen" is shown now (solid blue segments, solid chips, tinted rows). Keep a difference only if it has a reason.
  > - Test with difficult content: long names, long Russian words, one item, hundreds of items, no items, errors, offline.
  >
  > ## 4. Interactions, hover and animation
  >
  > - Check rest, hover, pressed, keyboard focus, chosen, disabled and loading on everything that can be used.
  > - For each hover effect and animation, decide keep, add, change or remove, with the reason. Motion must answer an action or show where something came from, never decorate.
  > - Hover: the whole clickable area reacts, including the space around an info button. Things that cannot be clicked do not react. Nothing important is available only on hover, since phones have none.
  > - Use the shared press and hover styles, durations and curve. Find components that have their own.
  > - Check popovers and menus: size, position, opening direction near the screen edge, arrow direction, closing, and where focus returns.
  > - Check touch targets, dragging, swiping, sheets, keyboard shortcuts and reduced motion.
  > - Record a video of anything where motion or a flow matters, and check it for jumps and dropped frames.
  >
  > ## 5. Colors
  >
  > - Are we using too many colors, or using them incorrectly? There are about 95 color roles in the light theme. For each, list its meaning, where it is used, and keep / merge / remove.
  > - Blue acts, yellow plays, green is learned, red is wrong. One color never has two meanings, and color is never the only sign.
  > - Check whether purple, orange, sky, coral and the solid tints have a real purpose, or only decorate.
  > - No fixed color values where a token exists. Leave real exceptions, such as other companies' logos and exported scores.
  > - Check contrast in light, dark and high contrast.
  >
  > ## 6. Typography and hierarchy
  >
  > - Each screen has one clear subject and one main action. Quiet the rest instead of making the subject louder.
  > - Give every text size and weight a clear role, and remove sizes that are nearly the same. Check whether the very large and screen-width-based sizes are needed.
  > - Check line length, line height, wrapping, cut-off text, and numbers that shift when they change.
  > - Check the words too: clear, short, the musician's word, natural in both English and Russian.
  >
  > ## 7. Run the /impeccable commands
  >
  > Use them as the method for steps 2-6, area by area, not as a separate second round of work:
  >
  > 1. Find: critique, audit. Save the scores and findings as the starting point.
  > 2. Simplify and structure: distill, then layout, then adapt for phone, tablet and laptop.
  > 3. Refine: typeset, colorize, animate, clarify. Here colorize means correcting and reducing colors, not adding more.
  > 4. Make it solid: harden for errors and edge cases, optimize for speed. Measure before and after.
  > 5. Finish: polish, then critique and audit again and compare with the start.
  >
  > Also use:
  >
  > - no-ai-design-slop for anything generic or AI-made
  > - improve-animations and emil-design-eng for motion
  > - make-interfaces-feel-better for small details
  > - break-ui for difficult content
  > - mobile-native and apple-design for phones and gestures
  > - research and Mobbin for how good reference apps solve the same problem
  >
  > Reviews can run in parallel. Edits can run in parallel only when they touch different files; shared components and tokens are changed first, by one agent.
  >
  > ## 8. Check every change
  >
  > - Look at it in a real browser on phone and laptop, in light and dark, in English and Russian. Also check tablet when the layout changes.
  > - Take before and after screenshots. If it is not clearly better, improve it again or undo it.
  > - Run the change's own test. For a bug, write the failing test first.
  > - Commit each task separately. Do not push to main or release unless I ask.
  >
  > ## This part is done when
  >
  > - every forgotten ask is finished, or listed with the reason it cannot be
  > - every component and screen on the list has been checked, and a last full spacing pass finds nothing new
  > - every color, hover effect and animation has a reason to exist
  > - the second critique and audit have no serious findings left
  >
  > Then show me what changed, before and after screenshots, scores before and after, and what is still open. Continue straight into the loop in the same turn.
  >
  > ## 9. The loop
  >
  > Each round:
  >
  > 1. New messages from me go into the plan word for word and are done first.
  > 2. Take the most important open item. If the queue is empty, take the next area and look at it as if for the first time:
  >    - design system components
  >    - Songs, search and the public library
  >    - the player and practice
  >    - the score editor
  >    - lessons, courses and exercises
  >    - chords, scales, progressions and the other tools
  >    - profile, settings, groups and sign-in
  >    - admin pages
  > 3. Use the area like a real musician, from start to finish: find a song, play it, practise a hard part, edit a score, take a lesson. Open every menu, sheet and state. Note whatever is slow, confusing, ugly, broken or missing.
  > 4. Compare with the best reference app for that area. Add improvements that help a musician, not features for their own sake.
  > 5. Order the findings: broken, then confusing, then inconsistent, then unpolished. Fix them with the matching skill, at the cause.
  > 6. Check as in step 8, commit, update the plan, and start the next round.
  >
  > Loop rules:
  >
  > - Fix real problems you can point to. Do not change things only to have changed something, or reverse my decisions.
  > - When the same problem appears a second time, fix it at the source and add a check or rule so it cannot return.
  > - After all areas, start again with a stricter eye and check that earlier fixes caused no new problems.
  > - Do not wait for my answer. Decide, continue, and list questions in the plan. Ask first only about security, secrets, accounts, hosting, or deleting data.
  > - After each full pass, give me a short report and keep going: fixed, still open, next.

- (2026-12-28, 19:40) "And also refactor everything from the reviews that needs to be refactored properly, without these strange excuses to not refactor something."
- (2026-12-28, 19:30) "Also add to the plan checklist to call at least 3 up to 5 code reviews for the whole UI package and all the other packages, components and such things, and all the design system"
- (2026-12-28, 19:10, with four screenshots: Toolbar, MusicPicker's note wheel, SongChartView twice) "So take my prompt and structure everything, log everything I said, improve it, and don't forget anything , And report your progress.: Why do we have a lazy score view and a score view?[Image #32] [Image #33] And also look at this music picker. The toolbar has a bug, music picker, and also I don't like this music picker when picking a key note. It looks very strange, like in this image I gave you. Improve the music picker and all of its UI. Denote the key pika, major and minor looks better. And also these things, white and black alternating things, look very bad. And why does the score title have a title and a subtitle in it, in one component? Aren't they separate things?This is not just a field. Why do we have a separate thing for it?And the same for the score credits component. Isn't it just a field, a text field?And what is with this pattern role and take role? Aren't they the same?And the cover fields are... don't we already have such things, similar things?like thisItem picture and the opening notes, aren't they the same thing? And don't we already have such things?Good to have a slider and then a mixer slider, separate thing And what About the music and icons and music signs. and improve all the features from the rail, like double clicking this resize handle and all other things. These small interactions, cool interactions and features. About this page section component, do we need it? We have a player bar and then a song player bar. And what about Playable score and score view and lazy score view. don't like these dotted notes traces, how this is made. Refactor all such things. I mean from the palette. And any other places from the components.And the properties panel doesn't work in the design system. And what are with this practice calendar? No, the settings list, settings screen, wait mode, prompt. And also the piano is not very clear. The piano component is still not very clear in how it's done. Improve its styles, its dependencies, its interfaces. Improve it, and also how hands work on the piano. It's not very understandable that hands work only on the 3D piano, and why don't they work on the 2D piano, and how can we disable the hands, and how can we not show the hands, and just have a 3D piano and only the notes, and all such features and things should be considered. And also research more what the features are, what we should do, what colors we can improve, and so on. And what about the written music? Why do we still have this? Aren't all the scores merged, or did you not get to this still? Also all other things from the prompt. And also these playable progressions.Piece and the piece cover. It's this, like these icons and all other things. It's another duplicate thing.And I don't like this song preview. Do we need this? Improve, refactor, merge.And this song chart view is also not very good, and thisAnd this grid view is still not very good. Look at the image I gave you, and also refactor and improve styles and fix everything. [Image #34] [Image #35] And what is with this song print view? Do we also need it? And I don't like how these tabs in the score editor or score player work. You should research more how Dorico does it and how we open a tab or close a tab, or how we view a full score and such things."
- (2026-12-28) "Do the agents use so much memory?" → answered in chat: the agents run inside Claude Code; servers, test browsers and type checks are the heavy part

- (2026-12-28) "Why does it take so long? Can you use more agents or something like that, or other things to improve the speed, and proper models and effort and so on? Check how the superpowers work. Superpowers, orchestration and other things." → parallel agents by files, checks once per merge

- (2026-12-28) "Don't you have this, what's it called, report progress percentage, and make proper reporting of the whole plan?" → a checklist of the whole plan

- (2026-12-28) "Hi, report your progress." (answered in chat)

- (2026-12-28) "and also run code reviews on these components and the whole UI package, and make proper code review, proper refactoring, and proper no backward compatibility or legacy components or legacy code or some other things, leftovers and so on." → [fc-review]

- (2026-12-28) "Look also how it does it, so you have a better implementation and better flows and animations and so on." → [metronaut]

- (2026-12-28) "But I don't see in the images you looked the image with the preview. Something you didn't do a proper research." → [metronaut]: see the preview itself (picture, video or the app) before building

- (2026-12-28) "And also look at the Metronaut app. It has some cool features for the score, like previewing the next part and some other cool features. Check it also." → [metronaut]

- (2026-12-28) "and I still don't like the properties, how it looks and how it belongs to other options in the Rail, and why can't we like minimize the sidebars or like something like this? I want more customizability." → [props-rail], [panels-minimize]

- (2026-12-28) "It's also not very understandable what this dotted option in the length section does. Why does it have this button? Like when I click, it should have a popover, but nothing happens. Or I don't understand something." → [dotted-length]

- (2026-12-28) "And with the back and close option from button, check also other components that do such things and bad patterns and bad practices. Not only buttons, but other components." → [fc-practices]

- (2026-12-28) "Where in my message did you read that I said to remove the resizing? Quote my message. Quote. And don't assume something from my messages. Ask, or I don't know, research for how a component should be done. And say, when I say contradicting instructions and such things." → rule for every item: quote the ask before removing anything; resizing comes back in [fc-panels]

- (2026-12-28) "Also, this button, you said back and close are no options of a button, but why do we need such options? Isn't a button like just a button with an action, and when the action is called it can do whatever we want and we don't need these options? Or I don't understand something. Use proper implementations and proper code. Also use skills for looking how you should make an actions for buttons or something like this. Don't make some useless things like this." → [fc-button]

- (2026-12-28) "But where did you find out that the panels in the editor and our other places should be with a fixed size? Use proper panels, use proper components with proper features and like resizable and other things. Research more how these components should be done." → [fc-panels]

- (2026-12-28) with `~/Desktop/Screen Recording 2026-12-28 at 14.40.32.mov` (8 min 28 s):

  > We still have a lot of duplicate components and things like that that we don't actually need. Look, for example, at this while it loads. Look at this delete playlist dialog. Why do we even have such a kind of dialog when we already have a dialog? Why do we need a separate component called Delete Playlist Dialog, Share Playlist, or Report Dialog? Why? Maybe some of them, but some of them are just the same dialog with different text and things like that.
  >
  > We have such things and this. These song previews, or I don't know, this piece cover is also very bad and has very bad spacings. For these song previews, we have separate components with different styles, different things, and different options, such things. This is also very bad. We need proper songs, like in the editor or player. This also has very bad spacings and margins. When I click on it, it's also very bad. This chord exceeds the spacing. It exceeds its borders, and this also I don't quite like. Should be improved a little bit. This also should be improved. Look at these borders, look at these black keys: they exceed what they need, and here also, it's also very bad. When I zoom, it also looks like this.
  >
  > Other things that we have are:
  >
  > - This live keyboard: we have a separate component for this.
  >
  > - A screen keyboard.
  >
  > - An example keyboard.
  >
  > - Live hands.
  >
  > - Keyboard settings: separate keyboard settings.
  >
  > - MIDI settings or other tapable stuff: it's another type of stuff that we need to manage and maintain, and not the one shared stuff type.
  >
  > - Displayable progressions: another type of component that we need to manage, and it has different styles, different components, and such things.
  >
  > Wait mode prompt is also not very good. This tempo popover should also be refactored.
  >
  > These interval explorers and other things: why are they one component, or is this a whole page of the app? Aren't they built from other components? Do we need to have a separate component called Interval Explorer, Score Explorer, or other things?
  >
  > I don't like this Note Input Keys. I don't know how it's called, the component from the widget Score Panels. This properties panel is also very bad and should be refactored.
  >
  > We still have a problem with the focus, or these focus things with angles that are cut. For example, here is around an angle. We have a not-round focus ring, and this is also very bad. This not-zone is also very bad, and we need to manage it.
  >
  > We have a separate palette sheet for this. It's also very bad, and I don't like this row component row for this. I don't know how it's called. We have another separate thing, like playable score. These also should be merged, and it's very bad.
  >
  > We have a song player bar, and in another place I saw somewhere another thing that is almost the same thing. I don't know where this was. We have a phone song player bar. It's also maybe well, almost the same as SongBar.
  >
  > I don't like this app navigation and this, how it's called, full mode or focus mode button. This search is also very bad, and I don't like it. This search button opens this popover. Refactor this button also, and make it another merge for all the components so that we have a lot fewer components to manage.

- (2026-12-28) "Here, I'll give you some screenshots and the feedback for them." (16 pictures, `~/Desktop/Screenshot 2026-12-28 at 13.08.25` to `13.14.57`, and `~/Desktop/Screen Recording 2026-12-28 at 13.19.08.mov`), with this pasted text:

  > In this screenshot, let's record the video. Do you see my mouse here in this screenshot? This hover over the note is bad. We should have proper hovering and a proper note system. This looks very bad.
  >
  > Here is empty space, and the button is not correctly placed. I don't know. I don't like that it's placed at the top, and when I hover over the note, it's also not very good. Fix this one.
  >
  > Here, I don't know whether the hover over the lessons is also not very good, and the spacings are also very bad. The layout is also very bad. This is on the left, and here is an empty space. Here and here is also empty space, and the edit button is also not very visible.
  >
  > Start and find, I don't know, maybe correct. Also, I don't know whether this is correct and should be like this. I don't quite like this disabled button, Publish, how it looks, what it means, and what it says.
  >
  > These drag handles: I don't quite like this layout and how it looks, because it's not quite understandable that this one includes all of this, and also the borders. When I click on the text, I also don't like them.
  >
  > Now, this ribbon, like the Microsoft Word ribbon, is not very good. How it's made now, I don't quite like its pin state. From now, look how Microsoft Word does this. Also, it has some bugs: code notes hover over this ribbon and not under. Fix all other bugs, and such buttons are also over this. Improve the layout.
  >
  > These borders, I also don't like them. Here also, how tabs look on focus is also very bad, and this layout is also bad. I don't quite like how this appears to edit or to style them, and also this one, how it appears. When I don't click, it looks like this, and when I click on it to edit, it looks like this. I don't quite like this approach. Maybe merge with the ribbon or something else, some other edit.
  >
  > I don't like this: when I click here and style, it appears like this, a strange pop-up. It's not very intuitive and convenient to style this in such a pop-up. Also, these one blocks are not very understandable: what they mean and what they relate to.
  >
  > We have very, very many focus and problems here around. Hardness: here, the focus is not correct, and I don't quite like this row very well. I think, look how Obsidian does, or how others do this, and we know we need to make sure that we don't have this focus problem anymore, anytime in the future.
  >
  > I don't quite like how, when I click this button, the closed position of this arrow is pointing down, and then, because it doesn't have enough space, it appears here. I don't know whether this is correct, but it's not very convenient, and I don't quite like this. Pop-ups and how they look and behave.
  >
  > Also, here, the spacing is also very bad, and when I hover this, this part for the info button remains empty and not focused, and such bugs. This one doesn't look at all like a button for me to click, or how, or what options it has, and it also doesn't look very good. Don't like this.
  >
  > Also, the display sounds here also doesn't. It's also very badly described, and I don't like why these things and this explanation also. Connect by Bluetooth: the order and the layout are also very bad. I don't like this. This one also looks very bad. I don't quite like this. This one also looks very bad with this wrap text, and then this pen changes bindings and all touch things. Okay.

- 2026-12-28, 15:25 (sent while the loop ran, naming two screenshots, 02.57.32 and 02.57.25), verbatim:

  > Hi,Hi, so I don't quite like this component called Pika and all other components that have such behavior. Picker component is called picker. So I don't like this. So when I click on it, we get a popover that is bigger and wider than the component itself and has very strange spacing, and I don't quite like it. So I don't quite like also the stepper component and its buttons, like this bars minus and bars plus component. I don't quite like it, and why its tooltip says this. I don't like the styles of this component. Research how other components are done and improve it also.And also improve the states. I don't quite like it. Don't we have too many, or duplicates, or something like that? We improve this, fix, research more how it's done correctly and properly. Screenshot 2026-12-28 at 02.57.32.png Screenshot 2026-12-28 at 02.57.25.png And also here some more explanations on how to write things. For more information, load the Material Design system and guidelines and look directly at the images and at the text also. and improve also the shapes and also the shadows and layers. Make proper layers, proper shadows, proper control, proper corners and other things we need to improve them also. and then there is something wrong with this text fill component, and when it's focused it's also very wrong. It has some double borders, and one of them is like square corner, and then why do we have a separate inline text and then another localized text, label control, share rights checkbox and other components?

- 2026-12-28, 15:32, verbatim:

  > And check other components for things such as duplicates, similar things, or other things that are not needed.

- 2026-12-28, 15:40, verbatim:

  > And also, what is this about view and about text editor? Why is it called so, and other components like this? Fix this also. Merge, refactor, and so on.

- 2026-12-28, verbatim (answered in chat; TextField is built on Field):
  > But why do we still have a text field and a separate field component?
- 2026-12-28, verbatim (answered in chat):
  > Why, even after compaction, do you have 200,000 context tokens?
- 2026-12-28, verbatim (about Field and TextField: one Field, TextField goes):
  > Can't we make just one component?
- 2026-12-28, verbatim (the same: one Field; SearchField checked against it):
  > But why do we need this separate text field component? Is it really needed? Or do we merge all the field components into the text field?
- 2026-12-28, verbatim (answered in chat; the definition is in the spec and on the Field page):
  > What would you define as a field component? Make a proper definition.
- 2026-12-28, verbatim (answered again in chat, shorter):
  > But you didn't answer my question.
- 2026-12-28, verbatim (answered in chat: by design, Field is the frame around one control; the site's group is now "Fields"):
  > But why a text field can contain text, a pick, a stepper, or switch? Doesn't these are separate components? I don't understand.
  > Or is it so wanted? So by design? Or should we refactor this?
- 2026-12-28, verbatim:
  > Why do we have components for icons? Is it so? Do we need this, or should it be refactored?
- 2026-12-28, verbatim:
  > And then these menus, these components like info tip. Why do we have a separate component for a info tip, or it's just a pop-up? Another components from this menu, do we need them or should we merge them somehow? And why do we still have an adaptive dialog and then a name dialog? And then also a confirm dialog?
  > Make a proper search and proper research over all of our components and merge and refactor them.
- 2026-12-28, verbatim (answered in chat: FieldError goes; Field has `error`, a form's message is a one-line StatusMessage):
  > And why then do we also have a field error? It's also just a field with just another color and icon. Why do we have a separate thing for this? Do we need this?Enter a title.
- 2026-12-28, verbatim:
  > And what is with the info tip that is used in 11 places? If the refactor is good, then we shouldn't leave this just because it's used in other places. We should make a proper refactor for all the components. It includes all the components and all the you have left for such reasons. And have you also looked at the resize handle and all other things? What is the progress? Did you log everything I said to you, or did you forget? Did you log all the components I marked and said to you, and did you have some plan to do, or what is the progress?
- 2026-12-28, verbatim:
  > And then also, why do we have a separate key diagram and then a chord diagram, and then these chord symbols, why do we have them? And the weak keys is also very bad, I don't like it. Why do we have this thing?
  > Report your progress properly.
- 2026-12-28, verbatim (answered in chat: logged in fc-parts; it goes, the drawing is passed to the option like an icon):
  > And what is with the option picture component? Did you log this also? Why do we have this?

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

- 2026-12-28, 14:55 (pasted, the second half of the 14:40 ask), verbatim:
  > And then we have a lot of things, like: - just a component for an icon that we use, like the core diagram, although this may be good but also not always - this option picture component for just an icon - I like the Key picker. It looks interesting. We could also improve this, but then we have a lot more other things for picking, like note picker. I don't like this, and then other things that are also very bad - score view, another thing for viewing a score - lazy score view - score mark - loop handle - score paper - another separate thing - phone score paper - page canvas - score title - score credits. Why is score credits also this music? Ludwig van Beethoven then also includes the Bagatelle in A minor. These are two separate things - run summer run version item opening notes is also bad - play bar, another thing, play - player transport is also another bar that has the same things as other bars: music signs, other icons like action bar, rail - I also don't like this rail, how it's done, and why are these rails or sound sidebars also resizable? - Why do we have a separate component like drag handle or head? I don't know whether we have it now, but main proper components with proper functions - Why do we have a component for a back button or a screen header? Maybe this is good, but not always - tool page: what is a tool page? - page failure, maybe, maybe - item action rows, and then we have other things - delete group: what is this? - reorderable list: I don't like how these popovers from the reorderable list appear when I click on the menu button, how this remove button appears, and how the remove popover appears. I don't like this - filter search: I don't like this popover - when I click on the menu, it should be refactored, and these chips should also be refactored, and then another toolbar - ribbon: another ribbon we have here. This should also be refactored, this ribbon - the tool button: I found it. It's called resize handle - we have a separate drag handle. I don't like this. Why do we have these things? These are just components that do nothing. They are useless. We need to refactor all these components.

## Queue (open)

- [ ] [group-member-names] (round 42) a person who changes their profile name keeps the old one in their groups: the name is copied only on joining. The fix is one trigger on `learner_profiles`; putting it on the database was refused by permission on 2027-01-02, so it waits. The SQL lies in the scratchpad, `rev/round42/mine/20270102100000_group_member_names.sql`.
- [ ] [shared-playlist-archived] (round 37, noted) a shared playlist that is archived or deleted stays with the group and is no longer updated; the owner can stop sharing on the group's page. (Edit playlist then Back: fixed, fcb037b37.)
- [x] [editor-transpose-keys] (round 36) the editor's own transpose (`edit-score/model/settings.ts`, `moved`, `transposeChord` in `transposedTo`) spells from the opening key after a key change. In hand next.
- [x] [small-file-differences] (round 38) a staff of its own keeps its voices' numbers, 1 and 3 no longer read as 1 and 2. Left: a chord has one stem, so the file says what is drawn; two chords requantize joins keep one grace (very rare).
- [x] [account-review] (round 37, third reviewer; to fix) 1 Google sign-in: Change password asks for a password they never had; 2 a confirmed new email opens the front page and says nothing; 3 signing up with a known email waits for a letter (add Sign in and Forgot password below); 4 Reset progress brings best accuracy back from another device; 5 admin side counts stay old; 6 Library badge taken away when songs are deleted; 7 a word file that fails at the first start leaves the logo; 8 search: an original name typed in full ranks below Practice. Leftovers: `delete-switch` words, WIDE redirect in SettingsPage, hand-written offline line in AccountPages, `functionError` twice, `noticeOf` and `useGroupsData` each naming two things.
- [ ] [figure-compound-major] (round 36) `inCompoundOnMajor` is used by no figure or row; remove it with the next schema migration (`figure-schema.ts`, database schema).
- [ ] [content-schema-places] (round 36) with the next schema migration: let a published or draft song hold places per movement (`layouts.*.movements`, `divisi.movements`), else such a song is refused. None has any today.
- [ ] [explore-past-100] (round 36) Explore lists the newest 100 public songs only; it says so since b678cfc34, real paging is still open; people are grouped by display name, so two people with one name become one. Page the list; filter and count by author id on the server. Two public songs today.
- [x] [movement-places] (round 35, 2027-01-02) a layout's moved signs, cues and a player's divisions belong to the whole song: each is applied in every movement, and a split leaves them where they were. Each movement gets its own (`LayoutFormat.movements`, `Divisi.movements`), with a saved-data step that copies today's to every movement.
- [x] [version-leftovers] (round 35, low) a pedal line and signs moved at a tick inside a version stay at their old place when the original gains a bar; words, lyrics staff and piano place of a version with its own staves when the original gains a staff.
- [x] [staff-name-movements] (round 35) renaming a staff, its clef or instrument changes the open movement only; a player added to a song is not added to a movement with a chosen list.
- [x] [scale-octaves] Scales, arpeggios and Barry Harris lines of two octaves or more start the hands two octaves apart (`leftHandBelow`). Find a primary source (exam board manual); if it says one octave, change it as Hanon was changed.

- [x] [crit-F4] P2: speaker icon means both Playback options and Audio in the Player
- [x] [crit-F8] P2: right answer key is blue, not green with a tick
- [ ] [crit2-3] Owner's yes: lesson 1 (published) teaches the keys with a staff only; a keyboard picture belongs beside it.
- [ ] [owner-q-words] Owner's yes: correct the word «буква» in the published Russian lessons.
- [ ] [owner-q-copy] Owner's answer: should "Add songs" be able to copy a song into a playlist instead of moving it?
- [ ] [owner-q-melody] Owner's answer: in tune-only songs, should "Original" start with the learner playing the melody?
- [ ] [crit-F9] P2: lesson 1 shows a staff before it is taught (published text: owner's yes needed)
- [ ] [crit-F10] P2: lesson 1 shows P8, semitones, consonance
- [x] [crit-F11] P2: Playback options: practice settings first, the rest folded
- [ ] [rare-file-ends] Very rare, last: removing time from inside a septuplet leaves a bar length MusicXML rounds (0.857 read as 0.844 beats); czerny-821-14 (groups of 15) differs after MIDI. Looked at again 2026-12-31: the file is written exactly; the bar's length itself (6/7 of a beat) cannot be written in notation. The only fix is to refuse Remove time inside a tuplet, which would also stop it for triplets, where it works: the owner's choice.
- [ ] [crit-F12] P2: songs have no level to filter by
- [x] [dorico-tie] tying drops the second note's articulations and word (kept: Dorico gives a tied note the first note's settings; ruling in score-editor.md)
- [x] [dorico-15] the 15 worth building, in order, then the rest of the list: ../piano-data/example-data/research/dorico/piano-trainer-comparison/DORICO_6_2_FUNCTIONS.md (read the manual's pages first where a chapter was judged by headings)
- [x] [audit-h1] P3: the Player's Versions h2 comes before the page's h1 (kept: the side panel is read before the page, and no level is skipped)
- [x] [audit-songs-dom] P3: laptop /songs builds 3,952 nodes, a 555 ms task in the dev build: measured on a real build at a quarter of the speed: 4,202 nodes, longest tasks 446 and 366 ms, so about 0.1 s on a laptop; left as it is
- [x] [crit-F18] P3: level rows on a laptop show no sign that they open
- [x] [crit-F19] P3: songs and playlists in opposite order on phone and laptop (kept: the laptop table has no end, so it comes last)
- [x] [crit-F20] P3: table sorted by last played though nothing was (kept: the arrow names the order in use; the first song played goes to the top)
- [x] [crit-F22] P3: Not set rows on built-in songs (kept: each row is where that detail is filled in)
- [x] [crit-F23] P3: note icon used for Practice
- [x] [crit-F25] P3: Up to date used for two things
- [x] [crit-F26] P3: ru Silent bars
- [ ] [crit-F27] P3: Songs to learn: en and ru differ. Owner's yes: the published playlist `learning-songs` is "Songs to learn" in English and «Песни для начинающих» in Russian. Recommendation: "Songs for beginners" in English, the Russian stays
- [ ] [second-pass] The areas again, starting with area 1, held to "What good means": trainers, admin, the Library, New player and comments sheets; none or one item; motion (2027-01-02: admin pages seen on laptop and phone, one fix, 813eece46; eight practice tools and the editor comments seen on both sizes, nothing to fix; left: the New player sheet, the Library)
- [ ] [frame-pictures] OWNER TO DECIDE: pictures on a page (Dorico's graphics frames). They need file storage for learners' pictures, and pictures in public songs would be public. Recommendation: a private Supabase bucket per learner, pictures left out of public songs at first.
- [ ] [asks-c-ask] (for the owner) Magnetic Layout: Verovio cannot switch placement off. "Dotted notes traces" (28 Dec 19:10): the dotted key, or the dotted staff lines behind the palette's signs? Should two movements share music?

- [ ] [review-1-37] The owner's to answer: should Notice get an orange "warning" look (the spec rules it, nothing uses it), or does the ruling go?
- [ ] [explore-key] (for the owner) The published "Fantaisie-Impromptu in C♯ Minor" still says E major: it was published on 2026-11-01, before imports read the key from the title (c9ab95c51). Publishing it again from a fresh import corrects it; the public row is not changed without the owner's word
- [x] [jam-missed] A Jam's missed chord is saved as a wrong one (`jam-run.ts`: a step is only clean, slip or pause), so Practice history says "Wrong notes" where the result said "Missed". Needs a new saved value, which the live app's `isRunStep` refuses: only with a release, not while the loop is on the design system
- [ ] [release-texts] Only with a release, since the live app reads the same rows: glossary `a-tempo` gets everydayWordIn en (how-to-practise/speed-plan says "at a tempo"); the interval-quality lesson's «два размера секунд» becomes «два вида секунд»; `privacy` sections/4 says Settings › Account › Privacy, now Settings › Privacy; `guide` sections/0/steps/0 says "Filters", now the Key button; `terms` sections/4 credits the Noto fonts, Geist (its licence) to be added; of the Noto fonts only Noto Music still ships. The same section credits the hands to Amazon's WebXR model, but MakeHuman's (CC0) are used. The About page's credits list (`credits`) needs Geist and Geist Mono in place of Noto Sans and Noto Serif. En and ru.
- [ ] [release-link-show] (with a release, published text) two lessons (chord-family, modal-harmony) say `show: chords` on a scale link that no page reads; once they are rewritten, drop `show` from the scale link in lesson-schema.ts and the link tag in tags.ts
- [ ] [release-arpeggios] Only with a release, and published lesson texts are the owner's to approve: the app now fingers the left hand 5-3-2-1-3-2-1 in D, A, E, B and F# major (Kelley's chart and Baylor's Piano Basics agree). Still saying 5-4-2-1-4-2-1 and "finger 4 crosses": `major-arpeggios/{d,a,e,b,f-sharp}-major` sections/2/blocks/1 (en, ru); `my-practice-plan/arpeggios` sections/3/blocks/0 says C D E F G A major all keep C's fingers.
- [x] [release-chords] Only with a release: a bar whose first chord symbol comes later is saved as `_@2-F@2` (eb44461be); the live app cannot open a song that has one until it is released, as with the short caesura.
- [x] [release-dividers] Only with a release: the database's `piece` schema has no `systemDividers` (added to the app on 2026-12-28), so publishing a built-in song that uses system dividers is refused. `npm run content -- schemas <migration.sql>` writes the schema; the 13 other kinds match the migrations. Not before, since the live app's own strict schema cannot read such a song.
- [ ] [lesson-fixes-45] (for the owner: published texts, round 45) `slash-chords`: D/F♯ (`F♯2 | A3 D4 F♯4`) says 3 | 1 5 1, should be 3 | 5 1 3; F/G says 5 | ♭7 9 11, should be 1 | ♭7 9 11. Patterns M4, M5, t1, t5 say "8th" where the rest say "eighth". Two-weeks days 10 and 13 use the old Russian name «Что за Друг» for «Что за Друга мы имеем» (the Russian catalog too).
- [ ] [content-baseline] (round 45) the migrations can't rebuild the database: the first rows (songs, lessons, courses, exercises, patterns) came from a seed script that is gone, and 28 content files stop on an empty one. Older files' version numbers differ from the live list. Either a baseline made from live, or leave it: needed only for a second database.
- [ ] [graded-marks] (round 45, low) seven graded pieces lack the mark for a bar that isn't counted, so bar numbers drift from the printed edition (bwv-anh-120, burgmuller-100-14, czerny-840-1, 2, 4, 6, 7); five lack courtesy accidentals (burgmuller-100-6, 8, 12, czerny-840-10, tchaikovsky-39-16). Unchecked by me.
- [ ] [fingers-between-staves] (round 46, low) with a melody staff over the piano, a stem of the melody can end on the top finger number of the piano's right hand (minuet-g bars 5 and 6): the staves need a little more room there. Measured 2027-01-02: 1 of 6 pieces, four places, all in minuet-g.
- [x] [fingers-off-the-staff] (round 46, low) finger numbers stand about a quarter space from the staff's outer line; Dorico keeps a whole space. Moving them out means moving the row of dynamics under them too (Burgmüller No. 4, bar 1: the 4 over *p*). Verovio has no margin of its own for finger numbers; `defaultTopMargin`/`defaultBottomMargin` would move every sign, so this needs a step of ours that moves the dynamics row along. Decided 2027-01-02: left. Moving them out runs them into chord symbols, tempo marks and the neighbouring staff, which Verovio has already stacked.
- [x] [grid-upbeat] (round 47) in the chord grid an upbeat takes a whole bar's place, so with four bars to a line every line starts one bar late in its phrase (amazing: 3, 4, 4, 4, 1). The upbeat should stand before the first line's four bars, on the screen (loop handles too) and on paper. Done 2027-01-02, 0790fee52.
- [ ] [lesson-asks] (for the owner: published lesson texts) Two questions ask for two chords but take only the second, so playing both as asked says "Not quite". Recommended: `sixteen-weeks`: "Today’s technique block in G: play the G major chord in first inversion." / «Технический блок в соль: сыграйте секстаккорд соль мажора.»; `pedal-change`: "C is still sounding. Play F, and change the pedal just after it." / «Ещё звучит C. Сыграйте F и смените педаль сразу после него.» And a shell voicing is «шелл» in `voicings` but «основа» in `minor-two-five-levels`: one word.
- [ ] [old-bar-files] The owner's to delete: `src/widgets/player/ui/ScoreBar.tsx` and `src/pages/score-editor/ui/EditorHeader.tsx` have no users since 2026-12-29; the safety check refused their removal. With them go the `score-bar` utility in `theme.css`, the `score-bar` button place and the export in `src/widgets/player/index.ts`.

## Parked

- Postponed on the owner's word (2026-12-18): the other 153 choir songs and the alto "O noapte sfântă".
- Ruled out for now: falling notes, mode guides, Harmonise a melody note, a Verovio fork, our own engraver, share-alike sources.
- Small leftovers found when the old plans were removed (2026-12-27): a shared playlist still writes a personal song as `kind: 'own'` (needs a migration, `content-model.md`); `LOWER_TAILS` and `onRaisedDegree` in `src/shared/lib/music/numerals.ts` are still written by hand; the old canvas kit has colours typed into its boards and private names shared between modules (goes with the old look); the choir score builder's refactor (its README). What the score editor, lessons and practice still lack is under "Not built yet" in their specs.
