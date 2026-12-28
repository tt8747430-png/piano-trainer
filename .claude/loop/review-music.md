# Review 3: music and tokens (2026-12-28)

Each finding is fixed, or shown wrong with proof. Ticked in plan.md.

Paths are under /Users/kristianbraila/projectsGIT/Personal/piano-trainer/packages/music/src/. All "proven" unless marked.

BUGS
1. arrangement/arrange.ts:674,677,681 and theory/circle.ts:24 · modes are lost: keys are rebuilt without `mode`, and `sameKey` ignores it. D dorian chart → signature 1♭, should be none. D minor → D dorian change → nothing printed. `sameKey` also guards MusicPicker, TypedFields and import. Fix: `sameKey` compares mode; one `keyMovedTo` keeps it.
2. notation/accidentals.ts:145–159 · `respelledAccidentals` keeps the last changed key after a return home, clears its memory in every bar carrying `key`, and uses the concert key on transposing staves. F♮→F♯ inside a D major section, F♯→F♮ after returning to C, and clarinet written C♮→C♯: no reminder; the same notes on piano in D get one. Fix: written key in force per staff; clear only on a change.
3. notation/drawn.ts:44 · keys compared by reference. Six empty bars, key change at bar 3 → `rest,restOn,-,-,-,-`; bars 3–6 never join. Fix: `sameKey`.
4. notation/rhythm.ts:244 · dotted crotchet + crotchet in 5/8 (3+2), 7/8 (3+2+2) → `4. 8~ 8`, should be `4. 4`. 8/8 (3+3+2) → `4. 8~ 4 4`. Fix: allow values by the bar's groups.
5. rhythm.ts:380 · `spellRests` ignores grouping (notate's `Bar` doesn't carry it). 7/8 as 3+2+2, one quaver → `8 r8 r4 r4.`, the same as 2+2+3; 5/8 as 2+3 → `8 r8 r8 r4`. Fix: with 4, one `beatsOf(bar)`.
6. notation/beats.ts:20 · `beatGrid` ignores grouping (5/8 2+3 → second beat at 1.5, should be 1) and counts pickups from their start (1.5-beat pickup in 4/4 → 0,1; should be 0,0.5). Same fix.
7. theory/time.ts:57 · only /8 is compound. 6/4, crotchet then silence → `4 r4 r4 r4 r4 r4`; 6/16 → beat unit ♩.
8. notation/mei.ts:251,488 · `parts` not compared. 2+3/8→3+2/8 and 5/8→2+3/8 print no new time signature.
9. arrangement/arrange-style.ts:174,222 · band fills the meter, not the bar. `C:2 | F:8`: kicks 0,1,2,3 over the 2-beat bar (doubled at 2 and 3), only 4 in the 8-beat bar. Fix: use `bar.beats`.
10. arrangement/chord-sheet.ts:393 · `relayMeter` breaks bars with two chords: `C:2 G:2`, 4/4→3/4 → 4 beats in a bar of 3. Fix: scale the bar, then share its beats.
11. arrangement/easy-chart.ts:29, simplify.ts:4 · "easy" drops a chord's `words` and `look`, "simple" drops `words`: lyrics vanish. Fix: one `simplifiedChord` for both.
12. chord-sheet.ts:541 · `bassQuality` dropped: D/Cmaj → D/C.
13. theory/nashville.ts:34 against theory/numerals.ts:377 · two Nashville readings. C in A minor: "♭3" in the player, "3" in the editor. Fix: delete one.
14. theory/numerals.ts:354 against :323 · minor-key flats don't round-trip: C♯m, B♭7 → ♭VII7 → B7 (246 of 4144). Numeral line 255 also drops the bass: subV7/3 → subV7.
15. arrangement/pasted-chart.ts:42 · `CHORD_LIKE` is a second chord grammar. `C6/9 Am7`, `C7alt F`, `CΔ7 F`, `C7(b9) F7(#11)` are taken as lyrics though `readChordSymbol` reads them all. Fix: use it.
16. theory/bar-marks.ts:249 · D.C. with `again` doesn't reset `start`. `[{}, repeat, D.C.]` → 0,1,0,1,2,0,1,2; with an explicit start repeat 0,1,0,1,2,0,1,0,1,2.
17. theory/key.ts:125 · one spelling per black key: D locrian +1 → E♭ locrian (8♭), should be D♯; F lydian +1 → F♯ (7♯), should be G♭.
18. theory/scale-chord.ts:36 · a second suffix grammar beside `partsSuffix`: 119 names it builds don't read back right; `B♭13(11)` reads as a B chord.
19. Smaller: scale.ts:238 `relativeKey(F lydian)` → C minor. chord-symbol.ts:76 Δ changes Cmaj7, not Cm(maj7). typed.ts:198 "D Dorian" → null, "D dorian" works; "G##" accepted.

DUPLICATES
- chord-quality.ts:50 `entry` = :56 `qualityOf`; spans.ts:64 `spanVoice` = voice.ts:8 `voiceOf`; chord-parts.ts:328 = chord.ts:41.
- `KEYS`: key-of-chords.ts:22, keys-holding.ts:18. `MOST_INVERSIONS` ×4. `FINGERS`: fingering.ts, part-fingering.ts, src AnnotateBar.tsx:11.
- page-templates.ts:3,165,377 repeat text-styles' `isRecordLike`, `oneOf`, `DEFAULT_TEXT`; running-heads repeats `faceAttrs`, `HALIGN`.
- arrange.ts:193/223 share bar-start code; voice-leading.ts:26/61 one search; mei.ts:1010/1021 one line-closer. Two different `playOrder`s: rename the sheet's.

SHALLOW / UNUSED
- marks.ts ~542–614 `NoteMarks`: about 60 flags, some exclusive (featherAccel/Rit; likely beamletLeft/Right). Make them unions, with a carry-forward step.
- shared-words.ts, mei.ts `barRest`/`breaksec`: regexes over XML just written. Decide before writing.
- voices.ts:103 `oneUp` is always true.
- Used only by tests: `CHARACTER_STYLE_IDS`; as index exports `chordDifficulty`, `transposeShape`. About 50 more `export`s used only in their own file (`unused.mjs` there lists them).

CONTENT IN CODE
- notation/short-names.ts:3 · English and Russian instrument names and abbreviations → instrument data.
- page-templates.ts:118 · built-in templates → JSON, like paragraph styles.

TOKENS (packages/tokens/tokens.json)
- :258 · high-contrast Day `primary` = `primary-lip` (#122ab5): the button's edge disappears.
- `play-foreground` always equals `ink`: merge. `window-room`/`window-height` (:167) are sizes inside the Day colours.
- 42 palette steps (all pink but 600) are read by no role, only listed on the design site (likely; canvas not fully checked).
- Text pairs I computed all pass 4.5:1 by Day and Night. High-contrast Night: `success` on `muted-strong` 6.47, under its 7:1; I didn't check that the pair is used.

TESTS
- theory/__snapshots__/harmony.golden.test.ts.snap: 1177 lines, against "no snapshots"; its titles tell history ("before they became data"). Replace with tables.
- arrangement/chord-sheet-text.test.ts is empty, tracked, and passes with "no tests".
- No test names `beatGrid`, `respelledAccidentals`, `beamPlan`, `arrangeStyle`, `relayMeter`, `easyChart`, `simplifyChart`, `chartToSheet`, `mergeSheetTexts`, `arrangerCues` or either Nashville function.

Not reached: the JSON data's values, most test bodies, and probes of condensing, cues, instrument switching, fingering and pitch detection.
