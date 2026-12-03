# Practice code review (2026-11-20)

Two-axis review of `origin/main...HEAD` over the Practice area. Its fixed and done items, and those the Chord player's
port made moot (`ChordPlayerSettings.tsx` is gone), are in git (`git show 0e8fad07f:design/specs/practice-review.md`).
Checked against the code 2026-12-03; open:

1. An arbitrary value to its token: `PracticePage.tsx:103` (`lg:mt-[33px]`).
2. `ArrangeList.tsx` (413 lines) split.

Kept, with the reason:

- `ArrangeList` handle and style built three times (tried 2026-11-20: one hook returning the node, style and handle
  trips `react-hooks/refs`, refs read through a returned object; kept as written).
- `FoldHeadRow` vs `FoldSection` (kept 2026-11-20: the boards draw two heads, the laptop table's chevron first on its
  rows' edge at 16/700, `lib.py:133`; a section's after its name at 20/700, `folds.py`).
