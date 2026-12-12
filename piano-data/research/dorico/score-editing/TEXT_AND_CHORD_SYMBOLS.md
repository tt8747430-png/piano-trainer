# Dorico 6 — text and chord symbols on the score

How text is entered, styled, stored and moved, and how chord symbols are typed, drawn, placed and transposed.

Tags as in `SELECTION.md`. Option defaults are cited from `../options/ENGRAVING_OPTIONS.md` and `../options/LAYOUT_OPTIONS.md` ("E opts") and `../midi-and-staff/d6-note-input.json` ("E opts D6"). **I (manual)** marks behaviour known from Dorico's published manual and not found in the bundle.

---

## Part A. Text

### A1. Four kinds of text

| Kind | What it is | Created by | Belongs to | Tag |
|---|---|---|---|---|
| **Staff text** | A text event at a rhythmic position on one staff; shows in that staff's layouts | ⇧X (`NoteInput.CreateText?ParagraphStyleID=paragraph.defaulttext`) | the staff and position (an event in the flow) | E keys; E bin `TextEvent`, `CreateTextEventAction` |
| **System text** | A text event that belongs to the whole system: drawn above the top staff (and wherever system objects are shown) in every layout | ⇧⌥X (`NoteInput.CreateSystemText`) | the flow, not a staff | E keys; E strings "Change Text to System Text" (`Edit.ChangeStaffTextToSystemText`); I (placement from Dorico's system-object positions) |
| **Text in a text frame** | Paragraphs on a page or a page template: titles, composer, headers, page numbers, free blocks | Engrave mode, Frames tool › Insert Text Frame; double-click a text frame to type | the layout's page or page template | E strings `FramesPanel`; E bin `TextFrameCanvas`, `TextFrameChainDefinition` |
| **Tokens** | Fields like `{@projectTitle@}`, `{@page@}`, `{@flowTitle@}`, `{@layoutName@}` inside text frames, filled from Project Info | Text editor › Insert Token | text frames | `../library-data/MASTER_PAGES_AND_TEXT_STYLES.md`; E strings "Insert Token", "Flow Info", "Current Date", "Project Save Date" |

Other text-like items are their own objects with their own styles: lyrics, tempo, rehearsal marks, playing techniques, dynamics, bar numbers, staff labels, chord symbols. Each uses a **paragraph style** (e.g. `paragraph.barnumbers.score`, `paragraph.stafflabels`). `../library-data/MASTER_PAGES_AND_TEXT_STYLES.md` §Paragraph styles.

### A2. Typing text (the text editor)

| # | Rule | Tag |
|---|---|---|
| A2.1 | ⇧X opens an in-place rich-text editor at the selection or caret. Return starts a new line inside the text; Esc or clicking away commits it. | E keys; I (manual) |
| A2.2 | A floating controls popover sits over the editor: **Paragraph Style**, **Character Style**, **Font Style**, size in **pt**, **Underline**, **Overline**, **Strikethrough**, **Subscript**, **Superscript**, **Justify** (alignment). | E strings `TextEditControlsPopover` |
| A2.3 | Keys inside the editor: ⌘B bold, ⌘I italic, ⌘U underline, ⌘⇧. bigger, ⌘⇧, smaller, ⌥X converts a code point to or from Unicode | E keys (context `kTextEditor`) |
| A2.4 | Insert: Token, Music Text... (music symbols in text), Non-Breaking Space, Narrow Non-Breaking Space, Thin Space, Hair Space | E strings |
| A2.5 | Edit existing text: select it and Return or double-click; "Edit Text" | E strings; E bin `EventEdit.EditExistingOrEnterStepTimeInput` |
| A2.6 | Right-click inside the editor shows a text menu (one for text events, one for text frames) | E bin `kTextEditorTextEventContextMenu`, `kTextEditorTextFrameContextMenu` |
| A2.7 | Copying text puts it on the clipboard in a chosen format | E prefs `generalPreferences.textFormatForClipboard = 1` |
| A2.8 | Fonts missing on the machine are flagged and replaced | E bin `TextEventMissingFontVisitor` |

### A3. Styling: paragraph styles and character styles

| # | Rule | Tag |
|---|---|---|
| A3.1 | **Paragraph styles** (Library › Paragraph Styles...) set the whole text item: Name, Parent (styles inherit), Font, Style, Size (absolute pt or **staff-relative**: "%1pt relative to 12pt text"), Size in parts, Letter spacing, Word spacing, Stretch, Baseline shift, Text decorations (underline, overline, strikethrough, sub/superscript), Foreground and Background color, Alignment (Left, Center, Right, Justify; "Inside Edge"/"Outside Edge" for facing pages), First line indent, Indentation, Leading, Gap after paragraph, Border with thickness and padding (left/right/top/bottom), Placement (Above/Below), Staff-relative, Avoid collisions, "Align with systemic barline if at start of system". Buttons: New, New from Selection, Delete, Save as Default, Reset to Factory. | E strings `EditTextStylesDialog` |
| A3.2 | **Character styles** (Library › Character Styles...) apply to a run of characters inside a text item, on top of its paragraph style | E strings "Character Styles", `TextEditControlsPopover` "Character Style"; E bin `CharacterStyleEntity` |
| A3.3 | **Font styles** (Library › Font Styles...) are named fonts used by the engraving (e.g. "Text Font", "Music Text Font"); paragraph styles refer to them | E strings "Font &Styles..."; E bin `Engrave.EditFontStyles` |
| A3.4 | "Change Paragraph Style..." applies another paragraph style to selected text items; Filter › "Text Using Paragraph Style..." selects by style | E strings |
| A3.5 | Defaults: Default Text = Academico, staff-relative 12 pt, left | `../library-data/MASTER_PAGES_AND_TEXT_STYLES.md` |
| A3.6 | Styles live in the project's library and can be saved as defaults for new projects | E strings "Save as Default"; E bin `ScoreLibraryCollection<ParagraphStyleEntity…>` |

### A4. Text item properties (Properties panel, group Text)

| Label (property ID) | Meaning | Tag |
|---|---|---|
| Above or Below (`kTextEventAboveOrBelow`) | Placement relative to the staff | E bin |
| Erase background (`kTextErasure`) with Left/Right/Top/Bottom padding | White box behind the text | E bin labels |
| Border (`kTextBorder`), Border thickness, Border style (`kTextBorderStyle`) | Box around the text | E bin |
| Avoid collisions (`kTextAvoidCollisions`) | Off lets text overlap other items | E bin |
| Hide (`kTextHide`) | Hidden but kept | E bin |
| Align with system start (`kTextAlignWithSystemStart`) | Snap to the systemic barline at a system start | E bin; E bin `TextEventSystemStartAligner` |
| Per-staff X offset, Per-staff Y offset | System text can be offset differently on each staff where it shows | E bin labels |
| Offsets X/Y (Engrave) | Graphical position | E bin; I |
| Engraving defaults | 2.5 spaces from the staff, avoid collisions on, erasure padding 1/4 space, border 1/8 space, minimum padding 1/2 space | E opts `textOptions` |

### A5. Moving text

| Mode | How | Tag |
|---|---|---|
| Write | ⌥←/→ moves it to another rhythmic position (by the grid); ⌥N/⌥M to another staff; F flips above/below | E keys |
| Engrave | Drag or ⌥-arrows; changes offsets only; collisions with other items are avoided unless switched off (`TextEventCollisionAvoider`) | E keys; E bin |
| Text frames | Frames tool: drag, resize, lock to margins; properties: padding, show border, border thickness and colour, fill colour, vertical alignment, left/centre/right tab stops (`kTextFramePadding` … `kTextFrameRightTabStop`) | E strings; E bin |
| Text flows | A frame's text can come from a named **text flow** shared by several frames: "Create Text Flow and Use in Frame", "Set Text Flow Contents", "Set Text Frame Chain to Default Content" | E strings; E bin `TextFrameContentSourceDefinition` |

### A6. How text is stored

| Item | Stored as | Tag |
|---|---|---|
| Staff/system text | A `TextEvent` in the flow's event stream (system text in the global stream), content as rich text with a paragraph style ID; local properties per layout and frame chain | E bin `IO19TextEventDefinition`, `SetTextEventContentAction`; `../data-model/DATA_MODEL.md` §4.2–4.5 |
| Frame text | `TextFramePropertiesDefinition` + a content source (a text flow or a token string) on a page template or page override | E bin `IO29TextFramePropertiesDefinition`, `IO32TextFrameContentSourceDefinition` |
| Styles | `ParagraphStyleEntity`, `CharacterStyleEntity`, font styles in the project library | E bin |

---

## Part B. Chord symbols

### B1. Entering

| # | Rule | Tag |
|---|---|---|
| B1.1 | ⇧Q opens the chord-symbol popover at the selection or caret (`NoteInput.StartChordSymbolInput`). Type a chord, then move on; the popover stays open for the next one. | E keys; E strings "Advance Chord Symbol Input", "Continue Chord Symbol Input" |
| B1.2 | Moves inside the popover (exact labels): **Next Beat / Previous Beat**, **Next Bar / Previous Bar**, **Next Note / Previous Note**, **Next Grid Position / Previous Grid Position**, **Next Note or Grid Position / Previous…**, **Next Chord Symbol / Previous Chord Symbol**, **Row Above / Row Below**, **End Chord Symbol Input**. | E bin enum (`kNextBeat` … `kEndInput`) and labels |
| B1.3 | Keys for B1.2: Space advances to the next beat or note, Tab to the next bar, ⇧ reverses; Return ends | I (manual); the bindings are inside the popover, not in `keycommands_en.json` |
| B1.4 | Play a chord on a MIDI keyboard while the popover is open; it is recognised and entered. After a MIDI chord the popover advances to the next beat by default, or stays open ("Keep popover open"). A chord is collected for 100 ms. | E opts D6 `chordInputOptions.allowChordsToBeInputViaMIDI = true`, `chordSymbolMIDIInputNavigationBehaviour = kNextBeat`; E strings `MIDIInputOptionsWidget`; E prefs `chordSymbolInputDeadTimeMs = 100` |
| B1.5 | MIDI chords also give modal chords | E opts D6 `allowModalChordsToBeInputViaMIDI = true` |
| B1.6 | Input locality: a chord symbol can be entered for one player only or for all (global); ⌥Return inverts | E bin `NoteInput.SetPopOverItemInputLocality.ChordSymbolEntryInputLocality`, `PopoverEntryInvertInputLocality`; I (key) |
| B1.7 | Chord symbol regions (slash regions where the player improvises) | E strings "Create Chord Symbol Region"; Filter "Chord Symbol Regions" |
| B1.8 | Generate chord symbols from selected notes (dialog: Always / Every bar / Never, advanced options) and generate notes from chord symbols | E strings `GenerateChordSymbolsFromNotesDialogForm`, "Generate Notes from Chord Symbols in Selection..."; "Paste Chord Symbols as Notes" |

### B2. Typing grammar

| # | Rule | Tag |
|---|---|---|
| B2.1 | Root: a letter A–G, then `b`/`#` (also `bb`, `x`). Lower case is accepted. | I (manual) |
| B2.2 | Quality: nothing = major; `m`, `min`, `-` minor; `maj`, `ma`, `M`, `^`, `t` major seventh; `dim`, `o` diminished; `halfdim`, `ø`, `m7b5` half-diminished; `aug`, `+` augmented; `sus`, `sus2`, `sus4`. | `halfdim` E bin (parser string); rest I (manual) |
| B2.3 | Extensions and alterations: `7 9 11 13`, `6/9`, `b9 #9 #11 b13 b5 #5`, `add9`, `add2`, `omit3`, `no3`, `nothird`, `alt` | `nothird`, `11maj7`, `13maj7` E bin; rest I (manual) |
| B2.4 | Altered bass: `/E` after the chord, e.g. `C/E` | I (manual); E bin constituent names `alteredbassonly…` |
| B2.5 | Polychord: two chords with a separator (`C|D`) | I (manual); E bin `chordconstituent.polychordprimary/secondary` |
| B2.6 | No chord: `nc`, `nochord`, `no chord` → N.C. | `nochord`, `no chord` E bin |
| B2.7 | Modal chord symbols: root + mode name (`ionian`, `dorian`, `phrygian`, `lydian`, `mixolydian`, `aeolian`, `locrian`, `melodic minor`, `harmonic minor`, `whole tone`, `diminished half whole`, `diminished whole half`, `octatonic …`) | E bin (mode-name strings and `kModal`) |
| B2.8 | Root only and pedal ("bass only") chord symbols | E bin `kRootOnly`, `kPedalOnly`; E strings "Root-only chord symbols", "Pedal chord symbol appearance" |
| B2.9 | The typed spelling is kept as typed; "Reset Enharmonic Spelling for Chord Symbol" returns it to Dorico's choice | E strings |
| B2.10 | Confirm dialog when a chord would be rootless | E bin `kConfirmRootlessChordSymbolMessageBox` |

### B3. Appearance

| # | Rule | Tag |
|---|---|---|
| B3.1 | One project-wide appearance from Engraving Options › Chord Symbols, set by a preset (Standard, Jazz Standards, Brandt-Roemer, Boston, New York, Indiana) and pages: Root (B/H naming, Solfège, Nashville, accidentals), Quality (how major, minor, diminished, half-diminished, augmented, sus look: e.g. "Lower case m", "Minus", "Triangle", "Circle", "Slashed circle"), Intervals, Alterations (stacked, parentheses), Altered Bass Notes (linear, stacked, diagonal), Polychords, Modal, Design (gaps, superscript offset 5/8 space, scale 65 %), Position, Transposition, Capo, Extender lines. | E strings `ChordSymbols*Options`; E bin preset names; E opts `chordSymbolEngravingOptions` |
| B3.2 | A single chord symbol's look can be overridden: Engrave › Chord Symbol Appearance... opens an editor where each component (root, quality, interval, alteration, bass) has X offset, Y offset, Scale, Italicized, Parenthesized; components can be added; Reset Scale/X/Y. Saved as a project default for that chord ("Edit Default Chord Symbol Appearances..."). When edited, engraving-option changes no longer affect it. | E strings `EditChordSymbolAppearanceWidget`, `ChordSymbolsEditDefaultsOptions` |
| B3.3 | Kerning pairs between components | E strings "Chord Symbol Kerning Pairs..."; `Resources/chordSymbolComponentKerningPairs.xml` |
| B3.4 | Font: chord symbols are built from music-font components (`comp.chordsymbol.*`) | E bin |

### B4. Position

| # | Rule | Tag |
|---|---|---|
| B4.1 | Chord symbols show above the staves of players marked in Setup mode, or "Above top staff of system" (layout option, default off) | E strings `ChordSymbolsAndDiagramsOptions`; E opts `showChordSymbolsAboveTopStaffOfSystem = false` |
| B4.2 | On a grand staff (piano): "Between staves" or "Above top staff" (default above) | E strings; E opts `positionChordSymbolsBetweenStavesOfGrandStaveInstruments = false` |
| B4.3 | Vertical: Above staff or Below staff; distance above items sticking out of the staff; ideal 1.5 spaces above; "Align chord symbols across width of system"; "Avoid collisions" | E strings `ChordSymbolsPositionOptions`; E opts `idealDistanceAboveStaff = 3/2` |
| B4.4 | Horizontal: Left, Center or Right relative to the note, chord or rest; offset when left-aligned | E strings |
| B4.5 | Per chord (properties): placement, horizontal alignment, erase background with padding, parentheses (style, scale, offsets), hidden, hide root and definition, exclude from chords-used frame, avoid collisions, extender line style/reverse/end X/Y | E bin `kChordSymbol*` (list in `ENGINE_FROM_BINARY.md` §5) |
| B4.6 | Engrave mode: drag the chord symbol; its extender line has handles | E bin `ChordSymbolDragScoreViewLiveOverlay`; E strings "Chord symbol extender line drag handles" |
| B4.7 | Collisions: chord symbols in a system are aligned and pushed clear by one pass | E bin `ChordSymbolAlignerAndCollisionAvoider` |

### B5. Visibility, transposition, capo

| # | Rule | Tag |
|---|---|---|
| B5.1 | Visibility per chord or region: Show in Full Score and Parts / Full Score Only / Parts Only; Show for All Instruments / for Rhythm Section Instruments / in Chord Symbol and Slash Regions; Hide for All Instruments | E strings |
| B5.2 | Chord symbols transpose with the layout: a transposing part shows them at written pitch. Spelling after transposition: Allow all roots (default) / disallow double accidentals / disallow double and uncommon accidentals; interval between root and altered bass kept simple | E strings `ChordSymbolsTranspositionOptions`; E opts `transposedChordSpellingPreference = kAllowAllRoots` |
| B5.3 | Capo: a second chord symbol for a capo, shown above or below the main one, or alone; transposition per player | E strings "Transposition for Capo Chord Symbols...", "Show Capo Chord Symbol Above Main" |
| B5.4 | Chord diagrams can show with or instead of the symbol; Alt+Q cycles the diagram variant, ⇧⌥Q shows all variants | E keys `EventEdit.ShowNextChordDiagramVariant`, `ShowAllChordDiagramVariantsForPlayer`; E strings |
| B5.5 | Several lines of chord symbols (up to five) | E strings "First line of chord symbols" … "Fifth line of chord symbols", "Set Chord Symbol Line Number" |

### B6. Recognition rules for MIDI input (defaults)

| Option | Default | Tag |
|---|---|---|
| Omissions | ignore in extended chords | E opts D6 `omissionsConsiderationInputPreference = kIgnoreInExtendedChords` |
| Inversions | consider played inversion | E opts D6 `ignoreInversions = false` |
| sus2 vs add2 | prefer simple | E opts D6 |
| add9 / add11 | prefer compound | E opts D6 |
| Omission vs addition | prefer omissions | E opts D6 |
| Ninths | prefer suspensions | E opts D6 |
| Augmented with seventh | prefer augmented quality | E opts D6 |
| Diminished major seventh | prefer m(maj7)b5 | E opts D6 |
| Root spelling | allow all roots | E opts D6 |
| Clean interval root ↔ altered bass | on | E opts D6 |
| Polychords | ignore inversions in polychords | E opts D6 |
