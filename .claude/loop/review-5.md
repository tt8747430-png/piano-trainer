# Review 5: the whole design system (2026-12-28)

"Reproduced" = seen in a headless browser; "read" = followed in the code. Paths without a folder are in `packages/ui/src`.

1. **A floating editor panel can open outside the window** (reproduced: a saved `right: 1400` in an 1100 px window). `Rail.tsx:242`
   limits the place only while dragging. Limit it when drawing and on resize, in the same function.
2. **A small Play that is off looks on** (reproduced). `PlayButton.tsx:10,109`: `QUIET_LOOK` as `className` beats the off look. Make quiet
   yellow a tone in `button-look.ts`; the editor's (`score-editor/ui/EditorHeader.tsx:21`) says why; the menu half takes the `reason`.
3. **Forced colours never reach sliders and switches** (reproduced). `styles/theme.css:165` sits in `@layer base`. Move it out; borders on the
   switch, progress and slider tracks; swatches and piano keys keep their colours.
4. **"/" is dead on a Russian keyboard** (reproduced). `SearchBox.tsx:50` binds `key`; bind `code: 'Slash'`, one constant with `RailTools.tsx:32`.
5. **Published versions: every button is just "Restore"** (reproduced). `PublishedVersionsDialog.tsx:72`: `Group` and `Row`, each described by its
   date, `waiting` on the pressed one.
6. **The same window loads for ever when `versions()` throws** (reproduced). A rejection is `failed`, with a way to try again.
7. **The number Stepper says nothing after + or −** (reproduced: no live region). `Stepper.tsx:129`: one live value for both forms.
8. **On touch an option that is off never says why** (reproduced). `Choice.tsx:228`, `HoverTips.tsx:132`: the reason under a `field` Choice; the tip
   on tap for Choice and Button.
9. **`Picker` can be off with no reason** (read). `Picker.tsx:38`: `reason` in place of `disabled`; `player-setup/ui/AccompanimentRows.tsx:42`.
10. **The site's versions example shows 11 April for 4 November** (reproduced). ISO dates in `design-system/ui/groups/Dialogs.tsx:21`.
11. **Hover and press looks written by hand:** `primitives/slider.tsx:47`, `Field.tsx:266`, `ReorderableList.tsx:84`, `FilterChips.tsx:78`,
    `music/pickers/PickerRing.tsx:13`, `SwipeRow.tsx:266`.
12. **No `reacts` at all:** `Group.tsx:178`, `ItemTable.tsx:62,210`, `InfoTip.tsx:8`, `Ribbon.tsx:158`.
13. **Raw layer numbers:** `ReorderableList.tsx:86,96`, `LessonRow.tsx:99`, `SwipeRow.tsx:233`, `primitives/drawer.tsx:92`, `theme.css:398`.
14. **Ribbon tools are 36 px on a laptop,** 40 is the least. `button-look.ts:143`.
15. **`ReorderableList fixed` still moves** (reproduced). Name it for what it does; caller `collection/ui/ShelfEditor.tsx:76`.
16. **`TempoPicker` ignores `onHear` without a `unit`.** `music/pickers/TempoPicker.tsx:78`: not possible in the type.
17. **`Choice` takes `info` without `field`,** where it does nothing. Part of the `field` type.
18. **Texts about parts that are gone** (`design.json`, en and ru): Music pickers "a clef"; Playback "loop, tempo and volume" (PlayerBar and
    CountInBeat); Song blocks "a song's cover"; Bars "the actions of a page" (only Rail); Chords "the hands that play them"; Page parts "when
    a page can't open"; MusicPicker "on one ring" (also tiles); Slider "the exact number matters less" (also typed).
19. **Shown code uses names it never declares:** `groups/Filters.tsx:15`, `groups/Dialogs.tsx:26,192`, `groups/Songs.tsx`.
20. **Exports nobody uses:** `scrollerOf`, `useStepDrag` in `lib/index.ts`; types `VersionsFound`, `FunctionChord`, `RunShown`, `SideNavPart`.
21. **No tests** for 1, 2, 4, 5, 6: one each, failing first.

Not read: 3D piano, page turner, `music/score/**`, smufl, the site groups Rows, Feedback, Tools, Menus, Fields, Scores, Playing, Library,
Lessons, PlayerSettings, Blocks, Chords, Music, Signs, Docs.
