# T6: one model per kind, read through one repository

Owner, 2026-12-18: "one model with two different places to save"; "Didn't we choose to merge this?"; "Will you
also refactor the names?"; "Why do we still have this? OwnItemRows OwnDeleteGroup"; "Make proper refactoring
without these legacy leftovers, backwards compatibility, or other workarounds."

## The end state

The rulings as they stand are in `piano-data/specs/content-model.md` (one type per kind, catalog and personal
places, a repository per kind composed at `app/composition-root.ts`, screens ask `editing(id)` / `making`, no
own/my/mine/made names). What follows is the order and what is left.

- **Ids:** one `ItemRef {kind, id}` wherever an item is referenced; personal ids are `<kind>-N` per kind, so songs
  and patterns no longer share `my-N` and progressions lose `mine-N`. Saved data and progress keys move to them by a
  tested carry-forward step per store (a migration, not a compatibility layer). The `pt-own-lessons` key and the
  `own_lessons` table are renamed in the same stage (the table by a migration deployed with main).
- **Collections:** one `Collection {id, kind, name, look, parent?, items: ItemRef[]}` for song folders, practice
  folders and voicing folders.

## Order (one commit per finished kind; the suite, lint and a browser check of both places before each)

1. Lessons and courses: done (a6ef127c2).
2. Patterns: done (a0b07b687, merged 2956c0538). Chord sheets' saved list renamed (9a9ae50b3).
3. Progressions: done (53df95c12, merged 50f93c65e).
4. Songs: done (f400e494a, merged 93d662dc6). The "Made by you" screen is gone (080225983).
5. `ItemRef` for every stored reference (favourites, recent, folders, search), with the id migration.
6. One `Collection` (song folders, practice folders, voicing folders).

Not in T6: songs and progressions as one kind (T7).
