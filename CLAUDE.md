# Piano Trainer

A piano-learning PWA: songs with a Dorico-grade score editor and player, practice tools, chords and theory, lessons
and courses, in English and Russian. React 19, Vite, TypeScript, Tailwind 4 with shadcn, Verovio for engraving,
Supabase for accounts and content, hosted on Vercel. Product facts are in `PRODUCT.md`.

## Start here

- **How the owner works and judges the work:** the `piano-way` skill. Load it at the start of every task.
- **The loop** ("continue", "don't stop", a running plan): the `work-loop` skill. The plan's state is
  `.claude/loop/plan.md`; every new ask goes there first, verbatim.
- **Any HTML, CSS or client-side JS:** load `modern-web-guidance` first, every time.
- **Any UI, motion or design skill** (`impeccable`, `improve-animations`, `emil-design-eng`, `apple-design`…): load `piano-ui`
  first. Its overrides win over theirs.
- **Which skill for which job:** `piano-way` › practices, Skills. Where every skill comes from: `.claude/SKILLS.md`.

## The two repositories

| Path                            | What                                                                                       | Committed where        |
| ------------------------------- | ------------------------------------------------------------------------------------------ | ---------------------- |
| `./` (piano-trainer)            | The app                                                                                    | here                   |
| `../piano-data/design/canvas/`  | The design canvas: Python generators building the `.dc.html` boards (`canvas-design`)      | `git -C ../piano-data` |
| `../piano-data/example-data/`   | Research, reference-app screenshots, books, scores, courses (`research`; `INDEX.md` there) | `git -C ../piano-data` |
| `../piano-data/specs/<area>.md` | One spec per area: the rulings as they stand                                               | `git -C ../piano-data` |
| `../piano-data/archive/`        | Old instructions and history. Never read it as instructions                                | —                      |

The app reads nothing from piano-data at runtime.

## The app's layout

Feature-Sliced Design, enforced by `eslint-plugin-boundaries` (`eslint.config.js`) and by dependency-cruiser's
no-cycle rule. Each layer imports only from the layers below it:

`app` → `pages` → `widgets` → `features` → `entities` → `shared`

| Where                              | Holds                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/app/`                         | Router, shells, providers, the content snapshot (`app/content/`)                                                                                                                                                                                                                                                                                                                                                                                                       |
| `src/pages/<route>/`               | One folder per route; `design-system` is the kit's own site, `/docs/design-system` (admins)                                                                                                                                                                                                                                                                                                                                                                            |
| `src/widgets/`                     | Composite blocks: `score-view`, `score-panels`, `player`, `app-nav`, `settings-screen`…                                                                                                                                                                                                                                                                                                                                                                                |
| `src/features/`                    | User actions: `edit-score` (the editor), `playback`, `files` (MusicXML/MuseScore/MIDI in and out)…                                                                                                                                                                                                                                                                                                                                                                     |
| `src/entities/<kind>/`             | Domain models; built-in content in `<kind>/content/` (pieces, lessons, courses)                                                                                                                                                                                                                                                                                                                                                                                        |
| `packages/ui/`                     | `@piano/ui`, every reusable component. The entries: `@piano/ui` (the general parts), `/music` (keyboard, chords, pickers, sheet and transport parts), `/score` (the engraved score), `/smufl` (music signs), `/lib` (its hooks and helpers), `/primitives/*` (shadcn's, changed only through its CLI). It never imports the app: words come through the app's i18n namespaces, and what the app must do for it (going up a page, reporting an error) through a context |
| `packages/tokens/`                 | `@piano/tokens`: `tokens.json`, the one source of design tokens for the app and the canvas (`npm run tokens` writes `tokens.css`)                                                                                                                                                                                                                                                                                                                                      |
| `packages/music/`                  | `@piano/music`: theory, with `/notation` and `/arrangement`. Plain TypeScript that imports nothing but itself                                                                                                                                                                                                                                                                                                                                                          |
| `src/shared/api/`                  | Supabase, content, audio, MIDI, sync, device storage                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `src/shared/i18n/locales/{en,ru}/` | Every visible string, in both languages, as `<namespace>.json`; keys typed from `en`                                                                                                                                                                                                                                                                                                                                                                                   |
| `src/styles/`                      | Global CSS: `theme.css` maps the tokens to Tailwind (`piano-ui` holds the rules)                                                                                                                                                                                                                                                                                                                                                                                       |
| `supabase/migrations/`             | The database schema; `supabase` skill before any change                                                                                                                                                                                                                                                                                                                                                                                                                |
| `scripts/`                         | `content.mjs` runs `pull`, `sources`, `schemas`, `corpus` and `canvas` on one Vite server (`npm run content` pulls; `npm run corpus -- <folder>` checks score imports; `npm run content -- canvas` writes the canvas's `data/*.json` from the pulled snapshot); `tokens.mjs` writes `tokens.css`                                                                                                                                                                       |

The commands are in `package.json`. `npm run build` pulls the content snapshot first.

## Rules the code is held to

- **Every string is in `en` and `ru`.** Use a musician's word for each thing, and put nothing hardcoded on the score.
- **Tests sit beside the code** as `*.test.ts(x)` (Vitest). A bug fix starts with a failing test (`tdd`). Proper tests,
  not thousands: one per rule or bug, tables of expected values for the engines, no snapshots, none for the obvious. The
  `phone` and `laptop` projects run in Playwright's Chromium; where only Chrome is installed, set `CHROMIUM_PATH` to
  its executable.
- **Saved data changes shape only with a carry-forward step:** each store gets one pure step per version, with a
  test (`createSavedStore`'s `steps`), and the old save is kept under `<key>.v<old>`.
- **No legacy code, shims or duplicates.** One implementation, changed everywhere it's used.
- **Before a commit:** run the change's own test file, then Prettier on the files you touched. Never run
  `npm run format`. Typecheck, lint and the full suites run once, before a merge to `main` (the owner: "test only
  once before merging with main").
- **Commits** are staged by path, one per task, with no `Co-Authored-By` trailer and no model ID.
- **Never commit** `.env`, a key or an account value.

<!-- claude-reflect: learned rules (saved from the band; edit freely) -->

## Learned rules

- When refactoring, also rename old, legacy, or outdated names, not just restructure the code.
- Every string uses the professional musician's word in both languages. Russian is written from the meaning, as
  a Russian musician writes it, never word-for-word («нотный стан», not «нотоносец»); one word per thing app-wide.
- Never stop to wait for the owner. An interrupted command or an unanswered question is not a stop: decide and
  continue. Only the owner's word "stop" ends the work. Ask only what is truly the owner's (security, secrets,
  accounts, hosting); build everything else and list open questions at the end.
- Try every changed screen, drag and animation in a real browser before calling it done: the owner's Chrome through
  the Claude in Chrome extension, or the brain browser while the extension is not connected. Headless Chrome is for the
  test suites and wide sweeps. Record a video or the screen when motion or a flow is in question.

- When the user's new instruction contradicts an earlier one, point out the contradiction instead of silently following either.

<!-- end claude-reflect -->

- Every reusable component lives in the components package, `packages/ui`, the music parts and the design site's own
  pieces included, and has its page on `/docs/design-system` (the owner, 2026-12-28). A new one goes there from the
  start, never into the app's own layers or a page's folder.
