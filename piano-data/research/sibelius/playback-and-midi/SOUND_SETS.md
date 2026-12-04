# Sibelius sound sets and Sound IDs

Source: **exact**, parsed from `/Applications/Sibelius.app/Contents/Components/Sounds/*.xml` (49 sound sets) and `SoundSet.dtd` / `PlaybackConfiguration.dtd` / `SoundSet.xsl` in the same folder, Sibelius 26.8.0.12116, by a Node script (kept outside the repo). Data: [`sound-sets.json`](sound-sets.json) (every set, every patch), [`sound-ids.json`](sound-ids.json) (every Sound ID). Concepts: Reference p.701–703 (see [`PLAYBACK.md`](PLAYBACK.md) §15). Citations are PDF page markers (printed page = N − 56).

## What a sound set is

A sound set file tells Sibelius what a playback device (a MIDI synth, a sample player, Sibelius Player) can play: its patches (each mapped to a **Sound ID**), the controllers it understands, how volume/attack are driven, and keyswitch/controller-switch tables that change a patch's sound when an articulation or technique appears. Sibelius picks, for each staff, the patch whose Sound ID best matches the instrument's Sound ID (Reference p.701).

### File structure (SoundSet.dtd, exact)

| Element | Content | Notes |
|---|---|---|
| `Header` | FileVersion, Name, PatchLoadMechanism, NumLanes, AutoMatchRegExp?, DefaultSoundSet?, ProgramsRelativeTo?, SupportsPitchBendRange?, ControllerProtocol?, PlaybackDataExport?, TrackIdEncoding? | PatchLoadMechanism = `MIDI`, `FIXED`, `KONTAKT`, `SIBELIUS` or `ARIA` (files use `MIDI`, `Fixed`, `Kontakt`, `Sibelius`, `ARIA`). NumLanes = channels (16) or 128 for Sibelius Player |
| `KontaktInfo` | InitialMulti, LibraryID | Kontakt-hosted libraries |
| `ControllerTypeList/ControllerTypeDefinition` | @Name, @Type (`Numeric` / `SibeliusPlayer`), @Number (CC), @Binary; ControllerOn/Off/Default | e.g. Sustain = CC64 binary on 127 off 0 |
| `VolumeTypeList/VolumeTypeDefinition` | @Name, @Method (`Controller`/`Default`), ControllerType | How dynamics are realised: NoteOnVelocity, ModWheel (CC1), Volume (CC7), Expression (CC11) |
| `AttackTypeList/AttackTypeDefinition` | same | How accents are realised |
| `SwitchTypeList/SwitchTypeDefinition/Switch` | @SoundIDChange, KeySwitch @Key (note name e.g. `C1`) / ControllerSwitch @Name @Value, VolumeType?, AttackType? | Articulation/technique switching |
| `PatchList/Patch` | @Name; one of MIDIPatch (@Program, @ChannelMask, @BankHigh, @BankLow, InitController*), KontaktPatch, SibeliusPatch (@Instrument, @Library, @Path, SmartKnob*), AriaPatch; then SoundID **or** DrumMap; VolumeType?, AttackType?, SwitchType?, PitchBendRange? | |
| `DrumMapList/DrumMapDefinition/DrumSound` | @Name, @Pitch, @SoundID, StartSwitch?, EndSwitch? | Drum kits: MIDI pitch → Sound ID |

DTD version history (comment in SoundSet.dtd, exact): 50001 (3 Oct 2008, Sibelius 5), 50002 (1 Sep 2009, SibeliusPatch + AriaPatch for Sibelius 6), 50003 (6 Sep 2009, ControllerProtocol for M-Audio HyperControl / Frontier TranzPort, v6.1), **50004 (6 Jan 2026: `PlaybackDataExport`, `TrackIdEncoding`, `InitController`, "vendor-neutral playback data export with dynamic track identity via MIDI CCs")**. No bundled set uses 50003/50004 features yet (checked: no file contains `PlaybackDataExport`, `TrackIdEncoding` or `ControllerProtocol`). TrackIdEncoding: Sibelius gives each staff an integer at patch-load time and sends it as (HighCC<<7)|LowCC so a plug-in can match it to `track_id` in exported JSON (exact, DTD comment) — inferred to be the hook for third-party players like NotePerformer.

`ChannelMask`: bit *n* = channel *n*+1. `512` = channel 10 only (drum kits); `65023` = every channel except 10 (exact arithmetic on values in GeneralMIDI2.xml). `ProgramsRelativeTo` 1 = program numbers are 1-based.

PlaybackConfiguration.dtd (exact): `Configuration/Playback` → MetaDevice?, WindowsMIDIPlaybackSystem?, MacPlaybackSystem?, VST(Device*, FXBus*, Master?). Device: ShortName, LongName, SoundSetName, UID, DataFile, Gain, Send1–Send4. FXBus @index @trim (default 1.0) @gain (0.0) → FXSlot*(ShortName, UID, DataFile). Master: Gain, FXBus. This is the on-disk model of a Playback Devices configuration (4 FX sends per device, FX buses, master FX).

## The 49 sound sets

`Default` = header `DefaultSoundSet` true (only General MIDI). Patches/IDs = patch count / distinct Sound IDs; Drum = drum maps / drum sounds; Sw = switch types / switches; CC = controller definitions.

| File | Name | Mechanism | Lanes | Ver | Patches | Sound IDs | Drum maps / sounds | Switch types / switches | CC defs |
|---|---|---|---|---|---|---|---|---|---|
| Fanfare.xml | Fanfare | Kontakt | 16 | 50001 | 131 | 128 | 0 / 0 | 1 / 2 | 7 |
| Garritan Concert Band 1.0.xml | Garritan Concert and Marching Band 1.0 | Kontakt | 16 | 50001 | 244 | 220 | 24 / 404 | 6 / 32 | 10 |
| Garritan Concert Band 2.0.xml | Garritan Concert and Marching Band 2.0 | ARIA | 16 | 50001 | 280 | 256 | 24 / 404 | 6 / 32 | 10 |
| Garritan Gofriller.xml | Garritan Gofriller | Kontakt | 16 | 50001 | 1 | 1 | 0 / 0 | 1 / 16 | 11 |
| Garritan JABB 2.0 Lite.xml | Garritan JABB 2.0 Lite | Kontakt | 16 | 50001 | 161 | 118 | 43 / 507 | 6 / 28 | 17 |
| Garritan JABB 2.0.xml | Garritan JABB 2.0 | Kontakt | 16 | 50001 | 163 | 120 | 43 / 507 | 11 / 58 | 17 |
| Garritan JABB 3.0.xml | Garritan JABB 3.0 | ARIA | 16 | 50002 | 174 | 131 | 43 / 507 | 11 / 58 | 17 |
| Garritan Personal Orchestra 3.0.xml | Garritan Personal Orchestra 3.0 | Kontakt | 16 | 50001 | 276 | 270 | 6 / 78 | 15 / 75 | 6 |
| Garritan Personal Orchestra 4.0.xml | Garritan Personal Orchestra 4.0 | ARIA | 16 | 50002 | 294 | 287 | 6 / 78 | 16 / 84 | 6 |
| Garritan Stradivari.xml | Garritan Stradivari | Kontakt | 16 | 50001 | 1 | 1 | 0 / 0 | 1 / 13 | 11 |
| GeneralMIDI.xml | General MIDI **(Default)** | MIDI | 16 | 50001 | 184 | 182 | 1 / 61 | 0 / 0 | 5 |
| GeneralMIDI2.xml | General MIDI 2 | MIDI | 16 | 50001 | 316 | 307 | 9 / 536 | 0 / 0 | 5 |
| Jeux.xml | Jeux | MIDI | 16 | 50001 | 204 | 202 | 0 / 0 | 0 / 0 | 4 |
| Roland JV-1080 Orch.xml | Roland JV-1080 Orch | MIDI | 16 | 50001 | 904 | 893 | 10 / 581 | 2 / 4 | 4 |
| Roland JV-1080.xml | Roland JV-1080 | MIDI | 16 | 50001 | 648 | 638 | 10 / 628 | 2 / 4 | 4 |
| Roland SC-88 Pro.xml | Roland SC-88 Pro | MIDI | 16 | 50001 | 852 | 832 | 20 / 1330 | 0 / 0 | 4 |
| Roland SC-88.xml | Roland SC-88 | MIDI | 16 | 50001 | 475 | 463 | 11 / 728 | 0 / 0 | 4 |
| Roland SC-8820.xml | Roland SC-8820 | MIDI | 16 | 50001 | 1330 | 1303 | 27 / 1750 | 2 / 4 | 4 |
| Sibelius 5 Choral.xml | Sibelius 5 Choral | Kontakt | 16 | 50001 | 93 | 93 | 0 / 0 | 2 / 8 | 9 |
| Sibelius 5 Essentials.xml | Sibelius 5 Essentials | Kontakt | 16 | 50001 | 207 | 191 | 16 / 475 | 10 / 28 | 11 |
| Sibelius 5 Gold eco.xml | Sibelius 5 Gold eco | Kontakt | 16 | 50001 | 104 | 103 | 1 / 111 | 1 / 2 | 6 |
| Sibelius 5 Gold.xml | Sibelius 5 Gold | Kontakt | 16 | 50001 | 104 | 103 | 1 / 111 | 1 / 2 | 6 |
| Sibelius 5 Rock and Pop.xml | Sibelius 5 Rock and Pop | Kontakt | 16 | 50001 | 131 | 112 | 19 / 1002 | 20 / 53 | 7 |
| Sibelius 5 World Music.xml | Sibelius 5 World Music | Kontakt | 16 | 50001 | 24 | 14 | 10 / 217 | 8 / 31 | 7 |
| Sibelius 6 Essentials Choral Combo.xml | Sibelius 6 Essentials Choral Combo | Sibelius | 128 | 50002 | 188 | 165 | 23 / 560 | 24 / 112 | 12 |
| Sibelius 6 Essentials.xml | Sibelius 6 Essentials | Sibelius | 128 | 50002 | 125 | 102 | 23 / 560 | 21 / 78 | 12 |
| Sibelius 6 and 7 Sounds Combo.xml | Sibelius 6 and 7 Sounds Combo | Sibelius | 128 | 50002 | 656 | 601 | 55 / 1194 | 89 / 491 | 12 |
| Sibelius 7 First Sounds.xml | Sibelius 7 First Sounds | Sibelius | 128 | 50002 | 271 | 242 | 27 / 549 | 54 / 255 | 12 |
| Sibelius 7 Sounds (Chamber).xml | Sibelius 7 Sounds (Chamber) | Sibelius | 128 | 50002 | 558 | 524 | 32 / 634 | 71 / 432 | 12 |
| Sibelius 7 Sounds (Jazz).xml | Sibelius 7 Sounds (Jazz) | Sibelius | 128 | 50002 | 557 | 525 | 32 / 634 | 77 / 535 | 12 |
| Sibelius 7 Sounds (Lite).xml | Sibelius 7 Sounds (Lite) | Sibelius | 128 | 50002 | 433 | 401 | 32 / 634 | 66 / 487 | 12 |
| Sibelius 7 Sounds Choral Combo.xml | Sibelius 7 Sounds Choral Combo | Sibelius | 128 | 50002 | 619 | 587 | 32 / 634 | 80 / 555 | 12 |
| Sibelius 7 Sounds Cloud Publishing Edition.xml | Sibelius 7 Sounds Cloud Publishing Edition | Sibelius | 128 | 50002 | 120 | 108 | 12 / 224 | 30 / 104 | 12 |
| Sibelius 7 Sounds.xml | Sibelius 7 Sounds | Sibelius | 128 | 50002 | 556 | 524 | 32 / 634 | 77 / 534 | 12 |
| Synful Orchestra.xml | Synful Orchestra | MIDI | 16 | 50001 | 93 | 93 | 0 / 0 | 1 / 1 | 5 |
| Terratec AX-50.xml | Terratec AX-50 | Kontakt | 16 | 50001 | 191 | 182 | 9 / 536 | 0 / 0 | 10 |
| VSL Ensemble Special Edition PLUS.xml | VSL Ensemble Special Edition Plus | Fixed | 16 | 50001 | 72 | 59 | 3 / 115 | 23 / 414 | 3 |
| VSL Ensemble Special Edition.xml | VSL Ensemble Special Edition | Fixed | 16 | 50001 | 66 | 59 | 3 / 115 | 15 / 116 | 3 |
| Virtual Drum Line 2.5.xml | Virtual Drumline 2.5 | Kontakt | 16 | 50001 | 238 | 77 | 161 / 3663 | 9 / 38 | 9 |
| Wallander.xml | Wallander | Fixed | 16 | 50001 | 81 | 81 | 0 / 0 | 0 / 0 | 8 |
| Xsample CE Mono (SOD).xml | Xsample Chamber Ensemble Mono (SOD) | Kontakt | 16 | 50001 | 103 | 72 | 31 / 274 | 8 / 167 | 12 |
| Xsample CE Mono Reduced (SOD).xml | Xsample Chamber Ensemble Mono Reduced (SOD) | Kontakt | 16 | 50001 | 93 | 62 | 31 / 274 | 8 / 167 | 12 |
| Xsample CE Mono Reduced.xml | Xsample Chamber Ensemble Mono Reduced | Kontakt | 16 | 50001 | 93 | 62 | 31 / 274 | 8 / 167 | 12 |
| Xsample CE Mono.xml | Xsample Chamber Ensemble Mono | Kontakt | 16 | 50001 | 103 | 72 | 31 / 274 | 8 / 167 | 12 |
| Xsample CE Stereo (SOD).xml | Xsample Chamber Ensemble Stereo (SOD) | Kontakt | 16 | 50001 | 103 | 72 | 31 / 274 | 8 / 167 | 12 |
| Xsample CE Stereo Reduced (SOD).xml | Xsample Chamber Ensemble Stereo Reduced (SOD) | Kontakt | 16 | 50001 | 93 | 62 | 31 / 274 | 8 / 167 | 12 |
| Xsample CE Stereo Reduced.xml | Xsample Chamber Ensemble Stereo Reduced | Kontakt | 16 | 50001 | 93 | 62 | 31 / 274 | 8 / 167 | 12 |
| Xsample CE Stereo.xml | Xsample Chamber Ensemble Stereo | Kontakt | 16 | 50001 | 103 | 72 | 31 / 274 | 8 / 167 | 12 |
| Yamaha XG.xml | Yamaha XG | MIDI | 16 | 50001 | 526 | 515 | 11 / 690 | 0 / 0 | 4 |

Total patches: 13435. Mechanisms: Kontakt 23, ARIA 3, MIDI 10, Sibelius 10, Fixed 3.

## Controllers

### General MIDI 2 (and General MIDI: same CC1/7/64/91/93)

| Controller | Type | CC | Binary | On/Off | Default |
|---|---|---|---|---|---|
| Modulation | undefined | 1 | false |  | 0 |
| Volume | undefined | 7 | false |  | 64 |
| Sustain | undefined | 64 | true | 127/0 | 0 |
| Reverb | undefined | 91 | false |  | 64 |
| Chorus | undefined | 93 | false |  | 0 |

Volume types: NoteOnVelocity, ModWheel (Modulation), Volume (Volume). Attack types: NoteOnVelocity, Controller102 (Controller102).

### Sibelius 7 Sounds (Sibelius Player, the bundled sample library)

| Controller | Type | CC | Binary | On/Off | Default |
|---|---|---|---|---|---|
| Modulation | Numeric | 1 | false |  | 0 |
| Volume | Numeric | 7 | false |  | 64 |
| Expression | Numeric | 11 | false |  | 64 |
| Control 20 | Numeric | 20 | false |  | 64 |
| Control 21 | Numeric | 21 | false |  | 0 |
| Control 22 | Numeric | 22 | false |  | 0 |
| Control 23 | Numeric | 23 | false |  | 10 |
| Sustain | Numeric | 64 | true | 127/0 | 0 |
| Legato | Numeric | 68 | true | 127/0 | 0 |
| Reverb | SibeliusPlayer | — | false |  | 64 |
| Chorus | SibeliusPlayer | — | false |  | 0 |
| CC 75 | Numeric | 75 | false |  | 64 |

Volume types: NoteOnVelocity, ModWheel (Modulation), Volume (Volume), Expression (Expression).

## Sound ID hierarchy

**10007 distinct Sound IDs** across all sets (+ 580 distinct SoundIDChange strings used by switches). Full list in `sound-ids.json` as `[id, number of sets]`.

A Sound ID is a dot-separated path from the general to the specific: **family.instrument[.variant…]**, e.g. `keyboard.piano.grand`, `strings.violin.ensemble`, `unpitched.drum.snare`. When the exact ID is unavailable Sibelius first searches its descendants depth-first, then the parent and its descendants, then the grandparent, and so on (Reference p.702; full rule and element-priority order in PLAYBACK.md §15). E.g. a missing `keyboard.piano.grand.bright` falls back to `keyboard.piano.grand`, then `keyboard.piano` (inferred example). Techniques and articulations are *SoundIDChange* strings: `+mute` adds an element, `-mute` removes it, `[reset]` returns to the base ID; several can combine (`-harmon +legato`). Spellings are as in the files, including one typo family `unpicthed` (5 IDs).

| Family | IDs | Second level (count) |
|---|---|---|
| `brass` | 799 | `trumpets` 236, `brass group` 167, `trombones` 149, `tubas` 135, `horns` 112 |
| `guitar` | 463 | `bass` 224, `electric` 137, `steel string` 51, `nylon string` 26, `sitar` 11, `koto` 4, `tambura` 4, `shamisen` 2, `lute` 1, `steel string2 string` 1, `steel` 1, `tsugaru` 1 |
| `keyboard` | 576 | `organ` 339, `piano` 153, `harpsichord` 60, `clavichord` 19, `celesta` 5 |
| `pitched percussion` | 383 | `metal` 252, `wood` 58, `stringed` 44, `drum` 25, `glass` 3, `stone` 1 |
| `strings` | 655 | `violin` 170, `string orchestra` 163, `violoncello` 126, `viola` 111, `contrabass` 83, `fiddle` 2 |
| `synth` | 404 | `tone` 130, `pad` 90, `sweep` 84, `lead` 70, `percussive` 17, `noise` 7, `sequence` 6 |
| `unpicthed` | 5 | `metal` 5 |
| `unpitched` | 6052 | `drum` 2952, `metal` 1554, `exotic` 746, `wood` 395, `rattle` 304, `wind` 97, `medium-high` 2, `medium-low` 1, `meta` 1 |
| `voice` | 241 | `synth` 88, `male` 62, `female` 61, `ensemble` 30 |
| `wind` | 429 | `flutes` 126, `saxophones` 125, `oboes` 60, `clarinets` 59, `bassoons` 33, `harmonica` 9, `wind group` 9, `pipes` 5, `digeridoo` 1, `melodica` 1, `pungi` 1 |

### Every keyboard.piano Sound ID

`keyboard.piano`, `keyboard.piano.electric`, `keyboard.piano.electric.2`, `keyboard.piano.electric.60's`, `keyboard.piano.electric.60s`, `keyboard.piano.electric.fm`, `keyboard.piano.electric.fm.+analog`, `keyboard.piano.electric.fm.auto pan`, `keyboard.piano.electric.fm.bright`, `keyboard.piano.electric.fm.chorus`, `keyboard.piano.electric.fm.crystal`, `keyboard.piano.electric.fm.crystal.hollow`, `keyboard.piano.electric.fm.delicate`, `keyboard.piano.electric.fm.detuned`, `keyboard.piano.electric.fm.hard`, `keyboard.piano.electric.fm.koto`, `keyboard.piano.electric.fm.legend`, `keyboard.piano.electric.fm.phase`, `keyboard.piano.electric.fm.phaser`, `keyboard.piano.electric.fm.sa`, `keyboard.piano.electric.fm.soft`, `keyboard.piano.electric.fm.soft.detuned`, `keyboard.piano.electric.fm.wah wah`, `keyboard.piano.electric.fm.wide`, `keyboard.piano.electric.grand`, `keyboard.piano.electric.grand.2`, `keyboard.piano.electric.grand.blend`, `keyboard.piano.electric.grand.dx`, `keyboard.piano.electric.grand.stage`, `keyboard.piano.electric.grand.synth`, `keyboard.piano.electric.grand.synth.2`, `keyboard.piano.electric.grand.wide`, `keyboard.piano.electric.grand.wide.echoes`, `keyboard.piano.electric.overdriven`, `keyboard.piano.electric.overdriven.60's`, `keyboard.piano.electric.overdriven.chorus.2`, `keyboard.piano.electric.overdriven.detuned`, `keyboard.piano.electric.overdriven.distortion`, `keyboard.piano.electric.overdriven.mellow`, `keyboard.piano.electric.overdriven.phase`, `keyboard.piano.electric.overdriven.velocity mix`, `keyboard.piano.electric.rhodes`, `keyboard.piano.electric.rhodes.blend`, `keyboard.piano.electric.rhodes.digital`, `keyboard.piano.electric.rhodes.digital.mellow`, `keyboard.piano.electric.rhodes.digital.spaced`, `keyboard.piano.electric.rhodes.mk80`, `keyboard.piano.electric.rhodes.mk80.phaser`, `keyboard.piano.electric.rhodes.octa`, `keyboard.piano.electric.rhodes.octa.octave`, `keyboard.piano.electric.rhodes.psycho`, `keyboard.piano.electric.rhodes.psycho.8vb`, `keyboard.piano.electric.rhodes.sa`, `keyboard.piano.electric.rhodes.sa.8vb`, `keyboard.piano.electric.rhodes.sa.treble`, `keyboard.piano.electric.rhodes.tremolo`, `keyboard.piano.electric.rhodes.with synth strings`, `keyboard.piano.electric.stage`, `keyboard.piano.electric.stage.2`, `keyboard.piano.electric.stage.autopan`, `keyboard.piano.electric.stage.blend`, `keyboard.piano.electric.stage.chorus`, `keyboard.piano.electric.stage.detuned`, `keyboard.piano.electric.stage.digital`, `keyboard.piano.electric.stage.digital.mellow`, `keyboard.piano.electric.stage.digital.spaced`, `keyboard.piano.electric.stage.distortion`, `keyboard.piano.electric.stage.hard`, `keyboard.piano.electric.stage.legend`, `keyboard.piano.electric.stage.mk80`, `keyboard.piano.electric.stage.mk80.phaser`, `keyboard.piano.electric.stage.mute`, `keyboard.piano.electric.stage.octa`, `keyboard.piano.electric.stage.octa.octave`, `keyboard.piano.electric.stage.phase`, `keyboard.piano.electric.stage.phaser`, `keyboard.piano.electric.stage.psycho`, `keyboard.piano.electric.stage.psycho.8vb`, `keyboard.piano.electric.stage.sa`, `keyboard.piano.electric.stage.sa.8vb`, `keyboard.piano.electric.stage.sa.treble`, `keyboard.piano.electric.stage.soft`, `keyboard.piano.electric.stage.suitcase`, `keyboard.piano.electric.stage.suitcase.2`, `keyboard.piano.electric.stage.tremolo`, `keyboard.piano.electric.stage.velocity mix`, `keyboard.piano.electric.stage.vx`, `keyboard.piano.electric.stage.vx.2`, `keyboard.piano.electric.stage.with synth strings`, `keyboard.piano.electric.upright.mellow`, `keyboard.piano.electric.waterhodes`, `keyboard.piano.electric.waterhodes.8vb`, `keyboard.piano.electric.west coast`, `keyboard.piano.electric.west coast.with strings`, `keyboard.piano.grand`, `keyboard.piano.grand.2`, `keyboard.piano.grand.bechstein`, `keyboard.piano.grand.bright`, `keyboard.piano.grand.bright.2`, `keyboard.piano.grand.bright.dance`, `keyboard.piano.grand.bright.hard`, `keyboard.piano.grand.bright.power`, `keyboard.piano.grand.bright.rock`, `keyboard.piano.grand.bright.wide`, `keyboard.piano.grand.bright.wide.rock`, `keyboard.piano.grand.dark`, `keyboard.piano.grand.midi`, `keyboard.piano.grand.mild`, `keyboard.piano.grand.mild.wide`, `keyboard.piano.grand.pop.bright`, `keyboard.piano.grand.pop.bright.wide`, `keyboard.piano.grand.steinway`, `keyboard.piano.grand.steinway.2`, `keyboard.piano.grand.steinway.8vb`, `keyboard.piano.grand.steinway.duo`, `keyboard.piano.grand.steinway.duo.2`, `keyboard.piano.grand.steinway.jazz`, `keyboard.piano.grand.strings`, `keyboard.piano.grand.strings.dream`, `keyboard.piano.grand.wide`, `keyboard.piano.grand.with strings`, `keyboard.piano.synth.atmosphere`, `keyboard.piano.synth.atmosphere.2`, `keyboard.piano.synth.atmosphere.bright`, `keyboard.piano.synth.atmosphere.chiff`, `keyboard.piano.synth.atmosphere.fantasia`, `keyboard.piano.synth.atmosphere.new age`, `keyboard.piano.synth.atmosphere.nylon`, `keyboard.piano.synth.atmosphere.nylon.harp`, `keyboard.piano.synth.atmosphere.nylon.harp.with voice`, `keyboard.piano.synth.atmosphere.pad`, `keyboard.piano.synth.atmosphere.planet`, `keyboard.piano.synth.atmosphere.soft`, `keyboard.piano.synth.atmosphere.warm`, `keyboard.piano.synth.fantasia`, `keyboard.piano.synth.fantasia.2`, `keyboard.piano.synth.fantasia.3`, `keyboard.piano.synth.fantasia.4`, `keyboard.piano.synth.fantasia.fifths`, `keyboard.piano.synth.new age`, `keyboard.piano.synth.new age.fantasy`, `keyboard.piano.toy`, `keyboard.piano.upright`, `keyboard.piano.upright.2`, `keyboard.piano.upright.64 voice`, `keyboard.piano.upright.64 voice.2`, `keyboard.piano.upright.dark`, `keyboard.piano.upright.honky-tonk`, `keyboard.piano.upright.honky-tonk.2`, `keyboard.piano.upright.honky-tonk.wide`, `keyboard.piano.upright.metallic`, `keyboard.piano.upright.una corda`, `keyboard.piano.upright.wide`

### Articulation / technique vocabulary used in SoundIDChange

194 distinct elements (first dot-segment after +/-): ` buzz`, ` damp`, ` double`, ` dry`, ` mute`, ` non vibrato`, ` sustain`, ` vibrato`, `1 3/5'`, `16'`, `2 2/3'`, `2 players`, `2'`, `3 players`, `4 players`, `4'`, `5 players`, `6 players`, `7 players`, `8 players`, `8'`, `[reset]`, `accent`, `ah`, `air-noise`, `alto`, `artifical_harmonic`, `baritone`, `bartok`, `bass`, `basset-horn`, `birch`, `bisbigliando`, `blow-noise`, `body`, `bow`, `bowed`, `bridge`, `brush`, `buzz`, `cancel`, `center`, `chat-whistle`, `chorus`, `clarinet`, `closed`, `col legno`, `contra alto`, `contrabass`, `crow-on-reed`, `cup`, `damp`, `dead`, `deads`, `delay`, `descant`, `detache`, `diapason`, `distortion`, `doit`, `down`, `downbow`, `dry`, `ee`, `effects`, `ensemble`, `fall`, `finger`, `flange`, `flute`, `flutter-tongue`, `fp`, `free-gliss`, `full`, `gagliano`, `gestopft`, `gliss`, `glissando`, `great`, `great bass`, `growl`, `guarneri`, `hammers`, `hard-mallets`, `harmon`, `harmonic`, `harmonica`, `harmonics`, `heckelphone`, `helicopter`, `key-noises`, `kiss`, `left`, `legato`, `lute`, `lute-stop`, `marcato`, `marching`, `martele`, `melodica`, `mixture`, `motor on`, `multiphonic`, `mute`, `non vibrato`, `nylon string`, `only`, `oo`, `open string`, `overdrive`, `p`, `pedal-trill`, `phase`, `pizzicato`, `plastic-mallets`, `plop`, `plucked`, `portamento`, `portato`, `regular`, `rep`, `reset`, `ricochet`, `right`, `rim`, `roll`, `rosin`, `s-noise`, `scoop`, `scratch`, `scroll`, `secco`, `sforzato`, `shout`, `slap`, `slap-tongue`, `slide`, `snap`, `snare`, `soft mallets`, `soft-mallets`, `solo`, `soprano`, `spiccato`, `spike`, `staccatissimo`, `staccato`, `standard-mallets`, `sticks`, `stradivarius`, `stringholder`, `stroke`, `strokes fx`, `sul ponticello`, `sul tasto`, `sulponticello`, `sustain`, `synth`, `tailpiece`, `tenor`, `tenuto`, `tone A`, `tone B`, `tone C`, `tone D`, `tone F`, `tone F var`, `tone G`, `tone G# high`, `tone G# low`, `treble`, `tremolo`, `triangle-mallets`, `trill`, `trombone`, `tutti`, `up`, `upbow`, `various`, `vibrato`, `viola`, `violin`, `violoncello`, `viols`, `voice 1`, `voice 2`, `water`, `whammy`, `whistle-tone`, `wiped`, `with hand`, `wood mallets`, `xylophon-mallets`

## General MIDI 2 — complete

Exact from GeneralMIDI2.xml: 316 patches. Melodic patches use bank MSB 121 (LSB = variation 0–9) on every channel except 10; drum kits use bank MSB 120 on channel 10. Program numbers are 1-based. 12 patches with bank 0/0 are listed too (as in the file).

| # | Patch | Program | Bank MSB | Bank LSB | Sound ID / drum map |
|---|---|---|---|---|---|
| 1 | Standard Set 1 | 1 | 120 | 0 | `drumMap:GM` |
| 2 | Room Set | 9 | 120 | 0 | `drumMap:Room Set` |
| 3 | Power Set | 17 | 120 | 0 | `drumMap:Power Set` |
| 4 | Electronic Set | 25 | 120 | 0 | `drumMap:Electronic Set` |
| 5 | Analog Set | 26 | 120 | 0 | `drumMap:Analog Set` |
| 6 | Jazz Set | 33 | 120 | 0 | `drumMap:Jazz Set` |
| 7 | Brush Set | 41 | 120 | 0 | `drumMap:Brush Set` |
| 8 | Orchestra Set | 49 | 120 | 0 | `drumMap:Orchestra Set` |
| 9 | SFX Set | 57 | 120 | 0 | `drumMap:SFX Set` |
| 10 | Acoustic Grand Piano | 1 | 121 | 0 | `keyboard.piano.grand` |
| 11 | Bright Acoustic Piano | 2 | 121 | 0 | `keyboard.piano.grand.bright` |
| 12 | Electric Grand Piano | 3 | 121 | 0 | `keyboard.piano.electric.grand` |
| 13 | Honky-tonk Piano | 4 | 121 | 0 | `keyboard.piano.upright.honky-tonk` |
| 14 | Electric Piano 1 | 5 | 121 | 0 | `keyboard.piano.electric.overdriven` |
| 15 | Electric Piano 2 | 6 | 121 | 0 | `keyboard.piano.electric.stage` |
| 16 | Harpsichord | 7 | 121 | 0 | `keyboard.harpsichord.8'` |
| 17 | Clavi | 8 | 121 | 0 | `keyboard.clavichord` |
| 18 | Celesta | 9 | 121 | 0 | `keyboard.celesta` |
| 19 | Glockenspiel | 10 | 121 | 0 | `pitched percussion.metal.glockenspiel` |
| 20 | Music Box | 11 | 121 | 0 | `pitched percussion.metal.music box` |
| 21 | Vibraphone | 12 | 121 | 0 | `pitched percussion.metal.vibraphone` |
| 22 | Marimba | 13 | 121 | 0 | `pitched percussion.wood.marimba` |
| 23 | Xylophone | 14 | 121 | 0 | `pitched percussion.wood.xylophone` |
| 24 | Tubular Bells | 15 | 121 | 0 | `pitched percussion.metal.bells.tubular bells` |
| 25 | Dulcimer | 16 | 121 | 0 | `pitched percussion.stringed.hammer dulcimer` |
| 26 | Drawbar Organ | 17 | 121 | 0 | `keyboard.organ.drawbar` |
| 27 | Percussive Organ | 18 | 121 | 0 | `keyboard.organ.drawbar.percussive` |
| 28 | Rock Organ | 19 | 121 | 0 | `keyboard.organ.drawbar.with rotary speaker` |
| 29 | Church Organ | 20 | 121 | 0 | `keyboard.organ.pipe` |
| 30 | Reed Organ | 21 | 121 | 0 | `keyboard.organ.reed` |
| 31 | Accordion | 22 | 121 | 0 | `keyboard.organ.reed.accordion` |
| 32 | Harmonica | 23 | 121 | 0 | `wind.harmonica` |
| 33 | Tango Accordion | 24 | 121 | 0 | `keyboard.organ.reed.accordion.tango` |
| 34 | Acoustic Guitar (nylon) | 25 | 121 | 0 | `guitar.nylon string` |
| 35 | Acoustic Guitar (steel) | 26 | 121 | 0 | `guitar.steel string` |
| 36 | Electric Guitar (jazz) | 27 | 121 | 0 | `guitar.electric.jazz` |
| 37 | Electric Guitar (jazz muted) | 29 | 121 | 0 | `guitar.electric.jazz.mute` |
| 38 | Electric Guitar (clean) | 28 | 121 | 0 | `guitar.electric` |
| 39 | Electric Guitar (muted) | 29 | 121 | 0 | `guitar.electric.mute` |
| 40 | Electric Guitar (harmonics) | 32 | 121 | 0 | `guitar.electric.harmonic` |
| 41 | Overdriven Guitar | 30 | 121 | 0 | `guitar.electric.overdrive` |
| 42 | Guitar Harmonics overdrive | 32 | 121 | 0 | `guitar.electric.overdrive.harmonic` |
| 43 | Distortion Guitar | 31 | 121 | 0 | `guitar.electric.distortion` |
| 44 | Guitar Harmonics | 32 | 121 | 0 | `guitar.electric.distortion.harmonic` |
| 45 | Acoustic Bass | 33 | 121 | 0 | `guitar.bass.acoustic` |
| 46 | Electric Bass (finger) | 34 | 121 | 0 | `guitar.bass.electric.finger` |
| 47 | Electric Bass (pick) | 35 | 121 | 0 | `guitar.bass.electric.pick` |
| 48 | Fretless Bass | 36 | 121 | 0 | `guitar.bass.electric.fretless` |
| 49 | Slap Bass 1 | 37 | 121 | 0 | `guitar.bass.electric.slap` |
| 50 | Slap Bass 2 | 38 | 121 | 0 | `guitar.bass.electric.pop` |
| 51 | Synth Bass 1 | 39 | 121 | 0 | `guitar.bass.synth` |
| 52 | Synth Bass 2 | 40 | 121 | 0 | `guitar.bass.synth.2` |
| 53 | Violin | 41 | 121 | 0 | `strings.violin` |
| 54 | Violin 1 | 49 | 121 | 0 | `strings.violin.ensemble` |
| 55 | Violin tremolo | 45 | 121 | 0 | `strings.violin.tremolo.unmeasured` |
| 56 | Violin pizzicato | 46 | 121 | 0 | `strings.violin.pizzicato` |
| 57 | Tremolo Strings | 45 | 121 | 0 | `strings.violin.ensemble.tremolo.unmeasured` |
| 58 | Pizzicato Strings | 46 | 121 | 0 | `strings.violin.pizzicato.ensemble` |
| 59 | Viola | 42 | 121 | 0 | `strings.viola` |
| 60 | Viola tremolo | 45 | 121 | 0 | `strings.viola.tremolo.unmeasured` |
| 61 | Viola pizzicato | 46 | 121 | 0 | `strings.viola.pizzicato` |
| 62 | Viola ensemble | 49 | 121 | 0 | `strings.viola.ensemble` |
| 63 | Viola ensemble tremolo | 45 | 121 | 0 | `strings.viola.ensemble.tremolo.unmeasured` |
| 64 | Viola ensemble pizzicato | 46 | 121 | 0 | `strings.viola.pizzicato.ensemble` |
| 65 | Cello | 43 | 121 | 0 | `strings.violoncello` |
| 66 | Cello tremolo | 45 | 121 | 0 | `strings.violoncello.tremolo.unmeasured` |
| 67 | Cello pizzicato | 46 | 121 | 0 | `strings.violoncello.pizzicato` |
| 68 | Cello ensemble | 49 | 121 | 0 | `strings.violoncello.ensemble` |
| 69 | Cello ensemble tremolo | 45 | 121 | 0 | `strings.violoncello.ensemble.tremolo.unmeasured` |
| 70 | Cello ensemble pizzicato | 46 | 121 | 0 | `strings.violoncello.pizzicato.ensemble` |
| 71 | Contrabass | 44 | 121 | 0 | `strings.contrabass` |
| 72 | Contrabass tremolo | 45 | 121 | 0 | `strings.contrabass.tremolo.unmeasured` |
| 73 | Contrabass pizzicato | 46 | 121 | 0 | `strings.contrabass.pizzicato` |
| 74 | Contrabass ensemble | 49 | 121 | 0 | `strings.contrabass.ensemble` |
| 75 | Contrabass ensemble tremolo | 45 | 121 | 0 | `strings.contrabass.ensemble.tremolo.unmeasured` |
| 76 | Contrabass ensemble pizzicato | 46 | 121 | 0 | `strings.contrabass.pizzicato.ensemble` |
| 77 | Orchestral Harp | 47 | 121 | 0 | `pitched percussion.stringed.harp` |
| 78 | Timpani | 48 | 121 | 0 | `pitched percussion.drum.timpani` |
| 79 | String Ensemble 1 | 49 | 121 | 0 | `strings.string orchestra` |
| 80 | String Ensemble 1 tremolo | 45 | 121 | 0 | `strings.string orchestra.tremolo.unmeasured` |
| 81 | String Ensemble 1 pizzicato | 46 | 121 | 0 | `strings.string orchestra.pizzicato` |
| 82 | String Ensemble 2 | 50 | 121 | 0 | `strings.string orchestra.lush` |
| 83 | String Ensemble 2 tremolo | 45 | 121 | 0 | `strings.string orchestra.lush.tremolo.unmeasured` |
| 84 | String Ensemble 2 pizzicato | 46 | 121 | 0 | `strings.string orchestra.lush.pizzicato` |
| 85 | SynthStrings 1 | 51 | 121 | 0 | `strings.string orchestra.synth` |
| 86 | SynthStrings 2 | 52 | 121 | 0 | `strings.string orchestra.synth.2` |
| 87 | Choir Aahs | 53 | 121 | 0 | `voice.ensemble.ah` |
| 88 | Solo Soprano | 53 | 0 | 0 | `voice.female.soprano.ah` |
| 89 | Soprano Ensemble | 53 | 0 | 0 | `voice.female.soprano.ensemble.ah` |
| 90 | Solo Alto | 53 | 0 | 0 | `voice.female.alto.ah` |
| 91 | Alto Ensemble | 53 | 0 | 0 | `voice.female.alto.ensemble.ah` |
| 92 | Solo Tenor | 53 | 0 | 0 | `voice.male.tenor.ah` |
| 93 | Tenor Ensemble | 53 | 0 | 0 | `voice.male.tenor.ensemble.ah` |
| 94 | Solo Baritone | 53 | 0 | 0 | `voice.male.baritone.ah` |
| 95 | Baritone Ensemble | 53 | 0 | 0 | `voice.male.baritone.ensemble.ah` |
| 96 | Solo Bass | 53 | 0 | 0 | `voice.male.bass.ah` |
| 97 | Bass Ensemble | 53 | 0 | 0 | `voice.male.bass.ensemble.ah` |
| 98 | Solo Treble | 53 | 0 | 0 | `voice.male.soprano.ah` |
| 99 | Treble Ensemble | 53 | 0 | 0 | `voice.male.soprano.ensemble.ah` |
| 100 | Voice Oohs | 54 | 121 | 0 | `voice.synth.ensemble.doo` |
| 101 | Synth Voice | 55 | 121 | 0 | `voice.ensemble.oo` |
| 102 | Orchestra Hit | 56 | 121 | 0 | `brass.brass group.synth.orchestra hit` |
| 103 | Trumpet | 57 | 121 | 0 | `brass.trumpets.trumpet` |
| 104 | Trombone | 58 | 121 | 0 | `brass.trombones.tenor` |
| 105 | Trombone muted | 60 | 121 | 0 | `brass.trombones.tenor.mute` |
| 106 | Tuba | 59 | 121 | 0 | `brass.tubas.tuba` |
| 107 | Tuba muted | 60 | 121 | 0 | `brass.tubas.tuba.mute` |
| 108 | Muted Trumpet | 60 | 121 | 0 | `brass.trumpets.trumpet.mute` |
| 109 | French Horn | 61 | 121 | 0 | `brass.horns.french horn` |
| 110 | French Horn muted | 60 | 121 | 0 | `brass.horns.french horn.mute` |
| 111 | Brass Section | 62 | 121 | 0 | `brass.brass group` |
| 112 | Synth Brass 1 | 63 | 121 | 0 | `brass.brass group.synth` |
| 113 | Synth Brass 2 | 64 | 121 | 0 | `brass.brass group.synth.2` |
| 114 | Soprano Sax | 65 | 121 | 0 | `wind.saxophones.soprano` |
| 115 | Alto Sax | 66 | 121 | 0 | `wind.saxophones.alto` |
| 116 | Tenor Sax | 67 | 121 | 0 | `wind.saxophones.tenor` |
| 117 | Baritone Sax | 68 | 121 | 0 | `wind.saxophones.baritone` |
| 118 | Oboe | 69 | 121 | 0 | `wind.oboes.oboe` |
| 119 | English Horn | 70 | 121 | 0 | `wind.oboes.english horn` |
| 120 | Bassoon | 71 | 121 | 0 | `wind.bassoons.bassoon` |
| 121 | Clarinet | 72 | 121 | 0 | `wind.clarinets.clarinet` |
| 122 | Piccolo | 73 | 121 | 0 | `wind.flutes.flute.piccolo` |
| 123 | Flute | 74 | 121 | 0 | `wind.flutes.flute` |
| 124 | Recorder | 75 | 121 | 0 | `wind.flutes.recorder.descant` |
| 125 | Pan Flute | 76 | 121 | 0 | `wind.flutes.breathy.pan pipe` |
| 126 | Blown Bottle | 77 | 121 | 0 | `wind.flutes.breathy.blown bottle` |
| 127 | Shakuhachi | 78 | 121 | 0 | `wind.flutes.breathy.shakuhachi` |
| 128 | Whistle | 79 | 121 | 0 | `wind.flutes.breathy.whistling` |
| 129 | Ocarina | 80 | 121 | 0 | `wind.flutes.breathy.ocarina` |
| 130 | Lead 1 (square) | 81 | 121 | 0 | `synth.tone.thin.square` |
| 131 | Lead 2 (sawtooth) | 82 | 121 | 0 | `synth.tone.fat.sawtooth` |
| 132 | Lead 3 (calliope) | 83 | 121 | 0 | `wind.flutes.flute.ensemble.synth.calliope` |
| 133 | Lead 4 (chiff) | 84 | 121 | 0 | `guitar.electric.synth.chiff` |
| 134 | Lead 5 (charang) | 85 | 121 | 0 | `guitar.electric.synth.charang` |
| 135 | Lead 6 (voice) | 86 | 121 | 0 | `voice.synth.ensemble.oo` |
| 136 | Lead 7 (fifths) | 87 | 121 | 0 | `brass.brass group.synth.fifths` |
| 137 | Lead 8 (bass + lead) | 88 | 121 | 0 | `guitar.bass.synth.bass+lead` |
| 138 | Pad 1 (new age) | 89 | 121 | 0 | `keyboard.piano.synth.new age` |
| 139 | Pad 2 (warm) | 90 | 121 | 0 | `synth.pad.warm.static` |
| 140 | Pad 3 (polysynth) | 91 | 121 | 0 | `brass.brass group.synth.polysynth` |
| 141 | Pad 4 (choir) | 92 | 121 | 0 | `voice.synth.ensemble.ah` |
| 142 | Pad 5 (bowed) | 93 | 121 | 0 | `synth.pad.warm.static.bowed` |
| 143 | Pad 6 (metallic) | 94 | 121 | 0 | `synth.pad.bright.metallic.shimmering` |
| 144 | Pad 7 (halo) | 95 | 121 | 0 | `voice.synth.ensemble.ah.halo` |
| 145 | Pad 8 (sweep) | 96 | 121 | 0 | `synth.sweep` |
| 146 | FX 1 (rain) | 97 | 121 | 0 | `synth.sweep.rain` |
| 147 | FX 2 (Soundtrack) | 98 | 121 | 0 | `synth.sweep.soundtrack` |
| 148 | FX 3 (crystal) | 99 | 121 | 0 | `pitched percussion.metal.bells.synth.crystal` |
| 149 | FX 4 (atmosphere) | 100 | 121 | 0 | `keyboard.piano.synth.atmosphere` |
| 150 | FX 5 (brightness) | 101 | 121 | 0 | `voice.synth.ensemble.ah.brightness` |
| 151 | FX 6 (goblins) | 102 | 121 | 0 | `synth.sweep.goblins` |
| 152 | FX 7 (echoes) | 103 | 121 | 0 | `voice.synth.ensemble.ah.echoes` |
| 153 | FX 8 (sci-fi) | 104 | 121 | 0 | `synth.pad.bright.static.sci-fi` |
| 154 | Sitar | 105 | 121 | 0 | `guitar.sitar` |
| 155 | Banjo | 106 | 121 | 0 | `guitar.steel string.banjo` |
| 156 | Shamisen | 107 | 121 | 0 | `guitar.shamisen` |
| 157 | Koto | 108 | 121 | 0 | `guitar.koto` |
| 158 | Kalimba | 109 | 121 | 0 | `pitched percussion.wood.kalimba` |
| 159 | Bag pipe | 110 | 121 | 0 | `wind.pipes.bagpipes` |
| 160 | Fiddle | 111 | 121 | 0 | `strings.fiddle` |
| 161 | Shanai | 112 | 121 | 0 | `wind.oboes.shanai` |
| 162 | Tinkle Bell | 113 | 121 | 0 | `pitched percussion.metal.bells.tinkle bells` |
| 163 | Agogo | 114 | 121 | 0 | `pitched percussion.metal.bells.agogo` |
| 164 | Steel Drums | 115 | 121 | 0 | `pitched percussion.metal.steel drums` |
| 165 | Woodblock | 116 | 121 | 0 | `pitched percussion.wood.woodblocks` |
| 166 | Taiko Drum | 117 | 121 | 0 | `pitched percussion.drum.taiko` |
| 167 | Melodic Tom | 118 | 121 | 0 | `pitched percussion.drum.tom-tom` |
| 168 | Synth Drum | 119 | 121 | 0 | `pitched percussion.drum.tom-tom.2` |
| 169 | Reverse Cymbal | 120 | 121 | 0 | `unpitched.metal.cymbal.reverse` |
| 170 | Guitar Fret Noise | 121 | 121 | 0 | `unpitched.exotic.guitar fret noise` |
| 171 | Breath Noise | 122 | 121 | 0 | `unpitched.exotic.breath noise` |
| 172 | Seashore | 123 | 121 | 0 | `unpitched.exotic.seashore` |
| 173 | Bird Tweet | 124 | 121 | 0 | `unpitched.exotic.bird tweet` |
| 174 | Telephone Ring | 125 | 121 | 0 | `unpitched.exotic.telephone ring` |
| 175 | Helicopter | 126 | 121 | 0 | `unpitched.exotic.helicopter` |
| 176 | Applause | 127 | 121 | 0 | `unpitched.exotic.applause` |
| 177 | Gunshot | 128 | 121 | 0 | `unpitched.exotic.gunshot` |
| 178 | Acoustic Grand Piano (wide) | 1 | 121 | 1 | `keyboard.piano.grand.wide` |
| 179 | Bright Acoustic Grand (wide) | 2 | 121 | 1 | `keyboard.piano.grand.bright.wide` |
| 180 | Electric Grand Piano (wide) | 3 | 121 | 1 | `keyboard.piano.electric.grand.wide` |
| 181 | Honky-tonk Piano (wide) | 4 | 121 | 1 | `keyboard.piano.upright.honky-tonk.wide` |
| 182 | Detuned Electric Piano 1 | 5 | 121 | 1 | `keyboard.piano.electric.overdriven.detuned` |
| 183 | Detuned Electric Piano 2 | 6 | 121 | 1 | `keyboard.piano.electric.stage.detuned` |
| 184 | Harpsichord (octave mix) | 7 | 121 | 1 | `keyboard.harpsichord.8'.+8'` |
| 185 | Pulse Clavi | 8 | 121 | 1 | `keyboard.clavichord.pulse` |
| 186 | Vibraphone (wide) | 12 | 121 | 1 | `pitched percussion.metal.vibraphone.wide` |
| 187 | Marimba (wide) | 13 | 121 | 1 | `pitched percussion.wood.marimba.wide` |
| 188 | Church Bell | 15 | 121 | 1 | `pitched percussion.metal.bells.church bells` |
| 189 | Detuned Drawbar Organ | 17 | 121 | 1 | `keyboard.organ.drawbar.detuned` |
| 190 | Detuned Percussive Organ | 18 | 121 | 1 | `keyboard.organ.drawbar.percussive.detuned` |
| 191 | Church Organ (octave mix) | 20 | 121 | 1 | `keyboard.organ.pipe.8'` |
| 192 | Puff Organ | 21 | 121 | 1 | `wind.flutes.breathy.puff organ` |
| 193 | Accordion 2 | 22 | 121 | 1 | `keyboard.organ.reed.accordion.2` |
| 194 | Ukelele | 25 | 121 | 1 | `guitar.nylon string.ukulele` |
| 195 | 12-String Guitar | 26 | 121 | 1 | `guitar.steel string2 string` |
| 196 | Electric Guitar (pedal steel) | 27 | 121 | 1 | `guitar.electric.jazz.pedal steel` |
| 197 | Electric Guitar (detuned clean) | 28 | 121 | 1 | `guitar.electric.detuned` |
| 198 | Electric Guitar (funky cutting) | 29 | 121 | 1 | `guitar.electric.mute.funky cutting` |
| 199 | Guitar Pinch | 30 | 121 | 1 | `guitar.electric.distortion.pinch` |
| 200 | Distortion Guitar (with feedback) | 31 | 121 | 1 | `guitar.electric.distortion.feedback` |
| 201 | Guitar Feedback | 32 | 121 | 1 | `guitar.electric.feedback` |
| 202 | Finger Slap Bass | 34 | 121 | 1 | `guitar.bass.electric.slap.finger` |
| 203 | Synth Bass (warm) | 39 | 121 | 1 | `guitar.bass.synth.warm` |
| 204 | Synth Bass 4 (attack) | 40 | 121 | 1 | `guitar.bass.synth.attack` |
| 205 | Violin (slow attack) | 41 | 121 | 1 | `strings.violin.slow` |
| 206 | Violin (slow attack) tremolo | 45 | 121 | 0 | `strings.violin.tremolo.unmeasured.slow` |
| 207 | Violin (slow attack) pizzicato | 46 | 121 | 0 | `strings.violin.pizzicato.slow` |
| 208 | Yang Chin | 47 | 121 | 1 | `pitched percussion.stringed.hammer dulcimer.yang chin` |
| 209 | Strings and Brass | 49 | 121 | 1 | `strings.string orchestra.strings and brass` |
| 210 | SynthStrings 3 | 51 | 121 | 1 | `strings.string orchestra.synth.3` |
| 211 | Choir Aahs 2 | 53 | 121 | 1 | `voice.ensemble.ah.2` |
| 212 | Humming | 54 | 121 | 1 | `voice.synth.ensemble.mm` |
| 213 | Analog Voice | 55 | 121 | 1 | `voice.synth.aw` |
| 214 | Bass Hit Plus | 56 | 121 | 1 | `brass.brass group.synth.orchestra hit.bass` |
| 215 | Dark Trumpet Soft | 57 | 121 | 1 | `brass.trumpets.trumpet.soft` |
| 216 | Trombone 2 | 58 | 121 | 1 | `brass.trombones.tenor.2` |
| 217 | Muted Trumpet 2 | 60 | 121 | 1 | `brass.trumpets.trumpet.mute.2` |
| 218 | French Horn 2 (warm) | 61 | 121 | 1 | `brass.horns.french horn.warm` |
| 219 | Brass Section 2 (octave mix) | 62 | 121 | 1 | `brass.brass group.2` |
| 220 | Synth Brass 3 | 63 | 121 | 1 | `brass.brass group.synth.3` |
| 221 | Synth Brass 4 | 64 | 121 | 1 | `brass.brass group.synth.4` |
| 222 | Lead 1a (square 2) | 81 | 121 | 1 | `synth.tone.thin.square.2` |
| 223 | Lead 2a (sawtooth 2) | 82 | 121 | 1 | `synth.tone.fat.sawtooth.2` |
| 224 | Lead 5a (wire lead) | 85 | 121 | 1 | `synth.lead.hard.static.wire` |
| 225 | Lead 8a (soft wrl) | 88 | 121 | 1 | `guitar.bass.synth.soft whirl` |
| 226 | Pad 2a (sine pad) | 90 | 121 | 1 | `synth.tone.pure.sine.pad` |
| 227 | Pad 4a (itopia) | 92 | 121 | 1 | `voice.synth.ensemble.ah.itopia` |
| 228 | FX 3a (synth mallet) | 99 | 121 | 1 | `synth.percussive.metal` |
| 229 | FX 7a (echo bell) | 103 | 121 | 1 | `pitched percussion.metal.bells.synth.echo` |
| 230 | Sitar 2 (bend) | 105 | 121 | 1 | `guitar.sitar.bend` |
| 231 | Taisho Koto | 108 | 121 | 1 | `guitar.koto.taisho` |
| 232 | Castanets | 116 | 121 | 1 | `pitched percussion.wood.castanets` |
| 233 | Concert Bass Drum | 117 | 121 | 1 | `pitched percussion.drum.bass drum.concert` |
| 234 | Melodic Tom 2 (power) | 118 | 121 | 1 | `pitched percussion.drum.tom-tom.power` |
| 235 | Rhythm Box Tom | 119 | 121 | 1 | `pitched percussion.drum.tom-tom.synth` |
| 236 | Guitar Cutting Noise | 121 | 121 | 1 | `unpitched.exotic.guitar cutting noise` |
| 237 | Flute Key Click | 122 | 121 | 1 | `unpitched.exotic.flute key click` |
| 238 | Rain | 123 | 121 | 1 | `unpitched.exotic.rain` |
| 239 | Dog | 124 | 121 | 1 | `unpitched.exotic.dog` |
| 240 | Telephone Ring 2 | 125 | 121 | 1 | `unpitched.exotic.telephone ring.2` |
| 241 | Car Engine | 126 | 121 | 1 | `unpitched.exotic.car.engine` |
| 242 | Laughing | 127 | 121 | 1 | `unpitched.exotic.laughing` |
| 243 | Machine Gun | 128 | 121 | 1 | `unpitched.exotic.machine gun` |
| 244 | Acoustic Grand Piano (dark) | 1 | 121 | 2 | `keyboard.piano.grand.dark` |
| 245 | Electric Piano 1 (velocity mix) | 5 | 121 | 2 | `keyboard.piano.electric.overdriven.velocity mix` |
| 246 | Electric Piano 2 (velocity mix) | 6 | 121 | 2 | `keyboard.piano.electric.stage.velocity mix` |
| 247 | Harpsichord (wide) | 7 | 121 | 2 | `keyboard.harpsichord.wide` |
| 248 | Carillon | 15 | 121 | 2 | `pitched percussion.metal.bells.carillon` |
| 249 | Italian 60's Organ | 17 | 121 | 2 | `keyboard.organ.drawbar.60's` |
| 250 | Percussive Organ 2 | 18 | 121 | 2 | `keyboard.organ.drawbar.percussive.2` |
| 251 | Detuned Church Organ | 20 | 121 | 2 | `keyboard.organ.pipe.full.detuned` |
| 252 | Acoustic Guitar (nylon + key off) | 25 | 121 | 2 | `guitar.nylon string.with key off` |
| 253 | Mandolin | 26 | 121 | 2 | `guitar.steel string.mandolin` |
| 254 | Mid Tone Guitar | 28 | 121 | 2 | `guitar.electric.mid tone` |
| 255 | Mid Tone Guitar (muted) | 29 | 121 | 0 | `guitar.electric.mid tone.mute` |
| 256 | Mid Tone Guitar (harmonics) | 32 | 121 | 0 | `guitar.electric.mid tone.harmonic` |
| 257 | Electric Guitar (muted velo-sw) | 29 | 121 | 2 | `guitar.electric.mute.velocity switch` |
| 258 | Electric Guitar (muted velo-sw) muted | 29 | 121 | 0 | `guitar.electric.mute.velocity switch.2` |
| 259 | Electric Guitar (muted velo-sw) harmonics | 32 | 121 | 0 | `guitar.electric.harmonic.mute.velocity switch` |
| 260 | Distorted Rhythm Guitar | 31 | 121 | 2 | `guitar.electric.distortion.mute` |
| 261 | Synth Bass 3 (resonance) | 39 | 121 | 2 | `guitar.bass.synth.resonance` |
| 262 | Synth Bass (rubber) | 40 | 121 | 2 | `guitar.bass.synth.rubber` |
| 263 | 60s Strings | 49 | 121 | 2 | `strings.string orchestra.60's` |
| 264 | 6th Hit | 56 | 121 | 2 | `brass.brass group.synth.orchestra hit.6th` |
| 265 | Bright Trombone | 58 | 121 | 2 | `brass.trombones.tenor.bright` |
| 266 | Bright Trombone muted | 60 | 121 | 0 | `brass.trombones.tenor.bright.mute` |
| 267 | Analog Synth Brass 1 | 63 | 121 | 2 | `brass.brass group.synth.anolog` |
| 268 | Analog Synth Brass 2 | 64 | 121 | 2 | `brass.brass group.synth.anolog.2` |
| 269 | Lead 1b (sine) | 81 | 121 | 2 | `synth.tone.pure.sine` |
| 270 | Lead 2b (saw + pulse) | 82 | 121 | 2 | `synth.tone.fat.pulse.sawtooth` |
| 271 | FX 7b (echo pan) | 103 | 121 | 2 | `pitched percussion.metal.bells.synth.echo.pan` |
| 272 | Electric Drum | 119 | 121 | 2 | `pitched percussion.drum.tom-tom.3` |
| 273 | Acoustic Bass String Slap | 121 | 121 | 2 | `unpitched.exotic.accoustic bass string slap` |
| 274 | Thunder | 123 | 121 | 2 | `unpitched.exotic.thunder` |
| 275 | Horse Gallop | 124 | 121 | 2 | `unpitched.exotic.horse gallop` |
| 276 | Door Creaking | 125 | 121 | 2 | `unpitched.exotic.door creaking` |
| 277 | Car Stop | 126 | 121 | 2 | `unpitched.exotic.car.sop` |
| 278 | Screaming | 127 | 121 | 2 | `unpitched.exotic.screaming` |
| 279 | Lasergun | 128 | 121 | 2 | `unpitched.exotic.lasergun` |
| 280 | 60's Electric Piano | 5 | 121 | 3 | `keyboard.piano.electric.overdriven.60's` |
| 281 | EP Legend | 6 | 121 | 3 | `keyboard.piano.electric.stage.legend` |
| 282 | Harpsichord (with key off) | 7 | 121 | 3 | `keyboard.harpsichord.with key off` |
| 283 | Drawbar Organ 2 | 17 | 121 | 3 | `keyboard.organ.drawbar.full` |
| 284 | Acoustic Guitar (nylon 2) | 25 | 121 | 3 | `guitar.nylon string.2` |
| 285 | Steel Guitar with Body Sound | 26 | 121 | 3 | `guitar.steel string.with body` |
| 286 | Steel Guitar with Body Sound (muted) | 29 | 121 | 0 | `guitar.steel string.with body.mute` |
| 287 | Steel Guitar with Body Sound | 32 | 121 | 0 | `guitar.steel string.with body.harmonic` |
| 288 | Jazz Man | 29 | 121 | 3 | `guitar.electric.jazz man` |
| 289 | Jazz Man (muted) | 29 | 121 | 0 | `guitar.electric.jazz man.mute` |
| 290 | Jazz Man (harmonics) | 32 | 121 | 0 | `guitar.electric.jazz man.harmonic` |
| 291 | Clavi Bass | 39 | 121 | 3 | `guitar.bass.synth.clavichord` |
| 292 | Attack Pulse | 40 | 121 | 3 | `guitar.bass.synth.attack.pulse` |
| 293 | Euro Hit | 56 | 121 | 3 | `brass.brass group.synth.orchestra hit.euro` |
| 294 | Jump Brass | 63 | 121 | 3 | `brass.brass group.synth.jump brass` |
| 295 | Lead 2c (double sawtooth) | 82 | 121 | 3 | `synth.tone.fat.double.sawtooth` |
| 296 | Wind | 123 | 121 | 3 | `unpitched.exotic.wind` |
| 297 | Bird Tweet 2 | 124 | 121 | 3 | `unpitched.exotic.bird tweet.2` |
| 298 | Door | 125 | 121 | 3 | `unpitched.exotic.door` |
| 299 | Car Pass | 126 | 121 | 3 | `unpitched.exotic.car.pass` |
| 300 | Punch | 127 | 121 | 3 | `unpitched.exotic.punch` |
| 301 | Explosion | 128 | 121 | 3 | `unpitched.exotic.explosion` |
| 302 | EP Phase | 6 | 121 | 4 | `keyboard.piano.electric.stage.phase` |
| 303 | Hammer | 39 | 121 | 4 | `guitar.bass.synth.hammer` |
| 304 | Lead 2s (sequenced analog) | 82 | 121 | 4 | `synth.tone.fat.short.sawtooth` |
| 305 | Stream | 123 | 121 | 4 | `unpitched.exotic.stream` |
| 306 | Scratch | 125 | 121 | 4 | `unpitched.exotic.scratch` |
| 307 | Car Crash | 126 | 121 | 4 | `unpitched.exotic.car.crash` |
| 308 | Heart Beat | 127 | 121 | 4 | `unpitched.exotic.heart beat` |
| 309 | Bubble | 123 | 121 | 5 | `unpitched.exotic.bubble` |
| 310 | Wind Chime | 125 | 121 | 5 | `unpitched.metal.bells.medium-high.wind chimes` |
| 311 | Siren | 126 | 121 | 5 | `unpitched.exotic.siren` |
| 312 | Footsteps | 127 | 121 | 5 | `unpitched.exotic.footsteps` |
| 313 | Train | 126 | 121 | 6 | `unpitched.exotic.train` |
| 314 | JetPlane | 126 | 121 | 7 | `unpitched.exotic.jet plane` |
| 315 | Starship | 126 | 121 | 8 | `unpitched.exotic.starship` |
| 316 | Burst Noise | 126 | 121 | 9 | `unpitched.exotic.burst noise` |

### GM2 drum kits

| Kit | Sounds | Pitch range |
|---|---|---|
| GM | 61 | 27–87 |
| Room Set | 61 | 27–87 |
| Power Set | 61 | 27–87 |
| Electronic Set | 61 | 27–87 |
| Analog Set | 61 | 27–87 |
| Jazz Set | 61 | 27–87 |
| Brush Set | 62 | 27–87 |
| Orchestra Set | 62 | 27–88 |
| SFX Set | 46 | 39–84 |

### GM2 "GM" drum map (Standard Set 1) — pitch → name → Sound ID

| Pitch | Name | Sound ID |
|---|---|---|
| 27 | High Q | `unpitched.exotic.high q` |
| 28 | Slap | `unpitched.exotic.slap` |
| 29 | Scratch Push | `unpitched.exotic.scratch push` |
| 30 | Scratch Pull | `unpitched.exotic.scratch pull` |
| 31 | Sticks | `unpitched.wood.medium.drum sticks` |
| 32 | Square Click | `unpitched.exotic.square click` |
| 33 | Metronome Click | `unpitched.wood.medium.metronome click` |
| 34 | Metronome Bell | `unpitched.metal.bells.high.metronome bell` |
| 35 | Bass Drum 2 | `unpitched.drum.very low.kick drum.2` |
| 36 | Bass Drum 1 | `unpitched.drum.very low.kick drum` |
| 37 | Side Stick | `unpitched.drum.medium.snare drum.snares on.side stick` |
| 38 | Snare Drum 1 | `unpitched.drum.medium.snare drum.snares on` |
| 39 | Hand Clap | `unpitched.exotic.hand clap` |
| 40 | Snare Drum 2 | `unpitched.drum.medium.snare drum.snares on.electric` |
| 41 | Low Tom 2 | `unpitched.drum.very low.tom-tom` |
| 42 | Closed Hi-hat | `unpitched.metal.hi-hat.closed` |
| 43 | Low Tom 1 | `unpitched.drum.low.tom-tom` |
| 44 | Pedal Hi-hat | `unpitched.metal.hi-hat.closed.pedal` |
| 45 | Mid Tom 2 | `unpitched.drum.medium-low.tom-tom` |
| 46 | Open Hi-hat | `unpitched.metal.hi-hat.open` |
| 47 | Mid Tom 1 | `unpitched.drum.medium.tom-tom` |
| 48 | High Tom 2 | `unpitched.drum.medium-high.tom-tom` |
| 49 | Crash Cymbal 1 | `unpitched.metal.cymbal.crash.high` |
| 50 | High Tom 1 | `unpitched.drum.high.tom-tom` |
| 51 | Ride Cymbal 1 | `unpitched.metal.cymbal.ride.high` |
| 52 | Chinese Cymbal | `unpitched.metal.cymbal.chinese` |
| 53 | Ride Bell | `unpitched.metal.cymbal.ride.bell` |
| 54 | Tambourine | `unpitched.drum.medium.tambourine.stroke.frame` |
| 55 | Splash Cymbal | `unpitched.metal.cymbal.splash` |
| 56 | Cowbell | `unpitched.metal.bells.medium.cowbell` |
| 57 | Crash Cymbal 2 | `unpitched.metal.cymbal.crash.medium` |
| 58 | Vibra Slap | `unpitched.rattle.vibraslap` |
| 59 | Ride Cymbal 2 | `unpitched.metal.cymbal.ride.medium` |
| 60 | High Bongo | `unpitched.drum.high.bongo` |
| 61 | Low Bongo | `unpitched.drum.medium.bongo` |
| 62 | Mute High Conga | `unpitched.drum.medium.conga.mute` |
| 63 | Open High Conga | `unpitched.drum.medium.conga` |
| 64 | Low Conga | `unpitched.drum.medium-low.conga` |
| 65 | High Timbale | `unpitched.drum.medium-high.timbale.rim.stick` |
| 66 | Low Timbale | `unpitched.drum.medium-low.timbale.rim.stick` |
| 67 | High Agogo | `unpitched.metal.bells.high.agogo` |
| 68 | Low Agogo | `unpitched.metal.bells.medium.agogo` |
| 69 | Cabasa | `unpitched.rattle.cabasa` |
| 70 | Maracas | `unpitched.rattle.maraca` |
| 71 | Short Whistle | `unpitched.wind.whistle.police.short` |
| 72 | Long Whistle | `unpitched.wind.whistle.police.long` |
| 73 | Short Guiro | `unpitched.wood.medium.guiro.short` |
| 74 | Long Guiro | `unpitched.wood.medium.guiro.long` |
| 75 | Claves | `unpitched.wood.high.claves` |
| 76 | High Wood Block | `unpitched.wood.high.woodblock` |
| 77 | Low Wood Block | `unpitched.wood.low.woodblock` |
| 78 | Mute Cuica | `unpitched.drum.medium-high.cuica.mute` |
| 79 | Open Cuica | `unpitched.drum.medium-low.cuica` |
| 80 | Mute Triangle | `unpitched.metal.bells.high.triangle.closed` |
| 81 | Open Triangle | `unpitched.metal.bells.high.triangle` |
| 82 | Shaker | `unpitched.rattle.shaker` |
| 83 | Jingle Bell | `unpitched.metal.bells.medium-high.jingle bell` |
| 84 | Bell Tree | `unpitched.metal.bells.medium-high.bell tree` |
| 85 | Castanets | `unpitched.wood.high.castanets` |
| 86 | Mute Surdo | `unpitched.drum.low.surdo.mute` |
| 87 | Open Surdo | `unpitched.drum.low.surdo` |

### General MIDI (GM1) set
184 patches, 1 drum map (GM, 61 sounds); this is the set marked **DefaultSoundSet** (used when a device is not recognised). Full list in sound-sets.json.

## Sibelius 7 Sounds: piano patches (exact)

| Patch | Engine instrument | Sound ID | SmartKnobs (default value) |
|---|---|---|---|
| Harpsichord 8+4 | Harpsichord 8+4 | `keyboard.harpsichord.8'.4'` | Key Off Level 89 |
| Harpsichord 8+8 | Harpsichord 8+8 | `keyboard.harpsichord.8'.8'` | Key Off Level 89 |
| Harpsichord 8+8+4 | Harpsichord 8+8+4 | `keyboard.harpsichord.8'.8'.4'` | Key Off Level 89 |
| Harpsichord Lute Stop | Harpsichord Lute Stop | `keyboard.harpsichord.8'.buff stop` | Key Off Level 89 |
| Harpsichord 8 Foot Lower | Harpsichord 8 Foot Lower | `keyboard.harpsichord.8'.lower` | Key Off Level 89 |
| Harpsichord 8 Foot Upper | Harpsichord 8 Foot Upper | `keyboard.harpsichord.8'.upper` | Key Off Level 89 |
| Electric Clavichord | Electric Clavichord | `keyboard.harpsichord.synth.clavichord` | Amp Mix 0, Echo Mix 0, Cutoff 127, Release 4 |
| Concert Grand Piano | Concert Grand Piano | `keyboard.piano.grand` | Low EQ 64, High EQ 64, Cutoff 127, Vel Sens 55, Attack 0, Release 59 |
| Electric Piano | Electric Piano | `keyboard.piano.electric` | Delay Mix 0, Key Off Level 109, Vibrato Depth 0, Vibrato Rate 100, Chorus Mix 0 |
| Electric Stage Piano | Mark 2 Electric Piano | `keyboard.piano.electric.stage` | Delay Mix 0, Key Off Level 83, Tremolo Depth 0, Tremolo Rate 70, Chorus Mix 0 |
| Atmosphere pad | Atmosphere pad | `keyboard.piano.synth.atmosphere` | Attack 7, Release 55, Cutoff 80, Velo 23 |
| New age pad | New age pad | `keyboard.piano.synth.new age` | Attack 0, Release 69, Cutoff 100, Resonance 0 |
| Celesta | Celesta Vel | `keyboard.celesta` |  |

## Takeaways for Piano Trainer

- A hierarchical, fall-back Sound ID (`keyboard.piano.grand` → `keyboard.piano`) is a cheap way to map score instruments to whatever sounds are loaded (e.g. a few SoundFont / sampler presets): store the ID on the instrument, resolve at play time by longest prefix match.
- Use the GM2 table above as the canonical program/bank map if Piano Trainer ever sends MIDI out to an external module (programs 1-based in the table; subtract 1 on the wire).
- Articulations as additive `+x` / `-x` changes over a base sound is a clean model for sustain-pedal / staccato / legato playback variants.
