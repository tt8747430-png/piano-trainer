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
  `createDeviceLesson`, `deleteDeviceItems`. The "Made by you" screen's parts are named for it (`MadeByYou…`).
- **Ids:** one `ItemRef {kind, id}` wherever an item is referenced; device ids are `<kind>-N` per kind, so songs
  and patterns no longer share `my-N`. Saved data and progress keys move to them by a tested carry-forward step
  per store (a migration, not a compatibility layer: the old shape is not read anywhere else afterwards).
- **Collections:** one `Collection {id, kind, name, look, parent?, items: ItemRef[]}` for song folders, practice
  folders and voicing folders.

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
