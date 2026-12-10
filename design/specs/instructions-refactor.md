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
   - `RULES.md`: every standing rule as one line with a pointer to its full text (~150 lines), the one home of the
     loop's rules; `CLAUDE.md` keeps the map, the architecture and the hard rules and points to it.
   - The area's **rulings index** (`design/specs/<area>.md`): one bullet per ruling as it stands, ≤ 250 lines, in one
     format: `- **Name** (date; the owner's words, ≤ 12) Decision. → topic file § · board State · app file`.
   - **Now** (top of the loop plan): the item in hand, the step it reached (canvas · board checked · port · checked ·
     docs · committed), and the files it touched.
   - The open asks and the open queue only; ticked items move to `design/specs/loop-done.md`.
   - Facts, not memory: `git status --short`, the last five commits, the ledger's Pending lines.
2. **By item** (named by the hook, read before the item starts): each queue item carries tags (`[layout]`,
   `[palette]`, `[chords]`, `[panel]`, `[words]`, `[check]`, `[look]`); `design/specs/read-map.json` maps a tag to its
   files and sections (the area's topic file, the research section by heading, ux-writing for `words`, testing for
   `check`, the screen check for `look`). The hook prints "This item: … Read: …".
3. **Searched, never read whole:** the research (a generated `INDEX.md` per app folder: each heading with its line,
   so one section is read), the feedback log (history), the topic files' reasoning, the done items.

## Merges

- **One home per rule:** the loop's rules in `RULES.md` (owner-way's Loops points to it, the loop plan keeps only its
  queue); `practices.md` folded into owner-way (its outdated skill tables dropped).
- **One screen check** (`owner-way/references/screen-check.md`): seven-questions, edge-lines' laws, craft-details,
  ux-principles and ui-and-mockups' Rules merged into one numbered checklist, each line pointing to its source for
  depth; read for `[look]` items and before a publish.
- **Specs that stay short:** each area is an index plus topic files (`design/specs/<area>/<topic>.md`, the reasoning
  and history). A finished item rewrites its ruling's bullet in the index and appends its reasoning to the topic file;
  nothing is appended to the index's foot. The editor first (split by script, no wording changed), then each area when
  the loop reaches it.
- **One check command per surface:** `design/canvas/checks/editor.mjs` grows the Tab ring and target checks from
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
2. **`RULES.md`** written from owner-way, its references and `CLAUDE.md`; `CLAUDE.md` and owner-way's Loops point to
   it; the hook prints it; the stale `docs/adr/` and `.scratch/` references fixed.
3. **The editor's spec split:** `score-editor.md` an index of its rulings in the one format; `score-editor/*.md` the
   topics (palette, chords, text and drags, layout, panels, toolbar and keys, audio, export); the hook prints the
   index of the area in hand.
4. **Tags and the read map:** the queue's open items tagged; `read-map.json`; the hook's "This item" section.
5. **Research indexes:** `scripts/research-index.mjs` writes each app folder's `INDEX.md`.
6. **One screen check:** the merged checklist; the five sources point to it.
7. **The two scripts:** `context-budget.mjs`, `rules-check.mjs`; the hook runs the budget.
8. **The other areas' specs** split as the loop reaches each.

Not decided here (the owner's): removing skills from `.claude/skills` that this repo's work never loads
(`vercel-composition-patterns`, `vite-react-best-practices`, `prototype`, `writing-skills`); their descriptions are in
every message's context.
