# Sibelius 26.8 — Chord symbols library

Source: `/Applications/Sibelius.app/Contents/Components/Chord Symbols/`. The Node script parsed every element of every file (**exact**). Manual pages are cited as "Reference p.N" (PDF marker page; the printed page number is N − 56).
Machine-readable: `chord-types.json` (every chord type, statistics, legacy map, customisation summary) and `chord-diagrams.json` (all 2140 factory guitar/ukulele diagrams).

## Files in the bundle
| File | Size | Format | Contents (exact) |
|---|---|---|---|
| ChordTypeLibrary.xml | 684,776 B | XML, DTD `ChordTypeLibrary.dtd`, stylesheet `ChordTypePrioritySort.xsl` | 767 `<Chord>` types |
| ChordTypeLibrary.bin | 104,702 B | binary; first word 0x02FE = 766 (= chord count excluding … see note), then UTF-16BE length-prefixed strings ("nc", "N.C.", "repeat_slash" …) | Compiled form of the XML that the app loads (**inferred**; the XML comment says the .bin is generated from it) |
| DefaultChordCustomisations.xml | 4,646,963 B | XML, DTD `ChordCustomisations.dtd`, heavily whitespace-indented | 59 chord types with 2140 preferred chord diagrams; 0 MIDI voicings, 0 suffix overrides, 0 plain-text overrides |
| LegacyChordTypeLibrary.xml | 68,659 B | same schema as ChordTypeLibrary | 80 chord types that have a Sibelius 5-era `LegacyChordIndex`. Generated for Pro Tools/NTL by `generateLegacyChordTypeLibraryForProTools.py` (bundled build script, 3,960 B) |
| ChordTypeLibrary.dtd / ChordCustomisations.dtd | 3,474 / 1,673 B | DTD | schemas, summarised below |
| ChordTypePrioritySort.xsl | 1,212 B | XSLT 1.0 | Renders an XHTML table of NameForUI / Priority / OrderForUI, sorted by Priority (a developer view) |

Note on the count: the XML has 767 chord elements, while the .bin header word is 0x02FE = 766. The difference of one is unexplained (**inferred**: possibly one entry excluded at compile time, or a count−1 field).

## Schema: ChordTypeLibrary.dtd (exact)
| Element | Content | Meaning |
|---|---|---|
| ChordTypeLibrary | Chord* | root |
| Chord | ChordId, Priority, OrderForUI, NameForUI, Semitones, Suffixes, Complexity, LegacyChordIndices? | one chord type |
| ChordId | text | unique id, an abbreviation of the type (e.g. `maj`, `m7`, `7#9b5`) |
| Priority | integer | Ordering among types that share the same intervals or voicing. The lowest value is preferred and appears first |
| OrderForUI | integer | Order in the Edit Chord Symbols list. Values step by 100 so up to 99 types can be inserted between neighbours (XML comment) |
| NameForUI | text | readable name shown in the UI |
| Semitones | Semitone* (≤ 11) | intervals above the root |
| Semitone | Value, Vital?, OnlyOnce? | Value = semitones above root (0 = root, 4 = major 3rd) |
| Vital | true/false | true = the note must be present in any voicing. Non-vital notes may be omitted from generated guitar frames |
| OnlyOnce | true/false | true = the pitch may appear only once in a generated guitar frame |
| Suffixes | Suffix* | Ordered list of standard suffix "building blocks" that make up the displayed text |
| Complexity | text | which UI subset the type belongs to |
| LegacyChordIndices | LegacyChordIndex* | IDs used by Sibelius 5 and earlier (text-based chord symbols) |

## Schema: ChordCustomisations.dtd (exact)
| Element | Content |
|---|---|
| ChordCustomisations | Chord* |
| Chord | ChordTypeId, PlainTextOverride?, SuffixOverrides*, MidiVoicings*, ChordDiagrams*, ArrangementOfExtensions? |
| SuffixOverride | SuffixCategoryId, SuffixAppearanceIdOverride, Parenthesise (= the Edit Chord Suffix dialog: Override appearance / Parentheses) |
| MidiVoicing | Pitches (Pitch = ChromaticOffset + Diat), OctaveAgnostic (= "Play in any octave") |
| ChordDiagram | Root, Bass, NumFrets, FirstFret, Horizontal, ShowFingering, StringsInfo, DefaultFrame?(Hidden) |
| StringInfo | StringPitch (MIDI), FretState, StringState, TextForOpenSymbol?, StringFingering?, Dots? |
| Dot | DotPitch (MIDI), Symbol, DotFingering? |

### Decoding of the factory diagram data
| Field | Observed values | Meaning | Confidence |
|---|---|---|---|
| Root, Bass | 0–11 | pitch class of the root / bass (0 = C) | inferred (C major x32010 = root 0) |
| NumFrets, FirstFret | -1, 6, 5 / -1, 1, 3, 4, 5, 9, 2, 8, 6 | −1 = automatic (house style "Minimum number of frets" = 5) | inferred |
| StringPitch | [40,45,50,55,59,64] × 1905; [67,60,64,69] × 235 | open-string MIDI pitches: 6-string guitar standard tuning E2–E4, and ukulele G4 C4 E4 A4 (re-entrant) | exact values; instrument inferred |
| DotPitch − StringPitch | 0–30 | fret number (0 = open string) | inferred, verified on C major (x32010) and A major (x02220) |
| no Dots | — | string not played (×) | inferred |
| FretState | 0, 1, 2 | 0 = no fretted dot (open or not played), 1 = fretted dot, 2 = string covered by a barre (in 1,124 of 1,226 diagrams that use it, all FretState-2 strings share one fret) | inferred |
| StringState | 0, 2, 3 | 0 = open/not played, 2 = played; 3 occurs 232 times, mostly on ukulele diagrams (meaning not documented) | inferred |
| Symbol | 1, 0, 3, 2 | Dot shape. The manual lists six shapes, which Shift-click cycles through: black circle, white circle, black square, white square, black diamond, white diamond (Reference p.557). 1 is the normal black dot (11,101 dots); 0 occurs 10 times, 2 once, 3 twice | value→shape mapping inferred |

## How chord recognition and priority work
| Mechanism | How it works | Source |
|---|---|---|
| Typing | The root note is typed as a letter plus `#`/`b`. An optional `/X` sets the altered bass; typing only `/X` keeps the previous chord type. After the root come suffix elements, typed in any order. The display order comes from the library: alterations are shown in descending order by default | Reference p.541 |
| Recognised typed suffix elements | 45: halfdim, dim11, sus2, 13, 9, add6/9, maj9, add2, 11, 7, sus2/4, add9, maj, #9, 6, omit5, maj7, dim, b9, 5, omit3, dim9, 6/9, b6, 4, maj13, dim7, aug, #5, 2, add13, sus9, alt, b5, m, maj11, sus4, b13, #4, /, dim13, add4, #11, nc, % ("nc" = N.C.; "/" alone = rhythm slash; "%" = repeat bar) | Reference p.541 |
| Library suffix vocabulary | The 44 distinct `<Suffix>` tokens in ChordTypeLibrary.xml compared with the manual list of 45: the library has `add11`, which the manual list does not; the manual lists `2` and `4`, which the library does not (inferred: typed shorthands that resolve to add2/sus2 and add4/sus4) | exact (counts in the table below) |
| Matching typed text | The set of suffix tokens is matched against each chord type's `Suffixes` set (order ignored). Unknown text such as "banana" or impossible combinations such as "Dmaj9b11" are coloured red and the caret moves on | Reference p.541–542; set matching inferred |
| Custom text input name | A per-type alias, such as "bob" for 13#11b9omit3, set in Edit Chord Symbols > Text input name. The app warns if the alias is already in use | Reference p.552 |
| Playing (MIDI) | The pitch-class set played, relative to the lowest note or root, is matched against `Semitones`. Inversions produce a slash chord (D/F#). Spelling follows the key signature | Reference p.543 |
| Priority | When several chord types share the same interval set (192 such groups in the library, e.g. half-dim7 vs m7b5), the type with the **lowest Priority** wins. The XML comment requires every Priority to differ from every other by at least 10, "to preserve the carefully weighted differences between desirable and undesirable chord symbols". Range 0–7630; only nc / repeat_slash / repeat_bar_slash share a value (0) | DTD + XML comment (exact) |
| User voicing overrides priority | Defining a custom MIDI input voicing for a type, even one identical to the default, makes Sibelius prefer that type | Reference p.544, p.552 |
| Equivalent Chord Text | Text > Chord Symbols > Equivalent Chord Text (Ctrl/Cmd+Shift+K) cycles through the types that share the interval set. In the library these are the same-interval groups, in Priority order | Reference p.543–544; group = same Semitones (inferred) |
| Revoice Chord Diagram | Ctrl/Cmd+Alt/Option+Shift+K cycles through voicings: default diagrams (about 3 per type: near the nut, around fret 5, around fret 9), then user-defined, then auto-generated (Max. stretch n frets, default 3) | Reference p.544, p.556 |
| Respell Chord Symbol | Cycles through every valid spelling of the root (C → B# → Dbb). The bass note never gets a double accidental unless the root has one | Reference p.544 |
| Automatic Chord Completion (AI) | An AI model trained on public-domain classical music suggests chords when you press Ctrl/Cmd+K. Ctrl/Cmd+K cycles the suggestions; confidence is shown as High/Medium/Low or as a percentage | Reference p.542–543, p.550 |
| When diagrams show | By default only chord text is shown, except on notation (not tab) staves of guitars (bass guitars excluded) and other fretted instruments. Diagrams follow the instrument's tuning; non-fretted instruments use standard 6-string tuning | Reference p.544 |
| Legacy chord symbols | Text-based symbols from Sibelius 5 and earlier, enabled with Preferences > Other > Use legacy chord symbol input. `LegacyChordIndex` maps the old IDs to the new types | Reference p.550 |
| Edit Chord Symbols categories (UI) | Common Chords, More Major Chords, More Minor Chords, More Dominant Chords, Other Chords. The XML has 8 `Complexity` values: the 4 Dom* values together make up "More Dominant Chords" | Reference p.551; mapping inferred |
| Edit Chord Symbols groups | Text Input, Chord Text (Edit Suffix…: Suffix element, Suffix Appearance list, Override appearance, Parentheses: Use Engraving Rules / Place suffix in parentheses / Do not place suffix in parentheses, Alterations/Extensions: Use stacked arrangement / Use linear arrangement (ascending/descending), Use baseline extension number), Chord Diagram (Instrument, Root, Bass, Choose Preferred…: Default chord diagrams / User-defined chord diagrams / Auto-generated chord diagrams, Max. stretch n frets; diagram editor: Horizontally/Vertically, Always display n frets per diagram 3–15), MIDI input (New Voicing / Edit Voicing / Delete Voicing; Play in any octave = on by default), Import | Reference p.551–557 |

## Complexity (UI subset) counts
| Complexity | UI category | Count |
|---|---|---|
| Common | Common Chords | 108 |
| MoreMin | More Minor Chords | 71 |
| Dom7 | More Dominant Chords (7th) | 145 |
| Other | Other Chords | 60 |
| MoreMaj | More Major Chords | 235 |
| Dom9 | More Dominant Chords (9th) | 37 |
| Dom13 | More Dominant Chords (13th) | 73 |
| Dom11 | More Dominant Chords (11th) | 38 |

## Suffix building blocks (all 44)
| Suffix | Chord types using it |
|---|---|
| `b9` | 181 |
| `b5` | 177 |
| `#5` | 177 |
| `7` | 176 |
| `#11` | 152 |
| `#9` | 149 |
| `omit3` | 138 |
| `sus4` | 130 |
| `b13` | 127 |
| `maj7` | 107 |
| `13` | 94 |
| `m` | 88 |
| `maj13` | 70 |
| `maj11` | 61 |
| `11` | 58 |
| `omit5` | 57 |
| `9` | 55 |
| `maj9` | 46 |
| `add9` | 39 |
| `add13` | 33 |
| `add11` | 32 |
| `sus2` | 30 |
| `add2` | 25 |
| `6` | 23 |
| `sus9` | 22 |
| `aug` | 13 |
| `add4` | 13 |
| `5` | 9 |
| `#4` | 9 |
| `6/9` | 6 |
| `b6` | 6 |
| `dim` | 5 |
| `halfdim` | 4 |
| `dim7` | 2 |
| `sus2/4` | 2 |
| `dim13` | 2 |
| `nc` | 1 |
| `/` | 1 |
| `%` | 1 |
| `maj` | 1 |
| `alt` | 1 |
| `add6/9` | 1 |
| `dim9` | 1 |
| `dim11` | 1 |

## Legacy index map (Sibelius 5 IDs → chord types, 88 entries)
| Legacy index | ChordId | NameForUI |
|---|---|---|
| 0 | `maj` | major triad |
| 1 | `min` | minor triad |
| 2 | `m_maj7` | minor major7 |
| 3 | `m_add9` | minor add9 |
| 4 | `maj_omit3` | omit3 |
| 5 | `sus2` | sus2 |
| 6 | `sus4` | sus4 |
| 7 | `6` | 6 |
| 8 | `6/9` | 6/9 |
| 9 | `m_b6` | minor b6 |
| 10 | `m6` | minor6 |
| 11 | `m6add9` | minor6 add9 |
| 12 | `7` | 7 |
| 13 | `7b5` | 7 b5 |
| 14 | `7b9` | 7 b9 |
| 15 | `7#9` | 7 #9 |
| 16 | `7#9b5` | 7 b5 #9 |
| 17 | `7#11` | 7 #11 |
| 18 | `m7` | minor7 |
| 19 | `halfdim` | half-dim |
| 19 | `m7b5` | minor7 b5 |
| 20 | `maj7` | major7 |
| 21 | `maj7#11` | major7 #11 |
| 22 | `7sus4` | 7 sus4 |
| 23 | `9` | 9 |
| 24 | `9b5` | 9 b5 |
| 25 | `maj9` | major9 |
| 26 | `m9` | minor9 |
| 27 | `m9b5` | minor9 b5 |
| 28 | `m_maj9` | minor major9 |
| 29 | `9sus4` | 9 sus4 |
| 30 | `add9` | add9 |
| 31 | `11` | 11 |
| 32 | `m11` | minor11 |
| 33 | `13` | 13 |
| 34 | `m13` | minor13 |
| 35 | `maj13` | major13 |
| 36 | `13sus4` | 13 sus4 |
| 37 | `aug` | aug |
| 38 | `aug7` | aug7 |
| 39 | `aug7b9` | aug7 b9 |
| 39 | `7b9#5` | 7 b9 #5 |
| 40 | `aug7#9` | aug7 #9 |
| 40 | `7#9#5` | 7 #9 #5 |
| 41 | `aug9` | aug9 |
| 42 | `aug` | aug |
| 43 | `aug7` | aug7 |
| 44 | `aug7b9` | aug7 b9 |
| 45 | `aug7#9` | aug7 #9 |
| 46 | `aug9` | aug9 |
| 47 | `dim` | dim |
| 48 | `dim7` | dim7 |
| 49 | `maj7#5` | major7 #5 |
| 50 | `7#11b9` | 7 b9 #11 |
| 51 | `7#11#9` | 7 #9 #11 |
| 52 | `5` | 5 (power chord) |
| 53 | `b5` | b5 |
| 54 | `#11` | #11 |
| 55 | `13b9` | 13 b9 |
| 56 | `13#11` | 13 #11 |
| 57 | `13sus2` | 13 sus2 |
| 58 | `5add6/9` | 5 add6/9 |
| 59 | `b13sus4` | b13 sus4 |
| 59 | `b6sus4` | b6 sus4 |
| 59 | `5#11` | 5 #11 |
| 60 | `7add13` | 7 add13 |
| 61 | `7add4` | 7 add4 |
| 62 | `7b13` | 7 b13 |
| 63 | `7b9b5omit3` | 7 b9 b5 omit3 |
| 64 | `7b13b9` | 7 b13 b9 |
| 65 | `7omit3` | 7 omit3 |
| 66 | `7b13#9` | 7 #9 b13 |
| 67 | `9b13` | 9 b13 |
| 68 | `9#11` | 9 #11 |
| 69 | `9#5` | 9 #5 |
| 70 | `add4` | add4 |
| 71 | `#11` | #11 |
| 72 | `add2` | add2 |
| 73 | `maj7b5` | major7 b5 |
| 74 | `maj9#11` | major9 #11 |
| 75 | `13#5` | 13 #5 |
| 76 | `13b5` | 13 b5 |
| 77 | `m_add2` | minor add2 |
| 78 | `m_add4` | minor add4 |
| 79 | `m7add4` | minor7 add4 |
| 79 | `m7omit5` | minor7 omit5 |
| 80 | `m9add4` | minor9 add4 |
| 81 | `m7#5` | minor7 #5 |

Pro Tools remaps, from the bundled generator script's comment: in LegacyChordTypeLibrary.xml these legacy indices are reassigned so that Pro Tools keeps the old names (exact): 11 → `m6/9`, 71 → `#4`, 59 → `5#4`. The script's comment lists the cases where the default mapping changes how the chord looks: m6/9 → m6(add9), m7b5 → half-dim7, 5#4 → 5#11, add#4 → #11. Sibelius treats these as improvements.

## Factory chord diagrams per chord type (DefaultChordCustomisations.xml)
| ChordTypeId | Diagrams | Roots covered | Guitar std | Ukulele |
|---|---|---|---|---|
| `maj` | 50 | 12 | 40 | 10 |
| `sus4` | 44 | 12 | 36 | 8 |
| `7` | 44 | 12 | 36 | 8 |
| `min` | 47 | 12 | 37 | 10 |
| `m7` | 46 | 12 | 38 | 8 |
| `maj7` | 43 | 12 | 35 | 8 |
| `7sus4` | 43 | 12 | 36 | 7 |
| `6` | 50 | 12 | 44 | 6 |
| `m6` | 42 | 12 | 36 | 6 |
| `9` | 46 | 12 | 36 | 10 |
| `m9` | 48 | 12 | 37 | 11 |
| `maj9` | 47 | 12 | 36 | 11 |
| `6/9` | 42 | 12 | 42 | 0 |
| `7#9` | 33 | 12 | 33 | 0 |
| `7b9` | 36 | 12 | 36 | 0 |
| `aug` | 47 | 12 | 36 | 11 |
| `dim7` | 43 | 12 | 36 | 7 |
| `dim` | 39 | 12 | 31 | 8 |
| `7b5` | 36 | 12 | 36 | 0 |
| `9b5` | 35 | 12 | 35 | 0 |
| `11` | 48 | 12 | 36 | 12 |
| `13` | 46 | 12 | 36 | 10 |
| `maj_omit3` | 36 | 12 | 36 | 0 |
| `sus2` | 48 | 12 | 39 | 9 |
| `m_b13` | 36 | 12 | 36 | 0 |
| `m6add9` | 35 | 12 | 35 | 0 |
| `7#9b5` | 36 | 12 | 36 | 0 |
| `7#11` | 35 | 12 | 35 | 0 |
| `halfdim` | 36 | 12 | 36 | 0 |
| `maj7#11` | 36 | 12 | 36 | 0 |
| `m_maj9` | 36 | 12 | 36 | 0 |
| `9sus4` | 35 | 12 | 35 | 0 |
| `m11` | 48 | 12 | 36 | 12 |
| `m13` | 39 | 12 | 36 | 3 |
| `13sus4` | 36 | 12 | 36 | 0 |
| `m9b5` | 36 | 12 | 36 | 0 |
| `aug7` | 41 | 12 | 34 | 7 |
| `aug7b9` | 36 | 12 | 36 | 0 |
| `m_maj7` | 44 | 12 | 36 | 8 |
| `m_add9` | 47 | 12 | 37 | 10 |
| `aug7#9` | 39 | 12 | 39 | 0 |
| `aug9` | 39 | 12 | 39 | 0 |
| `add9` | 49 | 12 | 37 | 12 |
| `maj13` | 35 | 12 | 35 | 0 |
| `5` | 46 | 12 | 37 | 9 |
| `7#11b9` | 25 | 12 | 25 | 0 |
| `7#11#9` | 25 | 12 | 25 | 0 |
| `maj7#5` | 37 | 12 | 37 | 0 |
| `b5` | 36 | 12 | 36 | 0 |
| `#11` | 11 | 8 | 11 | 0 |
| `13b9` | 30 | 12 | 30 | 0 |
| `7add13` | 25 | 12 | 25 | 0 |
| `7add4` | 43 | 12 | 43 | 0 |
| `add2` | 26 | 12 | 26 | 0 |
| `5add6/9` | 7 | 5 | 7 | 0 |
| `7b5omit3` | 0 | 0 | 0 | 0 |
| `maj9#11` | 2 | 1 | 2 | 0 |
| `m7b5` | 7 | 7 | 0 | 7 |
| `7sus2` | 7 | 7 | 0 | 7 |

## Same-interval groups (equivalent chord text candidates, 192 groups; preferred type first)
| Intervals (semitones) | Types by Priority (id:priority) |
|---|---|
|  | `nc`:0, `repeat_slash`:0, `repeat_bar_slash`:0 |
| 0,7 | `5`:30, `maj_omit3`:620 |
| 0,4,8 | `aug`:50, `#5`:140 |
| 0,3,6 | `dim`:60, `m_b5`:7230 |
| 0,3,6,10 | `halfdim`:70, `m7b5`:300, `7#9b5omit3`:4490 |
| 0,2,4,7 | `add9`:80, `add2`:90 |
| 0,5,7 | `sus4`:100, `m_sus4`:7380 |
| 0,2,7 | `sus2`:110, `sus9`:120, `5add9`:710, `5add2`:720 |
| 0,4,5,7 | `add4`:150, `add11`:7351 |
| 0,2,4,7,10 | `9`:170, `7add9`:7480, `7add2`:7490 |
| 0,2,4,5,7,10 | `11`:180, `9add4`:1080, `9add11`:3330, `11add9`:3350, `11add2`:3360 |
| 0,3,7,10 | `m7`:210, `7#9omit3`:2220 |
| 0,2,3,7,10 | `m9`:220, `m7add9`:7560, `m7add2`:7570 |
| 0,2,3,5,7,10 | `m11`:230, `m9add4`:1250, `m9add11`:7580, `m11add9`:7600 |
| 0,2,4,7,9 | `6/9`:240, `6add9`:660, `6add2`:670 |
| 0,2,3,7,9 | `m6/9`:250, `m6add9`:1320, `m6add2`:1330 |
| 0,2,4,7,11 | `maj9`:280, `maj7add9`:2820 |
| 0,2,4,7,9,11 | `maj13`:290, `maj9add13`:2950, `maj13add9`:3120 |
| 0,2,3,6,10 | `m9b5`:310, `halfdim9`:2490 |
| 0,2,3,5,6,10 | `m11b5`:320, `halfdim11`:2510 |
| 0,5,7,10 | `7sus4`:330, `m7sus4`:7400 |
| 0,2,5,7,10 | `9sus4`:340, `11omit3`:1770, `7sus2/4`:7160, `m9sus4`:7410 |
| 0,2,5,7,9,10 | `13sus4`:350, `13sus2`:1010, `13sus9`:1020, `m13sus4`:7420 |
| 0,4,8,10 | `7#5`:380, `aug7`:440, `7b13omit5`:4270 |
| 0,4,6,7,10 | `7#11`:390, `7#4`:7240 |
| 0,4,6,10 | `7b5`:400, `7#11omit5`:2190 |
| 0,2,4,8,10 | `aug9`:450, `9#5`:480, `9b13omit5`:4370, `7#5add2`:5590, `7#5add9`:5770 |
| 0,4,6,7 | `#11`:460, `#4`:7170 |
| 0,4,7,8 | `b13`:760, `b6`:7430 |
| 0,2,4,6,7,10 | `9#11`:490, `7#11add2`:5620, `7#11add9`:5910, `9#4`:7250 |
| 0,2,4,6,10 | `9b5`:500, `9#11omit5`:2270, `7b5add2`:5630, `7b5add9`:5950 |
| 0,2,4,7,8,10 | `9b13`:510, `7b13add2`:5650, `7b13add9`:6010 |
| 0,2,7,10 | `9omit3`:550, `7sus2`:570, `7sus9`:580 |
| 0,3,8,10 | `m7#5`:600, `7#9#5omit3`:4470 |
| 0,1,3,4,6,7,8,10 | `7alt`:520, `7b13#11#9b9`:4200 |
| 0,6,7 | `#11omit3`:650, `5#11`:690, `5#4`:7260 |
| 0,5,8 | `#5sus4`:7530, `b13sus4`:7540, `b6sus4`:7550 |
| 0,3,5,7 | `m_add4`:950, `#9sus4`:7520 |
| 0,2,6,7 | `#11add9`:4900, `#11add2`:4920, `#11sus2`:7180, `#11sus9`:7190, `#4sus2`:7200, `#4sus9`:7210 |
| 0,2,7,9 | `5add6/9`:730, `6sus2`:1460, `6sus9`:1470, `6/9omit3`:1490 |
| 0,2,5,7 | `5add11add9`:740, `5add4add2`:750, `sus2/4`:7150, `sus4add9`:7310, `sus4add2`:7320, `sus2add4`:7330, `sus9add4`:7340 |
| 0,4,6,7,11 | `maj7#11`:780, `maj7#4`:7280 |
| 0,4,8,11 | `maj7#5`:790, `aug_maj7`:2450 |
| 0,2,4,6,7,11 | `maj9#11`:800, `maj7#11add9`:6400, `maj9#4`:7290 |
| 0,2,4,8,11 | `maj9#5`:810, `aug_maj9`:2460, `maj7#5add9`:6390 |
| 0,2,4,6,11 | `maj9b5`:820, `maj7b5add9`:6410 |
| 0,2,4,6,7,9,11 | `maj13#11`:830, `maj13#11omit5`:3070, `maj9#11add13`:6140, `maj13#11add9`:6450 |
| 0,2,4,8,9,11 | `maj13#5`:840, `maj9#5add13`:6080 |
| 0,2,4,6,9,11 | `maj13b5`:850, `maj9b5add13`:6120 |
| 0,2,7,11 | `maj7sus2`:870, `maj7sus9`:880, `maj9omit3`:1360 |
| 0,2,5,7,11 | `maj9sus4`:890, `maj11omit3`:6770, `maj11sus9`:7050, `maj11sus2`:7070 |
| 0,2,7,9,11 | `maj13sus2`:910, `maj13sus9`:920, `maj13omit3`:1380 |
| 0,3,8 | `m_#5`:7140, `m_aug`:7370 |
| 0,3,6,7 | `m_#11`:7220, `m_#4`:7270 |
| 0,2,3,7 | `m_add9`:930, `m_add2`:940 |
| 0,2,4,6,7,9,10 | `13#11`:960, `13#11add2`:5710, `9#11add13`:6130, `13#11add9`:6290 |
| 0,2,4,5,8,9,10 | `13#5`:970, `aug13`:1150, `13#5add2`:5730, `11#5add13`:6180, `13#5add9`:6310, `13#5add11`:6320 |
| 0,2,4,5,6,9,10 | `13b5`:980, `13b5add2`:5750, `11b5add13`:6220, `13b5add9`:6350, `13b5add11`:6360 |
| 0,1,4,5,7,9,10 | `13b9`:990, `11b9add13`:6260 |
| 0,3,4,7,9,10 | `13#9`:1000, `7#9add13`:5870 |
| 0,1,4,8,10 | `aug7b9`:1030, `7b9#5`:1630, `7b13b9omit5`:4450 |
| 0,3,4,8,10 | `aug7#9`:1040, `7#9#5`:1050 |
| 0,4,5,7,10 | `7add4`:1070, `7add11`:3320 |
| 0,2,4,7,9,10 | `13add9`:1090, `13add2`:1100, `9add13`:3340 |
| 0,4,5,7,9,10 | `13add4`:1110, `11add13`:3370, `13add11`:3380 |
| 0,4,5,7,11 | `maj7add4`:1130, `maj7add11`:2830 |
| 0,2,4,5,8,10 | `aug11`:1140, `11#5`:1400, `11#5add2`:5670, `9#5add11`:6050, `11#5add9`:6170 |
| 0,1,3,7,10 | `m7b9`:1200, `7#9b9omit3`:4720 |
| 0,3,5,7,10 | `m7add4`:1210, `m7add11`:1220, `11#9omit3`:2320, `7#9sus4`:4290 |
| 0,3,7,9,10 | `m7add13`:1240, `13#9omit3`:2400 |
| 0,2,3,7,9,10 | `m9add13`:7590, `m13add9`:7620 |
| 0,1,3,5,7,10 | `m11b9`:1270, `7#9b9sus4`:4710, `11#9b9omit3`:4830 |
| 0,3,5,7,9,10 | `13#9sus4`:4420, `m11add13`:7610, `m13add11`:7630 |
| 0,2,3,5,6,9,10 | `m13b5`:1300, `halfdim13`:2520 |
| 0,2,4,5,6,10 | `11b5`:1410, `11b5add2`:5690, `9b5add11`:6090, `11b5add9`:6210 |
| 0,2,4,5,7,8,10 | `11b13`:1420, `9b13add11`:6150 |
| 0,1,4,5,7,10 | `11b9`:1430, `7b9add11`:5840 |
| 0,3,4,5,7,10 | `11#9`:1440, `7#9add11`:5830 |
| 0,5,7,9 | `6sus4`:7130, `m6sus4`:7390 |
| 0,2,5,7,9 | `6/9sus4`:1480, `6add9sus4`:1520, `6add2sus4`:1530 |
| 0,2,4,6,9 | `6/9b5`:1500, `6b5add9`:1560, `6b5add2`:1570 |
| 0,2,4,6,7,9 | `6/9#11`:1510, `6#11add9`:1580, `6#11add2`:1590 |
| 0,3,4,6,10 | `7#9b5`:1620, `7#11#9omit5`:4640 |
| 0,1,4,6,10 | `7b9b5`:1640, `7#11b9omit5`:4610 |
| 0,4,6,8,10 | `7#11#5`:1660, `7b13b5`:1700, `7#5b5`:1710, `7b13#11omit5`:4560 |
| 0,2,4,6,8,10 | `9#11#5`:1740, `9b13b5`:1750, `9#5b5`:1760, `9b13#11omit5`:4760 |
| 0,3,4,5,8,10 | `11#9#5`:1820, `11b13#9omit5`:4860 |
| 0,1,4,5,8,10 | `11b9#5`:1830, `11b13b9omit5`:4880 |
| 0,3,4,6,8,10 | `7b13#9b5`:1950, `7#11#9#5`:1970, `7#9#5b5`:1990, `7b13#11#9omit5`:5110 |
| 0,1,4,6,8,10 | `7b13b9b5`:1960, `7#11b9#5`:1980, `7b9#5b5`:2000, `7b13#11b9omit5`:5140 |
| 0,1,3,4,8,10 | `7#9b9#5`:2030, `7b13#9b9omit5`:5290 |
| 0,1,3,4,6,10 | `7#9b9b5`:2040, `7#11#9b9omit5`:5320 |
| 0,3,4,5,6,8,10 | `11b13#9b5`:2050, `11#9#5b5`:2070 |
| 0,1,4,5,6,8,10 | `11b13b9b5`:2060, `11b9#5b5`:2080 |
| 0,1,3,4,6,8,10 | `7#9b9#5b5`:4210, `7#11#9b9#5`:4220, `7b13#9b9b5`:4230, `7b13#11#9b9omit5`:5450 |
| 0,2,8,10 | `9#5omit3`:2240, `7#5sus2`:5600, `7#5sus9`:5820 |
| 0,2,6,10 | `9b5omit3`:2250, `7b5sus2`:5640, `7b5sus9`:6000 |
| 0,2,6,7,10 | `9#11omit3`:2260, `7#11sus2`:5610, `7#11sus9`:5940 |
| 0,2,5,8,10 | `11#5omit3`:2280, `9#5sus4`:4300, `11#5sus2`:5680, `11#5sus9`:6200 |
| 0,2,5,6,10 | `11b5omit3`:2290, `9b5sus4`:4320, `11b5sus2`:5700, `11b5sus9`:6280 |
| 0,1,5,7,10 | `11b9omit3`:2300, `7b9sus4`:4280 |
| 0,2,6,7,9,10 | `13#11omit3`:2360, `13#11sus2`:5720, `13#11sus9`:6300 |
| 0,2,4,6,9,10 | `13#11omit5`:2370, `9b5add13`:6110 |
| 0,2,4,5,8,11 | `aug_maj11`:2470, `maj9#5add11`:6060, `maj11#5add9`:6430, `maj11#5`:6630, `maj11b13omit5`:6880 |
| 0,2,4,5,8,9,11 | `aug_maj13`:2480, `maj11#5add13`:6190, `maj13#5add11`:6330, `maj13#5add9`:6460 |
| 0,3,6,11 | `dim_maj7`:2530, `maj7#9b5omit3`:4330, `m_maj7b5`:6490 |
| 0,2,3,6,11 | `dim_maj9`:2540, `m_maj9b5`:6530 |
| 0,2,3,5,6,11 | `dim_maj11`:2550, `m_maj11b5`:6570 |
| 0,2,3,5,6,9,11 | `dim_maj13`:2560, `m_maj13b5`:6600 |
| 0,3,6,9,11 | `dim7_maj7`:2580, `maj13#9b5omit3`:4090 |
| 0,3,7,8 | `m_b13`:770, `m_b6`:7440 |
| 0,2,4,7,8,11 | `maj9b13`:2630, `maj7b13add9`:6420 |
| 0,6,7,11 | `maj7#11omit3`:2760, `maj7#11omit5`:2770 |
| 0,1,4,6,8,11 | `maj7b9#5b5`:3510, `maj7#11b9#5`:3700, `maj7b13b9b5`:3760 |
| 0,2,5,8,11 | `maj9#5sus4`:2900, `maj11#5omit3`:6810, `maj11#5sus2`:7010, `maj11#5sus9`:7060 |
| 0,2,8,11 | `maj9#5omit3`:2910, `maj7#5sus2`:5530 |
| 0,2,5,6,11 | `maj9#11sus4`:2870, `maj9b5sus4`:2920, `maj11b5omit3`:6820, `maj11b5sus2`:7020, `maj11b5sus9`:7080 |
| 0,2,6,11 | `maj9b5omit3`:2930, `maj7b5sus2`:5540 |
| 0,2,6,7,11 | `maj9#11omit3`:2880, `maj9#11omit5`:2890, `maj7#11sus2`:5520 |
| 0,2,5,7,8,11 | `maj9b13sus4`:3860, `maj11b13sus2`:7030, `maj11b13sus9`:7090 |
| 0,2,7,8,11 | `maj9b13omit3`:3870, `maj7b13sus2`:5580 |
| 0,2,4,5,7,11 | `maj9add11`:2940, `maj11`:6620, `maj11add9`:6790 |
| 0,2,5,6,9,11 | `maj13#11sus4`:3050, `maj13b5sus4`:3100, `maj13b5sus2`:5570 |
| 0,2,5,8,9,11 | `maj13#5sus4`:3080, `maj13#5sus2`:5560 |
| 0,2,6,9,11 | `maj13b5omit3`:3110, `maj13#11sus2`:5550 |
| 0,4,5,7,9,11 | `maj13add11`:3130, `maj11add13`:6800 |
| 0,1,4,7,9,11 | `maj13b9`:3160, `maj7b9add13`:5900 |
| 0,3,4,7,9,11 | `maj13#9`:3170, `maj7#9add13`:5890 |
| 0,3,6,7,10 | `m7#11`:3180, `7#11#9omit3`:4630 |
| 0,3,7,8,10 | `m7b13`:3210, `7b13#9omit3`:4660, `m7b6`:7450 |
| 0,2,3,7,8,10 | `m9b13`:3220, `m9b6`:7460 |
| 0,2,3,5,7,8,10 | `m11b13`:3230, `m11b6`:7470 |
| 0,1,3,5,6,8,10 | `m7b13b9b5`:3250, `7#9b9#5b5sus4`:5460, `7#11#9b9#5sus4`:5480, `7b13#9b9b5sus4`:5500 |
| 0,1,3,5,6,9,10 | `m13b9b5`:3270, `13#9b9b5sus4`:5410, `13#9b9b5omit3`:5420 |
| 0,4,6,8,11 | `maj7#11#5`:2710, `maj7#5b5`:2740, `maj7b13b5`:3480 |
| 0,5,6,8,11 | `maj7#11#5sus4`:3390, `maj7#5b5sus4`:3540, `maj7b13b5sus4`:3620 |
| 0,6,8,11 | `maj7#11#5omit3`:3420, `maj7#5b5omit3`:3550, `maj7b13#11omit3`:3610, `maj7b13b5omit3`:3630 |
| 0,1,4,5,8,11 | `maj7b9#5`:3640, `maj11b9#5`:6690, `maj11b13b9omit5`:7000 |
| 0,1,5,8,11 | `maj7b9#5sus4`:3650, `maj11b9#5omit3`:6900 |
| 0,1,4,5,6,11 | `maj7b9b5`:3670, `maj11b9b5`:6700 |
| 0,1,5,6,11 | `maj7b9b5sus4`:3680, `maj11b9b5omit3`:6910 |
| 0,3,5,6,11 | `maj7#9b5sus4`:2650, `maj11#9b5omit3`:6930 |
| 0,3,5,8,11 | `maj7#9#5sus4`:2670, `maj11#9#5omit3`:6920 |
| 0,3,8,11 | `maj7#9#5omit3`:4340, `m_maj7#5`:6480 |
| 0,1,3,4,7,11 | `maj7#9b9`:2680, `maj7#9b9sus4`:2690 |
| 0,3,6,7,11 | `maj7#11#9omit3`:3440, `m_maj7#11`:6500 |
| 0,1,5,7,8,11 | `maj7b13b9sus4`:3560, `maj11b9omit3`:6830, `maj11b13b9omit3`:6990 |
| 0,3,5,7,8,11 | `maj7b13#9sus4`:3570, `maj11#9omit3`:6840, `maj11b13#9omit3`:6970 |
| 0,3,7,8,11 | `maj7b13#9omit3`:3600, `m_maj7b13`:6510 |
| 0,2,4,6,8,11 | `maj9#11#5`:2850, `maj9#5b5`:2860, `maj9b13b5`:3900 |
| 0,2,5,6,8,11 | `maj9#11#5sus4`:3840, `maj9#5b5sus4`:3880, `maj9b13b5sus4`:3910, `maj11b13omit3`:6870, `maj11#5b5omit3`:6890, `maj11b13b5omit3`:6960, `maj11#5b5sus2`:7040 |
| 0,2,6,8,11 | `maj9b13#11omit3`:3830, `maj9#11#5omit3`:3850, `maj9#5b5omit3`:3890, `maj9b13b5omit3`:3920 |
| 0,2,4,6,8,9,11 | `maj13#5b5`:2980, `maj13#11#5`:3040 |
| 0,2,5,6,8,9,11 | `maj13#5b5sus4`:3990, `maj13#11#5sus4`:4050 |
| 0,2,6,8,9,11 | `maj13#5b5omit3`:4060, `maj13#11#5omit3`:4120 |
| 0,1,4,6,7,9,11 | `maj13#11b9`:2960, `maj13#11b9sus4`:3950 |
| 0,3,4,6,7,9,11 | `maj13#11#9`:2970, `maj13#11#9sus4`:3960 |
| 0,1,5,6,8,11 | `maj7#11b9#5sus4`:3710, `maj7b13b9b5sus4`:3770, `maj7b9#5b5sus4`:3790 |
| 0,1,6,8,11 | `maj7#11b9#5omit3`:3720, `maj7b13b9b5omit3`:3780, `maj7b9#5b5omit3`:3800 |
| 0,1,4,6,8,9,11 | `maj13#11b9#5`:4130, `maj13b9#5b5`:4160 |
| 0,1,5,6,8,9,11 | `maj13#11b9#5sus4`:4140, `maj13b9#5b5sus4`:4170 |
| 0,1,6,8,9,11 | `maj13#11b9#5omit3`:4150, `maj13b9#5b5omit3`:4180 |
| 0,2,7,8,10 | `9b13omit3`:4360, `7b13sus2`:5660, `7b13sus9`:6040 |
| 0,2,5,8,9,10 | `13#5sus4`:4390, `13#5sus2`:5740, `13#5sus9`:6340 |
| 0,2,5,6,9,10 | `13b5sus4`:4400, `13b5sus2`:5760, `13b5sus9`:6380 |
| 0,1,5,7,8,10 | `7b13b9sus4`:4430, `11b13b9omit3`:4870 |
| 0,5,6,8,10 | `7#11#5sus4`:4570, `7b13b5sus4`:4670, `7#5b5sus4`:4690 |
| 0,6,8,10 | `7#11#5omit3`:4580, `7b13b5omit3`:4680, `7#5b5omit3`:4700 |
| 0,3,5,7,8,10 | `7b13#9sus4`:4650, `11b13#9omit3`:4850 |
| 0,2,5,6,8,10 | `9#11#5sus4`:4770, `9b13b5sus4`:4790, `9#5b5sus4`:4810 |
| 0,2,6,8,10 | `9#11#5omit3`:4780, `9b13b5omit3`:4800, `9#5b5omit3`:4820 |
| 0,3,5,8,9,10 | `13#9#5sus4`:4890, `13#9#5omit3`:4910 |
| 0,3,5,6,9,10 | `13#9b5sus4`:4930, `13#9b5omit3`:4940 |
| 0,1,5,8,9,10 | `13b9#5sus4`:4950, `13b9#5omit3`:4960 |
| 0,1,5,6,9,10 | `13b9b5sus4`:4970, `13b9b5omit3`:4980 |
| 0,2,5,6,8,9,10 | `13#5b5sus4`:5070, `13#5b5omit3`:5080 |
| 0,3,5,6,8,10 | `7b13#9b5sus4`:5150, `7#11#9#5sus4`:5190, `7#9#5b5sus4`:5230 |
| 0,3,6,8,10 | `7b13#9b5omit3`:5160, `7#11#9#5omit3`:5200, `7#9#5b5omit3`:5240 |
| 0,1,5,6,8,10 | `7b13b9b5sus4`:5170, `7#11b9#5sus4`:5210, `7b9#5b5sus4`:5250 |
| 0,1,6,8,10 | `7b13b9b5omit3`:5180, `7#11b9#5omit3`:5220, `7b9#5b5omit3`:5260 |
| 0,3,5,6,8,9,10 | `13#9#5b5sus4`:5350, `13#9#5b5omit3`:5360 |
| 0,1,5,6,8,9,10 | `13b9#5b5sus4`:5370, `13b9#5b5omit3`:5380 |
| 0,1,3,5,8,9,10 | `13#9b9#5sus4`:5390, `13#9b9#5omit3`:5400 |
| 0,1,3,6,8,10 | `7#9b9#5b5omit3`:5470, `7#11#9b9#5omit3`:5490, `7b13#9b9b5omit3`:5510 |
| 0,3,4,5,7,11 | `maj7#9add11`:5850, `maj11#9`:6660 |
| 0,1,4,5,7,11 | `maj7b9add11`:5860, `maj11b9`:6650 |
| 0,2,4,5,6,11 | `maj9b5add11`:6100, `maj11b5add9`:6440, `maj11b5`:6640 |
| 0,2,4,5,7,8,11 | `maj9b13add11`:6160, `maj11b13`:6670 |
| 0,2,4,5,6,9,11 | `maj11b5add13`:6230, `maj13b5add11`:6370, `maj13b5add9`:6470 |
| 0,2,4,5,6,8,11 | `maj11#5b5`:6680, `maj11b13b5`:6740 |
| 0,3,4,5,8,11 | `maj11#9#5`:6710, `maj11b13#9omit5`:6980 |
| 0,2,4,5,7 | `add11add9`:7350, `add4add2`:7360 |

## All 767 chord types (in OrderForUI order)
Column "Intervals": semitones above the root, with a degree name in brackets. A * marks vital notes and ¹ marks OnlyOnce.

| # | ChordId | NameForUI | Priority | OrderForUI | Complexity | Intervals | Suffix blocks | Legacy idx |
|---|---|---|---|---|---|---|---|---|
| 1 | `nc` | N.C. | 0 | 0 | Common |  | `nc` |  |
| 2 | `repeat_slash` | Repeat Slash | 0 | 100 | Common |  | `/` |  |
| 3 | `repeat_bar_slash` | Repeat Bar | 0 | 200 | Common |  | `%` |  |
| 4 | `maj` | major triad | 10 | 300 | Common | 0(1) 4(3)* 7(5)* | `maj` | 0 |
| 5 | `min` | minor triad | 20 | 400 | Common | 0(1) 3(m3/#9)* 7(5)* | `m` | 1 |
| 6 | `5` | 5 (power chord) | 30 | 500 | Common | 0(1) 7(5)* | `5` | 52 |
| 7 | `6` | 6 | 40 | 600 | Common | 0(1) 4(3)* 7(5)* 9(6/13)* | `6` | 7 |
| 8 | `aug` | aug | 50 | 700 | Common | 0(1) 4(3)* 8(#5/b13)* | `aug` | 37,42 |
| 9 | `dim` | dim | 60 | 800 | Common | 0(1) 3(m3/#9)* 6(#11/b5)* | `dim` | 47 |
| 10 | `halfdim` | half-dim | 70 | 900 | Common | 0(1) 3(m3/#9)* 6(#11/b5)* 10(b7)* | `halfdim` | 19 |
| 11 | `add9` | add9 | 80 | 1000 | Common | 0(1) 2(9)* 4(3)* 7(5)* | `add9` | 30 |
| 12 | `add2` | add2 | 90 | 1100 | Common | 0(1) 2(9)* 4(3)* 7(5)* | `add2` | 72 |
| 13 | `sus4` | sus4 | 100 | 1200 | Common | 0(1) 5(11)*¹ 7(5)* | `sus4` | 6 |
| 14 | `sus2` | sus2 | 110 | 1300 | Common | 0(1) 2(9)*¹ 7(5)* | `sus2` | 5 |
| 15 | `sus9` | sus9 | 120 | 1400 | Common | 0(1) 2(9)*¹ 7(5)* | `sus9` |  |
| 16 | `b5` | b5 | 130 | 1500 | Common | 0(1) 4(3)* 6(#11/b5)* | `b5` | 53 |
| 17 | `#5` | #5 | 140 | 1600 | Common | 0(1) 4(3)* 8(#5/b13)* | `#5` |  |
| 18 | `add4` | add4 | 150 | 1700 | Common | 0(1) 4(3)* 5(11)* 7(5)* | `add4` | 70 |
| 19 | `7` | 7 | 160 | 1800 | Common | 0(1) 4(3)* 7(5)* 10(b7)* | `7` | 12 |
| 20 | `9` | 9 | 170 | 1900 | Common | 0(1) 2(9)* 4(3)* 7(5) 10(b7)* | `9` | 23 |
| 21 | `11` | 11 | 180 | 2000 | Common | 0(1) 2(9) 4(3)* 5(11)* 7(5) 10(b7)* | `11` | 31 |
| 22 | `13` | 13 | 190 | 2100 | Common | 0(1) 2(9) 4(3)* 5(11) 7(5) 9(6/13)* 10(b7)* | `13` | 33 |
| 23 | `m6` | minor6 | 200 | 2200 | Common | 0(1) 3(m3/#9)* 7(5)* 9(6/13)* | `m` `6` | 10 |
| 24 | `m7` | minor7 | 210 | 2300 | Common | 0(1) 3(m3/#9)* 7(5)* 10(b7)* | `m` `7` | 18 |
| 25 | `m9` | minor9 | 220 | 2400 | Common | 0(1) 2(9)* 3(m3/#9)* 7(5) 10(b7)* | `m` `9` | 26 |
| 26 | `m11` | minor11 | 230 | 2500 | Common | 0(1) 2(9) 3(m3/#9)* 5(11)* 7(5) 10(b7)* | `m` `11` | 32 |
| 27 | `6/9` | 6/9 | 240 | 2600 | Common | 0(1) 2(9)* 4(3)* 7(5) 9(6/13)* | `6/9` | 8 |
| 28 | `m6/9` | minor6/9 | 250 | 2700 | Common | 0(1) 2(9)* 3(m3/#9)* 7(5) 9(6/13)* | `m` `6/9` |  |
| 29 | `dim7` | dim7 | 260 | 2800 | Common | 0(1) 3(m3/#9)* 6(#11/b5)* 9(6/13)* | `dim7` | 48 |
| 30 | `maj7` | major7 | 270 | 2900 | Common | 0(1) 4(3)* 7(5)* 11(7)* | `maj7` | 20 |
| 31 | `maj9` | major9 | 280 | 3000 | Common | 0(1) 2(9)* 4(3)* 7(5) 11(7)* | `maj9` | 25 |
| 32 | `maj13` | major13 | 290 | 3100 | Common | 0(1) 2(9) 4(3)* 7(5) 9(6/13)* 11(7)* | `maj13` | 35 |
| 33 | `m7b5` | minor7 b5 | 300 | 3200 | Common | 0(1) 3(m3/#9)* 6(#11/b5)* 10(b7)* | `m` `7` `b5` | 19 |
| 34 | `m9b5` | minor9 b5 | 310 | 3300 | Common | 0(1) 2(9)* 3(m3/#9)* 6(#11/b5)* 10(b7) | `m` `9` `b5` | 27 |
| 35 | `m11b5` | minor11 b5 | 320 | 3400 | Common | 0(1) 2(9) 3(m3/#9)* 5(11)* 6(#11/b5)* 10(b7)* | `m` `11` `b5` |  |
| 36 | `7sus4` | 7 sus4 | 330 | 3500 | Common | 0(1) 5(11)*¹ 7(5)* 10(b7)* | `7` `sus4` | 22 |
| 37 | `9sus4` | 9 sus4 | 340 | 3600 | Common | 0(1) 2(9)* 5(11)*¹ 7(5)* 10(b7) | `9` `sus4` | 29 |
| 38 | `13sus4` | 13 sus4 | 350 | 3700 | Common | 0(1) 2(9) 5(11)*¹ 7(5)* 9(6/13)* 10(b7) | `13` `sus4` | 36 |
| 39 | `m_maj7` | minor major7 | 360 | 3800 | Common | 0(1) 3(m3/#9)* 7(5)* 11(7)* | `m` `maj7` | 2 |
| 40 | `m_maj9` | minor major9 | 370 | 3900 | Common | 0(1) 2(9)* 3(m3/#9)* 7(5) 11(7)* | `m` `maj9` | 28 |
| 41 | `7#5` | 7 #5 | 380 | 4000 | Common | 0(1) 4(3)* 8(#5/b13)* 10(b7)* | `7` `#5` |  |
| 42 | `7#11` | 7 #11 | 390 | 4100 | Common | 0(1) 4(3)* 6(#11/b5)* 7(5) 10(b7)* | `7` `#11` | 17 |
| 43 | `7b5` | 7 b5 | 400 | 4200 | Common | 0(1) 4(3)* 6(#11/b5)* 10(b7)* | `7` `b5` | 13 |
| 44 | `7b13` | 7 b13 | 410 | 4300 | Common | 0(1) 4(3)* 7(5) 8(#5/b13)* 10(b7)* | `7` `b13` | 62 |
| 45 | `7b9` | 7 b9 | 420 | 4400 | Common | 0(1) 1(b9)* 4(3)* 7(5) 10(b7)* | `7` `b9` | 14 |
| 46 | `7#9` | 7 #9 | 430 | 4500 | Common | 0(1) 3(m3/#9)* 4(3)* 7(5) 10(b7)* | `7` `#9` | 15 |
| 47 | `aug7` | aug7 | 440 | 4600 | Common | 0(1) 4(3)* 8(#5/b13)* 10(b7)* | `aug` `7` | 38,43 |
| 48 | `aug9` | aug9 | 450 | 4700 | Common | 0(1) 2(9)* 4(3) 8(#5/b13)* 10(b7)* | `aug` `9` | 41,46 |
| 49 | `#11` | #11 | 460 | 4800 | Common | 0(1) 4(3)* 6(#11/b5)* 7(5)* | `#11` | 54,71 |
| 50 | `b9` | b9 | 470 | 4900 | Common | 0(1) 1(b9)* 4(3)* 7(5) | `b9` |  |
| 51 | `#9` | #9 | 7300 | 5000 | Common | 0(1) 3(m3/#9)* 4(3)* 7(5) | `#9` |  |
| 52 | `b13` | b13 | 760 | 5100 | Common | 0(1) 4(3)* 7(5) 8(#5/b13)* | `b13` |  |
| 53 | `b6` | b6 | 7430 | 5200 | Common | 0(1) 4(3)* 7(5) 8(#5/b13)* | `b6` |  |
| 54 | `9#5` | 9 #5 | 480 | 5300 | Common | 0(1) 2(9)* 4(3)* 8(#5/b13)* 10(b7) | `9` `#5` | 69 |
| 55 | `9#11` | 9 #11 | 490 | 5400 | Common | 0(1) 2(9)* 4(3)* 6(#11/b5)* 7(5) 10(b7) | `9` `#11` | 68 |
| 56 | `9b5` | 9 b5 | 500 | 5500 | Common | 0(1) 2(9)* 4(3)* 6(#11/b5)* 10(b7) | `9` `b5` | 24 |
| 57 | `9b13` | 9 b13 | 510 | 5600 | Common | 0(1) 2(9)* 4(3)* 7(5) 8(#5/b13)* 10(b7) | `9` `b13` | 67 |
| 58 | `7omit3` | 7 omit3 | 530 | 5700 | Common | 0(1) 7(5)* 10(b7)* | `7` `omit3` | 65 |
| 59 | `7omit5` | 7 omit5 | 540 | 5800 | Common | 0(1) 4(3)* 10(b7)* | `7` `omit5` |  |
| 60 | `9omit3` | 9 omit3 | 550 | 5900 | Common | 0(1) 2(9)* 7(5) 10(b7)* | `9` `omit3` |  |
| 61 | `9omit5` | 9 omit5 | 560 | 6000 | Common | 0(1) 2(9)* 4(3)* 10(b7)* | `9` `omit5` |  |
| 62 | `7sus2` | 7 sus2 | 570 | 6100 | Common | 0(1) 2(9)*¹ 7(5) 10(b7)* | `7` `sus2` |  |
| 63 | `7sus9` | 7 sus9 | 580 | 6200 | Common | 0(1) 2(9)*¹ 7(5) 10(b7)* | `7` `sus9` |  |
| 64 | `m13` | minor13 | 590 | 6300 | Common | 0(1) 2(9) 3(m3/#9)* 5(11) 7(5) 9(6/13)* 10(b7)* | `m` `13` | 34 |
| 65 | `m7#5` | minor7 #5 | 600 | 6400 | Common | 0(1) 3(m3/#9)* 8(#5/b13)* 10(b7)* | `m` `7` `#5` | 81 |
| 66 | `m9#5` | minor9 #5 | 610 | 6500 | MoreMin | 0(1) 2(9)* 3(m3/#9)* 8(#5/b13)* 10(b7)* | `m` `9` `#5` |  |
| 67 | `maj_omit3` | omit3 | 620 | 6600 | Common | 0(1) 7(5)* | `omit3` | 4 |
| 68 | `maj_omit5` | omit5 | 630 | 6700 | Common | 0(1) 4(3)* | `omit5` |  |
| 69 | `m_omit5` | minor omit5 | 640 | 6800 | Common | 0(1) 3(m3/#9)* | `m` `omit5` |  |
| 70 | `7alt` | 7 altered | 520 | 6900 | Dom7 | 0(1) 1(b9)¹ 3(m3/#9)*¹ 4(3)* 6(#11/b5) 7(5) 8(#5/b13)* 10(b7) | `7` `alt` |  |
| 71 | `#11omit3` | #11 omit3 | 650 | 7000 | Other | 0(1) 6(#11/b5)* 7(5) | `#11` `omit3` |  |
| 72 | `6add9` | 6 add9 | 660 | 7100 | MoreMaj | 0(1) 2(9)* 4(3)* 7(5) 9(6/13)* | `6` `add9` |  |
| 73 | `6add2` | 6 add2 | 670 | 7200 | MoreMaj | 0(1) 2(9)* 4(3)* 7(5) 9(6/13)* | `6` `add2` |  |
| 74 | `6add4` | 6 add4 | 680 | 7300 | MoreMaj | 0(1) 4(3)* 5(11)* 7(5) 9(6/13)* | `6` `add4` |  |
| 75 | `6b9` | 6 b9 | 7100 | 7400 | MoreMaj | 0(1) 1(b9)* 4(3)* 7(5) 9(6/13)* | `6` `b9` |  |
| 76 | `#4` | #4 | 7170 | 7500 | Other | 0(1) 4(3)* 6(#11/b5)*¹ 7(5) | `#4` |  |
| 77 | `b5sus4` | b5 sus4 | 7500 | 7600 | Other | 0(1) 5(11)*¹ 6(#11/b5)* | `b5` `sus4` |  |
| 78 | `#5sus4` | #5 sus4 | 7530 | 7700 | Other | 0(1) 5(11)*¹ 8(#5/b13)* | `#5` `sus4` |  |
| 79 | `b9sus4` | b9 sus4 | 7510 | 7800 | Other | 0(1) 1(b9)* 5(11)*¹ 7(5) | `b9` `sus4` |  |
| 80 | `#9sus4` | #9 sus4 | 7520 | 7900 | Other | 0(1) 3(m3/#9)* 5(11)*¹ 7(5) | `#9` `sus4` |  |
| 81 | `#11sus2` | #11 sus2 | 7180 | 8000 | Other | 0(1) 2(9)* 6(#11/b5)* 7(5) | `#11` `sus2` |  |
| 82 | `#11sus9` | #11 sus9 | 7190 | 8100 | Other | 0(1) 2(9)* 6(#11/b5)* 7(5) | `#11` `sus9` |  |
| 83 | `#4sus2` | #4 sus2 | 7200 | 8200 | Other | 0(1) 2(9)* 6(#11/b5)* 7(5) | `#4` `sus2` |  |
| 84 | `#4sus9` | #4 sus9 | 7210 | 8300 | Other | 0(1) 2(9)* 6(#11/b5)* 7(5) | `#4` `sus9` |  |
| 85 | `b13sus4` | b13 sus4 | 7540 | 8400 | Other | 0(1) 5(11)* 8(#5/b13)* | `b13` `sus4` | 59 |
| 86 | `b6sus4` | b6 sus4 | 7550 | 8500 | Other | 0(1) 5(11)* 8(#5/b13)* | `b6` `sus4` | 59 |
| 87 | `5#11` | 5 #11 | 690 | 8600 | Other | 0(1) 6(#11/b5)* 7(5)* | `5` `#11` | 59 |
| 88 | `5b13` | 5 b13 | 700 | 8700 | Other | 0(1) 7(5)* 8(#5/b13)* | `5` `b13` |  |
| 89 | `5add9` | 5 add9 | 710 | 8800 | Other | 0(1) 2(9)*¹ 7(5)* | `5` `add9` |  |
| 90 | `5add2` | 5 add2 | 720 | 8900 | Other | 0(1) 2(9)*¹ 7(5)* | `5` `add2` |  |
| 91 | `5add6/9` | 5 add6/9 | 730 | 9000 | Other | 0(1) 2(9)* 7(5)* 9(6/13)* | `5` `add6/9` | 58 |
| 92 | `5add11add9` | 5 add11 add9 | 740 | 9100 | Other | 0(1) 2(9)* 5(11)* 7(5)* | `5` `add11` `add9` |  |
| 93 | `5add4add2` | 5 add4 add2 | 750 | 9200 | Other | 0(1) 2(9)* 5(11)* 7(5)* | `5` `add4` `add2` |  |
| 94 | `sus2/4` | sus 2 and 4 | 7150 | 9300 | Other | 0(1) 2(9)* 5(11)* 7(5) | `sus2/4` |  |
| 95 | `#11add9` | #11 add9 | 4900 | 9400 | MoreMaj | 0(1) 2(9)* 6(#11/b5)* 7(5) | `#11` `add9` |  |
| 96 | `#11add2` | #11 add2 | 4920 | 9500 | MoreMaj | 0(1) 2(9)* 6(#11/b5)* 7(5) | `#11` `add2` |  |
| 97 | `maj7#11` | major7 #11 | 780 | 9600 | Common | 0(1) 4(3)* 6(#11/b5)* 7(5) 11(7)* | `maj7` `#11` | 21 |
| 98 | `maj7#5` | major7 #5 | 790 | 9700 | Common | 0(1) 4(3)* 8(#5/b13)* 11(7)* | `maj7` `#5` | 49 |
| 99 | `maj7b5` | major7 b5 | 1610 | 9800 | Common | 0(1) 4(3)* 6(#11/b5)* 11(7)* | `maj7` `b5` | 73 |
| 100 | `maj9#11` | major9 #11 | 800 | 9900 | Common | 0(1) 2(9)* 4(3)* 6(#11/b5)* 7(5) 11(7)* | `maj9` `#11` | 74 |
| 101 | `maj9#5` | major9 #5 | 810 | 10000 | Common | 0(1) 2(9) 4(3)* 8(#5/b13)* 11(7)* | `maj9` `#5` |  |
| 102 | `maj9b5` | major9 b5 | 820 | 10100 | Common | 0(1) 2(9)* 4(3)* 6(#11/b5)* 11(7)* | `maj9` `b5` |  |
| 103 | `maj13#11` | major13 #11 | 830 | 10200 | Common | 0(1) 2(9) 4(3)* 6(#11/b5)* 7(5) 9(6/13)* 11(7)* | `maj13` `#11` |  |
| 104 | `maj13#5` | major13 #5 | 840 | 10300 | Common | 0(1) 2(9) 4(3)* 8(#5/b13)* 9(6/13)* 11(7)* | `maj13` `#5` |  |
| 105 | `maj13b5` | major13 b5 | 850 | 10400 | Common | 0(1) 2(9) 4(3)* 6(#11/b5)* 9(6/13)* 11(7)* | `maj13` `b5` |  |
| 106 | `maj7sus4` | major7 sus4 | 860 | 10500 | Common | 0(1) 5(11)*¹ 7(5) 11(7)* | `maj7` `sus4` |  |
| 107 | `maj7sus2` | major7 sus2 | 870 | 10600 | Common | 0(1) 2(9)*¹ 7(5) 11(7)* | `maj7` `sus2` |  |
| 108 | `maj7sus9` | major7 sus9 | 880 | 10700 | Common | 0(1) 2(9)*¹ 7(5) 11(7)* | `maj7` `sus9` |  |
| 109 | `maj9sus4` | major9 sus4 | 890 | 10800 | Common | 0(1) 2(9)* 5(11)* 7(5) 11(7)* | `maj9` `sus4` |  |
| 110 | `maj13sus4` | major13 sus4 | 900 | 10900 | Common | 0(1) 2(9) 5(11)*¹ 7(5) 9(6/13)* 11(7)* | `maj13` `sus4` |  |
| 111 | `maj13sus2` | major13 sus2 | 910 | 11000 | Common | 0(1) 2(9)*¹ 7(5) 9(6/13)* 11(7)* | `maj13` `sus2` |  |
| 112 | `maj13sus9` | major13 sus9 | 920 | 11100 | Common | 0(1) 2(9)*¹ 7(5) 9(6/13)* 11(7)* | `maj13` `sus9` |  |
| 113 | `m_#5` | minor #5 | 7140 | 11200 | MoreMin | 0(1) 3(m3/#9)* 8(#5/b13)* | `m` `#5` |  |
| 114 | `m_#11` | minor #11 | 7220 | 11300 | MoreMin | 0(1) 3(m3/#9)* 6(#11/b5)*¹ 7(5) | `m` `#11` |  |
| 115 | `m_b5` | minor b5 | 7230 | 11400 | MoreMin | 0(1) 3(m3/#9)* 6(#11/b5)*¹ | `m` `b5` |  |
| 116 | `m_add9` | minor add9 | 930 | 11500 | Common | 0(1) 2(9)* 3(m3/#9)* 7(5)* | `m` `add9` | 3 |
| 117 | `m_add2` | minor add2 | 940 | 11600 | Common | 0(1) 2(9)* 3(m3/#9)* 7(5)* | `m` `add2` | 77 |
| 118 | `m_add4` | minor add4 | 950 | 11700 | Common | 0(1) 3(m3/#9)* 5(11)* 7(5)* | `m` `add4` | 78 |
| 119 | `13#11` | 13 #11 | 960 | 11800 | Common | 0(1) 2(9) 4(3) 6(#11/b5)* 7(5) 9(6/13)* 10(b7)* | `13` `#11` | 56 |
| 120 | `13#5` | 13 #5 | 970 | 11900 | Common | 0(1) 2(9)* 4(3)* 5(11) 8(#5/b13)* 9(6/13)* 10(b7)* | `13` `#5` | 75 |
| 121 | `13b5` | 13 b5 | 980 | 12000 | Common | 0(1) 2(9) 4(3)* 5(11) 6(#11/b5)* 9(6/13)* 10(b7) | `13` `b5` | 76 |
| 122 | `13b9` | 13 b9 | 990 | 12100 | Common | 0(1) 1(b9)* 4(3) 5(11) 7(5) 9(6/13)* 10(b7)* | `13` `b9` | 55 |
| 123 | `13#9` | 13 #9 | 1000 | 12200 | Common | 0(1) 3(m3/#9)* 4(3)* 7(5) 9(6/13)* 10(b7)* | `13` `#9` |  |
| 124 | `13sus2` | 13 sus2 | 1010 | 12300 | Common | 0(1) 2(9)*¹ 5(11) 7(5) 9(6/13)* 10(b7)* | `13` `sus2` | 57 |
| 125 | `13sus9` | 13 sus9 | 1020 | 12400 | Common | 0(1) 2(9)*¹ 5(11) 7(5) 9(6/13)* 10(b7)* | `13` `sus9` |  |
| 126 | `aug7b9` | aug7 b9 | 1030 | 12500 | Common | 0(1) 1(b9) 4(3)* 8(#5/b13)* 10(b7)* | `aug` `7` `b9` | 39,44 |
| 127 | `aug7#9` | aug7 #9 | 1040 | 12600 | Common | 0(1) 3(m3/#9) 4(3)* 8(#5/b13)* 10(b7)* | `aug` `7` `#9` | 40,45 |
| 128 | `7sus4omit5` | 7 sus4 omit5 | 1060 | 12700 | Dom7 | 0(1) 5(11)* 10(b7)* | `7` `sus4` `omit5` |  |
| 129 | `7sus2/4` | 7 sus 2 and 4 | 7160 | 12800 | Dom7 | 0(1) 2(9)* 5(11)* 7(5) 10(b7)* | `7` `sus2/4` |  |
| 130 | `9sus4omit5` | 9 sus4 omit5 | 7110 | 12900 | Dom9 | 0(1) 2(9)* 5(11)* 10(b7)* | `9` `sus4` `omit5` |  |
| 131 | `13sus4omit5` | 13 sus4 omit5 | 7120 | 13000 | Dom13 | 0(1) 5(11)* 9(6/13)* 10(b7)* | `13` `sus4` `omit5` |  |
| 132 | `7add9` | 7 add9 | 7480 | 13100 | Dom7 | 0(1) 2(9)* 4(3)* 7(5) 10(b7)* | `7` `add9` |  |
| 133 | `7add2` | 7 add2 | 7490 | 13200 | Dom7 | 0(1) 2(9)* 4(3)* 7(5) 10(b7)* | `7` `add2` |  |
| 134 | `7add4` | 7 add4 | 1070 | 13300 | Dom7 | 0(1) 4(3)* 5(11)* 7(5) 10(b7)* | `7` `add4` | 61 |
| 135 | `7add11` | 7 add11 | 3320 | 13400 | Dom7 | 0(1) 4(3)* 5(11)* 7(5) 10(b7)* | `7` `add11` |  |
| 136 | `7add13` | 7 add13 | 1120 | 13500 | Dom7 | 0(1) 4(3)* 7(5) 9(6/13)* 10(b7)* | `7` `add13` | 60 |
| 137 | `9add4` | 9 add4 | 1080 | 13600 | Dom9 | 0(1) 2(9)* 4(3)* 5(11)* 7(5) 10(b7)* | `9` `add4` |  |
| 138 | `9add11` | 9 add11 | 3330 | 13700 | Dom9 | 0(1) 2(9)* 4(3)* 5(11)* 7(5) 10(b7)* | `9` `add11` |  |
| 139 | `9add13` | 9 add13 | 3340 | 13800 | Dom9 | 0(1) 2(9)* 4(3)* 7(5) 9(6/13)* 10(b7)* | `9` `add13` |  |
| 140 | `11add9` | 11 add9 | 3350 | 13900 | Dom9 | 0(1) 2(9)* 4(3)* 5(11)* 7(5) 10(b7)* | `11` `add9` |  |
| 141 | `11add2` | 11 add2 | 3360 | 14000 | Dom9 | 0(1) 2(9)* 4(3)* 5(11)* 7(5) 10(b7)* | `11` `add2` |  |
| 142 | `11add13` | 11 add13 | 3370 | 14100 | Dom9 | 0(1) 4(3)* 5(11)* 7(5) 9(6/13)* 10(b7)* | `11` `add13` |  |
| 143 | `13add9` | 13 add9 | 1090 | 14200 | Dom13 | 0(1) 2(9)* 4(3)* 7(5) 9(6/13)* 10(b7)* | `13` `add9` |  |
| 144 | `13add2` | 13 add2 | 1100 | 14300 | Dom13 | 0(1) 2(9)* 4(3)* 7(5) 9(6/13)* 10(b7)* | `13` `add2` |  |
| 145 | `13add4` | 13 add4 | 1110 | 14400 | Dom13 | 0(1) 4(3)* 5(11)* 7(5) 9(6/13)* 10(b7)* | `13` `add4` |  |
| 146 | `13add11` | 13 add11 | 3380 | 14500 | Dom13 | 0(1) 4(3)* 5(11)* 7(5) 9(6/13)* 10(b7)* | `13` `add11` |  |
| 147 | `maj7add4` | major7 add4 | 1130 | 14600 | Common | 0(1) 4(3)* 5(11)* 7(5) 11(7)* | `maj7` `add4` |  |
| 148 | `aug11` | aug11 | 1140 | 14700 | Other | 0(1) 2(9) 4(3)* 5(11)* 8(#5/b13)* 10(b7) | `aug` `11` |  |
| 149 | `aug13` | aug13 | 1150 | 14800 | Other | 0(1) 2(9) 4(3)* 5(11) 8(#5/b13)* 9(6/13)* 10(b7) | `aug` `13` |  |
| 150 | `13omit3` | 13 omit3 | 1160 | 14900 | Dom13 | 0(1) 2(9) 7(5) 9(6/13)* 10(b7)* | `13` `omit3` |  |
| 151 | `13omit5` | 13 omit5 | 1170 | 15000 | Dom13 | 0(1) 2(9) 4(3)* 9(6/13)* 10(b7)* | `13` `omit5` |  |
| 152 | `m6b9` | minor6 b9 | 1180 | 15100 | MoreMin | 0(1) 1(b9)* 3(m3/#9)* 7(5) 9(6/13)* | `m` `6` `b9` |  |
| 153 | `m6omit5` | minor6 omit5 | 1190 | 15200 | MoreMin | 0(1) 3(m3/#9)* 9(6/13)* | `m` `6` `omit5` |  |
| 154 | `m7b9` | minor7 b9 | 1200 | 15300 | MoreMin | 0(1) 1(b9)* 3(m3/#9)* 7(5) 10(b7)* | `m` `7` `b9` |  |
| 155 | `m7add4` | minor7 add4 | 1210 | 15400 | MoreMin | 0(1) 3(m3/#9)* 5(11)* 7(5)* 10(b7)* | `m` `7` `add4` | 79 |
| 156 | `m7add9` | minor7 add9 | 7560 | 15500 | MoreMin | 0(1) 2(9)* 3(m3/#9)* 7(5)* 10(b7)* | `m` `7` `add9` |  |
| 157 | `m7add2` | minor7 add2 | 7570 | 15600 | MoreMin | 0(1) 2(9)* 3(m3/#9)* 7(5)* 10(b7)* | `m` `7` `add2` |  |
| 158 | `m7add11` | minor7 add11 | 1220 | 15700 | MoreMin | 0(1) 3(m3/#9)* 5(11)* 7(5)* 10(b7)* | `m` `7` `add11` |  |
| 159 | `m7omit5` | minor7 omit5 | 1230 | 15800 | MoreMin | 0(1) 3(m3/#9)* 10(b7)* | `m` `7` `omit5` | 79 |
| 160 | `m7add13` | minor7 add13 | 1240 | 15900 | MoreMin | 0(1) 3(m3/#9)* 7(5) 9(6/13)* 10(b7)* | `m` `7` `add13` |  |
| 161 | `m9add4` | minor9 add4 | 1250 | 16000 | MoreMin | 0(1) 2(9)* 3(m3/#9)* 5(11)* 7(5)* 10(b7)* | `m` `9` `add4` | 80 |
| 162 | `m9add11` | minor9 add11 | 7580 | 16100 | MoreMin | 0(1) 2(9)* 3(m3/#9)* 5(11)* 7(5) 10(b7)* | `m` `9` `add11` |  |
| 163 | `m9add13` | minor9 add13 | 7590 | 16200 | MoreMin | 0(1) 2(9)* 3(m3/#9)* 7(5) 9(6/13)* 10(b7)* | `m` `9` `add13` |  |
| 164 | `m9omit5` | minor9 omit5 | 1260 | 16300 | MoreMin | 0(1) 2(9)* 3(m3/#9)* 10(b7)* | `m` `9` `omit5` |  |
| 165 | `m11b9` | minor11 b9 | 1270 | 16400 | MoreMin | 0(1) 1(b9)* 3(m3/#9)* 5(11)* 7(5) 10(b7)* | `m` `11` `b9` |  |
| 166 | `m11omit5` | minor11 omit5 | 2500 | 16500 | MoreMin | 0(1) 3(m3/#9)* 5(11)* 10(b7)* | `m` `11` `omit5` |  |
| 167 | `m11add9` | minor11 add9 | 7600 | 16600 | MoreMin | 0(1) 2(9)* 3(m3/#9)* 5(11)* 7(5) 10(b7)* | `m` `11` `add9` |  |
| 168 | `m11add13` | minor11 add13 | 7610 | 16700 | MoreMin | 0(1) 3(m3/#9)* 5(11)* 7(5) 9(6/13)* 10(b7)* | `m` `11` `add13` |  |
| 169 | `m13b9` | minor13 b9 | 1280 | 16800 | MoreMin | 0(1) 1(b9)* 3(m3/#9)* 7(5) 9(6/13)* 10(b7)* | `m` `13` `b9` |  |
| 170 | `m13omit5` | minor13 omit5 | 1290 | 16900 | MoreMin | 0(1) 3(m3/#9)* 9(6/13)* 10(b7)* | `m` `13` `omit5` |  |
| 171 | `m13add9` | minor13 add9 | 7620 | 17000 | MoreMin | 0(1) 2(9)* 3(m3/#9)* 7(5) 9(6/13)* 10(b7)* | `m` `13` `add9` |  |
| 172 | `m13add11` | minor13 add11 | 7630 | 17100 | MoreMin | 0(1) 3(m3/#9)* 5(11)* 7(5) 9(6/13)* 10(b7)* | `m` `13` `add11` |  |
| 173 | `m13b5` | minor13 b5 | 1300 | 17200 | MoreMin | 0(1) 2(9) 3(m3/#9)* 5(11) 6(#11/b5)* 9(6/13)* 10(b7)* | `m` `13` `b5` |  |
| 174 | `m13#5` | minor13 #5 | 1310 | 17300 | MoreMin | 0(1) 2(9) 3(m3/#9)* 5(11) 8(#5/b13)* 9(6/13)* 10(b7)* | `m` `13` `#5` |  |
| 175 | `m6add9` | minor6 add9 | 1320 | 17400 | MoreMin | 0(1) 2(9)* 3(m3/#9)* 7(5) 9(6/13)* | `m` `6` `add9` | 11 |
| 176 | `m6add2` | minor6 add2 | 1330 | 17500 | MoreMin | 0(1) 2(9)* 3(m3/#9)* 7(5) 9(6/13)* | `m` `6` `add2` |  |
| 177 | `maj7omit3` | major7 omit3 | 1340 | 17600 | MoreMaj | 0(1) 7(5) 11(7)* | `maj7` `omit3` |  |
| 178 | `maj7omit5` | major7 omit5 | 1350 | 17700 | MoreMaj | 0(1) 4(3)* 11(7)* | `maj7` `omit5` |  |
| 179 | `maj9omit3` | major9 omit3 | 1360 | 17800 | MoreMaj | 0(1) 2(9)* 7(5) 11(7)* | `maj9` `omit3` |  |
| 180 | `maj9omit5` | major9 omit5 | 1370 | 17900 | MoreMaj | 0(1) 2(9)* 4(3)* 11(7)* | `maj9` `omit5` |  |
| 181 | `maj13omit3` | major13 omit3 | 1380 | 18000 | MoreMaj | 0(1) 2(9) 7(5) 9(6/13)* 11(7)* | `maj13` `omit3` |  |
| 182 | `maj13omit5` | major13 omit5 | 1390 | 18100 | MoreMaj | 0(1) 2(9) 4(3)* 9(6/13)* 11(7)* | `maj13` `omit5` |  |
| 183 | `11#5` | 11 #5 | 1400 | 18200 | Common | 0(1) 2(9) 4(3)* 5(11)* 8(#5/b13)* 10(b7) | `11` `#5` |  |
| 184 | `11b5` | 11 b5 | 1410 | 18300 | Common | 0(1) 2(9) 4(3)* 5(11)* 6(#11/b5)* 10(b7) | `11` `b5` |  |
| 185 | `11b13` | 11 b13 | 1420 | 18400 | Common | 0(1) 2(9) 4(3)* 5(11)* 7(5) 8(#5/b13)* 10(b7) | `11` `b13` |  |
| 186 | `11b9` | 11 b9 | 1430 | 18500 | Common | 0(1) 1(b9)* 4(3)* 5(11)* 7(5) 10(b7) | `11` `b9` |  |
| 187 | `11#9` | 11 #9 | 1440 | 18600 | Common | 0(1) 3(m3/#9)* 4(3)* 5(11)* 7(5) 10(b7) | `11` `#9` |  |
| 188 | `6omit3` | 6 omit3 | 1450 | 18700 | Other | 0(1) 7(5) 9(6/13)* | `6` `omit3` |  |
| 189 | `6sus4` | 6 sus4 | 7130 | 18800 | Other | 0(1) 5(11)* 7(5) 9(6/13)* | `6` `sus4` |  |
| 190 | `6sus2` | 6 sus2 | 1460 | 18900 | Other | 0(1) 2(9)* 7(5) 9(6/13)* | `6` `sus2` |  |
| 191 | `6sus9` | 6 sus9 | 1470 | 19000 | Other | 0(1) 2(9)* 7(5) 9(6/13)* | `6` `sus9` |  |
| 192 | `6/9sus4` | 6/9 sus4 | 1480 | 19100 | Other | 0(1) 2(9)* 5(11)*¹ 7(5) 9(6/13)* | `6/9` `sus4` |  |
| 193 | `6/9omit3` | 6/9 omit3 | 1490 | 19200 | Other | 0(1) 2(9)* 7(5) 9(6/13)* | `6/9` `omit3` |  |
| 194 | `6/9b5` | 6/9 b5 | 1500 | 19300 | Other | 0(1) 2(9)* 4(3)* 6(#11/b5)* 9(6/13)* | `6/9` `b5` |  |
| 195 | `6/9#11` | 6/9 #11 | 1510 | 19400 | Other | 0(1) 2(9)* 4(3)* 6(#11/b5)* 7(5) 9(6/13)* | `6/9` `#11` |  |
| 196 | `6add9sus4` | 6 add9 sus4 | 1520 | 19500 | Other | 0(1) 2(9)* 5(11)*¹ 7(5) 9(6/13)* | `6` `add9` `sus4` |  |
| 197 | `6add2sus4` | 6 add2 sus4 | 1530 | 19600 | Other | 0(1) 2(9)* 5(11)*¹ 7(5) 9(6/13)* | `6` `add2` `sus4` |  |
| 198 | `6b5` | 6 b5 | 1540 | 19700 | Common | 0(1) 4(3)* 6(#11/b5)* 9(6/13)* | `6` `b5` |  |
| 199 | `6#11` | 6 #11 | 1550 | 19800 | Common | 0(1) 4(3)* 6(#11/b5)* 7(5) 9(6/13)* | `6` `#11` |  |
| 200 | `6b5add9` | 6 b5 add9 | 1560 | 19900 | Other | 0(1) 2(9)* 4(3)* 6(#11/b5)* 9(6/13)* | `6` `b5` `add9` |  |
| 201 | `6b5add2` | 6 b5 add2 | 1570 | 20000 | Other | 0(1) 2(9)* 4(3)* 6(#11/b5)* 9(6/13)* | `6` `b5` `add2` |  |
| 202 | `6#11add9` | 6 #11 add9 | 1580 | 20100 | Other | 0(1) 2(9)* 4(3)* 6(#11/b5)* 7(5) 9(6/13)* | `6` `#11` `add9` |  |
| 203 | `6#11add2` | 6 #11 add2 | 1590 | 20200 | Other | 0(1) 2(9)* 4(3)* 6(#11/b5)* 7(5) 9(6/13)* | `6` `#11` `add2` |  |
| 204 | `7b13b9` | 7 b13 b9 | 1600 | 20300 | Dom7 | 0(1) 1(b9) 4(3)* 7(5) 8(#5/b13)* 10(b7)* | `7` `b13` `b9` | 64 |
| 205 | `7#9#5` | 7 #9 #5 | 1050 | 20400 | Dom7 | 0(1) 3(m3/#9) 4(3)* 8(#5/b13)* 10(b7)* | `7` `#9` `#5` | 40 |
| 206 | `7#9b5` | 7 b5 #9 | 1620 | 20500 | Dom7 | 0(1) 3(m3/#9) 4(3)* 6(#11/b5)* 10(b7)* | `7` `b5` `#9` | 16 |
| 207 | `7b9#5` | 7 b9 #5 | 1630 | 20600 | Dom7 | 0(1) 1(b9) 4(3)* 8(#5/b13)* 10(b7)* | `7` `b9` `#5` | 39 |
| 208 | `7b9b5` | 7 b9 b5 | 1640 | 20700 | Dom7 | 0(1) 1(b9)* 4(3)* 6(#11/b5)* 10(b7)* | `7` `b9` `b5` |  |
| 209 | `7b13#11` | 7 b13 #11 | 1650 | 20800 | Dom7 | 0(1) 4(3)* 6(#11/b5)* 7(5) 8(#5/b13)* 10(b7)* | `7` `b13` `#11` |  |
| 210 | `7#11#5` | 7 #11 #5 | 1660 | 20900 | Dom7 | 0(1) 4(3)* 6(#11/b5)* 8(#5/b13)* 10(b7)* | `7` `#11` `#5` |  |
| 211 | `7#11b9` | 7 b9 #11 | 1670 | 21000 | Dom7 | 0(1) 1(b9)* 4(3) 6(#11/b5)* 7(5) 10(b7)* | `7` `b9` `#11` | 50 |
| 212 | `7#11#9` | 7 #9 #11 | 1680 | 21100 | Dom7 | 0(1) 3(m3/#9)* 4(3) 6(#11/b5)* 7(5) 10(b7)* | `7` `#9` `#11` | 51 |
| 213 | `7b13#9` | 7 #9 b13 | 1690 | 21200 | Dom7 | 0(1) 3(m3/#9)* 4(3)* 7(5) 8(#5/b13)* 10(b7) | `7` `#9` `b13` | 66 |
| 214 | `7b13b5` | 7 b13 b5 | 1700 | 21300 | Dom7 | 0(1) 4(3)* 6(#11/b5)* 8(#5/b13)* 10(b7)* | `7` `b13` `b5` |  |
| 215 | `7#5b5` | 7 #5 b5 | 1710 | 21400 | Dom7 | 0(1) 4(3)* 6(#11/b5)* 8(#5/b13)* 10(b7)* | `7` `#5` `b5` |  |
| 216 | `7#9b9` | 7 #9 b9 | 1720 | 21500 | Dom7 | 0(1) 1(b9)* 3(m3/#9)* 4(3)* 7(5) 10(b7)* | `7` `#9` `b9` |  |
| 217 | `9b13#11` | 9 b13 #11 | 1730 | 21600 | Dom9 | 0(1) 2(9)* 4(3) 6(#11/b5)* 7(5) 8(#5/b13)* 10(b7) | `9` `b13` `#11` |  |
| 218 | `9#11#5` | 9 #11 #5 | 1740 | 21700 | Dom9 | 0(1) 2(9)* 4(3)* 6(#11/b5)* 8(#5/b13)* 10(b7) | `9` `#11` `#5` |  |
| 219 | `9b13b5` | 9 b13 b5 | 1750 | 21800 | Dom9 | 0(1) 2(9)* 4(3)* 6(#11/b5)* 8(#5/b13)* 10(b7) | `9` `b13` `b5` |  |
| 220 | `9#5b5` | 9 #5 b5 | 1760 | 21900 | Dom9 | 0(1) 2(9)* 4(3)* 6(#11/b5)* 8(#5/b13)* 10(b7) | `9` `#5` `b5` |  |
| 221 | `11omit3` | 11 omit3 | 1770 | 22000 | Dom11 | 0(1) 2(9) 5(11)* 7(5) 10(b7)* | `11` `omit3` |  |
| 222 | `11omit5` | 11 omit5 | 1780 | 22100 | Dom11 | 0(1) 2(9) 4(3)* 5(11)* 10(b7)* | `11` `omit5` |  |
| 223 | `11#9b9` | 11 #9 b9 | 1790 | 22200 | Dom11 | 0(1) 1(b9)* 3(m3/#9)* 4(3)* 5(11)* 7(5) 10(b7) | `11` `#9` `b9` |  |
| 224 | `11b13#9` | 11 b13 #9 | 1800 | 22300 | Dom11 | 0(1) 3(m3/#9)* 4(3)* 5(11)* 7(5) 8(#5/b13)* 10(b7) | `11` `b13` `#9` |  |
| 225 | `11b13b9` | 11 b13 b9 | 1810 | 22400 | Dom11 | 0(1) 1(b9)* 4(3)* 5(11)* 7(5) 8(#5/b13)* 10(b7) | `11` `b13` `b9` |  |
| 226 | `11#9#5` | 11 #9 #5 | 1820 | 22500 | Dom11 | 0(1) 3(m3/#9)* 4(3)* 5(11)* 8(#5/b13)* 10(b7) | `11` `#9` `#5` |  |
| 227 | `11b9#5` | 11 b9 #5 | 1830 | 22600 | Dom11 | 0(1) 1(b9)* 4(3)* 5(11)* 8(#5/b13)* 10(b7) | `11` `b9` `#5` |  |
| 228 | `13#9b9` | 13 #9 b9 | 1840 | 22700 | Dom13 | 0(1) 1(b9)* 3(m3/#9)* 4(3)* 5(11) 7(5) 9(6/13)* 10(b7) | `13` `#9` `b9` |  |
| 229 | `13#9#5` | 13 #9 #5 | 1850 | 22800 | Dom13 | 0(1) 3(m3/#9)* 4(3)* 5(11) 8(#5/b13)* 9(6/13)* 10(b7) | `13` `#9` `#5` |  |
| 230 | `13#9b5` | 13 #9 b5 | 1860 | 22900 | Dom13 | 0(1) 3(m3/#9)* 4(3)* 5(11) 6(#11/b5)* 9(6/13)* 10(b7) | `13` `#9` `b5` |  |
| 231 | `13b9#5` | 13 b9 #5 | 1870 | 23000 | Dom13 | 0(1) 1(b9)* 4(3)* 5(11) 8(#5/b13)* 9(6/13)* 10(b7)* | `13` `b9` `#5` |  |
| 232 | `13b9b5` | 13 b9 b5 | 1880 | 23100 | Dom13 | 0(1) 1(b9)* 4(3)* 5(11) 6(#11/b5)* 9(6/13)* 10(b7) | `13` `b9` `b5` |  |
| 233 | `13#11#5` | 13 #11 #5 | 1890 | 23200 | Dom13 | 0(1) 2(9) 4(3)* 6(#11/b5)* 8(#5/b13)* 9(6/13)* 10(b7) | `13` `#11` `#5` |  |
| 234 | `13#11b9` | 13 #11 b9 | 1900 | 23300 | Dom13 | 0(1) 1(b9)* 4(3)* 6(#11/b5)* 7(5) 9(6/13)* 10(b7) | `13` `#11` `b9` |  |
| 235 | `13#11#9` | 13 #11 #9 | 1910 | 23400 | Dom13 | 0(1) 3(m3/#9)* 4(3)* 6(#11/b5)* 7(5) 9(6/13)* 10(b7) | `13` `#11` `#9` |  |
| 236 | `13#5b5` | 13 #5 b5 | 1920 | 23500 | Dom13 | 0(1) 2(9) 4(3)* 5(11) 6(#11/b5)* 8(#5/b13)* 9(6/13)* 10(b7) | `13` `#5` `b5` |  |
| 237 | `7b13#11#9` | 7 b13 #11 #9 | 1930 | 23600 | Dom7 | 0(1) 3(m3/#9)* 4(3)* 6(#11/b5)* 7(5) 8(#5/b13)* 10(b7)* | `7` `b13` `#11` `#9` |  |
| 238 | `7b13#11b9` | 7 b13 #11 b9 | 1940 | 23700 | Dom7 | 0(1) 1(b9)* 4(3)* 6(#11/b5)* 7(5) 8(#5/b13)* 10(b7)* | `7` `b13` `#11` `b9` |  |
| 239 | `7b13#9b5` | 7 b13 #9 b5 | 1950 | 23800 | Dom7 | 0(1) 3(m3/#9)* 4(3)* 6(#11/b5)* 8(#5/b13)* 10(b7)* | `7` `b13` `#9` `b5` |  |
| 240 | `7b13b9b5` | 7 b13 b9 b5 | 1960 | 23900 | Dom7 | 0(1) 1(b9)* 4(3)* 6(#11/b5)* 8(#5/b13)* 10(b7)* | `7` `b13` `b9` `b5` |  |
| 241 | `7#11#9#5` | 7 #11 #9 #5 | 1970 | 24000 | Dom7 | 0(1) 3(m3/#9)* 4(3)* 6(#11/b5)* 8(#5/b13)* 10(b7)* | `7` `#11` `#9` `#5` |  |
| 242 | `7#11b9#5` | 7 #11 b9 #5 | 1980 | 24100 | Dom7 | 0(1) 1(b9)* 4(3)* 6(#11/b5)* 8(#5/b13)* 10(b7)* | `7` `#11` `b9` `#5` |  |
| 243 | `7#9#5b5` | 7 #9 #5 b5 | 1990 | 24200 | Dom7 | 0(1) 3(m3/#9)* 4(3)* 6(#11/b5)* 8(#5/b13)* 10(b7)* | `7` `#9` `#5` `b5` |  |
| 244 | `7b9#5b5` | 7 b9 #5 b5 | 2000 | 24300 | Dom7 | 0(1) 1(b9)* 4(3)* 6(#11/b5)* 8(#5/b13)* 10(b7)* | `7` `b9` `#5` `b5` |  |
| 245 | `7b13#9b9` | 7 b13 #9 b9 | 2010 | 24400 | Dom7 | 0(1) 1(b9)* 3(m3/#9)* 4(3)* 7(5) 8(#5/b13)* 10(b7)* | `7` `b13` `#9` `b9` |  |
| 246 | `7#11#9b9` | 7 #11 #9 b9 | 2020 | 24500 | Dom7 | 0(1) 1(b9)* 3(m3/#9)* 4(3) 6(#11/b5)* 7(5) 10(b7)* | `7` `#11` `#9` `b9` |  |
| 247 | `7#9b9#5` | 7 #9 b9 #5 | 2030 | 24600 | Dom7 | 0(1) 1(b9)* 3(m3/#9)* 4(3)* 8(#5/b13)* 10(b7) | `7` `#9` `b9` `#5` |  |
| 248 | `7#9b9b5` | 7 #9 b9 b5 | 2040 | 24700 | Dom7 | 0(1) 1(b9)* 3(m3/#9)* 4(3)* 6(#11/b5)* 10(b7) | `7` `#9` `b9` `b5` |  |
| 249 | `11b13#9b5` | 11 b13 #9 b5 | 2050 | 24800 | Dom11 | 0(1) 3(m3/#9)* 4(3) 5(11)* 6(#11/b5)* 8(#5/b13)* 10(b7) | `11` `b13` `#9` `b5` |  |
| 250 | `11b13b9b5` | 11 b13 b9 b5 | 2060 | 24900 | Dom11 | 0(1) 1(b9)* 4(3) 5(11)* 6(#11/b5)* 8(#5/b13)* 10(b7) | `11` `b13` `b9` `b5` |  |
| 251 | `11#9#5b5` | 11 #9 #5 b5 | 2070 | 25000 | Dom11 | 0(1) 3(m3/#9)* 4(3) 5(11)* 6(#11/b5)* 8(#5/b13)* 10(b7) | `11` `#9` `#5` `b5` |  |
| 252 | `11b9#5b5` | 11 b9 #5 b5 | 2080 | 25100 | Dom11 | 0(1) 1(b9)* 4(3) 5(11)* 6(#11/b5)* 8(#5/b13)* 10(b7) | `11` `b9` `#5` `b5` |  |
| 253 | `11b13#9b9` | 11 b13 #9 b9 | 2090 | 25200 | Dom11 | 0(1) 1(b9)* 3(m3/#9)* 4(3) 5(11)* 7(5) 8(#5/b13)* 10(b7) | `11` `b13` `#9` `b9` |  |
| 254 | `11#9b9#5` | 11 #9 b9 #5 | 2100 | 25300 | Dom11 | 0(1) 1(b9)* 3(m3/#9)* 4(3) 5(11)* 8(#5/b13)* 10(b7) | `11` `#9` `b9` `#5` |  |
| 255 | `11#9b9b5` | 11 #9 b9 b5 | 2110 | 25400 | Dom11 | 0(1) 1(b9)* 3(m3/#9)* 4(3) 5(11)* 6(#11/b5)* 10(b7) | `11` `#9` `b9` `b5` |  |
| 256 | `13#9#5b5` | 13 #9 #5 b5 | 2120 | 25500 | Dom13 | 0(1) 3(m3/#9)* 4(3) 5(11) 6(#11/b5)* 8(#5/b13)* 9(6/13)* 10(b7) | `13` `#9` `#5` `b5` |  |
| 257 | `13b9#5b5` | 13 b9 #5 b5 | 2130 | 25600 | Dom13 | 0(1) 1(b9)* 4(3) 5(11) 6(#11/b5)* 8(#5/b13)* 9(6/13)* 10(b7) | `13` `b9` `#5` `b5` |  |
| 258 | `13#9b9#5` | 13 #9 b9 #5 | 2140 | 25700 | Dom13 | 0(1) 1(b9)* 3(m3/#9)* 4(3) 5(11) 8(#5/b13)* 9(6/13)* 10(b7) | `13` `#9` `b9` `#5` |  |
| 259 | `13#9b9b5` | 13 #9 b9 b5 | 2150 | 25800 | Dom13 | 0(1) 1(b9)* 3(m3/#9)* 4(3) 5(11) 6(#11/b5)* 9(6/13)* 10(b7) | `13` `#9` `b9` `b5` |  |
| 260 | `7b13#11#9b9` | 7 b13 #11 #9 b9 | 4200 | 25900 | Dom7 | 0(1) 1(b9)*¹ 3(m3/#9)*¹ 4(3) 6(#11/b5)* 7(5) 8(#5/b13)* 10(b7) | `7` `b13` `#11` `#9` `b9` |  |
| 261 | `7#9b9#5b5` | 7 #9 b9 #5 b5 | 4210 | 26000 | Dom7 | 0(1) 1(b9)*¹ 3(m3/#9)*¹ 4(3) 6(#11/b5)* 8(#5/b13)* 10(b7) | `7` `#9` `b9` `#5` `b5` |  |
| 262 | `7#11#9b9#5` | 7 #11 #9 b9 #5 | 4220 | 26100 | Dom7 | 0(1) 1(b9)*¹ 3(m3/#9)*¹ 4(3) 6(#11/b5)* 8(#5/b13)* 10(b7) | `7` `#11` `#9` `b9` `#5` |  |
| 263 | `7b13#9b9b5` | 7 b13 #9 b9 b5 | 4230 | 26200 | Dom7 | 0(1) 1(b9)*¹ 3(m3/#9)*¹ 4(3) 6(#11/b5)* 8(#5/b13)* 10(b7) | `7` `#11` `#9` `b9` `b5` |  |
| 264 | `7#5omit3` | 7 #5 omit3 | 2160 | 26300 | Dom7 | 0(1) 8(#5/b13)* 10(b7)* | `7` `#5` `omit3` |  |
| 265 | `7b5omit3` | 7 b5 omit3 | 2170 | 26400 | Dom7 | 0(1) 6(#11/b5)* 10(b7)* | `7` `b5` `omit3` |  |
| 266 | `7#11omit3` | 7 #11 omit3 | 2180 | 26500 | Dom7 | 0(1) 6(#11/b5)* 7(5) 10(b7)* | `7` `#11` `omit3` |  |
| 267 | `7#11omit5` | 7 #11 omit5 | 2190 | 26600 | Dom7 | 0(1) 4(3)* 6(#11/b5)* 10(b7)* | `7` `#11` `omit5` |  |
| 268 | `7b9omit3` | 7 b9 omit3 | 2200 | 26700 | Dom7 | 0(1) 1(b9)* 7(5) 10(b7)* | `7` `b9` `omit3` |  |
| 269 | `7b9omit5` | 7 b9 omit5 | 2210 | 26800 | Dom7 | 0(1) 1(b9)* 4(3)* 10(b7)* | `7` `b9` `omit5` |  |
| 270 | `7#9omit3` | 7 #9 omit3 | 2220 | 26900 | Dom7 | 0(1) 3(m3/#9)* 7(5) 10(b7)* | `7` `#9` `omit3` |  |
| 271 | `7#9omit5` | 7 #9 omit5 | 2230 | 27000 | Dom7 | 0(1) 3(m3/#9)* 4(3)* 10(b7)* | `7` `#9` `omit5` |  |
| 272 | `9#5omit3` | 9 #5 omit3 | 2240 | 27100 | Dom9 | 0(1) 2(9)* 8(#5/b13)* 10(b7)* | `9` `#5` `omit3` |  |
| 273 | `9b5omit3` | 9 b5 omit3 | 2250 | 27200 | Dom9 | 0(1) 2(9)* 6(#11/b5)* 10(b7)* | `9` `b5` `omit3` |  |
| 274 | `9#11omit3` | 9 #11 omit3 | 2260 | 27300 | Dom9 | 0(1) 2(9)* 6(#11/b5)* 7(5) 10(b7)* | `9` `#11` `omit3` |  |
| 275 | `9#11omit5` | 9 #11 omit5 | 2270 | 27400 | Dom9 | 0(1) 2(9)* 4(3)* 6(#11/b5)* 10(b7)* | `9` `#11` `omit5` |  |
| 276 | `11#5omit3` | 11 #5 omit3 | 2280 | 27500 | Dom11 | 0(1) 2(9) 5(11)* 8(#5/b13)* 10(b7)* | `11` `#5` `omit3` |  |
| 277 | `11b5omit3` | 11 b5 omit3 | 2290 | 27600 | Dom11 | 0(1) 2(9) 5(11)* 6(#11/b5)* 10(b7)* | `11` `b5` `omit3` |  |
| 278 | `11b9omit3` | 11 b9 omit3 | 2300 | 27700 | Dom11 | 0(1) 1(b9)* 5(11)* 7(5) 10(b7)* | `11` `b9` `omit3` |  |
| 279 | `11b9omit5` | 11 b9 omit5 | 2310 | 27800 | Dom11 | 0(1) 1(b9)* 4(3)* 5(11)* 10(b7)* | `11` `b9` `omit5` |  |
| 280 | `11#9omit3` | 11 #9 omit3 | 2320 | 27900 | Dom11 | 0(1) 3(m3/#9)* 5(11)* 7(5) 10(b7)* | `11` `#9` `omit3` |  |
| 281 | `11#9omit5` | 11 #9 omit5 | 2330 | 28000 | Dom11 | 0(1) 3(m3/#9)* 4(3)* 5(11)* 10(b7)* | `11` `#9` `omit5` |  |
| 282 | `13#5omit3` | 13 #5 omit3 | 2340 | 28100 | Dom13 | 0(1) 2(9) 8(#5/b13)* 9(6/13)* 10(b7)* | `13` `#5` `omit3` |  |
| 283 | `13b5omit3` | 13 b5 omit3 | 2350 | 28200 | Dom13 | 0(1) 2(9) 6(#11/b5)* 9(6/13)* 10(b7)* | `13` `b5` `omit3` |  |
| 284 | `13#11omit3` | 13 #11 omit3 | 2360 | 28300 | Dom13 | 0(1) 2(9) 6(#11/b5)* 7(5) 9(6/13)* 10(b7)* | `13` `#11` `omit3` |  |
| 285 | `13#11omit5` | 13 #11 omit5 | 2370 | 28400 | Dom13 | 0(1) 2(9) 4(3)* 6(#11/b5)* 9(6/13)* 10(b7)* | `13` `#11` `omit5` |  |
| 286 | `13b9omit3` | 13 b9 omit3 | 2380 | 28500 | Dom13 | 0(1) 1(b9)* 7(5) 9(6/13)* 10(b7)* | `13` `b9` `omit3` |  |
| 287 | `13b9omit5` | 13 b9 omit5 | 2390 | 28600 | Dom13 | 0(1) 1(b9)* 4(3)* 9(6/13)* 10(b7)* | `13` `b9` `omit5` |  |
| 288 | `13#9omit3` | 13 #9 omit3 | 2400 | 28700 | Dom13 | 0(1) 3(m3/#9)* 7(5) 9(6/13)* 10(b7)* | `13` `#9` `omit3` |  |
| 289 | `13#9omit5` | 13 #9 omit5 | 2410 | 28800 | Dom13 | 0(1) 3(m3/#9)* 4(3)* 9(6/13)* 10(b7)* | `13` `#9` `omit5` |  |
| 290 | `m_maj11` | minor major11 | 2420 | 28900 | MoreMin | 0(1) 2(9) 3(m3/#9)* 5(11)* 7(5)* 11(7)* | `m` `maj11` |  |
| 291 | `m_maj13` | minor major13 | 2430 | 29000 | MoreMin | 0(1) 2(9) 3(m3/#9)* 5(11) 7(5) 9(6/13)* 11(7)* | `m` `maj13` |  |
| 292 | `aug_omit3` | aug omit3 | 2440 | 29100 | Other | 0(1) 8(#5/b13)* | `aug` `omit3` |  |
| 293 | `aug_maj7` | aug major7 | 2450 | 29200 | Other | 0(1) 4(3)* 8(#5/b13)* 11(7)* | `aug` `maj7` |  |
| 294 | `aug_maj9` | aug major9 | 2460 | 29300 | Other | 0(1) 2(9)* 4(3)* 8(#5/b13)* 11(7)* | `aug` `maj9` |  |
| 295 | `aug_maj11` | aug major11 | 2470 | 29400 | Other | 0(1) 2(9) 4(3)* 5(11)* 8(#5/b13)* 11(7)* | `aug` `maj11` |  |
| 296 | `aug_maj13` | aug major13 | 2480 | 29500 | Other | 0(1) 2(9) 4(3)* 5(11) 8(#5/b13)* 9(6/13)* 11(7)* | `aug` `maj13` |  |
| 297 | `halfdim9` | half-dim9 | 2490 | 29600 | Other | 0(1) 2(9)* 3(m3/#9)* 6(#11/b5)* 10(b7)* | `halfdim` `9` |  |
| 298 | `halfdim11` | half-dim11 | 2510 | 29700 | Other | 0(1) 2(9) 3(m3/#9)* 5(11)* 6(#11/b5)* 10(b7)* | `halfdim` `11` |  |
| 299 | `halfdim13` | half-dim13 | 2520 | 29800 | Other | 0(1) 2(9) 3(m3/#9)* 5(11) 6(#11/b5)* 9(6/13)* 10(b7)* | `halfdim` `13` |  |
| 300 | `dim_maj7` | dim major7 | 2530 | 29900 | Other | 0(1) 3(m3/#9)* 6(#11/b5)* 11(7)* | `dim` `maj7` |  |
| 301 | `dim_maj9` | dim major9 | 2540 | 30000 | Other | 0(1) 2(9)* 3(m3/#9)* 6(#11/b5)* 11(7)* | `dim` `maj9` |  |
| 302 | `dim_maj11` | dim major11 | 2550 | 30100 | Other | 0(1) 2(9) 3(m3/#9)* 5(11)* 6(#11/b5)* 11(7)* | `dim` `maj11` |  |
| 303 | `dim_maj13` | dim major13 | 2560 | 30200 | Other | 0(1) 2(9) 3(m3/#9)* 5(11) 6(#11/b5)* 9(6/13)* 11(7)* | `dim` `maj13` |  |
| 304 | `dim9` | dim9 | 2570 | 30300 | Other | 0(1) 2(9)* 3(m3/#9)* 6(#11/b5)* 9(6/13)* | `dim9` |  |
| 305 | `dim7_maj7` | dim7 major7 | 2580 | 30400 | Other | 0(1) 3(m3/#9)* 6(#11/b5)* 9(6/13)* 11(7)* | `dim7` `maj7` |  |
| 306 | `dim11` | dim11 | 2590 | 30500 | Other | 0(1) 2(9) 3(m3/#9)* 5(11)* 6(#11/b5)* 9(6/13)* | `dim11` |  |
| 307 | `dim13` | dim13 | 2600 | 30600 | Other | 0(1) 2(9) 3(m3/#9)* 5(11) 6(#11/b5)* 8(#5/b13)* 9(6/13)* | `dim13` |  |
| 308 | `dim13_maj7` | dim13 major7 | 2610 | 30700 | Other | 0(1) 2(9) 3(m3/#9)* 5(11) 6(#11/b5) 8(#5/b13)* 9(6/13)* 11(7)* | `dim13` `maj7` |  |
| 309 | `m_b13` | minor b13 | 770 | 30800 | MoreMin | 0(1) 3(m3/#9)* 7(5)* 8(#5/b13)* | `m` `b13` |  |
| 310 | `m_b6` | minor b6 | 7440 | 30900 | MoreMin | 0(1) 3(m3/#9)* 7(5)* 8(#5/b13)* | `m` `b6` | 9 |
| 311 | `maj7b13` | major7 b13 | 2620 | 31000 | Common | 0(1) 4(3)* 7(5) 8(#5/b13)* 11(7)* | `maj7` `b13` |  |
| 312 | `maj9b13` | major9 b13 | 2630 | 31100 | Common | 0(1) 2(9)* 4(3)* 7(5) 8(#5/b13)* 11(7)* | `maj9` `b13` |  |
| 313 | `maj7#11sus4` | major7 #11 sus4 | 2750 | 31200 | MoreMaj | 0(1) 5(11)*¹ 6(#11/b5)* 7(5) 11(7)* | `maj7` `#11` `sus4` |  |
| 314 | `maj7#11omit3` | major7 #11 omit3 | 2760 | 31300 | MoreMaj | 0(1) 6(#11/b5)* 7(5) 11(7)* | `maj7` `#11` `omit3` |  |
| 315 | `maj7#11omit5` | major7 #11 omit5 | 2770 | 31400 | MoreMaj | 0(1) 6(#11/b5)* 7(5) 11(7)* | `maj7` `#11` `omit5` |  |
| 316 | `maj7#5sus4` | major7 #5 sus4 | 2780 | 31500 | MoreMaj | 0(1) 5(11)*¹ 8(#5/b13)* 11(7)* | `maj7` `#5` `sus4` |  |
| 317 | `maj7#5omit3` | major7 #5 omit3 | 2790 | 31600 | MoreMaj | 0(1) 8(#5/b13)* 11(7)* | `maj7` `#5` `omit3` |  |
| 318 | `maj7b5sus4` | major7 b5 sus4 | 2800 | 31700 | MoreMaj | 0(1) 5(11)*¹ 6(#11/b5)* 11(7)* | `maj7` `b5` `sus4` |  |
| 319 | `maj7b5omit3` | major7 b5 omit3 | 2810 | 31800 | MoreMaj | 0(1) 6(#11/b5)* 11(7)* | `maj7` `b5` `omit3` |  |
| 320 | `maj7b9sus4` | major7 b9 sus4 | 3490 | 31900 | MoreMaj | 0(1) 1(b9)* 5(11)*¹ 7(5) 11(7)* | `maj7` `b9` `sus4` |  |
| 321 | `maj7b9omit3` | major7 b9 omit3 | 3500 | 32000 | MoreMaj | 0(1) 1(b9)* 7(5) 11(7)* | `maj7` `b9` `omit3` |  |
| 322 | `maj7b9#5b5` | major7 b9 #5 b5 | 3510 | 32100 | MoreMaj | 0(1) 1(b9)* 4(3)* 6(#11/b5)* 8(#5/b13)* 11(7)* | `maj7` `b9` `#5` `b5` |  |
| 323 | `maj7b13sus4` | major7 b13 sus4 | 3520 | 32200 | MoreMaj | 0(1) 5(11)*¹ 7(5) 8(#5/b13)* 11(7)* | `maj7` `b13` `sus4` |  |
| 324 | `maj7b13omit3` | major7 b13 omit3 | 3530 | 32300 | MoreMaj | 0(1) 7(5) 8(#5/b13)* 11(7)* | `maj7` `b13` `omit3` |  |
| 325 | `maj7add9` | major7 add9 | 2820 | 32400 | MoreMaj | 0(1) 2(9)* 4(3)* 7(5) 11(7)* | `maj7` `add9` |  |
| 326 | `maj7add11` | major7 add11 | 2830 | 32500 | MoreMaj | 0(1) 4(3)* 5(11)* 7(5) 11(7)* | `maj7` `add11` |  |
| 327 | `maj7add13` | major7 add13 | 2840 | 32600 | MoreMaj | 0(1) 4(3)* 7(5) 9(6/13)* 11(7)* | `maj7` `add13` |  |
| 328 | `maj9#5sus4` | major9 #5 sus4 | 2900 | 32700 | MoreMaj | 0(1) 2(9)*¹ 5(11)* 8(#5/b13)* 11(7)* | `maj9` `#5` `sus4` |  |
| 329 | `maj9#5omit3` | major9 #5 omit3 | 2910 | 32800 | MoreMaj | 0(1) 2(9)* 8(#5/b13)* 11(7)* | `maj9` `#5` `omit3` |  |
| 330 | `maj9b5sus4` | major9 b5 sus4 | 2920 | 32900 | MoreMaj | 0(1) 2(9)*¹ 5(11)* 6(#11/b5)* 11(7)* | `maj9` `b5` `sus4` |  |
| 331 | `maj9b5omit3` | major9 b5 omit3 | 2930 | 33000 | MoreMaj | 0(1) 2(9)* 6(#11/b5)* 11(7)* | `maj9` `b5` `omit3` |  |
| 332 | `maj9#11sus4` | major9 #11 sus4 | 2870 | 33100 | MoreMaj | 0(1) 2(9)*¹ 5(11)* 6(#11/b5)* 11(7)* | `maj9` `#11` `sus4` |  |
| 333 | `maj9#11omit3` | major9 #11 omit3 | 2880 | 33200 | MoreMaj | 0(1) 2(9)* 6(#11/b5)* 7(5) 11(7)* | `maj9` `#11` `omit3` |  |
| 334 | `maj9#11omit5` | major9 #11 omit5 | 2890 | 33300 | MoreMaj | 0(1) 2(9)* 6(#11/b5)* 7(5) 11(7)* | `maj9` `#11` `omit5` |  |
| 335 | `maj9b13sus4` | major9 b13 sus4 | 3860 | 33400 | MoreMaj | 0(1) 2(9)* 5(11)*¹ 7(5) 8(#5/b13)* 11(7)* | `maj9` `b13` `sus4` |  |
| 336 | `maj9b13omit3` | major9 b13 omit3 | 3870 | 33500 | MoreMaj | 0(1) 2(9)* 7(5) 8(#5/b13)* 11(7)* | `maj9` `b13` `omit3` |  |
| 337 | `maj9add11` | major9 add11 | 2940 | 33600 | MoreMaj | 0(1) 2(9)* 4(3)* 5(11)* 7(5) 11(7)* | `maj9` `add11` |  |
| 338 | `maj9add13` | major9 add13 | 2950 | 33700 | MoreMaj | 0(1) 2(9)* 4(3)* 7(5) 9(6/13)* 11(7)* | `maj9` `add13` |  |
| 339 | `maj13#11sus4` | major13 #11 sus4 | 3050 | 33800 | MoreMaj | 0(1) 2(9) 5(11)*¹ 6(#11/b5)* 9(6/13)* 11(7)* | `maj13` `#11` `sus4` |  |
| 340 | `maj13#11omit3` | major13 #11 omit3 | 3060 | 33900 | MoreMaj | 0(1) 2(9) 6(#11/b5)* 7(5) 9(6/13)* 11(7)* | `maj13` `#11` `omit3` |  |
| 341 | `maj13#11omit5` | major13 #11 omit5 | 3070 | 34000 | MoreMaj | 0(1) 2(9) 4(3)* 6(#11/b5)* 7(5) 9(6/13)* 11(7)* | `maj13` `#11` `omit5` |  |
| 342 | `maj13b9sus4` | major13 b9 sus4 | 3930 | 34100 | MoreMaj | 0(1) 1(b9)* 5(11)*¹ 7(5) 9(6/13)* 11(7)* | `maj13` `b9` `sus4` |  |
| 343 | `maj13b9omit3` | major13 b9 omit3 | 3940 | 34200 | MoreMaj | 0(1) 1(b9)* 7(5) 9(6/13)* 11(7)* | `maj13` `b9` `omit3` |  |
| 344 | `maj13#5sus4` | major13 #5 sus4 | 3080 | 34300 | MoreMaj | 0(1) 2(9) 5(11)*¹ 8(#5/b13)* 9(6/13)* 11(7)* | `maj13` `#5` `sus4` |  |
| 345 | `maj13#5omit3` | major13 #5 omit3 | 3090 | 34400 | MoreMaj | 0(1) 2(9) 8(#5/b13)* 9(6/13)* 11(7)* | `maj13` `#5` `omit3` |  |
| 346 | `maj13b5sus4` | major13 b5 sus4 | 3100 | 34500 | MoreMaj | 0(1) 2(9) 5(11)*¹ 6(#11/b5)* 9(6/13)* 11(7)* | `maj13` `b5` `sus4` |  |
| 347 | `maj13b5omit3` | major13 b5 omit3 | 3110 | 34600 | MoreMaj | 0(1) 2(9) 6(#11/b5)* 9(6/13)* 11(7)* | `maj13` `b5` `omit3` |  |
| 348 | `maj13add9` | major13 add9 | 3120 | 34700 | MoreMaj | 0(1) 2(9)* 4(3)* 7(5) 9(6/13)* 11(7)* | `maj13` `add9` |  |
| 349 | `maj13add11` | major13 add11 | 3130 | 34800 | MoreMaj | 0(1) 4(3)* 5(11)* 7(5) 9(6/13)* 11(7)* | `maj13` `add11` |  |
| 350 | `maj7b9` | major7 b9 | 3140 | 34900 | Common | 0(1) 1(b9)* 4(3)* 7(5) 11(7)* | `maj7` `b9` |  |
| 351 | `maj7#9` | major7 #9 | 3150 | 35000 | MoreMaj | 0(1) 3(m3/#9)* 4(3)* 7(5) 11(7)* | `maj7` `#9` |  |
| 352 | `maj13b9` | major13 b9 | 3160 | 35100 | Common | 0(1) 1(b9)* 4(3)* 7(5) 9(6/13)* 11(7)* | `maj13` `b9` |  |
| 353 | `maj13#9` | major13 #9 | 3170 | 35200 | MoreMaj | 0(1) 3(m3/#9)* 4(3)* 7(5) 9(6/13)* 11(7)* | `maj13` `#9` |  |
| 354 | `m7#11` | minor7 #11 | 3180 | 35300 | MoreMin | 0(1) 3(m3/#9)* 6(#11/b5)* 7(5) 10(b7)* | `m` `7` `#11` |  |
| 355 | `m9#11` | minor9 #11 | 3190 | 35400 | MoreMin | 0(1) 2(9)* 3(m3/#9)* 6(#11/b5)* 7(5) 10(b7)* | `m` `9` `#11` |  |
| 356 | `m13#11` | minor13 #11 | 3200 | 35500 | MoreMin | 0(1) 2(9) 3(m3/#9)* 6(#11/b5)* 7(5) 9(6/13)* 10(b7)* | `m` `13` `#11` |  |
| 357 | `m7b13` | minor7 b13 | 3210 | 35600 | MoreMin | 0(1) 3(m3/#9)* 7(5) 8(#5/b13)* 10(b7)* | `m` `7` `b13` |  |
| 358 | `m7b6` | minor7 b6 | 7450 | 35700 | MoreMin | 0(1) 3(m3/#9)* 7(5) 8(#5/b13)* 10(b7)* | `m` `7` `b6` |  |
| 359 | `m9b13` | minor9 b13 | 3220 | 35800 | MoreMin | 0(1) 2(9)* 3(m3/#9)* 7(5) 8(#5/b13)* 10(b7)* | `m` `9` `b13` |  |
| 360 | `m9b6` | minor9 b6 | 7460 | 35900 | MoreMin | 0(1) 2(9)* 3(m3/#9)* 7(5) 8(#5/b13)* 10(b7)* | `m` `9` `b6` |  |
| 361 | `m11b13` | minor11 b13 | 3230 | 36000 | MoreMin | 0(1) 2(9) 3(m3/#9)* 5(11)* 7(5) 8(#5/b13)* 10(b7)* | `m` `11` `b13` |  |
| 362 | `m11b6` | minor11 b6 | 7470 | 36100 | MoreMin | 0(1) 2(9) 3(m3/#9)* 5(11)* 7(5) 8(#5/b13)* 10(b7)* | `m` `11` `b6` |  |
| 363 | `m7b9b5` | minor7 b9 b5 | 3240 | 36200 | MoreMin | 0(1) 1(b9)* 3(m3/#9)* 6(#11/b5)* 10(b7)* | `m` `7` `b9` `b5` |  |
| 364 | `m7b13b9b5` | minor7 b13 b9 b5 | 3250 | 36300 | MoreMin | 0(1) 1(b9)* 3(m3/#9)* 5(11) 6(#11/b5)* 8(#5/b13)* 10(b7)* | `m` `7` `b13` `b9` `b5` |  |
| 365 | `m11b9b5` | minor11 b9 b5 | 3260 | 36400 | MoreMin | 0(1) 1(b9)* 3(m3/#9)* 5(11)* 6(#11/b5)* 10(b7)* | `m` `11` `b9` `b5` |  |
| 366 | `m13b9b5` | minor13 b9 b5 | 3270 | 36500 | MoreMin | 0(1) 1(b9)* 3(m3/#9)* 5(11) 6(#11/b5)* 9(6/13)* 10(b7)* | `m` `13` `b9` `b5` |  |
| 367 | `m_maj7omit5` | minor major7 omit5 | 3280 | 36600 | MoreMin | 0(1) 3(m3/#9)* 11(7)* | `m` `maj7` `omit5` |  |
| 368 | `m_maj9omit5` | minor major9 | 3290 | 36700 | MoreMin | 0(1) 2(9)* 3(m3/#9)* 11(7)* | `m` `maj9` |  |
| 369 | `m_maj13omit5` | minor major13 omit5 | 3300 | 36800 | MoreMin | 0(1) 2(9) 3(m3/#9)* 5(11) 9(6/13)* 11(7)* | `m` `maj13` `omit5` |  |
| 370 | `m_maj11omit5` | minor major11 omit5 | 3310 | 36900 | MoreMin | 0(1) 2(9) 3(m3/#9)* 5(11)* 11(7)* | `m` `maj11` `omit5` |  |
| 371 | `maj7#5b5` | major7 #5 b5 | 2740 | 37000 | MoreMaj | 0(1) 4(3)* 6(#11/b5)* 8(#5/b13)* 11(7)* | `maj7` `#5` `b5` |  |
| 372 | `maj7#5b5sus4` | major7 #5 b5 sus4 | 3540 | 37100 | MoreMaj | 0(1) 5(11)*¹ 6(#11/b5)* 8(#5/b13)* 11(7)* | `maj7` `#5` `b5` `sus4` |  |
| 373 | `maj7#5b5omit3` | major7 #5 b5 omit3 | 3550 | 37200 | MoreMaj | 0(1) 6(#11/b5)* 8(#5/b13)* 11(7)* | `maj7` `#5` `b5` `omit3` |  |
| 374 | `maj7b9#5` | major7 b9 #5 | 3640 | 37300 | MoreMaj | 0(1) 1(b9)* 4(3)* 5(11)*¹ 8(#5/b13)* 11(7)* | `maj7` `b9` `#5` |  |
| 375 | `maj7b9#5sus4` | major7 b9 #5 sus4 | 3650 | 37400 | MoreMaj | 0(1) 1(b9)* 5(11)*¹ 8(#5/b13)* 11(7)* | `maj7` `b9` `#5` `sus4` |  |
| 376 | `maj7b9#5omit3` | major7 b9 #5 omit3 | 3660 | 37500 | MoreMaj | 0(1) 1(b9)* 8(#5/b13)* 11(7)* | `maj7` `b9` `#5` `omit3` |  |
| 377 | `maj7b9b5` | major7 b9 b5 | 3670 | 37600 | MoreMaj | 0(1) 1(b9)* 4(3)* 5(11)*¹ 6(#11/b5)* 11(7)* | `maj7` `b9` `b5` |  |
| 378 | `maj7b9b5sus4` | major7 b9 b5 sus4 | 3680 | 37700 | MoreMaj | 0(1) 1(b9)* 5(11)*¹ 6(#11/b5)* 11(7)* | `maj7` `b9` `b5` `sus4` |  |
| 379 | `maj7b9b5omit3` | major7 b9 b5 omit3 | 3690 | 37800 | MoreMaj | 0(1) 1(b9)* 6(#11/b5)* 11(7)* | `maj7` `b9` `b5` `omit3` |  |
| 380 | `maj7#9b5` | major7 #9 b5 | 2640 | 37900 | MoreMaj | 0(1) 3(m3/#9)* 4(3)* 6(#11/b5)* 11(7)* | `maj7` `#9` `b5` |  |
| 381 | `maj7#9b5sus4` | major7 #9 b5 sus4 | 2650 | 38000 | MoreMaj | 0(1) 3(m3/#9)* 5(11)*¹ 6(#11/b5)* 11(7)* | `maj7` `#9` `b5` `sus4` |  |
| 382 | `maj7#9b5omit3` | major7 #9 b5 omit3 | 4330 | 38100 | MoreMaj | 0(1) 3(m3/#9)* 6(#11/b5)* 11(7)* | `maj7` `#9` `b5` `omit3` |  |
| 383 | `maj7#9#5` | major7 #9 #5 | 2660 | 38200 | MoreMaj | 0(1) 3(m3/#9)* 4(3)* 8(#5/b13)* 11(7)* | `maj7` `#9` `#5` |  |
| 384 | `maj7#9#5sus4` | major7 #9 #5 sus4 | 2670 | 38300 | MoreMaj | 0(1) 3(m3/#9)* 5(11)*¹ 8(#5/b13)* 11(7)* | `maj7` `#9` `#5` `sus4` |  |
| 385 | `maj7#9#5omit3` | major7 #9 #5 omit3 | 4340 | 38400 | MoreMaj | 0(1) 3(m3/#9)* 8(#5/b13)* 11(7)* | `maj7` `#9` `#5` `omit3` |  |
| 386 | `maj7#9b9` | major7 #9 b9 | 2680 | 38500 | MoreMaj | 0(1) 1(b9)* 3(m3/#9)* 4(3)* 7(5) 11(7)* | `maj7` `#9` `b9` |  |
| 387 | `maj7#9b9sus4` | major7 #9 b9 sus4 | 2690 | 38600 | MoreMaj | 0(1) 1(b9)* 3(m3/#9)*¹ 4(3)* 7(5) 11(7)* | `maj7` `#9` `b9` `sus4` |  |
| 388 | `maj7#9b9omit3` | major7 #9 b9 omit3 | 2700 | 38700 | MoreMaj | 0(1) 1(b9)* 3(m3/#9)* 7(5) 11(7)* | `maj7` `#9` `b9` `omit3` |  |
| 389 | `maj7#11#5` | major7 #11 #5 | 2710 | 38800 | MoreMaj | 0(1) 4(3)* 6(#11/b5)* 8(#5/b13)* 11(7)* | `maj7` `#11` `#5` |  |
| 390 | `maj7#11#5sus4` | major7 #11 #5 sus4 | 3390 | 38900 | MoreMaj | 0(1) 5(11)*¹ 6(#11/b5)* 8(#5/b13)* 11(7)* | `maj7` `#11` `#5` `sus4` |  |
| 391 | `maj7#11#5omit3` | major7 #11 #5 omit3 | 3420 | 39000 | MoreMaj | 0(1) 6(#11/b5)* 8(#5/b13)* 11(7)* | `maj7` `#11` `#5` `omit3` |  |
| 392 | `maj7#11b9` | major7 #11 b9 | 2720 | 39100 | MoreMaj | 0(1) 1(b9)* 4(3)* 6(#11/b5)* 7(5) 11(7)* | `maj7` `#11` `b9` |  |
| 393 | `maj7#11b9sus4` | major7 #11 b9 sus4 | 3400 | 39200 | MoreMaj | 0(1) 1(b9)* 5(11)*¹ 6(#11/b5)* 7(5) 11(7)* | `maj7` `#11` `b9` `sus4` |  |
| 394 | `maj7#11b9omit3` | major7 #11 b9 omit3 | 3430 | 39300 | MoreMaj | 0(1) 1(b9)* 6(#11/b5)* 7(5) 11(7)* | `maj7` `#11` `b9` `omit3` |  |
| 395 | `maj7#11#9` | major7 #11 #9 | 2730 | 39400 | MoreMaj | 0(1) 3(m3/#9)* 4(3)* 6(#11/b5)* 7(5) 11(7)* | `maj7` `#11` `#9` |  |
| 396 | `maj7#11#9sus4` | major7 #11 #9 sus4 | 3410 | 39500 | MoreMaj | 0(1) 3(m3/#9)* 5(11)*¹ 6(#11/b5)* 7(5) 11(7)* | `maj7` `#11` `#9` `sus4` |  |
| 397 | `maj7#11#9omit3` | major7 #11 #9 omit3 | 3440 | 39600 | MoreMaj | 0(1) 3(m3/#9)* 6(#11/b5)* 7(5) 11(7)* | `maj7` `#11` `#9` `omit3` |  |
| 398 | `maj7b13b5` | major7 b13 b5 | 3480 | 39700 | MoreMaj | 0(1) 4(3)* 6(#11/b5)* 8(#5/b13)* 11(7)* | `maj7` `b13` `b5` |  |
| 399 | `maj7b13b5sus4` | major7 b13 b5 sus4 | 3620 | 39800 | MoreMaj | 0(1) 5(11)*¹ 6(#11/b5)* 8(#5/b13)* 11(7)* | `maj7` `b13` `b5` `sus4` |  |
| 400 | `maj7b13b5omit3` | major7 b13 b5 omit3 | 3630 | 39900 | MoreMaj | 0(1) 6(#11/b5)* 8(#5/b13)* 11(7)* | `maj7` `b13` `b5` `omit3` |  |
| 401 | `maj7b13b9` | major7 b13 b9 | 3450 | 40000 | MoreMaj | 0(1) 1(b9)* 4(3)* 7(5) 8(#5/b13)* 11(7)* | `maj7` `b13` `b9` |  |
| 402 | `maj7b13b9sus4` | major7 b13 b9 sus4 | 3560 | 40100 | MoreMaj | 0(1) 1(b9)*¹ 5(11)* 7(5) 8(#5/b13)* 11(7)* | `maj7` `b13` `b9` `sus4` |  |
| 403 | `maj7b13b9omit3` | major7 b13 b9 omit3 | 3590 | 40200 | MoreMaj | 0(1) 1(b9)* 7(5) 8(#5/b13)* 11(7)* | `maj7` `b13` `b9` `omit3` |  |
| 404 | `maj7b13#9` | major7 b13 #9 | 3460 | 40300 | MoreMaj | 0(1) 3(m3/#9)* 4(3)* 7(5) 8(#5/b13)* 11(7)* | `maj7` `b13` `#9` |  |
| 405 | `maj7b13#9sus4` | major7 b13 #9 sus4 | 3570 | 40400 | MoreMaj | 0(1) 3(m3/#9)* 5(11)*¹ 7(5) 8(#5/b13)* 11(7)* | `maj7` `b13` `#9` `sus4` |  |
| 406 | `maj7b13#9omit3` | major7 b13 #9 omit3 | 3600 | 40500 | MoreMaj | 0(1) 3(m3/#9)* 7(5) 8(#5/b13)* 11(7)* | `maj7` `b13` `#9` `omit3` |  |
| 407 | `maj7b13#11` | major7 b13 #11 | 3470 | 40600 | MoreMaj | 0(1) 4(3)* 6(#11/b5)* 7(5) 8(#5/b13)* 11(7)* | `maj7` `b13` `#11` |  |
| 408 | `maj7b13#11sus4` | major7 b13 #11 sus4 | 3580 | 40700 | MoreMaj | 0(1) 5(11)*¹ 6(#11/b5)* 7(5) 8(#5/b13)* 11(7)* | `maj7` `b13` `#11` `sus4` |  |
| 409 | `maj7b13#11omit3` | major7 b13 #11 omit3 | 3610 | 40800 | MoreMaj | 0(1) 6(#11/b5)* 8(#5/b13)* 11(7)* | `maj7` `b13` `#11` `omit3` |  |
| 410 | `maj9#5b5` | major9 #5 b5 | 2860 | 40900 | MoreMaj | 0(1) 2(9)* 4(3)* 6(#11/b5)* 8(#5/b13)* 11(7)* | `maj9` `#5` `b5` |  |
| 411 | `maj9#5b5sus4` | major9 #5 b5 sus4 | 3880 | 41000 | MoreMaj | 0(1) 2(9)* 5(11)*¹ 6(#11/b5)* 8(#5/b13)* 11(7)* | `maj9` `#5` `b5` `sus4` |  |
| 412 | `maj9#5b5omit3` | major9 #5 b5 omit3 | 3890 | 41100 | MoreMaj | 0(1) 2(9)* 6(#11/b5)* 8(#5/b13)* 11(7)* | `maj9` `#5` `b5` `omit3` |  |
| 413 | `maj9#11#5` | major9 #11 #5 | 2850 | 41200 | MoreMaj | 0(1) 2(9)* 4(3)* 6(#11/b5)* 8(#5/b13)* 11(7)* | `maj9` `#11` `#5` |  |
| 414 | `maj9#11#5sus4` | major9 #11 #5 sus4 | 3840 | 41300 | MoreMaj | 0(1) 2(9)* 5(11)*¹ 6(#11/b5)* 8(#5/b13)* 11(7)* | `maj9` `#11` `#5` `sus4` |  |
| 415 | `maj9#11#5omit3` | major9 #11 #5 omit3 | 3850 | 41400 | MoreMaj | 0(1) 2(9)* 6(#11/b5)* 8(#5/b13)* 11(7)* | `maj9` `#11` `#5` `omit3` |  |
| 416 | `maj9b13b5` | major9 b13 b5 | 3900 | 41500 | MoreMaj | 0(1) 2(9)* 4(3)* 6(#11/b5)* 8(#5/b13)* 11(7)* | `maj9` `b13` `b5` |  |
| 417 | `maj9b13b5sus4` | major9 b13 b5 sus4 | 3910 | 41600 | MoreMaj | 0(1) 2(9)* 5(11)*¹ 6(#11/b5)* 8(#5/b13)* 11(7)* | `maj9` `b13` `b5` `sus4` |  |
| 418 | `maj9b13b5omit3` | major9 b13 b5 omit3 | 3920 | 41700 | MoreMaj | 0(1) 2(9)* 6(#11/b5)* 8(#5/b13)* 11(7)* | `maj9` `b13` `b5` `omit3` |  |
| 419 | `maj9b13#11` | major9 b13 #11 | 3810 | 41800 | MoreMaj | 0(1) 2(9)* 4(3)* 6(#11/b5)* 7(5) 8(#5/b13)* 11(7)* | `maj9` `b13` `#11` |  |
| 420 | `maj9b13#11sus4` | major9 b13 #11 sus4 | 3820 | 41900 | MoreMaj | 0(1) 2(9)* 5(11)*¹ 6(#11/b5)* 7(5) 8(#5/b13)* 11(7)* | `maj9` `b13` `#11` `sus4` |  |
| 421 | `maj9b13#11omit3` | major9 b13 #11 omit3 | 3830 | 42000 | MoreMaj | 0(1) 2(9)* 6(#11/b5)* 8(#5/b13)* 11(7)* | `maj9` `b13` `#11` `omit3` |  |
| 422 | `maj13#5b5` | major13 #5 b5 | 2980 | 42100 | MoreMaj | 0(1) 2(9) 4(3)* 6(#11/b5)* 8(#5/b13)* 9(6/13)* 11(7) | `maj13` `#5` `b5` |  |
| 423 | `maj13#5b5sus4` | major13 #5 b5 sus4 | 3990 | 42200 | MoreMaj | 0(1) 2(9) 5(11)*¹ 6(#11/b5)* 8(#5/b13)* 9(6/13)* 11(7) | `maj13` `#5` `b5` `sus4` |  |
| 424 | `maj13#5b5omit3` | major13 #5 b5 omit3 | 4060 | 42300 | MoreMaj | 0(1) 2(9) 6(#11/b5)* 8(#5/b13)* 9(6/13)* 11(7)* | `maj13` `#5` `b5` `omit3` |  |
| 425 | `maj13b9b5` | major13 b9 b5 | 2990 | 42400 | MoreMaj | 0(1) 1(b9)* 4(3)* 6(#11/b5)* 9(6/13)* 11(7) | `maj13` `b9` `b5` |  |
| 426 | `maj13b9b5sus4` | major13 b9 b5 sus4 | 4000 | 42500 | MoreMaj | 0(1) 1(b9)* 5(11)*¹ 6(#11/b5)* 9(6/13)* 11(7) | `maj13` `b9` `b5` `sus4` |  |
| 427 | `maj13b9b5omit3` | major13 b9 b5 omit3 | 4070 | 42600 | MoreMaj | 0(1) 1(b9)* 6(#11/b5)* 9(6/13)* 11(7)* | `maj13` `b9` `b5` `omit3` |  |
| 428 | `maj13b9#5` | major13 b9 #5 | 3000 | 42700 | MoreMaj | 0(1) 1(b9)* 4(3)* 8(#5/b13)* 9(6/13)* 11(7) | `maj13` `b9` `#5` |  |
| 429 | `maj13b9#5sus4` | major13 b9 #5 sus4 | 4010 | 42800 | MoreMaj | 0(1) 1(b9)* 5(11)*¹ 8(#5/b13)* 9(6/13)* 11(7) | `maj13` `b9` `#5` `sus4` |  |
| 430 | `maj13b9#5omit3` | major13 b9 #5 omit3 | 4080 | 42900 | MoreMaj | 0(1) 1(b9)* 8(#5/b13)* 9(6/13)* 11(7)* | `maj13` `b9` `#5` `omit3` |  |
| 431 | `maj13#9b5` | major13 #9 b5 | 3010 | 43000 | MoreMaj | 0(1) 3(m3/#9)* 4(3)* 6(#11/b5)* 9(6/13)* 11(7) | `maj13` `#9` `b5` |  |
| 432 | `maj13#9b5sus4` | major13 #9 b5 sus4 | 4020 | 43100 | MoreMaj | 0(1) 3(m3/#9)* 5(11)*¹ 6(#11/b5)* 9(6/13)* 11(7) | `maj13` `#9` `b5` `sus4` |  |
| 433 | `maj13#9b5omit3` | major13 #9 b5 omit3 | 4090 | 43200 | MoreMaj | 0(1) 3(m3/#9)* 6(#11/b5)* 9(6/13)* 11(7)* | `maj13` `#9` `b5` `omit3` |  |
| 434 | `maj13#9#5` | major13 #9 #5 | 3020 | 43300 | MoreMaj | 0(1) 3(m3/#9)* 4(3)* 8(#5/b13)* 9(6/13)* 11(7) | `maj13` `#9` `#5` |  |
| 435 | `maj13#9#5sus4` | major13 #9 #5 sus4 | 4030 | 43400 | MoreMaj | 0(1) 3(m3/#9)* 5(11)*¹ 8(#5/b13)* 9(6/13)* 11(7) | `maj13` `#9` `#5` `sus4` |  |
| 436 | `maj13#9#5omit3` | major13 #9 #5 omit3 | 4100 | 43500 | MoreMaj | 0(1) 3(m3/#9)* 8(#5/b13)* 9(6/13)* 11(7)* | `maj13` `#9` `#5` `omit3` |  |
| 437 | `maj13#9b9` | major13 #9 b9 | 3030 | 43600 | MoreMaj | 0(1) 1(b9)* 3(m3/#9)* 4(3)* 7(5) 9(6/13)* 11(7) | `maj13` `#9` `b9` |  |
| 438 | `maj13#9b9sus4` | major13 #9 b9 sus4 | 4040 | 43700 | MoreMaj | 0(1) 1(b9)* 3(m3/#9)* 5(11)*¹ 7(5) 9(6/13)* 11(7) | `maj13` `#9` `b9` `sus4` |  |
| 439 | `maj13#9b9omit3` | major13 #9 b9 omit3 | 4110 | 43800 | MoreMaj | 0(1) 1(b9)* 3(m3/#9)* 7(5) 9(6/13)* 11(7)* | `maj13` `#9` `b9` `omit3` |  |
| 440 | `maj13#11#5` | major13 #11 #5 | 3040 | 43900 | MoreMaj | 0(1) 2(9) 4(3)* 6(#11/b5)* 8(#5/b13)* 9(6/13)* 11(7) | `maj13` `#11` `#5` |  |
| 441 | `maj13#11#5sus4` | major13 #11 #5 sus4 | 4050 | 44000 | MoreMaj | 0(1) 2(9) 5(11)*¹ 6(#11/b5)* 8(#5/b13)* 9(6/13)* 11(7) | `maj13` `#11` `#5` `sus4` |  |
| 442 | `maj13#11#5omit3` | major13 #11 #5 omit3 | 4120 | 44100 | MoreMaj | 0(1) 2(9) 6(#11/b5)* 8(#5/b13)* 9(6/13)* 11(7)* | `maj13` `#11` `#5` `omit3` |  |
| 443 | `maj13#11b9` | major13 #11 b9 | 2960 | 44200 | MoreMaj | 0(1) 1(b9)* 4(3)* 6(#11/b5)* 7(5) 9(6/13)* 11(7) | `maj13` `#11` `b9` |  |
| 444 | `maj13#11b9sus4` | major13 #11 b9 sus4 | 3950 | 44300 | MoreMaj | 0(1) 1(b9)* 4(3)* 6(#11/b5)*¹ 7(5) 9(6/13)* 11(7) | `maj13` `#11` `b9` `sus4` |  |
| 445 | `maj13#11b9omit3` | major13 #11 b9 omit3 | 3970 | 44400 | MoreMaj | 0(1) 1(b9)* 6(#11/b5)* 7(5) 9(6/13)* 11(7)* | `maj13` `#11` `b9` `omit3` |  |
| 446 | `maj13#11#9` | major13 #11 #9 | 2970 | 44500 | MoreMaj | 0(1) 3(m3/#9)* 4(3)* 6(#11/b5)* 7(5) 9(6/13)* 11(7) | `maj13` `#11` `#9` |  |
| 447 | `maj13#11#9sus4` | major13 #11 #9 sus4 | 3960 | 44600 | MoreMaj | 0(1) 3(m3/#9)* 4(3)* 6(#11/b5)*¹ 7(5) 9(6/13)* 11(7) | `maj13` `#11` `#9` `sus4` |  |
| 448 | `maj13#11#9omit3` | major13 #11 #9 omit3 | 3980 | 44700 | MoreMaj | 0(1) 3(m3/#9)* 6(#11/b5)* 7(5) 9(6/13)* 11(7)* | `maj13` `#11` `#9` `omit3` |  |
| 449 | `maj7#11b9#5` | major7 #11 b9 #5 | 3700 | 44800 | MoreMaj | 0(1) 1(b9)* 4(3)* 6(#11/b5)* 8(#5/b13)* 11(7)* | `maj7` `#11` `b9` `#5` |  |
| 450 | `maj7#11b9#5sus4` | major7 #11 b9 #5 sus4 | 3710 | 44900 | MoreMaj | 0(1) 1(b9)* 5(11)*¹ 6(#11/b5)* 8(#5/b13)* 11(7)* | `maj7` `#11` `b9` `#5` `sus4` |  |
| 451 | `maj7#11b9#5omit3` | major7 #11 b9 #5 omit3 | 3720 | 45000 | MoreMaj | 0(1) 1(b9)* 6(#11/b5)* 8(#5/b13)* 11(7)* | `maj7` `#11` `b9` `#5` `omit3` |  |
| 452 | `maj7b13#11b9` | major7 b13 #11 b9 | 3730 | 45100 | MoreMaj | 0(1) 1(b9)* 4(3)* 6(#11/b5)* 7(5) 8(#5/b13)* 11(7)* | `maj7` `b13` `#11` `b9` |  |
| 453 | `maj7b13#11b9sus4` | major7 b13 #11 b9 sus4 | 3740 | 45200 | MoreMaj | 0(1) 1(b9)* 5(11)*¹ 6(#11/b5)* 7(5) 8(#5/b13)* 11(7)* | `maj7` `b13` `#11` `b9` `sus4` |  |
| 454 | `maj7b13#11b9omit3` | major7 b13 #11 b9 omit3 | 3750 | 45300 | MoreMaj | 0(1) 1(b9)* 6(#11/b5)* 7(5) 8(#5/b13)* 11(7)* | `maj7` `b13` `#11` `b9` `omit3` |  |
| 455 | `maj7b13b9b5` | major7 b13 b9 b5 | 3760 | 45400 | MoreMaj | 0(1) 1(b9)* 4(3)* 6(#11/b5)* 8(#5/b13)* 11(7)* | `maj7` `b13` `b9` `b5` |  |
| 456 | `maj7b13b9b5sus4` | major7 b13 b9 b5 sus4 | 3770 | 45500 | MoreMaj | 0(1) 1(b9)* 5(11)*¹ 6(#11/b5)* 8(#5/b13)* 11(7)* | `maj7` `b13` `b9` `b5` `sus4` |  |
| 457 | `maj7b13b9b5omit3` | major7 b13 b9 b5 omit3 | 3780 | 45600 | MoreMaj | 0(1) 1(b9)* 6(#11/b5)* 8(#5/b13)* 11(7)* | `maj7` `b13` `b9` `b5` `omit3` |  |
| 458 | `maj7b9#5b5sus4` | major7 b9 #5 b5 sus4 | 3790 | 45700 | MoreMaj | 0(1) 1(b9)* 5(11)*¹ 6(#11/b5)* 8(#5/b13)* 11(7)* | `maj7` `b9` `#5` `b5` `sus4` |  |
| 459 | `maj7b9#5b5omit3` | major7 b9 #5 b5 omit3 | 3800 | 45800 | MoreMaj | 0(1) 1(b9)* 6(#11/b5)* 8(#5/b13)* 11(7)* | `maj7` `b9` `#5` `b5` `omit3` |  |
| 460 | `maj13#11b9#5` | major13 #11 b9 #5 | 4130 | 45900 | MoreMaj | 0(1) 1(b9)* 4(3) 6(#11/b5)* 8(#5/b13)* 9(6/13)* 11(7) | `maj13` `#11` `b9` `#5` |  |
| 461 | `maj13#11b9#5sus4` | major13 #11 b9 #5 sus4 | 4140 | 46000 | MoreMaj | 0(1) 1(b9)* 5(11)*¹ 6(#11/b5)* 8(#5/b13) 9(6/13)* 11(7) | `maj13` `#11` `b9` `#5` `sus4` |  |
| 462 | `maj13#11b9#5omit3` | major13 #11 b9 #5 omit3 | 4150 | 46100 | MoreMaj | 0(1) 1(b9)* 6(#11/b5)* 8(#5/b13) 9(6/13)* 11(7) | `maj13` `#11` `b9` `#5` `omit3` |  |
| 463 | `maj13b9#5b5` | major13 b9 #5 b5 | 4160 | 46200 | MoreMaj | 0(1) 1(b9)* 4(3) 6(#11/b5)* 8(#5/b13)* 9(6/13)* 11(7) | `maj13` `b9` `#5` `b5` |  |
| 464 | `maj13b9#5b5sus4` | major13 b9 #5 b5 sus4 | 4170 | 46300 | MoreMaj | 0(1) 1(b9)* 5(11)*¹ 6(#11/b5)* 8(#5/b13) 9(6/13)* 11(7) | `maj13` `b9` `#5` `b5` `sus4` |  |
| 465 | `maj13b9#5b5omit3` | major13 b9 #5 b5 omit3 | 4180 | 46400 | MoreMaj | 0(1) 1(b9)* 6(#11/b5)* 8(#5/b13) 9(6/13)* 11(7) | `maj13` `b9` `#5` `b5` `omit3` |  |
| 466 | `7#5sus4` | 7 #5 sus4 | 4190 | 46500 | Dom7 | 0(1) 5(11)*¹ 8(#5/b13)* 10(b7)* | `7` `#5` `sus4` |  |
| 467 | `7b5sus4` | 7 b5 sus4 | 4240 | 46600 | Dom7 | 0(1) 5(11)*¹ 6(#11/b5)* 10(b7)* | `7` `b5` `sus4` |  |
| 468 | `7b13sus4` | 7 b13 sus4 | 4250 | 46700 | Dom7 | 0(1) 5(11)*¹ 7(5) 8(#5/b13)* 10(b7)* | `7` `b13` `sus4` |  |
| 469 | `7b13omit3` | 7 b13 omit3 | 4260 | 46800 | Dom7 | 0(1) 7(5) 8(#5/b13)* 10(b7)* | `7` `b13` `omit3` |  |
| 470 | `7b13omit5` | 7 b13 omit5 | 4270 | 46900 | Dom7 | 0(1) 4(3)* 8(#5/b13)* 10(b7)* | `7` `b13` `omit5` |  |
| 471 | `7b9sus4` | 7 b9 sus4 | 4280 | 47000 | Dom7 | 0(1) 1(b9)* 5(11)*¹ 7(5) 10(b7)* | `7` `b9` `sus4` |  |
| 472 | `7#9sus4` | 7 #9 sus4 | 4290 | 47100 | Dom7 | 0(1) 3(m3/#9)* 5(11)*¹ 7(5) 10(b7)* | `7` `#9` `sus4` |  |
| 473 | `9#5sus4` | 9 #5 sus4 | 4300 | 47200 | Dom9 | 0(1) 2(9)* 5(11)*¹ 8(#5/b13)* 10(b7) | `9` `#5` `sus4` |  |
| 474 | `9#11sus4` | 9 #11 sus4 | 4310 | 47300 | Dom9 | 0(1) 2(9)* 5(11)*¹ 6(#11/b5)* 7(5) 10(b7) | `9` `#11` `sus4` |  |
| 475 | `9b5sus4` | 9 b5 sus4 | 4320 | 47400 | Dom9 | 0(1) 2(9)* 5(11)*¹ 6(#11/b5)* 10(b7) | `9` `b5` `sus4` |  |
| 476 | `9b13sus4` | 9 b13 sus4 | 4350 | 47500 | Dom9 | 0(1) 2(9)* 5(11)*¹ 7(5) 8(#5/b13)* 10(b7) | `9` `b13` `sus4` |  |
| 477 | `9b13omit3` | 9 b13 omit3 | 4360 | 47600 | Dom9 | 0(1) 2(9)* 7(5) 8(#5/b13)* 10(b7) | `9` `b13` `omit3` |  |
| 478 | `9b13omit5` | 9 b13 omit5 | 4370 | 47700 | Dom9 | 0(1) 2(9)* 4(3)* 8(#5/b13)* 10(b7) | `9` `b13` `omit5` |  |
| 479 | `13#11sus4` | 13 #11 sus4 | 4380 | 47800 | Dom13 | 0(1) 2(9) 5(11)*¹ 6(#11/b5)* 7(5) 9(6/13)* 10(b7)* | `13` `#11` `sus4` |  |
| 480 | `13#5sus4` | 13 #5 sus4 | 4390 | 47900 | Dom13 | 0(1) 2(9) 5(11)*¹ 8(#5/b13)* 9(6/13)* 10(b7)* | `13` `#5` `sus4` |  |
| 481 | `13b5sus4` | 13 b5 sus4 | 4400 | 48000 | Dom13 | 0(1) 2(9) 5(11)*¹ 6(#11/b5)* 9(6/13)* 10(b7)* | `13` `b5` `sus4` |  |
| 482 | `13b9sus4` | 13 b9 sus4 | 4410 | 48100 | Dom13 | 0(1) 1(b9)* 5(11)*¹ 7(5) 9(6/13)* 10(b7)* | `13` `b9` `sus4` |  |
| 483 | `13#9sus4` | 13 #9 sus4 | 4420 | 48200 | Dom13 | 0(1) 3(m3/#9)* 5(11)*¹ 7(5) 9(6/13)* 10(b7)* | `13` `#9` `sus4` |  |
| 484 | `7b13b9sus4` | 7 b13 b9 sus4 | 4430 | 48300 | Dom7 | 0(1) 1(b9)* 5(11)*¹ 7(5) 8(#5/b13)* 10(b7)* | `7` `b13` `b9` `sus4` |  |
| 485 | `7b13b9omit3` | 7 b13 b9 omit3 | 4440 | 48400 | Dom7 | 0(1) 1(b9)* 7(5) 8(#5/b13)* 10(b7)* | `7` `b13` `b9` `omit3` |  |
| 486 | `7b13b9omit5` | 7 b13 b9 omit5 | 4450 | 48500 | Dom7 | 0(1) 1(b9)* 4(3)* 8(#5/b13)* 10(b7)* | `7` `b13` `b9` `omit5` |  |
| 487 | `7#9#5sus4` | 7 #9 #5 sus4 | 4460 | 48600 | Dom7 | 0(1) 3(m3/#9)* 5(11)*¹ 8(#5/b13)* 10(b7)* | `7` `#9` `#5` `sus4` |  |
| 488 | `7#9#5omit3` | 7 #9 #5 omit3 | 4470 | 48700 | Dom7 | 0(1) 3(m3/#9)* 8(#5/b13)* 10(b7)* | `7` `#9` `#5` `omit3` |  |
| 489 | `7#9b5sus4` | 7 #9 b5 sus4 | 4480 | 48800 | Dom7 | 0(1) 3(m3/#9)* 5(11)*¹ 6(#11/b5)* 10(b7)* | `7` `#9` `b5` `sus4` |  |
| 490 | `7#9b5omit3` | 7 #9 b5 omit3 | 4490 | 48900 | Dom7 | 0(1) 3(m3/#9)* 6(#11/b5)* 10(b7)* | `7` `#9` `b5` `omit3` |  |
| 491 | `7b9#5sus4` | 7 b9 #5 sus4 | 4500 | 49000 | Dom7 | 0(1) 1(b9)* 5(11)*¹ 8(#5/b13)* 10(b7)* | `7` `b9` `#5` `sus4` |  |
| 492 | `7b9#5omit3` | 7 b9 #5 omit3 | 4510 | 49100 | Dom7 | 0(1) 1(b9)* 8(#5/b13)* 10(b7)* | `7` `b9` `#5` `omit3` |  |
| 493 | `7b9b5sus4` | 7 b9 b5 sus4 | 4520 | 49200 | Dom7 | 0(1) 1(b9)* 5(11)*¹ 6(#11/b5)* 10(b7)* | `7` `b9` `b5` `sus4` |  |
| 494 | `7b9b5omit3` | 7 b9 b5 omit3 | 4530 | 49300 | Dom7 | 0(1) 1(b9)* 6(#11/b5)* 10(b7)* | `7` `b9` `b5` `omit3` | 63 |
| 495 | `7b13#11sus4` | 7 b13 #11 sus4 | 4540 | 49400 | Dom7 | 0(1) 5(11)* 6(#11/b5)* 7(5) 8(#5/b13)* 10(b7)* | `7` `b13` `#11` `sus4` |  |
| 496 | `7b13#11omit3` | 7 b13 #11 omit3 | 4550 | 49500 | Dom7 | 0(1) 6(#11/b5)* 7(5) 8(#5/b13)* 10(b7)* | `7` `b13` `#11` `omit3` |  |
| 497 | `7b13#11omit5` | 7 b13 #11 omit5 | 4560 | 49600 | Dom7 | 0(1) 4(3)* 6(#11/b5)* 8(#5/b13)* 10(b7)* | `7` `b13` `#11` `omit5` |  |
| 498 | `7#11#5sus4` | 7 #11 #5 sus4 | 4570 | 49700 | Dom7 | 0(1) 5(11)*¹ 6(#11/b5)* 8(#5/b13)* 10(b7)* | `7` `#11` `#5` `sus4` |  |
| 499 | `7#11#5omit3` | 7 #11 #5 omit3 | 4580 | 49800 | Dom7 | 0(1) 6(#11/b5)* 8(#5/b13)* 10(b7)* | `7` `#11` `#5` `omit3` |  |
| 500 | `7#11b9sus4` | 7 b9 #11 sus4 | 4590 | 49900 | Dom7 | 0(1) 1(b9)* 5(11)*¹ 6(#11/b5)* 7(5) 10(b7)* | `7` `b9` `#11` `sus4` |  |
| 501 | `7#11b9omit3` | 7 b9 #11 omit3 | 4600 | 50000 | Dom7 | 0(1) 1(b9)* 6(#11/b5)* 7(5) 10(b7)* | `7` `b9` `#11` `omit3` |  |
| 502 | `7#11b9omit5` | 7 b9 #11 omit5 | 4610 | 50100 | Dom7 | 0(1) 1(b9)* 4(3)* 6(#11/b5)* 10(b7)* | `7` `b9` `#11` `omit5` |  |
| 503 | `7#11#9sus4` | 7 #9 #11 sus4 | 4620 | 50200 | Dom7 | 0(1) 3(m3/#9)* 5(11)*¹ 6(#11/b5)* 7(5) 10(b7)* | `7` `#9` `#11` `sus4` |  |
| 504 | `7#11#9omit3` | 7 #9 #11 omit3 | 4630 | 50300 | Dom7 | 0(1) 3(m3/#9)* 6(#11/b5)* 7(5) 10(b7)* | `7` `#9` `#11` `omit3` |  |
| 505 | `7#11#9omit5` | 7 #9 #11 omit5 | 4640 | 50400 | Dom7 | 0(1) 3(m3/#9)* 4(3)* 6(#11/b5)* 10(b7)* | `7` `#9` `#11` `omit5` |  |
| 506 | `7b13#9sus4` | 7 #9 b13 sus4 | 4650 | 50500 | Dom7 | 0(1) 3(m3/#9)* 5(11)*¹ 7(5) 8(#5/b13)* 10(b7)* | `7` `#9` `b13` `sus4` |  |
| 507 | `7b13#9omit3` | 7 #9 b13 omit3 | 4660 | 50600 | Dom7 | 0(1) 3(m3/#9)* 7(5) 8(#5/b13)* 10(b7)* | `7` `#9` `b13` `omit3` |  |
| 508 | `7b13b5sus4` | 7 b13 b5 sus4 | 4670 | 50700 | Dom7 | 0(1) 5(11)*¹ 6(#11/b5)* 8(#5/b13)* 10(b7)* | `7` `b13` `b5` `sus4` |  |
| 509 | `7b13b5omit3` | 7 b13 b5 omit3 | 4680 | 50800 | Dom7 | 0(1) 6(#11/b5)* 8(#5/b13)* 10(b7)* | `7` `b13` `b5` `omit3` |  |
| 510 | `7#5b5sus4` | 7 #5 b5 sus4 | 4690 | 50900 | Dom7 | 0(1) 5(11)*¹ 6(#11/b5)* 8(#5/b13)* 10(b7)* | `7` `#5` `b5` `sus4` |  |
| 511 | `7#5b5omit3` | 7 #5 b5 omit3 | 4700 | 51000 | Dom7 | 0(1) 6(#11/b5)* 8(#5/b13)* 10(b7)* | `7` `#5` `b5` `omit3` |  |
| 512 | `7#9b9sus4` | 7 #9 b9 sus4 | 4710 | 51100 | Dom7 | 0(1) 1(b9)* 3(m3/#9)* 5(11)*¹ 7(5) 10(b7)* | `7` `#9` `b9` `sus4` |  |
| 513 | `7#9b9omit3` | 7 #9 b9 omit3 | 4720 | 51200 | Dom7 | 0(1) 1(b9)* 3(m3/#9)* 7(5) 10(b7)* | `7` `#9` `b9` `omit3` |  |
| 514 | `7#9b9omit5` | 7 #9 b9 omit5 | 4730 | 51300 | Dom7 | 0(1) 1(b9)* 3(m3/#9)* 4(3)* 10(b7)* | `7` `#9` `b9` `omit5` |  |
| 515 | `9b13#11sus4` | 9 b13 #11 sus4 | 4740 | 51400 | Dom9 | 0(1) 2(9)* 5(11)*¹ 6(#11/b5)* 7(5) 8(#5/b13)* 10(b7)* | `9` `b13` `#11` `sus4` |  |
| 516 | `9b13#11omit3` | 9 b13 #11 omit3 | 4750 | 51500 | Dom9 | 0(1) 2(9)* 6(#11/b5)* 7(5) 8(#5/b13)* 10(b7)* | `9` `b13` `#11` `omit3` |  |
| 517 | `9b13#11omit5` | 9 b13 #11 omit5 | 4760 | 51600 | Dom9 | 0(1) 2(9)* 4(3)* 6(#11/b5)* 8(#5/b13)* 10(b7) | `9` `b13` `#11` `omit5` |  |
| 518 | `9#11#5sus4` | 9 #11 #5 sus4 | 4770 | 51700 | Dom9 | 0(1) 2(9)* 5(11)*¹ 6(#11/b5)* 8(#5/b13)* 10(b7)* | `9` `#11` `#5` `sus4` |  |
| 519 | `9#11#5omit3` | 9 #11 #5 omit3 | 4780 | 51800 | Dom9 | 0(1) 2(9)* 6(#11/b5)* 8(#5/b13)* 10(b7)* | `9` `#11` `#5` `omit3` |  |
| 520 | `9b13b5sus4` | 9 b13 b5 sus4 | 4790 | 51900 | Dom9 | 0(1) 2(9)* 5(11)*¹ 6(#11/b5)* 8(#5/b13)* 10(b7)* | `9` `b13` `b5` `sus4` |  |
| 521 | `9b13b5omit3` | 9 b13 b5 omit3 | 4800 | 52000 | Dom9 | 0(1) 2(9)* 6(#11/b5)* 8(#5/b13)* 10(b7)* | `9` `b13` `b5` `omit3` |  |
| 522 | `9#5b5sus4` | 9 #5 b5 sus4 | 4810 | 52100 | Dom9 | 0(1) 2(9)* 5(11)*¹ 6(#11/b5)* 8(#5/b13)* 10(b7)* | `9` `#5` `b5` `sus4` |  |
| 523 | `9#5b5omit3` | 9 #5 b5 omit3 | 4820 | 52200 | Dom9 | 0(1) 2(9)* 6(#11/b5)* 8(#5/b13)* 10(b7)* | `9` `#5` `b5` `omit3` |  |
| 524 | `11#9b9omit3` | 11 #9 b9 omit3 | 4830 | 52300 | Dom11 | 0(1) 1(b9)* 3(m3/#9)* 5(11)* 7(5) 10(b7)* | `11` `#9` `b9` `omit3` |  |
| 525 | `11#9b9omit5` | 11 #9 b9 omit5 | 4840 | 52400 | Dom11 | 0(1) 1(b9)* 3(m3/#9)* 4(3) 5(11)* 10(b7)* | `11` `#9` `b9` `omit5` |  |
| 526 | `11b13#9omit3` | 11 b13 #9 omit3 | 4850 | 52500 | Dom11 | 0(1) 3(m3/#9)* 5(11)* 7(5) 8(#5/b13)* 10(b7)* | `11` `b13` `#9` `omit3` |  |
| 527 | `11b13#9omit5` | 11 b13 #9 omit5 | 4860 | 52600 | Dom11 | 0(1) 3(m3/#9)* 4(3)* 5(11)* 8(#5/b13)* 10(b7)* | `11` `b13` `#9` `omit5` |  |
| 528 | `11b13b9omit3` | 11 b13 b9 omit3 | 4870 | 52700 | Dom11 | 0(1) 1(b9)* 5(11)* 7(5) 8(#5/b13)* 10(b7)* | `11` `b13` `b9` `omit3` |  |
| 529 | `11b13b9omit5` | 11 b13 b9 omit5 | 4880 | 52800 | Dom11 | 0(1) 1(b9)* 4(3)* 5(11)* 8(#5/b13)* 10(b7)* | `11` `b13` `b9` `omit5` |  |
| 530 | `13#9#5sus4` | 13 #9 #5 sus4 | 4890 | 52900 | Dom13 | 0(1) 3(m3/#9)* 5(11)*¹ 8(#5/b13)* 9(6/13)* 10(b7)* | `13` `#9` `#5` `sus4` |  |
| 531 | `13#9#5omit3` | 13 #9 #5 omit3 | 4910 | 53000 | Dom13 | 0(1) 3(m3/#9)* 5(11)*¹ 8(#5/b13)* 9(6/13)* 10(b7)* | `13` `#9` `#5` `omit3` |  |
| 532 | `13#9b5sus4` | 13 #9 b5 sus4 | 4930 | 53100 | Dom13 | 0(1) 3(m3/#9)* 5(11)*¹ 6(#11/b5)* 9(6/13)* 10(b7)* | `13` `#9` `b5` `sus4` |  |
| 533 | `13#9b5omit3` | 13 #9 b5 omit3 | 4940 | 53200 | Dom13 | 0(1) 3(m3/#9)* 5(11) 6(#11/b5)* 9(6/13)* 10(b7)* | `13` `#9` `b5` `omit3` |  |
| 534 | `13b9#5sus4` | 13 b9 #5 sus4 | 4950 | 53300 | Dom13 | 0(1) 1(b9)* 5(11)*¹ 8(#5/b13)* 9(6/13)* 10(b7) | `13` `b9` `#5` `sus4` |  |
| 535 | `13b9#5omit3` | 13 b9 #5 omit3 | 4960 | 53400 | Dom13 | 0(1) 1(b9)* 5(11) 8(#5/b13)* 9(6/13)* 10(b7)* | `13` `b9` `#5` `omit3` |  |
| 536 | `13b9b5sus4` | 13 b9 b5 sus4 | 4970 | 53500 | Dom13 | 0(1) 1(b9)* 5(11)*¹ 6(#11/b5)* 9(6/13)* 10(b7)* | `13` `b9` `b5` `sus4` |  |
| 537 | `13b9b5omit3` | 13 b9 b5 omit3 | 4980 | 53600 | Dom13 | 0(1) 1(b9)* 5(11) 6(#11/b5)* 9(6/13)* 10(b7)* | `13` `b9` `b5` `omit3` |  |
| 538 | `13#11#5sus4` | 13 #11 #5 sus4 | 4990 | 53700 | Dom13 | 0(1) 5(11)*¹ 6(#11/b5)* 8(#5/b13)* 9(6/13)* 10(b7) | `13` `#11` `#5` `sus4` |  |
| 539 | `13#11#5omit3` | 13 #11 #5 omit3 | 5000 | 53800 | Dom13 | 0(1) 6(#11/b5)* 8(#5/b13)* 9(6/13)* 10(b7)* | `13` `#11` `#5` `omit3` |  |
| 540 | `13#11b9sus4` | 13 #11 b9 sus4 | 5010 | 53900 | Dom13 | 0(1) 1(b9)* 5(11)*¹ 6(#11/b5)* 7(5) 9(6/13)* 10(b7)* | `13` `#11` `b9` `sus4` |  |
| 541 | `13#11b9omit3` | 13 #11 b9 omit3 | 5020 | 54000 | Dom13 | 0(1) 1(b9)* 6(#11/b5)* 7(5) 9(6/13)* 10(b7)* | `13` `#11` `b9` `omit3` |  |
| 542 | `13#11b9omit5` | 13 #11 b9 omit5 | 5030 | 54100 | Dom13 | 0(1) 1(b9)* 4(3)* 6(#11/b5)* 9(6/13)* 10(b7) | `13` `#11` `b9` `omit5` |  |
| 543 | `13#11#9sus4` | 13 #11 #9 sus4 | 5040 | 54200 | Dom13 | 0(1) 3(m3/#9)* 5(11)*¹ 6(#11/b5)* 7(5) 9(6/13)* 10(b7)* | `13` `#11` `#9` `sus4` |  |
| 544 | `13#11#9omit3` | 13 #11 #9 omit3 | 5050 | 54300 | Dom13 | 0(1) 3(m3/#9)* 6(#11/b5)* 7(5) 9(6/13)* 10(b7)* | `13` `#11` `#9` `omit3` |  |
| 545 | `13#11#9omit5` | 13 #11 #9 omit5 | 5060 | 54400 | Dom13 | 0(1) 3(m3/#9)* 4(3)* 6(#11/b5)* 9(6/13)* 10(b7) | `13` `#11` `#9` `omit5` |  |
| 546 | `13#5b5sus4` | 13 #5 b5 sus4 | 5070 | 54500 | Dom13 | 0(1) 2(9) 5(11)*¹ 6(#11/b5)* 8(#5/b13)* 9(6/13)* 10(b7) | `13` `#5` `b5` `sus4` |  |
| 547 | `13#5b5omit3` | 13 #5 b5 omit3 | 5080 | 54600 | Dom13 | 0(1) 2(9) 5(11) 6(#11/b5)* 8(#5/b13)* 9(6/13)* 10(b7)* | `13` `#5` `b5` `omit3` |  |
| 548 | `7b13#11#9sus4` | 7 b13 #11 #9 sus4 | 5090 | 54700 | Dom7 | 0(1) 3(m3/#9)* 5(11)*¹ 6(#11/b5)* 7(5) 8(#5/b13)* 10(b7)* | `7` `b13` `#11` `#9` `sus4` |  |
| 549 | `7b13#11#9omit3` | 7 b13 #11 #9 omit3 | 5100 | 54800 | Dom7 | 0(1) 3(m3/#9)* 6(#11/b5)* 7(5) 8(#5/b13)* 10(b7)* | `7` `b13` `#11` `#9` `omit3` |  |
| 550 | `7b13#11#9omit5` | 7 b13 #11 #9 omit5 | 5110 | 54900 | Dom7 | 0(1) 3(m3/#9)* 4(3)* 6(#11/b5)* 8(#5/b13)* 10(b7)* | `7` `b13` `#11` `#9` `omit5` |  |
| 551 | `7b13#11b9sus4` | 7 b13 #11 b9 sus4 | 5120 | 55000 | Dom7 | 0(1) 1(b9)* 5(11)*¹ 6(#11/b5)* 7(5) 8(#5/b13)* 10(b7)* | `7` `b13` `#11` `b9` `sus4` |  |
| 552 | `7b13#11b9omit3` | 7 b13 #11 b9 omit3 | 5130 | 55100 | Dom7 | 0(1) 1(b9)* 6(#11/b5)* 7(5) 8(#5/b13)* 10(b7)* | `7` `b13` `#11` `b9` `omit3` |  |
| 553 | `7b13#11b9omit5` | 7 b13 #11 b9 omit5 | 5140 | 55200 | Dom7 | 0(1) 1(b9)* 4(3)* 6(#11/b5)* 8(#5/b13)* 10(b7)* | `7` `b13` `#11` `b9` `omit5` |  |
| 554 | `7b13#9b5sus4` | 7 b13 #9 b5 sus4 | 5150 | 55300 | Dom7 | 0(1) 3(m3/#9)* 5(11)*¹ 6(#11/b5)* 8(#5/b13)* 10(b7)* | `7` `b13` `#9` `b5` `sus4` |  |
| 555 | `7b13#9b5omit3` | 7 b13 #9 b5 omit3 | 5160 | 55400 | Dom7 | 0(1) 3(m3/#9)* 6(#11/b5)* 8(#5/b13)* 10(b7)* | `7` `b13` `#9` `b5` `omit3` |  |
| 556 | `7b13b9b5sus4` | 7 b13 b9 b5 sus4 | 5170 | 55500 | Dom7 | 0(1) 1(b9)* 5(11)*¹ 6(#11/b5)* 8(#5/b13)* 10(b7)* | `7` `b13` `b9` `b5` `sus4` |  |
| 557 | `7b13b9b5omit3` | 7 b13 b9 b5 omit3 | 5180 | 55600 | Dom7 | 0(1) 1(b9)* 6(#11/b5)* 8(#5/b13)* 10(b7)* | `7` `b13` `b9` `b5` `omit3` |  |
| 558 | `7#11#9#5sus4` | 7 #11 #9 #5 sus4 | 5190 | 55700 | Dom7 | 0(1) 3(m3/#9)* 5(11)*¹ 6(#11/b5)* 8(#5/b13)* 10(b7)* | `7` `#11` `#9` `#5` `sus4` |  |
| 559 | `7#11#9#5omit3` | 7 #11 #9 #5 omit3 | 5200 | 55800 | Dom7 | 0(1) 3(m3/#9)* 6(#11/b5)* 8(#5/b13)* 10(b7)* | `7` `#11` `#9` `#5` `omit3` |  |
| 560 | `7#11b9#5sus4` | 7 #11 b9 #5 sus4 | 5210 | 55900 | Dom7 | 0(1) 1(b9)* 5(11)*¹ 6(#11/b5)* 8(#5/b13)* 10(b7)* | `7` `#11` `b9` `#5` `sus4` |  |
| 561 | `7#11b9#5omit3` | 7 #11 b9 #5 omit3 | 5220 | 56000 | Dom7 | 0(1) 1(b9)* 6(#11/b5)* 8(#5/b13)* 10(b7)* | `7` `#11` `b9` `#5` `omit3` |  |
| 562 | `7#9#5b5sus4` | 7 #9 #5 b5 sus4 | 5230 | 56100 | Dom7 | 0(1) 3(m3/#9)* 5(11)*¹ 6(#11/b5)* 8(#5/b13)* 10(b7)* | `7` `#9` `#5` `b5` `sus4` |  |
| 563 | `7#9#5b5omit3` | 7 #9 #5 b5 omit3 | 5240 | 56200 | Dom7 | 0(1) 3(m3/#9)* 6(#11/b5)* 8(#5/b13)* 10(b7)* | `7` `#9` `#5` `b5` `omit3` |  |
| 564 | `7b9#5b5sus4` | 7 b9 #5 b5 sus4 | 5250 | 56300 | Dom7 | 0(1) 1(b9)* 5(11)*¹ 6(#11/b5)* 8(#5/b13)* 10(b7)* | `7` `b9` `#5` `b5` `sus4` |  |
| 565 | `7b9#5b5omit3` | 7 b9 #5 b5 omit3 | 5260 | 56400 | Dom7 | 0(1) 1(b9)* 6(#11/b5)* 8(#5/b13)* 10(b7)* | `7` `b9` `#5` `b5` `omit3` |  |
| 566 | `7b13#9b9sus4` | 7 b13 #9 b9 sus4 | 5270 | 56500 | Dom7 | 0(1) 1(b9)* 3(m3/#9)* 5(11)*¹ 7(5) 8(#5/b13)* 10(b7)* | `7` `b13` `#9` `b9` `sus4` |  |
| 567 | `7b13#9b9omit3` | 7 b13 #9 b9 omit3 | 5280 | 56600 | Dom7 | 0(1) 1(b9)* 3(m3/#9)* 7(5) 8(#5/b13)* 10(b7)* | `7` `b13` `#9` `b9` `omit3` |  |
| 568 | `7b13#9b9omit5` | 7 b13 #9 b9 omit5 | 5290 | 56700 | Dom7 | 0(1) 1(b9)* 3(m3/#9)* 4(3)* 8(#5/b13)* 10(b7)* | `7` `b13` `#9` `b9` `omit5` |  |
| 569 | `7#11#9b9sus4` | 7 #11 #9 b9 sus4 | 5300 | 56800 | Dom7 | 0(1) 1(b9)* 3(m3/#9)* 5(11)*¹ 6(#11/b5)* 7(5) 10(b7)* | `7` `#11` `#9` `b9` `sus4` |  |
| 570 | `7#11#9b9omit3` | 7 #11 #9 b9 omit3 | 5310 | 56900 | Dom7 | 0(1) 1(b9)* 3(m3/#9)* 6(#11/b5)* 7(5) 10(b7)* | `7` `#11` `#9` `b9` `omit3` |  |
| 571 | `7#11#9b9omit5` | 7 #11 #9 b9 omit5 | 5320 | 57000 | Dom7 | 0(1) 1(b9)* 3(m3/#9)* 4(3)* 6(#11/b5)* 10(b7) | `7` `#11` `#9` `b9` `omit5` |  |
| 572 | `7#9b9#5sus4` | 7 #9 b9 #5 sus4 | 5330 | 57100 | Dom7 | 0(1) 1(b9)* 3(m3/#9)* 5(11)*¹ 8(#5/b13)* 10(b7)* | `7` `#9` `b9` `#5` `sus4` |  |
| 573 | `7#9b9#5omit3` | 7 #9 b9 #5 omit3 | 5340 | 57200 | Dom7 | 0(1) 1(b9)* 3(m3/#9)* 8(#5/b13)* 10(b7)* | `7` `#9` `b9` `#5` `omit3` |  |
| 574 | `13#9#5b5sus4` | 13 #9 #5 b5 sus4 | 5350 | 57300 | Dom13 | 0(1) 3(m3/#9)* 5(11)*¹ 6(#11/b5)* 8(#5/b13) 9(6/13)* 10(b7) | `13` `#9` `#5` `b5` `sus4` |  |
| 575 | `13#9#5b5omit3` | 13 #9 #5 b5 omit3 | 5360 | 57400 | Dom13 | 0(1) 3(m3/#9)* 5(11) 6(#11/b5)* 8(#5/b13)* 9(6/13)* 10(b7) | `13` `#9` `#5` `b5` `omit3` |  |
| 576 | `13b9#5b5sus4` | 13 b9 #5 b5 sus4 | 5370 | 57500 | Dom13 | 0(1) 1(b9)* 5(11)*¹ 6(#11/b5)* 8(#5/b13) 9(6/13)* 10(b7) | `13` `b9` `#5` `b5` `sus4` |  |
| 577 | `13b9#5b5omit3` | 13 b9 #5 b5 omit3 | 5380 | 57600 | Dom13 | 0(1) 1(b9)* 5(11) 6(#11/b5)* 8(#5/b13)* 9(6/13)* 10(b7) | `13` `b9` `#5` `b5` `omit3` |  |
| 578 | `13#9b9#5sus4` | 13 #9 b9 #5 sus4 | 5390 | 57700 | Dom13 | 0(1) 1(b9)* 3(m3/#9)* 5(11)*¹ 8(#5/b13) 9(6/13)* 10(b7) | `13` `#9` `b9` `#5` `sus4` |  |
| 579 | `13#9b9#5omit3` | 13 #9 b9 #5 omit3 | 5400 | 57800 | Dom13 | 0(1) 1(b9)* 3(m3/#9)* 5(11) 8(#5/b13)* 9(6/13)* 10(b7)* | `13` `#9` `b9` `#5` `omit3` |  |
| 580 | `13#9b9b5sus4` | 13 #9 b9 b5 sus4 | 5410 | 57900 | Dom13 | 0(1) 1(b9)* 3(m3/#9)* 5(11)¹ 6(#11/b5)* 9(6/13)* 10(b7) | `13` `#9` `b9` `b5` `sus4` |  |
| 581 | `13#9b9b5omit3` | 13 #9 b9 b5 omit3 | 5420 | 58000 | Dom13 | 0(1) 1(b9)* 3(m3/#9)* 5(11) 6(#11/b5)* 9(6/13)* 10(b7)* | `13` `#9` `b9` `b5` `omit3` |  |
| 582 | `7b13#11#9b9sus4` | 7 b13 #11 #9 b9 sus4 | 5430 | 58100 | Dom7 | 0(1) 1(b9)* 3(m3/#9)* 5(11)¹ 6(#11/b5)* 7(5) 8(#5/b13)* 10(b7) | `7` `b13` `#11` `#9` `b9` `sus4` |  |
| 583 | `7b13#11#9b9omit3` | 7 b13 #11 #9 b9 omit3 | 5440 | 58200 | Dom7 | 0(1) 1(b9)* 3(m3/#9)* 6(#11/b5)* 7(5) 8(#5/b13)* 10(b7)* | `7` `b13` `#11` `#9` `b9` `omit3` |  |
| 584 | `7b13#11#9b9omit5` | 7 b13 #11 #9 b9 omit5 | 5450 | 58300 | Dom7 | 0(1) 1(b9) 3(m3/#9)* 4(3) 6(#11/b5)* 8(#5/b13)* 10(b7) | `7` `b13` `#11` `#9` `b9` `omit5` |  |
| 585 | `7#9b9#5b5sus4` | 7 #9 b9 #5 b5 sus4 | 5460 | 58400 | Dom7 | 0(1) 1(b9)* 3(m3/#9)* 5(11)¹ 6(#11/b5)* 8(#5/b13)* 10(b7) | `7` `#9` `b9` `#5` `b5` `sus4` |  |
| 586 | `7#9b9#5b5omit3` | 7 #9 b9 #5 b5 omit3 | 5470 | 58500 | Dom7 | 0(1) 1(b9)* 3(m3/#9)* 6(#11/b5)* 8(#5/b13)* 10(b7)* | `7` `#9` `b9` `#5` `b5` `omit3` |  |
| 587 | `7#11#9b9#5sus4` | 7 #11 #9 b9 #5 sus4 | 5480 | 58600 | Dom7 | 0(1) 1(b9)* 3(m3/#9)* 5(11)¹ 6(#11/b5)* 8(#5/b13)* 10(b7) | `7` `#11` `#9` `b9` `#5` `sus4` |  |
| 588 | `7#11#9b9#5omit3` | 7 #11 #9 b9 #5 omit3 | 5490 | 58700 | Dom7 | 0(1) 1(b9)* 3(m3/#9)* 6(#11/b5)* 8(#5/b13)* 10(b7)* | `7` `#11` `#9` `b9` `#5` `omit3` |  |
| 589 | `7b13#9b9b5sus4` | 7 b13 #9 b9 b5 sus4 | 5500 | 58800 | Dom7 | 0(1) 1(b9)* 3(m3/#9)* 5(11)¹ 6(#11/b5)* 8(#5/b13)* 10(b7) | `7` `b13` `#9` `b9` `b5` `sus4` |  |
| 590 | `7b13#9b9b5omit3` | 7 b13 #9 b9 b5 omit3 | 5510 | 58900 | Dom7 | 0(1) 1(b9)* 3(m3/#9)* 6(#11/b5)* 8(#5/b13)* 10(b7)* | `7` `b13` `#9` `b9` `b5` `omit3` |  |
| 591 | `maj7#11sus2` | major7 #11 sus2 | 5520 | 59000 | MoreMaj | 0(1) 2(9)*¹ 6(#11/b5)* 7(5) 11(7)* | `maj7` `#11` `sus2` |  |
| 592 | `maj7#5sus2` | major7 #5 sus2 | 5530 | 59100 | MoreMaj | 0(1) 2(9)*¹ 8(#5/b13)* 11(7)* | `maj7` `#5` `sus2` |  |
| 593 | `maj7b5sus2` | major7 b5 sus2 | 5540 | 59200 | MoreMaj | 0(1) 2(9)*¹ 6(#11/b5)* 11(7)* | `maj7` `b5` `sus2` |  |
| 594 | `maj13#11sus2` | major13 #11 sus2 | 5550 | 59300 | MoreMaj | 0(1) 2(9)*¹ 6(#11/b5)* 9(6/13)* 11(7)* | `maj13` `#11` `sus2` |  |
| 595 | `maj13#5sus2` | major13 #5 sus2 | 5560 | 59400 | MoreMaj | 0(1) 2(9)*¹ 5(11) 8(#5/b13)* 9(6/13)* 11(7)* | `maj13` `#5` `sus2` |  |
| 596 | `maj13b5sus2` | major13 b5 sus2 | 5570 | 59500 | MoreMaj | 0(1) 2(9)*¹ 5(11) 6(#11/b5)* 9(6/13)* 11(7)* | `maj13` `b5` `sus2` |  |
| 597 | `maj7b13sus2` | major7 b13 sus2 | 5580 | 59600 | MoreMaj | 0(1) 2(9)*¹ 7(5) 8(#5/b13)* 11(7)* | `maj7` `b13` `sus2` |  |
| 598 | `7#5add2` | 7 #5 add2 | 5590 | 59700 | Dom7 | 0(1) 2(9)*¹ 4(3)* 8(#5/b13)* 10(b7)* | `7` `#5` `add2` |  |
| 599 | `7#5sus2` | 7 #5 sus2 | 5600 | 59800 | Dom7 | 0(1) 2(9)*¹ 8(#5/b13)* 10(b7)* | `7` `#5` `sus2` |  |
| 600 | `7#11add2` | 7 #11 add2 | 5620 | 59900 | Dom7 | 0(1) 2(9)*¹ 4(3)* 6(#11/b5)* 7(5) 10(b7)* | `7` `#11` `add2` |  |
| 601 | `7#11sus2` | 7 #11 sus2 | 5610 | 60000 | Dom7 | 0(1) 2(9)*¹ 6(#11/b5)* 7(5) 10(b7)* | `7` `#11` `sus2` |  |
| 602 | `7b5add2` | 7 b5 add2 | 5630 | 60100 | Dom7 | 0(1) 2(9)*¹ 4(3)* 6(#11/b5)* 10(b7)* | `7` `b5` `add2` |  |
| 603 | `7b5sus2` | 7 b5 sus2 | 5640 | 60200 | Dom7 | 0(1) 2(9)*¹ 6(#11/b5)* 10(b7)* | `7` `b5` `sus2` |  |
| 604 | `7b13add2` | 7 b13 add2 | 5650 | 60300 | Dom7 | 0(1) 2(9)* 4(3)* 7(5) 8(#5/b13)* 10(b7)* | `7` `b13` `add2` |  |
| 605 | `7b13sus2` | 7 b13 sus2 | 5660 | 60400 | Dom7 | 0(1) 2(9)* 7(5) 8(#5/b13)* 10(b7)* | `7` `b13` `sus2` |  |
| 606 | `11#5add2` | 11 #5 add2 | 5670 | 60500 | Dom11 | 0(1) 2(9)*¹ 4(3)* 5(11)* 8(#5/b13)* 10(b7)* | `11` `#5` `add2` |  |
| 607 | `11#5sus2` | 11 #5 sus2 | 5680 | 60600 | Dom11 | 0(1) 2(9)*¹ 5(11)* 8(#5/b13)* 10(b7)* | `11` `#5` `sus2` |  |
| 608 | `11b5add2` | 11 b5 add2 | 5690 | 60700 | Dom11 | 0(1) 2(9)*¹ 4(3)* 5(11)* 6(#11/b5)* 10(b7)* | `11` `b5` `add2` |  |
| 609 | `11b5sus2` | 11 b5 sus2 | 5700 | 60800 | Dom11 | 0(1) 2(9)*¹ 5(11)* 6(#11/b5)* 10(b7)* | `11` `b5` `sus2` |  |
| 610 | `13#11add2` | 13 #11 add2 | 5710 | 60900 | Dom13 | 0(1) 2(9)* 4(3)* 6(#11/b5)* 7(5) 9(6/13)* 10(b7)* | `13` `#11` `add2` |  |
| 611 | `13#11sus2` | 13 #11 sus2 | 5720 | 61000 | Dom13 | 0(1) 2(9)* 6(#11/b5)* 7(5) 9(6/13)* 10(b7)* | `13` `#11` `sus2` |  |
| 612 | `13#5add2` | 13 #5 add2 | 5730 | 61100 | Dom13 | 0(1) 2(9)* 4(3)* 5(11) 8(#5/b13)* 9(6/13)* 10(b7)* | `13` `#5` `add2` |  |
| 613 | `13#5sus2` | 13 #5 sus2 | 5740 | 61200 | Dom13 | 0(1) 2(9)* 5(11) 8(#5/b13)* 9(6/13)* 10(b7)* | `13` `#5` `sus2` |  |
| 614 | `13b5add2` | 13 b5 add2 | 5750 | 61300 | Dom13 | 0(1) 2(9)* 4(3)* 5(11) 6(#11/b5)* 9(6/13)* 10(b7)* | `13` `b5` `add2` |  |
| 615 | `13b5sus2` | 13 b5 sus2 | 5760 | 61400 | Dom13 | 0(1) 2(9)* 5(11) 6(#11/b5)* 9(6/13)* 10(b7)* | `13` `b5` `sus2` |  |
| 616 | `7#5add9` | 7 #5 add9 | 5770 | 61500 | Dom7 | 0(1) 2(9)*¹ 4(3)* 8(#5/b13)* 10(b7)* | `7` `#5` `add9` |  |
| 617 | `7#5add11` | 7 #5 add11 | 5780 | 61600 | Dom7 | 0(1) 4(3)*¹ 5(11)* 8(#5/b13)* 10(b7)* | `7` `#5` `add11` |  |
| 618 | `maj7#5add11` | maj7 #5 add11 | 5790 | 61700 | MoreMaj | 0(1) 4(3)*¹ 5(11)* 8(#5/b13)* 11(7)* | `maj7` `#5` `add11` |  |
| 619 | `7#5add13` | 7 #5 add13 | 5800 | 61800 | Dom7 | 0(1) 4(3)*¹ 8(#5/b13)* 9(6/13)* 10(b7)* | `7` `#5` `add13` |  |
| 620 | `maj7#5add13` | maj7 #5 add13 | 5810 | 61900 | MoreMaj | 0(1) 4(3)*¹ 8(#5/b13)* 9(6/13)* 11(7)* | `maj7` `#5` `add13` |  |
| 621 | `7#5sus9` | 7 #5 sus9 | 5820 | 62000 | Dom7 | 0(1) 2(9)*¹ 8(#5/b13)* 10(b7)* | `7` `#5` `sus9` |  |
| 622 | `7#9add11` | 7 #9 add11 | 5830 | 62100 | Dom7 | 0(1) 3(m3/#9)* 4(3)* 5(11)* 7(5) 10(b7)* | `7` `#9` `add11` |  |
| 623 | `maj7#9add11` | maj7 #9 add11 | 5850 | 62200 | MoreMaj | 0(1) 3(m3/#9)* 4(3)* 5(11)* 7(5) 11(7)* | `maj7` `#9` `add11` |  |
| 624 | `7#9add13` | 7 #9 add13 | 5870 | 62300 | Dom7 | 0(1) 3(m3/#9)* 4(3)* 7(5) 9(6/13)* 10(b7)* | `7` `#9` `add13` |  |
| 625 | `maj7#9add13` | maj7 #9 add13 | 5890 | 62400 | MoreMaj | 0(1) 3(m3/#9)* 4(3)* 7(5) 9(6/13)* 11(7)* | `maj7` `#9` `add13` |  |
| 626 | `7b9add11` | 7 b9 add11 | 5840 | 62500 | Dom7 | 0(1) 1(b9)* 4(3)* 5(11)* 7(5) 10(b7)* | `7` `b9` `add11` |  |
| 627 | `maj7b9add11` | maj7 b9 add11 | 5860 | 62600 | MoreMaj | 0(1) 1(b9)* 4(3)* 5(11)* 7(5) 11(7)* | `maj7` `b9` `add11` |  |
| 628 | `7b9add13` | 7 b9 add13 | 5880 | 62700 | Dom7 | 0(1) 1(b9)* 4(3)* 7(5) 9(6/13)* 10(b7)* | `7` `b9` `add13` |  |
| 629 | `maj7b9add13` | maj7 b9 add13 | 5900 | 62800 | MoreMaj | 0(1) 1(b9)* 4(3)* 7(5) 9(6/13)* 11(7)* | `maj7` `b9` `add13` |  |
| 630 | `7#11add9` | 7 #11 add9 | 5910 | 62900 | Dom7 | 0(1) 2(9)*¹ 4(3)* 6(#11/b5)* 7(5) 10(b7)* | `7` `#11` `add9` |  |
| 631 | `7#11add13` | 7 #11 add13 | 5920 | 63000 | Dom7 | 0(1) 4(3)* 6(#11/b5)* 7(5) 9(6/13)* 10(b7)* | `7` `#11` `add13` |  |
| 632 | `maj7#11add13` | maj7 #11 add13 | 5930 | 63100 | MoreMaj | 0(1) 4(3)* 6(#11/b5)* 7(5) 9(6/13)* 11(7)* | `maj7` `#11` `add13` |  |
| 633 | `7#11sus9` | 7 #11 sus9 | 5940 | 63200 | Dom7 | 0(1) 2(9)*¹ 6(#11/b5)* 7(5) 10(b7)* | `7` `#11` `sus9` |  |
| 634 | `7b5add9` | 7 b5 add9 | 5950 | 63300 | Dom7 | 0(1) 2(9)*¹ 4(3)* 6(#11/b5)* 10(b7)* | `7` `b5` `add9` |  |
| 635 | `7b5add11` | 7 b5 add11 | 5960 | 63400 | Dom7 | 0(1) 4(3)* 5(11)* 6(#11/b5)* 10(b7)* | `7` `b5` `add11` |  |
| 636 | `maj7b5add11` | maj7 b5 add11 | 5970 | 63500 | MoreMaj | 0(1) 4(3)* 5(11)* 6(#11/b5)* 11(7)* | `maj7` `b5` `add11` |  |
| 637 | `7b5add13` | 7 b5 add13 | 5980 | 63600 | Dom7 | 0(1) 4(3)* 6(#11/b5)* 9(6/13)* 10(b7)* | `7` `b5` `add13` |  |
| 638 | `maj7b5add13` | maj7 b5 add13 | 5990 | 63700 | MoreMaj | 0(1) 4(3)* 6(#11/b5)* 9(6/13)* 11(7)* | `maj7` `b5` `add13` |  |
| 639 | `7b5sus9` | 7 b5 sus9 | 6000 | 63800 | Dom7 | 0(1) 2(9)*¹ 6(#11/b5)* 10(b7)* | `7` `b5` `sus9` |  |
| 640 | `7b13add9` | 7 b13 add9 | 6010 | 63900 | Dom7 | 0(1) 2(9)* 4(3)* 7(5) 8(#5/b13)* 10(b7)* | `7` `b13` `add9` |  |
| 641 | `7b13add11` | 7 b13 add11 | 6020 | 64000 | Dom7 | 0(1) 4(3)* 5(11)* 7(5) 8(#5/b13)* 10(b7)* | `7` `b13` `add11` |  |
| 642 | `maj7b13add11` | maj7 b13 add11 | 6030 | 64100 | MoreMaj | 0(1) 4(3)* 5(11)* 7(5) 8(#5/b13)* 11(7)* | `maj7` `b13` `add11` |  |
| 643 | `7b13sus9` | 7 b13 sus9 | 6040 | 64200 | Dom7 | 0(1) 2(9)* 7(5) 8(#5/b13)* 10(b7)* | `7` `b13` `sus9` |  |
| 644 | `9#5add11` | 9 #5 add11 | 6050 | 64300 | Dom9 | 0(1) 2(9)* 4(3)* 5(11)* 8(#5/b13)* 10(b7) | `9` `#5` `add11` |  |
| 645 | `maj9#5add11` | maj9 #5 add11 | 6060 | 64400 | MoreMaj | 0(1) 2(9)* 4(3)* 5(11)* 8(#5/b13)* 11(7) | `maj9` `#5` `add11` |  |
| 646 | `9#5add13` | 9 #5 add13 | 6070 | 64500 | Dom9 | 0(1) 2(9)*¹ 4(3)* 8(#5/b13)* 9(6/13)* 10(b7) | `9` `#5` `add13` |  |
| 647 | `maj9#5add13` | maj9 #5 add13 | 6080 | 64600 | MoreMaj | 0(1) 2(9)*¹ 4(3)* 8(#5/b13)* 9(6/13)* 11(7) | `maj9` `#5` `add13` |  |
| 648 | `9b5add11` | 9 b5 add11 | 6090 | 64700 | Dom9 | 0(1) 2(9)* 4(3)* 5(11)* 6(#11/b5)* 10(b7) | `9` `b5` `add11` |  |
| 649 | `maj9b5add11` | maj9 b5 add11 | 6100 | 64800 | MoreMaj | 0(1) 2(9)* 4(3)* 5(11)* 6(#11/b5)* 11(7) | `maj9` `b5` `add11` |  |
| 650 | `9b5add13` | 9 b5 add13 | 6110 | 64900 | Dom9 | 0(1) 2(9)*¹ 4(3)* 6(#11/b5)* 9(6/13)* 10(b7) | `9` `b5` `add13` |  |
| 651 | `maj9b5add13` | maj9 b5 add13 | 6120 | 65000 | MoreMaj | 0(1) 2(9)*¹ 4(3)* 6(#11/b5)* 9(6/13)* 11(7) | `maj9` `b5` `add13` |  |
| 652 | `9#11add13` | 9 #11 add13 | 6130 | 65100 | Dom9 | 0(1) 2(9)* 4(3)* 6(#11/b5)* 7(5) 9(6/13)* 10(b7) | `9` `#11` `add13` |  |
| 653 | `maj9#11add13` | maj9 #11 add13 | 6140 | 65200 | MoreMaj | 0(1) 2(9)* 4(3)* 6(#11/b5)* 7(5) 9(6/13)* 11(7) | `maj9` `#11` `add13` |  |
| 654 | `9b13add11` | 9 b13 add11 | 6150 | 65300 | Dom9 | 0(1) 2(9)*¹ 4(3)* 5(11)* 7(5) 8(#5/b13)* 10(b7) | `9` `b13` `add11` |  |
| 655 | `maj9b13add11` | maj9 b13 add11 | 6160 | 65400 | MoreMaj | 0(1) 2(9)*¹ 4(3)* 5(11)* 7(5) 8(#5/b13)* 11(7) | `maj9` `b13` `add11` |  |
| 656 | `11#5add9` | 11 #5 add9 | 6170 | 65500 | Dom11 | 0(1) 2(9)*¹ 4(3)* 5(11)* 8(#5/b13)* 10(b7)* | `11` `#5` `add9` |  |
| 657 | `11#5add13` | 11 #5 add13 | 6180 | 65600 | Dom11 | 0(1) 2(9) 4(3)* 5(11)* 8(#5/b13)* 9(6/13)* 10(b7)* | `11` `#5` `add13` |  |
| 658 | `maj11#5add13` | maj11 #5 add13 | 6190 | 65700 | MoreMaj | 0(1) 2(9) 4(3)* 5(11)* 8(#5/b13)* 9(6/13)* 11(7)* | `maj11` `#5` `add13` |  |
| 659 | `11#5sus9` | 11 #5 sus9 | 6200 | 65800 | Dom11 | 0(1) 2(9)*¹ 5(11)* 8(#5/b13)* 10(b7)* | `11` `#5` `sus9` |  |
| 660 | `11b5add9` | 11 b5 add9 | 6210 | 65900 | Dom11 | 0(1) 2(9)*¹ 4(3)* 5(11)* 6(#11/b5)* 10(b7)* | `11` `b5` `add9` |  |
| 661 | `11b5add13` | 11 b5 add13 | 6220 | 66000 | Dom11 | 0(1) 2(9) 4(3)* 5(11)* 6(#11/b5)* 9(6/13)* 10(b7)* | `11` `b5` `add13` |  |
| 662 | `maj11b5add13` | maj11 b5 add13 | 6230 | 66100 | MoreMaj | 0(1) 2(9) 4(3)* 5(11)* 6(#11/b5)* 9(6/13)* 11(7)* | `maj11` `b5` `add13` |  |
| 663 | `11b5sus9` | 11 b5 sus9 | 6280 | 66200 | Dom11 | 0(1) 2(9)*¹ 5(11)* 6(#11/b5)* 10(b7)* | `11` `b5` `sus9` |  |
| 664 | `11#9add13` | 11 #9 add13 | 6240 | 66300 | Dom11 | 0(1) 3(m3/#9)* 4(3)* 5(11)* 7(5) 9(6/13)* 10(b7)* | `11` `#9` `add13` |  |
| 665 | `maj11#9add13` | maj11 #9 add13 | 6250 | 66400 | MoreMaj | 0(1) 3(m3/#9)* 4(3)* 5(11)* 7(5) 9(6/13)* 11(7)* | `maj11` `#9` `add13` |  |
| 666 | `11b9add13` | 11 b9 add13 | 6260 | 66500 | Dom11 | 0(1) 1(b9)* 4(3)* 5(11)* 7(5) 9(6/13)* 10(b7)* | `11` `b9` `add13` |  |
| 667 | `maj11b9add13` | maj11 b9 add13 | 6270 | 66600 | MoreMaj | 0(1) 1(b9)* 4(3)* 5(11)* 7(5) 9(6/13)* 11(7)* | `maj11` `b9` `add13` |  |
| 668 | `13#11add9` | 13 #11 add9 | 6290 | 66700 | Dom13 | 0(1) 2(9)* 4(3)* 6(#11/b5)* 7(5) 9(6/13)* 10(b7)* | `13` `#11` `add9` |  |
| 669 | `13#11sus9` | 13 #11 sus9 | 6300 | 66800 | Dom13 | 0(1) 2(9)* 6(#11/b5)* 7(5) 9(6/13)* 10(b7)* | `13` `#11` `sus9` |  |
| 670 | `13#5add9` | 13 #5 add9 | 6310 | 66900 | Dom13 | 0(1) 2(9)* 4(3)* 5(11) 8(#5/b13)* 9(6/13)* 10(b7)* | `13` `#5` `add9` |  |
| 671 | `13#5add11` | 13 #5 add11 | 6320 | 67000 | Dom13 | 0(1) 2(9) 4(3)* 5(11)* 8(#5/b13)* 9(6/13)* 10(b7)* | `13` `#5` `add11` |  |
| 672 | `maj13#5add11` | maj13 #5 add11 | 6330 | 67100 | MoreMaj | 0(1) 2(9) 4(3)* 5(11)* 8(#5/b13)* 9(6/13)* 11(7)* | `maj13` `#5` `add11` |  |
| 673 | `13#5sus9` | 13 #5 sus9 | 6340 | 67200 | Dom13 | 0(1) 2(9)* 5(11) 8(#5/b13)* 9(6/13)* 10(b7)* | `13` `#5` `sus9` |  |
| 674 | `13b5add9` | 13 b5 add9 | 6350 | 67300 | Dom13 | 0(1) 2(9)* 4(3)* 5(11) 6(#11/b5)* 9(6/13)* 10(b7)* | `13` `b5` `add9` |  |
| 675 | `13b5add11` | 13 b5 add11 | 6360 | 67400 | Dom13 | 0(1) 2(9) 4(3)* 5(11)* 6(#11/b5)* 9(6/13)* 10(b7)* | `13` `b5` `add11` |  |
| 676 | `maj13b5add11` | maj13 b5 add11 | 6370 | 67500 | MoreMaj | 0(1) 2(9) 4(3)* 5(11)* 6(#11/b5)* 9(6/13)* 11(7)* | `maj13` `b5` `add11` |  |
| 677 | `13b5sus9` | 13 b5 sus9 | 6380 | 67600 | Dom13 | 0(1) 2(9)* 5(11) 6(#11/b5)* 9(6/13)* 10(b7)* | `13` `b5` `sus9` |  |
| 678 | `maj7#5add9` | maj7 #5 add9 | 6390 | 67700 | MoreMaj | 0(1) 2(9)*¹ 4(3)* 8(#5/b13)* 11(7)* | `maj7` `#5` `add9` |  |
| 679 | `maj7#11add9` | maj7 #11 add9 | 6400 | 67800 | MoreMaj | 0(1) 2(9)*¹ 4(3)* 6(#11/b5)* 7(5) 11(7)* | `maj7` `#11` `add9` |  |
| 680 | `maj7b5add9` | maj7 b5 add9 | 6410 | 67900 | MoreMaj | 0(1) 2(9)*¹ 4(3)* 6(#11/b5)* 11(7)* | `maj7` `b5` `add9` |  |
| 681 | `maj7b13add9` | maj7 b13 add9 | 6420 | 68000 | MoreMaj | 0(1) 2(9)* 4(3)* 7(5) 8(#5/b13)* 11(7)* | `maj7` `b13` `add9` |  |
| 682 | `maj11#5add9` | maj11 #5 add9 | 6430 | 68100 | MoreMaj | 0(1) 2(9)*¹ 4(3)* 5(11)* 8(#5/b13)* 11(7)* | `maj11` `#5` `add9` |  |
| 683 | `maj11b5add9` | maj11 b5 add9 | 6440 | 68200 | MoreMaj | 0(1) 2(9)*¹ 4(3)* 5(11)* 6(#11/b5)* 11(7)* | `maj11` `b5` `add9` |  |
| 684 | `maj13#11add9` | maj13 #11 add9 | 6450 | 68300 | MoreMaj | 0(1) 2(9)* 4(3)* 6(#11/b5)* 7(5) 9(6/13)* 11(7)* | `maj13` `#11` `add9` |  |
| 685 | `maj13#5add9` | maj13 #5 add9 | 6460 | 68400 | MoreMaj | 0(1) 2(9)* 4(3)* 5(11) 8(#5/b13)* 9(6/13)* 11(7)* | `maj13` `#5` `add9` |  |
| 686 | `maj13b5add9` | maj13 b5 add9 | 6470 | 68500 | MoreMaj | 0(1) 2(9)* 4(3)* 5(11) 6(#11/b5)* 9(6/13)* 11(7)* | `maj13` `b5` `add9` |  |
| 687 | `m_maj7#5` | minor major7 #5 | 6480 | 68600 | MoreMin | 0(1) 3(m3/#9)* 8(#5/b13)* 11(7)* | `m` `maj7` `#5` |  |
| 688 | `m_maj7b5` | minor major7 b5 | 6490 | 68700 | MoreMin | 0(1) 3(m3/#9)* 6(#11/b5)* 11(7)* | `m` `maj7` `b5` |  |
| 689 | `m_maj7#11` | minor major7 #11 | 6500 | 68800 | MoreMin | 0(1) 3(m3/#9)* 6(#11/b5)* 7(5) 11(7)* | `m` `maj7` `#11` |  |
| 690 | `m_maj7b13` | minor major7 b13 | 6510 | 68900 | MoreMin | 0(1) 3(m3/#9)* 7(5) 8(#5/b13)* 11(7)* | `m` `maj7` `b13` |  |
| 691 | `m_maj9#5` | minor major9 #5 | 6520 | 69000 | MoreMin | 0(1) 2(9)* 3(m3/#9)* 8(#5/b13)* 11(7)* | `m` `maj9` `#5` |  |
| 692 | `m_maj9b5` | minor major9 b5 | 6530 | 69100 | MoreMin | 0(1) 2(9)* 3(m3/#9)* 6(#11/b5)* 11(7)* | `m` `maj9` `b5` |  |
| 693 | `m_maj9#11` | minor major9 #11 | 6540 | 69200 | MoreMin | 0(1) 2(9)* 3(m3/#9)* 6(#11/b5)* 7(5) 11(7)* | `m` `maj9` `#11` |  |
| 694 | `m_maj9b13` | minor major9 b13 | 6550 | 69300 | MoreMin | 0(1) 2(9)* 3(m3/#9)* 7(5) 8(#5/b13)* 11(7)* | `m` `maj9` `b13` |  |
| 695 | `m_maj11#5` | minor major11 #5 | 6560 | 69400 | MoreMin | 0(1) 2(9) 3(m3/#9)* 5(11)* 8(#5/b13)* 11(7)* | `m` `maj11` `#5` |  |
| 696 | `m_maj11b5` | minor major11 b5 | 6570 | 69500 | MoreMin | 0(1) 2(9) 3(m3/#9)* 5(11)* 6(#11/b5)* 11(7)* | `m` `maj11` `b5` |  |
| 697 | `m_maj11b13` | minor major11 b13 | 6580 | 69600 | MoreMin | 0(1) 2(9) 3(m3/#9)* 5(11)* 7(5) 8(#5/b13)* 11(7)* | `m` `maj11` `b13` |  |
| 698 | `m_maj13#5` | minor major13 #5 | 6590 | 69700 | MoreMin | 0(1) 2(9) 3(m3/#9)* 5(11) 8(#5/b13)* 9(6/13)* 11(7)* | `m` `maj13` `#5` |  |
| 699 | `m_maj13b5` | minor major13 b5 | 6600 | 69800 | MoreMin | 0(1) 2(9) 3(m3/#9)* 5(11) 6(#11/b5)* 9(6/13)* 11(7)* | `m` `maj13` `b5` |  |
| 700 | `m_maj13#11` | minor major13 #11 | 6610 | 69900 | MoreMin | 0(1) 2(9) 3(m3/#9)* 5(11) 6(#11/b5)* 7(5) 9(6/13)* 11(7)* | `m` `maj13` `#11` |  |
| 701 | `maj11` | major11 | 6620 | 70000 | MoreMaj | 0(1) 2(9) 4(3)* 5(11)* 7(5) 11(7)* | `maj11` |  |
| 702 | `maj11omit3` | major11 omit3 | 6770 | 70100 | MoreMaj | 0(1) 2(9) 5(11)* 7(5) 11(7)* | `maj11` `omit3` |  |
| 703 | `maj11omit5` | major11 omit5 | 6780 | 70200 | MoreMaj | 0(1) 2(9) 4(3)* 5(11)* 11(7)* | `maj11` `omit5` |  |
| 704 | `maj11add9` | major11 add9 | 6790 | 70300 | MoreMaj | 0(1) 2(9)* 4(3)* 5(11)* 7(5) 11(7)* | `maj11` `add9` |  |
| 705 | `maj11add13` | major11 add13 | 6800 | 70400 | MoreMaj | 0(1) 4(3)* 5(11)* 7(5) 9(6/13)* 11(7)* | `maj11` `add13` |  |
| 706 | `maj11b5` | major11 b5 | 6640 | 70500 | MoreMaj | 0(1) 2(9) 4(3)* 5(11)* 6(#11/b5)* 11(7)* | `maj11` `b5` |  |
| 707 | `maj11b5omit3` | major11 b5 omit3 | 6820 | 70600 | MoreMaj | 0(1) 2(9) 5(11)* 6(#11/b5)* 11(7)* | `maj11` `b5` `omit3` |  |
| 708 | `maj11#5` | major11 #5 | 6630 | 70700 | MoreMaj | 0(1) 2(9) 4(3)* 5(11)* 8(#5/b13)* 11(7)* | `maj11` `#5` |  |
| 709 | `maj11#5omit3` | major11 #5 omit3 | 6810 | 70800 | MoreMaj | 0(1) 2(9) 5(11)* 8(#5/b13)* 11(7)* | `maj11` `#5` `omit3` |  |
| 710 | `maj11b9` | major11 b9 | 6650 | 70900 | MoreMaj | 0(1) 1(b9)* 4(3)* 5(11)* 7(5) 11(7)* | `maj11` `b9` |  |
| 711 | `maj11b9omit3` | major11 b9 omit3 | 6830 | 71000 | MoreMaj | 0(1) 1(b9) 5(11)* 7(5) 8(#5/b13)* 11(7)* | `maj11` `b9` `omit3` |  |
| 712 | `maj11b9omit5` | major11 b9 omit5 | 6850 | 71100 | MoreMaj | 0(1) 1(b9)* 4(3)* 5(11)* 11(7)* | `maj11` `b9` `omit5` |  |
| 713 | `maj11#9` | major11 #9 | 6660 | 71200 | MoreMaj | 0(1) 3(m3/#9)* 4(3)* 5(11)* 7(5) 11(7)* | `maj11` `#9` |  |
| 714 | `maj11#9omit3` | major11 #9 omit3 | 6840 | 71300 | MoreMaj | 0(1) 3(m3/#9)* 5(11)* 7(5) 8(#5/b13)* 11(7)* | `maj11` `#9` `omit3` |  |
| 715 | `maj11#9omit5` | major11 #9 omit5 | 6860 | 71400 | MoreMaj | 0(1) 3(m3/#9)* 4(3)* 5(11)* 11(7)* | `maj11` `#9` `omit5` |  |
| 716 | `maj11b13` | major11 b13 | 6670 | 71500 | MoreMaj | 0(1) 2(9) 4(3)* 5(11)* 7(5) 8(#5/b13)* 11(7)* | `maj11` `b13` |  |
| 717 | `maj11b13omit3` | major11 b13 omit3 | 6870 | 71600 | MoreMaj | 0(1) 2(9) 5(11)* 6(#11/b5)* 8(#5/b13)* 11(7)* | `maj11` `b13` `omit3` |  |
| 718 | `maj11b13omit5` | major11 b13 omit5 | 6880 | 71700 | MoreMaj | 0(1) 2(9) 4(3)* 5(11)* 8(#5/b13)* 11(7)* | `maj11` `b13` `omit5` |  |
| 719 | `maj11#5b5` | major11 #5 b5 | 6680 | 71800 | MoreMaj | 0(1) 2(9) 4(3)* 5(11)* 6(#11/b5)* 8(#5/b13)* 11(7) | `maj11` `#5` `b5` |  |
| 720 | `maj11#5b5omit3` | major11 #5 b5 omit3 | 6890 | 71900 | MoreMaj | 0(1) 2(9) 5(11)* 6(#11/b5)* 8(#5/b13)* 11(7)* | `maj11` `#5` `b5` `omit3` |  |
| 721 | `maj11b9#5` | major11 b9 #5 | 6690 | 72000 | MoreMaj | 0(1) 1(b9)* 4(3)* 5(11)* 8(#5/b13)* 11(7) | `maj11` `b9` `#5` |  |
| 722 | `maj11b9#5omit3` | major11 b9 #5 omit3 | 6900 | 72100 | MoreMaj | 0(1) 1(b9)* 5(11)* 8(#5/b13)* 11(7)* | `maj11` `b9` `#5` `omit3` |  |
| 723 | `maj11b9b5` | major11 b9 b5 | 6700 | 72200 | MoreMaj | 0(1) 1(b9)* 4(3)* 5(11)* 6(#11/b5)* 11(7) | `maj11` `b9` `b5` |  |
| 724 | `maj11b9b5omit3` | major11 b9 b5 omit3 | 6910 | 72300 | MoreMaj | 0(1) 1(b9)* 5(11)* 6(#11/b5)* 11(7)* | `maj11` `b9` `b5` `omit3` |  |
| 725 | `maj11#9#5` | major11 #9 #5 | 6710 | 72400 | MoreMaj | 0(1) 3(m3/#9)* 4(3)* 5(11)* 8(#5/b13)* 11(7) | `maj11` `#9` `#5` |  |
| 726 | `maj11#9#5omit3` | major11 #9 #5 omit3 | 6920 | 72500 | MoreMaj | 0(1) 3(m3/#9)* 5(11)* 8(#5/b13)* 11(7)* | `maj11` `#9` `#5` `omit3` |  |
| 727 | `maj11#9b5` | major11 #9 b5 | 6720 | 72600 | MoreMaj | 0(1) 3(m3/#9)* 4(3)* 5(11)* 6(#11/b5)* 11(7) | `maj11` `#9` `b5` |  |
| 728 | `maj11#9b5omit3` | major11 #9 b5 omit3 | 6930 | 72700 | MoreMaj | 0(1) 3(m3/#9)* 5(11)* 6(#11/b5)* 11(7)* | `maj11` `#9` `b5` `omit3` |  |
| 729 | `maj11#9b9` | major11 #9 b9 | 6730 | 72800 | MoreMaj | 0(1) 1(b9)* 3(m3/#9)* 4(3)* 5(11)* 7(5) 11(7) | `maj11` `#9` `b9` |  |
| 730 | `maj11#9b9omit3` | major11 #9 b9 omit3 | 6940 | 72900 | MoreMaj | 0(1) 1(b9)* 3(m3/#9)* 5(11)* 7(5) 11(7)* | `maj11` `#9` `b9` `omit3` |  |
| 731 | `maj11#9b9omit5` | major11 #9 b9 omit5 | 6950 | 73000 | MoreMaj | 0(1) 1(b9)* 3(m3/#9)* 4(3)* 5(11)* 11(7)* | `maj11` `#9` `b9` `omit5` |  |
| 732 | `maj11b13b5` | major11 b13 b5 | 6740 | 73100 | MoreMaj | 0(1) 2(9) 4(3)* 5(11)* 6(#11/b5)* 8(#5/b13)* 11(7) | `maj11` `b13` `b5` |  |
| 733 | `maj11b13b5omit3` | major11 b13 b5 omit3 | 6960 | 73200 | MoreMaj | 0(1) 2(9) 5(11)* 6(#11/b5)* 8(#5/b13)* 11(7)* | `maj11` `b13` `b5` `omit3` |  |
| 734 | `maj11b13#9` | major11 b13 #9 | 6750 | 73300 | MoreMaj | 0(1) 3(m3/#9)* 4(3)* 5(11)* 7(5) 8(#5/b13)* 11(7) | `maj11` `b13` `#9` |  |
| 735 | `maj11b13#9omit3` | major11 b13 #9 omit3 | 6970 | 73400 | MoreMaj | 0(1) 3(m3/#9)* 5(11)* 7(5) 8(#5/b13)* 11(7)* | `maj11` `b13` `#9` `omit3` |  |
| 736 | `maj11b13#9omit5` | major11 b13 #9 omit5 | 6980 | 73500 | MoreMaj | 0(1) 3(m3/#9)* 4(3)* 5(11)* 8(#5/b13)* 11(7)* | `maj11` `b13` `#9` `omit5` |  |
| 737 | `maj11b13b9` | major11 b13 b9 | 6760 | 73600 | MoreMaj | 0(1) 1(b9)* 4(3)* 5(11)* 7(5) 8(#5/b13)* 11(7) | `maj11` `b13` `b9` |  |
| 738 | `maj11b13b9omit3` | major11 b13 b9 omit3 | 6990 | 73700 | MoreMaj | 0(1) 1(b9)* 5(11)* 7(5) 8(#5/b13)* 11(7)* | `maj11` `b13` `b9` `omit3` |  |
| 739 | `maj11b13b9omit5` | major11 b13 b9 omit5 | 7000 | 73800 | MoreMaj | 0(1) 1(b9)* 4(3)* 5(11)* 8(#5/b13)* 11(7)* | `maj11` `b13` `b9` `omit5` |  |
| 740 | `maj11sus2` | major11 sus2 | 7070 | 73900 | MoreMaj | 0(1) 2(9)*¹ 5(11)* 7(5) 11(7)* | `maj11` `sus2` |  |
| 741 | `maj11#5sus2` | major11 #5 sus2 | 7010 | 74000 | MoreMaj | 0(1) 2(9)*¹ 5(11)* 8(#5/b13)* 11(7)* | `maj11` `#5` `sus2` |  |
| 742 | `maj11b5sus2` | major11 b5 sus2 | 7020 | 74100 | MoreMaj | 0(1) 2(9)*¹ 5(11)* 6(#11/b5)* 11(7)* | `maj11` `b5` `sus2` |  |
| 743 | `maj11b13sus2` | major11 b13 sus2 | 7030 | 74200 | MoreMaj | 0(1) 2(9)*¹ 5(11)* 7(5) 8(#5/b13)* 11(7)* | `maj11` `b13` `sus2` |  |
| 744 | `maj11#5b5sus2` | major11 #5 b5 sus2 | 7040 | 74300 | MoreMaj | 0(1) 2(9)*¹ 5(11)* 6(#11/b5)* 8(#5/b13)* 11(7)* | `maj11` `#5` `b5` `sus2` |  |
| 745 | `maj11sus9` | major11 sus9 | 7050 | 74400 | MoreMaj | 0(1) 2(9)*¹ 5(11)* 7(5) 11(7)* | `maj11` `sus9` |  |
| 746 | `maj11#5sus9` | major11 #5 sus9 | 7060 | 74500 | MoreMaj | 0(1) 2(9)*¹ 5(11)* 8(#5/b13)* 11(7)* | `maj11` `#5` `sus9` |  |
| 747 | `maj11b5sus9` | major11 b5 sus9 | 7080 | 74600 | MoreMaj | 0(1) 2(9)*¹ 5(11)* 6(#11/b5)* 11(7)* | `maj11` `b5` `sus9` |  |
| 748 | `maj11b13sus9` | major11 b13 sus9 | 7090 | 74700 | MoreMaj | 0(1) 2(9)*¹ 5(11)* 7(5) 8(#5/b13)* 11(7)* | `maj11` `b13` `sus9` |  |
| 749 | `7#4` | 7 #4 | 7240 | 74800 | Dom7 | 0(1) 4(3)* 6(#11/b5)*¹ 7(5) 10(b7)* | `7` `#4` |  |
| 750 | `9#4` | 9 #4 | 7250 | 74900 | Dom9 | 0(1) 2(9)* 4(3)* 6(#11/b5)*¹ 7(5) 10(b7)* | `9` `#4` |  |
| 751 | `5#4` | 5 #4 | 7260 | 75000 | Other | 0(1) 6(#11/b5)* 7(5)* | `5` `#4` |  |
| 752 | `m_#4` | minor #4 | 7270 | 75100 | MoreMin | 0(1) 3(m3/#9)* 6(#11/b5)* 7(5)* | `m` `#4` |  |
| 753 | `maj7#4` | major7 #4 | 7280 | 75200 | MoreMaj | 0(1) 4(3)* 6(#11/b5)* 7(5) 11(7)* | `maj7` `#4` |  |
| 754 | `maj9#4` | major9 #4 | 7290 | 75300 | MoreMaj | 0(1) 2(9)* 4(3)* 6(#11/b5)* 7(5) 11(7)* | `maj9` `#4` |  |
| 755 | `sus4add9` | sus4 add9 | 7310 | 75400 | Other | 0(1) 2(9)* 5(11)*¹ 7(5) | `sus4` `add9` |  |
| 756 | `sus4add2` | sus4 add2 | 7320 | 75500 | Other | 0(1) 2(9)* 5(11)*¹ 7(5) | `sus4` `add2` |  |
| 757 | `sus2add4` | sus2 add4 | 7330 | 75600 | Other | 0(1) 2(9)* 5(11)*¹ 7(5) | `sus2` `add4` |  |
| 758 | `sus9add4` | sus9 add4 | 7340 | 75700 | Other | 0(1) 2(9)* 5(11)*¹ 7(5) | `sus9` `add4` |  |
| 759 | `add11add9` | add11 add9 | 7350 | 75800 | Other | 0(1) 2(9)* 4(3)* 5(11)* 7(5) | `add11` `add9` |  |
| 760 | `add11` | add11 | 7351 | 75801 | MoreMaj | 0(1) 4(3)* 5(11)* 7(5)* | `add11` |  |
| 761 | `add4add2` | add4 add2 | 7360 | 75900 | Other | 0(1) 2(9)* 4(3)* 5(11)* 7(5) | `add4` `add2` |  |
| 762 | `m_aug` | minor aug | 7370 | 76000 | MoreMin | 0(1) 3(m3/#9)* 8(#5/b13)*¹ | `m` `aug` |  |
| 763 | `m_sus4` | minor sus4 | 7380 | 76100 | MoreMin | 0(1) 5(11)*¹ 7(5)* | `m` `sus4` |  |
| 764 | `m6sus4` | minor6 sus4 | 7390 | 76200 | MoreMin | 0(1) 5(11)*¹ 7(5) 9(6/13)* | `m` `6` `sus4` |  |
| 765 | `m7sus4` | minor7 sus4 | 7400 | 76300 | MoreMin | 0(1) 5(11)*¹ 7(5) 10(b7)* | `m` `7` `sus4` |  |
| 766 | `m9sus4` | minor9 sus4 | 7410 | 76400 | MoreMin | 0(1) 2(9)* 5(11)*¹ 7(5) 10(b7)* | `m` `9` `sus4` |  |
| 767 | `m13sus4` | minor13 sus4 | 7420 | 76500 | MoreMin | 0(1) 2(9)* 5(11)*¹ 7(5) 9(6/13)* 10(b7)* | `m` `13` `sus4` |  |

## Takeaways for Piano Trainer
1. Store a chord type as data: a semitone set with vital/optional flags, an ordered list of suffix tokens, and a priority. Recognising a typed or played chord is then a set lookup, and conflicts are broken by priority (lowest wins). Sibelius ships 767 types with 192 ambiguous interval sets, so the priority table matters.
2. Keep typing tolerant: accept suffix tokens in any order (the 45 tokens) and render them in canonical order. Show unrecognised input in red but don't block entry.
3. Keep the meaning (chord type id) separate from its appearance (suffix appearance / parentheses / stacking). House-style rules decide the appearance globally, with per-type overrides.
4. Piano voicing for playback is not stored per type in the factory data (0 MIDI voicings). Derive it from `semitones`.
5. The factory guitar diagrams (2,140, including 235 for ukulele) are optional for a piano app. The vital/OnlyOnce flags are enough to generate keyboard voicings that may leave out the 5th or the root.
