# Review 2: the music parts of `@piano/ui`

**Method.** I read the parts and their callers and changed nothing in the repository.

- "Reproduced" means the part was rendered alone in headless Chrome from the dev server's modules, unless a page is named.
- "Read" means the code only.
- Paths are under `packages/ui/src/music/`.

**[A]** `piano-keyboard/`, `piano-3d/`, `pickers/`, and their callers `Piano.tsx`, `TempoPopover.tsx`.
**[B]** everything else, including `score/` and `index.ts`.
Finding 16 (words) comes after both, because it touches shared locale files.

## Bugs

1. **[A] The 3D piano sends keyboard focus out of the picture.** `piano-keyboard/use-piano-keys.ts:98` keeps the first `range.from` for ever.
   - Reproduced: range 36–48 changed to 84–96, then Tab. Focus is on C2, and its tag is hidden at x = −382.
   - The flat keyboard corrects this in `FlatKeys.onFocus`; 3D does not.
   - Fix: `useKeySteps` takes the shown range and moves a tab stop that lies outside it. Both views use it.

2. **[A] The piano's arrow keys swallow browser shortcuts.** `use-piano-keys.ts:99-105` ignores modifiers.
   - Reproduced: Alt+Left and Cmd+Left on a key are `defaultPrevented`.
   - Fix: return early when Alt, Ctrl or Meta is held.

3. **[B] The sounding chord is not yellow.** `SongChordList.tsx:93-113`.
   - Reproduced: the sounding chord differs only by weight, 500 to 600. Colour, background and key dots are the same.
   - This breaks "yellow plays". `ChordsOverLyrics.tsx:141` shows it.
   - Fix: give it the `bg-play` look. `KeyDiagram`'s `sounding` works only with `marks="filled"`; make it work for both.

4. **[A] The time signature wheel** (`pickers/StaffWheel.tsx:44-60`). All reproduced:
   - The right button turns it (4 to 5).
   - Three steps arriving before a render move it by one.
   - Another pointer's move turns it back.
   - Fix: keep the pointer's id and the value at the press, accept only the main button, and compute the value from the total distance.

5. **[B] The split line in a take** (`NoteRoll.tsx:45-53`) ignores the pointer's id.
   - Reproduced: a second finger makes the split jump from 62 to 53, and lifting it ends the first finger's drag.
   - Fix: the same as 4, as one shared `lib` drag hook. [B] writes it and [A] adopts it afterwards.

6. **[A] One hand file that fails to load hides the whole piano.** `piano-3d/stage.ts:492-497`.
   - Reproduced by blocking the `.glb` files: the error covers the keys.
   - Fix: keep the piano, leave the hands out, and report the error. Only a failed stage shows the message.

7. **[A] A key held on the flat keyboard is never released if the keyboard goes away.** `use-key-pointers.ts:42-55` has no release in its cleanup; 3D's hook has.
   - Reproduced on unmount and on 2D to 3D: `+60`, never `-60`.
   - In the app, `useLiveVoice` releases when `Piano` itself unmounts, so only a view switch with a key down is left. I did not reproduce that in the app.
   - Fix: see 9.

8. **[A] `TempoPicker` allows an upside-down range.** `pickers/TempoPicker.tsx:56`.
   - Reproduced: mark 120, up to 112.
   - The editor is safe only because `TempoPopover.tsx:39-45` repairs it.
   - Fix: move that rule into the picker and delete `within`'s copy.

## Interfaces and duplicates

9. **[A] The piano's interface is unclear** (`PianoKeyboard.tsx`, `keys-props.ts`; read). Its one app caller is `Piano.tsx`.
   - `range` (what to fit) and `inView` (what to scroll to) do not say what they are.
   - `inView` and `narrow` do nothing in 3D. `angle` and `music` do nothing in 2D.
   - `hands` becomes `fingers` in 2D.
   - `onView` is optional and only ever called with `'2d'`, so "Show the 2D piano" can do nothing.
   - The defaults for `view`, `hands`, `angle` and `namedKeys` are never used by the app.
   - `draws3D()` is asked in `Piano.tsx` twice and again inside.
   - `KeyMark.label` can be text, a note or a finger, beside separate `note` and `finger`.
   - Fix:
     - Make `view` a union: `{ kind: '2d', narrow }` or `{ kind: '3d', angle, music, onFlat }`.
     - Rename to `fits` and `shows`.
     - Use one word, `hands`, and no defaults.
     - Ask `draws3D` in one place.
     - Use one pointer hook for both views, with release on unmount, blur and hidden page.

10. **[A] `MusicPicker` drops options silently** (`MusicPicker.tsx:120-215`).
    - Reproduced for keys: `after` shows only when `PickerLayoutContext` is `palette`.
    - Read: `atonal` works only there; `oneMode` and key `spellings` only in the ring; `trigger` and `className` do nothing with `look="open"`.
    - The layout called `'grid'` draws a ring.
    - Fix: replace the context with a `look="palette"` that alone accepts `after` and `atonal`.

11. **[A] Repeated in 3D** (read).
    - The 88 keys are listed in `keyboard.ts:16`, `printed-names.ts:13` and `keys.ts:42`, beside `PIANO_LAYOUT.keys`.
    - `isRinged` is written out again at `stage.ts:370`.
    - `NO_KEYS` is two different things.
    - `use-keyboard-scroll.ts` takes `keys`, which is always the same, and a `white = ''` default nobody uses.

12. **[A] `choreograph` is quadratic and runs twice** (`choreography.ts:68-97`; called in `Piano3D.tsx:148` and `stage.ts`).
    - Timed per run: 1,000 notes 43 ms, 4,000 notes 122 ms, 10,000 notes 499 ms.
    - Fix: compute it once in `Piano3D` and pass it in. Sweep the notes once, and call `noteFingers` once instead of once per hand.

13. **[B] Parts that are two parts, or not one alone.**
    - `PlayerModeTabs` throws without a `Tabs.Root` (reproduced). Let `PlayerBar` own it, or make it a `Choice`.
    - `ChordFunctionTiles` without `onPlay` is another part, where `sounding` and `chosen` do nothing (read). Split off the still line.
    - `RunSummary` chooses between two parts by `'run' in props` (read). Keep one, and let `SongRun` be a function that makes its figures.
    - `SongChordList` changes its whole look by `sounding !== undefined` (read). Give it a named `look`.

14. **[B] The score has a hidden interface** (`score/index.ts`, `page-text.ts`; read). About a dozen contexts set how it looks: moves, chords between, tempo look, bar numbers, verses, ranges, answers, hidden marks, font, notation style, chord print, page styles. `ScoreLayoutShown.tsx` provides most of them.
    - Fix: one `ScoreLook` value in one context.

15. **[B] Right and wrong are drawn from three tables** (read): `RunFrame` MARKS, `verdict-shape.ts`, `AnswerNotehead` TONE. "Right" is ✓ in one and ● in another.
    - Fix: one table in `verdict-shape.ts`.

16. **[after both] Words from single screens inside the package** (read):
    - `account` and `player` in `SongRun`, `account` in `RunFrame`
    - `practice` and `editor` in `TempoPicker`
    - `editor` in `NoteRoll`, `practice` in `ProgressionField`
    - `songs` in `use-cover-colours`, `player` in `Piano3D`
    - Fix: move them to `music`.

## Smaller

17. **[B] Too many live regions.** `ScoreSkeleton.tsx:49` gives every waiting system a `role="status"`. Reproduced on `/play/burgmuller-100-2`: nine at once. Use one per sheet.

18. **[B] Tokens and colour** (read).
    - `score.css:216` onward has raw hex note colours, and I found no tokens for them.
    - `RollPlayhead.tsx` is blue though it plays.
    - The split line is `destructive` red though nothing is wrong.
    - Raw `z-10`/`z-20` in `PlayerBar`, `NoteRoll`, `PageTurn`, `ScoreCornerTools`, `EngravedScore`; for [A], in `Key`, `FlatKeys`, `StaffWheel`.

19. **[A] `Key.tsx:68`** has `outline-none` with its own ring, and `hover:brightness-95` instead of `reacts` (read).

20. **[B] Leftovers** (read).
    - `use-sheet-choice.ts:107` vibrates directly; use `lib/haptics`.
    - `score/verovio/engine.ts:9` branches on test mode in production code; inject the engraver.
    - `PlayerTransport` turns buttons off with no reason (`canPlay`, used by `ChordPlayer.tsx:588`).
    - `COARSE_REACH` is exported from `/music` though it is a `lib` value.

## Would take something away

Nothing above does.

## For the owner

- `ScorePaper` has five forms (`printed`, `pages`, `panorama`, `phone`, `lines`); the spec says three. Which is right?
- The paints `sand`, `grass` and `lilac` draw orange, green and violet. Should they be renamed? Check first whether playlists and courses save these names; if so, a carry-forward step is needed. `paint.ts` is outside both groups.

## Missing tests

- **[A]**
  - tab stop after a range change
  - arrows with modifiers
  - release on unmount, and several fingers, for both views
  - hands failing to load
  - a tempo mark passing `upTo`
  - `StaffWheel` drag
- **[B]**
  - `NoteRoll` split with two fingers
  - the sounding chord's look
  - `useSheetChoice` with touch (its one test is for the mouse)

## Checked and dropped

- **WebGL contexts:** no warning after 20 switches between 2D and 3D.
- **3D frames:** no forced layouts in 3 s of playing; about 0.2 s of script.
- **3D re-render:** about 3 ms with 8,000 notes.
- **Engraver queue:** no backlog after 12 quick resizes in `/edit/burgmuller-100-2`.

## Not looked at

- The `verovio/svg-*.ts` files, and the insides of most tests.
- Real phones, real touch (pointer events were simulated), Safari, screen readers, Russian, the dark theme.
- `/practice/scales` and `/practice/chords` were only opened, with no console errors.
- Read but not tried: a page-turn glide against a mouse drag (`page-turner.ts:71-90`), and browser zoom changing the 3D pixel ratio (`stage.ts:218`).
