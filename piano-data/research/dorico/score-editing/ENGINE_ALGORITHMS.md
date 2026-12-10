# Dorico 6 — how the engraver computes layout (recovered from the binary)

Rules, formulas and constants of Dorico 6.2.31's engraver, written in our own words so a TypeScript engraver can be built from them clean-room. No decompiled code is reproduced here. Read `ENGINE_FROM_BINARY.md` first for class names and property IDs, and `../options/` for every option default. This file adds what those could not: the formulas.

**Method.** The arm64 slice (`lipo -thin arm64`, 140 MB) was imported into a local Ghidra 12.2 headless project **without auto-analysis**. Functions were found by four routes: (a) callers of `log`/`pow`/`exp2`/`atan2` stubs; (b) an `adrp`+`add`/`ldr` cross-reference index of the whole disassembly (3.65 M references) used to find code that loads a given string or constant; (c) vtables resolved from RTTI typeinfo names (class → typeinfo → vtable → methods); (d) decompiling whole address bands next to a known function and sorting them by the float constants they use. About 2,200 functions were decompiled this way, each on its own.

**Tags.**
- **exact-bin**: the formula or constant was read from a decompiled function body; address given (arm64 slice VM address).
- **inferred**: structure read from code whose purpose is clear, but a detail (which field is which) is deduced; the reason is given.
- **opts**: the rule is driven by an option whose name and default are exact (`../options/`), but the code that uses it was not located; behaviour comes from the option's name and Dorico's own documentation text in the binary.
- **convention**: the binary did not settle it; the rule given is the standard engraving convention (Gould, *Behind Bars*), to use until someone checks Dorico's output.

Units are staff spaces (sp) unless stated. A crotchet is 1 in duration ratios.

---

## 1. Note spacing (horizontal)

### 1.1 Ideal space for a duration — exact-bin

| Rule | Detail | Evidence |
|---|---|---|
| Ideal width of a duration `d` (in crotchets) | `S(d) = q · d^e`, where `q` = `crotchetSize` (default 4) and `e = log2(r)`. | `0x1034d5264` (column spacer), `0x102cc644c` (page caster), `0x1009bc194` (option-dialog preview): the same formula in all three |
| Default ratio | When `useCustomRatio` is off, `e = 0.5` exactly (the code takes a square root), i.e. **√2 per doubling** of duration. | same; the off branch is a square root, not a table |
| Custom ratio | When `useCustomRatio` is on, `e = log2(customRatio)` (default customRatio 1.41421, i.e. the same √2). | same |
| Quantising | `S` is rounded **down to 1/64 sp** before use. | same: multiply by 64, truncate, divide by 64 |
| Floor | `S = max(S, floorSize)` (default 8/5 = 1.6). The floor is applied after rounding. | same |
| Options struct layout (NoteSpacingOptions) | crotchetSize at +0x00 (rational), floorSize at +0x10 (rational), useCustomRatio at +0x24 (bool), customRatio at +0x28 (double). The two rationals are turned into sp by one converter (`0x101e9d038`) that takes the staff size. | `0x1034d5264`, `0x102cc644c` |

Worked defaults (q = 4, √2): minim 5.656, crotchet 4, quaver 2.828, semiquaver 2.0, demisemiquaver 1.406 → floored to **1.6**, shorter → 1.6. The option dialog's preview draws exactly minim, crotchet, quaver, semiquaver and demisemiquaver with these widths (`0x1009bc194`).

### 1.2 From durations to column gaps — inferred

| Rule | Detail | Tag |
|---|---|---|
| The engine spaces **rhythmic columns** (one per onset across all staves in a spacing run). The gap from a column to the next is computed from a duration (a rational) relative to the crotchet, through §1.1. | inferred: in `0x1034d5264` the duration fed to §1.1 is a rational built from the column's rhythmic position and the next position |
| That width is multiplied by two factors: a per-item scale returned by a virtual call (read as the **grace/cue note scale**, `graceNoteSpacingScale`/`cueNoteSpacingScale` = 70 %, or the staff size), and a fraction (a rational converted to float) that apportions a note's space when another voice subdivides it. | inferred: product `scale · S · fraction` in `0x1034d5264`; the fraction is a ratio of two rhythmic lengths |
| Each gap is at least **1 sp**, then at least the collision-derived minimum (rods: glyph bounding shapes of noteheads, accidentals, dots, flags, lyrics when `generateSpacingRodsForLyrics`). The final gap = max(ideal, 1, rods). | exact-bin for the `max(1.0, …)` and the later `max(…, minimum)` in `0x1034d5264`; inferred for what the minimum contains (from `spacingGapOptions` names) |
| Fixed gaps around non-rhythmic items come from `spacingGapOptions`: before barline 0.5, ideal after barline 1.5 (minimum 0.75), after initial clef 1, after key signature 1, after time signature 0.5, after clef change 0.5, minimum distance between columns 0.25. | opts |
| A **Note Spacing Change** event replaces crotchetSize, floorSize, grace/cue scale, custom ratio from its position onwards in one layout. | E bin (`ENGINE_FROM_BINARY.md` §7) |

Convention to fill the gap: the duration used for a column is the shortest note that starts in that column and its time to the next column (Gould: space by the shortest value sounding at each point).

### 1.3 Justifying a system — exact-bin with inferred parts

Function `0x102d9b85c` decides, per system, whether and how to stretch it. Called from `0x102c92340`.

| Step | Rule | Tag |
|---|---|---|
| Available width | frame width minus the system's left indent and right inset (three numbers). | exact-bin |
| Natural width | sum of the system's ideal column widths plus its trailing extent, minus the start offset. | exact-bin |
| Fill ratio | `fill = natural / available`, rounded down to 1/64. | exact-bin |
| Over 120 % | `fill > 1.2`: the system is left unjustified (the caster should never produce this). | exact-bin |
| 100–120 % | `1 < fill ≤ 1.2`, at least 2 bars: the system is **compressed** to the frame width. | exact-bin |
| Under 100 % | Fully justified (mode A) when the system has ≥ 2 bars and `fill ≥ T_high`. Justified in mode B when `T_low ≤ fill < T_high`, or when it is a one-bar system with a flag set and `fill ≥ T_low`. Otherwise left at natural width. `T_low` and `T_high` are two percentages passed in. | exact-bin for the branches; inferred: `T_high`/`T_low` carry `finalSystemJustificationThreshold` (50 %) and `useFinalSystemJustificationThreshold` for the last system of a flow |
| Distribution | The slack (available − natural) is spread over the column gaps. One mode divides it **equally across the gaps** (slack ÷ number of gaps); the other weights it by the gaps' sizes. | exact-bin for the equal split (`0x102d9c0b4`); inferred for the weighted one |

Convention for the weighted mode (Gould and every spring-based engraver): stretch each gap in proportion to its ideal width, so that rhythmic proportions are kept.

---

## 2. Casting off (bars into systems, systems into frames)

### 2.1 Services — exact-bin

| Class | vtable | castOff method | Use |
|---|---|---|---|
| `PageCastingOffService` | `0x1081d3ec0` | `0x102cc644c` | normal page view |
| `SimpleCastingOffService` | `0x1081d3f08` | `0x102ccc130` | fixed bars per system / galley |

Both share the driver `0x102cb99a8` (logs "Casting off input range for Flow …" when a diagnostics flag is on).

### 2.2 Default caster: greedy fill — exact-bin with inferred parts

| Rule | Detail | Tag |
|---|---|---|
| Bars are added to the current system while their total **ideal** width fits the available width; the bar that would overflow starts the next system. | inferred from the call sequence of `0x102cc644c` after its feature-flag branch (system builder `0x102cce5bc`, per-system fitters) |
| A system may be filled up to **120 %** of its width and then compressed (§1.3). | exact-bin (`0x102d9b85c`) |
| `fixNumberOfBarsPerSystem` (4) and `fixNumberOfSystems` (10 per frame) replace the greedy fill. | opts; `SimpleCastingOffService` |
| Fixed systems per frame are **scaled by frame height**: when `scaleFixedNumberOfSystemsByFrameHeight` is on and a frame is shorter than 95 % of the full height, `N = floor(N × frameHeight / fullHeight)`, minimum 1. | exact-bin (`FixedVerticalFrameFiller`, `0x102c91178`, `0x102c913d4`) |
| A look-back window of bars is searched for a better break: 8 bars when the run has fewer than 2 candidates, then `8 − (n/10)·6` (minimum 2) for n < 10, 2 for 10–12, none beyond 12. | exact-bin (`0x102d99af4`); inferred that n is the number of systems so far |

### 2.3 Balancing the last system — exact-bin

`0x102d9a168` (called from `0x102ccacd0`) prevents a short, empty-looking final system.

| Rule | Detail |
|---|---|
| Trigger | the last system's fill (natural ÷ available) is below a target. |
| Targets tried | **0.8, then 0.7, then 0.6**. For each, bars are pulled **backwards**: the last bar of the previous system moves to the start of the final system, repeatedly, as long as the donor system still fits (its fill stays ≤ 1.0); it walks back through earlier systems when needed. |
| Choice | each target's result is scored and the best one kept; if none improves, the original stays. |
| Not moved | systems that hold explicit breaks (a "locked" flag per system) are skipped. |

### 2.4 Experimental optimal caster — exact-bin, off by default

Behind a diagnostics flag (`0x102cc644c` first branch, `0x102d96a84`, `0x102d97178`) Dorico has a Knuth–Plass-like breaker. It is not the default, but its model is useful:

| Rule | Detail |
|---|---|
| Each bar is a spring with **ideal width** `w` (sum of §1.1 widths for the bar's shortest-duration grid), **minimum** `m`, stretchability `5w`, shrinkability `0.8 (w − m)` (0 when `w ≤ m`). |
| A line from bar i to j has an adjustment ratio `ρ = slack / Σ stretch` (or `/ Σ shrink` when negative), with springs that hit their stops removed and the ratio recomputed (stop = shrink can't go below the minimum). Infeasible → 100000. |
| A break is allowed only when **−0.15 ≤ ρ ≤ 0.3**; among allowed predecessors the one with the smallest |ρ| wins. |

---

## 3. Vertical spacing

### 3.1 Gaps — opts with exact-bin structure

| Gap | Ideal | Minimum |
|---|---|---|
| staff to staff (same instrument, braced) | 6 | `minimumInterStaveGap` 4 |
| staff to staff group / group to group | 8 | 4 |
| ossia staff to staff | 4 | 4 |
| system to system | `interSystemGap` 10 | `minimumInterSystemGap` 8 |
| content to content on adjacent staves | — | `minimumGapBetweenContentOnAdjacentStaves` 1 |
| content to content on adjacent systems | — | `minimumGapBetweenContentOnAdjacentSystems` 2 |

The gap types are one enum of 10 (`VerticalStaveGapType`, E bin).

### 3.2 Collision model: staff profiles (skylines) — inferred

| Rule | Detail | Tag |
|---|---|---|
| Each staff keeps an **upper and lower profile** of everything drawn above and below it (`StaveProfileContentMap`, `…StaveProfilePopulator` per item kind: dynamics, tempo, rehearsal marks, harp pedals, pauses, lyrics). | inferred from class names; vtable `0x1081d1af8` |
| Gap between two staves = max(ideal gap, lower profile of the upper staff + upper profile of the lower staff + minimum content gap). | inferred: `VerticalFrameFiller::addSystem` (`0x102c90da8`) takes the larger of the converted ideal gap and a content-driven value before adding the system height |
| `useVerticalGapFineTuning` (on) lets content tuck into the other staff's gaps (profile-to-profile rather than box-to-box). | opts |

### 3.3 Filling a frame with systems — exact-bin

`VerticalFrameFiller` (vtable `0x1081d3488`): systems are placed top-down; each costs `gap + system height`, where gap = max(ideal inter-system gap, content-driven gap) from the previous system's bottom. When the remaining height would go negative the system moves to the next frame (unless the frame is empty, so an oversized system still lands somewhere). (`0x102c90da8`)

### 3.4 Vertical justification — opts

| Rule | Default |
|---|---|
| Spread systems over the frame only when the frame is at least `justificationThreshold` full. | 60 % |
| Also spread the gaps between staves when it is at least `staveGapJustificationThreshold` full. | 80 % |
| A frame holding one system ignores the staff threshold. | on |

The justification code itself runs as the "pre/post vertical justification" task graph (`RenderChainFlowPostSpacingProcessorDriver`); its distribution rule was not located. Convention: distribute the leftover height first between systems, and only past the second threshold between staves, proportionally to each gap's ideal size.

---

## 4. Beams

| Rule | Detail | Tag |
|---|---|---|
| Thickness and stacking | beam 0.5, gap between beams 0.25. A stack of n beams is **0.5 n + 0.25 (n − 1)** sp tall. | exact-bin formula (`0x10311d534`, `0x10311e36c`); opts values |
| Partial beam (fractional) length | 29/24 ≈ 1.208 sp | opts |
| Desired slant by interval between outer notes | 2nd 0.25, 3rd 0.75, 4th 1, 5th 1.25, 6th–8ve and beyond 1.5 sp total rise | opts |
| Two-note beams | slant at most 1 sp | opts |
| All notes on ledger lines | shallow slants: 2nd 0.25, wider 0.5 | opts |
| Flat beams | repeated patterns force flat (on); repeated notes alone do not (off); concave shapes are flat (inner note strictly inside the outer notes) | opts |
| Ends inside the staff | snap to sit, straddle or hang on staff lines (quarter-space positions); ends outside the staff keep the ideal quarter-space slant | opts (`preserveIdealQuarterSpaceSlant…`) |
| Narrow groups | `narrowSpacingThreshold` 3: when notes are very close the slant is reduced | opts |
| Minimum height under the beam | computed twice, before and after spacing (`PreSpacing…`/`PostSpacingBeamMinimumHeightProvider`, vtables `0x1081c93f8`, `0x1081c9528`): before spacing with estimated x, after spacing with real x. | E bin structure; inferred purpose |
| Tremolo beams between unbeamed notes | inset from each stem by `tremoloBeamInset…` (1 sp), but never more than a third of the distance between stems; when a maximum length is set and the gap is longer, the strokes are centred with that length. | exact-bin (`0x10311e67c`) |

Convention for the rest of the beam placement (Gould): choose the slant from the interval table, then move the beam as a whole until the shortest stem is at least the minimum length (§5) and both ends meet the staff-line rules.

---

## 5. Stems

| Rule | Value | Tag |
|---|---|---|
| Normal length | 3.5 sp (an octave) from the notehead centre | opts |
| Shortened near the staff edge | stems pointing out of the staff are shortened, from position −2 to 3 (`start/stopStemShorteningPosition`), down to 2.75; quavers 3, semiquavers and shorter 2.5 | opts |
| Flagged notes | minimum 3.5 | opts |
| Notes on ledger lines | stem reaches at least the middle line | convention (Gould) |
| Direction | above the middle line down, below up; middle line takes the contextual direction (`defaultContextualStemDirection` down, contextual on) | opts + convention |
| Beamed group direction | majority by distance from the middle line, with the count of up and down stems considered; middle-line notes not counted | opts (`considerUpAndDownStemCount…` on, `considerNotesOnMiddleLine…` off) |
| Swap threshold | `beamSwapThreshold` 2.5 sp | opts |
| Thickness | 0.12 sp | opts |
| Beamed stem shortening | off by default | opts |

---

## 6. Slurs and ties

### 6.1 Slurs — opts (formula shape: convention)

| Rule | Value |
|---|---|
| Height grows with length: 0.75 sp at ≤ 3 sp long, 3 sp at ≥ 40 sp, linear between. | `short/longSlurHeight`, `short/longSlurThresholdForHeight` |
| Shoulder (x of the control points as a fraction of the length): 1/3 for short (≤ 7 sp) and long (≥ 32 sp). | `…Shoulder`, `…ThresholdForShoulder` |
| Thickness 1/12 at the ends, 1/5 in the middle. | `slurEndThickness`, `slurMiddleThickness` |
| End points: notehead side 0.5 above a notehead in a space, 0.25 above one on a line; stem side unbeamed 1.25 up and 0.5 across (with flag 1 and 0.75); beamed 0.5; at least 0.25 from a staff line. | `slurEnd…` |
| Router (collision avoidance): may move ends up to 4 sp and raise the height up to 4 sp; maximum angle 35° (50° cross-staff); cost = 0.6·height change + 1.0·end-point move + 0.2·angle; `slurRouterHeightVsEndPoint` 50. | `slurRouter…` |
| Clearance from what it passes over 0.5; slur to slur 0.25 both ways; may cross a flat's stem by up to 0.75, a natural's never. | opts |
| System break: ends 0.5 past the last item; height interpolated across the break; ≥ 0.5 from a staff line there. | opts |

The router's search was not located (no named class; the trigonometry functions found are for lines and hairpins). Convention for the router: try candidate end offsets and heights in a small grid, reject candidates that intersect the skyline of noteheads, stems, beams and articulations under the curve, and keep the one with the lowest weighted cost above.

### 6.2 Ties — opts

| Rule | Value |
|---|---|
| Thickness 0.25 mid, 0.125 ends; height 0.5 for short ties up to 2 for long; shoulder 0.6 for short, 0.1 for long. | `tie…` |
| Gaps: between noteheads 0.25, outside noteheads 1/6, before accidentals 0.25, after flags 0.2. | `gap…Ties…` |
| Avoid staff lines: the middle of the tie stays ≥ 0.25 from a line; prefer moving the tie to bending it more; reduce height to at most 60 %. | `adjustTieCurvatureToAvoidStaveLines`, `preferToOffsetTiesThanIncreaseCurvature` |
| Minimum length 1.5 (grace 0.8); across a system break the tie ends 0.5 past the last item. | opts |
| Direction: opposing stems always up; in chords between the noteheads, on single notes above/below. | opts |
| Coincident ties are moved apart 1/8 horizontally. | opts; `CoincidentTieEndPointMover` E bin |

---

## 7. Placement order and collision avoidance of marks

| Order (inside out) | Rule | Tag |
|---|---|---|
| 1. Articulations | on the notehead side 0.5 from the notehead, or 0.5 beyond the stem end; 0.25 between stacked articulations; staccato, tenuto and accent may sit in staff spaces, others outside; marcato and stress always above; tenuto/staccato inside slur end points, accents outside unless set. | opts; `ArticulationPositionFineTuner` (vtable `0x1081dae80`) |
| 2. Slurs, then tuplets and octave lines | resolved together against each other. | E bin `SlurTupletOctaveLineCollisionResolver`; order inferred from the post-spacing phase list |
| 3. Dynamics | below the staff by default, at least 3 sp below (hairpins 2.5); above 2.5 (hairpins 3); 0.75 from other objects; text dynamics optically centred on the notehead; dynamics in a group share one baseline. | opts |
| — group alignment | adjacent dynamics and hairpins are aligned vertically unless aligning one would push it more than **4×** the gap the resolver wanted. | exact-bin constant (`DynamicsCollisionResolver`, vtable `0x1081dd0a8`, `0x102f782c0`); inferred meaning |
| 4. Staff text | 2.5 sp from the staff by default; collision avoidance on; 0.5 minimum padding. | opts; `TextEventCollisionAvoiderProcessor` (vtable `0x1081e6e00`) |
| 5. Tempo and rehearsal marks (system objects) | outermost, above the staff, aligned in groups. | E bin `TempoAndRehearsalMarkCollisionResolvingPhase`, `TempoCollisionAvoider`; order inferred |
| 6. Chord symbols | aligned to a common baseline per system and kept clear of the music. | E bin `ChordSymbolAlignerAndCollisionAvoider` |

Each kind is placed against the staff profile (§3.2) left by the kinds placed before it, then added to the profile. Convention (Gould) for the general method: place each item at its ideal distance; if it intersects the profile, move it outwards just past the profile plus its padding; align items of the same kind across a system.

---

## 8. What was not recovered, and why

| Item | Why |
|---|---|
| Whole-program analysis | REA's Ghidra provider has a fixed 2 GB heap and a startup deadline; this machine has 8 GB RAM. A full auto-analysis of 140 MB of arm64 would not finish. Rizin is not installed. Worked around with a no-analysis Ghidra import and targeted decompilation. |
| Slur router search, tie shape fitting, beam slant search | No RTTI class or distinctive constant led to them; the options give their parameters but not the search. |
| Vertical justification distribution and staff-profile maths | Located the frame filler and the structures, not the distribution code. |
| Weighted horizontal justification | Only the equal-per-gap mode was read. |

---

## Porting plan

Verovio 6.4.1 option names below were taken from the installed `node_modules/verovio` bundle. Verovio's spacing formula itself was not checked against its source here; where it matters the plan says to calibrate.

| # | Rule | Verovio 6.4 | Our work |
|---|---|---|---|
| 1.1 | `S(d) = 4·d^0.5`, 1/64 quantum, floor 1.6 | Partly. `spacingNonLinear` is Verovio's duration exponent: set it to **0.5** (Dorico's √2). Calibrate `spacingLinear` until a crotchet gets 4 sp at our `unit`. No floor option. | Post-pass to enforce the 1.6 sp floor (rare at piano densities); or own spacer |
| 1.2 | grace/cue 70 % | `graceFactor` (glyph size) only; grace spacing via `graceRhythmAlign`/`graceRightAlign` | Own spacer for 70 % space scale |
| 1.2 | minimum 1 sp, rods, fixed gaps after clef/key/time | `leftMargin*`/`rightMargin*` per element (e.g. `rightMarginClef`, `leftMarginBarLine`), `measureMinWidth` | Map each `spacingGapOptions` value to the matching margin option |
| 1.3 | justify ≥ threshold, compress to 120 %, last system 50 % | `minLastJustification` = 0.5 for the last system; no overfill/compress; justification always on otherwise (`noJustification` to turn off) | Own caster if compression is wanted |
| 2.2 | greedy fill by ideal width | `breaks: auto` does this | — |
| 2.2 | fixed bars per system | `breaks: encoded` with our own `<sb/>` every N bars (we already do `line`) | Insert `sb` in `mei.ts` |
| 2.3 | last-system balancing 0.8/0.7/0.6 | `breaksNoWidow` only prevents a one-bar last system | Own pass: run Verovio with `breaks: auto`, read system bar counts, rebalance per §2.3, re-render with `breaks: encoded` |
| 2.2 | fixed systems per frame (scaled at 95 %) | `systemMaxPerPage` | Compute N from §2.2 before passing it |
| 3.1 | staff/system gaps 6/8/10, minimums | `spacingStaff`, `spacingSystem`, `spacingBraceGroup`, `spacingBracketGroup`, `spacingOssia` (Verovio units are half staff spaces: multiply by 2) | — |
| 3.2 | skyline, content gap 1/2 sp | Verovio already avoids overlaps between staves (its own bounding-box adjust) | Accept Verovio's |
| 3.4 | vertical justification 60 % / 80 % | `justifyVertically`, `justificationSystem`, `justificationStaff`, `justificationBraceGroup`, `justificationBracketGroup`, `justificationMaxVertical` | Own threshold check: turn `justifyVertically` on only when the page is ≥ 60 % full |
| 4 | beam thickness 0.5, gap 0.25, slant table, max slant | `beamMaxSlope` (in %), `beamMixedStemMin`, `beamFrenchStyle` | Exact slant table needs `@beam` overrides or own beam pass; MEI cannot set beam slant directly |
| 5 | stems 3.5, shortened 2.75/3/2.5 | none for length; `stemWidth` = 0.12 | Post-pass on the SVG or MEI `@stem.len` per note |
| 6.1 | slur height 0.75→3, ends, thickness | `slurCurveFactor`, `slurMaxSlope`, `slurMargin`, `slurSymmetry`, `slurEndpointFlexibility`, `slurEndpointThickness` (1/12), `slurMidpointThickness` (1/5) | Own curve pass for the height-by-length rule if Verovio's differs visibly |
| 6.2 | tie thickness, minimum length 1.5 | `tieEndpointThickness` (0.125), `tieMidpointThickness` (0.25), `tieMinLength` (1.5) | — |
| 7 | articulations 0.5 from notehead | `topMarginArtic`, `bottomMarginArtic` | — |
| 7 | dynamics 3 below, hairpin 2.5, aligned | `dynamDist`, `hairpinSize`, `hairpinThickness` | Group baseline alignment needs a post-pass |
| 7 | text 2.5 from staff | `topMarginHarm`, `bottomMarginHarm` for chord symbols | — |

**Top 5 to port first** (most visible on a piano score, cheapest):

1. **Note-spacing exponent** (§1.1): `spacingNonLinear: 0.5`, then calibrate `spacingLinear` for crotchet = 4 sp.
2. **Staff and system gaps** (§3.1): `spacingStaff` 12 (6 sp), `spacingSystem` 20 (10 sp), brace group 12.
3. **Last-system rule** (§1.3/§2.3): `minLastJustification: 0.5` now; the 0.8/0.7/0.6 rebalancing pass next.
4. **Slur and tie thickness and minimum length** (§6): `slurEndpointThickness` 0.083, `slurMidpointThickness` 0.2, `tieEndpointThickness` 0.125, `tieMidpointThickness` 0.25, `tieMinLength` 1.5.
5. **Vertical justification thresholds** (§3.4): `justifyVertically` only when the page is ≥ 60 % full.

## Modules of a TypeScript engraver

| Module | Takes | Gives |
|---|---|---|
| **spacing** | a system's rhythmic columns (onset, shortest duration starting there, per-staff glyph boxes), NoteSpacingOptions, spacingGapOptions | ideal and minimum width per column gap (§1.1–1.2) |
| **casting-off** | bars with ideal and minimum widths, frame width, CastingOffOptions, explicit breaks | bar ranges per system, each with fill ratio; last-system balancing (§2) |
| **justify** | a system's column gaps, available width, NoteSpacingJustificationOptions | final x of every column (§1.3) |
| **vertical** | systems with per-staff upper/lower profiles, VerticalStaveGapOptions, VerticalJustificationOptions, frame height | y of every staff and system, systems per page (§3) |
| **stems** | notes with staff positions, beam membership, StemOptions | stem direction and length (§5) |
| **beams** | beamed groups with x from justify and stems' minimum lengths, BeamEngravingOptions | beam end y's, stem ends, stack geometry (§4) |
| **curves** | slur and tie end notes, the skyline under them, SlurOptions/TieOptions | Bézier control points and thicknesses (§6) |
| **placement** | articulations, slurs, tuplets, dynamics, text, tempo, chord symbols, with their options; the staff profiles | positions of every mark, added to the profiles in order (§7) |

Each module is pure (inputs in, numbers out) and sits in `shared/lib` beside `notation`, with the spacing and casting-off modules first since they decide everything after them.
