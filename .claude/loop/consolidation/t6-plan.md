# T6: one model for built-in and own, told apart by where it is saved

Owner, 2026-12-18: "one model with two different places to save"; "Didn't we choose to merge this?"; "Will you
also refactor the names?"; "Why do we still have this? OwnItemRows OwnDeleteGroup"; "Make proper refactoring
without these legacy leftovers, backwards compatibility, or other workarounds."

## The end state (every kind is taken all the way here in one pass)

- **One type per kind:** `Lesson`, `Course`, `Pattern`, `Progression`, `Piece`, `Collection`. No `Own*` type,
  no `PatternRef`-style union of two id kinds.
- **Where it is saved is a field**, `saved: 'app' | 'learner'`, set when the item is read. Nothing else tells the
  two apart. **One API per kind** (`useCourses`, `useCourse`, `saveCourse`, `createCourse`, `deleteCourse`,
  `duplicateCourse`, `renameCourse`; the same for lessons and every other kind) routes by `saved`; the store that
  holds the learner's items is a private detail of its entity: not exported, no `Learner*`/`Device*` name outside it.
- **One screen per kind and per job:** one page, one settings window, one editor (two save paths behind it, named
  for the place: app draft or device store), one library list. The settings window shows the actions the item's
  place allows (device: name, duplicate, cover, delete with undo; app: share, publishing, editor delete).
- **One kit part per job:** `ItemRows` (name, duplicate, children) and `DeleteGroup` (one danger row; an app item
  asks to confirm first) in `shared/ui`. No own-only component.
- **Names:** no `own`, `my` or `mine` meaning "made by the learner" anywhere in code, ids or i18n keys. (`own`
  meaning "its own", as in `ownTempo`, is a different word and stays.) Actions say where they write:
  `createDeviceLesson`, `deleteDeviceItems`. The "Made by you" screen's parts are named for it (`PersonalLibrary…`).
- **Ids:** one `ItemRef {kind, id}` wherever an item is referenced; device ids are `<kind>-N` per kind, so songs
  and patterns no longer share `my-N`. Saved data and progress keys move to them by a tested carry-forward step
  per store (a migration, not a compatibility layer: the old shape is not read anywhere else afterwards).
- **Collections:** one `Collection {id, kind, name, look, parent?, items: ItemRef[]}` for song folders, practice
  folders and voicing folders.

## Architecture (owner, 2026-12-18: "proper separations like the SOLID principles … the app doesnt care where the

course comes from it just needs a course")

The app already wires ports at the composition root (`AuthGateway`, `CloudSync`); each kind gets the same shape.

- **A port per kind, in its entity** (dependency inversion): `CourseRepository` with `courses()`, `course(id)`,
  `subscribe(listener)` and `actions(course)`; the same for lessons (`LessonRepository`), then patterns,
  progressions, pieces. Screens and widgets depend on the port only, through `useCourses()`, `useCourse(id)` and
  `useCourseActions(course)`, given by a provider the composition root fills.
- **Sources behind the port** (open/closed): a `CourseSource` reads and, if it can, writes one place. Two exist
  today: the app's content (`contentCourses`) and the learner's saves (`savedCourses`, over the courses store).
  `composeCourses(sources)` merges them into one repository; a third place (a shared or group library) is a new
  source, not a change to any screen.
- **What a course allows, not where it is from** (interface segregation, Liskov): `actions(course)` returns only
  the operations its source supports (`rename`, `duplicate`, `setLook`, `remove`, `reorder` …); a screen shows a
  row when the operation is there. No screen reads `saved` or an id prefix. Editors' publishing stays a feature
  (drafts) the app source exposes as an action for editors.
- **One reason to change each** (single responsibility): the entity holds the model and the port; each source
  holds its place's reading and writing; features hold the user actions that combine several stores (delete with
  progress and undo); the composition root decides which sources exist.
- **The domain difference that stays:** a course either contains its lessons (an app course's `course/lesson`
  rows, progress per course) or lists lessons that live on their own (a learner's course, progress per lesson).
  That is the course's `lessons` shape, named for what it is, not for who made it.

## Order (one commit per finished kind; the suite, lint and a browser check of both places before each)

1. Lessons and courses — done so far: one `Lesson`, one `Course` with `saved`, one course page, settings window
   and lesson settings, `entities/own-lessons` folded into `course/model/device`. Left: `ItemRows`/`DeleteGroup`,
   the device course record as a `CourseRecord`, the "Made by you" screen parts, the action names, the `own.*`
   i18n keys.
2. Patterns (`OwnPattern`, `PatternRef`, `my-N`).
3. Progressions and chord sheets' saved lists (`OwnProgression`, `mine-N`).
4. Songs (`OwnSong`, `my-N`, `isOwnSongId`).
5. `ItemRef` for every stored reference (favourites, recent, folders, search), with the id migration.
6. One `Collection` (song folders, practice folders, voicing folders).

Not in T6: songs and progressions as one kind (T7).
