---
name: board-cleanup
description: Use in piano-trainer when a canvas board's generator has grown hard to read (helpers nothing calls, states nothing sets, hand-copied kit parts, names that say nothing), or the owner asks to clean up or tidy a canvas without changing how it looks.
---

# Board cleanup

Clean up a board's generator (or the area's, when no board is named) so the next person reads it like
documentation, not chaos. On the canvas the "layers panel" is the generator's source and the markup it writes.

## On our canvas

This skill was written for Figma. How it maps to the owner's Design canvas, and the rules every design skill
keeps there, are in [on-our-canvas](../redesigning-a-screen/references/on-our-canvas.md): read it first.

## Step 1 — Audit

Read the generator and the built board. Count and report before changing anything:

- Parts with names that say nothing (`B2`, `X1`, `tmp`, a helper called `row3`).
- Parts built but shown nowhere: a helper no board calls, a sheet no state opens, a state key nothing sets.
- Empty wrappers: a `div` with one child and no style of its own.
- Hand-written copies of a kit helper (a sheet, a group, a segmented row rebuilt inline). Note them; do not fix them
  in this pass.
- Elements placed far outside their parent, or absolutely positioned where the flow would do.
- Controls with no accessible name, and regions with no `aria-label` where a screen reader needs one.
- Boards built into `practice/project/` that `index.py` no longer lists.

Show the owner this summary and proceed.

## Step 2 — Rename by role

Rename every part that says nothing, by what it is on the screen:

- Text → its content: `FINGLINE` for "Right hand 1 2 3 5", not `P2`.
- Buttons → their action: `PLAYSPLIT`, `VOICEBTN`.
- Icons → `PLUSI`, `CHEV_R`: the glyph, then `I`.
- Containers → their role: `STAFFCARD`, `STAFFHEAD`, `DOCK`, `B_PIANO` for a sheet's body.
- State keys → the thing they hold: `kbView`, `keyLabel`, never `flag2`.

Rules:

- Python parts in capitals, state keys in camelCase, as the generators already do.
- Never rename a kit helper or a part that already has a name with a meaning.
- Names in English.

## Step 3 — Structural cleanup

- Delete helpers and state keys nothing uses, and built boards the index no longer lists.
- Delete wrappers that hold one child and carry no style.
- Move a stray absolutely placed element back into the flow of its nearest parent.
- Order the generator top to bottom as the screen reads: bar, picture, name, card, rows, dock, then layers.
- Leave one comment over a part only where it records a ruling or a reason the code cannot show.

Do NOT:

- Delete a state or a sheet that looks unused without listing it first and asking: it may be a ruling's alternate.
- Bring back anything listed under the feedback log's "Never" lines while tidying.
- Change anything the owner can see: position, size, colour, words. The board must build to the same picture; prove
  it by comparing a screenshot before and after at both sizes.
- Rewrite the shared kit from inside one area's cleanup.

## Step 4 — Report

Finish with a short before and after:

In a loop (`owner-way`, Loops and refactors), this is one line inside the turn and the next item follows; never a closing report.


- X parts renamed.
- X unused helpers, keys or boards removed.
- X strays moved back into the flow.
- Anything skipped and why (a state left untouched until the owner confirms).
- The screenshots compared, and that the layout check still returns `["layout ok"]`.
