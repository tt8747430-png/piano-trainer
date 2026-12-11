# Sibelius 26.8 notations: every clef, line, symbol, notehead, articulation, key/time/barline option, text style, Word Menu and Playback Dictionary entry

Static research of **Avid Sibelius 26.8.0.12116** for Piano Trainer. Machine-readable twin: [`notations.json`](notations.json) (same data, more fields). Sibelius was never launched.

## Counts

| Gallery / list | Items | Source of the item list |
|---|---|---|
| Clefs | 26 | factory SIF ClefStyles + Clef gallery strings |
| Line styles | 130 | factory SIF LineStyles (+ 126 Lines-gallery slots) |
| Symbols | 944 | factory SIF IndexedSymbols (in 37 categories) |
| Noteheads | 31 | factory SIF IndexedNoteStyles |
| Articulations | 16 + 4 jazz + 6 tremolo buttons | ManuScript constants + binary names + SIF symbols |
| Key signatures (gallery) | 31 | binary KEY_SIGNATURE_GALLERY_* strings |
| Barline types | 13 | manual + ManuScript + BARLINES_GALLERY_* |
| Text styles | 100 | factory SIF TextStyles |
| Word Menus | 20 menus, 1645 words | binary zlib blob (decoded) |
| Playback Dictionary | 141 system-text + 256 staff-text words | factory SIF SystemKeywordList / StaveKeywordList |
| Swing (rhythmic feel) styles | 16 | factory SIF SwingStyles |

## Sources and tags

- **S** = exact, factory default score embedded (zlib) in `Contents/MacOS/Sibelius` (UTF-16 "SIF" text; contains the full default house style). Parsed in the scratchpad (`sib-eng/sif.json`).
- **G** = exact, Ribbon gallery strings in the binary (`CLEF_GALLERY_*`, `RIBBON_LINES_GALLERY_*`, `KEY_SIGNATURE_GALLERY_*`, `NOTEHEADS_GALLERY_*`, `BARLINES_GALLERY_*`) and the gallery style-id lists stored as UTF-32 strings (gallery order). Where the label string is shared with an identical earlier string (linker string pooling) the label is missing next to its key; those labels are filled from the key or the SIF name and marked *(pooled)*.
- **Q** = exact, source strings of the Qt translation catalogues compiled into the binary, grouped by context (dialog) id, e.g. `TIMESIGNATUREDIALOG`. The catalogue lists strings alphabetically, **not in dialog layout order**; "&" accelerators removed.
- **W** = exact, the Word Menus definition: a zlib blob in the binary holding a serialized UTF-16BE string table (fields `Name`, `MenuFontSize`, `MusicTerms`, `Text`, `UseMusicFont`, `HotKey`, `MacHotKey`); 9 localized copies (English, German, French, Spanish, Italian, Portuguese, Russian, Japanese, Chinese). Words and order exact; shortcut decoding **inferred** (see Word Menus).
- **M** = exact, *ManuScript Language* guide (Global Constants chapter).
- **R p.N** = *Sibelius Reference* book page N (scratch text marker = N + 56). Paraphrased only.
- *inferred* = deduced; the basis is stated.

## Units

| Quantity | Unit | Tag |
|---|---|---|
| Offsets, DefaultDx/Dy, line Dash/Gap/MinimumLength, text Box margins | 1/32 staff space (Sibelius internal unit; e.g. tempo DefaultDy 256 = 8 spaces above staff) | inferred |
| Text style Height / PartHeight | raw integer; interpreted as 1/32 space. pt at 7 mm staff = raw x 7/32 mm / 0.352778. Gives round values for Title 22.0, Rehearsal marks 20.0, Tempo 13.0, Bar numbers 11.0, Composer 11.0; Expression/Technique 11.9, Lyrics 11.5. The Edit Text Style dialog states sizes in pt "as if the staff were 7 mm" (R p.468) | inferred |
| Playback durations | 256 ticks = 1 quarter note (Playback Dictionary dialog label "ticks (256 ticks = 1 quarter)") | exact (Q) |
| Tempo words | quarter notes per minute ("quarters/min") | exact (Q) |
| Dynamics / attack | MIDI 0-127; change words in % of current | exact (Q) |
| Swing offsets/durations | ticks within the beat unit (BeatDuration ticks, 256 = quarter) | inferred |

## 1. Clefs (26)

Gallery: **Notations > Common > Clef** (shortcut **Q**), with **More Options** at the bottom opening the **Clef** dialog (R p.339-R p.340). All clefs show middle C in the manual's table (image only). Octave clefs do not change sounding pitch; transposition is an instrument property (R p.341).

| # | Gallery category (G) | Gallery label (G) | Style id (S) | SIF name (S) | Glyph symbol # / name (S) | Diat | CentrePos | MaxSharpPos | MaxFlatPos | Ref |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | Common | Treble | `clef.treble` | Treble | 416 Treble clef | 41 | -2 | 5 | 3 | R p.338 |
| 2 | Common | Bass | `clef.bass` | Bass | 419 Bass clef | 29 | 2 | 3 | 1 | R p.338 |
| 3 | Common | Alto | `clef.alto` | Alto | 417 Alto clef | 35 | 0 | 4 | 2 | R p.338 |
| 4 | Common | Tenor | `clef.tenor` | Tenor | 418 Tenor clef | 33 | 2 | 4 | 4 | R p.338 |
| 5 | Percussion | Percussion clef | `clef.percussion` | Percussion | 420 Percussion clef | 41 | 0 | 5 | 3 | R p.338 |
| 6 | Percussion | Percussion clef 2 | `clef.percussion_2` | Percussion 2 | 421 Percussion clef 2 | 41 | 0 | 5 | 3 | R p.338 |
| 7 | Percussion | Blank clef | `clef.null` | Null | 437 Null clef (no symbol) | 41 | 0 | 5 | 3 | R p.338 |
| 8 | Tab | 6 string | `clef.tab` | Tab | 422 6 string tab clef | 41 | 0 | 5 | 3 | R p.338 |
| 9 | Tab | 4 string | `clef.tab.small` | Small tab | 438 4 string tab clef | 41 | 0 | 5 | 3 | R p.338 |
| 10 | Tab | Tall 6 string | `clef.tab.taller` | Tab (taller) | 439 Tall 6 string tab clef | 41 | 0 | 5 | 3 | R p.338 |
| 11 | Tab | Tall 4 string | `clef.tab.small.taller` | Small tab (taller) | 440 Tall 4 string tab clef | 41 | 0 | 5 | 3 | R p.338 |
| 12 | Octave | Treble down 8 | `clef.treble.down.8` | Treble down 8 | 425 Treble clef down 8 | 41 | -2 | 5 | 3 | R p.338 |
| 13 | Octave | Treble (down 8) | `clef.treble.down.8.bracketed` | Treble (down 8) | 426 Treble clef (down 8) | 41 | -2 | 5 | 3 | R p.338 |
| 14 | Octave | Treble down 8 (old) | `clef.treble.down.8.old` | Treble down 8 (old) | 427 Treble clef down 8 (old) | 41 | -2 | 5 | 3 | R p.338 |
| 15 | Octave | Treble up 8 | `clef.treble.up.8` | Treble up 8 | 424 Treble clef up 8 | 41 | -2 | 5 | 3 | R p.338 |
| 16 | Octave | Treble up 15 | `clef.treble.up.15` | Treble up 15 | 423 Treble clef up 15 | 41 | -2 | 5 | 3 | R p.338 |
| 17 | Octave | Bass down 8 | `clef.bass.down.8` | Bass down 8 | 434 Bass clef down 8 | 29 | 2 | 3 | 1 | R p.338 |
| 18 | Octave | Bass up 8 | `clef.bass.up.8` | Bass up 8 | 433 Bass clef up 8 | 29 | 2 | 3 | 1 | R p.338 |
| 19 | Octave | Bass up 15 | `clef.bass.up.15` | Bass up 15 | 435 Bass clef up 15 | 29 | 2 | 3 | 1 | R p.338 |
| 20 | Archaic | French violin | `clef.violin.french` | French violin | 428 French violin clef | 43 | -4 | 5 | 3 | R p.338 |
| 21 | Archaic | Soprano | `clef.soprano` | Soprano | 429 Soprano clef | 39 | -4 | 5 | 5 | R p.338 |
| 22 | Archaic | Mezzo-soprano | `clef.soprano.mezzo` | Mezzo-soprano | 430 Mezzo-soprano clef | 37 | -2 | 4 | 4 | R p.338 |
| 23 | Archaic | Tenor down 8ve | `clef.tenor.down.8` | Tenor down 8 | 431 Tenor clef down 8 | 33 | 2 | 4 | 4 | R p.338 |
| 24 | Archaic | Baritone | `clef.baritone.c` | Baritone C | 432 Baritone C clef | 31 | 4 | 5 | 3 | R p.338 |
| 25 | Archaic | Baritone bass | `clef.baritone.f` | Baritone F | 436 Baritone F clef | 31 | 0 | 5 | 3 | R p.338 |
| 26 | Archaic | Sub-bass | `clef.sub-bass.f` | Sub-bass F | 441 Sub-bass clef | 27 | 4 | 5 | 3 | R p.338 |

*Diat* = diatonic step of the reference line (C4 = 35 for Alto, inferred from alto clef = middle C on the middle line); *CentrePos/MaxSharpPos/MaxFlatPos* = key-signature placement parameters (inferred from names).

**Clef dialog (More Options), labels (Q `CLEFSTYLESDIALOG`):** Clef · Draw on subsequent staves · Sounding pitch clef: · Transposed clef:. Hide a cautionary clef: Hide or Show (Ctrl/Cmd+Shift+H) (R p.341). Engraving Rules options (Clefs and Key Signatures page): Gap before initial clef, Initial clef width, Reset accidentals to current key signature on clef change (R p.342; values in ENGRAVING_RULES.md, other agent).

## 2. Lines (130 styles; 126 gallery slots)

Gallery **Notations > Lines > Line** (shortcut **L**); "Slur (above)" appears in both Common and Slurs, the Ornaments category is empty in the static list (filled at runtime, inferred). Lines not in the gallery are reachable via More Options / Edit Lines. Staff lines belong to one staff, system lines (`line.system.*`: rit./accel., repeat endings, dashed system lines) to all staves (R p.359-R p.360).
Columns: *Type* = SIF LineType (meaning inferred from the names that use it); *Pen* = pen width (raw); *Dash/Gap* in 1/32 space; *Symbols* = start · continuation · end symbol (index + symbol name); *Arrow* = start ArrowType / EndCapArrowType; *Notch* = start/end cap hook Dy (1/32 space; non-zero = hook); *Oct* = transposition in quarter-tones (octave lines); *Playback* = factory line playback style (S).

| # | Gallery category (G) | Gallery label (G) | Style id (S) | SIF name (S) | Scope | Category | Type | Pen | Dash/Gap | Symbols (start · mid · end) | Arrow | Notch | Oct | Playback (S) | Ref |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | Common | Slur | `line.staff.slur.up` | Slur above | staff | Slur | 1 solid (inferred) | 1 | 50/50 | — · — · — | 0/0 | 0/0 | — | Duration 1:102:1:95 +legato | R p.359 |
| 2 | Common | Crescendo | `line.staff.hairpin.crescendo` | Crescendo | staff | Crescendo | 1 solid (inferred) | 4 | 50/50 | — · — · — | 0/0 | 0/0 | — | Hairpin | R p.359 |
| 3 | Common | Decrescendo | `line.staff.hairpin.diminuendo` | Diminuendo | staff | Diminuendo | 1 solid (inferred) | 4 | 50/50 | — · — · — | 0/0 | 0/0 | — | Hairpin | R p.359 |
| 4 | Common | Trill | `line.staff.trill` | Trill | staff | Trill | 4 wavy / trill-style (inferred) | 0 | 50/50 | 32 Trill · 33 (Trill) · — | 0/0 | 0/0 | — | Trill +trill | R p.359 |
| 5 | Common | Glissando (straight) | `line.staff.gliss.straight` | Glissando (straight) | staff | Glissando | 1 solid (inferred) | 3 | 50/50 | — · — · — | 0/0 | 0/0 | — | Gliss +glissando | R p.359 |
| 6 | Common | Glissando (wavy) | `line.staff.gliss.wavy` | Glissando (wavy) | staff | Glissando | 4 wavy / trill-style (inferred) | 3 | 50/50 | — · — · — | 0/0 | 0/0 | — | Gliss +glissando | R p.359 |
| 7 | Common | Rit. | `line.system.tempo.rit` | Rit. | system | Ritard | 3 dashed (inferred) | 5 | 16/88 | — · — · — | 0/0 | 0/0 | — | — | R p.359 |
| 8 | Common | Accel. | `line.system.tempo.accel` | Accel. | system | Ritard | 3 dashed (inferred) | 5 | 16/88 | — · — · — | 0/0 | 0/0 | — | — | R p.359 |
| 9 | Common | 1st ending | `line.system.repeat.1st` | 1st ending | system | RepeatTimeLine | 1 solid (inferred) | 5 | 50/50 | — · — · — | 0/0 | -80/-80 | — | — | R p.359 |
| 10 | Common | 2nd ending | `line.system.repeat.2nd` | 2nd ending | system | RepeatTimeLine | 1 solid (inferred) | 5 | 50/50 | — · — · — | 0/0 | -80/0 | — | — | R p.359 |
| 11 | Glissandi | Portamento | `line.staff.port.straight` | Portamento | staff | Glissando | 1 solid (inferred) | 3 | 50/50 | — · — · — | 0/0 | 0/0 | — | Gliss +portamento | R p.359 |
| 12 | Octave Lines | Octave up | `line.staff.octava.plus8` | Octave up | staff | Octava | 3 dashed (inferred) | 5 | 19/16 | 450 Octave up · 449 (Octave) · — | 0/0 | 0/-48 | 24 | Transpose 1:1 | R p.359 |
| 13 | Octave Lines | Octave down | `line.staff.octava.minus8` | Octave down | staff | Octava | 3 dashed (inferred) | 5 | 19/16 | 452 Octave down · 449 (Octave) · — | 0/0 | 0/48 | -24 | Transpose 0:1 | R p.359 |
| 14 | Octave Lines | 2 octaves up | `line.staff.octava.plus15` | 2 octaves up | staff | Octava | 3 dashed (inferred) | 5 | 19/16 | 458 2 octaves up · 457 (2 octaves) · — | 0/0 | 0/-48 | 48 | Transpose 1:2 | R p.359 |
| 15 | Octave Lines | 2 octaves down | `line.staff.octava.minus15` | 2 octaves down | staff | Octava | 3 dashed (inferred) | 5 | 19/16 | 460 2 octaves down · 457 (2 octaves) · — | 0/0 | 0/48 | -48 | Transpose 0:2 | R p.359 |
| 16 | Pedalling | Pedal | `line.staff.pedal` | Pedal | staff | Pedal | 1 solid (inferred) | 5 | 50/50 | 48 Pedal · — · — | 0/0 | 0/48 | — | Sustain | R p.359 |
| 17 | Pedalling | Pedal (no line) | `line.staff.pedal.noline` | Pedal (no line) | staff | Pedal | 3 dashed (inferred) | 0 | 0/31968 | 48 Pedal · — · 50 Pedal up | 0/0 | 0/0 | — | Sustain | R p.359 |
| 18 | Pedalling | Pedal lift | `line.staff.pedal.lift` | Pedal lift | staff | Pedal | 1 solid (inferred) | 5 | 50/50 | 48 Pedal · — · 51 Lift pedal | 0/0 | 0/0 | — | Sustain | R p.359 |
| 19 | Pedalling | Pedal lift again | `line.staff.pedal.lift.again` | Pedal lift again | staff | Pedal | 1 solid (inferred) | 5 | 50/50 | — · — · 51 Lift pedal | 0/0 | 0/0 | — | Sustain | R p.359 |
| 20 | Pedalling | Pedal lift finally | `line.staff.pedal.lift.finally` | Pedal lift finally | staff | Pedal | 1 solid (inferred) | 5 | 50/50 | — · — · — | 0/0 | 0/48 | — | Sustain | R p.359 |
| 21 | Repeat Endings | 1st and 2nd ending | `line.system.repeat.1st_n_2nd` | 1st and 2nd ending | system | RepeatTimeLine | 1 solid (inferred) | 5 | 50/50 | — · — · — | 0/0 | -80/-80 | — | — | R p.359 |
| 22 | Repeat Endings | 2nd ending (closed) | `line.system.repeat.2nd.closed` | 2nd ending (closed) | system | RepeatTimeLine | 1 solid (inferred) | 5 | 50/50 | — · — · — | 0/0 | -80/-80 | — | — | R p.359 |
| 23 | Repeat Endings | 3rd ending | `line.system.repeat.3rd` | 3rd ending | system | RepeatTimeLine | 1 solid (inferred) | 5 | 50/50 | — · — · — | 0/0 | -80/0 | — | — | R p.359 |
| 24 | Repeat Endings | Repeat ending (closed) | `line.system.repeat.closed` | Repeat ending (closed) | system | RepeatTimeLine | 1 solid (inferred) | 5 | 50/50 | — · — · — | 0/0 | -80/-80 | 2 | — | R p.359 |
| 25 | Repeat Endings | Repeat ending (open) | `line.system.repeat.open` | Repeat ending (open) | system | RepeatTimeLine | 1 solid (inferred) | 5 | 50/50 | — · — · — | 0/0 | -80/0 | 3 | — | R p.359 |
| 26 | Rit. and Accel. | Rall. (pooled) | `line.system.tempo.rall` | Rall. | system | Ritard | 3 dashed (inferred) | 5 | 16/88 | — · — · — | 0/0 | 0/0 | — | — | R p.359 |
| 27 | Rit. and Accel. | Rit. (text only) | `line.system.tempo.rit.textonly` | Rit. (text only) | system | Ritard | 1 solid (inferred) | 0 | 0/32000 | — · — · — | 0/0 | 0/0 | — | — | R p.359 |
| 28 | Rit. and Accel. | Rall. (text only) | `line.system.tempo.rall.textonly` | Rall. (text only) | system | Ritard | 1 solid (inferred) | 0 | 0/32000 | — · — · — | 0/0 | 0/0 | — | — | R p.359 |
| 29 | Rit. and Accel. | Accel. (text only) | `line.system.tempo.accel.textonly` | Accel. (text only) | system | Ritard | 1 solid (inferred) | 0 | 0/88 | — · — · — | 0/0 | 0/0 | — | — | R p.359 |
| 30 | Rit. and Accel. | Poco rit. | `line.system.tempo.rit.poco` | Poco rit. | system | Ritard | 3 dashed (inferred) | 5 | 16/88 | — · — · — | 0/0 | 0/0 | — | — | R p.359 |
| 31 | Rit. and Accel. | Poco rall. | `line.system.tempo.rall.poco` | Poco rall. | system | Ritard | 3 dashed (inferred) | 5 | 16/88 | — · — · — | 0/0 | 0/0 | — | — | R p.359 |
| 32 | Rit. and Accel. | Poco accel. | `line.system.tempo.accel.poco` | Poco accel. | system | Ritard | 3 dashed (inferred) | 5 | 16/88 | — · — · — | 0/0 | 0/0 | — | — | R p.359 |
| 33 | Rit. and Accel. | Poco rit. (text only) | `line.system.tempo.rit.poco.textonly` | Poco rit. (text only) | system | Ritard | 1 solid (inferred) | 0 | 0/32000 | — · — · — | 0/0 | 0/0 | — | — | R p.359 |
| 34 | Rit. and Accel. | Poco rall. (text only) | `line.system.tempo.rall.poco.textonly` | Poco rall. (text only) | system | Ritard | 1 solid (inferred) | 0 | 0/32000 | — · — · — | 0/0 | 0/0 | — | — | R p.359 |
| 35 | Rit. and Accel. | Poco accel. (text only) | `line.system.tempo.accel.poco.textonly` | Poco accel. (text only) | system | Ritard | 1 solid (inferred) | 0 | 0/88 | — · — · — | 0/0 | 0/0 | — | — | R p.359 |
| 36 | Rit. and Accel. | Molto rit. | `line.system.tempo.rit.molto` | Molto rit. | system | Ritard | 3 dashed (inferred) | 5 | 16/88 | — · — · — | 0/0 | 0/0 | — | — | R p.359 |
| 37 | Rit. and Accel. | Molto rall. | `line.system.tempo.rall.molto` | Molto rall. | system | Ritard | 3 dashed (inferred) | 5 | 16/88 | — · — · — | 0/0 | 0/0 | — | — | R p.359 |
| 38 | Rit. and Accel. | Molto accel. | `line.system.tempo.accel.molto` | Molto accel. | system | Ritard | 3 dashed (inferred) | 5 | 16/88 | — · — · — | 0/0 | 0/0 | — | — | R p.359 |
| 39 | Rit. and Accel. | Molto rit. (text only) | `line.system.tempo.rit.molto.textonly` | Molto rit. (text only) | system | Ritard | 1 solid (inferred) | 0 | 0/32000 | — · — · — | 0/0 | 0/0 | — | — | R p.359 |
| 40 | Rit. and Accel. | Molto rall. (text only) | `line.system.tempo.rall.molto.textonly` | Molto rall. (text only) | system | Ritard | 1 solid (inferred) | 0 | 0/32000 | — · — · — | 0/0 | 0/0 | — | — | R p.359 |
| 41 | Rit. and Accel. | Molto accel. (text only) | `line.system.tempo.accel.molto.textonly` | Molto accel. (text only) | system | Ritard | 1 solid (inferred) | 0 | 0/88 | — · — · — | 0/0 | 0/0 | — | — | R p.359 |
| 42 | Rit. and Accel. | Rit. (italic) | `line.system.tempo.rit.italic` | Rit. (italic) | system | Ritard | 3 dashed (inferred) | 5 | 16/88 | — · — · — | 0/0 | 0/0 | — | — | R p.359 |
| 43 | Rit. and Accel. | Rall. (italic) | `line.system.tempo.rall.italic` | Rall. (italic) | system | Ritard | 3 dashed (inferred) | 5 | 16/88 | — · — · — | 0/0 | 0/0 | — | — | R p.359 |
| 44 | Rit. and Accel. | Accel. (italic) | `line.system.tempo.accel.italic` | Accel. (italic) | system | Ritard | 3 dashed (inferred) | 5 | 16/88 | — · — · — | 0/0 | 0/0 | — | — | R p.359 |
| 45 | Rit. and Accel. | Rit. (italic, text only) | `line.system.tempo.rit.italic.textonly` | Rit. (italic, text only) | system | Ritard | 1 solid (inferred) | 0 | 16/88 | — · — · — | 0/0 | 0/0 | — | — | R p.359 |
| 46 | Rit. and Accel. | Rall. (italic, text only) | `line.system.tempo.rall.italic.textonly` | Rall. (italic, text only) | system | Ritard | 1 solid (inferred) | 0 | 16/88 | — · — · — | 0/0 | 0/0 | — | — | R p.359 |
| 47 | Rit. and Accel. | Accel. (italic, text only) | `line.system.tempo.accel.italic.textonly` | Accel. (italic, text only) | system | Ritard | 1 solid (inferred) | 0 | 16/88 | — · — · — | 0/0 | 0/0 | — | — | R p.359 |
| 48 | Slurs | Slur (above) | `line.staff.slur.up` | Slur above | staff | Slur | 1 solid (inferred) | 1 | 50/50 | — · — · — | 0/0 | 0/0 | — | Duration 1:102:1:95 +legato | R p.359 |
| 49 | Slurs | Slur (below) | `line.staff.slur.down` | Slur below | staff | Slur | 1 solid (inferred) | 1 | 50/50 | — · — · — | 0/0 | 0/0 | — | Duration 1:102:1:95 +legato | R p.359 |
| 50 | Slurs | Dashed slur (above) | `line.staff.slur.up.dashed` | Dashed slur above | staff | Slur | 3 dashed (inferred) | 6 | 19/12 | — · — · — | 0/0 | 0/0 | — | Duration 1:102:1:95 +legato | R p.359 |
| 51 | Slurs | Dashed slur (below) | `line.staff.slur.down.dashed` | Dashed slur below | staff | Slur | 3 dashed (inferred) | 6 | 19/12 | — · — · — | 0/0 | 0/0 | — | Duration 1:102:1:95 +legato | R p.359 |
| 52 | Slurs | Dotted slur (above) | `line.staff.slur.up.dotted` | Dotted slur above | staff | Slur | 2 dotted (inferred) | 6 | 24/26 | — · — · — | 0/0 | 0/0 | — | Duration 1:102:1:95 +legato | R p.359 |
| 53 | Slurs | Dotted slur (below) | `line.staff.slur.down.dotted` | Dotted slur below | staff | Slur | 2 dotted (inferred) | 6 | 24/26 | — · — · — | 0/0 | 0/0 | — | Duration 1:102:1:95 +legato | R p.359 |
| 54 | Slurs | Bracketed slur (above) | `line.staff.slur.up.bracketed` | Bracketed slur above | staff | Slur | 1 solid (inferred) | 1 | 50/50 | 26 Small ( · — · 31 Small ) | 0/0 | 0/0 | — | Duration 1:102:1:95 +legato | R p.359 |
| 55 | Slurs | Bracketed slur (below) | `line.staff.slur.down.bracketed` | Bracketed slur below | staff | Slur | 1 solid (inferred) | 1 | 50/50 | 26 Small ( · — · 31 Small ) | 0/0 | 0/0 | — | Duration 1:102:1:95 +legato | R p.359 |
| 56 | Hairpins | Crescendo from silence | `line.staff.hairpin.crescendo.fromsilence` | Crescendo from silence | staff | Crescendo | 1 solid (inferred) | 4 | 50/50 | 215 Open/harmonic above · — · — | 0/0 | 0/0 | — | Hairpin | R p.359 |
| 57 | Hairpins | Diminuendo to silence | `line.staff.hairpin.diminuendo.tosilence` | Diminuendo to silence | staff | Diminuendo | 1 solid (inferred) | 4 | 50/50 | — · — · 215 Open/harmonic above | 0/0 | 0/0 | — | Hairpin | R p.359 |
| 58 | Hairpins | Dashed crescendo | `line.staff.hairpin.crescendo.dashed` | Dashed crescendo | staff | Crescendo | 3 dashed (inferred) | 4 | 16/19 | — · — · — | 0/0 | 0/0 | — | Hairpin | R p.359 |
| 59 | Hairpins | Dashed diminuendo | `line.staff.hairpin.diminuendo.dashed` | Dashed diminuendo | staff | Diminuendo | 3 dashed (inferred) | 4 | 16/19 | — · — · — | 0/0 | 0/0 | — | Hairpin | R p.359 |
| 60 | Hairpins | Dotted crescendo | `line.staff.hairpin.crescendo.dotted` | Dotted crescendo | staff | Crescendo | 2 dotted (inferred) | 6 | 16/16 | — · — · — | 0/0 | 0/0 | — | Hairpin | R p.359 |
| 61 | Hairpins | Dotted diminuendo | `line.staff.hairpin.diminuendo.dotted` | Dotted diminuendo | staff | Diminuendo | 2 dotted (inferred) | 6 | 16/16 | — · — · — | 0/0 | 0/0 | — | Hairpin | R p.359 |
| 62 | Hairpins | Bracketed crescendo | `line.staff.hairpin.crescendo.bracketed` | Bracketed crescendo | staff | Crescendo | 1 solid (inferred) | 4 | 50/50 | 26 Small ( · — · 31 Small ) | 0/0 | 0/0 | — | Hairpin | R p.359 |
| 63 | Hairpins | Bracketed diminuendo | `line.staff.hairpin.diminuendo.bracketed` | Bracketed diminuendo | staff | Diminuendo | 1 solid (inferred) | 4 | 50/50 | 26 Small ( · — · 31 Small ) | 0/0 | 0/0 | — | Hairpin | R p.359 |
| 64 | Guitar | Bend | `line.staff.bend` | Guitar Bend | staff | Slur | 1 solid (inferred) | 4 | 50/50 | — · — · — | 0/0 | 0/0 | — | Bend | R p.359 |
| 65 | Guitar | Vibrato | `line.staff.vibrato` | Vibrato | staff | Plain | 6 vibrato (inferred) | 0 | 50/50 | — · — · — | 0/0 | 0/0 | — | None +vibrato | R p.359 |
| 66 | Guitar | Wide vibrato | `line.staff.vibrato.wide` | Wide vibrato | staff | Plain | 7 wide vibrato (inferred) | 0 | 50/50 | — · — · — | 0/0 | 0/0 | — | None +vibrato.wide | R p.359 |
| 67 | Guitar | Vibrato bar | `line.staff.vibrato.bar` | Guitar vibrato bar | staff | Plain | 3 dashed (inferred) | 5 | 24/16 | — · — · 189 Vertical line | 0/0 | 0/0 | — | None +vibrato | R p.359 |
| 68 | Guitar | Slide | `line.staff.slide` | Guitar slide | staff | Plain | 3 dashed (inferred) | 5 | 24/16 | — · — · 189 Vertical line | 0/0 | 0/0 | — | — | R p.359 |
| 69 | Guitar | Harmonics | `line.staff.harmonics` | Guitar harmonics | staff | Plain | 3 dashed (inferred) | 5 | 24/16 | — · — · 189 Vertical line | 0/0 | 0/0 | — | None +harmonic | R p.359 |
| 70 | Guitar | Rake | `line.staff.rake` | Guitar rake | staff | Plain | 3 dashed (inferred) | 5 | 24/16 | — · — · 189 Vertical line | 0/0 | 0/0 | — | — | R p.359 |
| 71 | Guitar | Hold bend | `line.staff.bend.hold` | Guitar hold bend | staff | Plain | 3 dashed (inferred) | 5 | 24/16 | — · — · 189 Vertical line | 0/0 | 0/0 | — | — | R p.359 |
| 72 | Guitar | Artificial harmonic | `line.staff.harmonic.artificial` | Guitar artificial harmonic | staff | Plain | 3 dashed (inferred) | 5 | 24/16 | — · — · 189 Vertical line | 0/0 | 0/0 | — | None +harmonic | R p.359 |
| 73 | Guitar | Harp harmonic | `line.staff.harmonic.harp` | Guitar harp harmonic | staff | Plain | 3 dashed (inferred) | 5 | 24/16 | — · — · 189 Vertical line | 0/0 | 0/0 | — | None +harmonic | R p.359 |
| 74 | Guitar | Pinch harmonic | `line.staff.harmonic.pinch` | Guitar pinch harmonic | staff | Plain | 3 dashed (inferred) | 5 | 24/16 | — · — · 189 Vertical line | 0/0 | 0/0 | — | None +harmonic | R p.359 |
| 75 | Guitar | Touch harmonic | `line.staff.harmonic.touch` | Guitar touch harmonic | staff | Plain | 3 dashed (inferred) | 5 | 24/16 | — · — · 189 Vertical line | 0/0 | 0/0 | — | None +harmonic | R p.359 |
| 76 | Guitar | Palm mute | `line.staff.mute.palm` | Guitar palm mute | staff | Plain | 3 dashed (inferred) | 5 | 24/16 | — · — · 189 Vertical line | 0/0 | 0/0 | — | None +mute | R p.359 |
| 77 | Guitar | Pick scrape | `line.staff.pick.scrape` | Guitar pick scrape | staff | Plain | 3 dashed (inferred) | 5 | 24/16 | — · — · 189 Vertical line | 0/0 | 0/0 | — | — | R p.359 |
| 78 | Guitar | Let ring | `line.staff.letring` | Guitar let ring | staff | Plain | 3 dashed (inferred) | 5 | 24/16 | — · — · 189 Vertical line | 0/0 | 0/0 | — | — | R p.359 |
| 79 | Guitar | Guitar effect | `line.staff.guitareffect` | Guitar effect | staff | Plain | 3 dashed (inferred) | 5 | 24/16 | — · — · 189 Vertical line | 0/0 | 0/0 | — | — | R p.359 |
| 80 | Guitar | String indicator above (1) | `line.staff.string.above.1` | String indicator above (1) | staff | Plain | 1 solid (inferred) | 4 | 50/50 | 193 Circled 1 · 193 Circled 1 · — | 0/0 | 0/-40 | — | — | R p.359 |
| 81 | Guitar | String indicator below (1) | `line.staff.string.below.1` | String indicator below (1) | staff | Plain | 1 solid (inferred) | 4 | 50/50 | 193 Circled 1 · 193 Circled 1 · — | 0/0 | 0/40 | — | — | R p.359 |
| 82 | Guitar | String indicator above (2) | `line.staff.string.above.2` | String indicator above (2) | staff | Plain | 1 solid (inferred) | 4 | 50/50 | 194 Circled 2 · 194 Circled 2 · — | 0/0 | 0/-40 | — | — | R p.359 |
| 83 | Guitar | String indicator below (2) | `line.staff.string.below.2` | String indicator below (2) | staff | Plain | 1 solid (inferred) | 4 | 50/50 | 194 Circled 2 · 194 Circled 2 · — | 0/0 | 0/40 | — | — | R p.359 |
| 84 | Guitar | String indicator above (3) | `line.staff.string.above.3` | String indicator above (3) | staff | Plain | 1 solid (inferred) | 4 | 50/50 | 195 Circled 3 · 195 Circled 3 · — | 0/0 | 0/-40 | — | — | R p.359 |
| 85 | Guitar | String indicator below (3) | `line.staff.string.below.3` | String indicator below (3) | staff | Plain | 1 solid (inferred) | 4 | 50/50 | 195 Circled 3 · 195 Circled 3 · — | 0/0 | 0/40 | — | — | R p.359 |
| 86 | Guitar | String indicator above (4) | `line.staff.string.above.4` | String indicator above (4) | staff | Plain | 1 solid (inferred) | 4 | 50/50 | 196 Circled 4 · 196 Circled 4 · — | 0/0 | 0/-40 | — | — | R p.359 |
| 87 | Guitar | String indicator below (4) | `line.staff.string.below.4` | String indicator below (4) | staff | Plain | 1 solid (inferred) | 4 | 50/50 | 196 Circled 4 · 196 Circled 4 · — | 0/0 | 0/40 | — | — | R p.359 |
| 88 | Guitar | String indicator above (5) | `line.staff.string.above.5` | String indicator above (5) | staff | Plain | 1 solid (inferred) | 4 | 50/50 | 197 Circled 5 · 197 Circled 5 · — | 0/0 | 0/-40 | — | — | R p.359 |
| 89 | Guitar | String indicator below (5) | `line.staff.string.below.5` | String indicator below (5) | staff | Plain | 1 solid (inferred) | 4 | 50/50 | 197 Circled 5 · 197 Circled 5 · — | 0/0 | 0/40 | — | — | R p.359 |
| 90 | Guitar | String indicator above (6) | `line.staff.string.above.6` | String indicator above (6) | staff | Plain | 1 solid (inferred) | 4 | 50/50 | 198 Circled 6 · 198 Circled 6 · — | 0/0 | 0/-40 | — | — | R p.359 |
| 91 | Guitar | String indicator below (6) | `line.staff.string.below.6` | String indicator below (6) | staff | Plain | 1 solid (inferred) | 4 | 50/50 | 198 Circled 6 · 198 Circled 6 · — | 0/0 | 0/40 | — | — | R p.359 |
| 92 | Guitar | String indicator above (7) | `line.staff.string.above.7` | String indicator above (7) | staff | Plain | 1 solid (inferred) | 4 | 50/50 | 199 Circled 7 · 199 Circled 7 · — | 0/0 | 0/-40 | — | — | R p.359 |
| 93 | Guitar | String indicator below (7) | `line.staff.string.below.7` | String indicator below (7) | staff | Plain | 1 solid (inferred) | 4 | 50/50 | 199 Circled 7 · 199 Circled 7 · — | 0/0 | 0/40 | — | — | R p.359 |
| 94 | Guitar | String indicator above (8) | `line.staff.string.above.8` | String indicator above (8) | staff | Plain | 1 solid (inferred) | 4 | 50/50 | 200 Circled 8 · 200 Circled 8 · — | 0/0 | 0/-40 | — | — | R p.359 |
| 95 | Guitar | String indicator below (8) | `line.staff.string.below.8` | String indicator below (8) | staff | Plain | 1 solid (inferred) | 4 | 50/50 | 200 Circled 8 · 200 Circled 8 · — | 0/0 | 0/40 | — | — | R p.359 |
| 96 | Brackets | Vertical bracket | `line.staff.bracket.vertical` | Vertical bracket | staff | Plain | 1 solid (inferred) | 5 | 50/50 | — · — · — | 0/0 | -32/-32 | — | — | R p.359 |
| 97 | Brackets | Vertical bracket 2 | `line.staff.bracket.vertical.2` | Vertical bracket 2 | staff | Plain | 1 solid (inferred) | 5 | 50/50 | — · — · — | 0/0 | 32/32 | — | — | R p.359 |
| 98 | Brackets | Bracket above (start) | `line.staff.bracket.above.start` | Bracket above (start) | staff | Plain | 1 solid (inferred) | 4 | 50/50 | — · — · — | 0/0 | -40/0 | — | — | R p.359 |
| 99 | Brackets | Bracket above | `line.staff.bracket.above` | Bracket above | staff | Plain | 1 solid (inferred) | 4 | 50/50 | — · — · — | 0/0 | -40/-40 | — | — | R p.359 |
| 100 | Brackets | Bracket above (end) | `line.staff.bracket.above.end` | Bracket above (end) | staff | Plain | 1 solid (inferred) | 4 | 50/50 | — · — · — | 0/0 | 0/-40 | — | — | R p.359 |
| 101 | Brackets | Bracket below (start) | `line.staff.bracket.below.start` | Bracket below (start) | staff | Plain | 1 solid (inferred) | 4 | 50/50 | — · — · — | 0/0 | 40/0 | — | — | R p.359 |
| 102 | Brackets | Bracket below | `line.staff.bracket.below` | Bracket below | staff | Plain | 1 solid (inferred) | 4 | 50/50 | — · — · — | 0/0 | 40/40 | — | — | R p.359 |
| 103 | Brackets | Bracket below (end) | `line.staff.bracket.below.end` | Bracket below (end) | staff | Plain | 1 solid (inferred) | 4 | 50/50 | — · — · — | 0/0 | 0/40 | — | — | R p.359 |
| 104 | Lines | Line | `line.staff.plain` | Line | staff | Plain | 1 solid (inferred) | 5 | 50/50 | — · — · — | 0/0 | 0/0 | — | — | R p.359 |
| 105 | Lines | Beam | `line.staff.beam` | Beam | staff | Beam | 1 solid (inferred) | 5 | 50/50 | — · — · — | 0/0 | 0/0 | — | — | R p.359 |
| 106 | Lines | Vertical line | `line.staff.vertical` | Vertical line | staff | Plain | 1 solid (inferred) | 5 | 50/50 | — · — · — | 0/0 | 0/0 | — | — | R p.359 |
| 107 | Lines | Vertical dashed line | `line.staff.dashed.vertical` | Vertical dashed line | staff | Plain | 3 dashed (inferred) | 5 | 24/16 | — · — · — | 0/0 | 0/0 | — | — | R p.359 |
| 108 | Lines | Dashed line | `line.staff.dashed` | Dashed line | staff | Plain | 3 dashed (inferred) | 5 | 24/16 | — · — · — | 0/0 | 0/0 | — | — | R p.359 |
| 109 | Lines | Dashed system line | `line.system.dashed` | Dashed system line | system | RepeatTimeLine | 3 dashed (inferred) | 5 | 16/48 | — · — · — | 0/0 | 0/0 | 3 | — | R p.359 |
| 110 | Lines | Wide dashed system line | `line.system.dashed.wide` | Wide dashed system line | system | RepeatTimeLine | 3 dashed (inferred) | 5 | 16/88 | — · — · — | 0/0 | 0/0 | 3 | — | R p.359 |
| 111 | Lines | Dotted line | `line.staff.dotted` | Dotted line | staff | Plain | 2 dotted (inferred) | 6 | 24/13 | — · — · — | 0/0 | 0/0 | — | — | R p.359 |
| 112 | Lines | Box | `line.staff.box` | Box | staff | Box | 1 solid (inferred) | 5 | 50/50 | — · — · — | 0/0 | 0/0 | — | — | R p.359 |
| 113 | Arrows | Vertical arrow (2) | `line.staff.arrow.black.vertical` | Vertical arrow (2) | staff | Plain | 1 solid (inferred) | 5 | 50/50 | — · — · — | 0/1 | 0/0 | — | — | R p.359 |
| 114 | Arrows | Arrow | `line.staff.arrow.black.right` | Arrow | staff | Plain | 1 solid (inferred) | 5 | 50/50 | — · — · — | 0/1 | 0/0 | — | — | R p.359 |
| 115 | Arrows | Double arrow | `line.staff.arrow.black.right.left` | Double arrow | staff | Plain | 1 solid (inferred) | 5 | 50/50 | — · — · — | 1/1 | 0/0 | — | — | R p.359 |
| 116 | Arrows | Dashed arrow | `line.staff.arrow.black.right.dashed` | Dashed arrow | staff | Plain | 3 dashed (inferred) | 5 | 24/16 | — · — · — | 0/1 | 0/0 | — | — | R p.359 |
| 117 | Arrows | Vertical arrow | `line.staff.arrow.white.vertical` | Vertical arrow | staff | Plain | 1 solid (inferred) | 5 | 50/50 | — · — · — | 0/2 | 0/0 | — | — | R p.359 |
| 118 | Arrows | White arrow | `line.staff.arrow.white.right` | White arrow | staff | Plain | 1 solid (inferred) | 5 | 50/50 | — · — · — | 0/2 | 0/0 | — | — | R p.359 |
| 119 | Arrows | Double white arrow | `line.staff.arrow.white.right.left` | Double white arrow | staff | Plain | 1 solid (inferred) | 5 | 50/50 | — · — · — | 2/2 | 0/0 | — | — | R p.359 |
| 120 | Arrows | Dashed white arrow | `line.staff.arrow.white.right.dashed` | Dashed white arrow | staff | Plain | 3 dashed (inferred) | 5 | 24/16 | — · — · — | 0/2 | 0/0 | — | — | R p.359 |
| 121 | Arrows | Tempo change (arrow right) | `line.system.tempo.arrowright` | Tempo change (arrow right) | system | RepeatTimeLine | 1 solid (inferred) | 8 | 24/96 | — · — · — | 0/3 | 0/0 | 3 | — | R p.359 |
| 122 | Arpeggios | Arpeggio | `line.staff.arpeggio` | Arpeggio | staff | Arpeggio | 5 arpeggio wiggle (inferred) | 1 | 50/50 | — · — · — | 0/0 | 0/0 | — | Spread 1:80 | R p.359 |
| 123 | Arpeggios | Arpeggio up | `line.staff.arpeggio.up` | Arpeggio up | staff | Arpeggio | 5 arpeggio wiggle (inferred) | 6 | 50/50 | — · — · — | 0/1 | 0/0 | — | Spread 1:80 | R p.359 |
| 124 | Arpeggios | Arpeggio down | `line.staff.arpeggio.down` | Arpeggio down | staff | Arpeggio | 5 arpeggio wiggle (inferred) | 6 | 50/50 | — · — · — | 0/1 | 0/0 | — | Spread 0:80 | R p.359 |
| 125 | Viennese | Hauptstimme | `line.staff.hauptstimme` | Hauptstimme | staff | Plain | 2 dotted (inferred) | 0 | 0/31968 | 400 Principal part · — · 403 End thick bracket | 0/0 | 0/-40 | — | — | R p.359 |
| 126 | Viennese | Nebenstimme | `line.staff.nebenstimme` | Nebenstimme | staff | Plain | 2 dotted (inferred) | 0 | 0/31968 | 401 Secondary part · — · 403 End thick bracket | 0/0 | 0/-40 | — | — | R p.359 |
| 127 | (not in gallery) | — | `line.staff.arrow` | Unused 2 | staff | Plain | 1 solid (inferred) | 5 | 50/50 | — · — · — | 0/1 | 0/0 | — | — | R p.359 |
| 128 | (not in gallery) | — | `line.staff.gliss.slide` | Slide | staff | Plain | 1 solid (inferred) | 5 | 50/50 | — · — · — | 0/0 | 0/0 | — | Gliss | R p.359 |
| 129 | (not in gallery) | — | `line.staff.lyric` | Lyric line | staff | Lyric | 1 solid (inferred) | 3 | 50/50 | — · — · — | 0/0 | 0/0 | — | — | R p.359 |
| 130 | (not in gallery) | — | `line.staff.tie` | Tie | staff | Slur | 1 solid (inferred) | 1 | 50/50 | — · — · — | 0/0 | 0/0 | — | — | R p.359 |
| 131 | (not in gallery) | — | `line.staff.tuplet` | Tuplet | staff | Tuplet | 1 solid (inferred) | 4 | 50/50 | — · — · — | 0/0 | 32/32 | — | — | R p.359 |

**Edit Line dialog labels (Q `LINESTYLEDIALOG`, alphabetical):** Dash · Gap · Right of symbols/text · Style · Width · Arrow · Cap: · Continuation · Edit... · End · Hook · Horizontal · Line · None · Name: · Smooth on screen · Select... · spaces up · spaces · spaces right · Start · Symbol · Text. **Line caption dialog (Q `LINESTYLECAPTIONDIALOG`):** Centered Text · Draw on first system only · Text: · Text style: · spaces right · spaces up.

## 3. Symbols (944 slots in 37 categories)

Gallery **Notations > Symbols > Symbol** (shortcut **Z**); **Edit Symbols** via the dialog launcher (R p.378-R p.387). Index = SIF slot number (also used by ManuScript; category start indices match the *ManuScript* `...Symbols` constants, M p.197-198). *Char* = code in the legacy music font; *Unicode* = private-use code point used by Opus (U+F0xx = font char + 0xF000), **not SMuFL**. *Attach* = DefaultAttachment (0 = staff, 1 = system, inferred from Segno/Coda = 1). Slots named "(unused)" or empty exist but hold no glyph.

### 3.1 Categories (S; Ribbon gallery shows the same names, G)

| # | Category | Start index | End index | Slots | Named slots | Ref |
|---|---|---|---|---|---|---|
| 1 | Repeats | 0 | 15 | 16 | 14 | R p.378 |
| 2 | General | 16 | 31 | 16 | 16 | R p.378 |
| 3 | Ornaments | 32 | 47 | 16 | 15 | R p.378 |
| 4 | Keyboard | 48 | 63 | 16 | 8 | R p.378 |
| 5 | Percussion | 64 | 79 | 16 | 15 | R p.378 |
| 6 | ...drums | 80 | 95 | 16 | 15 | R p.378 |
| 7 | ...metallic | 96 | 111 | 16 | 15 | R p.378 |
| 8 | ...others | 112 | 127 | 16 | 16 | R p.378 |
| 9 | ...beaters | 128 | 159 | 32 | 28 | R p.378 |
| 10 | ...techniques | 160 | 175 | 16 | 16 | R p.378 |
| 11 | Guitar | 176 | 207 | 32 | 27 | R p.378 |
| 12 | Articulation | 208 | 255 | 48 | 48 | R p.378 |
| 13 | Accidentals | 256 | 287 | 32 | 32 | R p.378 |
| 14 | Notes | 288 | 319 | 32 | 31 | R p.378 |
| 15 | Noteheads | 320 | 367 | 48 | 48 | R p.378 |
| 16 | Rests | 368 | 399 | 32 | 21 | R p.378 |
| 17 | Conductor | 400 | 415 | 16 | 16 | R p.378 |
| 18 | Clefs | 416 | 447 | 32 | 28 | R p.378 |
| 19 | Octaves | 448 | 463 | 16 | 14 | R p.378 |
| 20 | Layout Marks | 464 | 479 | 16 | 14 | R p.378 |
| 21 | Techniques | 480 | 495 | 16 | 16 | R p.378 |
| 22 | Accordion | 496 | 559 | 64 | 47 | R p.378 |
| 23 | Handbells | 560 | 575 | 16 | 14 | R p.378 |
| 24 | More ornaments | 576 | 639 | 64 | 55 | R p.378 |
| 25 | Arrows | 640 | 671 | 32 | 24 | R p.378 |
| 26 | Clusters | 672 | 687 | 16 | 15 | R p.378 |
| 27 | More techniques | 688 | 703 | 16 | 8 | R p.378 |
| 28 | More clefs | 704 | 719 | 16 | 12 | R p.378 |
| 29 | Round noteheads | 720 | 751 | 32 | 31 | R p.378 |
| 30 | More accidentals | 752 | 767 | 16 | 9 | R p.378 |
| 31 | Special stems | 768 | 783 | 16 | 11 | R p.378 |
| 32 | More conductor | 784 | 799 | 16 | 8 | R p.378 |
| 33 | Prolations | 800 | 815 | 16 | 15 | R p.378 |
| 34 | Miscellaneous | 816 | 831 | 16 | 4 | R p.378 |
| 35 | Brackets | 832 | 863 | 32 | 18 | R p.378 |
| 36 | Note names | 864 | 927 | 64 | 63 | R p.378 |
| 37 | User-defined | 928 | 943 | 16 | 0 | R p.378 |

Ribbon Symbols gallery category order (G): Common · Ornaments · More ornaments · Percussion · ...drums · ...metallic · ...others · ...beaters · ...techniques · Conductor · Techniques · More techniques · Special stems · Keyboard · Guitar · Accordion · Handbells · Repeats · General · Miscellaneous · Arrows · Clusters · Prolations · Brackets · Clefs · More clefs · Articulation · Accidentals · More accidentals · Notes · Noteheads · Round noteheads · Rests · Octaves · Layout marks · Note names (the gallery adds "Used" in score: `SYMBOLS_GALLERY_USED_IN_SCORE_CATEGORY_CAPTION`).

### 3.2 Repeats (0-15)

| Index | Name (S) | Char | Unicode | Text style | Attach | Playback (S) |
|---|---|---|---|---|---|---|
| 0 | 'No symbol' (leave empty) | 0 | — | `text.staff.symbol.common` | 0 | — |
| 1 | Segno | 37 | U+F025 | `text.staff.symbol.common` | 1 | — |
| 2 | Coda | 222 | U+F0DE | `text.staff.symbol.common` | 1 | — |
| 3 | Serpent 1 | 167 | U+F0A7 | `text.staff.symbol.special` | 0 | — |
| 4 | Serpent 2 | 168 | U+F0A8 | `text.staff.symbol.special` | 0 | — |
| 5 | Repeat beat | 63 | U+F03F | `text.staff.symbol.special` | 0 | — |
| 6 | Repeat bar | 212 | U+F0D4 | `text.staff.symbol.common` | 0 | — |
| 7 | Repeat 2 bars | 165 | U+F0A5 | `text.staff.symbol.special` | 0 | — |
| 8 | Repeat 4 bars | 173 | U+F0AD | `text.staff.symbol.special` | 0 | — |
| 9 | Barline | 147 | U+F093 | `text.staff.symbol.special` | 0 | — |
| 10 | Start repeat barline | 146 | U+F092 | `text.staff.symbol.special` | 0 | — |
| 11 | End repeat barline | 148 | U+F094 | `text.staff.symbol.special` | 0 | — |
| 12 | Final barline | 148 | U+F094 | `text.staff.symbol.special` | 0 | — |
| 13 | Segno | 115 | U+F073 | `text.staff.symbol.special` | 1 | — |
| 14 | Coda | 114 | U+F072 | `text.staff.symbol.special` | 1 | — |
| 15 | — | 0 | — | `text.staff.symbol.common` | 0 | — |

### 3.3 General (16-31)

| Index | Name (S) | Char | Unicode | Text style | Attach | Playback (S) |
|---|---|---|---|---|---|---|
| 16 | Do not photocopy | 124 | U+F07C | `text.staff.symbol.special` | 0 | — |
| 17 | Circle | 193 | U+F0C1 | `text.staff.symbol.special` | 0 | — |
| 18 | ( | 60 | U+F03C | `text.staff.symbol.special` | 0 | — |
| 19 | ) | 62 | U+F03E | `text.staff.symbol.special` | 0 | — |
| 20 | { | 123 | U+F07B | `text.staff.symbol.special` | 0 | — |
| 21 | } | 125 | U+F07D | `text.staff.symbol.special` | 0 | — |
| 22 | Bracket top | 161 | U+F0A1 | `text.staff.symbol.special` | 0 | — |
| 23 | Bracket bottom | 162 | U+F0A2 | `text.staff.symbol.special` | 0 | — |
| 24 | End bracket top | 159 | U+F09F | `text.staff.symbol.special` | 0 | — |
| 25 | End bracket bottom | 160 | U+F0A0 | `text.staff.symbol.special` | 0 | — |
| 26 | Small ( | 58 | U+F03A | `text.staff.symbol.special` | 0 | — |
| 27 | System divider | 61 | U+F03D | `text.staff.symbol.special` | 0 | — |
| 28 | Common time | 99 | U+F063 | `text.staff.symbol.common` | 0 | — |
| 29 | Alla breve | 67 | U+F043 | `text.staff.symbol.common` | 0 | — |
| 30 | Lyric hyphen | 183 | U+F0B7 | `text.staff.symbol.special` | 0 | — |
| 31 | Small ) | 59 | U+F03B | `text.staff.symbol.special` | 0 | — |

### 3.4 Ornaments (32-47)

| Index | Name (S) | Char | Unicode | Text style | Attach | Playback (S) |
|---|---|---|---|---|---|---|
| 32 | Trill | 217 | U+F0D9 | `text.staff.symbol.common` | 0 | Ornament 3:0 |
| 33 | (Trill) | 0 | — | `text.staff.symbol.common` | 0 | Ornament 3:0 |
| 34 | Trill segment (internal) | 126 | U+F07E | `text.staff.symbol.common` | 0 | — |
| 35 | Arpeggio segment (internal) | 184 | U+F0B8 | `text.staff.symbol.special` | 0 | — |
| 36 | Inverted mordent | 109 | U+F06D | `text.staff.symbol.common` | 0 | Ornament 0:0 |
| 37 | Mordent | 77 | U+F04D | `text.staff.symbol.common` | 0 | Ornament 0:1 |
| 38 | Turn | 84 | U+F054 | `text.staff.symbol.common` | 0 | Ornament 2:1 |
| 39 | Inverted turn | 166 | U+F0A6 | `text.staff.symbol.special` | 0 | Ornament 2:0 |
| 40 | Reversed turn | 169 | U+F0A9 | `text.staff.symbol.special` | 0 | Ornament 2:0 |
| 41 | Inverted triple mordent | 181 | U+F0B5 | `text.staff.symbol.common` | 0 | — |
| 42 | Triple mordent | 166 | U+F0A6 | `text.staff.symbol.special` | 0 | — |
| 43 | Mordent 2 | 186 | U+F0BA | `text.staff.symbol.special` | 0 | Ornament 0:1 |
| 44 | Triple mordent 2 | 179 | U+F0B3 | `text.staff.symbol.special` | 0 | — |
| 45 | Triple mordent 3 | 180 | U+F0B4 | `text.staff.symbol.special` | 0 | — |
| 46 | C ornament | 207 | U+F0CF | `text.staff.symbol.special` | 0 | — |
| 47 | — | 0 | — | `text.staff.symbol.common` | 0 | — |

### 3.5 Keyboard (48-63)

| Index | Name (S) | Char | Unicode | Text style | Attach | Playback (S) |
|---|---|---|---|---|---|---|
| 48 | Pedal | 161 | U+F0A1 | `text.staff.symbol.common` | 0 | — |
| 49 | Pedal P | 163 | U+F0A3 | `text.staff.symbol.special` | 0 | — |
| 50 | Pedal up | 42 | U+F02A | `text.staff.symbol.common` | 0 | — |
| 51 | Lift pedal | 191 | U+F0BF | `text.staff.symbol.special` | 0 | — |
| 52 | Heel 1 | 78 | U+F04E | `text.staff.symbol.special` | 0 | — |
| 53 | Heel 2 | 77 | U+F04D | `text.staff.symbol.special` | 0 | — |
| 54 | Toe 1 | 109 | U+F06D | `text.staff.symbol.special` | 0 | — |
| 55 | Toe 2 | 110 | U+F06E | `text.staff.symbol.special` | 0 | — |
| 56 | — | 0 | — | `text.staff.symbol.common` | 0 | — |
| 57 | — | 0 | — | `text.staff.symbol.common` | 0 | — |
| 58 | — | 0 | — | `text.staff.symbol.common` | 0 | — |
| 59 | — | 0 | — | `text.staff.symbol.common` | 0 | — |
| 60 | — | 0 | — | `text.staff.symbol.common` | 0 | — |
| 61 | — | 0 | — | `text.staff.symbol.common` | 0 | — |
| 62 | — | 0 | — | `text.staff.symbol.common` | 0 | — |
| 63 | — | 0 | — | `text.staff.symbol.common` | 0 | — |

### 3.6 Percussion (64-79)

| Index | Name (S) | Char | Unicode | Text style | Attach | Playback (S) |
|---|---|---|---|---|---|---|
| 64 | Glockenspiel | 169 | U+F0A9 | `text.staff.symbol.percussion` | 0 | — |
| 65 | Marimba | 181 | U+F0B5 | `text.staff.symbol.percussion` | 0 | — |
| 66 | Vibraphone | 195 | U+F0C3 | `text.staff.symbol.percussion` | 0 | — |
| 67 | Xylophone | 197 | U+F0C5 | `text.staff.symbol.percussion` | 0 | — |
| 68 | Timpani | 160 | U+F0A0 | `text.staff.symbol.percussion` | 0 | — |
| 69 | Tubular bells | 210 | U+F0D2 | `text.staff.symbol.percussion` | 0 | — |
| 70 | Crotales | 141 | U+F08D | `text.staff.symbol.percussion` | 0 | — |
| 71 | Slide whistle | 252 | U+F0FC | `text.staff.symbol.percussion` | 0 | — |
| 72 | Bell of cymbal | 243 | U+F0F3 | `text.staff.symbol.percussion` | 0 | — |
| 73 | Edge of cymbal | 244 | U+F0F4 | `text.staff.symbol.percussion` | 0 | — |
| 74 | Stick shot | 144 | U+F090 | `text.staff.symbol.percussion` | 0 | — |
| 75 | Scrape from center to edge | 145 | U+F091 | `text.staff.symbol.percussion` | 0 | — |
| 76 | On rim | 146 | U+F092 | `text.staff.symbol.percussion` | 0 | — |
| 77 | Slide brush on gong | 147 | U+F093 | `text.staff.symbol.percussion` | 0 | — |
| 78 | Buzz roll | 55 | U+F037 | `text.staff.symbol.percussion` | 0 | None +buzz roll |
| 79 | — | 0 | — | `text.staff.symbol.percussion` | 0 | — |

### 3.7 ...drums (80-95)

| Index | Name (S) | Char | Unicode | Text style | Attach | Playback (S) |
|---|---|---|---|---|---|---|
| 80 | Snare drum | 167 | U+F0A7 | `text.staff.symbol.percussion` | 0 | None +snares on |
| 81 | Snare drum, snares off | 234 | U+F0EA | `text.staff.symbol.percussion` | 0 | None -snares on |
| 82 | Military snare drum | 229 | U+F0E5 | `text.staff.symbol.percussion` | 0 | — |
| 83 | Bass drum | 186 | U+F0BA | `text.staff.symbol.percussion` | 0 | — |
| 84 | Bass drum on its side | 245 | U+F0F5 | `text.staff.symbol.percussion` | 0 | — |
| 85 | Bongos | 175 | U+F0AF | `text.staff.symbol.percussion` | 0 | — |
| 86 | Tom-tom | 191 | U+F0BF | `text.staff.symbol.percussion` | 0 | — |
| 87 | Wood block | 183 | U+F0B7 | `text.staff.symbol.percussion` | 0 | — |
| 88 | Tambourine | 129 | U+F081 | `text.staff.symbol.percussion` | 0 | — |
| 89 | Timbales | 246 | U+F0F6 | `text.staff.symbol.percussion` | 0 | — |
| 90 | Slit drum | 215 | U+F0D7 | `text.staff.symbol.percussion` | 0 | — |
| 91 | Conga | 182 | U+F0B6 | `text.staff.symbol.percussion` | 0 | — |
| 92 | Log drum | 212 | U+F0D4 | `text.staff.symbol.percussion` | 0 | — |
| 93 | Temple blocks | 227 | U+F0E3 | `text.staff.symbol.percussion` | 0 | — |
| 94 | Tenor drum | 247 | U+F0F7 | `text.staff.symbol.percussion` | 0 | — |
| 95 | — | 0 | — | `text.staff.symbol.percussion` | 0 | — |

### 3.8 ...metallic (96-111)

| Index | Name (S) | Char | Unicode | Text style | Attach | Playback (S) |
|---|---|---|---|---|---|---|
| 96 | Crash cymbals | 231 | U+F0E7 | `text.staff.symbol.percussion` | 0 | — |
| 97 | Suspended cymbal | 180 | U+F0B4 | `text.staff.symbol.percussion` | 0 | — |
| 98 | Hi-hat | 250 | U+F0FA | `text.staff.symbol.percussion` | 0 | — |
| 99 | Sizzle cymbal | 189 | U+F0BD | `text.staff.symbol.percussion` | 0 | — |
| 100 | Tam-tam | 255 | U+F0FF | `text.staff.symbol.percussion` | 0 | — |
| 101 | Gong | 253 | U+F0FD | `text.staff.symbol.percussion` | 0 | — |
| 102 | Gong with button | 236 | U+F0EC | `text.staff.symbol.percussion` | 0 | — |
| 103 | Triangle | 140 | U+F08C | `text.staff.symbol.percussion` | 0 | — |
| 104 | Sleigh bells | 241 | U+F0F1 | `text.staff.symbol.percussion` | 0 | — |
| 105 | Cow bell | 198 | U+F0C6 | `text.staff.symbol.percussion` | 0 | — |
| 106 | Almglocken | 206 | U+F0CE | `text.staff.symbol.percussion` | 0 | — |
| 107 | Anvil | 199 | U+F0C7 | `text.staff.symbol.percussion` | 0 | — |
| 108 | Bell plate | 207 | U+F0CF | `text.staff.symbol.percussion` | 0 | — |
| 109 | Brake drum | 172 | U+F0AC | `text.staff.symbol.percussion` | 0 | — |
| 110 | Flexatone | 196 | U+F0C4 | `text.staff.symbol.percussion` | 0 | — |
| 111 | — | 0 | — | `text.staff.symbol.percussion` | 0 | — |

### 3.9 ...others (112-127)

| Index | Name (S) | Char | Unicode | Text style | Attach | Playback (S) |
|---|---|---|---|---|---|---|
| 112 | Maracas | 168 | U+F0A8 | `text.staff.symbol.percussion` | 0 | — |
| 113 | Cabasa | 130 | U+F082 | `text.staff.symbol.percussion` | 0 | — |
| 114 | Claves | 251 | U+F0FB | `text.staff.symbol.percussion` | 0 | — |
| 115 | Guiro | 239 | U+F0EF | `text.staff.symbol.percussion` | 0 | — |
| 116 | Ratchet | 171 | U+F0AB | `text.staff.symbol.percussion` | 0 | — |
| 117 | Whip | 238 | U+F0EE | `text.staff.symbol.percussion` | 0 | — |
| 118 | Lion's roar | 228 | U+F0E4 | `text.staff.symbol.percussion` | 0 | — |
| 119 | Bird whistle | 242 | U+F0F2 | `text.staff.symbol.percussion` | 0 | — |
| 120 | Siren | 184 | U+F0B8 | `text.staff.symbol.percussion` | 0 | — |
| 121 | Wind machine | 213 | U+F0D5 | `text.staff.symbol.percussion` | 0 | — |
| 122 | Thundersheet | 240 | U+F0F0 | `text.staff.symbol.percussion` | 0 | — |
| 123 | Police whistle | 194 | U+F0C2 | `text.staff.symbol.percussion` | 0 | — |
| 124 | Pistol shot | 185 | U+F0B9 | `text.staff.symbol.percussion` | 0 | — |
| 125 | Sand blocks | 211 | U+F0D3 | `text.staff.symbol.percussion` | 0 | — |
| 126 | Car horn | 200 | U+F0C8 | `text.staff.symbol.percussion` | 0 | — |
| 127 | Wind chimes (glass) | 235 | U+F0EB | `text.staff.symbol.percussion` | 0 | — |

### 3.10 ...beaters (128-159)

| Index | Name (S) | Char | Unicode | Text style | Attach | Playback (S) |
|---|---|---|---|---|---|---|
| 128 | Soft xylophone stick | 193 | U+F0C1 | `text.staff.symbol.percussion` | 0 | — |
| 129 | Medium xylophone stick | 170 | U+F0AA | `text.staff.symbol.percussion` | 0 | — |
| 130 | Hard xylophone stick | 163 | U+F0A3 | `text.staff.symbol.percussion` | 0 | — |
| 131 | Wood xylophone stick | 162 | U+F0A2 | `text.staff.symbol.percussion` | 0 | — |
| 132 | Soft timpani stick | 33 | U+F021 | `text.staff.symbol.percussion` | 0 | — |
| 133 | Medium timpani stick | 64 | U+F040 | `text.staff.symbol.percussion` | 0 | — |
| 134 | Hard timpani stick | 35 | U+F023 | `text.staff.symbol.percussion` | 0 | — |
| 135 | Wood timpani stick | 36 | U+F024 | `text.staff.symbol.percussion` | 0 | — |
| 136 | Soft bass drum stick | 94 | U+F05E | `text.staff.symbol.percussion` | 0 | — |
| 137 | Medium bass drum stick | 38 | U+F026 | `text.staff.symbol.percussion` | 0 | — |
| 138 | Hard bass drum stick | 42 | U+F02A | `text.staff.symbol.percussion` | 0 | — |
| 139 | Double bass drum stick | 40 | U+F028 | `text.staff.symbol.percussion` | 0 | — |
| 140 | Soft yarn beater | 218 | U+F0DA | `text.staff.symbol.percussion` | 0 | — |
| 141 | Medium yarn beater | 219 | U+F0DB | `text.staff.symbol.percussion` | 0 | — |
| 142 | Hard yarn beater | 220 | U+F0DC | `text.staff.symbol.percussion` | 0 | — |
| 143 | Percussion symbol outline | 65 | U+F041 | `text.staff.symbol.percussion` | 0 | — |
| 144 | Snare sticks | 164 | U+F0A4 | `text.staff.symbol.percussion` | 0 | — |
| 145 | Jazz sticks | 166 | U+F0A6 | `text.staff.symbol.percussion` | 0 | — |
| 146 | Triangle beater | 41 | U+F029 | `text.staff.symbol.percussion` | 0 | — |
| 147 | Brushes | 165 | U+F0A5 | `text.staff.symbol.percussion` | 0 | — |
| 148 | ? | 176 | U+F0B0 | `text.staff.symbol.percussion` | 0 | — |
| 149 | Guiro scraper | 95 | U+F05F | `text.staff.symbol.percussion` | 0 | — |
| 150 | Bow | 208 | U+F0D0 | `text.staff.symbol.percussion` | 0 | — |
| 151 | Mallet | 37 | U+F025 | `text.staff.symbol.percussion` | 0 | — |
| 152 | Hand | 187 | U+F0BB | `text.staff.symbol.percussion` | 0 | — |
| 153 | Finger nails | 188 | U+F0BC | `text.staff.symbol.percussion` | 0 | — |
| 154 | Coin | 221 | U+F0DD | `text.staff.symbol.percussion` | 0 | — |
| 155 | Drum stick | 54 | U+F036 | `text.staff.symbol.percussion` | 0 | — |
| 156 | — | 0 | — | `text.staff.symbol.percussion` | 0 | — |
| 157 | — | 0 | — | `text.staff.symbol.percussion` | 0 | — |
| 158 | — | 0 | — | `text.staff.symbol.percussion` | 0 | — |
| 159 | — | 0 | — | `text.staff.symbol.percussion` | 0 | — |

### 3.11 ...techniques (160-175)

| Index | Name (S) | Char | Unicode | Text style | Attach | Playback (S) |
|---|---|---|---|---|---|---|
| 160 | Closed / rim shot | 43 | U+F02B | `text.staff.symbol.percussion` | 0 | — |
| 161 | Half open | 177 | U+F0B1 | `text.staff.symbol.percussion` | 0 | — |
| 162 | Open | 248 | U+F0F8 | `text.staff.symbol.percussion` | 0 | — |
| 163 | Damp | 201 | U+F0C9 | `text.staff.symbol.percussion` | 0 | — |
| 164 | Damp 2 | 80 | U+F050 | `text.staff.symbol.noteheads.special` | 0 | — |
| 165 | Damp 3 | 81 | U+F051 | `text.staff.symbol.noteheads.special` | 0 | None +damp |
| 166 | Damp 4 | 113 | U+F071 | `text.staff.symbol.noteheads.special` | 0 | — |
| 167 | Rim shot (on stem) | 254 | U+F0FE | `text.staff.symbol.percussion` | 0 | — |
| 168 | Center | 179 | U+F0B3 | `text.staff.symbol.percussion` | 0 | — |
| 169 | Center 2 | 62 | U+F03E | `text.staff.symbol.percussion` | 0 | — |
| 170 | Rim | 178 | U+F0B2 | `text.staff.symbol.percussion` | 0 | — |
| 171 | Rim 2 | 60 | U+F03C | `text.staff.symbol.percussion` | 0 | — |
| 172 | Normal position | 63 | U+F03F | `text.staff.symbol.percussion` | 0 | — |
| 173 | Circular motion | 222 | U+F0DE | `text.staff.symbol.percussion` | 0 | — |
| 174 | Circular motion 2 | 0 | — | `text.staff.symbol.percussion` | 0 | — |
| 175 | Independent roll | 56 | U+F038 | `text.staff.symbol.percussion` | 0 | — |

### 3.12 Guitar (176-207)

| Index | Name (S) | Char | Unicode | Text style | Attach | Playback (S) |
|---|---|---|---|---|---|---|
| 176 | 3 string frame | 67 | U+F043 | `text.staff.symbol.noteheads.special` | 0 | — |
| 177 | 3 string frame 2 | 99 | U+F063 | `text.staff.symbol.noteheads.special` | 0 | — |
| 178 | 4 string frame | 68 | U+F044 | `text.staff.symbol.noteheads.special` | 0 | — |
| 179 | 4 stsring frame 2 | 100 | U+F064 | `text.staff.symbol.noteheads.special` | 0 | — |
| 180 | 5 string frame | 187 | U+F0BB | `text.staff.symbol.special` | 0 | — |
| 181 | 5 string frame 2 | 185 | U+F0B9 | `text.staff.symbol.special` | 0 | — |
| 182 | 6 string frame | 235 | U+F0EB | `text.staff.symbol.special` | 0 | — |
| 183 | 6 string frame 2 | 182 | U+F0B6 | `text.staff.symbol.special` | 0 | — |
| 184 | Stopped string | 170 | U+F0AA | `text.staff.symbol.special` | 0 | — |
| 185 | Open string | 171 | U+F0AB | `text.staff.symbol.special` | 0 | — |
| 186 | Silent string | 172 | U+F0AC | `text.staff.symbol.special` | 0 | — |
| 187 | Guitar vibrato bar scoop | 155 | U+F09B | `text.staff.symbol.special` | 0 | — |
| 188 | Guitar vibrato bar dip | 156 | U+F09C | `text.staff.symbol.special` | 0 | — |
| 189 | Vertical line | 192 | U+F0C0 | `text.staff.symbol.special` | 0 | — |
| 190 | Vibrato segment (internal) | 234 | U+F0EA | `text.staff.symbol.special` | 0 | — |
| 191 | Wide vibrato segment (internal) | 248 | U+F0F8 | `text.staff.symbol.special` | 0 | — |
| 192 | Circled 0 | 224 | U+F0E0 | `text.staff.symbol.special` | 0 | — |
| 193 | Circled 1 | 225 | U+F0E1 | `text.staff.symbol.special` | 0 | — |
| 194 | Circled 2 | 226 | U+F0E2 | `text.staff.symbol.special` | 0 | — |
| 195 | Circled 3 | 227 | U+F0E3 | `text.staff.symbol.special` | 0 | — |
| 196 | Circled 4 | 228 | U+F0E4 | `text.staff.symbol.special` | 0 | — |
| 197 | Circled 5 | 229 | U+F0E5 | `text.staff.symbol.special` | 0 | — |
| 198 | Circled 6 | 230 | U+F0E6 | `text.staff.symbol.special` | 0 | — |
| 199 | Circled 7 | 231 | U+F0E7 | `text.staff.symbol.special` | 0 | — |
| 200 | Circled 8 | 232 | U+F0E8 | `text.staff.symbol.special` | 0 | — |
| 201 | Circled 9 | 233 | U+F0E9 | `text.staff.symbol.special` | 0 | — |
| 202 | Guitar shake | 249 | U+F0F9 | `text.staff.symbol.special` | 0 | — |
| 203 | — | 0 | — | `text.staff.symbol.common` | 0 | — |
| 204 | — | 0 | — | `text.staff.symbol.common` | 0 | — |
| 205 | — | 0 | — | `text.staff.symbol.common` | 0 | — |
| 206 | — | 0 | — | `text.staff.symbol.common` | 0 | — |
| 207 | — | 0 | — | `text.staff.symbol.common` | 0 | — |

### 3.13 Articulation (208-255)

| Index | Name (S) | Char | Unicode | Text style | Attach | Playback (S) |
|---|---|---|---|---|---|---|
| 208 | Custom Articulation 1 (above) | 0 | — | `text.staff.symbol.common` | 0 | — |
| 209 | Staccato above | 46 | U+F02E | `text.staff.symbol.common` | 0 | — |
| 210 | Staccatissimo above | 174 | U+F0AE | `text.staff.symbol.common` | 0 | — |
| 211 | Wedge above | 189 | U+F0BD | `text.staff.symbol.special` | 0 | — |
| 212 | Tenuto above | 45 | U+F02D | `text.staff.symbol.common` | 0 | — |
| 213 | Accent above | 62 | U+F03E | `text.staff.symbol.common` | 0 | — |
| 214 | Marcato above | 94 | U+F05E | `text.staff.symbol.common` | 0 | — |
| 215 | Open/harmonic above | 111 | U+F06F | `text.staff.symbol.common` | 0 | — |
| 216 | Closed/mute above | 43 | U+F02B | `text.staff.symbol.common` | 0 | — |
| 217 | Up-bow above | 178 | U+F0B2 | `text.staff.symbol.common` | 0 | — |
| 218 | Down-bow above | 179 | U+F0B3 | `text.staff.symbol.common` | 0 | — |
| 219 | Custom Articulation 2 (above) | 0 | — | `text.staff.symbol.common` | 0 | — |
| 220 | Long pause above | 195 | U+F0C3 | `text.staff.symbol.special` | 0 | — |
| 221 | Fermata (pause) above | 85 | U+F055 | `text.staff.symbol.common` | 0 | — |
| 222 | Short pause above | 197 | U+F0C5 | `text.staff.symbol.special` | 0 | — |
| 223 | Custom Articulation 3 (above) | 0 | — | `text.staff.symbol.common` | 0 | — |
| 224 | Custom Articulation 1 (below) | 0 | — | `text.staff.symbol.common` | 0 | — |
| 225 | Staccato below | 0 | — | `text.staff.symbol.common` | 0 | — |
| 226 | Staccatissimo below | 39 | U+F027 | `text.staff.symbol.common` | 0 | — |
| 227 | Wedge below | 188 | U+F0BC | `text.staff.symbol.special` | 0 | — |
| 228 | Tenuto below | 0 | — | `text.staff.symbol.common` | 0 | — |
| 229 | Accent below | 0 | — | `text.staff.symbol.common` | 0 | — |
| 230 | Marcato below | 118 | U+F076 | `text.staff.symbol.common` | 0 | — |
| 231 | Open/harmonic below | 0 | — | `text.staff.symbol.common` | 0 | — |
| 232 | Closed/mute below | 0 | — | `text.staff.symbol.common` | 0 | — |
| 233 | Up-bow below | 0 | — | `text.staff.symbol.common` | 0 | — |
| 234 | Down-bow below | 0 | — | `text.staff.symbol.common` | 0 | — |
| 235 | Custom Articulation 2 (below) | 0 | — | `text.staff.symbol.common` | 0 | — |
| 236 | Long pause below | 196 | U+F0C4 | `text.staff.symbol.special` | 0 | — |
| 237 | Fermata (pause) below | 117 | U+F075 | `text.staff.symbol.common` | 0 | — |
| 238 | Short pause below | 198 | U+F0C6 | `text.staff.symbol.special` | 0 | — |
| 239 | Custom Articulation 3 (below) | 0 | — | `text.staff.symbol.common` | 0 | — |
| 240 | Double staccato | 0 | — | `text.staff.symbol.common` | 0 | — |
| 241 | Triple staccato | 0 | — | `text.staff.symbol.common` | 0 | — |
| 242 | Quadruple staccato | 0 | — | `text.staff.symbol.common` | 0 | — |
| 243 | Snap | 199 | U+F0C7 | `text.staff.symbol.special` | 0 | None +snap |
| 244 | Snap 2 | 200 | U+F0C8 | `text.staff.symbol.special` | 0 | None +snap |
| 245 | Snap 3 | 201 | U+F0C9 | `text.staff.symbol.special` | 0 | None +snap |
| 246 | Snap 4 | 202 | U+F0CA | `text.staff.symbol.special` | 0 | None +snap |
| 247 | Comma | 44 | U+F02C | `text.staff.symbol.common` | 0 | ShortenNotes 0:0.5:0.8:0.5:1 |
| 248 | Tick | 136 | U+F088 | `text.staff.symbol.special` | 0 | ShortenNotes 0:0.5:0.8:0.5:1 |
| 249 | Caesura | 34 | U+F022 | `text.staff.symbol.common` | 2 | InsertSilence 0:0.5:0.8:1 |
| 250 | Thick caesura | 223 | U+F0DF | `text.staff.symbol.special` | 2 | InsertSilence 0:0.5:0.8:1 |
| 251 | Stress above | 203 | U+F0CB | `text.staff.symbol.special` | 0 | — |
| 252 | Stress below | 204 | U+F0CC | `text.staff.symbol.special` | 0 | — |
| 253 | Unstress above | 205 | U+F0CD | `text.staff.symbol.special` | 0 | — |
| 254 | Unstress below | 206 | U+F0CE | `text.staff.symbol.special` | 0 | — |
| 255 | Notch staccato | 139 | U+F08B | `text.staff.symbol.special` | 0 | — |

### 3.14 Accidentals (256-287)

| Index | Name (S) | Char | Unicode | Text style | Attach | Playback (S) |
|---|---|---|---|---|---|---|
| 256 | Double flat | 186 | U+F0BA | `text.staff.symbol.common` | 0 | — |
| 257 | Three-quarter flat | 0 | — | `text.staff.symbol.common` | 0 | — |
| 258 | Flat | 98 | U+F062 | `text.staff.symbol.common` | 0 | — |
| 259 | Quarter flat | 66 | U+F042 | `text.staff.symbol.noteheads.special` | 0 | — |
| 260 | Natural | 110 | U+F06E | `text.staff.symbol.common` | 0 | — |
| 261 | Quarter sharp | 181 | U+F0B5 | `text.staff.symbol.noteheads.special` | 0 | — |
| 262 | Sharp | 35 | U+F023 | `text.staff.symbol.common` | 0 | — |
| 263 | Three-quarter sharp | 247 | U+F0F7 | `text.staff.symbol.noteheads.special` | 0 | — |
| 264 | Double sharp | 220 | U+F0DC | `text.staff.symbol.common` | 0 | — |
| 265 | Natural flat | 0 | — | `text.staff.symbol.common` | 0 | — |
| 266 | Natural sharp | 0 | — | `text.staff.symbol.common` | 0 | — |
| 267 | Quarter flat 2 | 105 | U+F069 | `text.staff.symbol.noteheads.special` | 0 | — |
| 268 | Quarter flat 3 | 106 | U+F06A | `text.staff.symbol.noteheads.special` | 0 | — |
| 269 | Quarter sharp 2 | 107 | U+F06B | `text.staff.symbol.noteheads.special` | 0 | — |
| 270 | Three-quarter sharp 2 | 108 | U+F06C | `text.staff.symbol.noteheads.special` | 0 | — |
| 271 | Quarter sharp 3 | 194 | U+F0C2 | `text.staff.symbol.noteheads.special` | 0 | — |
| 272 | (Double flat) | 0 | — | `text.staff.symbol.common` | 0 | — |
| 273 | (Three-quarter flat) | 0 | — | `text.staff.symbol.common` | 0 | — |
| 274 | (Flat) | 0 | — | `text.staff.symbol.common` | 0 | — |
| 275 | (Quarter flat) | 0 | — | `text.staff.symbol.common` | 0 | — |
| 276 | (Natural) | 0 | — | `text.staff.symbol.common` | 0 | — |
| 277 | (Quarter sharp) | 0 | — | `text.staff.symbol.common` | 0 | — |
| 278 | (Sharp) | 0 | — | `text.staff.symbol.common` | 0 | — |
| 279 | (Three-quarter sharp) | 0 | — | `text.staff.symbol.common` | 0 | — |
| 280 | (Double sharp) | 0 | — | `text.staff.symbol.common` | 0 | — |
| 281 | (Natural flat) | 0 | — | `text.staff.symbol.common` | 0 | — |
| 282 | (Natural sharp) | 0 | — | `text.staff.symbol.common` | 0 | — |
| 283 | Three-quarter flat 2 | 73 | U+F049 | `text.staff.symbol.noteheads.special` | 0 | — |
| 284 | Three-quarter flat 3 | 74 | U+F04A | `text.staff.symbol.noteheads.special` | 0 | — |
| 285 | Quarter flat 4 | 75 | U+F04B | `text.staff.symbol.noteheads.special` | 0 | — |
| 286 | Quarter sharp 4 | 76 | U+F04C | `text.staff.symbol.noteheads.special` | 0 | — |
| 287 | Quarter flat 5 | 245 | U+F0F5 | `text.staff.symbol.noteheads.special` | 0 | — |

### 3.15 Notes (288-319)

| Index | Name (S) | Char | Unicode | Text style | Attach | Playback (S) |
|---|---|---|---|---|---|---|
| 288 | 16th note up | 120 | U+F078 | `text.staff.symbol.common` | 0 | — |
| 289 | Eighth  note up | 101 | U+F065 | `text.staff.symbol.common` | 0 | — |
| 290 | Quarter note up | 113 | U+F071 | `text.staff.symbol.common` | 0 | — |
| 291 | Half note up | 104 | U+F068 | `text.staff.symbol.common` | 0 | — |
| 292 | Extra flag up (internal) | 75 | U+F04B | `text.staff.symbol.noteflags` | 0 | — |
| 293 | Rhythm dot | 170 | U+F0AA | `text.staff.symbol.special` | 0 | — |
| 294 | Grace note slash up | 222 | U+F0DE | `text.staff.symbol.special` | 0 | — |
| 295 | l.v. up | 208 | U+F0D0 | `text.staff.symbol.special` | 0 | — |
| 296 | Eighth flag up | 106 | U+F06A | `text.staff.symbol.noteflags` | 0 | — |
| 297 | 16th flag up | 114 | U+F072 | `text.staff.symbol.noteflags` | 0 | — |
| 298 | 32nd flag up | 0 | — | `text.staff.symbol.common` | 0 | — |
| 299 | 64th flag up | 0 | — | `text.staff.symbol.common` | 0 | — |
| 300 | 128th flag up | 0 | — | `text.staff.symbol.common` | 0 | — |
| 301 | 256th flag up | 0 | — | `text.staff.symbol.common` | 0 | — |
| 302 | 512th flag up | 0 | — | `text.staff.symbol.common` | 0 | — |
| 303 | Cluster | 140 | U+F08C | `text.staff.symbol.special` | 0 | — |
| 304 | 16th note down | 88 | U+F058 | `text.staff.symbol.common` | 0 | — |
| 305 | Eighth note down | 69 | U+F045 | `text.staff.symbol.common` | 0 | — |
| 306 | Quarter note down | 81 | U+F051 | `text.staff.symbol.common` | 0 | — |
| 307 | Half note down | 72 | U+F048 | `text.staff.symbol.common` | 0 | — |
| 308 | Extra flag down (internal) | 239 | U+F0EF | `text.staff.symbol.noteflags` | 0 | — |
| 309 | Tremolo | 190 | U+F0BE | `text.staff.symbol.special` | 0 | — |
| 310 | Grace note slash down | 174 | U+F0AE | `text.staff.symbol.special` | 0 | — |
| 311 | l.v. down | 209 | U+F0D1 | `text.staff.symbol.special` | 0 | — |
| 312 | Eighth flag down | 74 | U+F04A | `text.staff.symbol.noteflags` | 0 | — |
| 313 | 16th flag down | 82 | U+F052 | `text.staff.symbol.noteflags` | 0 | — |
| 314 | 32nd flag down | 0 | — | `text.staff.symbol.common` | 0 | — |
| 315 | 64th flag down | 0 | — | `text.staff.symbol.common` | 0 | — |
| 316 | 128th flag down | 0 | — | `text.staff.symbol.common` | 0 | — |
| 317 | 256th flag down | 0 | — | `text.staff.symbol.common` | 0 | — |
| 318 | 512th flag down | 0 | — | `text.staff.symbol.common` | 0 | — |
| 319 | — | 0 | — | `text.staff.symbol.common` | 0 | — |

### 3.16 Noteheads (320-367)

| Index | Name (S) | Char | Unicode | Text style | Attach | Playback (S) |
|---|---|---|---|---|---|---|
| 320 | Quarter note | 207 | U+F0CF | `text.staff.symbol.common` | 0 | — |
| 321 | Half note | 250 | U+F0FA | `text.staff.symbol.common` | 0 | — |
| 322 | Whole note | 119 | U+F077 | `text.staff.symbol.common` | 0 | — |
| 323 | Double whole note | 87 | U+F057 | `text.staff.symbol.common` | 0 | — |
| 324 | Square double whole note | 221 | U+F0DD | `text.staff.symbol.common` | 0 | — |
| 325 | Long | 164 | U+F0A4 | `text.staff.symbol.special` | 0 | — |
| 326 | Cross note | 192 | U+F0C0 | `text.staff.symbol.common` | 0 | — |
| 327 | Circled cross note | 89 | U+F059 | `text.staff.symbol.special` | 0 | — |
| 328 | Cross note 2 | 220 | U+F0DC | `text.staff.symbol.common` | 0 | — |
| 329 | Circled cross note 2 | 88 | U+F058 | `text.staff.symbol.noteheads.special` | 0 | — |
| 330 | Diamond note | 79 | U+F04F | `text.staff.symbol.common` | 0 | — |
| 331 | Diamond whole note | 126 | U+F07E | `text.staff.symbol.special` | 0 | — |
| 332 | Quarter beat | 63 | U+F03F | `text.staff.symbol.noteheads.special` | 0 | — |
| 333 | Half beat | 85 | U+F055 | `text.staff.symbol.noteheads.special` | 0 | — |
| 334 | Inverted triangle quarter | 45 | U+F02D | `text.staff.symbol.noteheads.special` | 0 | — |
| 335 | Inverted triangle half | 95 | U+F05F | `text.staff.symbol.noteheads.special` | 0 | — |
| 336 | Bottom right corner quarter | 57 | U+F039 | `text.staff.symbol.noteheads.special` | 0 | — |
| 337 | Bottom right corner half | 40 | U+F028 | `text.staff.symbol.noteheads.special` | 0 | — |
| 338 | Slashed quarter note | 103 | U+F067 | `text.staff.symbol.noteheads.special` | 0 | — |
| 339 | Slashed half note | 71 | U+F047 | `text.staff.symbol.noteheads.special` | 0 | — |
| 340 | Slashed quarter note 2 | 104 | U+F068 | `text.staff.symbol.noteheads.special` | 0 | — |
| 341 | Slashed half note 2 | 72 | U+F048 | `text.staff.symbol.noteheads.special` | 0 | — |
| 342 | Small whole note | 37 | U+F025 | `text.staff.symbol.special` | 0 | — |
| 343 | Black diamond note | 226 | U+F0E2 | `text.staff.symbol.common` | 0 | — |
| 344 | Stalk quarter note up | 175 | U+F0AF | `text.staff.symbol.special` | 0 | — |
| 345 | Stalk half note up | 176 | U+F0B0 | `text.staff.symbol.special` | 0 | — |
| 346 | Stalk quarter note down | 177 | U+F0B1 | `text.staff.symbol.special` | 0 | — |
| 347 | Stalk half note down | 178 | U+F0B2 | `text.staff.symbol.special` | 0 | — |
| 348 | Small quarter note | 101 | U+F065 | `text.staff.symbol.special` | 0 | — |
| 349 | Small half note | 69 | U+F045 | `text.staff.symbol.noteheads.special` | 0 | — |
| 350 | Large quarter note | 102 | U+F066 | `text.staff.symbol.special` | 0 | — |
| 351 | Large half note | 70 | U+F046 | `text.staff.symbol.special` | 0 | — |
| 352 | Shaped quarter note 1 | 49 | U+F031 | `text.staff.symbol.noteheads.special` | 0 | — |
| 353 | Shaped half note 1 | 33 | U+F021 | `text.staff.symbol.noteheads.special` | 0 | — |
| 354 | Shaped quarter note 2 | 50 | U+F032 | `text.staff.symbol.noteheads.special` | 0 | — |
| 355 | Shaped half note 2 | 64 | U+F040 | `text.staff.symbol.noteheads.special` | 0 | — |
| 356 | Shaped quarter note 3 | 51 | U+F033 | `text.staff.symbol.noteheads.special` | 0 | — |
| 357 | Shaped half note 3 | 35 | U+F023 | `text.staff.symbol.noteheads.special` | 0 | — |
| 358 | Shaped quarter note 4 up | 52 | U+F034 | `text.staff.symbol.noteheads.special` | 0 | — |
| 359 | Shaped half note 4 up | 36 | U+F024 | `text.staff.symbol.noteheads.special` | 0 | — |
| 360 | Shaped quart note 4 down | 56 | U+F038 | `text.staff.symbol.noteheads.special` | 0 | — |
| 361 | Shaped half note 4 down | 42 | U+F02A | `text.staff.symbol.noteheads.special` | 0 | — |
| 362 | Shaped quarter note 5 | 0 | — | `text.staff.symbol.common` | 0 | — |
| 363 | Shaped half note 5 | 0 | — | `text.staff.symbol.common` | 0 | — |
| 364 | Shaped quarter note 6 | 54 | U+F036 | `text.staff.symbol.noteheads.special` | 0 | — |
| 365 | Shaped half note 6 | 41 | U+F029 | `text.staff.symbol.noteheads.special` | 0 | — |
| 366 | Shaped quarter note 7 | 55 | U+F037 | `text.staff.symbol.noteheads.special` | 0 | — |
| 367 | Shaped half note 7 | 38 | U+F026 | `text.staff.symbol.noteheads.special` | 0 | — |

### 3.17 Rests (368-399)

| Index | Name (S) | Char | Unicode | Text style | Attach | Playback (S) |
|---|---|---|---|---|---|---|
| 368 | 512th rest | 246 | U+F0F6 | `text.staff.symbol.special` | 0 | — |
| 369 | 256th rest | 244 | U+F0F4 | `text.staff.symbol.special` | 0 | — |
| 370 | 128th rest | 229 | U+F0E5 | `text.staff.symbol.common` | 0 | — |
| 371 | 64th rest | 244 | U+F0F4 | `text.staff.symbol.common` | 0 | — |
| 372 | 32nd rest | 168 | U+F0A8 | `text.staff.symbol.common` | 0 | — |
| 373 | 16th rest | 197 | U+F0C5 | `text.staff.symbol.common` | 0 | — |
| 374 | Eighth rest | 228 | U+F0E4 | `text.staff.symbol.common` | 0 | — |
| 375 | Quarter rest | 206 | U+F0CE | `text.staff.symbol.common` | 0 | — |
| 376 | Half rest | 238 | U+F0EE | `text.staff.symbol.common` | 0 | — |
| 377 | Whole rest | 183 | U+F0B7 | `text.staff.symbol.common` | 0 | — |
| 378 | Double whole rest | 242 | U+F0F2 | `text.staff.symbol.special` | 0 | — |
| 379 | Triple whole rest | 0 | — | `text.staff.symbol.common` | 0 | — |
| 380 | Quadruple whole rest | 243 | U+F0F3 | `text.staff.symbol.special` | 0 | — |
| 381 | Quintuple whole rest | 0 | — | `text.staff.symbol.common` | 0 | — |
| 382 | Sextuple whole rest | 0 | — | `text.staff.symbol.common` | 0 | — |
| 383 | Septuple whole rest | 0 | — | `text.staff.symbol.common` | 0 | — |
| 384 | Multirest end | 240 | U+F0F0 | `text.staff.symbol.special` | 0 | — |
| 385 | Multirest middle | 241 | U+F0F1 | `text.staff.symbol.special` | 0 | — |
| 386 | Octuple whole rest | 0 | — | `text.staff.symbol.common` | 0 | — |
| 387 | Nontuple whole rest | 0 | — | `text.staff.symbol.common` | 0 | — |
| 388 | — | 0 | — | `text.staff.symbol.common` | 0 | — |
| 389 | — | 0 | — | `text.staff.symbol.common` | 0 | — |
| 390 | — | 0 | — | `text.staff.symbol.common` | 0 | — |
| 391 | — | 0 | — | `text.staff.symbol.common` | 0 | — |
| 392 | — | 0 | — | `text.staff.symbol.common` | 0 | — |
| 393 | — | 0 | — | `text.staff.symbol.common` | 0 | — |
| 394 | — | 0 | — | `text.staff.symbol.common` | 0 | — |
| 395 | — | 0 | — | `text.staff.symbol.common` | 0 | — |
| 396 | — | 0 | — | `text.staff.symbol.common` | 0 | — |
| 397 | — | 0 | — | `text.staff.symbol.common` | 0 | — |
| 398 | — | 0 | — | `text.staff.symbol.common` | 0 | — |
| 399 | Headless notehead | 0 | — | `text.staff.symbol.common` | 0 | — |

### 3.18 Conductor (400-415)

| Index | Name (S) | Char | Unicode | Text style | Attach | Playback (S) |
|---|---|---|---|---|---|---|
| 400 | Principal part | 91 | U+F05B | `text.staff.symbol.special` | 0 | — |
| 401 | Secondary part | 92 | U+F05C | `text.staff.symbol.special` | 0 | — |
| 402 | Start thick bracket | 96 | U+F060 | `text.staff.symbol.special` | 0 | — |
| 403 | End thick bracket | 93 | U+F05D | `text.staff.symbol.special` | 0 | — |
| 404 | Start bracket | 97 | U+F061 | `text.staff.symbol.special` | 0 | — |
| 405 | End bracket | 98 | U+F062 | `text.staff.symbol.special` | 0 | — |
| 406 | Arrow up right | 137 | U+F089 | `text.staff.symbol.special` | 0 | — |
| 407 | Arrow down right | 138 | U+F08A | `text.staff.symbol.special` | 0 | — |
| 408 | Arrow down | 128 | U+F080 | `text.staff.symbol.special` | 1 | — |
| 409 | Left half arrow down | 129 | U+F081 | `text.staff.symbol.special` | 1 | — |
| 410 | Right half arrow down | 130 | U+F082 | `text.staff.symbol.special` | 1 | — |
| 411 | White arrow down | 131 | U+F083 | `text.staff.symbol.special` | 1 | — |
| 412 | 2 beats | 132 | U+F084 | `text.staff.symbol.special` | 1 | — |
| 413 | 3 beats | 134 | U+F086 | `text.staff.symbol.special` | 1 | — |
| 414 | Compound 2 beats | 133 | U+F085 | `text.staff.symbol.special` | 1 | — |
| 415 | Compound 3 beats | 135 | U+F087 | `text.staff.symbol.special` | 1 | — |

### 3.19 Clefs (416-447)

| Index | Name (S) | Char | Unicode | Text style | Attach | Playback (S) |
|---|---|---|---|---|---|---|
| 416 | Treble clef | 38 | U+F026 | `text.staff.symbol.common` | 0 | — |
| 417 | Alto clef | 66 | U+F042 | `text.staff.symbol.common` | 0 | — |
| 418 | Tenor clef | 0 | — | `text.staff.symbol.common` | 0 | — |
| 419 | Bass clef | 63 | U+F03F | `text.staff.symbol.common` | 0 | — |
| 420 | Percussion clef | 47 | U+F02F | `text.staff.symbol.common` | 0 | — |
| 421 | Percussion clef 2 | 214 | U+F0D6 | `text.staff.symbol.common` | 0 | — |
| 422 | 6 string tab clef | 218 | U+F0DA | `text.staff.symbol.special` | 0 | — |
| 423 | Treble clef up 15 | 0 | — | `text.staff.symbol.common` | 0 | — |
| 424 | Treble clef up 8 | 0 | — | `text.staff.symbol.common` | 0 | — |
| 425 | Treble clef down 8 | 0 | — | `text.staff.symbol.common` | 0 | — |
| 426 | Treble clef (down 8) | 0 | — | `text.staff.symbol.common` | 0 | — |
| 427 | Treble clef down 8 (old) | 0 | — | `text.staff.symbol.common` | 0 | — |
| 428 | French violin clef | 0 | — | `text.staff.symbol.common` | 0 | — |
| 429 | Soprano clef | 0 | — | `text.staff.symbol.common` | 0 | — |
| 430 | Mezzo-soprano clef | 0 | — | `text.staff.symbol.common` | 0 | — |
| 431 | Tenor clef down 8 | 0 | — | `text.staff.symbol.common` | 0 | — |
| 432 | Baritone C clef | 0 | — | `text.staff.symbol.common` | 0 | — |
| 433 | Bass clef up 8 | 0 | — | `text.staff.symbol.common` | 0 | — |
| 434 | Bass clef down 8 | 0 | — | `text.staff.symbol.common` | 0 | — |
| 435 | Bass clef up 15 | 0 | — | `text.staff.symbol.common` | 0 | — |
| 436 | Baritone F clef | 0 | — | `text.staff.symbol.common` | 0 | — |
| 437 | Null clef (no symbol) | 0 | — | `text.staff.symbol.common` | 0 | — |
| 438 | 4 string tab clef | 219 | U+F0DB | `text.staff.symbol.special` | 0 | — |
| 439 | Tall 6 string tab clef | 250 | U+F0FA | `text.staff.symbol.special` | 0 | — |
| 440 | Tall 4 string tab clef | 251 | U+F0FB | `text.staff.symbol.special` | 0 | — |
| 441 | Sub-bass clef | 0 | — | `text.staff.symbol.common` | 0 | — |
| 442 | — | 0 | — | `text.staff.symbol.common` | 0 | — |
| 443 | — | 0 | — | `text.staff.symbol.common` | 0 | — |
| 444 | — | 0 | — | `text.staff.symbol.common` | 0 | — |
| 445 | — | 0 | — | `text.staff.symbol.common` | 0 | — |
| 446 | 8 (for clefs) | 220 | U+F0DC | `text.staff.symbol.special` | 0 | — |
| 447 | 15 (for clefs) | 221 | U+F0DD | `text.staff.symbol.special` | 0 | — |

### 3.20 Octaves (448-463)

| Index | Name (S) | Char | Unicode | Text style | Attach | Playback (S) |
|---|---|---|---|---|---|---|
| 448 | Octave | 210 | U+F0D2 | `text.staff.symbol.special` | 0 | — |
| 449 | (Octave) | 0 | — | `text.staff.symbol.common` | 0 | — |
| 450 | Octave up | 211 | U+F0D3 | `text.staff.symbol.special` | 0 | — |
| 451 | (Octave up) | 0 | — | `text.staff.symbol.common` | 0 | — |
| 452 | Octave down | 212 | U+F0D4 | `text.staff.symbol.special` | 0 | — |
| 453 | (Octave down) | 0 | — | `text.staff.symbol.common` | 0 | — |
| 454 | Octave down 2 | 213 | U+F0D5 | `text.staff.symbol.special` | 0 | — |
| 455 | (Octave down 2) | 0 | — | `text.staff.symbol.common` | 0 | — |
| 456 | 2 octaves | 215 | U+F0D7 | `text.staff.symbol.special` | 0 | — |
| 457 | (2 octaves) | 0 | — | `text.staff.symbol.common` | 0 | — |
| 458 | 2 octaves up | 216 | U+F0D8 | `text.staff.symbol.special` | 0 | — |
| 459 | (2 octaves up) | 0 | — | `text.staff.symbol.common` | 0 | — |
| 460 | 2 octaves down | 217 | U+F0D9 | `text.staff.symbol.special` | 0 | — |
| 461 | (2 octaves down) | 0 | — | `text.staff.symbol.common` | 0 | — |
| 462 | — | 0 | — | `text.staff.symbol.common` | 0 | — |
| 463 | — | 0 | — | `text.staff.symbol.common` | 0 | — |

### 3.21 Layout Marks (464-479)

| Index | Name (S) | Char | Unicode | Text style | Attach | Playback (S) |
|---|---|---|---|---|---|---|
| 464 | Middle of system | 84 | U+F054 | `text.staff.symbol.special` | 0 | — |
| 465 | End of system | 237 | U+F0ED | `text.staff.symbol.special` | 0 | — |
| 466 | Middle/end of system | 239 | U+F0EF | `text.staff.symbol.special` | 0 | — |
| 467 | End of page | 238 | U+F0EE | `text.staff.symbol.special` | 0 | — |
| 468 | Middle system/End page | 0 | — | `text.staff.symbol.special` | 0 | — |
| 469 | End of system/page | 237 | U+F0ED | `text.staff.symbol.special` | 0 | — |
| 470 | Good page break | 254 | U+F0FE | `text.staff.symbol.special` | 0 | — |
| 471 | Bad page break | 255 | U+F0FF | `text.staff.symbol.special` | 0 | — |
| 472 | Section end | 148 | U+F094 | `text.staff.symbol.special` | 0 | — |
| 473 | Split multirest | 82 | U+F052 | `text.staff.symbol.special` | 0 | — |
| 474 | Bad page break warning | 83 | U+F053 | `text.staff.symbol.special` | 0 | — |
| 475 | Auto system break | 214 | U+F0D6 | `text.staff.symbol.special` | 0 | — |
| 476 | Suppressed break | 122 | U+F07A | `text.staff.symbol.special` | 0 | — |
| 477 | Special page break | 65 | U+F041 | `text.staff.symbol.special` | 0 | — |
| 478 | — | 0 | — | `text.staff.symbol.common` | 0 | — |
| 479 | — | 0 | — | `text.staff.symbol.common` | 0 | — |

### 3.22 Techniques (480-495)

| Index | Name (S) | Char | Unicode | Text style | Attach | Playback (S) |
|---|---|---|---|---|---|---|
| 480 | Scoop | 157 | U+F09D | `text.staff.symbol.special` | 0 | None +scoop |
| 481 | Fall | 158 | U+F09E | `text.staff.symbol.special` | 0 | None +fall |
| 482 | Mute on | 153 | U+F099 | `text.staff.symbol.special` | 0 | None +mute |
| 483 | Closed hole | 149 | U+F095 | `text.staff.symbol.special` | 0 | — |
| 484 | Half hole | 150 | U+F096 | `text.staff.symbol.special` | 0 | — |
| 485 | Open hole | 151 | U+F097 | `text.staff.symbol.special` | 0 | — |
| 486 | Crossed stem | 141 | U+F08D | `text.staff.symbol.special` | 0 | — |
| 487 | Arrow through stem | 142 | U+F08E | `text.staff.symbol.special` | 0 | — |
| 488 | Bridge through stem | 143 | U+F08F | `text.staff.symbol.special` | 0 | — |
| 489 | Z through stem | 154 | U+F09A | `text.staff.symbol.special` | 0 | None +buzz roll |
| 490 | Fingernail | 152 | U+F098 | `text.staff.symbol.special` | 0 | — |
| 491 | Molto crescendo | 144 | U+F090 | `text.staff.symbol.special` | 0 | — |
| 492 | Wide molto crescendo | 145 | U+F091 | `text.staff.symbol.special` | 0 | — |
| 493 | Mute off | 105 | U+F069 | `text.staff.symbol.special.extra` | 0 | None -mute |
| 494 | Doit | 157 | U+F09D | `text.staff.symbol.special` | 0 | None +doit |
| 495 | Plop | 158 | U+F09E | `text.staff.symbol.special` | 0 | None +plop |

### 3.23 Accordion (496-559)

| Index | Name (S) | Char | Unicode | Text style | Attach | Playback (S) |
|---|---|---|---|---|---|---|
| 496 | Accordion treble coupler (4') | 252 | U+F0FC | `text.staff.symbol.special` | 0 | — |
| 497 | Accordion treble coupler (4') | 252 | U+F0FC | `text.staff.symbol.special` | 0 | — |
| 498 | Accordion treble coupler (4') | 0 | — | `text.staff.symbol.special` | 0 | — |
| 499 | Accordion treble coupler (4') | 252 | U+F0FC | `text.staff.symbol.special` | 0 | — |
| 500 | Accordion treble coupler (4') | 0 | — | `text.staff.symbol.special` | 0 | — |
| 501 | Accordion treble coupler (4') | 0 | — | `text.staff.symbol.common` | 0 | — |
| 502 | Accordion treble coupler (4') | 0 | — | `text.staff.symbol.common` | 0 | — |
| 503 | Accordion treble coupler (4') | 252 | U+F0FC | `text.staff.symbol.special` | 0 | — |
| 504 | Accordion treble coupler (4') | 0 | — | `text.staff.symbol.common` | 0 | — |
| 505 | Accordion treble coupler (4') | 0 | — | `text.staff.symbol.common` | 0 | — |
| 506 | Accordion treble coupler (4') | 0 | — | `text.staff.symbol.common` | 0 | — |
| 507 | Accordion treble coupler (4') | 0 | — | `text.staff.symbol.common` | 0 | — |
| 508 | Accordion treble coupler (4') | 0 | — | `text.staff.symbol.common` | 0 | — |
| 509 | Accordion treble coupler (4') | 0 | — | `text.staff.symbol.common` | 0 | — |
| 510 | Accordion treble coupler (4') | 0 | — | `text.staff.symbol.common` | 0 | — |
| 511 | — | 0 | — | `text.staff.symbol.common` | 0 | — |
| 512 | Accordion treble coupler (2') | 112 | U+F070 | `text.staff.symbol.special` | 0 | — |
| 513 | Accordion treble coupler (2') | 112 | U+F070 | `text.staff.symbol.special` | 0 | — |
| 514 | Accordion treble coupler (2') | 112 | U+F070 | `text.staff.symbol.special` | 0 | — |
| 515 | Accordion treble coupler (2') | 112 | U+F070 | `text.staff.symbol.special` | 0 | — |
| 516 | Accordion treble coupler (2') | 112 | U+F070 | `text.staff.symbol.special` | 0 | — |
| 517 | Accordion treble coupler (2') | 0 | — | `text.staff.symbol.common` | 0 | — |
| 518 | Accordion treble coupler (2') | 0 | — | `text.staff.symbol.common` | 0 | — |
| 519 | Accordion treble coupler (2') | 0 | — | `text.staff.symbol.common` | 0 | — |
| 520 | Accordion treble coupler (2') | 0 | — | `text.staff.symbol.common` | 0 | — |
| 521 | Accordion treble coupler (2') | 0 | — | `text.staff.symbol.common` | 0 | — |
| 522 | Accordion treble coupler (2') | 0 | — | `text.staff.symbol.common` | 0 | — |
| 523 | — | 0 | — | `text.staff.symbol.common` | 0 | — |
| 524 | — | 0 | — | `text.staff.symbol.common` | 0 | — |
| 525 | — | 0 | — | `text.staff.symbol.common` | 0 | — |
| 526 | — | 0 | — | `text.staff.symbol.common` | 0 | — |
| 527 | — | 0 | — | `text.staff.symbol.common` | 0 | — |
| 528 | Accordion bass coupler (8' + 16') | 111 | U+F06F | `text.staff.symbol.special` | 0 | — |
| 529 | Accordion bass coupler (8' + 16') | 111 | U+F06F | `text.staff.symbol.special` | 0 | — |
| 530 | Accordion bass coupler (8' + 16') | 0 | — | `text.staff.symbol.common` | 0 | — |
| 531 | Accordion bass coupler (8' + 16') | 111 | U+F06F | `text.staff.symbol.special` | 0 | — |
| 532 | Accordion bass coupler (8' + 16') | 0 | — | `text.staff.symbol.common` | 0 | — |
| 533 | Accordion bass coupler (8' + 16') | 0 | — | `text.staff.symbol.common` | 0 | — |
| 534 | — | 0 | — | `text.staff.symbol.common` | 0 | — |
| 535 | — | 0 | — | `text.staff.symbol.common` | 0 | — |
| 536 | — | 0 | — | `text.staff.symbol.common` | 0 | — |
| 537 | — | 0 | — | `text.staff.symbol.common` | 0 | — |
| 538 | — | 0 | — | `text.staff.symbol.common` | 0 | — |
| 539 | — | 0 | — | `text.staff.symbol.common` | 0 | — |
| 540 | — | 0 | — | `text.staff.symbol.common` | 0 | — |
| 541 | — | 0 | — | `text.staff.symbol.common` | 0 | — |
| 542 | — | 0 | — | `text.staff.symbol.common` | 0 | — |
| 543 | — | 0 | — | `text.staff.symbol.common` | 0 | — |
| 544 | Accordion bass coupler | 253 | U+F0FD | `text.staff.symbol.special` | 0 | — |
| 545 | Accordion bass blob | 101 | U+F065 | `text.staff.symbol.special` | 0 | — |
| 546 | Accordion bass coupler | 0 | — | `text.staff.symbol.common` | 0 | — |
| 547 | Accordion bass coupler | 0 | — | `text.staff.symbol.common` | 0 | — |
| 548 | Accordion bass coupler | 0 | — | `text.staff.symbol.common` | 0 | — |
| 549 | Accordion bass coupler | 0 | — | `text.staff.symbol.common` | 0 | — |
| 550 | Accordion bass coupler | 0 | — | `text.staff.symbol.common` | 0 | — |
| 551 | Accordion bass coupler | 0 | — | `text.staff.symbol.common` | 0 | — |
| 552 | Accordion bass coupler | 0 | — | `text.staff.symbol.common` | 0 | — |
| 553 | Accordion bass coupler | 0 | — | `text.staff.symbol.common` | 0 | — |
| 554 | Accordion bass coupler | 0 | — | `text.staff.symbol.common` | 0 | — |
| 555 | Accordion bass coupler | 0 | — | `text.staff.symbol.common` | 0 | — |
| 556 | Accordion bass coupler | 0 | — | `text.staff.symbol.common` | 0 | — |
| 557 | Accordion bass coupler | 0 | — | `text.staff.symbol.common` | 0 | — |
| 558 | Accordion bass coupler | 0 | — | `text.staff.symbol.common` | 0 | — |
| 559 | — | 0 | — | `text.staff.symbol.common` | 0 | — |

### 3.24 Handbells (560-575)

| Index | Name (S) | Char | Unicode | Text style | Attach | Playback (S) |
|---|---|---|---|---|---|---|
| 560 | Martellato | 53 | U+F035 | `text.staff.symbol.percussion` | 0 | — |
| 561 | Martellato lift | 47 | U+F02F | `text.staff.symbol.percussion` | 0 | — |
| 562 | Hand martellato | 48 | U+F030 | `text.staff.symbol.percussion` | 0 | None +mute.thumb |
| 563 | Muted martellato | 46 | U+F02E | `text.staff.symbol.percussion` | 0 | None +mute.martellato |
| 564 | Mallet, bell suspended | 43 | U+F02B | `text.staff.symbol.percussion` | 0 | — |
| 565 | Mallet, bell on table | 0 | — | `text.staff.symbol.common` | 0 | — |
| 566 | Mallet lift | 50 | U+F032 | `text.staff.symbol.percussion` | 0 | — |
| 567 | Swing up | 50 | U+F032 | `text.staff.symbol.percussion` | 0 | None +swing |
| 568 | Swing down | 51 | U+F033 | `text.staff.symbol.percussion` | 0 | None +swing |
| 569 | Swing | 49 | U+F031 | `text.staff.symbol.percussion` | 0 | None +swing |
| 570 | Echo | 44 | U+F02C | `text.staff.symbol.percussion` | 0 | — |
| 571 | Echo 2 | 52 | U+F034 | `text.staff.symbol.percussion` | 0 | — |
| 572 | Gyro | 45 | U+F02D | `text.staff.symbol.percussion` | 0 | — |
| 573 | Damp 3 | 34 | U+F022 | `text.staff.symbol.percussion` | 0 | — |
| 574 | — | 0 | — | `text.staff.symbol.common` | 0 | — |
| 575 | — | 0 | — | `text.staff.symbol.common` | 0 | — |

### 3.25 More ornaments (576-639)

| Index | Name (S) | Char | Unicode | Text style | Attach | Playback (S) |
|---|---|---|---|---|---|---|
| 576 | Tremblement simple | 37 | U+F025 | `text.staff.symbol.special.ornaments` | 0 | — |
| 577 | Double cadence | 33 | U+F021 | `text.staff.symbol.special.ornaments` | 0 | — |
| 578 | Double cadence-mordent | 35 | U+F023 | `text.staff.symbol.special.ornaments` | 0 | — |
| 579 | Cadence | 36 | U+F024 | `text.staff.symbol.special.ornaments` | 0 | — |
| 580 | Cadence | 58 | U+F03A | `text.staff.symbol.special.ornaments` | 0 | — |
| 581 | Cadence | 61 | U+F03D | `text.staff.symbol.special.ornaments` | 0 | — |
| 582 | Cadence | 69 | U+F045 | `text.staff.symbol.special.ornaments` | 0 | — |
| 583 | Cadence | 70 | U+F046 | `text.staff.symbol.special.ornaments` | 0 | — |
| 584 | Pincé (battement) | 77 | U+F04D | `text.staff.symbol.special.ornaments` | 0 | — |
| 585 | Tremblement simple | 109 | U+F06D | `text.staff.symbol.special.ornaments` | 0 | — |
| 586 | Cadence | 179 | U+F0B3 | `text.staff.symbol.special.ornaments` | 0 | — |
| 587 | Cadence | 180 | U+F0B4 | `text.staff.symbol.special.ornaments` | 0 | — |
| 588 | Tremblement | 181 | U+F0B5 | `text.staff.symbol.special.ornaments` | 0 | — |
| 589 | Mordent | 186 | U+F0BA | `text.staff.symbol.special.ornaments` | 0 | — |
| 590 | Port de voix (simple) | 85 | U+F055 | `text.staff.symbol.special.ornaments` | 0 | — |
| 591 | Coulé (coulement) | 81 | U+F051 | `text.staff.symbol.special.ornaments` | 0 | — |
| 592 | Pincé (d'Anglebert) | 42 | U+F02A | `text.staff.symbol.special.ornaments` | 0 | — |
| 593 | Cheute et pincé | 45 | U+F02D | `text.staff.symbol.special.ornaments` | 0 | — |
| 594 | Accent (J.S. Bach) | 45 | U+F02D | `text.staff.symbol.special.ornaments` | 0 | — |
| 595 | Port de voix double | 49 | U+F031 | `text.staff.symbol.special.ornaments` | 0 | — |
| 596 | Port de voix | 59 | U+F03B | `text.staff.symbol.special.ornaments` | 0 | — |
| 597 | Port de voix | 71 | U+F047 | `text.staff.symbol.special.ornaments` | 0 | — |
| 598 | Forefall (Purcell) | 50 | U+F032 | `text.staff.symbol.special.ornaments` | 0 | — |
| 599 | Backfall (Purcell) | 51 | U+F033 | `text.staff.symbol.special.ornaments` | 0 | — |
| 600 | Shake | 54 | U+F036 | `text.staff.symbol.special.ornaments` | 0 | — |
| 601 | Shake | 55 | U+F037 | `text.staff.symbol.special.ornaments` | 0 | — |
| 602 | Plain note and shake | 56 | U+F038 | `text.staff.symbol.special.ornaments` | 0 | — |
| 603 | Tremblement et pincé | 57 | U+F039 | `text.staff.symbol.special.ornaments` | 0 | — |
| 604 | Pincé (Rameau) | 63 | U+F03F | `text.staff.symbol.special.ornaments` | 0 | — |
| 605 | Pincé et port de voix | 64 | U+F040 | `text.staff.symbol.special.ornaments` | 0 | — |
| 606 | Battement | 73 | U+F049 | `text.staff.symbol.special.ornaments` | 0 | — |
| 607 | Vertical line | 166 | U+F0A6 | `text.staff.symbol.special.ornaments` | 0 | — |
| 608 | Shake (Muffat) | 99 | U+F063 | `text.staff.symbol.special.ornaments` | 0 | — |
| 609 | Shake (Muffat) | 95 | U+F05F | `text.staff.symbol.special.ornaments` | 0 | — |
| 610 | Shake (Muffat) | 66 | U+F042 | `text.staff.symbol.special.ornaments` | 0 | — |
| 611 | Coulé montant | 76 | U+F04C | `text.staff.symbol.special.ornaments` | 0 | — |
| 612 | Coulé descendant | 80 | U+F050 | `text.staff.symbol.special.ornaments` | 0 | — |
| 613 | Turn | 84 | U+F054 | `text.staff.symbol.special.ornaments` | 0 | — |
| 614 | Cadence | 169 | U+F0A9 | `text.staff.symbol.special.ornaments` | 0 | — |
| 615 | Cadence (J.S. Bach) | 67 | U+F043 | `text.staff.symbol.special.ornaments` | 0 | — |
| 616 | Cadence (C.P.E. Bach) | 68 | U+F044 | `text.staff.symbol.special.ornaments` | 0 | — |
| 617 | Double cadence | 105 | U+F069 | `text.staff.symbol.special.ornaments` | 0 | — |
| 618 | Tremblement appuyé | 106 | U+F06A | `text.staff.symbol.special.ornaments` | 0 | — |
| 619 | Double cadnece coupée | 107 | U+F06B | `text.staff.symbol.special.ornaments` | 0 | — |
| 620 | Alternative trill segment (internal) | 184 | U+F0B8 | `text.staff.symbol.special.ornaments` | 0 | — |
| 621 | Tour de chant | 60 | U+F03C | `text.staff.symbol.special.ornaments` | 0 | — |
| 622 | Balkan | 87 | U+F057 | `text.staff.symbol.special.ornaments` | 0 | — |
| 623 | Balkan | 86 | U+F056 | `text.staff.symbol.special.ornaments` | 0 | — |
| 624 | Port de voix doublé | 103 | U+F067 | `text.staff.symbol.special.ornaments` | 0 | — |
| 625 | Port de voix doublé | 104 | U+F068 | `text.staff.symbol.special.ornaments` | 0 | — |
| 626 | Shake | 100 | U+F064 | `text.staff.symbol.special.ornaments` | 0 | — |
| 627 | Shake | 72 | U+F048 | `text.staff.symbol.special.ornaments` | 0 | — |
| 628 | Quilisma 3 | 177 | U+F0B1 | `text.staff.symbol.special.ornaments` | 0 | — |
| 629 | Quilisma 4 | 168 | U+F0A8 | `text.staff.symbol.special.ornaments` | 0 | — |
| 630 | Oriscus | 78 | U+F04E | `text.staff.symbol.special.ornaments` | 0 | — |
| 631 | — | 0 | — | `text.staff.symbol.special` | 0 | — |
| 632 | — | 0 | — | `text.staff.symbol.special` | 0 | — |
| 633 | — | 0 | — | `text.staff.symbol.special` | 0 | — |
| 634 | — | 0 | — | `text.staff.symbol.special` | 0 | — |
| 635 | — | 0 | — | `text.staff.symbol.special` | 0 | — |
| 636 | — | 0 | — | `text.staff.symbol.special` | 0 | — |
| 637 | — | 0 | — | `text.staff.symbol.special` | 0 | — |
| 638 | — | 0 | — | `text.staff.symbol.special` | 0 | — |
| 639 | — | 0 | — | `text.staff.symbol.special` | 0 | — |

### 3.26 Arrows (640-671)

| Index | Name (S) | Char | Unicode | Text style | Attach | Playback (S) |
|---|---|---|---|---|---|---|
| 640 | Arrow up | 70 | U+F046 | `text.staff.symbol.special.extra` | 0 | — |
| 641 | Arrow down | 73 | U+F049 | `text.staff.symbol.special.extra` | 0 | — |
| 642 | Arrow left | 123 | U+F07B | `text.staff.symbol.special.extra` | 0 | — |
| 643 | Arrow right | 95 | U+F05F | `text.staff.symbol.special.extra` | 0 | — |
| 644 | Arrow left up | 100 | U+F064 | `text.staff.symbol.special.extra` | 0 | — |
| 645 | Arrow right up | 99 | U+F063 | `text.staff.symbol.special.extra` | 0 | — |
| 646 | Arrow left down | 80 | U+F050 | `text.staff.symbol.special.extra` | 0 | — |
| 647 | Arrow right down | 76 | U+F04C | `text.staff.symbol.special.extra` | 0 | — |
| 648 | Arrow head up | 201 | U+F0C9 | `text.staff.symbol.special.extra` | 0 | — |
| 649 | Arrow head down | 118 | U+F076 | `text.staff.symbol.special.extra` | 0 | — |
| 650 | Arrow head left | 120 | U+F078 | `text.staff.symbol.special.extra` | 0 | — |
| 651 | Arrow head right | 119 | U+F077 | `text.staff.symbol.special.extra` | 0 | — |
| 652 | Arrow head left up | 175 | U+F0AF | `text.staff.symbol.special.extra` | 0 | — |
| 653 | Arrow head right up | 81 | U+F051 | `text.staff.symbol.special.extra` | 0 | — |
| 654 | Arrow head left down | 104 | U+F068 | `text.staff.symbol.special.extra` | 0 | — |
| 655 | Arrow head right down | 103 | U+F067 | `text.staff.symbol.special.extra` | 0 | — |
| 656 | Arrow head (small) up | 38 | U+F026 | `text.staff.symbol.special.extra` | 0 | — |
| 657 | Arrow head (small) down | 39 | U+F027 | `text.staff.symbol.special.extra` | 0 | — |
| 658 | Arrow head (small) left | 179 | U+F0B3 | `text.staff.symbol.special.extra` | 0 | — |
| 659 | Arrow head (small) right | 180 | U+F0B4 | `text.staff.symbol.special.extra` | 0 | — |
| 660 | Arrow head (small) left up | 189 | U+F0BD | `text.staff.symbol.special.extra` | 0 | — |
| 661 | Arrow head (small) right up | 199 | U+F0C7 | `text.staff.symbol.special.extra` | 0 | — |
| 662 | Arrow head (small) left down | 168 | U+F0A8 | `text.staff.symbol.special.extra` | 0 | — |
| 663 | Arrow head (small) right down | 200 | U+F0C8 | `text.staff.symbol.special.extra` | 0 | — |
| 664 | — | 0 | — | `text.staff.symbol.special` | 0 | — |
| 665 | — | 0 | — | `text.staff.symbol.special` | 0 | — |
| 666 | — | 0 | — | `text.staff.symbol.special` | 0 | — |
| 667 | — | 0 | — | `text.staff.symbol.special` | 0 | — |
| 668 | — | 0 | — | `text.staff.symbol.special` | 0 | — |
| 669 | — | 0 | — | `text.staff.symbol.special` | 0 | — |
| 670 | — | 0 | — | `text.staff.symbol.special` | 0 | — |
| 671 | — | 0 | — | `text.staff.symbol.special` | 0 | — |

### 3.27 Clusters (672-687)

| Index | Name (S) | Char | Unicode | Text style | Attach | Playback (S) |
|---|---|---|---|---|---|---|
| 672 | Cluster half note third | 126 | U+F07E | `text.staff.symbol.special.extra` | 0 | — |
| 673 | Cluster half note fourth | 202 | U+F0CA | `text.staff.symbol.special.extra` | 0 | — |
| 674 | Cluster half note fifth | 228 | U+F0E4 | `text.staff.symbol.special.extra` | 0 | — |
| 675 | Cluster half note sixth | 219 | U+F0DB | `text.staff.symbol.special.extra` | 0 | — |
| 676 | Cluster half note seventh | 224 | U+F0E0 | `text.staff.symbol.special.extra` | 0 | — |
| 677 | Cluster half note octave | 221 | U+F0DD | `text.staff.symbol.special.extra` | 0 | — |
| 678 | Cluster half note ninth | 186 | U+F0BA | `text.staff.symbol.special.extra` | 0 | — |
| 679 | Cluster quarter note third | 226 | U+F0E2 | `text.staff.symbol.special.extra` | 0 | — |
| 680 | Cluster quarter note fourth | 220 | U+F0DC | `text.staff.symbol.special.extra` | 0 | — |
| 681 | Cluster quarter note fifth | 193 | U+F0C1 | `text.staff.symbol.special.extra` | 0 | — |
| 682 | Cluster quarter note sixth | 211 | U+F0D3 | `text.staff.symbol.special.extra` | 0 | — |
| 683 | Cluster quarter note seventh | 213 | U+F0D5 | `text.staff.symbol.special.extra` | 0 | — |
| 684 | Cluster quarter note octave | 215 | U+F0D7 | `text.staff.symbol.special.extra` | 0 | — |
| 685 | Cluster quarter note ninth | 218 | U+F0DA | `text.staff.symbol.special.extra` | 0 | — |
| 686 | Cluster lines | 225 | U+F0E1 | `text.staff.symbol.special.extra` | 0 | — |
| 687 | — | 0 | — | `text.staff.symbol.special` | 0 | — |

### 3.28 More techniques (688-703)

| Index | Name (S) | Char | Unicode | Text style | Attach | Playback (S) |
|---|---|---|---|---|---|---|
| 688 | Piano | 91 | U+F05B | `text.staff.symbol.special.extra` | 0 | — |
| 689 | Z | 212 | U+F0D4 | `text.staff.symbol.special.extra` | 0 | — |
| 690 | Cross | 122 | U+F07A | `text.staff.symbol.special.extra` | 0 | — |
| 691 | Mouth | 106 | U+F06A | `text.staff.symbol.special.extra` | 0 | — |
| 692 | Mouth closed | 107 | U+F06B | `text.staff.symbol.special.extra` | 0 | — |
| 693 | Mouth closed | 125 | U+F07D | `text.staff.symbol.special.extra` | 0 | — |
| 694 | Mouth | 0 | — | `text.staff.symbol.special.extra` | 0 | — |
| 695 | — | 60 | U+F03C | `text.staff.symbol.special.extra` | 0 | — |
| 696 | Z through stem (alternate) | 60 | U+F03C | `text.staff.symbol.special.extra` | 0 | — |
| 697 | — | 0 | — | `text.staff.symbol.special` | 0 | — |
| 698 | — | 0 | — | `text.staff.symbol.special` | 0 | — |
| 699 | — | 0 | — | `text.staff.symbol.special` | 0 | — |
| 700 | — | 0 | — | `text.staff.symbol.special` | 0 | — |
| 701 | — | 0 | — | `text.staff.symbol.special` | 0 | — |
| 702 | — | 0 | — | `text.staff.symbol.special` | 0 | — |
| 703 | — | 0 | — | `text.staff.symbol.special` | 0 | — |

### 3.29 More clefs (704-719)

| Index | Name (S) | Char | Unicode | Text style | Attach | Playback (S) |
|---|---|---|---|---|---|---|
| 704 | C clef (big) | 173 | U+F0AD | `text.staff.symbol.special.extra` | 0 | — |
| 705 | C clef (small) | 33 | U+F021 | `text.staff.symbol.special.extra` | 0 | — |
| 706 | C to F clef | 35 | U+F023 | `text.staff.symbol.special.extra` | 0 | — |
| 707 | F to C clef | 36 | U+F024 | `text.staff.symbol.special.extra` | 0 | — |
| 708 | Alto clef | 55 | U+F037 | `text.staff.symbol.special.extra` | 0 | — |
| 709 | Treble clef (rotated 180 deg.) | 50 | U+F032 | `text.staff.symbol.special.extra` | 0 | — |
| 710 | Treble clef (mirrored) | 51 | U+F033 | `text.staff.symbol.special.extra` | 0 | — |
| 711 | Bass clef (rotated 180 deg.) | 42 | U+F02A | `text.staff.symbol.special.extra` | 0 | — |
| 712 | Bass clef (mirrored) | 233 | U+F0E9 | `text.staff.symbol.special.extra` | 0 | — |
| 713 | Alto clef (rotated 180 deg.) | 232 | U+F0E8 | `text.staff.symbol.special.extra` | 0 | — |
| 714 | Bass clef | 188 | U+F0BC | `text.staff.symbol.special.extra` | 0 | — |
| 715 | Treble clef | 177 | U+F0B1 | `text.staff.symbol.special.extra` | 0 | — |
| 716 | — | 0 | — | `text.staff.symbol.special` | 0 | — |
| 717 | — | 0 | — | `text.staff.symbol.special` | 0 | — |
| 718 | — | 0 | — | `text.staff.symbol.special` | 0 | — |
| 719 | — | 0 | — | `text.staff.symbol.special` | 0 | — |

### 3.30 Round noteheads (720-751)

| Index | Name (S) | Char | Unicode | Text style | Attach | Playback (S) |
|---|---|---|---|---|---|---|
| 720 | Circle double-size notehead | 82 | U+F052 | `text.staff.symbol.special.extra` | 0 | — |
| 721 | Circle double-size notehead line | 83 | U+F053 | `text.staff.symbol.special.extra` | 0 | — |
| 722 | Circle double-size notehead arrow | 84 | U+F054 | `text.staff.symbol.special.extra` | 0 | — |
| 723 | Circle double-size notehead arrow | 86 | U+F056 | `text.staff.symbol.special.extra` | 0 | — |
| 724 | Circle double-sized notehead | 87 | U+F057 | `text.staff.symbol.special.extra` | 0 | — |
| 725 | Circle double-size notehead line | 88 | U+F058 | `text.staff.symbol.special.extra` | 0 | — |
| 726 | Circle double-size notehead arrow | 112 | U+F070 | `text.staff.symbol.special.extra` | 0 | — |
| 727 | Circle double-size notehead arrow | 114 | U+F072 | `text.staff.symbol.special.extra` | 0 | — |
| 728 | Circle double-size notehead dot | 187 | U+F0BB | `text.staff.symbol.special.extra` | 0 | — |
| 729 | Circle double-size notehead dot line | 77 | U+F04D | `text.staff.symbol.special.extra` | 0 | — |
| 730 | Round half notehead | 44 | U+F02C | `text.staff.symbol.special.extra` | 0 | — |
| 731 | Round quarter notehead | 115 | U+F073 | `text.staff.symbol.special.extra` | 0 | — |
| 732 | Round half notehead vertical line | 101 | U+F065 | `text.staff.symbol.special.extra` | 0 | — |
| 733 | Round half notehead lines | 98 | U+F062 | `text.staff.symbol.special.extra` | 0 | — |
| 734 | Round half notehead with dot | 102 | U+F066 | `text.staff.symbol.special.extra` | 0 | — |
| 735 | — | 0 | — | `text.staff.symbol.special` | 0 | — |
| 736 | Piano technique | 92 | U+F05C | `text.staff.symbol.special.extra` | 0 | — |
| 737 | Piano technique | 93 | U+F05D | `text.staff.symbol.special.extra` | 0 | — |
| 738 | Piano technique | 94 | U+F05E | `text.staff.symbol.special.extra` | 0 | — |
| 739 | Piano technique | 96 | U+F060 | `text.staff.symbol.special.extra` | 0 | — |
| 740 | Special box | 64 | U+F040 | `text.staff.symbol.special.extra` | 0 | — |
| 741 | Special box | 63 | U+F03F | `text.staff.symbol.special.extra` | 0 | — |
| 742 | Special box with stem down | 66 | U+F042 | `text.staff.symbol.special.extra` | 0 | — |
| 743 | Special box with stem up | 79 | U+F04F | `text.staff.symbol.special.extra` | 0 | — |
| 744 | Special box with stem down | 67 | U+F043 | `text.staff.symbol.special.extra` | 0 | — |
| 745 | Special box with stem up | 57 | U+F039 | `text.staff.symbol.special.extra` | 0 | — |
| 746 | Half notehead with cross | 45 | U+F02D | `text.staff.symbol.special.extra` | 0 | — |
| 747 | Quarter notehead with cross | 41 | U+F029 | `text.staff.symbol.special.extra` | 0 | — |
| 748 | Quarter beat (for stem) | 86 | U+F056 | `text.staff.symbol.special` | 0 | — |
| 749 | Half beat (for stem) | 43 | U+F02B | `text.staff.symbol.special` | 0 | — |
| 750 | Quarter beat (small) | 87 | U+F057 | `text.staff.symbol.special` | 0 | — |
| 751 | Cross notehead (large) | 204 | U+F0CC | `text.staff.symbol.special.extra` | 0 | — |

### 3.31 More accidentals (752-767)

| Index | Name (S) | Char | Unicode | Text style | Attach | Playback (S) |
|---|---|---|---|---|---|---|
| 752 | Alternate quarter sharp | 58 | U+F03A | `text.staff.symbol.special.extra` | 0 | — |
| 753 | Alternate three-quarter sharp | 43 | U+F02B | `text.staff.symbol.special.extra` | 0 | — |
| 754 | Alternate three-quarter sharp | 111 | U+F06F | `text.staff.symbol.special.extra` | 0 | — |
| 755 | Alternate quarter sharp | 49 | U+F031 | `text.staff.symbol.special.extra` | 0 | — |
| 756 | Alternate quarter flat | 34 | U+F022 | `text.staff.symbol.special.extra` | 0 | — |
| 757 | Inverted flat | 52 | U+F034 | `text.staff.symbol.special.extra` | 0 | — |
| 758 | Inverted double flat | 54 | U+F036 | `text.staff.symbol.special.extra` | 0 | — |
| 759 | — | 0 | — | `text.staff.symbol.special` | 0 | — |
| 760 | Special fermata (Henze) | 40 | U+F028 | `text.staff.symbol.special.extra` | 0 | — |
| 761 | Special fermata (Henze) | 121 | U+F079 | `text.staff.symbol.special.extra` | 0 | — |
| 762 | — | 0 | — | `text.staff.symbol.special` | 0 | — |
| 763 | — | 0 | — | `text.staff.symbol.special` | 0 | — |
| 764 | — | 0 | — | `text.staff.symbol.special` | 0 | — |
| 765 | — | 0 | — | `text.staff.symbol.special` | 0 | — |
| 766 | — | 0 | — | `text.staff.symbol.special` | 0 | — |
| 767 | — | 0 | — | `text.staff.symbol.special` | 0 | — |

### 3.32 Special stems (768-783)

| Index | Name (S) | Char | Unicode | Text style | Attach | Playback (S) |
|---|---|---|---|---|---|---|
| 768 | Special stem | 89 | U+F059 | `text.staff.symbol.special.extra` | 0 | — |
| 769 | Special stem | 97 | U+F061 | `text.staff.symbol.special.extra` | 0 | — |
| 770 | Special stem | 37 | U+F025 | `text.staff.symbol.special.extra` | 0 | — |
| 771 | Special stem | 46 | U+F02E | `text.staff.symbol.special.extra` | 0 | — |
| 772 | Special stem / note | 61 | U+F03D | `text.staff.symbol.special.extra` | 0 | — |
| 773 | Special stem / note | 62 | U+F03E | `text.staff.symbol.special.extra` | 0 | — |
| 774 | Special stem / note | 65 | U+F041 | `text.staff.symbol.special.extra` | 0 | — |
| 775 | Special chord sign | 59 | U+F03B | `text.staff.symbol.special.extra` | 0 | — |
| 776 | Special chord sign | 53 | U+F035 | `text.staff.symbol.special.extra` | 0 | — |
| 777 | Special stem / chord | 48 | U+F030 | `text.staff.symbol.special.extra` | 0 | — |
| 778 | Special stem / chord | 47 | U+F02F | `text.staff.symbol.special.extra` | 0 | — |
| 779 | — | 0 | — | `text.staff.symbol.special` | 0 | — |
| 780 | — | 0 | — | `text.staff.symbol.special` | 0 | — |
| 781 | — | 0 | — | `text.staff.symbol.special` | 0 | — |
| 782 | — | 0 | — | `text.staff.symbol.special` | 0 | — |
| 783 | — | 0 | — | `text.staff.symbol.special` | 0 | — |

### 3.33 More conductor (784-799)

| Index | Name (S) | Char | Unicode | Text style | Attach | Playback (S) |
|---|---|---|---|---|---|---|
| 784 | Conductor sign | 113 | U+F071 | `text.staff.symbol.special.extra` | 1 | — |
| 785 | Conductor sign | 116 | U+F074 | `text.staff.symbol.special.extra` | 1 | — |
| 786 | Conductor sign | 124 | U+F07C | `text.staff.symbol.special.extra` | 1 | — |
| 787 | Conductor sign | 181 | U+F0B5 | `text.staff.symbol.special.extra` | 1 | — |
| 788 | Conductor sign | 108 | U+F06C | `text.staff.symbol.special.extra` | 1 | — |
| 789 | — | 0 | — | `text.staff.symbol.special` | 0 | — |
| 790 | Cresc. small add. | 214 | U+F0D6 | `text.staff.symbol.special.extra` | 0 | — |
| 791 | Cresc. big add. | 249 | U+F0F9 | `text.staff.symbol.special.extra` | 0 | — |
| 792 | — | 0 | — | `text.staff.symbol.special` | 0 | — |
| 793 | Special arrow left | 90 | U+F05A | `text.staff.symbol.special.extra` | 0 | — |
| 794 | — | 0 | — | `text.staff.symbol.special` | 0 | — |
| 795 | — | 0 | — | `text.staff.symbol.special` | 0 | — |
| 796 | — | 0 | — | `text.staff.symbol.special` | 0 | — |
| 797 | — | 0 | — | `text.staff.symbol.special` | 0 | — |
| 798 | — | 0 | — | `text.staff.symbol.special` | 0 | — |
| 799 | — | 0 | — | `text.staff.symbol.special` | 0 | — |

### 3.34 Prolations (800-815)

| Index | Name (S) | Char | Unicode | Text style | Attach | Playback (S) |
|---|---|---|---|---|---|---|
| 800 | Prolation | 71 | U+F047 | `text.staff.symbol.special.extra` | 0 | — |
| 801 | Prolation | 72 | U+F048 | `text.staff.symbol.special.extra` | 0 | — |
| 802 | Prolation | 68 | U+F044 | `text.staff.symbol.special.extra` | 0 | — |
| 803 | Prolation | 78 | U+F04E | `text.staff.symbol.special.extra` | 0 | — |
| 804 | Prolation | 56 | U+F038 | `text.staff.symbol.special.extra` | 0 | — |
| 805 | Tempus imperfectum | 176 | U+F0B0 | `text.staff.symbol.special.extra` | 0 | — |
| 806 | — | 0 | — | `text.staff.symbol.special` | 0 | — |
| 807 | Pressus | 160 | U+F0A0 | `text.staff.symbol.special.extra` | 0 | — |
| 808 | Up two | 163 | U+F0A3 | `text.staff.symbol.special.extra` | 0 | — |
| 809 | Down two | 164 | U+F0A4 | `text.staff.symbol.special.extra` | 0 | — |
| 810 | Up three | 178 | U+F0B2 | `text.staff.symbol.special.extra` | 0 | — |
| 811 | Down three | 165 | U+F0A5 | `text.staff.symbol.special.extra` | 0 | — |
| 812 | Up four | 167 | U+F0A7 | `text.staff.symbol.special.extra` | 0 | — |
| 813 | Down four | 185 | U+F0B9 | `text.staff.symbol.special.extra` | 0 | — |
| 814 | Liquescens | 161 | U+F0A1 | `text.staff.symbol.special.extra` | 0 | — |
| 815 | Custos | 162 | U+F0A2 | `text.staff.symbol.special.extra` | 0 | — |

### 3.35 Miscellaneous (816-831)

| Index | Name (S) | Char | Unicode | Text style | Attach | Playback (S) |
|---|---|---|---|---|---|---|
| 816 | Normal leger lines | 46 | U+F02E | `text.staff.symbol.special` | 0 | — |
| 817 | Whole note leger lines | 47 | U+F02F | `text.staff.symbol.special` | 0 | — |
| 818 | Cue note leger lines | 48 | U+F030 | `text.staff.symbol.special` | 0 | — |
| 819 | Choral divide arrow | 0 | — | `text.staff.symbol.special` | 0 | — |
| 820 | — | 0 | — | `text.staff.symbol.common` | 0 | — |
| 821 | — | 0 | — | `text.staff.symbol.common` | 0 | — |
| 822 | — | 0 | — | `text.staff.symbol.common` | 0 | — |
| 823 | — | 0 | — | `text.staff.symbol.common` | 0 | — |
| 824 | — | 0 | — | `text.staff.symbol.common` | 0 | — |
| 825 | — | 0 | — | `text.staff.symbol.common` | 0 | — |
| 826 | — | 0 | — | `text.staff.symbol.common` | 0 | — |
| 827 | — | 0 | — | `text.staff.symbol.common` | 0 | — |
| 828 | — | 0 | — | `text.staff.symbol.common` | 0 | — |
| 829 | — | 0 | — | `text.staff.symbol.common` | 0 | — |
| 830 | — | 0 | — | `text.staff.symbol.common` | 0 | — |
| 831 | — | 0 | — | `text.staff.symbol.common` | 0 | — |

### 3.36 Brackets (832-863)

| Index | Name (S) | Char | Unicode | Text style | Attach | Playback (S) |
|---|---|---|---|---|---|---|
| 832 | Opening parens. (2 lines) | 47 | U+002F | `text.staff.symbol.figured.bass.extras` | 0 | — |
| 833 | Closing parens. (2 lines) | 48 | U+0030 | `text.staff.symbol.figured.bass.extras` | 0 | — |
| 834 | Opening parens. (3 lines) | 53 | U+0035 | `text.staff.symbol.figured.bass.extras` | 0 | — |
| 835 | Closing parens. (3 lines) | 65 | U+0041 | `text.staff.symbol.figured.bass.extras` | 0 | — |
| 836 | Opening bracket (2 lines) | 79 | U+004F | `text.staff.symbol.figured.bass.extras` | 0 | — |
| 837 | Closing bracket (2 lines) | 82 | U+0052 | `text.staff.symbol.figured.bass.extras` | 0 | — |
| 838 | Opening bracket (3 lines) | 83 | U+0053 | `text.staff.symbol.figured.bass.extras` | 0 | — |
| 839 | Closing bracket (3 lines) | 84 | U+0054 | `text.staff.symbol.figured.bass.extras` | 0 | — |
| 840 | Parentheses (2 lines, 1 char) | 38 | U+0026 | `text.staff.symbol.figured.bass.extras` | 0 | — |
| 841 | Parentheses (3 lines, 1 char) | 194 | U+00C2 | `text.staff.symbol.figured.bass.extras` | 0 | — |
| 842 | Parentheses (1 line, 2 chars) | 71 | U+0047 | `text.staff.symbol.figured.bass.extras` | 0 | — |
| 843 | Parentheses (2 lines, 2 chars) | 34 | U+0022 | `text.staff.symbol.figured.bass.extras` | 0 | — |
| 844 | Parentheses (3 lines, 2 chars) | 44 | U+002C | `text.staff.symbol.figured.bass.extras` | 0 | — |
| 845 | Brackets (2 lines, 1 char) | 40 | U+0028 | `text.staff.symbol.figured.bass.extras` | 0 | — |
| 846 | Brackets (3 lines, 1 char) | 41 | U+0029 | `text.staff.symbol.figured.bass.extras` | 0 | — |
| 847 | — | 0 | — | `text.staff.symbol.common` | 0 | — |
| 848 | Brackets (1 line, 1 char) | 66 | U+0042 | `text.staff.symbol.figured.bass.extras` | 0 | — |
| 849 | Brackets (2 lines, 2 chars) | 52 | U+0034 | `text.staff.symbol.figured.bass.extras` | 0 | — |
| 850 | Brackets (3 lines, 2 chars) | 43 | U+002B | `text.staff.symbol.figured.bass.extras` | 0 | — |
| 851 | — | 0 | — | `text.staff.symbol.common` | 0 | — |
| 852 | — | 0 | — | `text.staff.symbol.common` | 0 | — |
| 853 | — | 0 | — | `text.staff.symbol.common` | 0 | — |
| 854 | — | 0 | — | `text.staff.symbol.common` | 0 | — |
| 855 | — | 0 | — | `text.staff.symbol.common` | 0 | — |
| 856 | — | 0 | — | `text.staff.symbol.common` | 0 | — |
| 857 | — | 0 | — | `text.staff.symbol.common` | 0 | — |
| 858 | — | 0 | — | `text.staff.symbol.common` | 0 | — |
| 859 | — | 0 | — | `text.staff.symbol.common` | 0 | — |
| 860 | — | 0 | — | `text.staff.symbol.common` | 0 | — |
| 861 | — | 0 | — | `text.staff.symbol.common` | 0 | — |
| 862 | — | 0 | — | `text.staff.symbol.common` | 0 | — |
| 863 | — | 0 | — | `text.staff.symbol.common` | 0 | — |

### 3.37 Note names (864-927)

| Index | Name (S) | Char | Unicode | Text style | Attach | Playback (S) |
|---|---|---|---|---|---|---|
| 864 | Note name (quarter, A flat) | 0 | U+F000 | `text.staff.symbol.noteheads.notenames` | 0 | — |
| 865 | Note name (quarter, A) | 0 | U+F000 | `text.staff.symbol.noteheads.notenames` | 0 | — |
| 866 | Note name (quarter, A sharp) | 0 | U+F000 | `text.staff.symbol.noteheads.notenames` | 0 | — |
| 867 | Note name (quarter, B flat) | 0 | U+F000 | `text.staff.symbol.noteheads.notenames` | 0 | — |
| 868 | Note name (quarter, B) | 0 | U+F000 | `text.staff.symbol.noteheads.notenames` | 0 | — |
| 869 | Note name (quarter, B sharp) | 0 | U+F000 | `text.staff.symbol.noteheads.notenames` | 0 | — |
| 870 | Note name (quarter, C flat) | 0 | U+F000 | `text.staff.symbol.noteheads.notenames` | 0 | — |
| 871 | Note name (quarter, C) | 0 | U+F000 | `text.staff.symbol.noteheads.notenames` | 0 | — |
| 872 | Note name (quarter, C sharp) | 0 | U+F000 | `text.staff.symbol.noteheads.notenames` | 0 | — |
| 873 | Note name (quarter, D flat) | 0 | U+F000 | `text.staff.symbol.noteheads.notenames` | 0 | — |
| 874 | Note name (quarter, D) | 0 | U+F000 | `text.staff.symbol.noteheads.notenames` | 0 | — |
| 875 | Note name (quarter, D sharp) | 0 | U+F000 | `text.staff.symbol.noteheads.notenames` | 0 | — |
| 876 | Note name (quarter, E flat) | 0 | U+F000 | `text.staff.symbol.noteheads.notenames` | 0 | — |
| 877 | Note name (quarter, E) | 0 | U+F000 | `text.staff.symbol.noteheads.notenames` | 0 | — |
| 878 | Note name (quarter, E sharp) | 0 | U+F000 | `text.staff.symbol.noteheads.notenames` | 0 | — |
| 879 | Note name (quarter, F flat) | 0 | U+F000 | `text.staff.symbol.noteheads.notenames` | 0 | — |
| 880 | Note name (quarter, F) | 0 | U+F000 | `text.staff.symbol.noteheads.notenames` | 0 | — |
| 881 | Note name (quarter, F sharp) | 0 | U+F000 | `text.staff.symbol.noteheads.notenames` | 0 | — |
| 882 | Note name (quarter, G flat) | 0 | U+F000 | `text.staff.symbol.noteheads.notenames` | 0 | — |
| 883 | Note name (quarter, G) | 0 | U+F000 | `text.staff.symbol.noteheads.notenames` | 0 | — |
| 884 | Note name (quarter, G sharp) | 0 | U+F000 | `text.staff.symbol.noteheads.notenames` | 0 | — |
| 885 | Note name (half, A flat) | 0 | U+F000 | `text.staff.symbol.noteheads.notenames` | 0 | — |
| 886 | Note name (half, A) | 0 | U+F000 | `text.staff.symbol.noteheads.notenames` | 0 | — |
| 887 | Note name (half, A sharp) | 0 | U+F000 | `text.staff.symbol.noteheads.notenames` | 0 | — |
| 888 | Note name (half, B flat) | 0 | U+F000 | `text.staff.symbol.noteheads.notenames` | 0 | — |
| 889 | Note name (half, B) | 0 | U+F000 | `text.staff.symbol.noteheads.notenames` | 0 | — |
| 890 | Note name (half, B sharp) | 0 | U+F000 | `text.staff.symbol.noteheads.notenames` | 0 | — |
| 891 | Note name (half, C flat) | 0 | U+F000 | `text.staff.symbol.noteheads.notenames` | 0 | — |
| 892 | Note name (half, C) | 0 | U+F000 | `text.staff.symbol.noteheads.notenames` | 0 | — |
| 893 | Note name (half, C sharp) | 0 | U+F000 | `text.staff.symbol.noteheads.notenames` | 0 | — |
| 894 | Note name (half, D flat) | 0 | U+F000 | `text.staff.symbol.noteheads.notenames` | 0 | — |
| 895 | Note name (half, D) | 0 | U+F000 | `text.staff.symbol.noteheads.notenames` | 0 | — |
| 896 | Note name (half, D sharp) | 0 | U+F000 | `text.staff.symbol.noteheads.notenames` | 0 | — |
| 897 | Note name (half, E flat) | 0 | U+F000 | `text.staff.symbol.noteheads.notenames` | 0 | — |
| 898 | Note name (half, E) | 0 | U+F000 | `text.staff.symbol.noteheads.notenames` | 0 | — |
| 899 | Note name (half, E sharp) | 0 | U+F000 | `text.staff.symbol.noteheads.notenames` | 0 | — |
| 900 | Note name (half, F flat) | 0 | U+F000 | `text.staff.symbol.noteheads.notenames` | 0 | — |
| 901 | Note name (half, F) | 0 | U+F000 | `text.staff.symbol.noteheads.notenames` | 0 | — |
| 902 | Note name (half, F sharp) | 0 | U+F000 | `text.staff.symbol.noteheads.notenames` | 0 | — |
| 903 | Note name (half, G flat) | 0 | U+F000 | `text.staff.symbol.noteheads.notenames` | 0 | — |
| 904 | Note name (half, G) | 0 | U+F000 | `text.staff.symbol.noteheads.notenames` | 0 | — |
| 905 | Note name (half, G sharp) | 0 | U+F000 | `text.staff.symbol.noteheads.notenames` | 0 | — |
| 906 | Note name (whole, A flat) | 0 | U+F000 | `text.staff.symbol.noteheads.notenames` | 0 | — |
| 907 | Note name (whole, A) | 0 | U+F000 | `text.staff.symbol.noteheads.notenames` | 0 | — |
| 908 | Note name (whole, A sharp) | 0 | U+F000 | `text.staff.symbol.noteheads.notenames` | 0 | — |
| 909 | Note name (whole, B flat) | 0 | U+F000 | `text.staff.symbol.noteheads.notenames` | 0 | — |
| 910 | Note name (whole, B) | 0 | U+F000 | `text.staff.symbol.noteheads.notenames` | 0 | — |
| 911 | Note name (whole, B sharp) | 0 | U+F000 | `text.staff.symbol.noteheads.notenames` | 0 | — |
| 912 | Note name (whole, C flat) | 0 | U+F000 | `text.staff.symbol.noteheads.notenames` | 0 | — |
| 913 | Note name (whole, C) | 0 | U+F000 | `text.staff.symbol.noteheads.notenames` | 0 | — |
| 914 | Note name (whole, C sharp) | 0 | U+F000 | `text.staff.symbol.noteheads.notenames` | 0 | — |
| 915 | Note name (whole, D flat) | 0 | U+F000 | `text.staff.symbol.noteheads.notenames` | 0 | — |
| 916 | Note name (whole, D) | 0 | U+F000 | `text.staff.symbol.noteheads.notenames` | 0 | — |
| 917 | Note name (whole, D sharp) | 0 | U+F000 | `text.staff.symbol.noteheads.notenames` | 0 | — |
| 918 | Note name (whole, E flat) | 0 | U+F000 | `text.staff.symbol.noteheads.notenames` | 0 | — |
| 919 | Note name (whole, E) | 0 | U+F000 | `text.staff.symbol.noteheads.notenames` | 0 | — |
| 920 | Note name (whole, E sharp) | 0 | U+F000 | `text.staff.symbol.noteheads.notenames` | 0 | — |
| 921 | Note name (whole, F flat) | 0 | U+F000 | `text.staff.symbol.noteheads.notenames` | 0 | — |
| 922 | Note name (whole, F) | 0 | U+F000 | `text.staff.symbol.noteheads.notenames` | 0 | — |
| 923 | Note name (whole, F sharp) | 0 | U+F000 | `text.staff.symbol.noteheads.notenames` | 0 | — |
| 924 | Note name (whole, G flat) | 0 | U+F000 | `text.staff.symbol.noteheads.notenames` | 0 | — |
| 925 | Note name (whole, G) | 0 | U+F000 | `text.staff.symbol.noteheads.notenames` | 0 | — |
| 926 | Note name (whole, G sharp) | 0 | U+F000 | `text.staff.symbol.noteheads.notenames` | 0 | — |
| 927 | — | 0 | — | `text.staff.symbol.special` | 0 | — |

### 3.38 User-defined (928-943)

| Index | Name (S) | Char | Unicode | Text style | Attach | Playback (S) |
|---|---|---|---|---|---|---|
| 928 | — | 0 | — | `text.staff.symbol.common` | 0 | — |
| 929 | — | 0 | — | `text.staff.symbol.common` | 0 | — |
| 930 | — | 0 | — | `text.staff.symbol.common` | 0 | — |
| 931 | — | 0 | — | `text.staff.symbol.common` | 0 | — |
| 932 | — | 0 | — | `text.staff.symbol.common` | 0 | — |
| 933 | — | 0 | — | `text.staff.symbol.common` | 0 | — |
| 934 | — | 0 | — | `text.staff.symbol.common` | 0 | — |
| 935 | — | 0 | — | `text.staff.symbol.common` | 0 | — |
| 936 | — | 0 | — | `text.staff.symbol.common` | 0 | — |
| 937 | — | 0 | — | `text.staff.symbol.common` | 0 | — |
| 938 | — | 0 | — | `text.staff.symbol.common` | 0 | — |
| 939 | — | 0 | — | `text.staff.symbol.common` | 0 | — |
| 940 | — | 0 | — | `text.staff.symbol.common` | 0 | — |
| 941 | — | 0 | — | `text.staff.symbol.common` | 0 | — |
| 942 | — | 0 | — | `text.staff.symbol.common` | 0 | — |
| 943 | — | 0 | — | `text.staff.symbol.common` | 0 | — |

## 4. Noteheads (31)

Gallery **Notations > Noteheads > Type**; shortcut Alt+Shift (Option+Shift) + type number on the main keyboard, two digits typed quickly for types above 9, Shift-+/– cycles (R p.387-R p.388); type number = SIF Index = ManuScript `NoteStyle`. Glyphs: four slots NoteHead0-3 per duration class (slot meaning inferred: 0 = breve/whole-ish, 1 = half, 2 = quarter and shorter, 3 = extra).

| Type | Name (S) | ManuScript constant (M) | Gallery category (G) | Gallery key (G) | Playable | Transposable | Accidentals | Stem | Ledger lines | Stem shortening | Glyph symbols 0/1/2/3 (S) | Playback (S) | Ref |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 0 | Normal | NormalNoteStyle | Common | NOTEHEADS_GALLERY_NORMAL | yes | yes | yes | yes | yes | 5 | 320 Quarter note / 321 Half note / 322 Whole note / 323 Double whole note | — | R p.387 |
| 1 | Cross | CrossNoteStyle | Common | NOTEHEADS_GALLERY_CROSS | yes | yes | yes | yes | yes | 12 | 326 Cross note / 327 Circled cross note / 327 Circled cross note / 327 Circled cross note | Dynamic 50:100 +mute | R p.387 |
| 2 | Diamond | DiamondNoteStyle | Common | NOTEHEADS_GALLERY_DIAMOND | yes | yes | yes | yes | yes | 2 | 330 Diamond note / 330 Diamond note / 331 Diamond whole note / 331 Diamond whole note | None  +harmonic | R p.387 |
| 3 | Beat without stem | BeatWithoutStemNoteStyle | Slashes | NOTEHEADS_GALLERY_BEAT_WITHOUT_STEM | no | no | no | no | no | 32 | 748 Quarter beat (for stem) / 749 Half beat (for stem) / 749 Half beat (for stem) / 749 Half beat (for stem) | — | R p.387 |
| 4 | Beat with stem | BeatNoteStyle | Slashes | NOTEHEADS_GALLERY_BEAT_WITH_STEM | no | no | no | yes | no | 32 | 748 Quarter beat (for stem) / 749 Half beat (for stem) / 749 Half beat (for stem) / 749 Half beat (for stem) | — | R p.387 |
| 5 | Cross or diamond | CrossOrDiamondNoteStyle | Percussion | NOTEHEADS_GALLERY_CROSS_OR_DIAMOND | yes | yes | yes | yes | yes | 2 | 326 Cross note / 330 Diamond note / 331 Diamond whole note / 331 Diamond whole note | — | R p.387 |
| 6 | Black & white diamond | BlackAndWhiteDiamondNoteStyle | Percussion | NOTEHEADS_GALLERY_CROSS_BLACK_AND_WHITE_DIAMOND | yes | yes | yes | yes | yes | 2 | 343 Black diamond note / 330 Diamond note / 331 Diamond whole note / 331 Diamond whole note | — | R p.387 |
| 7 | Headless | HeadlessNoteStyle | Special | NOTEHEADS_GALLERY_HEADLESS | yes | yes | no | yes | no | 0 | 399 Headless notehead / 399 Headless notehead / 399 Headless notehead / 399 Headless notehead | — | R p.387 |
| 8 | Stemless | StemlessNoteStyle | Special | NOTEHEADS_GALLERY_STEMLESS | yes | yes | yes | no | yes | 5 | 320 Quarter note / 321 Half note / 322 Whole note / 323 Double whole note | — | R p.387 |
| 9 | Silent | SilentNoteStyle | Special | NOTEHEADS_GALLERY_SILENT | no | yes | yes | yes | yes | 5 | 320 Quarter note / 321 Half note / 322 Whole note / 323 Double whole note | — | R p.387 |
| 10 | Small | CueNoteStyle | Special | NOTEHEADS_GALLERY_SMALL | yes | yes | yes | yes | yes | 5 | 348 Small quarter note / 349 Small half note / 342 Small whole note / 323 Double whole note | — | R p.387 |
| 11 | Slashed | SlashedNoteStyle | Percussion | NOTEHEADS_GALLERY_SLASHED | yes | yes | yes | yes | yes | 5 | 338 Slashed quarter note / 339 Slashed half note / 339 Slashed half note / 339 Slashed half note | — | R p.387 |
| 12 | Back slashed | BackSlashedNoteStyle | Percussion | NOTEHEADS_GALLERY_BACK_SLASHED | yes | yes | yes | yes | yes | 5 | 340 Slashed quarter note 2 / 341 Slashed half note 2 / 341 Slashed half note 2 / 341 Slashed half note 2 | — | R p.387 |
| 13 | Arrow down | ArrowDownNoteStyle | Percussion | NOTEHEADS_GALLERY_ARROW_DOWN | yes | yes | yes | yes | no | 5 | 334 Inverted triangle quarter / 335 Inverted triangle half / 335 Inverted triangle half / 335 Inverted triangle half | — | R p.387 |
| 14 | Arrow up | ArrowUpNoteStyle | Percussion | NOTEHEADS_GALLERY_ARROW_UP | yes | yes | yes | yes | no | 5 | 352 Shaped quarter note 1 / 353 Shaped half note 1 / 353 Shaped half note 1 / 353 Shaped half note 1 | — | R p.387 |
| 15 | Inverted triangle | InvertedTriangleNoteStyle | Percussion | NOTEHEADS_GALLERY_INVERTED_TRIANGLE | yes | yes | yes | yes | yes | -13 | 334 Inverted triangle quarter / 335 Inverted triangle half / 335 Inverted triangle half / 335 Inverted triangle half | — | R p.387 |
| 16 | Shaped note 1 | ShapedNote1NoteStyle | Shaped | NOTEHEADS_GALLERY_SHAPED_NOTE_1 | yes | yes | yes | yes | yes | 0 | 352 Shaped quarter note 1 / 353 Shaped half note 1 / 353 Shaped half note 1 / 353 Shaped half note 1 | — | R p.387 |
| 17 | Shaped note 2 | ShapedNote2NoteStyle | Shaped | NOTEHEADS_GALLERY_SHAPED_NOTE_2 | yes | yes | yes | yes | yes | 0 | 354 Shaped quarter note 2 / 355 Shaped half note 2 / 355 Shaped half note 2 / 355 Shaped half note 2 | — | R p.387 |
| 18 | Shaped note 3 | ShapedNote3NoteStyle | Shaped | NOTEHEADS_GALLERY_SHAPED_NOTE_3 | yes | yes | yes | yes | yes | 0 | 356 Shaped quarter note 3 / 357 Shaped half note 3 / 357 Shaped half note 3 / 357 Shaped half note 3 | — | R p.387 |
| 19 | Shaped note 4 (stem up) | ShapedNote4StemUpNoteStyle | Shaped | NOTEHEADS_GALLERY_SHAPED_NOTE_4_STEM_UP | yes | yes | yes | yes | yes | 0 | 358 Shaped quarter note 4 up / 359 Shaped half note 4 up / 359 Shaped half note 4 up / 359 Shaped half note 4 up | — | R p.387 |
| 20 | Shaped note 5 | ShapedNote5NoteStyle | Shaped | NOTEHEADS_GALLERY_SHAPED_NOTE_5 | yes | yes | yes | yes | yes | 5 | 362 Shaped quarter note 5 / 363 Shaped half note 5 / 322 Whole note / 323 Double whole note | — | R p.387 |
| 21 | Shaped note 6 | ShapedNote6NoteStyle | Shaped | NOTEHEADS_GALLERY_SHAPED_NOTE_6 | yes | yes | yes | yes | yes | 0 | 364 Shaped quarter note 6 / 365 Shaped half note 6 / 365 Shaped half note 6 / 365 Shaped half note 6 | — | R p.387 |
| 22 | Shaped note 7 | ShapedNote7NoteStyle | Shaped | NOTEHEADS_GALLERY_SHAPED_NOTE_7 | yes | yes | yes | yes | yes | 0 | 366 Shaped quarter note 7 / 367 Shaped half note 7 / 367 Shaped half note 7 / 367 Shaped half note 7 | — | R p.387 |
| 23 | Shaped note 4 (stem down) | ShapedNote4StemDownNoteStyle | Shaped | NOTEHEADS_GALLERY_SHAPED_NOTE_4_STEM_DOWN | yes | yes | yes | yes | yes | 0 | 360 Shaped quart note 4 down / 361 Shaped half note 4 down / 361 Shaped half note 4 down / 361 Shaped half note 4 down | — | R p.387 |
| 24 | Cross 2 | — | Percussion | — | yes | yes | yes | yes | yes | 5 | 326 Cross note / 329 Circled cross note 2 / 329 Circled cross note 2 / 329 Circled cross note 2 | — | R p.387 |
| 25 | Stick notation | — | Special | NOTEHEADS_GALLERY_STICK_NOTATION | no | no | no | yes | yes | 5 | 399 Headless notehead / 321 Half note / 322 Whole note / 399 Headless notehead | — | R p.387 |
| 26 | Large cross | — | Percussion | NOTEHEADS_GALLERY_LARGE_CROSS | yes | yes | yes | no | yes | 5 | 751 Cross notehead (large) / 749 Half beat (for stem) / 749 Half beat (for stem) / 749 Half beat (for stem) | — | R p.387 |
| 27 | Large stemless slash | — | Slashes | NOTEHEADS_GALLERY_STEMLESS_SLASH | no | no | no | no | no | 32 | 332 Quarter beat / 333 Half beat / 333 Half beat / 333 Half beat | — | R p.387 |
| 28 | Large slash with stem | — | Slashes | NOTEHEADS_GALLERY_LARGE_SLASH_WITH_STEM | no | no | no | yes | no | 32 | 332 Quarter beat / 333 Half beat / 333 Half beat / 333 Half beat | — | R p.387 |
| 29 | Cross (ornate) | — | Percussion | NOTEHEADS_GALLERY_CROSS_ORNATE | yes | yes | yes | yes | yes | 12 | 328 Cross note 2 / 327 Circled cross note / 327 Circled cross note / 327 Circled cross note | — | R p.387 |
| 30 | Ping | — | Percussion | NOTEHEADS_GALLERY_PING | yes | yes | yes | yes | yes | 12 | 734 Round half notehead with dot / 734 Round half notehead with dot / 734 Round half notehead with dot / 734 Round half notehead with dot | — | R p.387 |

Notehead gallery categories (G): Common · Slashes · Special · Percussion · Shaped · Other.

## 5. Articulations (16 + 4 jazz + 6 tremolo buttons)

Added from Keypad layout 4 (**F10**, "Articulation"); jazz articulations from layout 5 (**F11**); tremolos from layout 3 (**F9**, "Beams/tremolos"). 0 on F10 removes all articulations. Only the three fermatas can go on rests (R p.424). Positioning rules (Always above, Allowed in staff, inside slur/tuplet...) are on Engraving Rules > Articulations (R p.425-R p.427).

| No. (M) | ManuScript constant (M) | Display name (Q) | Above symbol (S) | Below symbol (S) | On rests | Keypad | Playback (S) | Ref |
|---|---|---|---|---|---|---|---|---|
| 0 | Custom1Artic | Custom Articulation 1 | 208 Custom Articulation 1 (above) | 224 Custom Articulation 1 (below) | no | F10 (4th Keypad layout); key per articulation shown only as an image in the manual: not documented in text | — | R p.422 |
| 1 | StaccatoArtic | Staccato | 209 Staccato above | 225 Staccato below | no | F10 (4th Keypad layout); key per articulation shown only as an image in the manual: not documented in text | DynamicDuration 0:100:1:50:0:100 +staccato | R p.422 |
| 2 | StaccatissimoArtic | Staccatissimo | 210 Staccatissimo above | 226 Staccatissimo below | no | F10 (4th Keypad layout); key per articulation shown only as an image in the manual: not documented in text | DynamicDuration 0:100:1:30:0:100 +staccatissimo | R p.422 |
| 3 | WedgeArtic | Wedge | 211 Wedge above | 227 Wedge below | no | F10 (4th Keypad layout); key per articulation shown only as an image in the manual: not documented in text | DynamicDuration 0:100:1:50:0:100  | R p.422 |
| 4 | TenutoArtic | Tenuto | 212 Tenuto above | 228 Tenuto below | no | F10 (4th Keypad layout); key per articulation shown only as an image in the manual: not documented in text | DynamicDuration 1:110:0:110:1:100 +tenuto | R p.422 |
| 5 | AccentArtic | Accent | 213 Accent above | 229 Accent below | no | F10 (4th Keypad layout); key per articulation shown only as an image in the manual: not documented in text | DynamicDuration 1:120:0:120:1:100 +accent | R p.422 |
| 6 | MarcatoArtic | Marcato | 214 Marcato above | 230 Marcato below | no | F10 (4th Keypad layout); key per articulation shown only as an image in the manual: not documented in text | DynamicDuration 1:135:0:100:1:135 +marcato | R p.422 |
| 7 | HarmonicArtic | Harmonic (no display string; symbol "Open/harmonic") | 215 Open/harmonic above | 231 Open/harmonic below | no | F10 (4th Keypad layout); key per articulation shown only as an image in the manual: not documented in text | DynamicDuration 1:90:0:100:1:90 +harmonic | R p.422 |
| 8 | PlusArtic | Plus/Closed | 216 Closed/mute above | 232 Closed/mute below | no | F10 (4th Keypad layout); key per articulation shown only as an image in the manual: not documented in text | DynamicDuration 1:105:0:100:1:105 +closed | R p.422 |
| 9 | UpBowArtic | Upbow | 217 Up-bow above | 233 Up-bow below | no | F10 (4th Keypad layout); key per articulation shown only as an image in the manual: not documented in text | DynamicDuration 1:95:1:90:1:95 +upbow | R p.422 |
| 10 | DownBowArtic | Downbow | 218 Down-bow above | 234 Down-bow below | no | F10 (4th Keypad layout); key per articulation shown only as an image in the manual: not documented in text | DynamicDuration 1:110:0:100:1:110 +downbow | R p.422 |
| 11 | Custom2Artic | Custom Articulation 2 | 219 Custom Articulation 2 (above) | 235 Custom Articulation 2 (below) | no | F10 (4th Keypad layout); key per articulation shown only as an image in the manual: not documented in text | — | R p.422 |
| 12 | SquarePauseArtic | Long fermata | 220 Long pause above | 236 Long pause below | yes | F10 (4th Keypad layout); key per articulation shown only as an image in the manual: not documented in text | Pause 175:0:0  | R p.422 |
| 13 | PauseArtic | Fermata (pause) | 221 Fermata (pause) above | 237 Fermata (pause) below | yes | F10 (4th Keypad layout), key 1 [Reference p.238 (marker 294) exact] | Pause 150:0:0  | R p.422 |
| 14 | TriPauseArtic | Short fermata | 222 Short pause above | 238 Short pause below | yes | F10 (4th Keypad layout); key per articulation shown only as an image in the manual: not documented in text | Pause 125:0:0  | R p.422 |
| 15 | Custom3Artic | Custom Articulation 3 | 223 Custom Articulation 3 (above) | 239 Custom Articulation 3 (below) | no | F10 (4th Keypad layout); key per articulation shown only as an image in the manual: not documented in text | — | R p.422 |

### 5.1 Jazz articulations

| Name (Q) | Keypad | Meaning (paraphrase, R) | Ref |
|---|---|---|---|
| Plop | F11 (5th Keypad layout), key 5 | approach from an indefinite higher pitch | R p.429 |
| Scoop | F11 (5th Keypad layout), key 7 | approach from an indefinite lower pitch (also "rip") | R p.429 |
| Doit | F11 (5th Keypad layout), key 9 | slide up to an indefinite pitch (also "lift") | R p.429 |
| Fall | F11 (5th Keypad layout), key 8 | drop from the note to an indefinite pitch | R p.429 |

Other jazz effects (R p.429-R p.430): shake = Vibrato / Wide vibrato line; flip = guitar-bend style line (J); bend/smear = symbol in More ornaments; long fall = wavy glissando line.

### 5.2 Tremolo buttons (Q)

| Button | Ref |
|---|---|
| 2 tremolos | R p.439 |
| 4 tremolos | R p.439 |
| 8 tremolos | R p.439 |
| 16 tremolos | R p.439 |
| 32 tremolos | R p.439 |
| Tremolo with next note | R p.439 |


## 6. Key signatures (31 gallery items)

Gallery **Notations > Common > Key Signature** (shortcut **K**). Major vs minor only affects MIDI spelling (R p.344). Mid-piece key change auto-adds a double barline. "Open key/Atonal" = no key signature (short label "Open").

| # | Gallery category (G) | Label (G) | Mode | Sharps (+) / flats (-) (inferred) | Gallery key (G) | Ref |
|---|---|---|---|---|---|---|
| 1 | No sharps or flats | C major | major | 0 | KEY_SIGNATURE_GALLERY_C_MAJOR | R p.344 |
| 2 | No sharps or flats | A minor | minor | 0 | KEY_SIGNATURE_GALLERY_A_MINOR | R p.344 |
| 3 | No sharps or flats | Atonal/No key | open/atonal | — | KEY_SIGNATURE_GALLERY_ATONAL | R p.344 |
| 4 | Major sharp keys | G major | major | 1 | KEY_SIGNATURE_GALLERY_G_MAJOR | R p.344 |
| 5 | Major sharp keys | D major | major | 2 | KEY_SIGNATURE_GALLERY_D_MAJOR | R p.344 |
| 6 | Major sharp keys | A major | major | 3 | KEY_SIGNATURE_GALLERY_A_MAJOR | R p.344 |
| 7 | Major sharp keys | E major | major | 4 | KEY_SIGNATURE_GALLERY_E_MAJOR | R p.344 |
| 8 | Major sharp keys | B major | major | 5 | KEY_SIGNATURE_GALLERY_B_MAJOR | R p.344 |
| 9 | Major sharp keys | F# major | major | 6 | KEY_SIGNATURE_GALLERY_F_SHARP_MAJOR | R p.344 |
| 10 | Major sharp keys | C# major | major | 7 | KEY_SIGNATURE_GALLERY_C_SHARP_MAJOR | R p.344 |
| 11 | Major flat keys | F major | major | -1 | KEY_SIGNATURE_GALLERY_F_MAJOR | R p.344 |
| 12 | Major flat keys | Bb major | major | -2 | KEY_SIGNATURE_GALLERY_B_FLAT_MAJOR | R p.344 |
| 13 | Major flat keys | Eb major | major | -3 | KEY_SIGNATURE_GALLERY_E_FLAT_MAJOR | R p.344 |
| 14 | Major flat keys | Ab major | major | -4 | KEY_SIGNATURE_GALLERY_A_FLAT_MAJOR | R p.344 |
| 15 | Major flat keys | Db major | major | -5 | KEY_SIGNATURE_GALLERY_D_FLAT_MAJOR | R p.344 |
| 16 | Major flat keys | Gb major | major | -6 | KEY_SIGNATURE_GALLERY_G_FLAT_MAJOR | R p.344 |
| 17 | Major flat keys | Cb major | major | -7 | KEY_SIGNATURE_GALLERY_C_FLAT_MAJOR | R p.344 |
| 18 | Minor sharp keys | E minor | minor | 1 | KEY_SIGNATURE_GALLERY_E_MINOR | R p.344 |
| 19 | Minor sharp keys | B minor | minor | 2 | KEY_SIGNATURE_GALLERY_B_MINOR | R p.344 |
| 20 | Minor sharp keys | F# minor | minor | 3 | KEY_SIGNATURE_GALLERY_F_SHARP_MINOR | R p.344 |
| 21 | Minor sharp keys | C# minor | minor | 4 | KEY_SIGNATURE_GALLERY_C_SHARP_MINOR | R p.344 |
| 22 | Minor sharp keys | G# minor | minor | 5 | KEY_SIGNATURE_GALLERY_G_SHARP_MINOR | R p.344 |
| 23 | Minor sharp keys | D# minor | minor | 6 | KEY_SIGNATURE_GALLERY_D_SHARP_MINOR | R p.344 |
| 24 | Minor sharp keys | A# minor | minor | 7 | KEY_SIGNATURE_GALLERY_A_SHARP | R p.344 |
| 25 | Minor flat keys | D minor | minor | -1 | KEY_SIGNATURE_GALLERY_D_MINOR | R p.344 |
| 26 | Minor flat keys | G minor | minor | -2 | KEY_SIGNATURE_GALLERY_G_MINOR | R p.344 |
| 27 | Minor flat keys | C minor | minor | -3 | (pooled) | R p.344 |
| 28 | Minor flat keys | F minor | minor | -4 | (pooled) | R p.344 |
| 29 | Minor flat keys | Bb minor | minor | -5 | KEY_SIGNATURE_GALLERY_B_FLAT_MINOR | R p.344 |
| 30 | Minor flat keys | Eb minor | minor | -6 | KEY_SIGNATURE_GALLERY_E_FLAT_MINOR | R p.344 |
| 31 | Minor flat keys | Ab minor | minor | -7 | KEY_SIGNATURE_GALLERY_A_FLAT_MINOR | R p.344 |

**Key Signature dialog (More Options), Q `KEYSIGNATUREDIALOG`:** Major keys · Minor keys · Sharps: · Flats: · Hide (hides the cautionary key change) · One staff only. Engraving Rules options named in the manual: Cautionary naturals, Respell remote key signatures in transposing score, Adjust note spelling in transposing instruments in remote keys, Reset accidentals (R p.346-R p.347).

## 7. Time signatures

Gallery **Notations > Common > Time Signature** (shortcut **T**): type numerator, Tab, denominator, Return; or pick a preset from **Common**; or reuse one from **Used**. Numbers under each preset show its default 8th-note beam groups, or 16th/32nd groups when the 8th groups are identical (R p.348). Named presets (Q): Common time · Cut common time. **Numeric preset list: not documented in text (image) and built in code - not recovered.**

| Control (Q TIMESIGNATUREDIALOG) | Meaning (paraphrase) | Default | Ref |
|---|---|---|---|
| Other: | custom numerator/denominator; additive top like 3+2+2 allowed | not documented | R p.349 |
| Beam and Rest Groups... | opens Beam Groups dialog | — | R p.349 |
| Start with bar of length: | pick-up bar; length chosen from note values (combinations allowed); pick-up numbered bar 0 | off | R p.348 |
| Rewrite bars up to next time signature | rebar existing music up to next time signature | on (inferred from manual: must be switched off to avoid rebarring) | R p.349 |
| Allow cautionary | cautionary time signature at end of previous system | on (inferred) | R p.349 |
| Pickup (Upbeat) | group box caption | — | R p.348 |

**Beam Groups dialog (Q `BEAMGROUPSDIALOG`):** Group 8ths (quavers) as: · Group 16ths (semiquavers) differently: · Group 32nds (demisemiquavers) differently: · Subdivide their secondary beams: (x2) · Beams Over Tuplets · Separate tuplets from adjacent notes · Groups · No. of Notes/Rests in Each Group · Total in Bar.
Special text styles for big/odd time signatures (S): Time signatures, Time signatures (large), Time signatures (huge), Time signatures (film score), Time signatures (one staff only); Engraving Rules: Add courtesy time signatures (Full Score / Score Subsets / Parts; On every page / On each spread / On each new section) (R p.349).

## 8. Barlines (13)

Gallery **Notations > Common > Barline** (R p.352). Default barline type for the score: Engraving Rules > Barlines "Default Barline Type" lists the 10 non-repeat/non-final types (Q `HS_DEFBARLINE_*`).

| Manual order | Name (R) | ManuScript value / constant (M) | Gallery order (G) | Gallery key (G) | Allowed as default type (Q) | Ref |
|---|---|---|---|---|---|---|
| 1 | Normal | 7 SpecialBarlineNormal | 7 | BARLINES_GALLERY_NORMAL | yes | R p.352 |
| 2 | Start Repeat | 0 SpecialBarlineStartRepeat | 1 | BARLINES_GALLERY_START_REPEAT | no | R p.352 |
| 3 | End Repeat | 1 SpecialBarlineEndRepeat | 2 | BARLINES_GALLERY_END_REPEAT | no | R p.352 |
| 4 | Double | 3 SpecialBarlineDouble | 3 | BARLINES_GALLERY_DOUBLE | yes | R p.352 |
| 5 | Dashed | 2 SpecialBarlineDashed | 4 | BARLINES_GALLERY_DASHED | yes | R p.352 |
| 6 | Invisible | 5 SpecialBarlineInvisible | 6 | BARLINES_GALLERY_INVISIBLE | yes | R p.352 |
| 7 | Tick | 8 SpecialBarlineTick | 8 | BARLINES_GALLERY_TICK | yes | R p.352 |
| 8 | Short | 9 SpecialBarlineShort | 9 | BARLINES_GALLERY_SHORT | yes | R p.352 |
| 9 | Between Staves | 6 SpecialBarlineBetweenStaves | 10 | BARLINES_GALLERY_BETWEEN_STAVES | yes | R p.352 |
| 10 | Thick | 12 SpecialBarlineThick | 11 | BARLINES_GALLERY_HEAVY | yes | R p.352 |
| 11 | Triple | 11 SpecialBarlineTriple | 12 | BARLINES_GALLERY_TRIPLE | yes | R p.352 |
| 12 | Dotted | 10 SpecialBarlineDotted | 13 | BARLINES_GALLERY_DOTTED | yes | R p.352 |
| 13 | Final | 4 SpecialBarlineFinal | 5 | BARLINES_GALLERY_FINAL | no | R p.352 |


## 9. Bar number change

**Text > Numbering > Bar Number Change** (R p.517-R p.518).

| Control (Q BARNUMBERDIALOG) | Meaning (paraphrase) | Ref |
|---|---|---|
| New bar number: | restart at a fixed number (radio) | R p.517 |
| Follow previous bar numbers | continue sequence, useful with Change format; updates when dragged (radio) | R p.517 |
| No bar number (and don't count bar) | skip the bar; shown as [n] only with hidden objects visible (radio) | R p.518 |
| Add text | text before or after the number (include the space yourself) | R p.518 |
| Change format: | bar number format (list below) | R p.518 |

| Format (Q) | String id | ManuScript constant (M) | Ref |
|---|---|---|---|
| 1, 2, 3... | `IDS_BAR_NUMBER_NORMAL_DESC` | BarNumberFormatNormal 0 | R p.518 |
| 1a, 1b, 1c... | `IDS_BAR_NUMBER_ALPHA_LOWER_DESC` | BarNumberFormatNumberLetterLower 1 | R p.518 |
| 1A, 1B, 1C... | `IDS_BAR_NUMBER_ALPHA_UPPER_DESC` | BarNumberFormatNumberLetterUpper 2 | R p.518 |
| a, b, c... | `IDS_BAR_NUMBER_ALPHA_LOWERCASE_ELEMENT_ONLY_DESC` | — | R p.518 |
| A, B, C... | `IDS_BAR_NUMBER_ALPHA_UPPERCASE_ELEMENT_ONLY_DESC` | — | R p.518 |

Any format other than 1, 2, 3... shows a number on every bar. **Count repeats** formats (Engraving Rules > Bar numbers, Q): 10 · 10 (20) (default) · 10/20 · 10-20 (R p.516). Multi-bar repeat count formats (Q): 10 (20) · 10/20 · 10-20 · 10 [20].

## 10. Rehearsal marks

**Text > Rehearsal Marks > Consecutive Rehearsal Mark** (Ctrl/Cmd+R); dialog via the menu part of the button (R p.510-R p.512).

| Control (Q REHEARSALMARKDIALOG) | Meaning (paraphrase) | Ref |
|---|---|---|
| Consecutive | continue the sequence (default; what Ctrl/Cmd+R does) | R p.511 |
| Start at: | restart the sequence; lowercase accepted and capitalised, digits rejected for letter schemes and letters for number schemes | R p.511 |
| New prefix/suffix | fixed text before/after (A1, A2 or 1A, 2A ...) | R p.511 |
| Prefix: | — | R p.511 |
| Suffix: | — | R p.511 |
| Override defaults | use this prefix/suffix instead of the house-style one | R p.511 |

| Engraving Rules format (Q) | String id | Ref |
|---|---|---|
| A-Z, A1-Z1, A2... | `RMS_ALPHANUM` | R p.512 |
| A-Z, AA-ZZ, AAA... | `RMS_ALPHA` | R p.512 |
| 1, 2, 3... | `RMS_NUM` | R p.512 |
| Bar number | `RMS_BARNUM` | R p.512 |
| Hide all | `RMS_NONE` | R p.512 |

Engraving Rules > Rehearsal marks also has Prefix: · Suffix: · Appearance: · Edit Text Style... (Q `HS_REHEARSALMARK_DIALOG`).

## 11. Page number change

**Text > Numbering > Page Number Change** (R p.519-R p.520). Creates a page break at the end of the page.

| Control (Q PAGENUMBERCHANGEDIALOG) | Kind | ManuScript (M) | Ref |
|---|---|---|---|
| New page number: | checkbox + number (off = follow sequence) | — | R p.520 |
| Format: | list (below) | PageNumberFormat | R p.520 |
| Show page numbers | radio | PageNumberShowAll 0 | R p.520 |
| Hide first page number | radio | PageNumberHideFirst 1 | R p.520 |
| Hide page numbers | radio | PageNumberHideAll 2 | R p.520 |
| Hide page numbers until after next page of music | radio | — | R p.520 |

| Format (Q) | String id | ManuScript (M) | Ref |
|---|---|---|---|
| 1, 2, 3... | `IDS_PNC_FORMAT_DESC1` | PageNumberFormatNormal 0 | R p.520 |
| a, b, c... | `IDS_PNC_FORMAT_DESC2` | PageNumberFormatLetterLower 3 | R p.520 |
| I, II, III... | `IDS_PNC_FORMAT_DESC3` | PageNumberFormatRomanUpper 1 | R p.520 |
| i, ii, iii... | `IDS_PNC_FORMAT_DESC4` | PageNumberFormatRomanLower 2 | R p.520 |

Conflict: the manual says "four" formats but also names A, B, C...; the binary has only the four above (no upper-case letter format string or constant).

## 12. Text styles (100)

Edit Text Styles dialog: **Text > Styles** dialog launcher (Ctrl+Alt+Shift+T / Cmd+Option+Shift+T); tabs Font, Border, Horizontal Posn, Vertical Posn, Repeat (system), Text Directives (R p.466-R p.471). Dialog titles per scope (Q): Staff Text Style · System Text Style · Blank Page Text Style. *pt* columns are **inferred** (see Units). *Word menu* = the Word Menu shown on right-click while typing (S `MusicTerms`). *Gallery #* = position in the Text > Styles > Style gallery id list (G; 92 of 100 styles are in it). *Parent* = style it inherits from.

| # | Name (S) | Id (S) | Scope | Parent | Font | B | I | Height raw score/parts | ≈pt score/parts | Sizes flag | Word menu | Gallery # | Ref |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | Boxed text (on blank page) | `text.blankpage.boxed` | blank page | `text.staff.plain` | Times New Roman |  |  | 77/77 | 47.7/47.7 | 1 | Wildcards | 28 | R p.448 |
| 2 | Composer (on blank page) | `text.blankpage.composer` | blank page | `text.staff.plain` | Times New Roman |  |  | 206/206 | 127.7/127.7 | 1 | Wildcards | 29 | R p.448 |
| 3 | Dedication (on blank page) | `text.blankpage.dedication` | blank page | `text.staff.plain` | Times New Roman |  | I | 155/155 | 96.1/96.1 | 1 | Wildcards | 30 | R p.448 |
| 4 | Instrument name at top left (on blank page) | `text.blankpage.instrumentname` | blank page | `text.staff.plain` | Times New Roman |  |  | 90/90 | 55.8/55.8 | 1 | Symbols | 31 | R p.448 |
| 5 | Plain text (on blank page) | `text.blankpage.plain` | blank page | `text.staff.plain` | Times New Roman |  |  | 77/77 | 47.7/47.7 | 1 | Wildcards | 32 | R p.448 |
| 6 | Plain text, centered (on blank page) | `text.blankpage.plain.centered` | blank page | `text.staff.plain` | Times New Roman |  |  | 77/77 | 47.7/47.7 | 1 | Wildcards | 33 | R p.448 |
| 7 | Plain text, right (on blank page) | `text.blankpage.plain.right` | blank page | `text.staff.plain` | Times New Roman |  |  | 77/77 | 47.7/47.7 | 1 | Wildcards | 34 | R p.448 |
| 8 | Subtitle (on blank page) | `text.blankpage.subtitle` | blank page | `text.staff.plain` | Times New Roman |  |  | 206/206 | 127.7/127.7 | 1 | Wildcards | 35 | R p.448 |
| 9 | Title (on blank page) | `text.blankpage.title` | blank page | `text.staff.plain` | Times New Roman |  |  | 310/310 | 192.2/192.2 | 1 | Wildcards | 36 | R p.448 |
| 10 | Instrument names | `text.instrumentname` | instrumentname | `text.staff.plain` | Times New Roman |  |  | 77/77 | 47.7/47.7 | 2 | Accidentals | 61 | R p.448 |
| 11 | 1st and 2nd endings | `text.staff.1st_n_2nd_endings` | staff | `text.staff.plain` | Times New Roman |  |  | 71/71 | 44/44 | 2 | — | 88 | R p.448 |
| 12 | Auto page break warnings | `text.staff.autopagebreak.warnings` | staff | `text.staff.plain` | Times New Roman |  |  | 77/71 | 47.7/44 | 2 | — | 89 | R p.448 |
| 13 | Boxed text | `text.staff.boxed` | staff | `text.staff.plain` | Times New Roman |  |  | 65/65 | 40.3/40.3 | 2 | Symbols | 12 | R p.448 |
| 14 | Chord diagram string names | `text.staff.chorddiagramstringnames` | staff | `text.staff.plain` | Times New Roman |  |  | 39/39 | 24.2/24.2 | 2 | — | 55 | R p.448 |
| 15 | Comment | `text.staff.comment` | staff | — | Tahoma |  |  | 53/53 | 32.9/32.9 | 2 | Symbols | 90 | R p.448 |
| 16 | Expression | `text.staff.expression` | staff | `text.staff.plain` | Times New Roman |  | I | 77/71 | 47.7/44 | 2 | Expression words | 1 | R p.448 |
| 17 | Chord diagram fingering | `text.staff.fingering.chord_diagrams` | staff | `text.staff.plain` | Times New Roman |  |  | 52/52 | 32.2/32.2 | 2 | Accidentals | 52 | R p.448 |
| 18 | Footnote | `text.staff.footnote` | staff | `text.staff.plain` | Times New Roman |  |  | 77/77 | 47.7/47.7 | 2 | Symbols | 39 | R p.448 |
| 19 | Function symbols | `text.staff.functionsymbols` | staff | — | Opus Function Symbols Std |  |  | 77/77 | 47.7/47.7 | 2 | Function symbols | 19 | R p.448 |
| 20 | Chord diagram fret numbers | `text.staff.horizontalfretnumbers` | staff | `text.staff.plain` | Times New Roman |  |  | 39/39 | 24.2/24.2 | 2 | — | 54 | R p.448 |
| 21 | Instrument change | `text.staff.instrumentchange` | staff | `text.staff.plain` | Times New Roman |  |  | 77/71 | 47.7/44 | 2 | Wildcards | 57 | R p.448 |
| 22 | Instrument change announcement | `text.staff.instrumentchange.warning` | staff | `text.staff.plain` | Times New Roman |  |  | 77/71 | 47.7/44 | 2 | Wildcards | 58 | R p.448 |
| 23 | Instrument name (cues) | `text.staff.instrumentname.cues` | staff | `text.staff.plain` | Times New Roman |  |  | 77/71 | 47.7/44 | 2 | — | 59 | R p.448 |
| 24 | Block lyrics | `text.staff.lyrics.block` | staff | `text.staff.plain` | Times New Roman |  |  | 74/74 | 45.9/45.9 | 1 | Symbols | — | R p.448 |
| 25 | Multirests (tacet) | `text.staff.multirests.tacet` | staff | `text.staff.plain` | Times New Roman | B |  | 77/77 | 47.7/47.7 | 2 | Technique words | 74 | R p.448 |
| 26 | Drum set legend | `text.staff.percussion.legend` | staff | `text.staff.plain` | Times New Roman |  |  | 39/39 | 24.2/24.2 | 2 | Symbols | 14 | R p.448 |
| 27 | Plain text | `text.staff.plain` | staff | — | Times New Roman |  |  | 77/77 | 47.7/47.7 | 2 | Tempo words | 13 | R p.448 |
| 28 | Small text | `text.staff.small` | staff | `text.staff.plain` | Times New Roman |  |  | 65/65 | 40.3/40.3 | 2 | Symbols | 25 | R p.448 |
| 29 | Chord symbol | `text.staff.space.chordsymbol` | staff | — | Opus Chords Std |  |  | 71/71 | 44/44 | 2 | Chords (standard) | 56 | R p.448 |
| 30 | Figured bass | `text.staff.space.figuredbass` | staff | — | Opus Figured Bass Std |  |  | 65/65 | 40.3/40.3 | 2 | Figured bass | 18 | R p.448 |
| 31 | Fingering | `text.staff.space.fingering` | staff | `text.staff.plain` | Times New Roman | B |  | 45/45 | 27.9/27.9 | 2 | Fingering | 15 | R p.448 |
| 32 | Guitar fingering (p i m a) | `text.staff.space.fingering.guitar` | staff | `text.staff.plain` | Times New Roman |  | I | 65/65 | 40.3/40.3 | 2 | Fingering | 16 | R p.448 |
| 33 | Chord diagram fret | `text.staff.space.fretnumbers` | staff | `text.staff.plain` | Times New Roman |  |  | 39/39 | 24.2/24.2 | 2 | — | 53 | R p.448 |
| 34 | Lyrics above staff | `text.staff.space.hypen.lyrics.above` | staff | `text.staff.space.hypen.lyrics.verse1` | Times New Roman |  |  | 74/74 | 45.9/45.9 | 2 | Symbols | — | R p.448 |
| 35 | Lyrics (chorus) | `text.staff.space.hypen.lyrics.chorus` | staff | `text.staff.space.hypen.lyrics.verse1` | Times New Roman |  | I | 74/74 | 45.9/45.9 | 2 | Symbols | — | R p.448 |
| 36 | Lyrics line 1 | `text.staff.space.hypen.lyrics.verse1` | staff | `text.staff.plain` | Times New Roman |  |  | 74/74 | 45.9/45.9 | 2 | Symbols | — | R p.448 |
| 37 | Lyrics line 2 | `text.staff.space.hypen.lyrics.verse2` | staff | `text.staff.space.hypen.lyrics.verse1` | Times New Roman |  |  | 74/74 | 45.9/45.9 | 2 | Symbols | — | R p.448 |
| 38 | Lyrics line 3 | `text.staff.space.hypen.lyrics.verse3` | staff | `text.staff.space.hypen.lyrics.verse1` | Times New Roman |  |  | 74/74 | 45.9/45.9 | 2 | Symbols | — | R p.448 |
| 39 | Lyrics line 4 | `text.staff.space.hypen.lyrics.verse4` | staff | `text.staff.space.hypen.lyrics.verse1` | Times New Roman |  |  | 74/74 | 45.9/45.9 | 2 | Symbols | — | R p.448 |
| 40 | Lyrics line 5 | `text.staff.space.hypen.lyrics.verse5` | staff | `text.staff.space.hypen.lyrics.verse1` | Times New Roman |  |  | 74/74 | 45.9/45.9 | 2 | Symbols | — | R p.448 |
| 41 | Nashville chord numbers | `text.staff.space.nashvillechords` | staff | `text.staff.plain` | Times New Roman |  |  | 71/71 | 44/44 | 2 | Symbols | 20 | R p.448 |
| 42 | Percussion stickings | `text.staff.space.percussion.stickings` | staff | — | Arial | B |  | 45/45 | 27.9/27.9 | 2 | Symbols | 17 | R p.448 |
| 43 | Roman numerals | `text.staff.space.romannumerals` | staff | — | Opus Roman Chords Std |  |  | 74/74 | 45.9/45.9 | 2 | Roman numerals | 21 | R p.448 |
| 44 | Common symbols | `text.staff.symbol.common` | staff | — | Opus Std |  |  | 128/128 | 79.4/79.4 | 8 | — | 79 | R p.448 |
| 45 | Figured bass (extras) | `text.staff.symbol.figured.bass.extras` | staff | — | Opus Figured Bass Extras Std |  |  | 128/128 | 79.4/79.4 | 8 | — | 80 | R p.448 |
| 46 | Note tails | `text.staff.symbol.noteflags` | staff | — | Opus Std |  |  | 128/128 | 79.4/79.4 | 8 | — | 82 | R p.448 |
| 47 | Note name noteheads | `text.staff.symbol.noteheads.notenames` | staff | — | Opus Note Names Std |  |  | 128/128 | 79.4/79.4 | 8 | — | 81 | R p.448 |
| 48 | Special noteheads etc. | `text.staff.symbol.noteheads.special` | staff | — | Opus Special Std |  |  | 128/128 | 79.4/79.4 | 8 | — | 85 | R p.448 |
| 49 | Percussion instruments | `text.staff.symbol.percussion` | staff | — | Opus Percussion Std |  |  | 128/128 | 79.4/79.4 | 8 | — | 84 | R p.448 |
| 50 | Special symbols | `text.staff.symbol.special` | staff | — | Opus Special Std |  |  | 128/128 | 79.4/79.4 | 8 | — | 86 | R p.448 |
| 51 | Special symbols (extra) | `text.staff.symbol.special.extra` | staff | — | Opus Special Extra Std |  |  | 128/128 | 79.4/79.4 | 8 | — | 87 | R p.448 |
| 52 | Ornaments | `text.staff.symbol.special.ornaments` | staff | — | Opus Ornaments Std |  |  | 128/128 | 79.4/79.4 | 8 | — | 83 | R p.448 |
| 53 | Tablature letters | `text.staff.tab.letters` | staff | `text.staff.plain` | Times New Roman | B | I | 58/58 | 36/36 | 8 | — | 91 | R p.448 |
| 54 | Tablature numbers | `text.staff.tab.numbers` | staff | — | Arial | B |  | 52/52 | 32.2/32.2 | 8 | — | 92 | R p.448 |
| 55 | Technique | `text.staff.technique` | staff | `text.staff.plain` | Times New Roman |  |  | 77/71 | 47.7/44 | 2 | Technique words | 2 | R p.448 |
| 56 | Time signatures (one staff only) | `text.staff.timesig.onestaffonly` | staff | — | Opus Std |  |  | 129/129 | 80/80 | 2 | Symbols | 67 | R p.448 |
| 57 | Tiny text | `text.staff.tiny` | staff | `text.staff.plain` | Times New Roman |  |  | 39/39 | 24.2/24.2 | 2 | — | 26 | R p.448 |
| 58 | Tuplets | `text.staff.tuplets` | staff | — | Opus Text Std |  |  | 65/65 | 40.3/40.3 | 4 | — | 78 | R p.448 |
| 59 | Staff names | `text.staffname` | staffname | `text.instrumentname` | Times New Roman |  |  | 77/77 | 47.7/47.7 | 2 | Accidentals | 62 | R p.448 |
| 60 | Bar numbers | `text.system.barnumber` | system | `text.staff.plain` | Times New Roman |  | I | 71/71 | 44/44 | 2 | — | 71 | R p.448 |
| 61 | Bar numbers (parts) | `text.system.barnumber.parts` | system | `text.staff.plain` | Times New Roman |  | I | 71/71 | 44/44 | 2 | — | 72 | R p.448 |
| 62 | Repeat bar numbers | `text.system.barnumber.repeatbars` | system | `text.staff.plain` | Times New Roman |  |  | 71/71 | 44/44 | 2 | — | 77 | R p.448 |
| 63 | Boxed system text | `text.system.boxed` | system | `text.staff.plain` | Times New Roman |  |  | 65/65 | 40.3/40.3 | 2 | Tempo words | 22 | R p.448 |
| 64 | Metric modulation | `text.system.metricmodulation` | system | — | Opus Metronome Std |  |  | 77/77 | 47.7/47.7 | 2 | Metric modulations | 5 | R p.448 |
| 65 | Metronome mark | `text.system.metronome` | system | `text.staff.plain` | Times New Roman |  |  | 77/77 | 47.7/47.7 | 2 | Tempo words | 4 | R p.448 |
| 66 | Multirests (numbers) | `text.system.multirestnumbers` | system | — | Opus Std |  |  | 142/142 | 88.1/88.1 | 2 | — | 73 | R p.448 |
| 67 | Composer | `text.system.page_aligned.composer` | system | `text.staff.plain` | Times New Roman |  |  | 71/71 | 44/44 | 1 | Wildcards | 9 | R p.448 |
| 68 | Copyright | `text.system.page_aligned.copyright` | system | `text.staff.plain` | Times New Roman |  |  | 65/65 | 40.3/40.3 | 1 | Wildcards | 11 | R p.448 |
| 69 | Dedication | `text.system.page_aligned.dedication` | system | `text.staff.plain` | Times New Roman |  | I | 71/71 | 44/44 | 1 | Wildcards | 27 | R p.448 |
| 70 | Footer (inside edge) | `text.system.page_aligned.footer.inside` | system | `text.staff.plain` | Times New Roman |  |  | 65/65 | 40.3/40.3 | 1 | Wildcards | 37 | R p.448 |
| 71 | Footer (outside edge) | `text.system.page_aligned.footer.outside` | system | `text.staff.plain` | Times New Roman |  |  | 65/65 | 40.3/40.3 | 1 | Wildcards | 38 | R p.448 |
| 72 | Worksheet footer (first page, l) | `text.system.page_aligned.footer.worksheet.left` | system | `text.staff.plain` | Times New Roman |  |  | 65/65 | 40.3/40.3 | 1 | — | 43 | R p.448 |
| 73 | Worksheet footer (first page, r) | `text.system.page_aligned.footer.worksheet.right` | system | `text.staff.plain` | Times New Roman |  |  | 65/65 | 40.3/40.3 | 1 | — | 44 | R p.448 |
| 74 | Header | `text.system.page_aligned.header` | system | `text.staff.plain` | Times New Roman |  |  | 77/77 | 47.7/47.7 | 1 | Wildcards | 40 | R p.448 |
| 75 | Worksheet header (first page, l) | `text.system.page_aligned.header.worksheet.left` | system | `text.staff.plain` | Times New Roman |  |  | 77/77 | 47.7/47.7 | 1 | — | 45 | R p.448 |
| 76 | Worksheet header (first page, r) | `text.system.page_aligned.header.worksheet.right` | system | `text.staff.plain` | Times New Roman |  |  | 77/77 | 47.7/47.7 | 1 | — | 46 | R p.448 |
| 77 | Header (after first page) | `text.system.page_aligned.header_notp1` | system | `text.staff.plain` | Times New Roman |  |  | 77/77 | 47.7/47.7 | 1 | Wildcards | 42 | R p.448 |
| 78 | Header (after first page, inside edge) | `text.system.page_aligned.header_notp1.inside` | system | `text.staff.plain` | Times New Roman |  |  | 77/77 | 47.7/47.7 | 1 | Wildcards | 41 | R p.448 |
| 79 | Instrument name at top left | `text.system.page_aligned.instrnametopleft` | system | `text.staff.plain` | Times New Roman |  |  | 90/90 | 55.8/55.8 | 1 | Wildcards | 60 | R p.448 |
| 80 | Lyricist | `text.system.page_aligned.lyricist` | system | `text.staff.plain` | Times New Roman |  |  | 71/71 | 44/44 | 1 | Wildcards | 10 | R p.448 |
| 81 | Page numbers | `text.system.page_aligned.pagenumber` | system | `text.staff.plain` | Times New Roman |  |  | 77/77 | 47.7/47.7 | 1 | Wildcards | 75 | R p.448 |
| 82 | Section footer (inside edge) | `text.system.page_aligned.section_footer.inside` | system | `text.system.page_aligned.footer.inside` | Times New Roman |  |  | 65/65 | 40.3/40.3 | 1 | Wildcards | 47 | R p.448 |
| 83 | Section footer (outside edge) | `text.system.page_aligned.section_footer.outside` | system | `text.system.page_aligned.footer.outside` | Times New Roman |  |  | 65/65 | 40.3/40.3 | 1 | Wildcards | 48 | R p.448 |
| 84 | Section header | `text.system.page_aligned.section_header` | system | `text.system.page_aligned.header` | Times New Roman |  |  | 77/77 | 47.7/47.7 | 1 | Wildcards | 49 | R p.448 |
| 85 | Section header (after first page) | `text.system.page_aligned.section_header_notp1` | system | `text.system.page_aligned.header_notp1` | Times New Roman |  |  | 77/77 | 47.7/47.7 | 1 | Wildcards | 51 | R p.448 |
| 86 | Section header (after first page, inside edge) | `text.system.page_aligned.section_header_notp1.inside` | system | `text.system.page_aligned.header_notp1.inside` | Times New Roman |  |  | 77/77 | 47.7/47.7 | 1 | Wildcards | 50 | R p.448 |
| 87 | Subtitle | `text.system.page_aligned.subtitle` | system | `text.staff.plain` | Times New Roman |  |  | 90/90 | 55.8/55.8 | 1 | Wildcards | 8 | R p.448 |
| 88 | Title | `text.system.page_aligned.title` | system | `text.staff.plain` | Times New Roman |  |  | 142/142 | 88.1/88.1 | 1 | Wildcards | 7 | R p.448 |
| 89 | Plain system text | `text.system.plain` | system | `text.staff.plain` | Times New Roman |  |  | 77/77 | 47.7/47.7 | 2 | Tempo words | 23 | R p.448 |
| 90 | Rehearsal marks | `text.system.rehearsalmarks` | system | `text.staff.plain` | Times New Roman | B |  | 129/90 | 80/55.8 | 2 | — | 76 | R p.448 |
| 91 | Repeat (D.C./D.S./To Coda) | `text.system.repeat` | system | `text.staff.plain` | Times New Roman | B |  | 84/84 | 52.1/52.1 | 2 | Repeat (D.C./D.S./To Coda) | 6 | R p.448 |
| 92 | Musical structure | `text.system.structure` | system | `text.staff.plain` | Times New Roman |  |  | 77/77 | 47.7/47.7 | 2 | Musical structure | 24 | R p.448 |
| 93 | Tempo | `text.system.tempo` | system | `text.staff.plain` | Times New Roman | B |  | 84/77 | 52.1/47.7 | 2 | Tempo words | 3 | R p.448 |
| 94 | Timecode | `text.system.timecode` | system | — | Arial |  |  | 65/65 | 40.3/40.3 | 2 | — | 70 | R p.448 |
| 95 | Duration at end of score | `text.system.timecode.duration` | system | `text.staff.plain` | Times New Roman |  |  | 65/65 | 40.3/40.3 | 2 | — | 68 | R p.448 |
| 96 | Hit points | `text.system.timecode.hitpoints` | system | — | Arial |  |  | 65/65 | 40.3/40.3 | 2 | — | 69 | R p.448 |
| 97 | Time signatures (film score) | `text.system.timesig.filmscore` | system | — | Opus Big Time Std |  |  | 323/194 | 200.3/120.3 | 2 | — | 65 | R p.448 |
| 98 | Time signatures (huge) | `text.system.timesig.huge` | system | — | Opus Std |  |  | 323/323 | 200.3/200.3 | 2 | — | 64 | R p.448 |
| 99 | Time signatures (large) | `text.system.timesig.large` | system | — | Opus Std |  |  | 194/194 | 120.3/120.3 | 2 | — | 66 | R p.448 |
| 100 | Time signatures | `text.system.timesig.normal` | system | — | Opus Std |  |  | 129/129 | 80/80 | 2 | — | 63 | R p.448 |

Text gallery categories (G, membership per style not recoverable): Common (pooled label) · Techniques (pooled) · Tempo · Harmony · General (pooled) · Catalog information · Title and blank pages · Headers and footers · Chord symbols (special) · Instrument names (special) · Time signatures (special) · Timecode (special) · Numbers (special) · Symbols (special) · Text (special). Shortcuts: Expression Ctrl/Cmd+E, Technique Ctrl/Cmd+T, Lyrics line 1 Ctrl/Cmd+L, Lyrics line 2 Ctrl+Alt+L / Cmd+Option+L, Tempo Ctrl+Alt+T / Cmd+Option+T (R p.442).

## 13. Word Menus (20 menus, 1645 words)

Right-click / Control-click (Windows also Shift+F10) while typing text shows the Word Menu linked to the text style (R p.442); edited in **File > Preferences > Word Menus**: Menu name, New, Apply, Delete; Words list with Text, Shortcut, Use music text font, Move Up / Move Down, New, Delete; Menu font size (R p.446-R p.447). Entries flagged *music font* are typed as letters and drawn in the **Music text** character style font (Opus Text Std): e.g. `p`, `f`, `m`, `z` build dynamics; `q` `e` `h` `w` `x` `y` are note values (quarter, eighth, half, whole, 16th, 32nd: inferred from Opus Text conventions and the manual's shortcut order); `.` dot; `§ # b` natural/sharp/flat.
Shortcut columns: decoded from raw codes (W). Windows: virtual-key + modifier bits 0x100 Shift, 0x200 Control, 0x400 Alt; Mac: (key code << 16) + 0x800 Command, 0x400 Option, 0x100 Shift + character. Decoding **inferred** but matches the manual list (cresc. = Ctrl+Shift+C, p = Ctrl+P, accents á = Ctrl+Shift+A, à = Ctrl+Alt+Shift+A, R p.773-R p.774); the manual prints z as Ctrl+Shift+Z but the data says Ctrl+Alt+Shift+Z / Cmd+Option+Shift+Z. Characters in chord/figured-bass menus are font-encoded (Opus Chords / Opus Figured Bass), so they look odd as plain text.

| # | Menu (W) | Menu font size | Words | Used by text styles (S) |
|---|---|---|---|---|
| 1 | Expression words | 16 | 98 | Expression |
| 2 | Technique words | 16 | 84 | Multirests (tacet), Technique |
| 3 | Tempo words | 16 | 91 | Plain text, Boxed system text, Metronome mark, Plain system text, Tempo |
| 4 | Repeat (D.C./D.S./To Coda) | 16 | 12 | Repeat (D.C./D.S./To Coda) |
| 5 | Chords (standard) | 20 | 137 | Chord symbol |
| 6 | Chords (superscript root accidentals) | 20 | 135 | (none; alternative chord menus) |
| 7 | Chords (standard, +/- alterations) | 20 | 137 | (none; alternative chord menus) |
| 8 | Chords (standard, maj/min) | 20 | 136 | (none; alternative chord menus) |
| 9 | Chords (standard, ma/mi) | 20 | 136 | (none; alternative chord menus) |
| 10 | Chords (Brandt-Roemer) | 20 | 107 | (none; alternative chord menus) |
| 11 | Chords (Japanese) | 20 | 102 | (none; alternative chord menus) |
| 12 | Figured bass | 18 | 91 | Figured bass |
| 13 | Symbols | 16 | 84 | Instrument name at top left (on blank page), Boxed text, Comment, Footnote, Block lyrics, Drum set legend, Small text, Lyrics above staff, Lyrics (chorus), Lyrics line 1, Lyrics line 2, Lyrics line 3, Lyrics line 4, Lyrics line 5, Nashville chord numbers, Percussion stickings, Time signatures (one staff only) |
| 14 | Accidentals | 16 | 47 | Instrument names, Chord diagram fingering, Staff names |
| 15 | Fingering | 12 | 33 | Fingering, Guitar fingering (p i m a) |
| 16 | Roman numerals | 20 | 78 | Roman numerals |
| 17 | Metric modulations | 16 | 14 | Metric modulation |
| 18 | Function symbols | 18 | 55 | Function symbols |
| 19 | Musical structure | 16 | 40 | Musical structure |
| 20 | Wildcards | not set | 28 | Boxed text (on blank page), Composer (on blank page), Dedication (on blank page), Plain text (on blank page), Plain text, centered (on blank page), Plain text, right (on blank page), Subtitle (on blank page), Title (on blank page), Instrument change, Instrument change announcement, Composer, Copyright, Dedication, Footer (inside edge), Footer (outside edge), Header, Header (after first page), Header (after first page, inside edge), Instrument name at top left, Lyricist, Page numbers, Section footer (inside edge), Section footer (outside edge), Section header, Section header (after first page), Section header (after first page, inside edge), Subtitle, Title |

Localization: the Russian copy differs from English only in **Musical structure** (40 words translated, e.g. Intro → Вступление, Verse → Куплет, Head → Основа); Italian performance terms stay Italian in every language.

### 13.1 Expression words

| # | Text (W) | Music font | Windows shortcut | Mac shortcut | Ref |
|---|---|---|---|---|---|
| 1 | `ppp` | yes | — | — | R p.442 |
| 2 | `pp` | yes | — | — | R p.442 |
| 3 | `p` | yes | Control+P | Command+P | R p.442 |
| 4 | `mp` | yes | — | — | R p.442 |
| 5 | `mf` | yes | — | — | R p.442 |
| 6 | `f` | yes | Control+F | Command+F | R p.442 |
| 7 | `ff` | yes | — | — | R p.442 |
| 8 | `fff` | yes | — | — | R p.442 |
| 9 | `fp` | yes | — | — | R p.442 |
| 10 | `sf` | yes | — | — | R p.442 |
| 11 | `sfz` | yes | — | — | R p.442 |
| 12 | `rfz` | yes | — | — | R p.442 |
| 13 | `m` | yes | Control+M | Command+M | R p.442 |
| 14 | `n` | yes | Control+N | Command+N | R p.442 |
| 15 | `r` | yes | Control+R | Command+R | R p.442 |
| 16 | `s` | yes | Control+S | Command+S | R p.442 |
| 17 | `z` | yes | Control+Alt+Shift+Z | Command+Option+Shift+Z | R p.442 |
| 18 | `cresc.` |  | Control+Shift+C | Command+Shift+C | R p.442 |
| 19 | `dim.` |  | Control+Shift+D | Command+Shift+D | R p.442 |
| 20 | `dolce` |  | — | — | R p.442 |
| 21 | `espress.` |  | — | — | R p.442 |
| 22 | `legato` |  | — | — | R p.442 |
| 23 | `leggiero` |  | — | — | R p.442 |
| 24 | `marcato` |  | — | — | R p.442 |
| 25 | `meno` |  | — | — | R p.442 |
| 26 | `molto` |  | — | — | R p.442 |
| 27 | `niente` |  | — | — | R p.442 |
| 28 | `più` |  | — | — | R p.442 |
| 29 | `poco` |  | — | — | R p.442 |
| 30 | `sempre` |  | — | — | R p.442 |
| 31 | `staccato` |  | — | — | R p.442 |
| 32 | `subito` |  | — | — | R p.442 |
| 33 | `con` |  | — | — | R p.442 |
| 34 | `senza` |  | — | — | R p.442 |
| 35 | `P` | yes | — | — | R p.442 |
| 36 | `tenuto` |  | — | — | R p.442 |
| 37 | `§` | yes | Control+7 (on keypad) | Command+7 (on keypad) | R p.442 |
| 38 | `#` | yes | Control+8 (on keypad) | Command+8 (on keypad) | R p.442 |
| 39 | `b` | yes | Control+9 (on keypad) | Command+9 (on keypad) | R p.442 |
| 40 | `X` | yes | — | — | R p.442 |
| 41 | `º` | yes | — | — | R p.442 |
| 42 | `y` | yes | Control+1 (on keypad) | Command+1 (on keypad) | R p.442 |
| 43 | `x` | yes | Control+2 (on keypad) | Command+2 (on keypad) | R p.442 |
| 44 | `e` | yes | Control+3 (on keypad) | Command+3 (on keypad) | R p.442 |
| 45 | `q` | yes | Control+4 (on keypad) | Command+4 (on keypad) | R p.442 |
| 46 | `h` | yes | Control+5 (on keypad) | Command+5 (on keypad) | R p.442 |
| 47 | `w` | yes | Control+6 (on keypad) | Command+6 (on keypad) | R p.442 |
| 48 | `W` | yes | — | — | R p.442 |
| 49 | `V` | yes | — | — | R p.442 |
| 50 | `.` | yes | Control+Num. | Command+Option+. (on keypad) | R p.442 |
| 51 | `<` | yes | Control+[ | Command+[ | R p.442 |
| 52 | `>` | yes | Control+] | Command+] | R p.442 |
| 53 | `iq` | yes | — | — | R p.442 |
| 54 | `i` | yes | — | — | R p.442 |
| 55 | `j` | yes | — | — | R p.442 |
| 56 | `k` | yes | — | — | R p.442 |
| 57 | `K  ` | yes | Control+3 | Command+Option+3 (on keypad) | R p.442 |
| 58 | `à` |  | Control+Alt+Shift+A | — | R p.442 |
| 59 | `á` |  | Control+Shift+A | — | R p.442 |
| 60 | `ä` |  | — | — | R p.442 |
| 61 | `â` |  | — | — | R p.442 |
| 62 | `ç` |  | — | — | R p.442 |
| 63 | `è` |  | Control+Alt+Shift+E | — | R p.442 |
| 64 | `é` |  | Control+Shift+E | — | R p.442 |
| 65 | `ë` |  | — | — | R p.442 |
| 66 | `ê` |  | — | — | R p.442 |
| 67 | `ì` |  | — | — | R p.442 |
| 68 | `í` |  | — | — | R p.442 |
| 69 | `ï` |  | — | — | R p.442 |
| 70 | `î` |  | — | — | R p.442 |
| 71 | `ò` |  | Control+Alt+Shift+O | — | R p.442 |
| 72 | `ó` |  | Control+Shift+O | — | R p.442 |
| 73 | `ö` |  | — | — | R p.442 |
| 74 | `ô` |  | — | — | R p.442 |
| 75 | `ù` |  | Control+Alt+Shift+U | — | R p.442 |
| 76 | `ú` |  | Control+Shift+U | — | R p.442 |
| 77 | `ü` |  | — | — | R p.442 |
| 78 | `û` |  | — | — | R p.442 |
| 79 | `À` |  | — | — | R p.442 |
| 80 | `Á` |  | — | — | R p.442 |
| 81 | `Ç` |  | — | — | R p.442 |
| 82 | `È` |  | — | — | R p.442 |
| 83 | `É` |  | — | — | R p.442 |
| 84 | `Ì` |  | — | — | R p.442 |
| 85 | `Í` |  | — | — | R p.442 |
| 86 | `Ò` |  | — | — | R p.442 |
| 87 | `Ó` |  | — | — | R p.442 |
| 88 | `Ù` |  | — | — | R p.442 |
| 89 | `Ú` |  | — | — | R p.442 |
| 90 | `Ü` |  | — | — | R p.442 |
| 91 | `Û` |  | — | — | R p.442 |
| 92 | `ß` |  | — | — | R p.442 |
| 93 | `‘` |  | Alt+' | Option+] | R p.442 |
| 94 | `’` |  | Alt+Shift+' | Option+Shift+] | R p.442 |
| 95 | `“` |  | Alt+2 | Option+[ | R p.442 |
| 96 | `”` |  | Alt+Shift+2 | Option+Shift+[ | R p.442 |
| 97 | `–` |  | — | — | R p.442 |
| 98 | `—` |  | — | — | R p.442 |

### 13.2 Technique words

| # | Text (W) | Music font | Windows shortcut | Mac shortcut | Ref |
|---|---|---|---|---|---|
| 1 | `arco` |  | — | — | R p.442 |
| 2 | `con sord.` |  | — | — | R p.442 |
| 3 | `div.` |  | — | — | R p.442 |
| 4 | `divisi` |  | — | — | R p.442 |
| 5 | `l.v.` |  | — | — | R p.442 |
| 6 | `mute` |  | — | — | R p.442 |
| 7 | `nat.` |  | — | — | R p.442 |
| 8 | `open` |  | — | — | R p.442 |
| 9 | `pizz.` |  | — | — | R p.442 |
| 10 | `senza sord.` |  | — | — | R p.442 |
| 11 | `solo` |  | — | — | R p.442 |
| 12 | `sul pont.` |  | — | — | R p.442 |
| 13 | `sul tasto` |  | — | — | R p.442 |
| 14 | `tre corde` |  | — | — | R p.442 |
| 15 | `tremolo` |  | — | — | R p.442 |
| 16 | `tutti` |  | — | — | R p.442 |
| 17 | `una corda` |  | — | — | R p.442 |
| 18 | `unis.` |  | — | — | R p.442 |
| 19 | `§` | yes | Control+7 (on keypad) | Command+7 (on keypad) | R p.442 |
| 20 | `#` | yes | Control+8 (on keypad) | Command+8 (on keypad) | R p.442 |
| 21 | `b` | yes | Control+9 (on keypad) | Command+9 (on keypad) | R p.442 |
| 22 | `X` | yes | — | — | R p.442 |
| 23 | `º` | yes | — | — | R p.442 |
| 24 | `y` | yes | Control+1 (on keypad) | Command+1 (on keypad) | R p.442 |
| 25 | `x` | yes | Control+2 (on keypad) | Command+2 (on keypad) | R p.442 |
| 26 | `e` | yes | Control+3 (on keypad) | Command+3 (on keypad) | R p.442 |
| 27 | `q` | yes | Control+4 (on keypad) | Command+4 (on keypad) | R p.442 |
| 28 | `h` | yes | Control+5 (on keypad) | Command+5 (on keypad) | R p.442 |
| 29 | `w` | yes | Control+6 (on keypad) | Command+6 (on keypad) | R p.442 |
| 30 | `W` | yes | — | — | R p.442 |
| 31 | `V` | yes | — | — | R p.442 |
| 32 | `.` | yes | Control+Num. | Command+Option+. (on keypad) | R p.442 |
| 33 | `<` | yes | Control+[ | Command+[ | R p.442 |
| 34 | `>` | yes | Control+] | Command+] | R p.442 |
| 35 | `iq` | yes | — | — | R p.442 |
| 36 | `i` | yes | — | — | R p.442 |
| 37 | `j` | yes | — | — | R p.442 |
| 38 | `k` | yes | — | — | R p.442 |
| 39 | `K  ` | yes | Control+3 | Command+Option+3 (on keypad) | R p.442 |
| 40 | `L` | yes | Control+Alt+9 (on keypad) | Command+Option+9 (on keypad) | R p.442 |
| 41 | `M` | yes | Control+Alt+7 (on keypad) | Command+Option+7 (on keypad) | R p.442 |
| 42 | `N` | yes | Control+Alt+8 (on keypad) | Command+Option+8 (on keypad) | R p.442 |
| 43 | `O` | yes | Control+Alt+Num+ | Command+Option++ (on keypad) | R p.442 |
| 44 | `à` |  | Control+Alt+Shift+A | — | R p.442 |
| 45 | `á` |  | Control+Shift+A | — | R p.442 |
| 46 | `ä` |  | — | — | R p.442 |
| 47 | `â` |  | — | — | R p.442 |
| 48 | `ç` |  | — | — | R p.442 |
| 49 | `è` |  | Control+Alt+Shift+E | — | R p.442 |
| 50 | `é` |  | Control+Shift+E | — | R p.442 |
| 51 | `ë` |  | — | — | R p.442 |
| 52 | `ê` |  | — | — | R p.442 |
| 53 | `ì` |  | — | — | R p.442 |
| 54 | `í` |  | — | — | R p.442 |
| 55 | `ï` |  | — | — | R p.442 |
| 56 | `î` |  | — | — | R p.442 |
| 57 | `ò` |  | Control+Alt+Shift+O | — | R p.442 |
| 58 | `ó` |  | Control+Shift+O | — | R p.442 |
| 59 | `ö` |  | — | — | R p.442 |
| 60 | `ô` |  | — | — | R p.442 |
| 61 | `ù` |  | Control+Alt+Shift+U | — | R p.442 |
| 62 | `ú` |  | Control+Shift+U | — | R p.442 |
| 63 | `ü` |  | — | — | R p.442 |
| 64 | `û` |  | — | — | R p.442 |
| 65 | `À` |  | — | — | R p.442 |
| 66 | `Á` |  | — | — | R p.442 |
| 67 | `Ç` |  | — | — | R p.442 |
| 68 | `È` |  | — | — | R p.442 |
| 69 | `É` |  | — | — | R p.442 |
| 70 | `Ì` |  | — | — | R p.442 |
| 71 | `Í` |  | — | — | R p.442 |
| 72 | `Ò` |  | — | — | R p.442 |
| 73 | `Ó` |  | — | — | R p.442 |
| 74 | `Ù` |  | — | — | R p.442 |
| 75 | `Ú` |  | — | — | R p.442 |
| 76 | `Ü` |  | — | — | R p.442 |
| 77 | `Û` |  | — | — | R p.442 |
| 78 | `ß` |  | — | — | R p.442 |
| 79 | `‘` |  | Alt+' | Option+] | R p.442 |
| 80 | `’` |  | Alt+Shift+' | Option+Shift+] | R p.442 |
| 81 | `“` |  | Alt+2 | Option+[ | R p.442 |
| 82 | `”` |  | Alt+Shift+2 | Option+Shift+[ | R p.442 |
| 83 | `–` |  | — | — | R p.442 |
| 84 | `—` |  | — | — | R p.442 |

### 13.3 Tempo words

| # | Text (W) | Music font | Windows shortcut | Mac shortcut | Ref |
|---|---|---|---|---|---|
| 1 | `Meno mosso` |  | — | — | R p.442 |
| 2 | `Più mosso` |  | — | — | R p.442 |
| 3 | `A tempo` |  | — | — | R p.442 |
| 4 | `Adagio` |  | — | — | R p.442 |
| 5 | `Allegretto` |  | — | — | R p.442 |
| 6 | `Allegro` |  | — | — | R p.442 |
| 7 | `Andante` |  | — | — | R p.442 |
| 8 | `Con moto` |  | — | — | R p.442 |
| 9 | `Grave` |  | — | — | R p.442 |
| 10 | `Largo` |  | — | — | R p.442 |
| 11 | `Lento` |  | — | — | R p.442 |
| 12 | `Maestoso` |  | — | — | R p.442 |
| 13 | `Moderato` |  | — | — | R p.442 |
| 14 | `Prestissimo` |  | — | — | R p.442 |
| 15 | `Presto` |  | — | — | R p.442 |
| 16 | `Tempo` |  | — | — | R p.442 |
| 17 | `Tempo primo` |  | — | — | R p.442 |
| 18 | `Vivace` |  | — | — | R p.442 |
| 19 | `Vivo` |  | — | — | R p.442 |
| 20 | `Back-beat` |  | — | — | R p.442 |
| 21 | `Ballad` |  | — | — | R p.442 |
| 22 | `Bebop` |  | — | — | R p.442 |
| 23 | `Cool` |  | — | — | R p.442 |
| 24 | `Fusion` |  | — | — | R p.442 |
| 25 | `Hard Bop` |  | — | — | R p.442 |
| 26 | `Medium` |  | — | — | R p.442 |
| 27 | `Up` |  | — | — | R p.442 |
| 28 | `CODA` |  | — | — | R p.442 |
| 29 | `$` | yes | Control+Shift+4 | Command+Option+4 | R p.442 |
| 30 | `@` | yes | — | — | R p.442 |
| 31 | `Ø` | yes | Control+0 | Command+0 (on keypad) | R p.442 |
| 32 | `ø` | yes | — | — | R p.442 |
| 33 | `y` | yes | Control+1 (on keypad) | Command+1 (on keypad) | R p.442 |
| 34 | `x` | yes | Control+2 (on keypad) | Command+2 (on keypad) | R p.442 |
| 35 | `e` | yes | Control+3 (on keypad) | Command+3 (on keypad) | R p.442 |
| 36 | `q` | yes | Control+4 (on keypad) | Command+4 (on keypad) | R p.442 |
| 37 | `h` | yes | Control+5 (on keypad) | Command+5 (on keypad) | R p.442 |
| 38 | `V` | yes | — | — | R p.442 |
| 39 | `w` | yes | Control+6 (on keypad) | Command+6 (on keypad) | R p.442 |
| 40 | `W` | yes | — | — | R p.442 |
| 41 | `.` | yes | Control+Num. | Command+Option+. (on keypad) | R p.442 |
| 42 | `<` | yes | Control+[ | Command+[ | R p.442 |
| 43 | `>` | yes | Control+] | Command+] | R p.442 |
| 44 | `< q = e >` | yes | — | — | R p.442 |
| 45 | `iq` | yes | — | — | R p.442 |
| 46 | `i` | yes | — | — | R p.442 |
| 47 | `j` | yes | — | — | R p.442 |
| 48 | `k` | yes | — | — | R p.442 |
| 49 | `K  ` | yes | Control+3 | Command+Option+3 (on keypad) | R p.442 |
| 50 | `_` | yes | — | — | R p.442 |
| 51 | `à` |  | Control+Alt+Shift+A | — | R p.442 |
| 52 | `á` |  | Control+Shift+A | — | R p.442 |
| 53 | `ä` |  | — | — | R p.442 |
| 54 | `â` |  | — | — | R p.442 |
| 55 | `ç` |  | — | — | R p.442 |
| 56 | `è` |  | Control+Alt+Shift+E | — | R p.442 |
| 57 | `é` |  | Control+Shift+E | — | R p.442 |
| 58 | `ë` |  | — | — | R p.442 |
| 59 | `ê` |  | — | — | R p.442 |
| 60 | `ì` |  | — | — | R p.442 |
| 61 | `í` |  | — | — | R p.442 |
| 62 | `ï` |  | — | — | R p.442 |
| 63 | `î` |  | — | — | R p.442 |
| 64 | `ò` |  | Control+Alt+Shift+O | — | R p.442 |
| 65 | `ó` |  | Control+Shift+O | — | R p.442 |
| 66 | `ö` |  | — | — | R p.442 |
| 67 | `ô` |  | — | — | R p.442 |
| 68 | `ù` |  | Control+Alt+Shift+U | — | R p.442 |
| 69 | `ú` |  | Control+Shift+U | — | R p.442 |
| 70 | `ü` |  | — | — | R p.442 |
| 71 | `û` |  | — | — | R p.442 |
| 72 | `À` |  | — | — | R p.442 |
| 73 | `Á` |  | — | — | R p.442 |
| 74 | `Ç` |  | — | — | R p.442 |
| 75 | `È` |  | — | — | R p.442 |
| 76 | `É` |  | — | — | R p.442 |
| 77 | `Ì` |  | — | — | R p.442 |
| 78 | `Í` |  | — | — | R p.442 |
| 79 | `Ò` |  | — | — | R p.442 |
| 80 | `Ó` |  | — | — | R p.442 |
| 81 | `Ù` |  | — | — | R p.442 |
| 82 | `Ú` |  | — | — | R p.442 |
| 83 | `Ü` |  | — | — | R p.442 |
| 84 | `Û` |  | — | — | R p.442 |
| 85 | `ß` |  | — | — | R p.442 |
| 86 | `‘` |  | Alt+' | Option+] | R p.442 |
| 87 | `’` |  | Alt+Shift+' | Option+Shift+] | R p.442 |
| 88 | `“` |  | Alt+2 | Option+[ | R p.442 |
| 89 | `”` |  | Alt+Shift+2 | Option+Shift+[ | R p.442 |
| 90 | `–` |  | — | — | R p.442 |
| 91 | `—` |  | — | — | R p.442 |

### 13.4 Repeat (D.C./D.S./To Coda)

| # | Text (W) | Music font | Windows shortcut | Mac shortcut | Ref |
|---|---|---|---|---|---|
| 1 | `$` | yes | Control+Shift+4 | Command+Option+4 | R p.442 |
| 2 | `@` | yes | — | — | R p.442 |
| 3 | `Ø` | yes | Control+0 | Command+0 (on keypad) | R p.442 |
| 4 | `ø` | yes | — | — | R p.442 |
| 5 | `D.C. al Fine` |  | — | — | R p.442 |
| 6 | `D.C. al Coda` |  | — | — | R p.442 |
| 7 | `D.S. al Fine` |  | — | — | R p.442 |
| 8 | `D.S. al Coda` |  | — | — | R p.442 |
| 9 | `To Coda` |  | — | — | R p.442 |
| 10 | `Fine` |  | — | — | R p.442 |
| 11 | `jump to` |  | — | — | R p.442 |
| 12 | `marker` |  | — | — | R p.442 |

### 13.5 Chords (standard)

| # | Text (W) | Music font | Windows shortcut | Mac shortcut | Ref |
|---|---|---|---|---|---|
| 1 | `C` |  | — | — | R p.442 |
| 2 | `C©` |  | — | — | R p.442 |
| 3 | `D¨` |  | — | — | R p.442 |
| 4 | `D` |  | — | — | R p.442 |
| 5 | `D©` |  | — | — | R p.442 |
| 6 | `E¨` |  | — | — | R p.442 |
| 7 | `E` |  | — | — | R p.442 |
| 8 | `F` |  | — | — | R p.442 |
| 9 | `F©` |  | — | — | R p.442 |
| 10 | `G¨` |  | — | — | R p.442 |
| 11 | `G` |  | — | — | R p.442 |
| 12 | `G©` |  | — | — | R p.442 |
| 13 | `A¨` |  | — | — | R p.442 |
| 14 | `A` |  | — | — | R p.442 |
| 15 | `A©` |  | — | — | R p.442 |
| 16 | `B¨` |  | — | — | R p.442 |
| 17 | `B` |  | — | — | R p.442 |
| 18 | `C¨` |  | — | — | R p.442 |
| 19 | `/` |  | — | — | R p.442 |
| 20 | `‚` |  | Alt+/ | Option+/ | R p.442 |
| 21 | `6` |  | — | — | R p.442 |
| 22 | `%` |  | — | — | R p.442 |
| 23 | `6‚9` |  | — | — | R p.442 |
| 24 | `7` |  | — | — | R p.442 |
| 25 | `Ë` |  | — | — | R p.442 |
| 26 | `9` |  | — | — | R p.442 |
| 27 | `9#5` |  | — | — | R p.442 |
| 28 | `11` |  | — | — | R p.442 |
| 29 | `13` |  | — | — | R p.442 |
| 30 | `ma` |  | — | — | R p.442 |
| 31 | `ma7` |  | — | — | R p.442 |
| 32 | `^` |  | Shift+6 | Shift+6 | R p.442 |
| 33 | `²` |  | Alt+Shift+6 | Option+Shift+6 | R p.442 |
| 34 | `ma9` |  | — | — | R p.442 |
| 35 | `ma11` |  | — | — | R p.442 |
| 36 | `ma13` |  | — | — | R p.442 |
| 37 | `m` |  | — | — | R p.442 |
| 38 | `‹` |  | — | — | R p.442 |
| 39 | `m%` |  | — | — | R p.442 |
| 40 | `m(,7)` |  | — | — | R p.442 |
| 41 | `m7` |  | — | — | R p.442 |
| 42 | `m9` |  | — | — | R p.442 |
| 43 | `m11` |  | — | — | R p.442 |
| 44 | `m13` |  | — | — | R p.442 |
| 45 | `sus2` |  | — | — | R p.442 |
| 46 | `sus4` |  | — | — | R p.442 |
| 47 | `Ê` |  | — | — | R p.442 |
| 48 | `Ñ` |  | — | — | R p.442 |
| 49 | `aug` |  | — | — | R p.442 |
| 50 | `+` |  | — | — | R p.442 |
| 51 | `aug7` |  | — | — | R p.442 |
| 52 | `aug9` |  | — | — | R p.442 |
| 53 | `aug11` |  | — | — | R p.442 |
| 54 | `aug13` |  | — | — | R p.442 |
| 55 | `dim` |  | — | — | R p.442 |
| 56 | `dim7` |  | — | — | R p.442 |
| 57 | `º` |  | Control+O | Command+O | R p.442 |
| 58 | `°` |  | Control+Alt+O | Command+Option+O | R p.442 |
| 59 | `-` |  | — | — | R p.442 |
| 60 | `€` |  | Alt+- | — | R p.442 |
| 61 | `µ` |  | — | — | R p.442 |
| 62 | `(` |  | — | — | R p.442 |
| 63 | `'` |  | Control+Shift+A | Command+Shift+A | R p.442 |
| 64 | `@` |  | Control+Alt+Shift+A | Command+Option+Shift+A | R p.442 |
| 65 | `;` |  | Control+Shift+M | Command+Shift+M | R p.442 |
| 66 | `:` |  | Control+Alt+Shift+M | Command+Option+Shift+M | R p.442 |
| 67 | `Œ„Š` |  | — | — | R p.442 |
| 68 | `,` |  | — | — | R p.442 |
| 69 | `<` |  | — | — | R p.442 |
| 70 | `Œ†’` |  | — | — | R p.442 |
| 71 | `Œ†` |  | — | — | R p.442 |
| 72 | `>` |  | — | — | R p.442 |
| 73 | `2` |  | — | — | R p.442 |
| 74 | `3` |  | — | — | R p.442 |
| 75 | `4` |  | — | — | R p.442 |
| 76 | `#4` |  | — | — | R p.442 |
| 77 | `b5` |  | — | — | R p.442 |
| 78 | `5` |  | — | — | R p.442 |
| 79 | `#5` |  | — | — | R p.442 |
| 80 | `6` |  | — | — | R p.442 |
| 81 | `b7` |  | — | — | R p.442 |
| 82 | `7` |  | — | — | R p.442 |
| 83 | `7b5` |  | — | — | R p.442 |
| 84 | `Ø` |  | Control+Shift+O | Command+Shift+O | R p.442 |
| 85 | `±` |  | Control+Alt+Shift+O | Command+Option+Shift+O | R p.442 |
| 86 | `#7` |  | — | — | R p.442 |
| 87 | `b9` |  | — | — | R p.442 |
| 88 | `9` |  | — | — | R p.442 |
| 89 | `#9` |  | — | — | R p.442 |
| 90 | `b11` |  | — | — | R p.442 |
| 91 | `11` |  | — | — | R p.442 |
| 92 | `#11` |  | — | — | R p.442 |
| 93 | `b13` |  | — | — | R p.442 |
| 94 | `13` |  | — | — | R p.442 |
| 95 | `#13` |  | — | — | R p.442 |
| 96 | `)` |  | — | — | R p.442 |
| 97 | `[` |  | [ | [ | R p.442 |
| 98 | `äÀ` |  | — | — | R p.442 |
| 99 | `âÀ` |  | — | — | R p.442 |
| 100 | `áÁ` |  | — | — | R p.442 |
| 101 | `âÁ` |  | — | — | R p.442 |
| 102 | `âÄ` |  | — | — | R p.442 |
| 103 | `àÅ` |  | — | — | R p.442 |
| 104 | `Å` |  | — | — | R p.442 |
| 105 | `âÅ` |  | — | — | R p.442 |
| 106 | `åÅ` |  | — | — | R p.442 |
| 107 | `àÆ` |  | — | — | R p.442 |
| 108 | `áÆ` |  | — | — | R p.442 |
| 109 | `äÆ` |  | — | — | R p.442 |
| 110 | `äÈ` |  | — | — | R p.442 |
| 111 | `ïîëÎ` |  | — | — | R p.442 |
| 112 | `ïðîëÌ` |  | — | — | R p.442 |
| 113 | `ìðîëÍ` |  | — | — | R p.442 |
| 114 | `ìðñëÍ` |  | — | — | R p.442 |
| 115 | `]` |  | ] | ] | R p.442 |
| 116 | `(b9 b5 #5 #9)` |  | — | — | R p.442 |
| 117 | `(b9 #9 #11 b13)` |  | — | — | R p.442 |
| 118 | `£` |  | — | — | R p.442 |
| 119 | `¼` |  | — | — | R p.442 |
| 120 | `_` |  | — | — | R p.442 |
| 121 | `©` |  | ' | Option+3 | R p.442 |
| 122 | `¨` |  | B | B | R p.442 |
| 123 | `ª` |  | Control+7 (on keypad) | Command+7 (on keypad) | R p.442 |
| 124 | `©` |  | Control+8 (on keypad) | Command+8 (on keypad) | R p.442 |
| 125 | `¨` |  | Control+9 (on keypad) | Command+9 (on keypad) | R p.442 |
| 126 | `ï` |  | — | — | R p.442 |
| 127 | `ð` |  | — | — | R p.442 |
| 128 | `ñ` |  | — | — | R p.442 |
| 129 | `ì` |  | — | — | R p.442 |
| 130 | `í` |  | — | — | R p.442 |
| 131 | `î` |  | — | — | R p.442 |
| 132 | `û` |  | — | — | R p.442 |
| 133 | `ü` |  | — | — | R p.442 |
| 134 | `ý` |  | — | — | R p.442 |
| 135 | `ø` |  | — | — | R p.442 |
| 136 | `ù` |  | — | — | R p.442 |
| 137 | `ú` |  | — | — | R p.442 |

### 13.6 Chords (superscript root accidentals)

| # | Text (W) | Music font | Windows shortcut | Mac shortcut | Ref |
|---|---|---|---|---|---|
| 1 | `C` |  | — | — | R p.442 |
| 2 | `C#` |  | — | — | R p.442 |
| 3 | `Db` |  | — | — | R p.442 |
| 4 | `D` |  | — | — | R p.442 |
| 5 | `D#` |  | — | — | R p.442 |
| 6 | `Eb` |  | — | — | R p.442 |
| 7 | `E` |  | — | — | R p.442 |
| 8 | `F` |  | — | — | R p.442 |
| 9 | `F#` |  | — | — | R p.442 |
| 10 | `Gb` |  | — | — | R p.442 |
| 11 | `G` |  | — | — | R p.442 |
| 12 | `G#` |  | — | — | R p.442 |
| 13 | `Ab` |  | — | — | R p.442 |
| 14 | `A` |  | — | — | R p.442 |
| 15 | `A#` |  | — | — | R p.442 |
| 16 | `Bb` |  | — | — | R p.442 |
| 17 | `B` |  | — | — | R p.442 |
| 18 | `Cb` |  | — | — | R p.442 |
| 19 | `/` |  | — | — | R p.442 |
| 20 | `‚` |  | Alt+/ | Option+/ | R p.442 |
| 21 | `6` |  | — | — | R p.442 |
| 22 | `%` |  | — | — | R p.442 |
| 23 | `6‚9` |  | — | — | R p.442 |
| 24 | `7` |  | — | — | R p.442 |
| 25 | `Ë` |  | — | — | R p.442 |
| 26 | `9` |  | — | — | R p.442 |
| 27 | `9#5` |  | — | — | R p.442 |
| 28 | `11` |  | — | — | R p.442 |
| 29 | `13` |  | — | — | R p.442 |
| 30 | `ma` |  | — | — | R p.442 |
| 31 | `ma7` |  | — | — | R p.442 |
| 32 | `^` |  | Shift+6 | Shift+6 | R p.442 |
| 33 | `²` |  | Alt+Shift+6 | Option+Shift+6 | R p.442 |
| 34 | `ma9` |  | — | — | R p.442 |
| 35 | `ma11` |  | — | — | R p.442 |
| 36 | `ma13` |  | — | — | R p.442 |
| 37 | `m` |  | — | — | R p.442 |
| 38 | `‹` |  | — | — | R p.442 |
| 39 | `m%` |  | — | — | R p.442 |
| 40 | `m(,7)` |  | — | — | R p.442 |
| 41 | `m7` |  | — | — | R p.442 |
| 42 | `m9` |  | — | — | R p.442 |
| 43 | `m11` |  | — | — | R p.442 |
| 44 | `m13` |  | — | — | R p.442 |
| 45 | `sus2` |  | — | — | R p.442 |
| 46 | `sus4` |  | — | — | R p.442 |
| 47 | `Ê` |  | — | — | R p.442 |
| 48 | `Ñ` |  | — | — | R p.442 |
| 49 | `aug` |  | — | — | R p.442 |
| 50 | `+` |  | — | — | R p.442 |
| 51 | `aug7` |  | — | — | R p.442 |
| 52 | `aug9` |  | — | — | R p.442 |
| 53 | `aug11` |  | — | — | R p.442 |
| 54 | `aug13` |  | — | — | R p.442 |
| 55 | `dim` |  | — | — | R p.442 |
| 56 | `dim7` |  | — | — | R p.442 |
| 57 | `º` |  | Control+O | Command+O | R p.442 |
| 58 | `°` |  | Control+Alt+O | Command+Option+O | R p.442 |
| 59 | `-` |  | — | — | R p.442 |
| 60 | `€` |  | Alt+- | — | R p.442 |
| 61 | `µ` |  | — | — | R p.442 |
| 62 | `(` |  | — | — | R p.442 |
| 63 | `'` |  | Control+Shift+A | Command+Shift+A | R p.442 |
| 64 | `@` |  | Control+Alt+Shift+A | Command+Option+Shift+A | R p.442 |
| 65 | `;` |  | Control+Shift+M | Command+Shift+M | R p.442 |
| 66 | `:` |  | Control+Alt+Shift+M | Command+Option+Shift+M | R p.442 |
| 67 | `Œ„Š` |  | — | — | R p.442 |
| 68 | `,` |  | — | — | R p.442 |
| 69 | `<` |  | — | — | R p.442 |
| 70 | `Œ†’` |  | — | — | R p.442 |
| 71 | `Œ†` |  | — | — | R p.442 |
| 72 | `>` |  | — | — | R p.442 |
| 73 | `2` |  | — | — | R p.442 |
| 74 | `3` |  | — | — | R p.442 |
| 75 | `4` |  | — | — | R p.442 |
| 76 | `#4` |  | — | — | R p.442 |
| 77 | `b5` |  | — | — | R p.442 |
| 78 | `5` |  | — | — | R p.442 |
| 79 | `#5` |  | — | — | R p.442 |
| 80 | `6` |  | — | — | R p.442 |
| 81 | `b7` |  | — | — | R p.442 |
| 82 | `7` |  | — | — | R p.442 |
| 83 | `7b5` |  | — | — | R p.442 |
| 84 | `Ø` |  | Control+Shift+O | Command+Shift+O | R p.442 |
| 85 | `±` |  | Control+Alt+Shift+O | Command+Option+Shift+O | R p.442 |
| 86 | `#7` |  | — | — | R p.442 |
| 87 | `b9` |  | — | — | R p.442 |
| 88 | `9` |  | — | — | R p.442 |
| 89 | `#9` |  | — | — | R p.442 |
| 90 | `b11` |  | — | — | R p.442 |
| 91 | `11` |  | — | — | R p.442 |
| 92 | `#11` |  | — | — | R p.442 |
| 93 | `b13` |  | — | — | R p.442 |
| 94 | `13` |  | — | — | R p.442 |
| 95 | `#13` |  | — | — | R p.442 |
| 96 | `)` |  | — | — | R p.442 |
| 97 | `[` |  | [ | [ | R p.442 |
| 98 | `äÀ` |  | — | — | R p.442 |
| 99 | `âÀ` |  | — | — | R p.442 |
| 100 | `áÁ` |  | — | — | R p.442 |
| 101 | `âÁ` |  | — | — | R p.442 |
| 102 | `âÄ` |  | — | — | R p.442 |
| 103 | `àÅ` |  | — | — | R p.442 |
| 104 | `Å` |  | — | — | R p.442 |
| 105 | `âÅ` |  | — | — | R p.442 |
| 106 | `åÅ` |  | — | — | R p.442 |
| 107 | `àÆ` |  | — | — | R p.442 |
| 108 | `áÆ` |  | — | — | R p.442 |
| 109 | `äÆ` |  | — | — | R p.442 |
| 110 | `äÈ` |  | — | — | R p.442 |
| 111 | `ïîëÎ` |  | — | — | R p.442 |
| 112 | `ïðîëÌ` |  | — | — | R p.442 |
| 113 | `ìðîëÍ` |  | — | — | R p.442 |
| 114 | `ìðñëÍ` |  | — | — | R p.442 |
| 115 | `]` |  | ] | ] | R p.442 |
| 116 | `(b9 b5 #5 #9)` |  | — | — | R p.442 |
| 117 | `(b9 #9 #11 b13)` |  | — | — | R p.442 |
| 118 | `£` |  | — | — | R p.442 |
| 119 | `¼` |  | — | — | R p.442 |
| 120 | `_` |  | — | — | R p.442 |
| 121 | `§` |  | Control+7 (on keypad) | Option+7 (on keypad) | R p.442 |
| 122 | `#` |  | Control+8 (on keypad) | Option+8 (on keypad) | R p.442 |
| 123 | `b` |  | Control+9 (on keypad) | Option+9 (on keypad) | R p.442 |
| 124 | `ï` |  | — | — | R p.442 |
| 125 | `ð` |  | — | — | R p.442 |
| 126 | `ñ` |  | — | — | R p.442 |
| 127 | `ì` |  | — | — | R p.442 |
| 128 | `í` |  | — | — | R p.442 |
| 129 | `î` |  | — | — | R p.442 |
| 130 | `û` |  | — | — | R p.442 |
| 131 | `ü` |  | — | — | R p.442 |
| 132 | `ý` |  | — | — | R p.442 |
| 133 | `ø` |  | — | — | R p.442 |
| 134 | `ù` |  | — | — | R p.442 |
| 135 | `ú` |  | — | — | R p.442 |

### 13.7 Chords (standard, +/- alterations)

| # | Text (W) | Music font | Windows shortcut | Mac shortcut | Ref |
|---|---|---|---|---|---|
| 1 | `C` |  | — | — | R p.442 |
| 2 | `C©` |  | — | — | R p.442 |
| 3 | `D¨` |  | — | — | R p.442 |
| 4 | `D` |  | — | — | R p.442 |
| 5 | `D©` |  | — | — | R p.442 |
| 6 | `E¨` |  | — | — | R p.442 |
| 7 | `E` |  | — | — | R p.442 |
| 8 | `F` |  | — | — | R p.442 |
| 9 | `F©` |  | — | — | R p.442 |
| 10 | `G¨` |  | — | — | R p.442 |
| 11 | `G` |  | — | — | R p.442 |
| 12 | `G©` |  | — | — | R p.442 |
| 13 | `A¨` |  | — | — | R p.442 |
| 14 | `A` |  | — | — | R p.442 |
| 15 | `A©` |  | — | — | R p.442 |
| 16 | `B¨` |  | — | — | R p.442 |
| 17 | `B` |  | — | — | R p.442 |
| 18 | `C¨` |  | — | — | R p.442 |
| 19 | `/` |  | — | — | R p.442 |
| 20 | `‚` |  | Alt+/ | Option+/ | R p.442 |
| 21 | `6` |  | — | — | R p.442 |
| 22 | `%` |  | — | — | R p.442 |
| 23 | `6‚9` |  | — | — | R p.442 |
| 24 | `7` |  | — | — | R p.442 |
| 25 | `Ë` |  | — | — | R p.442 |
| 26 | `9` |  | — | — | R p.442 |
| 27 | `9#5` |  | — | — | R p.442 |
| 28 | `11` |  | — | — | R p.442 |
| 29 | `13` |  | — | — | R p.442 |
| 30 | `ma` |  | — | — | R p.442 |
| 31 | `ma7` |  | — | — | R p.442 |
| 32 | `^` |  | Shift+6 | Shift+6 | R p.442 |
| 33 | `²` |  | Alt+Shift+6 | Option+Shift+6 | R p.442 |
| 34 | `ma9` |  | — | — | R p.442 |
| 35 | `ma11` |  | — | — | R p.442 |
| 36 | `ma13` |  | — | — | R p.442 |
| 37 | `m` |  | — | — | R p.442 |
| 38 | `‹` |  | — | — | R p.442 |
| 39 | `m%` |  | — | — | R p.442 |
| 40 | `m(,7)` |  | — | — | R p.442 |
| 41 | `m7` |  | — | — | R p.442 |
| 42 | `m9` |  | — | — | R p.442 |
| 43 | `m11` |  | — | — | R p.442 |
| 44 | `m13` |  | — | — | R p.442 |
| 45 | `sus2` |  | — | — | R p.442 |
| 46 | `sus4` |  | — | — | R p.442 |
| 47 | `Ê` |  | — | — | R p.442 |
| 48 | `Ñ` |  | — | — | R p.442 |
| 49 | `aug` |  | — | — | R p.442 |
| 50 | `+` |  | — | — | R p.442 |
| 51 | `aug7` |  | — | — | R p.442 |
| 52 | `aug9` |  | — | — | R p.442 |
| 53 | `aug11` |  | — | — | R p.442 |
| 54 | `aug13` |  | — | — | R p.442 |
| 55 | `dim` |  | — | — | R p.442 |
| 56 | `dim7` |  | — | — | R p.442 |
| 57 | `º` |  | Control+O | Command+O | R p.442 |
| 58 | `°` |  | Control+Alt+O | Command+Option+O | R p.442 |
| 59 | `-` |  | — | — | R p.442 |
| 60 | `€` |  | Alt+- | — | R p.442 |
| 61 | `µ` |  | — | — | R p.442 |
| 62 | `(` |  | — | — | R p.442 |
| 63 | `'` |  | Control+Shift+A | Command+Shift+A | R p.442 |
| 64 | `@` |  | Control+Alt+Shift+A | Command+Option+Shift+A | R p.442 |
| 65 | `;` |  | Control+Shift+M | Command+Shift+M | R p.442 |
| 66 | `:` |  | Control+Alt+Shift+M | Command+Option+Shift+M | R p.442 |
| 67 | `Œ„Š` |  | — | — | R p.442 |
| 68 | `,` |  | — | — | R p.442 |
| 69 | `<` |  | — | — | R p.442 |
| 70 | `Œ†’` |  | — | — | R p.442 |
| 71 | `Œ†` |  | — | — | R p.442 |
| 72 | `>` |  | — | — | R p.442 |
| 73 | `2` |  | — | — | R p.442 |
| 74 | `3` |  | — | — | R p.442 |
| 75 | `4` |  | — | — | R p.442 |
| 76 | `&4` |  | — | — | R p.442 |
| 77 | `€5` |  | — | — | R p.442 |
| 78 | `5` |  | — | — | R p.442 |
| 79 | `&5` |  | — | — | R p.442 |
| 80 | `6` |  | — | — | R p.442 |
| 81 | `€7` |  | — | — | R p.442 |
| 82 | `7` |  | — | — | R p.442 |
| 83 | `7€5` |  | — | — | R p.442 |
| 84 | `Ø` |  | Control+Shift+O | Command+Shift+O | R p.442 |
| 85 | `±` |  | Control+Alt+Shift+O | Command+Option+Shift+O | R p.442 |
| 86 | `&7` |  | — | — | R p.442 |
| 87 | `€9` |  | — | — | R p.442 |
| 88 | `9` |  | — | — | R p.442 |
| 89 | `&9` |  | — | — | R p.442 |
| 90 | `€11` |  | — | — | R p.442 |
| 91 | `11` |  | — | — | R p.442 |
| 92 | `&11` |  | — | — | R p.442 |
| 93 | `€13` |  | — | — | R p.442 |
| 94 | `13` |  | — | — | R p.442 |
| 95 | `&13` |  | — | — | R p.442 |
| 96 | `)` |  | — | — | R p.442 |
| 97 | `[` |  | [ | [ | R p.442 |
| 98 | `öÀ` |  | — | — | R p.442 |
| 99 | `ôÀ` |  | — | — | R p.442 |
| 100 | `óÁ` |  | — | — | R p.442 |
| 101 | `ôÁ` |  | — | — | R p.442 |
| 102 | `ôÄ` |  | — | — | R p.442 |
| 103 | `òÅ` |  | — | — | R p.442 |
| 104 | `Å` |  | — | — | R p.442 |
| 105 | `ôÅ` |  | — | — | R p.442 |
| 106 | `÷Å` |  | — | — | R p.442 |
| 107 | `òÆ` |  | — | — | R p.442 |
| 108 | `óÆ` |  | — | — | R p.442 |
| 109 | `öÆ` |  | — | — | R p.442 |
| 110 | `öÈ` |  | — | — | R p.442 |
| 111 | `øúëÎ` |  | — | — | R p.442 |
| 112 | `ûüúëÌ` |  | — | — | R p.442 |
| 113 | `øüúëÍ` |  | — | — | R p.442 |
| 114 | `øüýëÍ` |  | — | — | R p.442 |
| 115 | `]` |  | — | ] | R p.442 |
| 116 | `(€9 €5 &5 &9)` |  | — | — | R p.442 |
| 117 | `(€9 &9 &11 €13)` |  | — | — | R p.442 |
| 118 | `£` |  | — | — | R p.442 |
| 119 | `¼` |  | — | — | R p.442 |
| 120 | `_` |  | — | — | R p.442 |
| 121 | `©` |  | ' | Option+3 | R p.442 |
| 122 | `¨` |  | B | B | R p.442 |
| 123 | `ª` |  | Control+7 (on keypad) | Command+7 (on keypad) | R p.442 |
| 124 | `©` |  | Control+8 (on keypad) | Command+8 (on keypad) | R p.442 |
| 125 | `¨` |  | Control+9 (on keypad) | Command+9 (on keypad) | R p.442 |
| 126 | `ï` |  | — | — | R p.442 |
| 127 | `ð` |  | — | — | R p.442 |
| 128 | `ñ` |  | — | — | R p.442 |
| 129 | `ì` |  | — | — | R p.442 |
| 130 | `í` |  | — | — | R p.442 |
| 131 | `î` |  | — | — | R p.442 |
| 132 | `û` |  | — | — | R p.442 |
| 133 | `ü` |  | — | — | R p.442 |
| 134 | `ý` |  | — | — | R p.442 |
| 135 | `ø` |  | — | — | R p.442 |
| 136 | `ù` |  | — | — | R p.442 |
| 137 | `ú` |  | — | — | R p.442 |

### 13.8 Chords (standard, maj/min)

| # | Text (W) | Music font | Windows shortcut | Mac shortcut | Ref |
|---|---|---|---|---|---|
| 1 | `C` |  | — | — | R p.442 |
| 2 | `C©` |  | — | — | R p.442 |
| 3 | `D¨` |  | — | — | R p.442 |
| 4 | `D` |  | — | — | R p.442 |
| 5 | `D©` |  | — | — | R p.442 |
| 6 | `E¨` |  | — | — | R p.442 |
| 7 | `E` |  | — | — | R p.442 |
| 8 | `F` |  | — | — | R p.442 |
| 9 | `F©` |  | — | — | R p.442 |
| 10 | `G¨` |  | — | — | R p.442 |
| 11 | `G` |  | — | — | R p.442 |
| 12 | `G©` |  | — | — | R p.442 |
| 13 | `A¨` |  | — | — | R p.442 |
| 14 | `A` |  | — | — | R p.442 |
| 15 | `A©` |  | — | — | R p.442 |
| 16 | `B¨` |  | — | — | R p.442 |
| 17 | `B` |  | — | — | R p.442 |
| 18 | `C¨` |  | — | — | R p.442 |
| 19 | `/` |  | — | — | R p.442 |
| 20 | `‚` |  | Alt+/ | Option+/ | R p.442 |
| 21 | `6` |  | — | — | R p.442 |
| 22 | `%` |  | — | — | R p.442 |
| 23 | `6‚9` |  | — | — | R p.442 |
| 24 | `7` |  | — | — | R p.442 |
| 25 | `Ë` |  | — | — | R p.442 |
| 26 | `9` |  | — | — | R p.442 |
| 27 | `9#5` |  | — | — | R p.442 |
| 28 | `11` |  | — | — | R p.442 |
| 29 | `13` |  | — | — | R p.442 |
| 30 | `maj` |  | — | — | R p.442 |
| 31 | `maj7` |  | — | — | R p.442 |
| 32 | `^` |  | Shift+6 | Shift+6 | R p.442 |
| 33 | `²` |  | Alt+Shift+6 | Option+Shift+6 | R p.442 |
| 34 | `maj9` |  | — | — | R p.442 |
| 35 | `maj11` |  | — | — | R p.442 |
| 36 | `maj13` |  | — | — | R p.442 |
| 37 | `min` |  | — | — | R p.442 |
| 38 | `min%` |  | — | — | R p.442 |
| 39 | `min(,7)` |  | — | — | R p.442 |
| 40 | `min7` |  | — | — | R p.442 |
| 41 | `min9` |  | — | — | R p.442 |
| 42 | `min11` |  | — | — | R p.442 |
| 43 | `min13` |  | — | — | R p.442 |
| 44 | `sus2` |  | — | — | R p.442 |
| 45 | `sus4` |  | — | — | R p.442 |
| 46 | `Ê` |  | — | — | R p.442 |
| 47 | `Ñ` |  | — | — | R p.442 |
| 48 | `aug` |  | — | — | R p.442 |
| 49 | `+` |  | — | — | R p.442 |
| 50 | `aug7` |  | — | — | R p.442 |
| 51 | `aug9` |  | — | — | R p.442 |
| 52 | `aug11` |  | — | — | R p.442 |
| 53 | `aug13` |  | — | — | R p.442 |
| 54 | `dim` |  | — | — | R p.442 |
| 55 | `dim7` |  | — | — | R p.442 |
| 56 | `º` |  | Control+O | Command+O | R p.442 |
| 57 | `°` |  | Control+Alt+O | Command+Option+O | R p.442 |
| 58 | `-` |  | — | — | R p.442 |
| 59 | `€` |  | Alt+- | — | R p.442 |
| 60 | `µ` |  | — | — | R p.442 |
| 61 | `(` |  | — | — | R p.442 |
| 62 | `'` |  | Control+Shift+A | Command+Shift+A | R p.442 |
| 63 | `@` |  | Control+Alt+Shift+A | Command+Option+Shift+A | R p.442 |
| 64 | `;` |  | Control+Shift+M | Command+Shift+M | R p.442 |
| 65 | `:` |  | Control+Alt+Shift+M | Command+Option+Shift+M | R p.442 |
| 66 | `Œ„Š` |  | — | — | R p.442 |
| 67 | `,` |  | — | — | R p.442 |
| 68 | `<` |  | — | — | R p.442 |
| 69 | `Œ†’` |  | — | — | R p.442 |
| 70 | `Œ†` |  | — | — | R p.442 |
| 71 | `>` |  | — | — | R p.442 |
| 72 | `2` |  | — | — | R p.442 |
| 73 | `3` |  | — | — | R p.442 |
| 74 | `4` |  | — | — | R p.442 |
| 75 | `#4` |  | — | — | R p.442 |
| 76 | `b5` |  | — | — | R p.442 |
| 77 | `5` |  | — | — | R p.442 |
| 78 | `#5` |  | — | — | R p.442 |
| 79 | `6` |  | — | — | R p.442 |
| 80 | `b7` |  | — | — | R p.442 |
| 81 | `7` |  | — | — | R p.442 |
| 82 | `7b5` |  | — | — | R p.442 |
| 83 | `Ø` |  | Control+Shift+O | Command+Shift+O | R p.442 |
| 84 | `±` |  | Control+Alt+Shift+O | Command+Option+Shift+O | R p.442 |
| 85 | `#7` |  | — | — | R p.442 |
| 86 | `b9` |  | — | — | R p.442 |
| 87 | `9` |  | — | — | R p.442 |
| 88 | `#9` |  | — | — | R p.442 |
| 89 | `b11` |  | — | — | R p.442 |
| 90 | `11` |  | — | — | R p.442 |
| 91 | `#11` |  | — | — | R p.442 |
| 92 | `b13` |  | — | — | R p.442 |
| 93 | `13` |  | — | — | R p.442 |
| 94 | `#13` |  | — | — | R p.442 |
| 95 | `)` |  | — | — | R p.442 |
| 96 | `[` |  | [ | [ | R p.442 |
| 97 | `äÀ` |  | — | — | R p.442 |
| 98 | `âÀ` |  | — | — | R p.442 |
| 99 | `áÁ` |  | — | — | R p.442 |
| 100 | `âÁ` |  | — | — | R p.442 |
| 101 | `âÄ` |  | — | — | R p.442 |
| 102 | `àÅ` |  | — | — | R p.442 |
| 103 | `Å` |  | — | — | R p.442 |
| 104 | `âÅ` |  | — | — | R p.442 |
| 105 | `åÅ` |  | — | — | R p.442 |
| 106 | `àÆ` |  | — | — | R p.442 |
| 107 | `áÆ` |  | — | — | R p.442 |
| 108 | `äÆ` |  | — | — | R p.442 |
| 109 | `äÈ` |  | — | — | R p.442 |
| 110 | `ïîëÎ` |  | — | — | R p.442 |
| 111 | `ïðîëÌ` |  | — | — | R p.442 |
| 112 | `ìðîëÍ` |  | — | — | R p.442 |
| 113 | `ìðñëÍ` |  | — | — | R p.442 |
| 114 | `]` |  | ] | ] | R p.442 |
| 115 | `(b9 b5 #5 #9)` |  | — | — | R p.442 |
| 116 | `(b9 #9 #11 b13)` |  | — | — | R p.442 |
| 117 | `£` |  | — | — | R p.442 |
| 118 | `¼` |  | — | — | R p.442 |
| 119 | `_` |  | — | — | R p.442 |
| 120 | `©` |  | ' | Option+3 | R p.442 |
| 121 | `¨` |  | B | B | R p.442 |
| 122 | `ª` |  | Control+7 (on keypad) | Command+7 (on keypad) | R p.442 |
| 123 | `©` |  | Control+8 (on keypad) | Command+8 (on keypad) | R p.442 |
| 124 | `¨` |  | Control+9 (on keypad) | Command+9 (on keypad) | R p.442 |
| 125 | `ï` |  | — | — | R p.442 |
| 126 | `ð` |  | — | — | R p.442 |
| 127 | `ñ` |  | — | — | R p.442 |
| 128 | `ì` |  | — | — | R p.442 |
| 129 | `í` |  | — | — | R p.442 |
| 130 | `î` |  | — | — | R p.442 |
| 131 | `û` |  | — | — | R p.442 |
| 132 | `ü` |  | — | — | R p.442 |
| 133 | `ý` |  | — | — | R p.442 |
| 134 | `ø` |  | — | — | R p.442 |
| 135 | `ù` |  | — | — | R p.442 |
| 136 | `ú` |  | — | — | R p.442 |

### 13.9 Chords (standard, ma/mi)

| # | Text (W) | Music font | Windows shortcut | Mac shortcut | Ref |
|---|---|---|---|---|---|
| 1 | `C` |  | — | — | R p.442 |
| 2 | `C©` |  | — | — | R p.442 |
| 3 | `D¨` |  | — | — | R p.442 |
| 4 | `D` |  | — | — | R p.442 |
| 5 | `D©` |  | — | — | R p.442 |
| 6 | `E¨` |  | — | — | R p.442 |
| 7 | `E` |  | — | — | R p.442 |
| 8 | `F` |  | — | — | R p.442 |
| 9 | `F©` |  | — | — | R p.442 |
| 10 | `G¨` |  | — | — | R p.442 |
| 11 | `G` |  | — | — | R p.442 |
| 12 | `G©` |  | — | — | R p.442 |
| 13 | `A¨` |  | — | — | R p.442 |
| 14 | `A` |  | — | — | R p.442 |
| 15 | `A©` |  | — | — | R p.442 |
| 16 | `B¨` |  | — | — | R p.442 |
| 17 | `B` |  | — | — | R p.442 |
| 18 | `C¨` |  | — | — | R p.442 |
| 19 | `/` |  | — | — | R p.442 |
| 20 | `‚` |  | Alt+/ | Option+/ | R p.442 |
| 21 | `6` |  | — | — | R p.442 |
| 22 | `%` |  | — | — | R p.442 |
| 23 | `6‚9` |  | — | — | R p.442 |
| 24 | `7` |  | — | — | R p.442 |
| 25 | `Ë` |  | — | — | R p.442 |
| 26 | `9` |  | — | — | R p.442 |
| 27 | `9#5` |  | — | — | R p.442 |
| 28 | `11` |  | — | — | R p.442 |
| 29 | `13` |  | — | — | R p.442 |
| 30 | `ma` |  | — | — | R p.442 |
| 31 | `ma7` |  | — | — | R p.442 |
| 32 | `^` |  | Shift+6 | Shift+6 | R p.442 |
| 33 | `²` |  | Alt+Shift+6 | Option+Shift+6 | R p.442 |
| 34 | `‹ƒ9` |  | — | — | R p.442 |
| 35 | `‹ƒ11` |  | — | — | R p.442 |
| 36 | `‹ƒ13` |  | — | — | R p.442 |
| 37 | `‹…` |  | — | — | R p.442 |
| 38 | `‹…%` |  | — | — | R p.442 |
| 39 | `‹…(,7)` |  | — | — | R p.442 |
| 40 | `‹…7` |  | — | — | R p.442 |
| 41 | `‹…9` |  | — | — | R p.442 |
| 42 | `‹…11` |  | — | — | R p.442 |
| 43 | `‹…13` |  | — | — | R p.442 |
| 44 | `sus2` |  | — | — | R p.442 |
| 45 | `sus4` |  | — | — | R p.442 |
| 46 | `Ê` |  | — | — | R p.442 |
| 47 | `Ñ` |  | — | — | R p.442 |
| 48 | `aug` |  | — | — | R p.442 |
| 49 | `+` |  | — | — | R p.442 |
| 50 | `aug7` |  | — | — | R p.442 |
| 51 | `aug9` |  | — | — | R p.442 |
| 52 | `aug11` |  | — | — | R p.442 |
| 53 | `aug13` |  | — | — | R p.442 |
| 54 | `dim` |  | — | — | R p.442 |
| 55 | `dim7` |  | — | — | R p.442 |
| 56 | `º` |  | Control+O | Command+O | R p.442 |
| 57 | `°` |  | Control+Alt+O | Command+Option+O | R p.442 |
| 58 | `-` |  | — | — | R p.442 |
| 59 | `€` |  | Alt+- | — | R p.442 |
| 60 | `µ` |  | — | — | R p.442 |
| 61 | `(` |  | — | — | R p.442 |
| 62 | `'` |  | Control+Shift+A | Command+Shift+A | R p.442 |
| 63 | `@` |  | Control+Alt+Shift+A | Command+Option+Shift+A | R p.442 |
| 64 | `;` |  | Control+Shift+M | Command+Shift+M | R p.442 |
| 65 | `:` |  | Control+Alt+Shift+M | Command+Option+Shift+M | R p.442 |
| 66 | `Œ„Š` |  | — | — | R p.442 |
| 67 | `,` |  | — | — | R p.442 |
| 68 | `<` |  | — | — | R p.442 |
| 69 | `Œ†’` |  | — | — | R p.442 |
| 70 | `Œ†` |  | — | — | R p.442 |
| 71 | `>` |  | — | — | R p.442 |
| 72 | `2` |  | — | — | R p.442 |
| 73 | `3` |  | — | — | R p.442 |
| 74 | `4` |  | — | — | R p.442 |
| 75 | `#4` |  | — | — | R p.442 |
| 76 | `b5` |  | — | — | R p.442 |
| 77 | `5` |  | — | — | R p.442 |
| 78 | `#5` |  | — | — | R p.442 |
| 79 | `6` |  | — | — | R p.442 |
| 80 | `b7` |  | — | — | R p.442 |
| 81 | `7` |  | — | — | R p.442 |
| 82 | `7b5` |  | — | — | R p.442 |
| 83 | `Ø` |  | Control+Shift+O | Command+Shift+O | R p.442 |
| 84 | `±` |  | Control+Alt+Shift+O | Command+Option+Shift+O | R p.442 |
| 85 | `#7` |  | — | — | R p.442 |
| 86 | `b9` |  | — | — | R p.442 |
| 87 | `9` |  | — | — | R p.442 |
| 88 | `#9` |  | — | — | R p.442 |
| 89 | `b11` |  | — | — | R p.442 |
| 90 | `11` |  | — | — | R p.442 |
| 91 | `#11` |  | — | — | R p.442 |
| 92 | `b13` |  | — | — | R p.442 |
| 93 | `13` |  | — | — | R p.442 |
| 94 | `#13` |  | — | — | R p.442 |
| 95 | `)` |  | — | — | R p.442 |
| 96 | `[` |  | [ | [ | R p.442 |
| 97 | `äÀ` |  | — | — | R p.442 |
| 98 | `âÀ` |  | — | — | R p.442 |
| 99 | `áÁ` |  | — | — | R p.442 |
| 100 | `âÁ` |  | — | — | R p.442 |
| 101 | `âÄ` |  | — | — | R p.442 |
| 102 | `àÅ` |  | — | — | R p.442 |
| 103 | `Å` |  | — | — | R p.442 |
| 104 | `âÅ` |  | — | — | R p.442 |
| 105 | `åÅ` |  | — | — | R p.442 |
| 106 | `àÆ` |  | — | — | R p.442 |
| 107 | `áÆ` |  | — | — | R p.442 |
| 108 | `äÆ` |  | — | — | R p.442 |
| 109 | `äÈ` |  | — | — | R p.442 |
| 110 | `ïîëÎ` |  | — | — | R p.442 |
| 111 | `ïðîëÌ` |  | — | — | R p.442 |
| 112 | `ìðîëÍ` |  | — | — | R p.442 |
| 113 | `ìðñëÍ` |  | — | — | R p.442 |
| 114 | `]` |  | ] | ] | R p.442 |
| 115 | `(b9 b5 #5 #9)` |  | — | — | R p.442 |
| 116 | `(b9 #9 #11 b13)` |  | — | — | R p.442 |
| 117 | `£` |  | — | — | R p.442 |
| 118 | `¼` |  | — | — | R p.442 |
| 119 | `_` |  | — | char 164 | R p.442 |
| 120 | `©` |  | ' | Option+3 | R p.442 |
| 121 | `¨` |  | B | B | R p.442 |
| 122 | `ª` |  | Control+7 (on keypad) | Command+7 (on keypad) | R p.442 |
| 123 | `©` |  | Control+8 (on keypad) | Command+8 (on keypad) | R p.442 |
| 124 | `¨` |  | Control+9 (on keypad) | Command+9 (on keypad) | R p.442 |
| 125 | `ï` |  | — | — | R p.442 |
| 126 | `ð` |  | — | — | R p.442 |
| 127 | `ñ` |  | — | — | R p.442 |
| 128 | `ì` |  | — | — | R p.442 |
| 129 | `í` |  | — | — | R p.442 |
| 130 | `î` |  | — | — | R p.442 |
| 131 | `û` |  | — | — | R p.442 |
| 132 | `ü` |  | — | — | R p.442 |
| 133 | `ý` |  | — | — | R p.442 |
| 134 | `ø` |  | — | — | R p.442 |
| 135 | `ù` |  | — | — | R p.442 |
| 136 | `ú` |  | — | — | R p.442 |

### 13.10 Chords (Brandt-Roemer)

| # | Text (W) | Music font | Windows shortcut | Mac shortcut | Ref |
|---|---|---|---|---|---|
| 1 | `C` |  | — | — | R p.442 |
| 2 | `C#` |  | — | — | R p.442 |
| 3 | `Db` |  | — | — | R p.442 |
| 4 | `D` |  | — | — | R p.442 |
| 5 | `D#` |  | — | — | R p.442 |
| 6 | `Eb` |  | — | — | R p.442 |
| 7 | `E` |  | — | — | R p.442 |
| 8 | `F` |  | — | — | R p.442 |
| 9 | `F#` |  | — | — | R p.442 |
| 10 | `Gb` |  | — | — | R p.442 |
| 11 | `G` |  | — | — | R p.442 |
| 12 | `G#` |  | — | — | R p.442 |
| 13 | `Ab` |  | — | — | R p.442 |
| 14 | `A` |  | — | — | R p.442 |
| 15 | `A#` |  | — | — | R p.442 |
| 16 | `Bb` |  | — | — | R p.442 |
| 17 | `B` |  | — | — | R p.442 |
| 18 | `Cb` |  | — | — | R p.442 |
| 19 | `/` |  | — | — | R p.442 |
| 20 | `‚` |  | Alt+/ | Option+/ | R p.442 |
| 21 | `6` |  | — | — | R p.442 |
| 22 | `%` |  | — | — | R p.442 |
| 23 | `7` |  | — | — | R p.442 |
| 24 | `9` |  | — | — | R p.442 |
| 25 | `9#5` |  | — | — | R p.442 |
| 26 | `11` |  | — | — | R p.442 |
| 27 | `13` |  | — | — | R p.442 |
| 28 | `<` |  | — | — | R p.442 |
| 29 | `<7` |  | — | — | R p.442 |
| 30 | `<9` |  | — | — | R p.442 |
| 31 | `<11` |  | — | — | R p.442 |
| 32 | `<13` |  | — | — | R p.442 |
| 33 | `>` |  | — | — | R p.442 |
| 34 | `>%` |  | — | — | R p.442 |
| 35 | `>(,7)` |  | — | — | R p.442 |
| 36 | `>7` |  | — | — | R p.442 |
| 37 | `>9` |  | — | — | R p.442 |
| 38 | `>11` |  | — | — | R p.442 |
| 39 | `>13` |  | — | — | R p.442 |
| 40 | `sus2` |  | — | — | R p.442 |
| 41 | `sus4` |  | — | — | R p.442 |
| 42 | `+` |  | — | — | R p.442 |
| 43 | `º` |  | Control+O | Command+O | R p.442 |
| 44 | `-` |  | — | — | R p.442 |
| 45 | `€` |  | Alt+- | — | R p.442 |
| 46 | `µ` |  | — | — | R p.442 |
| 47 | `(` |  | — | — | R p.442 |
| 48 | `@` |  | Control+Alt+Shift+A | Command+Option+Shift+A | R p.442 |
| 49 | `:` |  | Control+Alt+Shift+M | Command+Option+Shift+M | R p.442 |
| 50 | `<` |  | — | — | R p.442 |
| 51 | `>` |  | — | — | R p.442 |
| 52 | `2` |  | — | — | R p.442 |
| 53 | `3` |  | — | — | R p.442 |
| 54 | `4` |  | — | — | R p.442 |
| 55 | `#4` |  | — | — | R p.442 |
| 56 | `b5` |  | — | — | R p.442 |
| 57 | `5` |  | — | — | R p.442 |
| 58 | `#5` |  | — | — | R p.442 |
| 59 | `6` |  | — | — | R p.442 |
| 60 | `b7` |  | — | — | R p.442 |
| 61 | `7` |  | — | — | R p.442 |
| 62 | `7b5` |  | — | — | R p.442 |
| 63 | `Ø` |  | Control+Shift+O | Command+Shift+O | R p.442 |
| 64 | `#7` |  | — | — | R p.442 |
| 65 | `b9` |  | — | — | R p.442 |
| 66 | `9` |  | — | — | R p.442 |
| 67 | `#9` |  | — | — | R p.442 |
| 68 | `b11` |  | — | — | R p.442 |
| 69 | `11` |  | — | — | R p.442 |
| 70 | `#11` |  | — | — | R p.442 |
| 71 | `b13` |  | — | — | R p.442 |
| 72 | `13` |  | — | — | R p.442 |
| 73 | `#13` |  | — | — | R p.442 |
| 74 | `)` |  | — | — | R p.442 |
| 75 | `[` |  | [ | [ | R p.442 |
| 76 | `äÀ` |  | — | — | R p.442 |
| 77 | `âÀ` |  | — | — | R p.442 |
| 78 | `áÁ` |  | — | — | R p.442 |
| 79 | `âÁ` |  | — | — | R p.442 |
| 80 | `âÄ` |  | — | — | R p.442 |
| 81 | `àÅ` |  | — | — | R p.442 |
| 82 | `Å` |  | — | — | R p.442 |
| 83 | `âÅ` |  | — | — | R p.442 |
| 84 | `åÅ` |  | — | — | R p.442 |
| 85 | `àÆ` |  | — | — | R p.442 |
| 86 | `áÆ` |  | — | — | R p.442 |
| 87 | `äÆ` |  | — | — | R p.442 |
| 88 | `äÈ` |  | — | — | R p.442 |
| 89 | `]` |  | ] | ] | R p.442 |
| 90 | `£` |  | — | — | R p.442 |
| 91 | `¼` |  | — | — | R p.442 |
| 92 | `_` |  | — | — | R p.442 |
| 93 | `§` |  | Control+7 (on keypad) | Command+7 (on keypad) | R p.442 |
| 94 | `#` |  | Control+8 (on keypad) | Command+8 (on keypad) | R p.442 |
| 95 | `b` |  | Control+9 (on keypad) | Command+9 (on keypad) | R p.442 |
| 96 | `ï` |  | — | — | R p.442 |
| 97 | `ð` |  | — | — | R p.442 |
| 98 | `ñ` |  | — | — | R p.442 |
| 99 | `ì` |  | — | — | R p.442 |
| 100 | `í` |  | — | — | R p.442 |
| 101 | `î` |  | — | — | R p.442 |
| 102 | `û` |  | — | — | R p.442 |
| 103 | `ü` |  | — | — | R p.442 |
| 104 | `ý` |  | — | — | R p.442 |
| 105 | `ø` |  | — | — | R p.442 |
| 106 | `ù` |  | — | — | R p.442 |
| 107 | `ú` |  | — | — | R p.442 |

### 13.11 Chords (Japanese)

| # | Text (W) | Music font | Windows shortcut | Mac shortcut | Ref |
|---|---|---|---|---|---|
| 1 | `C` |  | — | — | R p.442 |
| 2 | `C#` |  | — | — | R p.442 |
| 3 | `D*` |  | — | — | R p.442 |
| 4 | `D` |  | — | — | R p.442 |
| 5 | `D#` |  | — | — | R p.442 |
| 6 | `E*` |  | — | — | R p.442 |
| 7 | `E` |  | — | — | R p.442 |
| 8 | `F` |  | — | — | R p.442 |
| 9 | `F#` |  | — | — | R p.442 |
| 10 | `G*` |  | — | — | R p.442 |
| 11 | `G` |  | — | — | R p.442 |
| 12 | `G#` |  | — | — | R p.442 |
| 13 | `A*` |  | — | — | R p.442 |
| 14 | `A` |  | — | — | R p.442 |
| 15 | `A#` |  | — | — | R p.442 |
| 16 | `B*` |  | — | — | R p.442 |
| 17 | `B` |  | — | — | R p.442 |
| 18 | `C*` |  | — | — | R p.442 |
| 19 | `c` |  | — | — | R p.442 |
| 20 | `c#` |  | — | — | R p.442 |
| 21 | `d*` |  | — | — | R p.442 |
| 22 | `d` |  | — | — | R p.442 |
| 23 | `e#` |  | — | — | R p.442 |
| 24 | `e*` |  | — | — | R p.442 |
| 25 | `e` |  | — | — | R p.442 |
| 26 | `f` |  | — | — | R p.442 |
| 27 | `f#` |  | — | — | R p.442 |
| 28 | `g*` |  | — | — | R p.442 |
| 29 | `g` |  | — | — | R p.442 |
| 30 | `g#` |  | — | — | R p.442 |
| 31 | `a*` |  | — | — | R p.442 |
| 32 | `a` |  | — | — | R p.442 |
| 33 | `b#` |  | — | — | R p.442 |
| 34 | `b*` |  | — | — | R p.442 |
| 35 | `b` |  | — | — | R p.442 |
| 36 | `c*` |  | — | — | R p.442 |
| 37 | `\|4` |  | — | — | R p.442 |
| 38 | `6` |  | — | — | R p.442 |
| 39 | `7` |  | — | — | R p.442 |
| 40 | `7\|4` |  | — | — | R p.442 |
| 41 | `7‘*%’` |  | — | — | R p.442 |
| 42 | `7‘#%’` |  | — | — | R p.442 |
| 43 | `7‘*(’` |  | — | — | R p.442 |
| 44 | `7‘#(’` |  | — | — | R p.442 |
| 45 | `,7` |  | — | — | R p.442 |
| 46 | `,7‘#$’` |  | — | — | R p.442 |
| 47 | `,7‘#%’` |  | — | — | R p.442 |
| 48 | `9` |  | — | — | R p.442 |
| 49 | `9‘#!!’` |  | — | — | R p.442 |
| 50 | `,9` |  | — | — | R p.442 |
| 51 | `@9` |  | — | — | R p.442 |
| 52 | `11` |  | — | — | R p.442 |
| 53 | `13` |  | — | — | R p.442 |
| 54 | `13‘*(’` |  | — | — | R p.442 |
| 55 | `13‘#11’` |  | — | — | R p.442 |
| 56 | `m` |  | — | — | R p.442 |
| 57 | `m6` |  | — | — | R p.442 |
| 58 | `m7` |  | — | — | R p.442 |
| 59 | `m7‘*%’` |  | — | — | R p.442 |
| 60 | `m9` |  | — | — | R p.442 |
| 61 | `m11` |  | — | — | R p.442 |
| 62 | `m13` |  | — | — | R p.442 |
| 63 | `{` |  | — | — | R p.442 |
| 64 | `{7` |  | — | — | R p.442 |
| 65 | `}` |  | — | — | R p.442 |
| 66 | `º` |  | Control+O | Command+O | R p.442 |
| 67 | `Ø` |  | Control+Shift+O | Command+Shift+O | R p.442 |
| 68 | `^` |  | — | — | R p.442 |
| 69 | `@` |  | Control+Shift+A | Command+Shift+A | R p.442 |
| 70 | `;` |  | Control+Alt+O | Command+Option+O | R p.442 |
| 71 | `+` |  | — | — | R p.442 |
| 72 | `-` |  | — | — | R p.442 |
| 73 | `€` |  | Alt+- | Option+- | R p.442 |
| 74 | `,` |  | Control+M | — | R p.442 |
| 75 | `µ` |  | — | — | R p.442 |
| 76 | `/` |  | — | — | R p.442 |
| 77 | `‚` |  | Alt+/ | Option+/ | R p.442 |
| 78 | `_` |  | Shift+- | Shift+- | R p.442 |
| 79 | `[` |  | [ | [ | R p.442 |
| 80 | `§` |  | Control+7 (on keypad) | — | R p.442 |
| 81 | `#` |  | Control+8 (on keypad) | — | R p.442 |
| 82 | `*` |  | — | — | R p.442 |
| 83 | `x` |  | — | — | R p.442 |
| 84 | `»` |  | — | — | R p.442 |
| 85 | `á` |  | — | — | R p.442 |
| 86 | `â` |  | — | — | R p.442 |
| 87 | `à` |  | — | — | R p.442 |
| 88 | `á` |  | — | — | R p.442 |
| 89 | `å` |  | — | — | R p.442 |
| 90 | `ä` |  | — | — | R p.442 |
| 91 | `ã` |  | — | — | R p.442 |
| 92 | `À` |  | — | — | R p.442 |
| 93 | `Á` |  | — | — | R p.442 |
| 94 | `Â` |  | — | — | R p.442 |
| 95 | `Ã` |  | — | — | R p.442 |
| 96 | `Ä` |  | — | — | R p.442 |
| 97 | `Å` |  | — | — | R p.442 |
| 98 | `Æ` |  | — | — | R p.442 |
| 99 | `Ç` |  | — | — | R p.442 |
| 100 | `È` |  | — | — | R p.442 |
| 101 | `È` |  | — | — | R p.442 |
| 102 | `]` |  | ] | ] | R p.442 |

### 13.12 Figured bass

| # | Text (W) | Music font | Windows shortcut | Mac shortcut | Ref |
|---|---|---|---|---|---|
| 1 | `§` |  | Control+7 (on keypad) | Command+7 (on keypad) | R p.442 |
| 2 | `#` |  | Control+8 (on keypad) | Command+8 (on keypad) | R p.442 |
| 3 | `!` |  | Control+9 (on keypad) | Command+9 (on keypad) | R p.442 |
| 4 | `?` |  | Control+Num* | Command+* (on keypad) | R p.442 |
| 5 | `%` |  | Control+Num- | Command+- (on keypad) | R p.442 |
| 6 | `2` |  | — | — | R p.442 |
| 7 | `a` |  | Shift+2 | Shift+2 | R p.442 |
| 8 | `i` |  | Alt+2 | Option+2 | R p.442 |
| 9 | `w` |  | W | W | R p.442 |
| 10 | `s` |  | S | S | R p.442 |
| 11 | `x` |  | X | X | R p.442 |
| 12 | `W` |  | Shift+W | Shift+W | R p.442 |
| 13 | `S` |  | Shift+S | Shift+S | R p.442 |
| 14 | `X` |  | Shift+X | Shift+X | R p.442 |
| 15 | `k` |  | Control+Alt+Shift+2 | Command+Option+Shift+2 | R p.442 |
| 16 | `©` |  | Control+2 | Command+2 | R p.442 |
| 17 | `3` |  | — | — | R p.442 |
| 18 | `p` |  | Shift+3 | Shift+3 | R p.442 |
| 19 | `q` |  | Alt+3 | Option+3 | R p.442 |
| 20 | `e` |  | E | E | R p.442 |
| 21 | `d` |  | D | D | R p.442 |
| 22 | `c` |  | C | C | R p.442 |
| 23 | `E` |  | Shift+E | Shift+E | R p.442 |
| 24 | `D` |  | Shift+D | Shift+D | R p.442 |
| 25 | `C` |  | Shift+C | Shift+C | R p.442 |
| 26 | `z` |  | Control+Alt+Shift+3 | Command+Option+Shift+3 | R p.442 |
| 27 | `4` |  | — | — | R p.442 |
| 28 | `A` |  | Shift+4 | Shift+4 | R p.442 |
| 29 | `I` |  | Alt+4 | Option+4 | R p.442 |
| 30 | `r` |  | R | R | R p.442 |
| 31 | `f` |  | F | F | R p.442 |
| 32 | `v` |  | V | V | R p.442 |
| 33 | `R` |  | Shift+R | Shift+R | R p.442 |
| 34 | `F` |  | Shift+F | Shift+F | R p.442 |
| 35 | `V` |  | Shift+V | Shift+V | R p.442 |
| 36 | `K` |  | Control+Alt+Shift+4 | Command+Option+Shift+4 | R p.442 |
| 37 | `Ä` |  | Control+4 | Command+4 | R p.442 |
| 38 | `5` |  | — | — | R p.442 |
| 39 | `P` |  | Shift+5 | Shift+5 | R p.442 |
| 40 | `Q` |  | Alt+5 | Option+5 | R p.442 |
| 41 | `t` |  | T | T | R p.442 |
| 42 | `g` |  | G | G | R p.442 |
| 43 | `b` |  | B | B | R p.442 |
| 44 | `T` |  | Shift+T | Shift+T | R p.442 |
| 45 | `G` |  | Shift+G | Shift+G | R p.442 |
| 46 | `B` |  | Shift+B | Shift+B | R p.442 |
| 47 | `Ë` |  | Control+5 | Command+5 | R p.442 |
| 48 | `Ï` |  | Control+Shift+5 | Command+Shift+5 | R p.442 |
| 49 | `Z` |  | Control+Alt+Shift+5 | Command+Option+Shift+5 | R p.442 |
| 50 | `ï` |  | Control+5 (on keypad) | Command+5 (on keypad) | R p.442 |
| 51 | `6` |  | — | — | R p.442 |
| 52 | `$` |  | Shift+6 | Shift+6 | R p.442 |
| 53 | `¨` |  | Alt+6 | Option+6 | R p.442 |
| 54 | `y` |  | Y | Y | R p.442 |
| 55 | `h` |  | H | H | R p.442 |
| 56 | `n` |  | N | N | R p.442 |
| 57 | `Y` |  | Shift+Y | Shift+Y | R p.442 |
| 58 | `H` |  | Shift+H | Shift+H | R p.442 |
| 59 | `N` |  | Shift+N | Shift+N | R p.442 |
| 60 | `´` |  | Control+6 | Command+6 | R p.442 |
| 61 | `,` |  | Control+Alt+Shift+6 | Command+Option+Shift+6 | R p.442 |
| 62 | `7` |  | — | — | R p.442 |
| 63 | `Â` |  | Shift+7 | Shift+7 | R p.442 |
| 64 | `;` |  | Alt+7 | Option+7 | R p.442 |
| 65 | `u` |  | U | U | R p.442 |
| 66 | `j` |  | J | J | R p.442 |
| 67 | `m` |  | M | M | R p.442 |
| 68 | `ä` |  | Control+7 | Command+7 | R p.442 |
| 69 | `<` |  | Control+Alt+Shift+7 | Command+Option+Shift+7 | R p.442 |
| 70 | `>` |  | Control+Shift+7 | Command+Shift+7 | R p.442 |
| 71 | `&` |  | — | — | R p.442 |
| 72 | `8` |  | — | — | R p.442 |
| 73 | `=` |  | Shift+8 | Shift+8 | R p.442 |
| 74 | `Ö` |  | Alt+8 | Option+8 | R p.442 |
| 75 | `9` |  | — | — | R p.442 |
| 76 | `À` |  | Shift+9 | Shift+9 | R p.442 |
| 77 | `{` |  | Alt+9 | Option+9 | R p.442 |
| 78 | `o` |  | O | O | R p.442 |
| 79 | `l` |  | L | L | R p.442 |
| 80 | `ë` |  | . | . | R p.442 |
| 81 | `O` |  | Shift+O | Shift+O | R p.442 |
| 82 | `L` |  | Shift+L | Shift+L | R p.442 |
| 83 | `:` |  | Shift+. | Shift+. | R p.442 |
| 84 | `}` |  | Control+Alt+Shift+9 | Command+Option+Shift+9 | R p.442 |
| 85 | `ö` |  | Control+9 | Command+9 | R p.442 |
| 86 | `Å` |  | Control+Num/ | Command+/ (on keypad) | R p.442 |
| 87 | `(` |  | Control+Shift+8 | Command+Shift+8 | R p.442 |
| 88 | `)` |  | Control+Shift+9 | Command+Shift+9 | R p.442 |
| 89 | `[` |  | — | — | R p.442 |
| 90 | `]` |  | — | — | R p.442 |
| 91 | `ü` |  | Control+Shift+Num- | Command+Shift+- | R p.442 |

### 13.13 Symbols

| # | Text (W) | Music font | Windows shortcut | Mac shortcut | Ref |
|---|---|---|---|---|---|
| 1 | `y` | yes | Control+1 (on keypad) | Command+1 (on keypad) | R p.442 |
| 2 | `x` | yes | Control+2 (on keypad) | Command+2 (on keypad) | R p.442 |
| 3 | `e` | yes | Control+3 (on keypad) | Command+3 (on keypad) | R p.442 |
| 4 | `q` | yes | Control+4 (on keypad) | Command+4 (on keypad) | R p.442 |
| 5 | `h` | yes | Control+5 (on keypad) | Command+5 (on keypad) | R p.442 |
| 6 | `w` | yes | Control+6 (on keypad) | Command+6 (on keypad) | R p.442 |
| 7 | `W` | yes | — | — | R p.442 |
| 8 | `V` | yes | — | — | R p.442 |
| 9 | `.` | yes | Control+Num. | Command+Option+. (on keypad) | R p.442 |
| 10 | `<` | yes | Control+[ | Command+[ | R p.442 |
| 11 | `>` | yes | Control+] | Command+] | R p.442 |
| 12 | `iq` | yes | — | — | R p.442 |
| 13 | `i` | yes | — | — | R p.442 |
| 14 | `j` | yes | — | — | R p.442 |
| 15 | `k` | yes | — | — | R p.442 |
| 16 | `K  ` | yes | Control+3 | Command+Option+3 (on keypad) | R p.442 |
| 17 | `§` | yes | Control+7 (on keypad) | Command+7 | R p.442 |
| 18 | `#` | yes | Control+8 (on keypad) | Command+8 | R p.442 |
| 19 | `b` | yes | Control+9 (on keypad) | Command+9 | R p.442 |
| 20 | `X` | yes | — | — | R p.442 |
| 21 | `º` | yes | — | — | R p.442 |
| 22 | `$` | yes | Control+Shift+4 | Command+Option+4 (on keypad) | R p.442 |
| 23 | `Ø` | yes | Control+O | Command+O | R p.442 |
| 24 | `f` | yes | Control+F | Command+F | R p.442 |
| 25 | `m` | yes | Control+M | Command+M | R p.442 |
| 26 | `p` | yes | Control+P | — | R p.442 |
| 27 | `r` | yes | Control+R | Command+R | R p.442 |
| 28 | `s` | yes | Control+S | Command+S | R p.442 |
| 29 | `z` | yes | Control+Shift+Z | Command+Shift+Z | R p.442 |
| 30 | `0` | yes | — | — | R p.442 |
| 31 | `1` | yes | — | — | R p.442 |
| 32 | `2` | yes | — | — | R p.442 |
| 33 | `3` | yes | — | — | R p.442 |
| 34 | `4` | yes | — | — | R p.442 |
| 35 | `5` | yes | — | — | R p.442 |
| 36 | `6` | yes | — | — | R p.442 |
| 37 | `7` | yes | — | — | R p.442 |
| 38 | `8` | yes | — | — | R p.442 |
| 39 | `9` | yes | — | — | R p.442 |
| 40 | `:` | yes | Control+Alt+; | Command+Option+; | R p.442 |
| 41 | `\|` | yes | Control+Shift+P | Command+Shift+P | R p.442 |
| 42 | `‘` |  | Alt+' | Option+' | R p.442 |
| 43 | `’` |  | Alt+Shift+' | Option+Shift+' | R p.442 |
| 44 | `“` |  | Alt+2 | Option+2 | R p.442 |
| 45 | `”` |  | Alt+Shift+2 | Option+Shift+2 | R p.442 |
| 46 | `à` |  | Control+Alt+Shift+A | — | R p.442 |
| 47 | `á` |  | Control+Shift+A | — | R p.442 |
| 48 | `ä` |  | — | — | R p.442 |
| 49 | `â` |  | — | — | R p.442 |
| 50 | `ç` |  | — | — | R p.442 |
| 51 | `è` |  | Control+Alt+Shift+E | — | R p.442 |
| 52 | `é` |  | Control+Shift+E | — | R p.442 |
| 53 | `ë` |  | — | — | R p.442 |
| 54 | `ê` |  | — | — | R p.442 |
| 55 | `ì` |  | — | — | R p.442 |
| 56 | `í` |  | Control+Shift+I | — | R p.442 |
| 57 | `ï` |  | — | — | R p.442 |
| 58 | `î` |  | — | — | R p.442 |
| 59 | `ò` |  | Control+Alt+Shift+O | — | R p.442 |
| 60 | `ó` |  | Control+Shift+O | — | R p.442 |
| 61 | `ö` |  | — | — | R p.442 |
| 62 | `ô` |  | — | — | R p.442 |
| 63 | `ù` |  | Control+Alt+Shift+U | — | R p.442 |
| 64 | `ú` |  | Control+Shift+U | — | R p.442 |
| 65 | `ü` |  | — | — | R p.442 |
| 66 | `û` |  | — | — | R p.442 |
| 67 | `À` |  | — | — | R p.442 |
| 68 | `Á` |  | — | — | R p.442 |
| 69 | `Ç` |  | — | — | R p.442 |
| 70 | `È` |  | — | — | R p.442 |
| 71 | `É` |  | — | — | R p.442 |
| 72 | `Ì` |  | — | — | R p.442 |
| 73 | `Í` |  | — | — | R p.442 |
| 74 | `Ò` |  | — | — | R p.442 |
| 75 | `Ó` |  | — | — | R p.442 |
| 76 | `Ù` |  | — | — | R p.442 |
| 77 | `Ú` |  | — | — | R p.442 |
| 78 | `Ü` |  | — | — | R p.442 |
| 79 | `Û` |  | — | — | R p.442 |
| 80 | `ß` |  | — | — | R p.442 |
| 81 | `©` |  | Control+Shift+C | Command+Shift+C | R p.442 |
| 82 | `_` | yes | Shift+- | Shift+- | R p.442 |
| 83 | `–` |  | — | — | R p.442 |
| 84 | `—` |  | — | — | R p.442 |

### 13.14 Accidentals

| # | Text (W) | Music font | Windows shortcut | Mac shortcut | Ref |
|---|---|---|---|---|---|
| 1 | `§` | yes | Control+7 (on keypad) | Command+7 (on keypad) | R p.442 |
| 2 | `#` | yes | Control+8 (on keypad) | Command+8 (on keypad) | R p.442 |
| 3 | `b` | yes | Control+9 (on keypad) | Command+9 (on keypad) | R p.442 |
| 4 | `X` | yes | — | — | R p.442 |
| 5 | `º` | yes | — | — | R p.442 |
| 6 | `à` |  | Control+Alt+Shift+A | — | R p.442 |
| 7 | `á` |  | Control+Shift+A | — | R p.442 |
| 8 | `ä` |  | — | — | R p.442 |
| 9 | `â` |  | — | — | R p.442 |
| 10 | `ç` |  | — | — | R p.442 |
| 11 | `è` |  | Control+Alt+Shift+E | — | R p.442 |
| 12 | `é` |  | Control+Shift+E | — | R p.442 |
| 13 | `ë` |  | — | — | R p.442 |
| 14 | `ê` |  | — | — | R p.442 |
| 15 | `ì` |  | — | — | R p.442 |
| 16 | `í` |  | — | — | R p.442 |
| 17 | `ï` |  | — | — | R p.442 |
| 18 | `î` |  | — | — | R p.442 |
| 19 | `ò` |  | Control+Alt+Shift+O | — | R p.442 |
| 20 | `ó` |  | Control+Shift+O | — | R p.442 |
| 21 | `ö` |  | — | — | R p.442 |
| 22 | `ô` |  | — | — | R p.442 |
| 23 | `ù` |  | Control+Alt+Shift+U | — | R p.442 |
| 24 | `ú` |  | Control+Shift+U | — | R p.442 |
| 25 | `ü` |  | — | — | R p.442 |
| 26 | `û` |  | — | — | R p.442 |
| 27 | `À` |  | — | — | R p.442 |
| 28 | `Á` |  | — | — | R p.442 |
| 29 | `Ç` |  | — | — | R p.442 |
| 30 | `È` |  | — | — | R p.442 |
| 31 | `É` |  | — | — | R p.442 |
| 32 | `Ì` |  | — | — | R p.442 |
| 33 | `Í` |  | — | — | R p.442 |
| 34 | `Ò` |  | — | — | R p.442 |
| 35 | `Ó` |  | — | — | R p.442 |
| 36 | `Ù` |  | — | — | R p.442 |
| 37 | `Ú` |  | — | — | R p.442 |
| 38 | `Ü` |  | — | — | R p.442 |
| 39 | `Û` |  | — | — | R p.442 |
| 40 | `ß` |  | — | — | R p.442 |
| 41 | `‘` |  | Alt+' | Option+] | R p.442 |
| 42 | `’` |  | Alt+Shift+' | Option+Shift+] | R p.442 |
| 43 | `“` |  | Alt+2 | Option+[ | R p.442 |
| 44 | `”` |  | Alt+Shift+2 | Option+Shift+[ | R p.442 |
| 45 | `–` |  | — | — | R p.442 |
| 46 | `—` |  | — | — | R p.442 |
| 47 | `©` |  | Control+Shift+C | Command+Shift+C | R p.442 |

### 13.15 Fingering

| # | Text (W) | Music font | Windows shortcut | Mac shortcut | Ref |
|---|---|---|---|---|---|
| 1 | `0` |  | — | — | R p.442 |
| 2 | `1` |  | — | — | R p.442 |
| 3 | `2` |  | — | — | R p.442 |
| 4 | `3` |  | — | — | R p.442 |
| 5 | `4` |  | — | — | R p.442 |
| 6 | `5` |  | — | — | R p.442 |
| 7 | `p` |  | — | — | R p.442 |
| 8 | `i` |  | — | — | R p.442 |
| 9 | `m` |  | — | — | R p.442 |
| 10 | `a` |  | — | — | R p.442 |
| 11 | `c` |  | — | — | R p.442 |
| 12 | `x` |  | — | — | R p.442 |
| 13 | `P` |  | — | — | R p.442 |
| 14 | `I` |  | — | — | R p.442 |
| 15 | `M` |  | — | — | R p.442 |
| 16 | `A` |  | — | — | R p.442 |
| 17 | `C` |  | — | — | R p.442 |
| 18 | `X` |  | — | — | R p.442 |
| 19 | `I` |  | — | — | R p.442 |
| 20 | `II` |  | — | — | R p.442 |
| 21 | `III` |  | — | — | R p.442 |
| 22 | `IV` |  | — | — | R p.442 |
| 23 | `V` |  | — | — | R p.442 |
| 24 | `VI` |  | — | — | R p.442 |
| 25 | `VII` |  | — | — | R p.442 |
| 26 | `VIII` |  | — | — | R p.442 |
| 27 | `IX` |  | — | — | R p.442 |
| 28 | `X` |  | — | — | R p.442 |
| 29 | `XI` |  | — | — | R p.442 |
| 30 | `XII` |  | — | — | R p.442 |
| 31 | `XIII` |  | — | — | R p.442 |
| 32 | `XIV` |  | — | — | R p.442 |
| 33 | `XV` |  | — | — | R p.442 |

### 13.16 Roman numerals

| # | Text (W) | Music font | Windows shortcut | Mac shortcut | Ref |
|---|---|---|---|---|---|
| 1 | `I` |  | — | — | R p.442 |
| 2 | `i` |  | — | — | R p.442 |
| 3 | `II` |  | — | — | R p.442 |
| 4 | `ii` |  | — | — | R p.442 |
| 5 | `ii°` |  | Control+2 | Command+2 | R p.442 |
| 6 | `III` |  | — | — | R p.442 |
| 7 | `iii` |  | — | — | R p.442 |
| 8 | `III=` |  | Control+Shift+3 | Command+Option+3 | R p.442 |
| 9 | `IV` |  | — | — | R p.442 |
| 10 | `iv` |  | — | — | R p.442 |
| 11 | `V` |  | — | — | R p.442 |
| 12 | `v` |  | — | — | R p.442 |
| 13 | `VI` |  | — | — | R p.442 |
| 14 | `vi` |  | — | — | R p.442 |
| 15 | `vi°` |  | Control+6 | Command+6 | R p.442 |
| 16 | `VII` |  | — | — | R p.442 |
| 17 | `vii` |  | — | — | R p.442 |
| 18 | `vii°` |  | Control+7 | Command+Option+7 | R p.442 |
| 19 | `6$` |  | — | — | R p.442 |
| 20 | `6£` |  | — | — | R p.442 |
| 21 | `6%` |  | — | — | R p.442 |
| 22 | `4£` |  | — | — | R p.442 |
| 23 | `4"` |  | — | — | R p.442 |
| 24 | `6£=` |  | — | — | R p.442 |
| 25 | `Iw` |  | Control+I | Command+I | R p.442 |
| 26 | `Gel` |  | Control+G | Command+G | R p.442 |
| 27 | `Fl` |  | Control+F | Command+F | R p.442 |
| 28 | `°` |  | Control+O | Command+O | R p.442 |
| 29 | `¯` |  | Control+Shift+O | Command+Shift+O | R p.442 |
| 30 | `-` |  | - | - | R p.442 |
| 31 | `=` |  | = | = | R p.442 |
| 32 | `_` |  | Shift+- | Shift+- | R p.442 |
| 33 | `+` |  | Shift+= | Shift+= | R p.442 |
| 34 | `½` |  | Control+7 | Command+7 | R p.442 |
| 35 | `z` |  | Control+Alt+Shift+7 | Command+Option+Shift+7 | R p.442 |
| 36 | `Z` |  | Control+Shift+7 | Command+Shift+7 | R p.442 |
| 37 | `¾` |  | Control+8 | Command+8 | R p.442 |
| 38 | `x` |  | Control+Alt+Shift+8 | Command+Option+Shift+8 | R p.442 |
| 39 | `X` |  | Control+Shift+8 | Command+Shift+8 | R p.442 |
| 40 | `¼` |  | Control+9 | Command+9 | R p.442 |
| 41 | `y` |  | Control+Alt+Shift+9 | Command+Option+Shift+9 | R p.442 |
| 42 | `Y` |  | Control+Shift+9 | Command+Shift+9 | R p.442 |
| 43 | `1` |  | 1 | 1 | R p.442 |
| 44 | `2` |  | 2 | 2 | R p.442 |
| 45 | `3` |  | 3 | 3 | R p.442 |
| 46 | `4` |  | 4 | 4 | R p.442 |
| 47 | `5` |  | 5 | 5 | R p.442 |
| 48 | `6` |  | 6 | 6 | R p.442 |
| 49 | `7` |  | 7 | 7 | R p.442 |
| 50 | `8` |  | 8 | 8 | R p.442 |
| 51 | `9` |  | 9 | 9 | R p.442 |
| 52 | `!` |  | Shift+1 | Shift+1 | R p.442 |
| 53 | `"` |  | Shift+2 | Shift+2 | R p.442 |
| 54 | `£` |  | Shift+3 | Shift+3 | R p.442 |
| 55 | `$` |  | Shift+4 | Shift+4 | R p.442 |
| 56 | `%` |  | Shift+5 | Shift+5 | R p.442 |
| 57 | `^` |  | Shift+6 | Shift+6 | R p.442 |
| 58 | `&` |  | Shift+7 | Shift+7 | R p.442 |
| 59 | `*` |  | Shift+8 | Shift+8 | R p.442 |
| 60 | `(` |  | Shift+9 | Shift+9 | R p.442 |
| 61 | `m` |  | M | M | R p.442 |
| 62 | `n` |  | N | N | R p.442 |
| 63 | `o` |  | O | O | R p.442 |
| 64 | `p` |  | P | P | R p.442 |
| 65 | `q` |  | Q | Q | R p.442 |
| 66 | `r` |  | R | R | R p.442 |
| 67 | `s` |  | S | S | R p.442 |
| 68 | `t` |  | T | T | R p.442 |
| 69 | `u` |  | U | U | R p.442 |
| 70 | `M` |  | Shift+M | Shift+M | R p.442 |
| 71 | `N` |  | Shift+N | Shift+N | R p.442 |
| 72 | `O` |  | Shift+O | Shift+O | R p.442 |
| 73 | `P` |  | Shift+P | Shift+P | R p.442 |
| 74 | `Q` |  | Shift+Q | Shift+Q | R p.442 |
| 75 | `R` |  | Shift+R | Shift+R | R p.442 |
| 76 | `S` |  | Shift+S | Shift+S | R p.442 |
| 77 | `T` |  | Shift+T | Shift+T | R p.442 |
| 78 | `U` |  | Shift+U | Shift+U | R p.442 |

### 13.17 Metric modulations

| # | Text (W) | Music font | Windows shortcut | Mac shortcut | Ref |
|---|---|---|---|---|---|
| 1 | `(` |  | — | — | R p.442 |
| 2 | `qaa z=[qp  ]e` |  | — | Command+Control+M | R p.442 |
| 3 | `qaa az=qa.aa i` |  | — | — | R p.442 |
| 4 | `qs i=[ep  ]x` |  | — | — | R p.442 |
| 5 | `qs i=qapa asq` |  | — | — | R p.442 |
| 6 | `q=e` |  | — | — | R p.442 |
| 7 | `q=q` |  | — | — | R p.442 |
| 8 | `e=q` |  | — | — | R p.442 |
| 9 | `e=e` |  | — | — | R p.442 |
| 10 | `q=h` |  | — | — | R p.442 |
| 11 | `h=q` |  | — | — | R p.442 |
| 12 | `q=q.` |  | — | — | R p.442 |
| 13 | `q.=q` |  | — | — | R p.442 |
| 14 | `)` |  | — | — | R p.442 |

### 13.18 Function symbols

| # | Text (W) | Music font | Windows shortcut | Mac shortcut | Ref |
|---|---|---|---|---|---|
| 1 | `{` |  | Shift+U | Shift+U | R p.442 |
| 2 | `[` |  | U | U | R p.442 |
| 3 | `d` |  | D | D | R p.442 |
| 4 | `D` |  | Shift+D | Shift+D | R p.442 |
| 5 | `/` |  | Alt+D | Option+D | R p.442 |
| 6 | `f` |  | Shift+F | Shift+F | R p.442 |
| 7 | `F` |  | Alt+F | F | R p.442 |
| 8 | `g` |  | G | G | R p.442 |
| 9 | `G` |  | Shift+G | Shift+G | R p.442 |
| 10 | `s` |  | S | S | R p.442 |
| 11 | `S` |  | Shift+S | Shift+S | R p.442 |
| 12 | `a` |  | A | A | R p.442 |
| 13 | `A` |  | Shift+A | Shift+A | R p.442 |
| 14 | `T` |  | Shift+T | Shift+T | R p.442 |
| 15 | `t` |  | T | T | R p.442 |
| 16 | `1` |  | 1 | 1 | R p.442 |
| 17 | `2` |  | 2 | 2 | R p.442 |
| 18 | `3` |  | 3 | 3 | R p.442 |
| 19 | `4` |  | 4 | 4 | R p.442 |
| 20 | `5` |  | 5 | 5 | R p.442 |
| 21 | `6` |  | 6 | 6 | R p.442 |
| 22 | `7` |  | 7 | 7 | R p.442 |
| 23 | `8` |  | 8 | 8 | R p.442 |
| 24 | `9` |  | 9 | 9 | R p.442 |
| 25 | `v` |  | V | V | R p.442 |
| 26 | `,` |  | , | , | R p.442 |
| 27 | `-` |  | — | - | R p.442 |
| 28 | `.` |  | . | . | R p.442 |
| 29 | `!` |  | Shift+1 | Shift+1 | R p.442 |
| 30 | `"` |  | Shift+2 | Shift+2 | R p.442 |
| 31 | `£` |  | Shift+3 | Shift+3 | R p.442 |
| 32 | `$` |  | Shift+4 | Shift+4 | R p.442 |
| 33 | `%` |  | Shift+5 | Shift+5 | R p.442 |
| 34 | `^` |  | Shift+6 | Shift+6 | R p.442 |
| 35 | `&` |  | Shift+7 | Shift+7 | R p.442 |
| 36 | `*` |  | Shift+8 | Shift+8 | R p.442 |
| 37 | `(` |  | Shift+9 | Shift+9 | R p.442 |
| 38 | `V` |  | Shift+V | Shift+V | R p.442 |
| 39 | `<` |  | Shift+, | Shift+, | R p.442 |
| 40 | `_` |  | Shift+- | Shift+- | R p.442 |
| 41 | `>` |  | Shift+/ | Shift+. | R p.442 |
| 42 | `À` |  | Alt+1 | Option+1 | R p.442 |
| 43 | `Á` |  | Alt+2 | Option+2 | R p.442 |
| 44 | `Â` |  | Alt+3 | Option+3 | R p.442 |
| 45 | `Ã` |  | Alt+4 | Option+4 | R p.442 |
| 46 | `Ä` |  | Alt+5 | Option+5 | R p.442 |
| 47 | `Å` |  | Alt+6 | Option+6 | R p.442 |
| 48 | `Æ` |  | Alt+7 | Option+7 | R p.442 |
| 49 | `Ç` |  | Alt+8 | Option+8 | R p.442 |
| 50 | `È` |  | Alt+9 | Option+9 | R p.442 |
| 51 | `Ê` |  | Alt+, | Option+, | R p.442 |
| 52 | `Ë` |  | Alt+- | Option+- | R p.442 |
| 53 | `Ì` |  | Alt+. | Option+. | R p.442 |
| 54 | `]` |  | I | I | R p.442 |
| 55 | `}` |  | Shift+I | Shift+I | R p.442 |

### 13.19 Musical structure

| # | Text (W) | Music font | Windows shortcut | Mac shortcut | Ref |
|---|---|---|---|---|---|
| 1 | `Intro` |  | — | — | R p.442 |
| 2 | `Verse` |  | — | — | R p.442 |
| 3 | `Head` |  | — | — | R p.442 |
| 4 | `Pre-Chorus` |  | — | — | R p.442 |
| 5 | `Chorus` |  | — | — | R p.442 |
| 6 | `Bridge` |  | — | — | R p.442 |
| 7 | `Outro` |  | — | — | R p.442 |
| 8 | `Interlude` |  | — | — | R p.442 |
| 9 | `Break` |  | — | — | R p.442 |
| 10 | `Refrain` |  | — | — | R p.442 |
| 11 | `Ad Lib` |  | — | — | R p.442 |
| 12 | `Vamp` |  | — | — | R p.442 |
| 13 | `Solo` |  | — | — | R p.442 |
| 14 | `Tag` |  | — | — | R p.442 |
| 15 | `Introduction` |  | — | — | R p.442 |
| 16 | `1st Subject` |  | — | — | R p.442 |
| 17 | `2nd Subject` |  | — | — | R p.442 |
| 18 | `3rd Subject` |  | — | — | R p.442 |
| 19 | `Main theme` |  | — | — | R p.442 |
| 20 | `Transition` |  | — | — | R p.442 |
| 21 | `Question` |  | — | — | R p.442 |
| 22 | `Answer` |  | — | — | R p.442 |
| 23 | `Tonal answer` |  | — | — | R p.442 |
| 24 | `Real answer` |  | — | — | R p.442 |
| 25 | `Counter-subject` |  | — | — | R p.442 |
| 26 | `False subject` |  | — | — | R p.442 |
| 27 | `Exposition` |  | — | — | R p.442 |
| 28 | `Re-exposition` |  | — | — | R p.442 |
| 29 | `Counter-exposition` |  | — | — | R p.442 |
| 30 | `Double exposition` |  | — | — | R p.442 |
| 31 | `Episode` |  | — | — | R p.442 |
| 32 | `Development` |  | — | — | R p.442 |
| 33 | `Developmental Episode` |  | — | — | R p.442 |
| 34 | `Recapitulation` |  | — | — | R p.442 |
| 35 | `Concluding Section` |  | — | — | R p.442 |
| 36 | `Theme` |  | — | — | R p.442 |
| 37 | `Variation` |  | — | — | R p.442 |
| 38 | `Ostinato` |  | — | — | R p.442 |
| 39 | `Cadenza` |  | — | — | R p.442 |
| 40 | `Trio` |  | — | — | R p.442 |

### 13.20 Wildcards

| # | Text (W) | Music font | Windows shortcut | Mac shortcut | Ref |
|---|---|---|---|---|---|
| 1 | `\$TITLE\` |  | — | — | R p.442 |
| 2 | `\$SUBTITLE\` |  | — | — | R p.442 |
| 3 | `\$COMPOSER\` |  | — | — | R p.442 |
| 4 | `\$ARRANGER\` |  | — | — | R p.442 |
| 5 | `\$ARTIST\` |  | — | — | R p.442 |
| 6 | `\$COPYRIGHT\` |  | — | — | R p.442 |
| 7 | `\$PARTNAME\` |  | — | — | R p.442 |
| 8 | `\$INSTRUMENTCHANGES\` |  | — | — | R p.442 |
| 9 | `\$HEADERPARTNAME\` |  | — | — | R p.442 |
| 10 | `\$HEADERINSTRUMENTCHANGES\` |  | — | — | R p.442 |
| 11 | `\$LYRICIST\` |  | — | — | R p.442 |
| 12 | `\$COPYIST\` |  | — | — | R p.442 |
| 13 | `\$PUBLISHER\` |  | — | — | R p.442 |
| 14 | `\$DEDICATION\` |  | — | — | R p.442 |
| 15 | `\$OPUSNUMBER\` |  | — | — | R p.442 |
| 16 | `\$COMPOSERDATES\` |  | — | — | R p.442 |
| 17 | `\$YEAROFCOMPOSITION\` |  | — | — | R p.442 |
| 18 | `\$MOREINFO\` |  | — | — | R p.442 |
| 19 | `\$DATESHORT\` |  | — | — | R p.442 |
| 20 | `\$DATELONG\` |  | — | — | R p.442 |
| 21 | `\$TIME\` |  | — | — | R p.442 |
| 22 | `\$USER\` |  | — | — | R p.442 |
| 23 | `\$FILEPATH\` |  | — | — | R p.442 |
| 24 | `\$FILENAME\` |  | — | — | R p.442 |
| 25 | `\$FILEDATE\` |  | — | — | R p.442 |
| 26 | `\$PAGENUM\` |  | — | — | R p.442 |
| 27 | `\$NUMPAGES\` |  | — | — | R p.442 |
| 28 | `\$CONCERTPITCH\` |  | — | — | R p.442 |

## 14. Playing techniques

Sibelius has no separate "playing technique" object: techniques are **Technique** text (Ctrl/Cmd+T, word menu *Technique words*) interpreted by the Playback Dictionary (staff text, Sound ID changes), plus technique symbols (Techniques, More techniques, percussion ...techniques symbol categories) and lines (guitar lines, pedal). Below: every Technique-words entry with the factory dictionary words it triggers (match by whole word / prefix, inferred).

| # | Technique word (W) | Music font | Win shortcut | Dictionary match(es) → effect (S) | Ref |
|---|---|---|---|---|---|
| 1 | `arco` |  | — | arco → -pizzicato | R p.442 |
| 2 | `con sord.` |  | — | con sord → +mute | R p.442 |
| 3 | `div.` |  | — | — | R p.442 |
| 4 | `divisi` |  | — | — | R p.442 |
| 5 | `l.v.` |  | — | L.V. → reset; LV → reset | R p.442 |
| 6 | `mute` |  | — | mute → +mute | R p.442 |
| 7 | `nat.` |  | — | nat. → [reset] | R p.442 |
| 8 | `open` |  | — | open → -mute | R p.442 |
| 9 | `pizz.` |  | — | pizz → +pizzicato | R p.442 |
| 10 | `senza sord.` |  | — | senza sord → -mute | R p.442 |
| 11 | `solo` |  | — | solo → staff filter (divisi/player) | R p.442 |
| 12 | `sul pont.` |  | — | sul pont → +sul ponticello | R p.442 |
| 13 | `sul tasto` |  | — | sul tasto → +sul tasto | R p.442 |
| 14 | `tre corde` |  | — | — | R p.442 |
| 15 | `tremolo` |  | — | trem → +tremolo.unmeasured | R p.442 |
| 16 | `tutti` |  | — | tutti → -solo +ensemble | R p.442 |
| 17 | `una corda` |  | — | — | R p.442 |
| 18 | `unis.` |  | — | — | R p.442 |
| 19 | `§` | yes | Control+7 (on keypad) | — | R p.442 |
| 20 | `#` | yes | Control+8 (on keypad) | — | R p.442 |
| 21 | `b` | yes | Control+9 (on keypad) | b → +bass | R p.442 |
| 22 | `X` | yes | — | — | R p.442 |
| 23 | `º` | yes | — | — | R p.442 |
| 24 | `y` | yes | Control+1 (on keypad) | — | R p.442 |
| 25 | `x` | yes | Control+2 (on keypad) | — | R p.442 |
| 26 | `e` | yes | Control+3 (on keypad) | — | R p.442 |
| 27 | `q` | yes | Control+4 (on keypad) | — | R p.442 |
| 28 | `h` | yes | Control+5 (on keypad) | — | R p.442 |
| 29 | `w` | yes | Control+6 (on keypad) | — | R p.442 |
| 30 | `W` | yes | — | — | R p.442 |
| 31 | `V` | yes | — | — | R p.442 |
| 32 | `.` | yes | Control+Num. | — | R p.442 |
| 33 | `<` | yes | Control+[ | — | R p.442 |
| 34 | `>` | yes | Control+] | — | R p.442 |
| 35 | `iq` | yes | — | — | R p.442 |
| 36 | `i` | yes | — | — | R p.442 |
| 37 | `j` | yes | — | — | R p.442 |
| 38 | `k` | yes | — | — | R p.442 |
| 39 | `K  ` | yes | Control+3 | — | R p.442 |
| 40 | `L` | yes | Control+Alt+9 (on keypad) | L → +left | R p.442 |
| 41 | `M` | yes | Control+Alt+7 (on keypad) | — | R p.442 |
| 42 | `N` | yes | Control+Alt+8 (on keypad) | — | R p.442 |
| 43 | `O` | yes | Control+Alt+Num+ | — | R p.442 |
| 44 | `à` |  | Control+Alt+Shift+A | — | R p.442 |
| 45 | `á` |  | Control+Shift+A | — | R p.442 |
| 46 | `ä` |  | — | — | R p.442 |
| 47 | `â` |  | — | — | R p.442 |
| 48 | `ç` |  | — | — | R p.442 |
| 49 | `è` |  | Control+Alt+Shift+E | — | R p.442 |
| 50 | `é` |  | Control+Shift+E | — | R p.442 |
| 51 | `ë` |  | — | — | R p.442 |
| 52 | `ê` |  | — | — | R p.442 |
| 53 | `ì` |  | — | — | R p.442 |
| 54 | `í` |  | — | — | R p.442 |
| 55 | `ï` |  | — | — | R p.442 |
| 56 | `î` |  | — | — | R p.442 |
| 57 | `ò` |  | Control+Alt+Shift+O | — | R p.442 |
| 58 | `ó` |  | Control+Shift+O | — | R p.442 |
| 59 | `ö` |  | — | — | R p.442 |
| 60 | `ô` |  | — | — | R p.442 |
| 61 | `ù` |  | Control+Alt+Shift+U | — | R p.442 |
| 62 | `ú` |  | Control+Shift+U | — | R p.442 |
| 63 | `ü` |  | — | — | R p.442 |
| 64 | `û` |  | — | — | R p.442 |
| 65 | `À` |  | — | — | R p.442 |
| 66 | `Á` |  | — | — | R p.442 |
| 67 | `Ç` |  | — | — | R p.442 |
| 68 | `È` |  | — | — | R p.442 |
| 69 | `É` |  | — | — | R p.442 |
| 70 | `Ì` |  | — | — | R p.442 |
| 71 | `Í` |  | — | — | R p.442 |
| 72 | `Ò` |  | — | — | R p.442 |
| 73 | `Ó` |  | — | — | R p.442 |
| 74 | `Ù` |  | — | — | R p.442 |
| 75 | `Ú` |  | — | — | R p.442 |
| 76 | `Ü` |  | — | — | R p.442 |
| 77 | `Û` |  | — | — | R p.442 |
| 78 | `ß` |  | — | — | R p.442 |
| 79 | `‘` |  | Alt+' | — | R p.442 |
| 80 | `’` |  | Alt+Shift+' | — | R p.442 |
| 81 | `“` |  | Alt+2 | — | R p.442 |
| 82 | `”` |  | Alt+Shift+2 | — | R p.442 |
| 83 | `–` |  | — | — | R p.442 |
| 84 | `—` |  | — | — | R p.442 |


## 15. Playback Dictionary (141 system-text + 256 staff-text words)

**Play > Interpretation > Dictionary** (R p.590-R p.604). Pages: Staff Text, System Text, Staff Lines, Articulations, Noteheads, Symbols. Word properties (Q): Words: · Whole word · Case sensitive · Regular expression · Effect: · Effect Values; staff text also Staff Filter Control (Text indicates Player on condensed staff; Top player only / Bottom player only / Reset (both players)).

| SIF category | Effect name in UI (Q) | System words | Staff words | Effect value controls (Q) |
|---|---|---|---|---|
| `TempoKeyword` | Tempo | 35 | 0 | Set tempo to: n quarters/min |
| `DeltaTempoKeyword` | Tempo Scale | 18 | 0 | Scale tempo to: n (% of current tempo) over n beats (quarters) |
| `ResetTempo` | Reset Tempo | 4 | 0 | Reset tempo to: |
| `SwingKeyword` | Rhythmic Feel | 37 | 40 | Swing (ticks), Shift all notes by, subdivisions, Dynamic emphasis (%), Smaller note values: |
| `MetronomeKeyword` | Metronome | 28 | 0 | n beats (quarters) |
| `RepeatBehaviourKeyword` | Repeat | 19 | 0 | Repeat type: |
| `SoundIDChangeKeyword` | Sound ID Change | 0 | 182 | Sound ID:; Until next sound ID change / Until end of next note / Until start of next note |
| `DeltaVolumeKeyword` | Dynamic Change | 0 | 8 | Dynamic: / Attack: (% of current); Change for: one note only / all subsequent notes; Sound ID: |
| `DynamicKeyword` | Dynamic | 0 | 20 | Dynamic: / Attack: (0-127); Sound ID: |
| `DynamicEnvelopeKeyword` | Dynamic Envelope | 0 | 5 | Initial dynamic: (0-127), Decay: (% of duration), End dynamic: |
| `ControlChangeKeyword` | Control Change | 0 | 1 | MIDI controller:, Controller value: |

Also offered (no factory entries): Program Change · Rit./Accel..

### 15.1 System text (S)

| # | Word | Effect | Whole | Regex | Case | Values |
|---|---|---|---|---|---|---|
| 1 | `Adagio` | TempoKeyword | y |  |  | quartersPerMinute=60 |
| 2 | `Allarg` | DeltaTempoKeyword |  |  |  | scaleTempoPct=80 |
| 3 | `Allegretto` | TempoKeyword | y |  |  | quartersPerMinute=100 |
| 4 | `Allegro` | TempoKeyword | y |  |  | quartersPerMinute=120 |
| 5 | `Andante` | TempoKeyword | y |  |  | quartersPerMinute=80 |
| 6 | `A tempo` | ResetTempo | y |  |  | resetTempoReferencePoint=0 |
| 7 | `Back-beat` | SwingKeyword | y |  |  | swing={"type":0,"legacyStyle":"swing.rock","offsetSrs":0,"subdivision":1,"ratios":[0.5,0.5,0.33],"emphasis":[1,1,1],"tripleTime":false,"shorterNotes":0} |
| 8 | `Backbeat` | SwingKeyword | y |  |  | swing={"type":0,"legacyStyle":"swing.rock","offsetSrs":0,"subdivision":1,"ratios":[0.5,0.5,0.33],"emphasis":[1,1,1],"tripleTime":false,"shorterNotes":0} |
| 9 | `Ballad Swing` | SwingKeyword | y |  |  | swing={"type":1,"legacyStyle":"swing.regular","offsetSrs":0,"subdivision":1,"ratios":[0.625,0.375,0.33],"emphasis":[1,1.04,1],"tripleTime":false,"shorterNotes":1} |
| 10 | `Bebop` | SwingKeyword | y |  |  | swing={"type":1,"legacyStyle":"swing.regular","offsetSrs":0,"subdivision":1,"ratios":[0.582,0.418,0.33],"emphasis":[1,1.03,1],"tripleTime":false,"shorterNotes":0} |
| 11 | `Come prima` | ResetTempo | y |  |  | resetTempoReferencePoint=1 |
| 12 | `Con brio` | TempoKeyword | y |  |  | quartersPerMinute=120 |
| 13 | `Con moto` | TempoKeyword | y |  |  | quartersPerMinute=120 |
| 14 | `Cool` | SwingKeyword | y |  |  | swing={"type":1,"legacyStyle":"swing.light","offsetSrs":0,"subdivision":1,"ratios":[0.625,0.375,0.33],"emphasis":[1,1.03,1],"tripleTime":false,"shorterNotes":1} |
| 15 | `Croches binaires` | SwingKeyword | y |  |  | swing={"type":1,"legacyStyle":"swing.none","offsetSrs":0,"subdivision":1,"ratios":[0.5,0.5,0.33],"emphasis":[1,1,1],"tripleTime":false,"shorterNotes":0} |
| 16 | `Croches égales` | SwingKeyword | y |  |  | swing={"type":1,"legacyStyle":"swing.none","offsetSrs":0,"subdivision":1,"ratios":[0.5,0.5,0.33],"emphasis":[1,1,1],"tripleTime":false,"shorterNotes":0} |
| 17 | `Croches ternaires` | SwingKeyword | y |  |  | swing={"type":1,"legacyStyle":"swing.regular","offsetSrs":0,"subdivision":1,"ratios":[0.6133,0.3867,0.33],"emphasis":[1,1.04,1],"tripleTime":false,"shorterNotes":0} |
| 18 | `Dotted eighths` | SwingKeyword | y |  |  | swing={"type":1,"legacyStyle":"swing.8ths.dotted","offsetSrs":0,"subdivision":1,"ratios":[0.75,0.25,0.33],"emphasis":[1,1,1],"tripleTime":false,"shorterNotes":0} |
| 19 | `Fast Bop` | SwingKeyword | y |  |  | swing={"type":1,"legacyStyle":"swing.regular","offsetSrs":0,"subdivision":1,"ratios":[0.5586,0.4414,0.33],"emphasis":[1,1.02,1],"tripleTime":false,"shorterNotes":0} |
| 20 | `Funk` | SwingKeyword | y |  |  | swing={"type":0,"legacyStyle":"swing.funk","offsetSrs":0,"subdivision":1,"ratios":[0.5,0.5,0.33],"emphasis":[1,1,1],"tripleTime":false,"shorterNotes":0} |
| 21 | `Fusion` | SwingKeyword | y |  |  | swing={"type":0,"legacyStyle":"swing.rock","offsetSrs":0,"subdivision":1,"ratios":[0.5,0.5,0.33],"emphasis":[1,1,1],"tripleTime":false,"shorterNotes":0} |
| 22 | `Grave` | TempoKeyword | y |  |  | quartersPerMinute=50 |
| 23 | `Hard Bop` | SwingKeyword | y |  |  | swing={"type":1,"legacyStyle":"swing.regular","offsetSrs":0,"subdivision":1,"ratios":[0.625,0.375,0.33],"emphasis":[1,1.05,1],"tripleTime":false,"shorterNotes":0} |
| 24 | `Heavy swing` | SwingKeyword | y |  |  | swing={"type":1,"legacyStyle":"swing.heavy","offsetSrs":0,"subdivision":1,"ratios":[0.6797,0.3203,0.33],"emphasis":[1,1.07,1],"tripleTime":false,"shorterNotes":0} |
| 25 | `Inégal` | SwingKeyword |  |  |  | swing={"type":1,"legacyStyle":"swing.notes.inegales","offsetSrs":0,"subdivision":1,"ratios":[0.6602,0.3398,0.33],"emphasis":[1,1.04,1],"tripleTime":false,"shorterNotes":0} |
| 26 | `Jazz waltz` | SwingKeyword | y |  |  | swing={"type":1,"legacyStyle":"swing.waltz.light","offsetSrs":0,"subdivision":1,"ratios":[0.6133,0.3867,0.33],"emphasis":[1,1.04,1],"tripleTime":false,"shorterNotes":0} |
| 27 | `Largo` | TempoKeyword | y |  |  | quartersPerMinute=50 |
| 28 | `Lento` | TempoKeyword | y |  |  | quartersPerMinute=60 |
| 29 | `Light waltz` | SwingKeyword | y |  |  | swing={"type":1,"legacyStyle":"swing.waltz.light","offsetSrs":0,"subdivision":1,"ratios":[0.2995,0.3698,0.3307],"emphasis":[1,1,1],"tripleTime":true,"shorterNotes":2} |
| 30 | `Light swing` | SwingKeyword | y |  |  | swing={"type":1,"legacyStyle":"swing.light","offsetSrs":0,"subdivision":1,"ratios":[0.5703,0.4297,0.33],"emphasis":[1,1.02,1],"tripleTime":false,"shorterNotes":0} |
| 31 | `Maestoso` | TempoKeyword | y |  |  | quartersPerMinute=70 |
| 32 | `Meno mosso` | DeltaTempoKeyword | y |  |  | scaleTempoPct=90 |
| 33 | `Minuet` | SwingKeyword |  |  |  | swing={"type":1,"legacyStyle":"swing.notes.inegales","offsetSrs":0,"subdivision":1,"ratios":[0.3411,0.3151,0.3438],"emphasis":[1,1.04,1],"tripleTime":true,"shorterNotes":2} |
| 34 | `Moderato` | TempoKeyword | y |  |  | quartersPerMinute=100 |
| 35 | `Molto allarg` | DeltaTempoKeyword |  |  |  | scaleTempoPct=70 |
| 36 | `Neo-bop` | SwingKeyword | y |  |  | swing={"type":1,"legacyStyle":"swing.regular","offsetSrs":0,"subdivision":1,"ratios":[0.625,0.375,0.33],"emphasis":[1,1.05,1],"tripleTime":false,"shorterNotes":0} |
| 37 | `Notes inégales` | SwingKeyword | y |  |  | swing={"type":1,"legacyStyle":"swing.notes.inegales","offsetSrs":0,"subdivision":1,"ratios":[0.5703,0.4297,0.33],"emphasis":[1,1.04,1],"tripleTime":false,"shorterNotes":0} |
| 38 | `Più allegro` | DeltaTempoKeyword | y |  |  | scaleTempoPct=110 |
| 39 | `Piu allegro` | DeltaTempoKeyword | y |  |  | scaleTempoPct=110 |
| 40 | `Più lento` | DeltaTempoKeyword | y |  |  | scaleTempoPct=90 |
| 41 | `Piu lento` | DeltaTempoKeyword | y |  |  | scaleTempoPct=90 |
| 42 | `Più mosso` | DeltaTempoKeyword | y |  |  | scaleTempoPct=110 |
| 43 | `Piu mosso` | DeltaTempoKeyword | y |  |  | scaleTempoPct=110 |
| 44 | `Poco allarg` | DeltaTempoKeyword |  |  |  | scaleTempoPct=90 |
| 45 | `Pop` | SwingKeyword | y |  |  | swing={"type":0,"legacyStyle":"swing.pop","offsetSrs":0,"subdivision":1,"ratios":[0.5,0.5,0.33],"emphasis":[1,1,1],"tripleTime":false,"shorterNotes":0} |
| 46 | `Prestissimo` | TempoKeyword | y |  |  | quartersPerMinute=180 |
| 47 | `Presto` | TempoKeyword | y |  |  | quartersPerMinute=160 |
| 48 | `Reggae` | SwingKeyword | y |  |  | swing={"type":0,"legacyStyle":"swing.reggae","offsetSrs":0,"subdivision":1,"ratios":[0.5,0.5,0.33],"emphasis":[1,1,1],"tripleTime":false,"shorterNotes":0} |
| 49 | `Rock` | SwingKeyword | y |  |  | swing={"type":0,"legacyStyle":"swing.rock","offsetSrs":0,"subdivision":1,"ratios":[0.5,0.5,0.33],"emphasis":[1,1,1],"tripleTime":false,"shorterNotes":0} |
| 50 | `Samba` | SwingKeyword | y |  |  | swing={"type":0,"legacyStyle":"swing.samba","offsetSrs":0,"subdivision":1,"ratios":[0.5,0.5,0.33],"emphasis":[1,1,1],"tripleTime":false,"shorterNotes":0} |
| 51 | `Shuffle` | SwingKeyword | y |  |  | swing={"type":0,"legacyStyle":"swing.shuffle","offsetSrs":0,"subdivision":1,"ratios":[0.5,0.5,0.33],"emphasis":[1,1,1],"tripleTime":false,"shorterNotes":0} |
| 52 | `Straight` | SwingKeyword | y |  |  | swing={"type":1,"legacyStyle":"swing.none","offsetSrs":0,"subdivision":1,"ratios":[0.5,0.5,0.33],"emphasis":[1,1,1],"tripleTime":false,"shorterNotes":0} |
| 53 | `Stringendo` | DeltaTempoKeyword | y |  |  | scaleTempoPct=110 |
| 54 | `Stretto` | DeltaTempoKeyword | y |  |  | scaleTempoPct=120 |
| 55 | `Swing` | SwingKeyword | y |  |  | swing={"type":1,"legacyStyle":"swing.regular","offsetSrs":0,"subdivision":1,"ratios":[0.6133,0.3867,0.33],"emphasis":[1,1.04,1],"tripleTime":false,"shorterNotes":0} |
| 56 | `Swing 16` | SwingKeyword |  |  |  | swing={"type":1,"legacyStyle":"swing.16ths.swung","offsetSrs":0,"subdivision":2,"ratios":[0.6172,0.3828,0.33],"emphasis":[1,1.04,1],"tripleTime":false,"shorterNotes":0} |
| 57 | `Swung` | SwingKeyword | y |  |  | swing={"type":1,"legacyStyle":"swing.regular","offsetSrs":0,"subdivision":1,"ratios":[0.6133,0.3867,0.33],"emphasis":[1,1.04,1],"tripleTime":false,"shorterNotes":0} |
| 58 | `Tempo primo` | ResetTempo | y |  |  | resetTempoReferencePoint=1 |
| 59 | `Tempo Ib` | ResetTempo | y | y |  | resetTempoReferencePoint=1 |
| 60 | `Triplet swing` | SwingKeyword | y |  |  | swing={"type":1,"legacyStyle":"swing.triplet","offsetSrs":0,"subdivision":1,"ratios":[0.6602,0.3398,0.33],"emphasis":[1,1.04,1],"tripleTime":false,"shorterNotes":0} |
| 61 | `Valse` | SwingKeyword | y |  |  | swing={"type":0,"legacyStyle":"swing.waltz.light","offsetSrs":0,"subdivision":1,"ratios":[0.5,0.5,0.33],"emphasis":[1,1,1],"tripleTime":false,"shorterNotes":0} |
| 62 | `Viennese waltz` | SwingKeyword | y |  |  | swing={"type":1,"legacyStyle":"swing.waltz.viennese","offsetSrs":0,"subdivision":1,"ratios":[0.2604,0.4115,0.3281],"emphasis":[1,1,1],"tripleTime":true,"shorterNotes":2} |
| 63 | `Vivace` | TempoKeyword | y |  |  | quartersPerMinute=120 |
| 64 | `Vivo` | TempoKeyword | y |  |  | quartersPerMinute=120 |
| 65 | `Ballad` | TempoKeyword | y |  |  | quartersPerMinute=60 |
| 66 | `Fast` | TempoKeyword | y |  |  | quartersPerMinute=120 |
| 67 | `Faster` | DeltaTempoKeyword | y |  |  | scaleTempoPct=110 |
| 68 | `Lively` | TempoKeyword | y |  |  | quartersPerMinute=120 |
| 69 | `Moderate` | TempoKeyword |  |  |  | quartersPerMinute=100 |
| 70 | `Slow` | TempoKeyword | y |  |  | quartersPerMinute=60 |
| 71 | `Slower` | DeltaTempoKeyword | y |  |  | scaleTempoPct=90 |
| 72 | `Very fast` | TempoKeyword | y |  |  | quartersPerMinute=160 |
| 73 | `Very slow` | TempoKeyword | y |  |  | quartersPerMinute=40 |
| 74 | `With movement` | TempoKeyword | y |  |  | quartersPerMinute=120 |
| 75 | `En pressant` | DeltaTempoKeyword | y |  |  | scaleTempoPct=110 |
| 76 | `En retenant` | DeltaTempoKeyword | y |  |  | scaleTempoPct=90 |
| 77 | `Entraînant` | TempoKeyword |  |  |  | quartersPerMinute=120 |
| 78 | `Lent` | TempoKeyword |  |  |  | quartersPerMinute=60 |
| 79 | `Rapide` | TempoKeyword |  |  |  | quartersPerMinute=120 |
| 80 | `Régulier` | TempoKeyword |  |  |  | quartersPerMinute=80 |
| 81 | `Vif` | TempoKeyword | y |  |  | quartersPerMinute=120 |
| 82 | `Vite` | TempoKeyword | y |  |  | quartersPerMinute=120 |
| 83 | `Vivement` | TempoKeyword | y |  |  | quartersPerMinute=160 |
| 84 | `Bewegt` | TempoKeyword | y |  |  | quartersPerMinute=100 |
| 85 | `Langsam` | TempoKeyword | y |  |  | quartersPerMinute=60 |
| 86 | `Langsamer` | DeltaTempoKeyword | y |  |  | scaleTempoPct=90 |
| 87 | `Lebhaft` | TempoKeyword | y |  |  | quartersPerMinute=120 |
| 88 | `Mässig` | TempoKeyword | y |  |  | quartersPerMinute=100 |
| 89 | `Schnell` | TempoKeyword | y |  |  | quartersPerMinute=120 |
| 90 | `Schneller` | DeltaTempoKeyword | y |  |  | scaleTempoPct=110 |
| 91 | `y=` | MetronomeKeyword |  |  | y | beatLengthQuarters=0.125, beatLengthRaw=32 |
| 92 | `y =` | MetronomeKeyword |  |  | y | beatLengthQuarters=0.125, beatLengthRaw=32 |
| 93 | `y.=` | MetronomeKeyword |  |  | y | beatLengthQuarters=0.1875, beatLengthRaw=48 |
| 94 | `y. =` | MetronomeKeyword |  |  | y | beatLengthQuarters=0.1875, beatLengthRaw=48 |
| 95 | `x=` | MetronomeKeyword |  |  | y | beatLengthQuarters=0.25, beatLengthRaw=64 |
| 96 | `x =` | MetronomeKeyword |  |  | y | beatLengthQuarters=0.25, beatLengthRaw=64 |
| 97 | `x.=` | MetronomeKeyword |  |  | y | beatLengthQuarters=0.375, beatLengthRaw=96 |
| 98 | `x. =` | MetronomeKeyword |  |  | y | beatLengthQuarters=0.375, beatLengthRaw=96 |
| 99 | `e=` | MetronomeKeyword |  |  | y | beatLengthQuarters=0.5, beatLengthRaw=128 |
| 100 | `e =` | MetronomeKeyword |  |  | y | beatLengthQuarters=0.5, beatLengthRaw=128 |
| 101 | `e.=` | MetronomeKeyword |  |  | y | beatLengthQuarters=0.75, beatLengthRaw=192 |
| 102 | `e. =` | MetronomeKeyword |  |  | y | beatLengthQuarters=0.75, beatLengthRaw=192 |
| 103 | `q=` | MetronomeKeyword |  |  | y | beatLengthQuarters=1, beatLengthRaw=256 |
| 104 | `q =` | MetronomeKeyword |  |  | y | beatLengthQuarters=1, beatLengthRaw=256 |
| 105 | `q.=` | MetronomeKeyword |  |  | y | beatLengthQuarters=1.5, beatLengthRaw=384 |
| 106 | `q. =` | MetronomeKeyword |  |  | y | beatLengthQuarters=1.5, beatLengthRaw=384 |
| 107 | `h=` | MetronomeKeyword |  |  | y | beatLengthQuarters=2, beatLengthRaw=512 |
| 108 | `h =` | MetronomeKeyword |  |  | y | beatLengthQuarters=2, beatLengthRaw=512 |
| 109 | `h.=` | MetronomeKeyword |  |  | y | beatLengthQuarters=3, beatLengthRaw=768 |
| 110 | `h. =` | MetronomeKeyword |  |  | y | beatLengthQuarters=3, beatLengthRaw=768 |
| 111 | `w=` | MetronomeKeyword |  |  | y | beatLengthQuarters=4, beatLengthRaw=1024 |
| 112 | `w =` | MetronomeKeyword |  |  | y | beatLengthQuarters=4, beatLengthRaw=1024 |
| 113 | `w.=` | MetronomeKeyword |  |  | y | beatLengthQuarters=6, beatLengthRaw=1536 |
| 114 | `w. =` | MetronomeKeyword |  |  | y | beatLengthQuarters=6, beatLengthRaw=1536 |
| 115 | `W=` | MetronomeKeyword |  |  | y | beatLengthQuarters=8, beatLengthRaw=2048 |
| 116 | `W =` | MetronomeKeyword |  |  | y | beatLengthQuarters=8, beatLengthRaw=2048 |
| 117 | `W.=` | MetronomeKeyword |  |  | y | beatLengthQuarters=12, beatLengthRaw=3072 |
| 118 | `W. =` | MetronomeKeyword |  |  | y | beatLengthQuarters=12, beatLengthRaw=3072 |
| 119 | `qs i=qapa asq` | SwingKeyword |  |  | y | swing={"type":1,"legacyStyle":"swing.regular","offsetSrs":0,"subdivision":2,"ratios":[0.6133,0.3867,0.33],"emphasis":[1,1.04,1],"tripleTime":false,"shorterNotes":0} |
| 120 | `qs i=[ep  ]x` | SwingKeyword |  |  | y | swing={"type":1,"legacyStyle":"swing.regular","offsetSrs":0,"subdivision":2,"ratios":[0.6172,0.3828,0.33],"emphasis":[1,1.04,1],"tripleTime":false,"shorterNotes":0} |
| 121 | `qaa az=qa.aa i` | SwingKeyword |  |  | y | swing={"type":1,"legacyStyle":"swing.regular","offsetSrs":0,"subdivision":1,"ratios":[0.6133,0.3867,0.33],"emphasis":[1,1.04,1],"tripleTime":false,"shorterNotes":0} |
| 122 | `qaa z=[qp  ]e` | SwingKeyword |  |  | y | swing={"type":1,"legacyStyle":"swing.regular","offsetSrs":0,"subdivision":1,"ratios":[0.6133,0.3867,0.33],"emphasis":[1,1.04,1],"tripleTime":false,"shorterNotes":0} |
| 123 | `^D[. ]*C+[. ]*$` | RepeatBehaviourKeyword |  | y | y | repeatBehaviourIndex=1 |
| 124 | `D[C. ]*al [Cc]oda` | RepeatBehaviourKeyword |  | y | y | repeatBehaviourIndex=0 |
| 125 | `D[C. ]*al [Ff]ine` | RepeatBehaviourKeyword |  | y | y | repeatBehaviourIndex=1 |
| 126 | `^D[. ]*[$S@]+[. ]*$` | RepeatBehaviourKeyword |  | y | y | repeatBehaviourIndex=3 |
| 127 | `D[$@S. ]*al [Cc]oda` | RepeatBehaviourKeyword |  | y | y | repeatBehaviourIndex=2 |
| 128 | `D[$@S. ]*al [Ff]ine` | RepeatBehaviourKeyword |  | y | y | repeatBehaviourIndex=3 |
| 129 | `[Ff]ine` | RepeatBehaviourKeyword |  | y | y | repeatBehaviourIndex=4 |
| 130 | `To *[Cc]oda` | RepeatBehaviourKeyword |  | y | y | repeatBehaviourIndex=5 |
| 131 | `^[$@]` | RepeatBehaviourKeyword |  | y | y | repeatBehaviourIndex=7 |
| 132 | `^[Øø ]` | RepeatBehaviourKeyword |  | y | y | repeatBehaviourIndex=6 |
| 133 | `^[Øø ]*(CODA)\|(coda)\|(Coda)` | RepeatBehaviourKeyword |  | y | y | repeatBehaviourIndex=6 |
| 134 | `jump to` | RepeatBehaviourKeyword |  | y | y | repeatBehaviourIndex=8 |
| 135 | `marker` | RepeatBehaviourKeyword |  | y | y | repeatBehaviourIndex=9 |
| 136 | `Da Capo` | RepeatBehaviourKeyword | y |  |  | repeatBehaviourIndex=1 |
| 137 | `Da Capo al Coda` | RepeatBehaviourKeyword | y |  |  | repeatBehaviourIndex=0 |
| 138 | `Da Capo al Fine` | RepeatBehaviourKeyword | y |  |  | repeatBehaviourIndex=1 |
| 139 | `Dal Segno` | RepeatBehaviourKeyword | y |  |  | repeatBehaviourIndex=3 |
| 140 | `Dal Segno al Coda` | RepeatBehaviourKeyword | y |  |  | repeatBehaviourIndex=2 |
| 141 | `Dal Segno al Fine` | RepeatBehaviourKeyword | y |  |  | repeatBehaviourIndex=3 |

### 15.2 Staff text (S)

| # | Word | Effect | Whole | Regex | Case | Values |
|---|---|---|---|---|---|---|
| 1 | `à deux` | SoundIDChangeKeyword |  |  |  | soundIdChange=null, soundIdChangeDuration=0, staffFilter=true, staffFilterChange=0 |
| 2 | `a due` | SoundIDChangeKeyword |  |  |  | soundIdChange=null, soundIdChangeDuration=0, staffFilter=true, staffFilterChange=0 |
| 3 | `ah` | SoundIDChangeKeyword | y |  | y | soundIdChange=+ah, soundIdChangeDuration=0 |
| 4 | `ahead` | SwingKeyword |  |  |  | swing={"type":1,"legacyStyle":"swing.none","offsetSrs":-12,"subdivision":1,"ratios":[0.5,0.5,0.33],"emphasis":[1,1,1],"tripleTime":false,"shorterNotes":0} |
| 5 | `arco` | SoundIDChangeKeyword |  |  |  | soundIdChange=-pizzicato, soundIdChangeDuration=0 |
| 6 | `avec sourd` | SoundIDChangeKeyword |  |  |  | soundIdChange=+mute, soundIdChangeDuration=0 |
| 7 | `auto-wah` | SoundIDChangeKeyword |  |  |  | soundIdChange=+wah-wah, soundIdChangeDuration=0 |
| 8 | `b` | SoundIDChangeKeyword | y |  |  | soundIdChange=+bass, soundIdChangeDuration=1 |
| 9 | `Back-beat` | SwingKeyword | y |  |  | swing={"type":0,"legacyStyle":"swing.rock","offsetSrs":0,"subdivision":1,"ratios":[0.5,0.5,0.33],"emphasis":[1,1,1],"tripleTime":false,"shorterNotes":0} |
| 10 | `Backbeat` | SwingKeyword | y |  |  | swing={"type":0,"legacyStyle":"swing.rock","offsetSrs":0,"subdivision":1,"ratios":[0.5,0.5,0.33],"emphasis":[1,1,1],"tripleTime":false,"shorterNotes":0} |
| 11 | `Ballad Swing` | SwingKeyword | y |  |  | swing={"type":1,"legacyStyle":"swing.regular","offsetSrs":0,"subdivision":1,"ratios":[0.625,0.375,0.33],"emphasis":[1,1.04,1],"tripleTime":false,"shorterNotes":1} |
| 12 | `Baroque Plenum Full` | SoundIDChangeKeyword | y |  | y | soundIdChange=+8'.full.baroque, soundIdChangeDuration=0 |
| 13 | `Bebop` | SwingKeyword | y |  |  | swing={"type":1,"legacyStyle":"swing.regular","offsetSrs":0,"subdivision":1,"ratios":[0.582,0.418,0.33],"emphasis":[1,1.03,1],"tripleTime":false,"shorterNotes":0} |
| 14 | `behind` | SwingKeyword |  |  |  | swing={"type":1,"legacyStyle":"swing.none","offsetSrs":12,"subdivision":1,"ratios":[0.5,0.5,0.33],"emphasis":[1,1,1],"tripleTime":false,"shorterNotes":0} |
| 15 | `Bourdon 16'` | SoundIDChangeKeyword | y |  | y | soundIdChange=+bourdon, soundIdChangeDuration=0 |
| 16 | `Bourdon Gedeckt 8'` | SoundIDChangeKeyword | y |  | y | soundIdChange=+8'.bourdon.gedeckt, soundIdChangeDuration=0 |
| 17 | `bisb` | SoundIDChangeKeyword |  |  |  | soundIdChange=+bisbigliando, soundIdChangeDuration=0 |
| 18 | `brushes` | SoundIDChangeKeyword | y |  |  | soundIdChange=+brush, soundIdChangeDuration=0 |
| 19 | `Brustwerk Full` | SoundIDChangeKeyword | y |  | y | soundIdChange=+8'.full.brustwerk, soundIdChangeDuration=0 |
| 20 | `bucket mute` | SoundIDChangeKeyword | y |  |  | soundIdChange=+mute.bucket, soundIdChangeDuration=0 |
| 21 | `buzztongu` | SoundIDChangeKeyword |  |  |  | soundIdChange=+flutter-tongue, soundIdChangeDuration=0 |
| 22 | `buzz-tongu` | SoundIDChangeKeyword |  |  |  | soundIdChange=+flutter-tongue, soundIdChangeDuration=0 |
| 23 | `Can` | DeltaVolumeKeyword |  |  |  | dynamicPct=85, attackPct=85, oneNoteOnly=false |
| 24 | `chorus` | SoundIDChangeKeyword |  |  |  | soundIdChange=+chorus, soundIdChangeDuration=0 |
| 25 | `clean` | SoundIDChangeKeyword |  |  |  | soundIdChange=[reset], soundIdChangeDuration=0 |
| 26 | `closed` | SoundIDChangeKeyword | y |  |  | soundIdChange=+closed, soundIdChangeDuration=0 |
| 27 | `col leg` | SoundIDChangeKeyword |  |  |  | soundIdChange=+col legno, soundIdChangeDuration=0 |
| 28 | `compress` | SoundIDChangeKeyword |  |  |  | soundIdChange=+compress, soundIdChangeDuration=0 |
| 29 | `con sord` | SoundIDChangeKeyword |  |  |  | soundIdChange=+mute, soundIdChangeDuration=0 |
| 30 | `Clarion 4'` | SoundIDChangeKeyword | y |  | y | soundIdChange=+4'.clarion, soundIdChangeDuration=0 |
| 31 | `Cool` | SwingKeyword | y |  |  | swing={"type":1,"legacyStyle":"swing.light","offsetSrs":0,"subdivision":1,"ratios":[0.625,0.375,0.33],"emphasis":[1,1.03,1],"tripleTime":false,"shorterNotes":1} |
| 32 | `Cornet 8'` | SoundIDChangeKeyword | y |  | y | soundIdChange=+8'.cornets, soundIdChangeDuration=0 |
| 33 | `Croches binaires` | SwingKeyword | y |  |  | swing={"type":1,"legacyStyle":"swing.none","offsetSrs":0,"subdivision":1,"ratios":[0.5,0.5,0.33],"emphasis":[1,1,1],"tripleTime":false,"shorterNotes":0} |
| 34 | `Croches égales` | SwingKeyword | y |  |  | swing={"type":1,"legacyStyle":"swing.none","offsetSrs":0,"subdivision":1,"ratios":[0.5,0.5,0.33],"emphasis":[1,1,1],"tripleTime":false,"shorterNotes":0} |
| 35 | `Croches ternaires` | SwingKeyword | y |  |  | swing={"type":1,"legacyStyle":"swing.regular","offsetSrs":0,"subdivision":1,"ratios":[0.6133,0.3867,0.33],"emphasis":[1,1.04,1],"tripleTime":false,"shorterNotes":0} |
| 36 | `cup mute` | SoundIDChangeKeyword | y |  |  | soundIdChange=+mute.cup, soundIdChangeDuration=0 |
| 37 | `d` | SoundIDChangeKeyword | y |  |  | soundIdChange=+downswing, soundIdChangeDuration=1 |
| 38 | `damp` | SoundIDChangeKeyword | y |  |  | soundIdChange=+damp, soundIdChangeDuration=0 |
| 39 | `Dec` | DeltaVolumeKeyword |  |  |  | dynamicPct=85, attackPct=85, oneNoteOnly=false |
| 40 | `dehors` | DynamicKeyword |  |  |  | dynamic=77, attack=63 |
| 41 | `delay` | SoundIDChangeKeyword | y |  |  | soundIdChange=+delay, soundIdChangeDuration=0 |
| 42 | `detache` | SoundIDChangeKeyword |  |  |  | soundIdChange=+detache, soundIdChangeDuration=0 |
| 43 | `détaché` | SoundIDChangeKeyword |  |  |  | soundIdChange=+detache, soundIdChangeDuration=0 |
| 44 | `Diapason 8'` | SoundIDChangeKeyword | y |  |  | soundIdChange=+8'.diapason, soundIdChangeDuration=0 |
| 45 | `Diapason 16'` | SoundIDChangeKeyword | y |  |  | soundIdChange=+16'.diapason, soundIdChangeDuration=0 |
| 46 | `First Diapason 8'` | SoundIDChangeKeyword | y |  |  | soundIdChange=+8'.diapason.first, soundIdChangeDuration=0 |
| 47 | `Second Diapason 8'` | SoundIDChangeKeyword | y |  |  | soundIdChange=+8'.diapason.second, soundIdChangeDuration=0 |
| 48 | `dist` | SoundIDChangeKeyword |  |  |  | soundIdChange=+distortion, soundIdChangeDuration=0 |
| 49 | `doo` | SoundIDChangeKeyword | y |  |  | soundIdChange=+doo, soundIdChangeDuration=0 |
| 50 | `Dotted eighths` | SwingKeyword | y |  |  | swing={"type":1,"legacyStyle":"swing.8ths.dotted","offsetSrs":0,"subdivision":1,"ratios":[0.75,0.25,0.33],"emphasis":[1,1,1],"tripleTime":false,"shorterNotes":0} |
| 51 | `ee` | SoundIDChangeKeyword | y |  | y | soundIdChange=+ee, soundIdChangeDuration=0 |
| 52 | `edge` | SoundIDChangeKeyword | y |  |  | soundIdChange=+edge, soundIdChangeDuration=1 |
| 53 | `envelope filter` | SoundIDChangeKeyword | y |  |  | soundIdChange=+envelope filter, soundIdChangeDuration=0 |
| 54 | `étouf` | SoundIDChangeKeyword |  |  |  | soundIdChange=+damp, soundIdChangeDuration=0 |
| 55 | `etouf` | SoundIDChangeKeyword |  |  |  | soundIdChange=+damp, soundIdChangeDuration=0 |
| 56 | `f` | DynamicKeyword | y |  | y | dynamic=77, attack=71, soundIdChange=+f |
| 57 | `ff` | DynamicKeyword | y |  | y | dynamic=89, attack=83, soundIdChange=+ff |
| 58 | `fff` | DynamicKeyword |  |  | y | dynamic=100, attack=94, soundIdChange=+fff |
| 59 | `Fast Bop` | SwingKeyword | y |  |  | swing={"type":1,"legacyStyle":"swing.regular","offsetSrs":0,"subdivision":1,"ratios":[0.5586,0.4414,0.33],"emphasis":[1,1.02,1],"tripleTime":false,"shorterNotes":0} |
| 60 | `Flautino 2'` | SoundIDChangeKeyword | y |  |  | soundIdChange=+2'.flautino, soundIdChangeDuration=0 |
| 61 | `Fifteenth 2'` | SoundIDChangeKeyword | y |  |  | soundIdChange=+2'.fifteenth, soundIdChangeDuration=0 |
| 62 | `fingernail` | SoundIDChangeKeyword | y |  |  | soundIdChange=+nail, soundIdChangeDuration=0 |
| 63 | `finger` | SoundIDChangeKeyword | y |  |  | soundIdChange=[reset], soundIdChangeDuration=0 |
| 64 | `Flute 4'` | SoundIDChangeKeyword | y |  | y | soundIdChange=+4'.organ flute, soundIdChangeDuration=0 |
| 65 | `Flute 8'` | SoundIDChangeKeyword | y |  | y | soundIdChange=+8'.organ flute, soundIdChangeDuration=0 |
| 66 | `fp` | DynamicEnvelopeKeyword | y |  | y | initialDynamic=71, decayPct=20, useEndDynamic=true, endDynamic=48 |
| 67 | `flange` | SoundIDChangeKeyword |  |  |  | soundIdChange=+flange, soundIdChangeDuration=0 |
| 68 | `flatterzunge` | SoundIDChangeKeyword |  |  |  | soundIdChange=+flutter-tongue, soundIdChangeDuration=0 |
| 69 | `fluttertongu` | SoundIDChangeKeyword |  |  |  | soundIdChange=+flutter-tongue, soundIdChangeDuration=0 |
| 70 | `flutter-tongu` | SoundIDChangeKeyword |  |  |  | soundIdChange=+flutter-tongue, soundIdChangeDuration=0 |
| 71 | `fltg` | SoundIDChangeKeyword |  |  |  | soundIdChange=+flutter-tongue, soundIdChangeDuration=0 |
| 72 | `fl-tng` | SoundIDChangeKeyword |  |  |  | soundIdChange=+flutter-tongue, soundIdChangeDuration=0 |
| 73 | `flttzg` | SoundIDChangeKeyword |  |  |  | soundIdChange=+flutter-tongue, soundIdChangeDuration=0 |
| 74 | `flz` | SoundIDChangeKeyword |  |  |  | soundIdChange=+flutter-tongue, soundIdChangeDuration=0 |
| 75 | `fort` | DynamicKeyword |  |  |  | dynamic=77, attack=71, soundIdChange=+f |
| 76 | `frame` | SoundIDChangeKeyword | y |  |  | soundIdChange=+frame, soundIdChangeDuration=1 |
| 77 | `frullato` | SoundIDChangeKeyword | y |  |  | soundIdChange=+flutter-tongue, soundIdChangeDuration=0 |
| 78 | `Full` | DeltaVolumeKeyword | y |  |  | dynamicPct=115, attackPct=115, oneNoteOnly=false |
| 79 | `Full Organ` | SoundIDChangeKeyword | y |  | y | soundIdChange=+8'.full, soundIdChangeDuration=0 |
| 80 | `Full Ped.` | SoundIDChangeKeyword | y |  | y | soundIdChange=+full.baroque, soundIdChangeDuration=0 |
| 81 | `Funk` | SwingKeyword | y |  |  | swing={"type":0,"legacyStyle":"swing.funk","offsetSrs":0,"subdivision":1,"ratios":[0.5,0.5,0.33],"emphasis":[1,1,1],"tripleTime":false,"shorterNotes":0} |
| 82 | `Fusion` | SwingKeyword | y |  |  | swing={"type":0,"legacyStyle":"swing.rock","offsetSrs":0,"subdivision":1,"ratios":[0.5,0.5,0.33],"emphasis":[1,1,1],"tripleTime":false,"shorterNotes":0} |
| 83 | `fuzz` | SoundIDChangeKeyword |  |  |  | soundIdChange=+fuzz, soundIdChangeDuration=0 |
| 84 | `fz` | DynamicEnvelopeKeyword | y |  | y | initialDynamic=87, decayPct=50, useEndDynamic=false, endDynamic=100 |
| 85 | `Gamba 8'` | SoundIDChangeKeyword | y |  |  | soundIdChange=+8'.gamba, soundIdChangeDuration=0 |
| 86 | `Gamba Celeste 8'` | SoundIDChangeKeyword | y |  |  | soundIdChange=+8'.gamba.celeste, soundIdChangeDuration=0 |
| 87 | `gewöhnlich` | SoundIDChangeKeyword | y |  |  | soundIdChange=[reset], soundIdChangeDuration=0 |
| 88 | `glissando` | SoundIDChangeKeyword | y |  |  | soundIdChange=+glissando, soundIdChangeDuration=2 |
| 89 | `growl` | SoundIDChangeKeyword | y |  |  | soundIdChange=+growl, soundIdChangeDuration=0 |
| 90 | `Hard Bop` | SwingKeyword | y |  |  | swing={"type":1,"legacyStyle":"swing.regular","offsetSrs":0,"subdivision":1,"ratios":[0.625,0.375,0.33],"emphasis":[1,1.05,1],"tripleTime":false,"shorterNotes":0} |
| 91 | `harmonic` | SoundIDChangeKeyword |  |  |  | soundIdChange=+harmonic, soundIdChangeDuration=0 |
| 92 | `harmon mute` | SoundIDChangeKeyword | y |  |  | soundIdChange=+mute.harmon, soundIdChangeDuration=0 |
| 93 | `harm.` | SoundIDChangeKeyword | y |  |  | soundIdChange=+harmonic, soundIdChangeDuration=0 |
| 94 | `Hauptwerk Full` | SoundIDChangeKeyword | y |  | y | soundIdChange=+8'.full.hauptwerk, soundIdChangeDuration=0 |
| 95 | `heavy` | SoundIDChangeKeyword | y |  |  | soundIdChange=+heavy, soundIdChangeDuration=0 |
| 96 | `heavy distort` | SoundIDChangeKeyword |  |  |  | soundIdChange=+heavy, soundIdChangeDuration=0 |
| 97 | `Heavy swing` | SwingKeyword | y |  |  | swing={"type":1,"legacyStyle":"swing.heavy","offsetSrs":0,"subdivision":1,"ratios":[0.6797,0.3203,0.33],"emphasis":[1,1.07,1],"tripleTime":false,"shorterNotes":0} |
| 98 | `hot rods` | SoundIDChangeKeyword | y |  |  | soundIdChange=+rods, soundIdChangeDuration=0 |
| 99 | `Inégal` | SwingKeyword |  |  |  | swing={"type":1,"legacyStyle":"swing.notes.inegales","offsetSrs":0,"subdivision":1,"ratios":[0.6602,0.3398,0.33],"emphasis":[1,1.04,1],"tripleTime":false,"shorterNotes":0} |
| 100 | `Jazz waltz` | SwingKeyword | y |  |  | swing={"type":1,"legacyStyle":"swing.waltz.light","offsetSrs":0,"subdivision":1,"ratios":[0.6133,0.3867,0.33],"emphasis":[1,1.04,1],"tripleTime":false,"shorterNotes":0} |
| 101 | `L` | SoundIDChangeKeyword | y |  | y | soundIdChange=+left, soundIdChangeDuration=1 |
| 102 | `legato` | SoundIDChangeKeyword | y |  |  | soundIdChange=+legato, soundIdChangeDuration=0 |
| 103 | `let ring` | ControlChangeKeyword | y |  |  | controller=64, value=127 |
| 104 | `Light waltz` | SwingKeyword | y |  |  | swing={"type":1,"legacyStyle":"swing.waltz.light","offsetSrs":0,"subdivision":1,"ratios":[0.2995,0.3698,0.3307],"emphasis":[1,1,1],"tripleTime":true,"shorterNotes":2} |
| 105 | `Light swing` | SwingKeyword | y |  |  | swing={"type":1,"legacyStyle":"swing.light","offsetSrs":0,"subdivision":1,"ratios":[0.5703,0.4297,0.33],"emphasis":[1,1.02,1],"tripleTime":false,"shorterNotes":0} |
| 106 | `loud` | DynamicKeyword | y |  |  | dynamic=77, attack=71, soundIdChange=+f |
| 107 | `L.V.` | SoundIDChangeKeyword | y |  |  | soundIdChange=null, soundIdChangeDuration=0 |
| 108 | `LV` | SoundIDChangeKeyword | y |  |  | soundIdChange=null, soundIdChangeDuration=0 |
| 109 | `marcato` | DeltaVolumeKeyword |  |  |  | dynamicPct=115, attackPct=115, oneNoteOnly=false, soundIdChange=+marcato |
| 110 | `meno f` | DynamicKeyword | y |  | y | dynamic=71, attack=71 |
| 111 | `meno p` | DynamicKeyword | y |  | y | dynamic=52, attack=52 |
| 112 | `metal` | SoundIDChangeKeyword |  |  |  | soundIdChange=+metal, soundIdChangeDuration=0 |
| 113 | `mf` | DynamicKeyword | y |  | y | dynamic=66, attack=59, soundIdChange=+mf |
| 114 | `Minuet` | SwingKeyword |  |  |  | swing={"type":1,"legacyStyle":"swing.notes.inegales","offsetSrs":0,"subdivision":1,"ratios":[0.3411,0.3151,0.3438],"emphasis":[1,1.04,1],"tripleTime":true,"shorterNotes":2} |
| 115 | `Mixture` | SoundIDChangeKeyword | y |  | y | soundIdChange=+mixture, soundIdChangeDuration=0 |
| 116 | `molto vib` | SoundIDChangeKeyword |  |  |  | soundIdChange=+vibrato.heavy, soundIdChangeDuration=0 |
| 117 | `motor off` | SoundIDChangeKeyword | y |  |  | soundIdChange=-motor on, soundIdChangeDuration=0 |
| 118 | `motor on` | SoundIDChangeKeyword | y |  |  | soundIdChange=+motor on, soundIdChangeDuration=0 |
| 119 | `mm` | SoundIDChangeKeyword | y |  | y | soundIdChange=+mm, soundIdChangeDuration=0 |
| 120 | `mp` | DynamicKeyword | y |  | y | dynamic=56, attack=47, soundIdChange=+mp |
| 121 | `ms` | SoundIDChangeKeyword | y |  |  | soundIdChange=+slap.mute, soundIdChangeDuration=1 |
| 122 | `mute` | SoundIDChangeKeyword |  |  |  | soundIdChange=+mute, soundIdChangeDuration=0 |
| 123 | `nail` | SoundIDChangeKeyword |  |  |  | soundIdChange=+nail, soundIdChangeDuration=0 |
| 124 | `nat.` | SoundIDChangeKeyword |  |  |  | soundIdChange=[reset], soundIdChangeDuration=0 |
| 125 | `natural` | SoundIDChangeKeyword |  |  |  | soundIdChange=[reset], soundIdChangeDuration=0 |
| 126 | `Neo-bop` | SwingKeyword | y |  |  | swing={"type":1,"legacyStyle":"swing.regular","offsetSrs":0,"subdivision":1,"ratios":[0.625,0.375,0.33],"emphasis":[1,1.05,1],"tripleTime":false,"shorterNotes":0} |
| 127 | `no effect` | SoundIDChangeKeyword |  |  |  | soundIdChange=[reset], soundIdChangeDuration=0 |
| 128 | `non leg` | SoundIDChangeKeyword |  |  |  | soundIdChange=-legato, soundIdChangeDuration=0 |
| 129 | `non-L.V.` | SoundIDChangeKeyword |  |  |  | soundIdChange=null, soundIdChangeDuration=0 |
| 130 | `non-LV` | SoundIDChangeKeyword |  |  |  | soundIdChange=null, soundIdChangeDuration=0 |
| 131 | `non stacc` | SoundIDChangeKeyword |  |  |  | soundIdChange=-staccato, soundIdChangeDuration=0 |
| 132 | `non vib` | SoundIDChangeKeyword |  |  |  | soundIdChange=+non vibrato, soundIdChangeDuration=0 |
| 133 | `norm` | SoundIDChangeKeyword |  |  |  | soundIdChange=[reset], soundIdChangeDuration=0 |
| 134 | `Notes inégales` | SwingKeyword | y |  |  | swing={"type":1,"legacyStyle":"swing.notes.inegales","offsetSrs":0,"subdivision":1,"ratios":[0.5703,0.4297,0.33],"emphasis":[1,1.04,1],"tripleTime":false,"shorterNotes":0} |
| 135 | `Octave 8'` | SoundIDChangeKeyword | y |  |  | soundIdChange=+8'.octave, soundIdChangeDuration=0 |
| 136 | `Octave 4'` | SoundIDChangeKeyword | y |  |  | soundIdChange=+4'.octave, soundIdChangeDuration=0 |
| 137 | `Oboe d'Amore 8'` | SoundIDChangeKeyword | y |  |  | soundIdChange=+8'.oboe d'amore, soundIdChangeDuration=0 |
| 138 | `O.D.` | SoundIDChangeKeyword | y |  |  | soundIdChange=+overdrive, soundIdChangeDuration=0 |
| 139 | `OD` | SoundIDChangeKeyword | y |  |  | soundIdChange=+overdrive, soundIdChangeDuration=0 |
| 140 | `oo` | SoundIDChangeKeyword | y |  | y | soundIdChange=+oo, soundIdChangeDuration=0 |
| 141 | `open` | SoundIDChangeKeyword | y |  |  | soundIdChange=-mute, soundIdChangeDuration=0 |
| 142 | `ord.` | SoundIDChangeKeyword | y |  |  | soundIdChange=[reset], soundIdChangeDuration=0 |
| 143 | `os` | SoundIDChangeKeyword | y |  |  | soundIdChange=-mute, soundIdChangeDuration=1 |
| 144 | `overdrive` | SoundIDChangeKeyword |  |  |  | soundIdChange=+overdrive, soundIdChangeDuration=0 |
| 145 | `p` | DynamicKeyword | y |  | y | dynamic=48, attack=39, soundIdChange=+p |
| 146 | `pf` | DynamicEnvelopeKeyword | y |  | y | initialDynamic=47, decayPct=20, useEndDynamic=true, endDynamic=71 |
| 147 | `palm` | SoundIDChangeKeyword | y |  |  | soundIdChange=+palm, soundIdChangeDuration=1 |
| 148 | `palm mute` | SoundIDChangeKeyword | y |  |  | soundIdChange=+mute, soundIdChangeDuration=0 |
| 149 | `phase` | SoundIDChangeKeyword |  |  |  | soundIdChange=+phase, soundIdChangeDuration=0 |
| 150 | `pick` | SoundIDChangeKeyword | y |  |  | soundIdChange=+pick, soundIdChangeDuration=0 |
| 151 | `più f` | DynamicKeyword | y |  | y | dynamic=83, attack=77 |
| 152 | `piu f` | DynamicKeyword | y |  | y | dynamic=83, attack=83 |
| 153 | `più p` | DynamicKeyword | y |  | y | dynamic=44, attack=44 |
| 154 | `piu p` | DynamicKeyword | y |  | y | dynamic=44, attack=44 |
| 155 | `pizz` | SoundIDChangeKeyword |  |  |  | soundIdChange=+pizzicato, soundIdChangeDuration=0 |
| 156 | `play` | SoundIDChangeKeyword |  |  |  | soundIdChange=null, soundIdChangeDuration=0, staffFilter=true, staffFilterChange=0 |
| 157 | `player 1` | SoundIDChangeKeyword |  |  |  | soundIdChange=null, soundIdChangeDuration=0, staffFilter=true, staffFilterChange=1 |
| 158 | `player 2` | SoundIDChangeKeyword |  |  |  | soundIdChange=null, soundIdChangeDuration=0, staffFilter=true, staffFilterChange=2 |
| 159 | `plectrum` | SoundIDChangeKeyword | y |  |  | soundIdChange=+pick, soundIdChangeDuration=0 |
| 160 | `plunger mute` | SoundIDChangeKeyword | y |  |  | soundIdChange=+mute.plunger, soundIdChangeDuration=0 |
| 161 | `P.M.` | SoundIDChangeKeyword | y |  |  | soundIdChange=+mute, soundIdChangeDuration=0 |
| 162 | `PM` | SoundIDChangeKeyword | y |  |  | soundIdChange=+mute, soundIdChangeDuration=0 |
| 163 | `Pop` | SwingKeyword | y |  |  | swing={"type":0,"legacyStyle":"swing.pop","offsetSrs":0,"subdivision":1,"ratios":[0.5,0.5,0.33],"emphasis":[1,1,1],"tripleTime":false,"shorterNotes":0} |
| 164 | `pop` | SoundIDChangeKeyword | y |  |  | soundIdChange=+slap, soundIdChangeDuration=1 |
| 165 | `portamento` | SoundIDChangeKeyword | y |  |  | soundIdChange=+portamento, soundIdChangeDuration=0 |
| 166 | `portato` | SoundIDChangeKeyword | y |  |  | soundIdChange=+legato.staccato, soundIdChangeDuration=0 |
| 167 | `pp` | DynamicKeyword | y |  | y | dynamic=31, attack=24, soundIdChange=+pp |
| 168 | `ppp` | DynamicKeyword |  |  | y | dynamic=16, attack=12, soundIdChange=+ppp |
| 169 | `p.d.l.t` | SoundIDChangeKeyword |  |  |  | soundIdChange=+pres, soundIdChangeDuration=0 |
| 170 | `pdlt` | SoundIDChangeKeyword | y |  |  | soundIdChange=+pres, soundIdChangeDuration=0 |
| 171 | `près` | SoundIDChangeKeyword |  |  |  | soundIdChange=+pres, soundIdChangeDuration=0 |
| 172 | `pres` | SoundIDChangeKeyword |  |  |  | soundIdChange=+pres, soundIdChangeDuration=0 |
| 173 | `primo` | SoundIDChangeKeyword |  |  |  | soundIdChange=null, soundIdChangeDuration=0, staffFilter=true, staffFilterChange=1 |
| 174 | `Prinzipal` | SoundIDChangeKeyword | y |  | y | soundIdChange=+8'.principal, soundIdChangeDuration=0 |
| 175 | `quiet` | DynamicKeyword | y |  |  | dynamic=48, attack=39, soundIdChange=+p |
| 176 | `R` | SoundIDChangeKeyword | y |  | y | soundIdChange=+right, soundIdChangeDuration=1 |
| 177 | `Reeds 8'` | SoundIDChangeKeyword | y |  | y | soundIdChange=+8'.reeds, soundIdChangeDuration=0 |
| 178 | `Rohrflute 8'` | SoundIDChangeKeyword | y |  | y | soundIdChange=+8'.rohrflute, soundIdChangeDuration=0 |
| 179 | `Reeds 16'` | SoundIDChangeKeyword | y |  | y | soundIdChange=+reeds, soundIdChangeDuration=0 |
| 180 | `Reggae` | SwingKeyword | y |  |  | swing={"type":0,"legacyStyle":"swing.reggae","offsetSrs":0,"subdivision":1,"ratios":[0.5,0.5,0.33],"emphasis":[1,1,1],"tripleTime":false,"shorterNotes":0} |
| 181 | `rf` | DynamicEnvelopeKeyword | y |  | y | initialDynamic=87, decayPct=50, useEndDynamic=false, endDynamic=100 |
| 182 | `rim` | SoundIDChangeKeyword | y |  |  | soundIdChange=+rim, soundIdChangeDuration=1 |
| 183 | `Rock` | SwingKeyword | y |  |  | swing={"type":0,"legacyStyle":"swing.rock","offsetSrs":0,"subdivision":1,"ratios":[0.5,0.5,0.33],"emphasis":[1,1,1],"tripleTime":false,"shorterNotes":0} |
| 184 | `rope` | SoundIDChangeKeyword | y |  |  | soundIdChange=+rope, soundIdChangeDuration=1 |
| 185 | `s` | SoundIDChangeKeyword | y |  |  | soundIdChange=+slap, soundIdChangeDuration=1 |
| 186 | `Samba` | SwingKeyword | y |  |  | swing={"type":0,"legacyStyle":"swing.samba","offsetSrs":0,"subdivision":1,"ratios":[0.5,0.5,0.33],"emphasis":[1,1,1],"tripleTime":false,"shorterNotes":0} |
| 187 | `sans sourd` | SoundIDChangeKeyword | y |  |  | soundIdChange=-mute, soundIdChangeDuration=0 |
| 188 | `scat` | SoundIDChangeKeyword |  |  |  | soundIdChange=+scat, soundIdChangeDuration=0 |
| 189 | `Scharf IV` | SoundIDChangeKeyword | y |  | y | soundIdChange=+4'.scharf, soundIdChangeDuration=0 |
| 190 | `secco` | SoundIDChangeKeyword | y |  |  | soundIdChange=+secco, soundIdChangeDuration=0 |
| 191 | `secondo` | SoundIDChangeKeyword |  |  |  | soundIdChange=null, soundIdChangeDuration=0, staffFilter=true, staffFilterChange=2 |
| 192 | `senza vib` | SoundIDChangeKeyword |  |  |  | soundIdChange=-vibrato, soundIdChangeDuration=0 |
| 193 | `senza sord` | SoundIDChangeKeyword |  |  |  | soundIdChange=-mute, soundIdChangeDuration=0 |
| 194 | `sf` | DynamicEnvelopeKeyword | y |  | y | initialDynamic=87, decayPct=50, useEndDynamic=false, endDynamic=100 |
| 195 | `sfz` | DeltaVolumeKeyword | y |  | y | dynamicPct=200, attackPct=200, oneNoteOnly=true |
| 196 | `Shuffle` | SwingKeyword | y |  |  | swing={"type":0,"legacyStyle":"swing.shuffle","offsetSrs":0,"subdivision":1,"ratios":[0.5,0.5,0.33],"emphasis":[1,1,1],"tripleTime":false,"shorterNotes":0} |
| 197 | `silent` | DynamicKeyword |  |  |  | dynamic=0, attack=0 |
| 198 | `slap` | SoundIDChangeKeyword | y |  |  | soundIdChange=+slap, soundIdChangeDuration=0 |
| 199 | `slide` | SoundIDChangeKeyword | y |  |  | soundIdChange=+slide, soundIdChangeDuration=0 |
| 200 | `snap pizz` | SoundIDChangeKeyword |  |  |  | soundIdChange=+pizzicato.snap, soundIdChangeDuration=0 |
| 201 | `solo` | SoundIDChangeKeyword |  |  |  | soundIdChange=null, soundIdChangeDuration=0, staffFilter=true, staffFilterChange=1 |
| 202 | `solo 1` | SoundIDChangeKeyword |  |  |  | soundIdChange=null, soundIdChangeDuration=0, staffFilter=true, staffFilterChange=1 |
| 203 | `solo 2` | SoundIDChangeKeyword |  |  |  | soundIdChange=null, soundIdChangeDuration=0, staffFilter=true, staffFilterChange=2 |
| 204 | `Solo Swing` | SwingKeyword | y |  |  | swing={"type":1,"legacyStyle":"swing.none","offsetSrs":18,"subdivision":1,"ratios":[0.625,0.375,0.33],"emphasis":[1,1.05,1],"tripleTime":false,"shorterNotes":1} |
| 205 | `sord` | SoundIDChangeKeyword |  |  |  | soundIdChange=+mute, soundIdChangeDuration=0 |
| 206 | `sourd` | SoundIDChangeKeyword |  |  |  | soundIdChange=+mute, soundIdChangeDuration=0 |
| 207 | `spicc` | SoundIDChangeKeyword |  |  |  | soundIdChange=+spiccato, soundIdChangeDuration=0 |
| 208 | `stacc` | SoundIDChangeKeyword |  |  |  | soundIdChange=+staccato, soundIdChangeDuration=0 |
| 209 | `staccatiss` | SoundIDChangeKeyword |  |  |  | soundIdChange=+staccato, soundIdChangeDuration=0 |
| 210 | `stadium` | SoundIDChangeKeyword | y |  |  | soundIdChange=+stadium, soundIdChangeDuration=0 |
| 211 | `stick` | SoundIDChangeKeyword | y |  |  | soundIdChange=+stick, soundIdChangeDuration=0 |
| 212 | `sticks` | SoundIDChangeKeyword | y |  |  | soundIdChange=[reset], soundIdChangeDuration=0 |
| 213 | `Straight` | SwingKeyword | y |  |  | swing={"type":1,"legacyStyle":"swing.none","offsetSrs":0,"subdivision":1,"ratios":[0.5,0.5,0.33],"emphasis":[1,1,1],"tripleTime":false,"shorterNotes":0} |
| 214 | `sul pont` | SoundIDChangeKeyword |  |  |  | soundIdChange=+sul ponticello, soundIdChangeDuration=0 |
| 215 | `sul tasto` | SoundIDChangeKeyword | y |  |  | soundIdChange=+sul tasto, soundIdChangeDuration=0 |
| 216 | `sustain` | SoundIDChangeKeyword | y |  |  | soundIdChange=-damp, soundIdChangeDuration=0 |
| 217 | `Swing` | SwingKeyword | y |  |  | swing={"type":1,"legacyStyle":"swing.regular","offsetSrs":0,"subdivision":1,"ratios":[0.6133,0.3867,0.33],"emphasis":[1,1.04,1],"tripleTime":false,"shorterNotes":0} |
| 218 | `Swing 16` | SwingKeyword |  |  |  | swing={"type":1,"legacyStyle":"swing.16ths.swung","offsetSrs":0,"subdivision":2,"ratios":[0.6172,0.3828,0.33],"emphasis":[1,1.04,1],"tripleTime":false,"shorterNotes":0} |
| 219 | `swish` | SoundIDChangeKeyword | y |  |  | soundIdChange=+swish, soundIdChangeDuration=1 |
| 220 | `Swung` | SwingKeyword | y |  |  | swing={"type":1,"legacyStyle":"swing.regular","offsetSrs":0,"subdivision":1,"ratios":[0.6133,0.3867,0.33],"emphasis":[1,1.04,1],"tripleTime":false,"shorterNotes":0} |
| 221 | `Symphonic Full` | SoundIDChangeKeyword | y |  | y | soundIdChange=+8'.full.symphonic, soundIdChangeDuration=0 |
| 222 | `t` | SoundIDChangeKeyword | y |  |  | soundIdChange=+muffled, soundIdChangeDuration=1 |
| 223 | `tacet` | DynamicKeyword | y |  |  | dynamic=0, attack=0 |
| 224 | `tap` | SoundIDChangeKeyword | y |  |  | soundIdChange=+slap, soundIdChangeDuration=0 |
| 225 | `tenuto` | SoundIDChangeKeyword | y |  |  | soundIdChange=+tenuto, soundIdChangeDuration=0 |
| 226 | `thumb` | SoundIDChangeKeyword | y |  |  | soundIdChange=+slap +thumb, soundIdChangeDuration=1 |
| 227 | `tre corde` | DeltaVolumeKeyword | y |  |  | dynamicPct=115, attackPct=115, oneNoteOnly=false, soundIdChange=-una corda |
| 228 | `trem` | SoundIDChangeKeyword |  |  |  | soundIdChange=+tremolo.unmeasured, soundIdChangeDuration=0 |
| 229 | `Triplet swing` | SwingKeyword | y |  |  | swing={"type":1,"legacyStyle":"swing.triplet","offsetSrs":0,"subdivision":1,"ratios":[0.6602,0.3398,0.33],"emphasis":[1,1.04,1],"tripleTime":false,"shorterNotes":0} |
| 230 | `Tromba 8'` | SoundIDChangeKeyword | y |  |  | soundIdChange=+8'.tromba, soundIdChangeDuration=0 |
| 231 | `Trombone 16'` | SoundIDChangeKeyword | y |  | y | soundIdChange=+trombone, soundIdChangeDuration=0 |
| 232 | `Trumpet 8'` | SoundIDChangeKeyword | y |  |  | soundIdChange=+8'.trumpet, soundIdChangeDuration=0 |
| 233 | `tutti` | SoundIDChangeKeyword | y |  |  | soundIdChange=-solo +ensemble, soundIdChangeDuration=0, staffFilter=true, staffFilterChange=0 |
| 234 | `u` | SoundIDChangeKeyword | y |  |  | soundIdChange=+upswing, soundIdChangeDuration=1 |
| 235 | `una corda` | DeltaVolumeKeyword | y |  |  | dynamicPct=85, attackPct=85, oneNoteOnly=false, soundIdChange=+una corda |
| 236 | `Unis` | DeltaVolumeKeyword |  |  |  | dynamicPct=115, attackPct=115, oneNoteOnly=false, soundIdChange=-solo +ensemble, staffFilter=true, staffFilterChange=0 |
| 237 | `unison` | SoundIDChangeKeyword |  |  |  | soundIdChange=null, soundIdChangeDuration=0, staffFilter=true, staffFilterChange=0 |
| 238 | `Valse` | SwingKeyword | y |  |  | swing={"type":0,"legacyStyle":"swing.waltz.light","offsetSrs":0,"subdivision":1,"ratios":[0.5,0.5,0.33],"emphasis":[1,1,1],"tripleTime":false,"shorterNotes":0} |
| 239 | `vib` | SoundIDChangeKeyword |  |  |  | soundIdChange=+vibrato, soundIdChangeDuration=0 |
| 240 | `Viennese waltz` | SwingKeyword | y |  |  | swing={"type":1,"legacyStyle":"swing.waltz.viennese","offsetSrs":0,"subdivision":1,"ratios":[0.2604,0.4115,0.3281],"emphasis":[1,1,1],"tripleTime":true,"shorterNotes":2} |
| 241 | `waa` | SoundIDChangeKeyword |  |  |  | soundIdChange=+wah-wah, soundIdChangeDuration=0 |
| 242 | `wah` | SoundIDChangeKeyword |  |  |  | soundIdChange=+wah-wah, soundIdChangeDuration=0 |
| 243 | `Waldhorn 16'` | SoundIDChangeKeyword | y |  |  | soundIdChange=+16'.waldhorn, soundIdChangeDuration=0 |
| 244 | `white tone` | SoundIDChangeKeyword |  |  |  | soundIdChange=[reset], soundIdChangeDuration=0 |
| 245 | `Nazard 2 2/3'` | SoundIDChangeKeyword | y |  | y | soundIdChange=+.2'.2'.3'.nazard, soundIdChangeDuration=0 |
| 246 | `qs i=qapa asq` | SwingKeyword |  |  | y | swing={"type":1,"legacyStyle":"swing.regular","offsetSrs":0,"subdivision":2,"ratios":[0.6133,0.3867,0.33],"emphasis":[1,1.04,1],"tripleTime":false,"shorterNotes":0} |
| 247 | `qs i=[ep  ]x` | SwingKeyword |  |  | y | swing={"type":1,"legacyStyle":"swing.regular","offsetSrs":0,"subdivision":2,"ratios":[0.6172,0.3828,0.33],"emphasis":[1,1.04,1],"tripleTime":false,"shorterNotes":0} |
| 248 | `qaa az=qa.aa i` | SwingKeyword |  |  | y | swing={"type":1,"legacyStyle":"swing.regular","offsetSrs":0,"subdivision":1,"ratios":[0.6133,0.3867,0.33],"emphasis":[1,1.04,1],"tripleTime":false,"shorterNotes":0} |
| 249 | `qaa z=[qp  ]e` | SwingKeyword |  |  | y | swing={"type":1,"legacyStyle":"swing.regular","offsetSrs":0,"subdivision":1,"ratios":[0.6133,0.3867,0.33],"emphasis":[1,1.04,1],"tripleTime":false,"shorterNotes":0} |
| 250 | `1 solo` | SoundIDChangeKeyword |  |  |  | soundIdChange=null, soundIdChangeDuration=0, staffFilter=true, staffFilterChange=1 |
| 251 | `2 solo` | SoundIDChangeKeyword |  |  |  | soundIdChange=null, soundIdChangeDuration=0, staffFilter=true, staffFilterChange=2 |
| 252 | `^[aAàÀ][ ]?([0-9]+)` | SoundIDChangeKeyword |  | y |  | soundIdChange=+$1 players, soundIdChangeDuration=0, staffFilter=true, staffFilterChange=0 |
| 253 | `^1[ ]?([ªº.])` | SoundIDChangeKeyword |  | y |  | soundIdChange=null, soundIdChangeDuration=0, staffFilter=true, staffFilterChange=1 |
| 254 | `^2[ ]?([ªº.])` | SoundIDChangeKeyword |  | y |  | soundIdChange=null, soundIdChangeDuration=0, staffFilter=true, staffFilterChange=2 |
| 255 | `^I[ ]?([ªº.])` | SoundIDChangeKeyword |  | y |  | soundIdChange=null, soundIdChangeDuration=0, staffFilter=true, staffFilterChange=1 |
| 256 | `^II[ ]?([ªº.])` | SoundIDChangeKeyword |  | y |  | soundIdChange=null, soundIdChangeDuration=0, staffFilter=true, staffFilterChange=2 |

### 15.3 Articulation, notehead, symbol and line playback styles (S)

| Kind | Item | Style type | Param | Sound ID change |
|---|---|---|---|---|
| articulation | 2 StaccatoArtic | DynamicDuration | 0:100:1:50:0:100 | +staccato |
| articulation | 3 StaccatissimoArtic | DynamicDuration | 0:100:1:30:0:100 | +staccatissimo |
| articulation | 4 WedgeArtic | DynamicDuration | 0:100:1:50:0:100 | — |
| articulation | 5 TenutoArtic | DynamicDuration | 1:110:0:110:1:100 | +tenuto |
| articulation | 6 AccentArtic | DynamicDuration | 1:120:0:120:1:100 | +accent |
| articulation | 7 MarcatoArtic | DynamicDuration | 1:135:0:100:1:135 | +marcato |
| articulation | 8 HarmonicArtic | DynamicDuration | 1:90:0:100:1:90 | +harmonic |
| articulation | 9 PlusArtic | DynamicDuration | 1:105:0:100:1:105 | +closed |
| articulation | 10 UpBowArtic | DynamicDuration | 1:95:1:90:1:95 | +upbow |
| articulation | 11 DownBowArtic | DynamicDuration | 1:110:0:100:1:110 | +downbow |
| articulation | 13 SquarePauseArtic | Pause | 175:0:0 | — |
| articulation | 14 PauseArtic | Pause | 150:0:0 | — |
| articulation | 15 TriPauseArtic | Pause | 125:0:0 | — |
| articulation | 33 tremolo/buzz-roll slot 1 (inferred: one-note tremolo strokes 1-5 and z buzz roll) | Repeated | 1:2 | — |
| articulation | 34 tremolo/buzz-roll slot 2 (inferred: one-note tremolo strokes 1-5 and z buzz roll) | Repeated | 1:4 | — |
| articulation | 35 tremolo/buzz-roll slot 3 (inferred: one-note tremolo strokes 1-5 and z buzz roll) | Repeated | 1:8 | — |
| articulation | 36 tremolo/buzz-roll slot 4 (inferred: one-note tremolo strokes 1-5 and z buzz roll) | Repeated | 0:16 | +tremolo.unmeasured |
| articulation | 37 tremolo/buzz-roll slot 5 (inferred: one-note tremolo strokes 1-5 and z buzz roll) | Repeated | 0:32 | +tremolo.unmeasured |
| articulation | 38 tremolo/buzz-roll slot 6 (inferred: one-note tremolo strokes 1-5 and z buzz roll) | Repeated | 0:32 | +tremolo.unmeasured |
| notehead | 2 Diamond | None | — | +harmonic |
| notehead | 1 Cross | Dynamic | 50:100 | +mute |
| symbol | 78 Buzz roll | None | — | +buzz roll |
| symbol | 80 Snare drum | None | — | +snares on |
| symbol | 81 Snare drum, snares off | None | — | -snares on |
| symbol | 480 Scoop | None | — | +scoop |
| symbol | 481 Fall | None | — | +fall |
| symbol | 482 Mute on | None | — | +mute |
| symbol | 489 Z through stem | None | — | +buzz roll |
| symbol | 493 Mute off | None | — | -mute |
| symbol | 494 Doit | None | — | +doit |
| symbol | 495 Plop | None | — | +plop |
| symbol | 243 Snap | None | — | +snap |
| symbol | 244 Snap 2 | None | — | +snap |
| symbol | 245 Snap 3 | None | — | +snap |
| symbol | 246 Snap 4 | None | — | +snap |
| symbol | 165 Damp 3 | None | — | +damp |
| symbol | 562 Hand martellato | None | — | +mute.thumb |
| symbol | 563 Muted martellato | None | — | +mute.martellato |
| symbol | 567 Swing up | None | — | +swing |
| symbol | 568 Swing down | None | — | +swing |
| symbol | 569 Swing | None | — | +swing |
| symbol | 249 Caesura | InsertSilence | 0:0.5:0.8:1 | — |
| symbol | 247 Comma | ShortenNotes | 0:0.5:0.8:0.5:1 | — |
| symbol | 248 Tick | ShortenNotes | 0:0.5:0.8:0.5:1 | — |
| symbol | 250 Thick caesura | InsertSilence | 0:0.5:0.8:1 | — |
| symbol | 37 Mordent | Ornament | 0:1 | — |
| symbol | 36 Inverted mordent | Ornament | 0:0 | — |
| symbol | 38 Turn | Ornament | 2:1 | — |
| symbol | 39 Inverted turn | Ornament | 2:0 | — |
| symbol | 40 Reversed turn | Ornament | 2:0 | — |
| symbol | 32 Trill | Ornament | 3:0 | — |
| symbol | 43 Mordent 2 | Ornament | 0:1 | — |
| symbol | 33 (Trill) | Ornament | 3:0 | — |
| line | `line.staff.octava.plus8` Octave up | Transpose | 1:1 | — |
| line | `line.staff.octava.minus15` 2 octaves down | Transpose | 0:2 | — |
| line | `line.staff.octava.plus15` 2 octaves up | Transpose | 1:2 | — |
| line | `line.staff.arpeggio` Arpeggio | Spread | 1:80 | — |
| line | `line.staff.hairpin.crescendo.fromsilence` Crescendo from silence | Hairpin | — | — |
| line | `line.staff.hairpin.crescendo` Crescendo | Hairpin | — | — |
| line | `line.staff.hairpin.crescendo.dashed` Dashed crescendo | Hairpin | — | — |
| line | `line.staff.hairpin.diminuendo.dashed` Dashed diminuendo | Hairpin | — | — |
| line | `line.staff.slur.up.dashed` Dashed slur above | Duration | 1:102:1:95 | +legato |
| line | `line.staff.hairpin.diminuendo.tosilence` Diminuendo to silence | Hairpin | — | — |
| line | `line.staff.hairpin.diminuendo` Diminuendo | Hairpin | — | — |
| line | `line.staff.hairpin.crescendo.dotted` Dotted crescendo | Hairpin | — | — |
| line | `line.staff.hairpin.diminuendo.dotted` Dotted diminuendo | Hairpin | — | — |
| line | `line.staff.slur.up.dotted` Dotted slur above | Duration | 1:102:1:95 | +legato |
| line | `line.staff.gliss.straight` Glissando (straight) | Gliss | — | +glissando |
| line | `line.staff.gliss.wavy` Glissando (wavy) | Gliss | — | +glissando |
| line | `line.staff.bend` Guitar Bend | Bend | — | — |
| line | `line.staff.octava.minus8` Octave down | Transpose | 0:1 | — |
| line | `line.staff.pedal` Pedal | Sustain | — | — |
| line | `line.staff.pedal.noline` Pedal (no line) | Sustain | — | — |
| line | `line.staff.pedal.lift` Pedal lift | Sustain | — | — |
| line | `line.staff.pedal.lift.again` Pedal lift again | Sustain | — | — |
| line | `line.staff.pedal.lift.finally` Pedal lift finally | Sustain | — | — |
| line | `line.staff.port.straight` Portamento | Gliss | — | +portamento |
| line | `line.staff.trill` Trill | Trill | — | +trill |
| line | `line.staff.vibrato` Vibrato | None | — | +vibrato |
| line | `line.staff.vibrato.wide` Wide vibrato | None | — | +vibrato.wide |
| line | `line.staff.arpeggio.down` Arpeggio down | Spread | 0:80 | — |
| line | `line.staff.arpeggio.up` Arpeggio up | Spread | 1:80 | — |
| line | `line.staff.hairpin.crescendo.bracketed` Bracketed crescendo | Hairpin | — | — |
| line | `line.staff.hairpin.diminuendo.bracketed` Bracketed diminuendo | Hairpin | — | — |
| line | `line.staff.slur.up.bracketed` Bracketed slur above | Duration | 1:102:1:95 | +legato |
| line | `line.staff.slur.down.bracketed` Bracketed slur below | Duration | 1:102:1:95 | +legato |
| line | `line.staff.slur.down.dashed` Dashed slur below | Duration | 1:102:1:95 | +legato |
| line | `line.staff.slur.down.dotted` Dotted slur below | Duration | 1:102:1:95 | +legato |
| line | `line.staff.slur.up` Slur above | Duration | 1:102:1:95 | +legato |
| line | `line.staff.slur.down` Slur below | Duration | 1:102:1:95 | +legato |
| line | `line.staff.harmonics` Guitar harmonics | None | — | +harmonic |
| line | `line.staff.mute.palm` Guitar palm mute | None | — | +mute |
| line | `line.staff.harmonic.pinch` Guitar pinch harmonic | None | — | +harmonic |
| line | `line.staff.harmonic.touch` Guitar touch harmonic | None | — | +harmonic |
| line | `line.staff.vibrato.bar` Guitar vibrato bar | None | — | +vibrato |
| line | `line.staff.harmonic.artificial` Guitar artificial harmonic | None | — | +harmonic |
| line | `line.staff.harmonic.harp` Guitar harp harmonic | None | — | +harmonic |
| line | `line.staff.gliss.slide` Slide | Gliss | — | — |

Articulation style numbers are ManuScript articulation number + 1 (inferred: the sound IDs +staccato, +staccatissimo, +tenuto, +accent, +marcato, +harmonic, +closed, +upbow, +downbow and the fermata lengths 175/150/125 % line up only with that offset; the manual gives defaults regular fermata 1.5x, long 1.75x, R p.599-600). DynamicDuration param = dynamicOn:dynamic%:durationOn:duration%:attackOn:attack% (inferred from staccato 0:100:1:50:0:100 = "shorten 50%"). Pause param = extend %:?:?. Repeated = measured(1)/unmeasured(0):subdivision. Transpose (octave lines) = direction:octaves (inferred).

## 16. Swing / rhythmic feel styles (16)

Used by Rhythmic Feel words in the Playback Dictionary and Play > Interpretation > Performance (R p.585-R p.586).

| # | Name (S) | Id (S) | Beat unit | Beat ticks | Notes per beat | Offsets (ticks) | Durations | Stresses (%) | Ref |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Swing 16ths | `swing.16ths.swung` | 16 | 64 | 2 | [0 85] | [0 43] | [105 95] | R p.586 |
| 2 | Dotted Eighths | `swing.8ths.dotted` | 8 | 128 | 2 | [0 192] | [0 64] | [105 95] | R p.586 |
| 3 | Funk | `swing.funk` | 8 | 128 | 4 | [0 124 248 384] | [0 124 136 128] | [110 95 105 95] | R p.586 |
| 4 | Heavy Swing | `swing.heavy` | 8 | 128 | 2 | [0 165] | [0 91] | [105 95] | R p.586 |
| 5 | Light Swing | `swing.light` | 8 | 128 | 2 | [0 145] | [0 111] | [105 95] | R p.586 |
| 6 | Straight | `swing.none` | 0 | 0 | 0 | [] | [] | [] | R p.586 |
| 7 | Notes Inégales | `swing.notes.inegales` | 8 | 128 | 2 | [0 170] | [0 86] | [100 100] | R p.586 |
| 8 | Pop | `swing.pop` | 8 | 128 | 4 | [0 128 256 384] | [0 128 128 128] | [110 95 105 95] | R p.586 |
| 9 | Reggae | `swing.reggae` | 16 | 64 | 4 | [0 62 121 182] | [0 59 61 74] | [88 88 112 112] | R p.586 |
| 10 | Regular Swing | `swing.regular` | 8 | 128 | 2 | [0 154] | [0 102] | [105 95] | R p.586 |
| 11 | Rock | `swing.rock` | 8 | 128 | 4 | [0 128 256 384] | [0 128 128 128] | [116 92 108 92] | R p.586 |
| 12 | Samba | `swing.samba` | 16 | 64 | 4 | [0 68 130 200] | [0 62 70 56] | [120 80 80 120] | R p.586 |
| 13 | Shuffle | `swing.shuffle` | 16 | 64 | 2 | [0 76] | [0 52] | [105 95] | R p.586 |
| 14 | Triplet Swing | `swing.triplet` | 8 | 128 | 2 | [0 170] | [0 86] | [105 92] | R p.586 |
| 15 | Light Waltz | `swing.waltz.light` | 4 | 256 | 3 | [0 230 514] | [0 284 254] | [110 90 100] | R p.586 |
| 16 | Viennese Waltz | `swing.waltz.viennese` | 4 | 256 | 3 | [0 199 514] | [0 315 254] | [110 80 90] | R p.586 |


## 17. What could not be recovered (and why)

- **Keypad key per articulation** (F10 layout): the manual shows the layouts as images; only fermata = key 1 (F10) and plop 5 / scoop 7 / fall 8 / doit 9 (F11) are in text.
- **Numeric time-signature presets** in the gallery: generated in code, shown as images.
- **Dialog layout order**: dialog labels come from translation catalogues sorted alphabetically; layout order and some defaults are not stored as text.
- **Text-gallery category membership** of each text style; Ornaments line-gallery category content (runtime).
- **Exact text-size units**: Height raw values are exact; the pt conversion is a best fit (inferred).
- **Shortcut codes** in Word Menus are exact numbers; their decoding is inferred (verified against the manual's shortcut list).

## 18. Takeaways for Piano Trainer

1. **Use the factory data as a model, map glyphs to SMuFL.** Sibelius stores symbols by index into a legacy private-use font (U+F0xx). For Verovio/SMuFL, keep Sibelius' *names* and categories but map to SMuFL glyph names (e.g. Staccato above → `articStaccatoAbove`, Fermata (pause) above → `fermataAbove`, Long pause → `fermataLongAbove`, Short pause → `fermataShortAbove`, Segno → `segno`, Coda → `coda`) (inferred mapping).
2. **Articulations = a fixed 16-slot ordered set**, the order defines stacking distance from the notehead (custom 1 nearest, 3 farthest). MEI `@artic` values: stacc, stacciss, spicc/wedge → `stacciss`/`spicc` (choose), ten, acc, marc, harm, stop (Plus/Closed), upbow, dnbow; fermatas map to MEI `<fermata shape="square|curved|angular">` (inferred).
3. **Word Menus are the cheapest big UX win**: ship a right-click/long-press menu per text style with the exact English lists above (dynamics, Technique, Tempo); Russian UI can reuse the Italian terms (Sibelius itself only translates "Musical structure").
4. **Lines are data, not code**: one record per style (category, line type, start/continuation/end symbols, hooks, arrows, octave transposition, playback style) covers slurs, hairpins, octave lines, pedal, trills, repeat endings, rit./accel. Map to MEI `<slur>`, `<hairpin>`, `<octave dis="8|15" dis.place>`, `<pedal>`, `<trill>`, `<ending>`, `<dir>` with extender (inferred).
5. **Playback dictionary = text → effect table**: tempo words (quarters/min), relative tempo (%), dynamics (MIDI 0-127 + attack), envelopes (fp, sfz), Sound ID changes (+pizzicato, +mute ...), CC (let ring → CC64=127). A Piano Trainer player only needs Tempo, Rit./Accel., Dynamic, Dynamic Change, Dynamic Envelope, Reset Tempo, Metronome and pedal-related CC words; keep the same matching flags (whole word, case, regex).
6. Piano-relevant subsets: clefs Treble, Bass (+ octave variants), lines Pedal (5 styles), Octave up/down (8va/8vb/15ma/15mb), Arpeggio (3), slurs and hairpins; symbols categories Keyboard (pedal marks, heel/toe) and Ornaments; tempo/expression word menus.
