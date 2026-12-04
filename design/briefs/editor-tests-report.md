# Editor tests to green: plan and report

Plan: merge `claude/keen-gates-q9bnit`; take the files smallest first (pan-zoom, label-row, playhead-place, Playhead,
SheetPage, SheetLayoutPicker, use-heard-playhead, SheetMusic, ScoreSheet, RecordReview, LayoutPanel, EditorPanel,
OriginalEditing, ScoreEditorPage); judge each red test against the board's code and the spec; one commit per file.

| File                            | Red before | Green after     | Rewritten                                                       | App fixed                                                                     | Deleted (ruling)                                        |
| ------------------------------- | ---------- | --------------- | --------------------------------------------------------------- | ----------------------------------------------------------------------------- | ------------------------------------------------------- |
| shared/lib/pan-zoom             | 1          | yes             | the fit stops at 1.5                                            |                                                                               |                                                         |
| shared/ui/score/label-row       | 1          | yes             | measured at PRINT_SCALE                                         |                                                                               |                                                         |
| shared/ui/score/playhead-place  | 1          | yes             | top to bottom staff line                                        |                                                                               |                                                         |
| shared/ui/score/Playhead        | 1          | yes             | as playhead-place                                               |                                                                               |                                                         |
| shared/ui/SheetPage             | 1          | yes             | page 1 unnumbered                                               |                                                                               |                                                         |
| shared/ui/SheetLayoutPicker     | 2          | yes             | Page · Panorama                                                 |                                                                               |                                                         |
| score-editor use-heard-playhead | 1          | yes             | stays where Play stopped short                                  |                                                                               |                                                         |
| widgets/sheet-music SheetMusic  | 4          | yes             | loop band, no playhead at rest                                  |                                                                               |                                                         |
| widgets/score-sheet ScoreSheet  | 3          | yes             | page by default, panorama double-click, caret line              |                                                                               |                                                         |
| EditorPanel                     | 3          | yes             | palette tablist and regions                                     | NotationPanel selector loop; EditActs key                                     |                                                         |
| LayoutPanel                     | 2          | yes             | via the shared openMenu helper                                  |                                                                               |                                                         |
| OriginalEditing                 | 3          | yes             | ☰ closed by Escape                                             |                                                                               |                                                         |
| ScoreEditorPage                 | 63         | 54 green, 9 red | band, ☰, View, Piano keys, palette, Credits, Transpose stepper | Note input pill name; Credits keeps a catalog song unversioned when unchanged | 2 (R74: Transpose steps at once, no Apply, no Use this) |
| RecordReview                    | 1          | red             |                                                                 |                                                                               |                                                         |

Shared helper: `src/app/testing/editor-gear.ts` `openMenu` (Menu ☰ and its rows) and `recordTake` (MIDI keyboard ›
Record), callers renamed.

Left red (10): every test that records a take. The board (R74, `kit.py` hdMidi/hdRec) puts Record in the MIDI keyboard
popover; the app's `widgets/score-band` (ScoreBand, PhoneScoreBand) renders `MidiKeyboardRows` with no Record row, and
`useRecordTake().record` has no caller. That widget is outside this brief's boundary.
