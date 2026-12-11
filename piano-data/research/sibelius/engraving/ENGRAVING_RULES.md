# Sibelius 26.8 — Engraving Rules, Document Setup, Note Spacing, Magnetic Layout, Layout

Every option of **Appearance > House Style > Engraving Rules** (23 pages, 387 controls), with the exact UI label, the default documented in the manual, and the **factory value** of the default house style (Standard Opus (Times): music text font Opus Text Std, text font Times New Roman). Machine-readable: `engraving-rules.json` (same data, plus every raw key).

## Sources and how values were recovered
| Source | What it gave | Confidence |
|---|---|---|
| Factory default score embedded (zlib, Qt resource) in `MacOS/Sibelius`, UTF-16 "SIF" text format, parsed to JSON | Every default value: `Music.Options` (401 keys), `ScoreOptions` (72), `DefaultPartAppearance` (35), `SpacingTable`, `PenStyles`, `RepulserSettings` | **exact** values |
| Qt Designer `.ui` dialog resources (zlib) + `.qm` catalogues embedded in the binary | Exact UI labels, groups, widget ids (e.g. `HS_NOTE_DIALOG`) | **exact** labels |
| Sibelius Reference PDF text ("Reference p.N" = PDF marker page; printed page = N − 56) | Documented defaults, meanings | **exact** where quoted, otherwise paraphrased |
| ManuScript Language reference | Enum/bitmask decoding (articulation constants) | exact |
| Label ↔ internal key pairing | by widget order/name, unit checks against manual values | **inferred** unless stated (column *Conf.*) |

House style .lib files themselves are encrypted/compressed (≈8 bits/byte entropy, no zlib stream) and were **not** decoded; the factory score's house style is the one that ships as the default (Standard Opus (Times)).

## Units
| Kind | Rule |
|---|---|
| su | Most distances are integers in 1/32 staff space (exact: SpacingTable Quarter 112 = 3.5 spaces, Reference p.741; stem pen 3 ≈ 0.1, leger pen 5 = 0.16, Reference p.490) |
| percent | Note/staff scales are plain percent (Cue 75, Grace 60, LegerLineProtrusion 28) |
| fraction | Justification/contract factors are 0–1 fractions (0.65 → 65 %, 0.97 → 97 %) |
| shoulder | Slur/tie shoulder raw/8192 (4915 → 60 %, 7372 → 90 %) (inferred) |
| heightScale | Slur/tie height scale raw/256 (256 → 100 %) (inferred) |
| pageMargins | PageAndStaveMargins *mm in millimetres; *Su in 1/32 space at the current staff size (7 mm staff → 1 Su = 0.0547 mm) |
| partMapDefault | "P:" / __PartMapDefault marks values that each dynamic part may override (score value = part default) |

Key verification: Note Spacing Rule raw values Quarter 112 → 3.5 spaces, Half 190 → 5.94, Whole 262 → 8.19 match Reference p.741 exactly, so 1 raw unit = 1/32 staff space (**exact**). Column "Factory" shows *raw → converted*.

## Counts
| Count | Value |
|---|---|
| engravingRulesPages | 23 |
| engravingRulesOptions | 387 |
| optionsWithInternalKey | 369 |
| optionsWithoutKey | 18 |
| musicOptionsKeys | 401 |
| musicOptionsMapped | 339 |
| musicOptionsUnmapped | 62 |
| scoreOptionsKeys | 72 |
| partAppearanceKeys | 35 |
| magneticLayoutTypes | 109 |


# Engraving Rules pages

Columns: **Label** (exact UI text; "n" = the number box) · **Group** (box in the dialog page) · **Control** · **Manual default** · **Factory** (internal key = raw → converted, unit) · **Conf.** (label↔key pairing) · **Meaning** · **Source**.

## Accidentals and Dots
UI resource `HS_NOTE_DIALOG`; manual: Reference p.473, Reference p.474, Reference p.477, Reference p.241.

| Label | Group | Control | Manual default | Factory | Conf. | Meaning | Source |
|---|---|---|---|---|---|---|---|
| n spaces between | Accidentals in Chords | number | not documented | O.AccidentalHGap = 4 → 0.13 staff spaces | exact | Horizontal gap between columns of accidentals in a chord. | .ui HS_NOTE_DIALOG; Value: SIF (Music.Options.AccidentalHGap) |
| n spaces vertical gap between accidentals | Accidentals in Chords | number | not documented | O.AccidentalVGap = 2 → 0.06 staff spaces | exact | Minimum vertical clearance between stacked accidentals. | .ui HS_NOTE_DIALOG; Value: SIF (Music.Options.AccidentalVGap) |
| n spaces after rightmost accidental | Accidentals in Chords | number | not documented | O.AccidentalFirstHGap = 9 → 0.28 staff spaces | exact | Gap between the accidental nearest the notehead and the notehead. | .ui HS_NOTE_DIALOG; Value: SIF (Music.Options.AccidentalFirstHGap) |
| Prefer top accidental at right | Accidentals in Chords | checkbox | not documented | O.TopAccidentalAtRight = false → off checkbox | exact | Stacking order: put the highest accidental in the column nearest the chord. | .ui HS_NOTE_DIALOG; Value: SIF (Music.Options.TopAccidentalAtRight) |
| Prefer voice 1's accidentals at right | Accidentals in Chords | checkbox | not documented | O.TopVoiceAccidentalsAtRight = true → on checkbox | exact | In multi-voice chords, voice 1 accidentals take the column nearest the notes. | .ui HS_NOTE_DIALOG; Value: SIF (Music.Options.TopVoiceAccidentalsAtRight) |
| n spaces after note | Rhythm Dots | number | not documented | O.NoteDotGap = 16 → 0.5 staff spaces | exact | Gap from notehead to first rhythm dot. | .ui HS_NOTE_DIALOG; Value: SIF (Music.Options.NoteDotGap) |
| n spaces after rest | Rhythm Dots | number | not documented | O.RestDotGap = 8 → 0.25 staff spaces | exact | Gap from rest to first rhythm dot. | .ui HS_NOTE_DIALOG; Value: SIF (Music.Options.RestDotGap) |
| n spaces between dots | Rhythm Dots | number | not documented | O.DotDotGap = 19 → 0.59 staff spaces | exact | Gap between successive dots of double/triple dotted notes. | .ui HS_NOTE_DIALOG; Value: SIF (Music.Options.DotDotGap) |
| Show cautionary accidentals where accidental in previous bar differed from key signature | Cautionary Accidentals | checkbox | not documented | O.ShouldDrawAutoCautionaryAccidentals = true → on checkbox (per-part) | exact | Automatic courtesy accidentals in the bar after an altered note. | .ui HS_NOTE_DIALOG; Value: SIF (Music.Options.ShouldDrawAutoCautionaryAccidentals); Reference p.473 |
| Show cautionary accidentals in parentheses | Cautionary Accidentals | checkbox | off (manual: not in parentheses by default) | O.ShouldBracketAutoCautionaryAccidentals = false → off checkbox (per-part) | exact | Draw automatic cautionaries in round brackets. | .ui HS_NOTE_DIALOG; Value: SIF (Music.Options.ShouldBracketAutoCautionaryAccidentals); Reference p.473 |
| Show auto cautionaries in all octaves | Cautionary Accidentals | checkbox | not documented | O.ShouldApplyAutoCautionaryAccidentalsToAllOctaves = true → on checkbox (per-part) | exact | Cautionaries also for the same pitch class in other octaves. | .ui HS_NOTE_DIALOG; Value: SIF (Music.Options.ShouldApplyAutoCautionaryAccidentalsToAllOctaves) |
| Apply auto cautionaries only up to first note of next bar | Cautionary Accidentals | checkbox | not documented | O.OnlyApplyAutoCautionariesToFirstNoteOfNextBar = false → off checkbox (per-part) | exact | Limit courtesy accidentals to the first note of the following bar. | .ui HS_NOTE_DIALOG; Value: SIF (Music.Options.OnlyApplyAutoCautionariesToFirstNoteOfNextBar) |
| Restate accidental when note is tied across a system break | Cautionary Accidentals | checkbox | not documented | O.RestateTiedAccidentalsAtStartOfSystem = true → on checkbox | exact | Repeat the accidental on a tied note continuing on a new system. | .ui HS_NOTE_DIALOG; Value: SIF (Music.Options.RestateTiedAccidentalsAtStartOfSystem); Reference p.474 |
| Show restated accidentals on ties in parentheses | Cautionary Accidentals | checkbox | not documented | O.BracketRestatedTiedAccidentals = true → on checkbox | exact | Bracket that restated accidental. | .ui HS_NOTE_DIALOG; Value: SIF (Music.Options.BracketRestatedTiedAccidentals) |
| Restate accidental when seen in a new voice | Cautionary Accidentals | checkbox | not documented | O.RestateAccidentalsWhenSeenInNewVoice = true → on checkbox (per-part) | exact | Accidentals are tracked per voice; repeat when another voice plays the note. | .ui HS_NOTE_DIALOG; Value: SIF (Music.Options.RestateAccidentalsWhenSeenInNewVoice); Reference p.473 |
| Show restated accidentals in a new voice in parentheses | Cautionary Accidentals | checkbox | not documented | O.BracketRestatedAccidentalsInNewVoice = false → off checkbox (per-part) | exact | Bracket those restated accidentals. | .ui HS_NOTE_DIALOG; Value: SIF (Music.Options.BracketRestatedAccidentalsInNewVoice) |
| Allow hidden notes to update accidentals | Cautionary Accidentals | checkbox | not documented | O.AllowHiddenNotesToUpdateAccidentals = false → off checkbox | exact | Whether hidden notes count when deciding which accidentals to show. | .ui HS_NOTE_DIALOG; Value: SIF (Music.Options.AllowHiddenNotesToUpdateAccidentals); Reference p.241 |
| Respace score after updating Cautionary Accidental rules | Cautionary Accidentals | checkbox | not documented | O.RespaceAfterUpdatingCautionaryAccidentals = true → on checkbox | exact | Run Reset Note Spacing after these rules change. | .ui HS_NOTE_DIALOG; Value: SIF (Music.Options.RespaceAfterUpdatingCautionaryAccidentals) |
| Rules for accidentals apply to cross-staff notes | Cross-staff Accidentals | checkbox | on in new scores, off in existing (older) scores | O.CrossStaffAccidentalsRules = true → on checkbox | exact | Treat cross-staff notes as belonging to the destination staff for accidental rules. — ManuScript EngravingRules.CrossStaffAccidentals documents this label. | .ui HS_NOTE_DIALOG; Value: SIF (Music.Options.CrossStaffAccidentalsRules); Reference p.477 |

## Articulation
UI resource `HS_ARTICULATION_DIALOG`; manual: Reference p.481, Reference p.482, Reference p.483, Reference p.86.

| Label | Group | Control | Manual default | Factory | Conf. | Meaning | Source |
|---|---|---|---|---|---|---|---|
| Always above | (articulation grid) | checkbox grid (16 articulations) | not documented | O.ArticulationAbove = 30656 → ["Marcato","Harmonic","Plus","Up-bow","Down-bow","Square fermata","Fermata (pause)","Triangle fermata (TriPause)"] bitmask over 16 articulations (bit i = ManuScript articulation constant i) | exact | Articulation always placed above the staff regardless of stem direction. | .ui HS_ARTICULATION_DIALOG; Value: SIF (Music.Options.ArticulationAbove); Reference p.481 |
| Allowed in staff | (articulation grid) | checkbox grid (16 articulations) | manual: staccato and tenuto (most publishers); harmonics sometimes; accents rarely | O.ArticulationInStave = 126 → ["Staccato","Staccatissimo","Wedge","Tenuto","Accent","Marcato"] bitmask over 16 articulations (bit i = ManuScript articulation constant i) | exact | Articulation may sit between staff lines. | .ui HS_ARTICULATION_DIALOG; Value: SIF (Music.Options.ArticulationInStave); Reference p.481 |
| ...inside start or end of slur | (articulation grid) | checkbox grid (16 articulations) | staccato and tenuto inside, others outside | O.ArticulationInsideSlur = 30 → ["Staccato","Staccatissimo","Wedge","Tenuto"] bitmask over 16 articulations (bit i = ManuScript articulation constant i) | exact | Articulation goes nearer the note than a slur end. | .ui HS_ARTICULATION_DIALOG; Value: SIF (Music.Options.ArticulationInsideSlur); Reference p.481 |
| ...inside middle of slur | (articulation grid) | checkbox grid (16 articulations) | all inside except bowing marks and fermatas; only with Magnetic Layout | O.ArticulationInsideSlurMiddle = 511 → ["Custom 1 (Custom1Artic)","Staccato","Staccatissimo","Wedge","Tenuto","Accent","Marcato","Harmonic","Plus"] bitmask over 16 articulations (bit i = ManuScript articulation constant i) | exact | Articulation may sit under the arc of a slur. | .ui HS_ARTICULATION_DIALOG; Value: SIF (Music.Options.ArticulationInsideSlurMiddle); Reference p.481 |
| ...inside tuplet | (articulation grid) | checkbox grid (16 articulations) | all inside except bowing marks and fermatas | O.ArticulationInsideTuplet = 511 → ["Custom 1 (Custom1Artic)","Staccato","Staccatissimo","Wedge","Tenuto","Accent","Marcato","Harmonic","Plus"] bitmask over 16 articulations (bit i = ManuScript articulation constant i) | exact | Articulation goes nearer the note than a tuplet bracket. | .ui HS_ARTICULATION_DIALOG; Value: SIF (Music.Options.ArticulationInsideTuplet); Reference p.481 |
| Position of articulations when near the stem: (radio group) | Horizontal Position | radio | Center staccatos on stem | O.ArticulationXPos = 2 → Center staccatos on stem (?) enum | inferred | Horizontal placement of stem-end articulations. — Enum order not documented; raw 2 matches the manual default "Center staccatos on stem" only if 2 = that choice (inferred). Half-centering is a separate flag (StaccatosHalfCentred). | .ui HS_ARTICULATION_DIALOG; Value: SIF (Music.Options.ArticulationXPos); Reference p.482 |
| Center staccatos on stem | Horizontal Position | radio | selected (the default choice) | O.ArticulationXPos = 2 → selected (inferred) enum | inferred | Centre on the stem when the nearest stem-end articulation is staccato/staccatissimo/wedge. | .ui HS_ARTICULATION_DIALOG; Value: SIF (Music.Options.ArticulationXPos); Reference p.482 |
| but center articulations on notehead when combined with staccatos — at same end | Horizontal Position | checkbox | off | O.AllowCentredStaccatosWithOtherArticsAtSameEnd = true → off checkbox | inferred | If staccato is combined with another articulation at the stem end, centre on the notehead. — Checkbox shown = NOT AllowCentredStaccatos…AtSameEnd (raw true → unchecked), consistent with manual default off. | .ui HS_ARTICULATION_DIALOG; Value: SIF (Music.Options.AllowCentredStaccatosWithOtherArticsAtSameEnd); Reference p.482 |
| but center articulations on notehead when combined with staccatos — at opposite end | Horizontal Position | checkbox | off | O.AllowCentredStaccatosWithOtherArticsAtOppositeEnd = true → off checkbox | inferred | Centre a stem-end staccato on the notehead if another articulation is at the notehead end. | .ui HS_ARTICULATION_DIALOG; Value: SIF (Music.Options.AllowCentredStaccatosWithOtherArticsAtOppositeEnd); Reference p.482 |
| Half-center staccatos on stem | Horizontal Position | radio | not selected | O.StaccatosHalfCentred = false → off checkbox | inferred | Like Center staccatos on stem but halfway between stem and notehead centre. | .ui HS_ARTICULATION_DIALOG; Value: SIF (Music.Options.StaccatosHalfCentred); Reference p.482 |
| Center all on stem | Horizontal Position | radio | not selected | O.ArticulationCentredOnStem = false → off checkbox | inferred | All stem-end articulations centred on the stem. | .ui HS_ARTICULATION_DIALOG; Value: SIF (Music.Options.ArticulationCentredOnStem); Reference p.482 |
| Center all on notehead | Horizontal Position | radio | not selected | O.ArticulationXPos = 2 → not selected (inferred) enum | inferred | Stem-end articulations centred on the notehead beside the stem. | .ui HS_ARTICULATION_DIALOG; Value: SIF (Music.Options.ArticulationXPos); Reference p.482 |
| n spaces from notehead | Vertical Position | number | not documented | O.ArticulationHeadGap = 16 → 0.5 staff spaces | exact | Distance of nearest articulation at the notehead end. | .ui HS_ARTICULATION_DIALOG; Value: SIF (Music.Options.ArticulationHeadGap); Reference p.482 |
| n spaces between articulations | Vertical Position | number | not documented | O.ArticulationSeparation = 8 → 0.25 staff spaces | exact | Gap between stacked articulations. | .ui HS_ARTICULATION_DIALOG; Value: SIF (Music.Options.ArticulationSeparation); Reference p.482 |
| n spaces from stem | Vertical Position | number | not documented | O.ArticulationStemGap = 16 → 0.5 staff spaces | exact | Distance of nearest articulation at the stem end. | .ui HS_ARTICULATION_DIALOG; Value: SIF (Music.Options.ArticulationStemGap); Reference p.482 |
| n spaces above staff for articulations not allowed in staff | Vertical Position | number | not documented | O.ArticulationStaveGap = 16 → 0.5 staff spaces | exact | Gap between outer staff line and innermost out-of-staff articulation. | .ui HS_ARTICULATION_DIALOG; Value: SIF (Music.Options.ArticulationStaveGap); Reference p.482 |
| Fermatas (pauses) on bar rests: n spaces above staff | Vertical Position | number | not documented | O.PauseDyAboveStave = 16 → 0.5 staff spaces | exact | Height of a fermata on a bar rest above the staff. | .ui HS_ARTICULATION_DIALOG; Value: SIF (Music.Options.PauseDyAboveStave) |
| New articulation positioning rule | (page bottom) | checkbox | should normally be on | O.NewV6ArticulationPositionRule = true → on checkbox | exact | Improved placement for stem-down notes above the middle line and flipped notes. | .ui HS_ARTICULATION_DIALOG; Value: SIF (Music.Options.NewV6ArticulationPositionRule); Reference p.483, Reference p.86 |
| Allow extra space for accents, marcatos, wedges and staccatissimos in staff | (page bottom) | checkbox | not documented | O.AllowExtraSpaceForAccentOrMarcatoInStave = true → on checkbox | exact | Push these taller in-staff articulations further so they do not touch staff lines. | .ui HS_ARTICULATION_DIALOG; Value: SIF (Music.Options.AllowExtraSpaceForAccentOrMarcatoInStave); Reference p.483 |
| Allow 'always above' articulations to be flipped below | (page bottom) | checkbox | off (exists only for old scores) | O.AllowFlippingOfAboveArticulations = false → off checkbox | exact | Legacy compatibility: let Always-above articulations be flipped. | .ui HS_ARTICULATION_DIALOG; Value: SIF (Music.Options.AllowFlippingOfAboveArticulations); Reference p.483 |
| Allow articulations below the middle of a tuplet bracket to be split | (page bottom) | checkbox | should normally be on | O.AllowArticulationsToSplitBelowMiddleOfTuplet = true → on checkbox | exact | Inside-tuplet articulations may sit inside the middle of a bracket. | .ui HS_ARTICULATION_DIALOG; Value: SIF (Music.Options.AllowArticulationsToSplitBelowMiddleOfTuplet); Reference p.483 |

## Bar Numbers
UI resource `HS_BARNUMBER_DIALOG`; manual: Reference p.569, Reference p.570, Reference p.571, Reference p.572.

| Label | Group | Control | Manual default | Factory | Conf. | Meaning | Source |
|---|---|---|---|---|---|---|---|
| Frequency: (radio group: Every n bars / Every system / No bar numbers) | Appearance | radio | Every system | O.BarNumberFreq = 3 → Every system (inferred from manual default) enum (per-part) | inferred | How often bar numbers are printed. — Raw 3 does not match the ManuScript BarNumberFrequency() category values (0/1/2); internal enum differs. | .ui HS_BARNUMBER_DIALOG; Value: SIF (Music.Options.BarNumberFreq); Reference p.569 |
| Every n bars (combo) | Appearance | dropdown | not documented | O.BarNumberNumericFrequency = 5 → 5 bars (per-part) | exact | n used when Every n bars is chosen. | .ui HS_BARNUMBER_DIALOG; Value: SIF (Music.Options.BarNumberNumericFrequency) |
| Show on first bar of sections | Appearance | checkbox | off | O.BarNumbersAtSectionStart = false → off checkbox (per-part) | exact |  | .ui HS_BARNUMBER_DIALOG; Value: SIF (Music.Options.BarNumbersAtSectionStart); Reference p.570 |
| Hide at rehearsal marks | Appearance | checkbox | not documented | O.OmitBarNumbersAtRehearsalMarks = false → off checkbox (per-part) | exact | Suppress a bar number where a rehearsal mark sits. | .ui HS_BARNUMBER_DIALOG; Value: SIF (Music.Options.OmitBarNumbersAtRehearsalMarks) |
| Count repeats: | Appearance | checkbox | off | not found in SIF | n/a | Number bars as played through repeats. — No dedicated boolean found among the 401 Options keys; may be encoded in BarNumberRepeatCountFormat or stored elsewhere (not found). | .ui HS_BARNUMBER_DIALOG; Reference p.570, Reference p.809 |
| Count repeats: (format combo) | Appearance | dropdown | 10 (20): repeated bars in parentheses (the default option) | O.BarNumberRepeatCountFormat = 0 → first format in list = 10 (20) (inferred) enum | inferred | How repeated bar numbers are written. | .ui HS_BARNUMBER_DIALOG; Value: SIF (Music.Options.BarNumberRepeatCountFormat); Reference p.572 |
| Show range of bars on multirests (e.g. 5-8) | Appearance | checkbox | not documented | O.MultiRestBarNumberStyle = 0 → off enum (per-part) | inferred | Bar number on a multirest shows the bar range. | .ui HS_BARNUMBER_DIALOG; Value: SIF (Music.Options.MultiRestBarNumberStyle) |
| Center range on multirest | Appearance | checkbox | not documented | O.CentredMultiRestBarNumbers = false → off checkbox (per-part) | exact |  | .ui HS_BARNUMBER_DIALOG; Value: SIF (Music.Options.CentredMultiRestBarNumbers) |
| Distance below staff: n spaces | Appearance | number | not documented | O.CentredMultiRestBarNumbersDistanceBelowStaff = 32 → 1 staff spaces (per-part) | exact | Vertical position of a centred multirest range. | .ui HS_BARNUMBER_DIALOG; Value: SIF (Music.Options.CentredMultiRestBarNumbersDistanceBelowStaff) |
| All staves / Specific staves: (radio) | Show on Staves | radio | not documented | O.BarNumberStavePolicy = 1 → Specific staves (inferred) enum (per-part) | inferred | Which staves carry bar numbers (system-object staves by default). | .ui HS_BARNUMBER_DIALOG; Value: SIF (Music.Options.BarNumberStavePolicy) |
| Specific staves: (list) — top staff | Show on Staves | list | not documented | O.TopStaveForBarNumbers = true → on checkbox (per-part) | inferred | Top staff included in bar-number staves. | .ui HS_BARNUMBER_DIALOG; Value: SIF (Music.Options.TopStaveForBarNumbers) |
| Specific staves: (list) — bottom section | Show on Staves | list | not documented | O.BottomSectionForBarNumbers = false → off checkbox (per-part) | inferred | Bottom staff section included. | .ui HS_BARNUMBER_DIALOG; Value: SIF (Music.Options.BottomSectionForBarNumbers) |
| Current text style: | Text Style | label + button (Edit Text Style...) | not documented | O.BarNumberTextStyleId = text.system.barnumber → text.system.barnumber text (per-part) | exact | Text style used for bar numbers. | .ui HS_BARNUMBER_DIALOG; Value: SIF (Music.Options.BarNumberTextStyleId) |
| Center in the bar | Horizontal Position | checkbox | not documented | O.CentreBarNumbers = false → off checkbox (per-part) | exact |  | .ui HS_BARNUMBER_DIALOG; Value: SIF (Music.Options.CentreBarNumbers) |
| First bar number of system: (Left-align with initial barline / After clef / Same as other bar numbers) | Horizontal Position | radio | Left-align with initial barline | O.AlignmentOfBarNumbersAtStartOfSystem = 0 → Left-align with initial barline enum (per-part) | inferred |  | .ui HS_BARNUMBER_DIALOG; Value: SIF (Music.Options.AlignmentOfBarNumbersAtStartOfSystem); Reference p.571 |
| Other bar numbers: (Left-aligned / Right-aligned / Centered) | Horizontal Position | radio | Centered | not found in SIF | n/a | Stored with the bar-number text style alignment (not among Options keys). | .ui HS_BARNUMBER_DIALOG; Reference p.571 |
| Relative to barline: n spaces (Score / Parts) | Horizontal Position | number ×2 | not documented | not found in SIF | n/a | Same fields as Default Positions; stored in Options.EditableOptionsList (per object type) or the text style — not individually mapped. | .ui HS_BARNUMBER_DIALOG; Reference p.571 |
| Relative to staff: n spaces (Score / Parts) | Vertical Position | number ×2 | not documented | not found in SIF | n/a |  | .ui HS_BARNUMBER_DIALOG; Reference p.571 |
| Above top of staff / Below bottom of staff / Above middle of staff / Below middle of staff | Vertical Position | radio | not documented | not found in SIF | n/a | Identical to Default Positions options. | .ui HS_BARNUMBER_DIALOG; Reference p.571 |

## Bar Rests
UI resource `HS_MULTIREST_DIALOG`; manual: Reference p.257, Reference p.487, Reference p.732.

| Label | Group | Control | Manual default | Factory | Conf. | Meaning | Source |
|---|---|---|---|---|---|---|---|
| Show bar rests |  | checkbox | on | O.ShowBarRests = true → on checkbox (per-part) | exact |  | .ui HS_MULTIREST_DIALOG; Value: SIF (Music.Options.ShowBarRests); Reference p.257 |
| Use double whole note (breve) bar rests in 4/2 |  | checkbox | not documented | O.ShowBreveBarRests = true → on checkbox (per-part) | exact | Manual calls it "…in 4/2 and 3/1". | .ui HS_MULTIREST_DIALOG; Value: SIF (Music.Options.ShowBreveBarRests); Reference p.257 |
| Show '1' above bar rests | Multirests | checkbox | not documented | O.OneBarMultirests = false → off checkbox (per-part) | exact |  | .ui HS_MULTIREST_DIALOG; Value: SIF (Music.Options.OneBarMultirests) |
| Draw H-bar using a symbol (useful for Inkpen2 font) | Multirests | checkbox | off | O.DrawHBarWithSymbol = false → off checkbox | exact |  | .ui HS_MULTIREST_DIALOG; Value: SIF (Music.Options.DrawHBarWithSymbol); Reference p.732 |
| Draw old style multirests up to 9 bars | Multirests | checkbox | not documented | O.ExtendOldStyleMultirests = true → on checkbox | exact | Old-style rest symbols up to 9 bars, H-bar beyond. | .ui HS_MULTIREST_DIALOG; Value: SIF (Music.Options.ExtendOldStyleMultirests); Reference p.732 |
| Use bar rests and multirests when all notes and rests in a bar are hidden | Multirests | checkbox | not documented | O.BarRestOrMultiRestWhenAllNotesHiddenInBar = true → on checkbox | exact |  | .ui HS_MULTIREST_DIALOG; Value: SIF (Music.Options.BarRestOrMultiRestWhenAllNotesHiddenInBar) |
| Distance from multirest to barline: n spaces | Multirests | number | 1 space | O.MultiRestGap = 32 → 1 staff spaces | exact |  | .ui HS_MULTIREST_DIALOG; Value: SIF (Music.Options.MultiRestGap); Reference p.732 |
| Extra space for 10-bar multirests: n spaces | Multirests | number | 12 spaces | ScoreOptions.ExtraSpaceForTenBarMultiRest = 384 → 12 staff spaces (per-part) | exact | Extra width for a 10-bar multirest; others scale proportionally if > 0. | .ui HS_MULTIREST_DIALOG; Value: SIF (ScoreOptions.ExtraSpaceForTenBarMultiRest); Reference p.732 |
| Appearance: (list) | Multirests | list | not documented | O.MultiRestStyle = 0 → H-bars enum (per-part) | inferred | List items from qm contexts HS_MULTIREST_MUTLIRESTSTYLE_HBARS/NARROW/SYMBOLS/BLANK; display order not stored in .ui. | .ui HS_MULTIREST_DIALOG; Value: SIF (Music.Options.MultiRestStyle) |
| Edit Text Style... | Multirests | button | not documented | not found in SIF | n/a | Opens the multirest number text style. | .ui HS_MULTIREST_DIALOG |
| Number 1-bar repeat bars every | Repeat Bars | checkbox | not documented | O.NumberSuccessiveSingleRepeatBars = true → on checkbox (per-part) | exact |  | .ui HS_MULTIREST_DIALOG; Value: SIF (Music.Options.NumberSuccessiveSingleRepeatBars); Reference p.487 |
| Number 1-bar repeat bars every n bars (combo) | Repeat Bars | dropdown | 4 (choices 1, 2, 4, 8) | O.RepeatBarNumberFrequency = 4 → 4 bars (per-part) | exact |  | .ui HS_MULTIREST_DIALOG; Value: SIF (Music.Options.RepeatBarNumberFrequency); Reference p.487 |
| Number 2-bar repeat bars | Repeat Bars | checkbox | off | O.NumberSuccessiveTwoBarRepeats = false → off checkbox (per-part) | exact |  | .ui HS_MULTIREST_DIALOG; Value: SIF (Music.Options.NumberSuccessiveTwoBarRepeats); Reference p.487 |
| Number 4-bar repeat bars | Repeat Bars | checkbox | off | O.NumberSuccessiveFourBarRepeats = false → off checkbox (per-part) | exact |  | .ui HS_MULTIREST_DIALOG; Value: SIF (Music.Options.NumberSuccessiveFourBarRepeats); Reference p.487 |
| Count repeat structures when numbering repeat bars, and show as: | Repeat Bars | checkbox | not documented | O.NumberMultipleRepeats = false → off checkbox (per-part) | exact |  | .ui HS_MULTIREST_DIALOG; Value: SIF (Music.Options.NumberMultipleRepeats); Reference p.487 |
| …show as: (combo) | Repeat Bars | dropdown | not documented | O.MultipleRepeatNumberingFormat = 0 → first entry enum (per-part) | inferred |  | .ui HS_MULTIREST_DIALOG; Value: SIF (Music.Options.MultipleRepeatNumberingFormat); Reference p.487 |
| Show repeat count in parentheses | Repeat Bars | checkbox | not documented | O.ShowRepeatBarNumbersInParentheses = false → off checkbox (per-part) | exact |  | .ui HS_MULTIREST_DIALOG; Value: SIF (Music.Options.ShowRepeatBarNumbersInParentheses); Reference p.487 |
| Restart numbering at: Rehearsal marks | Repeat Bars | checkbox | not documented | O.ShouldResetNumberingRepeatBarsAtRehearsalMarks = false → off checkbox (per-part) | exact |  | .ui HS_MULTIREST_DIALOG; Value: SIF (Music.Options.ShouldResetNumberingRepeatBarsAtRehearsalMarks); Reference p.487 |
| Restart numbering at: Double barlines | Repeat Bars | checkbox | not documented | O.ShouldResetNumberingRepeatBarsAtSpecialBarLines = false → off checkbox (per-part) | exact |  | .ui HS_MULTIREST_DIALOG; Value: SIF (Music.Options.ShouldResetNumberingRepeatBarsAtSpecialBarLines); Reference p.487 |
| Hide bar rests | Cross-staff passages | checkbox | not documented | O.HideBarRestsCrossStaff = true → on checkbox | exact | ManuScript EngravingRules.CrossStaffHideBarRests = "Hide bar rests" on the Bar Rests page. | .ui HS_MULTIREST_DIALOG; Value: SIF (Music.Options.HideBarRestsCrossStaff) |

## Barlines
UI resource `HS_BARLINE_DIALOG`; manual: Reference p.412, Reference p.413, Reference p.414, Reference p.415.

| Label | Group | Control | Manual default | Factory | Conf. | Meaning | Source |
|---|---|---|---|---|---|---|---|
| Default Barline Type: |  | dropdown | not documented | O.DefaultBarlineType = 7 → Normal enum | exact | Value uses ManuScript SpecialBarline constants (Normal = 7). Item list from qm HS_DEFBARLINE_*; on-screen order not stored. | .ui HS_BARLINE_DIALOG; Value: SIF (Music.Options.DefaultBarlineType); Reference p.412, Reference p.413, Reference p.414 |
| Normal — Width n spaces | Appearance | number | not documented | M.PenStyles[Id=pen.barline].Width = 5 → 0.16 staff spaces | exact | Stored as pen width (PenStyles "Barline"). | .ui HS_BARLINE_DIALOG; Value: SIF (Music.PenStyles[Id=pen.barline].Width) |
| Double (and triple) — Width n spaces | Appearance | number | not documented | M.PenStyles[Id=pen.barline.double].Width = 5 → 0.16 staff spaces | exact |  | .ui HS_BARLINE_DIALOG; Value: SIF (Music.PenStyles[Id=pen.barline.double].Width) |
| Double (and triple) — Separation n spaces | Appearance | number | not documented | O.DoubleBarlineDx = 12 → 0.38 staff spaces | exact |  | .ui HS_BARLINE_DIALOG; Value: SIF (Music.Options.DoubleBarlineDx) |
| Thick — Width n spaces | Appearance | number | not documented | M.PenStyles[Id=pen.barline.heavy].Width = 16 → 0.5 staff spaces | inferred | pen.barline.heavy ("Heavy barline") assumed for the Thick barline type. | .ui HS_BARLINE_DIALOG; Value: SIF (Music.PenStyles[Id=pen.barline.heavy].Width) |
| Final and Repeat — Thin line width n spaces | Appearance | number | not documented | M.PenStyles[Id=pen.barline.finalthin].Width = 5 → 0.16 staff spaces | exact |  | .ui HS_BARLINE_DIALOG; Value: SIF (Music.PenStyles[Id=pen.barline.finalthin].Width) |
| Final and Repeat — Thick line width n spaces | Appearance | number | not documented | M.PenStyles[Id=pen.barline.thick].Width = 16 → 0.5 staff spaces | exact |  | .ui HS_BARLINE_DIALOG; Value: SIF (Music.PenStyles[Id=pen.barline.thick].Width) |
| Final and Repeat — Separation n spaces | Appearance | number | not documented | O.FinalBarlineDx = 12 → 0.38 staff spaces | exact |  | .ui HS_BARLINE_DIALOG; Value: SIF (Music.Options.FinalBarlineDx) |
| Wings on repeat barlines | Appearance | checkbox | not documented | O.WingedRepeats = false → off checkbox (per-part) | exact |  | .ui HS_BARLINE_DIALOG; Value: SIF (Music.Options.WingedRepeats); Reference p.410, Reference p.415 |
| Double thick lines for coincident repeats | Appearance | checkbox | not documented | O.DoubleThickForCoincidentRepeats = false → off checkbox (per-part) | exact |  | .ui HS_BARLINE_DIALOG; Value: SIF (Music.Options.DoubleThickForCoincidentRepeats) |
| Repeats with dots in all staff spaces | Appearance | checkbox | not documented | O.RepeatDotsInAllSpaces = false → off checkbox (per-part) | exact |  | .ui HS_BARLINE_DIALOG; Value: SIF (Music.Options.RepeatDotsInAllSpaces) |
| Dashed — Width n spaces | Appearance | number | not documented | M.PenStyles[Id=pen.barline.dashed].Width = 5 → 0.16 staff spaces | exact |  | .ui HS_BARLINE_DIALOG; Value: SIF (Music.PenStyles[Id=pen.barline.dashed].Width) |
| Dashed — Dash length n spaces | Appearance | number | not documented | O.DashedBarlineLength = 24 → 0.75 staff spaces | exact |  | .ui HS_BARLINE_DIALOG; Value: SIF (Music.Options.DashedBarlineLength) |
| Dashed — Gap n spaces | Appearance | number | not documented | O.DashedBarlineGap = 16 → 0.5 staff spaces | exact |  | .ui HS_BARLINE_DIALOG; Value: SIF (Music.Options.DashedBarlineGap) |
| Dotted — Width n spaces | Appearance | number | not documented | M.PenStyles[Id=pen.barline.dotted].Width = 6 → 0.19 staff spaces | exact |  | .ui HS_BARLINE_DIALOG; Value: SIF (Music.PenStyles[Id=pen.barline.dotted].Width) |
| Dotted — Gap n spaces | Appearance | number | not documented | O.DottedBarlineGap = 12 → 0.38 staff spaces | exact |  | .ui HS_BARLINE_DIALOG; Value: SIF (Music.Options.DottedBarlineGap) |
| Barline at start of single staves | Appearance | checkbox | not documented | O.InitialBarlineOnSingleStaves = false → off checkbox (per-part) | exact |  | .ui HS_BARLINE_DIALOG; Value: SIF (Music.Options.InitialBarlineOnSingleStaves) |
| Join barlines at end of systems | Appearance | checkbox | not documented | O.JoinBarlinesAtEndOfSystems = false → off checkbox | exact |  | .ui HS_BARLINE_DIALOG; Value: SIF (Music.Options.JoinBarlinesAtEndOfSystems) |

## Beams and Stems
UI resource `HS_NOTESTEMSANDBEAMS_DIALOG`; manual: Reference p.157, Reference p.458, Reference p.460, Reference p.464, Reference p.465, Reference p.466, Reference p.490.

| Label | Group | Control | Manual default | Factory | Conf. | Meaning | Source |
|---|---|---|---|---|---|---|---|
| Optical beam positions | Beam Positions | checkbox | not documented | O.NewBeamPositionRule = true → on checkbox | exact | Engraver-style beam angles/positions; most Beam Positions options need it. | .ui HS_NOTESTEMSANDBEAMS_DIALOG; Value: SIF (Music.Options.NewBeamPositionRule); Reference p.464 |
| Default slant per interval: 2nd: n spaces | Beam Positions | number | not documented | O.BeamSlant2nd = 8 → 0.25 staff spaces | exact |  | .ui HS_NOTESTEMSANDBEAMS_DIALOG; Value: SIF (Music.Options.BeamSlant2nd); Reference p.464 |
| Default slant per interval: 3rd: n spaces | Beam Positions | number | not documented | O.BeamSlant3rd = 16 → 0.5 staff spaces | exact |  | .ui HS_NOTESTEMSANDBEAMS_DIALOG; Value: SIF (Music.Options.BeamSlant3rd) |
| Default slant per interval: 4th: n spaces | Beam Positions | number | not documented | O.BeamSlant4th = 32 → 1 staff spaces | exact |  | .ui HS_NOTESTEMSANDBEAMS_DIALOG; Value: SIF (Music.Options.BeamSlant4th) |
| Default slant per interval: 5th: n spaces | Beam Positions | number | not documented | O.BeamSlant5th = 32 → 1 staff spaces | exact |  | .ui HS_NOTESTEMSANDBEAMS_DIALOG; Value: SIF (Music.Options.BeamSlant5th) |
| Default slant per interval: 6th: n spaces | Beam Positions | number | not documented | O.BeamSlant6th = 32 → 1 staff spaces | exact |  | .ui HS_NOTESTEMSANDBEAMS_DIALOG; Value: SIF (Music.Options.BeamSlant6th) |
| Default slant per interval: 7th: n spaces | Beam Positions | number | not documented | O.BeamSlant7th = 32 → 1 staff spaces | exact |  | .ui HS_NOTESTEMSANDBEAMS_DIALOG; Value: SIF (Music.Options.BeamSlant7th) |
| Default slant per interval: 8ve: n spaces | Beam Positions | number | not documented | O.BeamSlant8ve = 32 → 1 staff spaces | exact |  | .ui HS_NOTESTEMSANDBEAMS_DIALOG; Value: SIF (Music.Options.BeamSlant8ve) |
| Maximum beam gradient: 1 in n | Beam Positions | number | not documented | O.BeamMaxGradientFloat = 6 → 1 in 6 gradient (rise 1 per n) | exact | Steepest beam (rise 1 per n horizontal). — Integer twin O.BeamMaxGradient = 6 (legacy). | .ui HS_NOTESTEMSANDBEAMS_DIALOG; Value: SIF (Music.Options.BeamMaxGradientFloat) |
| Maximum beam gradient: Up to an 8ve, 1 in n | Beam Positions | number | not documented | O.BeamMaxGradientUpTo8veFloat = 3.5 → 1 in 3.5 gradient (rise 1 per n) | exact | Integer twin O.BeamMaxGradientUpTo8ve = 4 (legacy). | .ui HS_NOTESTEMSANDBEAMS_DIALOG; Value: SIF (Music.Options.BeamMaxGradientUpTo8veFloat) |
| Horizontal if middle notes intrude by n spaces | Beam Positions | number | not documented | O.AngledBeamThreshold = 3 → 0.09 staff spaces | inferred | Unit assumed 1/32 space. | .ui HS_NOTESTEMSANDBEAMS_DIALOG; Value: SIF (Music.Options.AngledBeamThreshold); Reference p.464 |
| Avoid simple wedges | Beam Positions | checkbox | not documented | O.AvoidWedges = true → on checkbox | exact |  | .ui HS_NOTESTEMSANDBEAMS_DIALOG; Value: SIF (Music.Options.AvoidWedges) |
| Also for middle rests | Beam Positions | checkbox | not documented | O.ApplyAngledBeamThresholdToRests = true → on checkbox | exact |  | .ui HS_NOTESTEMSANDBEAMS_DIALOG; Value: SIF (Music.Options.ApplyAngledBeamThresholdToRests); Reference p.464 |
| Default beamed stem length: 8ths (quavers) n spaces | Beam Positions | number | not documented | O.BeamedQuaverStemLength = 104 → 3.25 staff spaces | exact |  | .ui HS_NOTESTEMSANDBEAMS_DIALOG; Value: SIF (Music.Options.BeamedQuaverStemLength); Reference p.464 |
| Default beamed stem length: 16ths (semiqs) n spaces | Beam Positions | number | not documented | O.BeamedSemiquaverStemLength = 104 → 3.25 staff spaces | exact |  | .ui HS_NOTESTEMSANDBEAMS_DIALOG; Value: SIF (Music.Options.BeamedSemiquaverStemLength) |
| Avoid cross-staff beam corners by placing primary beam on the side of the first note | Beam Positions | checkbox | not documented | O.AvoidCrossStaffBeamCorners = true → on checkbox | exact | ManuScript EngravingRules.AvoidCrossStaffBeamCorners. | .ui HS_NOTESTEMSANDBEAMS_DIALOG; Value: SIF (Music.Options.AvoidCrossStaffBeamCorners) |
| n spaces thick (beam) | Beam Appearance | number | not documented | M.PenStyles[Id=pen.beam.flat].Width = 16 → 0.5 staff spaces | exact | ManuScript EngravingRules.BeamThickness. | .ui HS_NOTESTEMSANDBEAMS_DIALOG; Value: SIF (Music.PenStyles[Id=pen.beam.flat].Width) |
| n % of thickness apart | Beam Appearance | number | not documented | O.BeamSeparation = 50 → 50 % | inferred | Gap between primary and secondary beams relative to beam thickness. — Raw taken as a plain percentage (inferred). | .ui HS_NOTESTEMSANDBEAMS_DIALOG; Value: SIF (Music.Options.BeamSeparation) |
| n spaces wide for fractional beams | Beam Appearance | number | not documented | O.FlagWidth = 40 → 1.25 staff spaces | exact | Length of beam stubs (fractional beams). | .ui HS_NOTESTEMSANDBEAMS_DIALOG; Value: SIF (Music.Options.FlagWidth) |
| French beams | Beam Appearance | checkbox | not documented (described p.460) | not found in SIF | n/a | Stems of inner notes stop at the primary beam. — No matching key among the 401 Options keys (stored elsewhere; factory presumably off). | .ui HS_NOTESTEMSANDBEAMS_DIALOG; Reference p.460 |
| Stems n spaces thick | Stems | number | 0.1 spaces | M.PenStyles[Id=pen.stem].Width = 3 → 0.09 staff spaces | exact |  | .ui HS_NOTESTEMSANDBEAMS_DIALOG; Value: SIF (Music.PenStyles[Id=pen.stem].Width); Reference p.490 |
| Minimum length n spaces | Stems | number | 2.75 spaces | O.MinStemLength = 88 → 2.75 staff spaces | exact |  | .ui HS_NOTESTEMSANDBEAMS_DIALOG; Value: SIF (Music.Options.MinStemLength); Reference p.490 |
| New stem length rule | Stems | checkbox | on (notes on/next to middle line get stems 0.25 spaces longer) | O.NewStemLengths = true → on checkbox | exact |  | .ui HS_NOTESTEMSANDBEAMS_DIALOG; Value: SIF (Music.Options.NewStemLengths); Reference p.490 |
| Adjust for cross-staff and between-note beams | Stems | checkbox | on | O.V5CrossStaffBeaming = true → on checkbox | inferred |  | .ui HS_NOTESTEMSANDBEAMS_DIALOG; Value: SIF (Music.Options.V5CrossStaffBeaming); Reference p.490 |
| Beam from and to rests | Beamed Rests | checkbox | not documented | ScoreOptions.BeamsOverRestsAtStartEndOfGroup = false → off checkbox | inferred | Options twin: AllowRestBeamAtGroupStartEnd = false. | .ui HS_NOTESTEMSANDBEAMS_DIALOG; Value: SIF (ScoreOptions.BeamsOverRestsAtStartEndOfGroup); Reference p.157, Reference p.466 |
| Beam over rests | Beamed Rests | checkbox | not documented | ScoreOptions.BeamsOverRestsInBetweenNotesInGroup = false → off checkbox | inferred | Options twin: AllowRestBeamOverGroupMiddle = false. | .ui HS_NOTESTEMSANDBEAMS_DIALOG; Value: SIF (ScoreOptions.BeamsOverRestsInBetweenNotesInGroup); Reference p.157 |
| Break secondary beam | Beamed Rests | checkbox | not documented | O.AllowSecondaryBeamBreakOverGroupMiddle = false → off checkbox | exact |  | .ui HS_NOTESTEMSANDBEAMS_DIALOG; Value: SIF (Music.Options.AllowSecondaryBeamBreakOverGroupMiddle); Reference p.157 |
| Allow beams after rests | Beamed Rests | checkbox | not documented | O.AllowBeamsAfterRests = true → on checkbox | exact |  | .ui HS_NOTESTEMSANDBEAMS_DIALOG; Value: SIF (Music.Options.AllowBeamsAfterRests) |
| Adjust stem lengths to avoid beamed rests | Beamed Rests | checkbox | not documented | O.UseNormalStemLengthsForBeamedRests = true → off checkbox | inferred | Widget name says "normal stem lengths"; whether the checkbox shows the raw value or its inverse is not documented. Shown here as inverse (raw true → unchecked). | .ui HS_NOTESTEMSANDBEAMS_DIALOG; Value: SIF (Music.Options.UseNormalStemLengthsForBeamedRests); Reference p.157, Reference p.466 |
| Use stemlets on beamed rests | Beamed Rests | checkbox | not documented | O.AllowStemletsOnBeamedRests = false → off checkbox | exact |  | .ui HS_NOTESTEMSANDBEAMS_DIALOG; Value: SIF (Music.Options.AllowStemletsOnBeamedRests); Reference p.466 |
| Make beams horizontal for groups with stemlets | Beamed Rests | checkbox | not documented | O.UseHorizontalBeamsForStemlets = true → on checkbox | exact |  | .ui HS_NOTESTEMSANDBEAMS_DIALOG; Value: SIF (Music.Options.UseHorizontalBeamsForStemlets); Reference p.466 |
| Extend stemlets into staff | Beamed Rests | checkbox | not documented | O.ExtendStemletsIntoStaff = true → on checkbox | exact |  | .ui HS_NOTESTEMSANDBEAMS_DIALOG; Value: SIF (Music.Options.ExtendStemletsIntoStaff); Reference p.466 |
| Minimum stemlet length: n spaces | Beamed Rests | number | not documented | O.MinimumStemletValue = 16 → 0.5 staff spaces | inferred |  | .ui HS_NOTESTEMSANDBEAMS_DIALOG; Value: SIF (Music.Options.MinimumStemletValue) |
| Use precise Magnetic Layout bounding boxes | (page bottom) | checkbox | recommended on in all scores that use Magnetic Layout | O.UsePreciseMagneticLayoutBoundingBoxes = true → on checkbox | inferred |  | .ui HS_NOTESTEMSANDBEAMS_DIALOG; Value: SIF (Music.Options.UsePreciseMagneticLayoutBoundingBoxes); Reference p.465 |

## Brackets
UI resource `HS_BRACKET_DIALOG`; manual: Reference p.470, Reference p.471, Reference p.472. Title in the dialog is "Brackets" (manual chapter "Brackets and Braces").

| Label | Group | Control | Manual default | Factory | Conf. | Meaning | Source |
|---|---|---|---|---|---|---|---|
| Bracket thickness n spaces | Bracket | number | not documented | M.PenStyles[Id=pen.bracket.stave].Width = 16 → 0.5 staff spaces | exact |  | .ui HS_BRACKET_DIALOG; Value: SIF (Music.PenStyles[Id=pen.bracket.stave].Width) |
| Distance from system n spaces | Bracket | number | not documented | O.StaveBracketDx = 24 → 0.75 staff spaces (per-part) | exact |  | .ui HS_BRACKET_DIALOG; Value: SIF (Music.Options.StaveBracketDx) |
| Draw as brace | Sub-bracket | checkbox | not documented | O.SubAsBrace = false → off checkbox (per-part) | exact |  | .ui HS_BRACKET_DIALOG; Value: SIF (Music.Options.SubAsBrace) |
| Line thickness n spaces | Sub-bracket | number | not documented | M.PenStyles[Id=pen.bracket.stave.sub].Width = 3 → 0.09 staff spaces | exact |  | .ui HS_BRACKET_DIALOG; Value: SIF (Music.PenStyles[Id=pen.bracket.stave.sub].Width) |
| Distance from system n spaces | Sub-bracket | number | not documented | O.StaveSubBracketDx = 52 → 1.63 staff spaces (per-part) | exact |  | .ui HS_BRACKET_DIALOG; Value: SIF (Music.Options.StaveSubBracketDx) |
| Minimum width n spaces | Brace | number | not documented | O.BraceMinWidth = 32 → 1 staff spaces (per-part) | exact |  | .ui HS_BRACKET_DIALOG; Value: SIF (Music.Options.BraceMinWidth) |
| Maximum width n spaces | Brace | number | not documented | O.BraceMaxWidth = 51 → 1.59 staff spaces (per-part) | exact |  | .ui HS_BRACKET_DIALOG; Value: SIF (Music.Options.BraceMaxWidth) |
| Distance from system n spaces | Brace | number | not documented | O.BraceDx = 5 → 0.16 staff spaces (per-part) | exact |  | .ui HS_BRACKET_DIALOG; Value: SIF (Music.Options.BraceDx) |

## Chord Symbols
UI resource `HS_CHORD_SYMBOLS_DIALOG`; manual: Reference p.246, Reference p.547, Reference p.548, Reference p.549, Reference p.550, Reference p.553, Reference p.554, Reference p.555.

| Label | Group | Control | Manual default | Factory | Conf. | Meaning | Source |
|---|---|---|---|---|---|---|---|
| Show by default: (Chord text only / Chord diagrams only / Chord text and diagrams) | Appearance | radio | not documented | O.ChordSymbolOptions.DefaultChordSymbolElements = 3 → Chord text and diagrams enum | inferred | Bit flags text=1, diagram=2 (inferred). | .ui HS_CHORD_SYMBOLS_DIALOG; Value: SIF (Music.Options.ChordSymbolOptions.DefaultChordSymbolElements) |
| Only show chord diagrams on guitar notation staves | Appearance | checkbox | not documented | not found in SIF | n/a | No matching ChordSymbolOptions field found. | .ui HS_CHORD_SYMBOLS_DIALOG |
| Edit Text Style... | Appearance | button | not documented | not found in SIF | n/a |  | .ui HS_CHORD_SYMBOLS_DIALOG |
| Major / minor triads: C / Cm · Cma / Cmi · CMA / CMI · Cmaj / Cmin · CM / Cm (baseline) · CM / Cm (superscript) · C^ / C- (baseline) · C^ / C- (superscript) | Suffix Elements | radio (8) | not documented | O.ChordSymbolOptions.SuffixSettings = (structure) → see chordSuffixCategories structured | inferred | Stored as AppearanceId per suffix Category in SuffixSettings (see chordSuffixCategories in JSON). | .ui HS_CHORD_SYMBOLS_DIALOG; Value: SIF (Music.Options.ChordSymbolOptions.SuffixSettings) |
| Major 7th chords: Cma7 · CMA7 · Cmaj7 · CM7 (baseline) · CM7 (superscript) · C^ (baseline) · C^ (superscript) · C^7 (baseline) · C^7 (superscript) | Suffix Elements | radio (9) | not documented | O.ChordSymbolOptions.SuffixSettings = (structure) → see chordSuffixCategories structured | inferred |  | .ui HS_CHORD_SYMBOLS_DIALOG; Value: SIF (Music.Options.ChordSymbolOptions.SuffixSettings) |
| Alterations / extensions: Use # / b alterations · Use + / - alterations | Suffix Elements | radio | not documented | O.ChordSymbolOptions.SuffixSettings = (structure) → see chordSuffixCategories structured | inferred |  | .ui HS_CHORD_SYMBOLS_DIALOG; Value: SIF (Music.Options.ChordSymbolOptions.SuffixSettings) |
| After numbers | Suffix Elements | checkbox | not documented | O.ChordSymbolOptions.MoveAlterationsAfterNumbers = false → off checkbox | exact |  | .ui HS_CHORD_SYMBOLS_DIALOG; Value: SIF (Music.Options.ChordSymbolOptions.MoveAlterationsAfterNumbers) |
| Use stacked arrangement / Use linear arrangement | Suffix Elements | radio | not documented | O.ChordSymbolOptions.ArrangementOfExtensions = 1 → Use linear arrangement (?) enum | inferred |  | .ui HS_CHORD_SYMBOLS_DIALOG; Value: SIF (Music.Options.ChordSymbolOptions.ArrangementOfExtensions); Reference p.555 |
| Invert numerical order | Suffix Elements | checkbox | off (disabled by default) | O.ChordSymbolOptions.OrderOfAlterations = 0 → off enum | inferred |  | .ui HS_CHORD_SYMBOLS_DIALOG; Value: SIF (Music.Options.ChordSymbolOptions.OrderOfAlterations); Reference p.549 |
| Move alterations to end of chord: | Suffix Elements | checkbox | not documented | O.ChordSymbolOptions.PositionOfAlterations = 1 → see radios enum | inferred |  | .ui HS_CHORD_SYMBOLS_DIALOG; Value: SIF (Music.Options.ChordSymbolOptions.PositionOfAlterations) |
| …if alterations occur directly after root / always | Suffix Elements | radio | not documented | O.ChordSymbolOptions.PositionOfAlterations = 1 → if alterations occur directly after root (?) enum | inferred |  | .ui HS_CHORD_SYMBOLS_DIALOG; Value: SIF (Music.Options.ChordSymbolOptions.PositionOfAlterations) |
| Word modifiers: sus, add, omit · SUS, ADD, OMIT | Suffix Elements | radio | not documented | O.ChordSymbolOptions.SuffixSettings = (structure) → see chordSuffixCategories structured | inferred |  | .ui HS_CHORD_SYMBOLS_DIALOG; Value: SIF (Music.Options.ChordSymbolOptions.SuffixSettings) |
| Use "no" instead of "omit" | Suffix Elements | checkbox | not documented | O.ChordSymbolOptions.SuffixSettings = (structure) → see chordSuffixCategories structured | inferred |  | .ui HS_CHORD_SYMBOLS_DIALOG; Value: SIF (Music.Options.ChordSymbolOptions.SuffixSettings) |
| Show "4" in suspended fourth chords | Suffix Elements | checkbox | not documented | O.ChordSymbolOptions.SuffixSettings = (structure) → see chordSuffixCategories structured | inferred |  | .ui HS_CHORD_SYMBOLS_DIALOG; Value: SIF (Music.Options.ChordSymbolOptions.SuffixSettings) |
| Augmented, diminished and half-diminished chords: + / O / Ø · aug / dim / half-dim | Suffix Elements | radio | not documented | O.ChordSymbolOptions.SuffixSettings = (structure) → see chordSuffixCategories structured | inferred |  | .ui HS_CHORD_SYMBOLS_DIALOG; Value: SIF (Music.Options.ChordSymbolOptions.SuffixSettings) |
| Use: Baseline symbols (large) · Superscript (small) | Suffix Elements | radio | not documented | O.ChordSymbolOptions.SuffixSettings = (structure) → see chordSuffixCategories structured | inferred |  | .ui HS_CHORD_SYMBOLS_DIALOG; Value: SIF (Music.Options.ChordSymbolOptions.SuffixSettings) |
| Show "7" in dim. 7th and half-dim. chords | Suffix Elements | checkbox | not documented | O.ChordSymbolOptions.SuffixSettings = (structure) → see chordSuffixCategories structured | inferred |  | .ui HS_CHORD_SYMBOLS_DIALOG; Value: SIF (Music.Options.ChordSymbolOptions.SuffixSettings) |
| Show: Caug7 / C+7 · C7aug / C7+ | Suffix Elements | radio | not documented | O.ChordSymbolOptions.AugmentedChordOrder = 0 → Caug7 / C+7 (?) enum | inferred |  | .ui HS_CHORD_SYMBOLS_DIALOG; Value: SIF (Music.Options.ChordSymbolOptions.AugmentedChordOrder) |
| Root notes: Baseline root accidentals · Superscript root accidentals | Suffix Elements | radio | not documented | O.ChordSymbolOptions.RootNoteAccidentalPosition = 0 → Baseline root accidentals (?) enum | inferred |  | .ui HS_CHORD_SYMBOLS_DIALOG; Value: SIF (Music.Options.ChordSymbolOptions.RootNoteAccidentalPosition) |
| Use parentheses around: Alteration / extension suffix elements for n or more alterations / extensions | Parentheses | checkbox + dropdown | 1 | O.ChordSymbolOptions.MinNumAlterationsToWarrantParentheses = 1 → 1 alterations | inferred | Checkbox state per category in SuffixSettings (Parenthesise / ParenthesiseOption). | .ui HS_CHORD_SYMBOLS_DIALOG; Value: SIF (Music.Options.ChordSymbolOptions.MinNumAlterationsToWarrantParentheses); Reference p.549 |
| Word-modifiers (sus, add, omit) | Parentheses | checkbox | on | O.ChordSymbolOptions.SuffixSettings = (structure) → see chordSuffixCategories structured | inferred |  | .ui HS_CHORD_SYMBOLS_DIALOG; Value: SIF (Music.Options.ChordSymbolOptions.SuffixSettings); Reference p.549 |
| Major 7ths on minor chords | Parentheses | checkbox | on (Cm(maj7)) | O.ChordSymbolOptions.ShowMaj7SuffixInMinorChordInParentheses = true → on checkbox | exact |  | .ui HS_CHORD_SYMBOLS_DIALOG; Value: SIF (Music.Options.ChordSymbolOptions.ShowMaj7SuffixInMinorChordInParentheses); Reference p.549 |
| Language: |  | dropdown | English (A–G with B and Bb) | O.ChordSymbolOptions.Language = 0 → English enum | inferred | Items from qm HS_LANGUAGE_*; order in combo not stored. | .ui HS_CHORD_SYMBOLS_DIALOG; Value: SIF (Music.Options.ChordSymbolOptions.Language); Reference p.549 |

## Clefs and Key Signatures
UI resource `HS_KEYSIGNATURE_DIALOG`; manual: Reference p.227, Reference p.398, Reference p.402, Reference p.86.

| Label | Group | Control | Manual default | Factory | Conf. | Meaning | Source |
|---|---|---|---|---|---|---|---|
| Gap before initial clef n spaces | Clefs | number | not documented | O.PreInitClefW = 24 → 0.75 staff spaces | exact |  | .ui HS_KEYSIGNATURE_DIALOG; Value: SIF (Music.Options.PreInitClefW); Reference p.398 |
| Initial clef width n spaces | Clefs | number | not documented | O.InitClefW = 112 → 3.5 staff spaces | exact |  | .ui HS_KEYSIGNATURE_DIALOG; Value: SIF (Music.Options.InitClefW); Reference p.398 |
| Reset accidentals to current key signature on clef change | Clefs | checkbox | recommended off for older scores (p.86) | O.ResetAccidentalsOnClefChange = false → off checkbox | exact |  | .ui HS_KEYSIGNATURE_DIALOG; Value: SIF (Music.Options.ResetAccidentalsOnClefChange); Reference p.398, Reference p.86 |
| Gap before initial key signature n spaces | Key Signatures | number | not documented | O.PreInitKeyW = 0 → 0 staff spaces | exact |  | .ui HS_KEYSIGNATURE_DIALOG; Value: SIF (Music.Options.PreInitKeyW) |
| Gap after initial clef/key signature n spaces | Key Signatures | number | not documented | O.PostInitsW = 0 → 0 staff spaces | exact |  | .ui HS_KEYSIGNATURE_DIALOG; Value: SIF (Music.Options.PostInitsW) |
| Cautionary naturals | Key Signatures | checkbox | not documented | O.CautionaryNaturals = false → off checkbox | exact | ManuScript CautionaryNaturalsInKeySignatures. Off: naturals only when changing to C major/A minor/open key. | .ui HS_KEYSIGNATURE_DIALOG; Value: SIF (Music.Options.CautionaryNaturals); Reference p.402 |
| Respell remote key signatures in transposing score | Key Signatures | checkbox | on (simplifies by default) | O.RespellRemoteKeysInTransposingScore = true → on checkbox (per-part) | exact |  | .ui HS_KEYSIGNATURE_DIALOG; Value: SIF (Music.Options.RespellRemoteKeysInTransposingScore); Reference p.227, Reference p.402 |
| Adjust note spelling in transposing instruments in remote keys | Key Signatures | checkbox | normally on | O.AdjustTranspositionIfKeySigWraps = true → on checkbox | exact |  | .ui HS_KEYSIGNATURE_DIALOG; Value: SIF (Music.Options.AdjustTranspositionIfKeySigWraps); Reference p.227 |
| Reset cautionary accidentals | Key Signatures | checkbox | key changes cancel cautionaries by default | O.ResetAutoCautionariesOnKeySignatureChange = true → on checkbox | exact |  | .ui HS_KEYSIGNATURE_DIALOG; Value: SIF (Music.Options.ResetAutoCautionariesOnKeySignatureChange); Reference p.473 |
| Gap for flat n spaces | Key Signatures | number | not documented | O.KeySigFlatW = 36 → 1.13 staff spaces | exact |  | .ui HS_KEYSIGNATURE_DIALOG; Value: SIF (Music.Options.KeySigFlatW) |
| Gap for natural n spaces | Key Signatures | number | not documented | O.KeySigNaturalW = 36 → 1.13 staff spaces | exact |  | .ui HS_KEYSIGNATURE_DIALOG; Value: SIF (Music.Options.KeySigNaturalW) |
| Gap for sharp n spaces | Key Signatures | number | not documented | O.KeySigSharpW = 40 → 1.25 staff spaces | exact |  | .ui HS_KEYSIGNATURE_DIALOG; Value: SIF (Music.Options.KeySigSharpW) |

## Guitar
UI resource `HS_FRAMES_DIALOG`; manual: Reference p.157, Reference p.313, Reference p.314, Reference p.320, Reference p.545, Reference p.558, Reference p.559, Reference p.564, Reference p.565.

| Label | Group | Control | Manual default | Factory | Conf. | Meaning | Source |
|---|---|---|---|---|---|---|---|
| Minimum number of frets | Chord and Scale Diagram Design | dropdown | not documented | O.NumFrets = 5 → 5 frets | exact |  | .ui HS_FRAMES_DIALOG; Value: SIF (Music.Options.NumFrets) |
| Default size: (slider) | Chord and Scale Diagram Design | slider 0–99 | not documented | not found in SIF | n/a | Scales all diagram dimensions; no dedicated Options key identified (it rewrites the cell/line values). | .ui HS_FRAMES_DIALOG; Reference p.545, Reference p.558, Reference p.564 |
| Top line | Chord and Scale Diagram Design | checkbox | not documented | O.ShowTopLine = true → on checkbox | exact |  | .ui HS_FRAMES_DIALOG; Value: SIF (Music.Options.ShowTopLine) |
| Top line n spaces thick | Chord and Scale Diagram Design | number | not documented | M.PenStyles[Id=pen.guitarframe.top].Width = 8 → 0.25 staff spaces | inferred |  | .ui HS_FRAMES_DIALOG; Value: SIF (Music.PenStyles[Id=pen.guitarframe.top].Width) |
| Other lines n spaces thick | Chord and Scale Diagram Design | number | not documented | M.PenStyles[Id=pen.guitarframe].Width = 4 → 0.13 staff spaces | inferred |  | .ui HS_FRAMES_DIALOG; Value: SIF (Music.PenStyles[Id=pen.guitarframe].Width) |
| Fret spacing n spaces | Chord and Scale Diagram Design | number | not documented | O.FrameCellHeight = 21 → 0.66 staff spaces | inferred | Unit assumed 1/32 space; guitar dialogs label sizes "(rel. to 7mm staff)". | .ui HS_FRAMES_DIALOG; Value: SIF (Music.Options.FrameCellHeight) |
| String spacing n spaces | Chord and Scale Diagram Design | number | not documented | O.FrameCellWidth = 21 → 0.66 staff spaces | inferred |  | .ui HS_FRAMES_DIALOG; Value: SIF (Music.Options.FrameCellWidth) |
| Extend strings | Chord and Scale Diagram Design | checkbox | not documented | O.ExtendStrings = false → off checkbox | exact |  | .ui HS_FRAMES_DIALOG; Value: SIF (Music.Options.ExtendStrings) |
| Extend strings n spaces below diagram | Chord and Scale Diagram Design | number | not documented | O.ExtendedLength = 16 → 0.5 staff spaces | exact |  | .ui HS_FRAMES_DIALOG; Value: SIF (Music.Options.ExtendedLength) |
| O radius n spaces | Chord and Scale Diagram Design | number | not documented | O.OpenSymbolRadius = 9 → 0.28 staff spaces | exact |  | .ui HS_FRAMES_DIALOG; Value: SIF (Music.Options.OpenSymbolRadius) |
| O thickness n spaces | Chord and Scale Diagram Design | number | not documented | M.PenStyles[Id=pen.guitarframe.o].Width = 2 → 0.06 staff spaces | inferred |  | .ui HS_FRAMES_DIALOG; Value: SIF (Music.PenStyles[Id=pen.guitarframe.o].Width) |
| X diagonal n spaces | Chord and Scale Diagram Design | number | not documented | O.CrossLineLength = 9 → 0.28 staff spaces | exact |  | .ui HS_FRAMES_DIALOG; Value: SIF (Music.Options.CrossLineLength) |
| X thickness n spaces | Chord and Scale Diagram Design | number | not documented | M.PenStyles[Id=pen.guitarframe.x].Width = 2 → 0.06 staff spaces | inferred |  | .ui HS_FRAMES_DIALOG; Value: SIF (Music.PenStyles[Id=pen.guitarframe.x].Width) |
| Text: (fret number text) | Fret Number | text | not documented | O.FretnumStr = fr → fr text | exact |  | .ui HS_FRAMES_DIALOG; Value: SIF (Music.Options.FretnumStr) |
| At left/bottom / At right/top | Fret Number | radio | At right/top | O.LeftOfFrame = false → At right/top enum | inferred |  | .ui HS_FRAMES_DIALOG; Value: SIF (Music.Options.LeftOfFrame); Reference p.558 |
| Chord text: n spaces above diagram | Chord Text | number | not documented | O.NameYOffset = 42 → 1.31 staff spaces | inferred |  | .ui HS_FRAMES_DIALOG; Value: SIF (Music.Options.NameYOffset) |
| Draw fingering text: Above diagram / Below diagram | Fingering Text | radio | Below diagram (the default) | O.FingeringsPosition = 1 → Below diagram enum | inferred |  | .ui HS_FRAMES_DIALOG; Value: SIF (Music.Options.FingeringsPosition); Reference p.558 |
| Fingering text: n spaces from diagram | Fingering Text | number | 0.5 spaces | O.FingeringsDistance = 16 → 0.5 staff spaces | exact |  | .ui HS_FRAMES_DIALOG; Value: SIF (Music.Options.FingeringsDistance); Reference p.559 |
| Show string pitches at left-hand side | Horizontal Chord and Scale Diagrams | checkbox | off | O.ShowStringPitchesAtLeftHandSide = true → on checkbox | exact | Manual says off by default; factory SIF value is true. | .ui HS_FRAMES_DIALOG; Value: SIF (Music.Options.ShowStringPitchesAtLeftHandSide); Reference p.559 |
| Distance from diagram: n spaces (string pitches) | Horizontal Chord and Scale Diagrams | number | not documented | O.DistanceBetweenFrameAndStringPitches = 6 → 0.19 staff spaces | exact |  | .ui HS_FRAMES_DIALOG; Value: SIF (Music.Options.DistanceBetweenFrameAndStringPitches) |
| Number 3rd, 5th, 7th, 9th, 12th frets | Horizontal Chord and Scale Diagrams | checkbox | on | O.NumberEveryThirdFret = true → on checkbox | exact |  | .ui HS_FRAMES_DIALOG; Value: SIF (Music.Options.NumberEveryThirdFret); Reference p.559 |
| Distance from diagram: n spaces (fret numbers) | Horizontal Chord and Scale Diagrams | number | not documented | O.DistanceBetweenFrameAndFretNumbers = 8 → 0.25 staff spaces | exact |  | .ui HS_FRAMES_DIALOG; Value: SIF (Music.Options.DistanceBetweenFrameAndFretNumbers) |
| Use 'full' on tab bends | Tab | checkbox | not documented | O.UseFullInTabBends = true → on checkbox | exact |  | .ui HS_FRAMES_DIALOG; Value: SIF (Music.Options.UseFullInTabBends); Reference p.313, Reference p.320 |
| Use arrows on tab bends | Tab | checkbox | not documented | O.UseArrowsInTabBends = true → on checkbox | exact |  | .ui HS_FRAMES_DIALOG; Value: SIF (Music.Options.UseArrowsInTabBends); Reference p.314, Reference p.320 |
| Draw grace notes with Tablature letters text style | Tab | checkbox | off | O.DrawGraceNotesWithTabLetters = false → off checkbox | exact |  | .ui HS_FRAMES_DIALOG; Value: SIF (Music.Options.DrawGraceNotesWithTabLetters); Reference p.320 |
| Tab numbers: Edit Text Style... | Tab | button | not documented | not found in SIF | n/a |  | .ui HS_FRAMES_DIALOG; Reference p.320 |

## Instruments
UI resource `HS_INSTRUMENT_DIALOG`; manual: Reference p.226, Reference p.230, Reference p.273, Reference p.515, Reference p.516, Reference p.517, Reference p.708.

| Label | Group | Control | Manual default | Factory | Conf. | Meaning | Source |
|---|---|---|---|---|---|---|---|
| Full Name in Score: (format combo) | Instrument and Staff Names | dropdown | not documented | O.FullNameFormat =  → (empty = built-in default) text | exact | Empty string = built-in default format. | .ui HS_INSTRUMENT_DIALOG; Value: SIF (Music.Options.FullNameFormat) |
| Short Name in Score: (format combo) | Instrument and Staff Names | dropdown | not documented | O.ShortNameFormat =  → (empty = built-in default) text | exact |  | .ui HS_INSTRUMENT_DIALOG; Value: SIF (Music.Options.ShortNameFormat) |
| At start: | Instrument and Staff Names | dropdown | not documented | ScoreOptions.NameAtStart = 0 → Full enum (per-part) | exact | ManuScript InstrumentNamesFull(0)/Short(1)/None(2). | .ui HS_INSTRUMENT_DIALOG; Value: SIF (ScoreOptions.NameAtStart) |
| Subsequently: | Instrument and Staff Names | dropdown | not documented | ScoreOptions.NameSubsequently = 1 → Short enum (per-part) | exact |  | .ui HS_INSTRUMENT_DIALOG; Value: SIF (ScoreOptions.NameSubsequently) |
| At new sections: | Instrument and Staff Names | dropdown | not documented | ScoreOptions.NameAtNewSection = 0 → Full enum (per-part) | exact |  | .ui HS_INSTRUMENT_DIALOG; Value: SIF (ScoreOptions.NameAtNewSection) |
| Change instrument and staff names at start of system after instrument changes | Instrument and Staff Names | checkbox | not documented | O.OnlyDisplayInitialName = false → on checkbox (per-part) | inferred | Checkbox = NOT OnlyDisplayInitialName (raw false → checked); manual says the name changes by default. | .ui HS_INSTRUMENT_DIALOG; Value: SIF (Music.Options.OnlyDisplayInitialName); Reference p.230, Reference p.516 |
| Instrument Change Name: | Instrument Changes | dropdown | not documented | O.InstrumentChangeFormat =  → (empty = built-in default) text | exact |  | .ui HS_INSTRUMENT_DIALOG; Value: SIF (Music.Options.InstrumentChangeFormat) |
| Instrument Warning: | Instrument Changes | dropdown | not documented | O.ChangeWarningFormat =  → (empty = built-in default) text | exact | Warning prefix text is O.TextForInstrumentChangeWarnings = "To". | .ui HS_INSTRUMENT_DIALOG; Value: SIF (Music.Options.ChangeWarningFormat) |
| Unison instrument prefix | Instrument Changes | text | not documented | O.UnisonPrefix = a → a text | exact |  | .ui HS_INSTRUMENT_DIALOG; Value: SIF (Music.Options.UnisonPrefix) |
| Join player numbers with: | Formatting | dropdown | not documented | O.PlayerJoin = . → . text | exact |  | .ui HS_INSTRUMENT_DIALOG; Value: SIF (Music.Options.PlayerJoin) |
| Join last player number with: | Formatting | dropdown | not documented | O.PlayerLastJoin = . → . text | exact |  | .ui HS_INSTRUMENT_DIALOG; Value: SIF (Music.Options.PlayerLastJoin) |
| Gap between instrument name and initial barline n spaces | Formatting | number | not documented | O.InstrumentNameDx = 70 → 2.19 staff spaces (per-part) | inferred |  | .ui HS_INSTRUMENT_DIALOG; Value: SIF (Music.Options.InstrumentNameDx) |
| Stack player numbers | Formatting | checkbox | not documented | O.StackPlayerNumbers = false → off checkbox | exact |  | .ui HS_INSTRUMENT_DIALOG; Value: SIF (Music.Options.StackPlayerNumbers) |
| Centre name across staves | Formatting | checkbox | not documented | O.VCentreInstrumentName = true → on checkbox | exact | British spelling "Centre" in this label. | .ui HS_INSTRUMENT_DIALOG; Value: SIF (Music.Options.VCentreInstrumentName) |
| Edit Text Style... | Formatting | button | not documented | not found in SIF | n/a |  | .ui HS_INSTRUMENT_DIALOG |
| Appear when n staves or more | System Separators | number | not documented | O.MinStavesForBreak = 8 → 8 staves | exact |  | .ui HS_INSTRUMENT_DIALOG; Value: SIF (Music.Options.MinStavesForBreak); Reference p.226 |
| Draw left separator: | System Separators | checkbox | not documented | O.LeftBreak = true → on checkbox | exact |  | .ui HS_INSTRUMENT_DIALOG; Value: SIF (Music.Options.LeftBreak); Reference p.226 |
| Draw left separator: n spaces from left margin | System Separators | number | not documented | O.LeftBreakDx = 0 → 0 staff spaces | exact |  | .ui HS_INSTRUMENT_DIALOG; Value: SIF (Music.Options.LeftBreakDx); Reference p.226 |
| Draw right separator: | System Separators | checkbox | not documented | O.RightBreak = false → off checkbox | exact |  | .ui HS_INSTRUMENT_DIALOG; Value: SIF (Music.Options.RightBreak); Reference p.226 |
| Draw right separator: n spaces from right margin | System Separators | number | not documented | O.RightBreakDx = 0 → 0 staff spaces | exact |  | .ui HS_INSTRUMENT_DIALOG; Value: SIF (Music.Options.RightBreakDx) |

## Jazz Articulations
UI resource `HS_JAZZ_SYMBOLS`; manual: Reference p.486.

| Label | Group | Control | Manual default | Factory | Conf. | Meaning | Source |
|---|---|---|---|---|---|---|---|
| Distance between scoop and left of notehead on line n spaces horizontally | Scoops | number | not documented | O.DistanceBetweenLeftOfNoteOnLineAndScoop = 6 → 0.19 staff spaces | exact |  | .ui HS_JAZZ_SYMBOLS; Value: SIF (Music.Options.DistanceBetweenLeftOfNoteOnLineAndScoop) |
| Distance between scoop and left of notehead on space n spaces horizontally | Scoops | number | not documented | O.DistanceBetweenLeftOfNoteOnSpaceAndScoop = 6 → 0.19 staff spaces | exact |  | .ui HS_JAZZ_SYMBOLS; Value: SIF (Music.Options.DistanceBetweenLeftOfNoteOnSpaceAndScoop) |
| Distance between bottom of notehead on line and scoop n spaces vertically | Scoops | number | not documented | O.DistanceBetweenBottomOfNoteOnLineAndScoop = 0 → 0 staff spaces | exact |  | .ui HS_JAZZ_SYMBOLS; Value: SIF (Music.Options.DistanceBetweenBottomOfNoteOnLineAndScoop) |
| Distance between bottom of notehead on space and scoop n spaces vertically | Scoops | number | not documented | O.DistanceBetweenBottomOfNoteOnSpaceAndScoop = -6 → -0.19 staff spaces | exact |  | .ui HS_JAZZ_SYMBOLS; Value: SIF (Music.Options.DistanceBetweenBottomOfNoteOnSpaceAndScoop) |
| Distance between plop and left of notehead on line n spaces horizontally | Plops | number | not documented | O.DistanceBetweenLeftOfNoteOnLineAndPlop = 6 → 0.19 staff spaces | exact |  | .ui HS_JAZZ_SYMBOLS; Value: SIF (Music.Options.DistanceBetweenLeftOfNoteOnLineAndPlop) |
| Distance between plop and left of notehead on space n spaces horizontally | Plops | number | not documented | O.DistanceBetweenLeftOfNoteOnSpaceAndPlop = 6 → 0.19 staff spaces | exact |  | .ui HS_JAZZ_SYMBOLS; Value: SIF (Music.Options.DistanceBetweenLeftOfNoteOnSpaceAndPlop) |
| Distance between top of notehead on line and plop n spaces vertically | Plops | number | not documented | O.DistanceBetweenTopOfNoteOnLineAndPlop = 0 → 0 staff spaces | exact |  | .ui HS_JAZZ_SYMBOLS; Value: SIF (Music.Options.DistanceBetweenTopOfNoteOnLineAndPlop) |
| Distance between top of notehead on space and plop n spaces vertically | Plops | number | not documented | O.DistanceBetweenTopOfNoteOnSpaceAndPlop = 3 → 0.09 staff spaces | exact |  | .ui HS_JAZZ_SYMBOLS; Value: SIF (Music.Options.DistanceBetweenTopOfNoteOnSpaceAndPlop) |
| Distance from right of rhythm dots n spaces horizontally | Falls and Doits | number | not documented | O.DistanceBetweenRightOfRhythmDotAndFall = 5 → 0.16 staff spaces | exact |  | .ui HS_JAZZ_SYMBOLS; Value: SIF (Music.Options.DistanceBetweenRightOfRhythmDotAndFall) |
| Distance from right of notehead on line n spaces horizontally | Falls and Doits | number | not documented | O.DistanceBetweenRightOfNoteOnLineAndFall = 6 → 0.19 staff spaces | exact |  | .ui HS_JAZZ_SYMBOLS; Value: SIF (Music.Options.DistanceBetweenRightOfNoteOnLineAndFall) |
| Distance from right of notehead on space n spaces horizontally | Falls and Doits | number | not documented | O.DistanceBetweenRightOfNoteOnSpaceAndFall = 6 → 0.19 staff spaces | exact |  | .ui HS_JAZZ_SYMBOLS; Value: SIF (Music.Options.DistanceBetweenRightOfNoteOnSpaceAndFall) |
| Distance between center of notehead on line and fall n spaces vertically | Falls and Doits | number | not documented | O.DistanceBetweenCentreOfNoteOnLineAndFall = 8 → 0.25 staff spaces | exact |  | .ui HS_JAZZ_SYMBOLS; Value: SIF (Music.Options.DistanceBetweenCentreOfNoteOnLineAndFall) |
| Distance between center of notehead on space and fall n spaces vertically | Falls and Doits | number | not documented | O.DistanceBetweenCentreOfNoteOnSpaceAndFall = 0 → 0 staff spaces | exact |  | .ui HS_JAZZ_SYMBOLS; Value: SIF (Music.Options.DistanceBetweenCentreOfNoteOnSpaceAndFall) |
| Distance between center of notehead on line and doit n spaces vertically | Falls and Doits | number | not documented | O.DistanceBetweenCentreOfNoteOnLineAndDoit = -6 → -0.19 staff spaces | exact |  | .ui HS_JAZZ_SYMBOLS; Value: SIF (Music.Options.DistanceBetweenCentreOfNoteOnLineAndDoit) |
| Distance between center of notehead on space and doit n spaces vertically | Falls and Doits | number | not documented | O.DistanceBetweenCentreOfNoteOnSpaceAndDoit = 0 → 0 staff spaces | exact |  | .ui HS_JAZZ_SYMBOLS; Value: SIF (Music.Options.DistanceBetweenCentreOfNoteOnSpaceAndDoit) |

## Lines
UI resource `HS_LINE_DIALOG`; manual: Reference p.422, Reference p.423, Reference p.424, Reference p.425, Reference p.477.

| Label | Group | Control | Manual default | Factory | Conf. | Meaning | Source |
|---|---|---|---|---|---|---|---|
| Small aperture n spaces | Hairpins | number | not documented | O.HairpinSmallH = 40 → 1.25 staff spaces | exact | Open-end width for hairpins shorter than the threshold. | .ui HS_LINE_DIALOG; Value: SIF (Music.Options.HairpinSmallH); Reference p.424 |
| Large aperture if wider than n spaces | Hairpins | number | not documented | O.HairpinThresholdW = 320 → 10 staff spaces | exact |  | .ui HS_LINE_DIALOG; Value: SIF (Music.Options.HairpinThresholdW); Reference p.424 |
| Large aperture n spaces | Hairpins | number | not documented | O.HairpinLargeH = 40 → 1.25 staff spaces | exact | Factory: same as Small aperture, so apertures do not grow with length (manual p.424). | .ui HS_LINE_DIALOG; Value: SIF (Music.Options.HairpinLargeH); Reference p.424 |
| Continuation small aperture n spaces | Hairpins | number | not documented | O.HairpinMiddleSmallH = 24 → 0.75 staff spaces | exact |  | .ui HS_LINE_DIALOG; Value: SIF (Music.Options.HairpinMiddleSmallH); Reference p.424 |
| Continuation large aperture n spaces | Hairpins | number | not documented | O.HairpinMiddleLargeH = 24 → 0.75 staff spaces | exact |  | .ui HS_LINE_DIALOG; Value: SIF (Music.Options.HairpinMiddleLargeH); Reference p.424 |
| RH end: n spaces before end of system | Split Lines | number | not documented | O.BrokenSystemLineRhsSpacing = 16 → 0.5 staff spaces | exact |  | .ui HS_LINE_DIALOG; Value: SIF (Music.Options.BrokenSystemLineRhsSpacing); Reference p.422 |
| LH end: Start system lines before key signature | Split Lines | checkbox | off (aligns with end of key signature) | O.BrokenSystemLineBeforeKeySig = false → off checkbox | exact |  | .ui HS_LINE_DIALOG; Value: SIF (Music.Options.BrokenSystemLineBeforeKeySig); Reference p.423 |
| Distance between middle of top note and top of arpeggio n spaces | Arpeggio Lines | number | not documented | O.DyForTopOfNoteAttachedArpeggio = 16 → 0.5 staff spaces | exact |  | .ui HS_LINE_DIALOG; Value: SIF (Music.Options.DyForTopOfNoteAttachedArpeggio); Reference p.477 |
| Distance between middle of bottom note and bottom of arpeggio n spaces | Arpeggio Lines | number | not documented | O.DyForBottomOfNoteAttachedArpeggio = -16 → -0.5 staff spaces | exact |  | .ui HS_LINE_DIALOG; Value: SIF (Music.Options.DyForBottomOfNoteAttachedArpeggio); Reference p.477 |
| Extra space for arrowhead n spaces | Arpeggio Lines | number | not documented | O.ExtraYForArrowOnNoteAttachedArpeggio = 0 → 0 staff spaces | exact |  | .ui HS_LINE_DIALOG; Value: SIF (Music.Options.ExtraYForArrowOnNoteAttachedArpeggio); Reference p.477 |
| Distance between left of note or accidental and arpeggio n spaces | Arpeggio Lines | number | not documented | O.DxForNoteAttachedArpeggio = 16 → 0.5 staff spaces | exact |  | .ui HS_LINE_DIALOG; Value: SIF (Music.Options.DxForNoteAttachedArpeggio); Reference p.477 |

## Notes and Tremolos
UI resource `HS_NOTE2_DIALOG`; manual: Reference p.213, Reference p.358, Reference p.398, Reference p.484, Reference p.490, Reference p.496, Reference p.497.

| Label | Group | Control | Manual default | Factory | Conf. | Meaning | Source |
|---|---|---|---|---|---|---|---|
| Grace note size n % | Notes | number | 60% | O.GraceNoteScale = 60 → 60 % (per-part) | exact |  | .ui HS_NOTE2_DIALOG; Value: SIF (Music.Options.GraceNoteScale); Reference p.213, Reference p.484 |
| Cue note size n % | Notes | number | 75% | O.CueNoteScale = 75 → 75 % (per-part) | exact | Also sizes clef changes. | .ui HS_NOTE2_DIALOG; Value: SIF (Music.Options.CueNoteScale); Reference p.213, Reference p.398, Reference p.484 |
| Leger lines n spaces thick | Notes | number | 0.16 spaces | M.PenStyles[Id=pen.legerline].Width = 5 → 0.16 staff spaces | exact |  | .ui HS_NOTE2_DIALOG; Value: SIF (Music.PenStyles[Id=pen.legerline].Width); Reference p.490 |
| Leger lines extend beyond notehead by n % of its width | Notes | number | 28% | O.LegerLineProtrusion = 28 → 28 % | exact |  | .ui HS_NOTE2_DIALOG; Value: SIF (Music.Options.LegerLineProtrusion); Reference p.490 |
| Leger lines extend beyond rest by n % of its width | Notes | number | 28% | O.LegerLineProtrusionOnRest = 28 → 28 % | exact |  | .ui HS_NOTE2_DIALOG; Value: SIF (Music.Options.LegerLineProtrusionOnRest); Reference p.490 |
| Voice position rule: Version 1 / Version 1.2 / Version 2 / Version 3 | Notes | radio | Version 2 recommended (manual text predates Version 3) | O.VoiceVersion = 3 → Version 3 if 0-based enum, Version 2 if 1-based (ambiguous) enum | inferred |  | .ui HS_NOTE2_DIALOG; Value: SIF (Music.Options.VoiceVersion); Reference p.358 |
| Apply voice position rules to cross-staff notes | Notes | checkbox | not documented | not found in SIF | n/a | No matching key among the 401 Options keys. | .ui HS_NOTE2_DIALOG |
| Hidden notes and rests don't affect stem directions and rests | Notes | checkbox | not documented | O.NewConflictingVoicesRule = true → on checkbox | exact |  | .ui HS_NOTE2_DIALOG; Value: SIF (Music.Options.NewConflictingVoicesRule); Reference p.85, Reference p.159 |
| Prefer notes to bar rests when deciding how conflicting voices should be paired | Notes | checkbox | not documented | O.PreferNotesToBarRestsWhenPairingVoices = false → off checkbox | exact |  | .ui HS_NOTE2_DIALOG; Value: SIF (Music.Options.PreferNotesToBarRestsWhenPairingVoices) |
| Note spacings may be contracted to n % | Note Spacings | number | not documented | ScoreOptions.ContractNoteSpacingsFactor = 0.97 → 97 % (per-part) | exact |  | .ui HS_NOTE2_DIALOG; Value: SIF (ScoreOptions.ContractNoteSpacingsFactor) |
| Touching stems | Two-Note Tremolos | radio | not documented | O.DoubleTremoloStyle = 1 → not selected enum | exact | ManuScript DoubleTremolosTouchingStems(0), BetweenStems(1), OuterTremoloTouchingStems(2). | .ui HS_NOTE2_DIALOG; Value: SIF (Music.Options.DoubleTremoloStyle) |
| Outer tremolo touching stems | Two-Note Tremolos | radio | not documented | O.DoubleTremoloStyle = 1 → not selected enum | exact |  | .ui HS_NOTE2_DIALOG; Value: SIF (Music.Options.DoubleTremoloStyle) |
| Between stems | Two-Note Tremolos | radio | not documented | O.DoubleTremoloStyle = 1 → selected enum | exact |  | .ui HS_NOTE2_DIALOG; Value: SIF (Music.Options.DoubleTremoloStyle) |
| Double note values for whole notes and longer durations | Two-Note Tremolos | checkbox | not documented | O.LongDurationDoubleTremolo = true → on checkbox | exact |  | .ui HS_NOTE2_DIALOG; Value: SIF (Music.Options.LongDurationDoubleTremolo) |

## Rehearsal Marks
UI resource `HS_REHEARSALMARK_DIALOG`; manual: Reference p.567, Reference p.568, Reference p.572.

| Label | Group | Control | Manual default | Factory | Conf. | Meaning | Source |
|---|---|---|---|---|---|---|---|
| Appearance: (list) |  | list | not documented | O.RehearsalMarksStyle = 0 → first style in list (A, B, C … letters, inferred) enum | inferred | List contents filled in code; formats include letters, numbers, bar number and "Count number" (p.572). | .ui HS_REHEARSALMARK_DIALOG; Value: SIF (Music.Options.RehearsalMarksStyle); Reference p.568 |
| Edit Text Style... |  | button | not documented | not found in SIF | n/a |  | .ui HS_REHEARSALMARK_DIALOG |
| Prefix: |  | text | not documented | O.DefaultRehearsalMarkPrefix =  → (empty = built-in default) text | exact |  | .ui HS_REHEARSALMARK_DIALOG; Value: SIF (Music.Options.DefaultRehearsalMarkPrefix); Reference p.567 |
| Suffix: |  | text | not documented | O.DefaultRehearsalMarkSuffix =  → (empty = built-in default) text | exact |  | .ui HS_REHEARSALMARK_DIALOG; Value: SIF (Music.Options.DefaultRehearsalMarkSuffix); Reference p.567 |

## Rests
UI resource `HS_RESTS_DIALOG`; manual: .

| Label | Group | Control | Manual default | Factory | Conf. | Meaning | Source |
|---|---|---|---|---|---|---|---|
| Rests avoid notes in other voices | Grouping of rests in vertical space in multiple voices | checkbox | not documented (.ui default checked) | O.RestsAvoidOthers = true → on checkbox | exact |  | .ui HS_RESTS_DIALOG; Value: SIF (Music.Options.RestsAvoidOthers) |
| Align rests vertically with surrounding pitches when writing in multiple voices | Grouping of rests in vertical space in multiple voices | checkbox | not documented (.ui default checked) | O.RestsFollowNotes = true → on checkbox | exact |  | .ui HS_RESTS_DIALOG; Value: SIF (Music.Options.RestsFollowNotes) |
| Group vertical alignment of rests according to: Beam groups / Beam groups and Bars | Group vertical alignment of rests according to: | radio | not documented (.ui default: Beam groups and Bars) | O.DefaultRestPhraseGrouping = 1 → Beam groups and Bars enum | inferred |  | .ui HS_RESTS_DIALOG; Value: SIF (Music.Options.DefaultRestPhraseGrouping) |
| Rests continue in same vertical alignment until writing in single voice | Grouping of rests in vertical space in multiple voices | checkbox | not documented | O.RestsContinue = false → off checkbox | exact |  | .ui HS_RESTS_DIALOG; Value: SIF (Music.Options.RestsContinue) |

## Slurs
UI resource `HS_SLURSANDTIES_DIALOG`; manual: Reference p.426, Reference p.427, Reference p.428, Reference p.429, Reference p.430, Reference p.431, Reference p.432.

| Label | Group | Control | Manual default | Factory | Conf. | Meaning | Source |
|---|---|---|---|---|---|---|---|
| Position slurs on mixed stem notes above the notes | Direction | checkbox | not documented | O.DetermineSlurDirectionSolelyByLHSNote = false → on checkbox | inferred | Assumed checkbox = NOT DetermineSlurDirectionSolelyByLHSNote. | .ui HS_SLURSANDTIES_DIALOG; Value: SIF (Music.Options.DetermineSlurDirectionSolelyByLHSNote) |
| Slur near notehead: Horizontally: n spaces from note center | Ends | number | not documented | O.SlurDxFromNoteCenter = 5 → 0.16 staff spaces | exact |  | .ui HS_SLURSANDTIES_DIALOG; Value: SIF (Music.Options.SlurDxFromNoteCenter); Reference p.431 |
| Slur near notehead: Vertically: n spaces from notehead | Ends | number | not documented | O.SlurDyOutsideHead = 29 → 0.91 staff spaces | exact | Legacy pair SlurDyOutsideHeadOnSpace=16 / OnLine=10 not shown in UI. | .ui HS_SLURSANDTIES_DIALOG; Value: SIF (Music.Options.SlurDyOutsideHead); Reference p.431 |
| n spaces extra to avoid tie | Ends | number | not documented | O.SlurDyOutsideTie = 13 → 0.41 staff spaces | exact |  | .ui HS_SLURSANDTIES_DIALOG; Value: SIF (Music.Options.SlurDyOutsideTie) |
| Slur near note stem: Horizontally: n spaces from stem | Ends | number | not documented | O.SlurDxFromStem = 12 → 0.38 staff spaces | exact |  | .ui HS_SLURSANDTIES_DIALOG; Value: SIF (Music.Options.SlurDxFromStem); Reference p.432 |
| Slur near note stem: Vertically: n spaces beyond stem | Ends | number | not documented | O.SlurDyOutsideCrotchetStem = -8 → -0.25 staff spaces | exact |  | .ui HS_SLURSANDTIES_DIALOG; Value: SIF (Music.Options.SlurDyOutsideCrotchetStem); Reference p.432 |
| n spaces beyond stem (eighth notes or shorter) | Ends | number | not documented | O.SlurDyOutsideQuaverStem = 8 → 0.25 staff spaces | exact |  | .ui HS_SLURSANDTIES_DIALOG; Value: SIF (Music.Options.SlurDyOutsideQuaverStem); Reference p.432 |
| Avoiding staff lines: Minimum distance n spaces from staff line | Ends | number | not documented | O.SlurDyMinFromStaveLine = 7 → 0.22 staff spaces | exact |  | .ui HS_SLURSANDTIES_DIALOG; Value: SIF (Music.Options.SlurDyMinFromStaveLine) |
| Avoiding articulations: n spaces for articulations outside slurs | Ends | number | not documented | O.ArticulationDyOutsideSlur = 29 → 0.91 staff spaces | exact |  | .ui HS_SLURSANDTIES_DIALOG; Value: SIF (Music.Options.ArticulationDyOutsideSlur); Reference p.432 |
| n spaces for slurs outside articulations (Ignored when Magnetic Layout is switched on.) | Ends | number | not documented | O.SlurDyOutsideArticulation = 11 → 0.34 staff spaces | exact |  | .ui HS_SLURSANDTIES_DIALOG; Value: SIF (Music.Options.SlurDyOutsideArticulation); Reference p.432 |
| When the first and last note under a slur are the same pitch, make ends level when slur is shorter than: n spaces | Ends | number | not documented | O.MagneticLayoutSlurHorizontalEndThreshold = 320 → 10 staff spaces | inferred |  | .ui HS_SLURSANDTIES_DIALOG; Value: SIF (Music.Options.MagneticLayoutSlurHorizontalEndThreshold); Reference p.428 |
| Adjust shape to avoid collisions under arc | Magnetic Layout | checkbox | not documented | O.AvoidCollisionsBetweenSlursAndOtherObjects = true → on checkbox | inferred | (Only when Magnetic Layout is switched on.) | .ui HS_SLURSANDTIES_DIALOG; Value: SIF (Music.Options.AvoidCollisionsBetweenSlursAndOtherObjects); Reference p.430 |
| Minimum gap around slurs: n spaces | Magnetic Layout | number | not documented | O.MinimumGapAroundSlurs = 5 → 0.16 staff spaces | exact |  | .ui HS_SLURSANDTIES_DIALOG; Value: SIF (Music.Options.MinimumGapAroundSlurs); Reference p.427 |
| Height scale: n % | Height | number | 100% implied: a 2-space slur is 1 space high; 200% → tends to 8 spaces, 50% → 2 spaces | O.DefaultSlurHeightScale = 256 → 100 % | inferred | Raw 256 = 100% (fixed point /256, inferred). | .ui HS_SLURSANDTIES_DIALOG; Value: SIF (Music.Options.DefaultSlurHeightScale); Reference p.428 |
| Limit height for long slurs | Height | checkbox | not documented | O.UseFixedMaximumSlurHeight = true → on checkbox | exact |  | .ui HS_SLURSANDTIES_DIALOG; Value: SIF (Music.Options.UseFixedMaximumSlurHeight); Reference p.428 |
| Maximum height: n spaces | Height | number | not documented | O.FixedMaximumSlurHeight = 96 → 3 staff spaces | exact |  | .ui HS_SLURSANDTIES_DIALOG; Value: SIF (Music.Options.FixedMaximumSlurHeight); Reference p.428 |
| Move ends if slur exceeds n spaces high | Height | number | not documented | O.MagneticLayoutSlurHeight = 192 → 6 staff spaces | exact | Manual suggests a high number (e.g. 20 spaces) to prefer curvature. | .ui HS_SLURSANDTIES_DIALOG; Value: SIF (Music.Options.MagneticLayoutSlurHeight); Reference p.427, Reference p.428 |
| When avoiding collisions with other objects, prefer to: Move ends ↔ Move middle (slider) | Height | slider 0–99 | slightly towards Move middle | O.MagneticLayoutSlurLoopiness = 0.637 → 63.7% towards Move middle slider position (inferred) | inferred |  | .ui HS_SLURSANDTIES_DIALOG; Value: SIF (Music.Options.MagneticLayoutSlurLoopiness); Reference p.427 |
| Shoulder for short slurs: n % | Shape | number | not documented | O.SlurShoulder = 4915 → 60 % | inferred | Raw/8192 (fixed point) → 60.0%. | .ui HS_SLURSANDTIES_DIALOG; Value: SIF (Music.Options.SlurShoulder); Reference p.428 |
| Shoulder for long slurs: n % | Shape | number | not documented | O.MaxSlurShoulder = 7372 → 89.99 % | inferred |  | .ui HS_SLURSANDTIES_DIALOG; Value: SIF (Music.Options.MaxSlurShoulder); Reference p.428 |
| Clip at end of systems | Shape | checkbox | not documented | O.ClipSlurs = false → off checkbox | exact |  | .ui HS_SLURSANDTIES_DIALOG; Value: SIF (Music.Options.ClipSlurs) |
| Outline width: n spaces | Thickness | number | not documented | M.PenStyles[Id=pen.slur.outline].Width = 2 → 0.06 staff spaces | exact | ManuScript SlurOutlineWidth. | .ui HS_SLURSANDTIES_DIALOG; Value: SIF (Music.PenStyles[Id=pen.slur.outline].Width); Reference p.428 |
| Middle thickness: n spaces | Thickness | number | not documented | O.SlurMiddleThickness = 5 → 0.16 staff spaces | exact | ManuScript SlurMiddleThickness. | .ui HS_SLURSANDTIES_DIALOG; Value: SIF (Music.Options.SlurMiddleThickness); Reference p.428 |

## Staves
UI resource `HS_SYSTEMBREAKDIALOG`; manual: Reference p.86, Reference p.158, Reference p.234, Reference p.710, Reference p.711, Reference p.712, Reference p.715.

| Label | Group | Control | Manual default | Factory | Conf. | Meaning | Source |
|---|---|---|---|---|---|---|---|
| n spaces between staves | Layout | number | not documented | ScoreOptions.DefaultStaveGap = 304 → 5.5 staff spaces (displayed, inferred) (per-part) | inferred | Raw 304 su = 9.5 spaces top-line-to-top-line; minus 4-space staff height = 5.5 spaces displayed (inferred). | .ui HS_SYSTEMBREAKDIALOG; Value: SIF (ScoreOptions.DefaultStaveGap); Reference p.710 |
| n extra spaces between groups of staves | Layout | number | not documented | ScoreOptions.DefaultGapBetweenGroups = 96 → 3 staff spaces (per-part) | exact | ManuScript ExtraSpaceBetweenGroupsOfStaves. | .ui HS_SYSTEMBREAKDIALOG; Value: SIF (ScoreOptions.DefaultGapBetweenGroups); Reference p.710 |
| n extra spaces below vocal staves (for lyrics) | Layout | number | not documented | ScoreOptions.DefaultGapBelowVocalStaves = 96 → 3 staff spaces (per-part) | exact |  | .ui HS_SYSTEMBREAKDIALOG; Value: SIF (ScoreOptions.DefaultGapBelowVocalStaves); Reference p.710 |
| n extra spaces above for System Object Positions | Layout | number | not documented | ScoreOptions.DefaultGapAboveForSystemObjects = 96 → 3 staff spaces (per-part) | exact |  | .ui HS_SYSTEMBREAKDIALOG; Value: SIF (ScoreOptions.DefaultGapAboveForSystemObjects); Reference p.710 |
| n spaces between systems | Layout | number | not documented | ScoreOptions.DefaultSystemGap = 120 → 9.25 staff spaces (displayed, inferred) (per-part) | inferred | Raw 120 is smaller than a staff; interpreted as added to the staff gap: (304+120)/32 − 4 = 9.25 spaces (inferred). | .ui HS_SYSTEMBREAKDIALOG; Value: SIF (ScoreOptions.DefaultSystemGap); Reference p.710 |
| Prefer fewer bars in a system that would naturally end at a locked bar | Layout | checkbox | not documented | ScoreOptions.BreakAtLastUnlockedBarWhenSystemOverspills = true → on checkbox | inferred |  | .ui HS_SYSTEMBREAKDIALOG; Value: SIF (ScoreOptions.BreakAtLastUnlockedBarWhenSystemOverspills) |
| Show hidden empty staves when using Focus on Staves | Layout | checkbox | not documented | O.ShowEmptyStavesInFocusOnStaves = true → on checkbox | exact |  | .ui HS_SYSTEMBREAKDIALOG; Value: SIF (Music.Options.ShowEmptyStavesInFocusOnStaves) |
| Panorama displays both focused and unfocused staves | Layout | checkbox | not documented | O.PanoramaViewDisablesFocusOnStaves = false → off checkbox | inferred |  | .ui HS_SYSTEMBREAKDIALOG; Value: SIF (Music.Options.PanoramaViewDisablesFocusOnStaves); Reference p.715 |
| Justify staves when page is at least n % full | Justification | number | 65% | ScoreOptions.MinHeightToJustify = 0.65 → 65 % (per-part) | exact |  | .ui HS_SYSTEMBREAKDIALOG; Value: SIF (ScoreOptions.MinHeightToJustify); Reference p.711 |
| Justify all staves of multi-staff instruments | Justification | checkbox | not documented | ScoreOptions.JustifyMultiStaffStaves = true → on checkbox (per-part) | exact |  | .ui HS_SYSTEMBREAKDIALOG; Value: SIF (ScoreOptions.JustifyMultiStaffStaves) |
| Justify both staves of grand staff instruments | Justification | checkbox | off (piano/harp staves not spread) | ScoreOptions.JustifyGrandStaffStaves = false → off checkbox (per-part) | exact |  | .ui HS_SYSTEMBREAKDIALOG; Value: SIF (ScoreOptions.JustifyGrandStaffStaves); Reference p.710, Reference p.86 |
| System spacings may be contracted to n % | Justification | number | 97% | ScoreOptions.ContractSystemSpacingsFactor = 0.97 → 97 % (per-part) | exact |  | .ui HS_SYSTEMBREAKDIALOG; Value: SIF (ScoreOptions.ContractSystemSpacingsFactor); Reference p.711 |
| Staff sizes: Normal | Staff Design | table row | 100% (implicit reference size) | not found in SIF | n/a | Normal staff = Document Setup staff size. | .ui HS_SYSTEMBREAKDIALOG |
| Staff sizes: Medium | Staff Design | table row | not documented | O.MediumStaveScale = 86 → 86 % (per-part) | exact |  | .ui HS_SYSTEMBREAKDIALOG; Value: SIF (Music.Options.MediumStaveScale); Reference p.234 |
| Staff sizes: Small | Staff Design | table row | not documented | O.SmallStaveScale = 75 → 75 % (per-part) | exact | ManuScript SmallStaffSizeScale. | .ui HS_SYSTEMBREAKDIALOG; Value: SIF (Music.Options.SmallStaveScale); Reference p.234 |
| Staff sizes: Extra-Small | Staff Design | table row | not documented | O.XSmallStaveScale = 64 → 64 % (per-part) | exact |  | .ui HS_SYSTEMBREAKDIALOG; Value: SIF (Music.Options.XSmallStaveScale); Reference p.234 |
| Staff line width: n spaces | Staff Design | number | not documented | M.PenStyles[Id=pen.stave].Width = 3 → 0.09 staff spaces | exact | ManuScript StaffLineWidth. | .ui HS_SYSTEMBREAKDIALOG; Value: SIF (Music.PenStyles[Id=pen.stave].Width) |
| When optimizing staff spacing, minimum distance between items above or below the staff: Horizontally: n spaces | Optimize Staff Spacing Settings | number | not documented | ScoreOptions.MagneticStaveGapX = 32 → 1 staff spaces (per-part) | exact |  | .ui HS_SYSTEMBREAKDIALOG; Value: SIF (ScoreOptions.MagneticStaveGapX); Reference p.712 |
| … Vertically: n spaces | Optimize Staff Spacing Settings | number | not documented | ScoreOptions.MagneticStaveGapY = 32 → 1 staff spaces (per-part) | exact |  | .ui HS_SYSTEMBREAKDIALOG; Value: SIF (ScoreOptions.MagneticStaveGapY); Reference p.712 |

## Text
UI resource `HS_TEXT_DIALOG`; manual: Reference p.525, Reference p.536, Reference p.537, Reference p.538, Reference p.539.

| Label | Group | Control | Manual default | Factory | Conf. | Meaning | Source |
|---|---|---|---|---|---|---|---|
| Text borders n spaces wide |  | number | not documented | M.PenStyles[Id=pen.textborder].Width = 3 → 0.09 staff spaces | exact |  | .ui HS_TEXT_DIALOG; Value: SIF (Music.PenStyles[Id=pen.textborder].Width); Reference p.525 |
| Lyric lines: n spaces after text | Lyrics | number | not documented | O.SpaceAfterLyric = 2 → 0.06 staff spaces | inferred | Raw 2; if 1/32 space = 0.06 spaces (unit unverified). | .ui HS_TEXT_DIALOG; Value: SIF (Music.Options.SpaceAfterLyric) |
| Lyric hyphens: n spaces apart | Lyrics | number | not documented | O.SpaceBetweenLyricHyphens = 256 → 8 staff spaces | inferred | Raw 256 → 8 spaces if 1/32 (unit unverified). | .ui HS_TEXT_DIALOG; Value: SIF (Music.Options.SpaceBetweenLyricHyphens) |
| Use text hyphens (not symbols) | Lyrics | checkbox | on | O.UseTextHyphenInLyrics = true → on checkbox | exact |  | .ui HS_TEXT_DIALOG; Value: SIF (Music.Options.UseTextHyphenInLyrics); Reference p.539 |
| One hyphen maximum | Lyrics | checkbox | off | O.OneLyricHyphen = false → off checkbox | exact |  | .ui HS_TEXT_DIALOG; Value: SIF (Music.Options.OneLyricHyphen); Reference p.539 |
| Hyphens allowed at start of systems | Lyrics | checkbox | off | O.LyricHyphensAtStart = false → off checkbox | exact |  | .ui HS_TEXT_DIALOG; Value: SIF (Music.Options.LyricHyphensAtStart); Reference p.538, Reference p.539 |
| Hyphens allowed to disappear when syllables are too close together | Lyrics | checkbox | not documented | O.OmitHyphensWhenSpaceInsufficient = true → on checkbox | exact |  | .ui HS_TEXT_DIALOG; Value: SIF (Music.Options.OmitHyphensWhenSpaceInsufficient); Reference p.539 |
| Center all syllables containing East Asian characters | Lyrics | checkbox | on | not found in SIF | n/a | No matching key among Options. | .ui HS_TEXT_DIALOG; Reference p.539 |
| Center all syllables followed by hyphens | Lyrics | checkbox | off | O.CentreSyllablesWithLyricLines = false → off checkbox | exact |  | .ui HS_TEXT_DIALOG; Value: SIF (Music.Options.CentreSyllablesWithLyricLines); Reference p.539 |
| Draw slurs beneath East Asian characters | Lyrics | checkbox | on | not found in SIF | n/a | No matching key among Options. | .ui HS_TEXT_DIALOG; Reference p.539 |
| Hanging punctuation | Lyrics | checkbox | not documented | O.IgnoreHangingPunctuation = true → on checkbox | inferred | Despite the key name, the checkbox likely shows the stored value directly (raw true = on); manual implies on by default. | .ui HS_TEXT_DIALOG; Value: SIF (Music.Options.IgnoreHangingPunctuation); Reference p.536, Reference p.539 |
| Adjust alignment of lyrics on small staves | Lyrics | checkbox | not documented | O.AdjustTextAlignmentOnSmallStaves = true → on checkbox | exact |  | .ui HS_TEXT_DIALOG; Value: SIF (Music.Options.AdjustTextAlignmentOnSmallStaves) |
| Vertical position of text objects relative to staff height |  | checkbox | not documented | O.TextVerticalPositionRelativeToStave = true → on checkbox | exact |  | .ui HS_TEXT_DIALOG; Value: SIF (Music.Options.TextVerticalPositionRelativeToStave) |

## Ties 1
UI resource `HS_TIES_DIALOG`; manual: Reference p.275, Reference p.491, Reference p.493, Reference p.494.

| Label | Group | Control | Manual default | Factory | Conf. | Meaning | Source |
|---|---|---|---|---|---|---|---|
| Tie position rule: Version 1 / Version 2 / Optical ties |  | radio | Optical ties recommended | O.TieVersion = 2 → Optical ties (?) enum | inferred | Widget for Optical ties is named _V4; raw 2 → most likely Optical ties (recommended) — not verified. | .ui HS_TIES_DIALOG; Value: SIF (Music.Options.TieVersion); Reference p.493 |
| More shoulder for longer ties | Shape | checkbox | not documented | O.ScaleTieShoulderByLength = true → on checkbox | exact |  | .ui HS_TIES_DIALOG; Value: SIF (Music.Options.ScaleTieShoulderByLength); Reference p.493 |
| Shoulder: n % when tie is … (short) | Shape | number | not documented | O.TieShoulder = 4915 → 60 % | inferred |  | .ui HS_TIES_DIALOG; Value: SIF (Music.Options.TieShoulder) |
| … n spaces long (short) | Shape | number | not documented | O.TieShoulderScaleFrom = 256 → 8 staff spaces | inferred |  | .ui HS_TIES_DIALOG; Value: SIF (Music.Options.TieShoulderScaleFrom) |
| Shoulder: n % when tie is … (long) | Shape | number | not documented | O.TieMaxShoulder = 7372 → 89.99 % | inferred |  | .ui HS_TIES_DIALOG; Value: SIF (Music.Options.TieMaxShoulder) |
| … n spaces long (long) | Shape | number | not documented | O.TieShoulderScaleTo = 512 → 16 staff spaces | inferred |  | .ui HS_TIES_DIALOG; Value: SIF (Music.Options.TieShoulderScaleTo) |
| Clip at end of systems | Shape | checkbox | not documented | O.ClipTies = false → off checkbox | exact |  | .ui HS_TIES_DIALOG; Value: SIF (Music.Options.ClipTies); Reference p.491, Reference p.494 |
| Outline width: n spaces | Thickness | number | not documented | M.PenStyles[Id=pen.tie.outline].Width = 2 → 0.06 staff spaces | exact | ManuScript TieOutlineWidth. | .ui HS_TIES_DIALOG; Value: SIF (Music.PenStyles[Id=pen.tie.outline].Width); Reference p.494 |
| Middle thickness: n spaces | Thickness | number | not documented | O.TieMiddleThickness = 5 → 0.16 staff spaces | exact |  | .ui HS_TIES_DIALOG; Value: SIF (Music.Options.TieMiddleThickness); Reference p.494 |
| Height scale: n % | Height | number | a 2-space tie is 1 space high | O.DefaultTieHeightScale = 256 → 100 % | inferred |  | .ui HS_TIES_DIALOG; Value: SIF (Music.Options.DefaultTieHeightScale) |
| Limit height for long ties | Height | checkbox | not documented | O.UseFixedMaximumTieHeight = false → off checkbox | exact |  | .ui HS_TIES_DIALOG; Value: SIF (Music.Options.UseFixedMaximumTieHeight) |
| Maximum height: n spaces | Height | number | not documented | O.FixedMaximumTieHeight = 96 → 3 staff spaces | exact |  | .ui HS_TIES_DIALOG; Value: SIF (Music.Options.FixedMaximumTieHeight) |
| Use on single notes | Ties Above/Below on Notehead Side | checkbox | on | O.TiesHeadsideOffsetOnSingleNotes = true → on checkbox | exact |  | .ui HS_TIES_DIALOG; Value: SIF (Music.Options.TiesHeadsideOffsetOnSingleNotes); Reference p.494 |
| Use on chords | Ties Above/Below on Notehead Side | checkbox | off | O.TiesHeadsideOffsetOnChords = false → off checkbox | exact |  | .ui HS_TIES_DIALOG; Value: SIF (Music.Options.TiesHeadsideOffsetOnChords); Reference p.494 |
| Above notehead (tie arcs upwards): Tie ends n spaces above notehead | Ties Above/Below on Notehead Side | number | not documented | O.TieAboveVertGap = 8 → 0.25 staff spaces | exact |  | .ui HS_TIES_DIALOG; Value: SIF (Music.Options.TieAboveVertGap) |
| Above notehead: Left-hand end n spaces from center of notehead | Ties Above/Below on Notehead Side | number | not documented | O.TieAboveFirstGap = 8 → 0.25 staff spaces | exact |  | .ui HS_TIES_DIALOG; Value: SIF (Music.Options.TieAboveFirstGap) |
| Above notehead: Right-hand end n spaces from center of notehead | Ties Above/Below on Notehead Side | number | not documented | O.TieAboveSecondGap = 8 → 0.25 staff spaces | exact |  | .ui HS_TIES_DIALOG; Value: SIF (Music.Options.TieAboveSecondGap) |
| Below notehead (tie arcs downwards): Tie ends n spaces below notehead | Ties Above/Below on Notehead Side | number | not documented | O.TieBelowVertGap = 8 → 0.25 staff spaces | exact |  | .ui HS_TIES_DIALOG; Value: SIF (Music.Options.TieBelowVertGap) |
| Below notehead: Left-hand end n spaces from center of notehead | Ties Above/Below on Notehead Side | number | not documented | O.TieBelowFirstGap = 8 → 0.25 staff spaces | exact |  | .ui HS_TIES_DIALOG; Value: SIF (Music.Options.TieBelowFirstGap) |
| Below notehead: Right-hand end n spaces from center of notehead | Ties Above/Below on Notehead Side | number | not documented | O.TieBelowSecondGap = 8 → 0.25 staff spaces | exact |  | .ui HS_TIES_DIALOG; Value: SIF (Music.Options.TieBelowSecondGap) |
| Tie dash length is n spaces long | Tie Styles | number | not documented | O.TieDashLength = 19 → 0.59 staff spaces | exact |  | .ui HS_TIES_DIALOG; Value: SIF (Music.Options.TieDashLength); Reference p.494 |
| Tie dash gap length is n spaces long | Tie Styles | number | not documented | O.TieDashGapLength = 12 → 0.38 staff spaces | exact |  | .ui HS_TIES_DIALOG; Value: SIF (Music.Options.TieDashGapLength); Reference p.494 |
| Tie dot radius is n spaces long | Tie Styles | number | not documented | O.TieDotRadius = 4 → 0.13 staff spaces | exact |  | .ui HS_TIES_DIALOG; Value: SIF (Music.Options.TieDotRadius); Reference p.494 |
| Tie dot gap length is n spaces long | Tie Styles | number | not documented | O.TieDotGapLength = 13 → 0.41 staff spaces | exact |  | .ui HS_TIES_DIALOG; Value: SIF (Music.Options.TieDotGapLength); Reference p.494 |
| L.V. tie endpoint is n spaces after notes | Tie Styles | number | not documented | O.LvTieLength = 57 → 1.78 staff spaces | exact |  | .ui HS_TIES_DIALOG; Value: SIF (Music.Options.LvTieLength); Reference p.493, Reference p.494 |

## Ties 2
UI resource `HS_TIES2_DIALOG`; manual: Reference p.494.

| Label | Group | Control | Manual default | Factory | Conf. | Meaning | Source |
|---|---|---|---|---|---|---|---|
| Use on single notes | Ties Above/Below on Stem Side | checkbox | on | O.TiesStemsideOffsetOnSingleNotes = true → on checkbox | exact |  | .ui HS_TIES2_DIALOG; Value: SIF (Music.Options.TiesStemsideOffsetOnSingleNotes); Reference p.494 |
| Use on chords | Ties Above/Below on Stem Side | checkbox | off | O.TiesStemsideOffsetOnChords = false → off checkbox | exact |  | .ui HS_TIES2_DIALOG; Value: SIF (Music.Options.TiesStemsideOffsetOnChords); Reference p.494 |
| Move tie end n spaces left/right towards notehead | Ties Above/Below on Stem Side | number | not documented | O.TiesStemsideOffsetValue = 16 → 0.5 staff spaces | inferred |  | .ui HS_TIES2_DIALOG; Value: SIF (Music.Options.TiesStemsideOffsetValue) |
| Move tie end n spaces up/down away from notehead | Ties Above/Below on Stem Side | number | not documented | O.TiesStemsideOffsetDy = 21 → 0.66 staff spaces | inferred |  | .ui HS_TIES2_DIALOG; Value: SIF (Music.Options.TiesStemsideOffsetDy) |
| Direction of ties between chords: Half of the ties up, half down / Ties below middle staff line down | Ties Between Notes | radio | not documented | O.TiesArrangeByChord = true → Half of the ties up, half down (?) enum | inferred |  | .ui HS_TIES2_DIALOG; Value: SIF (Music.Options.TiesArrangeByChord) |
| Align left ends of ties between chords | Ties Between Notes | checkbox | on | O.TiesInChordsAlignLeft = true → on checkbox | exact |  | .ui HS_TIES2_DIALOG; Value: SIF (Music.Options.TiesInChordsAlignLeft); Reference p.494 |
| Align right ends of ties between chords | Ties Between Notes | checkbox | on | O.TiesInChordsAlignRight = true → on checkbox | exact |  | .ui HS_TIES2_DIALOG; Value: SIF (Music.Options.TiesInChordsAlignRight); Reference p.494 |
| Ties start after rhythm dots | Ties Between Notes | checkbox | on | O.TiesBetweenNotesAfterDots = true → on checkbox | exact |  | .ui HS_TIES2_DIALOG; Value: SIF (Music.Options.TiesBetweenNotesAfterDots); Reference p.494 |
| n spaces before/after notehead | Ties Between Notes | number | not documented | O.NoteTieGap = 6 → 0.19 staff spaces | exact |  | .ui HS_TIES2_DIALOG; Value: SIF (Music.Options.NoteTieGap) |
| n spaces after rhythm dot | Ties Between Notes | number | not documented | O.DotTieGap = 8 → 0.25 staff spaces | exact |  | .ui HS_TIES2_DIALOG; Value: SIF (Music.Options.DotTieGap) |
| n spaces up/down when on staff line | Ties Between Notes | number | not documented | O.TieOnLineDy = 8 → 0.25 staff spaces | inferred |  | .ui HS_TIES2_DIALOG; Value: SIF (Music.Options.TieOnLineDy) |
| n spaces up/down when on staff space | Ties Between Notes | number | not documented | O.TieOnSpaceDy = 0 → 0 staff spaces | inferred |  | .ui HS_TIES2_DIALOG; Value: SIF (Music.Options.TieOnSpaceDy) |
| Prefer one tie per space | Ties in Spaces | checkbox | not documented | O.TiesSpacePerLine = true → on checkbox | exact |  | .ui HS_TIES2_DIALOG; Value: SIF (Music.Options.TiesSpacePerLine); Reference p.494 |
| Maximum n ties beyond notehead end of chord | Ties in Spaces | number | 1 advised | O.TiesMaxShiftHead = 1 → 1 ties | exact |  | .ui HS_TIES2_DIALOG; Value: SIF (Music.Options.TiesMaxShiftHead); Reference p.494 |
| Maximum n ties beyond stem end of chord | Ties in Spaces | number | 2 | O.TiesMaxShiftStem = 2 → 2 ties | exact |  | .ui HS_TIES2_DIALOG; Value: SIF (Music.Options.TiesMaxShiftStem); Reference p.494 |
| Rules for ties apply to cross-staff notes | Cross-staff Ties | checkbox | on in new scores, off in legacy scores | O.CrossStaffTiesRules = true → on checkbox | exact |  | .ui HS_TIES2_DIALOG; Value: SIF (Music.Options.CrossStaffTiesRules); Reference p.491, Reference p.494 |

## Time Signatures
UI resource `HS_TIMESIGNATURE_DIALOG`; manual: Reference p.405, Reference p.407.

| Label | Group | Control | Manual default | Factory | Conf. | Meaning | Source |
|---|---|---|---|---|---|---|---|
| Text style: (list: Time signatures / Time signatures (large) / Time signatures (huge)) |  | list | not documented | O.TimeSignatureTextStyle = text.system.timesig.normal → text.system.timesig.normal text (per-part) | exact |  | .ui HS_TIMESIGNATURE_DIALOG; Value: SIF (Music.Options.TimeSignatureTextStyle); Reference p.407 |
| Edit Text Style... |  | button | not documented | not found in SIF | n/a |  | .ui HS_TIMESIGNATURE_DIALOG; Reference p.407 |
| Gap before time signatures: n spaces |  | number | not documented | O.GapBeforeTimeSig = 8 → 0.25 staff spaces | exact |  | .ui HS_TIMESIGNATURE_DIALOG; Value: SIF (Music.Options.GapBeforeTimeSig); Reference p.407 |
| Add courtesy time signatures to: | Courtesy Time Signatures | checkbox | not documented | O.CourtesyTimeSigsEnabled = false → off checkbox | exact |  | .ui HS_TIMESIGNATURE_DIALOG; Value: SIF (Music.Options.CourtesyTimeSigsEnabled); Reference p.405 |
| Full Score | Courtesy Time Signatures | checkbox | not documented | O.CourtesyTimeSigsFullScore = false → off checkbox | exact |  | .ui HS_TIMESIGNATURE_DIALOG; Value: SIF (Music.Options.CourtesyTimeSigsFullScore); Reference p.405 |
| Score Subsets | Courtesy Time Signatures | checkbox | not documented | O.CourtesyTimeSigsScoreSubsets = false → off checkbox | exact |  | .ui HS_TIMESIGNATURE_DIALOG; Value: SIF (Music.Options.CourtesyTimeSigsScoreSubsets); Reference p.405 |
| Parts | Courtesy Time Signatures | checkbox | not documented | O.CourtesyTimeSigsParts = false → off checkbox | exact |  | .ui HS_TIMESIGNATURE_DIALOG; Value: SIF (Music.Options.CourtesyTimeSigsParts); Reference p.405 |
| On: Every page / Each spread / Each new section | Courtesy Time Signatures | radio | not documented | O.CourtesyTimeSigFrequency = 0 → Every page enum | inferred |  | .ui HS_TIMESIGNATURE_DIALOG; Value: SIF (Music.Options.CourtesyTimeSigFrequency); Reference p.405 |

## Tuplets
UI resource `HS_TUPLETDIALOG`; manual: Reference p.329.

| Label | Group | Control | Manual default | Factory | Conf. | Meaning | Source |
|---|---|---|---|---|---|---|---|
| Position tuplets as if all notes were beamed together / Position tuplets relative to first note | Position on Notes | radio | as if all notes were beamed together | O.TupletDirectionDeterminedByImpliedBeam = true → Position tuplets as if all notes were beamed together enum | inferred |  | .ui HS_TUPLETDIALOG; Value: SIF (Music.Options.TupletDirectionDeterminedByImpliedBeam); Reference p.329 |
| Position with bracket: Above / Below / Head end / Stem end | Position on Notes | radio | not documented | O.TupletPosWithBracket = 3 → Stem end (?) enum | inferred | Only used with "relative to first note"; enum order not documented. | .ui HS_TUPLETDIALOG; Value: SIF (Music.Options.TupletPosWithBracket); Reference p.329 |
| Position without bracket: Head end / Stem end / Above / Below | Position on Notes | radio | not documented | O.TupletPosWithoutBracket = 3 → Stem end (?) enum | inferred |  | .ui HS_TUPLETDIALOG; Value: SIF (Music.Options.TupletPosWithoutBracket); Reference p.329 |
| Always above on vocal staves | Position on Notes | checkbox | on | O.TupletsAlwaysAboveOnVocalStaves = true → on checkbox | exact |  | .ui HS_TUPLETDIALOG; Value: SIF (Music.Options.TupletsAlwaysAboveOnVocalStaves); Reference p.329 |
| Rotate single digits | Number Angle | checkbox | off | O.RotateTupletNumbers = false → off checkbox | exact |  | .ui HS_TUPLETDIALOG; Value: SIF (Music.Options.RotateTupletNumbers); Reference p.329 |
| Hide bracket when notes joined by secondary beam | Auto Bracket | checkbox | not documented | O.TupletAutoBracketAllowsNotesToBeJoinedBySecondaryBeam = true → on checkbox | exact |  | .ui HS_TUPLETDIALOG; Value: SIF (Music.Options.TupletAutoBracketAllowsNotesToBeJoinedBySecondaryBeam); Reference p.329 |
| n spaces from stem or articulation | Vertical Distance from Notes | number | not documented | O.TupletDistanceFromStem = 8 → 0.25 staff spaces | exact |  | .ui HS_TUPLETDIALOG; Value: SIF (Music.Options.TupletDistanceFromStem); Reference p.329 |
| n spaces from notehead or articulation | Vertical Distance from Notes | number | not documented | O.TupletDistanceFromHead = 16 → 0.5 staff spaces | exact |  | .ui HS_TUPLETDIALOG; Value: SIF (Music.Options.TupletDistanceFromHead); Reference p.329 |
| n spaces for articulations outside tuplets | Vertical Distance from Notes | number | not documented | O.ArticulationDyOutsideTuplet = 29 → 0.91 staff spaces | exact |  | .ui HS_TUPLETDIALOG; Value: SIF (Music.Options.ArticulationDyOutsideTuplet) |
| Avoid staff | Vertical Distance from Notes | checkbox | not documented | O.TupletAvoidStaff = true → on checkbox | exact |  | .ui HS_TUPLETDIALOG; Value: SIF (Music.Options.TupletAvoidStaff) |
| n spaces from stem of first note | Horizontal Distance from Notes | number | 0.5 spaces | O.TupletHorizontalDistanceFromFirstNoteStem = 16 → 0.5 staff spaces | exact |  | .ui HS_TUPLETDIALOG; Value: SIF (Music.Options.TupletHorizontalDistanceFromFirstNoteStem); Reference p.329 |
| n spaces from head of first note | Horizontal Distance from Notes | number | 0 spaces | O.TupletHorizontalDistanceFromFirstNoteHead = 0 → 0 staff spaces | exact |  | .ui HS_TUPLETDIALOG; Value: SIF (Music.Options.TupletHorizontalDistanceFromFirstNoteHead); Reference p.329 |
| n spaces from stem of last note | Horizontal Distance from Notes | number | 0.5 spaces | O.TupletHorizontalDistanceFromLastNoteStem = 16 → 0.5 staff spaces | exact |  | .ui HS_TUPLETDIALOG; Value: SIF (Music.Options.TupletHorizontalDistanceFromLastNoteStem); Reference p.329 |
| n spaces from head of last note | Horizontal Distance from Notes | number | 0 spaces | O.TupletHorizontalDistanceFromLastNoteHead = 0 → 0 staff spaces | exact |  | .ui HS_TUPLETDIALOG; Value: SIF (Music.Options.TupletHorizontalDistanceFromLastNoteHead); Reference p.329 |
| When extended to next note after tuplet: n spaces from next note after tuplet | Horizontal Distance from Notes | number | not documented | O.TupletHorizontalDistanceFromNoteAfter = -12 → -0.37 staff spaces | exact |  | .ui HS_TUPLETDIALOG; Value: SIF (Music.Options.TupletHorizontalDistanceFromNoteAfter); Reference p.329 |

## Articulation grid (Articulation page: per-articulation placement flags)
Bit = ManuScript articulation constant (exact, ManuScript reference); flags from SIF bitmask options.

| bit | articulation | alwaysAbove | allowedInStaff | insideSlurEnd | insideSlurMiddle | insideTuplet |
|---|---|---|---|---|---|---|
| 0 | Custom 1 (Custom1Artic) | false | false | false | true | true |
| 1 | Staccato | false | true | true | true | true |
| 2 | Staccatissimo | false | true | true | true | true |
| 3 | Wedge | false | true | true | true | true |
| 4 | Tenuto | false | true | true | true | true |
| 5 | Accent | false | true | false | true | true |
| 6 | Marcato | true | true | false | true | true |
| 7 | Harmonic | true | false | false | true | true |
| 8 | Plus | true | false | false | true | true |
| 9 | Up-bow | true | false | false | false | false |
| 10 | Down-bow | true | false | false | false | false |
| 11 | Custom 2 (Custom2Artic) | false | false | false | false | false |
| 12 | Square fermata | true | false | false | false | false |
| 13 | Fermata (pause) | true | false | false | false | false |
| 14 | Triangle fermata (TriPause) | true | false | false | false | false |
| 15 | Custom 3 (Custom3Artic) | false | false | false | false | false |

## Chord Symbols — stored option block (Music.Options.ChordSymbolOptions)
| Key | Raw |
|---|---|
| Type | ChordSymbolOptions |
| DefaultChordSymbolElements | 3 |
| ArrangementOfExtensions | 1 |
| RootNoteAccidentalPosition | 0 |
| Language | 0 |
| ShowMaj7SuffixInMinorChordInParentheses | true |
| OrderOfAlterations | 0 |
| AugmentedChordOrder | 0 |
| MinNumAlterationsToWarrantParentheses | 1 |
| PositionOfAlterations | 1 |
| MoveAlterationsAfterNumbers | false |

Suffix appearance categories (raw arrays, exact):

```json
[{"f[]":[null,null],"p[]":[null,null],"r[]":[null,null],"a[]":[null,null,null],"e[]":[null,null,null],"s[]":[null,null]},{"Type":"ChordSuffixAppearancesBase","NumAppearances":"18","Category":"17","AppearanceId":"1700","Parenthesise":"false","Category[]":["0","1","2","3","4","5","6","7","8","9","10","11","12","13","14","15","16","17"],"AppearanceId[]":["0","100","202","305","402","505","602","700","800","900","1000","1100","1200","1300","1400","1500","1700","1700"],"Parenthesise[]":["false","false","false","false","false","false","false","true","true","false","true","true","true","false","false","true","false","false"],"ParenthesiseOption":"1","ParenthesiseOption[]":["1","1","1","1","1","1","1","0","0","1","0","0","0","1","1","0","1","1"]}]
```

# Document Setup (Layout > Document Setup)
Dialog Document Setup (Qt .ui PAGEPROPERTIES, exact labels); Layout > Document Setup ribbon group (Size, Orientation, Margins galleries, Staff Size); Reference p.704, Reference p.705, Reference p.706, Reference p.707, Reference p.708. Units choice: Inches / Millimeters / Points (1 inch = 25.4 mm; 1 point = 1/72 inch (exact, standard); PAGEPROPERTIES .ui radio buttons (exact)).

## Controls and factory values
| group | label | control | factory | internalKey | raw | confidence | meaning | conversion | note |
|---|---|---|---|---|---|---|---|---|---|
| Size | Page size | dropdown | A4 (210 × 297 mm) | Music.Options.PageAndStaveMargins.PageWidthmm/PageHeightmm | 210 × 297 | exact |  |  |  |
| Size | Portrait / Landscape | radio | Portrait (inferred from width < height) |  |  | inferred |  |  |  |
| Size | Width | number (current unit) | 210 mm | PageWidthmm; PageWidthSu=3840 |  | exact |  |  |  |
| Size | Height | number (current unit) | 297 mm | PageHeightmm; PageHeightSu=5431 |  | exact |  |  |  |
| Size | Staff size | spin (1–100 in .ui) | 7 mm | StaveHeightmm |  | exact | Distance from centre of top staff line to centre of bottom line (Reference p.705) |  |  |
| Page Margins | Same / Mirrored / Different | radio | MarginType = 0 (inferred: Same) | MarginType |  | inferred |  |  |  |
| Page Margins | Left Pages / Right Pages: top, bottom, left (inside), right (outside) | number ×4 per side | all 12.7 mm (0.5 in) | PageLeftMarginmm/PageRightMarginmm/PageTopMarginmm/PageBottomMarginmm/RightPageLeftMarginmm/RightPageRightMarginmm | 12.7, 12.7, 12.7, 12.7, 12.7, 12.7 | exact |  |  |  |
| Staff Margins | Full names (left staff margin) | number | 3.83 mm | StaffLeftMarginFullNamesSu | 70 | inferred |  | Su = 1/32 space; mm = Su/32 × staff size/4 |  |
| Staff Margins | Short names (left staff margin) | number | 3.83 mm | StaffLeftMarginShortNamesSu | 70 | inferred |  |  |  |
| Staff Margins | No names (left staff margin) | number | 3.83 mm | StaffLeftMarginNoNamesSu | 70 | inferred |  |  |  |
| Staff Margins | Top (first page) | number | 38.12 mm (= 1.5 in) | AboveTopStaveGapSu | 697 | exact |  |  | Unit check: 697/32 × 7/4 = 38.1 mm = 1.5 in |
| Staff Margins | Bottom (first page) | number | 12.74 mm | BelowBottomStaveGapSu | 233 | exact |  |  |  |
| Staff Margins | After first page | checkbox | on | UseValuesAfterFirstPage |  | exact |  |  |  |
| Staff Margins | Top (after first page) | number | 12.74 mm | AboveTopStaveGapAfterFirstPageSu | 233 | exact |  |  |  |
| Staff Margins | Bottom (after first page) | number | 7.6 mm | BelowBottomStaveGapAfterFirstPageSu | 139 | exact |  |  |  |
| Staff Margins | Change page <</>> | buttons | n/a (preview navigation) |  |  | exact |  |  |  |
| (bottom) | Page Setup... | button | n/a (opens OS page setup) |  |  | exact |  |  |  |

## Page sizes (Size dropdown)
| # | Name | Width mm | Height mm | Source |
|---|---|---|---|---|
| 1 | Letter | 216 | 279 | names: binary IDS_*_PAPER_NAME strings (exact); mm: Reference p.704–705 (exact, rounded to mm) |
| 2 | Tabloid (11 x 17") | 279 | 432 | names: binary IDS_*_PAPER_NAME strings (exact); mm: Reference p.704–705 (exact, rounded to mm) |
| 3 | A5 | 148 | 210 | names: binary IDS_*_PAPER_NAME strings (exact); mm: Reference p.704–705 (exact, rounded to mm) |
| 4 | B5 | 177 | 250 | names: binary IDS_*_PAPER_NAME strings (exact); mm: Reference p.704–705 (exact, rounded to mm) |
| 5 | A4 | 210 | 297 | names: binary IDS_*_PAPER_NAME strings (exact); mm: Reference p.704–705 (exact, rounded to mm) |
| 6 | B4 | 250 | 354 | names: binary IDS_*_PAPER_NAME strings (exact); mm: Reference p.704–705 (exact, rounded to mm) |
| 7 | A3 | 297 | 420 | names: binary IDS_*_PAPER_NAME strings (exact); mm: Reference p.704–705 (exact, rounded to mm) |
| 8 | Band (5 x 7") | 127 | 178 | names: binary IDS_*_PAPER_NAME strings (exact); mm: Reference p.704–705 (exact, rounded to mm) |
| 9 | Statement (5.5 x 8.5") | 140 | 216 | names: binary IDS_*_PAPER_NAME strings (exact); mm: Reference p.704–705 (exact, rounded to mm) |
| 10 | Hymn (5.75 x 8.25") | 146 | 205 | names: binary IDS_*_PAPER_NAME strings (exact); mm: Reference p.704–705 (exact, rounded to mm) |
| 11 | Octavo (6.75 x 10.5") | 171 | 267 | names: binary IDS_*_PAPER_NAME strings (exact); mm: Reference p.704–705 (exact, rounded to mm) |
| 12 | Executive (7.25 x 10.5") | 184 | 266 | names: binary IDS_*_PAPER_NAME strings (exact); mm: Reference p.704–705 (exact, rounded to mm) |
| 13 | Quarto | 215 | 275 | names: binary IDS_*_PAPER_NAME strings (exact); mm: Reference p.704–705 (exact, rounded to mm) |
| 14 | Concert (9 x 12") | 229 | 305 | names: binary IDS_*_PAPER_NAME strings (exact); mm: Reference p.704–705 (exact, rounded to mm) |
| 15 | Folio (8.5 x 13") | 216 | 330 | names: binary IDS_*_PAPER_NAME strings (exact); mm: Reference p.704–705 (exact, rounded to mm) |
| 16 | Legal (8.5 x 14") | 216 | 356 | names: binary IDS_*_PAPER_NAME strings (exact); mm: Reference p.704–705 (exact, rounded to mm) |
| 17 | Part (9.5 x 12.5") | 241 | 317 | names: binary IDS_*_PAPER_NAME strings (exact); mm: Reference p.704–705 (exact, rounded to mm) |
| 18 | Part (10 x 13") | 254 | 330 | names: binary IDS_*_PAPER_NAME strings (exact); mm: Reference p.704–705 (exact, rounded to mm) |
| 19 | Custom |  |  | names: binary IDS_*_PAPER_NAME strings (exact); mm: Reference p.704–705 (exact, rounded to mm) |

## Margins gallery
- Standard
- Narrow
- Wide
- Mirrored

(Reference p.705 (exact names; values not documented))

## Recommended staff sizes
| Use | Paper | Staff size mm | Source |
|---|---|---|---|
| Keyboard, songs, solo instrumental | Letter / A4 | 6–7 | Reference p.706 (paraphrased table) |
| Orchestral and band scores | Letter, Tabloid, A4, A3 | 3–5 | Reference p.706 (paraphrased table) |
| Instrumental parts | Letter, Concert, A4, B4 | 6–7 | Reference p.706 (paraphrased table) |
| Choral | Letter / A4 or smaller | 5 | Reference p.706 (paraphrased table) |
| Beginners (large print) | Letter / A4 | 8–10 | Reference p.706 (paraphrased table) |

## Print settings stored in the factory score (PrintSettings)
| Key | Raw |
|---|---|
| Type | PrintOptions |
| Flags | 63 |
| PaperSize | 9 |
| Orientation | 0 |
| NormalSizeOrientation | 0 |
| PaperWidth | 210 |
| PaperLength | 297 |
| Copies | 1 |
| Collate | false |
| AllPages | true |
| CropMarks | false |
| Border | false |
| Scale | 100 |
| NormalSizeScale | 100 |
| Range |  |
| Format | 0 |
| NormalSubRange | 0 |
| BookletSubRange | 0 |
| PlatformDataSize | 0 |
| NUpNumber | 0 |
| PrintRange | 0 |
| DuplexingType | 0 |
| PaperWidthF | 210 |
| PaperLengthF | 297 |
| DraftFooter | false |
| MarginLeft | 5 |
| MarginTop | 5 |
| MarginRight | 5 |
| MarginBottom | 5 |
| DuplexingTypeBoundsChecked | 0 |

# Note Spacing Rule (Appearance > House Style > Note Spacing Rule)
Dialog Note Spacing Rule (Appearance > House Style > Note Spacing Rule); stored in Music.SpacingTable (part-map defaults); Reference p.740, Reference p.741, Reference p.742, Reference p.743. Quarter 112/32 = 3.5, Half 190/32 = 5.94, Whole 262/32 = 8.19 match the manual exactly → SpacingTable unit is 1/32 staff space (exact).

| Label | Group | Key | Raw | Factory | Manual default | Conf. | Source |
|---|---|---|---|---|---|---|---|
| Empty bar width determined by time signature | Empty Bars | M.SpacingTable.DetermineEmptyBarWidthBySrLength | true | on checkbox | not documented | exact | Qt .ui SPACINGTABLEDIALOG (exact labels); SIF; Reference p.741 |
| Fixed empty bar width: n spaces | Empty Bars | M.SpacingTable.DefaultBarRestWidth | 384 | 12 staff spaces | not documented | exact | Qt .ui SPACINGTABLEDIALOG (exact labels); SIF; Reference p.741 |
| Before first note in bar: n spaces | Beginning of Bars | M.SpacingTable.DefaultStartOfBarGap | 48 | 1.5 staff spaces | not documented | exact | Qt .ui SPACINGTABLEDIALOG (exact labels); SIF; Reference p.741 |
| Short notes: Minimum n spaces | Normal Notes | M.SpacingTable.Minimum | 45 | 1.41 staff spaces | not documented | exact | Qt .ui SPACINGTABLEDIALOG (exact labels); SIF; Reference p.741 |
| 16th note (semiquaver) n spaces | Normal Notes | M.SpacingTable.Sixteenth | 62 | 1.94 staff spaces | not documented | exact | Qt .ui SPACINGTABLEDIALOG (exact labels); SIF; Reference p.741 |
| 8th note (quaver) n spaces | Normal Notes | M.SpacingTable.Eighth | 81 | 2.53 staff spaces | not documented | exact | Qt .ui SPACINGTABLEDIALOG (exact labels); SIF; Reference p.741 |
| Quarter note (crotchet) n spaces | Normal Notes | M.SpacingTable.Quarter | 112 | 3.5 staff spaces | 3.5 spaces | exact | Qt .ui SPACINGTABLEDIALOG (exact labels); SIF; Reference p.741 |
| Half note (minim) n spaces | Normal Notes | M.SpacingTable.Half | 190 | 5.94 staff spaces | 5.94 spaces | exact | Qt .ui SPACINGTABLEDIALOG (exact labels); SIF; Reference p.741 |
| Whole note (semibreve) n spaces | Normal Notes | M.SpacingTable.Whole | 262 | 8.19 staff spaces | 8.19 spaces | exact | Qt .ui SPACINGTABLEDIALOG (exact labels); SIF; Reference p.741 |
| Double whole note (breve) n spaces | Normal Notes | M.SpacingTable.DoubleWhole | 338 | 10.56 staff spaces | not documented | exact | Qt .ui SPACINGTABLEDIALOG (exact labels); SIF; Reference p.741 |
| Allow extra space for colliding voices | Normal Notes | M.SpacingTable.AllowSpaceForVoiceConflicts | true | on checkbox | not documented | exact | Qt .ui SPACINGTABLEDIALOG (exact labels); SIF; Reference p.741 |
| Space around grace notes: n spaces | Grace Notes | M.SpacingTable.SpaceAroundGraceNote | 19 | 0.59 staff spaces | not documented | exact | Qt .ui SPACINGTABLEDIALOG (exact labels); SIF; Reference p.741 |
| Extra space after last grace note: n spaces | Grace Notes | M.SpacingTable.ExtraSpaceAfterLastGraceNote | 24 | 0.75 staff spaces | not documented | exact | Qt .ui SPACINGTABLEDIALOG (exact labels); SIF; Reference p.741 |
| Allow space for chord symbols | Chord Symbols | M.SpacingTable.IncludeChordSymbols | true | on checkbox | not documented | exact | Qt .ui SPACINGTABLEDIALOG (exact labels); SIF; Reference p.741 |
| Minimum gap between chords: n spaces | Chord Symbols | M.SpacingTable.ExtraSpaceBetweenGuitarFrames | 32 | 1 staff spaces | not documented | exact | Qt .ui SPACINGTABLEDIALOG (exact labels); SIF; Reference p.741 |
| Around noteheads (and dots): n spaces | Minimum Space | M.SpacingTable.MinSpaceAroundNote | 4 | 0.13 staff spaces | not documented | exact | Qt .ui SPACINGTABLEDIALOG (exact labels); SIF; Reference p.741 |
| Before accidentals: n spaces | Minimum Space | M.SpacingTable.MinSpaceBeforeAccidental | 3 | 0.09 staff spaces | not documented | exact | Qt .ui SPACINGTABLEDIALOG (exact labels); SIF; Reference p.741 |
| Before arpeggio: n spaces | Minimum Space | M.SpacingTable.MinSpaceBeforeArpeggio | 16 | 0.5 staff spaces | not documented | exact | Qt .ui SPACINGTABLEDIALOG (exact labels); SIF; Reference p.741 |
| After tails with stem up: n spaces | Minimum Space | M.SpacingTable.HookWidth | 5 | 0.16 staff spaces | not documented | exact | Qt .ui SPACINGTABLEDIALOG (exact labels); SIF; Reference p.741 |
| Around leger lines: n spaces | Minimum Space | M.SpacingTable.MinSpaceAroundLegerLine | 4 | 0.13 staff spaces | not documented | exact | Qt .ui SPACINGTABLEDIALOG (exact labels); SIF; Reference p.741 |
| After start of bar: n spaces | Minimum Space | M.SpacingTable.MinSpaceAtStartOfBar | 7 | 0.22 staff spaces | not documented | exact | Qt .ui SPACINGTABLEDIALOG (exact labels); SIF; Reference p.741 |
| Before end of bar: n spaces | Minimum Space | M.SpacingTable.MinSpaceAtEndOfBar | 16 | 0.5 staff spaces | not documented | exact | Qt .ui SPACINGTABLEDIALOG (exact labels); SIF; Reference p.741 |
| Min space (tie above/below note): n spaces | Ties | O.MinTieSpacing | 22 | 0.69 staff spaces | not documented | exact | Qt .ui SPACINGTABLEDIALOG (exact labels); SIF; Reference p.741 |
| Min space (tie between notes): n spaces | Ties | O.MinTieSpacingChords | 51 | 1.59 staff spaces | not documented | exact | Qt .ui SPACINGTABLEDIALOG (exact labels); SIF; Reference p.741 |
| Allow space for lyrics | Lyrics | M.SpacingTable.IncludeLyrics | true | on checkbox | not documented | exact | Qt .ui SPACINGTABLEDIALOG (exact labels); SIF; Reference p.741 |
| Allow first syllable to overhang barline | Lyrics | M.SpacingTable.AllowFirstLyricOverhang | true | on checkbox | not documented | exact | Qt .ui SPACINGTABLEDIALOG (exact labels); SIF; Reference p.741 |
| Allow extra space for hyphens | Lyrics | M.SpacingTable.AllowSpaceForHyphen | true | on checkbox | not documented | exact | Qt .ui SPACINGTABLEDIALOG (exact labels); SIF; Reference p.741 |
| Minimum gap between lyrics: n spaces | Lyrics | O.SpaceBetweenLyrics | 24 | 0.75 staff spaces | not documented | exact | Qt .ui SPACINGTABLEDIALOG (exact labels); SIF; Reference p.741 |

# Magnetic Layout (Layout > Magnetic Layout; Appearance > House Style > Magnetic Layout Options)
Dialog Magnetic Layout Options (Qt .ui IDD_DODGER_DIALOG); stored in Music.RepulserSettings; Reference p.716, Reference p.717, Reference p.718, Reference p.719, Reference p.720, Reference p.721, Reference p.722.

Global switch: {"label":"Layout > Magnetic Layout > Magnetic Layout","internalKey":"Music.Options.UseDodger","rawValue":"true","partMapDefault":true,"confidence":"inferred (Dodger = internal name of Magnetic Layout; dialog id IDD_DODGER_DIALOG)"}

## Object list columns
| Column | Meaning | Stored trait |
|---|---|---|
| Pri. | precedence; lower = closer to staff (Reference p.721) | priority |
| Object Type | object or group name | type |
| Order | draw order 0 (behind) … 31 (front) (Reference p.721) | drawLayer (inferred) |
| Mag. | object avoids collisions by default | repulsive (inferred) |

## Per-object fields
| label | control | trait | confidence |
|---|---|---|---|
| Avoid collisions by moving (spaces): Up / Down / Left / Right | checkbox + 4 checkboxes with number (0–99 in .ui) | topFreedom / bottomFreedom / leftFreedom / rightFreedom (raw; inferred 1/32 space, 200 ≈ 6.25 spaces or "unlimited" marker) | inferred |
| Minimum distance around object (spaces): Above / Below / Left / Right | number ×4 | topBoundary / bottomBoundary / leftBoundary / rightBoundary | inferred |
| Group similar objects in primary group | checkbox + group name | xBucket (inferred) | inferred |
| Group similar objects in secondary group | checkbox + group name | yBucket (inferred) | inferred |
| Grouped objects must be within n spaces horizontally / n spaces vertically | number ×2 | bucketXLeniency / bucketYLeniency | inferred |
| With a maximum gap between objects of n spaces horizontally / n spaces vertically | checkbox + number ×2 | bucketXExtensibility / bucketYExtensibility (−1 = no maximum) | inferred |
| Split group under duress | checkbox | splittable | inferred |
| Overridden attributes | label/indicator | n/a | exact (label only) |
| Show all types of object | checkbox | n/a (list filter) | exact (label only) |
| Restore Defaults | button | n/a | exact |

Manual notes: Grouped lyrics: no maximum gap; Grouped dynamics (vertical): maximum gap 16 spaces; Bar numbers grouped across system by default; Expression text in both primary and secondary dynamics groups (Reference p.722, paraphrased).

## All 109 object types with factory traits (RepulserSettings, raw; distances inferred 1/32 space)
| type | mask | fixed | repulsive | splittable | cohesive | invisible | leftFreedom | rightFreedom | topFreedom | bottomFreedom | priority | bucketXLeniency | bucketYLeniency | leftBoundary | rightBoundary | topBoundary | bottomBoundary | drawLayer | xBucket | yBucket | bucketXExtensibility | bucketYExtensibility | handicap |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| LL_ClickLine | 16387 | false | false | false | false | true | 200 | 200 | 200 | 200 | 19 | 0 | 0 | 0 | 0 | 0 | 0 | 10 | Null | Null | -1 | -1 | 0 |
| LL_ClickRectangle | 16387 | false | false | false | false | true | 200 | 200 | 200 | 200 | 19 | 0 | 0 | 0 | 0 | 0 | 0 | 10 | Null | Null | -1 | -1 | 0 |
| LL_ClickBezier | 16387 | false | false | false | false | true | 200 | 200 | 200 | 200 | 19 | 0 | 0 | 0 | 0 | 0 | 0 | 10 | Null | Null | -1 | -1 | 0 |
| LL_ClickBezierPoint | 16387 | false | false | false | false | true | 200 | 200 | 200 | 200 | 19 | 0 | 0 | 0 | 0 | 0 | 0 | 10 | Null | Null | -1 | -1 | 0 |
| LL_SystemClickRectangle | 16387 | false | false | false | false | true | 200 | 200 | 200 | 200 | 19 | 0 | 0 | 0 | 0 | 0 | 0 | 10 | Null | Null | -1 | -1 | 0 |
| LL_AttachmentLine | 16387 | false | false | false | false | true | 200 | 200 | 200 | 200 | 19 | 0 | 0 | 0 | 0 | 0 | 0 | 10 | Null | Null | -1 | -1 | 0 |
| LL_Halo | 24641 | false | false | false | false | true | 200 | 200 | 200 | 200 | 19 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | Null | Null | -1 | -1 | 0 |
| LL_DrawLine | 2048 | false | true | false | true | false | 200 | 200 | 200 | 200 | 5 | 0 | 0 | 0 | 0 | 0 | 0 | 10 | Null | Null | -1 | -1 | 0 |
| LL_DrawLineSegment | 2048 | false | true | false | true | false | 200 | 200 | 200 | 200 | 5 | 0 | 0 | 0 | 0 | 0 | 0 | 10 | Null | Null | -1 | -1 | 0 |
| LL_Ruler | 16387 | false | false | false | false | true | 200 | 200 | 200 | 200 | 19 | 0 | 0 | 0 | 0 | 0 | 0 | 10 | Null | Null | -1 | -1 | 0 |
| LL_Slur | 2112 | false | true | false | true | false | 200 | 200 | 200 | 200 | 5 | 0 | 0 | 0 | 0 | 0 | 0 | 10 | Null | Null | -1 | -1 | 0 |
| LL_SlurSegment | 2112 | false | true | false | true | false | 200 | 200 | 200 | 200 | 5 | 0 | 0 | 0 | 0 | 0 | 0 | 10 | Null | Null | -1 | -1 | 0 |
| LL_Handle | 16387 | false | false | false | false | true | 200 | 200 | 200 | 200 | 19 | 0 | 0 | 0 | 0 | 0 | 0 | 10 | Null | Null | -1 | -1 | 0 |
| Accidental | 2114 | true | true | false | true | false | 200 | 200 | 200 | 200 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 10 | Null | Null | -1 | -1 | 0 |
| Articulation | 2173 | false | true | false | true | false | 0 | 0 | 64 | 64 | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 10 | Null | Null | -1 | -1 | 0 |
| ArticulationPile | 125 | false | true | false | false | false | 0 | 0 | 64 | 64 | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 10 | Null | Null | -1 | -1 | 0 |
| ArticulationPileInnerAboveStave | 2172 | false | true | false | true | false | 0 | 0 | 200 | 0 | 4 | 0 | 0 | 0 | 0 | 0 | 0 | 10 | Null | Null | -1 | -1 | 0 |
| ArticulationPileInnerBelowStave | 2172 | false | true | false | true | false | 0 | 0 | 0 | 200 | 4 | 0 | 0 | 0 | 0 | 0 | 0 | 10 | Null | Null | -1 | -1 | 0 |
| ArticulationPileOuterAboveStave | 2172 | false | true | false | true | false | 0 | 0 | 400 | 0 | 4 | 0 | 0 | 0 | 0 | 0 | 0 | 10 | Null | Null | -1 | -1 | 0 |
| ArticulationPileOuterBelowStave | 2172 | false | true | false | true | false | 0 | 0 | 0 | 400 | 4 | 0 | 0 | 0 | 0 | 0 | 0 | 10 | Null | Null | -1 | -1 | 0 |
| ArticulationPileFloatAboveStave | 2172 | false | true | false | true | false | 0 | 0 | 400 | 0 | 4 | 0 | 0 | 0 | 0 | 0 | 0 | 10 | Null | Null | -1 | -1 | 0 |
| ArticulationPileFloatBelowStave | 2172 | false | true | false | true | false | 0 | 0 | 0 | 400 | 4 | 0 | 0 | 0 | 0 | 0 | 0 | 10 | Null | Null | -1 | -1 | 0 |
| AttachmentAndRuler | 16771 | true | false | false | false | true | 200 | 200 | 200 | 200 | 19 | 0 | 0 | 0 | 0 | 0 | 0 | 10 | Null | Null | -1 | -1 | 0 |
| BarNumber | 6604 | false | true | false | true | false | 200 | 200 | 0 | 0 | 5 | 0 | 0 | 8 | 8 | 8 | 8 | 10 | BarNumberBucket | Null | -1 | -1 | 0 |
| BarRest | 2114 | true | true | false | true | false | 200 | 200 | 200 | 200 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 10 | Null | Null | -1 | -1 | 0 |
| Beam | 2114 | true | true | false | true | false | 200 | 200 | 200 | 200 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 10 | Null | Null | -1 | -1 | 0 |
| Bend | 2173 | false | true | false | true | false | 0 | 0 | 0 | 0 | 4 | 0 | 0 | 0 | 0 | 0 | 0 | 10 | Null | Null | -1 | -1 | 0 |
| Brace | 10306 | true | true | false | true | false | 200 | 200 | 200 | 200 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 5 | Null | Null | -1 | -1 | 0 |
| Brackets | 10306 | true | true | false | true | false | 200 | 200 | 200 | 200 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 5 | Null | Null | -1 | -1 | 0 |
| Clef | 2174 | true | true | false | true | false | 0 | 0 | 0 | 0 | 5 | 0 | 0 | 0 | 0 | 0 | 0 | 10 | Null | Null | -1 | -1 | 0 |
| Comment | 24641 | false | false | false | false | true | 200 | 200 | 200 | 200 | 19 | 0 | 0 | 0 | 0 | 0 | 0 | 31 | Null | Null | -1 | -1 | 0 |
| Cosmetic | 18883 | true | false | false | true | true | 200 | 200 | 200 | 200 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 10 | Null | Null | -1 | -1 | 0 |
| CrossBeam | 2114 | true | true | false | true | false | 200 | 200 | 200 | 200 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 10 | Null | Null | -1 | -1 | 0 |
| CrossNoteRest | 2114 | true | true | false | true | false | 200 | 200 | 200 | 200 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 10 | Null | Null | -1 | -1 | 0 |
| ExpressionTextItem | 6652 | false | true | false | true | false | 0 | 0 | 0 | 0 | 8 | 0 | 0 | 8 | 8 | 8 | 8 | 10 | DynamicBucketHorizontal | DynamicBucketVertical | -1 | -1 | 0 |
| FiguredBassTextItem | 6652 | false | true | false | true | false | 0 | 0 | 0 | 0 | 17 | 0 | 0 | 0 | 0 | 8 | 8 | 10 | FiguredBassBucket | Null | -1 | -1 | 0 |
| FunctionSymbolTextItem | 6652 | false | true | false | true | false | 0 | 0 | 0 | 0 | 17 | 0 | 0 | 0 | 0 | 8 | 8 | 10 | FunctionSymbolBucket | Null | -1 | -1 | 0 |
| Graphic | 10306 | true | true | false | true | false | 200 | 200 | 200 | 200 | 19 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | Null | Null | -1 | -1 | 0 |
| GuitarFrame | 6652 | false | true | false | true | false | 20 | 20 | 0 | 0 | 10 | 0 | 0 | 8 | 8 | 8 | 8 | 10 | GuitarFrameBucket | Null | -1 | -1 | 0 |
| Hairpin | 6652 | false | true | false | true | false | 0 | 0 | 0 | 0 | 8 | 0 | 0 | 0 | 0 | 12 | 12 | 10 | DynamicBucketHorizontal | Null | -1 | -1 | 0 |
| Highlight | 24641 | false | false | false | false | true | 200 | 200 | 200 | 200 | 19 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | Null | Null | -1 | -1 | 0 |
| HitPoint | 7292 | false | true | false | true | false | 0 | 0 | 0 | 0 | 16 | 0 | 0 | 8 | 8 | 8 | 8 | 10 | Null | Null | -1 | -1 | 0 |
| InstrumentChange | 70 | false | true | false | false | false | 200 | 200 | 200 | 200 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 10 | Null | Null | -1 | -1 | 0 |
| InstrumentChangeKeySignature | 2114 | true | true | false | true | false | 200 | 200 | 200 | 200 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 10 | Null | Null | -1 | -1 | 0 |
| InstrumentChangeText | 6256 | false | true | false | true | false | 0 | 0 | 200 | 200 | 9 | 0 | 0 | 8 | 8 | 8 | 8 | 10 | Null | Null | -1 | -1 | 0 |
| InstrumentNames | 3150 | true | true | true | true | false | 200 | 200 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 10 | Null | Null | -1 | -1 | 0 |
| InstrumentName | 6268 | false | true | false | true | false | 384 | 0 | 0 | 0 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 10 | Null | Null | -1 | -1 | 0 |
| InvisibleBarline | 2113 | false | false | false | true | false | 200 | 200 | 200 | 200 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 10 | Null | Null | -1 | -1 | 0 |
| KeySignature | 2114 | true | true | false | true | false | 200 | 200 | 200 | 200 | 5 | 0 | 0 | 0 | 0 | 0 | 0 | 10 | Null | Null | -1 | -1 | 0 |
| LegacyChordSymbol | 6652 | false | true | false | true | false | 20 | 20 | 0 | 0 | 10 | 0 | 0 | 8 | 8 | 8 | 8 | 10 | LegacyChordSymbolBucket | Null | -1 | -1 | 0 |
| Line | 6256 | false | true | false | true | false | 0 | 0 | 200 | 200 | 7 | 0 | 0 | 8 | 8 | 8 | 8 | 10 | Null | Null | -1 | -1 | 0 |
| BoxLine | 2113 | false | false | false | true | false | 200 | 200 | 200 | 200 | 5 | 0 | 0 | 0 | 0 | 0 | 0 | 10 | Null | Null | -1 | -1 | 0 |
| GlissLine | 2112 | false | true | false | true | false | 200 | 200 | 200 | 200 | 5 | 0 | 0 | 0 | 0 | 0 | 0 | 10 | Null | Null | -1 | -1 | 0 |
| MiscLine | 6268 | false | true | false | true | false | 0 | 0 | 320 | 320 | 7 | 0 | 0 | 8 | 8 | 8 | 8 | 10 | Null | Null | -1 | -1 | 0 |
| OctavaLine | 6268 | false | true | false | true | false | 0 | 0 | 320 | 320 | 18 | 0 | 0 | 8 | 8 | 8 | 8 | 10 | Null | Null | -1 | -1 | 0 |
| PedalLine | 6652 | false | true | false | true | false | 0 | 0 | 0 | 0 | 18 | 0 | 0 | 0 | 0 | 8 | 8 | 10 | PedalLineBucket | Null | -1 | -1 | 0 |
| RepeatLine | 6652 | false | true | false | true | false | 0 | 0 | 0 | 0 | 11 | 0 | 0 | 0 | 0 | 8 | 8 | 10 | EndingLineBucket | Null | -1 | -1 | 0 |
| TempoLine | 6640 | false | true | false | true | false | 0 | 0 | 200 | 200 | 13 | 0 | 0 | 8 | 8 | 8 | 8 | 10 | TempoBucket | Null | -1 | -1 | 0 |
| TrillLine | 6256 | false | true | false | true | false | 0 | 0 | 200 | 200 | 7 | 0 | 0 | 8 | 8 | 8 | 8 | 10 | Null | Null | -1 | -1 | 0 |
| Lyric | 6652 | false | true | false | true | false | 0 | 0 | 0 | 0 | 5 | 0 | 0 | 0 | 0 | 16 | 16 | 10 | LyricBucket | Null | -1 | -1 | 0 |
| MeasurementLine | 18499 | true | false | false | true | true | 200 | 200 | 200 | 200 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 10 | Null | Null | -1 | -1 | 0 |
| NoteRest | 10306 | true | true | false | true | false | 200 | 200 | 200 | 200 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 16 | Null | Null | -1 | -1 | 0 |
| NonMagnetic | 2113 | false | false | false | true | false | 200 | 200 | 200 | 200 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 10 | Null | Null | -1 | -1 | 0 |
| PercussionStickingTextItem | 2558 | true | true | false | true | false | 0 | 0 | 0 | 0 | 5 | 0 | 0 | 0 | 0 | 0 | 0 | 10 | PercussionStickingBucket | Null | -1 | -1 | 0 |
| RehearsalMark | 6654 | false | true | false | true | false | 0 | 0 | 0 | 0 | 12 | 0 | 0 | 8 | 8 | 8 | 8 | 10 | RehearsalMarkBucket | RehearsalMarkBucketVertical | -1 | -1 | 0 |
| RhythmDot | 2114 | true | true | false | true | false | 200 | 200 | 200 | 200 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 10 | Null | Null | -1 | -1 | 0 |
| RomanNumeralTextItem | 6652 | false | true | false | true | false | 0 | 0 | 0 | 0 | 17 | 0 | 0 | 0 | 0 | 8 | 8 | 10 | RomanNumeralBucket | Null | -1 | -1 | 0 |
| Selection | 10307 | true | false | false | true | false | 200 | 200 | 200 | 200 | 19 | 0 | 0 | 0 | 0 | 0 | 0 | 30 | Null | Null | -1 | -1 | 0 |
| SelfRoutingSlur | 6208 | false | true | false | true | false | 200 | 200 | 200 | 200 | 4 | 0 | 0 | 0 | 0 | 5 | 5 | 10 | Null | Null | -1 | -1 | 0 |
| Slur | 6210 | true | true | false | true | false | 200 | 200 | 200 | 200 | 6 | 0 | 0 | 0 | 0 | 0 | 0 | 10 | Null | Null | -1 | -1 | 0 |
| SpecialBarline | 10366 | true | true | false | true | false | 200 | 200 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 10 | Null | Null | -1 | -1 | 0 |
| Stave | 8257 | false | true | false | false | false | 200 | 200 | 200 | 200 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 15 | Null | Null | -1 | -1 | 0 |
| StaveName | 14402 | true | true | false | true | false | 200 | 200 | 200 | 200 | 2 | 0 | 0 | 32 | 32 | 32 | 32 | 9 | Null | Null | -1 | -1 | 0 |
| StaveLines | 8259 | true | true | false | false | false | 200 | 200 | 200 | 200 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 15 | Null | Null | -1 | -1 | 0 |
| StaveGroup | 8192 | false | true | false | false | false | 200 | 200 | 200 | 200 | 19 | 0 | 0 | 0 | 0 | 0 | 0 | 15 | Null | Null | -1 | -1 | 0 |
| StaveTypeChange | 2114 | true | true | false | true | false | 200 | 200 | 200 | 200 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 10 | Null | Null | -1 | -1 | 0 |
| Symbol | 6208 | false | true | false | true | false | 200 | 200 | 200 | 200 | 19 | 0 | 0 | 8 | 8 | 8 | 8 | 10 | Null | Null | -1 | -1 | 0 |
| SystemicBarLine | 2114 | true | true | false | true | false | 200 | 200 | 200 | 200 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 10 | Null | Null | -1 | -1 | 0 |
| SystemStave | 64 | false | true | false | false | false | 200 | 200 | 200 | 200 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 10 | Null | Null | -1 | -1 | 0 |
| SystemSymbol | 6652 | false | true | false | true | false | 0 | 0 | 200 | 200 | 14 | 0 | 0 | 8 | 8 | 8 | 8 | 10 | Null | SystemSymbolBucketVertical | -1 | -1 | 0 |
| SystemTextItem | 6336 | false | true | false | true | false | 200 | 200 | 200 | 200 | 16 | 0 | 0 | 8 | 8 | 8 | 8 | 10 | Null | Null | -1 | -1 | 0 |
| TechniqueTextItem | 6208 | false | true | false | true | false | 200 | 200 | 200 | 200 | 9 | 0 | 0 | 8 | 8 | 8 | 8 | 10 | Null | Null | -1 | -1 | 0 |
| TempoTextItem | 6654 | false | true | false | true | false | 0 | 0 | 0 | 0 | 15 | 0 | 0 | 8 | 8 | 8 | 8 | 10 | TempoBucket | TempoTextBucketVertical | -1 | -1 | 0 |
| TextItem | 6208 | false | true | false | true | false | 200 | 200 | 200 | 200 | 9 | 0 | 0 | 8 | 8 | 8 | 8 | 10 | Null | Null | -1 | -1 | 0 |
| Tie | 14403 | true | true | false | true | false | 200 | 200 | 200 | 200 | 3 | 0 | 0 | 0 | 0 | 3 | 3 | 10 | Null | Null | -1 | -1 | 0 |
| TimeCodeText | 4208 | false | true | false | false | false | 0 | 0 | 200 | 200 | 17 | 0 | 0 | 8 | 8 | 8 | 8 | 10 | Null | Null | -1 | -1 | 0 |
| TimeSignature | 10306 | true | true | false | true | false | 200 | 200 | 200 | 200 | 5 | 0 | 0 | 0 | 0 | 0 | 0 | 12 | Null | Null | -1 | -1 | 0 |
| StaffFilter | 24577 | false | false | false | false | true | 200 | 200 | 200 | 200 | 19 | 0 | 0 | 0 | 0 | 0 | 0 | 31 | Null | Null | -1 | -1 | 0 |
| Tuplet | 2160 | false | true | false | true | false | 0 | 0 | 200 | 200 | 4 | 0 | 0 | 0 | 0 | 0 | 0 | 10 | Null | Null | -1 | -1 | 0 |
| XORLine | 18499 | true | false | false | true | true | 200 | 200 | 200 | 200 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 10 | Null | Null | -1 | -1 | 0 |
| HitPointBucket | 3184 | false | true | true | true | false | 0 | 0 | 200 | 200 | 16 | 0 | 0 | 0 | 0 | 0 | 0 | 10 | Null | Null | -1 | -1 | 0 |
| EndingLineBucket | 3708 | false | true | true | true | false | 0 | 0 | 200 | 200 | 11 | -1 | 16 | 0 | 0 | 0 | 0 | 10 | Null | Null | -1 | -1 | 0 |
| PedalLineBucket | 3708 | false | true | true | true | false | 0 | 0 | 200 | 200 | 18 | -1 | -1 | 0 | 0 | 0 | 0 | 10 | Null | Null | -1 | -1 | 0 |
| TempoBucket | 3708 | false | true | true | true | false | 0 | 0 | 200 | 200 | 15 | -1 | 32 | 0 | 0 | 0 | 0 | 10 | Null | Null | -1 | -1 | 0 |
| RehearsalMarkBucket | 3696 | false | true | true | true | false | 0 | 0 | 200 | 200 | 12 | -1 | 16 | 0 | 0 | 0 | 0 | 10 | Null | Null | -1 | -1 | 0 |
| FiguredBassBucket | 36464 | false | true | true | true | false | 0 | 0 | 200 | 200 | 17 | -1 | 16 | 0 | 0 | 0 | 0 | 10 | Null | Null | -1 | -1 | 0 |
| RomanNumeralBucket | 36476 | false | true | true | true | false | 0 | 0 | 200 | 200 | 17 | -1 | 16 | 0 | 0 | 0 | 0 | 10 | Null | Null | -1 | -1 | 0 |
| FunctionSymbolBucket | 36464 | false | true | true | true | false | 0 | 0 | 200 | 200 | 17 | -1 | 16 | 0 | 0 | 0 | 0 | 10 | Null | Null | -1 | -1 | 0 |
| BarNumberBucket | 3696 | false | true | true | true | false | 0 | 0 | 200 | 200 | 5 | -1 | 16 | 0 | 0 | 0 | 0 | 10 | Null | Null | -1 | -1 | 0 |
| GuitarFrameBucket | 3696 | false | true | true | true | false | 0 | 0 | 200 | 200 | 10 | -1 | 64 | 0 | 0 | 0 | 0 | 10 | Null | Null | -1 | -1 | 0 |
| LegacyChordSymbolBucket | 3696 | false | true | true | true | false | 0 | 0 | 200 | 200 | 10 | -1 | 64 | 0 | 0 | 0 | 0 | 10 | Null | Null | -1 | -1 | 0 |
| LyricBucket | 35452 | false | true | false | true | false | 0 | 0 | 96 | 256 | 5 | -1 | -1 | 0 | 0 | 0 | 0 | 10 | Null | Null | -1 | 128 | 0 |
| PercussionStickingBucket | 36464 | false | true | true | true | false | 0 | 0 | 200 | 200 | 5 | -1 | 64 | 0 | 0 | 0 | 0 | 10 | Null | Null | -1 | -1 | 0 |
| DynamicBucketHorizontal | 36476 | false | true | true | true | false | 0 | 0 | 200 | 200 | 8 | -1 | 22 | 0 | 0 | 0 | 0 | 10 | Null | Null | 1280 | -1 | 0 |
| DynamicBucketVertical | 102012 | false | true | true | true | false | 96 | 10 | 0 | 0 | 8 | 16 | -1 | 0 | 0 | 0 | 0 | 10 | Null | Null | -1 | 512 | 1 |
| RehearsalMarkBucketVertical | 36476 | false | true | true | true | false | 32 | 256 | 0 | 0 | 12 | 16 | -1 | 0 | 0 | 0 | 0 | 10 | Null | Null | -1 | -1 | 0 |
| SystemSymbolBucketVertical | 36476 | false | true | true | true | false | 200 | 200 | 0 | 0 | 14 | 16 | -1 | 0 | 0 | 0 | 0 | 10 | Null | Null | -1 | -1 | 0 |
| SystemTextBucketVertical | 36476 | false | true | true | true | false | 200 | 200 | 0 | 0 | 16 | 16 | -1 | 0 | 0 | 0 | 0 | 10 | Null | Null | -1 | 200 | 0 |
| TempoTextBucketVertical | 36476 | false | true | true | true | false | 0 | 200 | 0 | 0 | 15 | 16 | -1 | 0 | 0 | 0 | 0 | 10 | Null | Null | -1 | -1 | 0 |

# Layout tab
## Ribbon groups and commands
| group | commands | ref | storedDefaults | note |
|---|---|---|---|---|
| Document Setup | ["Size","Orientation","Margins","Staff Size","Title Page","Document Setup (dialog launcher)"] | Reference p.704–709 |  |  |
| Staff Spacing | ["Optimize","Auto-Optimize","Reset Space Above","Reset Space Below","Align Staves"] | Reference p.709–713 | {"AutoOptimize":"true"} |  |
| Hiding Staves | ["Hide Empty Staves","Show Empty Staves","Focus on Staves"] | Reference p.714–716 | {"FocusOnStaves":"false"} | Hide Empty Staves has no stored default; it is a per-system command. |
| Magnetic Layout | ["Magnetic Layout (on/off)","Collisions","Freeze Positions","Object (Default / magnetic options combo)","Magnetic Layout Options (dialog launcher)"] | Reference p.716–722 | {"UseDodger":"true"} |  |
| Breaks | ["System Break","Page Break","Special Page Break","Split System","Split Multirest","Show Multirests","Use Multirests when focusing","Auto Breaks (dialog)"] | Reference p.722–731 | {"ShowMultiRests":"false","ShowBreaks":"true"} |  |
| Format (Layout and Formatting) | ["Make Into System","Make Into Page","Keep Bars Together","Make Layout Uniform","Lock Format","Unlock Format"] | Reference p.733–734 |  | Commands only; no stored defaults. |
| Attachment / Position | ["Reset Position","Reset to Score Position","Reset Design","Reset to Score Design","Align Objects","Attachment view (View > Invisibles > Attachment)"] | Reference p.735–737 |  | Attachment view flags stored in Options.ViewOptsToSave.m_ViewAttachmentInScores/InParts. |

Auto Breaks dialog: Qt .ui AUTOLAYOUTDIALOG (labels exact); values in ScoreOptions (see layoutScoreOptions with location "Auto Breaks …")

## Layout-level options (ScoreOptions, all 72 keys)
| Key | UI location | Label | Raw | Converted | Per-part | Manual default | Conf. | Source |
|---|---|---|---|---|---|---|---|---|
| ScoreOptions.Type | internal | (block type tag) | ScoreOptions | ScoreOptions  |  | not documented | exact (not a UI option) | ScoreOptions block of SIF |
| ScoreOptions.OriginalProgramVersion | internal | (program version that created the score) | 202212 | 202212  |  | not documented | exact (not a UI option) | ScoreOptions block of SIF |
| ScoreOptions.JustifyTracking | internal | (not in UI; vertical-justification tracking flag, inferred) | 0 | 0  |  | not documented | inferred | ScoreOptions block of SIF |
| ScoreOptions.MinHeightToJustify | Engraving Rules > Staves | Justify staves when page is at least n % full | 0.65 | 65 % | yes | 65% | exact | ScoreOptions block of SIF; Reference p.711 |
| ScoreOptions.StaveJustifyRatio | internal | (not in UI; staff vs system justification ratio, inferred) | 0.25 | 0.25  |  | not documented | inferred | ScoreOptions block of SIF |
| ScoreOptions.DefaultStaveGap | Engraving Rules > Staves | n spaces between staves | 304 | 5.5 staff spaces (displayed, inferred) | yes | not documented | inferred | ScoreOptions block of SIF |
| ScoreOptions.DefaultSystemGap | Engraving Rules > Staves | n spaces between systems | 120 | 9.25 staff spaces (displayed, inferred) | yes | not documented | inferred | ScoreOptions block of SIF |
| ScoreOptions.NameAtStart | Engraving Rules > Instruments | At start: | 0 | Full enum | yes | not documented | exact | ScoreOptions block of SIF |
| ScoreOptions.NameSubsequently | Engraving Rules > Instruments | Subsequently: | 1 | Short enum | yes | not documented | exact | ScoreOptions block of SIF |
| ScoreOptions.NameAtNewSection | Engraving Rules > Instruments | At new sections: | 0 | Full enum | yes | not documented | exact | ScoreOptions block of SIF |
| ScoreOptions.ShowMultiRests | Auto Breaks > Multirests; Layout > Breaks > Show Multirests | Use multirests | false | off checkbox | yes | not documented | exact | ScoreOptions block of SIF; Reference p.724 |
| ScoreOptions.GlobalSnap | internal | (not in UI; snapping flag, inferred) | false | false  |  | not documented | inferred | ScoreOptions block of SIF |
| ScoreOptions.SaveFirstPageXOffset | view state | (saved scroll x) | -1120 | -1120  | yes | not documented | exact (not a UI option) | ScoreOptions block of SIF |
| ScoreOptions.SaveFirstPageYOffset | view state | (saved scroll y) | 35 | 35  | yes | not documented | exact (not a UI option) | ScoreOptions block of SIF |
| ScoreOptions.SaveScoreZoomType | view state | (saved zoom type) | 0 | 0  | yes | not documented | exact (not a UI option) | ScoreOptions block of SIF |
| ScoreOptions.SaveZoomFactor | view state | (saved zoom %) | 1 | 1  | yes | not documented | exact (not a UI option) | ScoreOptions block of SIF |
| ScoreOptions.UseAutoPageBreaks | Auto Breaks > Page Breaks | Use auto page breaks | false | off checkbox | yes | not documented | exact | ScoreOptions block of SIF; Reference p.724 |
| ScoreOptions.AutoPageBreaksEveryPage | Auto Breaks > Page Breaks | After every page (true) / After right-hand pages (false) | true | After every page enum | yes | not documented | inferred | ScoreOptions block of SIF |
| ScoreOptions.AutoPageBreaksMinBarRests | Auto Breaks > Page Breaks | After n or more bar rests | 1 | 1 bar rests | yes | not documented | exact | ScoreOptions block of SIF |
| ScoreOptions.AutoPageBreaksMinPageFull | Auto Breaks > Page Breaks | Page must be n % full | 0.6 | 60 % | yes | not documented | exact | ScoreOptions block of SIF |
| ScoreOptions.BadAutoPageBreaksUseSymbol | Auto Breaks > Page Breaks | Spectacles (true) / Text (false) | true | Spectacles enum | yes | not documented | inferred | ScoreOptions block of SIF |
| ScoreOptions.BadAutoPageBreaksSymbol | Auto Breaks > Page Breaks | Spectacles symbol index | 0 | 0 symbol index | yes | not documented | exact | ScoreOptions block of SIF |
| ScoreOptions.BadAutoPageBreaksText | Auto Breaks > Page Breaks | Text: | V.S. | V.S. text | yes | V.S. | exact | ScoreOptions block of SIF; Reference p.724 |
| ScoreOptions.PrintBadAutoPageBreaks | Auto Breaks > Page Breaks | Add warnings at difficult page turns | true | on checkbox | yes | not documented | exact | ScoreOptions block of SIF |
| ScoreOptions.BeamsOverRestsAtStartEndOfGroup | Engraving Rules > Beams and Stems | Beam from and to rests | false | off checkbox |  | not documented | inferred | ScoreOptions block of SIF |
| ScoreOptions.BeamsOverRestsInBetweenNotesInGroup | Engraving Rules > Beams and Stems | Beam over rests | false | off checkbox |  | not documented | inferred | ScoreOptions block of SIF |
| ScoreOptions.BeamTupletsToAdjacentNotes | Beam and Rest Groups (Note Input) — not on Engraving Rules | (beam tuplets to adjacent notes, inferred) | true | on checkbox |  | not documented | inferred | ScoreOptions block of SIF |
| ScoreOptions.AutoPageBreaksAtFinalBarlines | Auto Breaks > Page Breaks | At final barlines | false | off checkbox | yes | not documented | exact | ScoreOptions block of SIF |
| ScoreOptions.AutoPageBreaksAtBarRests | Auto Breaks > Page Breaks | At bar rests | false | off checkbox | yes | not documented | exact | ScoreOptions block of SIF |
| ScoreOptions.PreferLongerRestBeforeAutoPageBreak | Auto Breaks > Page Breaks | Prefer longer rest before page break | false | off checkbox | yes | not documented | exact | ScoreOptions block of SIF |
| ScoreOptions.AutoSplitMultiRests | Auto Breaks > Multirests | Automatically split multirests | false | off checkbox | yes | not documented | exact | ScoreOptions block of SIF |
| ScoreOptions.MultiRestSplittingRule | Auto Breaks > Multirests | Split into groups of n (0) / Split where bar numbers are multiples of n (1) | 0 | Split into groups of n enum | yes | not documented | inferred | ScoreOptions block of SIF |
| ScoreOptions.MultiRestSplittingGroupSize | Auto Breaks > Multirests | Split into groups of n | 8 | 8 bars | yes | not documented | exact | ScoreOptions block of SIF |
| ScoreOptions.MultiRestSplittingMultiple | Auto Breaks > Multirests | Split where bar numbers are multiples of n | 10 | 10 bars | yes | not documented | exact | ScoreOptions block of SIF |
| ScoreOptions.UseAutoSystemBreaks | Auto Breaks > System Breaks | Use auto system breaks | false | off checkbox | yes | not documented | exact | ScoreOptions block of SIF; Reference p.723 |
| ScoreOptions.AutoSystemBreakRule | Auto Breaks > System Breaks | (rule selector: Every n bars) | 1 | Every n bars (inferred) enum | yes | not documented | inferred | ScoreOptions block of SIF |
| ScoreOptions.RegularAutoSystemBreakGroupSize | Auto Breaks > System Breaks | Every n bars | 4 | 4 bars | yes | not documented | exact | ScoreOptions block of SIF |
| ScoreOptions.AutoSystemBreaksAtRehearsalMarks | Auto Breaks > System Breaks | At or before: Rehearsal marks | true | on checkbox | yes | not documented | exact | ScoreOptions block of SIF |
| ScoreOptions.AutoSystemBreaksAtTempoText | Auto Breaks > System Breaks | At or before: Tempo text | true | on checkbox | yes | not documented | exact | ScoreOptions block of SIF |
| ScoreOptions.AutoSystemBreaksAtDoubleBarlines | Auto Breaks > System Breaks | At or before: Double barlines | true | on checkbox | yes | not documented | exact | ScoreOptions block of SIF |
| ScoreOptions.AutoSystemBreaksAtKeyChanges | Auto Breaks > System Breaks | At or before: Key changes | true | on checkbox | yes | not documented | exact | ScoreOptions block of SIF |
| ScoreOptions.AutoSystemBreaksAtMultiRests | Auto Breaks > System Breaks | At or before: Multirests of n bars or more | true | on checkbox | yes | not documented | exact | ScoreOptions block of SIF |
| ScoreOptions.MinAutoSystemBreakMultiRestSize | Auto Breaks > System Breaks | Multirests of n bars or more (n) | 4 | 4 bars | yes | not documented | exact | ScoreOptions block of SIF |
| ScoreOptions.MinFullSystemForAutoSystemBreaks | Auto Breaks > System Breaks | System must be n % full | 0.5 | 50 % | yes | not documented | exact | ScoreOptions block of SIF |
| ScoreOptions.ContractNoteSpacingsFactor | Engraving Rules > Notes and Tremolos | Note spacings may be contracted to n % | 0.97 | 97 % | yes | not documented | exact | ScoreOptions block of SIF |
| ScoreOptions.ContractSystemSpacingsFactor | Engraving Rules > Staves | System spacings may be contracted to n % | 0.97 | 97 % | yes | 97% | exact | ScoreOptions block of SIF; Reference p.711 |
| ScoreOptions.UseTacetMultiRests | Auto Breaks > Multirests | Empty sections between final barlines (tacet multirests) | false | off checkbox | yes | not documented | exact | ScoreOptions block of SIF |
| ScoreOptions.ExtraSpaceForTenBarMultiRest | Engraving Rules > Bar Rests | Extra space for 10-bar multirests: n spaces | 384 | 12 staff spaces | yes | 12 spaces | exact | ScoreOptions block of SIF; Reference p.732 |
| ScoreOptions.PartCopies | Parts (copies per part, inferred) | (number of copies) | 1 | 1  | yes | not documented | inferred | ScoreOptions block of SIF |
| ScoreOptions.SavePanoramicZoomFactor | view state | (Panorama zoom) | 1 | 1  | yes | not documented | exact (not a UI option) | ScoreOptions block of SIF |
| ScoreOptions.SavePanoramicScoreZoomType | view state | (Panorama zoom type) | 0 | 0  | yes | not documented | exact (not a UI option) | ScoreOptions block of SIF |
| ScoreOptions.SavePanoramicFirstPageXOffset | view state | (Panorama scroll x) | -256 | -256  | yes | not documented | exact (not a UI option) | ScoreOptions block of SIF |
| ScoreOptions.SavePanoramicFirstPageYOffset | view state | (Panorama scroll y) | 96 | 96  | yes | not documented | exact (not a UI option) | ScoreOptions block of SIF |
| ScoreOptions.ShowIdeasFromThisScoreOnly | Ideas panel | (show ideas from this score only) | false | off checkbox |  | not documented | inferred | ScoreOptions block of SIF |
| ScoreOptions.InitialPageNumberChange | Text > Numbering > Page Number Change (inferred) | (initial page number change) | [["Type","PageNumberChange"],["PageNumber","1"],["PageNumberFormat","0"],["DisplayRule","1"],["BlankPageOffset","0"],["FormatOnly","false"]] | [["Type","PageNumberChange"],["PageNumber","1"],["PageNumberFormat","0"],["DisplayRule","1"],["BlankPageOffset","0"],["FormatOnly","false"]]  | yes | not documented | inferred | ScoreOptions block of SIF |
| ScoreOptions.UseScoreOtherPageNumberChangesInParts | Multiple Part Appearance > Layout > Page Numbers | Keep page number changes: other (inferred) | false | off checkbox | yes | not documented | inferred | ScoreOptions block of SIF |
| ScoreOptions.HideDefaultPageNumbersInParts | Multiple Part Appearance > Layout > Page Numbers | Hide default page numbers (inferred) | false | off checkbox | yes | not documented | inferred | ScoreOptions block of SIF |
| ScoreOptions.UseScoreTitlePageNumberChangesInParts | Multiple Part Appearance > Layout > Page Numbers | Keep page number changes from title pages (inferred) | false | off checkbox | yes | not documented | inferred | ScoreOptions block of SIF |
| ScoreOptions.PageArrangementType | View > Document View (spreads/side by side, inferred) | (page arrangement) | 0 | 0  | yes | not documented | inferred | ScoreOptions block of SIF |
| ScoreOptions.JustifyGrandStaffStaves | Engraving Rules > Staves | Justify both staves of grand staff instruments | false | off checkbox | yes | off | exact | ScoreOptions block of SIF; Reference p.710 |
| ScoreOptions.JustifyMultiStaffStaves | Engraving Rules > Staves | Justify all staves of multi-staff instruments | true | on checkbox | yes | not documented | exact | ScoreOptions block of SIF |
| ScoreOptions.DefaultGapBetweenGroups | Engraving Rules > Staves | n extra spaces between groups of staves | 96 | 3 staff spaces | yes | not documented | exact | ScoreOptions block of SIF |
| ScoreOptions.DefaultGapBelowVocalStaves | Engraving Rules > Staves | n extra spaces below vocal staves (for lyrics) | 96 | 3 staff spaces | yes | not documented | exact | ScoreOptions block of SIF |
| ScoreOptions.DefaultGapAboveForSystemObjects | Engraving Rules > Staves | n extra spaces above for System Object Positions | 96 | 3 staff spaces | yes | not documented | exact | ScoreOptions block of SIF |
| ScoreOptions.MagneticStaveGapX | Engraving Rules > Staves (Optimize Staff Spacing Settings) | Horizontally: n spaces | 32 | 1 staff spaces | yes | not documented | exact | ScoreOptions block of SIF; Reference p.712 |
| ScoreOptions.MagneticStaveGapY | Engraving Rules > Staves (Optimize Staff Spacing Settings) | Vertically: n spaces | 32 | 1 staff spaces | yes | not documented | exact | ScoreOptions block of SIF; Reference p.712 |
| ScoreOptions.BreakAtLastUnlockedBarWhenSystemOverspills | Engraving Rules > Staves | Prefer fewer bars in a system that would naturally end at a locked bar | true | on checkbox |  | not documented | exact | ScoreOptions block of SIF |
| ScoreOptions.ApplyAutoSystemBreakToLockedFormatAsSoonAsPossible | Auto Breaks > System Breaks | If exceeded due to locked formatting, break as soon as possible | true | on checkbox | yes | not documented | exact | ScoreOptions block of SIF |
| ScoreOptions.FileNameSpecForPDFExport | File > Export > PDF | (file-name pattern) | %f - %p.pdf | %f - %p.pdf text |  | not documented | exact | ScoreOptions block of SIF |
| ScoreOptions.TimelineExpandLandmarkLanes | Timeline panel | (expand landmark lanes) | true | true  |  | not documented | exact | ScoreOptions block of SIF |
| ScoreOptions.TimelineZoomFactor | Timeline panel | (zoom) | 1 | 1  |  | not documented | exact | ScoreOptions block of SIF |
| ScoreOptions.TimelineScrollPosition | Timeline panel | (scroll) | 0 | 0  |  | not documented | exact | ScoreOptions block of SIF |

# Multiple Part Appearance (Parts > Multiple Part Appearance) — default part layout
Dialog Multiple Part Appearance (Qt .ui IDD_VIRTUALPARTAPP*: Document Setup / House Style / Layout pages); Reference p.768, Reference p.769, Reference p.770, Reference p.771, Reference p.772, Reference p.773.

| Key | Label | Raw | Converted | Conf. | Source |
|---|---|---|---|---|---|
| DefaultPartAppearance.Type | (block type) | PartAppearanceValues | PartAppearanceValues  | exact | SIF (DefaultPartAppearance); labels: Qt .ui IDD_VIRTUALPARTAPP* (exact) |
| DefaultPartAppearance.PageWmm | Document Setup: Page size width (mm) | 210 | 210 mm | exact | SIF (DefaultPartAppearance); labels: Qt .ui IDD_VIRTUALPARTAPP* (exact) |
| DefaultPartAppearance.PageHmm | Document Setup: Page size height (mm) | 297 | 297 mm | exact | SIF (DefaultPartAppearance); labels: Qt .ui IDD_VIRTUALPARTAPP* (exact) |
| DefaultPartAppearance.StaveHeightmm | Document Setup: Staff size (mm) | 7 | 7 mm | exact | SIF (DefaultPartAppearance); labels: Qt .ui IDD_VIRTUALPARTAPP* (exact) |
| DefaultPartAppearance.LhsIndentOfFirstBar | Layout: Indent first system by n spaces | 0 | 0 staff spaces | exact | SIF (DefaultPartAppearance); labels: Qt .ui IDD_VIRTUALPARTAPP* (exact) |
| DefaultPartAppearance.GapAboveFirstSystem | (gap above first system; not labelled in UI, inferred) | 0 | 0 staff spaces | inferred | SIF (DefaultPartAppearance); labels: Qt .ui IDD_VIRTUALPARTAPP* (exact) |
| DefaultPartAppearance.MinHeightToJustify | Layout: Justify staves when page is at least n % full | 0.65 | 65 % | exact | SIF (DefaultPartAppearance); labels: Qt .ui IDD_VIRTUALPARTAPP* (exact) |
| DefaultPartAppearance.MultiRestStyle | Layout: Multirests Appearance (list) | 0 | H-bars enum | inferred | SIF (DefaultPartAppearance); labels: Qt .ui IDD_VIRTUALPARTAPP* (exact) |
| DefaultPartAppearance.OneBarMultirests | Layout: Show '1' above bar rests | false | off checkbox | exact | SIF (DefaultPartAppearance); labels: Qt .ui IDD_VIRTUALPARTAPP* (exact) |
| DefaultPartAppearance.BarNumberFreq | House Style: Bar Numbers Every n bars / Every system / No bar numbers | 3 | Every system (inferred) enum | inferred | SIF (DefaultPartAppearance); labels: Qt .ui IDD_VIRTUALPARTAPP* (exact) |
| DefaultPartAppearance.CentreBarNumbers | House Style: Center in the bar | false | off checkbox | exact | SIF (DefaultPartAppearance); labels: Qt .ui IDD_VIRTUALPARTAPP* (exact) |
| DefaultPartAppearance.UseScorePageBreaksInPart | Layout: Keep page breaks | true | on checkbox | exact | SIF (DefaultPartAppearance); labels: Qt .ui IDD_VIRTUALPARTAPP* (exact) |
| DefaultPartAppearance.PageBreaksBecomeSystemBreaksInPart | Layout: …but turn into system breaks | true | on checkbox | exact | SIF (DefaultPartAppearance); labels: Qt .ui IDD_VIRTUALPARTAPP* (exact) |
| DefaultPartAppearance.UseScoreSystemBreaksInPart | Layout: Keep system breaks | false | off checkbox | exact | SIF (DefaultPartAppearance); labels: Qt .ui IDD_VIRTUALPARTAPP* (exact) |
| DefaultPartAppearance.UseOtherScoreBreaksInPart | Layout: Keep other breaks | false | off checkbox | exact | SIF (DefaultPartAppearance); labels: Qt .ui IDD_VIRTUALPARTAPP* (exact) |
| DefaultPartAppearance.KeepGapsBeforeCodasInPart | Layout: Keep gaps before codas | true | on checkbox | exact | SIF (DefaultPartAppearance); labels: Qt .ui IDD_VIRTUALPARTAPP* (exact) |
| DefaultPartAppearance.Landscape | Document Setup: Portrait / Landscape | false | Portrait enum | inferred | SIF (DefaultPartAppearance); labels: Qt .ui IDD_VIRTUALPARTAPP* (exact) |
| DefaultPartAppearance.OmitNoLinesStaveTypeChangesInPart | House Style: Omit 'No instrument (hidden)' instrument changes | false | off checkbox | exact | SIF (DefaultPartAppearance); labels: Qt .ui IDD_VIRTUALPARTAPP* (exact) |
| DefaultPartAppearance.OmitClefsInPart | House Style: Omit clef changes | true | on checkbox | exact | SIF (DefaultPartAppearance); labels: Qt .ui IDD_VIRTUALPARTAPP* (exact) |
| DefaultPartAppearance.PartClefOmitRule | House Style: If score and part have different clefs / Always | 0 | If score and part have different clefs (inferred) enum | inferred | SIF (DefaultPartAppearance); labels: Qt .ui IDD_VIRTUALPARTAPP* (exact) |
| DefaultPartAppearance.ShowPartNameOnFirstPage | House Style: Show instrument names as headers on First page | true | on checkbox | exact | SIF (DefaultPartAppearance); labels: Qt .ui IDD_VIRTUALPARTAPP* (exact) |
| DefaultPartAppearance.ShowPartNameOnSubsequentPages | House Style: …Subsequent pages | true | on checkbox | exact | SIF (DefaultPartAppearance); labels: Qt .ui IDD_VIRTUALPARTAPP* (exact) |
| DefaultPartAppearance.TimeCodeDisplay | House Style: Display timecode (combo) | 0 | first entry (inferred: none) enum | inferred | SIF (DefaultPartAppearance); labels: Qt .ui IDD_VIRTUALPARTAPP* (exact) |
| DefaultPartAppearance.TimeSignatureStyle | House Style: Time signature size (combo) | 0 | Normal (inferred) enum | inferred | SIF (DefaultPartAppearance); labels: Qt .ui IDD_VIRTUALPARTAPP* (exact) |
| DefaultPartAppearance.BarNumberTextStyleId | House Style: Bar number text style | text.system.barnumber | text.system.barnumber text | exact | SIF (DefaultPartAppearance); labels: Qt .ui IDD_VIRTUALPARTAPP* (exact) |
| DefaultPartAppearance.ShowHitPoints | House Style: Show hit points | false | off checkbox | exact | SIF (DefaultPartAppearance); labels: Qt .ui IDD_VIRTUALPARTAPP* (exact) |
| DefaultPartAppearance.DefaultSystemGap | Layout: Distance between systems | 144 | 10 staff spaces (displayed, inferred) | inferred | SIF (DefaultPartAppearance); labels: Qt .ui IDD_VIRTUALPARTAPP* (exact) |
| DefaultPartAppearance.BarNumberNumericFrequency | House Style: Every n bars (n) | 5 | 5 bars | exact | SIF (DefaultPartAppearance); labels: Qt .ui IDD_VIRTUALPARTAPP* (exact) |
| DefaultPartAppearance.OmitBarNumbersAtRehearsalMarks | House Style: Omit at rehearsal marks | false | off checkbox | exact | SIF (DefaultPartAppearance); labels: Qt .ui IDD_VIRTUALPARTAPP* (exact) |
| DefaultPartAppearance.UseScoreTitlePagesInPart | Layout: Keep title pages | false | off checkbox | exact | SIF (DefaultPartAppearance); labels: Qt .ui IDD_VIRTUALPARTAPP* (exact) |
| DefaultPartAppearance.ScoreSpecialPageBreaksInPart | Layout: Keep other special page breaks / but turn into page or system breaks | 0 | first choice (inferred) enum | inferred | SIF (DefaultPartAppearance); labels: Qt .ui IDD_VIRTUALPARTAPP* (exact) |
| DefaultPartAppearance.FirstPageNumber | Layout: First page number | 1 | 1 page | exact | SIF (DefaultPartAppearance); labels: Qt .ui IDD_VIRTUALPARTAPP* (exact) |
| DefaultPartAppearance.UseScoreOtherPageNumberChanges | Layout: Page Numbers — keep other page number changes | false | off checkbox | exact | SIF (DefaultPartAppearance); labels: Qt .ui IDD_VIRTUALPARTAPP* (exact) |
| DefaultPartAppearance.HideDefaultPageNumberInPart | Layout: Hide default page numbers | false | off checkbox | exact | SIF (DefaultPartAppearance); labels: Qt .ui IDD_VIRTUALPARTAPP* (exact) |
| DefaultPartAppearance.UseScoreTitlePageNumberChanges | Layout: Page Numbers — keep from title pages | false | off checkbox | exact | SIF (DefaultPartAppearance); labels: Qt .ui IDD_VIRTUALPARTAPP* (exact) |

Extract Parts defaults (Music.Options.ExtractOptions):

| Key | Raw |
|---|---|
| Type | ExtractOptions |
| NameOnStaves | false |
| NameTopLeft1stPage | true |
| NameCentreOtherPages | true |
| Transpose | true |
| ResetSpacing | true |
| SaveToDirectory | true |
| Format | 0 |
| PageToSystemBreak | true |
| DeleteSystemBreak | true |
| DeleteOtherBreaks | true |
| ChangeStaveHeight | true |
| NewStaveHeightmm | 7 |
| ChangePageSize | false |
| NewPageWidthmm | 210 |
| NewPageHeightmm | 297 |
| NewPageLeftmm | 15 |
| NewPageRightmm | 15 |
| NewPageTopmm | 15 |
| NewPageBottommm | 15 |
| RehearsalMarkSize | 90 |
| FilenameFormat | 0 |
| OneBarMultirestsInParts | false |
| LandscapePage | false |
| ResetSystemText | true |
| ResetRehearsalMarks | true |
| UseAutoPageBreaks | true |

# Appendix A — Music.Options keys not tied to a UI control (62)
| Key | Raw | Per-part | Guessed meaning | Confidence |
|---|---|---|---|---|
| O.Type | MusicOptions |  | Block type tag "MusicOptions". | exact |
| O.DrawMIDICodes | true |  | Show MIDI messages (~ text) in score; View > Invisibles (inferred). | inferred |
| O.TransposingScore | false | yes | Home > Instruments > Transposing Score state (part-map default). | inferred |
| O.SingleTremoloSeparation | 24 |  | Gap between strokes of single-note tremolos, 1/32 space (24 → 0.75); no UI field found. | inferred |
| O.LineDxFromNoteLhs | 0 |  | Horizontal offset of note-attached lines from note left (1/32 space); legacy, no UI. | inferred |
| O.LineDxFromNoteRhs | 0 |  | Horizontal offset of note-attached lines from note right (1/32 space); legacy, no UI. | inferred |
| O.ShowHiddenBarNumbers | false |  | Show hidden bar numbers (view flag). | inferred |
| O.RangeSelectionGap | 32 |  | Padding around a passage-selection rectangle (32 → 1 space); UI only. | inferred |
| O.FrameDy | 64 |  | Vertical offset of chord diagrams above staff (64 → 2 spaces), or Guitar "Default size" basis. | inferred |
| O.MaxSeparation | 3 |  | Maximum stretch/separation factor (3); purpose not documented. | inferred |
| O.DefaultSections | true | yes | Default system-object staff section (top staff) for system objects. | inferred |
| O.BottomSection | false | yes | System objects also above bottom section (System Object Positions). | inferred |
| O.ShowBarRestsPlus | 7 |  | Bitmask/variant of bar-rest display (7); not documented. | inferred |
| O.MaxSlurGradient | 1.1 |  | Legacy maximum slur gradient (1.1). | inferred |
| O.IsAPart | false |  | Flag: this Options block belongs to a dynamic part (false in score). | inferred |
| O.TimecodeAboveEveryBar | false | yes | Play > Video > Timecode and Duration: Above every bar. | inferred |
| O.DurationAtEndOfScore | false | yes | Timecode and Duration: Duration at end of score. | inferred |
| O.TimeCodeFrameRate | 0 |  | Timecode frame rate (legacy). | inferred |
| O.TimeCodeStartTimeInMilliSecs | 0 |  | Timecode start time in ms. | inferred |
| O.FullNameWidthDelta | 0 |  | Adjustment to left staff margin for full names (Su). | inferred |
| O.ShortNameWidthDelta | 0 |  | Adjustment to left staff margin for short names (Su). | inferred |
| O.EditableOptionsList | (structure) |  | Default Positions per object type (EditableTypeOptions: DefaultDx/Dy, InParts, OptionFlags, above-staff positions); 151 entries — edited in Appearance > House Style > Default Positions. | inferred |
| O.TimeCodeVerticalPosition | 160 | yes | Timecode vertical position above staff (160 → 5 spaces). | inferred |
| O.NoNameWidthDelta | 0 |  | Adjustment to left staff margin with no names (Su). | inferred |
| O.GapForTabStemsOutsideStave | 14 |  | Gap between tab staff and stems drawn outside it (14 → 0.44 space). | inferred |
| O.MixerNumVisibleStrips | 8 |  | Mixer UI: number of visible strips. | inferred |
| O.TimecodeAtStartOfSystem | false | yes | Timecode at start of each system. | inferred |
| O.HitPointVerticalPosition | 160 | yes | Hit point text vertical position (160 → 5 spaces). | inferred |
| O.TimecodeAboveFirstBar | true | yes | Timecode above first bar. | inferred |
| O.TimecodeStave | -1 | yes | Staff on which timecode is drawn (−1 = top/default). | inferred |
| O.NewTimeCodeFrameRate | 0 |  | Timecode frame rate (current enum). | inferred |
| O.ScoreViewType | 0 | yes | Saved view type (page/panorama). | inferred |
| O.ViewLiveTempo | false |  | View Live Tempo markers. | inferred |
| O.ViewOptsToSave.m_ViewBarInfo | false |  | Saved View-tab toggle "ViewBarInfo" (View > Invisibles / Magnetic Layout overlays / note colours). | inferred |
| O.ViewOptsToSave.m_ViewBarInfoPanoramic | true |  | Saved View-tab toggle "ViewBarInfoPanoramic" (View > Invisibles / Magnetic Layout overlays / note colours). | inferred |
| O.ViewOptsToSave.m_ViewHiddenObjects | true |  | Saved View-tab toggle "ViewHiddenObjects" (View > Invisibles / Magnetic Layout overlays / note colours). | inferred |
| O.ViewOptsToSave.m_ViewHandles | false |  | Saved View-tab toggle "ViewHandles" (View > Invisibles / Magnetic Layout overlays / note colours). | inferred |
| O.ViewOptsToSave.m_ViewPageMargins | false |  | Saved View-tab toggle "ViewPageMargins" (View > Invisibles / Magnetic Layout overlays / note colours). | inferred |
| O.ViewOptsToSave.m_ViewAttachmentInScores | true |  | Saved View-tab toggle "ViewAttachmentInScores" (View > Invisibles / Magnetic Layout overlays / note colours). | inferred |
| O.ViewOptsToSave.m_ViewAttachmentInParts | true |  | Saved View-tab toggle "ViewAttachmentInParts" (View > Invisibles / Magnetic Layout overlays / note colours). | inferred |
| O.ViewOptsToSave.m_ShowPlaybackLineWhenNotPlaying | true |  | Saved View-tab toggle "ShowPlaybackLineWhenNotPlaying" (View > Invisibles / Magnetic Layout overlays / note colours). | inferred |
| O.ViewOptsToSave.m_ViewComments | true |  | Saved View-tab toggle "ViewComments" (View > Invisibles / Magnetic Layout overlays / note colours). | inferred |
| O.ViewOptsToSave.m_ViewAutoHighlights | true |  | Saved View-tab toggle "ViewAutoHighlights" (View > Invisibles / Magnetic Layout overlays / note colours). | inferred |
| O.ViewOptsToSave.m_ViewPartPositionsInScores | false |  | Saved View-tab toggle "ViewPartPositionsInScores" (View > Invisibles / Magnetic Layout overlays / note colours). | inferred |
| O.ViewOptsToSave.m_ViewPartPositionsInParts | true |  | Saved View-tab toggle "ViewPartPositionsInParts" (View > Invisibles / Magnetic Layout overlays / note colours). | inferred |
| O.ViewOptsToSave.m_ViewDifferences | true |  | Saved View-tab toggle "ViewDifferences" (View > Invisibles / Magnetic Layout overlays / note colours). | inferred |
| O.ViewOptsToSave.m_ViewMagneticLayoutCollisions | true |  | Saved View-tab toggle "ViewMagneticLayoutCollisions" (View > Invisibles / Magnetic Layout overlays / note colours). | inferred |
| O.ViewOptsToSave.m_ViewMagneticLayoutBuckets | true |  | Saved View-tab toggle "ViewMagneticLayoutBuckets" (View > Invisibles / Magnetic Layout overlays / note colours). | inferred |
| O.ViewOptsToSave.m_ViewMagneticLayoutGhosts | true |  | Saved View-tab toggle "ViewMagneticLayoutGhosts" (View > Invisibles / Magnetic Layout overlays / note colours). | inferred |
| O.ViewOptsToSave.m_NoteColoring | 1 |  | Saved View-tab toggle "NoteColoring" (View > Invisibles / Magnetic Layout overlays / note colours). | inferred |
| O.ViewOptsToSave.m_ViewDynamicRulers | false |  | Saved View-tab toggle "ViewDynamicRulers" (View > Invisibles / Magnetic Layout overlays / note colours). | inferred |
| O.ViewOptsToSave.m_ViewObjectRulers | false |  | Saved View-tab toggle "ViewObjectRulers" (View > Invisibles / Magnetic Layout overlays / note colours). | inferred |
| O.ViewOptsToSave.m_ViewSelectionRulers | false |  | Saved View-tab toggle "ViewSelectionRulers" (View > Invisibles / Magnetic Layout overlays / note colours). | inferred |
| O.ViewOptsToSave.m_HideAllInvisibleViewOptions | false |  | Saved View-tab toggle "HideAllInvisibleViewOptions" (View > Invisibles / Magnetic Layout overlays / note colours). | inferred |
| O.InstrumentBraceDx | 48 | yes | Instrument-name bracket/brace offset (48 → 1.5 spaces). | inferred |
| O.ViewOptsToSave.m_ViewAnnotations | true |  | Saved View-tab toggle "ViewAnnotations" (View > Invisibles / Magnetic Layout overlays / note colours). | inferred |
| O.ViewOptsToSave.m_ViewReplayMarker | false |  | Saved View-tab toggle "ViewReplayMarker" (View > Invisibles / Magnetic Layout overlays / note colours). | inferred |
| O.UseProperSlideOverBarlineCalculation | true |  | Compatibility flag: corrected slide (gliss) geometry over barlines. | inferred |
| O.ViewOptsToSave.m_ViewTrackFilters | true |  | Saved View-tab toggle "ViewTrackFilters" (View > Invisibles / Magnetic Layout overlays / note colours). | inferred |
| O.AutoRespace | true |  | Respace automatically after edits (Preferences-like score flag). | inferred |
| O.TrackFilterMultirestsV2 | true |  | Track filter behaviour with multirests (versioning flag). | inferred |
| O.UseOwnedBarRestForMultirest | true |  | Internal multirest implementation flag. | inferred |

# Appendix B — coverage of all 401 Music.Options keys
| key | status | rawValue | partMapDefault | mappedIn |
|---|---|---|---|---|
| Type | unmapped | MusicOptions | false |  |
| ShowBreaks | mapped | true | true | ["Layout > Breaks (View > Invisibles > Layout Marks, inferred)"] |
| DrawMIDICodes | unmapped | true | false |  |
| CautionaryNaturals | mapped | false | false | ["Engraving Rules > Clefs and Key Signatures"] |
| TransposingScore | unmapped | false | true |  |
| SpaceAfterLyric | mapped | 2 | false | ["Engraving Rules > Text"] |
| SpaceBetweenLyricHyphens | mapped | 256 | false | ["Engraving Rules > Text"] |
| ArticulationAbove | mapped | 30656 | false | ["Engraving Rules > Articulation"] |
| ArticulationInStave | mapped | 126 | false | ["Engraving Rules > Articulation"] |
| ArticulationHeadGap | mapped | 16 | false | ["Engraving Rules > Articulation"] |
| ArticulationStemGap | mapped | 16 | false | ["Engraving Rules > Articulation"] |
| ArticulationSeparation | mapped | 8 | false | ["Engraving Rules > Articulation"] |
| ArticulationCentredOnStem | mapped | false | false | ["Engraving Rules > Articulation"] |
| AccidentalHGap | mapped | 4 | false | ["Engraving Rules > Accidentals and Dots"] |
| AccidentalVGap | mapped | 2 | false | ["Engraving Rules > Accidentals and Dots"] |
| AccidentalFirstHGap | mapped | 9 | false | ["Engraving Rules > Accidentals and Dots"] |
| TopAccidentalAtRight | mapped | false | false | ["Engraving Rules > Accidentals and Dots"] |
| BeamMaxGradient | mapped | 6 | false | ["Beams and Stems (integer twin of Maximum beam gradient)"] |
| AngledBeamThreshold | mapped | 3 | false | ["Engraving Rules > Beams and Stems"] |
| BeamSeparation | mapped | 50 | false | ["Engraving Rules > Beams and Stems"] |
| FlagWidth | mapped | 40 | false | ["Engraving Rules > Beams and Stems"] |
| SingleTremoloSeparation | unmapped | 24 | false |  |
| NoteDotGap | mapped | 16 | false | ["Engraving Rules > Accidentals and Dots"] |
| RestDotGap | mapped | 8 | false | ["Engraving Rules > Accidentals and Dots"] |
| DotDotGap | mapped | 19 | false | ["Engraving Rules > Accidentals and Dots"] |
| NoteTieGap | mapped | 6 | false | ["Engraving Rules > Ties 2"] |
| DotTieGap | mapped | 8 | false | ["Engraving Rules > Ties 2"] |
| TieAboveVertGap | mapped | 8 | false | ["Engraving Rules > Ties 1"] |
| TieAboveFirstGap | mapped | 8 | false | ["Engraving Rules > Ties 1"] |
| TieAboveSecondGap | mapped | 8 | false | ["Engraving Rules > Ties 1"] |
| TieBelowVertGap | mapped | 8 | false | ["Engraving Rules > Ties 1"] |
| TieBelowFirstGap | mapped | 8 | false | ["Engraving Rules > Ties 1"] |
| TieBelowSecondGap | mapped | 8 | false | ["Engraving Rules > Ties 1"] |
| VoiceVersion | mapped | 3 | false | ["Engraving Rules > Notes and Tremolos"] |
| HairpinMiddleSmallH | mapped | 24 | false | ["Engraving Rules > Lines"] |
| HairpinMiddleLargeH | mapped | 24 | false | ["Engraving Rules > Lines"] |
| HairpinLargeH | mapped | 40 | false | ["Engraving Rules > Lines"] |
| HairpinSmallH | mapped | 40 | false | ["Engraving Rules > Lines"] |
| HairpinThresholdW | mapped | 320 | false | ["Engraving Rules > Lines"] |
| LineDxFromNoteLhs | unmapped | 0 | false |  |
| LineDxFromNoteRhs | unmapped | 0 | false |  |
| SlurDxFromNoteCenter | mapped | 5 | false | ["Engraving Rules > Slurs"] |
| SlurDxFromStem | mapped | 12 | false | ["Engraving Rules > Slurs"] |
| SlurDyOutsideHeadOnSpace | mapped | 16 | false | ["Slurs (legacy twin of Vertically n spaces from notehead, not in UI)"] |
| SlurDyOutsideHeadOnLine | mapped | 10 | false | ["Slurs (legacy twin, not in UI)"] |
| SlurDyOutsideTie | mapped | 13 | false | ["Engraving Rules > Slurs"] |
| SlurDyOutsideQuaverStem | mapped | 8 | false | ["Engraving Rules > Slurs"] |
| SlurDyOutsideCrotchetStem | mapped | -8 | false | ["Engraving Rules > Slurs"] |
| SlurShoulder | mapped | 4915 | false | ["Engraving Rules > Slurs"] |
| ClipSlurs | mapped | false | false | ["Engraving Rules > Slurs"] |
| StaveBracketDx | mapped | 24 | true | ["Engraving Rules > Brackets"] |
| StaveSubBracketDx | mapped | 52 | true | ["Engraving Rules > Brackets"] |
| BraceDx | mapped | 5 | true | ["Engraving Rules > Brackets"] |
| BraceMinWidth | mapped | 32 | true | ["Engraving Rules > Brackets"] |
| BraceMaxWidth | mapped | 51 | true | ["Engraving Rules > Brackets"] |
| SubAsBrace | mapped | false | true | ["Engraving Rules > Brackets"] |
| DoubleBarlineDx | mapped | 12 | false | ["Engraving Rules > Barlines"] |
| FinalBarlineDx | mapped | 12 | false | ["Engraving Rules > Barlines"] |
| PreInitClefW | mapped | 24 | false | ["Engraving Rules > Clefs and Key Signatures"] |
| InitClefW | mapped | 112 | false | ["Engraving Rules > Clefs and Key Signatures"] |
| PreInitKeyW | mapped | 0 | false | ["Engraving Rules > Clefs and Key Signatures"] |
| KeySigFlatW | mapped | 36 | false | ["Engraving Rules > Clefs and Key Signatures"] |
| KeySigNaturalW | mapped | 36 | false | ["Engraving Rules > Clefs and Key Signatures"] |
| KeySigSharpW | mapped | 40 | false | ["Engraving Rules > Clefs and Key Signatures"] |
| PostInitsW | mapped | 0 | false | ["Engraving Rules > Clefs and Key Signatures"] |
| SmallStaveScale | mapped | 75 | true | ["Engraving Rules > Staves"] |
| CueNoteScale | mapped | 75 | true | ["Engraving Rules > Notes and Tremolos"] |
| GraceNoteScale | mapped | 60 | true | ["Engraving Rules > Notes and Tremolos"] |
| BarNumberFreq | mapped | 3 | true | ["Engraving Rules > Bar Numbers"] |
| BarNumbersAtSectionStart | mapped | false | true | ["Engraving Rules > Bar Numbers"] |
| ShowHiddenBarNumbers | unmapped | false | false |  |
| RehearsalMarksStyle | mapped | 0 | false | ["Engraving Rules > Rehearsal Marks"] |
| TimeSignatureTextStyle | mapped | text.system.timesig.normal | true | ["Engraving Rules > Time Signatures"] |
| GapBeforeTimeSig | mapped | 8 | false | ["Engraving Rules > Time Signatures"] |
| RangeSelectionGap | unmapped | 32 | false |  |
| FrameDy | unmapped | 64 | false |  |
| FrameCellWidth | mapped | 21 | false | ["Engraving Rules > Guitar"] |
| FrameCellHeight | mapped | 21 | false | ["Engraving Rules > Guitar"] |
| FretnumStr | mapped | fr | false | ["Engraving Rules > Guitar"] |
| NumFrets | mapped | 5 | false | ["Engraving Rules > Guitar"] |
| MaxSeparation | unmapped | 3 | false |  |
| OpenSymbolRadius | mapped | 9 | false | ["Engraving Rules > Guitar"] |
| CrossLineLength | mapped | 9 | false | ["Engraving Rules > Guitar"] |
| ExtendedLength | mapped | 16 | false | ["Engraving Rules > Guitar"] |
| ShowTopLine | mapped | true | false | ["Engraving Rules > Guitar"] |
| LeftOfFrame | mapped | false | false | ["Engraving Rules > Guitar"] |
| ExtendStrings | mapped | false | false | ["Engraving Rules > Guitar"] |
| NameYOffset | mapped | 42 | false | ["Engraving Rules > Guitar"] |
| MultiRestStyle | mapped | 0 | true | ["Engraving Rules > Bar Rests"] |
| MultiRestGap | mapped | 32 | false | ["Engraving Rules > Bar Rests"] |
| PauseDyAboveStave | mapped | 16 | false | ["Engraving Rules > Articulation"] |
| DefaultSections | unmapped | true | true |  |
| BottomSection | unmapped | false | true |  |
| ExtractOptions | mapped | (structure) | false | ["Multiple Part Appearance / legacy Extract Parts options (whole block)"] |
| MinStavesForBreak | mapped | 8 | false | ["Engraving Rules > Instruments"] |
| LeftBreak | mapped | true | false | ["Engraving Rules > Instruments"] |
| RightBreak | mapped | false | false | ["Engraving Rules > Instruments"] |
| LeftBreakDx | mapped | 0 | false | ["Engraving Rules > Instruments"] |
| RightBreakDx | mapped | 0 | false | ["Engraving Rules > Instruments"] |
| InstrumentNameDx | mapped | 70 | true | ["Engraving Rules > Instruments"] |
| SpaceBetweenLyrics | mapped | 24 | false | ["Note Spacing Rule"] |
| ShowBarRestsPlus | unmapped | 7 | false |  |
| CentreBarNumbers | mapped | false | true | ["Engraving Rules > Bar Numbers"] |
| UseTextHyphenInLyrics | mapped | true | false | ["Engraving Rules > Text"] |
| DrawHBarWithSymbol | mapped | false | false | ["Engraving Rules > Bar Rests"] |
| SlurDyOutsideArticulation | mapped | 11 | false | ["Engraving Rules > Slurs"] |
| ArticulationDyOutsideSlur | mapped | 29 | false | ["Engraving Rules > Slurs"] |
| SlurDyMinFromStaveLine | mapped | 7 | false | ["Engraving Rules > Slurs"] |
| RotateTupletNumbers | mapped | false | false | ["Engraving Rules > Tuplets"] |
| SlurDyOutsideHead | mapped | 29 | false | ["Engraving Rules > Slurs"] |
| MaxSlurGradient | unmapped | 1.1 | false |  |
| NewStemLengths | mapped | true | false | ["Engraving Rules > Beams and Stems"] |
| OneBarMultirests | mapped | false | true | ["Engraving Rules > Bar Rests"] |
| OneLyricHyphen | mapped | false | false | ["Engraving Rules > Text"] |
| LyricHyphensAtStart | mapped | false | false | ["Engraving Rules > Text"] |
| ClipTies | mapped | false | false | ["Engraving Rules > Ties 1"] |
| TupletPosWithBracket | mapped | 3 | false | ["Engraving Rules > Tuplets"] |
| TupletPosWithoutBracket | mapped | 3 | false | ["Engraving Rules > Tuplets"] |
| TupletDistanceFromHead | mapped | 16 | false | ["Engraving Rules > Tuplets"] |
| TupletDistanceFromStem | mapped | 8 | false | ["Engraving Rules > Tuplets"] |
| TupletHorizontalDistanceFromNote | mapped | 16 | false | ["Tuplets (legacy single value before first/last split, not in UI)"] |
| IgnoreHangingPunctuation | mapped | true | false | ["Engraving Rules > Text"] |
| IsAPart | unmapped | false | false |  |
| TimecodeAboveEveryBar | unmapped | false | true |  |
| DurationAtEndOfScore | unmapped | false | true |  |
| TimeCodeDisplay | mapped | 2 | false | ["Multiple Part Appearance (per-score/part copy; DefaultPartAppearance holds the new-part default)"] |
| TimeCodeFrameRate | unmapped | 0 | false |  |
| TimeCodeStartTimeInMilliSecs | unmapped | 0 | false |  |
| FullNameWidthDelta | unmapped | 0 | false |  |
| ShortNameWidthDelta | unmapped | 0 | false |  |
| UseFullInTabBends | mapped | true | false | ["Engraving Rules > Guitar"] |
| DoubleTremoloStyle | mapped | 1 | false | ["Engraving Rules > Notes and Tremolos","Engraving Rules > Notes and Tremolos","Engraving Rules > Notes and Tremolos"] |
| ArticulationXPos | mapped | 2 | false | ["Engraving Rules > Articulation","Engraving Rules > Articulation","Engraving Rules > Articulation"] |
| DefaultBarlineType | mapped | 7 | false | ["Engraving Rules > Barlines"] |
| WingedRepeats | mapped | false | true | ["Engraving Rules > Barlines"] |
| TupletAvoidStaff | mapped | true | false | ["Engraving Rules > Tuplets"] |
| EditableOptionsList | unmapped | (structure) | false |  |
| TimeCodeVerticalPosition | unmapped | 160 | true |  |
| TiesHeadsideOffsetOnSingleNotes | mapped | true | false | ["Engraving Rules > Ties 1"] |
| TiesHeadsideOffsetOnChords | mapped | false | false | ["Engraving Rules > Ties 1"] |
| TiesStemsideOffsetOnSingleNotes | mapped | true | false | ["Engraving Rules > Ties 2"] |
| TiesStemsideOffsetOnChords | mapped | false | false | ["Engraving Rules > Ties 2"] |
| TiesStemsideOffsetValue | mapped | 16 | false | ["Engraving Rules > Ties 2"] |
| TiesInChordsAlignLeft | mapped | true | false | ["Engraving Rules > Ties 2"] |
| TiesInChordsAlignRight | mapped | true | false | ["Engraving Rules > Ties 2"] |
| TiesBetweenNotesAfterDots | mapped | true | false | ["Engraving Rules > Ties 2"] |
| TieVersion | mapped | 2 | false | ["Engraving Rules > Ties 1"] |
| TieOnLineDy | mapped | 8 | false | ["Engraving Rules > Ties 2"] |
| TieOnSpaceDy | mapped | 0 | false | ["Engraving Rules > Ties 2"] |
| UseArrowsInTabBends | mapped | true | false | ["Engraving Rules > Guitar"] |
| TopVoiceAccidentalsAtRight | mapped | true | false | ["Engraving Rules > Accidentals and Dots"] |
| MinStemLength | mapped | 88 | false | ["Engraving Rules > Beams and Stems"] |
| BrokenSystemLineBeforeKeySig | mapped | false | false | ["Engraving Rules > Lines"] |
| BrokenSystemLineRhsSpacing | mapped | 16 | false | ["Engraving Rules > Lines"] |
| CentreSyllablesWithLyricLines | mapped | false | false | ["Engraving Rules > Text"] |
| DrawGraceNotesWithTabLetters | mapped | false | false | ["Engraving Rules > Guitar"] |
| NoNameWidthDelta | unmapped | 0 | false |  |
| GapForTabStemsOutsideStave | unmapped | 14 | false |  |
| MixerNumVisibleStrips | unmapped | 8 | false |  |
| FocusOnStaves | mapped | false | true | ["Layout > Hiding Staves > Focus on Staves (state)"] |
| ShowBreaksFocusMode | mapped | true | true | ["Layout > Hiding Staves > Focus on Staves (show breaks, inferred)"] |
| LegerLineProtrusion | mapped | 28 | false | ["Engraving Rules > Notes and Tremolos"] |
| InitialBarlineOnSingleStaves | mapped | false | true | ["Engraving Rules > Barlines"] |
| AllowBeamsAfterRests | mapped | true | false | ["Engraving Rules > Beams and Stems"] |
| StaccatosHalfCentred | mapped | false | false | ["Engraving Rules > Articulation"] |
| FingeringsPosition | mapped | 1 | false | ["Engraving Rules > Guitar"] |
| FingeringsDistance | mapped | 16 | false | ["Engraving Rules > Guitar"] |
| TimecodeAtStartOfSystem | unmapped | false | true |  |
| HitPointVerticalPosition | unmapped | 160 | true |  |
| TimecodeAboveFirstBar | unmapped | true | true |  |
| UseScorePageBreaksInPart | mapped | false | true | ["Multiple Part Appearance (per-score/part copy; DefaultPartAppearance holds the new-part default)"] |
| PageBreaksBecomeSystemBreaksInPart | mapped | false | true | ["Multiple Part Appearance (per-score/part copy; DefaultPartAppearance holds the new-part default)"] |
| UseScoreSystemBreaksInPart | mapped | false | true | ["Multiple Part Appearance (per-score/part copy; DefaultPartAppearance holds the new-part default)"] |
| UseOtherScoreBreaksInPart | mapped | false | true | ["Multiple Part Appearance (per-score/part copy; DefaultPartAppearance holds the new-part default)"] |
| KeepGapsBeforeCodasInPart | mapped | false | true | ["Multiple Part Appearance (per-score/part copy; DefaultPartAppearance holds the new-part default)"] |
| OmitNoLinesStaveTypeChangesInPart | mapped | false | true | ["Multiple Part Appearance (per-score/part copy; DefaultPartAppearance holds the new-part default)"] |
| OmitClefsInPart | mapped | false | true | ["Multiple Part Appearance (per-score/part copy; DefaultPartAppearance holds the new-part default)"] |
| PartClefOmitRule | mapped | 1 | true | ["Multiple Part Appearance (per-score/part copy; DefaultPartAppearance holds the new-part default)"] |
| ShowPartNameOnFirstPage | mapped | true | true | ["Multiple Part Appearance (per-score/part copy; DefaultPartAppearance holds the new-part default)"] |
| ShowPartNameOnSubsequentPages | mapped | true | true | ["Multiple Part Appearance (per-score/part copy; DefaultPartAppearance holds the new-part default)"] |
| TacetMultiRestText | mapped | TACET | true | ["Auto Breaks > Multirests (tacet text)"] |
| TiesSpacePerLine | mapped | true | false | ["Engraving Rules > Ties 2"] |
| TiesMaxShiftHead | mapped | 1 | false | ["Engraving Rules > Ties 2"] |
| TiesMaxShiftStem | mapped | 2 | false | ["Engraving Rules > Ties 2"] |
| TiesArrangeByChord | mapped | true | false | ["Engraving Rules > Ties 2"] |
| TieShoulder | mapped | 4915 | false | ["Engraving Rules > Ties 1"] |
| ScaleTieShoulderByLength | mapped | true | false | ["Engraving Rules > Ties 1"] |
| TieShoulderScaleFrom | mapped | 256 | false | ["Engraving Rules > Ties 1"] |
| TieShoulderScaleTo | mapped | 512 | false | ["Engraving Rules > Ties 1"] |
| TieMaxShoulder | mapped | 7372 | false | ["Engraving Rules > Ties 1"] |
| AdjustTranspositionIfKeySigWraps | mapped | true | false | ["Engraving Rules > Clefs and Key Signatures"] |
| TimecodeStave | unmapped | -1 | true |  |
| RespellRemoteKeysInTransposingScore | mapped | true | true | ["Engraving Rules > Clefs and Key Signatures"] |
| NewBeamPositionRule | mapped | true | false | ["Engraving Rules > Beams and Stems"] |
| BeamSlant2nd | mapped | 8 | false | ["Engraving Rules > Beams and Stems"] |
| BeamSlant3rd | mapped | 16 | false | ["Engraving Rules > Beams and Stems"] |
| BeamSlant4th | mapped | 32 | false | ["Engraving Rules > Beams and Stems"] |
| BeamSlant5th | mapped | 32 | false | ["Engraving Rules > Beams and Stems"] |
| BeamSlant6th | mapped | 32 | false | ["Engraving Rules > Beams and Stems"] |
| BeamSlant7th | mapped | 32 | false | ["Engraving Rules > Beams and Stems"] |
| BeamSlant8ve | mapped | 32 | false | ["Engraving Rules > Beams and Stems"] |
| MinTieSpacing | mapped | 22 | false | ["Note Spacing Rule"] |
| MinTieSpacingChords | mapped | 51 | false | ["Note Spacing Rule"] |
| AlignmentOfBarNumbersAtStartOfSystem | mapped | 0 | true | ["Engraving Rules > Bar Numbers"] |
| BarNumberTextStyleId | mapped | text.system.barnumber | true | ["Engraving Rules > Bar Numbers"] |
| BeamedQuaverStemLength | mapped | 104 | false | ["Engraving Rules > Beams and Stems"] |
| BeamedSemiquaverStemLength | mapped | 104 | false | ["Engraving Rules > Beams and Stems"] |
| BeamMaxGradientUpTo8ve | mapped | 4 | false | ["Beams and Stems (integer twin)"] |
| ShowHitPoints | mapped | true | true | ["Multiple Part Appearance (per-score/part copy; DefaultPartAppearance holds the new-part default)"] |
| AvoidWedges | mapped | true | false | ["Engraving Rules > Beams and Stems"] |
| BeamMaxGradientFloat | mapped | 6 | false | ["Engraving Rules > Beams and Stems"] |
| BeamMaxGradientUpTo8veFloat | mapped | 3.5 | false | ["Engraving Rules > Beams and Stems"] |
| TiesStemsideOffsetDy | mapped | 21 | false | ["Engraving Rules > Ties 2"] |
| MultiRestBarNumberStyle | mapped | 0 | true | ["Engraving Rules > Bar Numbers"] |
| NewTimeCodeFrameRate | unmapped | 0 | false |  |
| CentredMultiRestBarNumbers | mapped | false | true | ["Engraving Rules > Bar Numbers"] |
| NewConflictingVoicesRule | mapped | true | false | ["Engraving Rules > Notes and Tremolos"] |
| BarNumberRepeatCountFormat | mapped | 0 | false | ["Engraving Rules > Bar Numbers"] |
| BarNumberNumericFrequency | mapped | 5 | true | ["Engraving Rules > Bar Numbers"] |
| OmitBarNumbersAtRehearsalMarks | mapped | false | true | ["Engraving Rules > Bar Numbers"] |
| BottomSectionForBarNumbers | mapped | false | true | ["Engraving Rules > Bar Numbers"] |
| BarNumberStavePolicy | mapped | 1 | true | ["Engraving Rules > Bar Numbers"] |
| TopStaveForBarNumbers | mapped | true | true | ["Engraving Rules > Bar Numbers"] |
| ScoreViewType | unmapped | 0 | true |  |
| PageAndStaveMargins | mapped | (structure) | false | ["Document Setup (whole block)"] |
| UseScoreTitlePagesInPart | mapped | false | true | ["Multiple Part Appearance (per-score/part copy; DefaultPartAppearance holds the new-part default)"] |
| ScoreSpecialPageBreaksInPart | mapped | 1 | true | ["Multiple Part Appearance (per-score/part copy; DefaultPartAppearance holds the new-part default)"] |
| DefaultRehearsalMarkPrefix | mapped |  | false | ["Engraving Rules > Rehearsal Marks"] |
| DefaultRehearsalMarkSuffix | mapped |  | false | ["Engraving Rules > Rehearsal Marks"] |
| V5CrossStaffBeaming | mapped | true | false | ["Engraving Rules > Beams and Stems"] |
| OnlyDisplayInitialName | mapped | false | true | ["Engraving Rules > Instruments"] |
| TextVerticalPositionRelativeToStave | mapped | true | false | ["Engraving Rules > Text"] |
| CentredMultiRestBarNumbersDistanceBelowStaff | mapped | 32 | true | ["Engraving Rules > Bar Numbers"] |
| TextForInstrumentChangeWarnings | mapped | To | false | ["Instruments (Instrument Warning prefix text)"] |
| NumberSuccessiveSingleRepeatBars | mapped | true | true | ["Engraving Rules > Bar Rests"] |
| RepeatBarNumberFrequency | mapped | 4 | true | ["Engraving Rules > Bar Rests"] |
| ShowRepeatBarNumbersInParentheses | mapped | false | true | ["Engraving Rules > Bar Rests"] |
| ShouldResetNumberingRepeatBarsAtRehearsalMarks | mapped | false | true | ["Engraving Rules > Bar Rests"] |
| ShouldResetNumberingRepeatBarsAtSpecialBarLines | mapped | false | true | ["Engraving Rules > Bar Rests"] |
| AllowRestBeamAtGroupStartEnd | mapped | false | false | ["Beams and Stems (Options twin of Beam from and to rests)"] |
| AllowRestBeamOverGroupMiddle | mapped | false | false | ["Beams and Stems (Options twin of Beam over rests)"] |
| UseNormalStemLengthsForBeamedRests | mapped | true | false | ["Engraving Rules > Beams and Stems"] |
| AllowSecondaryBeamBreakOverGroupMiddle | mapped | false | false | ["Engraving Rules > Beams and Stems"] |
| ShowBreveBarRests | mapped | true | true | ["Engraving Rules > Bar Rests"] |
| AllowStemletsOnBeamedRests | mapped | false | false | ["Engraving Rules > Beams and Stems"] |
| UseHorizontalBeamsForStemlets | mapped | true | false | ["Engraving Rules > Beams and Stems"] |
| MinimumStemletValue | mapped | 16 | false | ["Engraving Rules > Beams and Stems"] |
| ExtendStemletsIntoStaff | mapped | true | false | ["Engraving Rules > Beams and Stems"] |
| DistanceBetweenRightOfRhythmDotAndFall | mapped | 5 | false | ["Engraving Rules > Jazz Articulations"] |
| DistanceBetweenRightOfNoteOnLineAndFall | mapped | 6 | false | ["Engraving Rules > Jazz Articulations"] |
| DistanceBetweenRightOfNoteOnSpaceAndFall | mapped | 6 | false | ["Engraving Rules > Jazz Articulations"] |
| DistanceBetweenLeftOfNoteOnLineAndScoop | mapped | 6 | false | ["Engraving Rules > Jazz Articulations"] |
| DistanceBetweenLeftOfNoteOnSpaceAndScoop | mapped | 6 | false | ["Engraving Rules > Jazz Articulations"] |
| DistanceBetweenCentreOfNoteOnLineAndFall | mapped | 8 | false | ["Engraving Rules > Jazz Articulations"] |
| DistanceBetweenCentreOfNoteOnSpaceAndFall | mapped | 0 | false | ["Engraving Rules > Jazz Articulations"] |
| DistanceBetweenBottomOfNoteOnLineAndScoop | mapped | 0 | false | ["Engraving Rules > Jazz Articulations"] |
| DistanceBetweenBottomOfNoteOnSpaceAndScoop | mapped | -6 | false | ["Engraving Rules > Jazz Articulations"] |
| DyForTopOfNoteAttachedArpeggio | mapped | 16 | false | ["Engraving Rules > Lines"] |
| DyForBottomOfNoteAttachedArpeggio | mapped | -16 | false | ["Engraving Rules > Lines"] |
| DxForNoteAttachedArpeggio | mapped | 16 | false | ["Engraving Rules > Lines"] |
| ExtraYForArrowOnNoteAttachedArpeggio | mapped | 0 | false | ["Engraving Rules > Lines"] |
| DistanceBetweenCentreOfNoteOnLineAndDoit | mapped | -6 | false | ["Engraving Rules > Jazz Articulations"] |
| DistanceBetweenCentreOfNoteOnSpaceAndDoit | mapped | 0 | false | ["Engraving Rules > Jazz Articulations"] |
| ShouldDrawAutoCautionaryAccidentals | mapped | true | true | ["Engraving Rules > Accidentals and Dots"] |
| ShouldBracketAutoCautionaryAccidentals | mapped | false | true | ["Engraving Rules > Accidentals and Dots"] |
| ShouldApplyAutoCautionaryAccidentalsToAllOctaves | mapped | true | true | ["Engraving Rules > Accidentals and Dots"] |
| RestateTiedAccidentalsAtStartOfSystem | mapped | true | false | ["Engraving Rules > Accidentals and Dots"] |
| BracketRestatedTiedAccidentals | mapped | true | false | ["Engraving Rules > Accidentals and Dots"] |
| OnlyApplyAutoCautionariesToFirstNoteOfNextBar | mapped | false | true | ["Engraving Rules > Accidentals and Dots"] |
| ResetAccidentalsOnClefChange | mapped | false | false | ["Engraving Rules > Clefs and Key Signatures"] |
| RestateAccidentalsWhenSeenInNewVoice | mapped | true | true | ["Engraving Rules > Accidentals and Dots"] |
| BracketRestatedAccidentalsInNewVoice | mapped | false | true | ["Engraving Rules > Accidentals and Dots"] |
| ArticulationInsideSlur | mapped | 30 | false | ["Engraving Rules > Articulation"] |
| AllowFlippingOfAboveArticulations | mapped | false | false | ["Engraving Rules > Articulation"] |
| NewV6ArticulationPositionRule | mapped | true | false | ["Engraving Rules > Articulation"] |
| ArticulationStaveGap | mapped | 16 | false | ["Engraving Rules > Articulation"] |
| ShowStringPitchesAtLeftHandSide | mapped | true | false | ["Engraving Rules > Guitar"] |
| NumberEveryThirdFret | mapped | true | false | ["Engraving Rules > Guitar"] |
| DistanceBetweenFrameAndStringPitches | mapped | 6 | false | ["Engraving Rules > Guitar"] |
| DistanceBetweenFrameAndFretNumbers | mapped | 8 | false | ["Engraving Rules > Guitar"] |
| ChordSymbolOptions | mapped | (structure) | false | ["Chord Symbols (whole block)"] |
| AllowExtraSpaceForAccentOrMarcatoInStave | mapped | true | false | ["Engraving Rules > Articulation"] |
| ArticulationInsideTuplet | mapped | 511 | false | ["Engraving Rules > Articulation"] |
| ArticulationDyOutsideTuplet | mapped | 29 | false | ["Engraving Rules > Tuplets"] |
| UseDodger | mapped | true | true | ["Magnetic Layout (Layout > Magnetic Layout > Magnetic Layout on/off, inferred)"] |
| TieMiddleThickness | mapped | 5 | false | ["Engraving Rules > Ties 1"] |
| SlurMiddleThickness | mapped | 5 | false | ["Engraving Rules > Slurs"] |
| ViewLiveTempo | unmapped | false | false |  |
| DefaultSlurHeightScale | mapped | 256 | false | ["Engraving Rules > Slurs"] |
| FixedMaximumSlurHeight | mapped | 96 | false | ["Engraving Rules > Slurs"] |
| UseFixedMaximumSlurHeight | mapped | true | false | ["Engraving Rules > Slurs"] |
| MaxSlurShoulder | mapped | 7372 | false | ["Engraving Rules > Slurs"] |
| DetermineSlurDirectionSolelyByLHSNote | mapped | false | false | ["Engraving Rules > Slurs"] |
| DistanceBetweenLeftOfNoteOnLineAndPlop | mapped | 6 | false | ["Engraving Rules > Jazz Articulations"] |
| DistanceBetweenLeftOfNoteOnSpaceAndPlop | mapped | 6 | false | ["Engraving Rules > Jazz Articulations"] |
| DistanceBetweenTopOfNoteOnLineAndPlop | mapped | 0 | false | ["Engraving Rules > Jazz Articulations"] |
| DistanceBetweenTopOfNoteOnSpaceAndPlop | mapped | 3 | false | ["Engraving Rules > Jazz Articulations"] |
| ApplyAngledBeamThresholdToRests | mapped | true | false | ["Engraving Rules > Beams and Stems"] |
| ResetAutoCautionariesOnKeySignatureChange | mapped | true | false | ["Engraving Rules > Clefs and Key Signatures"] |
| TupletsAlwaysAboveOnVocalStaves | mapped | true | false | ["Engraving Rules > Tuplets"] |
| TupletHorizontalDistanceFromFirstNoteHead | mapped | 0 | false | ["Engraving Rules > Tuplets"] |
| TupletHorizontalDistanceFromFirstNoteStem | mapped | 16 | false | ["Engraving Rules > Tuplets"] |
| TupletHorizontalDistanceFromLastNoteHead | mapped | 0 | false | ["Engraving Rules > Tuplets"] |
| TupletHorizontalDistanceFromLastNoteStem | mapped | 16 | false | ["Engraving Rules > Tuplets"] |
| TupletHorizontalDistanceFromNoteAfter | mapped | -12 | false | ["Engraving Rules > Tuplets"] |
| TupletDirectionDeterminedByImpliedBeam | mapped | true | false | ["Engraving Rules > Tuplets"] |
| TupletAutoBracketAllowsNotesToBeJoinedBySecondaryBeam | mapped | true | false | ["Engraving Rules > Tuplets"] |
| AllowCentredStaccatosWithOtherArticsAtSameEnd | mapped | true | false | ["Engraving Rules > Articulation"] |
| AllowCentredStaccatosWithOtherArticsAtOppositeEnd | mapped | true | false | ["Engraving Rules > Articulation"] |
| NumberSuccessiveTwoBarRepeats | mapped | false | true | ["Engraving Rules > Bar Rests"] |
| NumberSuccessiveFourBarRepeats | mapped | false | true | ["Engraving Rules > Bar Rests"] |
| NumberMultipleRepeats | mapped | false | true | ["Engraving Rules > Bar Rests"] |
| MultipleRepeatNumberingFormat | mapped | 0 | true | ["Engraving Rules > Bar Rests"] |
| ArticulationInsideSlurMiddle | mapped | 511 | false | ["Engraving Rules > Articulation"] |
| AllowArticulationsToSplitBelowMiddleOfTuplet | mapped | true | false | ["Engraving Rules > Articulation"] |
| LegerLineProtrusionOnRest | mapped | 28 | false | ["Engraving Rules > Notes and Tremolos"] |
| AvoidCollisionsBetweenSlursAndOtherObjects | mapped | true | false | ["Engraving Rules > Slurs"] |
| MinimumGapAroundSlurs | mapped | 5 | false | ["Engraving Rules > Slurs"] |
| MagneticLayoutSlurHeight | mapped | 192 | false | ["Engraving Rules > Slurs"] |
| UsePreciseMagneticLayoutBoundingBoxes | mapped | true | false | ["Engraving Rules > Beams and Stems"] |
| MagneticLayoutSlurLoopiness | mapped | 0.637 | false | ["Engraving Rules > Slurs"] |
| MagneticLayoutSlurHorizontalEndThreshold | mapped | 320 | false | ["Engraving Rules > Slurs"] |
| AdjustTextAlignmentOnSmallStaves | mapped | true | false | ["Engraving Rules > Text"] |
| OmitHyphensWhenSpaceInsufficient | mapped | true | false | ["Engraving Rules > Text"] |
| ViewOptsToSave.m_ViewBarInfo | unmapped | false | false |  |
| ViewOptsToSave.m_ViewBarInfoPanoramic | unmapped | true | false |  |
| ViewOptsToSave.m_ViewHiddenObjects | unmapped | true | false |  |
| ViewOptsToSave.m_ViewHandles | unmapped | false | false |  |
| ViewOptsToSave.m_ViewPageMargins | unmapped | false | false |  |
| ViewOptsToSave.m_ViewAttachmentInScores | unmapped | true | false |  |
| ViewOptsToSave.m_ViewAttachmentInParts | unmapped | true | false |  |
| ViewOptsToSave.m_ShowPlaybackLineWhenNotPlaying | unmapped | true | false |  |
| ViewOptsToSave.m_ViewComments | unmapped | true | false |  |
| ViewOptsToSave.m_ViewAutoHighlights | unmapped | true | false |  |
| ViewOptsToSave.m_ViewPartPositionsInScores | unmapped | false | false |  |
| ViewOptsToSave.m_ViewPartPositionsInParts | unmapped | true | false |  |
| ViewOptsToSave.m_ViewDifferences | unmapped | true | false |  |
| ViewOptsToSave.m_ViewMagneticLayoutCollisions | unmapped | true | false |  |
| ViewOptsToSave.m_ViewMagneticLayoutBuckets | unmapped | true | false |  |
| ViewOptsToSave.m_ViewMagneticLayoutGhosts | unmapped | true | false |  |
| ViewOptsToSave.m_NoteColoring | unmapped | 1 | false |  |
| ViewOptsToSave.m_ViewDynamicRulers | unmapped | false | false |  |
| ViewOptsToSave.m_ViewObjectRulers | unmapped | false | false |  |
| ViewOptsToSave.m_ViewSelectionRulers | unmapped | false | false |  |
| ViewOptsToSave.m_HideAllInvisibleViewOptions | unmapped | false | false |  |
| ExtendOldStyleMultirests | mapped | true | false | ["Engraving Rules > Bar Rests"] |
| FullNameFormat | mapped |  | false | ["Engraving Rules > Instruments"] |
| ShortNameFormat | mapped |  | false | ["Engraving Rules > Instruments"] |
| InstrumentChangeFormat | mapped |  | false | ["Engraving Rules > Instruments"] |
| ChangeWarningFormat | mapped |  | false | ["Engraving Rules > Instruments"] |
| UnisonPrefix | mapped | a | false | ["Engraving Rules > Instruments"] |
| PlayerJoin | mapped | . | false | ["Engraving Rules > Instruments"] |
| PlayerLastJoin | mapped | . | false | ["Engraving Rules > Instruments"] |
| InstrumentBraceDx | unmapped | 48 | true |  |
| StackPlayerNumbers | mapped | false | false | ["Engraving Rules > Instruments"] |
| VCentreInstrumentName | mapped | true | false | ["Engraving Rules > Instruments"] |
| ShowEmptyStavesInFocusOnStaves | mapped | true | false | ["Engraving Rules > Staves"] |
| PreferNotesToBarRestsWhenPairingVoices | mapped | false | false | ["Engraving Rules > Notes and Tremolos"] |
| ViewOptsToSave.m_ViewAnnotations | unmapped | true | false |  |
| RestsAvoidOthers | mapped | true | false | ["Engraving Rules > Rests"] |
| RestsFollowNotes | mapped | true | false | ["Engraving Rules > Rests"] |
| DefaultRestPhraseGrouping | mapped | 1 | false | ["Engraving Rules > Rests"] |
| RestsContinue | mapped | false | false | ["Engraving Rules > Rests"] |
| MediumStaveScale | mapped | 86 | true | ["Engraving Rules > Staves"] |
| XSmallStaveScale | mapped | 64 | true | ["Engraving Rules > Staves"] |
| ViewOptsToSave.m_ViewReplayMarker | unmapped | false | false |  |
| JoinBarlinesAtEndOfSystems | mapped | false | false | ["Engraving Rules > Barlines"] |
| AutoOptimize | mapped | true | false | ["Layout > Staff Spacing > Auto-Optimize (Reference p.712)"] |
| TieDashLength | mapped | 19 | false | ["Engraving Rules > Ties 1"] |
| TieDashGapLength | mapped | 12 | false | ["Engraving Rules > Ties 1"] |
| TieDotRadius | mapped | 4 | false | ["Engraving Rules > Ties 1"] |
| TieDotGapLength | mapped | 13 | false | ["Engraving Rules > Ties 1"] |
| LvTieLength | mapped | 57 | false | ["Engraving Rules > Ties 1"] |
| RespaceAfterUpdatingCautionaryAccidentals | mapped | true | false | ["Engraving Rules > Accidentals and Dots"] |
| PanoramaViewDisablesFocusOnStaves | mapped | false | false | ["Engraving Rules > Staves"] |
| DoubleThickForCoincidentRepeats | mapped | false | true | ["Engraving Rules > Barlines"] |
| RepeatDotsInAllSpaces | mapped | false | true | ["Engraving Rules > Barlines"] |
| DottedBarlineGap | mapped | 12 | false | ["Engraving Rules > Barlines"] |
| DashedBarlineGap | mapped | 16 | false | ["Engraving Rules > Barlines"] |
| DashedBarlineLength | mapped | 24 | false | ["Engraving Rules > Barlines"] |
| AllowHiddenNotesToUpdateAccidentals | mapped | false | false | ["Engraving Rules > Accidentals and Dots"] |
| BarRestOrMultiRestWhenAllNotesHiddenInBar | mapped | true | false | ["Engraving Rules > Bar Rests"] |
| UseProperSlideOverBarlineCalculation | unmapped | true | false |  |
| ShowBarRests | mapped | true | true | ["Engraving Rules > Bar Rests"] |
| ViewOptsToSave.m_ViewTrackFilters | unmapped | true | false |  |
| AutoRespace | unmapped | true | false |  |
| CourtesyTimeSigsEnabled | mapped | false | false | ["Engraving Rules > Time Signatures"] |
| CourtesyTimeSigFrequency | mapped | 0 | false | ["Engraving Rules > Time Signatures"] |
| CourtesyTimeSigsFullScore | mapped | false | false | ["Engraving Rules > Time Signatures"] |
| CourtesyTimeSigsScoreSubsets | mapped | false | false | ["Engraving Rules > Time Signatures"] |
| CourtesyTimeSigsParts | mapped | false | false | ["Engraving Rules > Time Signatures"] |
| TrackFilterMultirestsV2 | unmapped | true | false |  |
| AvoidCrossStaffBeamCorners | mapped | true | false | ["Engraving Rules > Beams and Stems"] |
| HideBarRestsCrossStaff | mapped | true | false | ["Engraving Rules > Bar Rests"] |
| LongDurationDoubleTremolo | mapped | true | false | ["Engraving Rules > Notes and Tremolos"] |
| UseOwnedBarRestForMultirest | unmapped | true | false |  |
| CrossStaffAccidentalsRules | mapped | true | false | ["Engraving Rules > Accidentals and Dots"] |
| DefaultTieHeightScale | mapped | 256 | false | ["Engraving Rules > Ties 1"] |
| FixedMaximumTieHeight | mapped | 96 | false | ["Engraving Rules > Ties 1"] |
| UseFixedMaximumTieHeight | mapped | false | false | ["Engraving Rules > Ties 1"] |
| CrossStaffTiesRules | mapped | true | false | ["Engraving Rules > Ties 2"] |

# Takeaways for Piano Trainer / Verovio
All Sibelius values below are the exact factory values from the tables above. The Verovio option names are my mapping (**inferred**). Verovio's distance unit is MEI units, where 1 staff space = 2 MEI units, and `unit` sets the space size.

| # | Sibelius factory value | Suggested Piano Trainer / Verovio setting |
|---|---|---|
| 1 | Staff size 7 mm (1 space = 1.75 mm). A4 page, all margins 12.7 mm, first-page top staff margin 38.1 mm | Default zoom/page geometry: A4, 12.7 mm margins, extra top space on page 1 for the title |
| 2 | Stem 0.09 space (raw 3); leger lines 0.16 space and extend 28 % beyond the notehead | `stemWidth` ≈ 0.09; `ledgerLineThickness` ≈ 0.16; `ledgerLineExtension` ≈ 0.28 × notehead width |
| 3 | Beam 0.5 space thick; beam separation 50 % of thickness; beamed stem length 3.25 spaces; minimum stem 2.75 spaces | `beamWidth`/`beamMaxSlope` (max gradient raw 6); keep the 3.25-space beamed stem |
| 4 | Grace notes 60 %, cue notes 75 %, small staves 75 % | `graceFactor` 0.6; cue size 0.75 |
| 5 | Note Spacing Rule: crotchet 3.5 spaces, minim 5.94, semibreve 8.19; empty bar 12 spaces | Use as `spacingNonLinear`/`spacingLinear` calibration targets. Sibelius spacing is non-linear (about √2 per doubling) |
| 6 | Dots 0.5 space after notehead; articulations 0.5 space from notehead/stem; staccato and tenuto go inside the slur end | Articulation placement rules for the MEI→Verovio export |
| 7 | Double barline separation 0.38 space; thick barline 0.5 space | `barLineSeparation`, `thickBarlineThickness` |
| 8 | Magnetic Layout: 109 object types, each with a priority, a draw layer and 4 freedoms | Verovio has its own collision avoidance. Copy only the priority order (closest to the staff first) for any custom overlays (fingering, note names) |
| 9 | Most layout values are stored per part (`__PartMapDefault`), so every dynamic part can override them | Keep layout options as "score default + per-part override map" |
| 10 | Factory house style: Opus music font, Times New Roman text | The SMuFL equivalent is Bravura or Leipzig in Verovio. Times-like serif for text |
