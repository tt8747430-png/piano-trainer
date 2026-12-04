# Sibelius data model: Score, Staff, Bar, BarObject, NoteRest, Note

Recovered from Avid Sibelius 26.8 by reading the bundled **ManuScript Language** guide (the plug-in API, which exposes the in-memory object model) and the **Sibelius Reference** guide, plus a static look at the `.sib` container.
Sibelius was not launched.

**Sources and tags**
- `ManuScript p.N`: page marker N in the extracted text of *ManuScript Language.pdf* (printed page + 12).
- `Reference p.N`: page marker N in the extracted text of *Sibelius Reference.pdf*.
- **exact**: stated in that source. **inferred**: my reading, with the reason given.
- Every class, method, variable and constant is listed in [`manuscript-object-model.json`](manuscript-object-model.json): 58 classes, 409 methods, 540 variables, 42 constant groups. The tables below are condensed. The JSON is the full list.

---

## 1. The big idea: one score, staves of bars, objects at rhythmic positions

Sibelius is **bar-centred and staff-centred**. There are no Dorico-style "flows" or "players". A score is a stack of staves. Each staff is a run of bars. Each bar holds a flat list of `BarObject`s, each at a rhythmic position inside that bar.

```
Sibelius (application root)                         ManuScript p.110
├── Scores (ActiveScore, NthScore(n), ScoreCount)
│   └── Score                                       p.98: "one System Staff and one or more Staff objects"
│       ├── SystemStaff (exactly one, not drawn)    p.129: system text, special barlines, time/key sigs, rehearsal marks…
│       │     └── Bar[1..n] → system BarObjects
│       ├── Staff[1..StaffCount]                    p.123: a Staff contains Bar objects
│       │     └── Bar[1..BarCount]                  p.53:  a Bar contains BarObject objects
│       │           └── BarObject (Position in bar, Dx/Dy, voice(s), hidden…)   p.61
│       │                 ├── NoteRest ─► Note[0..NoteCount-1]   (chord or rest)  p.89, p.92
│       │                 ├── Line  (slur, hairpin, gliss, 8va, pedal, trill, tuplet bracket line…)  p.87
│       │                 ├── Tuplet, Clef, KeySignature, TimeSignature, BarRest, InstrumentChange
│       │                 ├── Text / SystemTextItem, LyricItem, GuitarFrame (chord symbol), GuitarScaleDiagram
│       │                 └── SymbolItem / SystemSymbolItem, RehearsalMark, SpecialBarline, Comment, Bracket…
│       ├── Selection (passage / system passage / multiple selection)   p.107
│       ├── DynamicParts: DynamicPartCollection → DynamicPart[0 = full score, 1..]   p.72–73
│       ├── CurrentDynamicPart (the "edit context" the plug-in sees)    p.104
│       ├── DocumentSetup, EngravingRules, SystemObjectPositions, Barlines, BracketsAndBraces
│       ├── InstrumentTypes → InstrumentType       p.85
│       ├── HitPoints → HitPointList → HitPoint     p.83
│       └── GetVersions() → VersionHistory → Version → VersionComment   p.100, p.138–139
├── Plugins → PluginList → Plugin;  HouseStyles / ManuscriptPapers → ComponentList → Component
└── utilities: File, Folder, DateTime, Dictionary, SparseArray, TreeNode, Syllabifier, SoundInfo, Utils (utils.plg)
```
The tree is exact. Each arrow comes from a "contains", "accessed from" or "derived from" sentence on the cited page. The "Hierarchy of Objects" heading on ManuScript p.50 has no text under it: the diagram was an image, so the tree was rebuilt from those sentences.

**Iteration order is part of the model** (all exact):
- `for each` on a **Score** gives each staff of the score or current part, top to bottom, without the system staff. `for each <Type>` on a Score gives objects in time order: top-to-bottom for simultaneous objects, then left-to-right (p.98).
- On a **Staff**, `for each <Type>` gives items in rhythmic-position order within each bar (p.123).
- On a **Selection**, iteration gives every BarObject in the selection. A *system* selection also gives the system-staff objects (p.107).
- On a **NoteRest**, iteration gives its notes in increasing diatonic pitch. `NoteRest[0]` is the lowest note (p.89).
- On a **DynamicPartCollection**, the full score always comes first. `[0]` is always the full score (p.72).
- Indexing is 1-based for bars: `Staff[1]` and `SystemStaff[1]` are the first bar (p.125, p.130). Internal bar numbers run consecutively from 1. The displayed bar number is a separate string, `ExternalBarNumberString` (p.59).

**No Instrument object** (inferred, from the absence of one and from `Staff.NumStavesInSameInstrument`, p.125). The unit of the model is the **Staff**. A piano is two staves that remember they came from one instrument. The instrument definition is an `InstrumentType` with a style ID such as `instrument.keyboard.piano`. A Staff has an `InitialInstrumentType`. A mid-score change is an `InstrumentChange` BarObject (p.84).

---

## 2. Verified units

| Quantity | Unit | Evidence | Tag |
|---|---|---|---|
| Rhythmic duration | **1/256 of a crotchet**: `Quarter`/`Crotchet` = **256**, `Whole` = 1024, `Eighth` = 128, `Sixteenth` = 64, `ThirtySecond` = 32, `SixtyFourth` = 16, `OneHundredTwentyEighth` = 8, `Breve` = 2048, `Long` = 4096; dotted values = ×1.5 (`DottedQuarter` = 384) | Global constants table, "Positions and Durations" | exact (ManuScript p.181) |
| Position of a BarObject | same units, **relative to the start of its bar** (`BarObject.Position`, read-only; `Bar.AddNote(pos,…)` "in 1/256th quarters from the start of the bar") | p.63, p.56 | exact |
| Position for `Staff.AddNote` | same units, **from the start of the score** | p.123 | exact |
| Examples in the manual | "256 for the second quarter note position" (`SoundIDAtPosition`); eighth-note triplet unit = 128 (`AddTuplet`) | p.125, p.57 | exact |
| Position inside tuplets | `Tuplet.AddNote(posInTuplet,…)` takes the **nominal** (unscaled) position: the 2nd crotchet of a crotchet triplet is 256, "not 341". So bar positions inside tuplets are **scaled and rounded to integers** (256 × 2/3 = 170.67 → 171; 2 × 170.67 → 341) | p.132 | exact (the rounding is inferred from the 341 example) |
| Smallest predefined value | 128th note = 8 ticks; 2^-n tuplets need the scale factor | p.181 | exact / inferred |
| Graphic offset `Dx` | **1/32 space**, horizontal, from the position implied by `Position` | `BarObject.Dx` | exact (p.63) |
| Graphic offset `Dy` | **1/32 space**, vertical, from the **centre staff line**, **positive = up** | `BarObject.Dy` | exact (p.63) |
| Space | distance between two adjacent staff lines. Constants: `Space` = **32**, `StaffHeight` = **128** (= 4 spaces) | NoteRest.ArpeggioDx; constants | exact (p.90, p.181) |
| Line right end | `RhDx`/`RhDy` in 1/32 space; `Line.Duration` in 1/256 crotchet | `Line` | exact (p.88) |
| Text size | `InitialFontSize` in "SUs (1/32nd space)" | Text | exact (p.130) |
| Bar gaps | `Bar.GapBefore`/`GapAfter` in spaces | Bar | exact (p.59) |
| Graphics on bars | millimetres (`AddGraphic` x/y displacement) | Bar | exact (p.54) |
| Time | milliseconds (`BarObject.Time`, `Bar.Time`, `HitPoint.Time`); `BarObject.Time` assumes the first pass through repeats | p.64, p.60, p.84 | exact |
| Tempo | bpm (`BarObject.CurrentTempo`) | p.63 | exact |
| Colour | 24-bit RGB int (bits 0–7 blue, 8–15 green, 16–23 red) + separate `ColorAlpha/Red/Green/Blue` 0–255 | p.63 | exact |
| Draw order | layers 1 (bottom) … 32 (top); 0 = default for the type | p.63 | exact |

---

## 3. Pitch representation (Note)

| Field | Meaning | Access | Source |
|---|---|---|---|
| `Pitch` | **sounding** MIDI pitch in semitones, **60 = middle C** | read-only | exact (ManuScript p.94) |
| `DiatonicPitch` | the "note name number": **7 per octave, 35 = middle C** (36 = D, 37 = E…). Sets the spelling | read/write | exact (p.93) |
| `Accidental` | accidental as a semitone offset: `DoubleSharp` 2, `Sharp` 1, `Natural` 0, `Flat` −1, `DoubleFlat` −2, quarter-tones ±0.5, ±1.5 | read-only | exact (p.93, constants p.207) |
| `AccidentalStyle` | `NormalAcc` 0, `HiddenAcc` 1, `CautionaryAcc` 2 (force show), `BracketedAcc` 3 | read/write | exact (p.93, p.209) |
| `IsAccidentalVisible` | whether the accidental is shown | read-only | exact (p.93) |
| `WrittenPitch` / `WrittenDiatonicPitch` / `WrittenAccidental` / `WrittenName` | the same, **taking transposition into account** when `Score.TransposingScore` is on | read-only | exact (p.95) |
| `Name` | pitch as a string | read-only | exact (p.94) |
| `Tied`, `TieStyle` (Solid/Dashed/Dotted), `TiedInto`, `LvTie` | tie state is stored **on the Note**, not as a separate object | read/write | exact (p.94–95) |
| `NoteStyle` / `NoteStyleName` | notehead style index (0 Normal, 1 Cross, 2 Diamond … 23; see constants) | read/write | exact (p.94, p.207–208) |
| `StringNum` | tab string, 0 = bottom string, −1 = none | read/write | exact (p.95) |
| `Bracketed`, `Hidden`, `Color*` | per-note bracket, hide, colour (Sibelius 8.3+) | read/write | exact (p.93) |
| `OriginalVelocity` (0–127), `OriginalDeltaSr`, `OriginalDuration` (1/256 crotchet) + `UseOriginal…ForPlayback` | "Live Playback" performance data kept beside the notated rhythm | read/write | exact (p.94–95) |

- **Spelling = MIDI pitch + diatonic pitch.** Creating a note takes `(sounding pitch, duration, tied, voice, diatonic pitch, string)`. If the diatonic pitch is 0, Sibelius picks one from the MIDI pitch (exact, `Bar.AddNote` p.56). A consistent formula (inferred, from 60 ↔ 35 both meaning C4): `Pitch = 12·(octave+1) + semitone` and `DiatonicPitch = 7·(octave+1) + step`, where step is C=0…B=6. The accidental is then `Pitch − naturalPitch(DiatonicPitch)`.
- **Transposition.** Notes store **sounding** pitch. Written pitch is derived from the instrument transposition. Example: for a B♭ clarinet, `InstrumentType.ChromaticTransposition` = −2 and `DiatonicTransposition` = −1. Octave transposers such as piccolo (+12) and guitar (−12) also keep that octave in a concert-pitch score (`…InScore`) (exact, p.85–86). `Score.TransposingScore` switches the view (exact, p.107). Clefs carry both a `ConcertClefStyleId` and a `TransposingClefStyleId` (p.66–67).
- **Part-specific spelling.** Changing `DiatonicPitch` in the full score respells the note in score and part. Changing it in a part respells **only the part**. Sounding pitch is guaranteed never to differ between score and part (exact, p.93).
- **Quarter-tones.** With the interpreter option `SupportHalfSemitonePitchValues`, `Pitch`/`Accidental` may be fractional: 0.5 semitone = a quarter-tone (exact, p.216).
- **Intervals.** `NoteRest.Transpose(degree, intervalType)`: degree is 0-based (0 = unison). Interval types run from `IntervalDiatonic` −1 to `Interval5xAugmented` 10 (exact, p.90, p.211).

---

## 4. NoteRest: chord or rest

| Aspect | Model | Source |
|---|---|---|
| Identity | a `BarObject`; contains 0..n `Note`s. A rest = a NoteRest with `NoteCount` 0 (inferred from `NoteRest.Delete()` turning the chord into a rest of the same duration, p.89) | exact p.89 / inferred |
| Duration | `Duration` (1/256 crotchet, read-only) | exact p.91 |
| Voice | `VoiceNumber` 1–4 (0 = belongs to several voices); `Voices` = internal **bit field** of voices; `SetVoice(n, clearOthers)` | exact p.64, p.62 |
| Grace notes | `GraceNote`, `IsAcciaccatura` (slashed), `IsAppoggiatura` (read-only). Created with `AddAcciaccaturaBefore` / `AddAppoggiaturaBefore(soundingPitch, duration…)` before a NoteRest; duration is given normally (128 = one flag); each call adds **another** grace NoteRest to the left | exact p.89, p.91 |
| Grace-note semantics | grace notes do not count towards the bar's duration and are always attached to the **following** normal note, so none can end a bar | exact (Reference p.483) |
| Cross-staff | `CrossStaff`: 0 not crossed, 1 crossed above, 2 crossed below, −1/−2 crossed but no staff there. The note stays a member of its home staff; only its drawing staff changes (inferred from it being a NoteRest flag) | exact p.90 (values), Reference p.461 (command) |
| Beaming | `Beam` = `NoBeam` 1 / `StartBeam` 2 / `ContinueBeam` 3 / `SingleBeam` 4 (Keypad F9 keys); `FeatheredBeamType` | exact p.90, p.206 |
| Tremolos | `SingleTremolos` 0–7 strokes (−1 = `ZOnStem` buzz roll); `DoubleTremolos` 0–7 on the first of two equal notes | exact p.91–92, p.215 |
| Articulations | `GetArticulation(n)` / `SetArticulation(n, on)`: a **set of flags** on the NoteRest (0 Custom1 … 1 Staccato, 2 Staccatissimo, 3 Wedge, 4 Tenuto, 5 Accent, 6 Marcato, 7 Harmonic, 8 Plus, 9 UpBow, 10 DownBow, 12–14 pauses, 11/15 custom) | exact p.89–90, p.208 |
| Stem | `FlipStem()`, `StemFlipped`, `StemletType`, `HasStemlet` | exact p.89–92 |
| Note-attached lines | arpeggio (`ArpeggioType`, `ArpeggioDx`, `ArpeggioTopDy`…), fall, scoop/plop: stored as NoteRest properties, not Line objects | exact p.90–91 |
| Tuplet membership | `ParentTupletIfAny` (innermost), `PositionInTuplet` (nominal position) | exact p.91 |
| Rest position | `RestPosition` (vertical) | exact p.91 |

---

## 5. BarObject: what everything in a bar has

`BarObject` is the base of Clef, Line, NoteRest, Text and the rest (exact, ManuScript p.61). Variables (p.61–64):
`Position` (r), `Dx`/`Dy` (rw), `Hidden` (rw), `CueSize` (rw), `VoiceNumber` (r), `Voices` (rw), `Color…` (rw), `DrawOrder` (rw), `Selected` (r), `Time` (ms, r), `CurrentTempo` (r), `ParentBar` (r), `OnNthBlankPage` (r), `Type` (string, r), `UsesMagneticLayout` (rw: `AlwaysDodge`/`SuppressDodge`/`DefaultDodge`).
Methods (p.61–62, 18 in all): `Delete`, `Select`, `Deselect`, `GetIsInVoice`, `NextItem/PreviousItem([voice[,type]])`, `RemoveVoice`, `SetVoice`, `SetAllVoices`, `ResetPosition`, `ResetDesign`, `ShowInScore`, `ShowInParts`, `ShowInAll`, `FreezeMagneticLayoutPositions`, `GetPlayedOnNthPass`/`SetPlayedOnNthPass`, `TimeOnNthPass`.

**`Type` strings** (exact, p.215–216): `Clef, SpecialBarline, TimeSignature, KeySignature, Line, ArpeggioLine, Bend, CrescendoLine, DiminuendoLine, GlissandoLine, OctavaLine, PedalLine, RepeatTimeLine, Slur, Trill, Box, BeamLine, Tuplet, RitardLine, HighLight, LyricItem, Text, SystemTextItem, GuitarFrame, GuitarScaleDiagram, RehearsalMark, InstrumentChange, BarRest, NoteRest, Graphic, Comment, Bracket, BarNumber, SymbolItem, SystemSymbolItem` (35).
Slurs, hairpins (`CrescendoLine`/`DiminuendoLine`), glissandi, 8va, pedal and trill are all **`Line`** subtypes. A Line is a start position plus a `Duration` (1/256), with `EndBarNumber`/`EndPosition`, a right-end offset (`RhDx`/`RhDy`) and a `StyleId` such as `line.staff.slur.up` (exact, p.87–88). A line is anchored by **time span, not by note references** (inferred: no start/end note fields exist).

**Voices on non-note objects.** Staff text and lines can belong to one voice, several voices, or all voices. Clefs, key signatures and system objects always belong to all voices (exact, Reference p.352–353). `VoiceNumber` = 0 means several voices (ManuScript p.64).

**Hidden objects.** `Hidden` and `CueSize` are "in the current part or score": visibility is stored **per score/part context** (exact, p.63). The UI offers Hide or Show, Show in Score, Show in Parts, Show in All (exact, Reference p.266–267). These map to `BarObject.ShowInScore()` / `ShowInParts()` / `ShowInAll()` (exact, ManuScript p.62). Per-pass playback (`SetPlayedOnNthPass`) is also stored per object. Hiding a note hides its accidentals, beams, stems and articulations, unless only some notes of the chord are hidden (exact, Reference p.267).

---

## 6. Score, System staff, Staff, Bar

| Object | Key members (full lists in JSON) | Source |
|---|---|---|
| **Score** | `StaffCount`, `NthStaff(n)`, `SystemStaff`, `Selection`, `TransposingScore` (rw), `DynamicParts`, `CurrentDynamicPart` (rw), `CustomParts`, `IsDynamicPart`, `InstrumentTypes`, `HitPoints`, `DocumentSetup`, `EngravingRules`, metadata (Title, Subtitle, Composer, Arranger, Lyricist, Copyright, Dedication, OpusNumber, YearOfComposition, Publisher, PartName, …), `ScoreDuration`, `BarPlaybackOrder`; methods `AddBars`, `InsertBars`, `CreateInstrument…(styleID)`, `ApplyStyle(lib, "TEXT"…)`, `Save…`/`SaveAsSibelius7…2020_1`, `ExportScoreAsPDF`, `GetVersions`, `TextStyleId`, `LineStyleId`, `ClefStyleId`, `NoteStyleIndex`, `StaveTypeId`, `SymbolIndex` | exact p.98–107 |
| **SystemStaff** | one per score; holds objects that apply to all staves (special barlines, system text such as title and tempo, time signatures, rehearsal marks); not drawn itself; `NthBar`, `CurrentKeySignature(bar)`, `CurrentTimeSignature(bar)`, `BarCount`, `InitialKeySignature`, `IsSystemStaff`; `StaffNum` = 0 | exact p.129–130, p.126 |
| **Staff** | `AddNote(pos-from-score-start,…)`, `AddClef`, `AddLine`, `AddSymbol`, `NthBar`, `CurrentKeySignature`, `SetSound(styleId)`/`SetSoundID(soundId)`, `SoundIDAtPosition(bar,pos,nthRepeat)`; vars `BarCount`, `StaffNum` (1-based, part-relative), `InitialInstrumentType`, `InitialStyleId`, `InitialClefStyleId`, `InitialKeySignature`, names (`FullInstrumentName`, `ShortInstrumentName`, `FullStaffName` …, with/without formatting), `NumStavesInSameInstrument`, `IsVocalStaff`, `Small` (ossia), mixer state `Channel` 1–16, `Volume` 0–127, `Pan` −100…100, `Distance`, `BankHigh/BankLow`, `MuteMode` (Muted/HalfMuted/NotMuted), `Solo`, `SoundIdOverrideIfAny` | exact p.123–127 |
| **Bar** | `BarNumber` (internal, consecutive from 1), `ExternalBarNumberString`, `Length` (1/256), `BarObjectCount`, `BreakType` (MiddleOfSystem 1 … SpecialPageBreak 8), `SectionEnd`, `GapBefore/After`, `InMultirest`, `Time` (ms), `OnNthPage`/`OnNthSystem`/`NthBarInSystem`, `OnHiddenStave`; methods `AddNote`, `AddTuplet`, `AddLine(pos,dur,styleId,dx,dy,voice,hidden)`, `AddText(pos,text,styleId,voice)`, `AddLyric`, `AddClef`, `AddKeySignature…`, `AddTimeSignature(top,bottom,cautionary,rewrite[,symbol])`, `AddSpecialBarline`, `AddRehearsalMark`, `AddInstrumentChange`, `AddGuitarFrame`/`AddChordSymbolFromPitches`, `AddComment`, `AddGraphic`, `InsertBarRest`, `Clear([voice])`, `Respace` … (40 methods) | exact p.53–60 |
| **Time / key signature** | `TimeSignature`: `Numerator`, `Denominator`, `Text`, `AllowCautionary`. `KeySignature`: `Sharps` (+sharps / −flats), `Major`, `AsText`, `IsOneStaffOnly`. Key signatures can be **one-staff-only**; otherwise they are system-wide | exact p.87, p.131 |
| **Selection** | `IsPassage`, `IsSystemPassage`, `TopStaff`, `BottomStaff`, `FirstBarNumber`, `FirstBarSr`, `LastBarNumber`, `LastBarSr`; `SelectPassage`, `SelectSystemPassage`, `Copy/Paste([clipboardId])`, `PasteToPosition`, `Transpose`, `IncludeStaff/ExcludeStaff` | exact p.107–110 |

"Sr" in names such as `FirstBarSr`, `OriginalDeltaSr` and `CurrentPlaybackPosSr` is the bar-relative rhythmic position in 1/256 units (inferred: "sr" is used as "rhythmic position", p.104, p.109).

---

## 7. Tuplets

- A `Tuplet` is a **BarObject spanning a time range** in one voice. It is not a container of notes (exact: "Derived from a BarObject", p.132; `AddTuplet(pos, voice, left, right, unit[, style, bracket, fullDuration])`, p.57).
- `Left`:`Right` is the ratio (3 in the time of 2). `Unit` is the base note value (128 = eighth-note triplet). `PlayedDuration` is the real length (a crotchet triplet plays a minim). Then `Style` (`TupletNoNumber` 0, `TupletLeft` 1, `TupletLeftRight` 2, `TupletLeftRightNote` 3), `Bracket` (`TupletBracketOff` 0 / `On` 1 / `Auto` 2), `FullDuration` and `Text` (exact, p.132–133, p.214–215).
- **Nesting**: `Tuplet.AddNestedTuplet(posInTuplet, …)` and `ParentTupletIfAny` (exact, p.132–133).
- Notes belong to a tuplet by **time overlap** (`NoteRest.ParentTupletIfAny`: "if the NoteRest intersects a tuplet"), and bar positions are scaled integers (§2) (exact p.91 / inferred).

---

## 8. Dynamic Parts (score ↔ parts)

| Fact | Source |
|---|---|
| Parts are **views of the same score file**. Editing notes in either changes both. Parts are not extracted copies | exact (Reference p.761) |
| `Score.DynamicParts` → `DynamicPartCollection`: element 0 is always the full score; parts follow in creation order; `CreateDefaultParts()`, `CreatePartFromStaff(staff)`, `DeletePart(part)` | exact (ManuScript p.72–73) |
| `DynamicPart` = a list of **Staff references** (`for each` gives Staff objects top to bottom; `AddStaffToPart`, `DeleteStaffFromPart`, `IncludesStaff`, `StaveCount`, `IsFullScore`, `IsScoreSubset`) | exact (p.73) |
| A plug-in sees **one part at a time**: `Score.CurrentDynamicPart`, stored in the score | exact (p.72, p.104) |
| Editing staves outside the current part **creates part overrides** for part-specific properties. They stay invisible until those staves are added to the part | exact (p.72) |
| **Shared** between score and all parts: text styles (except point size), default positions (separate values allowed), most Engraving Rules | exact (Reference p.764) |
| **Per part**: page/staff size (Document Setup), layout and breaks, note spacing, text sizes, some Engraving Rules (bar numbers, multirests, instrument names, time-sig format, staff/system spacing), timecode appearance | exact (Reference p.764) |
| Moving an object in the score moves it in the parts. Moving it in a part creates a **part-only offset** (shown orange, "Differences in Parts"). Moving it later in the score no longer moves it in that part, unless it reattaches to another note. "Reset to Score Position" clears the override | exact (Reference p.764–765) |
| Per-part overrides include `Dx/Dy`, `Hidden`, `CueSize`, stem flip and enharmonic respelling (`DiatonicPitch`) | exact (ManuScript p.63, p.93; Reference p.765) |
| Score subsets: since Sibelius 2024.3 they are excluded from `DynamicParts` unless `IncludeScoreSubsetsInDynamicPartCollection` is set | exact (ManuScript p.216) |

Implied storage (inferred): each object has one musical identity, plus a sparse map `partId → {dx, dy, hidden, cueSize, stemFlip, spelling…}` for part-specific overrides.

---

## 9. Playback representation (sound IDs)

- A **sound ID** is a dot-separated path in a tree, family first then instrument then techniques, e.g. `strings.violin.staccato.mute`. The tree is the "Sibelius Standard SoundWorld" (S3W) (exact, Reference p.701).
- Each instrument type has a `DefaultSoundId` (ManuScript p.86). Each staff has an initial sound, which can be overridden in the Mixer (`Staff.SetSoundID`, `SoundIdOverrideIfAny`, p.125–127). Score markings (articulations, slurs, technique text) add or remove sound-ID elements through the playback dictionary (exact, Reference p.701).
- `SoundInfo` reports, at a bar/position/repeat pass, the `RequestedSoundId` versus the `ActualSoundId` that was played, plus `PatchName` and `SoundSetName` (exact, ManuScript p.120–121).
- When a sound is unavailable, the substitution rule walks **descendants first, then the parent, then the grandparent…**, preferring earlier siblings (exact, Reference p.702).
- Sound sets are XML files that map sound IDs to MIDI messages (exact, Reference p.701). The bundled sets are in `Components/Sounds` (another agent covers them).
- The ManuScript "Global Constants" chapter lists **no** sound-ID constants. Sound IDs are strings (exact, by absence, p.181–216).

---

## 10. Global constants (summary; full lists in JSON `globalConstants`)

| Group | Count | Highlights | Page |
|---|---|---|---|
| Positions and Durations | 19 | Quarter 256 … Long 4096 | 181 |
| Measurements | 2 | Space 32, StaffHeight 128 | 181 |
| Style Names (ApplyStyle) | 14 | ENGRAVINGRULES, DOCSETUP, HOUSE, TEXT, LINES, CLEFS, ALLSTYLES … | 182 |
| Text styles | 73 IDs | `text.staff.expression`, `text.staff.technique`, `text.staff.space.fingering`, `text.staff.space.hypen.lyrics.verse1`, `text.system.tempo`, `text.system.page_aligned.title` … | 182–184 |
| Line styles | 129 IDs | `line.staff.slur.up/down`, `line.staff.hairpin…`, `line.staff.octava.plus8`, `line.staff.pedal`, `line.staff.gliss.straight`, `line.system.tempo.rit` … | 184–187 |
| Clef styles | 26 IDs | `clef.treble`, `clef.bass`, `clef.alto`, `clef.tenor`, `clef.percussion`, `clef.tab`, `clef.treble.down.8` … | 188 |
| Instrument types | 628 IDs | `instrument.keyboard.piano` style IDs with English names (7 IDs contain spaces) | 188–206 |
| Beam options, Bracket types, Breaks | 4, 3, 8 | NoBeam 1…SingleBeam 4; BracketFull 0/Brace 1/Sub 2; MiddleOfSystem 1…SpecialPageBreak 8 | 206 |
| Accidentals | 9 | ±2, ±1, 0, ±0.5, ±1.5 | 207 |
| Note style names | 24 | Normal 0, Cross 1, Diamond 2 … ShapedNote7 22, ShapedNote4StemDown 23 | 207–208 |
| Articulations | 16 | Custom1 0 … Custom3 15 | 208 |
| Symbols | 26 + 24 | common symbol indices (Segno 1, Coda 2, Trill 32, Pedal 48, Caesura 249 …) + group start indices | 209–210 |
| Special barlines | 13 | StartRepeat 0, EndRepeat 1, Dashed 2, Double 3, Final 4, Invisible 5, BetweenStaves 6, Normal 7, Tick 8, Short 9, Dotted 10, Triple 11, Thick 12 | 212 |
| Bar rest types | 5 | WholeBarRest 0, BreveBarRest 1, One/Two/FourBarRepeat 2–4 | 212 |
| Tuplets | 7 | style 0–3, bracket 0–2 | 214–215 |
| Others | — | MuteMode, SyllableType, AccidentalStyle, Interval types, InMultirest, page-number formats, GuitarScaleDiagram types (27), FeatheredBeam, DocumentSetup units/orientation/page sizes (19)/margins, StaffScaleFactor, DoubleTremolo, BarNumberFrequency, InstrumentName, Interpreter options | 196–216 |

Text and line style IDs are reliable. The English names beside them could be paired only where the manual's two-column table extracted cleanly (text 20/73, line 45/129, clef 26/26). The rest have `englishName: null`.

---

## 11. Class index (all 58 sections of the Object Reference)

M = methods, V = variables. In the member lists ʳ = read-only, ʷ = read/write, ʷᵒ = write-only; no mark = not stated.
"Summary" is my own condensed paraphrase.

| Class | ManuScript p. | Derived from | Methods | Variables | Summary (paraphrased) |
|---|---|---|---|---|---|
| All Objects | 50 | — | 25 | 0 | global functions callable from any plug-in code (string, array, interpreter helpers) |
| Accessibility | 53 | — | 0 | 0 | Accessed from the Sibelius object |
| AnnotationItem | 53 | — | 0 | 0 | Represents an annotation |
| Bar | 53 | — | 40 | 24 | Bar contains BarObject objects |
| Barline | 61 | — | 0 | 4 | Accessed from a Barlinesobject |
| BarObject | 61 | — | 18 | 23 | BarObjects include Clef, Line, NoteRest, and Text objects |
| BarRest | 65 | BarObject | 0 | 2 | Derived from a BarObject object |
| Bracket | 65 | — | 0 | 5 | Accessed from a BracketsAndBraces object |
| Barlines | 65 | — | 3 | 1 | Accessed from a ScoreObject |
| Brackets and Braces | 66 | — | 3 | 1 | Accessed from a Score object |
| Clef | 66 | BarObject | 0 | 6 | Derived from a BarObject |
| Comment | 67 | BarObject | 0 | 6 | Derived from a BarObject |
| ComponentList | 68 | — | 0 | 1 | array that is obtained from Sibelius.HouseStyles or Sibelius.ManuscriptPapers |
| Component | 68 | — | 0 | 1 | This represents a Sibelius “component,” namely a house style or a manuscript paper |
| DateTime | 68 | — | 0 | 14 | current date/time information (seconds … year) |
| Dictionary | 69 | — | 7 | 0 | To create a dictionary, use the built-in function CreateDictionary(name1,value1,name2,value2,.. |
| DocumentSetup | 70 | — | 0 | 22 | Accessed from a Score object, DocumentSetupcorresponds to the settings in Layout > Document Setup |
| DynamicPartCollection | 72 | — | 3 | 1 | Accessed from a Score object |
| DynamicPart | 73 | — | 3 | 5 | Accessed from a DynamicPartCollection object |
| EngravingRules | 74 | — | 1 | 45 | Accessed using the Score object |
| File | 77 | — | 2 | 8 | Retrievable using for each on a folder |
| Folder | 78 | — | 1 | 4 | Retrievable from methods of the Sibelius object |
| GuitarFrame | 79 | BarObject | 10 | 28 | Derived from a BarObject |
| GuitarScaleDiagram | 82 | BarObject | 4 | 9 | Derived from a BarObject |
| HitPointList | 83 | — | 4 | 1 | Retrievable as the HitPoints variable of a score |
| HitPoint | 83 | — | 0 | 4 | Individual element of the HitPointList object |
| InstrumentChange | 84 | BarObject | 0 | 10 | Derived from a BarObject |
| InstrumentTypeList | 85 | — | 0 | 1 | Contains a list of InstrumentType objects common to a given score |
| InstrumentType | 85 | — | 4 | 25 | Provides information about an individual instrument type |
| KeySignature | 87 | BarObject | 0 | 4 | Derived from a BarObject |
| Line | 87 | — | 0 | 7 | Anything you can create from the Create > Line dialog is a Line object, such as CrescendoLine… |
| LyricItem | 88 | BarObject | 0 | 6 | Derived from a BarObject |
| NoteRest | 89 | BarObject | 10 | 29 | chord or rest; derived from BarObject; holds Note objects in increasing diatonic pitch order |
| Note | 92 | — | 2 | 34 | Only found in NoteRests |
| PageNumberChange | 95 | — | 4 | 6 | Provides access to get and set the attributes of a page number change at the end of a bar or on a blank page |
| PluginList | 96 | — | 1 | 1 | array that is obtained from Sibelius.Plugins |
| Plugin | 97 | — | 3 | 2 | an installed plug-in |
| RehearsalMark | 97 | BarObject | 0 | 2 | Derived from a BarObject and found in the system staff only |
| Score | 98 | — | 55 | 59 | one open score; contains one SystemStaff and one or more Staff objects; obtained via Sibelius.ActiveScore etc. |
| Selection | 107 | — | 17 | 10 | the current selection (passage, system passage or list of objects); iterating yields BarObjects |
| Sibelius | 110 | — | 77 | 33 | the application root object: open scores, plug-ins, files/folders, dialogs, playback, view toggles |
| SoundInfo | 120 | — | 5 | 11 | SoundInfo object contains information about the playback of a given staff |
| SparseArray | 122 | — | 7 | 2 | To create a sparse array, use the built-in method CreateSparseArray(a1,a2,a3,a4...an) |
| SpecialBarline | 123 | Bar | 0 | 2 | special barline; manual says derived from Bar (probably BarObject); only in system staves |
| Staff | 123 | — | 14 | 32 | These can be normal staves or the system staff |
| Syllabifier | 127 | — | 4 | 5 | Acts as a wrapper around Sibelius’s internal Syllabification engine, exposing its functionality to ManuScript |
| SymbolItem and SystemSymbolItem | 128 | BarObject | 0 | 3 | Derived from a BarObject |
| SystemObjectPositions | 129 | — | 3 | 2 | Accessed from a Score object |
| SystemStaff, Staff, Selection, Bar and, all BarObject-derived Objects | 129 | — | 0 | 2 | shared variables (part-context queries) available on all these objects |
| SystemStaff | 129 | — | 4 | 3 | There is one SystemStaff object per score |
| Text and SystemTextItem | 130 | BarObject | 0 | 10 | Derived from a BarObject |
| TimeSignature | 131 | BarObject | 0 | 4 | Derived from a BarObject |
| TreeNode | 131 | — | 1 | 2 | These are used internally by ManuScript to implement arrays and hashes (returned with the CreateArray and… |
| Tuplet | 132 | BarObject | 3 | 10 | Derived from a BarObject |
| Utils | 133 | — | 63 | 0 | Sibelius installs a plug-in called utils.plg that contains a set of useful and common methods that can be… |
| VersionHistory | 138 | — | 3 | 1 | Each Score object has a VersionHistory object (obtained by way of the score.GetVersions() method), which… |
| Version | 138 | — | 5 | 4 | Accessed using a Score object’s VersionHistory object |
| VersionComment | 139 | — | 0 | 3 | Accessed using Version objects |

**All Objects** (p.50) — M: `AddToPluginsMenu`, `Asc`, `CharAt`, `Chr`, `Cmd`, `CreateArray`, `CreateHash`, `GetInterpreterOption`, `GetValidationError`, `ExitPlugin`, `InterpreterOptionExists`, `IsObject`, `IsValid`, `JoinStrings`, `Length`, `Round`, `RoundDown`, `RoundUp`, `SetInterpreterOption`, `SplitString`, `StopPlugin`, `StyleCmd`, `Substring`, `Trace`, `ValidationChecking`; V: none

**Bar** (p.53) — M: `AddBarNumber`, `AddChordSymbolFromPitches`, `AddClef`, `AddComment`, `AddCommentWithName`, `AddGraphic`, `AddGraphicToBlankPage`, `AddGuitarFrame`, `AddInstrumentChange`, `AddKeySignatureFromText`, `AddKeySignature`, `AddLine`, `AddLiveTempoTapPoint`, `AddLyric`, `AddNote`, `AddPageNumber`, `AddPageNumberAtStartOfBar`, `AddRehearsalMark`, `AddSpecialBarline`, `AddSymbol`, `AddText`, `AddTextToBlankPage`, `AddTimeSignature`, `AddTimeSignatureReturnObject`, `AddTuplet`, `Clear`, `ClearNotesAndModifiers`, `Delete`, `DeletePageNumber`, `GetClefAt`, `GetKeySignatureAt`, `GetInstrumentTypeAt`, `GetPageNumber`, `InsertBarRest`, `NthBarObject`, `RemoveLiveTempoTapPoint`, `ResetSpaceAroundBar`, `Respace`, `RespaceIncludeHiddenNotes`, `RespaceIgnoreHiddenNotes`; V: `BarNumber`ʳ, `BarObjectCount`ʳ, `BreakType`, `ExternalBarNumber`ʳ, `ExternalBarNumberString`ʳ, `GapAfter`ʷ, `GapBefore`ʷ, `InMultirest`ʳ, `Length`ʳ, `MusicRestartsOnPage`ʷᵒ, `NthBarInSystem`ʳ, `NumBlankPages`, `NumBlankPagesBefore`, `OnHiddenStave`ʳ, `OnNthBlankPage`, `OnNthPage`ʳ, `OnNthPageExternal`, `OnNthSystem`ʳ, `ParentStaff`ʳ, `SectionEnd`ʷ, `Selected`ʳ, `SpecialPageBreakType`ʳ, `SplitMultirest`ʷ, `Time`ʳ

**Barline** (p.61) — M: none; V: `BottomStave`, `BottomStaveNum`, `TopStave`, `TopStaveNum`

**BarObject** (p.61) — M: `Delete`, `Deselect`, `FreezeMagneticLayoutPositions`, `GetIsInVoice`, `GetPlayedOnNthPass`, `NextItem`, `PreviousItem`, `RemoveVoice`, `ResetPosition`, `ResetDesign`, `Select`, `SetAllVoices`, `SetVoice`, `ShowInAll`, `ShowInParts`, `ShowInScore`, `SetPlayedOnNthPass`, `TimeOnNthPass`; V: `CanBeInMultipleVoices`ʳ, `Color`ʷ, `ColorAlpha`ʷ, `ColorRed`ʷ, `ColorGreen`ʷ, `ColorBlue`ʷ, `CueSize`ʷ, `CurrentTempo`ʳ, `DrawOrder`ʷ, `Dx`ʷ, `Dy`ʷ, `HasCustomDrawOrder`ʳ, `Hidden`ʷ, `OnNthBlankPage`ʳ, `ParentBar`ʳ, `Position`ʳ, `Selected`ʳ, `Time`ʳ, `Type`ʳ, `UsesMagneticLayout`ʷ, `UsesMagneticLayoutSettingOverridden`, `VoiceNumber`ʳ, `Voices`ʷ

**BarRest** (p.65) — M: none; V: `PauseType`ʷ, `RestType`ʳ

**Bracket** (p.65) — M: none; V: `BottomStave`, `BottomStaveNum`, `BracketType`, `TopStave`, `TopStaveNum`

**Barlines** (p.65) — M: `AddBarline`, `ClearAll`, `DeleteNthBarline`; V: `NumChildren`ʳ

**Brackets and Braces** (p.66) — M: `AddBracket`, `ClearAll`, `DeleteNthBracket`; V: `NumChildren`

**Clef** (p.66) — M: none; V: `ClefStyle`ʳ, `ConcertClefStyleId`ʳ, `ConcertClefStyle`ʳ, `StyleId`ʳ, `TransposingClefStyle`ʳ, `TransposingClefStyleId`ʳ

**Comment** (p.67) — M: none; V: `Maximized`ʷ, `Text`ʷ, `TextWithFormatting`ʳ, `TextWithFormattingAsString`ʳ, `TimeStamp`ʳ, `UserName`ʳ

**ComponentList** (p.68) — M: none; V: `NumChildren`ʳ

**Component** (p.68) — M: none; V: `Name`ʳ

**DateTime** (p.68) — M: none; V: `Seconds`ʳ, `Minutes`ʳ, `Hours`ʳ, `DayOfMonth`ʳ, `Month`ʳ, `Year`ʳ, `NthDayOfWeek`ʳ, `NthDayOfYear`ʳ, `LongDate`ʳ, `ShortDate`ʳ, `LongDateAndTime`, `ShortDateAndTime`ʳ, `TimeWithSeconds`ʳ, `TimeWithoutSeconds`ʳ

**Dictionary** (p.69) — M: `CallMethod`, `GetMethodNames`, `GetPropertyNames`, `MethodExists`, `PropertyExists`, `SetMethod`, `Hash.ConvertToDictionary`; V: none

**DocumentSetup** (p.70) — M: none; V: `AboveTopStaveGap`ʷ, `AboveTopStaveGapAfterFirstPage`ʷ, `BelowBottomStaveGap`ʷ, `BelowBottomStaveGapAfterFirstPage`ʷ, `FirstPageHasUniqueVerticalStaveMargins`ʷ, `Orientation`ʷ, `PageHeight`ʷ, `PageSize`ʷ, `PageWidth`ʷ, `MarginType`ʷ, `PageBottomMargin`ʷ, `PageLeftMargin`ʷ, `PageRightMargin`ʷ, `PageTopMargin`ʷ, `RightPageLeftMargin`ʷ, `RightPageRightMargin`ʷ, `StaffLeftMarginFullNames`ʷ, `StaffLeftMarginNoNames`ʷ, `StaffLeftMarginShortNames`ʷ, `StaffSize`ʷ, `Units`ʷ, `UnitsInDocumentSetupDialog`

**DynamicPartCollection** (p.72) — M: `CreateDefaultParts`, `CreatePartFromStaff`, `DeletePart`; V: `NumChildren`ʳ

**DynamicPart** (p.73) — M: `AddStaffToPart`, `DeleteStaffFromPart`, `IncludesStaff`; V: `IsFullScore`ʳ, `IsScoreSubset`ʳ, `IsSelectedInPartsWindow`ʳ, `StaveCount`ʳ, `ParentScore`ʳ

**EngravingRules** (p.74) — M: `BarNumberFrequency`; V: `AdjustTranspositionIfKeySigWraps`ʷ, `AvoidCrossStaffBeamCorners`ʷ, `BarlineJoinSystemEnd`ʷ, `BarlineSingleStaves`ʷ, `BeamThickness`ʷ, `CautionaryNaturalsInKeySignatures`ʷ, `CrossStaffAccidentals`ʷ, `CrossStaffHideBarRests`ʷ, `CueNoteScale`ʷ, `DashedBarlineGap`ʷ, `DashedBarlineLength`ʷ, `DashedBarlineWidth`ʷ, `DottedBarlineGap`ʷ, `DottedBarlineWidth`ʷ, `DoubleBarlineSeparation`ʷ, `DoubleBarlineWidth`ʷ, `DoubleTremoloStyle`ʷ, `ExtraSpacesAboveForSystemObjectPositions`ʷ, `ExtraSpacesBelowVocalStaves`ʷ, `ExtraSpaceBetweenGroupsOfStaves`ʷ, `FinalBarlineSeparation`ʷ, `FinalBarlineThinWidth`ʷ, `FinalBarlineWidth`ʷ, `GraceNoteScale`ʷ, `InstrumentNamesFirstSystem`ʷ, `InstrumentNamesNewSections`ʷ, `InstrumentNamesSubsequentSystems`ʷ, `JustifyGrandStaveInstruments`ʷ, `JustifyMultiStaveInstruments`ʷ, `LegerLineThickness`ʷ, `RepeatBarlineAllDots`ʷ, `RepeatBarlineDoubleThick`ʷ, `RepeatBarlineWings`ʷ, `RespellRemoteKeysInTransposingScore`ʷ, `RestoreOriginalItemAfterSingleBarSelection`, `ShowNameOfPrevailingInstrumentChangeAtStartOfSystems`ʷ, `SlurMiddleThickness`ʷ, `SlurOutlineWidth`ʷ, `SmallStaffSizeScale`ʷ, `SpacesBetweenStaves`ʷ, `SpacesBetweenSystems`ʷ, `StaffJustificationPercentage`ʷ, `StaffLineWidth`ʷ, `StemThickness`ʷ, `TieMiddleThickness`ʷ

**File** (p.77) — M: `Delete`, `Rename`; V: `CreationDate`ʳ, `CreationDateAndTime`ʳ, `ModificationDate`ʳ, `Name`ʳ, `NameWithExt`ʳ, `NameNoPath`ʳ, `Path`ʳ, `Type`ʳ

**Folder** (p.78) — M: `FileCount`; V: `FileCount`ʳ, `FileCountAllTypes`ʳ, `Name`ʳ, `Type`ʳ

**GuitarFrame** (p.79) — M: `CopyOutSuffixes`, `GetChromaticPitchesOfChordInClosePosition`, `GetEndStringForNthBarre`, `GetPitchOfNthString`, `GetPositionOfFingerForNthBarre`, `GetPositionOfFingerOnNthString`, `GetStartStringForNthBarre`, `IsNthStringPartOfBarre`, `NthStringHasClosedMarkingAtNut`, `NthStringHasOpenMarkingAtNut`; V: `BassAsString`, `ChordNameAsStyledString`ʳ, `ChordNameAsPlainText`ʳ, `ChromaticRoot`ʳ, `ChromaticBass`ʳ, `DiatonicRoot`ʳ, `DiatonicBass`ʳ, `Fingerings`, `FrameIsVisible`ʳ, `Horizontal`ʷ, `LowestVisibleFret`ʷ, `NumBarresInChord`ʳ, `NumberOfFrets`ʷ, `NumberOfStrings`ʳ, `NumPitchesInClosePosition`, `Recognized`ʳ, `RootAsString`, `ScaleFactor`ʷ, `ShowFingerings`ʳ, `SuffixText`ʳ, `TextIsVisible`ʳ, `TransposingChromaticRoot`, `TransposingChromaticBass`, `TransposingDiatonicRoot`, `TransposingDiatonicBass`, `TransposingRootAsString`, `TransposingBassAsString`, `VisibleComponents`ʷ

**GuitarScaleDiagram** (p.82) — M: `GetDotFingeringsOnNthString`, `GetDotSymbolsOnNthString`, `GetPitchesOfDotsOnNthString`, `GetPitchOfNthString`; V: `Fingerings`, `Horizontal`ʷ, `LowestVisibleFret`ʷ, `NumberOfFrets`ʷ, `NumberOfStrings`ʳ, `Root`ʳ, `ScaleFactor`ʷ, `ScaleType`ʳ, `ShowFingerings`ʳ

**HitPointList** (p.83) — M: `Clear`, `CreateHitPoint`, `Remove`, `ShiftTimes`; V: `NumChildren`ʳ

**HitPoint** (p.83) — M: none; V: `Bar`ʳ, `Label`ʷ, `Position`ʳ, `Time`ʷ

**InstrumentChange** (p.84) — M: none; V: `FullInstrumentName`ʷ, `FullInstrumentNameWithFormatting`ʷ, `FullStaffName`ʷ, `FullStaffNameWithFormatting`ʷ, `ShortInstrumentName`ʷ, `ShortInstrumentNameWithFormatting`ʷ, `ShortStaffName`ʷ, `ShortStaffNameWithFormatting`ʷ, `StyleId`ʳ, `TextLabel`ʳ

**InstrumentTypeList** (p.85) — M: none; V: `NumChildren`ʳ

**InstrumentType** (p.85) — M: `Clone`, `SetStartingFretOfNthString`, `StartingFretOfNthString`, `PitchOfNthString`; V: `Balance`ʳ, `Category`ʳ, `ChromaticTransposition`ʷ, `ChromaticTranspositionInScore`ʳ, `ComfortableRangeHigh`ʳ, `ComfortableRangeLow`ʳ, `ConcertClefStyleId`ʳ, `DefaultSoundId`ʳ, `DiatonicTransposition`ʷ, `DiatonicTranspositionInScore`ʳ, `DialogName`ʷ, `FullName`ʳ, `HasBracket`ʳ, `HasKeySignatureOrTuning`ʳ, `InstrumentTypeForChordDiagrams`ʳ, `IsVocal`ʳ, `NumStaveLines`ʳ, `NumStrings`ʳ, `OtherClefStyleId`ʳ, `Pan`ʳ, `ProfessionalRangeHigh`ʳ, `ProfessionalRangeLow`ʳ, `ShortName`ʳ, `StyleId`ʳ, `TransposingClefStyleId`ʳ

**KeySignature** (p.87) — M: none; V: `AsText`ʳ, `IsOneStaffOnly`ʳ, `Major`ʳ, `Sharps`ʳ

**Line** (p.87) — M: none; V: `Duration`ʷ, `EndBarNumber`ʳ, `EndPosition`ʳ, `RhDx`ʷ, `RhDy`ʷ, `StyleId`ʳ, `StyleAsText`ʳ

**LyricItem** (p.88) — M: none; V: `Duration`ʷ, `NumNotes`ʷ, `StyleAsText`ʷ, `StyleId`ʷ, `SyllableType`ʷ, `Text`ʷ

**NoteRest** (p.89) — M: `AddAcciaccaturaBefore`, `AddAppoggiaturaBefore`, `AddNote`, `Delete`, `FlipStem`, `GetArticulation`, `RemoveNote`, `SetArticulation`, `Transpose`, `NoteRest[]`; V: `ArpeggioDx`ʷ, `ArpeggioType`ʷ, `ArpeggioTopDy`ʷ, `ArpeggioBottomDy`ʷ, `ArpeggioHidden`ʷ, `Articulations`ʷ, `Beam`, `CrossStaff`, `DoubleTremolos`ʷ, `Duration`ʳ, `FallDx`ʷ, `FallType`ʷ, `FeatheredBeamType`ʷ, `GraceNote`ʳ, `HasStemlet`ʳ, `Highest`ʳ, `IsAcciaccatura`ʳ, `IsAppoggiatura`ʳ, `Lowest`ʳ, `NoteCount`ʳ, `ParentTupletIfAny`ʳ, `PositionInTuplet`ʳ, `RestPosition`ʷ, `ScoopDx`ʷ, `ScoopType`ʷ, `StemFlipped`ʳ, `StemletType`ʷ, `Stemweight`ʳ, `SingleTremolos`ʷ

**Note** (p.92) — M: `Delete`, `Transpose`; V: `Accidental`ʳ, `AccidentalStyle`ʷ, `Bracketed`ʷ, `Color`ʷ, `ColorAlpha`ʷ, `ColorRed`ʷ, `ColorGreen`ʷ, `ColorBlue`ʷ, `DiatonicPitch`ʷ, `IsAccidentalVisible`ʳ, `Hidden`ʷ, `LvTie`ʷ, `Name`ʳ, `NoteStyle`ʷ, `NoteStyleName`ʷ, `OriginalDeltaSr`ʷ, `OriginalDuration`ʷ, `OriginalVelocity`ʷ, `ParentNoteRest`ʳ, `Pitch`ʳ, `Slide`ʷ, `SlideStyleId`ʷ, `StringNum`ʷ, `Tied`ʷ, `TiedInto`ʷ, `TieIntoStyle`ʷ, `TieStyle`ʷ, `WrittenAccidental`ʳ, `WrittenDiatonicPitch`, `WrittenName`ʳ, `WrittenPitch`ʳ, `UseOriginalDeltaSrForPlayback`, `UseOriginalDurationForPlayback`, `UseOriginalVelocityForPlayback`

**PageNumberChange** (p.95) — M: `SetFormatChangeOnly`, `SetHideOrShow`, `SetPageNumber`, `SetPageNumberFormat`; V: `BarNumber`ʳ, `HideOrShow`ʳ, `PageNumber`ʳ, `PageNumberAsString`ʳ, `PageNumberBlankPageOffset`ʳ, `PageNumberFormat`ʳ

**PluginList** (p.96) — M: `Contains`; V: `NumChildren`ʳ

**Plugin** (p.97) — M: `MethodExists`, `DataExists`, `DialogExists`; V: `File`ʳ, `Name`ʳ

**RehearsalMark** (p.97) — M: none; V: `Mark`, `MarkAsText`

**Score** (p.98) — M: `AddBars`, `ApplyStyle`, `ClefStyleId`, `CreateInstrument`, `CreateInstrumentAtBottom`, `CreateInstrumentAtBottomReturnStave`, `CreateInstrumentAtTop`, `CreateInstrumentAtTopReturnStave`, `CreateInstrumentReturnStave`, `ExportHouseStyle`, `ExportPartsAsPDF`, `ExportScoreAsPDF`, `ExtractParts`, `FreezeMagneticLayoutPositions`, `GetLocationTime`, `GetVersions`, `HideEmptyStaves`, `GetVersions`, `InsertBars`, `InternalPageNumToExternalPageNum`, `IsScoreSubset`, `LineStyleId`, `NoteStyleIndex`, `NthStaff`, `OptimizeStaffSpacing`, `PlayLiveTempo`, `RemoveAllHighlights`, `RemoveVideo`, `RenameTextStyle`, `Save`, `SaveAs`, `SaveAsAudio`, `SaveAsCompressedAudio`, `SaveAsEarlierVersion`, `SaveAsSibelius2`, `SaveAsSibelius3`, `SaveAsSibelius4`, `SaveAsSibelius5`, `SaveAsSibelius6`, `SaveAsSibelius7`, `SaveAsSibelius7_5`, `SaveAsSibelius8`, `SaveAsSibelius8_5`, `SaveAsSibelius8_6`, `SaveAsSibelius2020_1`, `SaveAsSibelius2020_1`, `SaveCopyAs`, `SetPlaybackPos`, `ShowEmptyStaves`, `StaveTypeId`, `SystemCount`, `SymbolExists`, `SymbolIndex`, `TextStyleId`, `ViewLiveTempo`; V: `Arranger`ʷ, `Artist`ʷ, `AutoOptimizeEnabled`ʷ, `AutoRespaceEnabled`ʷ, `Barlines`ʳ, `BarPlaybackOrder`ʷ, `BarPlaybackOrderString`ʷ, `BracketsAndBraces`ʳ, `Composer`ʷ, `ComposerDates`ʷ, `Copyist`ʷ, `Copyright`ʷ, `CurrentDynamicPart`ʷ, `CurrentPlaybackPosBar`, `CurrentPlaybackPosSr`, `CustomParts`ʳ, `Dedication`ʷ, `DocumentSetup`ʳ, `DynamicParts`ʳ, `EditingLocked`ʷ, `EnableScorchPrinting`ʷ, `EngravingRules`ʳ, `FileName`ʳ, `FocusOnStaves`ʷ, `HitPoints`ʷ, `InstrumentChanges`ʷ, `InstrumentTypes`, `IsDynamicPart`ʳ, `LiveMode`ʷ, `Lyricist`ʷ, `MagneticLayoutEnabled`ʷ, `MainMusicFontName`ʷ, `MainTextFontName`ʷ, `MusicTextFontName`ʷ, `NumberOfPrintCopies`ʷ, `OpusNumber`ʷ, `OriginalProgramVersion`, `OtherInformation`ʷ, `PageCount`ʳ, `PartName`ʷ, `Publisher`ʷ, `Redraw`ʷ, `ScoreDuration`ʳ, `ScoreEndTime`ʳ, `ScoreHeight`ʳ, `ScoreStartTime`ʳ, `ScoreWidth`ʳ, `Selection`ʳ, `ShowMultiRests`ʷ, `StaffCount`ʳ, `StaffHeight`ʳ, `Subtitle`ʷ, `SystemCount`ʳ, `SystemObjectPositions`ʳ, `SystemStaff`ʳ, `Title`ʷ, `TransposingScore`ʷ, `UsingManualBarPlayOrder`ʳ, `YearOfComposition`ʷ

**Selection** (p.107) — M: `Clear`, `ClipboardContainsData`, `Copy`, `Delete`, `ExcludeStaff`, `HideSelectedEmptyStaves`, `IncludeStaff`, `Paste`, `PasteToPosition`, `RestoreSelection`, `Respace`, `RespaceIncludeHiddenNotes`, `RespaceIgnoreHiddenNotes`, `SelectPassage`, `SelectSystemPassage`, `StoreCurrentSelection`, `Transpose`; V: `BottomStaff`ʳ, `FirstBarNumber`ʳ, `FirstBarNumberString`ʳ, `FirstBarSr`ʳ, `IsPassage`ʳ, `IsSystemPassage`ʳ, `LastBarNumber`ʳ, `LastBarNumberString`ʳ, `LastBarSr`ʳ, `TopStaff`ʳ

**Sibelius** (p.110) — M: `AppendLineToFile`, `AppendLineToRTFFile`, `AppendTextFile`, `CalculateDegree`, `CalculateInterval`, `Close`, `CloseAllWindows`, `CloseAllWindowsForScore`, `CloseDialog`, `CloseWindow`, `CommandExists`, `CreateFolder`, `CreateProgressDialog`, `CreateRTFFile`, `CreateTextFile`, `DestroyProgressDialog`, `EarlierVersionIdFromName`, `EnableControlById`, `EnableNthControl`, `Execute`, `FileExists`, `FolderExists`, `FindCommandId`, `FindCommandName`, `FindStyleId`, `GetCurrentScoreViewType`, `GetDocumentsFolder`, `GetElapsedCentiSeconds`, `GetElapsedMilliSeconds`, `GetElapsedSeconds`, `GetFile`, `GetFolder`, `GetListOfCommandNamesInCategory`, `GetNotesForChord`, `GetNotesForGuitarChord`, `GetScoresFolder`, `GetSyllabifier`, `GetUserApplicationDataFolder`, `GetUserSibeliusFolder`, `GoToEnd`, `GoToStart`, `IsDynamicPartOpen`, `IsFontFamilyInstalled`, `LaunchApplication`, `LiveTempoTap`, `MakeSafeFileName`, `MessageBox`, `MoveActiveViewToBar`, `MoveActiveViewToSelection`, `New`, `NthScore`, `Open`, `Play`, `PlayFromSelection`, `PlayFromStart`, `PrependScreenreaderText`, `Print`, `PrintAllDynamicParts`, `RandomNumber`, `RandomSeed`, `RandomSeedTime`, `RefreshDialog`, `ResetStopWatch`, `ReadTextFile`, `ScreenreaderText`, `SelectFileToOpen`, `SelectFolder`, `SetCurrentScoreViewType`, `SetFocusToControl`, `ShowDialog`, `ShowDynamicPart`, `ShowTraceWindow`, `StartLiveTempoRecording`, `StopLiveTempoRecording`, `Stop`, `UpdateProgressDialog`, `YesNoMessageBox`; V: `ActiveScore`ʷ, `ApplicationLanguage`ʳ, `ApplicationLanguageIsoString`ʳ, `AvailableCommands`, `CommandCategories`, `CurrentTime`ʳ, `CurrentDateShort`ʳ, `CurrentDateLong`ʳ, `CurrentDate`ʳ, `EarlierVersionNames`, `FontFamilies`ʳ, `HouseStyles`, `LocalizedApplicationLanguage`ʳ, `ManuscriptPapers`, `OSVersionString`, `Plugins`, `Playing`ʳ, `ProgramVersion`, `ScoreCount`ʳ, `SuppressDefaultScreenreaderText`ʷ, `ViewAnnotations`ʷ, `ViewAttachmentLines`ʷ, `ViewBarNumbers`ʷ, `ViewComments`ʷ, `ViewHandles`ʷ, `ViewHiddenObjects`ʷ, `ViewHighlights`ʷ, `ViewLayoutMarks`ʷ, `ViewNoteVelocities`ʷ, `ViewNoteColors`ʷ, `ViewPageMargins`ʷ, `ViewPlaybackLine`ʷ, `ViewReplayMarker`ʷ

**SoundInfo** (p.120) — M: `Clone`, `CreateAt`, `MoveTo`, `MoveToNext`, `MoveToPrevious`; V: `ActualSoundId`ʳ, `BarNum`ʳ, `IsDrumStave`ʳ, `NthRepeat`ʷ, `NumTimesBarPlayed`ʳ, `PatchName`ʳ, `Position`ʷ, `RequestedSoundId`ʳ, `SoundChangeIndex`ʳ, `SoundSetName`ʳ, `StaveNum`ʳ

**SparseArray** (p.122) — M: `Concat`, `Join`, `Push`, `Pop`, `Reverse`, `Slice`, `Array.ConvertToSparseArray`; V: `Length`ʷ, `ValidIndices`

**SpecialBarline** (p.123) — M: none; V: `BarlineType`, `BarlineInternalType`

**Staff** (p.123) — M: `AddClef`, `AddLine`, `AddNote`, `AddStaffAbove`, `AddStaffBelow`, `AddSymbol`, `CurrentKeySignature`, `NthBar`, `ResetSpaceAroundStaff`, `ScaleFactorChange`, `SetSound`, `SetSoundID`, `SoundIDAtPosition`, `Staff[]`; V: `BankHigh`ʷ, `BankLow`ʷ, `BarCount`ʳ, `BarNumber`ʳ, `Channel`ʷ, `Distance`ʷ, `FullInstrumentName`ʷ, `FullInstrumentNameWithFormatting`ʷ, `FullStaffName`ʷ, `FullStaffNameWithFormatting`ʷ, `NumStavesInSameInstrument`ʳ, `InitialClefStyle`ʳ, `InitialClefStyleId`ʳ, `InitialInstrumentType`, `InitialKeySignature`ʳ, `InitialStyleId`ʳ, `InstrumentName`ʷ, `IsSystemStaff`ʳ, `IsVocalStaff`ʳ, `MuteMode`ʷ, `Pan`ʷ, `ParentScore`ʳ, `ShortInstrumentName`ʷ, `ShortInstrumentNameWithFormatting`ʷ, `ShortStaffName`ʷ, `ShortStaffNameWithFormatting`ʷ, `ShowInFocusOnStaves`ʷ, `Solo`ʷ, `SoundIdOverrideIfAny`ʳ, `Small`ʷ, `StaffNum`ʳ, `Volume`ʷ

**Syllabifier** (p.127) — M: `AbbreviateUsingApostrophe`, `GetNthSyllable`, `NthSyllableEndsWord`, `Syllabify`; V: `AbbreviateUsingApostrophe`ʳ, `AvailableLanguageIds`ʳ, `AvailableLanguages`ʳ, `NumberOfSyllables`ʳ, `SyllabifiedString`ʳ

**SymbolItem and SystemSymbolItem** (p.128) — M: none; V: `Index`ʳ, `Name`ʳ, `Size`ʷ

**SystemObjectPositions** (p.129) — M: `GetNthStaffShowsSystemObjects`, `SetNthStaffShowsSystemObjects`, `Clear`; V: `NumStavesShowingSystemObjects`ʳ, `ShowSystemObjectsBelowBottomStaff`ʷ

**SystemStaff, Staff, Selection, Bar and, all BarObject-derived Objects** (p.129) — M: none; V: `IsALine`, `Type`

**SystemStaff** (p.129) — M: `CurrentKeySignature`, `CurrentTimeSignature`, `NthBar`, `SystemStaff[]`; V: `BarCount`ʳ, `InitialKeySignature`ʳ, `IsSystemStaff`ʳ

**Text and SystemTextItem** (p.130) — M: none; V: `EraseBackground`ʷ, `EraseBackgroundOverridden`ʷ, `InitialFontName`ʳ, `InitialFontSize`ʳ, `JumpAtEndOfBar`ʷ, `StyleAsText`ʷ, `StyleId`ʷ, `Text`ʷ, `TextWithFormatting`ʳ, `TextWithFormattingAsString`ʳ

**TimeSignature** (p.131) — M: none; V: `AllowCautionary`ʷ, `Denominator`ʳ, `Numerator`ʳ, `Text`ʳ

**TreeNode** (p.131) — M: `WriteToString`; V: `Label`, `NumChildren`

**Tuplet** (p.132) — M: `AddNestedTuplet`, `AddNote`, `utils.SplitTuplet`; V: `Bracket`, `FullDuration`, `Left`ʳ, `ParentTupletIfAny`ʳ, `PlayedDuration`ʳ, `PositionInTuplet`ʳ, `Right`ʳ, `Style`, `Text`ʳ, `Unit`ʳ

**Utils** (p.133) — M: `utils.AbsoluteValue`, `utils.AddFractions`, `utils.BinaryString`, `utils.bwAND`, `utils.bwOR`, `utils.bwXOR`, `utils.CapableOfDeletion`, `utils.CaseInsensitiveComparison`, `utils.CastToBool`, `utils.CastToInt`, `utils.CastToStr`, `utils.CombineArraysOfBool`, `utils.CombineArraysOfInt`, `utils.CombineArraysOfString`, `utils.CopyTextFile`, `utils.CreateArrayBlanket`, `utils.DeleteStaff`, `utils.DenaryValue`, `utils.DivideFractions`, `utils.ExtractFileName`, `utils.Format`, `utils.FormatTime`, `utils.FractionAsDecimal`, `utils.FractionDenominator`, `utils.FractionNumerator`, `utils.GetAppDir`, `utils.GetArrayIndex`, `utils.GetBits`, `utils.GetGlobalApplicationDataDir`, `utils.GetLocationTime`, `utils.GetMillisecondsFromTime`, `utils.GetMinutesFromTime`, `utils.GetObjectTime`, `utils.GetPluginId`, `utils.GetSibeliusPluginsFolder`, `utils.GetSibMajorVersion`, `utils.GreatestCommonDivisor`, `utils.IsInArray`, `utils.IsNumeric`, `utils.LowerCase`, `utils.MakeFraction`, `utils.max`, `utils.min`, `utils.MultiplyFractions`, `utils.PatternCount`, `utils.Pos`, `utils.PosReverse`, `utils.RaisePower`, `utils.Replace`, `utils.ReverseArrayOfBool`, `utils.ReverseArrayOfInt`, `utils.ReverseArrayOfString`, `utils.RoundToNDecimalPlaces`, `utils.SetDefaultIfNotInArray`, `utils.shl`, `utils.shr`, `utils.SortArray`, `utils.SortArrayCustom`, `utils.SortArrayNumeric`, `utils.SplitTuplet`, `utils.StartComponentManager`, `utils.SubtractFractions`, `utils.UpperCase`; V: none

**VersionHistory** (p.138) — M: `AddVersion`, `DeleteNthVersion`, `GetNthVersion`; V: `NumChildren`

**Version** (p.138) — M: `AddComment`, `Close`, `GetNthComment`, `DeleteNthComment`, `OpenAndReturnScore`; V: `EndDate`ʳ, `Name`ʷ, `NumComments`ʳ, `StartDate`ʳ

**VersionComment** (p.139) — M: none; V: `Text`ʷ, `TimeStamp`, `UserName`ʳ


---

## 12. .sib file format (static inspection, inferred)

Files examined (read only, nothing copied): `Resources/en.lproj/Manuscript Paper/Piano.sib` (84,877 B), `Blank.sib` (83,079 B), `Components/Score Starter Templates/GSID_01_01.sib` (88,302 B), `Components/Worksheet Creator/Worksheets/01TrebleClef.sib` (23,440 B, old format), `Resources/en.lproj/House Styles/Standard Opus (Times).lib` (121,266 B). Tools: `xxd`, `file` (reports just "data") and a Node script (entropy, zlib probes, strings).

### 12.1 Header (current container, observed bytes)

| Offset | Bytes (Piano.sib) | Meaning | Tag |
|---|---|---|---|
| 0x00 | `0F` | constant lead byte in every file | exact (observed) / meaning unknown |
| 0x01–0x08 | `SIBELIUS` | ASCII magic (the same for `.sib` and `.lib`) | exact |
| 0x09–0x0A | `00 00` | — | exact |
| 0x0B | `40` | **format generation**: `0x40` in all 26.8 manuscript papers and most score-starter templates; `0x3D` and `0x45` in house styles; `0x1A`–`0x39` in older bundled worksheets and templates | observed across ~2,700 bundled .sib/.lib; meaning inferred |
| 0x0C–0x0E | `00 01 00` | minor revision (`00 01` for .sib 0x40; `00 0E` for .lib 0x3D; `00 09` for old 0x1A) | inferred |
| 0x0F–0x11 | `A5 24 25` | differs in every file (Blank `A1 31 DA`, GSID `AB D2 FA`, .lib `EB 8D EC`); zero in the inner header | unknown (checksum/hash?) |
| 0x12–0x15 | `00 00 00 30` | constant 48 | unknown |
| 0x16–0x1D | `00 00 00 02  00 00 00 01` (.sib) / `…01 …02` (.lib) | two small ints, swapped between .sib and .lib: probably container kind or section count | inferred |
| 0x1E–0x21 | `00 00 00 2A` (.sib) / `00 00 00 22` (.lib) | **offset of the inner header**: the second `SIBELIUS` magic is at 0x2B (.sib) / 0x23 (.lib) | exact (observed match) |
| 0x2A (.sib) / 0x22 (.lib) | `0F "SIBELIUS" 00 00 40 00 01 00 00 00 00 00 00 00 3A 00 00 00 00` | inner header: the same version bytes, a zeroed varying field, the constant `00 00 00 3A` | exact (observed) |
| 0x44 (.sib) / 0x3C (.lib) | — | start of the opaque body | inferred |

The **old format** (`0x1A`, e.g. `01TrebleClef.sib`) has only one header, `0F "SIBELIUS" 00 00 1A 00 09 00 2D B3 D8 00 00 00 3A`, with the body at 0x1A. The current format therefore looks like an outer container that wraps an old-style header and body (inferred).

### 12.2 Body

| Test | Result |
|---|---|
| Shannon entropy | 7.998 bits/byte overall; 7.94–7.96 for every 4 KB block (Piano, Blank, GSID, .lib, and the old worksheet) |
| zlib (`78 01/5E/9C/DA`) candidates | 3–10 per file; `zlib.inflateSync` fails at every one |
| raw deflate / gzip at the header ends | no valid stream (one 1-byte false positive in the .lib) |
| gzip re-compression of the body | ratio 1.001 (incompressible) |
| repeated 16-byte blocks | none; body length is not a multiple of 8 or 16 (84,809 B, mod 16 = 9) |
| readable strings | ASCII: only the two `SIBELIUS` magics plus random 6-char noise; UTF-16: none. No instrument names, text styles or fonts visible |
| main binary (`MacOS/Sibelius`) | statically contains zlib **1.2.5** (the "inflate 1.2.5 … Mark Adler" banner) and a C++ RTTI class name `Blowfish_` |

**Conclusion (inferred):** the body is **encrypted**, probably compressed with deflate first and then enciphered with a stream or feedback mode, since the length is not block-aligned. A zlib 1.2.5 and a `Blowfish_` class in the binary fit that, but this was not verified. No plaintext structure can be recovered statically, so `.sib` is not a practical interchange format for Piano Trainer. Use MusicXML instead: Sibelius ships the MusicXML DTDs in `Components/MusicXML/` and exports MusicXML. House styles (`.lib`) use the same container with a different version byte, so they are opaque too. Limit: about 20 minutes of inspection; no disassembly of the reader code was done.

---

## 13. Takeaways for Piano Trainer's TypeScript model

1. **Ticks: 256 per crotchet, positions relative to the bar** (`{bar, pos}` plus a global offset for convenience). Avoid integer ticks for tuplets: Sibelius rounds 256·2/3 to 171/341. Use a rational `{num, den}` duration or a tick base divisible by 3, 5 and 7 (e.g. 960 or 6720 per crotchet), and keep the *nominal* value and the *tuplet ratio* separately, as `Tuplet.Unit/Left/Right` does.
2. **Pitch = `{midi, diatonic}`** (sounding), with the accidental derived as `midi − natural(diatonic)` and a display-only `accidentalStyle` (normal / hidden / cautionary / bracketed). Written pitch is computed from the instrument's `{chromatic, diatonic}` transposition, never stored.
3. **Voices 1–4 per staff on each NoteRest**. Non-note items (text, lines) carry a **voice bitmask**, where "all voices" is the default for clefs, key signatures and system items. Ties are flags on the Note, articulations a bitset on the NoteRest, grace notes are NoteRests flagged `grace` and attached to the following note with no duration in the bar.
4. **Graphic offsets in 1/32 staff space** (`dx`, `dy` with +y = up from the middle line) plus a sparse **per-part override map** (`dx/dy/hidden/cue/stemFlip/spelling`). This is the Dynamic Parts model: one musical truth, layout and visibility per view.
5. **Spanners as time spans**, not note links: `Line {start: pos, duration, styleId, rhDx, rhDy}`, with a style-ID vocabulary (`line.staff.slur.up`, `text.staff.expression`, `clef.treble`, `instrument.keyboard.piano`). Keep string style IDs, not enums, so house styles and Verovio/MusicXML mapping stay data-driven. A separate **system staff** holds bar-global items (time/key signatures, tempo, rehearsal marks, repeats/barlines).
