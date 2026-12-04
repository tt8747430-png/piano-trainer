# Piano Trainer vs Sibelius 26.8: note input, MIDI, playback, chord symbols, settings, shortcuts

**What was compared:**
- **Piano Trainer** at `~/projectsGIT/Personal/piano-trainer`, branch `main` @ `46ff893e6` (2026-12-04). Sources: `src/`, `CLAUDE.md`, `design/specs/*.md`, and the ADRs. `docs/` is now empty because commit `45aba5b4d` removed `docs/adr/`. ADRs are therefore cited from `45aba5b4d^:docs/adr/<file>`.
- **Avid Sibelius 26.8.0.12116**, macOS bundle `/Applications/Sibelius.app`, used statically:
  - the Reference manual text, cited "Ref p.N". N is the `=== PAGE N ===` marker; the printed page is N − 56.
  - strings in `Contents/MacOS/Sibelius` (**bin**): resource ids `IDS_*`, command ids `COMM_*` and Keypad icon names `keypad_*`.
  - the sibling folders `../playback-and-midi/`, `../library-data/chord-types.json`, `../score-editing/` and `../plugins/`.
  - `../playback-and-midi/MIDI_INPUT.md` did not exist yet when this was written, so section 2 cites the manual directly. `../preferences/` was still empty.

**Evidence tags (every row has one):**
- **[code] `file:line`:** read in the Piano Trainer repo. Paths are relative to `src/` unless they start with `design/` or `CLAUDE.md`.
- **[rule]:** quoted or paraphrased from the repo's own rule docs (CLAUDE.md, ADR, spec).
- **[S] Ref p.N / bin:** Sibelius, exact.
- **inferred:** my conclusion, with the reason stated.
- **absent:** nothing was found. The grep is named, run over `features/score-editor pages/score-editor shared/lib/music shared/lib/notation` unless another scope is given. This is a strong signal but not a proof.
- **not documented:** the Sibelius manual does not state it.

**A correction to the earlier Dorico comparison.** `../../dorico/piano-trainer-comparison/PIANO_TRAINER_VS_DORICO.md` was written against an older checkout at `a984ded78`. It listed these as present in Piano Trainer: latency calibration, a MIDI log, pedal polarity, a touch curve and a MIDI octave shift. At `46ff893e6` none of them exist (`grep -rliE "calibrat|polarity|velocityCurve|midiLog" src` = 0). The step-chord window is now **100 ms**, not 80 (`features/score-editor/model/keys-played.ts:9`). This file uses the current code.

**Key notation:** `Win / Mac`. Mod = Ctrl on Windows, Cmd on Mac. Piano Trainer's "Mod" = ⌘ on Mac, Ctrl elsewhere.

---

## 1. Note input: the Sibelius Keypad (all 6 layouts, every key) vs Piano Trainer

### 1.0 How the Keypad works [S]
| Fact | Value | Source |
|---|---|---|
| Layouts | 6: `Common notes` (F7), `More notes` (F8), `Beams/tremolos` (F9), `Articulations` (F10), `Jazz articulations` (F11), `Accidentals` (F12) | Ref p.62, p.292; bin `IDS_PALETTE1..4` |
| Switch layout | F7–F12. Keypad `+` = next layout. Back to the first layout: F7, Shift-`+` (Windows) or Keypad `−` (Mac) | Ref p.294, p.836; bin `COMM_PALETTECHANGE_1` "First keypad layout", `COMM_PALETTECHANGE_NEXT` "Next keypad layout" |
| Key positions (the numeric keypad differs by platform) | Slot A = Win `/` / Mac `=` · Slot B = Win `*` / Mac `/` · Slot C = Win `−` / Mac `*` · Mac-only `−` (layout change / Pitch Correction) · `+` · `7 8 9 4 5 6 1 2 3` · `Enter` · `0` · `.` | bin `COMM_DIVIDE` "keypad_/(windows)_=(mac)", `COMM_MULTIPLY` "keypad_*(windows)_/(mac)", `COMM_SUBTRACT` "keypad_-(windows)_*(mac)", `COMM_NUMPADMAC` "keypad_-(mac)" |
| Buttons are sticky | During input every button except accidentals stays pressed for the following notes | Ref p.301 |
| Several layouts at once | Buttons from more than one layout can be chosen; all of them apply to the next note | Ref p.301 |
| Shows the selection | Selecting a note lights its buttons. Tabs of other layouts that hold one of its properties light blue | Ref p.295 |
| `0` | Means "nothing": a rest, or remove all articulations / accidentals | Ref p.295 |
| Laptop | Feature set `Notebook (laptop) features` maps the main-row digits to the keypad. Shift-1…9 then add intervals | Ref p.295 |
| Alternative first layout | Preferences > Note Input `To enter a quarter note (crotchet) type`: `4 on Keypad` (default) / `5 on Keypad` (Finale's layout: 128th to breve without changing layout). With the `Pitch before duration` preset, 5 is the default | Ref p.298, p.303, p.335 |
| Voice row | Voice 1 blue, 2 green, 3 orange, 4 pink, All light blue. Shortcuts Alt/Option+1–4, +5 = all | Ref p.297, p.832 |
| Resize | `Make Keypad Larger` / `Make Keypad Smaller` / `Reset Keypad Size` (double-click the title bar) | Ref p.299; bin `IDS_KEYPAD_LARGER/SMALLER/DEFAULT_SIZE` |
| Show/hide | Ctrl+Alt+K / Cmd+Option+K | Ref p.835 |

**How each key was placed.**
- The manual's Keypad pictures (Ref p.293) are images, so keys are taken from the text where it names them (marked **exact** with the page).
- The remaining keys come from the order of the `keypad_*` icon names in the binary's Keypad table (bin). That order follows the physical grid: slot A, B, C, 7, 8, 9, (Mac −), 4, 5, 6, (+), 1, 2, 3, Enter, 0, `.`.
- The order was checked against every key the manual names: 16 of 16 on layout 1, 5 of 5 on layout 2, 11 of 11 on layout 3, 3 of 3 on layout 4 and 7 of 7 on layout 5. These rows are marked **inferred (grid order, anchored)**.
- An icon that two layouts share appears only once in the string table, so it cannot be placed on the second layout. Such keys are "not documented".
- Button labels are the binary's own tooltip strings (`IDS_*`).

**Piano Trainer's input model, for comparison.** [code]
- Pitch comes from on-screen keys, MIDI, the QWERTY piano or a double-click. There are no A–G letter names: they were rejected in `design/specs/score-editor.md:351`.
- The duration is chosen first: `stepOf(state)` in `features/score-editor/model/caret-moves.ts:19`.
- Keys are matched by physical `code` on the main row only. No `Numpad*` codes are bound (`grep -rniE "Numpad" pages/score-editor features/score-editor` = 0).
- The key table is `TOOL_SHORTCUTS` in `pages/score-editor/model/shortcuts.ts:36-112`.

### 1.1 Layout 1: `Common notes` (F7)
| Win key | Mac key | Sibelius button (bin label) | Evidence | Piano Trainer equivalent | PT evidence |
|---|---|---|---|---|---|
| Num Lock position | Clear position | `Cancel/Stop/Select None` (`IDS_ESCAPE`) | bin (first icon); key placement inferred | Esc = deselect | [code] `shortcuts.ts:188-189` |
| `/` | `=` | Accent | exact Ref p.826 | no key; palette "accent" | [code] `shared/lib/music/marks.ts:4-14`, `pages/score-editor/ui/MarkKeys.tsx:81-121` |
| `*` | `/` | Staccato | exact Ref p.826 | no key; palette | same |
| `−` | `*` | Tenuto | exact Ref p.826 | no key; palette | same |
| `7` | `7` | `Natural` | exact Ref p.826 | `0` natural | [code] `shortcuts.ts:53` |
| `8` | `8` | `Sharp` | exact Ref p.826 | `=` sharp | [code] `shortcuts.ts:54` |
| `9` | `9` | `Flat` | exact Ref p.826 | `-` flat | [code] `shortcuts.ts:55` |
| — | `−` | `Pitch Correction Tool` (drag up/down = pitch, left = flatten, right = sharpen, Option-drag = quarter tones) + back to first layout | exact Ref p.295–296; bin `IDS_PITCH_CORRECTION_KEYPAD_DRAG` | ↑/↓ diatonic step, Shift+↑/↓ semitone; no drag tool | [code] `shortcuts.ts:181-182` |
| `4` | `4` | `Quarter note (crotchet)` | exact Ref p.826 (glyph q = key 4); bin label | `3` | [code] `shortcuts.ts:39` |
| `5` | `5` | `Half note (minim)` | exact Ref p.826 | `2` | [code] `shortcuts.ts:38` |
| `6` | `6` | `Whole note (semibreve)` | exact Ref p.826 | `1` | [code] `shortcuts.ts:37` |
| `+` | `+` | `Chord Input Tool` (click = add a 3rd above; drag = choose the pitch) + next layout | exact Ref p.296–297; bin `IDS_KEYPAD_CHORD_NOTE_ADDER` | Alt+2…8 add an interval above; Chord mode (`I`) | [code] `shortcuts.ts:105,154-156` |
| `1` | `1` | `32nd note (demisemiquaver)` | inferred (grid order; Ref p.826 gives only glyph y for key 1) | `6` | [code] `shortcuts.ts:42` |
| `2` | `2` | `16th note (semiquaver)` | inferred (grid order; glyph x) | `5` | [code] `shortcuts.ts:41` |
| `3` | `3` | `Eighth note (quaver)` | inferred (grid order; glyph e) | `4` | [code] `shortcuts.ts:40` |
| `Enter` | `Enter` | Tie (on/off; on a passage ties every same-pitch pair) | exact Ref p.292, p.826 | `,` | [code] `shortcuts.ts:59` |
| `0` | `0` | `Rest` (during input: a rest of the chosen value; on a selection: individual rests) | exact Ref p.302–303, p.826 | `8` | [code] `shortcuts.ts:44` |
| `.` | `.` | `Rhythm dot` | exact Ref p.826 | `.` | [code] `shortcuts.ts:57` |

### 1.2 Layout 2: `More notes` (F8)
| Win key | Mac key | Sibelius button (bin label) | Evidence | Piano Trainer equivalent | PT evidence |
|---|---|---|---|---|---|
| `/` | `=` | `Appoggiatura` | inferred (grid order) | `9` grace note (appoggiatura) | [code] `shortcuts.ts:46` |
| `*` | `/` | `Acciaccatura` | inferred (grid order) | Shift+9 | [code] `shortcuts.ts:47-52` |
| `−` | `*` | `Pre-bend note` (guitar tab) | exact Ref p.830 | absent (`grep -rliE "bend"`: guitar n/a) | absent |
| `7` | `7` | `512th note` | inferred (grid order) | absent: `NOTE_VALUES = [1,2,4,8,16,32,64]` | [code] `shared/lib/notation/values.ts:4` |
| `8` | `8` | `Double whole note (breve)` | inferred (grid order) | absent (`grep -rniE "breve"` = 0) | absent |
| `9` | `9` | `Long` | inferred (grid order) | absent | absent |
| — | `−` | Pitch Correction Tool / first layout | exact Ref p.295 | as layout 1 | — |
| `4` | `4` | `64th note (hemidemisemiquaver)` | inferred (grid order) | `7` | [code] `shortcuts.ts:43` |
| `5` | `5` | `128th note` | inferred (grid order) | absent (`grep "128"` = 0) | absent |
| `6` | `6` | `256th note` | inferred (grid order) | absent | absent |
| `+` | `+` | Chord Input Tool / next layout | exact Ref p.296 | as layout 1 | — |
| `1` | `1` | `Bracket notehead` (notehead in parentheses) | exact Ref p.830 | absent (`grep -rliE "parenthes"` = 0 in notation) | absent |
| `2` | `2` | `Double dot` | inferred (grid order); Ref p.294 "double and triple rhythm dots" | Alt+. | [code] `shortcuts.ts:58` |
| `3` | `3` | `Triple dot` | inferred (grid order) | absent: `Dots = 1 \| 2` | [code] `features/score-editor/model/values.ts:6` |
| `Enter` | `Enter` | `Cue size (on/off)` | exact Ref p.292, p.302 | absent (`grep -rliE "\bcue"`: only playback cues) | absent |
| `0` | `0` | `Bar Rest` | exact Ref p.302 | multi-bar rest / bar marks in the palette, no key | [code] `pages/score-editor/ui/BarKeys.tsx:91` |
| `.` | `.` | `Slide` (guitar) | exact Ref p.830 | glissando line (palette) | [code] `features/score-editor/model/lines.ts:8` |

### 1.3 Layout 3: `Beams/tremolos` (F9)
| Win key | Mac key | Sibelius button (bin label) | Evidence | Piano Trainer equivalent | PT evidence |
|---|---|---|---|---|---|
| `/` | `=` | `Start secondary beam` (manual: "Joins to the previous note with just a single (primary) beam") | inferred (grid order) | absent: beams are automatic (`beamPlan`), with no per-note override | [code] `shared/lib/notation/beams.ts:56` |
| `*` | `/` | `No beam` ("Separates the note from those on either side") | inferred (grid order) | absent | absent |
| `−` | `*` | `Stemlet` (on a rest) | exact Ref p.467 | absent (`grep stemlet` = 0) | absent |
| `7` | `7` | `Start beam` ("Breaks the beam from the previous note") | exact Ref p.458 | absent | absent |
| `8` | `8` | `Middle of beam` ("Joins to the previous and next notes"; also beams across a barline) | exact Ref p.458 | absent | absent |
| `9` | `9` | `End beam` ("Ends the current beam") | exact Ref p.458 | absent | absent |
| — | `−` | `First keypad layout` | bin icon `keypad_palettechange_1` | — | — |
| `4` | `4` | `16 tremolos` (4 strokes) | exact Ref p.495–496 ("1–5 strokes") | absent: `TREMOLO_STROKES` 1–3 only | [code] `shared/lib/music/marks.ts:28` |
| `5` | `5` | `32 tremolos` (5 strokes) | exact Ref p.495–496 | absent | same |
| `6` | `6` | `Buzz roll (Z on stem)` | exact Ref p.497 | absent (`grep buzz` = 0) | absent |
| `+` | `+` | `Next keypad layout` | bin icon | — | — |
| `1` | `1` | `2 tremolos` (1 stroke) | exact Ref p.495 | palette ornament tremolo-1, no key | [code] `marks.ts:17-26` |
| `2` | `2` | `4 tremolos` (2 strokes) | exact Ref p.495 | tremolo-2, no key | same |
| `3` | `3` | `8 tremolos` (3 strokes) | exact Ref p.495 | tremolo-3, no key | same |
| `Enter` | `Enter` | `Tremolo with next note` (two-note tremolo) | exact Ref p.294, p.496 | palette two-note tremolo 1/2/3, no key | [code] `MarkKeys.tsx:128-146` |
| `0` | `0` | `Feathered beam accel.` | exact Ref p.459 | absent (`grep feather` = 0) | absent |
| `.` | `.` | `Feathered beam rit.` | exact Ref p.459 | absent | absent |

### 1.4 Layout 4: `Articulations` (F10)
| Win key | Mac key | Sibelius button (bin label) | Evidence | Piano Trainer equivalent | PT evidence |
|---|---|---|---|---|---|
| `/` | `=` | Custom articulation 1 (blank until defined in Edit Symbols; stacks nearest the notehead) | exact Ref p.294, p.480; bin `COMM_CUSTOMARTIC1` | absent (no user-defined marks) | absent |
| `*` | `/` | Custom articulation 2 | exact; bin `COMM_CUSTOMARTIC2` | absent | absent |
| `−` | `*` | Custom articulation 3 (stacks furthest from the notehead) | exact; bin `COMM_CUSTOMARTIC3` | absent | absent |
| `7` | `7` | Wedge | inferred (grid order); bin `COMM_WEDGE` | staccatissimo (drawn as a wedge or dot by Verovio; inferred) | [code] `marks.ts:4-14` |
| `8` | `8` | Marcato | inferred (grid order) | marcato, palette only | same |
| `9` | `9` | Staccatissimo | inferred (grid order) | staccatissimo, palette only | same |
| — | `−` | First keypad layout | bin | — | — |
| `4` | `4` | `Plus/Closed` (closed hi-hat, stopped horn, left-hand pizz.) | inferred (grid order); Ref p.478 | absent | absent |
| `5` | `5` | `Upbow` | inferred (grid order) | absent (`grep up-?bow` = 0) | absent |
| `6` | `6` | `Downbow` | inferred (grid order) | absent | absent |
| `+` | `+` | Next keypad layout | bin | — | — |
| `1` | `1` | `Fermata (pause)` | exact Ref p.295 | fermata, palette only | [code] `marks.ts:4-14` |
| `2` | `2` | `Short fermata` (triangular) | inferred (grid order) | absent (one fermata only) | absent |
| `3` | `3` | `Long fermata` (square) | inferred (grid order) | absent | absent |
| `Enter` | `Enter` | `Tie Into` (tie to the left of a note) | exact Ref p.292, p.495 | absent (`tie.?into\|laissez` only in `mei.test.ts`) | absent |
| `0` | `0` | `Remove articulations` | exact Ref p.479 | absent as one command; each mark toggles separately (inferred from `MarkKeys.tsx`) | absent |
| `.` | `.` | `Harmonic/Open` | inferred (grid order) | absent | absent |

Layout 1's accent, staccato and tenuto do not appear on layout 4 (inferred: all 12 grid slots of F10 are taken by the 12 icons above). Ref p.479 says articulations come from "the first or fourth" layout.

### 1.5 Layout 5: `Jazz articulations` (F11)
| Win key | Mac key | Sibelius button (bin label) | Evidence | Piano Trainer equivalent | PT evidence |
|---|---|---|---|---|---|
| `/` | `=` | Arpeggio (plain wiggle) | exact Ref p.477 (`=` on Mac); bin `keypad_normal_arpeggio` | arpeggio `true`, palette only | [code] `marks.ts:130` |
| `*` | `/` | `Arpeggio Up` | inferred (grid order) | arpeggio `'up'` | same |
| `−` | `*` | `Arpeggio Down` | inferred (grid order) | arpeggio `'down'` | same |
| `7` | `7` | `Scoop` | exact Ref p.485 | absent (`grep scoop\|doit\|plop` = 0) | absent |
| `8` | `8` | `Fall` | exact Ref p.485 | absent | absent |
| `9` | `9` | `Doit` | exact Ref p.485 | absent | absent |
| `4` | `4` | 4-bar repeat | exact Ref p.487 | absent: `BAR_REPEATS = [1, 2]` | [code] `shared/lib/music/bar-marks.ts:25` |
| `5` | `5` | `Plop` | exact Ref p.485 | absent | absent |
| `6` | `6` | not documented | — | — | — |
| `1` | `1` | 1-bar repeat | exact Ref p.487 | bar repeat 1, palette | [code] `bar-marks.ts:25`; `BarKeys.tsx` |
| `2` | `2` | 2-bar repeat | exact Ref p.487 | bar repeat 2, palette | same |
| `3` | `3` | not documented | — | — | — |
| `Enter` | `Enter` | not documented | — | — | — |
| `0` | `0` | not documented (by Ref p.295's rule `0` = "non-things"; inferred: remove) | — | — | — |
| `.` | `.` | not documented | — | — | — |
| `−`/F7 · `+` | same | first / next layout | Ref p.294 | — | — |

The manual's repeat-bar steps say "Press F12 to choose the fifth Keypad layout" (Ref p.487). Every other page says F11, so p.487 is a misprint (inferred).

### 1.6 Layout 6: `Accidentals` (F12)
The 11 icons in the binary's order: `Double sharp`, `Double flat`, `Natural sharp`, `Quarter sharp`, `Quarter flat`, `Natural flat`, `Three quarter sharp`, `Three quarter flat`, `Bracket accidental`, `Remove accidentals`, `Suppress auto cautionary accidental`. The grid has 15 slots, so 4 slots hold icons shared with layout 1 (inferred: natural, sharp, flat and one blank), and those cannot be placed. Only the keys below are documented.

| Win key | Mac key | Sibelius button (bin label) | Evidence | Piano Trainer equivalent | PT evidence |
|---|---|---|---|---|---|
| not documented | not documented | `Double sharp` | bin | palette 𝄪 (accidental 2), no key | [code] `pages/score-editor/ui/NoteKeys.tsx:99,113` |
| not documented | not documented | `Double flat` | bin | palette 𝄫 (accidental −2), no key | [code] `NoteKeys.tsx:99,117` |
| not documented | not documented | `Natural sharp` | bin | absent | absent |
| not documented | not documented | `Quarter sharp` | bin | absent: accidentals −2…2 only | [code] `shared/lib/music/note.ts:6` |
| not documented | not documented | `Quarter flat` | bin | absent | same |
| not documented | not documented | `Natural flat` | bin | absent | absent |
| not documented | not documented | `Three quarter sharp` | bin | absent | absent |
| not documented | not documented | `Three quarter flat` | bin | absent | absent |
| not documented | not documented | `Bracket accidental` (cautionary in parentheses) | bin; Ref p.473 "parentheses button" | absent (`grep cautionary` = 0) | absent |
| `0` | `0` | `Remove accidentals` | exact Ref p.472 | absent as a command; ♮♯♭ toggle per note | [code] `state.ts:131` (accidental toggle) |
| `.` | `.` | `Suppress auto cautionary accidental` | exact Ref p.473 | absent | absent |

### 1.7 Other note-input keys outside the Keypad [S] vs [code]
| Sibelius | Key (Win / Mac) | Source | Piano Trainer | PT evidence |
|---|---|---|---|---|
| Input Notes (show the caret) | N / N | Ref p.826 | caret always present in the editor; no N | inferred from `use-score-editor.ts:230-279` |
| Create note by letter | A–G (also R = repeat the previous note/chord) | Ref p.302, p.826 | absent by rule: A–G letters rejected; letters are the QWERTY piano | [rule] `design/specs/score-editor.md:351`; [code] `shared/lib/typing-keys.ts:8-29` |
| Add interval above / below | 1–9 / Shift+1–9 (main keyboard) | Ref p.826 | Alt+2…8 / Shift+Alt+2…8 | [code] `shortcuts.ts:154-156` |
| Add pitch above by name | Shift+A–G | Ref p.826 | absent (rejected) | [rule] `score-editor.md:351` |
| Pitch after input: diatonic | ↑ / ↓ | Ref p.302 | ↑ / ↓ | [code] `shortcuts.ts:182` |
| Octave | Ctrl+↑/↓ / Cmd+↑/↓ | Ref p.302 | Mod+↑/↓ | [code] `shortcuts.ts:180` |
| Semitone | Shift+PgUp/PgDn (Mac also Ctrl+↑/↓) | Ref p.302 | Shift+↑/↓ | [code] `shortcuts.ts:181` |
| Respell | Return (main keyboard) | Ref p.302, p.827 | Shift+J | [code] `shortcuts.ts:56` |
| Tuplet | Ctrl+2–9 / Cmd+2–9 (Ctrl+3 triplet) | Ref p.828 | Shift+2…8 (9 only from the palette) | [code] `shortcuts.ts:60-66`; `NoteKeys.tsx:381` |
| Sticky tuplets | Alt+Shift+K / Option+Shift+K | Ref p.305 | absent | absent |
| Lock duration (pitch-before-duration) | Alt+Shift+L / Option+Shift+L | Ref p.304, p.334 | n/a (duration-first only) | inferred |
| Grace note from a selected note | `;` | Ref p.304 | 9 / Shift+9 | [code] `shortcuts.ts:46-52` |
| Slur during input (extends with each note) | S, stop Shift+S | Ref p.304 | Shift+S line | [code] `shortcuts.ts:67` |
| Hairpins during input | H cresc., Shift+H dim., stop Shift+L | Ref p.305 | Shift+< / Shift+> | [code] `shortcuts.ts:68-69` |
| Voices | Alt+1/2/3/4, Alt+5 all | Ref p.296, p.832 | Shift+V voice 2 toggle (voices 1–2 only) | [code] `shortcuts.ts:106`; `features/score-editor/model/voices.ts:5` |
| Swap voices 1 and 2 | Shift+V | Ref p.827 | Shift+V = voice 2 toggle (different meaning) | [code] `shortcuts.ts:106` |
| Cross staff | Ctrl+Shift+↑/↓ / Cmd+Shift+↑/↓ | Ref p.827 | Mod+Shift+↑/↓ (**same**) | [code] `shortcuts.ts:179` |
| Turn into rests | Delete/Backspace (consolidated) vs Keypad 0 (individual) | Ref p.303 | Backspace / Delete; `8` rest | [code] `shortcuts.ts:184-187` |
| Re-input pitches | Note Input > Re-input Pitches | Ref p.305 | absent (Replace mode overwrites rhythm too; inferred from `notes.ts:116-132`) | absent |
| Keyboard window QWERTY | Toggle Alt+Shift+Q; A C, W C♯, S D, E E♭, D E, F F, T F♯, G G, Y A♭, H A, U B♭, J B, K C above; X octave up, Z octave down | Ref p.827–828 | **Identical** mapping A W S E D F T G Y H U J K, Z down / X up; PT continues O L P ; ' | [code] `typing-keys.ts:8-29` |
| Mouse input | click with the caret; options in Preferences > Mouse | Ref p.187 | double-click on the staff writes a pitch | [code] `pages/score-editor/ui/EditorSheet.tsx:84-90` |
| Input modes | Sibelius has none as named modes: input writes at the caret and overwrites. Overdub exists only for Flexi-time | Ref p.350 | Replace / Insert / Chord, `I` cycles | [code] `state.ts:54-58`; `shortcuts.ts:105` |

---

## 2. MIDI input, step-time and Flexi-time vs Piano Trainer MIDI (one row per Sibelius option)

Status codes:
- **same** = the same behaviour.
- **diff** = present but different.
- **gap** = absent in Piano Trainer.
- **PT+** = Piano Trainer has more.

### 2.1 Preferences > Note Input (Ref p.333–335)
| Sibelius option (exact label) | Default | Sibelius source | Piano Trainer | PT evidence | Status |
|---|---|---|---|---|---|
| `Note input preset`: `Duration before pitch` / `Pitch before duration` | Duration before pitch | Ref p.301, p.334 | duration first only | [code] `caret-moves.ts:19`; `keys-played.ts:46` | diff |
| `Move caret with arrow keys` | not documented (on in the Pitch-before-duration preset, inferred from p.303) | Ref p.334 | ←/→ always move the caret | [code] `shortcuts.ts:164-169` | same |
| `Show shadow note` | not documented | Ref p.334 | no shadow note (grep `shadow` in the editor: not checked further) | inferred | gap |
| `Move shadow note with the arrow keys` (only with pitch-before-duration) | not documented | Ref p.334 | n/a | — | gap |
| `Specify duration, then pitch` / `Specify pitch, then duration` | duration, then pitch | Ref p.334 | duration, then pitch | [code] `keys-played.ts:46` | same |
| `Use MIDI keyboard` / `Use QWERTY keyboard` (pitch-before only) | not documented | Ref p.335 | both always active | [code] `use-score-editor.ts:176-183` | PT+ |
| `Use letter names (A–G)` / `Use piano arrangement (A = C, S = D, D = F…)` | not documented | Ref p.335 | piano arrangement only | [code] `typing-keys.ts:8-29` | diff |
| `To enter a quarter note (crotchet) type`: `4 on Keypad` / `5 on Keypad` | 4 on Keypad | Ref p.298, p.335 | `3` on the main row = quarter | [code] `shortcuts.ts:39` | diff |
| `Play notes as you edit` | on (inferred: "switch this option off if you don't want…") | Ref p.335 | audition while editing (setting not traced) | not verified | — |
| `Play all notes in chord when any selected` | not documented | Ref p.335 | not found | absent (grep `all notes in chord` = 0) | gap |
| Default MIDI volume for edit audition (0–127) | **100** | Ref p.335 | no fixed audition velocity; `HAND_VELOCITY = 100` used for written notes | [code] `shared/lib/schedule/velocity.ts:1` | diff |
| `Restore original item after single-bar selections` | on (inferred: describes the "switched off" case) | Ref p.335 | n/a | — | gap |
| `Truncate notes at end of bars when using Edit > Repeat` | **off** | Ref p.335 | Shift+R repeat; truncation behaviour not traced | [code] `shortcuts.ts:45` | — |
| `Left arrow in note input hides caret and selects previous note` | **off** | Ref p.335 | ← steps the caret | [code] `shortcuts.ts:164` | same (as default) |
| `Rhythmic positions to snap to` | **quarter note** | Ref p.335 | double-click writes at the clicked position (snap unit not traced) | [code] `EditorSheet.tsx:84-90` | — |
| `Snap in guitar tab input` | not documented | Ref p.335 | n/a (no tab) | — | n/a |
| `Snap in note input` | not documented | Ref p.335 | — | — | — |
| Guitar Tab Fingering options | not documented here (Ref p.253) | Ref p.335 | n/a | — | n/a |

### 2.2 Preferences > Step-time and Flexi-time (Ref p.336)
| Sibelius option | Default | Source | Piano Trainer | PT evidence | Status |
|---|---|---|---|---|---|
| `Step-time Chords` slider `Tight` … `Loose` | "quite a long way towards Tight" (value not documented) | Ref p.336 | fixed `STRUCK_TOGETHER_MS = 100` | [code] `keys-played.ts:9` | gap (not adjustable) |
| `Transposing Staves`: `Input sounding pitches` / `Input written pitches` | Input sounding pitches | Ref p.336 | n/a (no transposing instruments) | — | n/a |
| `Percussion Staves`: keys that make the sound / pitches from the instrument definition | not documented | Ref p.336 | n/a (no percussion staff input) | — | n/a |
| `Omit Wrong Notes` › `Pitches between x and y` | **off** | Ref p.336 | notes outside 21–108 are dropped (fixed) | [code] `shared/api/midi/web-midi.ts:87` | diff |
| `Omit Wrong Notes` › `Notes with velocities higher than x` | not documented | Ref p.336 | none; every velocity > 0 counts | [code] `shared/api/midi/parse-message.ts:36` | gap |
| `Omit Wrong Notes` › `Notes longer than x ticks` | **10 ticks** (256 ticks = quarter) | Ref p.336 | no length filter in takes (`take-of.ts`); quantise minimum = one grid step | [code] `entities/take/model/quantise.ts:41` | gap |

### 2.3 Preferences > Input Devices (Ref p.336–338)
| Sibelius option | Default | Source | Piano Trainer | PT evidence | Status |
|---|---|---|---|---|---|
| Device table `Use` checkbox per device | **on for all** | Ref p.337 | one device or "Any MIDI keyboard" (`midi.device` null = any) | [code] `entities/settings/model/types.ts:94-98,266-270`; `web-midi.ts:104-118` | diff |
| `Device Name` | — | Ref p.337 | device name, max 100 chars | [code] `shared/api/midi/types.ts:22` | same |
| `Type`: `Keyboard` / `Guitar` | **Keyboard** | Ref p.337 | keyboard only | — | n/a |
| `Input Map` (per device; generic `MIDI keyboard` suggested) | not documented | Ref p.338 | none (only CC64/66/67/120/123 read) | [code] `parse-message.ts:8-15` | gap |
| `Test` indicator lights green | — | Ref p.337 | status "Connected: {{devices}}"; held keys shown on the keyboard | [code] `features/connect-midi/use-midi-summary.ts`; `use-held-keys.ts:14-41` | same |
| `MIDI Thru` | switch on only if the keyboard has no built-in sounds (default not documented) | Ref p.337 | "Sound from the app" `midi.sound` **false** | [code] `types.ts:266-270`; `features/connect-midi/use-midi-sync.ts:16-35` | same (concept) |
| `Use low-latency MIDI input` | **on** | Ref p.337 | Web MIDI timestamps mapped to audio time (no option) | [code] `features/record-take/model/recorder.ts:90` | n/a |
| `Echo notes when in background` | **on** (only with MIDI Thru) | Ref p.338 | not found | absent (grep `background` in connect-midi = 0, not exhaustive) | gap |
| `Release MIDI devices on exit` (Windows) | **on** | Ref p.338 | n/a (browser) | — | n/a |
| `Record system exclusive messages` | not documented | Ref p.338 | keyboard input without sysex; sysex only for the Yamaha arranger link | [code] `shared/api/midi/arranger.ts:47` | diff |
| `Find New Input Devices` button | — | Ref p.338 | automatic hot-plug (`onstatechange`) + "Try again" | [code] `web-midi.ts:134-136`; `features/connect-midi/ui/MidiControl.tsx:42-54` | PT+ |
| MIDI Guitar `Number of strings`, `MIDI channel of highest pitched string` | not documented | Ref p.344 | n/a; channels merged (`& 0xf0`) | [code] `parse-message.ts:23` | n/a |
| Input maps shipped (Axiom 25, Axiom 49+61, Axiom Pro 49+61, KeyStudio 49i, Keystation Pro 88, MK-425c, MK-449+461, Oxygen 8, Oxygen 49+61, UC-33; generic MIDI keyboard) | — | Ref p.338–343; `../playback-and-midi/midi-input-maps.json` | none; no MIDI learn | absent (`grep midi.?learn` = 0) | gap |
| Transport CCs in maps (e.g. Axiom: CC21 rew, CC22 ffwd, CC23 stop, CC24 start, CC25 record) | — | `midi-input-maps.json` (Axiom 25) | none | absent | gap |

### 2.4 Flexi-time Options dialog, `Flexi-time` tab (Ctrl+Shift+O / Cmd+Shift+O; Ref p.348–350)
| Sibelius option | Default | Source | Piano Trainer (recorder) | PT evidence | Status |
|---|---|---|---|---|---|
| `Flexibility of tempo`: `None (non rubato)` … higher | **Low** | Ref p.349, p.351 | fixed tempo (recorder follows the click, no tempo following) | [code] `recorder.ts:47-148` | gap |
| `Introduction` n `bars` | **1 bar** ("one full bar of clicks (by default)") | Ref p.345, p.349 | "Start countdown" Off / 1 bar / 2 bars, default 1 | [code] `types.ts:82-83,264` | same |
| `Record up to` n `bars` (adds bars) | not documented | Ref p.349 | score grows if needed | [code] `features/score-editor/model/take-edits.ts:45-54` | same |
| `Click` button (click settings) | click on during recording (`ClickInRecord` True in local prefs) | Ref p.349; `../playback-and-midi/PLAYBACK.md` §17.3 | "Click while recording", default true | [code] `types.ts:264` | same |
| `Record into one voice` (choose voice) | — | Ref p.350 | no voices in takes; single-line staves keep the top note | [code] `take-edits.ts:36` | gap |
| `Record into multiple voices` | **on** (inferred: "by default Sibelius splits the notes into two voices") | Ref p.350, p.352 | absent | absent | gap |
| `Replace` / `Overdub` | not documented | Ref p.350 | Replace only (`clearedIn`) | [code] `take-edits.ts:27-33` | gap (no overdub) |

### 2.5 Flexi-time Options, `Notation` tab (Ref p.351)
| Sibelius option | Default | Source | Piano Trainer quantise | PT evidence | Status |
|---|---|---|---|---|---|
| `Adjust rhythms` | **on** | Ref p.351 | grid quantise (always) | [code] `quantise.ts:35-57` | diff |
| `Minimum note value` (a guide, not a grid) | **sixteenth note** | Ref p.351 | grid choice 1/4, 1/8, 1/16, 1/4-triplet, 1/8-triplet; default **1/8** | [code] `pages/score-editor/model/review.ts:14-25`; `RecordReview.tsx:20,38` | diff |
| `Notate` › `Staccato` + `When shorter than` % | **on, 35%** | Ref p.351 | absent (no articulation detection) | absent (`staccato` not in record-take/quantise) | gap |
| `Notate` › `Tenuto` + `When longer than` % | **on, 110%** | Ref p.351 | absent | absent | gap |
| `Remove rests between notes on drum staves` | **on** | Ref p.351 | n/a | — | n/a |
| `Keyboard Staves`: `Automatic` split / `Fixed split point` | not documented (recommended values do not name it) | Ref p.351 | fixed split, default C4 (`MIDDLE_C`), adjustable | [code] `take-edits.ts:15-25`; `widgets/take-roll/ui/TakeRoll.tsx:22-64` | diff (no Automatic) |
| Middle C naming | C4 | Ref p.351 | C4 (`octaveOf`) | [code] `shared/lib/music/keyboard.ts:4,10-13` | same |
| `Tuplets`: per tuplet `None` / `Simple` / `Moderate` / `Complex` | recommended: 3 = Simple or Moderate, maybe 6, others None (which tuplets are listed: not documented) | Ref p.351 | triplet grids only (1/4t, 1/8t) | [code] `review.ts:14-25` | diff |
| `Keep program/bank messages` | not documented | Ref p.351 | n/a | — | n/a |
| `Keep controller messages` (pitch bend, sustain, volume…, hidden in the score) | on (inferred: p.348 "records MIDI controller data along with the notes") | Ref p.348, p.351 | take keeps pedal spans; quantise drops them, so no pedal in notation | [code] `recorder.ts:102-111`; `quantise.ts` (no pedal) | gap |
| `Keep other messages` | not documented | Ref p.351 | — | — | gap |

### 2.6 Recording flow and after-recording tools
| Sibelius feature | Default / values | Source | Piano Trainer | PT evidence | Status |
|---|---|---|---|---|---|
| Record into two adjacent staves (select both) | — | Ref p.345, p.347 | "Both staves" / "Upper staff" / "Lower staff" / any staff | [code] `RecordReview.tsx:42,52-62` | same |
| Tempo slider sets recording speed (remembered) | — | Ref p.345 | recording at the song tempo; tempo set elsewhere | inferred | diff |
| Metronome follows the player | — | Ref p.345 | no | [code] `recorder.ts` | gap |
| Stop | Space | Ref p.345 | Space or Esc | [code] `use-score-editor.ts:58,232-237` | same |
| Live Playback of the recording (velocity, start offset, duration per note) | **on in new scores** | Ref p.348, p.629–630 | takes keep per-note velocity and timing, played back as takes, not as notation | [code] `entities/take/model/sounds.ts:27-64` | diff |
| `Renotate Performance` options: `Quantization unit`, `Notate using triplets`, `Notate using two voices per staff`, `Notate using arpeggio lines`, `Notate using grace notes`, `Create new instrument` | not documented | Ref p.346–347 | review step: grid, "Hide raw notes", "Save to score" | [code] `review.ts`; `RecordReview.tsx` | gap (no voices/arpeggio/grace detection) |
| Renotate uses sustain-pedal MIDI to prolong notes | — | Ref p.347 | no | [code] `quantise.ts` | gap |
| `Input pitches`: `Written` / `Sounding` | — | Ref p.351 | n/a | — | n/a |
| Respell after input | Return | Ref p.351 | Shift+J | [code] `shortcuts.ts:56` | diff (key) |
| Chord symbols by playing (Ctrl/Cmd+K, then play; the caret advances; voicing decides the inversion, e.g. D/F♯; unknown chords in red) | — | Ref p.543 | keys in the chord row within 100 ms are named; **caret does not advance** | [code] `keys-played.ts:11-17,26-44` | diff |
| Custom MIDI input voicing per chord type (prefer a type) | — | Ref p.544 | absent | absent | gap |
| Live Tempo: tap tempo by computer key, MIDI key or MIDI pedal; `Calibrate`; Count-in 1 bar; `Allow beat multiples` on; `Sensitivity` | see `../playback-and-midi/PLAYBACK.md` §6 | Ref p.622–629 | metronome tap tempo only (`TAPS_KEPT=5`) | [code] `shared/lib/tap-tempo.ts:1-22` | gap |
| MIDI channel handling | channels per device / guitar strings | Ref p.344 | all 16 merged | [code] `parse-message.ts:23` | diff |
| Pedals read | CC64 + any controller kept as MIDI messages | Ref p.348 | CC64 sustain, CC66 sostenuto, CC67 soft; down ≥ 64, up < 40 | [code] `parse-message.ts:8-14,30` | PT+ (hysteresis) |
| Latency compensation | not a Sibelius option (low-latency driver checkbox only) | Ref p.337 | `outputLatency` subtracted; no user setting | [code] `shared/api/audio/web-audio.ts:665` | same |

---

## 3. Playback, mixer and transport vs the Piano Trainer Player (gap table)

Sibelius data is from `../playback-and-midi/PLAYBACK.md`; page numbers are repeated here. Piano Trainer facts are [code].

### 3.1 Transport
| Sibelius control | Key (Win / Mac) | Default / behaviour | Source | Piano Trainer | PT evidence | Status |
|---|---|---|---|---|---|---|
| `Play` / Stop toggle | Space | from the playback line | Ref p.831 | Space play/stop (stop keeps the position) | [code] `widgets/practice-player/model/player-keys.ts:4`; `features/practice/practice-machine.ts:227-232` | same |
| `Play From Selection` | P | from the selection start | Ref p.831 | tap a note/bar to jump, then Space | [code] `pages/player/ui/PlayerLayout.tsx:600,615` | diff |
| `Replay` | Ctrl+Space / Option+Space | from the previous start (replay line) | Ref p.595, p.831 | absent | absent (grep `replay` in practice-player = 0) | gap |
| `Play at Half-speed` | Shift+Space | half the tempo, needs a passage | Ref p.594 | speed row 0.2–2× step 0.1; keys ↑/↓ ±5% (Listen) | [code] `widgets/score-band/ui/ScoreBand.tsx:32,163-190`; `speeds.ts:3,23-35` | diff (no one-key half speed) |
| Loop Selection | Alt+P / Option+P | loops the selection | Ref p.594 | R loops the bar; Shift+←/→ extend; Shift+Home/End to the ends | [code] `player-keys.ts:9-14`; `features/practice/loop.ts:14-31` | PT+ (bar-wise) |
| Rewind / fast-forward | `[` / `]` | 0.2 s per press, accelerates | Ref p.831, p.666 | ←/→ step one chord | [code] `player-keys.ts:5-6` | diff |
| Move Playback Line to Start / End | Ctrl+[ / Ctrl+] (Cmd) | — | Ref p.831 | Home = start; no End | [code] `player-keys.ts:10` | diff |
| Move Playback Line to Selection | Y | — | Ref p.831 | jump by tapping | [code] `PlayerLayout.tsx:600` | diff |
| Go to Playback Line | Shift+Y | scrolls to the line | Ref p.831 | auto-follow (always on) | [code] `shared/ui/score/Playhead.tsx:39-101` | diff |
| Stop | Esc (Mac also Cmd+.) | — | Ref p.831 | Esc clears the loop, else closes | [code] `player-keys.ts:15`; `use-player-shortcuts.ts:59-63` | diff (conflict) |
| `All Notes Off` | Shift+O | kills hanging notes | Ref p.596, p.831 | Stop releases notes; CC120/123 handled on input | [code] `web-midi.ts:80-84` | gap (no command) |
| Record (Flexi-time) | Ctrl+Shift+F / Cmd+Shift+F | — | Ref p.345 | band Record toggle, no key | [code] `pages/player/model/use-player-recording.ts:58-80`; [rule] `design/specs/player-editor-port.md:71` | diff |
| `Click` toggle | — | metronome during playback | Ref p.617 | band metronome toggle; `practice.metronome` default false | [code] `ScoreBand.tsx:148-160`; `types.ts:247-252` | same |
| Transport panel tempo slider (not saved with the score) | Ctrl+Alt+Y / Cmd+Option+Y | range not documented | Ref p.594, p.638 | speed row (per-song tempo remembered in the URL views store) | [code] `app/routes/player-search.ts:125-148` | diff (PT remembers) |
| Timeline slider + timecode read-out | — | — | Ref p.666, p.671 | absent (no position slider) | absent | gap |
| Playback line (green), hide via View > Invisibles | — | always drawn while playing | Ref p.595 | playhead + lit noteheads `.note-sounding` | [code] `Playhead.tsx:39-101` | same |
| Follow score; `Use different zoom`; `Move n beats early`; `Follow playback line` | Preferences > Score Position | Follow playback line on | Ref p.192, p.595 | follow scroll when x leaves the middle 25–75 %; no toggle | [code] `shared/ui/score/playhead-place.ts:29-32` | diff |
| Count-in (Flexi-time / Live Tempo) | — | 1 bar | Ref p.345, p.624 | `playback.countdown` 'audible' / 'none', 1 bar | [code] `types.ts:54-66`; `shared/lib/schedule/grid.ts:59-69` | same |
| Scrub (Ultimate) | `[` / `]` | — | Ref p.594 | absent | absent | gap |

### 3.2 Mixer (Play > Setup > Mixer, M; Ref p.611–622)
| Sibelius control | Values / default | Source | Piano Trainer | PT evidence | Status |
|---|---|---|---|---|---|
| Staff strip volume | 0–127, **default 95**, double-click resets | Ref p.613 | per-track volume 0–100, step 5, default 100, gain (p/100)² | [code] `widgets/player-setup/ui/AudioPanel.tsx:39-126`; `features/practice/mix.ts:6-27`; `shared/ui/VolumeSlider.tsx:6` | diff |
| Solo | toggle, several allowed | Ref p.613 | Solo per track | [code] `AudioPanel.tsx` | same |
| Mute | **3 states: unmuted → half-muted → muted** | Ref p.614, p.621 | Mute on/off | [code] `AudioPanel.tsx` | gap (no half-mute "music minus one") |
| Pan | rotary, sticky centre | Ref p.614 | absent | absent (grep `pan` in mix.ts = 0) | gap |
| `Test Sound` | plays the staff sound | Ref p.614 | absent | absent | gap |
| Sound / device menus, `(Auto)` | SoundWorld | Ref p.614–615 | score player is piano only | [code] `shared/lib/schedule/schedule.ts:44-60` | gap |
| Sibelius Player extra knobs (CC 91, 93, 74, 71, 73, 72) | sound-dependent | Ref p.613, p.615 | absent | absent | n/a |
| Click track strip: `Subdivide beats`, `Stress irregular beat groups`, first-beat / other-beat sounds (high / low woodblock) | woodblock high/low | Ref p.617; local prefs | player clicks: no subdivision; downbeat/accent/normal levels when the meter matches; sounds click (woodblock) / beep / drum | [code] `shared/lib/schedule/click-voice.ts:6-36`; `features/metronome/metronome-engine.ts:4-8` | diff |
| Group strips (family volume) | — | Ref p.617 | absent | absent | n/a |
| Master volume strip | — | Ref p.620 | Master 0–100 | [code] `AudioPanel.tsx:86-92` | same |
| Selection plays selected staves even if muted | — | Ref p.621 | absent (loop by bars, all tracks per Play/Show) | inferred | gap |
| SoundStage auto pan/volume | always on | Ref p.621–622 | absent | absent | n/a |
| `Use same slot for all staves of keyboard instruments` | on | Ref p.609 | both piano staves share the piano sampler; RH/LH separate volumes | [code] `widgets/practice-player/model/score-tracks.ts:16-45` | PT+ |
| Reverb (Performance): `Dry`, `Small room`, `Medium room`, `Large room`, `Ambient hall`, `Concert hall`, `Cathedral` | not stated | Ref p.644 | `ROOMS` off / studio / hall / cathedral | [code] `shared/api/audio/types.ts:11`; `web-audio.ts:41-57` | diff (4 vs 7) |

### 3.3 Performance (Play > Interpretation > Performance; Ref p.641–646)
| Sibelius setting | Values | Default | Source | Piano Trainer | PT evidence | Status |
|---|---|---|---|---|---|---|
| `Use Espressivo 2` | on/off | on (new scores) | Ref p.641 | absent | absent (grep `espressivo` in `shared/lib/schedule` = 0) | gap |
| Espressivo | `Meccanico`, `Senza Espressivo`, `Poco Espressivo`, `Espressivo`, `Molto Espressivo` | `Espressivo` | Ref p.641–642 | absent | absent | gap |
| Rubato | `Meccanico`, `Senza Rubato`, `Poco Rubato`, `Rubato`, `Più Rubato`, `Molto Rubato` | `Meccanico` (recommended `Rubato`) | Ref p.642 | "rubato" exists as a word mark, no playback effect | [code] `shared/lib/music/marks.ts:45-67` | gap |
| Rhythmic feel (16 Espressivo 2 feels + 13 legacy) | see `PLAYBACK.md` §9.3 | `Straight` | Ref p.642–643 | `SWING_FEELS` straight / light / medium / hard; in-score swing marks eighths / sixteenths / straight | [code] `shared/lib/schedule/swing.ts:3-11`; `marks.ts:113` | diff |
| Emphasize Meter, pitched | `Light` / `Medium` / `Heavy` | `Light` | Ref p.645 | none for notes (click levels only) | absent | gap |
| `Play back mordents` | checkbox | not stated | Ref p.645 | mordent always plays `[n, up, n]` | [code] `shared/lib/schedule/marks.ts:104-158` | same (always on) |
| `Unslurred notes` length | % | **100%** | Ref p.645 | `LEGATO = 0.95` (95 %), slur/legato `JOINED = 1.03` | [code] `schedule.ts:112-115`; `legato.ts:4-33` | diff |
| `Play ties between different voices` | on/off | on | Ref p.645 | ties are one long note in the model | [code] `shared/lib/notation/notate.ts:73-78` | same |
| `Affect adjacent staff` + `Minimum distance from center of staff` (spaces) | on | on (inferred) | Ref p.640–641, p.645 | dynamics apply per hand | [code] `schedule/marks.ts:160-197` | diff |
| Appoggiatura timing (half of an undotted note; the undotted part of a dotted note) | — | — | Ref p.645–646 | every grace note `GRACE = 0.06 s` before the beat; appoggiatura not distinguished | [code] `schedule/marks.ts:46,89-94` | gap |
| `Gap after final barlines`, `Also play gaps after section ends` | duration; on | on | Ref p.644 | absent | absent | gap |
| `Play back hidden notes` | bin label | not documented | bin | n/a | — | n/a |
| `Mixer faders scale note velocity as well as volume` | bin label | not documented | bin | volume is gain only | [code] `mix.ts` | n/a |

### 3.4 Interpretation of notation (Ref p.636–641, Dictionary p.646–660)
| Notation | Sibelius default | Source | Piano Trainer | PT evidence | Status |
|---|---|---|---|---|---|
| Dynamics → level | dictionary value; only "ff = maximum" printed (numbers not documented) | Ref p.637 | `LEVEL` multipliers ppp 0.4, pp 0.5, p 0.7, mp 0.85, mf 1, f 1.25, ff 1.5, fff 1.75 | [code] `schedule/marks.ts:18` | diff (PT has numbers) |
| sf / sfz / fp | `Dynamic envelope` (initial, decay %, end) | Ref p.648 | sf/sfz/fz stress 1.5, sffz 1.8, rf/rfz 1.35; fp strike f then p; sfp ff then p; sfpp ff then pp; pf p then f | [code] `schedule/marks.ts:20-41` | same (concept) |
| Hairpin end level | written end dynamic, else **one level** up/down; piano changes only at note starts | Ref p.637 | ramp to the next dynamic; open cresc ×1.25 / dim ×0.8 | [code] `schedule/marks.ts:44,160-197` | diff |
| Staccato | duration 50 % | Ref p.655–656 | ÷2 (50 %) | [code] `schedule/marks.ts:72-87` | same |
| Accent | dynamic 150 % | Ref p.656 | velocity ×1.3 | [code] `schedule/marks.ts:42` | diff |
| Marcato | not documented | — | ×0.75 length, ×1.4 velocity | [code] `schedule/marks.ts:43,72-87` | PT+ |
| Staccatissimo, tenuto, portato | not documented (dictionary) | Ref p.655 | ÷4; full length; ×0.75 | [code] `schedule/marks.ts:72-87` | PT+ |
| Fermata | extends the note: regular **1.5×**, long 1.75×, short 1.25×; optional gap %; resumes tempo; needed on every staff | Ref p.639, p.656 | note ×1.5 only; **timeline not stretched** | [code] `schedule/marks.ts:72-87` | gap (time does not stop) |
| Caesura | inserts silence (after note / beat / at the symbol) | Ref p.639–640, p.658 | note ÷2 | [code] `schedule/marks.ts:72-87` | diff |
| Breath mark | shortens preceding notes by beats; minimum **60 %** of the notated length; all staves end together | Ref p.640, p.658 | −2×1/32 note | [code] `schedule/marks.ts:72-87` | diff |
| Trill | **12 notes/s**, diatonic, humanised; options `Diatonic`, `Half-steps`, `Speed`, `Play straight`, `Start on upper note` | Ref p.637–638 | strokes of 1/32 at the current tempo, upper diatonic neighbour, no options | [code] `schedule/marks.ts:104-158` | diff |
| Arpeggio | dictionary `Spread chord up/down for n milliseconds` (n not documented) | Ref p.654 | `ROLL_STEP = 0.03 s` per note | [code] `schedule/marks.ts:45,199-212` | same (concept) |
| Tremolos | `Subdivide` n times or `Unmeasured` | Ref p.655 | tremolo-1/2/3 repeat at 1/32 × 2^(3−strokes) | [code] `schedule/marks.ts:104-158` | same |
| Rit./accel. lines | molto rit **50 %**, rit **75 %**, poco rit **90 %**, poco accel **110 %**, accel **133 %**, molto accel **150 %**; line end = end of change; `Final tempo`, curve `Early`/`Late`/`Linear` | Ref p.638–639 | rit/rall ×0.75, accel/stringendo ×1.25 over **2 beats**, linear; riten immediate ×0.75 | [code] `schedule/tempo-marks.ts:3-70` | diff (no poco/molto, no line length) |
| Tempo words | Allegro 120, Lento 60; Slower 90 %, Faster 110 %; A tempo → previous marking; Tempo primo / Come prima → start of the section | Ref p.652 | tempo marks set the base; a-tempo returns to base | [code] `tempo-marks.ts` | diff |
| Pedal | only pedal **lines** play; both piano staves | Ref p.640 | notes extended to pedal-up; pedal events not rendered | [code] `schedule.ts:194-206`; `web-audio.ts:626` | same (effect) |
| Repeats | `Don't play repeats` / `Automatic repeats playback` (default) / `Manual repeats playback`; `Play on pass` up to 8; `Jump at bar end` on | Ref p.661–666 | always unfolded; repeat `times` default 2; endings 1–4; D.C./D.S./Fine/Coda | [code] `shared/lib/music/bar-marks.ts:1-136`; `pages/player/model/use-player.ts:110` | diff (no per-item Play on pass, no "don't play repeats") |
| Chord symbols | **do not play**; plug-in `Realize Chord Symbols` | Ref p.545 | chord player arranges chord symbols (piano / bass / drums) | [code] `widgets/chord-player/model/engine.ts` | PT+ |
| Grace notes | appoggiatura on the beat, acciaccatura before | Ref p.645–646 | all before the beat, 0.06 s | [code] `schedule/marks.ts:89-94` | diff |
| Live Playback precedence | recorded data overrides dynamics/espressivo/rubato | Ref p.630 | takes are separate from notation | [code] `entities/take` | diff |

### 3.5 Export (Ref p.144–155)
| Sibelius | Default | Source | Piano Trainer | PT evidence | Status |
|---|---|---|---|---|---|
| Export Audio: WAV / AIFF / MP3; 16-bit 44.1 kHz; `Omit muted instruments` | offline render | Ref p.144–145 | WAV only from the chord player; none from the score player | [code] `widgets/chord-player/ui/ChordPlayer.tsx:545-566`; `shared/lib/wav.ts:1-9` | gap |
| Export MIDI: Type 0 / **Type 1**; `Tick resolution` **256** PPQN; `Export pick-up bars as full bars padded with rests` on; `Omit muted instruments` on; Espressivo/Rubato/feel baked in | — | Ref p.154–155 | SMF format 1 (0 if one track), **PPQ 480**; tempo map with rit./accel.; written durations (no swing, articulation lengths, fermata, grace) | [code] `shared/lib/schedule/performance-midi.ts:23-172`; `shared/lib/standard-midi-file.ts:3` | diff |
| Export Video (WMV/MOV, 360p–1080p) | — | Ref p.146–148 | absent | absent | n/a |
| MusicXML | — | — | `.musicxml` and `.mxl` | [code] `features/song-files/model/export-music-xml.ts:6-25` | same |

---

## 4. Chord symbols: the Sibelius chord type list vs Piano Trainer's chord vocabulary

### 4.1 Input and behaviour
| Sibelius feature | Detail | Source | Piano Trainer | PT evidence | Status |
|---|---|---|---|---|---|
| Create | Ctrl+K / Cmd+K, type plain text; special signs are made automatically | Ref p.541 | Mod+K chord field | [code] `shortcuts.ts:107`; `pages/score-editor/ui/ChordSymbolField.tsx` | same |
| Navigation while typing | Space = next note or beat; Tab = next bar; Backspace = previous chord; Shift+Tab = previous bar | Ref p.542 | not traced in `ChordSymbolField.tsx` | — | — |
| Unknown suffix | coloured red, caret advances | Ref p.542 | "Chord not recognised" | [code] `shared/i18n/locales/en/editor.ts:466` | diff |
| Suffix order free; displayed in descending alteration order | e.g. "Cmaj7b13b9b5" | Ref p.541 | free grammar `readSuffixParts` | [code] `shared/lib/music/chord-grammar.ts:238-276` | same (concept) |
| Slash bass; "/E" alone reuses the previous chord type | — | Ref p.541 | slash bass yes; "/E" alone: not read (`/` test below) | [code] `shared/lib/music/chord-symbol.ts:58-59` | diff |
| Automatic chord completion (AI suggestions, cycle with Ctrl/Cmd+K) | trained on Bach, Haydn, Mozart, Beethoven, Reger, Rimsky-Korsakov, Tchaikovsky | Ref p.542–543 | chord finder names played keys; no suggestion from the written music | [code] `shared/lib/music/chord-finder.ts:220` | gap |
| Input by playing | caret advances; voicing → inversion as slash chord; unknown = note names in red | Ref p.543 | chord row from MIDI, no advance | [code] `keys-played.ts:11-44` | diff |
| `Equivalent Chord Text` (cycle e.g. Cm7(b5) ↔ CØ7) | Ctrl+Shift+K / Cmd+Shift+K | Ref p.543–544 | absent (Mod+Shift+K = Roman numeral) | [code] `shortcuts.ts:111` | gap |
| `Respell Chord Symbol` (cycles all root spellings: C → B♯ → D𝄫) | — | Ref p.544 | absent as a command; `transposeChord` spells with ≤ 2 accidentals | [code] `shared/lib/arrangement/arrange.ts:232-240` | gap |
| `Revoice Chord Diagram` | Ctrl+Alt+Shift+K | Ref p.544 | diagram inversion choice (`features/choose-diagram-inversion`) | [code] `features/choose-diagram-inversion` | diff |
| Transpose with the music | automatic | Ref p.545 | `transpose(draft, semitones, applies{chords})` | [code] `features/score-editor/model/settings.ts:59-85` | same |
| Playback | none (plug-in `Realize Chord Symbols`) | Ref p.545 | chord player arranger | [code] `widgets/chord-player/model/engine.ts` | PT+ |
| Library | 767 chord types, 80 legacy types, 59 customised, 2,140 guitar diagrams | `../library-data/chord-types.json` `stats` | 47 table qualities + 183 generated `CHORD_PARTS` | [code] `shared/lib/music/chord-quality.ts:16-243`; `chord-parts.ts:339-357` (count from running the code) | diff |
| N.C. / repeat slash / repeat bar | suffix `nc` → N.C., `/` → slash, `%` → bar repeat | Ref p.541 | N.C. display only; parser does not read it; `_` = no chord in the chart format | [code] `shared/i18n/locales/en/player.ts:135`; `entities/piece/model/parse-chart.ts:67` | gap (parser) |

### 4.2 The 45 typed suffix elements Sibelius understands (Ref p.541) and what Piano Trainer's parser makes of each
Method: `readChordSymbol` (`shared/lib/music/chord-symbol.ts:78-85`) was run from a scratch copy of `src/shared/lib/music` at `46ff893e6`.
- Each element was typed after root `C`.
- Elements that start with `#` or `b` were typed after `C7` instead. After a bare `C`, the `#`/`b` would be read as part of the root (`C#9` = C♯9). Sibelius has the same ambiguity.
- The right-hand column is the suffix the parser printed, followed by the semitones above the root. "not read" means the parser returned null.

| Sibelius element | Typed test | Piano Trainer reads it as |
|---|---|---|
| `halfdim` | `Chalfdim` | not read |
| `dim11` | `Cdim11` | `m11♭5` = 0 3 6 10 14 17 |
| `sus2` | `Csus2` | `sus2` = 0 2 7 |
| `13` | `C13` | `13` = 0 4 7 10 14 21 |
| `9` | `C9` | `9` = 0 4 7 10 14 |
| `add6/9` | `Cadd6/9` | not read |
| `maj9` | `Cmaj9` | `maj9` = 0 4 7 11 14 |
| `add2` | `Cadd2` | `add9` = 0 4 7 14 |
| `11` | `C11` | `11` = 0 4 7 10 14 17 |
| `7` | `C7` | `7` = 0 4 7 10 |
| `sus2/4` | `Csus2/4` | not read |
| `add9` | `Cadd9` | `add9` = 0 4 7 14 |
| `maj` | `Cmaj` | `(major)` = 0 4 7 |
| `#9` | `C7#9` | `7#9` = 0 4 7 10 15 |
| `6` | `C6` | `6` = 0 4 7 9 |
| `omit5` | `Comit5` | not read |
| `maj7` | `Cmaj7` | `maj7` = 0 4 7 11 |
| `dim` | `Cdim` | `°` = 0 3 6 |
| `b9` | `C7b9` | `7♭9` = 0 4 7 10 13 |
| `5` | `C5` | `5` = 0 7 |
| `omit3` | `Comit3` | `5` = 0 7 |
| `dim9` | `Cdim9` | `m9♭5` = 0 3 6 10 14 |
| `6/9` | `C6/9` | `6/9` = 0 4 7 9 14 |
| `b6` | `C7b6` | `7♭13` = 0 4 7 10 20 |
| `4` | `C4` | `add11` = 0 4 7 17 |
| `maj13` | `Cmaj13` | `maj13` = 0 4 7 11 14 21 |
| `dim7` | `Cdim7` | `°7` = 0 3 6 9 |
| `aug` | `Caug` | `+` = 0 4 8 |
| `#5` | `C7#5` | `7#5` = 0 4 8 10 |
| `2` | `C2` | `add9` = 0 4 7 14 |
| `add13` | `Cadd13` | not read |
| `sus9` | `Csus9` | `9sus4` = 0 5 7 10 14 |
| `alt` | `Calt` | `7alt` = 0 4 6 8 10 13 15 |
| `b5` | `C7b5` | `7♭5` = 0 4 6 10 |
| `m` | `Cm` | `m` = 0 3 7 |
| `maj11` | `Cmaj11` | `maj11` = 0 4 7 11 14 17 |
| `sus4` | `Csus4` | `sus4` = 0 5 7 |
| `b13` | `C7b13` | `7♭13` = 0 4 7 10 20 |
| `#4` | `C7#4` | `7#11` = 0 4 7 10 18 |
| `/` | `C/` | not read |
| `dim13` | `Cdim13` | not read |
| `add4` | `Cadd4` | `add11` = 0 4 7 17 |
| `#11` | `C7#11` | `7#11` = 0 4 7 10 18 |
| `nc` | `Cnc` | not read |
| `%` | `C%` | not read |

**What the test shows:**
- Not read: `halfdim`, `add6/9`, `sus2/4`, `omit5`, `add13`, `dim13`, `nc`, `/` (alone), `%`.
- Read, but as a different chord than Sibelius means:
  - `dim11` → `m11♭5`
  - `dim9` → `m9♭5`. Sibelius `dim9` is the diminished-7th family: `dim9` in chord-types.json has semitones 0 2 3 6 9.
  - `omit3` → power chord. This is acceptable.
- Read correctly: the rest, including `#4` = `#11` and `b6` = `b13`, which Sibelius lists as separate elements.

### 4.3 Piano Trainer's chord table (`QUALITIES`, 47 entries)
Sources:
- `QUALITIES` is in `shared/lib/music/chord-quality.ts:16-243`, in 5 families: tri, six, sev, nin, alt (`:6`).
- Interval semitones: `shared/lib/music/interval.ts:41-68`.
- English names: `shared/i18n/locales/en/music.ts:52-97`.
- The rows below come from the code-inventory pass (file:line of each entry). Spot-checked: `maj` at :17, `min` at :18.

| PT id | Display suffix | Accepted aliases | Semitones | English name | chord-quality.ts line |
|---|---|---|---|---|---|
| maj | (none) | M, maj | 0 4 7 | Major triad | 17 |
| min | m | − | 0 3 7 | Minor triad | 18 |
| dim | ° | dim | 0 3 6 | Diminished triad | 24 |
| aug | + | aug | 0 4 8 | Augmented triad | 30 |
| sus2 | sus2 | — | 0 2 7 | Suspended 2nd | 31 |
| sus4 | sus4 | sus | 0 5 7 | Suspended 4th | 32 |
| five | 5 | (no3) | 0 7 | Power chord | 33 |
| six | 6 | — | 0 4 7 9 | Major 6th | 34 |
| m6 | m6 | −6 | 0 3 7 9 | Minor 6th | 35 |
| s69 | 6/9 | 69 | 0 4 7 9 14 | Major 6/9 | 41 |
| m69 | m6/9 | — | 0 3 7 9 14 | Minor 6/9 | 42 |
| add9 | add9 | add2, 2 | 0 4 7 14 | Added 9th | 48 |
| madd9 | m(add9) | madd9, madd2, m(add2), m2 | 0 3 7 14 | Minor added 9th | 54 |
| add11 | add11 | add4 | 0 4 7 17 | Added 11th | 60 |
| maj7 | maj7 | Maj7, M7, Δ7, Δ | 0 4 7 11 | Major 7th | 66 |
| m7 | m7 | −7, min7 | 0 3 7 10 | Minor 7th | 72 |
| d7 | 7 | x | 0 4 7 10 | Dominant 7th | 78 |
| hd | m7♭5 | ø, ø7, m7(−5), m7−5 | 0 3 6 10 | Half-diminished 7th | 79 |
| o7 | °7 | dim7 | 0 3 6 9 | Diminished 7th | 85 |
| mM7 | m(maj7) | −Δ, m(+7), mMaj7, mM7, m(Maj7) | 0 3 7 11 | Minor-major 7th | 91 |
| sus7 | 7sus4 | 7sus | 0 5 7 10 | Dominant 7th sus4 | 97 |
| M7s11 | maj7#11 | Maj7#11, Δ(+4) | 0 4 7 11 18 | Major 7th sharp 11 | 103 |
| M7s5 | +maj7 | Δ(+5), +Maj7 | 0 4 8 11 | Augmented major 7th | 109 |
| m9 | m9 | −9 | 0 3 7 10 14 | Minor 9th | 115 |
| maj9 | maj9 | Maj9, M9, Δ9 | 0 4 7 11 14 | Major 9th | 121 |
| n9 | 9 | — | 0 4 7 10 14 | Dominant 9th | 127 |
| sus9 | 9sus4 | 9sus | 0 5 7 10 14 | Dominant 9th sus4 | 128 |
| mM9 | m(maj9) | −Δ9, m(+9) | 0 3 7 11 14 | Minor-major 9th | 134 |
| M9s5 | +maj9 | Δ9(+5), +Maj9 | 0 4 8 11 14 | Augmented major 9th | 140 |
| hd9 | m9♭5 | ø9, m9(−5) | 0 3 6 10 14 | Half-diminished 9th | 146 |
| m11 | m11 | −11 | 0 3 7 10 14 17 | Minor 11th | 152 |
| n11 | 11 | — | 0 4 7 10 14 17 | Dominant 11th | 158 |
| maj11 | maj11 | Maj11, M11, Δ11 | 0 4 7 11 14 17 | Major 11th | 164 |
| m13 | m13 | −13, min13 | 0 3 7 10 14 17 21 | Minor 13th | 170 |
| n13 | 13 | — | 0 4 7 10 14 21 | Dominant 13th | 176 |
| maj13 | maj13 | Maj13, M13, Δ13 | 0 4 7 11 14 21 | Major 13th | 182 |
| sus13 | 13sus4 | 13sus | 0 5 7 10 14 21 | Dominant 13th sus4 | 188 |
| b9 | 7♭9 | 7(−9), 7(♭9) | 0 4 7 10 13 | 7th flat 9 | 194 |
| b9n13 | 13♭9 | 13(−9) | 0 4 7 10 13 21 | 13th flat 9 | 200 |
| s9 | 7#9 | 7(+9) | 0 4 7 10 15 | 7th sharp 9 | 206 |
| b5 | 7♭5 | 7(−5) | 0 4 6 10 | 7th flat 5 | 212 |
| s5 | 7#5 | 7(+5), 7+, +7, aug7 | 0 4 8 10 | 7th sharp 5 | 213 |
| s11 | 7#11 | 7(+4), 7#4 | 0 4 7 10 18 | 7th sharp 11 | 219 |
| b13 | 7♭13 | 7♭6 | 0 4 7 10 20 | 7th flat 13 | 225 |
| b9s5 | 7(#5,♭9) | 7♭9#5, 7#5♭9, 7(−9/+5) | 0 4 8 10 13 | 7th flat 9 sharp 5 | 231 |
| alt | 7alt | alt, 7(−9,+9,+5,−5) | 0 4 6 8 10 13 15 | Altered dominant | 237 |

**Generated chords beyond the table (`CHORD_PARTS`, `shared/lib/music/chord-parts.ts`):**
- Triads: maj, min, dim, aug, sus2, sus4, power (:13).
- Sizes: 5, 7, 9, 11, 13 (:16).
- Sevenths: minor, major, diminished (:19).
- Added tones: add2, add4, add6, add9, add11, add#11, add13 (:22).
- Alterations: ♭5, ♭9, #9, #11, ♭13 (:25). There is no #5 alteration: #5 exists only through the aug triad.
- Running the code gives **183** distinct `CHORD_PARTS`.
- No omit elements, except no3, which gives a power chord.

### 4.4 Every Sibelius chord type (767, from `ChordTypeLibrary.xml` via `../library-data/chord-types.json`) vs Piano Trainer
Columns:
- **UI order:** `orderForUI`.
- **Sibelius id**, **Sibelius name (`nameForUI`)** and **suffix elements**: exact from the XML.
- **semitones:** pitch classes above the root, from the XML.
- **vital:** tones the XML marks `vital` (the others may be omitted when matching a played chord).
- **complexity:** the XML's `complexity` group.
- **Piano Trainer match:** found by comparing pitch-class sets, mod 12.
  - `QUALITIES: id suffix` = a table chord.
  - `CHORD_PARTS: suffix` = a generated chord.
  - `absent` = Piano Trainer cannot name that set.
- **Typed-string test:** `readChordSymbol` run on "C" + the elements joined, and whether the result has the same pitch classes. Strings starting `C#`/`Cb` were not tested because of the root ambiguity.

Totals:
- 102 types match a table quality, 180 match only a generated `CHORD_PARTS` chord, 482 are absent, and 3 have no pitches (N.C., slash, %).
- 171 typed strings parse, and 155 of those give the same notes. 21 were not tested.

All rows are exact computations at `46ff893e6`.

| UI order | Sibelius id | Sibelius name | Suffix elements | Semitones | Vital | Complexity | Piano Trainer match | Typed-string test |
|---|---|---|---|---|---|---|---|---|
| 0 | `nc` | N.C. | `nc` | - | - | Common | n/a (no pitches) | `Cnc`: no |
| 100 | `repeat_slash` | Repeat Slash | `/` | - | - | Common | n/a (no pitches) | `C/`: no |
| 200 | `repeat_bar_slash` | Repeat Bar | `%` | - | - | Common | n/a (no pitches) | `C%`: no |
| 300 | `maj` | major triad | `maj` | 0 4 7 | 4 7 | Common | QUALITIES: maj `(none)` | `Cmaj`: yes, same notes |
| 400 | `min` | minor triad | `m` | 0 3 7 | 3 7 | Common | QUALITIES: min `m` | `Cm`: yes, same notes |
| 500 | `5` | 5 (power chord) | `5` | 0 7 | 7 | Common | QUALITIES: five `5` | `C5`: yes, same notes |
| 600 | `6` | 6 | `6` | 0 4 7 9 | 4 7 9 | Common | QUALITIES: six `6` | `C6`: yes, same notes |
| 700 | `aug` | aug | `aug` | 0 4 8 | 4 8 | Common | QUALITIES: aug `+` | `Caug`: yes, same notes |
| 800 | `dim` | dim | `dim` | 0 3 6 | 3 6 | Common | QUALITIES: dim `°` | `Cdim`: yes, same notes |
| 900 | `halfdim` | half-dim | `halfdim` | 0 3 6 10 | 3 6 10 | Common | QUALITIES: hd `m7♭5` | `Chalfdim`: no |
| 1000 | `add9` | add9 | `add9` | 0 2 4 7 | 2 4 7 | Common | QUALITIES: add9 `add9` | `Cadd9`: yes, same notes |
| 1100 | `add2` | add2 | `add2` | 0 2 4 7 | 2 4 7 | Common | QUALITIES: add9 `add9` | `Cadd2`: yes, same notes |
| 1200 | `sus4` | sus4 | `sus4` | 0 5 7 | 5 7 | Common | QUALITIES: sus4 `sus4` | `Csus4`: yes, same notes |
| 1300 | `sus2` | sus2 | `sus2` | 0 2 7 | 2 7 | Common | QUALITIES: sus2 `sus2` | `Csus2`: yes, same notes |
| 1400 | `sus9` | sus9 | `sus9` | 0 2 7 | 2 7 | Common | QUALITIES: sus2 `sus2` | `Csus9`: reads as `9sus4` (0 2 5 7 10) |
| 1500 | `b5` | b5 | `b5` | 0 4 6 | 4 6 | Common | CHORD_PARTS: `(♭5)` | `Cb5`: not tested (C# / Cb root ambiguity) |
| 1600 | `#5` | #5 | `#5` | 0 4 8 | 4 8 | Common | QUALITIES: aug `+` | `C#5`: not tested (C# / Cb root ambiguity) |
| 1700 | `add4` | add4 | `add4` | 0 4 5 7 | 4 5 7 | Common | QUALITIES: add11 `add11` | `Cadd4`: yes, same notes |
| 1800 | `7` | 7 | `7` | 0 4 7 10 | 4 7 10 | Common | QUALITIES: d7 `7` | `C7`: yes, same notes |
| 1900 | `9` | 9 | `9` | 0 2 4 7 10 | 2 4 10 | Common | QUALITIES: n9 `9` | `C9`: yes, same notes |
| 2000 | `11` | 11 | `11` | 0 2 4 5 7 10 | 4 5 10 | Common | QUALITIES: n11 `11` | `C11`: yes, same notes |
| 2100 | `13` | 13 | `13` | 0 2 4 5 7 9 10 | 4 9 10 | Common | absent | `C13`: reads as `13` (0 2 4 7 9 10) |
| 2200 | `m6` | minor6 | `m` `6` | 0 3 7 9 | 3 7 9 | Common | QUALITIES: m6 `m6` | `Cm6`: yes, same notes |
| 2300 | `m7` | minor7 | `m` `7` | 0 3 7 10 | 3 7 10 | Common | QUALITIES: m7 `m7` | `Cm7`: yes, same notes |
| 2400 | `m9` | minor9 | `m` `9` | 0 2 3 7 10 | 2 3 10 | Common | QUALITIES: m9 `m9` | `Cm9`: yes, same notes |
| 2500 | `m11` | minor11 | `m` `11` | 0 2 3 5 7 10 | 3 5 10 | Common | QUALITIES: m11 `m11` | `Cm11`: yes, same notes |
| 2600 | `6/9` | 6/9 | `6/9` | 0 2 4 7 9 | 2 4 9 | Common | QUALITIES: s69 `6/9` | `C6/9`: yes, same notes |
| 2700 | `m6/9` | minor6/9 | `m` `6/9` | 0 2 3 7 9 | 2 3 9 | Common | QUALITIES: m69 `m6/9` | `Cm6/9`: yes, same notes |
| 2800 | `dim7` | dim7 | `dim7` | 0 3 6 9 | 3 6 9 | Common | QUALITIES: o7 `°7` | `Cdim7`: yes, same notes |
| 2900 | `maj7` | major7 | `maj7` | 0 4 7 11 | 4 7 11 | Common | QUALITIES: maj7 `maj7` | `Cmaj7`: yes, same notes |
| 3000 | `maj9` | major9 | `maj9` | 0 2 4 7 11 | 2 4 11 | Common | QUALITIES: maj9 `maj9` | `Cmaj9`: yes, same notes |
| 3100 | `maj13` | major13 | `maj13` | 0 2 4 7 9 11 | 4 9 11 | Common | QUALITIES: maj13 `maj13` | `Cmaj13`: yes, same notes |
| 3200 | `m7b5` | minor7 b5 | `m` `7` `b5` | 0 3 6 10 | 3 6 10 | Common | QUALITIES: hd `m7♭5` | `Cm7b5`: yes, same notes |
| 3300 | `m9b5` | minor9 b5 | `m` `9` `b5` | 0 2 3 6 10 | 2 3 6 | Common | QUALITIES: hd9 `m9♭5` | `Cm9b5`: yes, same notes |
| 3400 | `m11b5` | minor11 b5 | `m` `11` `b5` | 0 2 3 5 6 10 | 3 5 6 10 | Common | CHORD_PARTS: `m11♭5` | `Cm11b5`: yes, same notes |
| 3500 | `7sus4` | 7 sus4 | `7` `sus4` | 0 5 7 10 | 5 7 10 | Common | QUALITIES: sus7 `7sus4` | `C7sus4`: yes, same notes |
| 3600 | `9sus4` | 9 sus4 | `9` `sus4` | 0 2 5 7 10 | 2 5 7 | Common | QUALITIES: sus9 `9sus4` | `C9sus4`: yes, same notes |
| 3700 | `13sus4` | 13 sus4 | `13` `sus4` | 0 2 5 7 9 10 | 5 7 9 | Common | QUALITIES: sus13 `13sus4` | `C13sus4`: yes, same notes |
| 3800 | `m_maj7` | minor major7 | `m` `maj7` | 0 3 7 11 | 3 7 11 | Common | QUALITIES: mM7 `m(maj7)` | `Cmmaj7`: yes, same notes |
| 3900 | `m_maj9` | minor major9 | `m` `maj9` | 0 2 3 7 11 | 2 3 11 | Common | QUALITIES: mM9 `m(maj9)` | `Cmmaj9`: yes, same notes |
| 4000 | `7#5` | 7 #5 | `7` `#5` | 0 4 8 10 | 4 8 10 | Common | QUALITIES: s5 `7#5` | `C7#5`: yes, same notes |
| 4100 | `7#11` | 7 #11 | `7` `#11` | 0 4 6 7 10 | 4 6 10 | Common | QUALITIES: s11 `7#11` | `C7#11`: yes, same notes |
| 4200 | `7b5` | 7 b5 | `7` `b5` | 0 4 6 10 | 4 6 10 | Common | QUALITIES: b5 `7♭5` | `C7b5`: yes, same notes |
| 4300 | `7b13` | 7 b13 | `7` `b13` | 0 4 7 8 10 | 4 8 10 | Common | QUALITIES: b13 `7♭13` | `C7b13`: yes, same notes |
| 4400 | `7b9` | 7 b9 | `7` `b9` | 0 1 4 7 10 | 1 4 10 | Common | QUALITIES: b9 `7♭9` | `C7b9`: yes, same notes |
| 4500 | `7#9` | 7 #9 | `7` `#9` | 0 3 4 7 10 | 3 4 10 | Common | QUALITIES: s9 `7#9` | `C7#9`: yes, same notes |
| 4600 | `aug7` | aug7 | `aug` `7` | 0 4 8 10 | 4 8 10 | Common | QUALITIES: s5 `7#5` | `Caug7`: yes, same notes |
| 4700 | `aug9` | aug9 | `aug` `9` | 0 2 4 8 10 | 2 8 10 | Common | CHORD_PARTS: `9#5` | `Caug9`: yes, same notes |
| 4800 | `#11` | #11 | `#11` | 0 4 6 7 | 4 6 7 | Common | CHORD_PARTS: `add#11` | `C#11`: not tested (C# / Cb root ambiguity) |
| 4900 | `b9` | b9 | `b9` | 0 1 4 7 | 1 4 | Common | absent | `Cb9`: not tested (C# / Cb root ambiguity) |
| 5000 | `#9` | #9 | `#9` | 0 3 4 7 | 3 4 | Common | absent | `C#9`: not tested (C# / Cb root ambiguity) |
| 5100 | `b13` | b13 | `b13` | 0 4 7 8 | 4 8 | Common | absent | `Cb13`: not tested (C# / Cb root ambiguity) |
| 5200 | `b6` | b6 | `b6` | 0 4 7 8 | 4 8 | Common | absent | `Cb6`: not tested (C# / Cb root ambiguity) |
| 5300 | `9#5` | 9 #5 | `9` `#5` | 0 2 4 8 10 | 2 4 8 | Common | CHORD_PARTS: `9#5` | `C9#5`: yes, same notes |
| 5400 | `9#11` | 9 #11 | `9` `#11` | 0 2 4 6 7 10 | 2 4 6 | Common | CHORD_PARTS: `9#11` | `C9#11`: yes, same notes |
| 5500 | `9b5` | 9 b5 | `9` `b5` | 0 2 4 6 10 | 2 4 6 | Common | CHORD_PARTS: `9♭5` | `C9b5`: yes, same notes |
| 5600 | `9b13` | 9 b13 | `9` `b13` | 0 2 4 7 8 10 | 2 4 8 | Common | CHORD_PARTS: `9♭13` | `C9b13`: yes, same notes |
| 5700 | `7omit3` | 7 omit3 | `7` `omit3` | 0 7 10 | 7 10 | Common | absent | `C7omit3`: no |
| 5800 | `7omit5` | 7 omit5 | `7` `omit5` | 0 4 10 | 4 10 | Common | absent | `C7omit5`: no |
| 5900 | `9omit3` | 9 omit3 | `9` `omit3` | 0 2 7 10 | 2 10 | Common | CHORD_PARTS: `7sus2` | `C9omit3`: no |
| 6000 | `9omit5` | 9 omit5 | `9` `omit5` | 0 2 4 10 | 2 4 10 | Common | absent | `C9omit5`: no |
| 6100 | `7sus2` | 7 sus2 | `7` `sus2` | 0 2 7 10 | 2 10 | Common | CHORD_PARTS: `7sus2` | `C7sus2`: yes, same notes |
| 6200 | `7sus9` | 7 sus9 | `7` `sus9` | 0 2 7 10 | 2 10 | Common | CHORD_PARTS: `7sus2` | `C7sus9`: reads as `9sus4` (0 2 5 7 10) |
| 6300 | `m13` | minor13 | `m` `13` | 0 2 3 5 7 9 10 | 3 9 10 | Common | QUALITIES: m13 `m13` | `Cm13`: yes, same notes |
| 6400 | `m7#5` | minor7 #5 | `m` `7` `#5` | 0 3 8 10 | 3 8 10 | Common | absent | `Cm7#5`: no |
| 6500 | `m9#5` | minor9 #5 | `m` `9` `#5` | 0 2 3 8 10 | 2 3 8 10 | MoreMin | absent | `Cm9#5`: no |
| 6600 | `maj_omit3` | omit3 | `omit3` | 0 7 | 7 | Common | QUALITIES: five `5` | `Comit3`: yes, same notes |
| 6700 | `maj_omit5` | omit5 | `omit5` | 0 4 | 4 | Common | absent | `Comit5`: no |
| 6800 | `m_omit5` | minor omit5 | `m` `omit5` | 0 3 | 3 | Common | absent | `Cmomit5`: no |
| 6900 | `7alt` | 7 altered | `7` `alt` | 0 1 3 4 6 7 8 10 | 3 4 8 | Dom7 | CHORD_PARTS: `7(♭9,#9,#11,♭13)` | `C7alt`: reads as `7alt` (0 1 3 4 6 8 10) |
| 7000 | `#11omit3` | #11 omit3 | `#11` `omit3` | 0 6 7 | 6 | Other | absent | `C#11omit3`: not tested (C# / Cb root ambiguity) |
| 7100 | `6add9` | 6 add9 | `6` `add9` | 0 2 4 7 9 | 2 4 9 | MoreMaj | QUALITIES: s69 `6/9` | `C6add9`: yes, same notes |
| 7200 | `6add2` | 6 add2 | `6` `add2` | 0 2 4 7 9 | 2 4 9 | MoreMaj | QUALITIES: s69 `6/9` | `C6add2`: yes, same notes |
| 7300 | `6add4` | 6 add4 | `6` `add4` | 0 4 5 7 9 | 4 5 9 | MoreMaj | CHORD_PARTS: `6(add4)` | `C6add4`: yes, same notes |
| 7400 | `6b9` | 6 b9 | `6` `b9` | 0 1 4 7 9 | 1 4 9 | MoreMaj | absent | `C6b9`: no |
| 7500 | `#4` | #4 | `#4` | 0 4 6 7 | 4 6 | Other | CHORD_PARTS: `add#11` | `C#4`: not tested (C# / Cb root ambiguity) |
| 7600 | `b5sus4` | b5 sus4 | `b5` `sus4` | 0 5 6 | 5 6 | Other | absent | `Cb5sus4`: not tested (C# / Cb root ambiguity) |
| 7700 | `#5sus4` | #5 sus4 | `#5` `sus4` | 0 5 8 | 5 8 | Other | absent | `C#5sus4`: not tested (C# / Cb root ambiguity) |
| 7800 | `b9sus4` | b9 sus4 | `b9` `sus4` | 0 1 5 7 | 1 5 | Other | absent | `Cb9sus4`: not tested (C# / Cb root ambiguity) |
| 7900 | `#9sus4` | #9 sus4 | `#9` `sus4` | 0 3 5 7 | 3 5 | Other | CHORD_PARTS: `m(add4)` | `C#9sus4`: not tested (C# / Cb root ambiguity) |
| 8000 | `#11sus2` | #11 sus2 | `#11` `sus2` | 0 2 6 7 | 2 6 | Other | absent | `C#11sus2`: not tested (C# / Cb root ambiguity) |
| 8100 | `#11sus9` | #11 sus9 | `#11` `sus9` | 0 2 6 7 | 2 6 | Other | absent | `C#11sus9`: not tested (C# / Cb root ambiguity) |
| 8200 | `#4sus2` | #4 sus2 | `#4` `sus2` | 0 2 6 7 | 2 6 | Other | absent | `C#4sus2`: not tested (C# / Cb root ambiguity) |
| 8300 | `#4sus9` | #4 sus9 | `#4` `sus9` | 0 2 6 7 | 2 6 | Other | absent | `C#4sus9`: not tested (C# / Cb root ambiguity) |
| 8400 | `b13sus4` | b13 sus4 | `b13` `sus4` | 0 5 8 | 5 8 | Other | absent | `Cb13sus4`: not tested (C# / Cb root ambiguity) |
| 8500 | `b6sus4` | b6 sus4 | `b6` `sus4` | 0 5 8 | 5 8 | Other | absent | `Cb6sus4`: not tested (C# / Cb root ambiguity) |
| 8600 | `5#11` | 5 #11 | `5` `#11` | 0 6 7 | 6 7 | Other | absent | `C5#11`: no |
| 8700 | `5b13` | 5 b13 | `5` `b13` | 0 7 8 | 7 8 | Other | absent | `C5b13`: no |
| 8800 | `5add9` | 5 add9 | `5` `add9` | 0 2 7 | 2 7 | Other | QUALITIES: sus2 `sus2` | `C5add9`: no |
| 8900 | `5add2` | 5 add2 | `5` `add2` | 0 2 7 | 2 7 | Other | QUALITIES: sus2 `sus2` | `C5add2`: no |
| 9000 | `5add6/9` | 5 add6/9 | `5` `add6/9` | 0 2 7 9 | 2 7 9 | Other | CHORD_PARTS: `6sus2` | `C5add6/9`: no |
| 9100 | `5add11add9` | 5 add11 add9 | `5` `add11` `add9` | 0 2 5 7 | 2 5 7 | Other | CHORD_PARTS: `sus4(add9)` | `C5add11add9`: no |
| 9200 | `5add4add2` | 5 add4 add2 | `5` `add4` `add2` | 0 2 5 7 | 2 5 7 | Other | CHORD_PARTS: `sus4(add9)` | `C5add4add2`: no |
| 9300 | `sus2/4` | sus 2 and 4 | `sus2/4` | 0 2 5 7 | 2 5 | Other | CHORD_PARTS: `sus4(add9)` | `Csus2/4`: no |
| 9400 | `#11add9` | #11 add9 | `#11` `add9` | 0 2 6 7 | 2 6 | MoreMaj | absent | `C#11add9`: not tested (C# / Cb root ambiguity) |
| 9500 | `#11add2` | #11 add2 | `#11` `add2` | 0 2 6 7 | 2 6 | MoreMaj | absent | `C#11add2`: not tested (C# / Cb root ambiguity) |
| 9600 | `maj7#11` | major7 #11 | `maj7` `#11` | 0 4 6 7 11 | 4 6 11 | Common | QUALITIES: M7s11 `maj7#11` | `Cmaj7#11`: yes, same notes |
| 9700 | `maj7#5` | major7 #5 | `maj7` `#5` | 0 4 8 11 | 4 8 11 | Common | QUALITIES: M7s5 `+maj7` | `Cmaj7#5`: yes, same notes |
| 9800 | `maj7b5` | major7 b5 | `maj7` `b5` | 0 4 6 11 | 4 6 11 | Common | CHORD_PARTS: `maj7♭5` | `Cmaj7b5`: yes, same notes |
| 9900 | `maj9#11` | major9 #11 | `maj9` `#11` | 0 2 4 6 7 11 | 2 4 6 11 | Common | CHORD_PARTS: `maj9#11` | `Cmaj9#11`: yes, same notes |
| 10000 | `maj9#5` | major9 #5 | `maj9` `#5` | 0 2 4 8 11 | 4 8 11 | Common | QUALITIES: M9s5 `+maj9` | `Cmaj9#5`: yes, same notes |
| 10100 | `maj9b5` | major9 b5 | `maj9` `b5` | 0 2 4 6 11 | 2 4 6 11 | Common | CHORD_PARTS: `maj9♭5` | `Cmaj9b5`: yes, same notes |
| 10200 | `maj13#11` | major13 #11 | `maj13` `#11` | 0 2 4 6 7 9 11 | 4 6 9 11 | Common | CHORD_PARTS: `maj13#11` | `Cmaj13#11`: yes, same notes |
| 10300 | `maj13#5` | major13 #5 | `maj13` `#5` | 0 2 4 8 9 11 | 4 8 9 11 | Common | absent | `Cmaj13#5`: no |
| 10400 | `maj13b5` | major13 b5 | `maj13` `b5` | 0 2 4 6 9 11 | 4 6 9 11 | Common | CHORD_PARTS: `maj13♭5` | `Cmaj13b5`: yes, same notes |
| 10500 | `maj7sus4` | major7 sus4 | `maj7` `sus4` | 0 5 7 11 | 5 11 | Common | CHORD_PARTS: `maj7sus4` | `Cmaj7sus4`: yes, same notes |
| 10600 | `maj7sus2` | major7 sus2 | `maj7` `sus2` | 0 2 7 11 | 2 11 | Common | CHORD_PARTS: `maj7sus2` | `Cmaj7sus2`: yes, same notes |
| 10700 | `maj7sus9` | major7 sus9 | `maj7` `sus9` | 0 2 7 11 | 2 11 | Common | CHORD_PARTS: `maj7sus2` | `Cmaj7sus9`: reads as `maj9sus4` (0 2 5 7 11) |
| 10800 | `maj9sus4` | major9 sus4 | `maj9` `sus4` | 0 2 5 7 11 | 2 5 11 | Common | CHORD_PARTS: `maj9sus4` | `Cmaj9sus4`: yes, same notes |
| 10900 | `maj13sus4` | major13 sus4 | `maj13` `sus4` | 0 2 5 7 9 11 | 5 9 11 | Common | CHORD_PARTS: `maj13sus4` | `Cmaj13sus4`: yes, same notes |
| 11000 | `maj13sus2` | major13 sus2 | `maj13` `sus2` | 0 2 7 9 11 | 2 9 11 | Common | absent | `Cmaj13sus2`: no |
| 11100 | `maj13sus9` | major13 sus9 | `maj13` `sus9` | 0 2 7 9 11 | 2 9 11 | Common | absent | `Cmaj13sus9`: reads as `maj13sus4` (0 2 5 7 9 11) |
| 11200 | `m_#5` | minor #5 | `m` `#5` | 0 3 8 | 3 8 | MoreMin | absent | `Cm#5`: no |
| 11300 | `m_#11` | minor #11 | `m` `#11` | 0 3 6 7 | 3 6 | MoreMin | absent | `Cm#11`: no |
| 11400 | `m_b5` | minor b5 | `m` `b5` | 0 3 6 | 3 6 | MoreMin | QUALITIES: dim `°` | `Cmb5`: yes, same notes |
| 11500 | `m_add9` | minor add9 | `m` `add9` | 0 2 3 7 | 2 3 7 | Common | QUALITIES: madd9 `m(add9)` | `Cmadd9`: yes, same notes |
| 11600 | `m_add2` | minor add2 | `m` `add2` | 0 2 3 7 | 2 3 7 | Common | QUALITIES: madd9 `m(add9)` | `Cmadd2`: yes, same notes |
| 11700 | `m_add4` | minor add4 | `m` `add4` | 0 3 5 7 | 3 5 7 | Common | CHORD_PARTS: `m(add4)` | `Cmadd4`: yes, same notes |
| 11800 | `13#11` | 13 #11 | `13` `#11` | 0 2 4 6 7 9 10 | 6 9 10 | Common | CHORD_PARTS: `13#11` | `C13#11`: yes, same notes |
| 11900 | `13#5` | 13 #5 | `13` `#5` | 0 2 4 5 8 9 10 | 2 4 8 9 10 | Common | absent | `C13#5`: no |
| 12000 | `13b5` | 13 b5 | `13` `b5` | 0 2 4 5 6 9 10 | 4 6 9 | Common | absent | `C13b5`: reads as `13♭5` (0 2 4 6 9 10) |
| 12100 | `13b9` | 13 b9 | `13` `b9` | 0 1 4 5 7 9 10 | 1 9 10 | Common | absent | `C13b9`: reads as `13♭9` (0 1 4 7 9 10) |
| 12200 | `13#9` | 13 #9 | `13` `#9` | 0 3 4 7 9 10 | 3 4 9 10 | Common | CHORD_PARTS: `13#9` | `C13#9`: yes, same notes |
| 12300 | `13sus2` | 13 sus2 | `13` `sus2` | 0 2 5 7 9 10 | 2 9 10 | Common | QUALITIES: sus13 `13sus4` | `C13sus2`: no |
| 12400 | `13sus9` | 13 sus9 | `13` `sus9` | 0 2 5 7 9 10 | 2 9 10 | Common | QUALITIES: sus13 `13sus4` | `C13sus9`: yes, same notes |
| 12500 | `aug7b9` | aug7 b9 | `aug` `7` `b9` | 0 1 4 8 10 | 4 8 10 | Common | QUALITIES: b9s5 `7(#5,♭9)` | `Caug7b9`: yes, same notes |
| 12600 | `aug7#9` | aug7 #9 | `aug` `7` `#9` | 0 3 4 8 10 | 4 8 10 | Common | CHORD_PARTS: `7(#5,#9)` | `Caug7#9`: yes, same notes |
| 12700 | `7sus4omit5` | 7 sus4 omit5 | `7` `sus4` `omit5` | 0 5 10 | 5 10 | Dom7 | absent | `C7sus4omit5`: no |
| 12800 | `7sus2/4` | 7 sus 2 and 4 | `7` `sus2/4` | 0 2 5 7 10 | 2 5 10 | Dom7 | QUALITIES: sus9 `9sus4` | `C7sus2/4`: no |
| 12900 | `9sus4omit5` | 9 sus4 omit5 | `9` `sus4` `omit5` | 0 2 5 10 | 2 5 10 | Dom9 | absent | `C9sus4omit5`: no |
| 13000 | `13sus4omit5` | 13 sus4 omit5 | `13` `sus4` `omit5` | 0 5 9 10 | 5 9 10 | Dom13 | absent | `C13sus4omit5`: no |
| 13100 | `7add9` | 7 add9 | `7` `add9` | 0 2 4 7 10 | 2 4 10 | Dom7 | QUALITIES: n9 `9` | `C7add9`: no |
| 13200 | `7add2` | 7 add2 | `7` `add2` | 0 2 4 7 10 | 2 4 10 | Dom7 | QUALITIES: n9 `9` | `C7add2`: no |
| 13300 | `7add4` | 7 add4 | `7` `add4` | 0 4 5 7 10 | 4 5 10 | Dom7 | absent | `C7add4`: no |
| 13400 | `7add11` | 7 add11 | `7` `add11` | 0 4 5 7 10 | 4 5 10 | Dom7 | absent | `C7add11`: no |
| 13500 | `7add13` | 7 add13 | `7` `add13` | 0 4 7 9 10 | 4 9 10 | Dom7 | CHORD_PARTS: `7(add13)` | `C7add13`: yes, same notes |
| 13600 | `9add4` | 9 add4 | `9` `add4` | 0 2 4 5 7 10 | 2 4 5 10 | Dom9 | QUALITIES: n11 `11` | `C9add4`: no |
| 13700 | `9add11` | 9 add11 | `9` `add11` | 0 2 4 5 7 10 | 2 4 5 10 | Dom9 | QUALITIES: n11 `11` | `C9add11`: no |
| 13800 | `9add13` | 9 add13 | `9` `add13` | 0 2 4 7 9 10 | 2 4 9 10 | Dom9 | QUALITIES: n13 `13` | `C9add13`: no |
| 13900 | `11add9` | 11 add9 | `11` `add9` | 0 2 4 5 7 10 | 2 4 5 10 | Dom9 | QUALITIES: n11 `11` | `C11add9`: no |
| 14000 | `11add2` | 11 add2 | `11` `add2` | 0 2 4 5 7 10 | 2 4 5 10 | Dom9 | QUALITIES: n11 `11` | `C11add2`: no |
| 14100 | `11add13` | 11 add13 | `11` `add13` | 0 4 5 7 9 10 | 4 5 9 10 | Dom9 | absent | `C11add13`: no |
| 14200 | `13add9` | 13 add9 | `13` `add9` | 0 2 4 7 9 10 | 2 4 9 10 | Dom13 | QUALITIES: n13 `13` | `C13add9`: no |
| 14300 | `13add2` | 13 add2 | `13` `add2` | 0 2 4 7 9 10 | 2 4 9 10 | Dom13 | QUALITIES: n13 `13` | `C13add2`: no |
| 14400 | `13add4` | 13 add4 | `13` `add4` | 0 4 5 7 9 10 | 4 5 9 10 | Dom13 | absent | `C13add4`: no |
| 14500 | `13add11` | 13 add11 | `13` `add11` | 0 4 5 7 9 10 | 4 5 9 10 | Dom13 | absent | `C13add11`: no |
| 14600 | `maj7add4` | major7 add4 | `maj7` `add4` | 0 4 5 7 11 | 4 5 11 | Common | absent | `Cmaj7add4`: no |
| 14700 | `aug11` | aug11 | `aug` `11` | 0 2 4 5 8 10 | 4 5 8 | Other | absent | `Caug11`: no |
| 14800 | `aug13` | aug13 | `aug` `13` | 0 2 4 5 8 9 10 | 4 8 9 | Other | absent | `Caug13`: no |
| 14900 | `13omit3` | 13 omit3 | `13` `omit3` | 0 2 7 9 10 | 9 10 | Dom13 | absent | `C13omit3`: no |
| 15000 | `13omit5` | 13 omit5 | `13` `omit5` | 0 2 4 9 10 | 4 9 10 | Dom13 | absent | `C13omit5`: no |
| 15100 | `m6b9` | minor6 b9 | `m` `6` `b9` | 0 1 3 7 9 | 1 3 9 | MoreMin | absent | `Cm6b9`: no |
| 15200 | `m6omit5` | minor6 omit5 | `m` `6` `omit5` | 0 3 9 | 3 9 | MoreMin | absent | `Cm6omit5`: no |
| 15300 | `m7b9` | minor7 b9 | `m` `7` `b9` | 0 1 3 7 10 | 1 3 10 | MoreMin | CHORD_PARTS: `m7♭9` | `Cm7b9`: yes, same notes |
| 15400 | `m7add4` | minor7 add4 | `m` `7` `add4` | 0 3 5 7 10 | 3 5 7 10 | MoreMin | CHORD_PARTS: `m7(add11)` | `Cm7add4`: no |
| 15500 | `m7add9` | minor7 add9 | `m` `7` `add9` | 0 2 3 7 10 | 2 3 7 10 | MoreMin | QUALITIES: m9 `m9` | `Cm7add9`: no |
| 15600 | `m7add2` | minor7 add2 | `m` `7` `add2` | 0 2 3 7 10 | 2 3 7 10 | MoreMin | QUALITIES: m9 `m9` | `Cm7add2`: no |
| 15700 | `m7add11` | minor7 add11 | `m` `7` `add11` | 0 3 5 7 10 | 3 5 7 10 | MoreMin | CHORD_PARTS: `m7(add11)` | `Cm7add11`: yes, same notes |
| 15800 | `m7omit5` | minor7 omit5 | `m` `7` `omit5` | 0 3 10 | 3 10 | MoreMin | absent | `Cm7omit5`: no |
| 15900 | `m7add13` | minor7 add13 | `m` `7` `add13` | 0 3 7 9 10 | 3 9 10 | MoreMin | CHORD_PARTS: `m7(add13)` | `Cm7add13`: yes, same notes |
| 16000 | `m9add4` | minor9 add4 | `m` `9` `add4` | 0 2 3 5 7 10 | 2 3 5 7 10 | MoreMin | QUALITIES: m11 `m11` | `Cm9add4`: no |
| 16100 | `m9add11` | minor9 add11 | `m` `9` `add11` | 0 2 3 5 7 10 | 2 3 5 10 | MoreMin | QUALITIES: m11 `m11` | `Cm9add11`: no |
| 16200 | `m9add13` | minor9 add13 | `m` `9` `add13` | 0 2 3 7 9 10 | 2 3 9 10 | MoreMin | CHORD_PARTS: `m9(add13)` | `Cm9add13`: yes, same notes |
| 16300 | `m9omit5` | minor9 omit5 | `m` `9` `omit5` | 0 2 3 10 | 2 3 10 | MoreMin | absent | `Cm9omit5`: no |
| 16400 | `m11b9` | minor11 b9 | `m` `11` `b9` | 0 1 3 5 7 10 | 1 3 5 10 | MoreMin | absent | `Cm11b9`: no |
| 16500 | `m11omit5` | minor11 omit5 | `m` `11` `omit5` | 0 3 5 10 | 3 5 10 | MoreMin | absent | `Cm11omit5`: no |
| 16600 | `m11add9` | minor11 add9 | `m` `11` `add9` | 0 2 3 5 7 10 | 2 3 5 10 | MoreMin | QUALITIES: m11 `m11` | `Cm11add9`: no |
| 16700 | `m11add13` | minor11 add13 | `m` `11` `add13` | 0 3 5 7 9 10 | 3 5 9 10 | MoreMin | CHORD_PARTS: `m7(add11,add13)` | `Cm11add13`: no |
| 16800 | `m13b9` | minor13 b9 | `m` `13` `b9` | 0 1 3 7 9 10 | 1 3 9 10 | MoreMin | absent | `Cm13b9`: no |
| 16900 | `m13omit5` | minor13 omit5 | `m` `13` `omit5` | 0 3 9 10 | 3 9 10 | MoreMin | absent | `Cm13omit5`: no |
| 17000 | `m13add9` | minor13 add9 | `m` `13` `add9` | 0 2 3 7 9 10 | 2 3 9 10 | MoreMin | CHORD_PARTS: `m9(add13)` | `Cm13add9`: no |
| 17100 | `m13add11` | minor13 add11 | `m` `13` `add11` | 0 3 5 7 9 10 | 3 5 9 10 | MoreMin | CHORD_PARTS: `m7(add11,add13)` | `Cm13add11`: no |
| 17200 | `m13b5` | minor13 b5 | `m` `13` `b5` | 0 2 3 5 6 9 10 | 3 6 9 10 | MoreMin | absent | `Cm13b5`: no |
| 17300 | `m13#5` | minor13 #5 | `m` `13` `#5` | 0 2 3 5 8 9 10 | 3 8 9 10 | MoreMin | absent | `Cm13#5`: no |
| 17400 | `m6add9` | minor6 add9 | `m` `6` `add9` | 0 2 3 7 9 | 2 3 9 | MoreMin | QUALITIES: m69 `m6/9` | `Cm6add9`: yes, same notes |
| 17500 | `m6add2` | minor6 add2 | `m` `6` `add2` | 0 2 3 7 9 | 2 3 9 | MoreMin | QUALITIES: m69 `m6/9` | `Cm6add2`: yes, same notes |
| 17600 | `maj7omit3` | major7 omit3 | `maj7` `omit3` | 0 7 11 | 11 | MoreMaj | absent | `Cmaj7omit3`: no |
| 17700 | `maj7omit5` | major7 omit5 | `maj7` `omit5` | 0 4 11 | 4 11 | MoreMaj | absent | `Cmaj7omit5`: no |
| 17800 | `maj9omit3` | major9 omit3 | `maj9` `omit3` | 0 2 7 11 | 2 11 | MoreMaj | CHORD_PARTS: `maj7sus2` | `Cmaj9omit3`: no |
| 17900 | `maj9omit5` | major9 omit5 | `maj9` `omit5` | 0 2 4 11 | 2 4 11 | MoreMaj | absent | `Cmaj9omit5`: no |
| 18000 | `maj13omit3` | major13 omit3 | `maj13` `omit3` | 0 2 7 9 11 | 9 11 | MoreMaj | absent | `Cmaj13omit3`: no |
| 18100 | `maj13omit5` | major13 omit5 | `maj13` `omit5` | 0 2 4 9 11 | 4 9 11 | MoreMaj | absent | `Cmaj13omit5`: no |
| 18200 | `11#5` | 11 #5 | `11` `#5` | 0 2 4 5 8 10 | 4 5 8 | Common | absent | `C11#5`: no |
| 18300 | `11b5` | 11 b5 | `11` `b5` | 0 2 4 5 6 10 | 4 5 6 | Common | CHORD_PARTS: `11♭5` | `C11b5`: yes, same notes |
| 18400 | `11b13` | 11 b13 | `11` `b13` | 0 2 4 5 7 8 10 | 4 5 8 | Common | CHORD_PARTS: `11♭13` | `C11b13`: yes, same notes |
| 18500 | `11b9` | 11 b9 | `11` `b9` | 0 1 4 5 7 10 | 1 4 5 | Common | CHORD_PARTS: `11♭9` | `C11b9`: yes, same notes |
| 18600 | `11#9` | 11 #9 | `11` `#9` | 0 3 4 5 7 10 | 3 4 5 | Common | CHORD_PARTS: `11#9` | `C11#9`: yes, same notes |
| 18700 | `6omit3` | 6 omit3 | `6` `omit3` | 0 7 9 | 9 | Other | absent | `C6omit3`: no |
| 18800 | `6sus4` | 6 sus4 | `6` `sus4` | 0 5 7 9 | 5 9 | Other | CHORD_PARTS: `6sus4` | `C6sus4`: yes, same notes |
| 18900 | `6sus2` | 6 sus2 | `6` `sus2` | 0 2 7 9 | 2 9 | Other | CHORD_PARTS: `6sus2` | `C6sus2`: yes, same notes |
| 19000 | `6sus9` | 6 sus9 | `6` `sus9` | 0 2 7 9 | 2 9 | Other | CHORD_PARTS: `6sus2` | `C6sus9`: reads as `6/9sus4` (0 2 5 7 9) |
| 19100 | `6/9sus4` | 6/9 sus4 | `6/9` `sus4` | 0 2 5 7 9 | 2 5 9 | Other | CHORD_PARTS: `6/9sus4` | `C6/9sus4`: yes, same notes |
| 19200 | `6/9omit3` | 6/9 omit3 | `6/9` `omit3` | 0 2 7 9 | 2 9 | Other | CHORD_PARTS: `6sus2` | `C6/9omit3`: no |
| 19300 | `6/9b5` | 6/9 b5 | `6/9` `b5` | 0 2 4 6 9 | 2 4 6 9 | Other | absent | `C6/9b5`: no |
| 19400 | `6/9#11` | 6/9 #11 | `6/9` `#11` | 0 2 4 6 7 9 | 2 4 6 9 | Other | CHORD_PARTS: `6(add2,add#11)` | `C6/9#11`: no |
| 19500 | `6add9sus4` | 6 add9 sus4 | `6` `add9` `sus4` | 0 2 5 7 9 | 2 5 9 | Other | CHORD_PARTS: `6/9sus4` | `C6add9sus4`: yes, same notes |
| 19600 | `6add2sus4` | 6 add2 sus4 | `6` `add2` `sus4` | 0 2 5 7 9 | 2 5 9 | Other | CHORD_PARTS: `6/9sus4` | `C6add2sus4`: no |
| 19700 | `6b5` | 6 b5 | `6` `b5` | 0 4 6 9 | 4 6 9 | Common | absent | `C6b5`: no |
| 19800 | `6#11` | 6 #11 | `6` `#11` | 0 4 6 7 9 | 4 6 9 | Common | CHORD_PARTS: `6(add#11)` | `C6#11`: no |
| 19900 | `6b5add9` | 6 b5 add9 | `6` `b5` `add9` | 0 2 4 6 9 | 2 4 6 9 | Other | absent | `C6b5add9`: no |
| 20000 | `6b5add2` | 6 b5 add2 | `6` `b5` `add2` | 0 2 4 6 9 | 2 4 6 9 | Other | absent | `C6b5add2`: no |
| 20100 | `6#11add9` | 6 #11 add9 | `6` `#11` `add9` | 0 2 4 6 7 9 | 2 4 6 9 | Other | CHORD_PARTS: `6(add2,add#11)` | `C6#11add9`: no |
| 20200 | `6#11add2` | 6 #11 add2 | `6` `#11` `add2` | 0 2 4 6 7 9 | 2 4 6 9 | Other | CHORD_PARTS: `6(add2,add#11)` | `C6#11add2`: no |
| 20300 | `7b13b9` | 7 b13 b9 | `7` `b13` `b9` | 0 1 4 7 8 10 | 4 8 10 | Dom7 | CHORD_PARTS: `7(♭9,♭13)` | `C7b13b9`: yes, same notes |
| 20400 | `7#9#5` | 7 #9 #5 | `7` `#9` `#5` | 0 3 4 8 10 | 4 8 10 | Dom7 | CHORD_PARTS: `7(#5,#9)` | `C7#9#5`: yes, same notes |
| 20500 | `7#9b5` | 7 b5 #9 | `7` `b5` `#9` | 0 3 4 6 10 | 4 6 10 | Dom7 | CHORD_PARTS: `7(♭5,#9)` | `C7b5#9`: yes, same notes |
| 20600 | `7b9#5` | 7 b9 #5 | `7` `b9` `#5` | 0 1 4 8 10 | 4 8 10 | Dom7 | QUALITIES: b9s5 `7(#5,♭9)` | `C7b9#5`: yes, same notes |
| 20700 | `7b9b5` | 7 b9 b5 | `7` `b9` `b5` | 0 1 4 6 10 | 1 4 6 10 | Dom7 | CHORD_PARTS: `7(♭5,♭9)` | `C7b9b5`: yes, same notes |
| 20800 | `7b13#11` | 7 b13 #11 | `7` `b13` `#11` | 0 4 6 7 8 10 | 4 6 8 10 | Dom7 | CHORD_PARTS: `7(#11,♭13)` | `C7b13#11`: yes, same notes |
| 20900 | `7#11#5` | 7 #11 #5 | `7` `#11` `#5` | 0 4 6 8 10 | 4 6 8 10 | Dom7 | CHORD_PARTS: `7(♭5,♭13)` | `C7#11#5`: yes, same notes |
| 21000 | `7#11b9` | 7 b9 #11 | `7` `b9` `#11` | 0 1 4 6 7 10 | 1 6 10 | Dom7 | CHORD_PARTS: `7(♭9,#11)` | `C7b9#11`: yes, same notes |
| 21100 | `7#11#9` | 7 #9 #11 | `7` `#9` `#11` | 0 3 4 6 7 10 | 3 6 10 | Dom7 | CHORD_PARTS: `7(#9,#11)` | `C7#9#11`: yes, same notes |
| 21200 | `7b13#9` | 7 #9 b13 | `7` `#9` `b13` | 0 3 4 7 8 10 | 3 4 8 | Dom7 | CHORD_PARTS: `7(#9,♭13)` | `C7#9b13`: yes, same notes |
| 21300 | `7b13b5` | 7 b13 b5 | `7` `b13` `b5` | 0 4 6 8 10 | 4 6 8 10 | Dom7 | CHORD_PARTS: `7(♭5,♭13)` | `C7b13b5`: yes, same notes |
| 21400 | `7#5b5` | 7 #5 b5 | `7` `#5` `b5` | 0 4 6 8 10 | 4 6 8 10 | Dom7 | CHORD_PARTS: `7(♭5,♭13)` | `C7#5b5`: yes, same notes |
| 21500 | `7#9b9` | 7 #9 b9 | `7` `#9` `b9` | 0 1 3 4 7 10 | 1 3 4 10 | Dom7 | CHORD_PARTS: `7(♭9,#9)` | `C7#9b9`: yes, same notes |
| 21600 | `9b13#11` | 9 b13 #11 | `9` `b13` `#11` | 0 2 4 6 7 8 10 | 2 6 8 | Dom9 | CHORD_PARTS: `9(#11,♭13)` | `C9b13#11`: yes, same notes |
| 21700 | `9#11#5` | 9 #11 #5 | `9` `#11` `#5` | 0 2 4 6 8 10 | 2 4 6 8 | Dom9 | CHORD_PARTS: `9(♭5,♭13)` | `C9#11#5`: yes, same notes |
| 21800 | `9b13b5` | 9 b13 b5 | `9` `b13` `b5` | 0 2 4 6 8 10 | 2 4 6 8 | Dom9 | CHORD_PARTS: `9(♭5,♭13)` | `C9b13b5`: yes, same notes |
| 21900 | `9#5b5` | 9 #5 b5 | `9` `#5` `b5` | 0 2 4 6 8 10 | 2 4 6 8 | Dom9 | CHORD_PARTS: `9(♭5,♭13)` | `C9#5b5`: yes, same notes |
| 22000 | `11omit3` | 11 omit3 | `11` `omit3` | 0 2 5 7 10 | 5 10 | Dom11 | QUALITIES: sus9 `9sus4` | `C11omit3`: no |
| 22100 | `11omit5` | 11 omit5 | `11` `omit5` | 0 2 4 5 10 | 4 5 10 | Dom11 | absent | `C11omit5`: no |
| 22200 | `11#9b9` | 11 #9 b9 | `11` `#9` `b9` | 0 1 3 4 5 7 10 | 1 3 4 5 | Dom11 | CHORD_PARTS: `11(♭9,#9)` | `C11#9b9`: yes, same notes |
| 22300 | `11b13#9` | 11 b13 #9 | `11` `b13` `#9` | 0 3 4 5 7 8 10 | 3 4 5 8 | Dom11 | CHORD_PARTS: `11(#9,♭13)` | `C11b13#9`: yes, same notes |
| 22400 | `11b13b9` | 11 b13 b9 | `11` `b13` `b9` | 0 1 4 5 7 8 10 | 1 4 5 8 | Dom11 | CHORD_PARTS: `11(♭9,♭13)` | `C11b13b9`: yes, same notes |
| 22500 | `11#9#5` | 11 #9 #5 | `11` `#9` `#5` | 0 3 4 5 8 10 | 3 4 5 8 | Dom11 | absent | `C11#9#5`: no |
| 22600 | `11b9#5` | 11 b9 #5 | `11` `b9` `#5` | 0 1 4 5 8 10 | 1 4 5 8 | Dom11 | absent | `C11b9#5`: no |
| 22700 | `13#9b9` | 13 #9 b9 | `13` `#9` `b9` | 0 1 3 4 5 7 9 10 | 1 3 4 9 | Dom13 | absent | `C13#9b9`: reads as `13(♭9,#9)` (0 1 3 4 7 9 10) |
| 22800 | `13#9#5` | 13 #9 #5 | `13` `#9` `#5` | 0 3 4 5 8 9 10 | 3 4 8 9 | Dom13 | absent | `C13#9#5`: no |
| 22900 | `13#9b5` | 13 #9 b5 | `13` `#9` `b5` | 0 3 4 5 6 9 10 | 3 4 6 9 | Dom13 | absent | `C13#9b5`: reads as `13(♭5,#9)` (0 3 4 6 9 10) |
| 23000 | `13b9#5` | 13 b9 #5 | `13` `b9` `#5` | 0 1 4 5 8 9 10 | 1 4 8 9 10 | Dom13 | absent | `C13b9#5`: no |
| 23100 | `13b9b5` | 13 b9 b5 | `13` `b9` `b5` | 0 1 4 5 6 9 10 | 1 4 6 9 | Dom13 | absent | `C13b9b5`: reads as `13(♭5,♭9)` (0 1 4 6 9 10) |
| 23200 | `13#11#5` | 13 #11 #5 | `13` `#11` `#5` | 0 2 4 6 8 9 10 | 4 6 8 9 | Dom13 | absent | `C13#11#5`: no |
| 23300 | `13#11b9` | 13 #11 b9 | `13` `#11` `b9` | 0 1 4 6 7 9 10 | 1 4 6 9 | Dom13 | CHORD_PARTS: `13(♭9,#11)` | `C13#11b9`: yes, same notes |
| 23400 | `13#11#9` | 13 #11 #9 | `13` `#11` `#9` | 0 3 4 6 7 9 10 | 3 4 6 9 | Dom13 | CHORD_PARTS: `13(#9,#11)` | `C13#11#9`: yes, same notes |
| 23500 | `13#5b5` | 13 #5 b5 | `13` `#5` `b5` | 0 2 4 5 6 8 9 10 | 4 6 8 9 | Dom13 | absent | `C13#5b5`: no |
| 23600 | `7b13#11#9` | 7 b13 #11 #9 | `7` `b13` `#11` `#9` | 0 3 4 6 7 8 10 | 3 4 6 8 10 | Dom7 | CHORD_PARTS: `7(#9,#11,♭13)` | `C7b13#11#9`: yes, same notes |
| 23700 | `7b13#11b9` | 7 b13 #11 b9 | `7` `b13` `#11` `b9` | 0 1 4 6 7 8 10 | 1 4 6 8 10 | Dom7 | CHORD_PARTS: `7(♭9,#11,♭13)` | `C7b13#11b9`: yes, same notes |
| 23800 | `7b13#9b5` | 7 b13 #9 b5 | `7` `b13` `#9` `b5` | 0 3 4 6 8 10 | 3 4 6 8 10 | Dom7 | CHORD_PARTS: `7(♭5,#9,♭13)` | `C7b13#9b5`: yes, same notes |
| 23900 | `7b13b9b5` | 7 b13 b9 b5 | `7` `b13` `b9` `b5` | 0 1 4 6 8 10 | 1 4 6 8 10 | Dom7 | CHORD_PARTS: `7(♭5,♭9,♭13)` | `C7b13b9b5`: yes, same notes |
| 24000 | `7#11#9#5` | 7 #11 #9 #5 | `7` `#11` `#9` `#5` | 0 3 4 6 8 10 | 3 4 6 8 10 | Dom7 | CHORD_PARTS: `7(♭5,#9,♭13)` | `C7#11#9#5`: yes, same notes |
| 24100 | `7#11b9#5` | 7 #11 b9 #5 | `7` `#11` `b9` `#5` | 0 1 4 6 8 10 | 1 4 6 8 10 | Dom7 | CHORD_PARTS: `7(♭5,♭9,♭13)` | `C7#11b9#5`: yes, same notes |
| 24200 | `7#9#5b5` | 7 #9 #5 b5 | `7` `#9` `#5` `b5` | 0 3 4 6 8 10 | 3 4 6 8 10 | Dom7 | CHORD_PARTS: `7(♭5,#9,♭13)` | `C7#9#5b5`: yes, same notes |
| 24300 | `7b9#5b5` | 7 b9 #5 b5 | `7` `b9` `#5` `b5` | 0 1 4 6 8 10 | 1 4 6 8 10 | Dom7 | CHORD_PARTS: `7(♭5,♭9,♭13)` | `C7b9#5b5`: yes, same notes |
| 24400 | `7b13#9b9` | 7 b13 #9 b9 | `7` `b13` `#9` `b9` | 0 1 3 4 7 8 10 | 1 3 4 8 10 | Dom7 | CHORD_PARTS: `7(♭9,#9,♭13)` | `C7b13#9b9`: yes, same notes |
| 24500 | `7#11#9b9` | 7 #11 #9 b9 | `7` `#11` `#9` `b9` | 0 1 3 4 6 7 10 | 1 3 6 10 | Dom7 | CHORD_PARTS: `7(♭9,#9,#11)` | `C7#11#9b9`: yes, same notes |
| 24600 | `7#9b9#5` | 7 #9 b9 #5 | `7` `#9` `b9` `#5` | 0 1 3 4 8 10 | 1 3 4 8 | Dom7 | CHORD_PARTS: `7(#5,♭9,#9)` | `C7#9b9#5`: yes, same notes |
| 24700 | `7#9b9b5` | 7 #9 b9 b5 | `7` `#9` `b9` `b5` | 0 1 3 4 6 10 | 1 3 4 6 | Dom7 | CHORD_PARTS: `7(♭5,♭9,#9)` | `C7#9b9b5`: yes, same notes |
| 24800 | `11b13#9b5` | 11 b13 #9 b5 | `11` `b13` `#9` `b5` | 0 3 4 5 6 8 10 | 3 5 6 8 | Dom11 | CHORD_PARTS: `11(♭5,#9,♭13)` | `C11b13#9b5`: yes, same notes |
| 24900 | `11b13b9b5` | 11 b13 b9 b5 | `11` `b13` `b9` `b5` | 0 1 4 5 6 8 10 | 1 5 6 8 | Dom11 | CHORD_PARTS: `11(♭5,♭9,♭13)` | `C11b13b9b5`: yes, same notes |
| 25000 | `11#9#5b5` | 11 #9 #5 b5 | `11` `#9` `#5` `b5` | 0 3 4 5 6 8 10 | 3 5 6 8 | Dom11 | CHORD_PARTS: `11(♭5,#9,♭13)` | `C11#9#5b5`: no |
| 25100 | `11b9#5b5` | 11 b9 #5 b5 | `11` `b9` `#5` `b5` | 0 1 4 5 6 8 10 | 1 5 6 8 | Dom11 | CHORD_PARTS: `11(♭5,♭9,♭13)` | `C11b9#5b5`: no |
| 25200 | `11b13#9b9` | 11 b13 #9 b9 | `11` `b13` `#9` `b9` | 0 1 3 4 5 7 8 10 | 1 3 5 8 | Dom11 | CHORD_PARTS: `11(♭9,#9,♭13)` | `C11b13#9b9`: yes, same notes |
| 25300 | `11#9b9#5` | 11 #9 b9 #5 | `11` `#9` `b9` `#5` | 0 1 3 4 5 8 10 | 1 3 5 8 | Dom11 | absent | `C11#9b9#5`: no |
| 25400 | `11#9b9b5` | 11 #9 b9 b5 | `11` `#9` `b9` `b5` | 0 1 3 4 5 6 10 | 1 3 5 6 | Dom11 | CHORD_PARTS: `11(♭5,♭9,#9)` | `C11#9b9b5`: yes, same notes |
| 25500 | `13#9#5b5` | 13 #9 #5 b5 | `13` `#9` `#5` `b5` | 0 3 4 5 6 8 9 10 | 3 6 8 9 | Dom13 | absent | `C13#9#5b5`: no |
| 25600 | `13b9#5b5` | 13 b9 #5 b5 | `13` `b9` `#5` `b5` | 0 1 4 5 6 8 9 10 | 1 6 8 9 | Dom13 | absent | `C13b9#5b5`: no |
| 25700 | `13#9b9#5` | 13 #9 b9 #5 | `13` `#9` `b9` `#5` | 0 1 3 4 5 8 9 10 | 1 3 8 9 | Dom13 | absent | `C13#9b9#5`: no |
| 25800 | `13#9b9b5` | 13 #9 b9 b5 | `13` `#9` `b9` `b5` | 0 1 3 4 5 6 9 10 | 1 3 6 9 | Dom13 | absent | `C13#9b9b5`: reads as `13(♭5,♭9,#9)` (0 1 3 4 6 9 10) |
| 25900 | `7b13#11#9b9` | 7 b13 #11 #9 b9 | `7` `b13` `#11` `#9` `b9` | 0 1 3 4 6 7 8 10 | 1 3 6 8 | Dom7 | CHORD_PARTS: `7(♭9,#9,#11,♭13)` | `C7b13#11#9b9`: yes, same notes |
| 26000 | `7#9b9#5b5` | 7 #9 b9 #5 b5 | `7` `#9` `b9` `#5` `b5` | 0 1 3 4 6 8 10 | 1 3 6 8 | Dom7 | QUALITIES: alt `7alt` | `C7#9b9#5b5`: yes, same notes |
| 26100 | `7#11#9b9#5` | 7 #11 #9 b9 #5 | `7` `#11` `#9` `b9` `#5` | 0 1 3 4 6 8 10 | 1 3 6 8 | Dom7 | QUALITIES: alt `7alt` | `C7#11#9b9#5`: yes, same notes |
| 26200 | `7b13#9b9b5` | 7 b13 #9 b9 b5 | `7` `#11` `#9` `b9` `b5` | 0 1 3 4 6 8 10 | 1 3 6 8 | Dom7 | QUALITIES: alt `7alt` | `C7#11#9b9b5`: no |
| 26300 | `7#5omit3` | 7 #5 omit3 | `7` `#5` `omit3` | 0 8 10 | 8 10 | Dom7 | absent | `C7#5omit3`: no |
| 26400 | `7b5omit3` | 7 b5 omit3 | `7` `b5` `omit3` | 0 6 10 | 6 10 | Dom7 | absent | `C7b5omit3`: no |
| 26500 | `7#11omit3` | 7 #11 omit3 | `7` `#11` `omit3` | 0 6 7 10 | 6 10 | Dom7 | absent | `C7#11omit3`: no |
| 26600 | `7#11omit5` | 7 #11 omit5 | `7` `#11` `omit5` | 0 4 6 10 | 4 6 10 | Dom7 | QUALITIES: b5 `7♭5` | `C7#11omit5`: no |
| 26700 | `7b9omit3` | 7 b9 omit3 | `7` `b9` `omit3` | 0 1 7 10 | 1 10 | Dom7 | absent | `C7b9omit3`: no |
| 26800 | `7b9omit5` | 7 b9 omit5 | `7` `b9` `omit5` | 0 1 4 10 | 1 4 10 | Dom7 | absent | `C7b9omit5`: no |
| 26900 | `7#9omit3` | 7 #9 omit3 | `7` `#9` `omit3` | 0 3 7 10 | 3 10 | Dom7 | QUALITIES: m7 `m7` | `C7#9omit3`: no |
| 27000 | `7#9omit5` | 7 #9 omit5 | `7` `#9` `omit5` | 0 3 4 10 | 3 4 10 | Dom7 | absent | `C7#9omit5`: no |
| 27100 | `9#5omit3` | 9 #5 omit3 | `9` `#5` `omit3` | 0 2 8 10 | 2 8 10 | Dom9 | absent | `C9#5omit3`: no |
| 27200 | `9b5omit3` | 9 b5 omit3 | `9` `b5` `omit3` | 0 2 6 10 | 2 6 10 | Dom9 | absent | `C9b5omit3`: no |
| 27300 | `9#11omit3` | 9 #11 omit3 | `9` `#11` `omit3` | 0 2 6 7 10 | 2 6 10 | Dom9 | absent | `C9#11omit3`: no |
| 27400 | `9#11omit5` | 9 #11 omit5 | `9` `#11` `omit5` | 0 2 4 6 10 | 2 4 6 10 | Dom9 | CHORD_PARTS: `9♭5` | `C9#11omit5`: no |
| 27500 | `11#5omit3` | 11 #5 omit3 | `11` `#5` `omit3` | 0 2 5 8 10 | 5 8 10 | Dom11 | absent | `C11#5omit3`: no |
| 27600 | `11b5omit3` | 11 b5 omit3 | `11` `b5` `omit3` | 0 2 5 6 10 | 5 6 10 | Dom11 | absent | `C11b5omit3`: no |
| 27700 | `11b9omit3` | 11 b9 omit3 | `11` `b9` `omit3` | 0 1 5 7 10 | 1 5 10 | Dom11 | CHORD_PARTS: `7sus4♭9` | `C11b9omit3`: no |
| 27800 | `11b9omit5` | 11 b9 omit5 | `11` `b9` `omit5` | 0 1 4 5 10 | 1 4 5 10 | Dom11 | absent | `C11b9omit5`: no |
| 27900 | `11#9omit3` | 11 #9 omit3 | `11` `#9` `omit3` | 0 3 5 7 10 | 3 5 10 | Dom11 | CHORD_PARTS: `m7(add11)` | `C11#9omit3`: no |
| 28000 | `11#9omit5` | 11 #9 omit5 | `11` `#9` `omit5` | 0 3 4 5 10 | 3 4 5 10 | Dom11 | absent | `C11#9omit5`: no |
| 28100 | `13#5omit3` | 13 #5 omit3 | `13` `#5` `omit3` | 0 2 8 9 10 | 8 9 10 | Dom13 | absent | `C13#5omit3`: no |
| 28200 | `13b5omit3` | 13 b5 omit3 | `13` `b5` `omit3` | 0 2 6 9 10 | 6 9 10 | Dom13 | absent | `C13b5omit3`: no |
| 28300 | `13#11omit3` | 13 #11 omit3 | `13` `#11` `omit3` | 0 2 6 7 9 10 | 6 9 10 | Dom13 | absent | `C13#11omit3`: no |
| 28400 | `13#11omit5` | 13 #11 omit5 | `13` `#11` `omit5` | 0 2 4 6 9 10 | 4 6 9 10 | Dom13 | CHORD_PARTS: `13♭5` | `C13#11omit5`: no |
| 28500 | `13b9omit3` | 13 b9 omit3 | `13` `b9` `omit3` | 0 1 7 9 10 | 1 9 10 | Dom13 | absent | `C13b9omit3`: no |
| 28600 | `13b9omit5` | 13 b9 omit5 | `13` `b9` `omit5` | 0 1 4 9 10 | 1 4 9 10 | Dom13 | absent | `C13b9omit5`: no |
| 28700 | `13#9omit3` | 13 #9 omit3 | `13` `#9` `omit3` | 0 3 7 9 10 | 3 9 10 | Dom13 | CHORD_PARTS: `m7(add13)` | `C13#9omit3`: no |
| 28800 | `13#9omit5` | 13 #9 omit5 | `13` `#9` `omit5` | 0 3 4 9 10 | 3 4 9 10 | Dom13 | absent | `C13#9omit5`: no |
| 28900 | `m_maj11` | minor major11 | `m` `maj11` | 0 2 3 5 7 11 | 3 5 7 11 | MoreMin | CHORD_PARTS: `m(maj11)` | `Cmmaj11`: yes, same notes |
| 29000 | `m_maj13` | minor major13 | `m` `maj13` | 0 2 3 5 7 9 11 | 3 9 11 | MoreMin | CHORD_PARTS: `m(maj13)` | `Cmmaj13`: yes, same notes |
| 29100 | `aug_omit3` | aug omit3 | `aug` `omit3` | 0 8 | 8 | Other | absent | `Caugomit3`: no |
| 29200 | `aug_maj7` | aug major7 | `aug` `maj7` | 0 4 8 11 | 4 8 11 | Other | QUALITIES: M7s5 `+maj7` | `Caugmaj7`: yes, same notes |
| 29300 | `aug_maj9` | aug major9 | `aug` `maj9` | 0 2 4 8 11 | 2 4 8 11 | Other | QUALITIES: M9s5 `+maj9` | `Caugmaj9`: yes, same notes |
| 29400 | `aug_maj11` | aug major11 | `aug` `maj11` | 0 2 4 5 8 11 | 4 5 8 11 | Other | absent | `Caugmaj11`: no |
| 29500 | `aug_maj13` | aug major13 | `aug` `maj13` | 0 2 4 5 8 9 11 | 4 8 9 11 | Other | absent | `Caugmaj13`: no |
| 29600 | `halfdim9` | half-dim9 | `halfdim` `9` | 0 2 3 6 10 | 2 3 6 10 | Other | QUALITIES: hd9 `m9♭5` | `Chalfdim9`: no |
| 29700 | `halfdim11` | half-dim11 | `halfdim` `11` | 0 2 3 5 6 10 | 3 5 6 10 | Other | CHORD_PARTS: `m11♭5` | `Chalfdim11`: no |
| 29800 | `halfdim13` | half-dim13 | `halfdim` `13` | 0 2 3 5 6 9 10 | 3 6 9 10 | Other | absent | `Chalfdim13`: no |
| 29900 | `dim_maj7` | dim major7 | `dim` `maj7` | 0 3 6 11 | 3 6 11 | Other | CHORD_PARTS: `°(maj7)` | `Cdimmaj7`: yes, same notes |
| 30000 | `dim_maj9` | dim major9 | `dim` `maj9` | 0 2 3 6 11 | 2 3 6 11 | Other | absent | `Cdimmaj9`: no |
| 30100 | `dim_maj11` | dim major11 | `dim` `maj11` | 0 2 3 5 6 11 | 3 5 6 11 | Other | absent | `Cdimmaj11`: no |
| 30200 | `dim_maj13` | dim major13 | `dim` `maj13` | 0 2 3 5 6 9 11 | 3 6 9 11 | Other | absent | `Cdimmaj13`: no |
| 30300 | `dim9` | dim9 | `dim9` | 0 2 3 6 9 | 2 3 6 9 | Other | absent | `Cdim9`: reads as `m9♭5` (0 2 3 6 10) |
| 30400 | `dim7_maj7` | dim7 major7 | `dim7` `maj7` | 0 3 6 9 11 | 3 6 9 11 | Other | absent | `Cdim7maj7`: no |
| 30500 | `dim11` | dim11 | `dim11` | 0 2 3 5 6 9 | 3 5 6 9 | Other | absent | `Cdim11`: reads as `m11♭5` (0 2 3 5 6 10) |
| 30600 | `dim13` | dim13 | `dim13` | 0 2 3 5 6 8 9 | 3 6 8 9 | Other | absent | `Cdim13`: no |
| 30700 | `dim13_maj7` | dim13 major7 | `dim13` `maj7` | 0 2 3 5 6 8 9 11 | 3 8 9 11 | Other | absent | `Cdim13maj7`: no |
| 30800 | `m_b13` | minor b13 | `m` `b13` | 0 3 7 8 | 3 7 8 | MoreMin | absent | `Cmb13`: no |
| 30900 | `m_b6` | minor b6 | `m` `b6` | 0 3 7 8 | 3 7 8 | MoreMin | absent | `Cmb6`: no |
| 31000 | `maj7b13` | major7 b13 | `maj7` `b13` | 0 4 7 8 11 | 4 8 11 | Common | absent | `Cmaj7b13`: no |
| 31100 | `maj9b13` | major9 b13 | `maj9` `b13` | 0 2 4 7 8 11 | 2 4 8 11 | Common | absent | `Cmaj9b13`: no |
| 31200 | `maj7#11sus4` | major7 #11 sus4 | `maj7` `#11` `sus4` | 0 5 6 7 11 | 5 6 11 | MoreMaj | absent | `Cmaj7#11sus4`: no |
| 31300 | `maj7#11omit3` | major7 #11 omit3 | `maj7` `#11` `omit3` | 0 6 7 11 | 6 11 | MoreMaj | absent | `Cmaj7#11omit3`: no |
| 31400 | `maj7#11omit5` | major7 #11 omit5 | `maj7` `#11` `omit5` | 0 6 7 11 | 6 11 | MoreMaj | absent | `Cmaj7#11omit5`: no |
| 31500 | `maj7#5sus4` | major7 #5 sus4 | `maj7` `#5` `sus4` | 0 5 8 11 | 5 8 11 | MoreMaj | absent | `Cmaj7#5sus4`: no |
| 31600 | `maj7#5omit3` | major7 #5 omit3 | `maj7` `#5` `omit3` | 0 8 11 | 8 11 | MoreMaj | absent | `Cmaj7#5omit3`: no |
| 31700 | `maj7b5sus4` | major7 b5 sus4 | `maj7` `b5` `sus4` | 0 5 6 11 | 5 6 11 | MoreMaj | absent | `Cmaj7b5sus4`: no |
| 31800 | `maj7b5omit3` | major7 b5 omit3 | `maj7` `b5` `omit3` | 0 6 11 | 6 11 | MoreMaj | absent | `Cmaj7b5omit3`: no |
| 31900 | `maj7b9sus4` | major7 b9 sus4 | `maj7` `b9` `sus4` | 0 1 5 7 11 | 1 5 11 | MoreMaj | absent | `Cmaj7b9sus4`: no |
| 32000 | `maj7b9omit3` | major7 b9 omit3 | `maj7` `b9` `omit3` | 0 1 7 11 | 1 11 | MoreMaj | absent | `Cmaj7b9omit3`: no |
| 32100 | `maj7b9#5b5` | major7 b9 #5 b5 | `maj7` `b9` `#5` `b5` | 0 1 4 6 8 11 | 1 4 6 8 11 | MoreMaj | absent | `Cmaj7b9#5b5`: no |
| 32200 | `maj7b13sus4` | major7 b13 sus4 | `maj7` `b13` `sus4` | 0 5 7 8 11 | 5 8 11 | MoreMaj | absent | `Cmaj7b13sus4`: no |
| 32300 | `maj7b13omit3` | major7 b13 omit3 | `maj7` `b13` `omit3` | 0 7 8 11 | 8 11 | MoreMaj | absent | `Cmaj7b13omit3`: no |
| 32400 | `maj7add9` | major7 add9 | `maj7` `add9` | 0 2 4 7 11 | 2 4 11 | MoreMaj | QUALITIES: maj9 `maj9` | `Cmaj7add9`: no |
| 32500 | `maj7add11` | major7 add11 | `maj7` `add11` | 0 4 5 7 11 | 4 5 11 | MoreMaj | absent | `Cmaj7add11`: no |
| 32600 | `maj7add13` | major7 add13 | `maj7` `add13` | 0 4 7 9 11 | 4 9 11 | MoreMaj | CHORD_PARTS: `maj7(add13)` | `Cmaj7add13`: yes, same notes |
| 32700 | `maj9#5sus4` | major9 #5 sus4 | `maj9` `#5` `sus4` | 0 2 5 8 11 | 2 5 8 11 | MoreMaj | absent | `Cmaj9#5sus4`: no |
| 32800 | `maj9#5omit3` | major9 #5 omit3 | `maj9` `#5` `omit3` | 0 2 8 11 | 2 8 11 | MoreMaj | absent | `Cmaj9#5omit3`: no |
| 32900 | `maj9b5sus4` | major9 b5 sus4 | `maj9` `b5` `sus4` | 0 2 5 6 11 | 2 5 6 11 | MoreMaj | absent | `Cmaj9b5sus4`: no |
| 33000 | `maj9b5omit3` | major9 b5 omit3 | `maj9` `b5` `omit3` | 0 2 6 11 | 2 6 11 | MoreMaj | absent | `Cmaj9b5omit3`: no |
| 33100 | `maj9#11sus4` | major9 #11 sus4 | `maj9` `#11` `sus4` | 0 2 5 6 11 | 2 5 6 11 | MoreMaj | absent | `Cmaj9#11sus4`: no |
| 33200 | `maj9#11omit3` | major9 #11 omit3 | `maj9` `#11` `omit3` | 0 2 6 7 11 | 2 6 11 | MoreMaj | absent | `Cmaj9#11omit3`: no |
| 33300 | `maj9#11omit5` | major9 #11 omit5 | `maj9` `#11` `omit5` | 0 2 6 7 11 | 2 6 11 | MoreMaj | absent | `Cmaj9#11omit5`: no |
| 33400 | `maj9b13sus4` | major9 b13 sus4 | `maj9` `b13` `sus4` | 0 2 5 7 8 11 | 2 5 8 11 | MoreMaj | absent | `Cmaj9b13sus4`: no |
| 33500 | `maj9b13omit3` | major9 b13 omit3 | `maj9` `b13` `omit3` | 0 2 7 8 11 | 2 8 11 | MoreMaj | absent | `Cmaj9b13omit3`: no |
| 33600 | `maj9add11` | major9 add11 | `maj9` `add11` | 0 2 4 5 7 11 | 2 4 5 11 | MoreMaj | QUALITIES: maj11 `maj11` | `Cmaj9add11`: no |
| 33700 | `maj9add13` | major9 add13 | `maj9` `add13` | 0 2 4 7 9 11 | 2 4 9 11 | MoreMaj | QUALITIES: maj13 `maj13` | `Cmaj9add13`: no |
| 33800 | `maj13#11sus4` | major13 #11 sus4 | `maj13` `#11` `sus4` | 0 2 5 6 9 11 | 5 6 9 11 | MoreMaj | absent | `Cmaj13#11sus4`: no |
| 33900 | `maj13#11omit3` | major13 #11 omit3 | `maj13` `#11` `omit3` | 0 2 6 7 9 11 | 6 9 11 | MoreMaj | absent | `Cmaj13#11omit3`: no |
| 34000 | `maj13#11omit5` | major13 #11 omit5 | `maj13` `#11` `omit5` | 0 2 4 6 7 9 11 | 4 6 9 11 | MoreMaj | CHORD_PARTS: `maj13#11` | `Cmaj13#11omit5`: no |
| 34100 | `maj13b9sus4` | major13 b9 sus4 | `maj13` `b9` `sus4` | 0 1 5 7 9 11 | 1 5 9 11 | MoreMaj | absent | `Cmaj13b9sus4`: no |
| 34200 | `maj13b9omit3` | major13 b9 omit3 | `maj13` `b9` `omit3` | 0 1 7 9 11 | 1 9 11 | MoreMaj | absent | `Cmaj13b9omit3`: no |
| 34300 | `maj13#5sus4` | major13 #5 sus4 | `maj13` `#5` `sus4` | 0 2 5 8 9 11 | 5 8 9 11 | MoreMaj | absent | `Cmaj13#5sus4`: no |
| 34400 | `maj13#5omit3` | major13 #5 omit3 | `maj13` `#5` `omit3` | 0 2 8 9 11 | 8 9 11 | MoreMaj | absent | `Cmaj13#5omit3`: no |
| 34500 | `maj13b5sus4` | major13 b5 sus4 | `maj13` `b5` `sus4` | 0 2 5 6 9 11 | 5 6 9 11 | MoreMaj | absent | `Cmaj13b5sus4`: no |
| 34600 | `maj13b5omit3` | major13 b5 omit3 | `maj13` `b5` `omit3` | 0 2 6 9 11 | 6 9 11 | MoreMaj | absent | `Cmaj13b5omit3`: no |
| 34700 | `maj13add9` | major13 add9 | `maj13` `add9` | 0 2 4 7 9 11 | 2 4 9 11 | MoreMaj | QUALITIES: maj13 `maj13` | `Cmaj13add9`: no |
| 34800 | `maj13add11` | major13 add11 | `maj13` `add11` | 0 4 5 7 9 11 | 4 5 9 11 | MoreMaj | absent | `Cmaj13add11`: no |
| 34900 | `maj7b9` | major7 b9 | `maj7` `b9` | 0 1 4 7 11 | 1 4 11 | Common | absent | `Cmaj7b9`: no |
| 35000 | `maj7#9` | major7 #9 | `maj7` `#9` | 0 3 4 7 11 | 3 4 11 | MoreMaj | absent | `Cmaj7#9`: no |
| 35100 | `maj13b9` | major13 b9 | `maj13` `b9` | 0 1 4 7 9 11 | 1 4 9 11 | Common | absent | `Cmaj13b9`: no |
| 35200 | `maj13#9` | major13 #9 | `maj13` `#9` | 0 3 4 7 9 11 | 3 4 9 11 | MoreMaj | absent | `Cmaj13#9`: no |
| 35300 | `m7#11` | minor7 #11 | `m` `7` `#11` | 0 3 6 7 10 | 3 6 10 | MoreMin | absent | `Cm7#11`: no |
| 35400 | `m9#11` | minor9 #11 | `m` `9` `#11` | 0 2 3 6 7 10 | 2 3 6 10 | MoreMin | CHORD_PARTS: `m9#11` | `Cm9#11`: yes, same notes |
| 35500 | `m13#11` | minor13 #11 | `m` `13` `#11` | 0 2 3 6 7 9 10 | 3 6 9 10 | MoreMin | absent | `Cm13#11`: no |
| 35600 | `m7b13` | minor7 b13 | `m` `7` `b13` | 0 3 7 8 10 | 3 8 10 | MoreMin | absent | `Cm7b13`: no |
| 35700 | `m7b6` | minor7 b6 | `m` `7` `b6` | 0 3 7 8 10 | 3 8 10 | MoreMin | absent | `Cm7b6`: no |
| 35800 | `m9b13` | minor9 b13 | `m` `9` `b13` | 0 2 3 7 8 10 | 2 3 8 10 | MoreMin | absent | `Cm9b13`: no |
| 35900 | `m9b6` | minor9 b6 | `m` `9` `b6` | 0 2 3 7 8 10 | 2 3 8 10 | MoreMin | absent | `Cm9b6`: no |
| 36000 | `m11b13` | minor11 b13 | `m` `11` `b13` | 0 2 3 5 7 8 10 | 3 5 8 10 | MoreMin | absent | `Cm11b13`: no |
| 36100 | `m11b6` | minor11 b6 | `m` `11` `b6` | 0 2 3 5 7 8 10 | 3 5 8 10 | MoreMin | absent | `Cm11b6`: no |
| 36200 | `m7b9b5` | minor7 b9 b5 | `m` `7` `b9` `b5` | 0 1 3 6 10 | 1 3 6 10 | MoreMin | absent | `Cm7b9b5`: no |
| 36300 | `m7b13b9b5` | minor7 b13 b9 b5 | `m` `7` `b13` `b9` `b5` | 0 1 3 5 6 8 10 | 1 3 6 8 10 | MoreMin | absent | `Cm7b13b9b5`: no |
| 36400 | `m11b9b5` | minor11 b9 b5 | `m` `11` `b9` `b5` | 0 1 3 5 6 10 | 1 3 5 6 10 | MoreMin | absent | `Cm11b9b5`: no |
| 36500 | `m13b9b5` | minor13 b9 b5 | `m` `13` `b9` `b5` | 0 1 3 5 6 9 10 | 1 3 6 9 10 | MoreMin | absent | `Cm13b9b5`: no |
| 36600 | `m_maj7omit5` | minor major7 omit5 | `m` `maj7` `omit5` | 0 3 11 | 3 11 | MoreMin | absent | `Cmmaj7omit5`: no |
| 36700 | `m_maj9omit5` | minor major9 | `m` `maj9` | 0 2 3 11 | 2 3 11 | MoreMin | absent | `Cmmaj9`: reads as `m(maj9)` (0 2 3 7 11) |
| 36800 | `m_maj13omit5` | minor major13 omit5 | `m` `maj13` `omit5` | 0 2 3 5 9 11 | 3 9 11 | MoreMin | absent | `Cmmaj13omit5`: no |
| 36900 | `m_maj11omit5` | minor major11 omit5 | `m` `maj11` `omit5` | 0 2 3 5 11 | 3 5 11 | MoreMin | absent | `Cmmaj11omit5`: no |
| 37000 | `maj7#5b5` | major7 #5 b5 | `maj7` `#5` `b5` | 0 4 6 8 11 | 4 6 8 11 | MoreMaj | CHORD_PARTS: `+maj7#11` | `Cmaj7#5b5`: no |
| 37100 | `maj7#5b5sus4` | major7 #5 b5 sus4 | `maj7` `#5` `b5` `sus4` | 0 5 6 8 11 | 5 6 8 11 | MoreMaj | absent | `Cmaj7#5b5sus4`: no |
| 37200 | `maj7#5b5omit3` | major7 #5 b5 omit3 | `maj7` `#5` `b5` `omit3` | 0 6 8 11 | 6 8 11 | MoreMaj | absent | `Cmaj7#5b5omit3`: no |
| 37300 | `maj7b9#5` | major7 b9 #5 | `maj7` `b9` `#5` | 0 1 4 5 8 11 | 1 4 5 8 11 | MoreMaj | absent | `Cmaj7b9#5`: no |
| 37400 | `maj7b9#5sus4` | major7 b9 #5 sus4 | `maj7` `b9` `#5` `sus4` | 0 1 5 8 11 | 1 5 8 11 | MoreMaj | absent | `Cmaj7b9#5sus4`: no |
| 37500 | `maj7b9#5omit3` | major7 b9 #5 omit3 | `maj7` `b9` `#5` `omit3` | 0 1 8 11 | 1 8 11 | MoreMaj | absent | `Cmaj7b9#5omit3`: no |
| 37600 | `maj7b9b5` | major7 b9 b5 | `maj7` `b9` `b5` | 0 1 4 5 6 11 | 1 4 5 6 11 | MoreMaj | absent | `Cmaj7b9b5`: no |
| 37700 | `maj7b9b5sus4` | major7 b9 b5 sus4 | `maj7` `b9` `b5` `sus4` | 0 1 5 6 11 | 1 5 6 11 | MoreMaj | absent | `Cmaj7b9b5sus4`: no |
| 37800 | `maj7b9b5omit3` | major7 b9 b5 omit3 | `maj7` `b9` `b5` `omit3` | 0 1 6 11 | 1 6 11 | MoreMaj | absent | `Cmaj7b9b5omit3`: no |
| 37900 | `maj7#9b5` | major7 #9 b5 | `maj7` `#9` `b5` | 0 3 4 6 11 | 3 4 6 11 | MoreMaj | absent | `Cmaj7#9b5`: no |
| 38000 | `maj7#9b5sus4` | major7 #9 b5 sus4 | `maj7` `#9` `b5` `sus4` | 0 3 5 6 11 | 3 5 6 11 | MoreMaj | CHORD_PARTS: `°(maj7)(add11)` | `Cmaj7#9b5sus4`: no |
| 38100 | `maj7#9b5omit3` | major7 #9 b5 omit3 | `maj7` `#9` `b5` `omit3` | 0 3 6 11 | 3 6 11 | MoreMaj | CHORD_PARTS: `°(maj7)` | `Cmaj7#9b5omit3`: no |
| 38200 | `maj7#9#5` | major7 #9 #5 | `maj7` `#9` `#5` | 0 3 4 8 11 | 3 4 8 11 | MoreMaj | absent | `Cmaj7#9#5`: no |
| 38300 | `maj7#9#5sus4` | major7 #9 #5 sus4 | `maj7` `#9` `#5` `sus4` | 0 3 5 8 11 | 3 5 8 11 | MoreMaj | absent | `Cmaj7#9#5sus4`: no |
| 38400 | `maj7#9#5omit3` | major7 #9 #5 omit3 | `maj7` `#9` `#5` `omit3` | 0 3 8 11 | 3 8 11 | MoreMaj | absent | `Cmaj7#9#5omit3`: no |
| 38500 | `maj7#9b9` | major7 #9 b9 | `maj7` `#9` `b9` | 0 1 3 4 7 11 | 1 3 4 11 | MoreMaj | absent | `Cmaj7#9b9`: no |
| 38600 | `maj7#9b9sus4` | major7 #9 b9 sus4 | `maj7` `#9` `b9` `sus4` | 0 1 3 4 7 11 | 1 3 4 11 | MoreMaj | absent | `Cmaj7#9b9sus4`: no |
| 38700 | `maj7#9b9omit3` | major7 #9 b9 omit3 | `maj7` `#9` `b9` `omit3` | 0 1 3 7 11 | 1 3 11 | MoreMaj | absent | `Cmaj7#9b9omit3`: no |
| 38800 | `maj7#11#5` | major7 #11 #5 | `maj7` `#11` `#5` | 0 4 6 8 11 | 4 6 8 11 | MoreMaj | CHORD_PARTS: `+maj7#11` | `Cmaj7#11#5`: yes, same notes |
| 38900 | `maj7#11#5sus4` | major7 #11 #5 sus4 | `maj7` `#11` `#5` `sus4` | 0 5 6 8 11 | 5 6 8 11 | MoreMaj | absent | `Cmaj7#11#5sus4`: no |
| 39000 | `maj7#11#5omit3` | major7 #11 #5 omit3 | `maj7` `#11` `#5` `omit3` | 0 6 8 11 | 6 8 11 | MoreMaj | absent | `Cmaj7#11#5omit3`: no |
| 39100 | `maj7#11b9` | major7 #11 b9 | `maj7` `#11` `b9` | 0 1 4 6 7 11 | 1 4 6 11 | MoreMaj | absent | `Cmaj7#11b9`: no |
| 39200 | `maj7#11b9sus4` | major7 #11 b9 sus4 | `maj7` `#11` `b9` `sus4` | 0 1 5 6 7 11 | 1 5 6 11 | MoreMaj | absent | `Cmaj7#11b9sus4`: no |
| 39300 | `maj7#11b9omit3` | major7 #11 b9 omit3 | `maj7` `#11` `b9` `omit3` | 0 1 6 7 11 | 1 6 11 | MoreMaj | absent | `Cmaj7#11b9omit3`: no |
| 39400 | `maj7#11#9` | major7 #11 #9 | `maj7` `#11` `#9` | 0 3 4 6 7 11 | 3 4 6 11 | MoreMaj | absent | `Cmaj7#11#9`: no |
| 39500 | `maj7#11#9sus4` | major7 #11 #9 sus4 | `maj7` `#11` `#9` `sus4` | 0 3 5 6 7 11 | 3 5 6 11 | MoreMaj | absent | `Cmaj7#11#9sus4`: no |
| 39600 | `maj7#11#9omit3` | major7 #11 #9 omit3 | `maj7` `#11` `#9` `omit3` | 0 3 6 7 11 | 3 6 11 | MoreMaj | absent | `Cmaj7#11#9omit3`: no |
| 39700 | `maj7b13b5` | major7 b13 b5 | `maj7` `b13` `b5` | 0 4 6 8 11 | 4 6 8 11 | MoreMaj | CHORD_PARTS: `+maj7#11` | `Cmaj7b13b5`: no |
| 39800 | `maj7b13b5sus4` | major7 b13 b5 sus4 | `maj7` `b13` `b5` `sus4` | 0 5 6 8 11 | 5 6 8 11 | MoreMaj | absent | `Cmaj7b13b5sus4`: no |
| 39900 | `maj7b13b5omit3` | major7 b13 b5 omit3 | `maj7` `b13` `b5` `omit3` | 0 6 8 11 | 6 8 11 | MoreMaj | absent | `Cmaj7b13b5omit3`: no |
| 40000 | `maj7b13b9` | major7 b13 b9 | `maj7` `b13` `b9` | 0 1 4 7 8 11 | 1 4 8 11 | MoreMaj | absent | `Cmaj7b13b9`: no |
| 40100 | `maj7b13b9sus4` | major7 b13 b9 sus4 | `maj7` `b13` `b9` `sus4` | 0 1 5 7 8 11 | 1 5 8 11 | MoreMaj | absent | `Cmaj7b13b9sus4`: no |
| 40200 | `maj7b13b9omit3` | major7 b13 b9 omit3 | `maj7` `b13` `b9` `omit3` | 0 1 7 8 11 | 1 8 11 | MoreMaj | absent | `Cmaj7b13b9omit3`: no |
| 40300 | `maj7b13#9` | major7 b13 #9 | `maj7` `b13` `#9` | 0 3 4 7 8 11 | 3 4 8 11 | MoreMaj | absent | `Cmaj7b13#9`: no |
| 40400 | `maj7b13#9sus4` | major7 b13 #9 sus4 | `maj7` `b13` `#9` `sus4` | 0 3 5 7 8 11 | 3 5 8 11 | MoreMaj | absent | `Cmaj7b13#9sus4`: no |
| 40500 | `maj7b13#9omit3` | major7 b13 #9 omit3 | `maj7` `b13` `#9` `omit3` | 0 3 7 8 11 | 3 8 11 | MoreMaj | absent | `Cmaj7b13#9omit3`: no |
| 40600 | `maj7b13#11` | major7 b13 #11 | `maj7` `b13` `#11` | 0 4 6 7 8 11 | 4 6 8 11 | MoreMaj | absent | `Cmaj7b13#11`: no |
| 40700 | `maj7b13#11sus4` | major7 b13 #11 sus4 | `maj7` `b13` `#11` `sus4` | 0 5 6 7 8 11 | 5 6 8 11 | MoreMaj | absent | `Cmaj7b13#11sus4`: no |
| 40800 | `maj7b13#11omit3` | major7 b13 #11 omit3 | `maj7` `b13` `#11` `omit3` | 0 6 8 11 | 6 8 11 | MoreMaj | absent | `Cmaj7b13#11omit3`: no |
| 40900 | `maj9#5b5` | major9 #5 b5 | `maj9` `#5` `b5` | 0 2 4 6 8 11 | 2 4 6 8 11 | MoreMaj | CHORD_PARTS: `+maj9#11` | `Cmaj9#5b5`: no |
| 41000 | `maj9#5b5sus4` | major9 #5 b5 sus4 | `maj9` `#5` `b5` `sus4` | 0 2 5 6 8 11 | 2 5 6 8 11 | MoreMaj | absent | `Cmaj9#5b5sus4`: no |
| 41100 | `maj9#5b5omit3` | major9 #5 b5 omit3 | `maj9` `#5` `b5` `omit3` | 0 2 6 8 11 | 2 6 8 11 | MoreMaj | absent | `Cmaj9#5b5omit3`: no |
| 41200 | `maj9#11#5` | major9 #11 #5 | `maj9` `#11` `#5` | 0 2 4 6 8 11 | 2 4 6 8 11 | MoreMaj | CHORD_PARTS: `+maj9#11` | `Cmaj9#11#5`: yes, same notes |
| 41300 | `maj9#11#5sus4` | major9 #11 #5 sus4 | `maj9` `#11` `#5` `sus4` | 0 2 5 6 8 11 | 2 5 6 8 11 | MoreMaj | absent | `Cmaj9#11#5sus4`: no |
| 41400 | `maj9#11#5omit3` | major9 #11 #5 omit3 | `maj9` `#11` `#5` `omit3` | 0 2 6 8 11 | 2 6 8 11 | MoreMaj | absent | `Cmaj9#11#5omit3`: no |
| 41500 | `maj9b13b5` | major9 b13 b5 | `maj9` `b13` `b5` | 0 2 4 6 8 11 | 2 4 6 8 11 | MoreMaj | CHORD_PARTS: `+maj9#11` | `Cmaj9b13b5`: no |
| 41600 | `maj9b13b5sus4` | major9 b13 b5 sus4 | `maj9` `b13` `b5` `sus4` | 0 2 5 6 8 11 | 2 5 6 8 11 | MoreMaj | absent | `Cmaj9b13b5sus4`: no |
| 41700 | `maj9b13b5omit3` | major9 b13 b5 omit3 | `maj9` `b13` `b5` `omit3` | 0 2 6 8 11 | 2 6 8 11 | MoreMaj | absent | `Cmaj9b13b5omit3`: no |
| 41800 | `maj9b13#11` | major9 b13 #11 | `maj9` `b13` `#11` | 0 2 4 6 7 8 11 | 2 4 6 8 11 | MoreMaj | absent | `Cmaj9b13#11`: no |
| 41900 | `maj9b13#11sus4` | major9 b13 #11 sus4 | `maj9` `b13` `#11` `sus4` | 0 2 5 6 7 8 11 | 2 5 6 8 11 | MoreMaj | absent | `Cmaj9b13#11sus4`: no |
| 42000 | `maj9b13#11omit3` | major9 b13 #11 omit3 | `maj9` `b13` `#11` `omit3` | 0 2 6 8 11 | 2 6 8 11 | MoreMaj | absent | `Cmaj9b13#11omit3`: no |
| 42100 | `maj13#5b5` | major13 #5 b5 | `maj13` `#5` `b5` | 0 2 4 6 8 9 11 | 4 6 8 9 | MoreMaj | absent | `Cmaj13#5b5`: no |
| 42200 | `maj13#5b5sus4` | major13 #5 b5 sus4 | `maj13` `#5` `b5` `sus4` | 0 2 5 6 8 9 11 | 5 6 8 9 | MoreMaj | absent | `Cmaj13#5b5sus4`: no |
| 42300 | `maj13#5b5omit3` | major13 #5 b5 omit3 | `maj13` `#5` `b5` `omit3` | 0 2 6 8 9 11 | 6 8 9 11 | MoreMaj | absent | `Cmaj13#5b5omit3`: no |
| 42400 | `maj13b9b5` | major13 b9 b5 | `maj13` `b9` `b5` | 0 1 4 6 9 11 | 1 4 6 9 | MoreMaj | absent | `Cmaj13b9b5`: no |
| 42500 | `maj13b9b5sus4` | major13 b9 b5 sus4 | `maj13` `b9` `b5` `sus4` | 0 1 5 6 9 11 | 1 5 6 9 | MoreMaj | absent | `Cmaj13b9b5sus4`: no |
| 42600 | `maj13b9b5omit3` | major13 b9 b5 omit3 | `maj13` `b9` `b5` `omit3` | 0 1 6 9 11 | 1 6 9 11 | MoreMaj | absent | `Cmaj13b9b5omit3`: no |
| 42700 | `maj13b9#5` | major13 b9 #5 | `maj13` `b9` `#5` | 0 1 4 8 9 11 | 1 4 8 9 | MoreMaj | absent | `Cmaj13b9#5`: no |
| 42800 | `maj13b9#5sus4` | major13 b9 #5 sus4 | `maj13` `b9` `#5` `sus4` | 0 1 5 8 9 11 | 1 5 8 9 | MoreMaj | absent | `Cmaj13b9#5sus4`: no |
| 42900 | `maj13b9#5omit3` | major13 b9 #5 omit3 | `maj13` `b9` `#5` `omit3` | 0 1 8 9 11 | 1 8 9 11 | MoreMaj | absent | `Cmaj13b9#5omit3`: no |
| 43000 | `maj13#9b5` | major13 #9 b5 | `maj13` `#9` `b5` | 0 3 4 6 9 11 | 3 4 6 9 | MoreMaj | absent | `Cmaj13#9b5`: no |
| 43100 | `maj13#9b5sus4` | major13 #9 b5 sus4 | `maj13` `#9` `b5` `sus4` | 0 3 5 6 9 11 | 3 5 6 9 | MoreMaj | absent | `Cmaj13#9b5sus4`: no |
| 43200 | `maj13#9b5omit3` | major13 #9 b5 omit3 | `maj13` `#9` `b5` `omit3` | 0 3 6 9 11 | 3 6 9 11 | MoreMaj | absent | `Cmaj13#9b5omit3`: no |
| 43300 | `maj13#9#5` | major13 #9 #5 | `maj13` `#9` `#5` | 0 3 4 8 9 11 | 3 4 8 9 | MoreMaj | absent | `Cmaj13#9#5`: no |
| 43400 | `maj13#9#5sus4` | major13 #9 #5 sus4 | `maj13` `#9` `#5` `sus4` | 0 3 5 8 9 11 | 3 5 8 9 | MoreMaj | absent | `Cmaj13#9#5sus4`: no |
| 43500 | `maj13#9#5omit3` | major13 #9 #5 omit3 | `maj13` `#9` `#5` `omit3` | 0 3 8 9 11 | 3 8 9 11 | MoreMaj | absent | `Cmaj13#9#5omit3`: no |
| 43600 | `maj13#9b9` | major13 #9 b9 | `maj13` `#9` `b9` | 0 1 3 4 7 9 11 | 1 3 4 9 | MoreMaj | absent | `Cmaj13#9b9`: no |
| 43700 | `maj13#9b9sus4` | major13 #9 b9 sus4 | `maj13` `#9` `b9` `sus4` | 0 1 3 5 7 9 11 | 1 3 5 9 | MoreMaj | absent | `Cmaj13#9b9sus4`: no |
| 43800 | `maj13#9b9omit3` | major13 #9 b9 omit3 | `maj13` `#9` `b9` `omit3` | 0 1 3 7 9 11 | 1 3 9 11 | MoreMaj | absent | `Cmaj13#9b9omit3`: no |
| 43900 | `maj13#11#5` | major13 #11 #5 | `maj13` `#11` `#5` | 0 2 4 6 8 9 11 | 4 6 8 9 | MoreMaj | absent | `Cmaj13#11#5`: no |
| 44000 | `maj13#11#5sus4` | major13 #11 #5 sus4 | `maj13` `#11` `#5` `sus4` | 0 2 5 6 8 9 11 | 5 6 8 9 | MoreMaj | absent | `Cmaj13#11#5sus4`: no |
| 44100 | `maj13#11#5omit3` | major13 #11 #5 omit3 | `maj13` `#11` `#5` `omit3` | 0 2 6 8 9 11 | 6 8 9 11 | MoreMaj | absent | `Cmaj13#11#5omit3`: no |
| 44200 | `maj13#11b9` | major13 #11 b9 | `maj13` `#11` `b9` | 0 1 4 6 7 9 11 | 1 4 6 9 | MoreMaj | absent | `Cmaj13#11b9`: no |
| 44300 | `maj13#11b9sus4` | major13 #11 b9 sus4 | `maj13` `#11` `b9` `sus4` | 0 1 4 6 7 9 11 | 1 4 6 9 | MoreMaj | absent | `Cmaj13#11b9sus4`: no |
| 44400 | `maj13#11b9omit3` | major13 #11 b9 omit3 | `maj13` `#11` `b9` `omit3` | 0 1 6 7 9 11 | 1 6 9 11 | MoreMaj | absent | `Cmaj13#11b9omit3`: no |
| 44500 | `maj13#11#9` | major13 #11 #9 | `maj13` `#11` `#9` | 0 3 4 6 7 9 11 | 3 4 6 9 | MoreMaj | absent | `Cmaj13#11#9`: no |
| 44600 | `maj13#11#9sus4` | major13 #11 #9 sus4 | `maj13` `#11` `#9` `sus4` | 0 3 4 6 7 9 11 | 3 4 6 9 | MoreMaj | absent | `Cmaj13#11#9sus4`: no |
| 44700 | `maj13#11#9omit3` | major13 #11 #9 omit3 | `maj13` `#11` `#9` `omit3` | 0 3 6 7 9 11 | 3 6 9 11 | MoreMaj | absent | `Cmaj13#11#9omit3`: no |
| 44800 | `maj7#11b9#5` | major7 #11 b9 #5 | `maj7` `#11` `b9` `#5` | 0 1 4 6 8 11 | 1 4 6 8 11 | MoreMaj | absent | `Cmaj7#11b9#5`: no |
| 44900 | `maj7#11b9#5sus4` | major7 #11 b9 #5 sus4 | `maj7` `#11` `b9` `#5` `sus4` | 0 1 5 6 8 11 | 1 5 6 8 11 | MoreMaj | absent | `Cmaj7#11b9#5sus4`: no |
| 45000 | `maj7#11b9#5omit3` | major7 #11 b9 #5 omit3 | `maj7` `#11` `b9` `#5` `omit3` | 0 1 6 8 11 | 1 6 8 11 | MoreMaj | absent | `Cmaj7#11b9#5omit3`: no |
| 45100 | `maj7b13#11b9` | major7 b13 #11 b9 | `maj7` `b13` `#11` `b9` | 0 1 4 6 7 8 11 | 1 4 6 8 11 | MoreMaj | absent | `Cmaj7b13#11b9`: no |
| 45200 | `maj7b13#11b9sus4` | major7 b13 #11 b9 sus4 | `maj7` `b13` `#11` `b9` `sus4` | 0 1 5 6 7 8 11 | 1 5 6 8 11 | MoreMaj | absent | `Cmaj7b13#11b9sus4`: no |
| 45300 | `maj7b13#11b9omit3` | major7 b13 #11 b9 omit3 | `maj7` `b13` `#11` `b9` `omit3` | 0 1 6 7 8 11 | 1 6 8 11 | MoreMaj | absent | `Cmaj7b13#11b9omit3`: no |
| 45400 | `maj7b13b9b5` | major7 b13 b9 b5 | `maj7` `b13` `b9` `b5` | 0 1 4 6 8 11 | 1 4 6 8 11 | MoreMaj | absent | `Cmaj7b13b9b5`: no |
| 45500 | `maj7b13b9b5sus4` | major7 b13 b9 b5 sus4 | `maj7` `b13` `b9` `b5` `sus4` | 0 1 5 6 8 11 | 1 5 6 8 11 | MoreMaj | absent | `Cmaj7b13b9b5sus4`: no |
| 45600 | `maj7b13b9b5omit3` | major7 b13 b9 b5 omit3 | `maj7` `b13` `b9` `b5` `omit3` | 0 1 6 8 11 | 1 6 8 11 | MoreMaj | absent | `Cmaj7b13b9b5omit3`: no |
| 45700 | `maj7b9#5b5sus4` | major7 b9 #5 b5 sus4 | `maj7` `b9` `#5` `b5` `sus4` | 0 1 5 6 8 11 | 1 5 6 8 11 | MoreMaj | absent | `Cmaj7b9#5b5sus4`: no |
| 45800 | `maj7b9#5b5omit3` | major7 b9 #5 b5 omit3 | `maj7` `b9` `#5` `b5` `omit3` | 0 1 6 8 11 | 1 6 8 11 | MoreMaj | absent | `Cmaj7b9#5b5omit3`: no |
| 45900 | `maj13#11b9#5` | major13 #11 b9 #5 | `maj13` `#11` `b9` `#5` | 0 1 4 6 8 9 11 | 1 6 8 9 | MoreMaj | absent | `Cmaj13#11b9#5`: no |
| 46000 | `maj13#11b9#5sus4` | major13 #11 b9 #5 sus4 | `maj13` `#11` `b9` `#5` `sus4` | 0 1 5 6 8 9 11 | 1 5 6 9 | MoreMaj | absent | `Cmaj13#11b9#5sus4`: no |
| 46100 | `maj13#11b9#5omit3` | major13 #11 b9 #5 omit3 | `maj13` `#11` `b9` `#5` `omit3` | 0 1 6 8 9 11 | 1 6 9 | MoreMaj | absent | `Cmaj13#11b9#5omit3`: no |
| 46200 | `maj13b9#5b5` | major13 b9 #5 b5 | `maj13` `b9` `#5` `b5` | 0 1 4 6 8 9 11 | 1 6 8 9 | MoreMaj | absent | `Cmaj13b9#5b5`: no |
| 46300 | `maj13b9#5b5sus4` | major13 b9 #5 b5 sus4 | `maj13` `b9` `#5` `b5` `sus4` | 0 1 5 6 8 9 11 | 1 5 6 9 | MoreMaj | absent | `Cmaj13b9#5b5sus4`: no |
| 46400 | `maj13b9#5b5omit3` | major13 b9 #5 b5 omit3 | `maj13` `b9` `#5` `b5` `omit3` | 0 1 6 8 9 11 | 1 6 9 | MoreMaj | absent | `Cmaj13b9#5b5omit3`: no |
| 46500 | `7#5sus4` | 7 #5 sus4 | `7` `#5` `sus4` | 0 5 8 10 | 5 8 10 | Dom7 | absent | `C7#5sus4`: no |
| 46600 | `7b5sus4` | 7 b5 sus4 | `7` `b5` `sus4` | 0 5 6 10 | 5 6 10 | Dom7 | absent | `C7b5sus4`: no |
| 46700 | `7b13sus4` | 7 b13 sus4 | `7` `b13` `sus4` | 0 5 7 8 10 | 5 8 10 | Dom7 | absent | `C7b13sus4`: no |
| 46800 | `7b13omit3` | 7 b13 omit3 | `7` `b13` `omit3` | 0 7 8 10 | 8 10 | Dom7 | absent | `C7b13omit3`: no |
| 46900 | `7b13omit5` | 7 b13 omit5 | `7` `b13` `omit5` | 0 4 8 10 | 4 8 10 | Dom7 | QUALITIES: s5 `7#5` | `C7b13omit5`: no |
| 47000 | `7b9sus4` | 7 b9 sus4 | `7` `b9` `sus4` | 0 1 5 7 10 | 1 5 10 | Dom7 | CHORD_PARTS: `7sus4♭9` | `C7b9sus4`: yes, same notes |
| 47100 | `7#9sus4` | 7 #9 sus4 | `7` `#9` `sus4` | 0 3 5 7 10 | 3 5 10 | Dom7 | CHORD_PARTS: `m7(add11)` | `C7#9sus4`: no |
| 47200 | `9#5sus4` | 9 #5 sus4 | `9` `#5` `sus4` | 0 2 5 8 10 | 2 5 8 | Dom9 | absent | `C9#5sus4`: no |
| 47300 | `9#11sus4` | 9 #11 sus4 | `9` `#11` `sus4` | 0 2 5 6 7 10 | 2 5 6 | Dom9 | absent | `C9#11sus4`: no |
| 47400 | `9b5sus4` | 9 b5 sus4 | `9` `b5` `sus4` | 0 2 5 6 10 | 2 5 6 | Dom9 | absent | `C9b5sus4`: no |
| 47500 | `9b13sus4` | 9 b13 sus4 | `9` `b13` `sus4` | 0 2 5 7 8 10 | 2 5 8 | Dom9 | absent | `C9b13sus4`: no |
| 47600 | `9b13omit3` | 9 b13 omit3 | `9` `b13` `omit3` | 0 2 7 8 10 | 2 8 | Dom9 | absent | `C9b13omit3`: no |
| 47700 | `9b13omit5` | 9 b13 omit5 | `9` `b13` `omit5` | 0 2 4 8 10 | 2 4 8 | Dom9 | CHORD_PARTS: `9#5` | `C9b13omit5`: no |
| 47800 | `13#11sus4` | 13 #11 sus4 | `13` `#11` `sus4` | 0 2 5 6 7 9 10 | 5 6 9 10 | Dom13 | absent | `C13#11sus4`: no |
| 47900 | `13#5sus4` | 13 #5 sus4 | `13` `#5` `sus4` | 0 2 5 8 9 10 | 5 8 9 10 | Dom13 | absent | `C13#5sus4`: no |
| 48000 | `13b5sus4` | 13 b5 sus4 | `13` `b5` `sus4` | 0 2 5 6 9 10 | 5 6 9 10 | Dom13 | absent | `C13b5sus4`: no |
| 48100 | `13b9sus4` | 13 b9 sus4 | `13` `b9` `sus4` | 0 1 5 7 9 10 | 1 5 9 10 | Dom13 | CHORD_PARTS: `13sus4♭9` | `C13b9sus4`: yes, same notes |
| 48200 | `13#9sus4` | 13 #9 sus4 | `13` `#9` `sus4` | 0 3 5 7 9 10 | 3 5 9 10 | Dom13 | CHORD_PARTS: `m7(add11,add13)` | `C13#9sus4`: no |
| 48300 | `7b13b9sus4` | 7 b13 b9 sus4 | `7` `b13` `b9` `sus4` | 0 1 5 7 8 10 | 1 5 8 10 | Dom7 | absent | `C7b13b9sus4`: no |
| 48400 | `7b13b9omit3` | 7 b13 b9 omit3 | `7` `b13` `b9` `omit3` | 0 1 7 8 10 | 1 8 10 | Dom7 | absent | `C7b13b9omit3`: no |
| 48500 | `7b13b9omit5` | 7 b13 b9 omit5 | `7` `b13` `b9` `omit5` | 0 1 4 8 10 | 1 4 8 10 | Dom7 | QUALITIES: b9s5 `7(#5,♭9)` | `C7b13b9omit5`: no |
| 48600 | `7#9#5sus4` | 7 #9 #5 sus4 | `7` `#9` `#5` `sus4` | 0 3 5 8 10 | 3 5 8 10 | Dom7 | absent | `C7#9#5sus4`: no |
| 48700 | `7#9#5omit3` | 7 #9 #5 omit3 | `7` `#9` `#5` `omit3` | 0 3 8 10 | 3 8 10 | Dom7 | absent | `C7#9#5omit3`: no |
| 48800 | `7#9b5sus4` | 7 #9 b5 sus4 | `7` `#9` `b5` `sus4` | 0 3 5 6 10 | 3 5 6 10 | Dom7 | CHORD_PARTS: `m7♭5(add11)` | `C7#9b5sus4`: no |
| 48900 | `7#9b5omit3` | 7 #9 b5 omit3 | `7` `#9` `b5` `omit3` | 0 3 6 10 | 3 6 10 | Dom7 | QUALITIES: hd `m7♭5` | `C7#9b5omit3`: no |
| 49000 | `7b9#5sus4` | 7 b9 #5 sus4 | `7` `b9` `#5` `sus4` | 0 1 5 8 10 | 1 5 8 10 | Dom7 | absent | `C7b9#5sus4`: no |
| 49100 | `7b9#5omit3` | 7 b9 #5 omit3 | `7` `b9` `#5` `omit3` | 0 1 8 10 | 1 8 10 | Dom7 | absent | `C7b9#5omit3`: no |
| 49200 | `7b9b5sus4` | 7 b9 b5 sus4 | `7` `b9` `b5` `sus4` | 0 1 5 6 10 | 1 5 6 10 | Dom7 | absent | `C7b9b5sus4`: no |
| 49300 | `7b9b5omit3` | 7 b9 b5 omit3 | `7` `b9` `b5` `omit3` | 0 1 6 10 | 1 6 10 | Dom7 | absent | `C7b9b5omit3`: no |
| 49400 | `7b13#11sus4` | 7 b13 #11 sus4 | `7` `b13` `#11` `sus4` | 0 5 6 7 8 10 | 5 6 8 10 | Dom7 | absent | `C7b13#11sus4`: no |
| 49500 | `7b13#11omit3` | 7 b13 #11 omit3 | `7` `b13` `#11` `omit3` | 0 6 7 8 10 | 6 8 10 | Dom7 | absent | `C7b13#11omit3`: no |
| 49600 | `7b13#11omit5` | 7 b13 #11 omit5 | `7` `b13` `#11` `omit5` | 0 4 6 8 10 | 4 6 8 10 | Dom7 | CHORD_PARTS: `7(♭5,♭13)` | `C7b13#11omit5`: no |
| 49700 | `7#11#5sus4` | 7 #11 #5 sus4 | `7` `#11` `#5` `sus4` | 0 5 6 8 10 | 5 6 8 10 | Dom7 | absent | `C7#11#5sus4`: no |
| 49800 | `7#11#5omit3` | 7 #11 #5 omit3 | `7` `#11` `#5` `omit3` | 0 6 8 10 | 6 8 10 | Dom7 | absent | `C7#11#5omit3`: no |
| 49900 | `7#11b9sus4` | 7 b9 #11 sus4 | `7` `b9` `#11` `sus4` | 0 1 5 6 7 10 | 1 5 6 10 | Dom7 | absent | `C7b9#11sus4`: no |
| 50000 | `7#11b9omit3` | 7 b9 #11 omit3 | `7` `b9` `#11` `omit3` | 0 1 6 7 10 | 1 6 10 | Dom7 | absent | `C7b9#11omit3`: no |
| 50100 | `7#11b9omit5` | 7 b9 #11 omit5 | `7` `b9` `#11` `omit5` | 0 1 4 6 10 | 1 4 6 10 | Dom7 | CHORD_PARTS: `7(♭5,♭9)` | `C7b9#11omit5`: no |
| 50200 | `7#11#9sus4` | 7 #9 #11 sus4 | `7` `#9` `#11` `sus4` | 0 3 5 6 7 10 | 3 5 6 10 | Dom7 | absent | `C7#9#11sus4`: no |
| 50300 | `7#11#9omit3` | 7 #9 #11 omit3 | `7` `#9` `#11` `omit3` | 0 3 6 7 10 | 3 6 10 | Dom7 | absent | `C7#9#11omit3`: no |
| 50400 | `7#11#9omit5` | 7 #9 #11 omit5 | `7` `#9` `#11` `omit5` | 0 3 4 6 10 | 3 4 6 10 | Dom7 | CHORD_PARTS: `7(♭5,#9)` | `C7#9#11omit5`: no |
| 50500 | `7b13#9sus4` | 7 #9 b13 sus4 | `7` `#9` `b13` `sus4` | 0 3 5 7 8 10 | 3 5 8 10 | Dom7 | absent | `C7#9b13sus4`: no |
| 50600 | `7b13#9omit3` | 7 #9 b13 omit3 | `7` `#9` `b13` `omit3` | 0 3 7 8 10 | 3 8 10 | Dom7 | absent | `C7#9b13omit3`: no |
| 50700 | `7b13b5sus4` | 7 b13 b5 sus4 | `7` `b13` `b5` `sus4` | 0 5 6 8 10 | 5 6 8 10 | Dom7 | absent | `C7b13b5sus4`: no |
| 50800 | `7b13b5omit3` | 7 b13 b5 omit3 | `7` `b13` `b5` `omit3` | 0 6 8 10 | 6 8 10 | Dom7 | absent | `C7b13b5omit3`: no |
| 50900 | `7#5b5sus4` | 7 #5 b5 sus4 | `7` `#5` `b5` `sus4` | 0 5 6 8 10 | 5 6 8 10 | Dom7 | absent | `C7#5b5sus4`: no |
| 51000 | `7#5b5omit3` | 7 #5 b5 omit3 | `7` `#5` `b5` `omit3` | 0 6 8 10 | 6 8 10 | Dom7 | absent | `C7#5b5omit3`: no |
| 51100 | `7#9b9sus4` | 7 #9 b9 sus4 | `7` `#9` `b9` `sus4` | 0 1 3 5 7 10 | 1 3 5 10 | Dom7 | absent | `C7#9b9sus4`: no |
| 51200 | `7#9b9omit3` | 7 #9 b9 omit3 | `7` `#9` `b9` `omit3` | 0 1 3 7 10 | 1 3 10 | Dom7 | CHORD_PARTS: `m7♭9` | `C7#9b9omit3`: no |
| 51300 | `7#9b9omit5` | 7 #9 b9 omit5 | `7` `#9` `b9` `omit5` | 0 1 3 4 10 | 1 3 4 10 | Dom7 | absent | `C7#9b9omit5`: no |
| 51400 | `9b13#11sus4` | 9 b13 #11 sus4 | `9` `b13` `#11` `sus4` | 0 2 5 6 7 8 10 | 2 5 6 8 10 | Dom9 | absent | `C9b13#11sus4`: no |
| 51500 | `9b13#11omit3` | 9 b13 #11 omit3 | `9` `b13` `#11` `omit3` | 0 2 6 7 8 10 | 2 6 8 10 | Dom9 | absent | `C9b13#11omit3`: no |
| 51600 | `9b13#11omit5` | 9 b13 #11 omit5 | `9` `b13` `#11` `omit5` | 0 2 4 6 8 10 | 2 4 6 8 | Dom9 | CHORD_PARTS: `9(♭5,♭13)` | `C9b13#11omit5`: no |
| 51700 | `9#11#5sus4` | 9 #11 #5 sus4 | `9` `#11` `#5` `sus4` | 0 2 5 6 8 10 | 2 5 6 8 10 | Dom9 | absent | `C9#11#5sus4`: no |
| 51800 | `9#11#5omit3` | 9 #11 #5 omit3 | `9` `#11` `#5` `omit3` | 0 2 6 8 10 | 2 6 8 10 | Dom9 | absent | `C9#11#5omit3`: no |
| 51900 | `9b13b5sus4` | 9 b13 b5 sus4 | `9` `b13` `b5` `sus4` | 0 2 5 6 8 10 | 2 5 6 8 10 | Dom9 | absent | `C9b13b5sus4`: no |
| 52000 | `9b13b5omit3` | 9 b13 b5 omit3 | `9` `b13` `b5` `omit3` | 0 2 6 8 10 | 2 6 8 10 | Dom9 | absent | `C9b13b5omit3`: no |
| 52100 | `9#5b5sus4` | 9 #5 b5 sus4 | `9` `#5` `b5` `sus4` | 0 2 5 6 8 10 | 2 5 6 8 10 | Dom9 | absent | `C9#5b5sus4`: no |
| 52200 | `9#5b5omit3` | 9 #5 b5 omit3 | `9` `#5` `b5` `omit3` | 0 2 6 8 10 | 2 6 8 10 | Dom9 | absent | `C9#5b5omit3`: no |
| 52300 | `11#9b9omit3` | 11 #9 b9 omit3 | `11` `#9` `b9` `omit3` | 0 1 3 5 7 10 | 1 3 5 10 | Dom11 | absent | `C11#9b9omit3`: no |
| 52400 | `11#9b9omit5` | 11 #9 b9 omit5 | `11` `#9` `b9` `omit5` | 0 1 3 4 5 10 | 1 3 5 10 | Dom11 | absent | `C11#9b9omit5`: no |
| 52500 | `11b13#9omit3` | 11 b13 #9 omit3 | `11` `b13` `#9` `omit3` | 0 3 5 7 8 10 | 3 5 8 10 | Dom11 | absent | `C11b13#9omit3`: no |
| 52600 | `11b13#9omit5` | 11 b13 #9 omit5 | `11` `b13` `#9` `omit5` | 0 3 4 5 8 10 | 3 4 5 8 10 | Dom11 | absent | `C11b13#9omit5`: no |
| 52700 | `11b13b9omit3` | 11 b13 b9 omit3 | `11` `b13` `b9` `omit3` | 0 1 5 7 8 10 | 1 5 8 10 | Dom11 | absent | `C11b13b9omit3`: no |
| 52800 | `11b13b9omit5` | 11 b13 b9 omit5 | `11` `b13` `b9` `omit5` | 0 1 4 5 8 10 | 1 4 5 8 10 | Dom11 | absent | `C11b13b9omit5`: no |
| 52900 | `13#9#5sus4` | 13 #9 #5 sus4 | `13` `#9` `#5` `sus4` | 0 3 5 8 9 10 | 3 5 8 9 10 | Dom13 | absent | `C13#9#5sus4`: no |
| 53000 | `13#9#5omit3` | 13 #9 #5 omit3 | `13` `#9` `#5` `omit3` | 0 3 5 8 9 10 | 3 5 8 9 10 | Dom13 | absent | `C13#9#5omit3`: no |
| 53100 | `13#9b5sus4` | 13 #9 b5 sus4 | `13` `#9` `b5` `sus4` | 0 3 5 6 9 10 | 3 5 6 9 10 | Dom13 | absent | `C13#9b5sus4`: no |
| 53200 | `13#9b5omit3` | 13 #9 b5 omit3 | `13` `#9` `b5` `omit3` | 0 3 5 6 9 10 | 3 6 9 10 | Dom13 | absent | `C13#9b5omit3`: no |
| 53300 | `13b9#5sus4` | 13 b9 #5 sus4 | `13` `b9` `#5` `sus4` | 0 1 5 8 9 10 | 1 5 8 9 | Dom13 | absent | `C13b9#5sus4`: no |
| 53400 | `13b9#5omit3` | 13 b9 #5 omit3 | `13` `b9` `#5` `omit3` | 0 1 5 8 9 10 | 1 8 9 10 | Dom13 | absent | `C13b9#5omit3`: no |
| 53500 | `13b9b5sus4` | 13 b9 b5 sus4 | `13` `b9` `b5` `sus4` | 0 1 5 6 9 10 | 1 5 6 9 10 | Dom13 | absent | `C13b9b5sus4`: no |
| 53600 | `13b9b5omit3` | 13 b9 b5 omit3 | `13` `b9` `b5` `omit3` | 0 1 5 6 9 10 | 1 6 9 10 | Dom13 | absent | `C13b9b5omit3`: no |
| 53700 | `13#11#5sus4` | 13 #11 #5 sus4 | `13` `#11` `#5` `sus4` | 0 5 6 8 9 10 | 5 6 8 9 | Dom13 | absent | `C13#11#5sus4`: no |
| 53800 | `13#11#5omit3` | 13 #11 #5 omit3 | `13` `#11` `#5` `omit3` | 0 6 8 9 10 | 6 8 9 10 | Dom13 | absent | `C13#11#5omit3`: no |
| 53900 | `13#11b9sus4` | 13 #11 b9 sus4 | `13` `#11` `b9` `sus4` | 0 1 5 6 7 9 10 | 1 5 6 9 10 | Dom13 | absent | `C13#11b9sus4`: no |
| 54000 | `13#11b9omit3` | 13 #11 b9 omit3 | `13` `#11` `b9` `omit3` | 0 1 6 7 9 10 | 1 6 9 10 | Dom13 | absent | `C13#11b9omit3`: no |
| 54100 | `13#11b9omit5` | 13 #11 b9 omit5 | `13` `#11` `b9` `omit5` | 0 1 4 6 9 10 | 1 4 6 9 | Dom13 | CHORD_PARTS: `13(♭5,♭9)` | `C13#11b9omit5`: no |
| 54200 | `13#11#9sus4` | 13 #11 #9 sus4 | `13` `#11` `#9` `sus4` | 0 3 5 6 7 9 10 | 3 5 6 9 10 | Dom13 | absent | `C13#11#9sus4`: no |
| 54300 | `13#11#9omit3` | 13 #11 #9 omit3 | `13` `#11` `#9` `omit3` | 0 3 6 7 9 10 | 3 6 9 10 | Dom13 | absent | `C13#11#9omit3`: no |
| 54400 | `13#11#9omit5` | 13 #11 #9 omit5 | `13` `#11` `#9` `omit5` | 0 3 4 6 9 10 | 3 4 6 9 | Dom13 | CHORD_PARTS: `13(♭5,#9)` | `C13#11#9omit5`: no |
| 54500 | `13#5b5sus4` | 13 #5 b5 sus4 | `13` `#5` `b5` `sus4` | 0 2 5 6 8 9 10 | 5 6 8 9 | Dom13 | absent | `C13#5b5sus4`: no |
| 54600 | `13#5b5omit3` | 13 #5 b5 omit3 | `13` `#5` `b5` `omit3` | 0 2 5 6 8 9 10 | 6 8 9 10 | Dom13 | absent | `C13#5b5omit3`: no |
| 54700 | `7b13#11#9sus4` | 7 b13 #11 #9 sus4 | `7` `b13` `#11` `#9` `sus4` | 0 3 5 6 7 8 10 | 3 5 6 8 10 | Dom7 | absent | `C7b13#11#9sus4`: no |
| 54800 | `7b13#11#9omit3` | 7 b13 #11 #9 omit3 | `7` `b13` `#11` `#9` `omit3` | 0 3 6 7 8 10 | 3 6 8 10 | Dom7 | absent | `C7b13#11#9omit3`: no |
| 54900 | `7b13#11#9omit5` | 7 b13 #11 #9 omit5 | `7` `b13` `#11` `#9` `omit5` | 0 3 4 6 8 10 | 3 4 6 8 10 | Dom7 | CHORD_PARTS: `7(♭5,#9,♭13)` | `C7b13#11#9omit5`: no |
| 55000 | `7b13#11b9sus4` | 7 b13 #11 b9 sus4 | `7` `b13` `#11` `b9` `sus4` | 0 1 5 6 7 8 10 | 1 5 6 8 10 | Dom7 | absent | `C7b13#11b9sus4`: no |
| 55100 | `7b13#11b9omit3` | 7 b13 #11 b9 omit3 | `7` `b13` `#11` `b9` `omit3` | 0 1 6 7 8 10 | 1 6 8 10 | Dom7 | absent | `C7b13#11b9omit3`: no |
| 55200 | `7b13#11b9omit5` | 7 b13 #11 b9 omit5 | `7` `b13` `#11` `b9` `omit5` | 0 1 4 6 8 10 | 1 4 6 8 10 | Dom7 | CHORD_PARTS: `7(♭5,♭9,♭13)` | `C7b13#11b9omit5`: no |
| 55300 | `7b13#9b5sus4` | 7 b13 #9 b5 sus4 | `7` `b13` `#9` `b5` `sus4` | 0 3 5 6 8 10 | 3 5 6 8 10 | Dom7 | absent | `C7b13#9b5sus4`: no |
| 55400 | `7b13#9b5omit3` | 7 b13 #9 b5 omit3 | `7` `b13` `#9` `b5` `omit3` | 0 3 6 8 10 | 3 6 8 10 | Dom7 | absent | `C7b13#9b5omit3`: no |
| 55500 | `7b13b9b5sus4` | 7 b13 b9 b5 sus4 | `7` `b13` `b9` `b5` `sus4` | 0 1 5 6 8 10 | 1 5 6 8 10 | Dom7 | absent | `C7b13b9b5sus4`: no |
| 55600 | `7b13b9b5omit3` | 7 b13 b9 b5 omit3 | `7` `b13` `b9` `b5` `omit3` | 0 1 6 8 10 | 1 6 8 10 | Dom7 | absent | `C7b13b9b5omit3`: no |
| 55700 | `7#11#9#5sus4` | 7 #11 #9 #5 sus4 | `7` `#11` `#9` `#5` `sus4` | 0 3 5 6 8 10 | 3 5 6 8 10 | Dom7 | absent | `C7#11#9#5sus4`: no |
| 55800 | `7#11#9#5omit3` | 7 #11 #9 #5 omit3 | `7` `#11` `#9` `#5` `omit3` | 0 3 6 8 10 | 3 6 8 10 | Dom7 | absent | `C7#11#9#5omit3`: no |
| 55900 | `7#11b9#5sus4` | 7 #11 b9 #5 sus4 | `7` `#11` `b9` `#5` `sus4` | 0 1 5 6 8 10 | 1 5 6 8 10 | Dom7 | absent | `C7#11b9#5sus4`: no |
| 56000 | `7#11b9#5omit3` | 7 #11 b9 #5 omit3 | `7` `#11` `b9` `#5` `omit3` | 0 1 6 8 10 | 1 6 8 10 | Dom7 | absent | `C7#11b9#5omit3`: no |
| 56100 | `7#9#5b5sus4` | 7 #9 #5 b5 sus4 | `7` `#9` `#5` `b5` `sus4` | 0 3 5 6 8 10 | 3 5 6 8 10 | Dom7 | absent | `C7#9#5b5sus4`: no |
| 56200 | `7#9#5b5omit3` | 7 #9 #5 b5 omit3 | `7` `#9` `#5` `b5` `omit3` | 0 3 6 8 10 | 3 6 8 10 | Dom7 | absent | `C7#9#5b5omit3`: no |
| 56300 | `7b9#5b5sus4` | 7 b9 #5 b5 sus4 | `7` `b9` `#5` `b5` `sus4` | 0 1 5 6 8 10 | 1 5 6 8 10 | Dom7 | absent | `C7b9#5b5sus4`: no |
| 56400 | `7b9#5b5omit3` | 7 b9 #5 b5 omit3 | `7` `b9` `#5` `b5` `omit3` | 0 1 6 8 10 | 1 6 8 10 | Dom7 | absent | `C7b9#5b5omit3`: no |
| 56500 | `7b13#9b9sus4` | 7 b13 #9 b9 sus4 | `7` `b13` `#9` `b9` `sus4` | 0 1 3 5 7 8 10 | 1 3 5 8 10 | Dom7 | absent | `C7b13#9b9sus4`: no |
| 56600 | `7b13#9b9omit3` | 7 b13 #9 b9 omit3 | `7` `b13` `#9` `b9` `omit3` | 0 1 3 7 8 10 | 1 3 8 10 | Dom7 | absent | `C7b13#9b9omit3`: no |
| 56700 | `7b13#9b9omit5` | 7 b13 #9 b9 omit5 | `7` `b13` `#9` `b9` `omit5` | 0 1 3 4 8 10 | 1 3 4 8 10 | Dom7 | CHORD_PARTS: `7(#5,♭9,#9)` | `C7b13#9b9omit5`: no |
| 56800 | `7#11#9b9sus4` | 7 #11 #9 b9 sus4 | `7` `#11` `#9` `b9` `sus4` | 0 1 3 5 6 7 10 | 1 3 5 6 10 | Dom7 | absent | `C7#11#9b9sus4`: no |
| 56900 | `7#11#9b9omit3` | 7 #11 #9 b9 omit3 | `7` `#11` `#9` `b9` `omit3` | 0 1 3 6 7 10 | 1 3 6 10 | Dom7 | absent | `C7#11#9b9omit3`: no |
| 57000 | `7#11#9b9omit5` | 7 #11 #9 b9 omit5 | `7` `#11` `#9` `b9` `omit5` | 0 1 3 4 6 10 | 1 3 4 6 | Dom7 | CHORD_PARTS: `7(♭5,♭9,#9)` | `C7#11#9b9omit5`: no |
| 57100 | `7#9b9#5sus4` | 7 #9 b9 #5 sus4 | `7` `#9` `b9` `#5` `sus4` | 0 1 3 5 8 10 | 1 3 5 8 10 | Dom7 | absent | `C7#9b9#5sus4`: no |
| 57200 | `7#9b9#5omit3` | 7 #9 b9 #5 omit3 | `7` `#9` `b9` `#5` `omit3` | 0 1 3 8 10 | 1 3 8 10 | Dom7 | absent | `C7#9b9#5omit3`: no |
| 57300 | `13#9#5b5sus4` | 13 #9 #5 b5 sus4 | `13` `#9` `#5` `b5` `sus4` | 0 3 5 6 8 9 10 | 3 5 6 9 | Dom13 | absent | `C13#9#5b5sus4`: no |
| 57400 | `13#9#5b5omit3` | 13 #9 #5 b5 omit3 | `13` `#9` `#5` `b5` `omit3` | 0 3 5 6 8 9 10 | 3 6 8 9 | Dom13 | absent | `C13#9#5b5omit3`: no |
| 57500 | `13b9#5b5sus4` | 13 b9 #5 b5 sus4 | `13` `b9` `#5` `b5` `sus4` | 0 1 5 6 8 9 10 | 1 5 6 9 | Dom13 | absent | `C13b9#5b5sus4`: no |
| 57600 | `13b9#5b5omit3` | 13 b9 #5 b5 omit3 | `13` `b9` `#5` `b5` `omit3` | 0 1 5 6 8 9 10 | 1 6 8 9 | Dom13 | absent | `C13b9#5b5omit3`: no |
| 57700 | `13#9b9#5sus4` | 13 #9 b9 #5 sus4 | `13` `#9` `b9` `#5` `sus4` | 0 1 3 5 8 9 10 | 1 3 5 9 | Dom13 | absent | `C13#9b9#5sus4`: no |
| 57800 | `13#9b9#5omit3` | 13 #9 b9 #5 omit3 | `13` `#9` `b9` `#5` `omit3` | 0 1 3 5 8 9 10 | 1 3 8 9 10 | Dom13 | absent | `C13#9b9#5omit3`: no |
| 57900 | `13#9b9b5sus4` | 13 #9 b9 b5 sus4 | `13` `#9` `b9` `b5` `sus4` | 0 1 3 5 6 9 10 | 1 3 6 9 | Dom13 | absent | `C13#9b9b5sus4`: no |
| 58000 | `13#9b9b5omit3` | 13 #9 b9 b5 omit3 | `13` `#9` `b9` `b5` `omit3` | 0 1 3 5 6 9 10 | 1 3 6 9 10 | Dom13 | absent | `C13#9b9b5omit3`: no |
| 58100 | `7b13#11#9b9sus4` | 7 b13 #11 #9 b9 sus4 | `7` `b13` `#11` `#9` `b9` `sus4` | 0 1 3 5 6 7 8 10 | 1 3 6 8 | Dom7 | absent | `C7b13#11#9b9sus4`: no |
| 58200 | `7b13#11#9b9omit3` | 7 b13 #11 #9 b9 omit3 | `7` `b13` `#11` `#9` `b9` `omit3` | 0 1 3 6 7 8 10 | 1 3 6 8 10 | Dom7 | absent | `C7b13#11#9b9omit3`: no |
| 58300 | `7b13#11#9b9omit5` | 7 b13 #11 #9 b9 omit5 | `7` `b13` `#11` `#9` `b9` `omit5` | 0 1 3 4 6 8 10 | 3 6 8 | Dom7 | QUALITIES: alt `7alt` | `C7b13#11#9b9omit5`: no |
| 58400 | `7#9b9#5b5sus4` | 7 #9 b9 #5 b5 sus4 | `7` `#9` `b9` `#5` `b5` `sus4` | 0 1 3 5 6 8 10 | 1 3 6 8 | Dom7 | absent | `C7#9b9#5b5sus4`: no |
| 58500 | `7#9b9#5b5omit3` | 7 #9 b9 #5 b5 omit3 | `7` `#9` `b9` `#5` `b5` `omit3` | 0 1 3 6 8 10 | 1 3 6 8 10 | Dom7 | absent | `C7#9b9#5b5omit3`: no |
| 58600 | `7#11#9b9#5sus4` | 7 #11 #9 b9 #5 sus4 | `7` `#11` `#9` `b9` `#5` `sus4` | 0 1 3 5 6 8 10 | 1 3 6 8 | Dom7 | absent | `C7#11#9b9#5sus4`: no |
| 58700 | `7#11#9b9#5omit3` | 7 #11 #9 b9 #5 omit3 | `7` `#11` `#9` `b9` `#5` `omit3` | 0 1 3 6 8 10 | 1 3 6 8 10 | Dom7 | absent | `C7#11#9b9#5omit3`: no |
| 58800 | `7b13#9b9b5sus4` | 7 b13 #9 b9 b5 sus4 | `7` `b13` `#9` `b9` `b5` `sus4` | 0 1 3 5 6 8 10 | 1 3 6 8 | Dom7 | absent | `C7b13#9b9b5sus4`: no |
| 58900 | `7b13#9b9b5omit3` | 7 b13 #9 b9 b5 omit3 | `7` `b13` `#9` `b9` `b5` `omit3` | 0 1 3 6 8 10 | 1 3 6 8 10 | Dom7 | absent | `C7b13#9b9b5omit3`: no |
| 59000 | `maj7#11sus2` | major7 #11 sus2 | `maj7` `#11` `sus2` | 0 2 6 7 11 | 2 6 11 | MoreMaj | absent | `Cmaj7#11sus2`: no |
| 59100 | `maj7#5sus2` | major7 #5 sus2 | `maj7` `#5` `sus2` | 0 2 8 11 | 2 8 11 | MoreMaj | absent | `Cmaj7#5sus2`: no |
| 59200 | `maj7b5sus2` | major7 b5 sus2 | `maj7` `b5` `sus2` | 0 2 6 11 | 2 6 11 | MoreMaj | absent | `Cmaj7b5sus2`: no |
| 59300 | `maj13#11sus2` | major13 #11 sus2 | `maj13` `#11` `sus2` | 0 2 6 9 11 | 2 6 9 11 | MoreMaj | absent | `Cmaj13#11sus2`: no |
| 59400 | `maj13#5sus2` | major13 #5 sus2 | `maj13` `#5` `sus2` | 0 2 5 8 9 11 | 2 8 9 11 | MoreMaj | absent | `Cmaj13#5sus2`: no |
| 59500 | `maj13b5sus2` | major13 b5 sus2 | `maj13` `b5` `sus2` | 0 2 5 6 9 11 | 2 6 9 11 | MoreMaj | absent | `Cmaj13b5sus2`: no |
| 59600 | `maj7b13sus2` | major7 b13 sus2 | `maj7` `b13` `sus2` | 0 2 7 8 11 | 2 8 11 | MoreMaj | absent | `Cmaj7b13sus2`: no |
| 59700 | `7#5add2` | 7 #5 add2 | `7` `#5` `add2` | 0 2 4 8 10 | 2 4 8 10 | Dom7 | CHORD_PARTS: `9#5` | `C7#5add2`: no |
| 59800 | `7#5sus2` | 7 #5 sus2 | `7` `#5` `sus2` | 0 2 8 10 | 2 8 10 | Dom7 | absent | `C7#5sus2`: no |
| 59900 | `7#11add2` | 7 #11 add2 | `7` `#11` `add2` | 0 2 4 6 7 10 | 2 4 6 10 | Dom7 | CHORD_PARTS: `9#11` | `C7#11add2`: no |
| 60000 | `7#11sus2` | 7 #11 sus2 | `7` `#11` `sus2` | 0 2 6 7 10 | 2 6 10 | Dom7 | absent | `C7#11sus2`: no |
| 60100 | `7b5add2` | 7 b5 add2 | `7` `b5` `add2` | 0 2 4 6 10 | 2 4 6 10 | Dom7 | CHORD_PARTS: `9♭5` | `C7b5add2`: no |
| 60200 | `7b5sus2` | 7 b5 sus2 | `7` `b5` `sus2` | 0 2 6 10 | 2 6 10 | Dom7 | absent | `C7b5sus2`: no |
| 60300 | `7b13add2` | 7 b13 add2 | `7` `b13` `add2` | 0 2 4 7 8 10 | 2 4 8 10 | Dom7 | CHORD_PARTS: `9♭13` | `C7b13add2`: no |
| 60400 | `7b13sus2` | 7 b13 sus2 | `7` `b13` `sus2` | 0 2 7 8 10 | 2 8 10 | Dom7 | absent | `C7b13sus2`: no |
| 60500 | `11#5add2` | 11 #5 add2 | `11` `#5` `add2` | 0 2 4 5 8 10 | 2 4 5 8 10 | Dom11 | absent | `C11#5add2`: no |
| 60600 | `11#5sus2` | 11 #5 sus2 | `11` `#5` `sus2` | 0 2 5 8 10 | 2 5 8 10 | Dom11 | absent | `C11#5sus2`: no |
| 60700 | `11b5add2` | 11 b5 add2 | `11` `b5` `add2` | 0 2 4 5 6 10 | 2 4 5 6 10 | Dom11 | CHORD_PARTS: `11♭5` | `C11b5add2`: no |
| 60800 | `11b5sus2` | 11 b5 sus2 | `11` `b5` `sus2` | 0 2 5 6 10 | 2 5 6 10 | Dom11 | absent | `C11b5sus2`: no |
| 60900 | `13#11add2` | 13 #11 add2 | `13` `#11` `add2` | 0 2 4 6 7 9 10 | 2 4 6 9 10 | Dom13 | CHORD_PARTS: `13#11` | `C13#11add2`: no |
| 61000 | `13#11sus2` | 13 #11 sus2 | `13` `#11` `sus2` | 0 2 6 7 9 10 | 2 6 9 10 | Dom13 | absent | `C13#11sus2`: no |
| 61100 | `13#5add2` | 13 #5 add2 | `13` `#5` `add2` | 0 2 4 5 8 9 10 | 2 4 8 9 10 | Dom13 | absent | `C13#5add2`: no |
| 61200 | `13#5sus2` | 13 #5 sus2 | `13` `#5` `sus2` | 0 2 5 8 9 10 | 2 8 9 10 | Dom13 | absent | `C13#5sus2`: no |
| 61300 | `13b5add2` | 13 b5 add2 | `13` `b5` `add2` | 0 2 4 5 6 9 10 | 2 4 6 9 10 | Dom13 | absent | `C13b5add2`: no |
| 61400 | `13b5sus2` | 13 b5 sus2 | `13` `b5` `sus2` | 0 2 5 6 9 10 | 2 6 9 10 | Dom13 | absent | `C13b5sus2`: no |
| 61500 | `7#5add9` | 7 #5 add9 | `7` `#5` `add9` | 0 2 4 8 10 | 2 4 8 10 | Dom7 | CHORD_PARTS: `9#5` | `C7#5add9`: no |
| 61600 | `7#5add11` | 7 #5 add11 | `7` `#5` `add11` | 0 4 5 8 10 | 4 5 8 10 | Dom7 | absent | `C7#5add11`: no |
| 61700 | `maj7#5add11` | maj7 #5 add11 | `maj7` `#5` `add11` | 0 4 5 8 11 | 4 5 8 11 | MoreMaj | absent | `Cmaj7#5add11`: no |
| 61800 | `7#5add13` | 7 #5 add13 | `7` `#5` `add13` | 0 4 8 9 10 | 4 8 9 10 | Dom7 | absent | `C7#5add13`: no |
| 61900 | `maj7#5add13` | maj7 #5 add13 | `maj7` `#5` `add13` | 0 4 8 9 11 | 4 8 9 11 | MoreMaj | absent | `Cmaj7#5add13`: no |
| 62000 | `7#5sus9` | 7 #5 sus9 | `7` `#5` `sus9` | 0 2 8 10 | 2 8 10 | Dom7 | absent | `C7#5sus9`: no |
| 62100 | `7#9add11` | 7 #9 add11 | `7` `#9` `add11` | 0 3 4 5 7 10 | 3 4 5 10 | Dom7 | CHORD_PARTS: `11#9` | `C7#9add11`: no |
| 62200 | `maj7#9add11` | maj7 #9 add11 | `maj7` `#9` `add11` | 0 3 4 5 7 11 | 3 4 5 11 | MoreMaj | absent | `Cmaj7#9add11`: no |
| 62300 | `7#9add13` | 7 #9 add13 | `7` `#9` `add13` | 0 3 4 7 9 10 | 3 4 9 10 | Dom7 | CHORD_PARTS: `13#9` | `C7#9add13`: yes, same notes |
| 62400 | `maj7#9add13` | maj7 #9 add13 | `maj7` `#9` `add13` | 0 3 4 7 9 11 | 3 4 9 11 | MoreMaj | absent | `Cmaj7#9add13`: no |
| 62500 | `7b9add11` | 7 b9 add11 | `7` `b9` `add11` | 0 1 4 5 7 10 | 1 4 5 10 | Dom7 | CHORD_PARTS: `11♭9` | `C7b9add11`: no |
| 62600 | `maj7b9add11` | maj7 b9 add11 | `maj7` `b9` `add11` | 0 1 4 5 7 11 | 1 4 5 11 | MoreMaj | absent | `Cmaj7b9add11`: no |
| 62700 | `7b9add13` | 7 b9 add13 | `7` `b9` `add13` | 0 1 4 7 9 10 | 1 4 9 10 | Dom7 | QUALITIES: b9n13 `13♭9` | `C7b9add13`: yes, same notes |
| 62800 | `maj7b9add13` | maj7 b9 add13 | `maj7` `b9` `add13` | 0 1 4 7 9 11 | 1 4 9 11 | MoreMaj | absent | `Cmaj7b9add13`: no |
| 62900 | `7#11add9` | 7 #11 add9 | `7` `#11` `add9` | 0 2 4 6 7 10 | 2 4 6 10 | Dom7 | CHORD_PARTS: `9#11` | `C7#11add9`: no |
| 63000 | `7#11add13` | 7 #11 add13 | `7` `#11` `add13` | 0 4 6 7 9 10 | 4 6 9 10 | Dom7 | CHORD_PARTS: `7#11(add13)` | `C7#11add13`: yes, same notes |
| 63100 | `maj7#11add13` | maj7 #11 add13 | `maj7` `#11` `add13` | 0 4 6 7 9 11 | 4 6 9 11 | MoreMaj | CHORD_PARTS: `maj7#11(add13)` | `Cmaj7#11add13`: yes, same notes |
| 63200 | `7#11sus9` | 7 #11 sus9 | `7` `#11` `sus9` | 0 2 6 7 10 | 2 6 10 | Dom7 | absent | `C7#11sus9`: no |
| 63300 | `7b5add9` | 7 b5 add9 | `7` `b5` `add9` | 0 2 4 6 10 | 2 4 6 10 | Dom7 | CHORD_PARTS: `9♭5` | `C7b5add9`: no |
| 63400 | `7b5add11` | 7 b5 add11 | `7` `b5` `add11` | 0 4 5 6 10 | 4 5 6 10 | Dom7 | absent | `C7b5add11`: no |
| 63500 | `maj7b5add11` | maj7 b5 add11 | `maj7` `b5` `add11` | 0 4 5 6 11 | 4 5 6 11 | MoreMaj | absent | `Cmaj7b5add11`: no |
| 63600 | `7b5add13` | 7 b5 add13 | `7` `b5` `add13` | 0 4 6 9 10 | 4 6 9 10 | Dom7 | CHORD_PARTS: `7♭5(add13)` | `C7b5add13`: yes, same notes |
| 63700 | `maj7b5add13` | maj7 b5 add13 | `maj7` `b5` `add13` | 0 4 6 9 11 | 4 6 9 11 | MoreMaj | CHORD_PARTS: `maj7♭5(add13)` | `Cmaj7b5add13`: yes, same notes |
| 63800 | `7b5sus9` | 7 b5 sus9 | `7` `b5` `sus9` | 0 2 6 10 | 2 6 10 | Dom7 | absent | `C7b5sus9`: no |
| 63900 | `7b13add9` | 7 b13 add9 | `7` `b13` `add9` | 0 2 4 7 8 10 | 2 4 8 10 | Dom7 | CHORD_PARTS: `9♭13` | `C7b13add9`: no |
| 64000 | `7b13add11` | 7 b13 add11 | `7` `b13` `add11` | 0 4 5 7 8 10 | 4 5 8 10 | Dom7 | absent | `C7b13add11`: no |
| 64100 | `maj7b13add11` | maj7 b13 add11 | `maj7` `b13` `add11` | 0 4 5 7 8 11 | 4 5 8 11 | MoreMaj | absent | `Cmaj7b13add11`: no |
| 64200 | `7b13sus9` | 7 b13 sus9 | `7` `b13` `sus9` | 0 2 7 8 10 | 2 8 10 | Dom7 | absent | `C7b13sus9`: no |
| 64300 | `9#5add11` | 9 #5 add11 | `9` `#5` `add11` | 0 2 4 5 8 10 | 2 4 5 8 | Dom9 | absent | `C9#5add11`: no |
| 64400 | `maj9#5add11` | maj9 #5 add11 | `maj9` `#5` `add11` | 0 2 4 5 8 11 | 2 4 5 8 | MoreMaj | absent | `Cmaj9#5add11`: no |
| 64500 | `9#5add13` | 9 #5 add13 | `9` `#5` `add13` | 0 2 4 8 9 10 | 2 4 8 9 | Dom9 | absent | `C9#5add13`: no |
| 64600 | `maj9#5add13` | maj9 #5 add13 | `maj9` `#5` `add13` | 0 2 4 8 9 11 | 2 4 8 9 | MoreMaj | absent | `Cmaj9#5add13`: no |
| 64700 | `9b5add11` | 9 b5 add11 | `9` `b5` `add11` | 0 2 4 5 6 10 | 2 4 5 6 | Dom9 | CHORD_PARTS: `11♭5` | `C9b5add11`: no |
| 64800 | `maj9b5add11` | maj9 b5 add11 | `maj9` `b5` `add11` | 0 2 4 5 6 11 | 2 4 5 6 | MoreMaj | CHORD_PARTS: `maj11♭5` | `Cmaj9b5add11`: no |
| 64900 | `9b5add13` | 9 b5 add13 | `9` `b5` `add13` | 0 2 4 6 9 10 | 2 4 6 9 | Dom9 | CHORD_PARTS: `13♭5` | `C9b5add13`: no |
| 65000 | `maj9b5add13` | maj9 b5 add13 | `maj9` `b5` `add13` | 0 2 4 6 9 11 | 2 4 6 9 | MoreMaj | CHORD_PARTS: `maj13♭5` | `Cmaj9b5add13`: no |
| 65100 | `9#11add13` | 9 #11 add13 | `9` `#11` `add13` | 0 2 4 6 7 9 10 | 2 4 6 9 | Dom9 | CHORD_PARTS: `13#11` | `C9#11add13`: no |
| 65200 | `maj9#11add13` | maj9 #11 add13 | `maj9` `#11` `add13` | 0 2 4 6 7 9 11 | 2 4 6 9 | MoreMaj | CHORD_PARTS: `maj13#11` | `Cmaj9#11add13`: no |
| 65300 | `9b13add11` | 9 b13 add11 | `9` `b13` `add11` | 0 2 4 5 7 8 10 | 2 4 5 8 | Dom9 | CHORD_PARTS: `11♭13` | `C9b13add11`: no |
| 65400 | `maj9b13add11` | maj9 b13 add11 | `maj9` `b13` `add11` | 0 2 4 5 7 8 11 | 2 4 5 8 | MoreMaj | absent | `Cmaj9b13add11`: no |
| 65500 | `11#5add9` | 11 #5 add9 | `11` `#5` `add9` | 0 2 4 5 8 10 | 2 4 5 8 10 | Dom11 | absent | `C11#5add9`: no |
| 65600 | `11#5add13` | 11 #5 add13 | `11` `#5` `add13` | 0 2 4 5 8 9 10 | 4 5 8 9 10 | Dom11 | absent | `C11#5add13`: no |
| 65700 | `maj11#5add13` | maj11 #5 add13 | `maj11` `#5` `add13` | 0 2 4 5 8 9 11 | 4 5 8 9 11 | MoreMaj | absent | `Cmaj11#5add13`: no |
| 65800 | `11#5sus9` | 11 #5 sus9 | `11` `#5` `sus9` | 0 2 5 8 10 | 2 5 8 10 | Dom11 | absent | `C11#5sus9`: no |
| 65900 | `11b5add9` | 11 b5 add9 | `11` `b5` `add9` | 0 2 4 5 6 10 | 2 4 5 6 10 | Dom11 | CHORD_PARTS: `11♭5` | `C11b5add9`: no |
| 66000 | `11b5add13` | 11 b5 add13 | `11` `b5` `add13` | 0 2 4 5 6 9 10 | 4 5 6 9 10 | Dom11 | absent | `C11b5add13`: no |
| 66100 | `maj11b5add13` | maj11 b5 add13 | `maj11` `b5` `add13` | 0 2 4 5 6 9 11 | 4 5 6 9 11 | MoreMaj | absent | `Cmaj11b5add13`: no |
| 66200 | `11b5sus9` | 11 b5 sus9 | `11` `b5` `sus9` | 0 2 5 6 10 | 2 5 6 10 | Dom11 | absent | `C11b5sus9`: no |
| 66300 | `11#9add13` | 11 #9 add13 | `11` `#9` `add13` | 0 3 4 5 7 9 10 | 3 4 5 9 10 | Dom11 | absent | `C11#9add13`: no |
| 66400 | `maj11#9add13` | maj11 #9 add13 | `maj11` `#9` `add13` | 0 3 4 5 7 9 11 | 3 4 5 9 11 | MoreMaj | absent | `Cmaj11#9add13`: no |
| 66500 | `11b9add13` | 11 b9 add13 | `11` `b9` `add13` | 0 1 4 5 7 9 10 | 1 4 5 9 10 | Dom11 | absent | `C11b9add13`: no |
| 66600 | `maj11b9add13` | maj11 b9 add13 | `maj11` `b9` `add13` | 0 1 4 5 7 9 11 | 1 4 5 9 11 | MoreMaj | absent | `Cmaj11b9add13`: no |
| 66700 | `13#11add9` | 13 #11 add9 | `13` `#11` `add9` | 0 2 4 6 7 9 10 | 2 4 6 9 10 | Dom13 | CHORD_PARTS: `13#11` | `C13#11add9`: no |
| 66800 | `13#11sus9` | 13 #11 sus9 | `13` `#11` `sus9` | 0 2 6 7 9 10 | 2 6 9 10 | Dom13 | absent | `C13#11sus9`: no |
| 66900 | `13#5add9` | 13 #5 add9 | `13` `#5` `add9` | 0 2 4 5 8 9 10 | 2 4 8 9 10 | Dom13 | absent | `C13#5add9`: no |
| 67000 | `13#5add11` | 13 #5 add11 | `13` `#5` `add11` | 0 2 4 5 8 9 10 | 4 5 8 9 10 | Dom13 | absent | `C13#5add11`: no |
| 67100 | `maj13#5add11` | maj13 #5 add11 | `maj13` `#5` `add11` | 0 2 4 5 8 9 11 | 4 5 8 9 11 | MoreMaj | absent | `Cmaj13#5add11`: no |
| 67200 | `13#5sus9` | 13 #5 sus9 | `13` `#5` `sus9` | 0 2 5 8 9 10 | 2 8 9 10 | Dom13 | absent | `C13#5sus9`: no |
| 67300 | `13b5add9` | 13 b5 add9 | `13` `b5` `add9` | 0 2 4 5 6 9 10 | 2 4 6 9 10 | Dom13 | absent | `C13b5add9`: no |
| 67400 | `13b5add11` | 13 b5 add11 | `13` `b5` `add11` | 0 2 4 5 6 9 10 | 4 5 6 9 10 | Dom13 | absent | `C13b5add11`: no |
| 67500 | `maj13b5add11` | maj13 b5 add11 | `maj13` `b5` `add11` | 0 2 4 5 6 9 11 | 4 5 6 9 11 | MoreMaj | absent | `Cmaj13b5add11`: no |
| 67600 | `13b5sus9` | 13 b5 sus9 | `13` `b5` `sus9` | 0 2 5 6 9 10 | 2 6 9 10 | Dom13 | absent | `C13b5sus9`: no |
| 67700 | `maj7#5add9` | maj7 #5 add9 | `maj7` `#5` `add9` | 0 2 4 8 11 | 2 4 8 11 | MoreMaj | QUALITIES: M9s5 `+maj9` | `Cmaj7#5add9`: no |
| 67800 | `maj7#11add9` | maj7 #11 add9 | `maj7` `#11` `add9` | 0 2 4 6 7 11 | 2 4 6 11 | MoreMaj | CHORD_PARTS: `maj9#11` | `Cmaj7#11add9`: no |
| 67900 | `maj7b5add9` | maj7 b5 add9 | `maj7` `b5` `add9` | 0 2 4 6 11 | 2 4 6 11 | MoreMaj | CHORD_PARTS: `maj9♭5` | `Cmaj7b5add9`: no |
| 68000 | `maj7b13add9` | maj7 b13 add9 | `maj7` `b13` `add9` | 0 2 4 7 8 11 | 2 4 8 11 | MoreMaj | absent | `Cmaj7b13add9`: no |
| 68100 | `maj11#5add9` | maj11 #5 add9 | `maj11` `#5` `add9` | 0 2 4 5 8 11 | 2 4 5 8 11 | MoreMaj | absent | `Cmaj11#5add9`: no |
| 68200 | `maj11b5add9` | maj11 b5 add9 | `maj11` `b5` `add9` | 0 2 4 5 6 11 | 2 4 5 6 11 | MoreMaj | CHORD_PARTS: `maj11♭5` | `Cmaj11b5add9`: no |
| 68300 | `maj13#11add9` | maj13 #11 add9 | `maj13` `#11` `add9` | 0 2 4 6 7 9 11 | 2 4 6 9 11 | MoreMaj | CHORD_PARTS: `maj13#11` | `Cmaj13#11add9`: no |
| 68400 | `maj13#5add9` | maj13 #5 add9 | `maj13` `#5` `add9` | 0 2 4 5 8 9 11 | 2 4 8 9 11 | MoreMaj | absent | `Cmaj13#5add9`: no |
| 68500 | `maj13b5add9` | maj13 b5 add9 | `maj13` `b5` `add9` | 0 2 4 5 6 9 11 | 2 4 6 9 11 | MoreMaj | absent | `Cmaj13b5add9`: no |
| 68600 | `m_maj7#5` | minor major7 #5 | `m` `maj7` `#5` | 0 3 8 11 | 3 8 11 | MoreMin | absent | `Cmmaj7#5`: no |
| 68700 | `m_maj7b5` | minor major7 b5 | `m` `maj7` `b5` | 0 3 6 11 | 3 6 11 | MoreMin | CHORD_PARTS: `°(maj7)` | `Cmmaj7b5`: yes, same notes |
| 68800 | `m_maj7#11` | minor major7 #11 | `m` `maj7` `#11` | 0 3 6 7 11 | 3 6 11 | MoreMin | absent | `Cmmaj7#11`: no |
| 68900 | `m_maj7b13` | minor major7 b13 | `m` `maj7` `b13` | 0 3 7 8 11 | 3 8 11 | MoreMin | absent | `Cmmaj7b13`: no |
| 69000 | `m_maj9#5` | minor major9 #5 | `m` `maj9` `#5` | 0 2 3 8 11 | 2 3 8 11 | MoreMin | absent | `Cmmaj9#5`: no |
| 69100 | `m_maj9b5` | minor major9 b5 | `m` `maj9` `b5` | 0 2 3 6 11 | 2 3 6 11 | MoreMin | absent | `Cmmaj9b5`: no |
| 69200 | `m_maj9#11` | minor major9 #11 | `m` `maj9` `#11` | 0 2 3 6 7 11 | 2 3 6 11 | MoreMin | absent | `Cmmaj9#11`: no |
| 69300 | `m_maj9b13` | minor major9 b13 | `m` `maj9` `b13` | 0 2 3 7 8 11 | 2 3 8 11 | MoreMin | absent | `Cmmaj9b13`: no |
| 69400 | `m_maj11#5` | minor major11 #5 | `m` `maj11` `#5` | 0 2 3 5 8 11 | 3 5 8 11 | MoreMin | absent | `Cmmaj11#5`: no |
| 69500 | `m_maj11b5` | minor major11 b5 | `m` `maj11` `b5` | 0 2 3 5 6 11 | 3 5 6 11 | MoreMin | absent | `Cmmaj11b5`: no |
| 69600 | `m_maj11b13` | minor major11 b13 | `m` `maj11` `b13` | 0 2 3 5 7 8 11 | 3 5 8 11 | MoreMin | absent | `Cmmaj11b13`: no |
| 69700 | `m_maj13#5` | minor major13 #5 | `m` `maj13` `#5` | 0 2 3 5 8 9 11 | 3 8 9 11 | MoreMin | absent | `Cmmaj13#5`: no |
| 69800 | `m_maj13b5` | minor major13 b5 | `m` `maj13` `b5` | 0 2 3 5 6 9 11 | 3 6 9 11 | MoreMin | absent | `Cmmaj13b5`: no |
| 69900 | `m_maj13#11` | minor major13 #11 | `m` `maj13` `#11` | 0 2 3 5 6 7 9 11 | 3 6 9 11 | MoreMin | absent | `Cmmaj13#11`: no |
| 70000 | `maj11` | major11 | `maj11` | 0 2 4 5 7 11 | 4 5 11 | MoreMaj | QUALITIES: maj11 `maj11` | `Cmaj11`: yes, same notes |
| 70100 | `maj11omit3` | major11 omit3 | `maj11` `omit3` | 0 2 5 7 11 | 5 11 | MoreMaj | CHORD_PARTS: `maj9sus4` | `Cmaj11omit3`: no |
| 70200 | `maj11omit5` | major11 omit5 | `maj11` `omit5` | 0 2 4 5 11 | 4 5 11 | MoreMaj | absent | `Cmaj11omit5`: no |
| 70300 | `maj11add9` | major11 add9 | `maj11` `add9` | 0 2 4 5 7 11 | 2 4 5 11 | MoreMaj | QUALITIES: maj11 `maj11` | `Cmaj11add9`: no |
| 70400 | `maj11add13` | major11 add13 | `maj11` `add13` | 0 4 5 7 9 11 | 4 5 9 11 | MoreMaj | absent | `Cmaj11add13`: no |
| 70500 | `maj11b5` | major11 b5 | `maj11` `b5` | 0 2 4 5 6 11 | 4 5 6 11 | MoreMaj | CHORD_PARTS: `maj11♭5` | `Cmaj11b5`: yes, same notes |
| 70600 | `maj11b5omit3` | major11 b5 omit3 | `maj11` `b5` `omit3` | 0 2 5 6 11 | 5 6 11 | MoreMaj | absent | `Cmaj11b5omit3`: no |
| 70700 | `maj11#5` | major11 #5 | `maj11` `#5` | 0 2 4 5 8 11 | 4 5 8 11 | MoreMaj | absent | `Cmaj11#5`: no |
| 70800 | `maj11#5omit3` | major11 #5 omit3 | `maj11` `#5` `omit3` | 0 2 5 8 11 | 5 8 11 | MoreMaj | absent | `Cmaj11#5omit3`: no |
| 70900 | `maj11b9` | major11 b9 | `maj11` `b9` | 0 1 4 5 7 11 | 1 4 5 11 | MoreMaj | absent | `Cmaj11b9`: no |
| 71000 | `maj11b9omit3` | major11 b9 omit3 | `maj11` `b9` `omit3` | 0 1 5 7 8 11 | 5 8 11 | MoreMaj | absent | `Cmaj11b9omit3`: no |
| 71100 | `maj11b9omit5` | major11 b9 omit5 | `maj11` `b9` `omit5` | 0 1 4 5 11 | 1 4 5 11 | MoreMaj | absent | `Cmaj11b9omit5`: no |
| 71200 | `maj11#9` | major11 #9 | `maj11` `#9` | 0 3 4 5 7 11 | 3 4 5 11 | MoreMaj | absent | `Cmaj11#9`: no |
| 71300 | `maj11#9omit3` | major11 #9 omit3 | `maj11` `#9` `omit3` | 0 3 5 7 8 11 | 3 5 8 11 | MoreMaj | absent | `Cmaj11#9omit3`: no |
| 71400 | `maj11#9omit5` | major11 #9 omit5 | `maj11` `#9` `omit5` | 0 3 4 5 11 | 3 4 5 11 | MoreMaj | absent | `Cmaj11#9omit5`: no |
| 71500 | `maj11b13` | major11 b13 | `maj11` `b13` | 0 2 4 5 7 8 11 | 4 5 8 11 | MoreMaj | absent | `Cmaj11b13`: no |
| 71600 | `maj11b13omit3` | major11 b13 omit3 | `maj11` `b13` `omit3` | 0 2 5 6 8 11 | 5 6 8 11 | MoreMaj | absent | `Cmaj11b13omit3`: no |
| 71700 | `maj11b13omit5` | major11 b13 omit5 | `maj11` `b13` `omit5` | 0 2 4 5 8 11 | 4 5 8 11 | MoreMaj | absent | `Cmaj11b13omit5`: no |
| 71800 | `maj11#5b5` | major11 #5 b5 | `maj11` `#5` `b5` | 0 2 4 5 6 8 11 | 4 5 6 8 | MoreMaj | absent | `Cmaj11#5b5`: no |
| 71900 | `maj11#5b5omit3` | major11 #5 b5 omit3 | `maj11` `#5` `b5` `omit3` | 0 2 5 6 8 11 | 5 6 8 11 | MoreMaj | absent | `Cmaj11#5b5omit3`: no |
| 72000 | `maj11b9#5` | major11 b9 #5 | `maj11` `b9` `#5` | 0 1 4 5 8 11 | 1 4 5 8 | MoreMaj | absent | `Cmaj11b9#5`: no |
| 72100 | `maj11b9#5omit3` | major11 b9 #5 omit3 | `maj11` `b9` `#5` `omit3` | 0 1 5 8 11 | 1 5 8 11 | MoreMaj | absent | `Cmaj11b9#5omit3`: no |
| 72200 | `maj11b9b5` | major11 b9 b5 | `maj11` `b9` `b5` | 0 1 4 5 6 11 | 1 4 5 6 | MoreMaj | absent | `Cmaj11b9b5`: no |
| 72300 | `maj11b9b5omit3` | major11 b9 b5 omit3 | `maj11` `b9` `b5` `omit3` | 0 1 5 6 11 | 1 5 6 11 | MoreMaj | absent | `Cmaj11b9b5omit3`: no |
| 72400 | `maj11#9#5` | major11 #9 #5 | `maj11` `#9` `#5` | 0 3 4 5 8 11 | 3 4 5 8 | MoreMaj | absent | `Cmaj11#9#5`: no |
| 72500 | `maj11#9#5omit3` | major11 #9 #5 omit3 | `maj11` `#9` `#5` `omit3` | 0 3 5 8 11 | 3 5 8 11 | MoreMaj | absent | `Cmaj11#9#5omit3`: no |
| 72600 | `maj11#9b5` | major11 #9 b5 | `maj11` `#9` `b5` | 0 3 4 5 6 11 | 3 4 5 6 | MoreMaj | absent | `Cmaj11#9b5`: no |
| 72700 | `maj11#9b5omit3` | major11 #9 b5 omit3 | `maj11` `#9` `b5` `omit3` | 0 3 5 6 11 | 3 5 6 11 | MoreMaj | CHORD_PARTS: `°(maj7)(add11)` | `Cmaj11#9b5omit3`: no |
| 72800 | `maj11#9b9` | major11 #9 b9 | `maj11` `#9` `b9` | 0 1 3 4 5 7 11 | 1 3 4 5 | MoreMaj | absent | `Cmaj11#9b9`: no |
| 72900 | `maj11#9b9omit3` | major11 #9 b9 omit3 | `maj11` `#9` `b9` `omit3` | 0 1 3 5 7 11 | 1 3 5 11 | MoreMaj | absent | `Cmaj11#9b9omit3`: no |
| 73000 | `maj11#9b9omit5` | major11 #9 b9 omit5 | `maj11` `#9` `b9` `omit5` | 0 1 3 4 5 11 | 1 3 4 5 11 | MoreMaj | absent | `Cmaj11#9b9omit5`: no |
| 73100 | `maj11b13b5` | major11 b13 b5 | `maj11` `b13` `b5` | 0 2 4 5 6 8 11 | 4 5 6 8 | MoreMaj | absent | `Cmaj11b13b5`: no |
| 73200 | `maj11b13b5omit3` | major11 b13 b5 omit3 | `maj11` `b13` `b5` `omit3` | 0 2 5 6 8 11 | 5 6 8 11 | MoreMaj | absent | `Cmaj11b13b5omit3`: no |
| 73300 | `maj11b13#9` | major11 b13 #9 | `maj11` `b13` `#9` | 0 3 4 5 7 8 11 | 3 4 5 8 | MoreMaj | absent | `Cmaj11b13#9`: no |
| 73400 | `maj11b13#9omit3` | major11 b13 #9 omit3 | `maj11` `b13` `#9` `omit3` | 0 3 5 7 8 11 | 3 5 8 11 | MoreMaj | absent | `Cmaj11b13#9omit3`: no |
| 73500 | `maj11b13#9omit5` | major11 b13 #9 omit5 | `maj11` `b13` `#9` `omit5` | 0 3 4 5 8 11 | 3 4 5 8 11 | MoreMaj | absent | `Cmaj11b13#9omit5`: no |
| 73600 | `maj11b13b9` | major11 b13 b9 | `maj11` `b13` `b9` | 0 1 4 5 7 8 11 | 1 4 5 8 | MoreMaj | absent | `Cmaj11b13b9`: no |
| 73700 | `maj11b13b9omit3` | major11 b13 b9 omit3 | `maj11` `b13` `b9` `omit3` | 0 1 5 7 8 11 | 1 5 8 11 | MoreMaj | absent | `Cmaj11b13b9omit3`: no |
| 73800 | `maj11b13b9omit5` | major11 b13 b9 omit5 | `maj11` `b13` `b9` `omit5` | 0 1 4 5 8 11 | 1 4 5 8 11 | MoreMaj | absent | `Cmaj11b13b9omit5`: no |
| 73900 | `maj11sus2` | major11 sus2 | `maj11` `sus2` | 0 2 5 7 11 | 2 5 11 | MoreMaj | CHORD_PARTS: `maj9sus4` | `Cmaj11sus2`: no |
| 74000 | `maj11#5sus2` | major11 #5 sus2 | `maj11` `#5` `sus2` | 0 2 5 8 11 | 2 5 8 11 | MoreMaj | absent | `Cmaj11#5sus2`: no |
| 74100 | `maj11b5sus2` | major11 b5 sus2 | `maj11` `b5` `sus2` | 0 2 5 6 11 | 2 5 6 11 | MoreMaj | absent | `Cmaj11b5sus2`: no |
| 74200 | `maj11b13sus2` | major11 b13 sus2 | `maj11` `b13` `sus2` | 0 2 5 7 8 11 | 2 5 8 11 | MoreMaj | absent | `Cmaj11b13sus2`: no |
| 74300 | `maj11#5b5sus2` | major11 #5 b5 sus2 | `maj11` `#5` `b5` `sus2` | 0 2 5 6 8 11 | 2 5 6 8 11 | MoreMaj | absent | `Cmaj11#5b5sus2`: no |
| 74400 | `maj11sus9` | major11 sus9 | `maj11` `sus9` | 0 2 5 7 11 | 2 5 11 | MoreMaj | CHORD_PARTS: `maj9sus4` | `Cmaj11sus9`: no |
| 74500 | `maj11#5sus9` | major11 #5 sus9 | `maj11` `#5` `sus9` | 0 2 5 8 11 | 2 5 8 11 | MoreMaj | absent | `Cmaj11#5sus9`: no |
| 74600 | `maj11b5sus9` | major11 b5 sus9 | `maj11` `b5` `sus9` | 0 2 5 6 11 | 2 5 6 11 | MoreMaj | absent | `Cmaj11b5sus9`: no |
| 74700 | `maj11b13sus9` | major11 b13 sus9 | `maj11` `b13` `sus9` | 0 2 5 7 8 11 | 2 5 8 11 | MoreMaj | absent | `Cmaj11b13sus9`: no |
| 74800 | `7#4` | 7 #4 | `7` `#4` | 0 4 6 7 10 | 4 6 10 | Dom7 | QUALITIES: s11 `7#11` | `C7#4`: yes, same notes |
| 74900 | `9#4` | 9 #4 | `9` `#4` | 0 2 4 6 7 10 | 2 4 6 10 | Dom9 | CHORD_PARTS: `9#11` | `C9#4`: yes, same notes |
| 75000 | `5#4` | 5 #4 | `5` `#4` | 0 6 7 | 6 7 | Other | absent | `C5#4`: no |
| 75100 | `m_#4` | minor #4 | `m` `#4` | 0 3 6 7 | 3 6 7 | MoreMin | absent | `Cm#4`: no |
| 75200 | `maj7#4` | major7 #4 | `maj7` `#4` | 0 4 6 7 11 | 4 6 11 | MoreMaj | QUALITIES: M7s11 `maj7#11` | `Cmaj7#4`: yes, same notes |
| 75300 | `maj9#4` | major9 #4 | `maj9` `#4` | 0 2 4 6 7 11 | 2 4 6 11 | MoreMaj | CHORD_PARTS: `maj9#11` | `Cmaj9#4`: yes, same notes |
| 75400 | `sus4add9` | sus4 add9 | `sus4` `add9` | 0 2 5 7 | 2 5 | Other | CHORD_PARTS: `sus4(add9)` | `Csus4add9`: yes, same notes |
| 75500 | `sus4add2` | sus4 add2 | `sus4` `add2` | 0 2 5 7 | 2 5 | Other | CHORD_PARTS: `sus4(add9)` | `Csus4add2`: no |
| 75600 | `sus2add4` | sus2 add4 | `sus2` `add4` | 0 2 5 7 | 2 5 | Other | CHORD_PARTS: `sus4(add9)` | `Csus2add4`: no |
| 75700 | `sus9add4` | sus9 add4 | `sus9` `add4` | 0 2 5 7 | 2 5 | Other | CHORD_PARTS: `sus4(add9)` | `Csus9add4`: no |
| 75800 | `add11add9` | add11 add9 | `add11` `add9` | 0 2 4 5 7 | 2 4 5 | Other | CHORD_PARTS: `(add2,add4)` | `Cadd11add9`: yes, same notes |
| 75801 | `add11` | add11 | `add11` | 0 4 5 7 | 4 5 7 | MoreMaj | QUALITIES: add11 `add11` | `Cadd11`: yes, same notes |
| 75900 | `add4add2` | add4 add2 | `add4` `add2` | 0 2 4 5 7 | 2 4 5 | Other | CHORD_PARTS: `(add2,add4)` | `Cadd4add2`: yes, same notes |
| 76000 | `m_aug` | minor aug | `m` `aug` | 0 3 8 | 3 8 | MoreMin | absent | `Cmaug`: no |
| 76100 | `m_sus4` | minor sus4 | `m` `sus4` | 0 5 7 | 5 7 | MoreMin | QUALITIES: sus4 `sus4` | `Cmsus4`: no |
| 76200 | `m6sus4` | minor6 sus4 | `m` `6` `sus4` | 0 5 7 9 | 5 9 | MoreMin | CHORD_PARTS: `6sus4` | `Cm6sus4`: no |
| 76300 | `m7sus4` | minor7 sus4 | `m` `7` `sus4` | 0 5 7 10 | 5 10 | MoreMin | QUALITIES: sus7 `7sus4` | `Cm7sus4`: no |
| 76400 | `m9sus4` | minor9 sus4 | `m` `9` `sus4` | 0 2 5 7 10 | 2 5 10 | MoreMin | QUALITIES: sus9 `9sus4` | `Cm9sus4`: no |
| 76500 | `m13sus4` | minor13 sus4 | `m` `13` `sus4` | 0 2 5 7 9 10 | 2 5 9 10 | MoreMin | QUALITIES: sus13 `13sus4` | `Cm13sus4`: no |

---

## 5. Settings architecture: Preferences vs per-score House Style vs Performance vs Piano Trainer

### 5.1 The Sibelius scopes [S]
| Scope | Where | Who owns it / how it travels | Contents (exact page names) | Source |
|---|---|---|---|---|
| **Preferences** (program-wide) | File > Preferences (Ctrl+, / Cmd+,) | Per OS user on this computer; not in scores. Network-licence Windows: `Set Global Preferences` | Ultimate pages as listed: `Accessibility`, `Display`, `Files`, `Font Equivalents`, `Ideas`, `Input Devices`, `Keyboard Shortcuts`, `Language`, `Mouse`, `Music Fonts`, `Note Input`, `Paste as Cue`, `Playback`, `Saving and Exporting`, `Score Position`, `Step-time and Flexi-time`, `Textures`, `Timeline`, `Versions`, `Word Menus`, `Other`. The text says "18 pages" but names 21. Also `Appearance` (Color Theme Light/Dark) and `Status Bar` pages. First: `General`, `Input Devices`, `Note Input`, `Textures`. Artist: + `Accessibility` | Ref p.179–197 |
| **House style** (per score, exportable) | Appearance > House Style; Import / Export House Style | Saved in the score; can be exported and imported between scores. Predefined: Standard, Jazz, Keyboard, Larger notes, Lead sheet × fonts Opus / Helsinki / Reprise / Inkpen2 (+ Plantin / Times / Georgia / Arial) | Engraving Rules; text styles; symbol and notehead designs; instrument definitions and ensembles; line designs; default positions; note spacing rule; Document Setup (page and staff size); **Playback Dictionary words**; default part appearance | Ref p.743–744 |
| **Performance** (per score) | Play > Interpretation > Performance | In the score; applies to playback and MIDI/audio export | Espressivo, Rubato, Rhythmic feel, Reverb, Emphasize Meter, Ornaments, Note Durations, Grace Notes, Dynamics between keyboard staves, Hidden Items, Mixer Faders, ReWire | Ref p.641–646; bin `PERFORMANCEDIALOG` |
| **Playback configuration** | Play > Setup > Playback Devices | Per computer; a score remembers its configuration; Preferences > Playback decides whether to switch | devices, sound sets, preferred sounds, effects | Ref p.609; `PLAYBACK.md` §2 |
| **Mixer state** | Play > Setup > Mixer | In the score (volumes, pans, mutes) | staff strips, click, groups | Ref p.611–622 |
| **Live Tempo / Live Playback** data | Play tab | In the score, per note | velocities, offsets, durations, tap points | Ref p.623–635 |
| **Per-object (Inspector)** | Ctrl+Shift+I / Cmd+Shift+I | In the score, per object | `Play on pass`, Live velocity / start / duration, Fermata %, trill speed, grace note type | Ref p.631–646 |
| **Keyboard shortcut feature sets** | Preferences > Keyboard Shortcuts | Per user; shipped `.sfs` sets (e.g. `Notebook (laptop) shortcuts`, `School features`) | — | Ref p.295; bundle `Resources/en.lproj/Keyboard Shortcuts/` |

### 5.2 Piano Trainer's scopes [code]
| Scope | Where | Storage / sync | Contents | Evidence |
|---|---|---|---|---|
| App settings (one blob) | settings pages `SETTINGS_PAGES`: general, piano-sheet, connect-piano, score-editor, player, metronome, scales, progressions, intervals, chord-player, chords, chord-finder, trainers, select-toolbar, swipe-actions, lessons, tuner | localStorage `pt-settings`, `SETTINGS_VERSION = 64`; synced as a whole (`SYNCED_SAVES[0]`) | MIDI (`midi.input/device/sound`), sound (`sound.master/staves/recording/click/room`), playback (`countdown`, `speedStep`), metronome, recorder, keyboard typing, tuner A4 … | `entities/settings/model/registry.ts:3-21,51-124`; `store.ts:88-89`; `app/composition-root.ts:129-142` |
| Device-only settings | **none**: `midi.device` and `sound.*` sync between devices | — | — | `grep -rln "deviceOnly\|localOnly\|notSynced" src` = 0 |
| Per-song view state | URL search params; `PLAYER_KEPT` remembered per song in `pt-views` (synced) | synced | transpose, staves, tempo, hands, mode, swing, speedTraining … | `app/routes/player-search.ts:125-148`; `entities/views/model/store.ts:5` |
| Per-song document | piece | with the song | tempo, tempoUnit, tempoText, recording, staves (name, clef, notes), pedal, layout (page size, margins, staff size…) | `entities/piece/model/types.ts:85-122` |
| House rules (engraving / playback dictionary) | **none** | — | Verovio defaults; playback constants hard-coded in `shared/lib/schedule/*` | absent |
| Per-item overrides | marks on notes (`NoteMarks`) | with the song | articulation, ornament, dynamic, expression, pedal, swing … | `shared/lib/music/marks.ts:132-150` |

### 5.3 Mapping: where each Sibelius setting would live in Piano Trainer
| Sibelius setting (scope) | Piano Trainer home today | Proposed home (inferred) | Reason |
|---|---|---|---|
| Input Devices `Use` / `MIDI Thru` / `Echo notes when in background` (Preferences) | `midi.*`, synced | device-only (not synced) | a different machine has different ports; Sibelius keeps it per computer |
| Step-time Chords Tight/Loose (Preferences) | constant `STRUCK_TOGETHER_MS = 100` | settings page `score-editor` | personal playing habit |
| Omit Wrong Notes velocity / length / range (Preferences) | none | `score-editor` (recorder) | personal keyboard |
| Flexi-time Options (per user in Sibelius, *not documented whether per score*) | `recorder.click/tune/countIn` | `score-editor` | same as now |
| Note input preset / 4-or-5 on Keypad (Preferences) | none | `score-editor` | habit |
| Performance Espressivo / Rubato / Feel (per score) | swing in URL (per song view) + in-score swing marks | per song (piece) + per-player override in the URL | Sibelius saves it in the score; the learner may override it in the Player |
| Playback Dictionary (in the house style) | constants in `schedule/marks.ts`, `tempo-marks.ts` | one editable `PLAYBACK_DICTIONARY` table (section 9) | single source of numbers |
| Mixer volumes (per score) | global `sound.staves` by StaffId | per song (volumes and mutes per piece) + global master | Sibelius keeps them per score; a piece-specific balance should not leak into other songs |
| Score Position: follow playback line, `Move n beats early` (Preferences) | always on | settings page `player` | accompanist use |
| Repeats `Don't play repeats` / Manual order (per score) | always unfolded | per-song Player option | practising one pass |
| Keyboard shortcut feature sets (Preferences) | fixed tables | optional "Sibelius-style keys" set (section 6) | switchers |

---

## 6. Shortcuts: Sibelius defaults for note input and playback vs Piano Trainer keys

**Columns:**
- **Sibelius key:** the default feature set (Ref p.826–836).
- **Piano Trainer key:** the binding for the same function, or "—".
- **Conflict:** what the Sibelius key does in Piano Trainer.
  - **QWERTY piano** means the letter plays or writes that pitch when `keyboard.typing` is on and the pointer is fine (`shared/lib/typing-keys.ts:8-29`, `features/live-keyboard/ui/LiveKeyboard.tsx:55`).
  - "free" means the key is unused in that screen.

Piano Trainer's typing map:

| Key | A | W | S | E | D | F | T | G | Y | H | U | J | K | O | L | P | ; | ' |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Note | C | C♯ | D | D♯ | E | F | F♯ | G | G♯ | A | A♯ | B | C | C♯ | D | D♯ | E | F |

Z is an octave down and X an octave up.

### 6.1 Creating and editing notes
| # | Sibelius function | Sibelius key (Win / Mac) | Ref | Piano Trainer key | PT evidence | Conflict in Piano Trainer |
|---|---|---|---|---|---|---|
| 1 | Input Notes (caret) | N | p.826 | — | — | free (N not in the typing map) |
| 2 | Note values 32nd…whole | Keypad 1–6 | p.826 | main row 6…1 (reversed order: 1 = whole) | `shortcuts.ts:37-43` | keypad unbound; main-row digits mean a different value |
| 3 | Natural / sharp / flat | Keypad 7 / 8 / 9 | p.826 | 0 / = / − | `shortcuts.ts:53-55` | main-row 7/8/9 = 64th / rest / grace |
| 4 | Accent, staccato, tenuto | Keypad / * − (Mac = / *) | p.826 | — (palette) | `MarkKeys.tsx:81-121` | main-row `=` / `-` = sharp / flat |
| 5 | Rhythm dot | `.` | p.826 | `.` | `shortcuts.ts:57` | **same** |
| 6 | Create note by name | A–G | p.826 | — | rejected, `design/specs/score-editor.md:351` | **QWERTY piano**: A writes C, E writes D♯, D writes E, S writes D, G writes G, F writes F; B and C free |
| 7 | Repeat the previous note | R | p.302, p.831 | Shift+R | `shortcuts.ts:45` | free in the editor; R = loop in the Player |
| 8 | Rest | Keypad 0 | p.826 | 8 | `shortcuts.ts:44` | main-row 0 = natural |
| 9 | Add interval above | 1–9 (main) | p.826 | Alt+2…8 | `shortcuts.ts:154-156` | main 1–7 = note values, 8 rest, 9 grace |
| 10 | Add interval below | Shift+1–9 | p.826 | Shift+Alt+2…8 | same | Shift+2…8 = tuplets |
| 11 | Add pitch above by name | Shift+A–G | p.826 | — | — | Shift+F = fingering field |
| 12 | Tie | Keypad Enter | p.826 | `,` | `shortcuts.ts:59` | main Enter = next system |
| 13 | Start a new voice | N then Alt+2/3/4 (Option) | p.826 | Shift+V (voice 2) | `shortcuts.ts:106` | Alt+2…4 = intervals |
| 14 | Edit pitch | A–G or MIDI | p.826 | MIDI / QWERTY piano / ↑↓ | `use-score-editor.ts:176-183` | as row 6 |
| 15 | Turn into rests | Delete / Backspace | p.827 | Backspace / Delete | `shortcuts.ts:184-187` | **same** |
| 16 | Turn into individual rests | Keypad 0 | p.827 | — | — | — |
| 17 | Respell | Return (main) | p.827 | Shift+J | `shortcuts.ts:56` | Return = next system |
| 18 | Cross staff | Ctrl+Shift+↑/↓ (Cmd) | p.827 | Mod+Shift+↑/↓ | `shortcuts.ts:179` | **same** |
| 19 | Standard notehead | Alt+Shift+0 | p.827 | — | — | free |
| 20 | Change notehead | Alt+Shift+0/1/2/3… | p.827 | — | — | free |
| 21 | Next / previous notehead type | Shift+= / Shift+− | p.827 | — | — | free (Shift+= not bound) |
| 22 | Swap voices 1 and 2 | Shift+V | p.827 | Shift+V = voice 2 toggle | `shortcuts.ts:106` | similar meaning |
| 23 | Transpose dialog | Shift+T | p.827 | — | — | **Shift+T = trill** |
| 24 | Arrange | Ctrl+Shift+V (Cmd) | p.827 | — | — | free |
| 25 | Flexi-time record | Ctrl+Shift+F (Cmd) | p.826 | — (band button) | `use-player-recording.ts:58-80` | free |
| 26 | Stop Flexi-time | Space | p.826 | Space or Esc | `use-score-editor.ts:232-237` | **same** |
| 27 | Flexi-time Options | Ctrl+Shift+O (Cmd) | p.826 | — | — | free |
| 28 | Toggle QWERTY input | Alt+Shift+Q (Option) | p.827 | settings toggle `keyboard.typing` | `entities/settings/model/types.ts:72-77` | free |
| 29 | QWERTY up / down octave | X / Z | p.827 | X / Z | `typing-keys.ts:28-29` | **same** |
| 30 | QWERTY pitches A W S E D F T G Y H U J K | as listed | p.827–828 | same letters, same pitches | `typing-keys.ts:8-29` | **same** |
| 31 | Slur (extends; Space extends) | S | p.828 | Shift+S | `shortcuts.ts:67` | S = QWERTY D |
| 32 | Cresc. / dim. hairpin | H / Shift+H | p.828 | Shift+< / Shift+> | `shortcuts.ts:68-69` | H = QWERTY A |
| 33 | Clef | Q | p.828 | — (palette) | — | free |
| 34 | Key signature | K | p.828 | — (palette) | — | K = QWERTY C |
| 35 | Time signature | T | p.828 | — (palette) | — | T = QWERTY F♯ |
| 36 | Line | L | p.828 | — | — | L = QWERTY D |
| 37 | Symbol | Z | p.828 | — | — | Z = typing octave down |
| 38 | Instruments | I | p.828 | — | — | **I = cycle Replace/Insert/Chord** |
| 39 | Add bar at end | Ctrl+B (Cmd) | p.828 | Mod+Shift+Enter | `shortcuts.ts:85-91` | **Mod+B = sidebar** (`widgets/app-nav/ui/AppNav.tsx`) |
| 40 | Add single bar | Ctrl+Shift+B (Cmd) | p.828 | Alt+Enter (bar after) | `shortcuts.ts:84` | free |
| 41 | Add irregular bar | Alt+B (Option) | p.828 | — | — | free |
| 42 | Chord symbol | Ctrl+K (Cmd) | p.828 | Mod+K | `shortcuts.ts:107` | **same** (but Mod+K also = search in the rail and app nav: `EditorRail.tsx:88-89`, `AppNav.tsx:122`) |
| 43 | Rehearsal mark | Ctrl+R (Cmd) | p.828 | — | — | browser reload |
| 44 | Comment | Alt+Shift+C (Option) | p.828 | — | — | free |
| 45 | Triplet | Ctrl+3 (Cmd) | p.828 | Shift+3 | `shortcuts.ts:60-66` | Mod+3 free |
| 46 | Other tuplet | Ctrl+2–9 (Cmd) | p.828 | Shift+2…8 | same | — |
| 47 | Expression text | Ctrl+E (Cmd) | p.828 | Mod+E (free text) | `shortcuts.ts:110` | similar |
| 48 | Lyrics line 1 | Ctrl+L (Cmd) | p.829 | Mod+L | `shortcuts.ts:108` | **same** |
| 49 | Lyrics line 2 | Ctrl+Alt+L (Cmd+Option) | p.829 | — (verse chosen in the field) | — | free |
| 50 | Technique text | Ctrl+T (Cmd) | p.829 | — | — | browser new tab |
| 51 | Tempo text | Ctrl+Alt+T (Cmd+Option) | p.829 | — (palette tempo) | — | free |
| 52 | Sticky tuplets | Alt+Shift+K (Option) | p.305 | — | — | free |
| 53 | Lock duration | Alt+Shift+L (Option) | p.304 | — | — | free |
| 54 | Grace note from a selected note | `;` | p.304 | 9 / Shift+9 | `shortcuts.ts:46-52` | `;` = QWERTY E |
| 55 | Pitch up/down (diatonic) | ↑ / ↓ | p.302 | ↑ / ↓ | `shortcuts.ts:182` | **same** |
| 56 | Octave up/down | Ctrl+↑/↓ (Cmd) | p.302 | Mod+↑/↓ | `shortcuts.ts:180` | **same** |
| 57 | Semitone | Shift+PgUp/PgDn (Mac also Ctrl+↑/↓) | p.302 | Shift+↑/↓ | `shortcuts.ts:181` | Shift+↑/↓ (Sibelius: extend by a staff) |
| 58 | Equivalent Chord Text | Ctrl+Shift+K (Cmd) | p.832 | — | — | **Mod+Shift+K = Roman numeral** |
| 59 | Revoice Chord Diagram | Ctrl+Alt+Shift+K | p.832 | — | — | free |
| 60 | Voice 1/2/3/4/All | Alt+1/2/3/4/5 (Option) | p.832 | Shift+V | — | **Alt+2…4 = add interval**; Alt+1…4 = app-nav place jumps (`AppNav.tsx:90-117`) |
| 61 | Flip | X | p.831 | — | — | X = typing octave up |
| 62 | Hide or Show | Ctrl+Shift+H (Cmd) | p.832 | — | — | free |
| 63 | Undo / Redo | Ctrl+Z / Ctrl+Y (Cmd) | p.831 | Mod+Z / Mod+Shift+Z, Ctrl+Y | `shortcuts.ts:146-147` | **same** |
| 64 | Undo History / Redo History | Ctrl+Shift+Z / Ctrl+Shift+Y | p.831 | Mod+Shift+Z = redo | `shortcuts.ts:146` | **Mod+Shift+Z means redo, not history** |
| 65 | Cut / Copy / Paste | Ctrl+X / C / V (Cmd) | p.831 | Mod+X / C / V | `shortcuts.ts:140,148` | **same** |
| 66 | Repeat selection | R | p.831 | Shift+R | `shortcuts.ts:45` | free |
| 67 | Delete bars | Ctrl+Backspace (Mac Cmd+Backspace) | p.831 | Mod+Backspace | `shortcuts.ts:92-97` | **same** |
| 68 | Select previous / next note | ← / → | p.832 | ← / → caret | `shortcuts.ts:164-169` | **same** |
| 69 | Previous / next bar | Ctrl+← / → (Cmd) | p.832 | Mod+← / → | `shortcuts.ts:168` | **same** |
| 70 | Select note in chord | Alt+↑ / ↓ (Option) | p.832 | Alt+↑ / ↓ | `shortcuts.ts:177` | **same** |
| 71 | Extend by a note | Shift+← / → | p.834 | Shift+← / → | `shortcuts.ts:164-169` | **same** |
| 72 | Extend by a bar | Ctrl+Shift+← / → (Cmd) | p.834 | Shift+Mod+← / → | `shortcuts.ts:168` | **same** |
| 73 | Extend to start / end of score | Ctrl+Shift+Home / End (Cmd) | p.834 | Shift+Home / End | `shortcuts.ts:170-173` | modifier differs |
| 74 | Select All | Ctrl+A (Cmd) | p.834 | Mod+A (whole staff) | `shortcuts.ts:149` | scope differs |
| 75 | Select None | Esc | p.834 | Esc | `shortcuts.ts:188-189` | **same** |
| 76 | Go To Bar | Ctrl+Alt+G / Cmd+Option+G | p.833 | Mod+G | `shortcuts.ts:150` | Sibelius Ctrl+G = Find Next |
| 77 | Go To Page | Ctrl+Shift+G (Cmd) | p.833 | — | — | free |
| 78 | Zoom in / out | Ctrl+= / − (Cmd) | p.833 | Mod+= / − | `shared/ui/PageCanvas.tsx:144-157` | **same** |
| 79 | 100 % zoom | Ctrl+1 (Cmd) | p.833 | Mod+0 | same | Mod+1 free |
| 80 | Fit page zoom | Ctrl+0 (Cmd) | p.833 | — | — | **Mod+0 = 100 %** |
| 81 | System break | Return (main) | p.834 | Mod+Enter | `shortcuts.ts:98` | Return = next system |
| 82 | Page break | Ctrl+Return (Cmd) | p.834 | — | — | **Mod+Enter = system break** |
| 83 | Keypad layouts | F7–F12 | p.836 | — | — | free |
| 84 | Next Keypad layout | Keypad + | p.836 | — | — | free |
| 85 | Back to first Keypad layout | F7 / Shift-+ (Win), Keypad − (Mac) | p.836 | — | — | free |
| 86 | Keypad show/hide | Ctrl+Alt+K (Cmd+Option) | p.835 | — | — | free |
| 87 | Keyboard window show/hide | Ctrl+Alt+B (Cmd+Option) | p.835 | toolbar "Piano keys" | `EditorToolbar.tsx:59-111` | free |
| 88 | Panorama | Shift+P | p.835 | — | — | **Shift+P = pedal down** |
| 89 | Switch score / part | W | p.836 | — | — | W = QWERTY C♯ |
| 90 | Inspector | Ctrl+Shift+I (Cmd) | p.836 | — | — | browser dev tools |
| 91 | Print | Ctrl+P (Cmd) | p.836 | Mod+P | `EditorToolbar.tsx:30-32` | **same** |
| 92 | Preferences | Ctrl+, (Cmd) | p.836 | Mod+, (Settings) | `AppNav.tsx:198-215` | **same** |
| 93 | Engraving Rules | Ctrl+Shift+E (Cmd) | p.835 | — | — | free |
| 94 | Document Setup | Ctrl+D (Cmd) | p.834 | — | — | browser bookmark |

### 6.2 Playback
| # | Sibelius function | Sibelius key (Win / Mac) | Ref | Piano Trainer key | PT evidence | Conflict in Piano Trainer |
|---|---|---|---|---|---|---|
| 95 | Play / Stop | Space | p.831 | Space (Player and editor) | `player-keys.ts:4`; `use-score-editor.ts:243-255` | **same** |
| 96 | Replay | Ctrl+Space / Option+Space | p.831 | — | — | free |
| 97 | Play From Selection | P | p.831 | — | — | P = QWERTY D♯ (editor) |
| 98 | Play at Half-speed | Shift+Space | p.594 | — | — | free |
| 99 | Loop Selection | Alt+P / Option+P | p.594 | R (Player) | `player-keys.ts:9` | free |
| 100 | Rewind / fast-forward | `[` / `]` | p.831 | ← / → step (Player) | `player-keys.ts:5-6` | **editor `[` / `]` = repeat barlines** (`shortcuts.ts:99-104`) |
| 101 | Back / forward one frame | Shift+[ / Shift+] | p.831 | — | — | free |
| 102 | Stop playback | Esc (Mac also Cmd+.) | p.831 | Space | — | **Esc = clear loop / close (Player)** |
| 103 | All Notes Off | Shift+O | p.831 | — | — | free |
| 104 | Move Playback Line to Start | Ctrl+[ / Cmd+[ | p.831 | Home | `player-keys.ts:10` | Mod+[ = browser back (Mac) |
| 105 | Move Playback Line to End | Ctrl+] / Cmd+] | p.831 | — | — | Mod+] = browser forward (Mac) |
| 106 | Move Playback Line to Selection | Y | p.831 | — | — | Y = QWERTY G♯ |
| 107 | Go to Playback Line | Shift+Y | p.831 | — | — | free |
| 108 | Live Playback on/off | Ctrl+Alt+Shift+L / Cmd+Option+Shift+L | p.831 | — | — | free |
| 109 | Mixer show/hide | M | p.831 | — | — | free (M not in the typing map) |
| 110 | Hit Points | Alt+Shift+P / Option+Shift+P | p.831 | — | — | n/a |
| 111 | Transport (Playback) panel | Ctrl+Alt+Y / Cmd+Option+Y | p.835 | — | — | free |
| 112 | Video panel | Ctrl+Alt+V / Cmd+Option+V | p.836 | — | — | n/a |
| 113 | Faster / slower | not a default shortcut (tempo slider) | p.594 | ↑ / ↓ ±5 % (Listen) | `player-keys.ts:7-8` | PT+ |
| 114 | Loop end ± a bar / to the ends | — | — | Shift+← / →, Shift+Home / End | `player-keys.ts:11-14` | PT+ |

---

## 7. Gap table summary

Counts are rows from sections 1–6. "Gap" means a Sibelius item with no Piano Trainer equivalent. n/a (guitar, video, ReWire, transposing instruments) is excluded.

| Area | Rows compared | Same | Different | Gap / absent in PT | PT ahead | n/a or open | Biggest gaps |
|---|---|---|---|---|---|---|---|
| Keypad layouts 1–6 (§1.1–1.6) | 96 keys (18 + 17 + 17 + 17 + 16 + 11) | 46 have a PT equivalent (most without a key; 2 with the same key: `.` dot and voice behaviour) | — | 45 | 0 | 5 keys not documented (layout 5); 9 layout-6 items with an undocumented key | numeric-keypad entry; breve / 128th / 256th / 512th / long; triple dot; cue size; bracketed notehead; manual beaming; 4–5 stroke tremolo; buzz roll; up/down-bow; short and long fermata; Tie Into; one-key "remove all"; quarter tones; cautionary control; jazz articulations; 4-bar repeat |
| Other note-input keys (§1.7) | 22 | 4 identical (cross staff, ↑↓, octave, QWERTY piano) | 13 | 5 | 1 (Replace / Insert / Chord modes) | — | A–G entry (rejected by rule); re-input pitches; sticky tuplets; duration lock |
| MIDI / step-time / Flexi-time (§2) | 71 | 13 | 16 | 24 | 4 | 11 n/a, 3 open | tempo-following record; staccato/tenuto detection; voices on record; overdub; pedal to notation; omit-wrong-notes filters; adjustable chord window; input maps / MIDI learn; chord-symbol input does not advance |
| Playback / mixer / transport / export (§3) | 70 | 14 | 28 | 17 | 6 | 5 n/a | Espressivo / Rubato / Emphasize Meter; half-mute; pan; Replay; half-speed key; fermata stops the timeline; poco/molto rit. targets; appoggiatura on the beat; audio export of songs; per-item Play on pass |
| Chord types (§4.4) | 767 | 155 typed strings give the same notes | 16 typed strings give other notes | 482 types with a pitch set PT cannot name | chord playback, voicings | 3 without pitches; 21 not tested | omit3/omit5 types, sus2/4, add13, dim9–13, many altered 11th/13th types |
| Chord suffix elements (§4.2) | 45 | 34 read | 2 read as another chord (dim9, dim11) | 9 not read | — | — | N.C., `%`, `/`, halfdim, add6/9, sus2/4, omit5, add13, dim13 |
| Chord features (§4.1) | 13 | 3 | 5 | 4 | 1 | — | completion; Equivalent Chord Text; Respell; N.C. |
| Settings scopes (§5) | 8 Sibelius scopes | — | — | 2 (house rules / playback dictionary; device-only scope) | per-song view memory | — | device-only MIDI and audio settings; one editable playback dictionary |
| Shortcuts (§6) | 114 | 23 identical keys | 36 functions bound to a different PT key | 55 functions without a PT key | 2 | — | 26 Sibelius keys that do something else in PT: 14 QWERTY-piano / typing letters, 12 others (Shift+T, Shift+P, I, Mod+B, Mod+Shift+K, Mod+Shift+Z, Mod+0, Mod+Enter, `[` `]`, Esc, Alt+2–4) |

---

## 8. Ranked missing flows (present in Sibelius, absent or partial in Piano Trainer)

Ranked by value for a piano learner who records and edits, then by effort (low effort first among equals). This ranking is my judgement (inferred).

| # | Flow | Sibelius reference | Piano Trainer touchpoint | Why it matters | Effort |
|---|---|---|---|---|---|
| F1 | **Fermata stops the timeline** (extend 1.5× / long 1.75× / short 1.25×, optional gap %, every staff waits) | Ref p.639, p.656 | `shared/lib/schedule/marks.ts:72-87` (note ×1.5 only); tempo integration `shared/lib/schedule/tempo-marks.ts` | Hymns and children's pieces end on fermatas; today the other hand keeps going | low |
| F2 | **Rit./accel. word targets and line length** (molto rit 50 %, rit 75 %, poco rit 90 %, poco accel 110 %, accel 133 %, molto accel 150 %; end of line = end of change; curve Early / Late / Linear) | Ref p.638–639 | `shared/lib/schedule/tempo-marks.ts:3-70` (single 0.75 / 1.25 over 2 beats) | Endings sound mechanical; "poco rit." equals "molto rit." | low |
| F3 | **Pedal from a recording into notation** (keep controller messages; Renotate uses the pedal to prolong notes) | Ref p.347–348, p.351 | `entities/take/model/quantise.ts:35-57`; `features/score-editor/model/take-edits.ts:45-54` | Piano recordings lose every pedal mark | low–medium |
| F4 | **Staccato / tenuto detection on record** (shorter than 35 % → staccato, longer than 110 % → tenuto) | Ref p.351 | `quantise.ts:41` (minimum one grid step) | Played staccato becomes short notes plus rests | medium |
| F5 | **Omit wrong notes** (velocity threshold; minimum length 10 ticks = 10/256 quarter; pitch range) | Ref p.336 | `features/record-take/model/take-of.ts:38-81`; `shared/api/midi/parse-message.ts:36` | Ghost notes from brushed keys pollute takes | low |
| F6 | **Adjustable step-time chord window** (Tight … Loose) | Ref p.336 | `features/score-editor/model/keys-played.ts:9` (`STRUCK_TOGETHER_MS = 100`) | Beginners spread chords over more than 100 ms | low |
| F7 | **Mixer half-mute ("music minus one") and pan** (unmuted → half → muted) | Ref p.614, p.621 | `features/practice/mix.ts:6-27`; `widgets/player-setup/ui/AudioPanel.tsx:39-126` | Hear the hand being practised quietly instead of not at all | low |
| F8 | **Replay and one-key half speed** (Ctrl/Option+Space; Shift+Space) | Ref p.594–595, p.831 | `widgets/practice-player/model/player-keys.ts:3-16`; `use-player-shortcuts.ts:22-64` | The core practice loop: play from the same point again, slowly | low |
| F9 | **Espressivo and Rubato levels** (Meccanico … Molto; Espressivo 2) | Ref p.641–642 | `shared/lib/schedule/schedule.ts:158-261` (no shaping); `marks.ts:45-67` (rubato word inert) | Example playback sounds robotic; the levels are a ready-made UI | high |
| F10 | **Emphasize Meter** (pitched Light / Medium / Heavy; beat 1 strongest, beat 3 a little less in 4/4) | Ref p.645 | `schedule.ts` velocity path; `shared/lib/schedule/velocity.ts` | Cheap musicality gain | low |
| F11 | **Appoggiatura on the beat** (takes half of an undotted note; undotted value of a dotted note; several share equally) | Ref p.645–646 | `schedule/marks.ts:46,89-94` (`GRACE = 0.06 s` before the beat) | Classical repertoire plays wrong | low |
| F12 | **Record into multiple voices + Overdub** | Ref p.350, p.352 | `take-edits.ts:15-36` (top note only, replace) | Polyphonic pieces; adding the second hand later | high |
| F13 | **Chord symbols: N.C., `%`, repeat slash, "/E" reusing the previous chord; Space advances after a MIDI chord** | Ref p.541–543 | `shared/lib/music/chord-symbol.ts:58-85`; `keys-played.ts:26-44` | Lead sheets need N.C.; MIDI chord entry stalls on one beat | low |
| F14 | **Equivalent Chord Text / Respell Chord Symbol cycles** | Ref p.543–544 | `chord-symbol.ts`; `shared/lib/music/chord-quality.ts:257` (`qualitySpellings` holds the aliases) | Aliases exist already, so a cycle command is cheap | low |
| F15 | **Live Tempo** (tap the tempo by computer key, MIDI key or pedal; Calibrate; count-in 1 bar; beat multiples on) | Ref p.622–629 | `shared/lib/tap-tempo.ts:1-22`; `features/practice/transport.ts` | "Conduct" the accompaniment | high |
| F16 | **Flexi-time tempo following while recording** (Flexibility of tempo None … ; default Low) | Ref p.345, p.349 | `features/record-take/model/recorder.ts:47-148` | Learners cannot hold a click | high |
| F17 | **Automatic hand split on record** (Automatic vs Fixed split point) | Ref p.351 | `take-edits.ts:15-25`; `widgets/take-roll/ui/TakeRoll.tsx:22-64` | Crossing hands, wide arpeggios | medium |
| F18 | **Play on pass per item (up to 8) and "Don't play repeats"** | Ref p.661–664 | `shared/lib/music/bar-marks.ts:1-136`; `pages/player/model/use-player.ts:110` | Dynamics differing per pass; practise one pass | medium |
| F19 | **Audio export of a song** (WAV 16-bit 44.1 kHz; MP3) | Ref p.144–145 | `shared/api/audio/web-audio.ts:713-758` (`bounce` exists, used only by `widgets/chord-player/ui/ChordPlayer.tsx:545-566`) | Teachers sending practice tracks; the code path exists | low |
| F20 | **MIDI export with performance baked in** (swing, articulation lengths, fermatas; PPQ 256) | Ref p.155 | `shared/lib/schedule/performance-midi.ts:23-172` | Exported MIDI ignores swing and staccato | medium |
| F21 | **Input maps / MIDI learn for transport** (e.g. CC21 rew, CC22 ffwd, CC23 stop, CC24 start, CC25 record) | Ref p.338–343; `../playback-and-midi/midi-input-maps.json` | `shared/api/midi/parse-message.ts:8-15` | Page-turn and play pedals | medium |
| F22 | **Numeric keypad as an alternative duration set** (Sibelius 4-layout or Finale 5-layout) | Ref p.298, p.826 | `pages/score-editor/model/shortcuts.ts:36-112` (no `Numpad*` codes) | Desktop users with a keypad; no conflict with the piano letters | low |
| F23 | **Re-input pitches** (keep the rhythm, replay new pitches) | Ref p.305–306 | `features/score-editor/model/notes.ts:116-140` | Writing exercises from one rhythm | medium |
| F24 | **Sticky tuplets and duration lock** (Alt+Shift+K; Alt+Shift+L) | Ref p.304–305 | `features/score-editor/model/state.ts:82` (tuplet toggle) | Triplet-heavy passages | low |
| F25 | **Device-only settings scope** (MIDI device, thru and audio not synced) | Ref p.179 (Preferences per computer) | `app/composition-root.ts:129-142`; `entities/settings/model/registry.ts` | A laptop and a desktop have different keyboards | medium |
| F26 | **One editable playback dictionary** (words → tempo / dynamic / effect) | Ref p.646–660 | `schedule/marks.ts:18-47`, `tempo-marks.ts:3-7` | One table instead of scattered constants (see §9) | low |

---

## 9. Ready-to-use values (TypeScript-ready; for the doc only, not written into `src/`)

Each constant cites its source. "proposal" marks values the manual does not give.

```ts
// ── Sibelius 26.8 values, exact unless marked. Ref p.N = manual PDF page marker. ──

/** Ref p.631, p.155: 256 ticks per quarter (MIDI export PPQN 256). Piano Trainer uses 480 (performance-midi.ts). */
export const SIBELIUS_TICKS_PER_QUARTER = 256

/** Ref p.641–642. Order = the dialog's order. Default 'espressivo'; Espressivo 2 on for new scores. */
export const ESPRESSIVO_LEVELS = ['meccanico', 'senzaEspressivo', 'pocoEspressivo', 'espressivo', 'moltoEspressivo'] as const
export const ESPRESSIVO_LABELS = {
  meccanico: 'Meccanico', senzaEspressivo: 'Senza Espressivo', pocoEspressivo: 'Poco Espressivo',
  espressivo: 'Espressivo', moltoEspressivo: 'Molto Espressivo',
} as const
export const DEFAULT_ESPRESSIVO = 'espressivo'

/** Ref p.642. Default 'meccanico'; the manual recommends 'rubato'. Amounts are not documented. */
export const RUBATO_LEVELS = ['meccanico', 'senzaRubato', 'pocoRubato', 'rubato', 'piuRubato', 'moltoRubato'] as const
export const RUBATO_LABELS = {
  meccanico: 'Meccanico', senzaRubato: 'Senza Rubato', pocoRubato: 'Poco Rubato',
  rubato: 'Rubato', piuRubato: 'Più Rubato', moltoRubato: 'Molto Rubato',
} as const
export const DEFAULT_RUBATO = 'meccanico'

/**
 * Swing as the first note's share of a beat pair.
 * Ref p.643: Triplet swing / Notes inégales exactly 2:1. Ref p.652: Dictionary example 160:96 ticks of 256.
 * Dotted eighths = 3:1 (inferred from the name). Heavy swing "> 2:1" (exact value not documented).
 * Piano Trainer today: SWING_SHARE straight 1/2, light 3/5, medium 2/3, hard 3/4 (shared/lib/schedule/swing.ts:6-11).
 */
export const SIBELIUS_SWING_SHARE = {
  straight: 1 / 2,
  dictionaryExample: 160 / 256, // 0.625 = 5:3  (Ref p.652)
  tripletSwing: 2 / 3,          // 2:1          (Ref p.643)
  notesInegales: 2 / 3,         // 2:1          (Ref p.643)
  dottedEighths: 3 / 4,         // 3:1          (inferred)
} as const
/** Ref p.652: second-subdivision emphasis in the dictionary example. */
export const SWING_SECOND_NOTE_EMPHASIS = 1.05

/** Ref p.642–643: Espressivo 2 rhythmic feels with the stated tempo ranges (bpm). */
export const RHYTHMIC_FEELS = [
  { id: 'straight', label: 'Straight' },
  { id: 'balladSwing', label: 'Ballad swing', bpm: [60, 100] },
  { id: 'bebop', label: 'Bebop', bpm: [120, 260] },
  { id: 'cool', label: 'Cool', bpm: [60, 180] },
  { id: 'dottedEighths', label: 'Dotted eighths' },
  { id: 'fastBop', label: 'Fast Bop', bpm: [260, 360] },
  { id: 'hardBop', label: 'Hard Bop', bpm: [120, 260] },
  { id: 'heavySwing', label: 'Heavy Swing', bpm: [60, 180] },
  { id: 'jazzWaltz', label: 'Jazz Waltz' },
  { id: 'lightWaltz', label: 'Light Waltz' },
  { id: 'viennaWaltz', label: 'Viennese Waltz' },
  { id: 'lightSwing', label: 'Light swing', bpm: [180, 220] },
  { id: 'minuet', label: 'Minuet' },
  { id: 'neoBop', label: 'Neo-bop', bpm: [120, 260] },
  { id: 'notesInegales', label: 'Notes Inégales' },
  { id: 'swingSixteenths', label: 'Swing sixteenths' },
  { id: 'tripletSwing', label: 'Triplet swing' },
] as const

/** Ref p.638–639: final tempo as a share of the initial tempo, reached at the end of the line. Curve default not documented. */
export const TEMPO_LINE_TARGET = {
  'molto rit.': 0.5, 'molto rall.': 0.5,
  'rit.': 0.75, 'rall.': 0.75,
  'poco rit.': 0.9, 'poco rall.': 0.9,
  'poco accel.': 1.1,
  'accel.': 1.33,
  'molto accel.': 1.5,
} as const
export const TEMPO_LINE_CURVES = ['early', 'late', 'linear'] as const

/** Ref p.652: Tempo, Tempo Scale and Reset Tempo dictionary entries. */
export const TEMPO_WORDS_BPM = { Allegro: 120, Lento: 60 } as const
export const TEMPO_SCALE = { Slower: 0.9, Faster: 1.1 } as const
export const TEMPO_RESET = {
  'A tempo': 'previousTempoMarking',
  'Come prima': 'startOfMovementOrSection',
  'Tempo primo': 'startOfMovementOrSection',
} as const

/** Ref p.656: fermata = extend the written duration n times (+ optional gap % of the written duration). */
export const FERMATA_EXTEND = { fermata: 1.5, longFermata: 1.75, shortFermata: 1.25 } as const
/** Ref p.639: Inspector examples: Extend 200 % on a whole note = 8 quarters; Add gap 25 % on a whole note = 1 quarter. */

/** Ref p.655–656: articulation effects (Dictionary defaults). */
export const ARTICULATION_EFFECT = {
  staccato: { durationPct: 50 },
  accent: { dynamicPct: 150 },
  downBow: { dynamicPct: 110 /* "slightly shorter", amount not documented */ },
} as const

/** Ref p.658: breath mark never shortens a note below 60 % of its notated duration. */
export const BREATH_MIN_DURATION_PCT = 60

/** Ref p.637–638: trills. */
export const TRILL = { notesPerSecond: 12, diatonic: true, startOnUpperNote: false } as const

/** Ref p.645–646: grace notes. */
export const GRACE_NOTE_TYPES = [
  { id: 'acciaccatura', label: 'acciaccatura - Before the beat' },
  { id: 'appoggiatura', label: 'appoggiatura - On the beat, rhythmic' },
  { id: 'shortAppoggiatura', label: 'short appoggiatura - On the beat, arhythmic' },
] as const
/** An appoggiatura takes half of an undotted main note; before a dotted note it takes the undotted value. */
// Ref p.645: dotted quarter → quarter (grace) + eighth (main), so a dotted main note gives 2/3 of its length.
export const appoggiaturaShare = (mainTicks: number, dotted: boolean): number =>
  dotted ? (mainTicks * 2) / 3 : mainTicks / 2

/** Ref p.645: Performance defaults for new scores. */
export const PERFORMANCE_DEFAULTS = {
  useEspressivo2: true,
  espressivo: 'espressivo',
  rubato: 'meccanico',
  rhythmicFeel: 'straight',
  emphasizeMeterPitched: 'light',     // 'light' | 'medium' | 'heavy'
  emphasizeMeterUnpitched: 'medium',
  unslurredNotesPct: 100,
  playTiesBetweenVoices: true,
  alsoPlayGapsAfterSectionEnds: true,
} as const

/**
 * Dynamics → MIDI velocity. Sibelius does not print its dictionary numbers (Ref p.637: only "ff = maximum").
 * PROPOSAL (evenly spaced), next to Piano Trainer's current effective velocities for a staff note
 * (gainVelocity(0.17 × LEVEL), computed from shared/lib/schedule/velocity.ts:9 and marks.ts:18).
 */
export const DYNAMIC_VELOCITY_PROPOSAL = { ppp: 16, pp: 33, p: 49, mp: 64, mf: 80, f: 96, ff: 112, fff: 127 } as const
export const PT_EFFECTIVE_VELOCITY_TODAY = { ppp: 60, pp: 68, p: 80, mp: 88, mf: 96, f: 107, ff: 117, fff: 126 } as const

/** Ref p.613–614, p.621: Mixer. */
export const MIXER = { defaultVolume: 95, max: 127, muteCycle: ['unmuted', 'halfMuted', 'muted'] as const } as const

/** Ref p.635: new Live Playback data. */
export const LIVE_PLAYBACK_DEFAULTS = { velocity: 80, startOffsetTicks: 0 /* duration = notated ticks */ } as const

/** Ref p.336, p.351: MIDI input filters and Flexi-time recommended defaults. */
export const FLEXI_TIME_DEFAULTS = {
  adjustRhythms: true,
  minimumNoteValue: 16,          // sixteenth note
  flexibilityOfTempo: 'low',     // 'none' | … (other level names not documented)
  introductionBars: 1,
  notateStaccato: true, staccatoWhenShorterThanPct: 35,
  notateTenuto: true, tenutoWhenLongerThanPct: 110,
  recordIntoMultipleVoices: true, // inferred (Ref p.352 "by default … splits the notes into two voices")
  tupletDetection: { 3: 'simple' /* or 'moderate' */, 6: 'simple' /* "maybe 6 as well" */ },
  removeRestsBetweenNotesOnDrumStaves: true,
} as const
export const OMIT_WRONG_NOTES_DEFAULTS = {
  pitchRangeEnabled: false,
  minimumLengthTicks: 10,        // of 256 per quarter ≈ 3.9 % of a quarter; at 120 bpm ≈ 19.5 ms
  minimumVelocity: null,         // not documented
} as const
export const TUPLET_DETECTION_LEVELS = ['none', 'simple', 'moderate', 'complex'] as const
export const EDIT_AUDITION_VELOCITY = 100 // Ref p.335

/** Ref p.594–595, p.831: transport shortcuts (Win / Mac). */
export const SIBELIUS_TRANSPORT_KEYS = {
  playStop: { win: 'Space', mac: 'Space' },
  replay: { win: 'Ctrl+Space', mac: 'Option+Space' },
  playFromSelection: { win: 'P', mac: 'P' },
  halfSpeed: { win: 'Shift+Space', mac: 'Shift+Space' },
  loopSelection: { win: 'Alt+P', mac: 'Option+P' },
  rewind: { win: '[', mac: '[' },          // 0.2 s per press
  fastForward: { win: ']', mac: ']' },
  toStart: { win: 'Ctrl+[', mac: 'Cmd+[' },
  toEnd: { win: 'Ctrl+]', mac: 'Cmd+]' },
  lineToSelection: { win: 'Y', mac: 'Y' },
  goToLine: { win: 'Shift+Y', mac: 'Shift+Y' },
  stop: { win: 'Esc', mac: 'Esc' /* also Cmd+. */ },
  allNotesOff: { win: 'Shift+O', mac: 'Shift+O' },
  mixer: { win: 'M', mac: 'M' },
  flexiTimeRecord: { win: 'Ctrl+Shift+F', mac: 'Cmd+Shift+F' },
  livePlayback: { win: 'Ctrl+Alt+Shift+L', mac: 'Cmd+Option+Shift+L' },
} as const
export const REWIND_STEP_SECONDS = 0.2

/** Ref p.541: the 45 suffix elements Sibelius accepts when typing chord symbols (exact order of the manual's grid, column by column). */
export const SIBELIUS_CHORD_SUFFIX_ELEMENTS = [
  'halfdim', 'add6/9', 'sus2/4', 'omit5', 'omit3', 'maj13', 'add13', 'maj11', 'dim13',
  'dim11', 'maj9', 'add9', 'maj7', 'dim9', 'dim7', 'sus9', 'sus4', 'add4',
  'sus2', 'add2', 'maj', 'dim', '6/9', 'aug', 'alt', 'b13', '#11',
  '13', '11', '#9', 'b9', 'b6', '#5', 'b5', '#4', 'nc',
  '9', '7', '6', '5', '4', '2', 'm', '/', '%',
] as const
/** Of these, Piano Trainer's parser does not read: (see §4.2) */
export const PT_UNREAD_SIBELIUS_ELEMENTS = ['halfdim', 'add6/9', 'sus2/4', 'omit5', 'add13', 'dim13', 'nc', '/', '%'] as const
/** …and reads as a different chord: dim9 → m9♭5, dim11 → m11♭5 (Sibelius: diminished-7th based, 0 2 3 6 9 / 0 2 3 5 6 9). */

/** ../library-data/chord-types.json: chord type counts per complexity group (767 total). */
export const SIBELIUS_CHORD_COMPLEXITY_COUNTS = {
  Common: 108, MoreMin: 71, Dom7: 145, Other: 60, MoreMaj: 235, Dom9: 37, Dom13: 73, Dom11: 38,
} as const

/** Quantize values. Sibelius Flexi-time has no grid (Ref p.345: "no need to specify a quantization unit");
 *  Renotate Performance takes a "Quantization unit" (values not documented, Ref p.347).
 *  Piano Trainer: SIMPLE_GRIDS 1/4, 1/8, 1/16, 1/8-triplet; COMPOUND_GRIDS dotted 1/4, 1/8, 1/16 (quantise.ts:7-17);
 *  review choices 1/4, 1/8, 1/16, 1/4-triplet, 1/8-triplet, default 1/8 (review.ts:14-25). */
export const SIBELIUS_MINIMUM_NOTE_VALUE_DEFAULT = 16

/** Ref p.617; local prefs keys: click sounds. */
export const CLICK = {
  firstBeat: 'unpitched.wood.high.woodblock',
  otherBeats: 'unpitched.wood.low.woodblock',
  subdivideBeats: true,              // e.g. 6/8 clicks eighths (Ref p.346)
  stressIrregularBeatGroups: true,   // e.g. 7/8 (Ref p.346)
} as const

/** Ref p.827–828: Sibelius's QWERTY piano, identical to Piano Trainer's TYPING keys A…K (shared/lib/typing-keys.ts:8-29). */
export const SIBELIUS_QWERTY_PIANO = {
  KeyA: 0, KeyW: 1, KeyS: 2, KeyE: 3, KeyD: 4, KeyF: 5, KeyT: 6, KeyG: 7, KeyY: 8, KeyH: 9, KeyU: 10, KeyJ: 11, KeyK: 12,
  octaveUp: 'KeyX', octaveDown: 'KeyZ', toggle: 'Alt+Shift+Q',
} as const

/** Ref p.826 + bin Keypad table: first layout (Sibelius 4-arrangement), as KeyboardEvent.code. */
export const SIBELIUS_KEYPAD_LAYOUT_1 = {
  Numpad1: { value: 32 }, Numpad2: { value: 16 }, Numpad3: { value: 8 },   // 1–3 inferred from grid order
  Numpad4: { value: 4 }, Numpad5: { value: 2 }, Numpad6: { value: 1 },
  Numpad7: { accidental: 0 }, Numpad8: { accidental: 1 }, Numpad9: { accidental: -1 },
  Numpad0: 'rest', NumpadDecimal: 'dot', NumpadEnter: 'tie',
  NumpadDivide: 'accent', NumpadMultiply: 'staccato', NumpadSubtract: 'tenuto', // Windows positions
  NumpadAdd: 'chordInputTool',
} as const
```

