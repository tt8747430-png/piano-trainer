# Flat 26.11.1 — text, lyrics and chord symbols on the score

How text is placed, typed, moved between positions and styled; the exact chord-symbol input grammar; the step-by-step chord builder; Roman numerals and figured bass.

**Sources and tags.** Chunks under `out/renderer/assets/`. The chord grammar is read from the parser functions in `ScoreSelectedTools-DH8wKwS2.js` (labels and token lists only; the code is not reproduced). The text fields are in `ScoreTextTools-CPT9Gu7p.js`. Position stepping is in `voiceRO-DmZYwxnt.js` (`goLeftText`, `goRightText`, `goUpText`, `goDownText`). English strings are the `editor` namespace in `vue-data-BmUy0T9j.js`.
- **E** — exact: read from code or a string; the identifier is the evidence.
- **I** — inferred, with the reason.
- **ND** — not found in the bundle.

Text type list and shortcuts are already in [`../FLAT_SETTINGS_TOOLS_FLOWS.md`](../FLAT_SETTINGS_TOOLS_FLOWS.md) §3.1 ("text" section) and §3.4 (`ScoreTextTools`); fonts per text type are in §1.3.

---

## 1. Text kinds and how each starts

| Kind (UI label) | Start | Attached to | Field | Tag / source |
|---|---|---|---|---|
| **Lyrics** ("Lyrics", placeholder "Type lyrics") | ⌘L, or click an existing syllable | A note, in a verse (level 0–5) | In-place field on the score | E `editor:lyrics`, `toggleLyricMode`; `ScoreTextLyrics` |
| **Chord** ("Chord"; actions "Add chord symbol") | ⌘K, or click an existing chord symbol | A time position on the part (staff 0) | Floating panel below the position: text field + preview, or the builder | E `editor:toggleChordMode`, `addHarmony`; `ScoreSelectedJazzChordsText` |
| **Roman Numerals** | ⌘⇧K | A time position | Text field or builder | E `editor:toggleClassicChordMode`; `ScoreSelectedRomanNumeral*` |
| **Figured bass** | ⌘B | A time position, in a level | In-place field | E `editor:toggleFiguredBassMode`; `ScoreTextFiguredBass` |
| **Annotation** (staff text; placeholder "Type annotations"; actions "Add staff text") | ⌘E | A time position on a staff, above or below | In-place field | E `editor:word`, `addWord`; `ScoreTextWord` |
| **Rehearsal** | Letter, measure-number or custom tool | A measure | Popover | E §3.1; `ScoreSelectedRehearsal` |
| **Tempo text** | Tempo tool | A time position | "Tempo Editor" popover (word list Grave…Prestissimo, "No text") | E `editor:tempoWords`, `tempo.edition` |
| **Repeat X times** | Tool | A barline | Popover, placeholder "Times to repeat" | E `editor:addRepeatXTimes` |
| **Credits** (title, subtitle, composer, lyricist, arranger, rights) | "Edit Score Credits (Title, Composer...)", or click a credit on the page | The score | Dialog | E `editor:toolbar.document-settings`; `ScoreEditor` |
| Free text anywhere on the page (text frames, footers) | — | — | — | ND |

## 2. The in-place text field (lyrics, annotation, figured bass)

| # | Behaviour | Tag / source |
|---|---|---|
| T2.1 | The field sits on the score at the item's position (`requestPosition`) and takes the **score's font, size, weight and style** for that text type, so typing looks like the result. It is re-placed after every redraw. | E `ScoreTextInput` (`fontOptions.fontSize`, `fontFamily`, `bold`, `italic`; watches `lastDrawTs`) |
| T2.2 | **Commit on leave.** Moving to another position, pressing Enter, or closing the field writes the text. An **empty** field removes the item. Unchanged text writes nothing. | E `ScoreTextLyrics`/`ScoreTextWord` (`trim().length === 0` → remove; change check before `addLyric`/`addWord`) |
| T2.3 | **Esc** closes the field and deselects. | E `ScoreTextInput` (`Escape` → `unselect`) |
| T2.4 | **⌘Z / ⌘Y** are swallowed inside the field (no score undo while typing). | E `ScoreTextInput` (`ctrlKey\|\|metaKey` with `z`/`y` → `preventDefault`) |
| T2.5 | **Enter** commits and goes to the next position. | E `actionEnter` → `goRightText` |
| T2.6 | **← at the start / → at the end** of the text go to the previous/next position; inside the text they move the caret. | E `ScoreTextInput` (`selectionStart === 0`, `selectionEnd === length`) |
| T2.7 | **Backspace at the start** goes to the previous position. | E `actionBackspace` → `goLeftText` |
| T2.8 | **↑/↓**: lyrics change verse (0–5); annotations move above/below the staff; figured bass changes level (0–5). | E `voiceRO` `goUpText`/`goDownText` (`Math.max(0, level-1)`, `Math.min(5, level+1)`, `placement ABOVE/BELOW`) |
| T2.9 | **IME composition** is respected: no shortcut fires while composing. | E `ScoreTextInput` (`compositionstart`/`end` flag, `isComposing` check) |
| T2.10 | **Next position.** "Next" is the next time position on that staff that has either a note onset in any voice or an existing item of the same kind; at the end of a measure it continues into the next measure. | E `voiceRO` position search over `getEntities` plus every voice's note starts |
| T2.11 | On the mobile editor, empty lyric and annotation slots are drawn so they can be tapped. | E `getSelectedEntityContext` |

## 3. Lyrics

| # | Key | Result | Tag / source |
|---|---|---|---|
| L1 | **Space** | Commit the syllable **without** a hyphen and go to the next note. ⇧Space or ⌥Space types a real space inside the syllable. | E `ScoreTextInput` (`" "` → `actionSpace` unless `shiftKey \|\| altKey`); `ScoreTextLyrics` (`newHyphen:false`) |
| L2 | **-** (hyphen) | Commit with a hyphen to the next syllable and go to the next note. The hyphen itself is not kept in the text. | E `actionMinus` (`newHyphen:true`; last char sliced off) |
| L3 | **_** (underscore) | Commit with a melisma (extender line) and go on. An empty syllable with a melisma is kept (shown as "_"). | E `actionUnderscore` (`newMelisma:true`); `hasRightMelisma` → `"_"` |
| L4 | Enter, ←/→, Backspace, ↑/↓, Esc | As §2. | E |
| L5 | Verse count | 6 (levels 0–5). | E `Math.min(5, …)` |
| L6 | Editing an existing syllable | Its hyphen and melisma are kept when only the text changes. | E (`hasRightHyphen`/`hasRightMelisma` reused when not given) |
| L7 | Lyric font | Layout > Text styles > "Lyrics". | E cited §1.3 |

## 4. Staff text (annotation)

| # | Behaviour | Tag / source |
|---|---|---|
| A1 | Typed at the cursor position; ↑/↓ toggles above/below; Enter/→ next position; ←/Backspace previous. | E `ScoreTextWord`, `voiceRO` |
| A2 | Changing only the placement (text unchanged) still writes. | E `ScoreTextWord` change check includes `placement` |
| A3 | Styles, expression vs technique kinds, bold/italic per item | ND: one "Annotations" text style for the score (§1.3) |

## 5. Chord symbols

### 5.1 Two input methods

| # | Behaviour | Tag / source |
|---|---|---|
| C1 | ⌘K opens the chord panel at the cursor's time position (or the clicked chord's). It shows **either** a text field **or** a step-by-step builder; a round button ("Expand"/"Reduce") switches between them and the choice is remembered (`useJazzChordsTextInput`). | E `ScoreSelectedTools` (`toggleJazzChordsInputType`, `useJazzChordsTextInput`) |
| C2 | The text field opens with the existing chord as its text (or placeholder "C7" when empty) and shows a **live preview** of the parsed chord above it as you type. | E `JazzChordsTextDropdownContent` (`textPlaceholder: "C7"`, `ChordPreview`) |
| C3 | The panel's button reads **Add**, **Update** or **Remove** (red) depending on whether a chord exists and the field is empty. | E `actionText` (`flat:add`/`flat:update`/`flat:remove`), `actionTheme: "fill-red"` |
| C4 | On a phone the panel docks at the bottom (`rootWide` on small screens). | E `ScoreSelectedJazzChordsText` |

### 5.2 Keys in the text field

| Key | Result | Tag / source |
|---|---|---|
| **Enter** | Add/update the chord (only if it differs) and go to the next position; on an empty field with an existing chord, remove it; on an empty field with none, just go to the next position. | E `doButtonAction`, `addChord` (`isChordDifferent` → `addHarmony`; then `goRight`) |
| **Esc** | Close without writing. | E `onKeydown` `esc` → `close` |
| **← at start / → at end** | Previous/next position. | E `isOnLeftBoundary`, `isOnRightBoundary` |
| **⌘← / ⌘→** | Previous/next position from anywhere in the text. | E `onKeyDown` (`ctrlKey\|\|metaKey`) |
| **Backspace at start**, **⌘Backspace** | Remove the chord and go to the previous position. | E `removeChord` → `removeHarmony`, `goLeft` |
| ↑/↓ | Nothing. | E `goUp(){}`, `goDown(){}` |
| Space | Types a space (no advance in the text field). | I: Space is not handled, and `keypress` is stopped from reaching the score |

### 5.3 Input grammar (text field)

Parsing runs left to right on every keystroke; at each stage the **longest matching** pattern wins.

| Stage | Accepted | Notes | Tag / source |
|---|---|---|---|
| 1. Root | `A`–`G`, either case. Missing → **C**. | | E parser `mu`/`cu` |
| 2. Root accidental | `##`, `bb`, `#`, `b` | Spaces allowed before it. | E `pu` |
| 3. Quality | **major-7 family**: `maj`, `Maj`, `M`, `^`, then `7` `9` `11` `13`; a bare `maj`/`M`/`^` means **maj7**. **minor**: `-`, `min`, `m`, then `2`, `5`, `6/9`, `69`, `6`, `7`, `9`, `11`, `13` (bare = minor triad). **minor-major**: minor token + major token (`mM`, `-^`, `minmaj`…) then `7`–`13` (bare = mM7). **diminished**: `o`, `dim`, `d`, then `7`–`13` (bare = dim triad). **augmented**: `+`, `aug`, then `7`–`13` (bare = aug triad). **half-diminished**: `1/2dim`, `1/2o`, `1/2`, `ø`, then `7`–`13` (bare = ø7). **augmented-major**: aug token + major token (bare = +M7). **plain numbers**: `2`, `5` (power chord), `6/9`, `69`, `7/6`, `76`, `67`, `6`, `7`, `9`, `11`, `13`; nothing = major triad. | Case matters: `m` minor, `M` major-7. | E candidate lists `At`, `Lr`, `jl`, `Hr`, `Zl` and their number tables |
| 4. Degree changes | Split into tokens at `add`, `no`, `#`, `b`, `-`, `+`, `sus`, `omit`, `,`. Each token: a degree among `2 3 4 5 6 7 9 11 13`; `#`/`+` raise, `b`/`-` lower, `=` natural; `no`/`omit` removes the degree; `sus`, `sus2`, `sus4`, `sus24` suspend (drops the 3rd, adds 2 and/or 4; bare `sus` = sus4). Lower-cased first. | Stops at `alt`, `Alt` or `/`. | E `Ra`, `ga`, `_a`, `Jt`, `Da`, `Pr` |
| 5. Bass | `/` then a letter and `##`/`bb`/`#`/`b`. | Slash chord. | E `wl`, `bl`, `kl` |
| 6. Altered | `alt` or `Alt` anywhere → an altered ("alt.") chord. | | E `Al`, `Tl` |

Examples (I: worked through the grammar above): `Cmaj7` = `CM7` = `C^`; `F#m7b5` → F♯ minor 7 with ♭5; `Bbsus` → B♭sus4; `G7#9b13` → G7 ♯9 ♭13; `D/F#` → D over F♯; `E7alt` → E7 alt.

### 5.4 How the typed chord is shown back

| # | Behaviour | Tag / source |
|---|---|---|
| D1 | The field is refilled from the stored chord in a canonical spelling: root + accidental (`#`, `b`, `##`, `bb`) + quality text + degree text (sus first, then each change as `b9`, `#11`, `no5`, natural degrees joined with `,`) + `/bass` + ` alt.`. | E `yu`, `zr` |
| D2 | How chords are drawn on the score (symbols vs text for minor, major, diminished; "Use symbols for jazz chords") is a score-wide Layout setting. | E cited §1.3 "Chord style" |
| D3 | Chords follow concert or written pitch with the "Toggle Concert Pitch" view. | E `voiceRO` (`isConcertPitch ? getConcertHarmonies : getJazzHarmonies`) |
| D4 | On a part with tab, adding a chord also generates a **fretboard diagram** for it (a stored frame for that chord, else a suggestion). | E `addChord` (`hasTabFrameEnabled` → `getFrameWithHarmony` ?? `getMainFrameSuggestion`) |

### 5.5 The chord builder (touch-first, also on desktop)

| # | Behaviour | Tag / source |
|---|---|---|
| B1 | Four steps shown as tabs: **Degree** (root), **Quality**, **Degree Modifications** ("Degree Mod."), **Inversion** (the bass note). | E `editor:jazzChords.step` |
| B2 | Quality is chosen by size tabs **5, 6, 7, 9, 11, 13**, then a quality: 5, Maj, min, Aug, °, 2, m2, 6, 6/9, 7/6, m6, m6/9, 7, M7, +M7, +7, mM7, m7, °7, ø7, 9, M9, +9, +M9, mM9, m9, °9, ø9, 11 … ø13. | E `editor:jazzChords.size`, `jazzChords.quality` |
| B3 | Degree modifications: "Add Degree", per degree "Degree {{value}}" with its pitch, "Sus2", "Sus4" ("Suspension"), "omit"/"No"; "Add alt."/"Remove alt.". | E `editor:jazzChords.*` |
| B4 | Inversion lists the chord tones as bass options: "None", "First, E", "Second, G"… | E `editor:jazzChords.inversion`, `inversion-label` "{{inversion}}, {{pitch}}" |
| B5 | Each step also takes typing: root step reads a letter with `#`/`b`/`s`/`f` (and doubles); quality step reads a quality; degree step uses the grammar of 5.3 stage 4; inversion step reads a bass letter. | E builder `onTextInput` (`xa`, `Yn`, `Pr`, `Ha`) |
| B6 | Keys: **Space** next step; **Enter** add the chord ("Press `Enter`"); **Esc** close; **↑/↓** previous/next staff; **⌘←/⌘→** previous/next position; **⌘Backspace** on an empty root step deletes the chord. | E builder `onKeydown` (`space` → `next`, `enter` → `addChord`), mixin `Ja` |
| B7 | A **ChordPreview** draws the chord as notes while building. | E `ChordPreview` component |

### 5.6 Suggestions

| # | Behaviour | Tag / source |
|---|---|---|
| G1 | The text field has **no suggestion list**: it parses deterministically and previews. | E `JazzChordsTextDropdownContent` (no list rendered) |
| G2 | The bundle also ships an older chord library with a **prefix dictionary**: a typed quality such as `m`, `7`, `min`, `-`, `M`, `dim`, `aug` returns candidate chords in order (for example `m` → minor, minor 7, maj7, m7♭5; `7` → dominant 7, 7sus4, 7♯5…; `aug` → augmented, 7♯5); anything else is prefix-matched against a pattern table, and offers an "alt" twin when fewer than three candidates match. In this build it is used to name chords on the fretboard-diagram editor. | E library methods `checkDic`, `lookupMatching`, `suggestAlt`; I: its only caller found is `FrameDropdownContent.chordName` |
| G3 | Chord suggestions from the notes under the cursor (harmonic analysis) | ND |

## 6. Roman numerals

| # | Behaviour | Tag / source |
|---|---|---|
| R1 | Grammar: optional `#`/`b`/`s`/`f` (before or after), numeral `i`…`vii` or `N` (Neapolitan, forced major II); **case sets major/minor**; quality `maj`/`Maj`/`M`/`^`, `-`/`min`/`m`, minor+major, `o`/`dim`/`d`, `+`/`aug`/`a`, `1/2dim`/`1/2o`/`1/2`/`ø`; inversion figures `7`/`5` root, `65`/`6` first, `43`/`64` second, `42`/`2` third (`7`, `65`, `43`, `42`, `2` also make it a seventh chord); `/` + numeral for a secondary ("Of degree"), its case setting the mode. | E parser `Mm`, `Im`, `vm`, `em` (`Yc`), `gm` |
| R2 | Builder steps: Degree, Quality (Triads/Sevenths; Maj, Min, Aug, °, 7, Maj7, Aug7, mM7, min7, °7, ø7), Inversion (Root, First, Second, Third; a triad has no third inversion), "Of degree" ("Add /", "Remove of degree"). | E `editor:romanNumerals` |
| R3 | Keys in the builder: `/` adds the "Of degree" step (from the Degree or Inversion step); ⌘←/⌘→ ("Press `Ctrl + ←`") previous/next position; ⌘Backspace on an empty step deletes the numeral or the secondary. | E `trySlash`, `tryDelete`; `editor:romanNumerals.shortcut` |

## 7. Figured bass

| # | Behaviour | Tag / source |
|---|---|---|
| F1 | Typed as text and parsed by the bundled figured-bass library (prefix/suffix figures); shown back from the stored figures. | E `ScoreTextFiguredBass` (`resolveString`, `resolveChord`, `figurePrefix`, `figureSuffix`) |
| F2 | ↑/↓ change the level (0–5); Enter/→ next; ←/Backspace previous; empty removes. | E §2 |

## 8. Placing and moving text: summary

| Question | Answer | Tag / source |
|---|---|---|
| Can text be dragged? | No; no text kind has a drag mode. | E `ScoreDrawer` (click/hover only) |
| How is it moved in time? | Delete it and type it at another position; or step the field with ←/→ before typing. | I: from the above |
| How is it moved vertically? | Annotations: above/below only. Lyrics/figured bass: verse/level. Chord symbols: fixed above the staff. | E §2 T2.8 |
| Text font and size | Per text type for the whole score (Lyrics, Title, Subtitle, Composer, Lyricist, Arranger, Chords, Rehearsals, Annotations, Part names, Measure numbers, Page numbers, Tempo marks…), bold, italic, size in pt or staff spaces. | E cited §1.3 |
