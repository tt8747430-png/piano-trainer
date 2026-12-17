# The loop's tooling as it stood with piano-data

Kept for reference; nothing here runs. These files read the separate piano-data repository (its rules, specs,
research, canvas ledger and choir scores), which piano-trainer no longer depends on.

- `hooks/session-context.mjs`, `hooks/loop-guard.mjs`, `loop/loop.mjs`, `loop/paths.mjs`: the originals. The live
  copies in `.claude/` keep only what works on this repository alone: the plan's Now, `commit`, `corpus <folder>`,
  the Stop guard and the session context.
- Left out of the live copies: `check` (paths named in piano-data's rules and skills), `publish` and `published`
  (the canvas ledger), `research-index` (piano-data/research), the rules and area specs printed at session start,
  the reference-app reminder in the Stop guard, and `corpus` defaulting to piano-data's choir folder.
- `loop/read-map.json`: queue tags to the piano-data files to read for them.
