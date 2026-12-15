# Practice code review (2026-11-20)

Two-axis review of `origin/main...HEAD` over the Practice area. Its fixed and done items, and those the Chord player's
port made moot (`ChordPlayerSettings.tsx` is gone), are in git (`git show 0e8fad07f:docs/design/specs/practice-review.md`).
Checked against the code 2026-12-03: nothing is open.

Kept, with the reason:

- `PracticePage.tsx`'s `lg:mt-[33px]`: where the laptop board's first heading measures, ported value for value.
- `ArrangeList` split (2026-12-03) into `SortableParts.tsx`, `PlaceMenu.tsx` and `arrange-table.ts`; a row builds its
  handle and style once. One hook for both a place and a row still trips `react-hooks/refs` (tried 2026-11-20).
- `FoldHeadRow` vs `FoldSection` (kept 2026-11-20: the boards draw two heads, the laptop table's chevron first on its
  rows' edge at 16/700, `lib.py:133`; a section's after its name at 20/700, `folds.py`).
