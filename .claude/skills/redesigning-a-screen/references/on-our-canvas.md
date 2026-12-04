# On our canvas

The design skills named at the end were written for Figma. In Piano Trainer they run on the owner's Design canvas (Claude Design), inside the
loop `redesigning-a-screen` sets out; `owner-way` and `CLAUDE.md` still bind every change.

| Written for Figma        | Here                                                                                      |
| ------------------------ | ----------------------------------------------------------------------------------------- |
| the file                 | the one published canvas, The ideal Piano Trainer; the area is a page of it               |
| a frame                  | a board: `<Name>` for the phone, 402 wide; `<Name>Laptop` for the laptop, 1710 wide       |
| the selection            | the board the owner names or has open; with none, the area being worked on                |
| layers and auto layout   | the board's markup, written by its generator in `design/canvas/` (flex, inline styles)    |
| components and instances | the kit's helpers (`GROUP`, `BSHEET`, `POPOVER`, `SEGC`, `TOGGLE`); in the app, the kit   |
|                          | in `shared/ui`                                                                            |
| variables and styles     | the kit's constants (`INK`, `SOFT`, `LINE`, `FILL`, `PAGE`, `SHEET`, `ACCENT`, `SHADOW`); |
|                          | in the app, `DESIGN.md` and the theme                                                     |
| inspecting a node        | run the board in the real runtime and measure it: `design/canvas/checks/`                 |
| editing the file         | change the generator, rebuild, run the layout check, look at whole-screen screenshots at  |
|                          | both sizes, publish to the same canvas                                                    |

- **Read the rulings first** (the area's spec, "The rulings as they stand"). Nothing a ruling removed comes back.
- **What is found is fixed, the same turn** (`owner-way`: fix what you notice), as one turn of the loop: canvas,
  checks, publish, the ruling in the spec, the feedback log, the drawing, commit and push. Only when the owner asked
  for a review alone (a pasted skill sent with no words from the owner runs as a read-only review of the board in
  hand) does it change nothing; "fix" or "implement all" then builds every finding in one turn.
- **A change to the kit or a generator is ours** (`owner-way`, Whose decision): make it, then say in the report which
  boards it changes.
- **Measure, then say.** Every finding cites a number from the runtime or a line of the generator.
- **The words are the owner's:** musician's terms, `avoid-words.test.ts`, every string in `en` and `ru` when ported.

Read by `design-consistency` (with its spacing audit), `interface-review`, `ux-writing`, and this skill's
[screen-design](screen-design.md), [states](states.md), [phone-from-laptop](phone-from-laptop.md) and
[board-cleanup](board-cleanup.md).
