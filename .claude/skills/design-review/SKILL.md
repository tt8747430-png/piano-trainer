---
name: design-review
description: >-
  Review a piano-trainer screen or canvas board before a publish, port or "done": the screen check, measured edge
  lines, gaps and targets, the size-matrix screenshots, full reviews and consistency audits. Use when a screen looks
  "off", "cheap", "cluttered", "AI-made", "wrong aligned", or lines are drawn on a screenshot.
---

# Design review

One check for a screen, a board or a port: the numbered list below every time, the scripts to measure it, and the
references for depth. A "no" is fixed before the publish, never only reported; a review asked for alone
changes nothing. How the work is judged and who decides is `piano-way`; the app's own values (tokens, radii,
the motion curve and durations, overrides of upstream skills) are `piano-ui`.

In a loop, follow the `work-loop` skill: a report is one line and the next item starts.

## Which reference for which job

| Job                                                               | Read                                               |
| ----------------------------------------------------------------- | -------------------------------------------------- |
| Every screen, every publish                                       | the screen check below                             |
| Draw and measure edges, gaps, cards, targets, a page-to-page flow | [edge-lines](references/edge-lines.md)             |
| A screen that looks generic, cluttered or unreadable              | [seven-questions](references/seven-questions.md)   |
| Why a gap, card or order is wrong, with its source                | [laws](references/laws.md) (read once a session)   |
| Which principle a finding breaks; ordering, icons, words          | [ux-principles](references/ux-principles.md)       |
| "Review", "audit", "QA pass", "looks off"                         | [interface-review](references/interface-review.md) |
| Parts that do not match, drifted kit copies, hardcoded values     | [consistency](references/consistency.md)           |
| Off-grid spacing, "weird paddings"                                | [spacing-audit](references/spacing-audit.md)       |
| Before saying a screen is done; shooting the size matrix          | [testing](references/testing.md)                   |
| The words on the screen                                           | `ux-writing`                                       |
| Designing or redrawing the screen itself                          | `canvas-design`                                    |

Generic craft is not repeated here: `impeccable` (critique, audit), `no-ai-design-slop`,
`make-interfaces-feel-better`, `ui-ux-pro-max`, `break-ui` (worst-case data), `modern-web-guidance` (HTML/CSS
fixes), `apple-design` and `mobile-native` (platform behaviour), `improve-animations` (REVIEW.md). Read each through `piano-ui`.

## Devices

Shoot at the real device sizes below, never an invented size. The names are `scripts/browser.mjs`'s `SIZES`:

| Alias          | Size     | Device                           |
| -------------- | -------- | -------------------------------- |
| `phone`        | 402×874  | iPhone 17 Pro, the installed app |
| `phone-small`  | 393×852  | iPhone, installed                |
| `phone-safari` | 393×695  | iPhone in Safari, bars showing   |
| `phone-side`   | 852×393  | iPhone on its side               |
| `ipad`         | 744×1133 | iPad mini                        |
| `tablet`       | 1024×768 | tablet on its side               |
| `mac`          | 1710×904 | MacBook Air in Safari            |
| `mac-app`      | 1710×984 | MacBook Air, installed           |

Groups for `SIZES=`: `phones`, `tablets`, `laptops`, `quick` (`phone` + `mac`). Device frames:
`piano-data/design/devices/`.

## Scripts

In `scripts/`, run from the piano-trainer root (Playwright from `NODE_PATH`, else the repo's `@playwright/test`):

| Script                      | Does                                                                                                                                                                                                |
| --------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `lines.mjs`                 | draws edges, gaps, cards and insets on a board or app screen and prints PROBLEM/NOTE; `flow` compares sibling pages ([edge-lines](references/edge-lines.md))                                        |
| `shots.mjs`                 | shoots app routes across sizes, themes and languages, with tap/hover/type steps; prints CUT, OVERLAP, COVERED, UNCOVERED, SMALL, TOUCHING and focus rings cut by a clip (no arguments prints usage) |
| `settle.mjs`                | waits for load, fonts, images, busy states and a still layout; clears onboarding layers                                                                                                             |
| `browser.mjs`               | the device sizes, launch, the learner's seeded context                                                                                                                                              |
| `good.mjs`                  | measures app routes against "What good means" in `piano-data/specs/design-system.md`: PAIR, CORNER, BLUE, CARD IN CARD, SIDEWAYS                                                                    |
| `inspect.js`, `ring-cut.js` | the in-page checks `shots.mjs` runs                                                                                                                                                                 |

Canvas checks live beside the canvas in `piano-data/design/canvas/checks/` (`run.mjs`, `layout_check.js`,
`review_measure.js`, `spacing_measure.js`, `system_measure.js`, `layers.mjs`, `regress.py`; see its README), and
`piano-data/design/canvas/rebuild.sh` builds and runs them all.

## The screen check

Each line names the reference that holds its depth.

### Focus and order

1. **One thing first:** what the screen is for is its largest, highest-contrast thing; quiet a rival rather than
   louden the subject. → seven-questions 1
2. **One blue main action** (`primary`; Play is yellow, `play`), docked to the bottom edge on a phone, in the header on
   a laptop; any other act sits on what it acts on. → edge-lines, Ask of the shot 2
3. **Every element answers why it is here and why here,** from the reference images, `piano-data/example-data`, then
   Mobbin; nothing nobody asked for; one home per thing, a link elsewhere. → `piano-way`
4. **Ordered by relevance:** what the learner came for first; the rare and dangerous last and apart; the same kind of
   list ordered the same way everywhere. → ux-principles, Order by relevance
5. **Nothing a ruling removed is back.** → the area's spec, `piano-data/specs/<area>.md`

### Space and edges

6. **Every gap on the 4/8 scale;** smaller inside a group than between groups (between ÷ within ≥ 1.5, aim for 2;
   past 3× it only empties the page). → laws, Spacing; spacing-audit
7. **Every element held by two edges;** blocks share left edges and tops; a near-miss becomes the same edge or 16+
   apart. → seven-questions, Scan 1; edge-lines
8. **A card earns its box:** a thing you open among siblings; never the page's own subject, never a lone box on the
   paper, never a card in a card. → laws, Cards
9. **Space balanced:** no column beside an empty band, no full-width coloured strip, no control reserving space it
   does not use; a laptop's width used. → edge-lines, Ask of the shot 7
10. **Nothing cut, overlapping or stranded** at every device above; titles wrap to two lines first. → testing;
    `shots.mjs`

### Type, colour and surfaces

11. **Hierarchy by weight and colour,** not size alone; Geist alone (Geist Mono for code), titles in 600; ≥ 12px; the
    value outranks its label. → seven-questions 3; laws, Type anatomy
12. **The accent only where it matters;** semantic colour only for meaning; colour never the only sign; text 4.5:1.
    → seven-questions 4
13. **Real content:** real songs, chords and the app's `en` strings; music spelled as a musician writes it, never
    transformed. → seven-questions 5
14. **Corners concentric, borders 1px, flat, shadows only on menus and windows;** one icon set (Lucide), one glyph per
    meaning app-wide; sizes per `piano-ui`. → seven-questions 6; ux-principles, One icon
15. **Scan first:** a picture where one exists (the staff, the keys, a chip); data drives the form; emphasis by
    difference (grey at the default, ink once changed). → seven-questions, Scan 2, 3, 5, 7

### Controls and states

16. **Every control says what it does and answers when touched:** rest, hover, pressed, focus-visible, disabled,
    loading; feedback within 100ms. → seven-questions, Scan 4
17. **Targets 44 on touch, 40 in a dense laptop row;** 8 apart or one joined row; never overlapping. → laws, A phone
    is not a small laptop
18. **Tab walks every style:** no focus ring cut by a scroller, a clip or the window. → `shots.mjs` (`TABS`)
19. **Loading, empty, error, offline;** an empty state has one next action; an error sits beside what failed; Undo
    for a loss that can be undone, a confirm only for one that cannot; a loss named truly. → `canvas-design`, states;
    `piano-ui`
20. **A ··· opens a menu at its button;** a laptop centres only a form, an unrecoverable question or Settings; a
    choice with its own list opens a page with Back. → `piano-way`
21. **The hidden UI is there:** a tooltip on every icon-only control, hover acts, the first run's one pointer.
    → seven-questions, Scan 8

### Motion and words

22. **Motion confirms an act or is not drawn;** from where the user acted; the curve, durations and reduced-motion
    rule are `piano-ui`'s. → seven-questions 7
23. **Every word a musician's term,** calm and plain, sentence case, no explanation line under a control, `en` and
    `ru` both written. → `ux-writing`

## Reporting

Outside a loop: one line per check line that found something (kept, or fixed with what changed), the scripts run and
their PROBLEM counts, and the shots looked at. A full review uses [interface-review](references/interface-review.md)'s
format. A finding that is ruled on becomes a ruling in the area's spec.
