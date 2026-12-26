# Score parity: the editor and engraving against Dorico, MuseScore 4 and Sibelius

Audit 2026-12-18. The owner: "all that Dorico, MuseScore, and Sibelius voices do: all features" and "not only voices,
but all the customizations of the score and all other things". Read-only audit. The only file written is this one.

## How to read it

Each line gives the feature, then **D / M / S** (who has it, with the page), then **App** (the code checked), then
the size: S is under half a day, M is about a day, L is several days.

- **"has it"** means the code does it, not just that a name exists. **"partly"** names what is missing.
- **"planned T8 n"**: T8 step n already plans it (`t8-plan.md`), so it is not counted as a gap.
- An engraving or notation option counts as "has it" only when the user can set it. A value fixed inside the engraver
  (`shared/ui/score/verovio/toolkit.ts` `ENGRAVING`, Dorico's defaults) is "partly: fixed, not an option".

**Citations**

- **D**: the Dorico Pro 6.2 manual. `D:<chapter>` means
  `https://www.steinberg.help/r/dorico-pro/6.2/en/dorico/topics/notation_reference/notation_reference_<chapter>/notation_reference_<chapter>_c.html`,
  followed by the section heading.
  - Opened and checked: `voices`, `rests`, `ties`, `beaming`, `stems`.
  - Not opened, built on the same pattern: `slurs`, `accidentals`, `lyrics`, `chord_symbols`, `tuplets`,
    `bar_numbers`, `dynamics`, `articulations`, `ornaments`, `clefs`, `key_signatures`, `time_signatures`,
    `repeat_endings`, `note_spacing`.
  - `D#<id>` is a stable Steinberg link, `https://www.steinberg.help/r/BYbh2hvBDwUCjSijIhHcqA/<id>`, taken with its
    title from the Voices chapter.
- **M**: the MuseScore Studio 4 handbook, `https://handbook.musescore.org/<path>`, followed by the section heading.
  Every page cited was fetched.
- **S**: the Sibelius Reference (26.8). "p.N" is the PDF page, as `research/sibelius/` records it. "ER" means
  Appearance › House Style › Engraving Rules, and `research/sibelius/engraving/ENGRAVING_RULES.md` gives each page.
- Paths under **App** are relative to `src/`.

Stable Dorico links used below:

| Id                       | Title                                                        |
| ------------------------ | ------------------------------------------------------------ |
| `6iKQTrzuoCFPxjg5aiZauA` | Inputting notes into multiple voices                         |
| `Yf5AeY9py7LwiTs6aNnWwQ` | Changing the voice of existing notes                         |
| `4v3jJWF1s2yQdmbTLwG4gA` | Swapping the contents of voices                              |
| `joOkYzF4oTT_zOs9KMxqMA` | Voice column index                                           |
| `dEi_HjEG~_7IbWvFlLk2Zg` | Allowing/Disallowing noteheads in opposing voices to overlap |
| `VQ0~SwmWNHK9SpkjPHh7VQ` | Implicit rests in multiple-voice contexts                    |
| `3r80g58F3rLCssSijgOyNA` | Notation options for rests                                   |
| `Mjc~RrqVyPjy_eRWmHEXtw` | Stem direction                                               |
| `8DfNE1HRZqV_IoIc0yvf9g` | Moving notes/items to other staves                           |
| `AvURfS~7ZHyVGE7AgmouJQ` | Creating cross-staff beams/tremolos                          |
| `nynmTvAMmhaKbmnxbDu3Zw` | Slash voices                                                 |
| `Emd7ebQ4w3myCWmxU2C2dA` | Notation Options dialog                                      |
| `gj~p97hO20bniYnJWrAFKQ` | Engraving Options dialog                                     |
| `aKosgXefn2AVoiTklFRP1A` | Properties panel                                             |
| `U~hnNwoTIQhHwG6F~SVa8g` | Changing the property scope                                  |
| `zY5A_qejVqXoKQNysnLnpQ` | View Options dialog                                          |
| `BtsPhviAqnvA_wc44BV0hg` | Note spacing                                                 |
| `KfoRJnDXwz~6sM_Vdj80zQ` | Adjusting the spacing of individual notes/items              |

## 1. Voices

1. **Four voices on a staff.** D:voices; M basics/working-with-multiple-voices; S p.296. App: has it
   (`shared/lib/music/voice.ts` `NOTE_VOICES`; notate splits written voices, `shared/lib/notation/voices.ts`
   `separateVoices`). Unvoiced music is still split automatically into at most 2 (`MAX_VOICES`), which is by design.
   Size S.
2. **Input into a new or next voice.** D#6iKQTrzuoCFPxjg5aiZauA; M same page › Entering music in multiple voices;
   S p.770. App: has it (`features/edit-score/model/voices.ts` `nextVoice`, `createdVoice`; actions `voice`,
   `voiceStep`). Size S.
3. **Move the selected notes to voice 1–4.** D#Yf5AeY9py7LwiTs6aNnWwQ; M basics/editing-notes-and-rests › Changing
   voice in normal mode; S p.296. App: has it (`voiceChanged`/`changedVoice`, action `changeVoice`). Size S.
4. **Swap the contents of any two voices.** D#4v3jJWF1s2yQdmbTLwG4gA; M › Exchanging the contents of two voices
   (any pair); S p.300 (Swap 1–2, 1–3, 1–4, 2–3, 2–4, 3–4). App: partly (`exchangeVoices` swaps only the fixed pairs
   1↔2 and 3↔4, `voice.ts` `EXCHANGED`; there is no way to choose the pair). Size S.
5. **Voice colours.** D:voices › Hiding/Showing voice colors; S p.296–297; M: no. App: has it (setting
   `voiceColours`, `shared/ui/score/score.css` `[data-voice-colours]`, `widgets/player-setup`). Size S.
6. **Show one voice alone, or hide some voices, in a view or a part.** This is the owner's example.
   - M basics/parts › Choose which voices appear in each part.
   - S p.778 (Filter Voice 1–4 selects a voice); hiding is per object.
   - D: per-voice visibility comes from layouts and condensing (D:voices); no direct "show voice" command.
   - App: missing. `NotationLayout` (`shared/lib/notation/types.ts`) chooses staves, not voices, and no layout or
     view setting names a voice (`entities/piece/model/piece-layout.ts`).
   - Size M.
7. **Select or filter by voice.** S p.778; M basics/selecting-elements › Selecting similar elements automatically;
   D: filters. App: has it (`SELECT_FILTERS` voice1–4, `state.ts`; action `filter`). Size S.
8. **Default stem direction by voice: 1 and 3 up, 2 and 4 down, normal when a voice is alone.** D:stems › Single
   notes in multiple voices; M rhythm-meter-and-measures/stems-and-flags › Default stem direction; S p.85. App: has
   it (`voiceStem`; alone-in-bar stems normal, commit 9e2909eb7). Size S.
9. **Change a voice's default stem direction, for example voice 2 up.** D:stems › Changing the default stem
   direction of voices; M and S: only per note. App: partly (per-note `marks.stem`, `features/edit-score/model/
stems.ts`; there is no per-voice default). Size S.
10. **Rests shown per voice, matching rests merged across voices.** D#VQ0~SwmWNHK9SpkjPHh7VQ; M › Adjusting rests;
    S ER › Accidentals and Dots / Rests p.473. App: has it (step 4: numbered voices show rests;
    `notate.ts` `consolidatedRests` writes a `<space>` for a rest matching voice 1). Size S.
11. **Move a rest vertically.** D:rests › Moving rests vertically; M › Positioning rests (Up/Down); S p.779 (Reset
    Position). App: partly. Rest marks take `offsets`/`shifts`, and `labelShifts` `rest-*` keys in
    `piece-layout.ts` move a rest's label, but no command steps a rest's staff position by staff spaces. Size S.
12. **Rest offset between voices, as a style option of 1 or 2 spaces.** D#3r80g58F3rLCssSijgOyNA; M › Positioning
    rests (Format › Style › Rests); S ER Bar Rests p.257. App: missing (Verovio's default only). Size S.
13. **Hide or delete rests in voices 2–4, and restore them.** D:rests › Deleting rests, Turning explicit rests into
    implicit; M › Hiding or deleting rests; S p.257. App: partly. Voiced rests are not written as tokens
    (t8-plan step 3: "Marks on rests: voice 1 only"), so one rest of voice 2 cannot be hidden or deleted. Size M.
14. **Tie direction per voice, follows the stem.** D:ties › Tied notes in multiple-voice contexts; M
    expressive-markings/slurs-and-ties; S ER Ties 1 p.275. App: has it (Verovio places it by layer stem; per-note
    `tieSide`, action `flip` on a tie mark). Size S.
15. **Cross-staff notes in a piano part.** D#8DfNE1HRZqV_IoIc0yvf9g; M idiomatic-notation/keyboard/cross-staff-
    notation; S p.405, p.491. App: has it for piano hands (action `cross`, `TimedNote.cross`). Missing for other
    multi-staff players such as organ or choir staves (`editor.ts` `case 'cross'` checks `isHandLayer`). Size S.
16. **Cross-staff beams.** D#AvURfS~7ZHyVGE7AgmouJQ; M same page; S p.494. App: partly (crossed notes keep their
    beam inside one layer; there is no command to beam across staves between two layers). Size M.
17. **Move notes to another staff, not crossed.** D#8DfNE1HRZqV_IoIc0yvf9g; S (cut/paste); M (copy-paste). App: has
    it for piano (`swapHands` over bars, `explode`). Partly elsewhere: moving a selection to the next staff of a
    choir score is copy then delete. Size S.
18. **Implode staves into separate voices.** M notation/instruments-staves-and-systems/implode-and-explode ›
    Combine notes from multiple staves into separate voices; S p.305 (Reduce); D (Reduce). App: partly (`implodeNotes`,
    `features/edit-score/model/explode.ts`, makes chords only, and drops notes whose durations differ instead of
    giving them a voice). Size M.
19. **Explode voices onto staves.** M › Explode; S p.306; D (Explode). App: partly (`explodeNotes` splits chords by
    pitch; voice 2 does not go to the lower staff as a voice). Size S.
20. **Paste into one voice.** S p.152 (Paste into Voice); M basics/copy-and-paste; D. App: has it (`pasteIntoVoice`,
    `clip.ts`). Size S.
21. **Lyrics and slurs belong to a voice.** D:lyrics; M text/lyrics; S p.352. App: has it (`Words.voice`,
    `Span.voice`). Size S.
22. **Dynamics for one voice or for all voices.** M expressive-markings/dynamics-and-hairpins › Assigning dynamics to
    voices; D:dynamics (voice-specific dynamics); S p.352–353. App: partly. A dynamic is a mark on one note, so it
    sits in that voice, but there is no "all voices" choice, and above/below placement by voice is not automatic.
    Size M.
23. **Unison noteheads shared or apart, by case** (minims against shorter notes; dotted against undotted).
    D#dEi_HjEG~_7IbWvFlLk2Zg; M › Sharing noteheads between voices (noteheads page); S ER Notes p.85. App: partly
    (one rule, `NotationRules.unisons` shared|apart, `piece-layout.ts`). Size S.
24. **Voice column order** (which voice sits left or right in a clash). D#joOkYzF4oTT_zOs9KMxqMA; S ER Notes "Voice
    position rule"; M: offset by hand. App: missing (Verovio decides). Size M.
25. **Slash voices** (a voice of rhythm slashes beside notes). D#nynmTvAMmhaKbmnxbDu3Zw; M alternative-notation/slash-
    notation; S (slash noteheads). App: partly (rhythm slashes are a note look, `marks.slash`, action `rhythmSlash`;
    not a voice of their own). Size M.
26. **Show the current voice while editing** (status bar or caret colour). D:voices (status bar); S p.242 (keypad
    voice colour); M (toolbar voice buttons). App: has it (caret says its layer and voice,
    `pages/score-editor/model/caret-said.ts`; the overdub message names its voice). Size S.
27. **Play one voice on its own sound, mute or solo a voice.** D `play_mode/play_mode_tracks_instruments_independent_
voice_playback_enabling_t.html` (each voice becomes a voice track); M: no ("It's not yet possible to assign
    different sounds to individual voices", working-with-multiple-voices); S: no. App: missing. Playback mixes per
    staff (`features/playback/staves.ts` `TrackChoice` play/show/half, `mix.ts` gain/pan per `StaffId`). Size M.

## 2. Note input and editing

28. **Step input, chords, rests, dots, tuplets, ties, grace notes.** D:note input; M basics/entering-notes-and-rests;
    S p.131. App: has it (actions `value`, `dot`, `tuplet`, `tie`, `grace`, `rest`, `chordNote`, `interval`).
    Size S.
29. **Insert mode, overwrite, and insert scope** (voice, staff, all). D `write_mode_insert_mode_scope_r`; M (insert
    measures); S. App: has it (`insert`, `insertScope`). Size S.
30. **Respell, add a courtesy accidental, hide an accidental.** D:accidentals; M notation/pitch/respell-pitches;
    S p.227. App: has it (`respell`, `courtesy`, `noAccid`). Size S.
31. **Transpose, invert, retrograde, rotate, map pitches, scale or halve durations.** D write-mode transformations;
    M (Paste half/double duration); S (Arrange, plug-ins). App: has it (`transpose`, `invert`, `retrograde`, `rotate`,
    `mapPitches`, `transformScale`, `scale`). Size S.
32. **Regroup rhythms to the meter.** M rhythm-meter-and-measures/regroup-rhythms; D (automatic); S (Plain/Renotate).
    App: has it (`regroup`). Size S.
33. **MIDI step input and recording to notation.** D `write_mode_midi_recording`; M basics/alternative-note-input-
    methods; S p.291 (Flexi-time). App: has it (recorder, `take`, `requantize`). Size S.
34. **Copy and paste, repeat the selection, swap with the clipboard.** M basics/copy-and-paste; S p.152; D. App:
    has it (checked 2026-12-19: `swapClip`/`canSwapClip`, Edit menu "Swap with clipboard"). The audit's "partly" was wrong.
35. **Grow the selection by object type** ("select more", "select similar"). M basics/selecting-elements › Selecting
    similar elements; S p.153 (Filters); D (Select More). App: partly (`selectMore`, `MARK_FILTERS` for 5 kinds; no
    "all similar in the score"). Size S.
36. **Range selection that leaves some kinds out.** M › Excluding elements from a range selection. App: partly
    (filters keep top, bottom or a voice). Size S.
37. **Lyrics: verses, translations, hyphens and extenders.** D:lyrics; M text/lyrics; S p.539. App: has it
    (`syllable`, `lyricVerse`, `verseText`, layout `translations`). Size S.
38. **Chord symbols: input, respell, look.** D:chord_symbols; M text/chord-symbols; S p.485. App: has it
    (`chord`, `renameChord`, `chordLook`, `nameChords`). Size S.
39. **Fingering, including substitution and cautionary.** D fingering; M text/fingering; S. App: has it (`fingers`,
    `fingerTo`, `fingerCautionary`). Size S.
40. **Marks on a rest from the caret** (dynamic, fermata, text). D:rests; M; S. App: partly (saved, engraved and
    played; no editor command from the caret, as t8-plan step 3 "Left" says). Size S.
41. **Instrument change within a player.** Planned T8 step 7.
42. **Divisi.** Planned T8 step 7.

## 3. Engraving options (Dorico Engraving Options, MuseScore Style, Sibelius House Style)

Today the user sets: music font, staff size, staff and system gaps, note spacing (one number), bars per line, bar
numbers (every/5/10/system/none), last-system justification, hide empty staves, staff names, lyrics above or below,
chord-symbol forms, tempo look, and text fonts and sizes (`piece-layout.ts` `LayoutFormat`, `LayoutPanel.tsx`).
Everything else is fixed in `toolkit.ts` `ENGRAVING` (stem width, slur and tie thickness, articulation and dynamics
distance).

43. **Notes: notehead size, grace and cue scale, ledger-line length and thickness.** D#gj~p97hO20bniYnJWrAFKQ (Notes);
    M notation/pitch/noteheads › Notehead style and font; S ER Notes and Tremolos p.213. App: partly (fixed, not an
    option). Size S.
44. **Rests: multi-rest style (H-bar or symbols), bar-rest position, rest gaps in voices.** D#3r80g58F3rLCssSijgOyNA;
    M rhythm-meter-and-measures/measure-and-multimeasure-rests; S ER Bar Rests p.257. App: partly (multi-rests on or
    off per layout; no style). Size S.
45. **Stems: length, width, shortened stems, the middle-line direction rule.** D:stems › Engraving options for stems,
    Changing the default stem direction of notes on the middle staff line; M › Stem and flag style; S ER Beams and
    Stems p.157. App: partly (per-note length `stemLength`; style fixed). Size S.
46. **Beams: thickness, slant, flat beams, beaming over rests, beams over barlines.** D:beaming › Changing the
    thickness of beams, placement; M rhythm-meter-and-measures/beams › Beam style; S ER Beams and Stems. App: partly
    (`beamRests` break/over/stemlets; per-note beam marks, feathering, centred beams; thickness and slant fixed; no
    beams over barlines). Size M.
47. **Ties: thickness, height, dashed or dotted, gap at the notehead, ties between voices or staves.** D:ties ›
    Engraving options for ties, Ties between different voices; M › Slur and tie style; S ER Ties 1/2 p.275/494. App:
    partly (dashed tie, laissez vibrer, tie side; style fixed; no tie between voices). Size M.
48. **Slurs: thickness, shoulder, collision avoidance, dashed or dotted, nested slurs.** D:slurs; M › Slur and tie
    style; S ER Slurs p.426. App: partly (spans with side and dash, arch and end edits; no thickness or shoulder
    option, no dotted). Size S.
49. **Accidentals: stacking, parentheses on cautionaries, restating across ties at a system break.**
    D:accidentals; M notation/pitch (accidental properties); S ER Accidentals and Dots p.473–474. App: partly (rule
    common or every, courtesy show or hide, quarter-tone sign set; no parenthesised courtesy style, no tie-restate
    option). Size S.
50. **Articulations: inside or outside the staff, stacking order, distance.** D:articulations; M
    expressive-markings/articulations › Articulation style; S ER Articulation p.481. App: partly (per-note side
    `articSide`; distance fixed). Size S.
51. **Dynamics: font size, align in a row, distance to the staff, hairpin thickness and angle.** D:dynamics; M ›
    Positioning dynamics and hairpins; S ER Lines p.422. App: partly (linked dynamics align, `dynamicLinked`; values
    fixed, `dynamDist`, `hairpinThickness`). Size S.
52. **Spacing: duration ratio, minimum gaps, justification, per-bar width.** D#BtsPhviAqnvA_wc44BV0hg; M
    formatting/score-size-and-spacing › Horizontal spacing, Measure width; S p.741 (Note Spacing Rule). App: partly
    (one `noteSpacing` number, `spacingLinear`; `spacingNonLinear` fixed; no per-bar width). Size M.
53. **Staves and systems: staff and system gaps, brace and bracket style, first-system indent, staff lines.** Gaps
    planned in T8 step 6 only for frames. D Layout Options › Vertical spacing; M formatting/pages-and-vertical-
    spacing; S ER Staves p.86. App: partly (staff and system gap, hide empty staves; no indent, no bracket style, no
    gap per staff pair). Size M.
54. **Bar numbers: interval, position, boxed or enclosed, at multi-rests, in repeats.** D:bar_numbers (Bar numbers
    and repeats); M rhythm-meter-and-measures/measure-numbering › Measure number style; S ER Bar Numbers p.569. App:
    partly (interval choice, `numberFrom`, `uncounted`; no position, box or repeat count). Size S.
55. **Chord symbols: font, size, the forms of maj7, min and dim, superscripts, alignment.** D:chord_symbols; M
    text/chord-symbols › Chord symbol style; S ER Chord Symbols p.246. App: partly (`chordPrint` forms,
    above/between, font size; no superscript style or alignment). Size S.
56. **Lyrics: size, line gap, alignment of melismas, hyphen gap, verse numbers.** D:lyrics; M text/lyrics › Lyrics
    style; S p.539. App: partly (size, place, translations in italics; no line gap or verse-number options).
    Size S.
57. **Tuplets: number or ratio, bracket, position, slant.** D:tuplets; M rhythm-meter-and-measures/tuplets › Tuplet
    style; S ER Tuplets p.329. App: has it (`tupletNumber`, `tupletBracket`, per-tuplet side and hiding). Size S.
58. **Ornaments: trill accidentals, wavy lines, ornament size.** D:ornaments; M expressive-markings/ornaments ›
    Ornament style; S ER Lines. App: partly (`trillAccidental`, `trillUpper`, trill line, `markSize`; style fixed).
    Size S.
59. **Repeats: ending line hooks, the text of endings, repeat barline wings.** D:repeat_endings; M
    notation/repeats/voltas; S ER Barlines p.412. App: partly (endings, segno and coda, jumps; no hook or wing
    options). Size S.
60. **Clefs: courtesy clefs at a system end, clef-change size.** D:clefs; M notation/pitch/clefs › Courtesy clefs;
    S ER Clefs and Key Signatures p.227. App: partly (courtesy at line ends from Verovio; no option to turn it
    off). Size S.
61. **Key signatures: cancellation naturals, courtesy key at a system end.** D:key_signatures; M notation/pitch/
    key-signatures › Courtesy key signatures; S p.227. App: partly (fixed behaviour). Size S.
62. **Time signatures: style (normal, large, between staves), courtesy, beat groups.** D:time_signatures; M
    rhythm-meter-and-measures/time-signatures › Time signature styles; S ER Time Signatures p.405. App: partly
    (common or cut, beat groups, `timeHidden`; no large or between-staff style, no courtesy option). Size M.
63. **House style save and load** (a set of options reused across songs). M customization/templates-and-styles ›
    Style files; S p.684 (Import House Style); D (Save as Default). App: partly ("use for new" layouts,
    `layout.useForNew`; no named style files shared between songs). Size M.
64. **Text styles.** Planned T8 step 5.
65. **Pages and page templates.** Planned T8 step 6.

## 4. Notation options (Dorico Notation Options)

66. **Beam grouping per meter, including custom groups.** D:beaming › Beam grouping according to meters;
    D#Emd7ebQ4w3myCWmxU2C2dA; M › Beam groups; S p.690 (Beam and Rest Groups). App: has it (`beams`
    meter|beat, meter `grouping`). Size S.
67. **Note and rest grouping** (how syncopations, ties and dotted notes are written, per meter). D "Note and rest
    grouping"; M (automatic); S p.690. App: partly (`regroup` follows the meter; no option for syncopation style or
    for "dotted in 6/8 only"). Size M.
68. **Rest grouping and rests in multiple voices** (show rests in voice 2, whole-bar rests per voice).
    D#3r80g58F3rLCssSijgOyNA; M › Adjusting rests; S p.473. App: partly (fixed: voices show rests, secondary
    whole-bar rests left out; not an option). Size S.
69. **Accidental duration rules** (common practice, every note, modern). D:accidentals; S p.473; M (fixed). App: has
    it (`accidentals` common|every, `courtesy`). Size S.
70. **Unison and voice-overlap rules.** D#dEi_HjEG~_7IbWvFlLk2Zg. App: partly, see 23. Size S.
71. **Condensing rules** (which players share a staff, a2 and solo labels). D condensing; M (parts only); S p.305.
    App: has it (layout `condense`, `condenseGroups`, `shared/lib/notation/condense.ts`). Size S.

## 5. Layout and page options (beyond T8 step 6)

72. **Systems per page and bars per system, locks.** M formatting/systems-and-horizontal-spacing › System locks; D
    (Make into System); S p.664 (Lock Format). App: has it (`barsPerLine`, lines as systems, `pageBreak`). Size S.
73. **Multi-bar rests per layout.** D Layout Options; M › Multimeasure rests; S p.487. App: has it (`multiRests`).
    Size S.
74. **Hide empty staves.** M notation/instruments-staves-and-systems/showing-staves-only-where-needed; S p.714; D.
    App: has it (`hideEmpty` never|afterFirst|always). Size S.
75. **Concert or written pitch per layout.** D; M (Concert pitch toggle); S p.275. App: has it (`pitch`). Size S.
76. **Staff size per staff** (ossia, cue staff). D Layout Options › Staves; M notation/instruments-staves-and-
    systems/staff-part-properties; S p.234. App: partly (one staff size per layout; the ossia has its own fixed
    size). Size S.
77. **Spacers and per-system gaps** (extra space above one staff on one system). M formatting/pages-and-vertical-
    spacing › Spacers, Adjusting space between specific staves; D (staff spacing in Engrave mode); S p.664 (Magnetic
    Layout drag). App: missing. Size M.
78. **Layout scope for overrides** (a change in the part only). D#U~hnNwoTIQhHwG6F~SVa8g; S p.743 (Dynamic Parts);
    M (sync score and parts). App: partly (layouts keep their own format and `labelShifts`; note and span offsets are
    global). Size L.

## 6. Properties panel: per-item overrides

`pages/score-editor/ui/PropertiesPanel.tsx`; the marks are in `shared/lib/music/marks.ts` `NoteMarks`.

79. **Hidden per item, with the kinds hidden named.** D#aKosgXefn2AVoiTklFRP1A; M basics/properties-panel ›
    Visible; S p.779. App: has it (`hidden`, action `hide`). Size S.
80. **Offset per item** (x and y). D#aKosgXefn2AVoiTklFRP1A; M › Offset; S p.779. App: has it (`offsets`, `shifts`,
    `nudge`, `resetPosition`). Size S.
81. **Colour per item.** M › Color; S (Colour); D (Color property). App: has it (`ink`). Size S.
82. **Size per item, cue size.** M › Cue size; D; S. App: has it (`markSize`, `cue`). Size S.
83. **Stem direction, stem length, hide stem, hide notehead, notehead shape.** D:stems; M rhythm-meter-and-measures/
    stems-and-flags › Stem and flag properties; S p.85. App: has it (`stem`, `stemLength`, `noStem`, `noHead`,
    `head`). Size S.
84. **Beam properties: start, end, feathered, centred, beamlets.** D:beaming; M › Controlling which notes are
    beamed; S p.157. App: has it. Size S.
85. **Tuplet properties: bracket, number, side.** D:tuplets; M › Tuplet properties; S p.329. App: has it. Size S.
86. **Tie and slur properties: style, side, end positions.** D:ties › Changing the curvature direction; M › Slur and
    tie properties; S p.428. App: has it (`tieSide`, `tieDashed`, span flags, `arch`, `slurEnd`). Size S.
87. **Playback properties per note: mute, velocity, play on passes.** M basics/properties-panel › Play, Velocity;
    D (Play mode); S (Inspector Playback). App: partly (`mute`, `passes`; no velocity or length override per note).
    Size S.
88. **Leading space and measure width per bar.** M › Leading space, Measure width; D#KfoRJnDXwz~6sM_Vdj80zQ;
    S (Note spacing drag). App: missing. Size M.
89. **Rest vertical position.** See 11.
90. **Auto-place off, snap to grid.** M › Auto-place, Snap to grid. App: missing (Verovio always places items).
    Size M.

## 7. View modes

91. **Page view and continuous (galley) view.** D `user_interface/user_interface_view_types_r.html`; M
    navigation/the-user-interface › Views; S p.750 (Panorama). App: has it (`SHEET_VIEWS` page|panorama, plus the
    lines layout, `shared/lib/sheet-views.ts`). Size S.
92. **Show or hide a staff in the view only** (focus on staves). S p.778 (Focus on Staves); D (layouts and galley
    view); M (hide instrument). App: has it (`TrackChoice.show`, `features/playback/staves.ts`). Size S.
93. **Show or hide a voice in the view.** See 6. App: missing. Size M.
94. **Show hidden objects greyed.** D (View › Hidden objects); S p.779 (View › Hidden Objects); M (Show invisible).
    App: has it (checked 2026-12-19: the editor wraps its sheet in `HiddenMarksShown`, and `shared/ui/score/hidden-marks.ts`
    draws hidden marks and spans with the `hidden-mark` class). The audit's "missing" was wrong.
95. **Note colours: voice colours, notes out of range, pitch colours.** D:voices; S p.297; M. App: has it
    (`voiceColours`, `outOfRange`, `noteColours`). Size S.

## 8. Playback per voice or staff

96. **Mute, solo or half volume per staff.** D Mixer; M sound-and-playback/mixer; S p.779. App: has it
    (`withNextSound` full/half/muted per staff, `mix.ts` gain). Size S.
97. **Pan per staff.** M › Mixer controls; D; S p.751. App: has it (`Mix.pans`). Size S.
98. **Sound or instrument per staff.** M › Mixer; S; D. App: partly (instruments per player, piano/organ/voice/
    other, `types.ts` `INSTRUMENTS`; no sound choice per staff of one player). Size M.
99. **Independent voice playback** (voice tracks). See 27. App: missing. Size M.
100.  **Repeats and jumps in playback, play on passes.** M notation/repeats/items-across-repeats-and-jumps; D; S.
      App: has it (unrolled arrangement `arrange-piece.ts`, `passes`). Size S.

## Counts

| Status        | Count                     |
| ------------- | ------------------------- |
| has it        | 44                        |
| partly        | 41 (with 89, which is 11) |
| missing       | 10                        |
| planned in T8 | 4 (41, 42, 64, 65)        |
| total         | 100                       |

Three features are listed in two areas: 89 is 11, 93 is 6, and 99 is 27. Without those repeats there are
8 missing and 40 partly.

## Build order

Checked against the code 2026-12-26: items 1–7 are **Done** too (voices shown per layout, swap any pair, default stems,
rests in voices, implode and explode, crossing between any staves, voice-specific dynamics, mute and solo per voice).
Added the same day: bar numbers follow the layout on screen, in a box or a circle, clear of the notes (54); a single
player's name prints once. Chord suffixes are raised already (55). Left are Verovio's limits: a bar's own width,
switching auto-place off, the offset of rests between voices.

Ordered by what a pianist reading and editing piano and choir scores meets first. Each item is about a day.

1. **Show one voice alone in a view or a layout.** Covers 6, 93. The owner's example; the choir part that shows
   only the alto.
2. **Choose the voice pair to swap and the default stem of a voice.** Covers 4, 9.
3. **Write rests in voices 2–4 so they can be hidden, deleted, moved and marked.** Covers 13, 11/89, 40.
4. **Implode staves into voices and explode voices onto staves.** Covers 18, 19, 17.
5. **Cross notes and beams between any staves of one player.** Covers 15, 16.
6. **Give dynamics a voice: one voice or all voices, placed by voice.** Covers 22.
7. **Play voices on their own: mute, solo and sound per voice.** Covers 27, 99, 98.
8. **Expose the fixed engraving values as options, part 1: stems, beams, ties, slurs.** Covers 45, 46, 47, 48. **Done** (5a3498e66).
9. **Expose engraving options, part 2: rests, notes, articulations, dynamics, ornaments.** Covers 12, 43, 44, 50,
   51, 58. **Done** (parity-9) except rest offset between voices (12) and ornament size: Verovio limits, T20.
10. **Add the bar number, chord symbol and lyric style options.** Covers 54, 55, 56. **Done** for spacing (chord, lyric, verse, word gaps; fingering size); bar-number boxes and chord superscripts: T20.
11. **Add the clef, key, time and repeat options.** Covers 59, 60, 61, 62. **Done**: cancellation naturals, barline and ending thickness; courtesy switches, large time signatures, ending hooks: T20.
12. **Add notation options for note and rest grouping, rests in voices and unisons.** Covers 67, 68, 23, 70. **Done**: simple syncopations (5910103ef); unisons follow Verovio as Dorico's default, the dead rule removed (884240ea0).
13. **Set spacing per bar and spacers between staves.** Covers 52, 88, 77, 53, 76. **Done** for duration spacing, staff line and bracket thickness; per-bar width, spacers and per-staff size: T20.
14. **Show hidden objects greyed, and let an item opt out of auto-place.** Covers 94, 90. **Covered**: 94 existed; 90 is a Verovio limit (T19/T20).
15. **Fill the editing gaps: swap with the clipboard, select similar, exclude kinds, velocity per note.** Covers 34,
    35, 36, 87. **Done**.
16. **Order voice columns and make slash voices a voice.** Covers 24, 25. **Covered/moved**: 25 via Select › Voice then Rhythm slashes; 24 to T20.
17. **Save and load a house style across songs.** Covers 63. **Done**: Use for new songs (Dorico) plus Copy layout from another song (Sibelius) (41c75897d).
18. **Scope note and span overrides to one layout.** Covers 78. **Done** in T9 (see t9-plan.md, "T9 done"): the
    editor's Local/Global switch, Apply to all layouts, Reset in all layouts; local moves live on the layout.
