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
2. **Fold `entities/own-lessons` into `lesson` and `course`.** The store becomes "the learner's lessons and
   courses" in `entities/lesson` and `entities/course` (`@x` where one needs the other); the template code moves to
   `course`. The storage key stays `pt-own-lessons` (where it is saved is the only difference). `OwnLesson` becomes
   `Lesson`; `isOwnLessonId` stays as the "saved on this device" test. Check: typecheck, suite, Learn and the
   lesson editor in the browser.
3. **`ItemRef {kind, id}`** in `shared/lib` with `refKey`/`parseRefKey` (`kind:id`), used by the search palette
   first, then pattern favourites (`PatternRef` goes) and practice recent; each stored list carries forward.
4. **One `Collection`** `{id, kind, name, look, parent?, items: ItemRef[]}`: song folders and practice folders
   first (the `folder-N` clash ends because each holds `ItemRef`s), then voicing folders from text labels.
   Built-in song collections stay content rows of the same shape.

Not in T6: songs and progressions as one kind (T7).
