# Where the skills come from

Every skill in this folder, its source and licence. `CLAUDE.md`, `DESIGN.md` and the owner's rulings win over any
outside skill (`owner-way`); where a merged skill's text disagrees with them, a note beside it says which rule wins.
Installing a skill from outside the repo is the owner's decision (`owner-way`, Whose decision). The Firecrawl CLI's
skills are user-level, installed by the cloud environment's setup script, not in this folder.

## The owner's own

`owner-way`, `seven-questions` (with Scan first), `edge-lines`, `redesigning-a-screen` (with
[on-our-canvas](redesigning-a-screen/references/on-our-canvas.md), the canvas mapping the design skills below share).

## Pasted by the owner, rewritten for the canvas (2026-11-10)

Nine design skills the owner pasted into the session, written for Figma. Their source and licence were not stated in
what was pasted; ask the owner before sharing them outside this repository. Each was rewritten for the Design canvas
(the Figma mechanics replaced by the generator, the kit and the runtime checks) and keeps its own rules.

| Pasted as                                           | Now                                                                  |
| --------------------------------------------------- | -------------------------------------------------------------------- |
| Balise UX Writing                                   | `ux-writing`                                                         |
| Review the interface as one system                  | `interface-review`                                                   |
| Design System Consistency, AI Design System Checker | `design-consistency`                                                 |
| Spacing Audit                                       | `design-consistency/references/spacing-audit.md`                     |
| iOS app design                                      | `redesigning-a-screen/references/screen-design.md`                   |
| a senior UI/UX product designer role (macOS)        | `redesigning-a-screen/references/screen-design.md`, The stance       |
| UI State Expander                                   | `redesigning-a-screen/references/states.md`                          |
| Mobile From Desktop                                 | `redesigning-a-screen/references/phone-from-laptop.md`               |
| Layer Cleanup                                       | `redesigning-a-screen/references/board-cleanup.md`                   |

## From outside

Copied from each repository's default branch; each folder keeps its licence.

| Skill | Holds | Source | Licence |
| ----- | ----- | ------ | ------- |
| `ui-craft` | all web motion (`motion.md`: build, choreograph, performance, vocabulary, find, audit, remove, review), polish, a fast deslop pass, Apple-style motion, a native-feeling phone app, worst-case data, accessibility, picking a library | emilkowalski/skills (c8a7962: `animate`, `choreograph`, `animation-performance`, `animation-vocabulary`, `find-animation-opportunities`, `improve-animations`, `remove-animations`, `review-animations`, `emil-design-eng` with `ui-cheatsheet.md`, `apple-design`, `mobile-native`, `break-ui`, `pick-ui-library`); github.com/jakubkrehel/make-interfaces-feel-better (35545ea); github.com/ibelick/ui-skills (97dea9e: `baseline-ui`, `fixing-accessibility`) | MIT |
| `grill-with-docs`, `code-review`, `tdd`, `prototype`, `research`, `domain-modeling` | | github.com/mattpocock/skills v1.3.2 (4ae2317); `code-review` holds superpowers' `requesting-code-review`, `prototype` holds Emil's `prototype` (as `prototype-variants`) | MIT (`LICENSE-mattpocock-skills.txt`) |
| `systematic-debugging`, `writing-skills` | | github.com/obra/superpowers; `systematic-debugging` holds Matt Pocock's `diagnosing-bugs`, `writing-skills` his `writing-for-agents`. The superpowers plugin is off, so these copies are the ones that load | MIT |
| `impeccable` | the design skill for every visual change; its four agents are `.claude/agents/impeccable-*.md` | impeccable, v4.8.0 | Apache 2.0 |
| `shadcn` | | github.com/shadcn/ui | not stated in the folder |
| `vercel-composition-patterns`, `web-design-guidelines` | | github.com/vercel-labs/agent-skills | MIT, where the skill states one |
| `humanizer` | | github.com/blader/humanizer | MIT |
| `vite-react-best-practices` | | github.com/claudiocebpaz/vite-react-best-practices | MIT |

## Removed

- **2026-11-13** (owner: "remove the duplicates and unneeded things and old stale versions"): `agentation`,
  `agentation-self-driving`, `improve-ui`, `grill-me`, `grilling` (folded into `grill-with-docs`), `to-spec`,
  `to-tickets`, `to-issues`, `implement-spec`, `triage`, `wizard`, `ask-matt`, `wayfinder`,
  `setup-matt-pocock-skills`, `to-questionnaire`, `teach`, `finishing-a-development-branch`, `using-git-worktrees`,
  `subagent-driven-development`, `dispatching-parallel-agents`, `test-driven-development`, `using-superpowers`,
  `diagnosing-superpowers` (and the superpowers plugin turned off), `deploy-to-vercel`, `before-and-after`,
  `autoship`, `workflow`, `remotion-best-practices`, `core`, `react`, `review`, `design-an-interface`, `understand`
  and `understand-*`, `fixing-motion-performance` (a duplicate of `animation-performance`).
- **2026-12-03** (owner: "remove all that is not needed and old and merge all the needed skills … remove the
  duplicates"): `stageshow` (marketing pictures, not app screens), `ask-sonner` (the app has no Sonner),
  `ui-skills-root` (needs its CLI), `component-canvas`, `create-canvas` (the canvas is the generators in
  `design/canvas/`), `create-design-md` (`DESIGN.md` is amended in place), `fixing-metadata`, `pr` (no pull
  requests), `retro`, `wait-what`, `implement` (needs an issue tracker). Merged, each source kept verbatim as a
  reference: the eight motion skills into `animate`; eight UI-craft skills into `ui-craft`; `diagnosing-bugs` into
  `systematic-debugging`, `requesting-code-review` into `code-review`, `improve-codebase-architecture` into
  `codebase-design`, `prototype-variants` into `prototype`, `writing-for-agents` into `writing-skills`. The Codex copies
  (`.agents/`, `.codex/`, `skills-lock.json`) are gone: this folder is the skills' one home.
  Each skill keeps only what Claude Code reads: the Codex metadata (`agents/openai.yaml`) and `humanizer`'s repository
  scaffolding (plugin manifests, issue templates, CI, changelog, maintainer notes, install README) are gone; its
  `SKILL.md` and `LICENSE` stay.
- **2026-12-03, later** (owner, from the skill-use stats on their Mac: "remove these 11 … and also remove all the
  duplicates … and merge some skills that we need"): never used, `brainstorming`, `building-components`,
  `codebase-design`, `executing-plans`, `writing-plans`, `handoff` (with `prompts/handoff.md`),
  `receiving-code-review`, `resolving-merge-conflicts`, `verification-before-completion`, `writing-guidelines`,
  `vercel-react-view-transitions`; copies of the Vercel and Supabase plugins' skills, `knowledge-update`,
  `vercel-cli`, `supabase`, `supabase-postgres-best-practices`, `vercel-react-best-practices`. Merged: `animate` into
  `ui-craft`, its text kept verbatim as `references/motion.md` and its job files in `references/motion/`.
