# Sibelius 26.8: playback, MIDI and audio

Recovered from **Avid Sibelius 26.8.0.12116** (`/Applications/Sibelius.app`) by static reading only:
- the manual, extracted page by page
- the bundle's XML data
- `strings` and `otool` on the binaries
- key names from the preferences plist

Sibelius was never launched. It's a blueprint for Piano Trainer's player, mixer, MIDI input and playback interpretation.

## Contents

| File | What | Size |
|---|---|---|
| [PLAYBACK.md](PLAYBACK.md) | **Every playback feature**, in 19 sections: controlling playback; Playback Devices (configurations, Active Devices, Manual Sound Sets, Preferred Sounds, Effects, Audio Engine Options, presets); Playback preferences; Mixer (every strip and control); Transport; Live Tempo; Live Playback and Transform; interpretation of the score; Performance (Espressivo, Rubato, Rhythmic feel, reverb, metric emphasis…); Playback Dictionary; repeats; video, timecode and hit points; playback plug-ins, Sibelius Sounds, VIs, ReWire; MIDI message syntax; SoundWorld and Sound IDs; NotePerformer and playback-data export; Export Audio/Video/MIDI; shortcuts; values to adopt | 956 lines |
| [MIDI_INPUT.md](MIDI_INPUT.md) | **Every MIDI-input setting**, in 10 sections: connecting devices; Input Devices preferences; Note Input and Step-time/Flexi-time preferences (labels, defaults, preference keys); step-time via MIDI; Flexi-time (every option and value); MIDI file import; MIDI export; controller input maps; shortcuts; values to adopt | 549 lines, about 330 rows |
| [midi-input-maps.json](midi-input-maps.json) | 17 controller maps from `Components/Input Maps/*.xml` (InputMap.dtd 10001): header (device regexes, HyperControl/TranzPort protocols), controller sets, every control as `[Type, Input, Output]`, and output-command usage counts | 17 maps |
| [SOUND_SETS.md](SOUND_SETS.md) | Sound-set format (SoundSet.dtd 50001→50004, PlaybackConfiguration.dtd); table of all 49 sets; controllers; the Sound ID hierarchy; **complete General MIDI 2** (316 patches, 9 drum kits, Standard Set map); Sibelius 7 Sounds piano patches with SmartKnob defaults | 574 lines |
| [sound-sets.json](sound-sets.json) | All 49 sets: header, controllers, volume and attack types, switch types (articulation changes with keyswitch/CC), every patch as `[name, program, bankHigh, bankLow, channelMask, soundId or drumMap, engine instrument, library, path]`, drum maps (GM and GM2 in full, the others as counts) | 14,000+ patches |
| [sound-ids.json](sound-ids.json) | Every distinct Sound ID (**10,007**) with the number of sets that use it, plus 580 SoundIDChange strings (`+mute`, `-harmon +legato`, `[reset]`…) | — |
| [AUDIO_ASSETS.md](AUDIO_ASSETS.md) | Impulses (6 WAVs, with their preset mapping and parameters), the Kontakt .fxb presets, start-up sounds, PlogueEngine / MP3 / ReWire bundles, **what onnxruntime is for** (3 embedded ONNX models: SibeliusNet for Automatic Chord Completion, Crepelius pitch detection for audio note entry behind a flag), AI and playback feature flags, support folders | — |

The full bundle catalogue (licences, frameworks, fonts, localisations including Russian, and all 121 feature flags) is in [../RESOURCES_CATALOGUE.md](../RESOURCES_CATALOGUE.md). The comparison with Piano Trainer is in [../piano-trainer-comparison/](../piano-trainer-comparison/).

## Conventions
- **Reference p.N / Ref p.N** = the `=== PAGE N ===` marker of the extracted *Sibelius Reference* (2026.8) PDF. **Printed page = N − 56.** "WN p.N" = *What's New*.
- **exact** = read from a file, the manual or a binary string (tagged "bin"). **inferred** = deduced; the reasoning is given. **not documented** = the manual is silent.
- Some values come from this Mac's preferences plist (key names and default-looking values only). They are labelled as current local values, which may differ from the factory defaults.
- Timing: Sibelius uses **256 ticks per quarter note** (see PLAYBACK.md §19).

## Known contradictions in the manual (flagged in the files)
- Rewind and fast-forward: p.666 says Alt+[ / Alt+]; the shortcut table on p.831 says [ / ]. The table is treated as authoritative.
- "A tempo": p.639 says it is not interpreted; p.652 lists a "Reset tempo" effect for it.
- Tenuto threshold, Record into multiple voices, Hide empty staves on import, and Program/bank and Controller messages on import: the manual and the preferences file disagree (MIDI_INPUT.md).
- Data typo: 4 input maps use the Output `META:v:5:V2`, which looks like a truncated command.

## Not recoverable statically
- Default velocity per dynamic marking: the manual only says ff is the maximum. PLAYBACK.md §19 gives a proposal, marked as such.
- Numeric swing amounts per rhythmic feel (besides the 160:96-tick example and 2:1 triplet swing).
- The tempo slider range, default reverb preset, default gap after final barline, and slur legato percentages.
- The Flexi-time minimum-duration list, frame-rate list and maximum PPQN.
- The default on/off state of feature flags.

## Licensing
Sibelius, its sound sets, input maps, impulses, models and manuals are Avid's. These files hold **facts extracted** from them (names, numbers, IDs, structure) and my own descriptions. No Avid file is copied. General MIDI / GM2 program and drum assignments are public MIDI standards. Before shipping any of this data inside the product, prefer the public standards (GM2, and the MusicXML 4.0 `sounds.xml`, which is openly licensed under the W3C CFSA) over Avid's sound-set XML.
