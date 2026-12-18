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

   **Design (2026-12-18, reworked after the owner's `isPersonalCollectionId` question).** No code tells catalog
   from personal by an id's shape; screens ask a collections repository what a collection allows.
   - Model, `entities/library/model/collection.ts`: `Collection<K> {id, kind, name: LocalText, look?, parent,
     items}` is what a repository lists; `SavedCollection<K>` (name as typed) is the learner's saved record.
     `readCollection` (the one sanitiser; it alone tests the `folder-N` id, as `isFolderId`, unexported beyond the
     model), `nextFolderNumber`, `folderId`, `itemsMoved`, `collectionHolding`.
   - Repository, `model/collections.ts`: one per kind (`CollectionRepositories`), built like the item
     repositories (`composeSources`), composed in `app/composition-root.ts` with the catalog source first (song
     collections; exercise groups; pattern shelves; progression styles: no editing) and the learner's source
     second (editing: rename, setLook, remove, hold; making: create). `CollectionsProvider`, `useCollections(kind)`,
     `useCollectionEditing(kind, id)`, `useCollectionMaking(kind)`. Sources: `voicingCollectionSource`,
     `practiceCollectionSource(store, kind)`, `songCollectionSource(store, songs)` (features/manage-items, over the
     folder edits; it lists archived learner folders too).
   - Saved collection lists hold only the learner's collections. How the learner moved or ordered items in a
     catalog group is that library's view state: practice `placed` and `sequence` (catalog places only), songs
     `placements {id, parent, items}` plus `folderOrder` (where each catalog collection sits and the songs held
     there). Archived song folders are learner collections or placements.
   - Permissions take what a thing allows: `can(actor, act, { editable })`, `editable` from the collections or the
     songs repository's `editing(id)`. The song shelf has no `builtIn`; practice places have no `builtIn`.
   - Steps (unreleased, folded into the same versions): pt-voicings v1 → v2 (folder names → voicing collections;
     two saved collections of one name merge); pt-practice-library v5 → v6 (folders → collections, placed and
     sequence kept for catalog places only, so an item a catalog place merely lists stays home); pt-library v10 →
     v11 (learner folders → collections, catalog ones → placements, the shelf order → folderOrder).
   - No kit part: the three screens do not draw a shared folder row, so the UI is left alone.

Not in T6: songs and progressions as one kind (T7).

## After T6 (owner, 2026-12-18)

A code-review agent reviews everything from T1 to T6 (`main..develop`); its findings are fixed; the full suite and
the build pass; the database migrations are applied; develop is merged to main.

### Review of T1-T6 (2026-12-18): findings and fixes
All fixed: 1 missing personal edit routes show not found (c2b3546bf, repository.missing); 2 a repository read in a
memo follows its items (4fcc4aa0e); 3 a course's lesson list is edited as saved (6fdfcfdf9); 4 a v1 course without a
line is kept (d62128ec8); 5 one onDevice check (fa5ac8d23); 6-8 Prettier, the unused hook and 35 keys (000171430);
9 unused exports and one isChurchMode (23c8f7627). Also: the kit menu test that failed on main too (21d0300e1).
A second review covers what the first did not: the id migration (e217cdcc1) and the T1-T5 data moved to JSON.

### Deploy checklist (owner's go, 2026-12-18)
1. Client switched (846d2529a): store key pt-personal-library (moved from pt-own-lessons), sync table personal_library.
2. Before applying: compare live `pg_get_functiondef('public.push_documents'::regproc)` with the migration's; back up
   the public_items rows the second migration rewrites (piano-data/archive/backups/database/2026-12-18-personal-ids/).
   Done: the live function's body matches 20261105130000 (same md5); 2 published songs (my-3, my-4) backed up
   (piano-data 47942b7), no published pattern has an old id.
3. Full suite (unit, laptop, phone) and `npm run build` pass on develop.
4. Apply 20261218170000_personal_library and 20261218170100_public_items_personal_ids; check the table, policies,
   publication and the rewritten rows.
5. Push develop to main; check the Vercel deployment and the live app (lessons sync, a published song opens).

### Second review (ids e217cdcc1, T1-T5 data), 2026-12-18
Before the deploy:
1. public_items migration aborts on unique (author_id, source_id) if a song-N row already exists; usePublish
   matches old-shape rows from old devices nowhere. Fix: skip conflicts in SQL; usePublish renames mine() ids.
2. shared_chord_sheets.style keeps pattern:my-N and takeOnline/openLink write it back. Fix: rename on read; migrate
   the column in the deploy.
3. personal_library keeps own_lessons_pkey and own_lessons_user_id_fkey: rename both.
4. Old personal URLs (/play/my-3, /lessons/own-lesson-2…) show not found. Fix: redirect via renameHref in the root
   beforeLoad.
After:
5. sectionKindNamed maps imports differently since the lists merged (Outro, Part 2, Verse-1, Chorus (x2), Pre Chorus).
6. goals.json milestones check only the count; require every MILESTONE_IDS id.
7. Ids from JSON typed as string (ChordQuality, ScaleKind, Expression, SectionKind, TempoWord, InstrumentId).
Part B values all matched origin/main.
Decided: 1 and 3 fixed in the migrations (conflicts skipped; constraints renamed, names checked live); 2 the
migration rewrites shared_chord_sheets styles (0 rows today). No client shims for devices still on the old version
(they update on next load) and no redirects for old personal-item bookmarks (4): no compatibility code, by the
owner's rule. 5 fixed (dc30e9512), 6 fixed (79e3ba092). 7 (literal id types from JSON) is not done: cleanup audit B kept the `X = string` aliases by decision, so the data lives in JSON only; the readers throw on an unknown id, and the scan found no typo.
Collection agent: stopped at the usage limit (worktree agent-a8b76cdc23330f3be, work saved, uncommitted); resume it.

### Next main deploy (after Vercel's limit)
Apply 20261218180000_content_romashki_numerals.sql 20261218190000_content_section_marks.sql and 20261218200000_content_bar_meter_key.sql (in that order) together with the push to main (the live reader reads the old tokens until then); then `npm run content` locally.
