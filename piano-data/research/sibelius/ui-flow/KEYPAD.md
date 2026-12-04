# Sibelius 26.8 — Keypad

Machine-readable twin: [`keypad.json`](keypad.json). Citation: "Reference p.N" = printed page (PDF page = N+56).

## Layout of the panel

| Part | Content | Source |
|---|---|---|
| Title bar | "Keypad"; double-click resets size; Minimize Keypad button (upper-right) collapses to the floating button | exact, Reference pp.235, 243 |
| Top bar | Delete, Undo, Redo buttons | exact (binary keypad strings), Reference p.14 mentions Undo/Redo "at the top of the Keypad" |
| Tab row | six tabs: Common notes (F7), More notes (F8), Beams/tremolos (F9), Articulations (F10), Jazz Articulations (F11), Accidentals (F12) | exact, Reference p.238; tab names = binary strings keypad_palette1–6 |
| Key grid | 4 columns mirroring the Mac numeric keypad: Clear = / * · 7 8 9 – · 4 5 6 + · 1 2 3 Enter · 0 . | exact, Reference p.235 + images p.237 |
| Voice row | Voice 1 (Blue), Voice 2 (Green), Voice 3 (Orange), Voice 4 (Pink), All (Light Blue). First supports 2 voices | exact, Reference p.241 |

## Position → command mapping

*exact* (binary command table, category Keypad (all)): each on-screen position is a command, so the key works whatever the layout.

| Mac key | Windows key | Position command (keyword) |
|---|---|---|
| Clear | NumLock (Windows: not used) | — (Clear = Esc, deselect; inferred) |
| = | / | `keypad_/(windows)_=(mac)` |
| / | * | `keypad_*(windows)_/(mac)` |
| * | - | `keypad_-(windows)_*(mac)` |
| 7 | 7 | `keypad7` |
| 8 | 8 | `keypad8` |
| 9 | 9 | `keypad9` |
| - | - (Mac only, COMM_NUMPADMAC) | `keypad_-(mac)` |
| 4 | 4 | `keypad4` |
| 5 | 5 | `keypad5` |
| 6 | 6 | `keypad6` |
| + | + | `keypad_+` |
| 1 | 1 | `keypad1` |
| 2 | 2 | `keypad2` |
| 3 | 3 | `keypad3` |
| Enter | Enter | `keypad_enter` |
| 0 | 0 | `keypad0` |
| . | . | `keypad_.` |

## Layout 1 — Common notes (F7)

*exact*: contents from Reference pp.237–239 images, cross-checked with the binary icon order; display names from the binary string table.

| Mac key | Content (exact name) | Command keyword | Cmd id | Source |
|---|---|---|---|---|
| Clear | Escape / deselect | — | — | Reference p.237 |
| = | Accent | `accent` | 392 | Reference p.237 |
| / | Staccato | `staccato` | 393 | Reference p.237 |
| * | Tenuto | `tenuto` | 394 | Reference p.237 |
| 7 | Natural | `natural` | 405 | Reference p.237 |
| 8 | Sharp | `sharp` | 406 | Reference p.237 |
| 9 | Flat | `flat` | 404 | Reference p.237 |
| - | Pitch Correction Tool (keyboard: First keypad layout) | `keypad_pitchcorrect` | 492 | Reference p.237 |
| 4 | Quarter note (crotchet) | `quarter_note` | 416 | Reference p.237 |
| 5 | Half note (minim) | `half_note` | 417 | Reference p.237 |
| 6 | Whole note (semibreve) | `whole_note` | 418 | Reference p.237 |
| + | Chord Input Tool (keyboard: Next keypad layout) | `keypad_chordtool` | 491 | Reference p.237 |
| 1 | 32nd note (demisemiquaver) | `32nd_note` | 420 | Reference p.237 |
| 2 | 16th note (semiquaver) | `16th_note` | 419 | Reference p.237 |
| 3 | Eighth note (quaver) | `8th_note` | 421 | Reference p.237 |
| Enter | Tie | `tie` | 457 | Reference p.237 |
| 0 | Rest | `rest` | 446 | Reference p.237 |
| . | Rhythm dot | `rhythm_dot` | 426 | Reference p.237 |

## Layout 2 — More notes (F8)

*exact*: contents from Reference pp.237–239 images, cross-checked with the binary icon order; display names from the binary string table.

| Mac key | Content (exact name) | Command keyword | Cmd id | Source |
|---|---|---|---|---|
| Clear | Escape / deselect | — | — | Reference p.237 |
| = | Appoggiatura | `appoggiatura` | 981 | Reference p.237 |
| / | Acciaccatura | `acciacatura` | 982 | Reference p.237 |
| * | Pre-bend note | `prebend_note` | 463 | Reference p.237 |
| 7 | 512th note | `512th_note` | 449 | Reference p.237 |
| 8 | Double whole note (breve) | `double_whole_note` | 424 | Reference p.237 |
| 9 | Long | `long` | 425 | Reference p.237 |
| - | Pitch Correction Tool (keyboard: First keypad layout) | `keypad_pitchcorrect` | 492 | Reference p.237 |
| 4 | 64th note (hemidemisemiquaver) | `64th_note` | 423 | Reference p.237 |
| 5 | 128th note | `128th_note` | 422 | Reference p.237 |
| 6 | 256th note | `256th_note` | 448 | Reference p.237 |
| + | Chord Input Tool (keyboard: Next keypad layout) | `keypad_chordtool` | 491 | Reference p.237 |
| 1 | Bracket notehead | `bracket_notehead` | 462 | Reference p.237 |
| 2 | Double dot | `double_dot` | 427 | Reference p.237 |
| 3 | Triple dot | `triple_dot` | 428 | Reference p.237 |
| Enter | Cue size (on/off) | `toggle_cue_size` | 447 | Reference p.237 |
| 0 | Bar Rest | `bar_rest` | 369 | Reference p.237 |
| . | Slide | `slide` | 461 | Reference p.237 |

## Layout 3 — Beams/tremolos (F9)

*exact*: contents from Reference pp.237–239 images, cross-checked with the binary icon order; display names from the binary string table.

| Mac key | Content (exact name) | Command keyword | Cmd id | Source |
|---|---|---|---|---|
| Clear | Escape / deselect | — | — | Reference p.237 |
| = | Start secondary beam | `start_sub_beam` | 434 | Reference p.237 |
| / | No beam | `no_beam` | 438 | Reference p.237 |
| * | Stemlet | `stemlet` | 3293 | Reference p.237 |
| 7 | Start beam | `start_beam` | 435 | Reference p.237 |
| 8 | Middle of beam | `mid_beam` | 436 | Reference p.237 |
| 9 | End beam | `end_beam` | 437 | Reference p.237 |
| - | First keypad layout | `keypad_first_layout` | 389 | Reference p.237 |
| 4 | 16 tremolos | `16_tremolos` | 443 | Reference p.237 |
| 5 | 32 tremolos | `32_tremolos` | 444 | Reference p.237 |
| 6 | Buzz roll (Z on stem) | `buzz_roll` | 445 | Reference p.237 |
| + | Next keypad layout | `keypad_next_layout` | 390 | Reference p.237 |
| 1 | 2 tremolos | `2_tremolos` | 440 | Reference p.237 |
| 2 | 4 tremolos | `4_tremolos` | 441 | Reference p.237 |
| 3 | 8 tremolos | `8_tremolos` | 442 | Reference p.237 |
| Enter | Tremolo with next note | `tremolo_with_next_note` | 439 | Reference p.237 |
| 0 | Feathered beam accel. | `feathered_beam_accel` | 3304 | Reference p.237 |
| . | Feathered beam rit. | `feathered_beam_rit` | 3305 | Reference p.237 |

## Layout 4 — Articulations (F10)

*exact*: contents from Reference pp.237–239 images, cross-checked with the binary icon order; display names from the binary string table.

| Mac key | Content (exact name) | Command keyword | Cmd id | Source |
|---|---|---|---|---|
| Clear | Escape / deselect | — | — | Reference p.237 |
| = | Custom articulation 1 (blank by default) | `custom_articulation1` | 458 | Reference p.237 |
| / | Custom articulation 2 (blank by default) | `custom_articulation2` | 459 | Reference p.237 |
| * | Custom articulation 3 (blank by default) | `custom_articulation3` | 460 | Reference p.237 |
| 7 | Wedge | `wedge` | 395 | Reference p.237 |
| 8 | Marcato | `marcato` | 396 | Reference p.237 |
| 9 | Staccatissimo | `staccatissimo` | 397 | Reference p.237 |
| - | First keypad layout | `keypad_first_layout` | 389 | Reference p.237 |
| 4 | Plus | `plus` | 398 | Reference p.237 |
| 5 | Up-bow | `upbow` | 399 | Reference p.237 |
| 6 | Down-bow | `downbow` | 400 | Reference p.237 |
| + | Next keypad layout | `keypad_next_layout` | 390 | Reference p.237 |
| 1 | Fermata (pause) | `pause` | 391 | Reference p.237 |
| 2 | Tri-pause | `tripause` | 401 | Reference p.237 |
| 3 | Square pause | `squarepause` | 402 | Reference p.237 |
| Enter | Tie Into | `tie_into` | 932 | Reference p.237 |
| 0 | Remove articulations | `remove_articulation` | 450 | Reference p.237 |
| . | Harmonic circle | `harmonic_circle` | 403 | Reference p.237 |

## Layout 5 — Jazz Articulations (F11)

*exact*: contents from Reference pp.237–239 images, cross-checked with the binary icon order; display names from the binary string table.

| Mac key | Content (exact name) | Command keyword | Cmd id | Source |
|---|---|---|---|---|
| Clear | Escape / deselect | — | — | Reference p.237 |
| = | Arpeggio | `arpeggio` | 3288 | Reference p.237 |
| / | Arpeggio Up | `arpeggio_up` | 3289 | Reference p.237 |
| * | Arpeggio Down | `arpeggio_down` | 3290 | Reference p.237 |
| 7 | Scoop | `scoop` | 3284 | Reference p.237 |
| 8 | Fall | `fall` | 3285 | Reference p.237 |
| 9 | Doit | `doit` | 3292 | Reference p.237 |
| - | First keypad layout | `keypad_first_layout` | 389 | Reference p.237 |
| 4 | 4 bar Repeat Bar | `repeat_4_bars` | 3280 | Reference p.237 |
| 5 | Plop | `plop` | 4568 | Reference p.237 |
| 6 | (empty) | — | — | Reference p.237 |
| + | Next keypad layout | `keypad_next_layout` | 390 | Reference p.237 |
| 1 | Repeat Bar | `repeat_bar` | 3278 | Reference p.237 |
| 2 | 2 bar Repeat Bar | `repeat_2_bars` | 3279 | Reference p.237 |
| 3 | (empty) | — | — | Reference p.237 |
| Enter | (empty) | — | — | Reference p.237 |
| 0 | (empty) | — | — | Reference p.237 |
| . | (empty) | — | — | Reference p.237 |

## Layout 6 — Accidentals (F12)

*exact*: contents from Reference pp.237–239 images, cross-checked with the binary icon order; display names from the binary string table.

| Mac key | Content (exact name) | Command keyword | Cmd id | Source |
|---|---|---|---|---|
| Clear | Escape / deselect | — | — | Reference p.237 |
| = | Double sharp | `double_sharp` | 407 | Reference p.237 |
| / | Double flat | `double_flat` | 408 | Reference p.237 |
| * | (empty) | — | — | Reference p.237 |
| 7 | Natural | `natural` | 405 | Reference p.237 |
| 8 | Sharp | `sharp` | 406 | Reference p.237 |
| 9 | Flat | `flat` | 404 | Reference p.237 |
| - | First keypad layout | `keypad_first_layout` | 389 | Reference p.237 |
| 4 | Natural sharp | `natural_sharp` | 409 | Reference p.237 |
| 5 | Quarter sharp | `quarter_sharp` | 410 | Reference p.237 |
| 6 | Quarter flat | `quarter_flat` | 411 | Reference p.237 |
| + | Next keypad layout | `keypad_next_layout` | 390 | Reference p.237 |
| 1 | Natural flat | `natural_flat` | 412 | Reference p.237 |
| 2 | Three quarter sharp | `three_quarter_sharp` | 413 | Reference p.237 |
| 3 | Three quarter flat | `three_quarter_flat` | 414 | Reference p.237 |
| Enter | Bracket accidental | `bracket_accidental` | 415 | Reference p.237 |
| 0 | Remove accidentals | `remove_accidental` | 451 | Reference p.237 |
| . | Suppress auto cautionary accidental | `suppress_auto_cautionary_accidental` | 3306 | Reference p.237 |

## Behaviours

| Behaviour | Detail | Source | Tag |
|---|---|---|---|
| Selection reflects state | buttons of the selected note light up; tabs of other layouts light blue if the note has properties on them | Reference p.239 | exact |
| Toggle | clicking or pressing a key toggles the property on the selection | Reference p.239 | exact |
| Voice colour highlight | keypad selections highlight in the colour of the voice being edited | Reference p.242 | exact |
| Layout switching | tabs; F7–F12; + next layout; – or F7 first layout (– / + act as layout keys only via keyboard on layouts 1–2, where the mouse buttons are Pitch Correction / Chord Input) | Reference pp.238–239 | exact |
| 0 key | "non-things": rests or remove articulations/accidentals | Reference p.239 | exact |
| Pitch Correction Tool | press-and-drag: up raise, down lower, left flatten, right sharpen; Option-drag left/right = quarter-tone | Reference p.240 | exact |
| Chord Input Tool | click adds a third above; press-and-drag as Pitch Correction to choose the added pitch | Reference pp.240–241 | exact |
| Resizable | drag edges/corners; double-click title bar resets; commands keypad_larger / keypad_smaller / keypad_default_size | Reference p.243 | exact |
| Floating Keypad button | Minimize Keypad button collapses the panel to a draggable floating button; Preferences > Display > Minimize Keypad to floating button | Reference pp.235–236 | exact |
| Alternative arrangement | Preferences > Note Input > "To enter a quarter note (crotchet) type" = 5 on Keypad (Finale-style: 128th…breve on one layout). Exact key map not documented. | Reference p.242 | exact (option), mapping not documented |
| Tier greying | features not in the licensed tier (First/Artist) are greyed on the keypad (e.g. stemlets, feathered beams) | Reference p.236 images | inferred from images |
| Feature flags | /Sibelius/Application/HybridKeypad, LegacyKeypad, ResizableKeypad, KeypadCustomArticulations, KeypadSwipeNoteInput; View > Panels > Legacy Keypad exists | binary strings | exact strings, behaviour inferred |

## Laptop mapping

With the "Notebook (laptop) shortcuts" set, keypad positions are on the main keyboard (*exact*, decoded .sfs; Reference p.239):

| Position command | Laptop key(s) |
|---|---|
| '/' (Windows) or '=' (Mac) on keypad (`keypad_/(windows)_=(mac)`) | = (keypad) |
| '*' (Windows) or '/' (Mac) on keypad (`keypad_*(windows)_/(mac)`) | / (keypad) |
| '-' (Windows) or '*' (Mac) on keypad (`keypad_-(windows)_*(mac)`) | * (keypad) |
| 7 on keypad (`keypad7`) | Option+Q; 7 (keypad); 7 |
| 8 on keypad (`keypad8`) | Option+W; 8 (keypad); 8 |
| 9 on keypad (`keypad9`) | Option+E; 9 (keypad); 9 |
| '-' (Mac only) on keypad (`keypad_-(mac)`) | - (keypad); Option+R |
| 4 on keypad (`keypad4`) | Option+A; 4 (keypad); 4 |
| 5 on keypad (`keypad5`) | Option+S; 5 (keypad); 5 |
| 6 on keypad (`keypad6`) | Option+D; 6 (keypad); 6 |
| '+' on keypad (`keypad_+`) | Option+F; + (keypad) |
| 1 on keypad (`keypad1`) | Option+Z; 1 (keypad); 1 |
| 2 on keypad (`keypad2`) | Option+X; 2 (keypad); 2 |
| 3 on keypad (`keypad3`) | Option+C; 3 (keypad); 3 |
| Enter on keypad (`keypad_enter`) | Option+V; Enter (keypad) |
| 0 on keypad (`keypad0`) | 0 (keypad); 0 |
| '.' on keypad (`keypad_.`) | . (keypad); . |
| Common notes (`keypad_palette1`) | F7 |
| More notes (`keypad_palette2`) | F8 |
| Beams/tremolos (`keypad_palette3`) | F9 |
| Articulations (`keypad_palette4`) | F10 |
| Jazz Articulations (`keypad_palette5`) | F11 |
| Accidentals (`keypad_palette6`) | F12 |

## Discrepancies

| Item | Detail | Tag |
|---|---|---|
| Image captions | Reference p.237 captions the first three images "Articulation (F10)", "Jazz (F11)", "Accidentals (F12)" although they show Common notes / More notes / Beams. Mapping here is by content. | exact (content), caption error inferred |
| Preferences path | Reference p.236 says "Preferences > Tool Windows > Minimize Keypad to floating button" then "> Display"; the option is on the Display page in 26.8 (.ui file) | exact |
| macOS F-keys | F7–F12 are system media keys by default on macOS; remap in System Settings | exact, Reference p.242 |
