# T6: one model for built-in and own, told apart by where it is saved

Owner: "one model with two different places to save" (A2), with one `ItemRef` (A5) and one `Collection` (A3).
Survey 2026-12-18 (Explore agent, checked against the code as each stage starts).

## Today

- Lesson: `OwnLesson extends Lesson` (only the id type differs), saved in `pt-own-lessons` v1.
- Course: `OwnCourse {id, title: string, line: string, look, lessons: string[]}`, unrelated to `Course`
  `{id, shelf, stage, title, line, summary: LocalText, weeks, lessons: Lesson[], songs, about?}`.
- Own ids by prefix: `own-lesson-N`, `own-course-N`, songs `my-N`, patterns `my-N` (clash), progressions `mine-N`,
  sheets `sheet-N`, folders `folder-N` in two stores (clash), voicings `voicing-N`.
- References are bare strings everywhere; the search palette writes `kind:id` text.
- Folders: `SavedFolder` (pt-library, songs), `LibraryFolder` + `Arrangement` (pt-practice-library), `OwnCourse`
  as a lesson folder, `SavedVoicing.folder` as a text label.

## Stages (one commit each; every saved-shape change gets a carry-forward step with a test)

1. **One course model.** `Course` gains `look?` and `owner: 'app' | 'me'`; an own course is a `Course` with
   `title`/`line`/`summary` as `LocalText` (the same text in both languages, as `ownTitle` already does),
   `shelf: 'mine'`, `stage` and `weeks` from its lessons. `pt-own-lessons` v1 → v2 carries each course forward.
   `OwnCourse` goes; the course pages read one type. Check: own-lessons store tests, course pages in the browser.
2. **One lesson and one course, one set of screens** (owner, 2026-12-18: "Didn't we choose to merge this?" — a
   folder move is not enough). `OwnLesson` and `OwnCourse` go: a lesson is a `Lesson`, a course a `Course`, each
   with `saved: 'app' | 'device'` derived from where it was read. `entities/own-lessons` folds into `lesson` and
   `course` (storage key `pt-own-lessons` stays: it is the device's place). One course page, one lesson page, one
   settings window and one editor serve both: `OwnCoursePage`, `OwnCourseSettings`, `OwnLessonSettings` and
   `OwnCourseEditor` merge into `CoursePage`, `CourseSettingsWindow`, `LessonSettingsWindow` and `CourseEditor`,
   showing edit/rename/delete where the item is saved on the device. Check: suite, Learn, a course, a lesson and
   the editor in the browser, for both kinds.
   2b. **The same for patterns, progressions and songs**: `OwnPattern`, `OwnProgression`, `OwnSong` become the one
   type of their kind with `saved`; the `my-N` clash between songs and patterns ends with `ItemRef` (stage 3).
3. **`ItemRef {kind, id}`** in `shared/lib` with `refKey`/`parseRefKey` (`kind:id`), used by the search palette
   first, then pattern favourites (`PatternRef` goes) and practice recent; each stored list carries forward.
4. **One `Collection`** `{id, kind, name, look, parent?, items: ItemRef[]}`: song folders and practice folders
   first (the `folder-N` clash ends because each holds `ItemRef`s), then voicing folders from text labels.
   Built-in song collections stay content rows of the same shape.

Not in T6: songs and progressions as one kind (T7).
