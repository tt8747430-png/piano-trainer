# Drops: the r61 research, the r63 takeaways and the r67 port plan

Every source line the fold did not keep in `design/specs/` or hand over in `research-and-port-chords.md`, one line per
line or block: source file (as it stood at git `f7e9ef0b9`, under `.scratch/r61/plan/`, `.scratch/r63/plan/` or
`.scratch/r67/plan/`), line range, the brief's reason class, the evidence. (a) a duplicate of text kept elsewhere,
the feedback log included, as the brief rules a finding that became a ruling; (b) a ruling a later ruling replaced;
(c) history of a design a kept ruling replaced; (d) a status or plan line for work verifiably done.
`research-and-port-check.py` reads this list.

## editor-voice-2.md

- `editor-voice-2.md`:9 · (c) · the "Today" heading over the state before F8 and F9, which the kept "Will build" and its "Built (2026-11-17)" lines replaced (`design/specs/score-editor.md`, F8 · Voice 2 on a staff)
- `editor-voice-2.md`:11-17 · (c) · the editor before F8 and F9 (no voice, no cross-staff); replaced by the kept Built lines and the code: `src/features/score-editor/model/draft.ts:81,83` (`voice?: 2`, `cross?: true`), commits 319ab2b83 (F8) and fae9b19f3 (F9); the log's "Loop round 61, Voice 2" and "cross-staff" (feedback-log.md:113-114)
- `editor-voice-2.md`:55-57 · (d) · the order of work, done: 319ab2b83 "F8: Voice 2 on the piano staves", fae9b19f3 "F9: cross-staff notes on the piano"; canvas `design/canvas/editor.py` draws Voice 2 and "Crossed to the lower staff"

## research-editor.md

- `research-editor.md`:82-93 · (a) · F5 became a ruling: feedback-log.md:105 ("Loop round 61 … (research F5…)")
- `research-editor.md`:95-104 · (a) · F6 became a ruling: feedback-log.md:106 ("Loop round 61 … (research F6…)")
- `research-editor.md`:106-114 · (a) · F7 became a ruling: feedback-log.md:107 ("Loop round 61 … (research F7…)")
- `research-editor.md`:116-125 · (a) · F8 became a ruling: feedback-log.md:113 ("Loop round 61 … (research F8…)")
- `research-editor.md`:127-134 · (a) · F9 became a ruling: feedback-log.md:114 ("Loop round 61 … (research F9…)")
- `research-editor.md`:136-144 · (a) · F10 became a ruling: feedback-log.md:108 ("Loop round 61 … (research F10…)")
- `research-editor.md`:146-151 · (a) · F11 became a ruling: feedback-log.md:28 ("Loop round 61 … (research F11…)")
- `research-editor.md`:153-159 · (a) · F12 became a ruling: feedback-log.md:109 ("Loop round 61 … (research F12…)")
- `research-editor.md`:161-167 · (a) · F13 became a ruling: feedback-log.md:112 ("Loop round 61 … (research F13…)")
- `research-editor.md`:169-177 · (a) · F14 became a ruling: feedback-log.md:110 ("Loop round 61 … (research F14…)")
- `research-editor.md`:190-196 · (a) · F16 became a ruling: feedback-log.md:110 ("Loop round 61 … (research F16…)")
- `research-editor.md`:207-213 · (a) · F18 became a ruling: feedback-log.md:110 ("Loop round 61 … (research F18…)")
- `research-editor.md`:215-225 · (a) · F19 became a ruling: feedback-log.md:111 ("Loop round 61 … (research F19…)")
- `research-editor.md`:227-234 · (a) · F20 became a ruling: feedback-log.md:26 ("Loop round 61 … (research F20…)")
- `research-editor.md`:236-245 · (a) · F21 became a ruling: feedback-log.md:29 ("Loop round 61 … (research F21…)")
- `research-editor.md`:247-254 · (a) · F22 became a ruling: feedback-log.md:27 ("Loop round 61 … (research F22…)")
- `research-editor.md`:256-263 · (a) · F23 became a ruling: feedback-log.md:31 ("Loop round 61 … (research F23…)")
- `research-editor.md`:265-272 · (a) · F24 became a ruling: feedback-log.md:30 ("Loop round 61 … (research F24…)")
- `research-editor.md`:25-31 · (c) · F1's "Today", the editor before the change; replaced by the kept F1 "Change" (`design/specs/score-editor.md`), built in e5587c708
- `research-editor.md`:53-54 · (c) · F2's "Today", the editor before the change; replaced by the kept F2 "Change" (`design/specs/score-editor.md`), built in e5587c708
- `research-editor.md`:64-67 · (c) · F3's "Today", the editor before the change; replaced by the kept F3 "Change" (`design/specs/score-editor.md`), built in be47399cb
- `research-editor.md`:76-78 · (c) · F4's "Today", the editor before the change; replaced by the kept F4 "Change" (`design/specs/score-editor.md`), built in be47399cb
- `research-editor.md`:184-186 · (c) · F15's "Today", the editor before the change; replaced by the kept F15 "Change" (`design/specs/score-editor.md`), built in e5587c708
- `research-editor.md`:202-203 · (c) · F17's "Today", the editor before the change; replaced by the kept F17 "Change" (`design/specs/score-editor.md`), built in e5587c708
- `research-editor.md`:274-278 · (d) · F25, the stale strings deleted in e5587c708 ("Unused palette strings deleted"): `palette.hide`, `palette.show`, `palette.asList`, `palette.asGrid` are gone from `src/shared/i18n/locales/en/editor.ts` (grep = 0), and its `selectors.ts` line went in the same commit
- `research-editor.md`:288 · (d) · the glossary review's one change is made: `src/shared/i18n/locales/ru/editor.ts:494,606` read "Разрыв системы"; the rest keeps ours, as the line says
- `research-editor.md`:291 · (d) · the shortcut files were design input for F3–F14, all built: be47399cb (F3, F4) and the log's Loop round 61 rulings, feedback-log.md:105-114

## research-player-songs.md

- `research-player-songs.md`:13-21 · (a) · Player item 1 became a ruling: feedback-log.md:428 ("Loop round 61, Wait mode waits for keys"); built 31ca07b34
- `research-player-songs.md`:23-31 · (a) · Player item 2 became a ruling: feedback-log.md:429 ("a Wait pass's score and best (research items 2, 4)") and :288 (Played through ported from its board)
- `research-player-songs.md`:35 · (c) · item 3's "Today", the machine before the change; replaced by the kept item 3 (`design/specs/player-pace-and-settings.md`), built in c88f3661d
- `research-player-songs.md`:41-50 · (a) · Player item 4 became a ruling: feedback-log.md:429 ("one hardest-bars rule with the takes'")
- `research-player-songs.md`:54-57 · (c) · item 5's "Today", the ladder before the change; replaced by the kept item 5 (`design/specs/practice-exercises-quiz.md`), built in 11e15e1bc
- `research-player-songs.md`:67-69 · (c) · item 6's "Today", the clock before the change; replaced by the kept item 6 (`design/specs/player-pace-and-settings.md`), built in 428f787eb
- `research-player-songs.md`:80 · (c) · item 7's "Today"; replaced by the kept item 7 (`design/specs/player-pace-and-settings.md`), built in c88f3661d
- `research-player-songs.md`:98-105 · (a) · Player item 9 is the ruling feedback-log.md:406 ("The tempo belongs to the metronome, in BPM with − + Tap and its marking, Score tempo to go back."), quoted in the item; built in c88f3661d ("the tempo's Tap and marking")
- `research-player-songs.md`:109 · (c) · item 10's "Today"; replaced by the kept item 10 (`design/specs/player-pace-and-settings.md`), built in c88f3661d
- `research-player-songs.md`:115-123 · (a) · Player item 11 carries out the ruling feedback-log.md:387 ("Modes are Wait and Play only, no Follow"), quoted in the item; the code went in c88f3661d ("Interpret (follow) removed from the code")
- `research-player-songs.md`:125-129 · (a) · Player item 12 carries out the ruling feedback-log.md:401 ("The metronome is Flat's: one Off · Count-in · On choice"), quoted in the item; the dead value went in 70cff3314 (settings version 51)
- `research-player-songs.md`:133 · (c) · item 13's "Today"; replaced by the kept item 13 (`design/specs/player-pace-and-settings.md`), built in c88f3661d
- `research-player-songs.md`:138-145 · (a) · Player item 14 became a ruling: feedback-log.md:287 ("A Wait pass counts its pauses (loop round 62, research item 14…)"); built a3fe80947
- `research-player-songs.md`:147-150 · (a) · Player item 15 became a ruling: feedback-log.md:430 ("a lesson done from a good pass (research item 15)")
- `research-player-songs.md`:178 · (a) · the heading of the Songs findings, every one of which the log holds or replaced (below)
- `research-player-songs.md`:180-184 · (a) · Songs item 1 became a ruling: feedback-log.md:568 ("Recently played says one progress and one clock (research Songs 1, 2)")
- `research-player-songs.md`:186-195 · (a) · Songs item 2 became a ruling: feedback-log.md:568
- `research-player-songs.md`:197-202 · (a) · Songs item 3 became a ruling: feedback-log.md:569 ("Level reads the learner's own level (research Songs 3)")
- `research-player-songs.md`:204-213 · (a) · Songs item 4 became a ruling: feedback-log.md:570 ("search reads what the learner wrote about a song (research Songs 4)")
- `research-player-songs.md`:215-221 · (b) · Songs item 5 (a Genre section in Sort and filter) replaced by feedback-log.md:668, 2026-11-17 ("All songs sorts as R72's SORTMENU; the filter page, place chips and laptop tree gone")
- `research-player-songs.md`:223-229 · (b) · Songs item 6 (sort by Level) replaced by feedback-log.md:668, 2026-11-17: the sorts are "Last played · Title · Composer · Added", and "the Key and Level filters went with the board"
- `research-player-songs.md`:231-237 · (a) · Songs item 7 (Recently added) became the ruling feedback-log.md:668 ("… · Added", "a learner's song keeps when it came in ("Not started · Added today")"); `LIBRARY_SORTS` holds `added` (`src/entities/library/model/types.ts:97`)
- `research-player-songs.md`:239-250 · (a) · Songs item 8 became a ruling: feedback-log.md:679 ("one search and one list of words (research 8, 9)")
- `research-player-songs.md`:252-261 · (a) · Songs item 9 became a ruling: feedback-log.md:679
- `research-player-songs.md`:263-280 · (a) · Songs item 10 became a ruling: feedback-log.md:681 ("takes judged by the beat (research 10)")
- `research-player-songs.md`:282-288 · (a) · Songs item 11 became a ruling: feedback-log.md:682 ("Your practice shows Wait mode (research 11)")
- `research-player-songs.md`:290-296 · (a) · Songs item 12 became a ruling: feedback-log.md:680 ("Learning is what was played (research 12)")
- `research-player-songs.md`:298-303 · (a) · Songs item 13 (both directions) became the ruling feedback-log.md:668 ("then Ascending · Descending (Title and Composer start A to Z, the dates newest first)")
- `research-player-songs.md`:305-308 · (a) · Songs item 14 decided in feedback-log.md:561 ("research Songs 14 and 15 not built: … a window of time would be a second control")
- `research-player-songs.md`:310-316 · (a) · Songs item 15 decided in feedback-log.md:561 ("a "From Explore" row on the copy would say it twice")

## research-theory.md

Its §1 and §2 (l.1-350) and §3.4's fixture rows (l.416, l.419) are handed over verbatim in `research-and-port-chords.md`.

- `research-theory.md`:368-370 · (d) · §3.1 plan 1, done in 25520e82e ("Theory kernel: keyOfNotes moved in"): `src/shared/lib/music/key-of-notes.ts`
- `research-theory.md`:414 · (a) · the mode patterns became the ruling feedback-log.md:1544 ("Loop round 61, modal progressions (research 3.4): … Dorian i–IV–v–i, Lydian I–II–vii–I and Phrygian i–♭II–III–i … Mixolydian and Aeolian already had theirs"); built 982061ff5
- `research-theory.md`:418 · (d) · Chordio's 135 spellings are the parser's test fixture, done in 3cc77d124 ("Chordio's 135 spellings read as their tones")
- `research-theory.md`:430 · (d) · done in d2e707461 ("Music tests: expect maj7, as the chord table writes it")
- `research-theory.md`:431-432 · (d) · done in 3cc77d124 ("One implementation of a chord: read every symbol by the builder's grammar"; "the finder, the editor's Chord mode, the chord-sheet reader … share one chord")
- `research-theory.md`:433-434 · (d) · done in e85bd7c0f (the foreign bass and its rank, the full 13th, the five qualities, three readings at most, the cases as tests) and 3cc77d124 (two or more alterations in brackets, `C6(9)/E`)

## research-takeaways.md

Its l.17 (Chords' Build chord) and l.25 (spans the app) are handed over verbatim in `research-and-port-chords.md`.

- `research-takeaways.md`:1 · (d) · the title of the R63 takeaways, decided in 0018a247c ("R63 spec: the research takeaways decided"); every item is placed (rulings in `profile.md` and `player-runs.md`, the rest under each area's "Decided against")
- `research-takeaways.md`:3 · (a) · the canvas link, kept in `design/specs/player-editor-port.md:3` and `design/specs/practice-overview.md:14`
- `research-takeaways.md`:5 · (a) · the heading, which each target spec carries: `design/specs/profile.md:5`, `design/specs/player-runs.md:3`
- `research-takeaways.md`:9 · (a) · a near-duplicate of the r61 Rejected rows kept in `design/specs/player-pace-and-settings.md`, Decided against: "Interpret / AI Tempo … Tiny Instrument "chase the notes / falling notes"", "Live timing colours …", "Cursor modes …"
- `research-takeaways.md`:11 · (a) · a near-duplicate of its own l.15, kept in `design/specs/profile.md` ("Decided against the rulings, not built"), whose items follow it into each area's "Decided against"
