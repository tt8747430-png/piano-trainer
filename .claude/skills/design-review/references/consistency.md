# Consistency: where does this break its own system?

Before a port, when parts of a screen do not match, spacing looks uneven ("weird paddings"), or a board
may break its own system. Measure first; fix after in the same turn unless an audit alone was asked for.

Adapted from a third-party design skill written for Figma (source and licence not stated).

## The two systems

Each finding says which one it is against:

- **The canvas's own:** the kit's constants and helpers (`piano-data/design/canvas/kit/parts.py`: `GROUP`, `BSHEET`,
  `POPOVER`, `ROWMENU`, `SEGC`, `TOGGLE`, `CARD`, `DOCK`, `BTN`; `kit/tokens.py`: `PAGE`, `SHEET`, `INK`, `SOFT`, `FILL`,
  `LINE`, `LINK`, `ACCENT`, `SHADOW`), and what the area's boards do consistently.
- **The app's:** `packages/tokens/tokens.json` (which writes `tokens.css`) and `theme.css`, the kit in `packages/ui`, and the values in `piano-ui`.

A canvas may leave the app's system on purpose (the ideal design was asked for). Then canvas against app is
"cannot verify" until the port maps each value to a token; never a violation.

## Measure

On the board at rest and with each sheet open, in the runtime (`piano-data/design/canvas/checks/`, run by `run.mjs`):

| Script               | Returns                                                                                              |
| -------------------- | ---------------------------------------------------------------------------------------------------- |
| `system_measure.js`  | distinct text colours, backgrounds, radii (with the carrier's height), shadows, weights, with counts |
| `spacing_measure.js` | every padding, gap and margin off the 4-step grid, with where ([spacing-audit](spacing-audit.md))    |
| `review_measure.js`  | font sizes, small targets, unnamed controls, contrast                                                |

Read the generator only to trace where a measured value comes from, never to count from.

## What to check

| Category       | Flag                                                                                                                                            |
| -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| Colours        | a literal matching no kit constant or token; near-duplicates; wrong semantic use                                                                |
| Typography     | a size, weight or family off the scale; broken hierarchy; weights outside 400-700                                                               |
| Spacing        | off the 4/8 scale; near-duplicates (12 beside 16 for one job); equivalent parts spaced differently                                              |
| Components     | a kit helper rebuilt by hand; the wrong helper (a popover on a phone where every other choice is a sheet); one thing drawn two ways in one area |
| Drifted copies | a copy of a helper that no longer matches the kit, or a post-process (`.replace()`, `re.sub`) that rewrites one board's look                    |
| Radii          | one component family or level with different radii; nesting not concentric                                                                      |
| Shadows        | custom where the kit's `SHADOW` exists; wrong elevation; any shadow on a card (cards are flat with a 1px line, `piano-ui`)                      |

Flag a hardcoded value only when a constant, token or the board's own habit already holds it. Never invent an expected
value: when nothing fixes it, say so. A custom part is not wrong by itself; say why the existing helper fits.

A drifted copy reports the part and board, the helper it copies, what differs, and why it matters (the next kit change
will miss it). Folding it back into the kit is ours to decide (`piano-way`): do it and name every board it changes.
`python3 piano-data/design/canvas/checks/shadow.py` finds generators that reassign a kit name;
`checks/dead_replaces.py` finds `.replace` patches that stopped matching.

## Severity and output

P0 product-wide or a major accessibility/brand issue; P1 repeated, or a wrong component/token; P2 local or one-off;
P3 polish. Each finding: element, observed, expected, source of the expected value, impact, action. Start with the
counts per category; give a consistency percentage only when there is a token source to weigh against.

In a loop, follow the `work-loop` skill: a report is one line and the next item starts.
