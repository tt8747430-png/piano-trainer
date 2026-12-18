# Cleanup audit, 2026-12-18 (commits e2e95a4e4..HEAD)

Owner: "check from the previous tasks what you refactored and what is still left … names … refactorings … legacy
leftovers … workarounds … backwards compatibility. Everything must be clean." Each line is fixed, then struck.

## A. Built-in/own merge (T6, lessons and courses): done in a6ef127c2 (pushed under the subject "x" by mistake; rewording it needs a force-push, which is the owner's call), except the saved ids/key/table (ItemRef stage) and the separate screen (T6b)

- device/types.ts: OWN_* constants and own* helpers → renamed in the 2026-12-18 sweep (check none left)
- saved ids `own-lesson-N`/`own-course-N`, storage key `pt-own-lessons`, Supabase table `own_lessons` → rename with a carry-forward step (ItemRef stage), migration for the table
- device/store.ts: ownLesson()/ownCourse() readers, "Own lesson" message, `own-lessons/` report path, `own` set; `?? { en: '', ru: '' }` for a bad line
- device/context.ts: context named 'OwnLessons'
- device/selectors.ts: CourseLesson.own, deviceCourseLessons; `summary: record.line` (one field for both shapes: device record becomes a CourseRecord)
- manage-items: bothLanguages(name) overwrites the other language on rename → write the current locale only
- save-course.ts: `?? was.title`/`?? was.line` silently keeps the old value → return failure
- DeviceCourseEditor: line uses the title helper; locals own/ownById/mine
- LessonEditor `kind: 'own'`, LessonEditorPage `own`
- CourseEditor branches to two editors: name the split honestly (app draft / device store) or merge
- LessonPage `own` locals, `own.toOwn`; CoursePage `own.course`
- CourseSettingsWindow `course.look ?? DEFAULT_COURSE_LOOK`; course-look.ts `?? 'sky'`
- saved fold key 'learn.own'; learn-view OwnShown/OwnSort/OwnLibraryView
- search palette ownLessons/ownCourses/OwnCourse; composition-root/router/App `stores.ownLessons`
- `/your-lessons`, YoursPage, YOURS_DEFAULTS, readYoursSearch → name for what it lists ("Made by you")
- i18n learn `own:` block (newOwn duplicates new; lessonFailed hardcodes 80) → `item.*`/`madeByYou.*`
- test names "own lessons"; PRODUCT.md, design-review testing.md mention pt-own-lessons

## B. Data moved to JSON/rows: done (4257d3156, 17beee0f4, 30ba9ed38, c5a74df3e, 37c7c3310). Kept by decision: the `X = string` id aliases (they name what a string holds), badge/milestone id lists (icons and names are keyed by them), HANON_NUMBERS (the book's range), the patterns style family (the app makes those styles). Left for D: instruments found by display name (with the staff-name shape).

- `X = string` aliases left from unions (TempoWord, ChordQuality, ScaleKind, Expression, SectionKind, ExerciseGroup/Shelf, StyleFamily, ProgressionStyle, FingeringTable)
- SheetSectionKind = SectionKind; chord-sheet-text.ts second lookup KINDS, redundant isSectionKind, `?? 'verse'`; app-data.ts isOneOf(SECTION_KINDS)
- five `{en, ru}` word types → one LocalText
- tempo-words id→word adapter
- marks.ts EXPRESSION_GROUPS written out per group
- badges/milestones id and figure lists repeat goals.json
- HANON_NUMBERS hardcoded 1..20 (figures live in the row)
- unused exports: DOCUMENT_IDS, Credit, AppDocument, DocumentId; group re-exports; isChordQuality, isScaleKind, isExpression, isTempoWord, TempoTerm, Paired
- books.ts SHELF_TILES/GROUP_PAINT keyed by row ids with fallbacks → tile and paint in the group row
- 'patterns' style family special case → row flag
- course SHELVES still TS list + i18n → group rows
- scripts/content/canvas.mjs reads removed SHELF_GROUPS/GROUP_PAINT/practice.exercises.groups (broken)
- make-song.ts Voice/VoiceId/VOICE_IDS/voiceInfo name instruments; dead `dorico`/`sung` fields; score-editor instruments.ts matches by display name
- legal tab.* duplicates privacy/terms titles

## C. Fallbacks that hide missing data: done (d5b754ea0)

- name lookups `?? id` (tempo words, qualities, scales, marks, section kinds, groups, progression styles) → throw like entry()
- documentOf(...)?.x ?? [] on About, Legal, Guide
- fingering.ts melodic special case → a field in scales.json

## D. Song versions (T1): done (d2384b362). Kept by decision: StaffName = LocalText | string is two meanings, not two versions of one shape (an app-given name in both languages; a name printed in an imported score, in its one language), and instruments are recognised from printed names because imported scores only have those.

- StaffName = LocalText | string (two shapes) → one shape + step
- published-version lookup written twice; `?? t('version.level.original')`
- learner's version called "own" (use-song-versions, PlayCards, player.ts group.own)

## F. Learner-made own/my/mine outside these commits: done as refactors, not renames. Patterns (a0b07b687), progressions (53df95c12) and songs (f400e494a, 218f87914) read through one repository each and no screen asks where an item is from; chord sheets' list is sheets (9a9ae50b3); the Made by you screen is gone (080225983). Renames only, because nothing was split: folders' PersonalFolderId (401ad8a8e; the real fix is the one Collection, T6 step 7), the Songs view library/explore (55039f065). Left for the id stage (T6 step 6, in progress): the saved ids own-lesson-N, own-course-N, my-N, mine-N and the shared-folder format's kind 'own'.

- chord sheets: my-sheets.ts, mine, selectMine, saveAsMine
- ownSongs; OwnFolderId/ownFolderId/OWN_FOLDER_ID/OWN_LOOK; OWN_ID (pattern, piece, practice-library); ownSongsAddedLongAgo
- save-own-pattern.ts, delete-own-pattern.ts; songs-search view 'mine'; accompaniment 'mine'
- i18n: practice mine/noneMine/mineEmpty/makeOwn/ownPlace; music patternShelf.own, patternPart.yours; songs views.mine
- MadeSong / parseMadeSong / useMadeSong / madeSongSchema (songs written in the editor): rename with the songs step
