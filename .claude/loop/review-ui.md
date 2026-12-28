# Code review 1: the general UI parts (2026-12-28)

Review of the general parts of `packages/ui/src` + `lib` + `theme.css`. HEAD moved from bd114558a to 66b45e4dd while I worked. Of the files in scope, only `PlayButton.tsx` and `button-look.ts` differ from a585bd09c.

I changed nothing in the repository. "Reproduced" means I mounted the part alone from the dev server at :5210 in headless Chrome. The probes are `p1.mjs`–`p6.mjs` in `/private/tmp/claude-501/s/133081754647/scratchpad/review1/`. "Read" means read in the code only. No test suite was run. Paths below are under `packages/ui/src/` unless they start with `src/`.

**Two fixers, no shared files**

- **[A] movement, focus, numbers, hints, windows:** Rail, PanelEdge, HiddenPanel, ReorderableList, Stepper, use-typed-number, lib/follow-pointer, HoverTips, AskHost, ask, AddItemDialog, Sheet, Notice, Toaster, ReservedHeight, route-shell, lib/note-spelling.
- **[B] choices, menus, rows, looks:** Choice, ActionMenu, Ribbon, Picker, Listbox, Row, Field, FavouriteButton, Group, ItemTable, SideNav, TileGrid, Slider, FilteredSearch, theme.css, primitives/button.

## Bugs

1. **[A] The focus falls to the page when a panel is folded, hidden or shown** (`Rail.tsx:62-68, 96-106, 249`; `PanelEdge.tsx:144`).
   - Reproduced for four actions: the panel's ✕, Enter on its edge, "Hide panel", and the strip that brings it back. `document.activeElement` is `body` each time. A second Enter on the edge can't unfold the panel, because that edge is gone.
   - `src/widgets/score-panels/palette/NotesPanel.tsx:119-143` mounts its edge in two places the same way (read).
   - Fix: Rail hands the focus on itself: to the folded edge or the place's tab after a fold, to the strip after hiding, to "Hide panel" after showing. Add a keyboard test for each.

2. **[A] A second finger takes over or ends a drag** (`lib/follow-pointer.ts:1-14`; `PanelEdge.tsx:111-129`).
   - Neither checks `pointerId`. Reproduced on PanelEdge with synthetic events: pointer 2 moved the size from 320 to 150, and its release ended pointer 1's drag.
   - `followPointer` / `followDrag` also serve the lasso, note and tile drags and the floating panel (read).
   - Fix: `followPointer` takes the starting event and ignores other pointers. PanelEdge uses it instead of its own listeners.

3. **[A] A name window closed while saving loses the error** (`AskHost.tsx:123-137`).
   - Reproduced: Escape during a save that then fails leaves no window and no words. ConfirmWindow already guards this with `held`.
   - Fix: hold NameWindow while busy, for Escape and Back alike.

4. **[A] A finished "add" closes the next window** (`AddItemDialog.tsx:53-69`).
   - Reproduced: create, Escape, open again, type a new name; the first save finishes and closes the window with the new name in it.
   - Fix: use AskHost's `useAct` (this is a copy of it) and hold the window while busy.

5. **[A] A save that throws says nothing** (`AskHost.tsx:41-56`; `AddItemDialog.tsx:60-69`).
   - Reproduced in the confirm window: an unhandled rejection, the window stays, no message. The focused button also turns natively disabled, so the focus is on `body` during and after the wait.
   - AddItemDialog has the same `try/finally` without `catch` (read).
   - Fix: `useAct` catches, reports through the package's report-error context and shows the general failure line. The busy button stays focusable (`aria-disabled`) and shows it is waiting.

6. **[B] A plain tool in the ribbon is announced as a switch that is off** (`Ribbon.tsx:27-31`).
   - Reproduced: `aria-pressed="false"` on an action with no `checked`. An action marked `hidden` is drawn too. `destructive` and `value` are also dropped (read). The same group folded into its ActionMenu gets all of these right.
   - Fix: pass `pressed` only when `checked` is defined, and draw both forms from the same filtered actions.

7. **[B] Menu ticks change their role with their state** (`ActionMenu.tsx:154-158`).
   - Reproduced with two independent switches in one group: both are `menuitemradio` while none or one is on, and `menuitemcheckbox` once both are on.
   - Fix: the group says it is one-of; ActionMenu stops guessing from the ticks.

8. **[A] Hints on choices, panel edges and level marks are never drawn by `HoverTips`** (`HoverTips.tsx:10`).
   - Reproduced for a Choice segment (`<span role="radio">`) and a PanelEdge (`role="separator"`): no hint appears, and the element keeps its native `title`. LevelMark (`role="img"`) isn't in the `CONTROL` list either (read).
   - Fix: match `[title]` as well as the controls that need a name, not a list of roles.

9. **[A] Keyboard focus removes a control's description** (`HoverTips.tsx:50-57, 123-126`).
   - Reproduced in the accessibility tree: "Longer words" is the button's description before Tab and nothing after it, since `title` is blanked and the hint isn't linked.
   - Fix: link the hint with `aria-describedby` while it holds the title.

10. **[A] A hint stays after its button is gone** (`HoverTips.tsx:86-87, 116-122`).
    - Reproduced: the button is removed under the pointer, the pointer moves away, the hint remains.
    - Fix: hide the hint when its control is no longer connected.

11. **[A] The stepper loses the focus at its ends** (`Stepper.tsx:80-84`, `118`, `151`).
    - Reproduced for the list and the number stepper: the last step disables the pressed button natively and the focus goes to `body`.
    - Fix: `aria-disabled` at the ends, for both.

12. **[A] Wrong numbers from `useTypedNumber`** (`use-typed-number.ts:25-40`). All reproduced with step 0.1:
    - 0.6 + 0.1 gives `0.7000000000000001`.
    - A keyboard step calls `onChange` twice with the same number.
    - Shift+Arrow jumps by 10 whatever the step is (1 became 5, the maximum).
    - The only 0.1 step I found is on the design site. The double call and the fixed 10 don't depend on the step (read).
    - Fix: round to the step's decimals, make the large step a multiple of `step`, report each value once.

13. **[A] Removing a row loses the focus** (`ReorderableList.tsx:94-103, 253-262`).
    - Reproduced: ✕ on the middle row leaves the focus on `body`.
    - Fix: hand it to the next row, the one before, then the title, as ActionMenu does with `useRowFocus`.

14. **[B] `Choice` has combinations that show nothing or point nowhere** (`Choice.tsx`).
    - `multiple` with `segments`, `rows` or `swatches`: the chosen fill never appears, as those looks style only `data-checked` (reproduced). `rows` keeps its tick; the other two show nothing.
    - With `tile`, and for a swatch's `detail`, `aria-describedby` names ids that don't exist (`119`, `195-202`; reproduced). A tile's `reason` is therefore only a `title`.
    - A disabled `multiple` choice hides what is chosen (`278`), while a disabled single one shows it (reproduced).
    - Every app use of `multiple` I found draws chips.
    - Fix: allow only the working combinations in the types, draw the reason and detail outside `tile`, and drop `!disabled &&`. Line 275's `gap-y-2` repeats `gap-2`.

15. **[B] Options that can't be chosen don't say why** (`Picker.tsx:349-352`, `300`; `Listbox.tsx`).
    - Reproduced: in the panel form an option with a `reason` disappears; in `look="open"` it is off with no reason anywhere. This breaks the ruling "a `reason` alone turns any control off and says why".
    - Fix: Listbox takes `reason` and writes it under the option; the panel form stops filtering.

16. **[B] On a phone, a row with `controls` stays grey after a tap** (`src/styles/theme.css:476-484`).
    - Reproduced with touch: the row's frame keeps the hover tint, a plain row doesn't. The rule also ignores a disabled main button (read).
    - Fix: put `:hover` inside `@variant hover` and exclude disabled, as `reacts` does.

17. **[B] Enter in a bare field types a space and throws the caret to the end** (`Field.tsx:247`).
    - Reproduced: "He|llo" + Enter gives "He llo" with the caret at the end. None of the three app files that use `bare` handles Enter.
    - Fix: Enter finishes the field (blur), and only pasted line breaks become spaces.

18. **[B] State is said twice** (`FavouriteButton.tsx:21-23`; `Field.tsx:297-298`).
    - Reproduced: "Remove from Favourites, pressed" and "Hide password, pressed".
    - Fix: a fixed name with `aria-pressed`, or a changing name without it.

19. **[B] A menu with one action loses its options** (`ActionMenu.tsx:106-150`, read).
    - The single button drops `destructive`, `value`, `ref` and `opensOnRelease`.
    - Fix: pass `ref` and the destructive tone on; show `value` or keep the menu when there is one.

## Options, duplicates, names

20. **[B] `Row as="link" current`** (`Row.tsx:461-468`, `103`, `270`). No caller passes it, and it has no look (reproduced: same as its neighbour). `data-current:bg-muted` and `group-data-current/row:font-semibold` never apply, as no Row sets `data-current`. Fix: remove `current` from the link kind and both dead classes.

21. **[B] `Group tone="destructive"` is only a margin** (`Group.tsx:157, 216`). It adds `mt-6` and a `data-tone` nobody reads, and 6 of its 9 app uses override the margin. Fix: remove the option and `data-tone`; the destructive Row carries the meaning.

22. **[B] Other `Group` options that do nothing in some forms** (`Group.tsx:116-120, 145, 160`).
    - `loading` always draws a card, even with `surface="bare"` (reproduced).
    - `info` and `fold` without `title`, and `value` without `fold`, are silently dropped (read).
    - The `card` and `panel` bodies are the same string.
    - Fix: loading uses `BODY[surface]`, the types tie the pairs together, one body for both.

23. **[B] `Picker` is two parts** (`Picker.tsx:68-79, 310-345`, read).
    - `look="open"` returns another component, with search from a fixed count that the panel form lacks.
    - `face` is words in one form and a function in another. `options` and `groups` are both optional, so neither gives an empty list. With `trigger`, `look`, `disabled`, `className` and `face` do nothing.
    - Fix: make the open list its own part (a searched Listbox); require options or groups; let `trigger` exclude the rest.

24. **[A] `Sheet` options that work only together** (`Sheet.tsx:116-137, 221-230`).
    - `width`, `side`, `align`, `height` and `anchor` act only with `laptop="popover"`; `aside` only on a low phone; `dismiss` not in the popover or side panel (read). `JamPlayerPage` and `RunLayout` pass `dismiss` with `laptop="side"`.
    - The popover keeps its form while open, but the side panel turns into a bottom sheet when the window narrows (reproduced at 800 px). That may be intended.
    - Fix: a union on `laptop`, and one rule for resizing.

25. **[A] `AddItemDialog` writes its own row** (`AddItemDialog.tsx:97-112`, read). Fix: use `Row`, and make `found` and `onPick` one option.

26. **[B] `SideNav` repeats three shared things** (`SideNav.tsx:13, 83-105`, read): the chosen look written out, a turning `ChevronRight` instead of `Chevron`, and Group's fold. `font-sans` on line 84 looks left over. Fix: `chosen-look`, `Chevron`, `Collapsible`.

27. **[B] Parts restyled from outside**
    - `TileGrid.tsx:16-17` forces button width and corners with `!`.
    - `src/styles/theme.css:968-972` finds buttons by the class name `size-11`.
    - [A] `Rail.tsx:134-136` reaches into its children's `div`, `fieldset` and `section`.
    - Fix: a `ButtonPlace` for tiles and for the score bar, and a Group that knows it stands in columns.

28. **[B] `Slider start` equal to `label` means "show the label"** (`Slider.tsx:65-73`, read; used by PassKeys and the pan slider). Fix: show the label by an option that says so.

29. **[B] `FilteredSearch at="bar"` and `"under"` make the caller render it twice** (`FilteredSearch.tsx:33-53`; `src/pages/songs/ui/ExploreScreen.tsx:86-90`, read). At `bar`, `children`, `hidden` and `onClear` do nothing. Fix: two parts, the box and the chips.

30. **[A] Shared parts use one screen's words** (read): ReorderableList and AddItemDialog use `learn`, PublishedVersionsDialog `editor`, RailTools `player`. Fix: move those strings to `common`. LessonRow's `learn` is its own subject.

## Leftovers and raw values

31. **[A] `rounded-pill` has no token**, so the panel edge's line has square ends (`PanelEdge.tsx:168`; no `--radius-pill` anywhere). Fix: `rounded-full`.
32. **[A]** Raw layers `z-40` (`PanelEdge.tsx:168`) and `z-30` (`Rail.tsx:125-127`). **[B]** `z-index: 30`, `26` and `25` in `theme.css:887, 912, 939`. Fix: use the z-index tokens.
33. **[A]** `Rail.tsx:125, 127, 233` repeats as rem the sizes that `WIDE` and `EDGES` hold in px. PanelEdge already sets the variable, so keep one source.
34. **[A]** `ReorderableGroup.onRemove` (`ReorderableList.tsx:43`) is never read. Remove it.
35. **[B]** `ItemTable.tsx:213` sets `data-panel-open` by hand, and I found no style that reads it there. Remove it.
36. **[B]** The destructive button names its own ring colour (`primitives/button.tsx:14`), so `--focus-ring: transparent` doesn't hide it (reproduced). `focus-ring-source.test.ts` can't see this, as it searches only for `ring` names. **[A]** `Toaster.tsx:58` writes the whole ring out again. Remove both.
37. **[A]** `Notice.tsx:21` can only be red; the spec also rules an orange `warning` for "nothing is lost". Both current uses are real failures, so nothing looks wrong today. **Ask the owner:** add the tone, or drop the ruling.
38. **[A]** `ask.ts:75` never removes its `abort` listener. `route-shell.ts` and `lib/note-spelling.ts` use `useContext` where the rest use `use`.

No fix above takes a feature away; 37 is the only question for the owner.

## Missing tests

- Focus after fold, hide and show in Rail, after removal in ReorderableList, and at the ends of Stepper (1, 11, 13).
- Ribbon: a plain action has no `aria-pressed` (6). ActionMenu: independent switches stay checkboxes in every state (7).
- `useTypedNumber`: a small table of steps, including 0.1 (12).
- HoverTips: a radio, a separator, the description on focus, a removed control (8–10).
- `followPointer` with two pointers (2); NameWindow and AddItemDialog closed while saving (3, 4).

## Not looked at

- `music/`, `score/`, `smufl/`; and `alert-dialog`, `drawer`, `checkbox`, `switch`, `toast`, `tooltip`, `textarea`, `input`, `kbd` and `spinner` in `primitives/`.
- The bodies of most test files; I read mainly their titles.
- Whole app screens in the browser. Parts were probed alone, in English and the light theme.
- Dark theme, high contrast, reduced motion, Russian text length and large text were not tried, only read in the classes.
- A real phone or a real screen reader; touch and the accessibility tree were Chrome's emulation.
