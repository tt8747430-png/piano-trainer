# Sibelius 26.8 — instrument library (instruments, ensembles, families/score order, staff types, clefs)

Data file: [`instruments.json`](instruments.json) (725 instruments, 8 ensembles, 82 families, 249 staff types incl. drum maps and tab tunings, 26 clefs, dialog field lists).
Version analysed: Avid Sibelius 26.8.0.12116 (`/Applications/Sibelius.app`). Static analysis only; Sibelius was not launched.

## 1. Where the instrument definitions live (exact)

| Candidate | Result | How checked |
|---|---|---|
| `Contents/MacOS/Sibelius` plain ASCII / UTF-16LE / UTF-16BE strings | **No instrument definitions.** Only stray names (a part-file-name abbreviation table: "Violin I", "VnI, VlnI", "Contrabasses"… and clef names) | Node strings scanner (ASCII + UTF-16LE/BE, both byte parities), 1,013,047 strings; macOS `strings` has no `-e` flag |
| **Qt resources inside `Contents/MacOS/Sibelius`** | **Found.** One zlib-compressed resource at file offset **181,229,862** (4-byte big-endian length 6,410,294 just before it) inflates to a UTF-16LE (BOM FF FE) text-format score beginning `SifFileVersion "10690020"`, `Type "Score"`. Its `Music` block holds `InstrumentList` (725 `InstrumentDefinition`), `EnsembleList` (8 `Ensemble` → 82 `Family`), `StaveTypes` (249 `StaveType`, 1,383 `DrumKitSound`), `ClefStyles` (26). sha256 of inflated bytes `1036e299…be1475` | Scan for `78 9c/78 da/78 01/78 5e` preceded by a plausible BE length, `zlib.inflateSync`, `iconv -f UTF-16`, then a small recursive-descent parser for the `Key "value"` / `{ }` syntax (scratch scripts, not in repo) |
| House styles `Resources/en.lproj/House Styles/*.lib` | Opaque. Magic `0F "SIBELIUS"`, then byte entropy 7.998 bits/byte; no zlib stream decodes at any offset; no instrument strings in ASCII/UTF-16 | Node entropy + inflate-at-every-`78xx`-offset probe |
| Manuscript Paper `*.sib`, Worksheet Creator `*.sib` | Opaque, same container (entropy 7.998–7.999, no zlib) | same probe |
| `Components/Sounds/*.xml` (sound sets) | Map sound IDs → MIDI programs / keyswitches per device; **no** instrument definitions. `GeneralMIDI.xml` used for the inferred `gmFallback` and GM drum pitches | regex over XML |
| `Components/MusicXML` and embedded MusicXML `sounds.xml` (MusicXML 4.0) | MusicXML sound-ID vocabulary only (894 ids), not Sibelius definitions | grep |
| `/Library/Application Support/Avid/Sibelius/` | Only `_manuscript/ACr2`, `_manuscript/Plugins_v2`; no instrument data | `ls -R` |

The manual agrees that instrument types, ensembles and staff types live **inside each score** and travel to other scores via an exported house style or a manuscript paper (Reference p.241); built-in types are "predefined instrument types included in all scores" (Reference p.243); exporting to Sibelius 4-era formats drops new instrument definitions, staff types and ensemble data (Reference p.159). The embedded score is therefore the factory default that every new score starts with — *inferred* (it is the only copy of the list in the bundle, and its default-selected instrument is Piano, matching the dialog).

## 2. Field model (exact field names → dialog label)

Raw fields of every `InstrumentDefinition` (all 725 have the same 40 fields). Dialog labels from Reference p.244–246; mapping is *inferred* from names + verified values.

| Raw field | JSON | Dialog label (Edit Instrument) | Encoding / notes |
|---|---|---|---|
| `Id` | `id` | — | stable key, e.g. `instrument.wind.clarinet.bflat` |
| `DialogName` | `name` | Name in dialogs | `^b`/`^#` = music-font flat/sharp (Reference p.244); shown as ♭/♯ in JSON |
| `Name` | `internalName` | — | not unique-looking ("Piano (2)", "Guitar (9)") — legacy internal label |
| `FullName` / `ShortName` | `fullName` / `shortName` | Full name in score / Short name in score | |
| `InstrumentChangeName` / `…WarningName` | same | Instrument change name / Instrument change warning name | defaults = full / short name |
| `Native*` (5 fields) | — | Language (localized builds) | identical to English fields in this build |
| `StaveTypeId`, `NumStaves` | `staffType`, `numStaves` | Type of staff, Number of staves, Edit Staff Type | 1 or 2 staves only |
| `Clef` / `PartClef` / `OtherClef` | `clefs.soundingPitch` / `transposedPitch` / `secondStaff` | Sounding pitch clef / Transposed pitch clef / Clef for second staff | |
| `BracketGroup` | `bracketWith` | Bracket with | 9 values, table §6 |
| `BottomNote`,`TopNote` | `range.professional` | Range (professional) | **MIDI × 2** (half-semitone units), **sounding pitch** |
| `ComfortableBottomNote`,`ComfortableTopNote` | `range.comfortable` | Range (comfortable) | same |
| `PartDiat`,`PartChrom2` | `transposition.transposingScore` | Transposition: Transposing score | sounding − written: diatonic steps, half-semitones |
| `ScoreDiat`,`ScoreChrom2` | `transposition.concertScore` | Transposition: Non-transposing score | octave displacement kept even in concert pitch (piccolo, bass, tenor voice, guitar…) |
| `DefaultSoundID` | `playback.defaultSoundId` | Best sound | SoundWorld ID |
| `Pan`, `Balance`, `Distance` | `playback.pan/volume/distance` | Pan (−100..100), Volume, Distance | |
| `GlissType` | `glissando` | Glissando type | CONTINUOUS / CHROMATIC / WHITENOTES / NOGLISS (Black notes appears in the manual but no built-in instrument uses it) |
| `IsVocal` | `isVocal` | Vocal staff | |
| `TabInstrumentStyleIdToUseForStringTunings` | `chordSymbols.tabInstrumentForStringTunings` | Tab instrument to use for string tunings | |
| `ShowGuitarDiagramsByDefault` | `chordSymbols.showGuitarChordDiagramsByDefault` | Show guitar chord diagram by default | false for 34 instruments (bass guitars etc.) |
| `IsDynamic` | `notationAndTab` | — | true for the 7 "[notation & tab]" guitar/bass/ukulele instruments (2 staves, linked tab) |
| `Compulsory` | `predefined` | — | true for 724; false only for `instrument.fretted.guitar.electric.8-string.tab` |
| `MIDIFileProb` | `midiFileImportProbability` | — | 0/25/50/75/80/90/100; meaning inferred (MIDI-file import instrument guessing) |
| `ShowTransposition`, `TranspositionName` | — | — | false / empty for all 725 |

## 3. Ensembles (the "Choose from" list) and families = score order (exact)

Order of families within an ensemble = default vertical order of new staves; order of instruments within a family = order inside that section (Reference p.242–243). Source: `EnsembleList`.

| Ensemble (id) | Default family → instrument | Families in order (instrument count) |
|---|---|---|
| All Instruments (`ensemble.all`) | Keyboards → `instrument.keyboard.piano` | Woodwind (91) › Brass (93) › Orchestral Unpitched Percussion (23) › Band Unpitched Percussion (9) › Drum Kit and Drum Set (20) › African Unpitched Percussion (15) › Latin American Unpitched Percussion (38) › Other Unpitched Percussion (23) › Pitched Percussion (43) › Classical Guitar (10) › Acoustic Guitar (15) › 12-string Guitar (9) › Semi-Acoustic Guitar (9) › Jazz Guitar (10) › Electric Guitar (13) › Hawaiian Guitar (19) › Resonator Guitar (12) › European Guitars (6) › South American Guitars (39) › Banjo (17) › Lute (15) › Balalaika (10) › Other Fretted Instruments (19) › Bass Guitar (36) › Singers (24) › Keyboards (24) › Synths (40) › Strings (24) › Others (24) |
| Band Instruments (`ensemble.band`) | Woodwind → `instrument.wind.flute` | Woodwind (24) › Brass (45) › Percussion and Drums (25) › Pitched Percussion (16) › Strings (5) |
| Common Instruments (`ensemble.common`) | Keyboards → `instrument.keyboard.piano` | Woodwind (19) › Brass (13) › Percussion and Drums (18) › Pitched Percussion (7) › Guitars (29) › Singers (14) › Keyboards (11) › Strings (15) › Others (3) |
| Jazz Instruments (`ensemble.jazz`) | Rhythm Section → `instrument.keyboard.piano` | Woodwind (19) › Brass (16) › Strings (12) › Singers (6) › Pitched Percussion (8) › Rhythm Section (31) |
| Orchestral Instruments (`ensemble.orchestral`) | Keyboards → `instrument.keyboard.piano` | Woodwind (28) › Brass (27) › Percussion and Drums (29) › Pitched Percussion (18) › Singers (8) › Keyboards (7) › Strings (14) |
| Orff Instruments (`ensemble.orff`) | Keyboards → `instrument.keyboard.piano` | Woodwind (8) › Melodic Percussion (9) › Body Percussion (4) › Other Non-melodic Percussion (19) › Other Melodic Percussion (14) › Guitars (4) › Singers (9) › Keyboards (2) › Strings (5) |
| Rock and Pop Instruments (`ensemble.rockandpop`) | Keyboards → `instrument.keyboard.piano` | Wind and Brass (11) › Percussion and Drums (28) › Pitched Percussion (2) › Acoustic Guitar (10) › 12-string Guitar (9) › Semi-Acoustic Guitar (9) › Electric Guitar (11) › Bass Guitar (33) › Singers (2) › Keyboards (14) › Strings (6) |
| World Instruments (`ensemble.world`) | India → `instrument.wind.flute.bansuri` | Africa (7) › Americas (39) › Far East (12) › India (8) › Mid East (6) › Shakers (11) |

Data quirk (exact): the manual says an instrument can be in only one family per ensemble (Reference p.242–243), yet the factory data has 12 duplicate memberships — e.g. Piano is in *Pitched Percussion*, *Keyboards* **and** *Others* of All Instruments; Harp is in *Pitched Percussion* and *Strings*. Full list: `duplicateFamilyMemberships` in the JSON. A Piano Trainer model should allow many-to-many family membership.

## 4. Counts (exact, computed from the JSON)

| Metric | Value |
|---|---|
| Instruments | 725 (manual: "more than 600", Reference p.241) |
| Pitched / unpitched percussion / tablature staff | 428 / 129 / 168 |
| Two-staff instruments | 43 |
| Vocal staves | 25 |
| Transposing in transposing score | 215 |
| Octave-displaced even in concert score | 115 |
| `gmFallback` exact sound-ID match / ancestor match (inferred) | 291 / 305 (unpitched instruments use the drum map instead) |

## 5. Staff types (exact; 249 total)

| Category | Count | Examples |
|---|---|---|
| pitched | 11 | `stafftype.pitched.0.hidden` "No lines (hidden)", `stafftype.pitched.0.show.barlines` "No lines (barlines shown)", `stafftype.pitched.0.show.barrests` "No lines (bar rests shown)", `stafftype.pitched.0.stick.notation` "Stick notation", `stafftype.pitched.1` "1 line", `stafftype.pitched.2` "2 lines"… |
| percussion | 125 | `stafftype.percussion.1.anvil` "Anvil staff", `stafftype.percussion.1.bass.drum` "Bass Drum staff", `stafftype.percussion.1.bongos.bell.high` "Bongo Bell [High] staff", `stafftype.percussion.1.bongos.bell.low` "Bongo Bell [Low] staff", `stafftype.percussion.1.brake-drum` "Brake Drum [1 line] staff", `stafftype.percussion.1.cabasa` "1 line (cabasa)"… |
| tab | 113 | `stafftype.tab.3.balalaika.alto` "Balalaika tab (Alto)", `stafftype.tab.3.balalaika.bass` "Balalaika tab (Bass)", `stafftype.tab.3.balalaika.contrabass` "Balalaika tab (Contrabass)", `stafftype.tab.3.balalaika.prima` "Balalaika tab (Prima)", `stafftype.tab.3.balalaika.second` "Balalaika tab (Second)", `stafftype.tab.3.dulcimer.DAA` "Dulcimer tab (DAA tuning)"… |

Pitched staff types (all 11):

| Id | Name | Lines | Key sigs | Ledger lines | Rhythms | Bar rests |
|---|---|---|---|---|---|---|
| `stafftype.pitched.0.hidden` | No lines (hidden) | 0 | false | false | true | false |
| `stafftype.pitched.0.show.barlines` | No lines (barlines shown) | 0 | false | false | true | false |
| `stafftype.pitched.0.show.barrests` | No lines (bar rests shown) | 0 | false | false | true | true |
| `stafftype.pitched.0.stick.notation` | Stick notation | 0 | false | false | true | true |
| `stafftype.pitched.1` | 1 line | 1 | false | false | true | true |
| `stafftype.pitched.2` | 2 lines | 2 | false | false | true | true |
| `stafftype.pitched.3` | 3 lines | 3 | false | false | true | true |
| `stafftype.pitched.4` | 4 lines | 4 | false | false | true | true |
| `stafftype.pitched.5` | 5 lines | 5 | true | true | true | true |
| `stafftype.pitched.5.nokeysig` | 5 lines (no key signatures) | 5 | false | true | true | true |
| `stafftype.pitched.5.singers` | 5 lines (singers) | 5 | true | true | true | true |

Percussion staff types carry a drum map (`drumMap`: staff position relative to centre line, notehead, articulation type, input pitch, sound ID, plus GM drum pitch where `GeneralMIDI.xml` has the exact sound ID). Tab staff types carry `stringsLowToHigh` (pitch, diatonic, initial fret). Notehead names used by the drum maps: Normal, Cross, Diamond, Arrow up, Shaped note 1, Arrow down, Back slashed, Shaped note 5, Black & white diamond, Cross (ornate), Large cross, Cross 2, Shaped note 2, Shaped note 7, Slashed, Shaped note 4 (stem up), Shaped note 3, Inverted triangle, Ping, Shaped note 6.

## 6. Bracket groups, glissando types, clefs (exact)

| BracketGroup | Label | Instruments |
|---|---|---|
| `BrassBracket` | Brass | 94 |
| `KeyboardBracket` | Keyboard | 65 |
| `NoBracket` | None | 22 |
| `GuitarBracket` | Guitar | 243 |
| `PercussionBracket` | Percussion | 163 |
| `TimpaniBracket` | Timpani | 2 |
| `SingerBracket` | Singers | 25 |
| `StringsBracket` | Strings | 23 |
| `WoodwindBracket` | Woodwind | 88 |

| GlissType | Label | Instruments |
|---|---|---|
| `CONTINUOUS` | Continuous | 351 |
| `NOGLISS` | None | 169 |
| `CHROMATIC` | Chromatic | 121 |
| `WHITENOTES` | White notes | 84 |

| Clef id | Name | Middle line |
|---|---|---|
| `clef.alto` | Alto | C4 |
| `clef.baritone.c` | Baritone C | F3 |
| `clef.baritone.f` | Baritone F | F3 |
| `clef.bass` | Bass | D3 |
| `clef.bass.down.8` | Bass down 8 | D3 |
| `clef.bass.up.15` | Bass up 15 | D3 |
| `clef.bass.up.8` | Bass up 8 | D3 |
| `clef.null` | Null | B4 |
| `clef.percussion` | Percussion | B4 |
| `clef.percussion_2` | Percussion 2 | B4 |
| `clef.soprano` | Soprano | G4 |
| `clef.soprano.mezzo` | Mezzo-soprano | E4 |
| `clef.sub-bass.f` | Sub-bass F | B2 |
| `clef.tab` | Tab | B4 |
| `clef.tab.small` | Small tab | B4 |
| `clef.tab.small.taller` | Small tab (taller) | B4 |
| `clef.tab.taller` | Tab (taller) | B4 |
| `clef.tenor` | Tenor | A3 |
| `clef.tenor.down.8` | Tenor down 8 | A3 |
| `clef.treble` | Treble | B4 |
| `clef.treble.down.8` | Treble down 8 | B4 |
| `clef.treble.down.8.bracketed` | Treble (down 8) | B4 |
| `clef.treble.down.8.old` | Treble down 8 (old) | B4 |
| `clef.treble.up.15` | Treble up 15 | B4 |
| `clef.treble.up.8` | Treble up 8 | B4 |
| `clef.violin.french` | French violin | D5 |

## 7. Dialogs (exact labels, paraphrased behaviour)

| Dialog | Where | Fields / controls | Source |
|---|---|---|---|
| addOrRemoveInstruments | Home > Instruments > Add or Remove (I) | Find (type-ahead, Down Arrow + Return) · Choose from (ensemble list: All / Common / Band / Jazz / Orchestral / Rock and pop / World instruments) · Family · Instrument · Add · Staves in Score (new staves prefixed +) · Delete from Score · Up · Down · Above / Below (add extra staff to existing instrument; Reference p.231) · Staff Size column: Normal, Medium, Small, Extra-Small · OK (offers to change staff/page size if crowded: Yes/No) | Reference p.224–225 |
| changeInstrument | Home > Instruments > Change (Ctrl+Alt+Shift+I / Cmd+Option+Shift+I) | Find / browse (same as Add or Remove) · Add clef (if necessary) · Announce at last note of previous instrument · Text to precede instrument name (default "To") | Reference p.229–230 |
| transposingScore | Home > Instruments > Transposing Score (Ctrl+Shift+T / Cmd+Shift+T) | Note Input > Input pitches: Written · Engraving Rules > Clefs and Key Signatures: Adjust note spelling in transposing instruments in remote keys · Engraving Rules > Clefs and Key Signatures: Respell remote key signatures in transposing score (default on = simplify) | Reference p.227 |
| editInstruments | Home > Instruments dialog launcher (Sibelius Ultimate only) | Ensembles · Families in ensemble · Instruments in family · Instruments not in ensemble · New Ensemble · Delete Ensemble · New Family · Rename Family · Delete Family · Up / Down (families) · Add to Family · Remove from Family · Up / Down (instruments) · New Instrument · Edit Instrument · Delete Instrument | Reference p.241–243 |
| editInstrument | Edit Instruments > Edit Instrument / New Instrument | **Name**: Language; Name in dialogs; Full name in score; Short name in score; Instrument change name (default = full name); Instrument change warning name (default = short name); ^b / ^# = music-font flat/sharp · **Notation Options**: Type of staff: Pitched (1 or 2 staves) / Unpitched percussion (1 staff) / Tablature (1 staff); Number of staves; Vocal staff; Edit Staff Type…; Sounding pitch clef (Choose); Transposed pitch clef (checkbox + Choose; 1-staff pitched only); Clef for second staff (Choose); Bracket with: Woodwind/Brass/Percussion/Timpani/Singers/Keyboard/Guitar/Strings/None (inferred list from BracketGroup values) · **Range**: Professional (lowest/highest); Comfortable (lowest/highest) — pitched only; out-of-range notes red (professional) / dark red (comfortable) · **Transposition**: Transposing score: note + octave that written middle C (C4) sounds as; Non-transposing score: octave in which the instrument sounds even in concert pitch · **Playback Defaults**: Best sound (sound ID); Pan (−100..100); Distance (reverb); Volume; Glissando type: Continuous / Black notes / White notes / Chromatic / None · **Chord Symbols**: Tab instrument to use for string tunings; Show guitar chord diagram by default (off for bass guitars) | Reference p.243–246 |
| editStaffType | Edit Instrument > Edit Staff Type (pages: General, Notes and Rests, Percussion [unpitched only], Tab [tab only]) | **General**: Number of staff lines; Gap between staff lines; Bracket; Initial clef; Key signatures / Tuning; Extend above center of staff by n staff line gaps; Extend below center of staff by n staff line gaps; Initial barline; Barlines · **Notes and Rests**: Rhythms (stems, beams, ties…); Bar rests; Articulations always above the staff; Beams always horizontal; Ledger lines; Stem Lengths: normal / Extend stems outside staff; Only draw stems beyond extra space; Allow space for n beams; Extra space to allow; Stems on notes in a single voice (mid-line down / mid-line up / all down / all up); Rest Positions: Distance of bar rests from staff center; Offset of other rests; displaced rests voice 1/2 · **Percussion**: drum map: Notehead, Articulation, Sound (Choose Sound), Input using pitch, New, Delete · **Tab**: string Pitch + sharp/flat spelling; Use numbers / Use letters; Draw notes between staff lines; White background behind notes; Draw stems between notes in chords; Initial fret number per string | Reference p.246–252 |
| instrumentRanges | View > Note Colors > Notes out of Range | View > Note Colors > Notes out of Range: bright red outside professional range, dark red outside comfortable range | Reference p.226 |

Other exact facts: Add or Remove also sets per-instrument staff size (Normal / Medium / Small / Extra-Small) and auto-creates a dynamic part (Reference p.225–226); out-of-range colouring: bright red outside professional, dark red outside comfortable (Reference p.226); typical professional-only extensions: double-bass low C, flute low B, piano top C (Reference p.226) — all three confirmed in the data (Contrabass C1 vs E1, Flute B3 vs C4, Piano C8 vs A7).

## 8. Full instrument table (exact values; MIDI decoding inferred)

Grouped by family of the **All Instruments** ensemble, in score order. Ranges are sounding pitch, `note (MIDI)`; for tab instruments the range shown in parentheses is stored but not used (range comes from the strings). Transposition: **T** = in transposing score, **C** = also in concert score (sounding − written).

### Woodwind (91)

| Name (dialog) | Id | Staves / staff type | Clefs | Transposition | Professional | Comfortable | Best sound |
|---|---|---|---|---|---|---|---|
| Piccolo | `instrument.wind.piccolo` | 1 / 5 lines | treble | T: octave up (12); C: octave up (12) | D5–C8 (74–108) | D5–A7 (74–105) | `wind.flutes.flute.piccolo` |
| Military Piccolo in Db | `instrument.wind.piccolo.dflat` | 1 / 5 lines | treble | T: minor 9th up (13); C: octave up (12) | Eb5–C#8 (75–109) | Eb5–Bb7 (75–106) | `wind.flutes.flute.piccolo` |
| G Flute | `instrument.wind.flute.g` | 1 / 5 lines | treble | T: perfect 5th up (7) | Ab4–A7 (68–105) | Ab4–G7 (68–103) | `wind.flutes.flute` |
| Eb Flute | `instrument.wind.flute.eflat` | 1 / 5 lines | treble | T: minor 3rd up (3) | Eb4–F7 (63–101) | Eb4–D7 (63–98) | `wind.flutes.flute` |
| Flute | `instrument.wind.flute` | 1 / 5 lines | treble | — | B3–D7 (59–98) | C4–A6 (60–93) | `wind.flutes.flute` |
| Shakuhachi | `instrument.wind.shakuhachi` | 1 / 5 lines | treble | — | D4–D7 (62–98) | D4–B6 (62–95) | `wind.flutes.breathy.shakuhachi` |
| Blown Bottle | `instrument.wind.blownbottle` | 1 / 5 lines | treble | — | A0–C8 (21–108) | A0–C8 (21–108) | `wind.flutes.breathy.blown bottle` |
| Alto Flute | `instrument.wind.flute.alto` | 1 / 5 lines | treble | T: perfect 4th down (-5) | G3–E6 (55–88) | G3–D6 (55–86) | `wind.flutes.flute.alto` |
| Bass Flute | `instrument.wind.flute.bass` | 1 / 5 lines | treble, transp. treble | T: octave down (-12); C: octave down (-12) | C3–A5 (48–81) | C3–F5 (48–77) | `wind.flutes.flute.bass` |
| Contrabass Flute | `instrument.wind.flute.contrabass` | 1 / 5 lines | treble, transp. treble | T: two octaves down (-24); C: two octaves down (-24) | C2–A4 (36–69) | C2–A4 (36–69) | `wind.flutes.flute.bass` |
| Sub-contrabass Flute | `instrument.wind.flute.sub-contrabass` | 1 / 5 lines | treble, transp. treble | T: perfect 18th down (-29); C: two octaves down (-24) | G1–E4 (31–64) | G1–E4 (31–64) | `wind.flutes.flute.bass` |
| Double Contrabass Flute | `instrument.wind.flute.double-contrabass` | 1 / 5 lines | treble, transp. treble | T: perfect 22nd down (-36); C: perfect 22nd down (-36) | C1–A3 (24–57) | C1–A3 (24–57) | `wind.flutes.flute.bass` |
| Sopranino Recorder | `instrument.wind.recorder.sopranino` | 1 / 5 lines | treble.up.8 | T: octave up (12); C: octave up (12) | F5–G7 (77–103) | F5–D7 (77–98) | `wind.flutes.recorder.sopranino` |
| Soprano Recorder | `instrument.wind.recorder.soprano` | 1 / 5 lines | treble | T: octave up (12); C: octave up (12) | C5–D7 (72–98) | C5–A6 (72–93) | `wind.flutes.recorder.soprano` |
| Descant Recorder | `instrument.wind.recorder.descant` | 1 / 5 lines | treble.up.8 | T: octave up (12); C: octave up (12) | C5–D7 (72–98) | C5–A6 (72–93) | `wind.flutes.recorder.descant` |
| Alto Recorder | `instrument.wind.recorder.alto` | 1 / 5 lines | treble | — | F4–G6 (65–91) | F4–D6 (65–86) | `wind.flutes.recorder.alto` |
| Treble Recorder | `instrument.wind.recorder.treble` | 1 / 5 lines | treble | — | F4–G6 (65–91) | F4–D6 (65–86) | `wind.flutes.recorder.treble` |
| Tenor Recorder | `instrument.wind.recorder.tenor` | 1 / 5 lines | treble | — | C4–D6 (60–86) | C4–A5 (60–81) | `wind.flutes.recorder.tenor` |
| Bass Recorder | `instrument.wind.recorder.bass` | 1 / 5 lines | bass.up.8 | T: octave up (12); C: octave up (12) | F3–G5 (53–79) | F3–D5 (53–74) | `wind.flutes.recorder.bass` |
| Great Bass Recorder | `instrument.wind.recorder.bass.great` | 1 / 5 lines | bass.up.8 | T: octave up (12); C: octave up (12) | C3–D5 (48–74) | C3–A4 (48–69) | `wind.flutes.recorder.great bass` |
| Contrabass Recorder | `instrument.wind.recorder.contrabass` | 1 / 5 lines | bass | — | F2–G4 (41–67) | F2–D4 (41–62) | `wind.flutes.recorder.contrabass` |
| Tin Whistle | `instrument.wind.whistle.tin` | 1 / 5 lines | treble | T: octave up (12); C: octave up (12) | C5–D7 (72–98) | C5–A6 (72–93) | `wind.flutes.whistle.tin` |
| Flageolet | `instrument.wind.flageolet` | 1 / 5 lines | treble | T: major 13th up (21); C: octave up (12) | C5–D7 (72–98) | C5–A6 (72–93) | `wind.flutes.whistle.flageolet` |
| Ocarina | `instrument.wind.ocarina` | 1 / 5 lines | treble | — | C-1–G9 (0–127) | C-1–G9 (0–127) | `wind.flutes.breathy.ocarina` |
| Panpipes | `instrument.wind.panpipes` | 1 / 5 lines | treble | — | C-1–G9 (0–127) | C-1–G9 (0–127) | `wind.flutes.breathy.pan pipe` |
| Nai | `instrument.wind.nai` | 1 / 5 lines | treble | — | C-1–G9 (0–127) | C-1–G9 (0–127) | `wind.flutes.breathy.nai` |
| Oboe | `instrument.wind.oboe` | 1 / 5 lines | treble | — | Bb3–A6 (58–93) | D4–F#6 (62–90) | `wind.oboes.oboe` |
| Oboe d'Amore | `instrument.wind.oboe.damore` | 1 / 5 lines | treble | T: minor 3rd down (-3) | Ab3–Eb6 (56–87) | Ab3–Eb6 (56–87) | `wind.oboes.oboe d'amore` |
| Cor Anglais | `instrument.wind.coranglais` | 1 / 5 lines | treble | T: perfect 5th down (-7) | E3–G6 (52–91) | E3–A5 (52–81) | `wind.oboes.english horn` |
| English Horn | `instrument.wind.englishhorn` | 1 / 5 lines | treble | T: perfect 5th down (-7) | E3–G6 (52–91) | E3–A5 (52–81) | `wind.oboes.english horn` |
| Baritone Oboe | `instrument.wind.oboe.baritone` | 1 / 5 lines | treble | T: octave down (-12); C: octave down (-12) | B2–F#5 (47–78) | B2–F#5 (47–78) | `wind.oboes.baritone` |
| Bass Oboe | `instrument.wind.oboe.bass` | 1 / 5 lines | treble | T: octave down (-12); C: octave down (-12) | B2–F#5 (47–78) | B2–F#5 (47–78) | `wind.oboes.bass` |
| Heckelphone | `instrument.wind.heckelphone` | 1 / 5 lines | treble | T: octave down (-12); C: octave down (-12) | A2–F#5 (45–78) | A2–F#5 (45–78) | `wind.oboes.heckelphone` |
| Mey | `instrument.wind.mey` | 1 / 5 lines | treble | — | F4–G5 (65–79) | F4–G5 (65–79) | `wind.oboes.duduk` |
| Duduk | `instrument.wind.duduk` | 1 / 5 lines | treble | — | F#4–Bb5 (66–82) | F#4–Bb5 (66–82) | `wind.oboes.duduk` |
| Shanai | `instrument.wind.shanai` | 1 / 5 lines | treble | — | B3–D7 (59–98) | C4–A6 (60–93) | `wind.oboes.shanai` |
| Clarinet in Ab | `instrument.wind.clarinet.aflat` | 1 / 5 lines | treble | T: minor 6th up (8) | C4–F7 (60–101) | C4–E7 (60–100) | `wind.clarinets.clarinet` |
| Clarinet in G | `instrument.wind.clarinet.g` | 1 / 5 lines | treble | T: perfect 5th up (7) | B3–E7 (59–100) | B3–Eb7 (59–99) | `wind.clarinets.clarinet` |
| Clarinet in Eb | `instrument.wind.clarinet.eflat` | 1 / 5 lines | treble | T: minor 3rd up (3) | G3–C7 (55–96) | G3–B6 (55–95) | `wind.clarinets.clarinet` |
| Clarinet in D | `instrument.wind.clarinet.d` | 1 / 5 lines | treble | T: major 2nd up (2) | F#3–B6 (54–95) | F#3–Bb6 (54–94) | `wind.clarinets.clarinet` |
| Clarinet in C | `instrument.wind.clarinet.c` | 1 / 5 lines | treble | — | E3–C7 (52–96) | E3–F6 (52–89) | `wind.clarinets.clarinet` |
| Clarinet in Bb | `instrument.wind.clarinet.bflat` | 1 / 5 lines | treble | T: major 2nd down (-2) | D3–Bb6 (50–94) | D3–F6 (50–89) | `wind.clarinets.clarinet` |
| Clarinet in A | `instrument.wind.clarinet.a` | 1 / 5 lines | treble | T: minor 3rd down (-3) | C#3–Ab6 (49–92) | C#3–Eb6 (49–87) | `wind.clarinets.clarinet` |
| Alto Clarinet in Eb | `instrument.wind.clarinet.alto.eflat` | 1 / 5 lines | treble | T: major 6th down (-9) | F#2–G6 (42–91) | F#2–Ab5 (42–80) | `wind.clarinets.alto` |
| Alto Clarinet in Eb [bass clef, treble transp.] | `instrument.wind.clarinet.alto.eflat.bassclef` | 1 / 5 lines | bass, transp. treble | T: major 6th down (-9) | F#2–G6 (42–91) | F#2–Ab5 (42–80) | `wind.clarinets.alto` |
| Basset Horn | `instrument.wind.basset-horn` | 1 / 5 lines | treble | T: perfect 5th down (-7) | F2–D6 (41–86) | F2–D6 (41–86) | `wind.clarinets.basset-horn` |
| Bass Clarinet in Bb | `instrument.wind.clarinet.bass.bflat` | 1 / 5 lines | treble, transp. treble | T: major 9th down (-14) | Bb1–G5 (34–79) | C#2–Eb5 (37–75) | `wind.clarinets.bass` |
| Bass Clarinet in Bb [score sounds 8vb] | `instrument.wind.clarinet.bass.bflat.8vb-score` | 1 / 5 lines | treble, transp. treble | T: major 9th down (-14); C: octave down (-12) | Bb1–G5 (34–79) | C#2–Eb5 (37–75) | `wind.clarinets.bass` |
| Bass Clarinet in Bb [bass clef, treble transp.] | `instrument.wind.clarinet.bass.bflat.bassclef` | 1 / 5 lines | bass, transp. treble | T: major 9th down (-14) | Bb1–G5 (34–79) | C#2–Eb5 (37–75) | `wind.clarinets.bass` |
| Bass Clarinet in A | `instrument.wind.clarinet.bass.a` | 1 / 5 lines | treble, transp. treble | T: minor 10th down (-15) | A1–F#5 (33–78) | C2–D5 (36–74) | `wind.clarinets.bass` |
| Bass Clarinet in A [score sounds 8vb] | `instrument.wind.clarinet.bass.a.8vb-score` | 1 / 5 lines | treble, transp. treble | T: minor 10th down (-15); C: octave down (-12) | A1–F#5 (33–78) | C2–D5 (36–74) | `wind.clarinets.bass` |
| Bass Clarinet in A [bass clef, treble transp.] | `instrument.wind.clarinet.bass.a.bassclef` | 1 / 5 lines | bass, transp. treble | T: minor 10th down (-15) | A1–F#5 (33–78) | C2–D5 (36–74) | `wind.clarinets.bass` |
| Contra Alto Clarinet in Eb | `instrument.wind.clarinet.contra.alto.eflat` | 1 / 5 lines | treble, transp. treble | T: major 13th down (-21) | Eb1–C5 (27–72) | F#1–Ab4 (30–68) | `wind.clarinets.contra alto` |
| Contra Alto Clarinet in Eb [score sounds 8vb] | `instrument.wind.clarinet.contra.alto.eflat.8vb-score` | 1 / 5 lines | treble, transp. treble | T: major 13th down (-21); C: octave down (-12) | Eb1–C5 (27–72) | F#1–Ab4 (30–68) | `wind.clarinets.contra alto` |
| Contra Alto Clarinet in Eb [bass clef, treble transp.] | `instrument.wind.clarinet.contra.alto.eflat.bassclef` | 1 / 5 lines | bass, transp. treble | T: major 13th down (-21) | Eb1–C5 (27–72) | F#1–Ab4 (30–68) | `wind.clarinets.contra alto` |
| Contrabass Clarinet in Bb | `instrument.wind.clarinet.contrabass.bflat` | 1 / 5 lines | treble, transp. treble | T: major 16th down (-26) | Bb0–G4 (22–67) | C1–G4 (24–67) | `wind.clarinets.contrabass` |
| Contrabass Clarinet in Bb [score sounds 15mb] | `instrument.wind.clarinet.contrabass.bflat.15mb-score` | 1 / 5 lines | treble, transp. treble | T: major 16th down (-26); C: two octaves down (-24) | Bb0–G4 (22–67) | C1–G4 (24–67) | `wind.clarinets.contrabass` |
| Contrabass Clarinet in Bb [bass clef, treble transp.] | `instrument.wind.clarinet.contrabass.bflat.bassclef` | 1 / 5 lines | bass, transp. treble | T: major 16th down (-26) | Bb0–G4 (22–67) | C1–G4 (24–67) | `wind.clarinets.contrabass` |
| Piccolo Saxophone in Bb [Soprillo] | `instrument.wind.saxophone.sopranino.bflat` | 1 / 5 lines | treble | T: minor 7th up (10) | Ab4–C#7 (68–97) | C5–Bb6 (72–94) | `wind.saxophones.sopranino` |
| Sopranino Saxophone | `instrument.wind.saxophone.sopranino` | 1 / 5 lines | treble | T: minor 3rd up (3) | C#4–F#6 (61–90) | F4–Eb6 (65–87) | `wind.saxophones.sopranino` |
| C Soprano Saxophone | `instrument.wind.saxophone.soprano.c` | 1 / 5 lines | treble | — | Bb3–F#6 (58–90) | D4–D6 (62–86) | `wind.saxophones.soprano` |
| Soprano Saxophone | `instrument.wind.saxophone.soprano` | 1 / 5 lines | treble | T: major 2nd down (-2) | Ab3–F6 (56–89) | C4–C6 (60–84) | `wind.saxophones.soprano` |
| F Mezzo Soprano Saxophone | `instrument.wind.saxophone.mezz-soprano.f` | 1 / 5 lines | treble | T: perfect 5th down (-7) | Eb3–B5 (51–83) | G3–G5 (55–79) | `wind.saxophones.mezzo-soprano` |
| Alto Saxophone | `instrument.wind.saxophone.alto` | 1 / 5 lines | treble | T: major 6th down (-9) | C#3–A5 (49–81) | F3–F5 (53–77) | `wind.saxophones.alto` |
| C Melody Saxophone | `instrument.wind.saxophone.c-melody` | 1 / 5 lines | treble, transp. treble | T: octave down (-12) | C3–F#5 (48–78) | D3–D5 (50–74) | `wind.saxophones.melody` |
| Tenor Saxophone | `instrument.wind.saxophone.tenor` | 1 / 5 lines | treble, transp. treble | T: major 9th down (-14) | Ab2–E5 (44–76) | C3–C5 (48–72) | `wind.saxophones.tenor` |
| Tenor Saxophone [score sounds 8vb] | `instrument.wind.saxophone.tenor.8vb-score` | 1 / 5 lines | treble, transp. treble | T: major 9th down (-14); C: octave down (-12) | Ab2–E5 (44–76) | C3–C5 (48–72) | `wind.saxophones.tenor` |
| Tenor Saxophone [bass clef, treble transp.] | `instrument.wind.saxophone.tenor.bassclef` | 1 / 5 lines | bass, transp. treble | T: major 9th down (-14) | Ab2–E5 (44–76) | C3–C5 (48–72) | `wind.saxophones.tenor` |
| Baritone Saxophone | `instrument.wind.saxophone.baritone` | 1 / 5 lines | treble | T: major 13th down (-21) | C2–A4 (36–69) | F2–F4 (41–65) | `wind.saxophones.baritone` |
| Baritone Saxophone [score sounds 8vb] | `instrument.wind.saxophone.baritone.8vb-score` | 1 / 5 lines | treble | T: major 13th down (-21); C: octave down (-12) | C2–A4 (36–69) | F2–F4 (41–65) | `wind.saxophones.baritone` |
| Baritone Saxophone [bass clef, treble transp.] | `instrument.wind.saxophone.baritone.bassclef` | 1 / 5 lines | bass, transp. treble | T: major 13th down (-21) | C2–A4 (36–69) | F2–F4 (41–65) | `wind.saxophones.baritone` |
| Bass Saxophone | `instrument.wind.saxophone.bass` | 1 / 5 lines | treble | T: major 16th down (-26) | Ab1–Eb4 (32–63) | C2–C4 (36–60) | `wind.saxophones.bass` |
| Bass Saxophone [score sounds 15mb] | `instrument.wind.saxophone.bass.15mb-score` | 1 / 5 lines | treble | T: major 16th down (-26); C: two octaves down (-24) | Ab1–Eb4 (32–63) | C2–C4 (36–60) | `wind.saxophones.bass` |
| Bass Saxophone [bass clef, treble transp.] | `instrument.wind.saxophone.bass.bassclef` | 1 / 5 lines | bass, transp. treble | T: major 16th down (-26) | Ab1–Eb4 (32–63) | C2–C4 (36–60) | `wind.saxophones.bass` |
| Contrabass (Tubax) Saxophone | `instrument.wind.saxophone.contrabass` | 1 / 5 lines | treble | T: major 20th down (-33) | C#1–Eb4 (25–63) | F1–Ab3 (29–56) | `wind.saxophones.contrabass` |
| Contrabass (Tubax) Saxophone [score sounds 15mb] | `instrument.wind.saxophone.contrabass.15mb-score` | 1 / 5 lines | treble | T: major 20th down (-33); C: two octaves down (-24) | C#1–Eb4 (25–63) | F1–Ab3 (29–56) | `wind.saxophones.contrabass` |
| Contrabass (Tubax) Sax [bass clef, treble transp.] | `instrument.wind.saxophone.contrabass.bassclef` | 1 / 5 lines | bass, transp. treble | T: major 20th down (-33) | C#1–Eb4 (25–63) | F1–Ab3 (29–56) | `wind.saxophones.contrabass` |
| Subcontrabass (Tubax) Saxophone | `instrument.wind.saxophone.subcontrabass` | 1 / 5 lines | treble | T: major 23rd down (-38) | Ab0–Bb3 (20–58) | Ab0–E3 (20–52) | `wind.saxophones.contrabass` |
| Subcontrabass (Tubax) Saxophone [score sounds 15mb] | `instrument.wind.saxophone.subcontrabass.15mb-score` | 1 / 5 lines | treble | T: major 23rd down (-38); C: perfect 22nd down (-36) | Ab0–Bb3 (20–58) | Ab0–E3 (20–52) | `wind.saxophones.contrabass` |
| Subcontrabass (Tubax) Sax [bass clef, treble transp.] | `instrument.wind.saxophone.subcontrabass.bassclef` | 1 / 5 lines | bass, transp. treble | T: major 23rd down (-38) | Ab0–Bb3 (20–58) | Ab0–E3 (20–52) | `wind.saxophones.contrabass` |
| Quart Bassoon | `instrument.wind.bassoon.quart` | 1 / 5 lines | bass | T: perfect 4th up (5) | Eb2–C6 (39–84) | Eb2–C6 (39–84) | `wind.bassoons.quart bassoon` |
| Quint Bassoon | `instrument.wind.bassoon.quint` | 1 / 5 lines | bass | T: perfect 5th up (7) | F2–B5 (41–83) | F2–B5 (41–83) | `wind.bassoons.quint bassoon` |
| Bassoon | `instrument.wind.bassoon` | 1 / 5 lines | bass | — | Bb1–Eb5 (34–75) | Bb1–A4 (34–69) | `wind.bassoons.bassoon` |
| Contrabassoon | `instrument.wind.bassoon.contrabassoon` | 1 / 5 lines | bass | T: octave down (-12); C: octave down (-12) | A0–E4 (21–64) | Bb0–A3 (22–57) | `wind.bassoons.contrabassoon` |
| Harmonica | `instrument.wind.harmonica` | 1 / 5 lines | treble | — | E1–G7 (28–103) | E1–G7 (28–103) | `wind.harmonica` |
| Melodica | `instrument.wind.melodica` | 1 / 5 lines | treble | — | E1–G7 (28–103) | E1–G7 (28–103) | `wind.melodica` |
| Bagpipes | `instrument.wind.bagpipe` | 1 / 5 lines | treble | — | C-1–G9 (0–127) | C-1–G9 (0–127) | `wind.pipes.bagpipes.chanter` |
| Didgeridoo | `instrument.wind.didgeridoo` | 1 / 1 line | percussion | — | C-1–G9 (0–127) | C-1–G9 (0–127) | `wind.didgeridoo` |
| Woodwind | `instrument.wind.section` | 2 / 5 lines | treble, 2nd bass | — | C-1–G9 (0–127) | C-1–G9 (0–127) | `wind.wind group` |
| Bansuri | `instrument.wind.flute.bansuri` | 1 / 5 lines | treble | — | B3–D7 (59–98) | C4–A6 (60–93) | `wind.flutes.bansuri` |
| Whistling | `instrument.wind.whistling` | 1 / 5 lines | treble | — | D4–D7 (62–98) | D4–B6 (62–95) | `wind.flutes.breathy.whistling` |

### Brass (93)

| Name (dialog) | Id | Staves / staff type | Clefs | Transposition | Professional | Comfortable | Best sound |
|---|---|---|---|---|---|---|---|
| Horn in C alto [no key] | `instrument.brass.horn.c.nokeysig` | 1 / 5 lines (no key signatures) | treble, transp. treble | — | C2–C6 (36–84) | G3–F#5 (55–78) | `brass.horns.french horn` |
| Horn in B alto [no key] | `instrument.brass.horn.alto.b.nokeysig` | 1 / 5 lines (no key signatures) | treble, transp. treble | T: minor 2nd down (-1) | B1–B5 (35–83) | F#3–F5 (54–77) | `brass.horns.french horn` |
| Horn in Bb [no key] | `instrument.brass.horn.bflat.nokeysig` | 1 / 5 lines (no key signatures) | treble, transp. treble | T: major 2nd down (-2) | Bb1–Bb5 (34–82) | F3–E5 (53–76) | `brass.horns.french horn` |
| Horn in A alto [no key] | `instrument.brass.horn.a.nokeysig` | 1 / 5 lines (no key signatures) | treble, transp. treble | T: minor 3rd down (-3) | A1–A5 (33–81) | E3–Eb5 (52–75) | `brass.horns.french horn` |
| Horn in Ab alto [no key] | `instrument.brass.horn.alto.aflat.nokeysig` | 1 / 5 lines (no key signatures) | treble, transp. treble | T: major 3rd down (-4) | Ab1–Ab5 (32–80) | Eb3–D5 (51–74) | `brass.horns.french horn` |
| Horn in G [no key] | `instrument.brass.horn.g.nokeysig` | 1 / 5 lines (no key signatures) | treble, transp. treble | T: perfect 4th down (-5) | G1–G5 (31–79) | D3–C#5 (50–73) | `brass.horns.french horn` |
| Horn in F# [no key] | `instrument.brass.horn.fsharp.nokeysig` | 1 / 5 lines (no key signatures) | treble, transp. treble | T: diminished 5th down (-6) | F#1–F#5 (30–78) | C#3–C5 (49–72) | `brass.horns.french horn` |
| Horn in F | `instrument.brass.horn.f` | 1 / 5 lines | treble, transp. treble | T: perfect 5th down (-7) | F1–F5 (29–77) | C3–B4 (48–71) | `brass.horns.french horn` |
| Horn in F [no key] | `instrument.brass.horn.f.nokeysig` | 1 / 5 lines (no key signatures) | treble, transp. treble | T: perfect 5th down (-7) | F1–F5 (29–77) | C3–B4 (48–71) | `brass.horns.french horn` |
| Horn in F [bass clef] | `instrument.brass.horn.f.bassclef` | 1 / 5 lines | bass, transp. treble | T: perfect 5th down (-7) | F1–F5 (29–77) | C3–B4 (48–71) | `brass.horns.french horn` |
| Horn in E [no key] | `instrument.brass.horn.e.nokeysig` | 1 / 5 lines (no key signatures) | treble, transp. treble | T: minor 6th down (-8) | E1–E5 (28–76) | B2–Bb4 (47–70) | `brass.horns.french horn` |
| Horn in Eb | `instrument.brass.horn.eflat` | 1 / 5 lines | treble, transp. treble | T: major 6th down (-9) | Eb1–Eb5 (27–75) | Bb2–A4 (46–69) | `brass.horns.french horn` |
| Horn in Eb [no key] | `instrument.brass.horn.eflat.nokeysig` | 1 / 5 lines (no key signatures) | treble, transp. treble | T: major 6th down (-9) | Eb1–Eb5 (27–75) | Bb2–A4 (46–69) | `brass.horns.french horn` |
| Horn in D [no key] | `instrument.brass.horn.d.nokeysig` | 1 / 5 lines (no key signatures) | treble, transp. treble | T: minor 7th down (-10) | D1–D5 (26–74) | A2–Ab4 (45–68) | `brass.horns.french horn` |
| Horn in Db [no key] | `instrument.brass.horn.dflat.nokeysig` | 1 / 5 lines (no key signatures) | treble, transp. treble | T: major 7th down (-11) | C#1–C#5 (25–73) | Ab2–G4 (44–67) | `brass.horns.french horn` |
| Horn in C basso [no key] | `instrument.brass.horn.basso.c.nokeysig` | 1 / 5 lines (no key signatures) | treble | T: octave down (-12) | C1–C5 (24–72) | G2–F#4 (43–66) | `brass.horns.natural horn.basso horn` |
| Horn in B basso [no key] | `instrument.brass.horn.b.nokeysig` | 1 / 5 lines (no key signatures) | treble | T: minor 9th down (-13) | B0–B4 (23–71) | F#2–F4 (42–65) | `brass.horns.natural horn.basso horn` |
| Horn in Bb basso [no key] | `instrument.brass.horn.basso.bflat.nokeysig` | 1 / 5 lines (no key signatures) | treble | T: major 9th down (-14) | Bb0–Bb4 (22–70) | F2–E4 (41–64) | `brass.horns.natural horn.basso horn` |
| Horn in A basso [no key] | `instrument.brass.horn.basso.a.nokeysig` | 1 / 5 lines (no key signatures) | treble | T: minor 10th down (-15) | A0–A4 (21–69) | E2–Eb4 (40–63) | `brass.horns.natural horn.basso horn` |
| Horn in Ab basso [no key] | `instrument.brass.horn.basso.aflat.nokeysig` | 1 / 5 lines (no key signatures) | treble | T: major 10th down (-16) | Ab0–Ab4 (20–68) | Eb2–D4 (39–62) | `brass.horns.natural horn.basso horn` |
| Wagner Tuba in Bb | `instrument.brass.tuba.wagner.bflat` | 1 / 5 lines | treble | T: major 9th down (-14) | E2–F5 (40–77) | E2–F5 (40–77) | `brass.horns.wagner tuba` |
| Wagner Tuba in F | `instrument.brass.tuba.wagner.f` | 1 / 5 lines | treble | T: perfect 12th down (-19) | B1–F5 (35–77) | B1–F5 (35–77) | `brass.horns.wagner tuba` |
| Tenor Tuba (Wagner, in Bb) | `instrument.brass.tuba.tenor` | 1 / 5 lines | bass | T: major 2nd down (-2) | E2–D5 (40–74) | Bb2–G4 (46–67) | `brass.tubas.tuba` |
| Tenor Tuba [bass clef] | `instrument.brass.tuba.tenor.bassclef` | 1 / 5 lines | bass | — | E2–D5 (40–74) | Bb2–G4 (46–67) | `brass.tubas.tuba` |
| Alp-Horn in G | `instrument.brass.alp-horn.g` | 1 / 5 lines | treble | T: perfect 11th down (-17); C: octave down (-12) | G1–D5 (31–74) | G1–D5 (31–74) | `brass.horns.alp-horn` |
| Alp-Horn in F | `instrument.brass.alp-horn.f` | 1 / 5 lines | treble | T: perfect 12th down (-19); C: octave down (-12) | F1–C5 (29–72) | F1–C5 (29–72) | `brass.horns.alp-horn` |
| Alto Horn in F | `instrument.brass.horn.alto.f` | 1 / 5 lines | treble | T: perfect 5th down (-7) | B2–F5 (47–77) | B2–D5 (47–74) | `brass.horns.alp-horn` |
| Alto Horn in Eb  | `instrument.brass.horn.alto.eflat` | 1 / 5 lines | treble | T: major 6th down (-9) | D2–D5 (38–74) | D2–B4 (38–71) | `brass.horns.alp-horn` |
| Mellophone in F | `instrument.brass.mellophone.f` | 1 / 5 lines | treble | T: perfect 5th down (-7) | B2–F5 (47–77) | B2–D5 (47–74) | `brass.horns.mellophone` |
| Mellophone in Eb | `instrument.brass.mellophone.eflat` | 1 / 5 lines | treble | T: major 6th down (-9) | D2–D5 (38–74) | D2–B4 (38–71) | `brass.horns.mellophone` |
| Mellophonium in F | `instrument.brass.mellophonium.f` | 1 / 5 lines | treble | T: perfect 5th down (-7) | B2–F5 (47–77) | B2–D5 (47–74) | `brass.horns.mellophone.mellophonium` |
| Mellophonium in Eb | `instrument.brass.mellophonium.eflat` | 1 / 5 lines | treble | T: major 6th down (-9) | D2–D5 (38–74) | D2–B4 (38–71) | `brass.horns.mellophone.mellophonium` |
| Soprano Bugle in G | `instrument.brass.bugle.soprano.g` | 1 / 5 lines | treble | T: perfect 4th down (-5) | C#3–D6 (49–86) | C#3–D5 (49–74) | `brass.trumpets.bugle.soprano` |
| Mellophone Bugle in G | `instrument.brass.bugle.mellophone.g` | 1 / 5 lines | treble | T: perfect 4th down (-5) | C#3–B5 (49–83) | C#3–D5 (49–74) | `brass.trumpets.bugle.mellophone bugle` |
| Baritone Bugle in G | `instrument.brass.bugle.baritone.g` | 1 / 5 lines | treble | T: perfect 11th down (-17); C: octave down (-12) | C#2–B4 (37–71) | C#2–D4 (37–62) | `brass.trumpets.bugle.baritone` |
| Euphonium Bugle in G | `instrument.brass.bugle.euphonium.g` | 1 / 5 lines | treble | T: perfect 11th down (-17); C: octave down (-12) | C#2–B4 (37–71) | C#2–D4 (37–62) | `brass.trumpets.bugle.euphonium bugle` |
| Contrabass Bugle in G | `instrument.brass.bugle.contrabass.g` | 1 / 5 lines | treble | T: perfect 18th down (-29); C: two octaves down (-24) | C#1–B3 (25–59) | C#1–D3 (25–50) | `brass.trumpets.bugle.contrabass` |
| Piccolo Trumpet in Bb | `instrument.brass.trumpet.piccolo.bflat` | 1 / 5 lines | treble | T: minor 7th up (10) | Bb3–G6 (58–91) | B3–G6 (59–91) | `brass.trumpets.piccolo` |
| Piccolo Trumpet in A | `instrument.brass.trumpet.piccolo.a` | 1 / 5 lines | treble | T: major 6th up (9) | A3–F#6 (57–90) | Bb3–F#6 (58–90) | `brass.trumpets.piccolo` |
| Trumpet in G [no key] | `instrument.brass.trumpet.g.nokeysig` | 1 / 5 lines (no key signatures) | treble | T: perfect 5th up (7) | B3–F6 (59–89) | G4–C#6 (67–85) | `brass.trumpets.trumpet` |
| Trumpet in E [no key] | `instrument.brass.trumpet.e.nokeysig` | 1 / 5 lines (no key signatures) | treble | T: major 3rd up (4) | Bb3–E6 (58–88) | E4–C6 (64–84) | `brass.trumpets.trumpet` |
| Trumpet in Eb | `instrument.brass.trumpet.eflat` | 1 / 5 lines | treble | T: minor 3rd up (3) | A3–Eb6 (57–87) | Eb4–B5 (63–83) | `brass.trumpets.trumpet` |
| Trumpet in Eb [no key] | `instrument.brass.trumpet.eflat.nokeysig` | 1 / 5 lines (no key signatures) | treble | T: minor 3rd up (3) | A3–Bb6 (57–94) | Bb3–Eb6 (58–87) | `brass.trumpets.trumpet` |
| Trumpet in D | `instrument.brass.trumpet.d` | 1 / 5 lines | treble | T: major 2nd up (2) | Ab3–D6 (56–86) | D4–Bb5 (62–82) | `brass.trumpets.trumpet` |
| Trumpet in D [no key] | `instrument.brass.trumpet.d.nokeysig` | 1 / 5 lines (no key signatures) | treble | T: major 2nd up (2) | Ab3–A6 (56–93) | A3–D6 (57–86) | `brass.trumpets.trumpet` |
| Trumpet in Db | `instrument.brass.trumpet.dflat` | 1 / 5 lines (no key signatures) | treble | T: minor 2nd up (1) | G3–C#6 (55–85) | C#4–A5 (61–81) | `brass.trumpets.trumpet` |
| Trumpet in C | `instrument.brass.trumpet.c` | 1 / 5 lines | treble | — | F#3–C6 (54–84) | B3–A5 (59–81) | `brass.trumpets.trumpet` |
| Trumpet in B [no key] | `instrument.brass.trumpet.b.nokeysig` | 1 / 5 lines (no key signatures) | treble | T: minor 2nd down (-1) | F3–B5 (53–83) | Bb3–Ab5 (58–80) | `brass.trumpets.trumpet` |
| Trumpet in Bb | `instrument.brass.trumpet.bflat` | 1 / 5 lines | treble | T: major 2nd down (-2) | E3–F6 (52–89) | F3–Bb5 (53–82) | `brass.trumpets.trumpet` |
| Trumpet in Bb [no key] | `instrument.brass.trumpet.bflat.nokeysig` | 1 / 5 lines (no key signatures) | treble | T: major 2nd down (-2) | E3–F6 (52–89) | F3–Bb5 (53–82) | `brass.trumpets.trumpet` |
| Trumpet in A | `instrument.brass.trumpet.a` | 1 / 5 lines | treble | T: minor 3rd down (-3) | Eb3–C#6 (51–85) | Ab3–F#5 (56–78) | `brass.trumpets.trumpet` |
| Trumpet in A [no key] | `instrument.brass.trumpet.a.nokeysig` | 1 / 5 lines (no key signatures) | treble | T: minor 3rd down (-3) | Eb3–A6 (51–93) | E3–E6 (52–88) | `brass.trumpets.trumpet` |
| Trumpet in F | `instrument.brass.trumpet.f` | 1 / 5 lines | treble | T: perfect 4th up (5) | F#2–B5 (42–83) | C#3–E5 (49–76) | `brass.trumpets.trumpet` |
| Trumpet in F [no key] | `instrument.brass.trumpet.f.nokeysig` | 1 / 5 lines (no key signatures) | treble | T: perfect 4th up (5) | B3–F6 (59–89) | C4–C6 (60–84) | `brass.trumpets.trumpet` |
| Tenor Trumpet in Eb | `instrument.brass.trumpet.tenor.eflat` | 1 / 5 lines | treble | T: major 6th down (-9) | A2–C6 (45–84) | B3–A5 (59–81) | `brass.trumpets.tenor` |
| Bass Trumpet in Eb | `instrument.brass.trumpet.bass.eflat` | 1 / 5 lines | treble | T: major 6th down (-9); C: octave down (-12) | A2–Eb5 (45–75) | A2–B4 (45–71) | `brass.trumpets.bass` |
| Bass Trumpet in Bb | `instrument.brass.trumpet.bass.bflat` | 1 / 5 lines | treble | T: major 9th down (-14); C: octave down (-12) | E2–Bb4 (40–70) | E2–F#4 (40–66) | `brass.trumpets.bass` |
| Mariachi Trumpet | `instrument.brass.trumpet.bflat.mariachi` | 1 / 5 lines | treble | T: major 2nd down (-2) | E3–F6 (52–89) | F3–Bb5 (53–82) | `brass.trumpets.trumpet.mariachi` |
| Baroque Trumpet | `instrument.brass.trumpet.baroque` | 1 / 5 lines | treble | T: major 2nd down (-2) | E3–F6 (52–89) | F3–Bb5 (53–82) | `brass.trumpets.trumpet.baroque` |
| Soprano Cornet in Eb | `instrument.brass.cornet.soprano.eflat` | 1 / 5 lines | treble | T: minor 3rd up (3) | A3–F6 (57–89) | E4–C6 (64–84) | `brass.trumpets.cornet.soprano` |
| Cornet in Bb | `instrument.brass.cornet.bflat` | 1 / 5 lines | treble | T: major 2nd down (-2) | E3–D6 (52–86) | Bb3–Bb5 (58–82) | `brass.trumpets.cornet` |
| Cornet in A | `instrument.brass.cornet.a` | 1 / 5 lines | treble | T: minor 3rd down (-3) | Eb3–Bb5 (51–82) | F#3–Eb5 (54–75) | `brass.trumpets.cornet` |
| Flugelhorn | `instrument.brass.flugelhorn` | 1 / 5 lines | treble | T: major 2nd down (-2) | E3–Bb5 (52–82) | G3–G5 (55–79) | `brass.trumpets.flugel horn` |
| Tenor Horn | `instrument.brass.horn.tenor` | 1 / 5 lines | treble | T: major 6th down (-9) | A2–F5 (45–77) | Eb3–Eb5 (51–75) | `brass.tubas.baritone horn` |
| Baritone in C [treble clef] | `instrument.brass.horn.baritone.2` | 1 / 5 lines | treble, transp. treble | T: octave down (-12); C: octave down (-12) | E2–B4 (40–71) | G2–F4 (43–65) | `brass.tubas.baritone horn` |
| Baritone in C [bass clef] | `instrument.brass.horn.baritone.bassclef.bassclef` | 1 / 5 lines | bass, transp. bass | — | E2–B4 (40–71) | G2–F4 (43–65) | `brass.tubas.baritone horn` |
| Baritone in Bb [treble clef] | `instrument.brass.horn.baritone` | 1 / 5 lines | treble, transp. treble | T: major 9th down (-14); C: octave down (-12) | E2–C5 (40–72) | Bb2–Bb4 (46–70) | `brass.tubas.baritone horn` |
| Baritone in Bb [bass clef, treble transp.] | `instrument.brass.horn.baritone.bassclef` | 1 / 5 lines | bass, transp. treble | T: major 9th down (-14) | E2–C5 (40–72) | Bb2–Bb4 (46–70) | `brass.tubas.baritone horn` |
| Trombone in Bb [treble clef] | `instrument.brass.trombone.trebleclef` | 1 / 5 lines | treble, transp. treble | T: major 9th down (-14); C: octave down (-12) | E1–F5 (28–77) | E2–C5 (40–72) | `brass.trombones.tenor` |
| Trombone | `instrument.brass.trombone` | 1 / 5 lines | bass | — | E1–F5 (28–77) | E2–C5 (40–72) | `brass.trombones.tenor` |
| Trombone in Bb [bass clef, treble transp.] | `instrument.brass.trombone.bassclef.trebleclef` | 1 / 5 lines | bass, transp. treble | T: major 9th down (-14) | E1–F5 (28–77) | E2–C5 (40–72) | `brass.trombones.tenor` |
| Alto Trombone | `instrument.brass.trombone.alto` | 1 / 5 lines | alto | — | A2–F5 (45–77) | A2–Bb4 (45–70) | `brass.trombones.alto` |
| Tenor Trombone | `instrument.brass.trombone.tenor` | 1 / 5 lines | bass | — | E1–F5 (28–77) | E2–C5 (40–72) | `brass.trombones.tenor` |
| Bass Trombone | `instrument.brass.trombone.bass` | 1 / 5 lines | bass | — | Bb0–D5 (22–74) | E1–D4 (28–62) | `brass.trombones.bass` |
| Contrabass Trombone | `instrument.brass.trombone.contrabass` | 1 / 5 lines | bass | — | E1–Bb3 (28–58) | E1–F#3 (28–54) | `brass.trombones.contrabass` |
| Euphonium [treble clef] | `instrument.brass.euphonium` | 1 / 5 lines | treble, transp. treble | T: major 9th down (-14); C: octave down (-12) | F1–D5 (29–74) | E2–Bb4 (40–70) | `brass.tubas.euphonium` |
| Euphonium [bass clef, treble transp.] | `instrument.brass.euphonium.bassclef` | 1 / 5 lines | bass, transp. treble | T: major 9th down (-14) | F1–D5 (29–74) | E2–Bb4 (40–70) | `brass.tubas.euphonium` |
| Euphonium [bass clef] | `instrument.brass.euphonium.bassclef.bassclef` | 1 / 5 lines | bass, transp. bass | — | E2–B4 (40–71) | G2–F4 (43–65) | `brass.tubas.euphonium` |
| Tuba | `instrument.brass.tuba` | 1 / 5 lines | bass | — | D1–Bb4 (26–70) | F1–Eb4 (29–63) | `brass.tubas.tuba` |
| Tuba in F | `instrument.brass.tuba.f` | 1 / 5 lines | bass | — | D1–Bb4 (26–70) | F1–Eb4 (29–63) | `brass.tubas.tuba` |
| Sousaphone in Eb | `instrument.brass.sousaphone.eflat` | 1 / 5 lines | treble | T: major 13th down (-21); C: octave down (-12) | D1–Eb4 (26–63) | D1–B3 (26–59) | `brass.tubas.sousaphone` |
| Sousaphone in Bb | `instrument.brass.sousaphone.bflat` | 1 / 5 lines | bass | T: major 9th down (-14); C: octave down (-12) | A0–Bb3 (21–58) | A0–F#3 (21–54) | `brass.tubas.sousaphone` |
| Ophicleide | `instrument.brass.ophicleide` | 1 / 5 lines | bass | — | D1–G4 (26–67) | D1–Eb4 (26–63) | `brass.trombones.ophicleide` |
| Serpent | `instrument.brass.serpent` | 1 / 5 lines | bass | — | D1–G4 (26–67) | D1–Eb4 (26–63) | `brass.trombones.ophicleide` |
| Bass in Eb | `instrument.brass.horn.bass.eflat` | 1 / 5 lines | treble, transp. treble | T: major 13th down (-21); C: octave down (-12) | Bb0–F4 (22–65) | A1–C4 (33–60) | `brass.tubas.tuba` |
| Bass in Eb [bass clef, treble transp.] | `instrument.brass.horn.bass.eflat.bassclef` | 1 / 5 lines | bass, transp. treble | T: major 13th down (-21) | Bb0–F4 (22–65) | A1–C4 (33–60) | `brass.tubas.tuba` |
| Bass in Bb | `instrument.brass.horn.bass.bflat` | 1 / 5 lines | treble, transp. treble | T: major 16th down (-26); C: two octaves down (-24) | F0–Bb3 (17–58) | E1–F3 (28–53) | `brass.tubas.tuba` |
| Bass in Bb [bass clef, treble transp.] | `instrument.brass.horn.bass.bflat.bassclef` | 1 / 5 lines | bass, transp. treble | T: major 16th down (-26) | F0–Bb3 (17–58) | E1–F3 (28–53) | `brass.tubas.tuba` |
| Bass in C | `instrument.brass.horn.bass.c` | 1 / 5 lines | bass | — | Bb0–B4 (22–71) | F1–Eb4 (29–63) | `brass.tubas.tuba` |
| Cimbasso in F | `instrument.brass.cimbasso.f` | 1 / 5 lines | bass | — | B0–F#4 (23–66) | B0–F4 (23–65) | `brass.trombones.cimbasso` |
| Cimbasso in Eb | `instrument.brass.cimbasso.eflat` | 1 / 5 lines | bass | — | B0–F#4 (23–66) | B0–F4 (23–65) | `brass.trombones.cimbasso` |
| Cimbasso in Bb | `instrument.brass.cimbasso.bflat` | 1 / 5 lines | bass | — | D1–Bb4 (26–70) | F1–A4 (29–69) | `brass.trombones.cimbasso` |
| Brass | `instrument.brass.section` | 2 / 5 lines | treble, 2nd bass | — | C-1–G9 (0–127) | C-1–G9 (0–127) | `brass.brass group` |

### Orchestral Unpitched Percussion (23)

| Name (dialog) | Id | Staves / staff type | Clefs | Transposition | Professional | Comfortable | Best sound |
|---|---|---|---|---|---|---|---|
| Timpani [no key] | `instrument.pitchedpercussion.timpani.nokeysig` | 1 / 5 lines (no key signatures) | bass | — | C2–F#4 (36–66) | C2–C4 (36–60) | `pitched percussion.drum.timpani` |
| Timpani [with key] | `instrument.pitchedpercussion.timpani` | 1 / 5 lines | bass | — | C2–F#4 (36–66) | C2–C4 (36–60) | `pitched percussion.drum.timpani` |
| Percussion [1 line] | `instrument.unpitched.drums.1line` | 1 / 1 line (drum set) | percussion | — | — | — | `` |
| Percussion [2 lines] | `instrument.unpitched.drums.2lines` | 1 / 2 lines (drum set) | percussion | — | — | — | `` |
| Percussion [3 lines] | `instrument.unpitched.drums.3lines` | 1 / 3 lines (drum set) | percussion | — | — | — | `` |
| Percussion [4 lines] | `instrument.unpitched.drums.4lines` | 1 / 4 lines (drum set) | percussion | — | — | — | `` |
| Percussion [5 lines] | `instrument.unpitched.drums.5lines` | 1 / Drum Set (Rock) staff | percussion | — | — | — | `` |
| Side Drum | `instrument.unpitched.drums.side` | 1 / Side Drum staff | percussion | — | — | — | `` |
| Snare Drum | `instrument.unpitched.drums.snare` | 1 / Side Drum staff | percussion | — | — | — | `` |
| Tenor Drum | `instrument.unpitched.drums.tenor` | 1 / Tenor Drum staff | percussion | — | — | — | `` |
| Triangle | `instrument.unpitched.triangle` | 1 / Triangle staff | percussion | — | — | — | `` |
| Bass Drum | `instrument.unpitched.drums.bass` | 1 / Bass Drum staff | percussion | — | — | — | `` |
| Cymbals | `instrument.unpitched.drums.cymbal` | 1 / Cymbals staff | percussion | — | — | — | `` |
| Suspended Cymbal | `instrument.unpitched.drums.cymbal.suspended` | 1 / Suspended Cymbal staff | percussion | — | — | — | `` |
| Large Gong [1 line] | `instrument.unpitched.gong.large.1line` | 1 / Large Gong [1 line] staff | percussion | — | — | — | `` |
| Medium Gong [1 line] | `instrument.unpitched.gong.medium.1line` | 1 / Medium Gong [1 line] staff | percussion | — | — | — | `` |
| Tam-tam | `instrument.unpitched.tam-tam` | 1 / Tam-tam staff | percussion | — | — | — | `` |
| Anvil | `instrument.unpitched.anvil` | 1 / Anvil staff | percussion | — | — | — | `` |
| Sleigh Bells | `instrument.unpitched.bells.sleigh` | 1 / 1 line (sleigh bells) | percussion | — | — | — | `` |
| Ratchet | `instrument.unpitched.ratchet` | 1 / Ratchet staff | percussion | — | — | — | `` |
| Temple Blocks | `instrument.unpitched.templeblocks` | 1 / Temple Blocks staff | percussion | — | — | — | `` |
| Whistle | `instrument.unpitched.whistle` | 1 / Whistle (High) staff | percussion | — | — | — | `` |
| Whip | `instrument.unpitched.whip` | 1 / Whip staff | percussion | — | — | — | `` |

### Band Unpitched Percussion (9)

| Name (dialog) | Id | Staves / staff type | Clefs | Transposition | Professional | Comfortable | Best sound |
|---|---|---|---|---|---|---|---|
| Marching Snare Drums [5 lines] | `instrument.unpitched.drums.snare.5lines` | 1 / Marching Snare Drums [5 lines] staff | percussion | — | — | — | `` |
| Marching Tenor Drums [5 lines] | `instrument.unpitched.drums.tenor.marching` | 1 / Marching Tenor Drums [5 lines] staff | percussion | — | — | — | `` |
| Marching Bass Drum [5 lines] | `instrument.unpitched.drums.bass.marching.5lines` | 1 / Marching Bass Drum [5 lines] staff | percussion | — | — | — | `` |
| Marching Cymbals [5 lines] | `instrument.unpitched.drums.cymbals.marching.5lines` | 1 / Marching Cymbals [5 lines] staff | percussion | — | — | — | `` |
| Quads [5 lines] | `instrument.unpitched.drums.tenor.marching.quads` | 1 / Marching Tenor Drums [5 lines] staff | percussion | — | — | — | `` |
| Roto-toms | `instrument.pitchedpercussion.roto-toms` | 1 / Roto-toms staff | percussion | — | — | — | `` |
| Melodic Toms | `instrument.pitchedpercussion.melodictoms` | 1 / 5 lines | treble | — | C-1–G9 (0–127) | C-1–G9 (0–127) | `pitched percussion.drum.tom-tom` |
| Tom-toms [4 lines] | `instrument.unpitched.drums.tom-toms.4lines` | 1 / 4 lines (tom-toms) | percussion | — | — | — | `` |
| Tom-toms [5 lines] | `instrument.unpitched.drums.tom-toms` | 1 / 5 lines (tom-toms) | percussion | — | — | — | `` |

### Drum Kit and Drum Set (20)

| Name (dialog) | Id | Staves / staff type | Clefs | Transposition | Professional | Comfortable | Best sound |
|---|---|---|---|---|---|---|---|
| Drum Set (Rock) | `instrument.unpitched.drums.drumset` | 1 / Drum Set (Rock) staff | percussion | — | — | — | `` |
| Drum Set (Brushes) | `instrument.unpitched.drums.drumset.brushes` | 1 / 5 lines (drum set, brushes) | percussion | — | — | — | `` |
| Drum Set (Alternative) | `instrument.unpitched.drums.drumset.alternative` | 1 / Drum Kit (Alternative) staff | percussion | — | — | — | `` |
| Drum Set (Rods) | `instrument.unpitched.drums.drumset.rods` | 1 / Drum Kit (Hot Rods) staff | percussion | — | — | — | `` |
| Drum Set (Dance) | `instrument.unpitched.drums.drumset.dance` | 1 / Drum Kit (Dance) staff | percussion | — | — | — | `` |
| Drum Set (Disco) | `instrument.unpitched.drums.drumset.disco` | 1 / Drum Kit (Disco) staff | percussion | — | — | — | `` |
| Drum Set (Drum Machine) | `instrument.unpitched.drums.drumset.tr-808` | 1 / Drum Kit (Drum machine) staff | percussion | — | — | — | `` |
| Drum Set (Electronica) | `instrument.unpitched.drums.drumset.electronic` | 1 / Drum Kit (Electronica) staff | percussion | — | — | — | `` |
| Drum Set (Fusion) | `instrument.unpitched.drums.drumset.fusion` | 1 / Drum Kit (Fusion) staff | percussion | — | — | — | `` |
| Drum Set (Garage) | `instrument.unpitched.drums.drumset.garage` | 1 / Drum Kit (Garage) staff | percussion | — | — | — | `` |
| Drum Set (Hip-hop) | `instrument.unpitched.drums.drumset.hip-hop` | 1 / Drum Kit (Hip-hop) staff | percussion | — | — | — | `` |
| Drum Set (Industrial) | `instrument.unpitched.drums.drumset.industrial` | 1 / Drum Kit (Industrial) staff | percussion | — | — | — | `` |
| Drum Set (Jazz) | `instrument.unpitched.drums.drumset.jazz` | 1 / Drum Kit (Jazz) staff | percussion | — | — | — | `` |
| Drum Set (Lo-Fi) | `instrument.unpitched.drums.drumset.lo-fi` | 1 / Drum Kit (Lo-Fi) staff | percussion | — | — | — | `` |
| Drum Set (Metal) | `instrument.unpitched.drums.drumset.metal` | 1 / Drum Kit (Metal) staff | percussion | — | — | — | `` |
| Drum Set (Motown) | `instrument.unpitched.drums.drumset.motown` | 1 / Drum Kit (Motown) staff | percussion | — | — | — | `` |
| Drum Set (New Age) | `instrument.unpitched.drums.drumset.new age` | 1 / Drum Kit (New Age) staff | percussion | — | — | — | `` |
| Drum Set (Pop) | `instrument.unpitched.drums.drumset.pop` | 1 / Drum Kit (Pop) staff | percussion | — | — | — | `` |
| Drum Set (Reggae) | `instrument.unpitched.drums.drumset.reggae` | 1 / Drum Kit (Reggae) staff | percussion | — | — | — | `` |
| Drum Set (Stadium Rock) | `instrument.unpitched.drums.drumset.rock.stadium` | 1 / Drum Kit (Stadium Rock) staff | percussion | — | — | — | `` |

### African Unpitched Percussion (15)

| Name (dialog) | Id | Staves / staff type | Clefs | Transposition | Professional | Comfortable | Best sound |
|---|---|---|---|---|---|---|---|
| Djembe [3 lines] | `instrument.unpitched.drums.djembe.3lines` | 1 / Djembe [3 lines] staff | percussion | — | — | — | `` |
| Gankokwe (Bell) | `instrument.unpitched.drums.gankokwe` | 1 / Gankokwe (Bell) staff | percussion | — | — | — | `` |
| Kidi [Ewe Drum] | `instrument.unpitched.drums.ewe.kidi` | 1 / Kidi [Ewe Drum] staff | percussion | — | — | — | `` |
| Sogo [Ewe Drum] | `instrument.unpitched.drums.ewe.sogo` | 1 / Sogo [Ewe Drum] staff | percussion | — | — | — | `` |
| Shaker, Caxixi [1 line] | `instrument.unpitched.caxixi.1line` | 1 / Shaker, Caxixi [1 line] staff | percussion | — | — | — | `` |
| Shaker, Cocoa Bean Rattle [1 line] | `instrument.unpitched.cocoa bean.1line` | 1 / Shaker, Cocoa Bean Rattle [1 line] staff | percussion | — | — | — | `` |
| Shaker, Egg Shaker [1 line] | `instrument.unpitched.egg shaker.1line` | 1 / Shaker, Egg Shaker [1 line] staff | percussion | — | — | — | `` |
| Shaker, Gourd Maracas [1 line] | `instrument.unpitched.maracas.gourd.1line` | 1 / Shaker, Gourd Maracas [1 line] staff | percussion | — | — | — | `` |
| Shaker, Kayamba [1 line] | `instrument.unpitched.kayamba.1line` | 1 / Shaker, Kayamba [1 line] staff | percussion | — | — | — | `` |
| Shaker, Nsak Rattle [1 line] | `instrument.unpitched.nsak.1line` | 1 / Shaker, Nsak Rattle [1 line] staff | percussion | — | — | — | `` |
| Shaker, Shekere [1 line] | `instrument.unpitched.shekere.1line` | 1 / Shaker, Shekere [1 line] staff | percussion | — | — | — | `` |
| Shaker, Wasembe Rattle (High) [1 line] | `instrument.unpitched.wasembe.high.1line` | 1 / Shaker, Wasembe Rattle (High) [1 line] staff | percussion | — | — | — | `` |
| Shaker, Wasembe Rattle (Low) [1 line] | `instrument.unpitched.wasembe.low.1line` | 1 / Shaker, Wasembe Rattle (Low) [1 line] staff | percussion | — | — | — | `` |
| Shaker, Wasembe Rattle (Medium) [1 line] | `instrument.unpitched.wasembe.medium.1line` | 1 / Shaker, Wasembe Rattle (Medium) [1 line] staff | percussion | — | — | — | `` |
| Udu | `instrument.unpitched.drums.udu` | 1 / Udu staff | percussion | — | — | — | `` |

### Latin American Unpitched Percussion (38)

| Name (dialog) | Id | Staves / staff type | Clefs | Transposition | Professional | Comfortable | Best sound |
|---|---|---|---|---|---|---|---|
| Agogos [2 lines] | `instrument.unpitched.drums.agogos` | 1 / Agogos [2 lines] staff | percussion | — | — | — | `` |
| Itótele [Batá Drum] | `instrument.unpitched.drums.bata.itotele` | 1 / Itótele [Batá Drum] staff | percussion | — | — | — | `` |
| Iyá [Batá Drum] | `instrument.unpitched.drums.bata.iya` | 1 / Iyá [Batá Drum] staff | percussion | — | — | — | `` |
| Okónkolo [Batá Drum] | `instrument.unpitched.drums.bata.okonkolo` | 1 / Okónkolo [Batá Drum] staff | percussion | — | — | — | `` |
| Bongo Bell [High] | `instrument.unpitched.drums.bongos.bell.high` | 1 / Bongo Bell [High] staff | percussion | — | — | — | `` |
| Bongo Bell [Low] | `instrument.unpitched.drums.bongos.bell.low` | 1 / Bongo Bell [Low] staff | percussion | — | — | — | `` |
| Bongos [2 lines] | `instrument.unpitched.drums.bongos` | 1 / Bongos [2 lines] staff | percussion | — | — | — | `` |
| Box | `instrument.unpitched.drums.box.3lines` | 1 / Box staff | percussion | — | — | — | `` |
| Cabasa [1 line] | `instrument.unpitched.cabasa` | 1 / 1 line (cabasa) | percussion | — | — | — | `` |
| Cabasa [2 lines] | `instrument.unpitched.cabasa.2lines` | 1 / Cabasa [2 lines] staff | percussion | — | — | — | `` |
| Cajon [2 lines] | `instrument.unpitched.drums.cajon` | 1 / Cajon [2 lines] staff | percussion | — | — | — | `` |
| Castanets | `instrument.unpitched.castanets` | 1 / Castanets staff | percussion | — | — | — | `` |
| Cha-cha bell [1 line] | `instrument.unpitched.bells.cha-cha` | 1 / Cha-cha bell [1 line] staff | percussion | — | — | — | `` |
| Claves [1 line] | `instrument.unpitched.claves` | 1 / Claves [1 line] staff | percussion | — | — | — | `` |
| Cuíca [3 lines] | `instrument.unpitched.drums.cuica.3lines` | 1 / Cuíca [3 lines] staff | percussion | — | — | — | `` |
| Egg Shaker (High) [1 line] | `instrument.unpitched.drums.shaker.high.1line` | 1 / Egg Shaker (High) [1 line] staff | percussion | — | — | — | `` |
| Egg Shaker (Low) [1 line] | `instrument.unpitched.drums.shaker.low.1line` | 1 / Egg Shaker (Low) [1 line] staff | percussion | — | — | — | `` |
| Egg Shaker (Medium) [1 line] | `instrument.unpitched.drums.shaker.medium.1line` | 1 / Egg Shaker (Medium) [1 line] staff | percussion | — | — | — | `` |
| Finger Click [1 line] | `instrument.unpitched.fingerclick` | 1 / Finger Click [1 line] staff | percussion | — | — | — | `` |
| Guira [1 line] | `instrument.unpitched.guira` | 1 / Guira [1 line] staff | percussion | — | — | — | `` |
| Guiro (High) [1 line] | `instrument.unpitched.guiro.high` | 1 / Guiro (High) [1 line] staff | percussion | — | — | — | `` |
| Guiro (Medium) [1 line] | `instrument.unpitched.guiro.medium` | 1 / Guiro (Medium) [1 line] staff | percussion | — | — | — | `` |
| Handclap [1 line] | `instrument.unpitched.handclap` | 1 / Handclap [1 line] staff | percussion | — | — | — | `` |
| Jam Blocks [2 lines] | `instrument.unpitched.drums.jamblocks` | 1 / Jam Blocks [2 lines] staff | percussion | — | — | — | `` |
| Jawbone [1 line] | `instrument.unpitched.drums.jawbone.1line` | 1 / Jawbone [1 line] staff | percussion | — | — | — | `` |
| Maracas | `instrument.unpitched.maracas` | 1 / Maracas staff | percussion | — | — | — | `` |
| Maracas [High] | `instrument.unpitched.maracas.high` | 1 / Maracas [High] staff | percussion | — | — | — | `` |
| Maracas [Medium] | `instrument.unpitched.maracas.medium` | 1 / Maracas [Medium] staff | percussion | — | — | — | `` |
| Pandeiro [2 lines] | `instrument.unpitched.drums.pandeiro` | 1 / Pandeiro [2 lines] staff | percussion | — | — | — | `` |
| Rain Stick (High) [1 line] | `instrument.unpitched.drums.rainstick.high.1line` | 1 / Rain Stick (High) [1 line] staff | percussion | — | — | — | `` |
| Rain Stick (Low) [1 line] | `instrument.unpitched.drums.rainstick.low.1line` | 1 / Rain Stick (Low) [1 line] staff | percussion | — | — | — | `` |
| Surdo [2 lines] | `instrument.unpitched.drums.surdo` | 1 / Surdo [2 lines] staff | percussion | — | — | — | `` |
| Congas [1 line] | `instrument.unpitched.drums.congas.1line` | 1 / Congas [1 line] staff | percussion | — | — | — | `` |
| Congas [2 lines] | `instrument.unpitched.drums.congas` | 1 / Congas [2 lines] staff | percussion | — | — | — | `` |
| Congas [3 lines] | `instrument.unpitched.drums.congas.3lines` | 1 / Congas [3 lines] staff | percussion | — | — | — | `` |
| Congas [4 lines] | `instrument.unpitched.drums.congas.4lines` | 1 / Congas [4 lines] staff | percussion | — | — | — | `` |
| Timbales [2 lines] | `instrument.unpitched.timbales.2lines` | 1 / Timbales [2 lines] staff | percussion | — | — | — | `` |
| Timbales [5 lines] | `instrument.unpitched.timbales.5lines` | 1 / Timbales [5 lines] staff | percussion | — | — | — | `` |

### Other Unpitched Percussion (23)

| Name (dialog) | Id | Staves / staff type | Clefs | Transposition | Professional | Comfortable | Best sound |
|---|---|---|---|---|---|---|---|
| Berimbau | `instrument.unpitched.drums.2lines.berimbau` | 1 / Berimbau staff | percussion | — | — | — | `` |
| Brake Drum [1 line] | `instrument.unpitched.brake-drum.1line` | 1 / Brake Drum [1 line] staff | percussion | — | — | — | `` |
| Dumbek [3 lines] | `instrument.unpitched.drums.dumbek.3lines` | 1 / Dumbek [3 lines] staff | percussion | — | — | — | `` |
| Finger Cymbals [1 line] | `instrument.unpitched.cymbals.finger.1line` | 1 / Finger Cymbals [1 line] staff | percussion | — | — | — | `` |
| Gamelan Gong Ageng (High) [1 line] | `instrument.unpitched.gamelan.gong-ageng.high` | 1 / Gamelan Gong Ageng (High) [1 line] staff | percussion | — | — | — | `` |
| Gamelan Gong Ageng (Low) [1 line] | `instrument.unpitched.gamelan.gong-ageng.low` | 1 / Gamelan Gong Ageng (Low) [1 line] staff | percussion | — | — | — | `` |
| Gamelan Kempyang and Ketuk [2 lines] | `instrument.unpitched.gamelan.kempyang-ketuk` | 1 / Gamelan Kempyang and Ketuk [2 lines] staff | percussion | — | — | — | `` |
| Gamelan Khendang Ageng [1 line] | `instrument.unpitched.gamelan.khendang-ageng` | 1 / Gamelan Khendang Ageng staff | percussion | — | — | — | `` |
| Gamelan Khendang Ciblon [1 line] | `instrument.unpitched.gamelan.khendang-ciblon` | 1 / Gamelan Khendang Ciblon [1 line] staff | percussion | — | — | — | `` |
| Gourd [1 line] | `instrument.unpitched.gourd` | 1 / Shaker, Gourd Maracas [1 line] staff | percussion | — | — | — | `` |
| Cowbell [1 line] | `instrument.unpitched.bells.cowbell.1line` | 1 / Cowbell [1 line] staff | percussion | — | — | — | `` |
| Cowbells [2 lines] | `instrument.unpitched.bells.cowbell.2lines` | 1 / Cowbell [2 lines] staff | percussion | — | — | — | `` |
| Mambo bell [1 line] | `instrument.unpitched.bells.mambo` | 1 / Mambo bell [1 line] staff | percussion | — | — | — | `` |
| Mark tree [1 line] | `instrument.unpitched.marktree` | 1 / Mark tree [1 line] staff | percussion | — | — | — | `` |
| Salsa bell [1 line] | `instrument.unpitched.salsa.bell` | 1 / Salsa bell [1 line] staff | percussion | — | — | — | `` |
| Shaker [1 line] | `instrument.unpitched.shaker` | 1 / Shaker, Egg Shaker [1 line] staff | percussion | — | — | — | `` |
| Tabla | `instrument.unpitched.drums.tabla` | 1 / Tabla staff | treble | — | — | — | `` |
| Taiko Drums (unpitched) [5 lines] | `instrument.unpitched.drums.taiko.5lines` | 1 / Taiko Drums (unpitched) [5 lines] staff | percussion | — | — | — | `` |
| Taiko Drum [1 line] | `instrument.unpitched.drums.taiko` | 1 / Taiko Drum staff | percussion | — | — | — | `` |
| Tambourine | `instrument.unpitched.tambourine` | 1 / Tambourine staff | percussion | — | — | — | `` |
| Wind Chimes [1 line] | `instrument.unpitched.wind-chimes.1line` | 1 / Wind Chimes [1 line] staff | percussion | — | — | — | `` |
| Wood Block [1 line] | `instrument.unpitched.woodblock.1line` | 1 / 1 line (woodblock) | percussion | — | — | — | `` |
| Wood Blocks [5 lines] | `instrument.unpitched.woodblock.5lines` | 1 / Wood Blocks [5 lines] staff | percussion | — | — | — | `` |

### Pitched Percussion (43)

| Name (dialog) | Id | Staves / staff type | Clefs | Transposition | Professional | Comfortable | Best sound |
|---|---|---|---|---|---|---|---|
| Almglocken | `instrument.pitchedpercussion.almglocken` | 1 / 5 lines | treble | — | C3–A5 (48–81) | C3–A5 (48–81) | `pitched percussion.metal.bells.almglocken` |
| Antique Cymbals | `instrument.pitchedpercussion.antiquecymbals` | 1 / 5 lines | treble | T: two octaves up (24); C: two octaves up (24) | C6–C8 (84–108) | C6–C8 (84–108) | `pitched percussion.metal.crotales` |
| Crotales | `instrument.pitchedpercussion.crotales` | 1 / 5 lines | treble | T: two octaves up (24); C: two octaves up (24) | C6–C8 (84–108) | C6–C8 (84–108) | `pitched percussion.metal.crotales` |
| Cimbalom | `instrument.pitchedpercussion.cimbalom` | 1 / 5 lines | treble | — | C2–E6 (36–88) | C2–E6 (36–88) | `pitched percussion.stringed.cymbalom` |
| Dulcimer | `instrument.fretted.dulcimer` | 1 / 5 lines | treble | — | A2–A6 (45–93) | A2–A6 (45–93) | `pitched percussion.stringed.hammer dulcimer` |
| Dulcimer [notation] | `instrument.fretted.dulcimer.5lines` | 1 / 5 lines | treble | — | A2–A6 (45–93) | A2–A6 (45–93) | `pitched percussion.stringed.hammer dulcimer` |
| Zither | `instrument.fretted.zither` | 1 / 5 lines | treble | — | A2–A6 (45–93) | A2–A6 (45–93) | `pitched percussion.stringed.zither` |
| Handbells | `instrument.pitchedpercussion.handbells` | 1 / 5 lines | treble | — | C2–C7 (36–96) | C2–C7 (36–96) | `pitched percussion.metal.bells.hand bells` |
| Tubular Bells | `instrument.pitchedpercussion.bells.tubular` | 1 / 5 lines | treble | — | C4–F5 (60–77) | C4–F5 (60–77) | `pitched percussion.metal.bells.tubular bells` |
| Chimes | `instrument.pitchedpercussion.bells.chimes` | 1 / 5 lines | treble | — | C4–F5 (60–77) | C4–F5 (60–77) | `pitched percussion.metal.bells.tubular bells` |
| Chimes [no key] | `instrument.pitchedpercussion.bells.chimes.nokeysig` | 1 / 5 lines (no key signatures) | treble | — | C4–F5 (60–77) | C4–F5 (60–77) | `pitched percussion.metal.bells.tubular bells` |
| Steel Drums | `instrument.pitchedpercussion.drums.steel` | 1 / 5 lines | treble | — | C2–E6 (36–88) | C2–E6 (36–88) | `pitched percussion.metal.steel drums` |
| Steel Drums [bass clef, treble transp.] | `instrument.pitchedpercussion.drums.steel.bassclef` | 1 / 5 lines | bass | — | C2–E6 (36–88) | C2–E6 (36–88) | `pitched percussion.metal.steel drums` |
| Music Box | `instrument.pitchedpercussion.musicbox` | 1 / 5 lines | treble | — | A0–C8 (21–108) | A0–C8 (21–108) | `pitched percussion.metal.music box` |
| Glockenspiel | `instrument.pitchedpercussion.glockenspiel` | 1 / 5 lines | treble | T: two octaves up (24); C: two octaves up (24) | F5–D8 (77–110) | G5–C8 (79–108) | `pitched percussion.metal.glockenspiel` |
| Soprano Glockenspiel | `instrument.pitchedpercussion.glockenspiel.soprano` | 1 / 5 lines | treble | T: two octaves up (24); C: two octaves up (24) | C6–A7 (84–105) | C6–A7 (84–105) | `pitched percussion.metal.glockenspiel` |
| Alto Glockenspiel | `instrument.pitchedpercussion.glockenspiel.alto` | 1 / 5 lines | treble | T: octave up (12); C: octave up (12) | C5–A6 (72–93) | C5–A6 (72–93) | `pitched percussion.metal.glockenspiel` |
| Bell lyre [marching band] | `instrument.pitchedpercussion.bells.marching` | 1 / 5 lines | treble | T: two octaves up (24); C: two octaves up (24) | G5–C8 (79–108) | G5–C8 (79–108) | `pitched percussion.metal.bell lyre` |
| Orchestral Bells | `instrument.pitchedpercussion.bells.orchestral` | 1 / 5 lines | treble | T: two octaves up (24); C: two octaves up (24) | G5–C8 (79–108) | G5–C8 (79–108) | `pitched percussion.metal.bell lyre` |
| Tinkle Bells | `instrument.pitchedpercussion.bells.tinkle` | 1 / 5 lines | treble | T: two octaves up (24); C: two octaves up (24) | A0–C8 (21–108) | A0–C8 (21–108) | `pitched percussion.metal.bells.tinkle bells` |
| Soprano Metallophone | `instrument.pitchedpercussion.metallophone.soprano` | 1 / 5 lines | treble | T: octave up (12); C: octave up (12) | C5–A6 (72–93) | C5–A6 (72–93) | `pitched percussion.metal.metallophone.soprano` |
| Alto Metallophone | `instrument.pitchedpercussion.metallophone.alto` | 1 / 5 lines | treble | — | C4–A5 (60–81) | C4–A5 (60–81) | `pitched percussion.metal.metallophone.alto` |
| Bass Metallophone | `instrument.pitchedpercussion.metallophone.bass` | 1 / 5 lines | treble | T: octave down (-12); C: octave down (-12) | C3–A4 (48–69) | C3–A4 (48–69) | `pitched percussion.metal.metallophone.bass` |
| Xylophone | `instrument.pitchedpercussion.xylophone` | 1 / 5 lines | treble | T: octave up (12); C: octave up (12) | C4–C8 (60–108) | F4–C8 (65–108) | `pitched percussion.wood.xylophone` |
| Soprano Xylophone | `instrument.pitchedpercussion.xylophone.soprano` | 1 / 5 lines | treble | T: octave up (12); C: octave up (12) | C5–A6 (72–93) | C5–A6 (72–93) | `pitched percussion.wood.xylophone` |
| Alto Xylophone | `instrument.pitchedpercussion.xylophone.alto` | 1 / 5 lines | treble | — | C4–A5 (60–81) | C4–A5 (60–81) | `pitched percussion.wood.xylophone` |
| Bass Xylophone | `instrument.pitchedpercussion.xylophone.bass` | 1 / 5 lines | treble | T: octave down (-12); C: octave down (-12) | C3–A4 (48–69) | C3–A4 (48–69) | `pitched percussion.wood.xylophone` |
| Contra Bass Bar | `instrument.pitchedpercussion.xylophone.contrabass.bar` | 1 / 5 lines | treble | T: two octaves down (-24); C: two octaves down (-24) | C2–B2 (36–47) | C2–B2 (36–47) | `pitched percussion.wood.xylophone` |
| Xylorimba | `instrument.pitchedpercussion.xylorimba` | 2 / 5 lines | treble, 2nd bass | — | C3–C8 (48–108) | C3–C8 (48–108) | `pitched percussion.wood.xylorimba` |
| Marimba [treble staff] | `instrument.pitchedpercussion.marimba.trebleclef` | 1 / 5 lines | treble | — | C2–C7 (36–96) | A2–C7 (45–96) | `pitched percussion.wood.marimba` |
| Marimba [grand staff] | `instrument.pitchedpercussion.marimba` | 2 / 5 lines | treble, 2nd bass | — | C2–C7 (36–96) | A2–C7 (45–96) | `pitched percussion.wood.marimba` |
| Vibraphone | `instrument.pitchedpercussion.vibraphone` | 1 / 5 lines | treble | — | F3–F6 (53–89) | F3–F6 (53–89) | `pitched percussion.metal.vibraphone` |
| Lithophone | `instrument.pitchedpercussion.lithophone` | 1 / 5 lines | treble | — | C2–C7 (36–96) | A2–C7 (45–96) | `pitched percussion.stone.lithophone` |
| Harp | `instrument.pitchedpercussion.harp` | 2 / 5 lines | treble, 2nd bass | — | B0–Ab7 (23–104) | B0–Ab7 (23–104) | `pitched percussion.stringed.harp` |
| Lever Harp | `instrument.pitchedpercussion.harp.lever` | 2 / 5 lines | treble, 2nd bass | — | C2–Ab6 (36–92) | C2–Ab6 (36–92) | `pitched percussion.stringed.harp.lever` |
| Glass Harmonica | `instrument.pitchedpercussion.glassharmonica` | 2 / 5 lines | treble, 2nd treble | — | F3–F6 (53–89) | F3–F6 (53–89) | `pitched percussion.glass.glass harmonica` |
| Piano | `instrument.keyboard.piano` | 2 / 5 lines | treble, 2nd bass | — | A0–C8 (21–108) | A0–A7 (21–105) | `keyboard.piano.grand` |
| Flexatone | `instrument.pitchedpercussion.flexatone` | 1 / 5 lines | treble | T: octave up (12); C: octave up (12) | C5–C7 (72–96) | E5–A6 (76–93) | `synth.tone.fat.sawtooth` |
| Gamelan Kenong | `instrument.pitchedpercussion.gamelan.kengong` | 1 / 5 lines | treble | T: two octaves up (24); C: two octaves up (24) | C6–C8 (84–108) | C6–C8 (84–108) | `pitched percussion.metal.bells.gamelan.kengong` |
| Gamelan Slentam | `instrument.pitchedpercussion.gamelan.slentam` | 1 / 5 lines | treble | T: two octaves up (24); C: two octaves up (24) | C6–C8 (84–108) | C6–C8 (84–108) | `pitched percussion.metal.bells.gamelan.slentam` |
| Kalimba | `instrument.pitchedpercussion.kalimba` | 1 / 5 lines | treble | T: two octaves up (24); C: two octaves up (24) | F5–D8 (77–110) | G5–C8 (79–108) | `pitched percussion.metal.kalimba` |
| Gyil | `instrument.pitchedpercussion.xylophone.gyil` | 1 / 5 lines | treble | T: octave up (12); C: octave up (12) | C4–C8 (60–108) | F4–C8 (65–108) | `pitched percussion.wood.xylophone.gyil` |
| Taiko Drums (pitched) [5 lines] | `instrument.pitchedpercussion.taiko` | 1 / 5 lines | bass | T: two octaves up (24); C: two octaves up (24) | F5–D8 (77–110) | G5–C8 (79–108) | `pitched percussion.drum.taiko.ensemble` |

### Classical Guitar (10)

| Name (dialog) | Id | Staves / staff type | Clefs | Transposition | Professional | Comfortable | Best sound |
|---|---|---|---|---|---|---|---|
| Classical Guitar [notation] | `instrument.fretted.guitar.classical.5lines` | 1 / 5 lines | treble | T: octave down (-12); C: octave down (-12) | E2–E6 (40–88) | E2–B5 (40–83) | `guitar.nylon string` |
| Classical Guitar [notation & tab] | `instrument.fretted.guitar.classical.dynamic` | 2 / 5 lines | treble | T: octave down (-12); C: octave down (-12) | E2–E6 (40–88) | E2–B5 (40–83) | `guitar.nylon string` |
| Classical Guitar, standard tuning [tab] | `instrument.fretted.guitar.classical.tab.rhythms` | 1 / Guitar tab  (standard tuning, with rhythms) | tab | — | (E2–E6) | (E2–B5) | `guitar.nylon string` |
| Classical Guitar, standard tuning (no rhythms) [tab] | `instrument.fretted.guitar.classical.tab` | 1 / Guitar tab  (standard tuning, no rhythms) | tab | — | (E2–E6) | (E2–B5) | `guitar.nylon string` |
| Classical Guitar, dropped D tuning [tab] | `instrument.fretted.guitar.classical.dropped-d.tab` | 1 / Guitar tab (dropped D tuning) | tab | — | (E2–E6) | (E2–B5) | `guitar.nylon string` |
| Classical Guitar, double D tuning [tab] | `instrument.fretted.guitar.classical.double-d.tab` | 1 / Guitar tab (double D tuning) | tab | — | (E2–E6) | (E2–B5) | `guitar.nylon string` |
| Classical Guitar, open G tuning [tab] | `instrument.fretted.guitar.classical.open-g.tab` | 1 / Guitar tab (open G tuning) | tab | — | (E2–E6) | (E2–B5) | `guitar.nylon string` |
| Classical Guitar, open D tuning [tab] | `instrument.fretted.guitar.classical.open-d.tab` | 1 / Guitar tab (open D tuning) | tab | — | (E2–E6) | (E2–B5) | `guitar.nylon string` |
| Classical Guitar, open E tuning [tab] | `instrument.fretted.guitar.classical.open-e.tab` | 1 / Guitar tab (open E tuning) | tab | — | (E2–E6) | (E2–B5) | `guitar.nylon string` |
| Classical Guitar, DADGAD tuning [tab] | `instrument.fretted.guitar.classical.dadgad.tab` | 1 / Guitar tab (DADGAD tuning) | tab | — | (E2–E6) | (E2–B5) | `guitar.nylon string` |

### Acoustic Guitar (15)

| Name (dialog) | Id | Staves / staff type | Clefs | Transposition | Professional | Comfortable | Best sound |
|---|---|---|---|---|---|---|---|
| Acoustic Guitar [notation] | `instrument.fretted.guitar.acoustic.5lines` | 1 / 5 lines | treble | T: octave down (-12); C: octave down (-12) | E2–E6 (40–88) | E2–B5 (40–83) | `guitar.steel string` |
| Acoustic Guitar [notation & tab] | `instrument.fretted.guitar.acoustic.dynamic` | 2 / 5 lines | treble | T: octave down (-12); C: octave down (-12) | E2–E6 (40–88) | E2–B5 (40–83) | `guitar.steel string` |
| Acoustic Guitar, standard tuning [tab] | `instrument.fretted.guitar.acoustic.tab.rhythms` | 1 / Guitar tab  (standard tuning, with rhythms) | tab | — | (E2–E6) | (E2–B5) | `guitar.steel string` |
| Acoustic Guitar, standard tuning (no rhythms) [tab] | `instrument.fretted.guitar.acoustic.tab` | 1 / Guitar tab  (standard tuning, no rhythms) | tab | — | (E2–E6) | (E2–B5) | `guitar.steel string` |
| Acoustic Guitar, dropped D tuning [tab] | `instrument.fretted.guitar.acoustic.dropped-d.tab` | 1 / Guitar tab (dropped D tuning) | tab | — | (D2–E6) | (D2–B5) | `guitar.steel string` |
| Acoustic Guitar, modal D tuning [tab] | `instrument.fretted.guitar.acoustic.modal-d.tab` | 1 / Guitar tab (modal D tuning) | tab | — | (D2–E6) | (D2–B5) | `guitar.steel string` |
| Acoustic Guitar, Nashville tuning [tab] | `instrument.fretted.guitar.acoustic.nashville.tab` | 1 / Guitar tab (Nashville tuning) | tab | — | (D2–E6) | (D2–B5) | `guitar.steel string` |
| Acoustic Guitar, double D tuning [tab] | `instrument.fretted.guitar.acoustic.double-d.tab` | 1 / Guitar tab (double D tuning) | tab | — | (D2–E6) | (D2–B5) | `guitar.steel string` |
| Acoustic Guitar, open A tuning [tab] | `instrument.fretted.guitar.acoustic.open-a.tab` | 1 / Guitar tab (open A tuning) | tab | — | (D2–E6) | (D2–B5) | `guitar.steel string` |
| Acoustic Guitar, open C tuning [tab] | `instrument.fretted.guitar.acoustic.open-c.tab` | 1 / Guitar tab (open C tuning) | tab | — | (D2–E6) | (D2–B5) | `guitar.steel string` |
| Acoustic Guitar, open G tuning [tab] | `instrument.fretted.guitar.acoustic.open-g.tab` | 1 / Guitar tab (open G tuning) | tab | — | (D2–E6) | (D2–B5) | `guitar.steel string` |
| Acoustic Guitar, open D tuning [tab] | `instrument.fretted.guitar.acoustic.open-d.tab` | 1 / Guitar tab (open D tuning) | tab | — | (D2–E6) | (D2–B5) | `guitar.steel string` |
| Acoustic Guitar, open Dm cross-note tuning [tab] | `instrument.fretted.guitar.acoustic.open-dm.tab` | 1 / Guitar tab (open Dm cross-note tuning) | tab | — | (D2–E6) | (D2–B5) | `guitar.steel string` |
| Acoustic Guitar, open E tuning [tab] | `instrument.fretted.guitar.acoustic.open-e.tab` | 1 / Guitar tab (open E tuning) | tab | — | (E2–E6) | (E2–B5) | `guitar.steel string` |
| Acoustic Guitar, DADGAD tuning [tab] | `instrument.fretted.guitar.acoustic.dadgad.tab` | 1 / Guitar tab (DADGAD tuning) | tab | — | (D2–E6) | (D2–B5) | `guitar.steel string` |

### 12-string Guitar (9)

| Name (dialog) | Id | Staves / staff type | Clefs | Transposition | Professional | Comfortable | Best sound |
|---|---|---|---|---|---|---|---|
| 12-string Acoustic Guitar [notation] | `instrument.fretted.guitar.12-string.5lines` | 1 / 5 lines | treble | T: octave down (-12); C: octave down (-12) | E2–E6 (40–88) | E2–B5 (40–83) | `guitar.steel string.12 string` |
| 12-string Acoustic Guitar, standard tuning [tab] | `instrument.fretted.guitar.12-string.tab.rhythms` | 1 / Guitar tab  (standard tuning, with rhythms) | tab | — | (E2–E6) | (E2–B5) | `guitar.steel string.12 string` |
| 12-string Acoustic Guitar, standard tuning (no rhythms) [tab] | `instrument.fretted.guitar.12-string.tab` | 1 / Guitar tab  (standard tuning, no rhythms) | tab | — | (E2–E6) | (E2–B5) | `guitar.steel string.12 string` |
| 12-string Acoustic Guitar, dropped D tuning [tab] | `instrument.fretted.guitar.12-string.dropped-d.tab` | 1 / Guitar tab (dropped D tuning) | tab | — | (E2–E6) | (E2–B5) | `guitar.steel string.12 string` |
| 12-string Acoustic Guitar, double D tuning [tab] | `instrument.fretted.guitar.12-string.double-d.tab` | 1 / Guitar tab (double D tuning) | tab | — | (E2–E6) | (E2–B5) | `guitar.steel string.12 string` |
| 12-string Acoustic Guitar, open G tuning [tab] | `instrument.fretted.guitar.12-string.open-g.tab` | 1 / Guitar tab (open G tuning) | tab | — | (E2–E6) | (E2–B5) | `guitar.steel string.12 string` |
| 12-string Acoustic Guitar, open D tuning [tab] | `instrument.fretted.guitar.12-string.open-d.tab` | 1 / Guitar tab (open D tuning) | tab | — | (E2–E6) | (E2–B5) | `guitar.steel string.12 string` |
| 12-string Acoustic Guitar, open E tuning [tab] | `instrument.fretted.guitar.12-string.open-e.tab` | 1 / Guitar tab (open E tuning) | tab | — | (E2–E6) | (E2–B5) | `guitar.steel string.12 string` |
| 12-string Acoustic Guitar, DADGAD tuning [tab] | `instrument.fretted.guitar.12-string.dadgad.tab` | 1 / Guitar tab (DADGAD tuning) | tab | — | (E2–E6) | (E2–B5) | `guitar.steel string.12 string` |

### Semi-Acoustic Guitar (9)

| Name (dialog) | Id | Staves / staff type | Clefs | Transposition | Professional | Comfortable | Best sound |
|---|---|---|---|---|---|---|---|
| Semi-acoustic Guitar [notation] | `instrument.fretted.guitar.semi-acoustic.5lines` | 1 / 5 lines | treble | T: octave down (-12); C: octave down (-12) | E2–E6 (40–88) | E2–B5 (40–83) | `guitar.steel string.semi-acoustic` |
| Semi-acoustic Guitar, standard tuning [tab] | `instrument.fretted.guitar.semi-acoustic.tab.rhythms` | 1 / Guitar tab  (standard tuning, with rhythms) | tab | — | (E2–E6) | (E2–B5) | `guitar.steel string.semi-acoustic` |
| Semi-acoustic Guitar, standard tuning (no rhythms) [tab] | `instrument.fretted.guitar.semi-acoustic.tab` | 1 / Guitar tab  (standard tuning, no rhythms) | tab | — | (E2–E6) | (E2–B5) | `guitar.steel string.semi-acoustic` |
| Semi-acoustic Guitar, dropped D tuning [tab] | `instrument.fretted.guitar.semi-acoustic.dropped-d.tab` | 1 / Guitar tab (dropped D tuning) | tab | — | (D2–E6) | (D2–B5) | `guitar.steel string.semi-acoustic` |
| Semi-acoustic Guitar, double D tuning [tab] | `instrument.fretted.guitar.semi-acoustic.double-d.tab` | 1 / Guitar tab (double D tuning) | tab | — | (D2–E6) | (D2–B5) | `guitar.steel string.semi-acoustic` |
| Semi-acoustic Guitar, open G tuning [tab] | `instrument.fretted.guitar.semi-acoustic.open-g.tab` | 1 / Guitar tab (open G tuning) | tab | — | (D2–E6) | (D2–B5) | `guitar.steel string.semi-acoustic` |
| Semi-acoustic Guitar, open D tuning [tab] | `instrument.fretted.guitar.semi-acoustic.open-d.tab` | 1 / Guitar tab (open D tuning) | tab | — | (D2–E6) | (D2–B5) | `guitar.steel string.semi-acoustic` |
| Semi-acoustic Guitar, open E tuning [tab] | `instrument.fretted.guitar.semi-acoustic.open-e.tab` | 1 / Guitar tab (open E tuning) | tab | — | (E2–E6) | (E2–B5) | `guitar.steel string.semi-acoustic` |
| Semi-acoustic Guitar, DADGAD tuning [tab] | `instrument.fretted.guitar.semi-acoustic.dadgad.tab` | 1 / Guitar tab (DADGAD tuning) | tab | — | (D2–E6) | (D2–B5) | `guitar.steel string.semi-acoustic` |

### Jazz Guitar (10)

| Name (dialog) | Id | Staves / staff type | Clefs | Transposition | Professional | Comfortable | Best sound |
|---|---|---|---|---|---|---|---|
| Jazz Guitar [notation] | `instrument.fretted.guitar.semi-acoustic.jazz.5lines` | 1 / 5 lines | treble | T: octave down (-12); C: octave down (-12) | E2–E6 (40–88) | E2–B5 (40–83) | `guitar.steel string.semi-acoustic.jazz` |
| Jazz Guitar [notation & tab] | `instrument.fretted.guitar.semi-acoustic.jazz.dynamic` | 2 / 5 lines | treble | T: octave down (-12); C: octave down (-12) | E2–E6 (40–88) | E2–B5 (40–83) | `guitar.steel string.semi-acoustic.jazz` |
| Jazz Guitar, standard tuning [tab] | `instrument.fretted.guitar.semi-acoustic.jazz.tab.rhythms` | 1 / Guitar tab  (standard tuning, with rhythms) | tab | — | (E2–E6) | (E2–B5) | `guitar.steel string.semi-acoustic.jazz` |
| Jazz Guitar, standard tuning (no rhythms) [tab] | `instrument.fretted.guitar.semi-acoustic.jazz.tab` | 1 / Guitar tab  (standard tuning, no rhythms) | tab | — | (E2–E6) | (E2–B5) | `guitar.steel string.semi-acoustic.jazz` |
| Jazz Guitar, dropped D tuning [tab] | `instrument.fretted.guitar.semi-acoustic.jazz.dropped-d.tab` | 1 / Guitar tab (dropped D tuning) | tab | — | (D2–E6) | (D2–B5) | `guitar.steel string.semi-acoustic.jazz` |
| Jazz Guitar, double D tuning [tab] | `instrument.fretted.guitar.semi-acoustic.jazz.double-d.tab` | 1 / Guitar tab (double D tuning) | tab | — | (D2–E6) | (D2–B5) | `guitar.steel string.semi-acoustic.jazz` |
| Jazz Guitar, open G tuning [tab] | `instrument.fretted.guitar.semi-acoustic.jazz.open-g.tab` | 1 / Guitar tab (open G tuning) | tab | — | (D2–E6) | (D2–B5) | `guitar.steel string.semi-acoustic.jazz` |
| Jazz Guitar, open D tuning [tab] | `instrument.fretted.guitar.semi-acoustic.jazz.open-d.tab` | 1 / Guitar tab (open D tuning) | tab | — | (D2–E6) | (D2–B5) | `guitar.steel string.semi-acoustic.jazz` |
| Jazz Guitar, open E tuning [tab] | `instrument.fretted.guitar.semi-acoustic.jazz.open-e.tab` | 1 / Guitar tab (open E tuning) | tab | — | (E2–E6) | (E2–B5) | `guitar.steel string.semi-acoustic.jazz` |
| Jazz Guitar, DADGAD tuning [tab] | `instrument.fretted.guitar.semi-acoustic.jazz.dadgad.tab` | 1 / Guitar tab (DADGAD tuning) | tab | — | (D2–E6) | (D2–B5) | `guitar.steel string.semi-acoustic.jazz` |

### Electric Guitar (13)

| Name (dialog) | Id | Staves / staff type | Clefs | Transposition | Professional | Comfortable | Best sound |
|---|---|---|---|---|---|---|---|
| Electric Guitar [notation] | `instrument.fretted.guitar.electric.5lines` | 1 / 5 lines | treble | T: octave down (-12); C: octave down (-12) | E2–E6 (40–88) | E2–B5 (40–83) | `guitar.electric` |
| Electric Guitar [notation & tab] | `instrument.fretted.guitar.electric.dynamic` | 2 / 5 lines | treble | T: octave down (-12); C: octave down (-12) | E2–E6 (40–88) | E2–B5 (40–83) | `guitar.electric` |
| Electric Guitar, standard tuning [tab] | `instrument.fretted.guitar.electric.tab.rhythms` | 1 / Guitar tab  (standard tuning, with rhythms) | tab | — | (E2–E6) | (E2–B5) | `guitar.electric` |
| Electric Guitar, standard tuning (no rhythms) [tab] | `instrument.fretted.guitar.electric.tab` | 1 / Guitar tab  (standard tuning, no rhythms) | tab | — | (E2–E6) | (E2–B5) | `guitar.electric` |
| Electric Guitar, dropped D tuning [tab] | `instrument.fretted.guitar.electric.dropped-d.tab` | 1 / Guitar tab (dropped D tuning) | tab | — | (D2–E6) | (D2–B5) | `guitar.electric` |
| Electric Guitar, double D tuning [tab] | `instrument.fretted.guitar.electric.double-d.tab` | 1 / Guitar tab (double D tuning) | tab | — | (D2–E6) | (D2–B5) | `guitar.electric` |
| Electric Guitar, open G tuning [tab] | `instrument.fretted.guitar.electric.open-g.tab` | 1 / Guitar tab (open G tuning) | tab | — | (D2–E6) | (D2–B5) | `guitar.electric` |
| Electric Guitar, open D tuning [tab] | `instrument.fretted.guitar.electric.open-d.tab` | 1 / Guitar tab (open D tuning) | tab | — | (D2–E6) | (D2–B5) | `guitar.electric` |
| Electric Guitar, open E tuning [tab] | `instrument.fretted.guitar.electric.open-e.tab` | 1 / Guitar tab (open E tuning) | tab | — | (E2–E6) | (E2–B5) | `guitar.electric` |
| Electric Guitar, DADGAD tuning [tab] | `instrument.fretted.guitar.electric.dadgad.tab` | 1 / Guitar tab (DADGAD tuning) | tab | — | (D2–E6) | (D2–B5) | `guitar.electric` |
| 7-string Electric Guitar, low A tuning [tab] | `instrument.fretted.guitar.electric.7-string.low-a.tab` | 1 / Guitar tab (7-string, low A tuning) | tab | T: octave down (-12); C: octave down (-12) | (B1–E6) | (B1–B5) | `guitar.electric` |
| 7-string Electric Guitar, low B tuning [tab] | `instrument.fretted.guitar.electric.7-string.tab` | 1 / Guitar tab (7-string, low B tuning) | tab | T: octave down (-12); C: octave down (-12) | (B1–E6) | (B1–B5) | `guitar.electric` |
| 8-string Electric Guitar, low F# tuning [tab] | `instrument.fretted.guitar.electric.8-string.tab` | 1 / 8-string Electric Guitar, low F# tuning [tab] staff | tab | T: octave down (-12); C: octave down (-12) | (B1–E6) | (B1–B5) | `guitar.electric` |

### Hawaiian Guitar (19)

| Name (dialog) | Id | Staves / staff type | Clefs | Transposition | Professional | Comfortable | Best sound |
|---|---|---|---|---|---|---|---|
| 10-string Hawaiian Steel Guitar [tab] | `instrument.fretted.guitar.steel.hawaiian.10-string.tab` | 1 / Pedal steel guitar tab | tab | — | (B1–C6) | (B1–C6) | `guitar.steel string.semi-acoustic.jazz.pedal steel` |
| 6-string Hawaiian Steel Guitar, standard tuning [tab] | `instrument.fretted.guitar.steel.hawaiian.6-string.tab` | 1 / Guitar tab (Hawaiian 6-string, standard) | tab | — | (B1–C6) | (B1–C6) | `guitar.steel string.semi-acoustic.jazz.pedal steel` |
| 6-string Hawaiian Steel Guitar, alternate tuning [tab] | `instrument.fretted.guitar.steel.hawaiian.6-string.tab.alternative` | 1 / Guitar tab (Hawaiian 6-string, alternate) | tab | — | (B1–C6) | (B1–C6) | `guitar.steel string.semi-acoustic.jazz.pedal steel` |
| 6-string Hawaiian Steel Guitar, slack key Bb Mauna Loa tuning [tab] | `instrument.fretted.guitar.steel.hawaiian.6-string.tab.bflat.mauna.loa` | 1 / Guitar tab (slack key Bb Mauna Loa) | tab | — | (B1–C6) | (B1–C6) | `guitar.steel string.semi-acoustic.jazz.pedal steel` |
| 6-string Hawaiian Steel Guitar, slack key C Mauna Loa tuning [tab] | `instrument.fretted.guitar.steel.hawaiian.6-string.tab.c.mauna.loa` | 1 / Guitar tab (slack key C Mauna Loa) | tab | — | (B1–C6) | (B1–C6) | `guitar.steel string.semi-acoustic.jazz.pedal steel` |
| 6-string Hawaiian Steel Guitar, slack key Wahine CGDGBD tuning [tab] | `instrument.fretted.guitar.steel.hawaiian.6-string.tab.cgdgbd.wahine` | 1 / Guitar tab (slack key Wahine CGDGBD) | tab | — | (B1–C6) | (B1–C6) | `guitar.steel string.semi-acoustic.jazz.pedal steel` |
| 6-string Hawaiian Steel Guitar, slack key Wahine CGDGBE tuning [tab] | `instrument.fretted.guitar.steel.hawaiian.6-string.tab.cgdgbe.wahine` | 1 / Guitar tab (slack key Wahine CGDGBE) | tab | — | (B1–C6) | (B1–C6) | `guitar.steel string.semi-acoustic.jazz.pedal steel` |
| 6-string Hawaiian Steel Guitar, slack key Wahine DGDF#BD tuning [tab] | `instrument.fretted.guitar.steel.hawaiian.6-string.tab.dgdfbd.wahine` | 1 / Guitar tab (slack key Wahine DGDF#BD) | tab | — | (B1–C6) | (B1–C6) | `guitar.steel string.semi-acoustic.jazz.pedal steel` |
| 6-string Hawaiian Steel Guitar, slack key G Mauna Loa tuning [tab] | `instrument.fretted.guitar.steel.hawaiian.6-string.tab.g.mauna.loa` | 1 / Guitar tab (slack key G Mauna Loa) | tab | — | (B1–C6) | (B1–C6) | `guitar.steel string.semi-acoustic.jazz.pedal steel` |
| 6-string Hawaiian Steel Guitar, slack key G Taro Patch tuning [tab] | `instrument.fretted.guitar.steel.hawaiian.6-string.tab.g.taro.patch` | 1 / Guitar tab (slack key G Taro Patch) | tab | — | (B1–C6) | (B1–C6) | `guitar.steel string.semi-acoustic.jazz.pedal steel` |
| 6-string Hawaiian Steel Guitar, slack key Wahine GCDGBE tuning [tab] | `instrument.fretted.guitar.steel.hawaiian.6-string.tab.gcdgbe.wahine` | 1 / Guitar tab (slack key Wahine GCDGBE) | tab | — | (B1–C6) | (B1–C6) | `guitar.steel string.semi-acoustic.jazz.pedal steel` |
| 8-string Hawaiian Steel Guitar [tab] | `instrument.fretted.guitar.steel.hawaiian.8-string.tab` | 1 / Guitar tab (Hawaiian 8-string, standard) | tab | — | (B1–C6) | (B1–C6) | `guitar.steel string.semi-acoustic.jazz.pedal steel` |
| 8-string Hawaiian Steel Guitar, alternate tuning [tab] | `instrument.fretted.guitar.steel.hawaiian.8-string.tab.alternative` | 1 / Guitar tab (Hawaiian 8-string, alternate) | tab | — | (B1–C6) | (B1–C6) | `guitar.steel string.semi-acoustic.jazz.pedal steel` |
| Hawaiian Steel Guitar [notation] | `instrument.fretted.guitar.steel.hawaiian.5lines` | 1 / 5 lines | treble | T: two octaves down (-24); C: two octaves down (-24) | B1–C6 (35–84) | B1–C6 (35–84) | `guitar.steel string.semi-acoustic.jazz.pedal steel` |
| Hawaiian Steel Guitar [tab] | `instrument.fretted.guitar.steel.hawaiian.tab` | 1 / Pedal steel guitar tab | tab | — | (B1–C6) | (B1–C6) | `guitar.steel string.semi-acoustic.jazz.pedal steel` |
| Ukulele [notation] | `instrument.fretted.ukulele.5lines` | 1 / 5 lines | treble | — | C4–A5 (60–81) | C4–A5 (60–81) | `guitar.nylon string.ukulele` |
| Ukulele [notation & tab] | `instrument.fretted.ukulele.dynamic` | 2 / 5 lines | treble | — | C4–A5 (60–81) | C4–A5 (60–81) | `guitar.nylon string.ukulele` |
| Ukulele (no rhythms) [tab] | `instrument.fretted.ukulele.tab` | 1 / Ukulele tab (No Rhythms) | tab | — | (C4–A5) | (C4–A5) | `guitar.nylon string.ukulele` |
| Ukulele [tab] | `instrument.fretted.ukulele.tab.rhythms` | 1 / Ukulele tab | tab | — | (C4–A5) | (C4–A5) | `guitar.nylon string.ukulele` |

### Resonator Guitar (12)

| Name (dialog) | Id | Staves / staff type | Clefs | Transposition | Professional | Comfortable | Best sound |
|---|---|---|---|---|---|---|---|
| Resonator Guitar [notation] | `instrument.fretted.dobro.5lines` | 1 / 5 lines | treble | — | E2–E6 (40–88) | E2–B5 (40–83) | `guitar.steel string.resonator` |
| Resonator Guitar, standard tuning [tab] | `instrument.fretted.dobro.c6.tab` | 1 / Dobro tab (8-string, C6th tuning) | tab | — | (E2–E6) | (E2–B5) | `guitar.steel string.resonator` |
| Resonator Guitar, A6 tuning [tab] | `instrument.fretted.dobro.a6.tab` | 1 / Dobro tab (8-string, A6 tuning) | tab | — | (E2–E6) | (E2–B5) | `guitar.steel string.resonator` |
| Resonator Guitar, B11 tuning [tab] | `instrument.fretted.dobro.b11.tab` | 1 / Dobro tab (6-string, B11 tuning) | tab | — | (E2–E6) | (E2–B5) | `guitar.steel string.resonator` |
| Resonator Guitar, C#m tuning [tab] | `instrument.fretted.dobro.c#m.tab` | 1 / Dobro tab (6-string, C#m tuning) | tab | — | (E2–E6) | (E2–B5) | `guitar.steel string.resonator` |
| Resonator Guitar, open A tuning [tab] | `instrument.fretted.dobro.open.A.tab` | 1 / Dobro tab (6-string, open A tuning) | tab | — | (E2–E6) | (E2–B5) | `guitar.steel string.resonator` |
| Resonator Guitar, open G tuning [tab] | `instrument.fretted.dobro.open.G.tab` | 1 / Dobro tab (6-string, open G tuning) | tab | — | (E2–E6) | (E2–B5) | `guitar.steel string.resonator` |
| Resonator Guitar, C#m7 tuning [tab] | `instrument.fretted.dobro.cm7.tab` | 1 / Dobro tab (8-string, C#m7 tuning) | tab | — | (E2–E6) | (E2–B5) | `guitar.steel string.resonator` |
| Resonator Guitar, C6+A7 tuning [tab] | `instrument.fretted.dobro.c6-a7.tab` | 1 / Dobro tab (8-string, C6th+A7 tuning) | tab | — | (E2–E6) | (E2–B5) | `guitar.steel string.resonator` |
| Resonator Guitar, C6 + high G tuning [tab] | `instrument.fretted.dobro.c6-highg.tab` | 1 / Dobro tab (8-string, C6th+high G tuning) | tab | — | (E2–E6) | (E2–B5) | `guitar.steel string.resonator` |
| Resonator Guitar, E13 Western tuning [tab] | `instrument.fretted.dobro.e13-western.tab` | 1 / Dobro tab (8-string, E13 Western tuning) | tab | — | (E2–E6) | (E2–B5) | `guitar.steel string.resonator` |
| Resonator Guitar, E13 Hawaiian tuning [tab] | `instrument.fretted.dobro.e13-hawaiian.tab` | 1 / Dobro tab (8-string, E13 Hawaiian tuning) | tab | — | (E2–E6) | (E2–B5) | `guitar.steel string.resonator` |

### European Guitars (6)

| Name (dialog) | Id | Staves / staff type | Clefs | Transposition | Professional | Comfortable | Best sound |
|---|---|---|---|---|---|---|---|
| Cavaquinho [notation] | `instrument.fretted.cavaquinho.5lines` | 1 / 5 lines | treble | — | D4–Ab6 (62–92) | D4–Ab6 (62–92) | `guitar.gut string.cavaquinho` |
| Cavaquinho [tab] | `instrument.fretted.cavaquinho.tab` | 1 / Cavaquinho tab (no rhythms) | tab | — | (D4–Ab6) | (D4–Ab6) | `guitar.gut string.cavaquinho` |
| Mandolin [notation] | `instrument.fretted.mandolin.5lines` | 1 / 5 lines | treble | — | G3–C#6 (55–85) | G3–C#6 (55–85) | `guitar.steel string.mandolin` |
| Mandolin [tab] | `instrument.fretted.mandolin.tab` | 1 / Mandolin tab | tab.small | — | (G3–C#6) | (G3–C#6) | `guitar.steel string.mandolin` |
| Requinto [notation] | `instrument.fretted.requinto.5lines` | 1 / 5 lines | treble | — | B0–G4 (23–67) | E1–D4 (28–62) | `guitar.gut string.requinto` |
| Requinto [tab] | `instrument.fretted.requinto.tab` | 1 / Requinto tab | tab | — | (B0–G4) | (E1–D4) | `guitar.gut string.requinto` |

### South American Guitars (39)

| Name (dialog) | Id | Staves / staff type | Clefs | Transposition | Professional | Comfortable | Best sound |
|---|---|---|---|---|---|---|---|
| Bajo [notation] | `instrument.fretted.bajo.5lines` | 1 / 5 lines | treble | — | E2–B5 (40–83) | E2–B5 (40–83) | `guitar.gut string.bajo` |
| Bajo, 6-string [tab] | `instrument.fretted.bajo.tab` | 1 / Bajo tab (6-string, no rhythms) | tab | — | (E2–B5) | (E2–B5) | `guitar.gut string.bajo` |
| Bajo, 5-string [tab] | `instrument.fretted.bajo.tab.5lines` | 1 / Bajo tab (5-string, no rhythms) | tab | — | (E2–B5) | (E2–B5) | `guitar.gut string.bajo` |
| Bajo, 4-string [tab] | `instrument.fretted.bajo.tab.4lines` | 1 / Bajo, 4-string [tab] staff | tab | — | (E2–B5) | (E2–B5) | `guitar.gut string.bajo` |
| Bandola [notation] | `instrument.fretted.bandola.5lines` | 1 / 5 lines | treble | — | F#3–C#7 (54–97) | F#3–C#7 (54–97) | `guitar.gut string.bandola` |
| Bandola [tab] | `instrument.fretted.bandola.tab` | 1 / Bandola tab (no rhythms) | tab | — | (F#3–C#7) | (F#3–C#7) | `guitar.gut string.bandola` |
| Bandolón [notation] | `instrument.fretted.bandolon.5lines` | 1 / 5 lines | treble | — | F2–C#7 (41–97) | F2–C#7 (41–97) | `guitar.gut string.bandola` |
| Bandolón [tab] | `instrument.fretted.bandolon.tab` | 1 / Bandolón tab (no rhythms) | tab | — | (F2–C#7) | (F2–C#7) | `guitar.gut string.bandola` |
| Bandurria [notation] | `instrument.fretted.bandurria.5lines` | 1 / 5 lines | treble | — | Ab3–Eb7 (56–99) | Ab3–Eb7 (56–99) | `guitar.gut string.bandurria` |
| Bandurria [tab] | `instrument.fretted.bandurria.tab` | 1 / Bandurria tab (no rhythms) | tab | — | (Ab3–Eb7) | (Ab3–Eb7) | `guitar.gut string.bandurria` |
| Bordonúa [notation] | `instrument.fretted.bordonua.5lines` | 1 / 5 lines | treble | — | E3–F#6 (52–90) | E3–F#6 (52–90) | `guitar.gut string.bordonua` |
| Bordonúa [tab] | `instrument.fretted.bordonua.tab` | 1 / Bordonúa tab (no rhythms) | tab | — | (E3–F#6) | (E3–F#6) | `guitar.gut string.bordonua` |
| Charango [notation] | `instrument.fretted.charango.5lines` | 1 / 5 lines | treble | — | G3–Bb6 (55–94) | G3–Bb6 (55–94) | `guitar.gut string.charango` |
| Charango [tab] | `instrument.fretted.charango.tab` | 1 / Charango tab (no rhythms) | tab | — | (G3–Bb6) | (G3–Bb6) | `guitar.gut string.charango` |
| Cuatro [notation] | `instrument.fretted.cuatro.5lines` | 1 / 5 lines | treble | — | B3–C#7 (59–97) | B3–C#7 (59–97) | `guitar.nylon string.cuatro` |
| Cuatro, Venezuela [tab] | `instrument.fretted.cuatro.venezuela.tab` | 1 / Cuatro tab (Venezuela, no rhythms) | tab | — | (B3–C#7) | (B3–C#7) | `guitar.nylon string.cuatro` |
| Cuatro, Puerto Rico [tab] | `instrument.fretted.cuatro.puerto-rico.tab` | 1 / Cuatro tab (Puerto Rico, no rhythms) | tab | — | (B3–C#7) | (B3–C#7) | `guitar.nylon string.cuatro` |
| Guitarra [notation] | `instrument.fretted.guitarra.5lines` | 1 / 5 lines | treble | — | D3–F6 (50–89) | D3–F6 (50–89) | `guitar.bass.acoustic.guitarron` |
| Guitarra, Coimbra [tab] | `instrument.fretted.guitarra.coimbra.tab` | 1 / Guitarra tab (Coimbra, no rhythms) | tab | — | (D3–F6) | (D3–F6) | `guitar.bass.acoustic.guitarron` |
| Guitarra, Lisboa [tab] | `instrument.fretted.guitarra.lisboa.tab` | 1 / Guitarra tab (Lisboa, no rhythms) | tab | — | (D3–F6) | (D3–F6) | `guitar.bass.acoustic.guitarron` |
| Guitarra, Portuguesa [tab] | `instrument.fretted.guitarra.portuguesa.tab` | 1 / Guitarra tab (Portuguesa, no rhythms) | tab | — | (D3–F6) | (D3–F6) | `guitar.bass.acoustic.guitarron` |
| Guitarrón [notation] | `instrument.fretted.guitarron.5lines` | 1 / 5 lines | treble | — | D3–F6 (50–89) | D3–F6 (50–89) | `guitar.bass.acoustic.guitarron` |
| Guitarrón [tab] | `instrument.fretted.guitarron.tab` | 1 / Guitarrón tab (no rhythms) | tab | — | (D3–F6) | (D3–F6) | `guitar.bass.acoustic.guitarron` |
| Laúd [notation] | `instrument.fretted.laud.5lines` | 1 / 5 lines | treble | — | Ab2–Eb6 (44–87) | Ab2–Eb6 (44–87) | `guitar.steel string.laud` |
| Laúd [tab] | `instrument.fretted.laud.tab` | 1 / Laúd tab (no rhythms) | tab | — | (Ab2–Eb6) | (Ab2–Eb6) | `guitar.steel string.laud` |
| Tiple [notation] | `instrument.fretted.tiple.5lines` | 1 / 5 lines | treble | — | G2–Bb5 (43–82) | G2–Bb5 (43–82) | `guitar.steel string.tiple` |
| Tiple, Argentina [tab] | `instrument.fretted.tiple.argentina.tab` | 1 / Tiple tab (Argentina, no rhythms) | tab | — | (G2–Bb5) | (G2–Bb5) | `guitar.steel string.tiple` |
| Tiple, Colombia ADF#B tuning [tab] | `instrument.fretted.tiple.colombia.tab.adfb` | 1 / Tiple tab (Colombia, ADF#B, no rhythms) | tab | — | (G2–Bb5) | (G2–Bb5) | `guitar.steel string.tiple` |
| Tiple, Colombia DGBE tuning [tab] | `instrument.fretted.tiple.colombia.tab.dgbe` | 1 / Tiple tab (Colombia, DGBE, no rhythms) | tab | — | (G2–Bb5) | (G2–Bb5) | `guitar.steel string.tiple` |
| Tiple, Cuba [tab] | `instrument.fretted.tiple.cuba.tab` | 1 / Tiple tab (Cuba/Puerto Rico, no rhythms) | tab | — | (G2–Bb5) | (G2–Bb5) | `guitar.steel string.tiple` |
| Tiple, Peru [tab] | `instrument.fretted.tiple.peru.tab` | 1 / Tiple tab (Peru, no rhythms) | tab | — | (G2–Bb5) | (G2–Bb5) | `guitar.steel string.tiple` |
| Tiple, Santo Domingo [tab] | `instrument.fretted.tiple.santo.domingo.tab` | 1 / Tiple tab (Santo Domingo, no rhythms) | tab | — | (G2–Bb5) | (G2–Bb5) | `guitar.steel string.tiple` |
| Tiple, Uruguay [tab] | `instrument.fretted.tiple.uruguay.tab` | 1 / Tiple tab (Uruguay, no rhythms) | tab | — | (G2–Bb5) | (G2–Bb5) | `guitar.steel string.tiple` |
| Tres [notation] | `instrument.fretted.tres.5lines` | 1 / 5 lines | treble | — | E3–C6 (52–84) | E3–F5 (52–77) | `guitar.steel string.tres` |
| Tres, ADF# tuning [tab] | `instrument.fretted.tres.tab.adf` | 1 / Tres tab (ADF# tuning) | tab | — | (E3–C6) | (E3–F5) | `guitar.steel string.tres` |
| Tres, GBE tuning [tab] | `instrument.fretted.tres.tab.gbe` | 1 / Tres tab (GBE tuning) | tab | — | (E3–C6) | (E3–F5) | `guitar.steel string.tres` |
| Tres, GCE tuning [tab] | `instrument.fretted.tres.tab` | 1 / Tres tab (GCE tuning) | tab | — | (E3–C6) | (E3–F5) | `guitar.steel string.tres` |
| Vihuela [notation] | `instrument.fretted.vihuela.5lines` | 1 / 5 lines | treble | — | A3–C7 (57–96) | A3–E6 (57–88) | `guitar.gut string.vihuela` |
| Vihuela [tab] | `instrument.fretted.vihuela.tab` | 1 / Vihuela [tab] staff | tab | — | (C#1–F#3) | (F#1–C#3) | `guitar.gut string.vihuela` |

### Banjo (17)

| Name (dialog) | Id | Staves / staff type | Clefs | Transposition | Professional | Comfortable | Best sound |
|---|---|---|---|---|---|---|---|
| Banjo [notation] | `instrument.fretted.banjo.5lines` | 1 / 5 lines | treble | T: octave down (-12); C: octave down (-12) | C3–C6 (48–84) | D3–C6 (50–84) | `guitar.steel string.banjo` |
| Banjo (aEADE tuning) [tab] | `instrument.fretted.banjo.aEADE.sf.tab` | 1 / Banjo tab (5-string, aEADE tuning) | tab | — | (C3–A5) | (C3–A5) | `guitar.steel string.banjo` |
| Banjo (aDADE tuning) [tab] | `instrument.fretted.banjo.aDADE.sf.tab` | 1 / Banjo tab (5-string, aDADE tuning) | tab | — | (C3–A5) | (C3–A5) | `guitar.steel string.banjo` |
| Banjo (gDF#AD tuning) [tab] | `instrument.fretted.banjo.gDFAD.sf.tab` | 1 / Banjo tab (5-string, gDF#AD tuning) | tab | — | (C3–A5) | (C3–A5) | `guitar.steel string.banjo` |
| Banjo (gCGCD tuning) [tab] | `instrument.fretted.banjo.gCGCD.sf.tab` | 1 / Banjo tab (5-string, gCGCD tuning) | tab | — | (C3–A5) | (C3–A5) | `guitar.steel string.banjo` |
| Banjo (gCGBD tuning) [tab] | `instrument.fretted.banjo.gCGBD.sf.tab` | 1 / Banjo tab (5-string, gCGBD tuning) | tab | — | (C3–A5) | (C3–A5) | `guitar.steel string.banjo` |
| Banjo (gDGBD tuning) [tab] | `instrument.fretted.banjo.gDGBD.sf.tab` | 1 / Banjo tab (5-string, gDGBD tuning) | tab | — | (C3–A5) | (C3–A5) | `guitar.steel string.banjo` |
| Banjo (gDGCD tuning) [tab] | `instrument.fretted.banjo.gDGCD.sf.tab` | 1 / Banjo tab (5-string, gDGCD tuning) | tab | — | (C3–A5) | (C3–A5) | `guitar.steel string.banjo` |
| Banjo (aEADE tuning) (Legacy) [tab] | `instrument.fretted.banjo.aEADE.tab` | 1 / Banjo tab (5-string, aEADE tuning) (Legacy) | tab | — | (C3–A5) | (C3–A5) | `guitar.steel string.banjo` |
| Banjo (aDADE tuning) (Legacy) [tab] | `instrument.fretted.banjo.aDADE.tab` | 1 / Banjo tab (5-string, aDADE tuning) (Legacy) | tab | — | (C3–A5) | (C3–A5) | `guitar.steel string.banjo` |
| Banjo (gDF#AD tuning) (Legacy) [tab] | `instrument.fretted.banjo.gDFAD.tab` | 1 / Banjo tab (5-string, gDF#AD tuning) (Legacy) | tab | — | (C3–A5) | (C3–A5) | `guitar.steel string.banjo` |
| Banjo (gCGCD tuning) (Legacy) [tab] | `instrument.fretted.banjo.gCGCD.tab` | 1 / Banjo tab (5-string, gCGCD tuning) (Legacy) | tab | — | (C3–A5) | (C3–A5) | `guitar.steel string.banjo` |
| Banjo (gCGBD tuning) (Legacy) [tab] | `instrument.fretted.banjo.gCGBD.tab` | 1 / Banjo tab (5-string, gCGBD tuning) (Legacy) | tab | — | (C3–A5) | (C3–A5) | `guitar.steel string.banjo` |
| Banjo (gDGBD tuning) (Legacy) [tab] | `instrument.fretted.banjo.gDGBD.tab` | 1 / Banjo tab (5-string, gDGBD tuning) (Legacy) | tab | — | (C3–A5) | (C3–A5) | `guitar.steel string.banjo` |
| Banjo (gDGCD tuning) (Legacy) [tab] | `instrument.fretted.banjo.gDGCD.tab` | 1 / Banjo tab (5-string, gDGCD tuning) (Legacy) | tab | — | (C3–A5) | (C3–A5) | `guitar.steel string.banjo` |
| Tenor Banjo [notation] | `instrument.fretted.banjo.tenor.5lines` | 1 / 5 lines | treble | T: octave down (-12); C: octave down (-12) | C3–B5 (48–83) | C3–B5 (48–83) | `guitar.steel string.banjo` |
| Tenor Banjo [tab] | `instrument.fretted.banjo.tenor.tab` | 1 / Tenor banjo tab | tab.small | — | (C3–B5) | (C3–B5) | `guitar.steel string.banjo` |

### Lute (15)

| Name (dialog) | Id | Staves / staff type | Clefs | Transposition | Professional | Comfortable | Best sound |
|---|---|---|---|---|---|---|---|
| Treble Lute [notation] | `instrument.fretted.lute.treble-d.french.english.5lines` | 1 / 5 lines | treble | — | C3–G6 (48–91) | G3–Eb6 (55–87) | `guitar.lute` |
| Treble Lute, D tuning, French/English [tab] | `instrument.fretted.lute.treble-d.french.english.tab` | 1 / Lute tab (treble D tuning, French/English style) | null | — | (Ab2–C#6) | (Ab2–C#6) | `guitar.lute` |
| Treble Lute, D tuning, Italian [tab] | `instrument.fretted.lute.treble-d.italian.tab` | 1 / Lute tab (treble D tuning, Italian style) | null | — | (Ab2–C#6) | (Ab2–C#6) | `guitar.lute` |
| Treble Lute, D tuning, Spanish [tab] | `instrument.fretted.lute.treble-d.spanish.tab` | 1 / Lute tab (treble D tuning, Spanish style) | null | — | (Ab2–C#6) | (Ab2–C#6) | `guitar.lute` |
| Tenor Lute [notation] | `instrument.fretted.lute.5lines` | 1 / 5 lines | treble | T: octave down (-12); C: octave down (-12) | C2–G5 (36–79) | G2–Eb5 (43–75) | `guitar.lute` |
| Tenor Lute, A tuning, French/English [tab] | `instrument.fretted.lute.tenor-a.french.english.tab` | 1 / Lute tab (tenor A tuning, French/English style) | null | — | (Ab2–C#6) | (Ab2–C#6) | `guitar.lute` |
| Tenor Lute, A tuning, Italian [tab] | `instrument.fretted.lute.tenor-a.italian.tab` | 1 / Lute tab (tenor A tuning, Italian style) | null | — | (Ab2–C#6) | (Ab2–C#6) | `guitar.lute` |
| Tenor Lute, A tuning, Spanish [tab] | `instrument.fretted.lute.tenor-a.spanish.tab` | 1 / Lute tab (tenor A tuning, Spanish style) | null | — | (Ab2–C#6) | (Ab2–C#6) | `guitar.lute` |
| Tenor Lute, G tuning, French/English [tab] | `instrument.fretted.lute.tab` | 1 / Lute tab (tenor G tuning, French/English style) | null | — | (Ab2–C#6) | (Ab2–C#6) | `guitar.lute` |
| Tenor Lute, G tuning, Italian [tab] | `instrument.fretted.lute.italian.tab` | 1 / Lute tab (tenor G tuning, Italian style) | null | — | (Ab2–C#6) | (Ab2–C#6) | `guitar.lute` |
| Tenor Lute, G tuning, Spanish [tab] | `instrument.fretted.lute.spanish.tab` | 1 / Lute tab (tenor G tuning, Spanish style) | null | — | (Ab2–C#6) | (Ab2–C#6) | `guitar.lute` |
| Bass Lute [notation] | `instrument.fretted.lute.bass-d.french.english.5lines` | 1 / 5 lines | treble | T: octave down (-12); C: octave down (-12) | Ab2–C#6 (44–85) | Ab2–C#6 (44–85) | `guitar.lute` |
| Bass Lute, D tuning, French/English [tab] | `instrument.fretted.lute.bass-d.french.english.tab` | 1 / Lute tab (bass D tuning, French/English style) | null | — | (Ab2–C#6) | (Ab2–C#6) | `guitar.lute` |
| Bass Lute, D tuning, Italian [tab] | `instrument.fretted.lute.bass-d.italian.tab` | 1 / Lute tab (bass D tuning, Italian style) | null | — | (Ab2–C#6) | (Ab2–C#6) | `guitar.lute` |
| Bass Lute, D tuning, Spanish [tab] | `instrument.fretted.lute.bass-d.spanish.tab` | 1 / Lute tab (bass D tuning, Spanish style) | null | — | (Ab2–C#6) | (Ab2–C#6) | `guitar.lute` |

### Balalaika (10)

| Name (dialog) | Id | Staves / staff type | Clefs | Transposition | Professional | Comfortable | Best sound |
|---|---|---|---|---|---|---|---|
| Prima Balalaika [notation] | `instrument.fretted.balalaika.prima.5lines` | 1 / 5 lines | treble | — | E4–A6 (64–93) | E4–A6 (64–93) | `guitar.balalaika.prima` |
| Prima Balalaika [tab] | `instrument.fretted.balalaika.prima.tab` | 1 / Balalaika tab (Prima) | tab | — | (E4–A6) | (E4–A6) | `guitar.balalaika.prima` |
| Second Balalaika [notation] | `instrument.fretted.balalaika.second.5lines` | 1 / 5 lines | treble | — | A3–D6 (57–86) | A3–D6 (57–86) | `guitar.balalaika.secunda` |
| Second Balalaika [tab] | `instrument.fretted.balalaika.second.tab` | 1 / Balalaika tab (Second) | tab | — | (A3–D6) | (A3–D6) | `guitar.balalaika.secunda` |
| Alto Balalaika [notation] | `instrument.fretted.balalaika.alto.5lines` | 1 / 5 lines | treble | — | E3–A5 (52–81) | E3–A5 (52–81) | `guitar.balalaika.alto` |
| Alto Balalaika [tab] | `instrument.fretted.balalaika.alto.tab` | 1 / Balalaika tab (Alto) | tab | — | (E3–A5) | (E3–A5) | `guitar.balalaika.alto` |
| Bass Balalaika [notation] | `instrument.fretted.balalaika.bass.5lines` | 1 / 5 lines | bass | — | E2–D5 (40–74) | E2–D5 (40–74) | `guitar.balalaika.bass` |
| Bass Balalaika [tab] | `instrument.fretted.balalaika.bass.tab` | 1 / Balalaika tab (Bass) | tab | — | (E2–D5) | (E2–D5) | `guitar.balalaika.bass` |
| Contrabass Balalaika [notation] | `instrument.fretted.balalaika.contrabass.5lines` | 1 / 5 lines | bass | — | E1–D4 (28–62) | E1–D4 (28–62) | `guitar.balalaika.contrabass` |
| Contrabass Balalaika [tab] | `instrument.fretted.balalaika.contrabass.tab` | 1 / Balalaika tab (Contrabass) | tab | — | (E1–D4) | (E1–D4) | `guitar.balalaika.contrabass` |

### Other Fretted Instruments (19)

| Name (dialog) | Id | Staves / staff type | Clefs | Transposition | Professional | Comfortable | Best sound |
|---|---|---|---|---|---|---|---|
| Pedal Steel Guitar [notation] | `instrument.fretted.guitar.steel.pedal.5lines` | 1 / 5 lines | treble | T: two octaves down (-24); C: two octaves down (-24) | B1–C6 (35–84) | B1–C6 (35–84) | `guitar.steel string.semi-acoustic.jazz.pedal steel` |
| Pedal Steel Guitar [tab] | `instrument.fretted.guitar.steel.pedal.tab` | 1 / Pedal steel guitar tab | tab | — | (B1–C6) | (B1–C6) | `guitar.steel string.semi-acoustic.jazz.pedal steel` |
| Dulcimer [notation] | `instrument.fretted.dulcimer.5lines` | 1 / 5 lines | treble | — | A2–A6 (45–93) | A2–A6 (45–93) | `pitched percussion.stringed.hammer dulcimer` |
| Dulcimer (DAA tuning) [tab]  | `instrument.fretted.dulcimer.daa.tab` | 1 / Dulcimer tab (DAA tuning) | tab | — | (A2–A6) | (A2–A6) | `pitched percussion.stringed.hammer dulcimer` |
| Dulcimer (DAD tuning) [tab]  | `instrument.fretted.dulcimer.dad.tab` | 1 / Dulcimer tab (DAD tuning) | tab | — | (A2–A6) | (A2–A6) | `pitched percussion.stringed.hammer dulcimer` |
| Gamba [notation] | `instrument.fretted.gamba.5lines` | 1 / 5 lines | treble | — | G-1–D4 (7–62) | C0–A3 (12–57) | `strings.viols.viola da gamba` |
| Gamba [tab] | `instrument.fretted.gamba.tab` | 1 / Gamba tab | tab | — | (G-1–D4) | (C0–A3) | `strings.viols.viola da gamba` |
| Sitar [notation] | `instrument.fretted.sitar.5lines` | 1 / 5 lines | treble | — | C2–C6 (36–84) | C2–C6 (36–84) | `guitar.sitar` |
| Sitar (Ravi Shankar) [tab] | `instrument.fretted.sitar.ravi-shankkar.tab` | 1 / Sitar tab (7-string, Ravi Shankar) | treble | — | (C2–C6) | (C2–C6) | `guitar.sitar` |
| Sitar (Vilayat Khan) [tab] | `instrument.fretted.sitar.vilayat-khan.tab` | 1 / Sitar tab (6-string, Vilayat Khan) | treble | — | (C2–C6) | (C2–C6) | `guitar.sitar` |
| Tambura (Female) [notation] | `instrument.fretted.tambura.female` | 1 / 5 lines | treble | — | E3–C6 (52–84) | E3–F5 (52–77) | `guitar.tambura.female` |
| Tambura (Male) [notation] | `instrument.fretted.tambura.male` | 1 / 5 lines | treble | — | E3–C6 (52–84) | E3–F5 (52–77) | `guitar.tambura.male` |
| Oud [notation] | `instrument.fretted.oud.5lines` | 1 / 5 lines | treble | T: octave down (-12); C: octave down (-12) | D2–D5 (38–74) | D2–D5 (38–74) | `guitar.oud` |
| Oud [tab] | `instrument.fretted.oud.tab` | 1 / Oud tab (no rhythms) | tab | T: octave down (-12); C: octave down (-12) | (D2–D5) | (D2–D5) | `guitar.oud` |
| Qanoon | `instrument.fretted.qanoon.5lines` | 1 / 5 lines | treble | — | C-1–G9 (0–127) | C-1–G9 (0–127) | `pitched percussion.stringed.zither.qanoon` |
| Kora | `instrument.fretted.guitar.kora` | 1 / 5 lines | treble | T: octave down (-12); C: octave down (-12) | E2–E6 (40–88) | E2–B5 (40–83) | `guitar.nylon string.kora` |
| Santoor | `instrument.fretted.santoor.5lines` | 1 / 5 lines | treble | T: octave down (-12); C: octave down (-12) | C2–G5 (36–79) | G2–Eb5 (43–75) | `guitar.lute.santoor` |
| Koto | `instrument.fretted.koto` | 1 / 5 lines | treble | — | E2–E6 (40–88) | E2–B5 (40–83) | `guitar.koto` |
| Shamisen | `instrument.fretted.shamisen` | 1 / 5 lines | treble | T: octave down (-12); C: octave down (-12) | E2–E6 (40–88) | E2–B5 (40–83) | `guitar.shamisen` |

### Bass Guitar (36)

| Name (dialog) | Id | Staves / staff type | Clefs | Transposition | Professional | Comfortable | Best sound |
|---|---|---|---|---|---|---|---|
| 4-string Bass Guitar [notation] | `instrument.fretted.guitar.bass.4-string.5lines` | 1 / 5 lines | bass | T: octave down (-12); C: octave down (-12) | E1–G4 (28–67) | E1–C4 (28–60) | `guitar.bass.electric` |
| 4-string Bass Guitar [tab] | `instrument.fretted.guitar.bass.4-string.tab` | 1 / Bass guitar tab (4-string, no rhythms) | tab.small | — | (E1–G4) | (E1–C4) | `guitar.bass.electric` |
| 5-string Bass Guitar [notation] | `instrument.fretted.guitar.bass.5-string.5lines` | 1 / 5 lines | bass | T: octave down (-12); C: octave down (-12) | B0–G4 (23–67) | B0–C4 (23–60) | `guitar.bass.electric` |
| 5-string Bass Guitar [tab] | `instrument.fretted.guitar.bass.5-string.tab` | 1 / Bass guitar tab (5-string) | tab | — | (B0–G4) | (B0–C4) | `guitar.bass.electric` |
| 6-string Bass Guitar [notation] | `instrument.fretted.guitar.bass.6-string.5lines` | 1 / 5 lines | bass | T: octave down (-12); C: octave down (-12) | B0–B4 (23–71) | B0–F#4 (23–66) | `guitar.bass.electric` |
| 6-string Bass Guitar [tab] | `instrument.fretted.guitar.bass.6-string.tab` | 1 / Bass guitar tab (6-string) | tab | — | (B0–B4) | (B0–F#4) | `guitar.bass.electric` |
| Fretless Bass Guitar [notation] | `instrument.fretted.guitar.bass.fretless.5lines` | 1 / 5 lines | bass | T: octave down (-12); C: octave down (-12) | E1–G4 (28–67) | E1–C4 (28–60) | `guitar.bass.electric.fretless` |
| Fretless Bass Guitar [tab] | `instrument.fretted.guitar.bass.fretless.tab` | 1 / Bass guitar tab (4-string, no rhythms) | tab.small | — | (E1–G4) | (E1–C4) | `guitar.bass.electric.fretless` |
| 5-string Fretless Bass Guitar [notation] | `instrument.fretted.guitar.bass.fretless.5-string.5lines` | 1 / 5 lines | bass | T: octave down (-12); C: octave down (-12) | B0–G4 (23–67) | B0–C4 (23–60) | `guitar.bass.electric.fretless` |
| 5-string Fretless Bass Guitar [tab] | `instrument.fretted.guitar.bass.fretless.5-string.tab` | 1 / Bass guitar tab (5-string) | tab | — | (B0–G4) | (B0–C4) | `guitar.bass.electric.fretless` |
| 6-string Fretless Bass Guitar [notation] | `instrument.fretted.guitar.bass.fretless.6-string.5lines` | 1 / 5 lines | bass | T: octave down (-12); C: octave down (-12) | B0–B4 (23–71) | B0–F#4 (23–66) | `guitar.bass.electric.fretless` |
| 6-string Fretless Bass Guitar [tab] | `instrument.fretted.guitar.bass.fretless.6-string.tab` | 1 / Bass guitar tab (6-string) | tab | — | (B0–B4) | (B0–F#4) | `guitar.bass.electric.fretless` |
| Acoustic Bass [notation] | `instrument.fretted.guitar.bass.acoustic.5lines` | 1 / 5 lines | bass | T: octave down (-12); C: octave down (-12) | E1–G4 (28–67) | E1–C4 (28–60) | `guitar.bass.acoustic` |
| Acoustic Bass [tab] | `instrument.fretted.guitar.bass.acoustic.tab` | 1 / Bass guitar tab (4-string, no rhythms) | tab.small | — | (E1–G4) | (E1–C4) | `guitar.bass.acoustic` |
| Bass [Double] | `instrument.strings.contrabass.bass` | 1 / 5 lines | bass | T: octave down (-12); C: octave down (-12) | C1–G5 (24–79) | E1–E3 (28–52) | `strings.contrabass.ensemble` |
| Upright Bass | `instrument.strings.contrabass.upright` | 1 / 5 lines | bass | T: octave down (-12); C: octave down (-12) | C1–G5 (24–79) | E1–E3 (28–52) | `guitar.bass.acoustic.upright` |
| Semi-Acoustic Bass [notation] | `instrument.fretted.guitar.bass.semi-acoustic.5lines` | 1 / 5 lines | bass | T: octave down (-12); C: octave down (-12) | E1–G4 (28–67) | E1–C4 (28–60) | `guitar.bass.semi-acoustic` |
| Semi-Acoustic Bass [tab] | `instrument.fretted.guitar.bass.semi-acoustic.tab` | 1 / Bass guitar tab (4-string, no rhythms) | tab.small | — | (E1–G4) | (E1–C4) | `guitar.bass.semi-acoustic` |
| Bass Guitar [notation] | `instrument.fretted.guitar.bass.5lines` | 1 / 5 lines | bass | T: octave down (-12); C: octave down (-12) | E1–G4 (28–67) | E1–C4 (28–60) | `guitar.bass.electric` |
| Bass Guitar [notation & tab] | `instrument.fretted.guitar.bass.dynamic` | 2 / 5 lines | bass | T: octave down (-12); C: octave down (-12) | E1–G4 (28–67) | E1–C4 (28–60) | `guitar.bass.electric` |
| Bass Guitar [tab] | `instrument.fretted.guitar.bass.tab.rhythms` | 1 / Bass guitar tab (4-string, with rhythms) | tab.small | — | (E1–G4) | (E1–C4) | `guitar.bass.electric` |
| Bass Guitar (no rhythms) [tab] | `instrument.fretted.guitar.bass.tab` | 1 / Bass guitar tab (4-string, no rhythms) | tab.small | — | (E1–G4) | (E1–C4) | `guitar.bass.electric` |
| Electric Bass [notation] | `instrument.fretted.guitar.bass.electric.5lines` | 1 / 5 lines | bass | T: octave down (-12); C: octave down (-12) | E1–G4 (28–67) | E1–C4 (28–60) | `guitar.bass.electric` |
| Electric Bass [notation & tab] | `instrument.fretted.guitar.bass.electric.dynamic` | 2 / 5 lines | bass | T: octave down (-12); C: octave down (-12) | E1–G4 (28–67) | E1–C4 (28–60) | `guitar.bass.electric` |
| Electric Bass (no rhythms) [tab] | `instrument.fretted.guitar.bass.electric.tab` | 1 / Bass guitar tab (4-string, no rhythms) | tab.small | — | (E1–G4) | (E1–C4) | `guitar.bass.electric` |
| Electric Bass [tab] | `instrument.fretted.guitar.bass.electric.tab.rhythms` | 1 / Bass guitar tab (4-string, with rhythms) | tab.small | — | (E1–G4) | (E1–C4) | `guitar.bass.electric` |
| 5-string Electric Bass [notation] | `instrument.fretted.guitar.bass.electric.5-string.5lines` | 1 / 5 lines | bass | T: octave down (-12); C: octave down (-12) | B0–G4 (23–67) | B0–C4 (23–60) | `guitar.bass.electric` |
| 5-string Electric Bass [tab] | `instrument.fretted.guitar.bass.electric.5-string.tab` | 1 / Bass guitar tab (5-string) | tab | — | (B0–G4) | (B0–C4) | `guitar.bass.electric` |
| 6-string Electric Bass [notation] | `instrument.fretted.guitar.bass.electric.6-string.5lines` | 1 / 5 lines | bass | T: octave down (-12); C: octave down (-12) | B0–B4 (23–71) | B0–F#4 (23–66) | `guitar.bass.electric` |
| 6-string Electric Bass [tab] | `instrument.fretted.guitar.bass.electric.6-string.tab` | 1 / Bass guitar tab (6-string) | tab | — | (B0–B4) | (B0–F#4) | `guitar.bass.electric` |
| Fretless Electric Bass [notation] | `instrument.fretted.guitar.bass.electric.fretless.5lines` | 1 / 5 lines | bass | T: octave down (-12); C: octave down (-12) | E1–G4 (28–67) | E1–C4 (28–60) | `guitar.bass.electric.fretless` |
| Fretless Electric Bass [tab] | `instrument.fretted.guitar.bass.electric.fretless.tab` | 1 / Bass guitar tab (4-string, no rhythms) | tab.small | — | (E1–G4) | (E1–C4) | `guitar.bass.electric.fretless` |
| 5-string Fretless Electric Bass [notation] | `instrument.fretted.guitar.bass.electric.fretless.5-string.5lines` | 1 / 5 lines | bass | T: octave down (-12); C: octave down (-12) | B0–G4 (23–67) | B0–C4 (23–60) | `guitar.bass.electric.fretless` |
| 5-string Fretless Electric Bass [tab] | `instrument.fretted.guitar.bass.electric.fretless.5-string.tab` | 1 / Bass guitar tab (5-string) | tab | — | (B0–G4) | (B0–C4) | `guitar.bass.electric.fretless` |
| 6-string Fretless Electric Bass [notation] | `instrument.fretted.guitar.bass.electric.fretless.6-string.5lines` | 1 / 5 lines | bass | T: octave down (-12); C: octave down (-12) | B0–B4 (23–71) | B0–F#4 (23–66) | `guitar.bass.electric.fretless` |
| 6-string Fretless Electric Bass [tab] | `instrument.fretted.guitar.bass.electric.fretless.6-string.tab` | 1 / Bass guitar tab (6-string) | tab | — | (B0–B4) | (B0–F#4) | `guitar.bass.electric.fretless` |

### Singers (24)

| Name (dialog) | Id | Staves / staff type | Clefs | Transposition | Professional | Comfortable | Best sound |
|---|---|---|---|---|---|---|---|
| Voice | `instrument.singers.voice` | 1 / 5 lines (singers) | treble | — | G3–C6 (55–84) | G3–C6 (55–84) | `voice.ensemble.ah` |
| Voice [male] | `instrument.singers.voice.male` | 1 / 5 lines (singers) | treble | — | C2–G4 (36–67) | C2–G4 (36–67) | `voice.male.ah` |
| Solo Treble | `instrument.singers.treble.solo` | 1 / 5 lines (singers) | treble | — | A3–C6 (57–84) | C4–A5 (60–81) | `voice.male.soprano.ah` |
| Solo Soprano | `instrument.singers.soprano.solo` | 1 / 5 lines (singers) | treble | — | G3–Eb6 (55–87) | C4–A5 (60–81) | `voice.female.soprano.ah` |
| Solo Alto | `instrument.singers.alto.solo` | 1 / 5 lines (singers) | treble | — | F3–E5 (53–76) | G3–C5 (55–72) | `voice.female.alto.ah` |
| Solo Tenor | `instrument.singers.tenor.solo` | 1 / 5 lines (singers) | treble.down.8 | T: octave down (-12); C: octave down (-12) | A2–C5 (45–72) | C3–Ab4 (48–68) | `voice.male.tenor.ah` |
| Solo Baritone | `instrument.singers.baritone.solo` | 1 / 5 lines (singers) | bass | — | F#2–G4 (42–67) | F#2–F4 (42–65) | `voice.male.baritone.ah` |
| Solo Bass | `instrument.singers.bass.solo` | 1 / 5 lines (singers) | bass | — | C2–F4 (36–65) | F2–E4 (41–64) | `voice.male.bass.ah` |
| Treble | `instrument.singers.treble` | 1 / 5 lines (singers) | treble | — | A3–C6 (57–84) | C4–A5 (60–81) | `voice.male.soprano.ensemble.ah` |
| Mean | `instrument.singers.mean` | 1 / 5 lines (singers) | treble | — | A3–C6 (57–84) | C4–A5 (60–81) | `voice.female.soprano.ensemble.ah` |
| Cantus | `instrument.singers.cantus` | 1 / 5 lines (singers) | treble | — | A3–C6 (57–84) | C4–A5 (60–81) | `voice.female.soprano.ensemble.ah` |
| Soprano | `instrument.singers.soprano` | 1 / 5 lines (singers) | treble | — | G3–Eb6 (55–87) | C4–A5 (60–81) | `voice.female.soprano.ensemble.ah` |
| Mezzo-soprano | `instrument.singers.mezzo-soprano` | 1 / 5 lines (singers) | treble | — | G3–Bb5 (55–82) | G3–Ab5 (55–80) | `voice.female.soprano.ensemble.ah` |
| Secundus | `instrument.singers.secundus` | 1 / 5 lines (singers) | treble | — | F3–C6 (53–84) | G3–A5 (55–81) | `voice.female.alto.ensemble.ah` |
| Contralto | `instrument.singers.contralto` | 1 / 5 lines (singers) | treble | — | F3–F#5 (53–78) | F3–E5 (53–76) | `voice.female.alto.ensemble.ah` |
| Alto | `instrument.singers.alto` | 1 / 5 lines (singers) | treble | — | F3–E5 (53–76) | G3–C5 (55–72) | `voice.female.alto.ensemble.ah` |
| Altus | `instrument.singers.altus` | 1 / 5 lines (singers) | treble | — | F3–E5 (53–76) | G3–C5 (55–72) | `voice.female.alto.ensemble.ah` |
| Countertenor | `instrument.singers.counter-tenor` | 1 / 5 lines (singers) | treble | — | F3–F#5 (53–78) | G3–C5 (55–72) | `voice.male.tenor.ensemble.ah` |
| Tenor | `instrument.singers.tenor` | 1 / 5 lines (singers) | treble.down.8 | T: octave down (-12); C: octave down (-12) | A2–C5 (45–72) | C3–Ab4 (48–68) | `voice.male.tenor.ensemble.ah` |
| Quintus | `instrument.singers.quintus` | 1 / 5 lines (singers) | treble.down.8 | T: octave down (-12); C: octave down (-12) | A2–C5 (45–72) | C3–Ab4 (48–68) | `voice.male.tenor.ensemble.ah` |
| Baritone | `instrument.singers.baritone` | 1 / 5 lines (singers) | bass | — | F#2–G4 (42–67) | F#2–F4 (42–65) | `voice.male.bass.ensemble.ah` |
| Bass | `instrument.singers.bass` | 1 / 5 lines (singers) | bass | — | C2–F4 (36–65) | F2–E4 (41–64) | `voice.male.bass.ensemble.ah` |
| Bassus | `instrument.singers.bassus` | 1 / 5 lines (singers) | bass | — | C2–F4 (36–65) | F2–E4 (41–64) | `voice.male.bass.ensemble.ah` |
| Choir | `instrument.singers.choir` | 2 / 5 lines (singers) | treble, 2nd bass | — | C2–Eb6 (36–87) | C2–Eb6 (36–87) | `voice.ensemble.ah` |

### Keyboards (24)

| Name (dialog) | Id | Staves / staff type | Clefs | Transposition | Professional | Comfortable | Best sound |
|---|---|---|---|---|---|---|---|
| Piano | `instrument.keyboard.piano` | 2 / 5 lines | treble, 2nd bass | — | A0–C8 (21–108) | A0–A7 (21–105) | `keyboard.piano.grand` |
| Honky-tonk Piano | `instrument.keyboard.piano.honky-tonk` | 2 / 5 lines | treble, 2nd bass | — | A0–C8 (21–108) | A0–C8 (21–108) | `keyboard.piano.upright.honky-tonk` |
| Electric Piano (Grand) | `instrument.keyboard.piano.electric` | 2 / 5 lines | treble, 2nd bass | — | A0–C8 (21–108) | A0–C8 (21–108) | `keyboard.piano.electric.grand` |
| Electric Piano (Stage) | `instrument.keyboard.piano.electric.stage` | 2 / 5 lines | treble, 2nd bass | — | A0–C8 (21–108) | F1–E7 (29–100) | `keyboard.piano.electric.stage` |
| Electric Piano (Overdriven) | `instrument.keyboard.piano.electric.overdriven` | 2 / 5 lines | treble, 2nd bass | — | A1–C7 (33–96) | A1–C7 (33–96) | `keyboard.piano.electric.overdriven` |
| Electric Clavichord | `instrument.keyboard.piano.electric.clavichord` | 2 / 5 lines | treble, 2nd bass | — | F0–E5 (17–76) | F0–E5 (17–76) | `keyboard.harpsichord.synth.clavichord` |
| Keyboard | `instrument.keyboard` | 2 / 5 lines | treble, 2nd bass | — | A0–C8 (21–108) | A0–C8 (21–108) | `keyboard.piano.grand.bright` |
| Keyboards | `instrument.keyboard.keyboards` | 2 / 5 lines | treble, 2nd bass | — | A0–C8 (21–108) | A0–C8 (21–108) | `keyboard.piano.grand.bright` |
| Clavichord | `instrument.keyboard.clavichord` | 2 / 5 lines | treble, 2nd bass | — | A0–C8 (21–108) | A0–C8 (21–108) | `keyboard.clavichord` |
| Harpsichord | `instrument.keyboard.harpsichord` | 2 / 5 lines | treble, 2nd bass | — | F1–F6 (29–89) | F1–F6 (29–89) | `keyboard.harpsichord` |
| Organ [manuals] | `instrument.keyboard.organ.manuals` | 2 / 5 lines | treble, 2nd bass | — | C2–C7 (36–96) | C2–C7 (36–96) | `keyboard.organ.pipe` |
| Organ (Great) | `instrument.keyboard.organ.manuals.great` | 2 / 5 lines | treble, 2nd bass | — | C2–C7 (36–96) | C2–C7 (36–96) | `keyboard.organ.pipe.great` |
| Organ (Swell) | `instrument.keyboard.organ.manuals.swell` | 2 / 5 lines | treble, 2nd bass | — | C2–C7 (36–96) | C2–C7 (36–96) | `keyboard.organ.pipe.swell` |
| Ped. [Organ pedals] | `instrument.keyboard.organ.pedals` | 1 / 5 lines | bass | — | C2–G4 (36–67) | C2–G4 (36–67) | `keyboard.organ.pipe.16'` |
| Electric Organ | `instrument.keyboard.organ.electric` | 2 / 5 lines | treble, 2nd bass | — | C2–C7 (36–96) | C2–C7 (36–96) | `keyboard.organ.drawbar` |
| Percussive Organ | `instrument.keyboard.organ.percussive` | 2 / 5 lines | treble, 2nd bass | — | A1–C7 (33–96) | A1–C7 (33–96) | `keyboard.organ.drawbar.percussive` |
| Rock Organ | `instrument.keyboard.organ.rock` | 2 / 5 lines | treble, 2nd bass | — | A1–C7 (33–96) | A1–C7 (33–96) | `keyboard.organ.drawbar.with rotary speaker` |
| Reed Organ | `instrument.keyboard.organ.reed` | 2 / 5 lines | treble, 2nd bass | — | A1–C7 (33–96) | A1–C7 (33–96) | `keyboard.organ.reed` |
| Ondes Martenot | `instrument.exotic.ondes-martenot` | 1 / 5 lines | treble, 2nd bass | — | C1–C8 (24–108) | C1–C8 (24–108) | `keyboard.ondes martenot` |
| Bandoneon | `instrument.keyboard.bandoneon` | 2 / 5 lines | treble, 2nd bass | — | C2–A6 (36–93) | C2–A6 (36–93) | `keyboard.organ.reed.accordion.tango` |
| Accordion | `instrument.keyboard.accordion` | 2 / 5 lines | treble, 2nd bass | — | Eb1–C#8 (27–109) | Eb1–Bb7 (27–106) | `keyboard.organ.reed.accordion` |
| Harmonium | `instrument.keyboard.harmonium` | 2 / 5 lines | treble, 2nd bass | — | C2–F6 (36–89) | C2–F6 (36–89) | `keyboard.organ.reed.harmonium` |
| Melodeon | `instrument.keyboard.melodeon` | 1 / 5 lines | treble | — | C-1–G9 (0–127) | C-1–G9 (0–127) | `keyboard.organ.reed.melodeon` |
| Celesta | `instrument.keyboard.celesta` | 2 / 5 lines | treble, 2nd bass | T: octave up (12); C: octave up (12) | C4–E8 (60–112) | C4–E8 (60–112) | `keyboard.celesta` |

### Synths (40)

| Name (dialog) | Id | Staves / staff type | Clefs | Transposition | Professional | Comfortable | Best sound |
|---|---|---|---|---|---|---|---|
| Synth Brass 1 | `instrument.brass.section.synth` | 1 / 5 lines | treble | — | C-1–G9 (0–127) | C-1–G9 (0–127) | `brass.brass group.synth` |
| Synth Brass 2 | `instrument.brass.section.synth.2` | 1 / 5 lines | treble | — | C-1–G9 (0–127) | C-1–G9 (0–127) | `brass.brass group.synth.2` |
| Synth Bass 1 | `instrument.fretted.guitar.bass.synth` | 1 / 5 lines | bass | T: octave down (-12); C: octave down (-12) | E1–G4 (28–67) | E1–C4 (28–60) | `guitar.bass.synth` |
| Synth Bass 2 | `instrument.fretted.guitar.bass.synth.2` | 1 / 5 lines | bass | T: octave down (-12); C: octave down (-12) | E1–G4 (28–67) | E1–C4 (28–60) | `guitar.bass.synth.2` |
| Synth Voice | `instrument.singers.voice.synth` | 1 / 5 lines (singers) | treble | — | G3–C6 (55–84) | G3–C6 (55–84) | `voice.ensemble.oo` |
| Synth Drums | `instrument.pitchedpercussion.synth.drums` | 1 / 5 lines | treble | — | A0–C8 (21–108) | A0–C8 (21–108) | `pitched percussion.drum.tom-tom.synth` |
| Reverse Cymbals | `instrument.unpitched.reversecymbals` | 1 / 5 lines | treble | — | A0–C8 (21–108) | A0–C8 (21–108) | `unpitched.metal.cymbal.reverse` |
| Electric Piano (FM) | `instrument.keyboard.piano.electric.fm` | 2 / 5 lines | treble, 2nd bass | — | A0–C8 (21–108) | A0–C8 (21–108) | `keyboard.piano.electric.fm` |
| Synthesizer | `instrument.keyboard.synthesizer` | 2 / 5 lines | treble, 2nd bass | — | A0–C8 (21–108) | A0–C8 (21–108) | `keyboard.piano.synth` |
| Tape Sampler Keyboard [Brass] | `instrument.keyboard.tape sampler.brass` | 2 / 5 lines | treble, 2nd bass | — | G3–F6 (55–89) | G3–F6 (55–89) | `brass.brass group.synth.tape sampler` |
| Tape Sampler Keyboard [Choir] | `instrument.keyboard.tape sampler.choir` | 2 / 5 lines | treble, 2nd bass | — | G2–F5 (43–77) | G2–F5 (43–77) | `voice.mixed.synth.tape sampler.ensemble.ah` |
| Tape Sampler Keyboard [Flute] | `instrument.keyboard.tape sampler.flute` | 2 / 5 lines | treble, 2nd bass | — | G3–G6 (55–91) | G3–G6 (55–91) | `wind.flutes.flute.synth.tape sampler` |
| Tape Sampler Keyboard [Strings] | `instrument.keyboard.tape sampler.strings` | 2 / 5 lines | treble, 2nd bass | — | G3–F6 (55–89) | G3–F6 (55–89) | `strings.string orchestra.synth.tape sampler` |
| Synth Strings 1 | `instrument.strings.section.synth` | 1 / 5 lines | treble | — | C1–B7 (24–107) | C1–E6 (24–88) | `strings.string orchestra.synth` |
| Synth Strings 2 | `instrument.strings.section.synth.2` | 1 / 5 lines | treble | — | C1–B7 (24–107) | C1–E6 (24–88) | `strings.string orchestra.synth.2` |
| Orchestra Hit | `instrument.strings.section.synth.orchestrahit` | 1 / 5 lines | treble | — | C1–B7 (24–107) | C1–E6 (24–88) | `brass.brass group.synth.orchestra hit` |
| Lead 1 (Square) | `instrument.keyboard.synthesizer.lead1` | 1 / 5 lines | treble | — | A0–C8 (21–108) | A0–C8 (21–108) | `synth.tone.thin.square` |
| Lead 2 (Sawtooth) | `instrument.keyboard.synthesizer.lead2` | 1 / 5 lines | treble | — | A0–C8 (21–108) | A0–C8 (21–108) | `synth.tone.fat.sawtooth` |
| Lead 3 (Calliope) | `instrument.keyboard.synthesizer.lead3` | 1 / 5 lines | treble | — | A0–C8 (21–108) | A0–C8 (21–108) | `wind.flutes.flute.ensemble.synth.calliope` |
| Lead 4 (Chiff) | `instrument.keyboard.synthesizer.lead4` | 1 / 5 lines | treble | — | A0–C8 (21–108) | A0–C8 (21–108) | `guitar.electric.synth.chiff` |
| Lead 5 (Charang) | `instrument.keyboard.synthesizer.lead5` | 1 / 5 lines | treble | — | A0–C8 (21–108) | A0–C8 (21–108) | `guitar.electric.synth.charang` |
| Lead 6 (Voice) | `instrument.keyboard.synthesizer.lead6` | 1 / 5 lines | treble | — | A0–C8 (21–108) | A0–C8 (21–108) | `voice.synth.ensemble.oo` |
| Lead 7 (Fifths) | `instrument.keyboard.synthesizer.lead7` | 1 / 5 lines | treble | — | A0–C8 (21–108) | A0–C8 (21–108) | `brass.brass group.synth.fifths` |
| Lead 8 (Bass + Lead) | `instrument.keyboard.synthesizer.lead8` | 1 / 5 lines | treble | — | A0–C8 (21–108) | A0–C8 (21–108) | `guitar.bass.synth.bass+lead` |
| Pad 1 (New Age) | `instrument.keyboard.synthesizer.pad1` | 1 / 5 lines | treble | — | A0–C8 (21–108) | A0–C8 (21–108) | `keyboard.piano.synth.new age` |
| Pad 2 (Warm) | `instrument.keyboard.synthesizer.pad2` | 1 / 5 lines | treble | — | A0–C8 (21–108) | A0–C8 (21–108) | `synth.pad.warm.static` |
| Pad 3 (Polysynth) | `instrument.keyboard.synthesizer.pad3` | 1 / 5 lines | treble | — | A0–C8 (21–108) | A0–C8 (21–108) | `brass.brass group.synth.polysynth` |
| Pad 4 (Choir) | `instrument.keyboard.synthesizer.pad4` | 1 / 5 lines | treble | — | A0–C8 (21–108) | A0–C8 (21–108) | `voice.synth.ensemble.ah` |
| Pad 5 (Bowed) | `instrument.keyboard.synthesizer.pad5` | 1 / 5 lines | treble | — | A0–C8 (21–108) | A0–C8 (21–108) | `synth.pad.warm.static.bowed` |
| Pad 6 (Metallic) | `instrument.keyboard.synthesizer.pad6` | 1 / 5 lines | treble | — | A0–C8 (21–108) | A0–C8 (21–108) | `synth.pad.bright.metallic.shimmering` |
| Pad 7 (Halo) | `instrument.keyboard.synthesizer.pad7` | 1 / 5 lines | treble | — | A0–C8 (21–108) | A0–C8 (21–108) | `voice.synth.ensemble.ah.halo` |
| Pad 8 (Sweep) | `instrument.keyboard.synthesizer.pad8` | 1 / 5 lines | treble | — | A0–C8 (21–108) | A0–C8 (21–108) | `synth.sweep` |
| FX 1 (Rain) | `instrument.keyboard.synthesizer.fx1` | 1 / 5 lines | treble | — | A0–C8 (21–108) | A0–C8 (21–108) | `synth.sweep.rain` |
| FX 2 (Soundtrack) | `instrument.keyboard.synthesizer.fx2` | 1 / 5 lines | treble | — | A0–C8 (21–108) | A0–C8 (21–108) | `synth.sweep.soundtrack` |
| FX 3 (Crystal) | `instrument.keyboard.synthesizer.fx3` | 1 / 5 lines | treble | — | A0–C8 (21–108) | A0–C8 (21–108) | `pitched percussion.metal.bells.synth.crystal` |
| FX 4 (Atmosphere) | `instrument.keyboard.synthesizer.fx4` | 1 / 5 lines | treble | — | A0–C8 (21–108) | A0–C8 (21–108) | `keyboard.piano.synth.atmosphere` |
| FX 5 (Brightness) | `instrument.keyboard.synthesizer.fx5` | 1 / 5 lines | treble | — | A0–C8 (21–108) | A0–C8 (21–108) | `voice.synth.ensemble.ah.brightness` |
| FX 6 (Goblins) | `instrument.keyboard.synthesizer.fx6` | 1 / 5 lines | treble | — | A0–C8 (21–108) | A0–C8 (21–108) | `synth.sweep.goblins` |
| FX 7 (Echoes) | `instrument.keyboard.synthesizer.fx7` | 1 / 5 lines | treble | — | A0–C8 (21–108) | A0–C8 (21–108) | `voice.synth.ensemble.ah.echoes` |
| FX 8 (Sci-fi) | `instrument.keyboard.synthesizer.fx8` | 1 / 5 lines | treble | — | A0–C8 (21–108) | A0–C8 (21–108) | `synth.pad.bright.static.sci-fi` |

### Strings (24)

| Name (dialog) | Id | Staves / staff type | Clefs | Transposition | Professional | Comfortable | Best sound |
|---|---|---|---|---|---|---|---|
| Harp | `instrument.pitchedpercussion.harp` | 2 / 5 lines | treble, 2nd bass | — | B0–Ab7 (23–104) | B0–Ab7 (23–104) | `pitched percussion.stringed.harp` |
| Lever Harp | `instrument.pitchedpercussion.harp.lever` | 2 / 5 lines | treble, 2nd bass | — | C2–Ab6 (36–92) | C2–Ab6 (36–92) | `pitched percussion.stringed.harp.lever` |
| Violin (solo) | `instrument.strings.violin.solo` | 1 / 5 lines | treble | — | G3–B7 (55–107) | G3–G6 (55–91) | `strings.violin` |
| Viola (solo) | `instrument.strings.viola.solo` | 1 / 5 lines | alto | — | C3–A6 (48–93) | C3–C6 (48–84) | `strings.viola` |
| Violoncello (solo) | `instrument.strings.violoncello.solo` | 1 / 5 lines | bass | — | C2–E6 (36–88) | C2–G5 (36–79) | `strings.violoncello` |
| Contrabass (solo) | `instrument.strings.contrabass.solo` | 1 / 5 lines | bass | T: octave down (-12); C: octave down (-12) | C1–G5 (24–79) | E1–E3 (28–52) | `strings.contrabass` |
| Contrabass (solo, F#BEA tuning) | `instrument.strings.contrabass.solo.fsharpbeatuning` | 1 / 5 lines | bass | T: minor 7th down (-10); C: octave down (-12) | C#1–Ab5 (25–80) | F1–F3 (29–53) | `strings.contrabass` |
| Violin 1 | `instrument.strings.violin.1` | 1 / 5 lines | treble | — | G3–B7 (55–107) | G3–G6 (55–91) | `strings.violin.ensemble` |
| Violin 2 | `instrument.strings.violin.2` | 1 / 5 lines | treble | — | G3–B7 (55–107) | G3–G6 (55–91) | `strings.violin.ensemble.2` |
| Violin I | `instrument.strings.violin.I` | 1 / 5 lines | treble | — | G3–B7 (55–107) | G3–G6 (55–91) | `strings.violin.ensemble` |
| Violin II | `instrument.strings.violin.ii` | 1 / 5 lines | treble | — | G3–B7 (55–107) | G3–G6 (55–91) | `strings.violin.ensemble.2` |
| Viola | `instrument.strings.viola` | 1 / 5 lines | alto | — | C3–A6 (48–93) | C3–C6 (48–84) | `strings.viola.ensemble` |
| Violoncello | `instrument.strings.violoncello` | 1 / 5 lines | bass | — | C2–E6 (36–88) | C2–G5 (36–79) | `strings.violoncello.ensemble` |
| Contrabass | `instrument.strings.contrabass` | 1 / 5 lines | bass | T: octave down (-12); C: octave down (-12) | C1–G5 (24–79) | E1–E3 (28–52) | `strings.contrabass.ensemble` |
| Double Bass | `instrument.strings.contrabass.double-bass` | 1 / 5 lines | bass | T: octave down (-12); C: octave down (-12) | C1–G5 (24–79) | E1–E3 (28–52) | `strings.contrabass.ensemble` |
| String Bass | `instrument.strings.contrabass.string` | 1 / 5 lines | bass | T: octave down (-12); C: octave down (-12) | C1–G5 (24–79) | E1–E3 (28–52) | `strings.contrabass.ensemble` |
| Treble Viol | `instrument.strings.viol.treble` | 1 / 5 lines | treble | — | D3–D7 (50–98) | D3–D7 (50–98) | `strings.viols.treble` |
| Tenor Viol | `instrument.strings.viol.tenor` | 1 / 5 lines | alto | — | G2–G6 (43–91) | G2–G6 (43–91) | `strings.viols.tenor` |
| Bass Viol | `instrument.strings.viol.bass` | 1 / 5 lines | bass | — | A1–D6 (33–86) | A1–D6 (33–86) | `strings.viols.bass` |
| Hurdy-gurdy | `instrument.strings.hurdy-gurdy` | 1 / 5 lines | treble | — | C-1–G9 (0–127) | C-1–G9 (0–127) | `strings.hurdy-gurdy` |
| Fiddle | `instrument.strings.fiddle` | 1 / 5 lines | treble | — | G3–B7 (55–107) | G3–G6 (55–91) | `strings.fiddle` |
| Sarangi | `instrument.strings.sarangi` | 1 / 5 lines | treble | — | G3–B7 (55–107) | G3–G6 (55–91) | `strings.fiddle.sarangi` |
| Strings | `instrument.strings.section` | 1 / 5 lines | treble | — | C1–B7 (24–107) | C1–E6 (24–88) | `strings.string orchestra` |
| Strings [reduction] | `instrument.strings.section.reduction` | 2 / 5 lines | treble, 2nd bass | — | C1–B7 (24–107) | C1–E6 (24–88) | `strings.string orchestra` |

### Others (24)

| Name (dialog) | Id | Staves / staff type | Clefs | Transposition | Professional | Comfortable | Best sound |
|---|---|---|---|---|---|---|---|
| Piano | `instrument.keyboard.piano` | 2 / 5 lines | treble, 2nd bass | — | A0–C8 (21–108) | A0–A7 (21–105) | `keyboard.piano.grand` |
| Unnamed (treble staff) | `instrument.other.trebleclef` | 1 / 5 lines | treble | — | C-1–G9 (0–127) | F#3–G9 (54–127) | `keyboard.piano.grand.bright` |
| Unnamed (bass staff) | `instrument.other.bassclef` | 1 / 5 lines | bass | — | C-1–G9 (0–127) | C-1–E5 (0–76) | `keyboard.piano.grand.bright` |
| Unnamed (2 lines) | `instrument.other.2lines` | 1 / 2 lines | null | — | C-1–G9 (0–127) | F#3–G9 (54–127) | `keyboard.piano.grand.bright` |
| Unnamed (3 lines) | `instrument.other.3lines` | 1 / 3 lines | null | — | C-1–G9 (0–127) | F#3–G9 (54–127) | `keyboard.piano.grand.bright` |
| Unnamed (4 lines) | `instrument.other.4lines` | 1 / 4 lines | null | — | C-1–G9 (0–127) | F#3–G9 (54–127) | `keyboard.piano.grand.bright` |
| Solo | `instrument.other.solo.real` | 1 / 5 lines | treble, 2nd bass | — | A0–C8 (21–108) | A0–A7 (21–105) | `keyboard.piano.grand.bright` |
| Tape | `instrument.exotic.tape` | 1 / 1 line | percussion | — | C-1–G9 (0–127) | C-1–G9 (0–127) | `unpitched.exotic.silence` |
| Sampler | `instrument.exotic.sampler` | 1 / 5 lines | treble | — | C-1–G9 (0–127) | C-1–G9 (0–127) | `unpitched.exotic.silence` |
| Theremin | `instrument.exotic.theremin` | 1 / 5 lines | treble | — | C-1–G9 (0–127) | C-1–G9 (0–127) | `synth.tone.pure.sine.theremin` |
| Applause | `instrument.exotic.applause` | 1 / 1 line | percussion | — | C-1–G9 (0–127) | C-1–G9 (0–127) | `unpitched.exotic.applause` |
| Birdsong | `instrument.exotic.birdsong` | 1 / 1 line | percussion | — | C-1–G9 (0–127) | C-1–G9 (0–127) | `unpitched.exotic.bird tweet` |
| Helicopter | `instrument.exotic.helicopter` | 1 / 1 line | percussion | — | C-1–G9 (0–127) | C-1–G9 (0–127) | `unpitched.exotic.helicopter` |
| Seashore | `instrument.exotic.seashore` | 1 / 1 line | percussion | — | C-1–G9 (0–127) | C-1–G9 (0–127) | `unpitched.exotic.seashore` |
| Telephone | `instrument.exotic.telephone` | 1 / 1 line | percussion | — | C-1–G9 (0–127) | C-1–G9 (0–127) | `unpitched.exotic.telephone ring` |
| Breath Noise | `instrument.exotic.breath` | 1 / 1 line | percussion | — | C-1–G9 (0–127) | C-1–G9 (0–127) | `unpitched.exotic.breath noise` |
| Gunshot | `instrument.exotic.gunshot` | 1 / 1 line | percussion | — | C-1–G9 (0–127) | C-1–G9 (0–127) | `unpitched.exotic.gunshot` |
| Finger Snaps | `instrument.unpitched.orff.fingersnaps` | 1 / Finger Snaps staff | null | — | — | — | `` |
| Hand Claps | `instrument.unpitched.orff.handclaps` | 1 / Hand Claps | null | — | — | — | `` |
| Patsch | `instrument.unpitched.orff.patsch` | 1 / Patsch staff | null | — | — | — | `` |
| Stamp | `instrument.unpitched.orff.stamp` | 1 / Stamp staff | null | — | — | — | `` |
| No instrument (hidden) | `instrument.other.none.hidden` | 1 / No lines (hidden) | treble | — | C-1–G9 (0–127) | C-1–G9 (0–127) | `unpitched.exotic.silence` |
| No instrument (barlines shown) | `instrument.other.none.barlines` | 1 / No lines (barlines shown) | treble | — | C-1–G9 (0–127) | C-1–G9 (0–127) | `unpitched.exotic.silence` |
| No instrument (bar rests shown) | `instrument.other.none.barrests` | 1 / No lines (bar rests shown) | treble | — | C-1–G9 (0–127) | C-1–G9 (0–127) | `unpitched.exotic.silence` |

## 9. Method and limits

- Method (exact): Node scripts in the session scratchpad: string scan of the binary (ASCII + UTF-16LE/BE); Qt-resource zlib scan; UTF-16 → UTF-8; recursive parser of the text score; GeneralMIDI.xml regex; entropy/inflate probe of .lib/.sib. Only facts (names, ids, numbers) are copied — no proprietary file is in the repo.
- Inferred (and verified on known instruments): MIDI = raw ÷ 2; ranges at sounding pitch; Diat/Chrom2 transposition semantics; clef/tab diatonic scale with 0 = C−1; field ↔ dialog-label mapping; `gmFallback` (approximation of SoundWorld substitution, Reference p.702 — Sibelius also uses sibling priority and the active playback configuration).
- Not recovered: (1) the house-style/manuscript-paper copies (encrypted container), so per-template instrument edits are unknown; (2) localized names (Native* fields equal English in this resource; other languages not found as separate resources); (3) Qt resource *file name* of the embedded score; (4) per-instrument playing techniques (Sibelius keeps them in the global playback dictionary, not per instrument); (5) unpitched ranges (stored as 0..254 placeholders; the manual says range does not apply).
- Manual pages used: Reference p.224–231 (Add or Remove, ranges, transposing, instrument changes, multi-staff), p.241–252 (Edit Instruments, Edit Instrument, Edit Staff Type), p.701–702 (SoundWorld).

## 10. Takeaways for Piano Trainer

1. Store pitch as integer MIDI (Sibelius uses MIDI×2 to allow quarter-tones) and keep **ranges at sounding pitch** with two tiers (professional / comfortable) → red / dark-red highlighting.
2. Transposition = two (diatonic, chromatic) pairs: one for transposing view, one that applies even in concert view (octave instruments). Diatonic+chromatic pairs spell correctly (e.g. B♭ clarinet = −1 step / −2 semitones).
3. Score order is data, not code: ensembles → ordered families → ordered instrument ids; allow an instrument in several families.
4. Separate instrument from staff type (lines, key sigs, ledger lines, drum map, tab tuning); piano = 2 staves treble/bass with a brace, Keyboard bracket group.
5. Give each instrument a semantic sound ID (`keyboard.piano.grand`) and resolve it to a GM program by walking up the ID tree — 291 of the 596 non-percussion instruments match a GM patch exactly.
