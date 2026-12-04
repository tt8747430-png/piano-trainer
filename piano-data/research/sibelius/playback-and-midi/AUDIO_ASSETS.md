# Sibelius 26.8 audio, playback-engine and AI assets

What audio-related material ships in `/Applications/Sibelius.app/Contents` (Sibelius 26.8.0.12116), what each item is for, and whether it can be reused. **Nothing was copied.** Every row gives a name, size and format, plus a purpose. The purpose is tagged:
- **exact**: from file metadata (`afinfo`, `plutil`, `otool`, `file`), from strings in the binary, or from the manual (Reference p.N = PDF page marker; printed page = N − 56).
- **inferred**: worked out from that evidence. The reasoning is given.

Sizes are bytes, or `du` kB for folders.

## 1. Convolution reverb impulses: `Components/Impulses/` (6 files, 4,940 kB)

| File | Size (bytes) | Format (afinfo) | Duration (s) | Used by preset (binary strings) |
|---|---|---|---|---|
| Big Room Close.wav | 679,360 | 2 ch, 44,100 Hz, 24-bit LPCM | 2.563 | Conv Reverb Warm Plate |
| Big Room Rear.wav | 663,388 | 2 ch, 44,100 Hz, 24-bit LPCM | 2.503 | Conv Reverb Big Room Close |
| Cathedral Medium.wav | 1,581,242 | 2 ch, 48,000 Hz, 24-bit LPCM | 5.490 | Conv Reverb Cathedral Close |
| Church Rear.wav | 918,062 | 2 ch, 48,000 Hz, 24-bit LPCM | 3.188 | Conv Reverb Church Close |
| Small Room.wav | 311,250 | 2 ch, 48,000 Hz, 24-bit LPCM | 1.075 | Convolution Reverb (the default convolution preset) |
| Vocal Chamber.wav | 896,740 | 2 ch, 44,100 Hz, 24-bit LPCM | 3.385 | Conv Reverb Vocal Chamber |

**Exact.** The preset-to-file pairing comes from embedded XML in `MacOS/Sibelius`. Each preset is an `<H3Part Type='ConvolutionReverb' Name='…'>` element with a `<Content>%1/<file>.wav</Content>` child. The `%1` is resolved to `:/MidiBase/Impulses`, also a string in the binary. The preset names don't always match the file names (Warm Plate uses Big Room Close.wav); the table follows the order of the presets in the binary.

**Parameters of every convolution preset (exact, binary):**

| Parameter | Value |
|---|---|
| Mix | 1.0 |
| SumInputs | 0.0 |
| PreDelay | 0.0 |
| FadeIn | 0.0 |
| FadeOut | 0.0 (Conv Reverb Church Close: 1.0) |
| Length | 1.0 |
| Reverse | 0 |
| LevelTrim | 0.5 (Convolution Reverb: 0.49) |

**Purpose (inferred):** the impulses feed the built-in Sibelius Player effects, which are offered on the Effects page of Playback Devices (see PLAYBACK.md). The `H3Part` / `H3Patch` element names point to the Plogue-built host engine (section 4).

**Other built-in effect presets in the same embedded XML (exact names):**

| Type | Preset |
|---|---|
| StereoReverb | Reverb Basic Medium |
| StereoReverb | Reverb Small Studio |
| StereoReverb | Reverb Bright Room |
| StereoReverb | Reverb Ambient Hall |
| StereoReverb | Reverb Concert Hall |
| StereoReverb | Reverb Cathedral |
| Compressor | Compress Basic Opto |
| MultiChorus | Chorus (inside patch "Chorus Send FX") |

The embedded XML also holds 3 patch templates: "Chorus Send FX", "Empty Send FX" and a `%1` template with empty slots.

**Reuse:** no. These are Avid's recordings and nothing grants a licence. Piano Trainer needs its own impulse responses, from CC0 / CC-BY sources such as the OpenAIR library, checked per file.

## 2. `Components/Resources/` (9 files, 4,252 kB)

| File | Size (bytes) | Format | What it is |
|---|---|---|---|
| Kontakt_0.fxb | 2,669 | XML property list (despite the .fxb extension). Keys `data`, `manufacturer`, `name` = "Kontakt", `subtype`, `type`, `version`, `vstdata` (4–6 kB of binary) | Initial state blob that loads Native Instruments Kontakt as a virtual instrument (exact keys; purpose inferred) |
| Kontakt3.fxb | 3,485 | same | Kontakt 3 |
| Kontakt4.fxb | 3,600 | same | Kontakt 4 |
| Kontakt5.fxb | 2,277 | same | Kontakt 5 |
| Kontakt 7_0.fxb | 4,428 | same | Kontakt 7 |
| Kontakt 8_0.fxb | 6,058 | same (`vstdata` 4,049 bytes) | Kontakt 8 |
| KontaktPlayer2.fxb | 2,961 | same | Kontakt Player 2 |
| Startup Sound.wav | 2,157,700 | 2 ch, 44,100 Hz, 24-bit LPCM, 8.150 s | Start-up chime (name exact; when it plays is inferred) |
| Startup Sound_first.wav | 2,157,700 | same, same length | Chime for the first launch (inferred from the name) |

`type` 1635085685 is the four-character code `aumu` (Audio Unit music device), which is how a Kontakt AU state is stored (inferred from decoding the integer). These presets back the Kontakt sound sets in `Components/Sounds` (the `KontaktInfo/InitialMulti` header; see SOUND_SETS.md). **Reuse:** no.

## 3. Sound-set and playback-configuration data: `Components/Sounds/` (52 files, 8,920 kB)

The 49 sound-set XMLs, `SoundSet.dtd`, `PlaybackConfiguration.dtd` and `SoundSet.xsl` are covered in full in [SOUND_SETS.md](SOUND_SETS.md) and the data is in [sound-sets.json](sound-sets.json). There are no audio samples in this folder. The Sibelius Sounds sample library is a separate download and is not in the app bundle (exact: searched the bundle for sample formats; Reference p.679–680 describes installing Sibelius Sounds separately).

## 4. Playback engines and audio bundles in `Resources/`

| Bundle | Size | Bundle id / version (Info.plist, exact) | What it does |
|---|---|---|---|
| PlogueEngine.bundle | 18,644 kB, 10 files | `com.plogue.SibeliusPluginHostingEngine`, 1.0.38f28, GetInfo "PlogueEngine 1.0.38 build 27 r, Copyright © 1987-2013 Plogue Art et Technologie, Inc". Contains `au-preset-save-dialog.nib`, `dfx-au-utilities.strings`, and InfoPlist.strings in en/es/it/ja/zh-Hans | The audio engine that hosts VST / AU virtual instruments and effects, runs Sibelius Player, and does the mixing (inferred from the id "PluginHostingEngine" and from binary strings such as `IDS_MIDI_ERR_VST_PLOGUE_NO_AUDIO_DEVS` and `IDS_AUDIO_EXPORT_NO_VSTS_RESTRICTED_PLOGUE`). Per-user state is kept in `~/Library/Application Support/Avid/Sibelius/PlogueEngine/` (folder name exact) |
| MP3.bundle | 1,008 kB | `com.digidesign.plugin.MP3`, 11.0.0, "Copyright 1991-2014 Avid Technology, Inc." | MP3 encoder for File > Export > Audio in MP3 format. The dialog offers a bit rate in kbps and a sample rate of 44.1 or 48 kHz, and fills the ID3 tags from the score information (Reference p.144–145, exact). That it is this bundle is inferred: it is the only MP3 code in the bundle |
| Sibelius ReWire Device.bundle | 252 kB | `com.avid.Sibelius-ReWireDevice`, 1.0.3 | ReWire device that lets Sibelius run as a ReWire client of a host such as Pro Tools (Reference p.692–694, "ReWire") |
| `Frameworks/taglib.dylib` | 1,800 kB | TagLib (universal x86_64 + arm64) | Audio-file metadata writer, used for the ID3 tags of exported MP3s (inferred) |
| `PlugIns/audio/libqtaudio_coreaudio.dylib`, `PlugIns/mediaservice/libqavfmediaplayer.dylib`, `libqtmedia_audioengine.dylib`, `libqavfcamera.dylib` | 260 / 360 / 252 / 604 kB | Qt 5.15.17 Multimedia plug-ins | Video window playback (Play > Video, Reference p.666–670) and Qt audio output (inferred) |

**Reuse:** none of these. Plogue and Avid code is proprietary. TagLib is LGPL/MPL, but Piano Trainer would use a JavaScript tag writer anyway.

## 5. onnxruntime: what it is used for

| Item | Evidence (exact) |
|---|---|
| `Frameworks/libonnxruntime.1.14.1.dylib` | 44,192 kB, universal binary. `MacOS/Sibelius` links it directly (`otool -L`: `@rpath/libonnxruntime.1.14.1.dylib`, current version 1.14.1) |
| Embedded models | Qt resource paths in the binary: `:/SibeliusNet.onnx`, `:/CrepeliusPitch.onnx`, `:/CrepeliusMelody.onnx`. No `.onnx` file exists on disk; the models are compiled into the binary as Qt resources. Strings `tf2onnx` and `ai.onnx.ml` show they were converted from TensorFlow |
| SibeliusNet output heads (tensor names in the binary) | `Alto35`, `Bass35`, `Soprano35`, `Tenor35`, `PitchClassSet121`, `RomanNumeral31`, `TonicizedKey38`, `LocalKey38`, `HarmonicRhythm7` (each as `model/<head>/Tensordot…`) |
| Feature that uses SibeliusNet | **Automatic Chord Completion** (Reference p.542–543). With a note selected, Cmd+K suggests chord symbols "in the order of confidence of the AI model". Cmd+K again cycles the suggestions, Esc accepts, Tab accepts and moves to the next bar, Space accepts and moves to the next note. The manual says the model was trained on public-domain music by Beethoven, Haydn, Mozart and Bach, with smaller sets of Reger, Rimsky-Korsakov and Tchaikovsky. It is in Sibelius Ultimate and Artist. The first chord symbol you add in a score asks whether to use it; a preference turns it off |
| Feature that uses Crepelius | Feature flag `/Sibelius/Application/CrepeliusPitchDetection`: "Allows the pitch-detection model (CrepeLius) to run for audio note entry". Related flags: `PitchRecognitionFlexi` ("Allows the pitch-recognition AI to be used for flexi-time input") and `PitchRecognitionFlexiExportTrainingData`. Other strings: `std::vector<CrepeliusPitchPrediction>`, `StopPitchDetection called without a valid audio input`, `Audio input is null` |
| Generative AI flag | `/Sibelius/Application/MelodicAIUX`: "Unlocks sandbox commands for generative AI melody features" |
| Playback-data export for AI players | `/Sibelius/Application/EnablePlaybackDataExport`: "Enables Playback Data Export (per-stave JSON export + debounced auto-export trigger) for playback-data consumers such as CantAI". This matches SoundSet.dtd version 50004 (`PlaybackDataExport`, `TrackIdEncoding`, 6 Jan 2026; see SOUND_SETS.md) |
| NotePerformer | Flag `NotePerformerExportAudioTrim`: when exporting audio through a configuration that uses NotePerformer, the first second is trimmed "to compensate the one-second NotePerformer playback delay" |

**Interpretation (inferred):**
- **SibeliusNet.** Its output heads match **AugmentedNet**, the published functional-harmony model by Nápoles López and Fujinaga (2021), one-for-one: four SATB voice heads with 35 classes, pitch-class set 121, Roman numeral 31, local key 38, tonicized key 38 and harmonic rhythm 7. So it is a Roman-numeral / key / chord analysis network, and Sibelius turns its predictions into chord-symbol suggestions.
- **Crepelius.** The name means CREPE (Kim et al. 2018, a monophonic pitch tracker; "CREPE" + "Sibelius"). Its two models (Pitch, Melody) back a microphone note-entry feature and a Flexi-time "pitch recognition" mode. These features sit behind feature flags. The 2026.8 manual documents no audio note entry: its only audio input is the separate Neuratron AudioScore Lite (Reference p.126–133). So this is unreleased or experimental.
- **Not found:** no "Sibelius Sketch" string, and nothing that transcribes whole audio files to notation inside Sibelius.

**For Piano Trainer:**
- The same ideas run in a browser. A CREPE-tiny or SPICE model can do microphone pitch detection through onnxruntime-web / TF.js; CREPE is MIT-licensed upstream.
- AugmentedNet (MIT-licensed upstream) can suggest chord symbols and Roman numerals for harmony exercises.
- Use the upstream open models, never Avid's embedded weights.

## 6. Feature flags related to playback, MIDI and audio (exact, from `MacOS/Sibelius` strings)

The binary has 121 `/Sibelius/...` feature flags, each with a one-line description; the full list is in `../RESOURCES_CATALOGUE.md` section 9. The ones related to playback, MIDI and audio:

| Flag | Description (binary) |
|---|---|
| /Sibelius/Application/ADueSoundIDSupport | Enables 'a due' soundID parsing |
| /Sibelius/Application/CopyMIDIAndSib | Overloads the copy command by also copying midi data to the clipboard |
| /Sibelius/Application/CopyPasteMIDI | Unlocks commands to copy & paste MIDI data to the system clipboard |
| /Sibelius/Application/CrepeliusPitchDetection | Allows the pitch-detection model (CrepeLius) to run for audio note entry |
| /Sibelius/Application/DisableSustainInLVDefinitionsFromPbDict | Disable sustain in LV definitions from the playback dictionary |
| /Sibelius/Application/EnableLoopMode | Enables loop mode |
| /Sibelius/Application/EnablePlaybackDataExport | Enables Playback Data Export (per-stave JSON export + debounced auto-export trigger) for playback-data consumers such as CantAI… |
| /Sibelius/Application/EnableStepTimePlayback | Enables step-time playback |
| /Sibelius/Application/MelodicAIUX | Unlocks sandbox commands for generative AI melody features |
| /Sibelius/Application/MidiMapping | Allows midi tracks to mapped onto Sibelius Staves |
| /Sibelius/Application/MobilePlayOptions | Enable mobile play options |
| /Sibelius/Application/MobilePlayOptionsShowOnlyImplemented | Show Only Implemented Features of the mobile play options |
| /Sibelius/Application/NotePerformerExportAudioTrim | When exporting audio with a playback configuration using NotePerformer, trim one second at the start… |
| /Sibelius/Application/PitchRecognitionFlexi | Allows the pitch-recognition AI to be used for flexi-time input |
| /Sibelius/Application/PitchRecognitionFlexiExportTrainingData | Allows the pitch-recognition AI to export training data |
| /Sibelius/Application/VSTPlayPosFix | Outputs the actual position of the playback cursor rather then our internal playback position counter |

The default state (on or off) of each flag is not stored as a readable string and was not recovered.

## 7. Elsewhere on the machine (names only)

| Path | Content |
|---|---|
| `/Library/Application Support/Avid/Sibelius/_manuscript/ACr2`, `Plugins_v2` | 604 and 668 bytes. `file` reports opaque `data` (they look encrypted). Probably plug-in access or entitlement data (inferred). Not readable, not reusable |
| `~/Library/Application Support/Avid/Sibelius/` | Per-user folders and files (names exact): AutoSave, Graphic Files, Ideas, Manuscript Paper, ManuscriptPaperThumbnails, MissingFontReplacements.xml, Playback Configurations (`General MIDI (basic).xml`), PlaybackConfig.xml, PlogueEngine, PluginWindowPos.xml. Contents not read |
