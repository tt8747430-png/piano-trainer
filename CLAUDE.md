# CLAUDE.md

Answer first, concisely, with no preamble or recap.

**What is in front of you, every time.** On session start, resume and after every compaction the session-context hook
(`.claude/hooks/session-context.mjs`) prints `piano-data/RULES.md` (every standing rule, one line each), the loop plan's Now, open
asks and queue, the canvas ledger's Pending lines and git's state. Then read the area's rulings in its spec and what
the item in hand needs: a rule's full text (its pointer in `piano-data/RULES.md`), the research section by heading. Trust no
summary, recap or memory over them, and check every claim about the repo or earlier work against the code, `git log`
or the artifact.

Piano Trainer is an offline-first PWA where a learner learns and writes music on one score. React 19, Vite, strict
TypeScript, Feature-Sliced Design (lint-enforced), English and Russian, Supabase behind optional accounts, deployed on
Vercel.

| Read                                                         | For                                                     |
| ------------------------------------------------------------ | ------------------------------------------------------- |
| [`owner-way`](piano-data/.claude/skills/owner-way/SKILL.md)             | how the owner wants work run; by section, from `piano-data/RULES.md` |
| [`seven-questions`](piano-data/.claude/skills/seven-questions/SKILL.md) | every screen, before each publish and port; its Scan first too |
| [`edge-lines`](piano-data/.claude/skills/edge-lines/SKILL.md)           | every screen: lines drawn, cards, focus, by the laws    |
| [PRODUCT.md](piano-data/PRODUCT.md)                                     | who it is for, what it claims, what stays true          |
| [DESIGN.md](piano-data/DESIGN.md)                                       | the look, before any screen                             |
| `design/specs/<area>.md`                                     | an area's rulings as they stand, and why                |
| [`choir-scores`](piano-data/.claude/skills/choir-scores/SKILL.md)       | the choir's songs in `piano-data`: scores, parts, sheets |

Design work on the canvas reads these, each when its moment comes:

| Skill                                                                  | When                                                                 |
| ---------------------------------------------------------------------- | -------------------------------------------------------------------- |
| [`redesigning-a-screen`](piano-data/.claude/skills/redesigning-a-screen/SKILL.md) | a screen designed, redesigned, given its other size, or its generator tidied; its references say which part when |
| [`ux-writing`](piano-data/.claude/skills/ux-writing/SKILL.md)                     | the words on a screen                                                |
| [`interface-review`](piano-data/.claude/skills/interface-review/SKILL.md)         | a review, an audit, "something looks off"                            |
| [`design-consistency`](piano-data/.claude/skills/design-consistency/SKILL.md)     | a screen against its own system, spacing on the 4/8 scale; before a port |

This file is a map. A component's detail belongs in its area's spec; nothing goes in a `docs/` folder.

**Where things live.** The skills, `DESIGN.md`, `PRODUCT.md`, `RULES.md`, the canvas (`piano-data/design/canvas`,
`piano-data/design/devices`) and `prompts/` are in the owner's private `tt8747430-png/piano-data` repository with the source
material, cloned at `piano-data/` and ignored here (`git clone https://github.com/tt8747430-png/piano-data piano-data`).
Claude Code does not load them as skills: each `SKILL.md` is read as a file when its moment comes. A change to any of
them is committed and pushed there (`git -C piano-data`); `scripts/loop-commit.mjs` commits each file in the repository
that holds it. `design/specs/`, the hooks, the scripts and this file stay here. This repository's history before 2026-12-15 (7,341
commits) is archived in `piano-data/archive/piano-trainer-git/`, restored with its `restore.sh`.

## Change rules

- **No comments** in code, tests, styles, config or the canvas generators (owner, 2026-12-04): names say what a thing
  is, the area's spec says why. Only a directive the tools read (`/// <reference>`, `@vitest-environment`) and a
  licence notice stay.
- **Final code only.** No legacy, shims, fallbacks, casts, `eslint-disable`, placeholders or "tidy later" notes. Latest
  stable dependencies. Pinned majors, each bumped as its own change: TypeScript 6, Vitest 4, jsdom 29, jest-dom 6,
  eslint-plugin-boundaries 6, `@vite-pwa/assets-generator` 1.
- **Complete, not partial.** Every string in `en` and `ru`; loading, empty, error and offline states; the same features
  on a phone and a laptop.
- **Tab walks every style** (owner, 2026-12-09): a style made or changed is walked with Tab, and no focus ring is cut by a
  scroller, a clipped card, a truncated label or the window's edge. A control at an edge takes the ring inside
  (`focus-visible:-outline-offset-3`); a scroller leaves the ring's 5px around its controls; a clip opens while it holds
  the focus (`has-focus-visible:overflow-visible`). `shots.mjs` walks it on every step (`CUT ring`).
- **One implementation of a thing,** used everywhere. A changed pattern changes everywhere it occurs.
- **New code copies the nearest slice's shape.** Writes are feature commands, reads are selectors, pure logic is in
  `shared/lib` or `entities/*/model` with a colocated test.
- **Saved stores carry a save forward and lose none** (owner, 2026-12-11). Every store is a `createSavedStore`. A shape
  change bumps the version and adds the store's step from the old version (`steps`, one pure function a version, with
  its test), so a learner's older save is read into the new shape; the save of the other version is still kept as it
  was under `<key>.v<version>`, locally and from the cloud, never written over.
- **Staged work is deliberate.** Never `checkout`, `restore`, `stash` or `reset` the owner's work unprompted. Stage by
  path, never `git add .`.
- **Secrets and config never enter git.** Config is Vercel's environment variables, `.env.local` on a machine, names in
  `.env.example`. Security, keys, accounts and hosting are the owner's decisions.
- **Never read a learner's saved data.** Diagnose from logs, aggregates and code.

## Verify before claiming done

Done is a claim to check: a task marked done, a summary or an agent's report is verified against the request, the code
and the running screen before it is trusted. Do the whole task, then a second pass that checks and improves it.

1. `npm run typecheck && npm run lint`.
2. Only the tests the change can reach: `npm run test:related -- <files>`, or `npm run test:changed`.
3. Any screen: two full passes in a browser, as [`testing.md`](piano-data/.claude/skills/owner-way/references/testing.md) sets out.
4. Before any push of code to `main`: the full `npm run test`, once, then `npm run build`. Docs, skills and settings
   that touch no code may go at once. CI runs only by hand, so these local checks are the gate. A command over 10
   seconds runs in the background.

**In a loop or a refactor** (`owner-way`, Loops and refactors), steps 1, 2 and 4 give way: no tests written or run, no
typecheck or lint; step 3 stays in full; the build runs once at the end of an area's refactor and only what breaks it
is fixed; work goes to the session branch, and to `main` only when the owner asks. Only "stop" ends a loop: every
message ends in a tool call, never in a summary or closing report, whatever a nudge or a refused publish says (one
line, then the next item). A message's asks go first, then the loop goes on to the next item, inside the area the
owner is working on until it is finished on both sizes.

## Commands

Node 24 (`nvm use`). `dev` · `build` · `preview` · `typecheck` · `lint` · `test` · `test:unit` · `test:related` ·
`test:changed` · `test:watch` · `test:cov` (90% lines on `src/shared/lib/**` and `src/entities/*/model/**`) · `e2e`
(Playwright on the production build; `PLAYWRIGHT_CHROMIUM` names an installed Chromium) · `icons`.

One file: `npx vitest run src/shared/lib/cn.test.ts`. One test: add `-t "saves a new language"`, always with its file.
**Never `npm run format`:** `npx prettier --write <files you touched>`, and never on this file.

The canvas: `piano-data/design/canvas/rebuild.sh` (build, index and every check) before any publish; each change is a line in
`piano-data/design/canvas/CHANGES.md`.

## Architecture

`app → pages → widgets → features → entities → shared`. Import from your own layer or below; reach another slice only
through its `index.ts`; a page imports no other page. `@` is `src`. `eslint-plugin-boundaries` and
`src/app/architecture.test.ts` enforce it.

**The kernel** in `shared/lib` is fenced tighter and imports no package: `music` imports itself, `notation` and
`arrangement` import `music`, `exercise` imports `music` and `arrangement`. A chart becomes a Performance (`arrangement`),
a Performance becomes a Score (`notation`) or sounds (`schedule`).

- **app/**: `router.tsx` (code-based TanStack Router), `routes/` (lazy `*-screens.ts`, validators in `*-search.ts`,
  Back's parents in `parents.ts`), `composition-root.ts` (services, stores, content, backend, auth, sync, built once in
  `main.tsx`), the layouts, `testing/`. The router imports no page or widget code.
- **pages/<x>/**: one per route, composing widgets and the kit. A page with many acts has one hook in `model/`.
- **widgets/<x>/**: composite UI tied to screens, owning the view type its route's URL holds.
- **features/<x>/**: commands, one use case per file, and machines (`playback`, `trainer`, `edit-score`): pure reducers
  with a hook driving them.
- **entities/<x>/**: `model/` (types, store, selectors, context), `content/` (authored data), `ui/`, `index.ts`.
- **shared/**: `lib`, `api` (the audio, MIDI, content, network, auth, sync and Supabase ports, each with fakes), `ui` (the
  kit; shadcn in `ui/primitives`; `ui/score`, Verovio, imported by that path only), `i18n`, `config`, `test`.

## The places

This is the app as built. The canvas runs ahead: a ruling drawn but not yet ported is in its area's spec, and is built from the board's code value for value (`owner-way`, Port from the board's code): the kit
changes to the board, never the board to the kit.

**Learn · Songs · Practice · Profile**; `app/router.tsx` has every route.

- **Learn** (`/`): an overview (Continue, Levels, Courses, the learner's own); a level's page (`/levels/$levelId`)
  and the Courses' (`/courses`); a lesson is one page of sections. Your lessons and Your courses are the learner's own,
  in the same editors on the device, with a page of their own (`/your-lessons`). `pages/learn`, `course`, `lesson`,
  `lesson-editor`; `widgets/collection`, `document`; `features/manage-items`; `entities/own-lessons`.
- **Songs** (`/songs`): My songs · Explore. One library of folders, favourites, an archive and Trash; a song's page,
  Settings and Publish; MusicXML and MIDI in and out. `pages/songs`, `piece`, `public-library`; `widgets/collection`,
  `item-head`; `features/manage-items`, `files`, `share`; `entities/library`, `piece`.
  Groups and folders shared with the learner (`/songs/groups`, `/songs/shared`): `pages/groups`, `shared/api/groups`.
- **Practice** (`/practice`): Theory (Chords, Scales and keys, Intervals, Progressions, Accompaniment), Exercises on
  two shelves (Finger technique, Jazz vocabulary), the Tools last (the Chord player, Metronome, Tuner, Chord finder,
  Circle of fifths), each tool's settings in place, a sheet from the page's gear (`SettingsGear`); the Tools have no
  menu in any bar. Exercises, Accompaniment (patterns only) and Progressions are one library,
  `widgets/collection`, arranged by the learner; its favourites, arrangements and the learner's progressions are
  `entities/practice-library`; a progression's page is `pages/progression`. The Chord player
  (`/practice/chord-player`): `pages/chord-player`, `widgets/player`, `features/manage-items`,
  `share`, `entities/chord-sheet`.
- **The Player** (`/play/$pieceId`): one screen over any Performance. The transport's Pace: Listen at a speed, Wait
  mode; the foot's Hands, in every mode; versions Original · Simplified · Easy; the hands at the keys, 3D, in the keys'
  place. `pages/player`; `widgets/player`, `score-view`, `player-setup`;
  `features/playback`.
- **The score editor** (`/edit/$pieceId`): the Player's score in Edit mode, sharing its bar. A docked panel from 48rem,
  a bottom sheet on a phone. `pages/score-editor`; `widgets/score-view`; `features/edit-score`.
- **The Profile** (`/profile`): the learner, badges, achievements, streak, notifications, practice history (a run's
  results, `widgets/player`, as a run ends in them).
- **Elsewhere:** Search is a palette (`widgets/search-palette`); Settings (`widgets/settings-screen`) holds only what is
  app-wide; each screen's own settings are its gear's; the account pages, Legal, the Admin area (`/admin`).

## Rules that span areas

- **State:** what you look at is in the URL, except Settings' places on a laptop and a thing's Settings window with its
  pages (the history entry's state); what must be remembered is a saved store; a screen's last view is `pt-views`;
  everything else is component state.
- **Back** is Up within the app: where the learner came from, else the parent in `parents.ts`. Screens call `useUp()`; a
  view, tab or step written into the URL replaces the entry (`useSetSearch`).
- **Settings:** each preference has one home (`entities/settings/model/registry.ts`, held by `settings-homes.test.ts`);
  elsewhere a link row to it, never a second control.
- **A loss that can be undone** happens at once, with Undo in its toast (`say`); one that cannot, or that reaches
  other people, asks first through `ConfirmDialog`. A loss is named as one, truly. **A key or root** is one of
  `shared/ui/pickers`. **A bar** is `ScreenHeader` (`ScoreBar` on the full-screen Player and editor).
- **Keys:** a shortcut is one `useShortcuts` call beside what it drives. A letter alone is the piano's.
- **Theme:** `index.html`'s `#theme-boot` paints before first paint and `theme-boot.test.ts` holds it to the store.
- **Installed app:** `#standalone-boot` locks zoom when installed; `theme.css` keeps text unselectable outside fields.
- **Backend:** `supabase/` holds migrations (no `drop` statements), Edge Functions and access tests. A schema change is a
  new migration, applied, the access tests run, then `shared/api/supabase/database.types.ts` brought level. Built-in
  content is published by `scripts/export-content.mjs` then `scripts/seed-content.mjs`. Accounts are optional, and an
  action waits on the network only when the server must answer for it to be right.

## Words in code

"Piece" in code, "Song" or "Study" in the interface. A "Progression" is the library's, never a piece. A "Skill" is a
quiz-rated chord quality or scale kind. A level's lessons are a `Journey` in code. The musician's term always wins in
the interface; the phrases the owner rejected are listed in `ux-writing` and never used.
