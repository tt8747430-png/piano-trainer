# Phone from laptop

Create the phone board from a laptop board, or check a pair that has drifted. The mobile version must feel natively
designed for mobile, not a shrunk desktop. Preserve the brand, content, and visual language exactly; transform only
structure, sizing, and interaction patterns.

- **The owner's rule is the other way round too:** "the same features on a phone and a laptop". Nothing on the
  laptop board is missing on the phone; it moves into a sheet, a drawer or a scroll.
- **The app's screens use the bar, the tab bar, sheets and drawers the canvas already has.** The pasted skill's
  marketing patterns (hero, pricing, logo bars, testimonials, footer) are gone: the app has no landing page.

## Canvas setup

- Target width: **402px**, the phone frame every board uses (393 is the smaller check). If the owner names another width, use theirs.
- Height: auto, growing with content. Never crop or hide content to fit an arbitrary height.
- Name the boards as the canvas does: `<Name>` for the phone, `<Name>Laptop` for the laptop, both listed in `index.py`.
- One generator writes both boards from the same parts and the same state, so they cannot drift.
- Never change the laptop board while deriving the phone one.

## Step 1: Read and map the laptop board

Before creating anything:

1. Read the laptop board's generator and a whole-screen screenshot of it: sections, their order, grids, components, text styles, spacing values.
2. Identify the section types present (the bar, the sidebar, lists, grids of cards, tables, forms, docked panels, sheets, the dock).
3. Note the spacing system (base unit, section paddings) and type scale: mobile values are derived from these, not invented.
4. If what is named is a single control rather than a screen, say so and stop.

## Step 2: Global transformation rules

### Layout
- Multi-column grids stack into a single column. Column order = desktop reading order (left→right, top→bottom).
- Content area: 402 − 2×16px side margins = **370px**. Side padding 16px, as every phone board uses.
- Gaps between groups and sections take the phone's level (16–32, against the laptop's 24–48;
  `edge-lines/references/laws.md`, Spacing, rule 6), on the scale, so bigger laptop gaps stay bigger on the phone.
- Every stacked section is a flex column with a `gap`, so the board survives longer text.

### Typography
- Type keeps its tokens: a phone's type and targets are no smaller than the laptop's
  (`owner-way/references/craft-details.md`, Phone; `DESIGN.md`'s type scale). The pasted skill's scaling of headings
  down by a third is not used.
- Shorten nothing: keep all copy. If a heading wraps to 4+ lines, flag it in the final report rather than rewriting.
- Left-align long text blocks even if desktop centers them; centered is fine for short titles.

### Touch targets
- Every interactive element: minimum **44×44px** hit area.
- Adjacent tap targets: minimum 8px between them, or one joined row (laws, A phone is not a small laptop, 4).
- Links inside body text: keep, but ensure surrounding line-height gives enough tap room.

### Imagery
- Full-bleed images may extend edge-to-edge (402px); contained images stay within the 370px content area.
- Preserve aspect ratios; switch wide panoramic crops (e.g., 21:9) to 4:3 or 1:1 crops focused on the subject.
- Decorative background elements that would crowd a small screen: scale down or remove, and list every removal in the final report.

## Step 3: Section-specific patterns

### Navigation
- The laptop's sidebar of places becomes the phone's tab bar of the four places; a screen's own bar stays its bar.
  No ☰ for navigation (laws, Which component for which job, 16).
- A menu opened from the bar is a state of the same board, reachable by tapping, never a second board.

### Grids of cards
- Stack into one column, OR use a horizontal swipe row for a shelf of covers. Default: stack.
- Card internal padding: a step smaller on the scale than the laptop's, never below the row gap (laws, Spacing, rule 4).

### Data tables
- Tables wider than 370px: transform each row into a card (each value over its quiet label, never "label: value",
  `owner-way/references/craft-details.md`), or make the table horizontally scrollable with the first column pinned. Default: cards for ≤6 columns of simple data, scroll for dense numeric tables.

### Forms
- All fields full-width, stacked. Field height 48–56px. Labels above fields, never placeholder-only.
- Multi-column form rows (First name | Last name) → stacked, unless both fields are short (ZIP | City may stay paired).

### Docked and floating parts
- A laptop's docked panel or popover becomes the phone's bottom sheet (the kit's pair, Guardrails).
- The one floating action keeps its place at the bottom right (`owner-way/references/ui-and-mockups.md`, Actions).

## Step 4: Content prioritization

Mobile users scroll, but attention decays. Without deleting content:
- Keep the desktop section order unless a section is purely decorative filler before the primary act; in that case it may move below it. Report any reordering.
- A long list folds with a summary and "Show all n" (`owner-way/references/ui-and-mockups.md`, Layout).

## Step 5: Finalize and report

1. Verify: no horizontal overflow anywhere, all text legible, all touch targets ≥44px (`checks/layout_check.js` returns `["layout ok"]` in every state).
2. Deliver both boards on the same canvas, every sheet, menu and state reachable by tapping.
3. Report in chat (in a loop, one line: SKILL.md, Reporting):
   - Sections transformed and which pattern was used for each
   - Anything removed, cropped, reordered, or converted (e.g., "table → cards")
   - Flags for review (headings wrapping 4+ lines, dense tables)

## Guardrails

- Never invent new content, copy, or imagery: everything comes from the laptop board and the rulings.
- Never restyle: colors, fonts, radius, shadows stay identical to the desktop system.
- Use the kit's helpers and their phone forms; only rebuild when no form fits, and report each case.
- Where the kit has both forms of a thing (`POPOVER` on a laptop, `BSHEET` on a phone), use the pair; never rebuild one by hand.
