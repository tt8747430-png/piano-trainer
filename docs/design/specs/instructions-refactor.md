# The instructions, refactored: read what bears on the work, always

Owner, 2026-12-10: "how would you refactor this list of items to read or compact or merge this and how would you
refactor the hook to read always the relevant things"; "imrpove also further and further refactor of these and better
plan and things like this".

## Today, measured (2026-12-10)

- After a compaction the hook asks for about 750 KB (~190k tokens) to be read in full: `CLAUDE.md`, owner-way and five
  references, ux-writing, seven-questions, the area's feedback-log section, the spec's rulings, the research index and
  the Flat and Dorico research (134k tokens alone). Done in practice: ~53k tokens, research only searched, the editor
  spec read to line 205 of 2,246, the log to line 266 of 5,114.
- The same rule lives in several places (the loop's rules in `CLAUDE.md`, owner-way's Loops and the loop plan's steps;
  five screen checklists: seven-questions, edge-lines' laws, craft-details, ux-principles, ui-and-mockups' Rules).
- The specs total 875 KB across 30 files; the editor's is 213 KB, its newest sections appended, never folded into the
  rulings at its head.
- The loop plan is 280 lines, mostly ticked items; the item in hand and how far it got live only in the compaction
  summary, which is the one thing the rules say not to trust.
- Stale references: `docs/adr/` (3 places) and `.scratch/` (code-review) name folders that no longer exist.

## The shape after

Three tiers, by when a thing is needed.

1. **Always** (printed by the hook into the context, so it is in front of me without a tool call; ≤ 12k tokens,
   checked by script):
   - `piano-data/RULES.md`: every standing rule as one line with a pointer to its full text (~150 lines), the one home of the
     loop's rules; `CLAUDE.md` keeps the map, the architecture and the hard rules and points to it.
   - The area's **rulings index** (`docs/design/specs/<area>.md`): one bullet per ruling as it stands, ≤ 250 lines, in one
     format: `- **Name** (date; the owner's words, ≤ 12) Decision. → topic file § · board State · app file`.
   - **Now** (top of the loop plan): the item in hand, the step it reached (canvas · board checked · port · checked ·
     docs · committed), and the files it touched.
   - The open asks and the open queue only; ticked items move to `docs/design/specs/loop-done.md`.
   - Facts, not memory: `git status --short`, the last five commits, the ledger's Pending lines.
2. **By item** (named by the hook, read before the item starts): each queue item carries tags (`[layout]`,
   `[palette]`, `[chords]`, `[panel]`, `[words]`, `[check]`, `[look]`); `docs/design/specs/read-map.json` maps a tag to its
   files and sections (the area's topic file, the research section by heading, ux-writing for `words`, testing for
   `check`, the screen check for `look`). The hook prints "This item: … Read: …".
3. **Searched, never read whole:** the research (a generated `INDEX.md` per app folder: each heading with its line,
   so one section is read), the feedback log (history), the topic files' reasoning, the done items.

## Merges

- **One home per rule:** the loop's rules in `piano-data/RULES.md` (owner-way's Loops points to it, the loop plan keeps only its
  queue); `practices.md` folded into owner-way (its outdated skill tables dropped).
- **One screen check** (`owner-way/references/screen-check.md`): seven-questions, edge-lines' laws, craft-details,
  ux-principles and ui-and-mockups' Rules merged into one numbered checklist, each line pointing to its source for
  depth; read for `[look]` items and before a publish.
- **Specs that stay short:** each area is an index plus topic files (`docs/design/specs/<area>/<topic>.md`, the reasoning
  and history). A finished item rewrites its ruling's bullet in the index and appends its reasoning to the topic file;
  nothing is appended to the index's foot. The editor first (split by script, no wording changed), then each area when
  the loop reaches it.
- **One check command per surface:** `piano-data/design/canvas/checks/editor.mjs` grows the Tab ring and target checks from
  `shots.mjs`, so a port is checked by one command.

## Kept honest by scripts

- `scripts/context-budget.mjs`: the hook's printed output measured in tokens; over 12k it names the part to trim.
- `scripts/rules-check.mjs`: a path named in `CLAUDE.md`, a skill or a reference that does not exist; a rule line
  found in two homes; a queue item with no tags; a tag with no entry in the read map.
- The hook prints which files the item needs, so a skipped read is visible; the "say which files were read" line
  goes, the printed output being the proof.

## Steps, one commit each

1. **Facts in the hook:** the hook becomes `.claude/hooks/session-context.mjs`: Now, the open queue and asks, the
   ledger's Pending, `git status`, the last five commits. `loop-done.md` takes the ticked items. (Low risk; first.)
2. **`piano-data/RULES.md`** written from owner-way, its references and `CLAUDE.md`; `CLAUDE.md` and owner-way's Loops point to
   it; the hook prints it; the stale `docs/adr/` and `.scratch/` references fixed.
3. **The editor's spec split:** `score-editor.md` an index of its rulings in the one format; `score-editor/*.md` the
   topics (palette, chords, text and drags, layout, panels, toolbar and keys, audio, export); the hook prints the
   index of the area in hand.
4. **Tags and the read map:** the queue's open items tagged; `read-map.json`; the hook's "This item" section.
5. **Research indexes:** `scripts/research-index.mjs` writes each app folder's `INDEX.md`.
6. **One screen check:** the merged checklist; the five sources point to it.
7. **The two scripts:** `context-budget.mjs`, `rules-check.mjs`; the hook runs the budget.
8. **The other areas' specs** split as the loop reaches each.

Not decided here (the owner's): removing skills from `piano-data/.claude/skills` that this repo's work never loads
(`vercel-composition-patterns`, `vite-react-best-practices`, `prototype`, `writing-skills`); their descriptions are in
every message's context.

## Round two (owner, 2026-12-10: "make more improvements and refactorings to speed up the development and the design

including reading the images and other thigns like making screenshots. also the mcps that you use, the skills, the
instructions, and other things")

The owner's context panel, 38 minutes after a compaction: 418k of 550k used; messages 314k (57%), MCP tools 47k (48
loaded), system tools 32k, skills 9.9k, memory files (`CLAUDE.md`) 5.2k.

- **Built:** `states.mjs` (a board's states in one command), `run.mjs`'s `{ state }` step, JPEG and crops; `editor.mjs`
  shots at half scale JPEG; `piano-data/RULES.md`' Working light (numbers before pictures, cropped half-scale shots, filtered
  output, sections not files, an agent for many-sources reading, a script for any act typed twice).
- **The owner's settings, not the repo's** (a claude.ai account's connectors and plugins load in every session):
  - Connectors: Firecrawl and Exa are the web research tools (Firecrawl's loaded tools and its 31 skills are most of
    the MCP and skill load); Context7 is for library docs; Mobbin for screenshots of shipped apps; Supabase for the
    database. Turning off Firecrawl and Exa while the loop works on the editor, and on again for a research round,
    takes the most; Mobbin and Context7 are cheap (deferred or two tools).
  - Plugins: `learning-framework`, `figma`, `cowork-plugin-management`, `engineering`, `superpowers` and the
    `anthropic-skills` set load their skill descriptions in every session and this repo uses none of them in the loop.
  - The repo's own skills nobody loads in this work: `vercel-composition-patterns`, `vite-react-best-practices`,
    `prototype`, `writing-skills` (removing them is the owner's word).
- **Next, in the repo:** `CLAUDE.md` trimmed to the map and the hard rules now that `piano-data/RULES.md` carries the rest (it
  loads in every message); a new session per area rather than one long session, the hook carrying the plan across.

## Round three (owner, 2026-12-10: "what about more scripts or things that save time … what other things can be

consolidate. what about updating to typescript 7 … how can you speed up the artifact building and shootign")

- Measured: the typecheck 53 s, every item; the canvas build, index and regress 3 s together.
- Built: incremental typecheck (`tsconfig.json`, its build info in `node_modules/.cache`): 46 s once, then 4.6 s;
  `scripts/loop-commit.mjs` (the commit routine of every item in one command); `scripts/ledger-published.mjs`;
  `piano-data/design/canvas/rebuild.sh`.
- TypeScript 7.0.2 (stable, the native compiler): the whole project passes with no error, 13 s cold and 2.3 s
  incremental. Not adopted yet: `typescript-eslint` 8.75 (its newest) accepts TypeScript below 6.1 only, so the lint
  would break; `CLAUDE.md` pins TypeScript 6 as the owner's major. The move waits for typescript-eslint's support,
  then is one change of its own.

## Round four (owner, 2026-12-10: "the canvas generator and all of these python scripts … consolidate, merge, automate";

"no we still refactor the instructions to speed up the development and designin g")

- The canvas: `build.py` one ordered list; no absolute path (`CANVAS`, `REPO`); the runtime found on its own
  (`checks/runtime.mjs`); `rebuild.sh` runs build, shadow, index, regress and the dead-patch check; dead patches and a
  shadowed kit name removed; the editor's two sizes from one script (`LAP`, `EDSIZE`); `ADDKEYS` fails the build on a
  missing marker.
- The instructions: `piano-data/RULES.md` never repeats `CLAUDE.md` (always loaded); the manual rebuild named nowhere; answered
  asks moved out of the plan (the hook's context 32 → 31 KB); `owner-way` read by section from its `piano-data/RULES.md`
  pointers, not whole at every start (about 5k tokens a session).
- Then: one task list (the loop plan); `now.mjs --area none` drops the area index while the item is not a screen
  (the hook's context 32 → 18 KB); `scripts/publish-args.mjs` prints the publish call from the ledger; the three asset
  generators named where their output is described; `code-review` and `domain-modeling` point at `docs/design/specs/`;
  `rules-check` flags any instruction that names `.scratch/` or `docs/`.
- Left, the owner's word: removing the unused skills and plugins (their descriptions load every session); the
  connectors' tools turned off at claude.ai (47k tokens of tool definitions); `CLAUDE.md`'s The places trimmed;
  TypeScript 7 once typescript-eslint supports it. The other areas' specs split as the loop reaches each (step 8).
