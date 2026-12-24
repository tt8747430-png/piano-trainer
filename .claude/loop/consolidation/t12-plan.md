# T12 — Routes, widgets and features to one implementation each

Source: tasks.md T12 [B1–B3]; consolidation plan.md B1–B3; research
`piano-data/example-data/research/_shared/COMPONENT_ARCHITECTURE.md` §9 (15 rulings, from MuseScore's ADRs, Dorico,
Sibelius, Flat). Starts after T8b merges (it changes `widgets/player`, `features/manage-items`, `features/share`).

Today (2026-12-20): 43 page folders; `pages/score-editor/ui` holds 87 files; 12 widget and 12 feature folders; the
twins `SheetLine`/`EditSheetLine`, `RunResults`/`TrainerRunResults`, `ChordName`/`FoundChordName` in 8 files; an editor
action such as "tie" is spelled in 5 view files (`ScoreMenu`, `NoteKeys`, `EditorSheet`, the shortcut list,
`shortcuts.ts`) beside its handler.

Every step moves all callers and deletes the old code in the same commit (ruling 15); old names renamed in the same
pass (CLAUDE.md). One commit per step, its own tests, Prettier on touched files.

## Steps

1. **The editor's command registry** (rulings 1–5, 12) — done 2026-12-20 (61f7269e9, 0563d636d): about 265
   commands from 157 declarations in `features/edit-score/model/commands.ts`; spec `piano-data/specs/score-editor-commands.md`. `features/edit-score/model/commands.ts`: one declaration per
   command (id `score/tie`, label keys, icon, keys by scope, the `EditorAction` it dispatches, `state(editor) →
   { shown, enabled, checked, reason }`); aliases for fixed arguments (triplet, voice 2). The menu, toolbar, rail,
   context menu, action search, shortcuts help and keyboard all read it; views call `dispatch(id)` only. Tests: every
   command has en and ru labels; no key bound twice in one scope; each view lists from the registry; undo entries
   carry the command's label.
2. **The twins: none left to merge** (read 2026-12-20). `ChordName` builds a chord (root, type and inversion
   pickers) while `FoundChordName` shows what the chord finder heard: two jobs. `RunResults` sums up a played song
   (bars, pauses, mistakes by bar, tempo retry) while `TrainerRunResults` sums up a quiz round (accuracy, time,
   streak, missed questions): two data shapes. `SheetLine` (player) and `EditSheetLine` (editor) share only the
   wrapper and the score view; the overlay, caret, selection and scrolling differ. A mode prop would join them
   without removing duplication, so they stay apart (ruling 6 is met: each is one implementation of its own job).
3. **The editor's panels leave the page** (ruling 7): properties, notation, layout, players and movements panels to — done 2026-12-20 (dfb04ec3a): pages/score-editor/ui 87 → 13 files; panels in widgets/score-panels (properties, layout, players, palette, takes, dialogs); canvas and on-score input in widgets/score-view; editor context in features/edit-score. Line → system renamed in code (dd30cea69).
   `widgets/score-panels/*`; canvas and on-score input to `widgets/score-view`; state and commands stay in
   `features/edit-score`. `pages/score-editor/ui` keeps only composition (target under 15 files). Check: cycles and
   boundaries clean, the editor's browser tests pass on phone and laptop.
4. **Properties built from the selection** (ruling 8): sections chosen by what is selected; a row is a switch plus a
   control; off stores nothing. — met, read 2026-12-24: `PropertiesPanel` picks its groups from the chosen notes,
   mark or span, each row is a switch plus a control, and off dispatches the clear action, so nothing is stored.
5. **Routes: no collapse** (read 2026-12-20). 96 routes lead to 92 different screens: each route is already one
   kind of screen. The two shared components (`PiecePage`, `SectionPage`) serve two item kinds, each with one home:
   a song under `/songs/…`, a study under `/practice/accompaniment/studies/…` (its route refuses anything else). A
   collapse to about 15 would move routing into switches inside pages, change every URL and lose the router's types,
   for no duplicate removed, so the B1 target is withdrawn. The one-page route files that only re-exported a page are
   deleted (2026-12-20).
6. **Settings declared beside their slice** (ruling 11) — done 2026-12-24: every setting is declared once, typed, in
   `widgets/settings-screen/model/find-settings.ts` (its words, its choices, its page, whether it needs an account);
   the search on the laptop's dialog and on the phone's Settings page is generated from it and finds a setting by its
   name, its choices or its group. The pages themselves stay hand-built: 9 pages of 1 to 8 rows with different
   controls, where a generator would need an escape hatch for most rows.
7. **Features' inner duplicates** (B3): three favourites become one, the removes with Undo one, the three sharing
   backends one `shares` table keyed by `ItemRef` (migration, backup first, apply as it lands).
   Done 2026-12-20 (a4535405a): one favourites model (`shared/lib/favourites.ts`, one heart control, one row action)
   for songs, exercises, progressions and patterns; every remove with Undo goes through `sayUndo` with `common:undo`.
   Read 2026-12-20: the three sharing backends are `public_items` (the public library), `shared_playlists` (a
   playlist shared with a learner group) and `shared_chord_sheets` (a chord sheet shared by link); `ItemRef` is still
   unwritten (references are per-purpose strings such as progress's `StepId`), and it is born with the `shares`
   table. Also found: two group models, `groups` + `group_members` (admin-made audiences for content) and
   `learner_groups` + `learner_group_members` (learners' own groups). Joining them changes who can read what (RLS),
   so it waits for the owner's word (security).
8. **Fewer links between entities** (owner, 2026-12-20: "two-line files with nothing but exports"). The 37
   `entities/*/@x/*.ts` files are FSD's cross-import API, kept by the lint rule; each one is a link from one entity to
   another, and two-way links (`book` ↔ `piece`) mean the two are one model or a third owns what both need. Step:
   list every link, then merge or move until no two entities import each other and each remaining `@x` file is a
   link the model needs. Also delete `app/routes/groups-screens.ts` (one page) once the playlist rename is in.
   Done 2026-12-20: book → piece one-way (50458eae2), practice-library → progression-library one-way (7598910eb), the
   stale `pattern/@x/chord-sheet.ts` deleted, library ↔ piece and library → course gone (the cover look moved to
   `shared/ui/cover-look.ts`, a42f400e3), `groups-screens.ts` deleted. No two entities import each other; 32 `@x`
   files left, each one-way.

9. **One `Collection`** (A3) — done 2026-12-20. Three types shared the name. The library's `Collection` is the one
   model for playlists, exercise and voicing folders and the built-in song collections (`catalogSongCollections`
   already turns each built-in collection into one, items as ids). Piece's type is the built-in source they are made
   from, now `SongCollectionSource`; book's is the content row's schema type, now `CollectionRow`.

Size: about as large as T9+T10+T11 together (owner's question, 2026-12-19). Steps 1, 2, 3, 5 and 7 can be built
without the owner; step 4 goes through the canvas.
