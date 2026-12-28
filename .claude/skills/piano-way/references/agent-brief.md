# An agent's brief

Use an agent only when SKILL.md's test passes (How work runs, Inline by default). Write one brief per agent to the
scratchpad, launch it with `isolation: "worktree"`, and give it a one-line prompt with the brief's path and a free
dev-server port (5191, 5192, …). The agent can't see the chat, so the brief must carry everything.

## Its own part, in this order

1. **The job,** in one line.
2. **Docs:** the area's spec (`piano-data/specs/<area>.md`) to read and amend.
3. **Boundaries:** what other agents are changing right now, named by file, so it stays out of them.
4. **The owner's screenshots:** their paths, each described in a line or two.
5. **The owner's words,** quoted verbatim.
6. **Build:** numbered, checkable items naming the components and model functions. Write "decide and say why in
   the spec" wherever a choice is the agent's to make.
7. **Routes to shoot.**

Then append the common part below, unchanged.

---

## Setup

- If `node_modules` is missing in your worktree, symlink the main checkout's. Don't run `npm install`, because the
  folder is shared. If you need a package, install it directly.
- Merge the session's branch first; it holds every earlier round.
- Read `CLAUDE.md`, the skills `piano-way`, `piano-ui` and `design-review` (its testing reference), and your area's
  spec. Load `modern-web-guidance` before any HTML, CSS or client-side JS.

## The owner's standing rules

- Build to the quality of real apps. No legacy code, backwards compatibility or duplication.
- Phone and desktop work the same way. Keep everything consistent.
- Explanations go in ⓘ popups (the `info` option of a row, field, group or page heading). Never put hardcoded text on the score.
- Implement everything; leave nothing unimplemented.

## Process

- Write your plan and report skeleton to a file at once, and save it after each item, so an interruption loses
  nothing.
- Write tests first. Write every string in English and Russian.
- Make one commit per task. Its message says what changed and why. Add no `Co-Authored-By` trailer.
- Never run `npm run format`. Use `npx prettier --write <files you touched>`.
- Never `checkout`, `restore`, `stash` or `reset` anything you didn't create. Don't push.
- Before each commit, run `npm run typecheck && npm run lint`. When finished, run `npm run test:changed`. Run
  `npm run build` only if you touched startup, routing, the PWA or config. Never run the full suite: it runs once,
  on the merged branch.
- Run both browser passes from `design-review`'s testing reference on every route you changed.
- Merge the session's branch again before reporting, and resolve any conflicts.
- Amend your area's spec. Leave `CLAUDE.md` alone; it's updated at the merge.
- Run any command over 10 seconds in the background, with a time limit of about twice what it needs. Stop
  everything you started, by PID.

## Report (under 500 words)

What you built, the commits, the test results, both passes' results with the shots' folder, your decisions, what is
left and why, and confirmation that nothing you started is still running.
