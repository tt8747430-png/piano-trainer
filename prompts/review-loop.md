# Review and improve the app in a loop

## Goal

Improve Piano Trainer round after round, the canvas first and the app built to it, until the owner says "stop".

## Context

- Repo `tt8747430-png/piano-trainer`, branch `claude/keen-gates-q9bnit`. Fetch it and check it is level with `main`.
- Read `CLAUDE.md` and the `owner-way` skill with its references in full. Its "Loops and refactors" section runs this
  loop: what to work on, where the next item comes from, what is checked, and when to push. It wins over anything here.

## Task

Start with the area the owner last named; when none is named, follow `owner-way`'s list (Learn, Songs, Practice, the
Player, the editor, Profile, Settings, Search). Each item is drawn on the canvas, checked in two visual passes at the
sizes in `owner-way/references/testing.md`, logged in `design/canvas/CHANGES.md`, committed and pushed to the branch.

## Done means

Never: only the word "stop" ends the loop. Each finished item gets one line, then the next item starts.
