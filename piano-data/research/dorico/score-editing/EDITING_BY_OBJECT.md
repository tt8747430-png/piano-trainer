# Dorico 6 — editing each kind of object on the score

For each object kind: how it is created (popover key, panel, or note-input key), how an existing one is edited, what a Write-mode move does, what Engrave mode lets you drag, the main properties, and how it is removed or reset.

The pattern is the same for every object, which is the main lesson:
1. **Create** with the caret or a selection, from a **popover** (type a code, Return) or a **panel** button. One key per popover.
2. **Edit** by selecting it and pressing Return (`EventEdit.EditExistingOrEnterStepTimeInput`) or double-clicking: the same popover reopens with the current code. E bin: 21 `EventEdit.EditExisting*` commands (Arpeggio, BarRepeatRegion, ChordSymbolVisibilityEvent, Clef, Comment, Cue, Dynamic, Glissando, HoldOrPause, KeySignature, MIDITriggerEvent, OctaveLine, Ornament, PedalLine, PlayingTechnique, RepeatMarker, RhythmicFeel, RomanNumeral, SlashRegion, Tempo, TimeSignature, Trill).
3. **Move rhythmically** in Write mode (⌥←/→, ⇧⌥←/→ for spans).
4. **Move graphically** in Engrave mode (drag, ⌥-arrows, handles).
5. **Properties panel** for everything else; Delete removes; Reset Position / Reset Appearance undo Engrave tweaks.

Tags as in `SELECTION.md`. **I (manual)** marks popover codes known from Dorico's published manual: the bundle does not hold the popover grammars as tables (`../palettes/PALETTES.md` §C says the same), so they are not verified here.

---

## 1. Popovers and their keys (Write mode)

| Popover | Key | Creates | Code examples | Tag |
|---|---|---|---|---|
| Clef | ⇧C | clef, octave line | `treble`, `bass`, `alto`, `tenor`, `treble8ba`, `treble8va`, `treble15`, `bass8ba`, `bass15ma`, `baritone`, `soprano`, `subbass`, `invisible`; octave lines `8va`, `8vb`, `15ma` | E keys; clef codes E bin (string table beside `SetClefPositionsOperation`); octave lines I (manual) |
| Key signature | ⇧K | key | `C`, `Eb`, `f#` (lower case = minor), `atonal`, `open` | E keys; I (manual); "atonal" E bin |
| Time signature | ⇧M | meter, pick-up | `3/4`, `C`, `2+3/8`, `[2]+3/4` pick-up | E keys; I (manual) |
| Tempo | ⇧T | tempo text, metronome mark, gradual tempo | `Allegro`, `q=120`, `rit.`, `a tempo` | E keys; I (manual); 78 tempo words in `../palettes/PALETTES.md` |
| Dynamics | ⇧D | immediate and gradual dynamics | `pp`, `mf`, `sfz`, `fp`, `<`, `>`, `pp<f` | E keys; `<`/`>` E tut "Adding gradual dynamics"; others I (manual) |
| Hairpin directly | < / > (⌥⇧, / ⌥⇧. for messa di voce); ? ends | hairpin starting at the caret | — | E keys |
| Ornaments | ⇧O | trills, turns, mordents, arpeggios, glissandi, jazz | `tr`, `mordent`, `arpup`, `gliss` | E keys; I (manual) |
| Playing techniques | ⇧P | techniques | `pizz`, `arco`, `ped`, `con sord` | E keys; I (manual) |
| Holds and pauses | ⇧H | fermatas, breath marks, caesuras | `fermata`, `,` | E keys; I (manual) |
| Bars and barlines | ⇧B | insert/delete bars, barlines, bar rests | `+4`, `-2`, `||`, `|:`, `:|`, `end` | E keys; "+4q" (add time without a bar) E strings; others I (manual) |
| Repeats | ⇧R | repeat endings, segno/coda, bar repeats, slash regions | `1`, `D.C. al Fine`, `%2` | E keys; I (manual) |
| Rehearsal mark | ⇧A | rehearsal mark (letters, numbers, bar numbers) | — | E keys; E strings "Create Letters/Numbers/Bar Numbers Rehearsal Mark" |
| Text | ⇧X | staff text | free text, opens the text editor | E keys `NoteInput.CreateText?ParagraphStyleID=paragraph.defaulttext` |
| System text | ⇧⌥X | system text | free text | E keys `NoteInput.CreateSystemText` |
| Lyrics | ⇧L | lyrics, syllable by syllable | Space next word, - next syllable | E keys; I (manual) |
| Chord symbols | ⇧Q | chord symbols | see `TEXT_AND_CHORD_SYMBOLS.md` §5 | E keys `NoteInput.StartChordSymbolInput` |
| Fingering | ⇧F | fingerings | `1`, `1-2` substitution, `p i m a` | E keys; I (manual) |
| Figured bass | ⇧G | figures | `6`, `6,4`, `7,4,2` | E keys; "6,4" and "7,4,2" E strings `FiguredBassInputOptions` |
| Cue | ⇧U | cue from another player | — | E keys |
| Add/transpose notes | ⇧I | intervals above/below, transposition | `3`, `-6`, `t3` | E keys `NoteInput.ShowPopoverForTransposingOrAddingNotes`; I (manual codes) |
| MIDI trigger region | ) | | | E keys |

Popover rules:
- A popover opens at the caret or the first selected item, takes one line of text, Return creates, Esc cancels. E bin `EditPopoverWidget`, popover classes `ClefPopover`, `DynamicPopover`, `BarLinePopover`, `ChordSymbolPopover`, `CuePopover`, `FiguredBassPopover`, `FingeringPopover`.
- Custom items carry their own popover text: "Popover text:" fields in the playing-technique and custom-chord editors, with a clash warning "Popover text already used by:". E strings.
- A popover item can be input for one player or all ("input locality"); ⌥Return inverts it. E bin `PopOverItemInputLocality` (3 values), `PopoverEntryInvertInputLocality`; I (key, manual).
- With a selection of several notes, the popover result goes on each, or spans the selection for lines and hairpins. E prefs `writePreferences.createOneTrillPerSelectedNote = false`; I.
- The Notations toolbox switches between popovers and panels. Clicking a panel item with a selection adds it there, or loads the pointer to click into the score (preference "Create item at selection" / "Load pointer with item"; "Allow multiple items to be created with the mouse"). E strings `EditingPreferencesWidget`; E prefs `paletteButtonBehaviourWithSelection = 0`, `repeatedEventCreationWithMouse = false`.

## 2. Object table

| Object | Create | Write-mode edit | Engrave-mode edit | Main properties (labels) | Remove / reset | Tag |
|---|---|---|---|---|---|---|
| Note / chord | Note input (`NOTE_INPUT.md`) | Pitch, duration, position keys; Q chord mode | Voice column offset, stem, beam, accidental, dot | see `NOTE_ANATOMY_EDITING.md` | Delete → becomes implicit rest | E keys |
| Rest | Automatic; , = rest mode in input | "Rest pos." vertical position; Remove Rests | drag Y | "Rest pos.", "Force position and duration", "Allow bar rests as part of rest" | Delete hides implicit rests | E bin labels |
| Bar rest / multi-bar rest | Automatic; "Create Bar Rest" | Split Multi-bar Rest | number position "Number offset X/Y" | multirest options | — | E strings; E bin |
| Slur | S (start; ⇧S stop in input); select notes + S | ⌥←/→ moves, ⇧⌥←/→ lengthens; drag end handles | 4 handles + whole slur | direction ("Above or Below"), "Curvature type", "Number of segments", "Dash/dot" (`kSlurLineType`), thickness end/middle, "Tucking index", disable routing | Delete; Reset Appearance | E keys; E tut; E bin `kSlur*` |
| Tie | T | Scissors U, ⌥U | 2 ends + 2 control points | style, thickness, LV | Scissors | E keys; E tut |
| Tuplet | ; start, : end (e.g. `3:2` in the tuplet popover) | — | bracket ends, number | "Bracket style", "Ratio bracket type", "Max. slope", "Number X offset", "Hide ratio and bracket" | Delete (turns notes back) | E keys; E bin labels; `3:2` I (manual) |
| Beam | Automatic from meter | Beam Together, Split Beam, Make Unbeamed | 2 height handles | direction, thickness, stemlets, partial-beam direction | Reset Beaming | E strings; E bin |
| Articulation | [ ] ' { } \ &#124; " | F flips | Y offset | type, placement, hidden | press the key again (toggle) | E keys; E tut "click … to add or remove" |
| Dynamic (immediate) | ⇧D | ⌥←/→; Increase/Decrease Dynamic Intensity | drag; per-staff offsets | "Hide intensity marking", "Prefix", "Suffix", "rfz/sfz style", "Subito style", "Niente style", "Possibile style", "Text alignment", "Beat-relative position" | Delete | E strings; E bin labels |
| Hairpin | ⇧D `<` `>`; < > keys | ⇧⌥←/→ length; drag ends | start/end handles | "Hairpin open aperture", "Hairpin closed aperture", "Hairpin thickness", "Hairpin line style" (solid/dashed/dotted), "Flared end", "Niente", "Hairpin shown as continuation", "Poco a poco" | Delete | E bin labels |
| Dynamic group | automatic when entered together | Group Dynamics, Ungroup Dynamics, Remove from Group, Align Dynamics | group moves together | — | — | E strings |
| Clef | ⇧C | Edit › Clef: After Grace Notes, After Barline, Reset Clef Position, Concert/Transposing layouts | drag | "Clef after grace notes", "Show for transposition" | Delete; "Delete Initial Clefs" | E strings; E bin |
| Octave line | ⇧C `8va` | ⇧⌥←/→ length | ends, corners, angles ("Add Corner", "Make Angled", "Remove Corner/Angle") | octave shift | Delete | E strings |
| Key signature | ⇧K | Return re-edits | drag | "Tonality system", "Accidental system", "Spelling rule", cancellation naturals | Delete | E bin labels |
| Time signature | ⇧M | Return re-edits; "Group first bar as pick-up" | drag | "Irregular bar length", "Hide time signature", "Common/Cut common", "Numerator style", "Denominator style", "Use common time note grouping" | Delete | E bin labels |
| Barline | ⇧B | — | barline join handles; "Change Barline Joins" | "Hidden barline", "Barline joins all staves", "Barline at end of system" | Delete | E strings; E bin |
| Bars | ⇧B `+n`/`-n`; Delete Bars; Trim Flow; Add Bar at End of Flow | — | — | — | Delete Bars | E strings |
| Bar number | automatic | "Add Bar Number Change..." (primary/subordinate/restart/skip) | "Bar number X/Y" | "Hide bar number" | — | E strings; E bin |
| Tempo | ⇧T | ⇧⌥←/→ length for gradual | ends | "Tempo (bpm)", "Beat unit", "Text shown", "Metronome mark shown", "Is approximate", "Tempo range (bpm)", "Relative %", "Final tempo %", "Doppio", "Non troppo"… | Delete | E bin labels |
| Rehearsal mark | ⇧A | — | drag | sequence | Delete | E strings |
| Playing technique | ⇧P | ⇧⌥ lengthens its duration line; Group/Ungroup Playing Techniques | drag, line handles | "Technique Y position", "Technique placement" | Delete | E strings; E bin |
| Ornament / trill | ⇧O | ⇧⌥ trill length | trill start/end, auxiliary note | "Has trill line", "Interval above/below", "Start on upper note", "Show trill mark", speed | Delete | E bin labels |
| Arpeggio | ⇧O | — | top/bottom handles | arpeggio type, playback | Delete | E strings |
| Glissando | ⇧O | — | ends | "Glissando style", "Glissando text", "Line style" | Delete | E bin labels |
| Pedal line | ⇧P `ped`; * stops | Add Retake, Add Change to 1/4…1, Merge/Split Pedal Lines | ends, notches | "Sign at End", hook type | Delete | E keys; E strings |
| Fermata / breath / caesura | ⇧H | "Attach to barline" | drag | "Fermata duration", "Caesura appearance", "Breath mark appearance" | Delete | E bin labels |
| Lines (horizontal, vertical) | Lines panel | ⇧⌥ length | ends | "Line style", body, caps, annotation | Delete | E strings; 46 line styles in `../palettes/PALETTES.md` |
| Repeat ending | ⇧R | Create New Repeat Ending, Add To Repeat Ending | line, hook | "Hook length", "Show stop line" | Delete | E strings |
| Repeat marker (D.C., segno, coda) | ⇧R | — | drag | "Count location", repeat count offsets | Delete | E bin labels |
| Slash region / bar repeat | ⇧R | — | count position | "Count frequency", "Count appearance", "Show in first/final bar" | Delete | E bin labels |
| Cue | ⇧U | — | — | "Show other voices", "Hide rests before start/after end" | Delete | E bin labels |
| Grace note | / | — | slash | type, slash geometry | Delete | E keys; E bin |
| Fingering | ⇧F | Space advances | drag | "Finger(s)", "Substitution", "Staff-relative position", "Slur-relative position", "Cautionary", "Finger or position(s)" | Delete; Reset Fingering | E bin labels; E strings |
| Lyrics | ⇧L | Edit Line of Lyrics..., Edit Single Lyric..., Set Lyric Line Number | per-syllable X, whole-line Y; Reset Lyric Offsets | "Line number", "Syllable type", "Line placement", "Is translation", "Show verse number" | Delete | E strings; E bin labels |
| Chord symbol | ⇧Q | see `TEXT_AND_CHORD_SYMBOLS.md` | drag, extender handles | see there | Delete | — |
| Text (staff/system) | ⇧X / ⇧⌥X | see `TEXT_AND_CHORD_SYMBOLS.md` | drag | see there | Delete | — |
| Comment | ⌥C; reply ⌥R | Comments panel | — | — | Delete | E keys |
| Marker | ⇧⌥M | — | — | timecode | Delete | E keys |
| Tremolo | Edit › Tremolo (one–four strokes, Z on stem; multi-note) | — | "Tremolo Y" | — | Clear | E bin `Edit.MakeSingleNoteTremolo`, `ClearSingleNoteTremolo` |
| Ossia / extra staff | Add Staff Above/Below, Create Ossia Above/Below | — | — | — | Remove staff | E strings |
| Bracket / brace | Engrave › Bracketing panel: Insert Brace, Bracket, Sub-bracket, Sub-sub-bracket; Create Bracket and Barline Change | — | extents | — | Reset Bracketing | E strings `GraphicEditingPanelForm` |
| Note-spacing change | Note Spacing Change... | — | — | crotchet size, floor, grace/cue scale, ratio, lyrics | Delete | E strings |
| Breaks | ⇧S system break, ⇧F frame break (Engrave) | — | — | "Wait for next system break", "Wait for next frame break" | Delete; "Remove All Breaks" | E keys; E bin |
| Frames | Frames tool | — | drag edges | see `LAYOUT_ON_SCORE.md` §5 | delete frame | E strings |

## 3. Generic commands that apply to most objects

| Command | Key | Effect | Tag |
|---|---|---|---|
| Flip | F | Above ↔ below; stem/tie/slur direction | E keys `Edit.FlipItem` |
| Hide/Show Item | — | Hides the item without deleting (`Edit.ToggleHideEvent`) | E strings |
| Suppress playback | — | "Toggle Suppress Playback" | E strings |
| Colour | — | "Set Color Override" | E strings |
| Repeat | R | Repeats the selection after itself (`NoteInput.RepeatLast`) | E keys |
| Propagate Properties | — | Copies property values of the selected item to its counterparts in other layouts | E strings; I (name) |
| Link / unlink | — | "Link Elements", "Unlink Element" (linked dynamics and slurs across staves; selecting one shows the others blue) | E strings; E prefs `linkedSelectedColour` |
| Paste Special | — | Paste Into Voice, Paste Articulations, Paste Chord Symbols as Notes, Paste Explode, Paste Reduce | E strings; E bin |
