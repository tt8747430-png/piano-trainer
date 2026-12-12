# The screen check

One numbered checklist for a screen, a board or a port, before a publish and before a port is called done; the read
map's `[look]`. Merged on 2026-12-10 from five lists that asked the same things in different words: `seven-questions`,
`edge-lines` (its questions and `references/laws.md`), [craft-details](craft-details.md),
[ux-principles](ux-principles.md) and [ui-and-mockups](ui-and-mockups.md)' Rules. Each line names its source for the
depth; a "no" is fixed before the publish, never only reported. `edge-lines`' tool still draws the lines.

## Focus and order

1. **One thing first:** what the screen is for is its largest, highest-contrast thing; quiet a rival rather than
   louden the subject. → seven-questions 1; edge-lines 1; ux-principles, Hierarchy
2. **One honey act, one primary action;** one floating action at most, at the bottom right; any other act sits on what
   it acts on. → edge-lines 2; ui-and-mockups, Actions
3. **Every element answers why it is here and why here,** from the owner's images, `piano-data`, then Mobbin;
   nothing nobody asked for; one home per thing, a link elsewhere. → ui-and-mockups, Actions
4. **Ordered by relevance:** what the learner came for first; the rare and dangerous last and apart; the same kind of
   list ordered the same way everywhere. → ux-principles, Order by relevance
5. **Nothing a ruling removed is back.** → edge-lines 9; the area's index

## Space and edges

6. **Every gap on the 4/8 scale;** smaller inside a group than between groups; one gap repeated everywhere groups
   nothing. → seven-questions 2; edge-lines 6; laws, Spacing
7. **Every element held by two edges;** blocks share a left edge and tops; a near-miss becomes the same edge or 16+
   apart. → seven-questions, Scan 1; edge-lines 5
8. **A card earns its box:** a thing you open among siblings; never the page's own subject, never a lone box on the
   paper, never a card in a card. → edge-lines 3; laws, Cards; seven-questions, Scan 6
9. **Space balanced:** no column beside an empty band, no full-width coloured strip, no control reserving space it
   does not use; a laptop's width used. → edge-lines 7; ui-and-mockups, Layout
10. **Nothing cut, overlapping or stranded** at 402, 393, 744, 852×393, 1024 and 1710; titles wrap to two lines first.
    → testing; craft-details 5

## Type, colour and surfaces

11. **Hierarchy by weight and colour,** not size alone; two families (serif names, sans reading); ≥ 12px; the value
    outranks its label. → seven-questions 3; laws, Type anatomy; craft-details, Hierarchy
12. **The accent only where it matters;** grey first; semantic colour only for meaning; colour never the only sign;
    text 4.5:1. → seven-questions 4; edge-lines 10
13. **Real content:** real songs, chords and the app's `en` strings; music spelled as a musician writes it, never
    transformed. → seven-questions 5
14. **Corners concentric, borders 1px, shadows only on what floats, glass only on what floats;** one icon set
    (Lucide), 20 in a 44 button, one glyph per meaning app-wide. → seven-questions 6; craft-details; ux-principles
15. **Scan first:** a picture where one exists (the staff, the keys, a chip); data drives the form (a chip for a fixed
    set, tabular figures aligned right); emphasis by difference from the neighbours (grey at the default, ink once
    changed). → seven-questions, Scan 2, 3, 5, 7

## Controls and states

16. **Every control says what it does and answers when touched:** rest, hover (pointer), pressed, focus-visible,
    disabled, loading where it waits; feedback within 100ms. → seven-questions, Scan 4; craft-details 6
17. **Targets 44 on touch, 40 in a dense laptop row;** two never overlap. → craft-details, Hit area
18. **Tab walks every style:** no ring cut by a scroller, a clip or the window. → craft-details 8; `shots.mjs` TABS
19. **Loading, empty, error, offline;** an empty state has one next action; an error sits beside what failed; Undo
    for a loss that can be undone, `ConfirmDialog` only for one that cannot; a loss named truly. → craft-details;
    ux-principles, User control
20. **A ··· opens a menu at its button;** a laptop centres only a form, an unrecoverable question or Settings; a
    choice with its own list opens a page with Back. → ui-and-mockups, Actions
21. **The hidden UI is there:** a tooltip on every icon-only control, hover acts, the first run's one pointer.
    → seven-questions, Scan 8

## Motion

22. **Motion confirms an act or is not drawn;** from where the user acted; only `transform` and `opacity`, the one
    `--ease-out`, 100-250ms, sheets ~450ms, exits shorter; nothing from scale 0; instant under reduced motion.
    → seven-questions 7; craft-details, Motion

## Words

23. **Every word a musician's term,** calm and plain, sentence case, no explanation line under a control, both
    languages written. → ux-writing; ui-and-mockups, Words
