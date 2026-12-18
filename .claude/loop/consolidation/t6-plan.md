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
5. Songs: no personal list left (218f87914).
6. Per-kind ids, with the id migration (in progress). New ids: `lesson-N`, `course-N`, `song-N`, `pattern-N`,
   `progression-N` (folders `folder-N` and sheets `sheet-N` already are). Every save that holds one moves forward by
   a tested step, telling the kind by its field: pt-own-lessons (lesson and course ids, course lesson lists, lesson
   bodies' piece/pattern/lesson refs; the key becomes pt-personal-library), pt-pieces (songs, the per-piece maps,
   song versions' params.pattern), pt-history (moment keys), pt-patterns (ids, favourites), pt-practice-library
   (progressions, favourites, recent, arrangements: accompaniment holds patterns, progressions holds progressions),
   pt-library (folder songs, home, favourites, archive, trash, songLooks, songDetails), pt-progress (step ids
   lesson:/course:/piece:, practised, songs, lessons, holds; history hrefs; run keys that hash a pattern id cannot be
   rewritten and keep their old key), pt-views (/play/my-N paths, pattern params), pt-takes (pieceId),
   pt-diagram-inversions (piece keys). The cloud tables keep one document per save, versioned, so the steps carry the
   cloud copy too. Admin create paths refuse the five personal shapes. Written now, applied only with the next deploy
   to main (the owner's call; the live app still reads the old names): the own_lessons table and pt-own-lessons key
   renamed to personal_library / pt-personal-library, and public_items.source_id (my-N, pattern/my-N) rewritten.
7. One `Collection` (song folders, practice folders, voicing folders), after step 6 lands (same saves). Today three
   shapes: song folders (`SavedFolder {id, parent, name?, look, songs}` plus home, archive, trash in pt-library);
   practice folders (`LibraryFolder {id, name}` plus `placed` item→place and `sequence` per place in each
   arrangement of pt-practice-library); voicing folders (a folder name on each voicing). End state, in
   entities/library: `Collection {id, kind: 'songs' | 'exercises' | 'accompaniment' | 'progressions' | 'voicings',
   name, look?, parent: id | null, items: readonly string[]}` (items in order, ids of that kind). The catalog's
   collections (song collections, exercise and pattern groups, progression styles) are read as Collections too, so a
   library screen shows one list of collections whoever made them; the learner's are `folder-N`. What stays per
   library is view state, not folders: home, archive and trash for songs; order, names and hidden for practice
   places. Each store moves by a tested step (folders → collections; placed/sequence → each collection's items; a
   voicing's folder name → a voicing collection). One kit part shows a collection row for every library.
   Screens keep the canvas's behaviour (boards Voicings, Progressions, Accompaniment, Songs): a voicing collection is
   made by typing a new name in Move to folder and is dropped when its last voicing leaves; practice and song
   folders are made with New folder and stay when empty. The change is in the model, not in what the learner sees.

Not in T6: songs and progressions as one kind (T7).

## After T6 (owner, 2026-12-18)

A code-review agent reviews everything from T1 to T6 (`main..develop`); its findings are fixed; the full suite and
the build pass; the database migrations are applied; develop is merged to main.

### Review of T1-T6 (2026-12-18): findings and fixes
1. bug: missing personal lesson/course edit routes open the catalog draft editor (router courseEditRoute, lessonEditRoute) — after the id merge.
2. bug: pattern screens hold a stale repository (use-player, progression/walk/chromatic players, PatternCard, AccompanimentRows, PlayCards, NotationPanel) — fixing now.
3. data risk: course lesson edits rebuild the list from resolved lessons and drop unresolved refs — after the id merge.
4. data risk: v1 personal course save with no line drops the course (steps 1-2) — after the id merge.
5. rule: findLesson duplicates ensureContent — fixing now.
6. rule: Prettier on 17 files — fixing now.
7. dead: use-item-row-actions.ts. 8. dead: 33 learn.personal keys. 9. dead: knip exports — fixing now.
