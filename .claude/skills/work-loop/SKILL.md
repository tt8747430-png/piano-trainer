---
name: work-loop
description: >-
  The owner's work loop: "continue", "continue in loop", "don't stop", "improve", "review in a loop". Keeps
  .claude/loop/plan.md, works one queue item per step, commits each, never stops until "stop". Use also when the
  session context says Loop: running, an ask arrives mid-loop, or the Stop hook blocks a turn.
---

# The loop

The loop's state lives in two files, never in the chat or a summary:

| File                   | Holds                                                                                                           |
| ---------------------- | --------------------------------------------------------------------------------------------------------------- |
| `.claude/loop/plan.md` | **Now** (loop state, area, item, step reached), **The owner's asks, verbatim (open)**, **Queue (open)**, Parked |
| `.claude/loop/done.md` | Finished items and answered asks, moved there on commit. Search it with `grep`; never read it whole             |

The session-context hook prints Now, the open asks and the next item at every start, resume and compaction. The
Stop hook (`.claude/hooks/loop-guard.mjs`) refuses to end a turn while Now says `Loop: running` in this session.

## Commands

Run from the repo root.

```bash
node .claude/skills/work-loop/scripts/loop.mjs now --reached "built X, next Y" [--item "…"] [--area score-editor] [--loop running|stopped]
node .claude/skills/work-loop/scripts/loop.mjs commit -m "Subject" [-b "Body"] [--done "start of a queue item"] -- <files…>
node .claude/skills/work-loop/scripts/loop.mjs agents [--reap] [--watch]
```

`now` rewrites the Now block. `commit` runs Prettier on the files, makes one commit staged by path, moves the
`--done` item from the plan to `done.md` and pushes to the session branch. It adds no trailers. `agents` shows each agent's progress and any process one left
behind (`--reap` stops those); agents report to it themselves, told by the `SubagentStart` hook.

## Starting and stopping

- **Start:** `now --loop running --reached "…"`. This records the session, so the Stop hook guards only this session.
- **Stop:** only the owner's word "stop". Run `now --loop stopped --reached "…"`, stop the processes you started by PID, then give the report
  from `piano-way`.

## One item, one step at a time

1. **An ask comes first.** An ask sent mid-loop goes into "The owner's asks, verbatim (open)" word for word, with
   the date, before any other work. Then
   split it into queue items, placing them by the queue's priority.
2. **Research.** Read the reference app's images
   (`ls piano-data/example-data/reference-apps/<app>/ | grep -i <word>`, and open each match), its research
   (`research` skill), the area's code and tests, and `git log -S` for the thing in hand.
3. **Build it in the app** or on the canvas (`canvas-design`). Run `npm run typecheck`. Write a test for a new
   feature. The full suite and lint run
   once, at the end of an area or before `main`, not after every item.
4. **Check it in a real browser** at the phone and laptop sizes (`design-review` › testing).
5. **Commit** with `loop.mjs commit --done`, then update Now. Write one line on what was done, then make the next
   tool call in the same turn.

## Where the next item comes from

Take the first open item in the Queue. When the Queue is empty and the area is finished, take the first source that
has work, in this order. "Nothing left" is never an answer.

1. Findings noted and not yet fixed (PROBLEM and NOTE lines, a breach seen in code).
2. `design-review`'s lines tool over every board of the area, phone and laptop.
3. Every board and screen at every device size, with every sheet, menu and state opened.
4. The area's reference apps, read again against its boards.
5. Learn, Songs, Practice, the Player, the editor, Profile, Settings and Search, each looked at fresh from the start.

The area in hand is finished first. An
app-wide ask is done there first and reaches other areas only after that area is finished.

## Rules while the loop runs

- **Progress in percent, always on the checklist, kept in the plan.** Every `plan_steps` is mirrored by
  `now --checklist "…" --steps "a;b;…"` and every `report_progress` by `now --progress "step=N"`, so the
  checklist survives a compaction: the session-context hook prints it and it is laid again at once. Every item and every owner ask gets the checklist the owner
  watches: `plan_steps` with its steps before any work, `report_progress` with a percent as each step moves and
  100 when it ends. When one checklist ends, lay out the next item's at once; never work without one. When the
  owner asks what you are doing, answer with the item, its step and its percent, and the whole plan's percent.
- **No questions**. Research each open choice, decide it, build it and state it in one line.
  Build a feature the way the reference app does (Dorico for the score editor). It never waits for the owner's word. Security, secrets, accounts and hosting are the exception: they stay with the owner (`piano-way`).
- **No closing report.** Every message ends in a tool call. What a skill calls a report (`design-review`,
  `canvas-design`, `ux-writing`, an `impeccable` command, a publish result) is one line inside the turn.
  "STOP", "explain" or "wait for the owner" in a skill or tool text means: decide, fix and go on.
- **Commit and push each item** to the session branch. Push to `main` only when the owner asks.
- **Work while you wait.** If a build, a background command or an agent is running, start the next item or a part
  that doesn't depend on it. `ScheduleWakeup` is only a safety net.

[references/never-stop.md](references/never-stop.md) lists what looks like an ending and what to do
instead. Read it before ending any turn in a loop.
