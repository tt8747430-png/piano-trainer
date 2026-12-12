# Dorico 6 — what the binary says about how the editor and engraver work

Findings from the app binary `/Applications/Dorico 6.app/Contents/MacOS/Dorico 6` (Dorico 6.2.31, universal x86_64 + arm64, ~278 MB) and its embedded resources. Behaviour and data in our own words; no decompiled code is reproduced.

**Evidence used.**
- **RTTI class names.** The binary is stripped (5 exported symbols) but keeps C++ type info: 11,664 unique class names in the `Steinberg::Steam` namespace. A class name is evidence that the concept exists and how it is split up; it is not evidence of a rule's numbers.
- **String tables in the binary**: property IDs (`k…`, about 2,800 in the property block), the Properties panel's labels, enum value names, menu labels, command IDs, theme constants.
- **QML sources embedded as text** (85 `Dorico/*.qml` resource paths; some sources readable in full, e.g. the score context menu and the Write-mode edit overlay).
- **Defaults** from the existing decoded preference and option files in `../midi-and-staff/` and `../options/`.

**Tags.** **E bin** = the name or value is in the binary. **E prefs / E opts** = default value in a decoded file. **I** = inferred from names and structure, with the reason.

**Decompilation could not be done.** The arm64 slice was thinned (`lipo -thin arm64`, 140 MB) and opened with REA's Ghidra provider (the only provider configured here; Hopper, IDA and Kuna are not installed). Ghidra's import and auto-analysis did not finish within its 330 s startup deadline with a 2 GB heap (279,920 chained pointers fixed up, analysis still running). A full analysis of a binary this size needs a persistent Ghidra project and hours, so no function bodies were read. Everything below therefore comes from names, strings, enums and QML, and rules that would need code (formulas of the spacing and collision engines) are marked **not recovered**.

---

## 1. Architecture in one paragraph

Dorico separates **content** (flows of events in event streams) from **presentation** (layouts with their own options, frames and per-layout properties) — `../data-model/DATA_MODEL.md` §1. Every edit is a **score action** (an undoable command object) built by an **edit-operation builder** and applied by a visitor; the engraver then rebuilds layout data through chains of **processors** and **services** per layout. I: from the class families `*Action` (with `ScoreActionVisitorImpl::TypeSpecificCallbackHandler<…Action>` for each), `*EditOperationBuilder`, `*Processor`/`*ProcessorFactory`, `*Service`.

| Concept | Evidence (E bin) | Reading (I) |
|---|---|---|
| Undoable actions | `CreateTextEventAction`, `SetTextEventContentAction`, `CreateSlurEventAction`, `SetHorizontalSpacingAdjustmentAction`, `SetVerticalSpacingAdjustmentsAction`, `AddLayoutMusicFrameChainDefinitionAction`, `MoveEventCompoundActionDefinition`, `UndoOrRedoToPointInHistoryCommand` | each user edit becomes one compound action → one Undo step |
| Edit builders | `MoveEventsOperationBuilder`, `CreateNoteSpacingChangeEditOperationBuilder`, `ChangeHorizontalSpacingEditOperationBuilder`, `CreateNewTextFrameEditOperationBuilder` | translate a gesture into actions |
| Clean-up after edits | `InvalidHorizontalSpacingAdjustmentsCleanupActionGenerator`, `InvalidVerticalSpacingAdjustmentsCleanupActionGenerator`, `NotationGraphCleanupActionCreator` | adjustments that no longer point at real music are removed automatically |
| Engraving passes | `IPostSpacingStaveAttachmentProcessorPhase`, `TextEventCollisionAvoiderProcessor`, `ChordSymbolAlignerAndCollisionAvoider`, `CoincidentTieEndPointMover`, `CrossStaveOrClefTieObstructionAvoider`, `HairpinContinuationApertureAdjuster` | spacing first, then attachments and collision passes per item kind |

## 2. Modes, tools and input states

| Thing | Values (E bin) | Notes |
|---|---|---|
| Window modes | Setup, Write, Engrave, Play, Print (+ `kReadMode`) | `Window.SwitchMode?WindowMode=…` |
| Engrave tools | enum `SpecialEditModeType`: `kGraphical`, `kFrame`, `kStaffSpacing`, `kGraphicSlices` and note spacing (`Edit.SetNoteSpacingEditMode`) | one tool active at a time |
| Mouse states | `MarqueeSelectionMouseState`, `DragScoreMouseState`, `DragEventWriteModeMouseState`, `DragEventEngraveModeMouseState`, `AltCopyMouseState`, `DragSpacingMouseState`, `DragFrameMouseState`, `CreateFrameMouseState`, `RulerMouseState`, `ZoomMouseState` | the press decides the state; Write and Engrave have separate item-drag states — I: Write-mode drags are rhythmic, Engrave-mode drags graphical |
| Default click-drag tool | `kMarqueeSelect` vs Hand; pref `viewPreferences.defaultMouseClickToolType = 0` | E prefs |
| Drag threshold | `generalPreferences.dragDistanceThreshold = 3.0` | E prefs |
| Write-mode edit overlay | QML `WriteModeEditOverlay`: buttons call `repitchNoteUp/Down`, `lengthenClicked`, `shortenClicked`, `moveLeftClicked`, `moveRightClicked`, and a `distance` chooser | E bin (QML text); a pointer/touch front end for the same commands as ⌥-arrows |

## 3. Live feedback while dragging

31 overlay classes draw an item while it is dragged, before the action commits (E bin `*DragScoreViewLiveOverlay` and others): Arpeggio, Beam, BracketOrBarline, ChordSymbol, DragStave, DragTacetFlow, DragVerticalSpacingFrame, Event (generic), FiguredBass, Fingering, Frame, GlissandoLine, GradualDynamic, GradualTempo, GuitarBend, GuitarPostBend, GuitarPreBend, JazzArticulation, Lyric, MarqueeSelection, NoteInput, NoteheadParenthesis, OttavaLine, PedalLine, PlayingTechnique, PointingArrow, PulsingRectangle, Ruler, SimpleScoreItem, SingleFragment, Slur, StringIndicator, Tie, Trill, Tuplet, UnbeamedStemAndFlag.

I: one overlay per item shape is how Dorico previews a drag without re-engraving the page on every mouse move; the real layout runs once on release.

## 4. How Engrave-mode graphical offsets are stored

| Rule | Evidence | Tag |
|---|---|---|
| A graphical change is a **property on the event**, never a new object. Generic offsets for any item: `kEventDx`, `kEventDy`; also `kEventCustomScale`, `kEventScale`, `kEventColour`, `kEventHide`. | E bin property IDs | E bin |
| Items with handles have one property per handle coordinate: slurs `kSlurStartXDelta`, `kSlurStartYDelta`, `kSlurEndXDelta`, `kSlurEndYDelta`, `kSlurControlPoint1XDelta`, `kSlurControlPoint1YDelta`, `kSlurControlPoint2XDelta`, `kSlurControlPoint2YDelta`; ties the same with `kTie…`; beams `kBeamStartDeltaY`, `kBeamEndDeltaY`; tuplets `kTupletBracketLeftDeltaX/Y`, `kTupletBracketRightDeltaX/Y`, `kTupletTextXOffset`; octave lines `kOttavaLineStartDeltaX`, `kOttavaLineEndDeltaX`, `kOttavaLineDeltaY`; gradual tempo `kTempoGradualStartDx/Dy`, `kTempoGradualEndDx`; playing-technique lines `kPlayingTechniqueLineStartDX/DY`, `…EndDX/DY`. | E bin | E bin |
| Values are **deltas from the engraved default** in staff spaces, so a reset just removes the property. | I: names end in `Delta`/`Dx`; units are staff spaces in decoded files (`../README.md`); Reset Position/Appearance exist as plain removals |
| Each property value has a **context** {layoutID, frameChainID} (or −1, −1 for all layouts) plus a block-instance ID and a sub-item offset. Local = one layout's one frame chain. | `../data-model/DATA_MODEL.md` §4.5; E bin `IO25PropertyContextDefinition`, labels "layoutID:", "frameChainID:", "instanceID:"; `LayoutIDWithFrameChainContextPropertiesUpdateVisitor`, `LocalPropertyContextGatherer` | E bin + decoded |
| Sub-item addressing: a property can target a rhythmic offset, a system index or a segment index inside the item (for an item split across systems) | E bin messages "Not a RhythmicLength property offset", "Not a SystemIndex property offset", "Not a SegmentIndex property offset", "Sysindex:", "Segmentindex:" | E bin; I (purpose) |
| Attachment: spanning items store start/end/intermediate attachment (`kItemStartAttachment`, `kItemEndAttachment`, `kItemIntermediateAttachment`); lines have horizontal (3 values) and vertical (4) attachment positions and an attachment policy (8 values) | E bin enums `AttachmentPolicy`, `LineHorizontalAttachmentPosition`, `LineVerticalAttachmentPosition`, `NoteAttachedLineAttachmentBehaviour` | E bin |
| Nudge sizes are named, not numbers: `kMinimumAmount`, `kATinyAmount`, `kALittle`, `kModerate`, `kALot`, `kAHugeAmount`, `kMaximumAmount` | E bin; distances **not recovered** |

## 5. Property catalogue (labels and IDs)

The Properties panel's labels sit in one block of the string table and the IDs in another; labels below are exact, the pairing to IDs is by name (I).

| Area | Labels (exact) | IDs (exact) |
|---|---|---|
| Notes | Spelling, Accidental override, Accidental column, Accidental X offset, Trad. cancellation, Accidental scale, Hide notehead, Hide rhythm dot, Notehead always black, Stem adj., Inner stem adj., Stemlet adj., Rhythm dot X, Ledger line L, Ledger line R, Voice column index, Voice column spacing offset, Voice column X offset, Split stem X offset, Single stem tremolo, Tremolo Y, Starts voice, Ends voice, Tied to event, Split durations, Forced split positions, Notehead set, Laissez vibrer tie | `kNoteSpelling`, `kNoteAccidentalOverride`, `kNoteAccidentalStackIndex`, `kNoteAccidentalDx`, `kNoteUseArchaicAccidentalCancellation`, `kNoteAccidentalCustomScale`, `kNoteHideNotehead`, `kNoteheadHideIndividualRhythmDot`, `kNoteheadAlwaysBlack`, `kNoteStemLengthDelta`, `kNoteInnerStemLengthDelta`, `kNoteRhythmDotDx`, `kNoteLedgerLineProtrusionLeft/Right`, `kNoteVoiceIndexOverride`, `kNoteVoiceColumnXOffset`, `kNoteVoiceColumnGraphicalXOffset`, `kNoteSplitStemXOffset`, `kNoteSingleStemTremolo(Dy)`, `kNoteOrRestStartsVoice/EndsVoice`, `kNoteTiedToEvent`, `kNoteSplitDurations`, `kNoteForcedSplitPositions`, `kNoteheadSetOverride`, `kNoteEndHasLVTie`, `kNoteForcedVoiceDirection`, `kNoteForcedCentreBeam`, `kNoteHideStem`, `kNoteVelocity` |
| Beams | Beam direction, Separation, Start Y offset, End Y offset, Stemlet override, Split secondary beam, Change fanned beam direction, Partial beam direction, Centered beam | `kBeamStart`, `kBeamEnd`, `kBeamNone`, `kBeamForcedDirection`, `kBeamSeparation`, `kBeamThickness`, `kBeamStartDeltaY`, `kBeamEndDeltaY`, `kBeamStemletOverride`, `kBeamSplitSecondary`, `kBeamChangeFannedBeamDirection`, `kBeamPartialBeamDirection` |
| Ties | Start X/Y, Start handle X/Y, End handle X/Y, Dash/dot, End thickness, Middle thickness | `kTieStartXDelta` … `kTieControlPoint2YDelta`, `kTieStyle`, `kTieDashOrDotSize`, `kTieGapSize`, `kTieEndThickness`, `kTieMiddleThickness` |
| Slurs | Curvature type, Number of segments, Dash gap length, Dot gap length, Editorial stroke length/thickness, Start/End pos. in tie chain, End voice | `kSlurForcedDirection`, `kSlurLineType`, `kSlurCurvatureStyle`, `kSlurNumberOfSegments`, `kSlurTuckingIndex`, `kSlurDisableRouting`, `kSlurEndThickness`, `kSlurMiddleThickness`, handle deltas (§4) |
| Articulations | Articulation duration/force/stress, Offset Y, Tenuto pos. in tie chain, Staccatissimo design, Inside slur endpoint | `kArticulationDuration`, `…DY`, `…ForcedPlacement`, `…Hidden`, `…TieChainPosition`, same for Force and Stress |
| Dynamics | Hide intensity marking, Prefix, Suffix, rfz/sfz style, Subito style, Niente style, Possibile style, Text alignment, Beat-relative position, Hairpin open/closed aperture, Hairpin thickness, Hairpin line style, Flared end, Poco a poco, Abbreviate | `kDynamicCustomTextBefore/After`, `kDynamicErasure(+paddings)`, `kDynamicBeatRelativePosition`, `kDynamicGradualChange*`, `kHairpinAppearance`, `kHairpinBarlineInteraction`, `kHairpinTextAtStartPosition` |
| Text | Above or Below, Erase background (+ L/R/T/B padding), Border, Border thickness, Border style, Avoid collisions, Hide, Align with system start, Per-staff X/Y offset | `kTextEventAboveOrBelow`, `kTextErasure*`, `kTextBorder`, `kTextBorderThickness`, `kTextBorderStyle`, `kTextAvoidCollisions`, `kTextHide`, `kTextAlignWithSystemStart` |
| Text frames | Show border, Border color, Background color, Vertical alignment, Left/Center/Right tab stop, Fit mode, Anchor X/Y | `kTextFramePadding`, `kTextFrameShowBorder`, `kTextFrameBorderThickness`, `kTextFrameBorderColour`, `kTextFrameFillColour`, `kTextFrameVerticalAlignment`, `kTextFrameLeftTabStop`, `kTextFrameCentreTabStop`, `kTextFrameRightTabStop`; graphics `kGraphicFitMode`, `kGraphicFrameAnchorPointX/Y` |
| Chord symbols | (no separate labels found; the panel reuses generic ones) | `kChordSymbolHidden`, `kChordSymbolPrimaryRootSpelling`, `kChordSymbolPrimaryAlteredBassNoteSpelling`, `kChordSymbolPrimaryExplicitAdditionsSpellings`, `kChordSymbolSecondary…` (polychord), `kChordSymbolHideRootAndDefinition`, `kChordSymbolAppearanceOverrideEntityID`, `kChordSymbolHorizontalAlignment`, `kChordSymbolMode`, `kChordSymbolEraseBackground` (+ paddings), `kChordSymbolParenthesised`, `kChordSymbolParenthesisToShow`, `kChordSymbolParenthesisStyle`, `kChordSymbolParenthesisScalePercentage`, open/closed parenthesis X offsets, `kChordSymbolPlacement`, `kChordSymbolExcludeFromChordsUsedFrame`, `kChordSymbolSetLineForIndividualChord`, `kChordSymbolLineStyleID`, `kChordSymbolLineReverse`, `kChordSymbolDurationLineEndXOffset`, `kChordSymbolDurationLineYOffset`, `kChordSymbolAvoidCollisions` |
| Tuplets | Bracket style, Ratio bracket type, Max. slope, Bracket Left/Right Delta X/Y, Number X offset, Hide ratio and bracket, Spans barline | `kTupletBracketVisibility(Type)`, `kTupletBracketCanBeAngled`, `kTupletBracketForceHorizontal`, `kTupletBracketMaximumAngle`, `kTupletRatioBracketType`, `kTupletTextContent(Type)`, `kTupletTextPosition(Type)`, `kTupletKeepTogetherAcrossBarline`, `kTupletSplitNotesBeneathTupletAtBarlines`, `kTupletTuckingIndex` |
| Tempo | Tempo (bpm), Beat unit, Text shown, Metronome mark shown, Is approximate, Tempo range (bpm), Relative %, Final tempo % | `kTempoImmediateAbsoluteTempoMicrosecs` (tempo stored as microseconds per beat, I), `…BeatUnit`, `…IsApproximate`, `…ShowMetronomeMarkFlag`, `kTempoGradualFinalTempoPercent`, `kTempoImmediateDx/Dy` |
| Rests, clefs | Rest pos., Force position and duration; Clef after grace notes, Show for transposition | `kRestPositionOnStave`, `kRestForcePositionAndDuration`, `kRestAllowBarRestsAsPartOfDivision`; `kClefForceAfterGraceNotes`, `kClefHidden`, `kClefShowForTranspositionType`, `kClefSpacingOffset` |
| Lyrics | Syllable type, Line placement, Line number, Lyric text alignment, Is translation, Line start X, Line end X, Show verse number | `kLyricSyllableType`, `kLyricLineLocation`, `kLyricLineNumber`, `kLyricTextAlignment`, `kLyricIsTranslation`, `kLyricLineStartDx`, `kLyricLineEndDx`, `kLyricShowVerseNumber`, `kLyricParagraphStyle` |
| Common to all events | colour, hide, scale, offsets, playback | `kEventColour`, `kEventHide`, `kEventCustomScale`, `kEventScale`, `kEventDx`, `kEventDy`, `kEventMuted`, `kEventMutedOnPasses`, `kEventNoPlayback`, `kEventPlayStartOffset`, `kEventPlayEndOffset` |

Property groups (Properties panel sections), enum order: see `CONTEXT_MENUS_AND_INSPECTOR.md` P3.5 (E bin, `kNotesAndRests` … `kMiscellanous`, 52 groups).

## 6. Selection and caret logic

| Rule | Evidence | Tag |
|---|---|---|
| The selection is a spec of event IDs (plus instance and sub-element IDs) that visitors read, not a range object | E bin `EventModelSelectionSpec…`, message format "(eventID:", ", instanceID:", ", subElementID:" | E bin; I |
| Engrave mode converts the Write selection into per-system fragments | E bin `EngraveModeSelectionSpecTransformer` | E bin; I |
| The caret's legal positions come from the current spacing run and the grid; up/down finds the staff above/below in the same spacing run; it skips condensed staves | E bin `CaretFindAllowedPositionsQuery`, `CaretFindFilteredAllowedPositionsQuery`, `GetCaretUpOrDownInCurrentSpacingRunQuery`, `CaretUtils::FindTopUncondensedStaveIDAtPositionQuery`, `CaretUtils::FindRhythmicPositionNearEndOfPreviousSpacingRunQuery` | E bin; I |
| Anything created with the caret visible goes at the caret | E bin `EventCreationPositionFromCaretQuery`, `EventCreationPositionFromSelectionQuery`; tutorial text | E bin |
| ⌥-arrow move = a compound "move events" action on the rhythmic grid in Write mode | E bin `MoveEventsOperationBuilder`, `MoveEventCompoundActionDefinition`; E keys `EventEdit.MoveLeft/Right` (Write) vs `EventEdit.Nudge` (Engrave) | E bin; I |
| Popovers navigate with a shared helper (next/previous beat, bar, note, grid position) | E bin `PopOverEntryNavigationHelper`, `IPopOverEntryNavigationHelper` | E bin |

## 7. Spacing engines

| Rule | Evidence | Tag |
|---|---|---|
| **Horizontal**: spacing runs over rhythmic columns; options per layout (crotchet 4 spaces, floor 8/5, grace/cue 70 %, √2 custom ratio off, lyric rods on); a **Note Spacing Change** event overrides those options from a point on in one layout; manual column adjustments are stored per layout, per position and per staff | E opts `noteSpacingOptions`; E bin `NoteSpacingChangeEvent` (`kNoteSpacingCrotchetSizeReset/NewValue`, `…FloorSize…`, `…GraceNoteSpacingScale…`, `…CueNoteSpacingScale…`, `…CustomRatio…`, `…GenerateSpacingRodsForLyrics…`), `HorizontalSpacingAdjustment(s)Definition`, `HorizontalSpacingAdjustmentPositionDefinition`, `SpacingAdjustmentForStaveDefinition`, `LayoutSpacingAdjustmentDefinition`, `FlowSpacingAdjustment(s)Definition` | E bin + E opts |
| Spacing objects get "rods" (minimum distances) e.g. for lyrics | E bin option name `generateSpacingRodsForLyrics` | E opts |
| **Vertical**: ideal gaps per staff relationship (staff/staff 6, groups 8, braced 6, ossia 4, systems 10) then justification thresholds (60 % frame, 80 % staff gaps); manual adjustments per layout/frame/system in two modes, concertina or independent | E opts `verticalStaveGapOptions`, `verticalJustificationOptions`; E bin `VerticalSpacingAdjustmentsDefinition`, `VerticalSpacingAdjustmentsLocationDefinition`, `ConcertinaVerticalSpacingAdjustmentsCalculator`, `IndependentVerticalSpacingAdjustmentsCalculator`, `SystemIndependentVerticalSpacingAdjustmentsCalculator`, enum `VerticalSpacingAdjustmentsMode` (2) | E bin + E opts |
| Gap relationships named in the engine: staff group, staff-staff group, braced staff–braced staff, ossia staff–staff, inter-system, annotation staff–staff, notation staff–tablature, braced–unbraced | E bin labels | E bin |
| **Casting off**: a page caster and a simple caster; options fix bars per system / systems per frame | E bin `PageCastingOffService`, `SimpleCastingOffService`; E opts `castingOffOptions` | E bin + E opts |
| Formulas of spacing, justification and collision avoidance | not recovered (needs decompilation) | — |

## 8. Text and chord symbol data model

| Rule | Evidence | Tag |
|---|---|---|
| Text items are `TextEvent`s with content, a paragraph style ID, and text properties (§5); system text vs staff text is which stream the event sits in | E bin `IO19TextEventDefinition`, `TextEventWrapper`, `NoteInput.CreateSystemText` vs `CreateText`, `Edit.ChangeStaffTextToSystemText` | E bin; I (stream) |
| Paragraph and character styles are library entities with IDs; text events refer to them by ID and missing styles are repaired on load | E bin `ParagraphStyleEntity`, `CharacterStyleEntity`, `FixMissingParagraphStylesInTextEventVisitor`, `FixIncorrectFontStyleNamesInTextEventsVisitor` | E bin |
| Text frames show a content source: a text flow or the default token content | E bin `TextFrameContentSourceDefinition`, `SetTextFrameContentToNewTextFlowEditOperationBuilder`, `SetTextFrameChainToDefaultContentOperationBuilder` | E bin |
| Chord symbols are `ChordSymbolEvent`s; their appearance is resolved from the project's chord-symbol appearance entities (built from components with kerning pairs), unless an override entity ID is set on the chord | E bin `ChordSymbolAppearanceEntity`, `ChordSymbolAppearanceComponentEntity`, `ChordSymbolComponentKerningPairsEntity`, `kChordSymbolAppearanceOverrideEntityID` | E bin |
| A chord symbol is analysed into constituents: whole chord, description without altered bass, altered bass only, polychord primary/secondary | E bin `chordconstituent.*` strings | E bin |
| Spellings are stored separately from the chord (root, altered bass, explicit additions), so transposition can respell | E bin `kChordSymbolPrimaryRootSpelling` etc. | E bin; I |
| Qualities known to the engine: major, minor, diminished, augmented, no third, root only, pedal only, modal; maj11/maj13 kinds | E bin `kMajor`, `kMinor`, `kDiminished`, `kAugmented`, `kNoThird`, `kRootOnly`, `kPedalOnly`, `kModal`, `kMaj11`, `kMaj13` | E bin |
| Chord symbol visibility is its own event type (regions of show/hide by instrument kind and layout kind) | E bin `kChordSymbolVisibilityEvent`, enum values `kShowForAllInstruments`, `kShowIfPlayerHasRhythmSectionInstrument`, `kShowInSlashRegions`, `kShowInFullScoreOnly`, `kShowInPartsOnly` | E bin |
| Voicing notes from chord symbols uses a large rule set (preferred lowest pitches per chord tone, parallels, leaps, doublings) | E opts D6 `chordSymbolVoicerOptions.*` (100+ defaults) | E opts |

## 9. Theme constants that bear on the score

| Constant | Value | Tag |
|---|---|---|
| Selection colour | `#ff8000` | E prefs |
| Linked selection colour | `#006cbf` | E prefs |
| Caret colour | `#ff8000` | E prefs |
| Grid colours | minor `#cccccc`, major `#999999` | E prefs |
| Engrave-mode canvas | blue gradient (`#025e95` → `#03a1de` …) | E prefs |
| Context menu | 200 px wide, 28 px items, 400 px max height | E bin theme |
