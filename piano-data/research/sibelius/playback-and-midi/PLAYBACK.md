# Sibelius 26.8 — playback (Play tab) reference

Source: Avid Sibelius 26.8.0.12116 Reference manual (`Sibelius Help/Sibelius Reference.pdf` in the app bundle), Play tab chapter (printed pp. 538–650), plus the keyboard shortcut chapter, File tab export sections, Preferences, and *What's New*. Everything is paraphrased; UI labels are quoted exactly.

**Citation convention:** "Ref p.N" = PDF page N of *Sibelius Reference* (the `=== PAGE N ===` marker of the extracted text). Printed page number = N − 56. "WN p.N" = PDF page of *What's New*.
**Tags:** rows are **exact** (stated in the manual at the cited page) unless marked *inferred* (with the reason). Platform shortcuts are written `Win / Mac`.

Related data in this folder: [`SOUND_SETS.md`](SOUND_SETS.md), [`sound-sets.json`](sound-sets.json), [`sound-ids.json`](sound-ids.json), [`midi-input-maps.json`](midi-input-maps.json).

Contents
1. Controlling playback
2. Playback Devices dialog (configurations, pages, Audio Engine Options, presets)
3. Playback Preferences (File > Preferences > Playback)
4. Mixer
5. Transport (Play > Transport group and Transport/Playback panel)
6. Live Tempo
7. Live Playback
8. Interpretation of your score
9. Performance dialog
10. Playback Dictionary
11. Repeats
12. Video, Timecode and Hit Points
13. Playback plug-ins, Sibelius Sounds / Sibelius Player, ReWire, virtual instruments
14. MIDI messages
15. SoundWorld and Sound IDs
16. NotePerformer / playback data export
17. Export Audio / MIDI / Video
18. Keyboard shortcuts (playback-related)
19. Values Piano Trainer can adopt

---

## 1. Controlling playback

| Feature | How / UI label | Shortcut (Win / Mac) | Behaviour | Source |
|---|---|---|---|---|
| Transport panel | View > Panels > Playback | Ctrl+Alt+Y / Cmd+Option+Y | Small floating window duplicating the transport controls, with timecode read-out, tempo slider and a position slider | Ref p.594 |
| Play at half speed | Play > Transport > Play at Half-speed (needs passage selection) | Shift+Space | Plays at half the tempo | Ref p.594 |
| Loop | Play > Transport > Loop Selection (passage selection) | Alt+P / Option+P | Loops the selection; you can edit/create parts while it loops (Sibelius and Ultimate tiers only) | Ref p.594 |
| Scrub | `[` and `]` keys | `[` / `]` | Scrubs backward/forward; the playback line follows (Ultimate only) | Ref p.594 |
| Playback line | green line; View > Invisibles > Playback Line hides it when stopped | — | Follows the music during playback and marks where the next playback starts | Ref p.595 |
| Move Playback Line to Selection / Move Selection to Playback Line | Command Search / Commands Gallery only (no default shortcut stated) | — | The second selects the first visible note/rest at the playback line position at the current zoom | Ref p.595 |
| Replay line | dashed line; View > Invisibles > Replay Line | — | Where Play > Transport > Replay starts from | Ref p.595 |
| Follow score | automatic; options on the Score Position page of File > Preferences | — | Score scrolls and zooms out during playback; you can still navigate/zoom, chosen zoom is remembered for next playback | Ref p.595 |
| Playback during input | "Play notes as you edit" on the Note Input page of Preferences | — | Notes sound when input, clicked or dragged | Ref p.595 |
| Choose sounds | automatic via SoundWorld; Mixer (Play > Setup > Mixer, `M`) to change; instrument changes mid-staff | M | | Ref p.595 |
| All Notes Off | Play > Transport > Stop > All Notes Off | Shift+O | Silences all sounding notes; usable during playback (clears notes and resumes). Use after overload from fast-forward/rewind or stopping with sustain pedal down. Most common cause of hanging notes: dangling ties (plug-in "Remove Dangling Ties") | Ref p.596 |

Notes:
- Selecting staves as a passage before playing plays only those staves, and **ignores their mute state** (Ref p.621).
- During playback you can only change volume (incl. solo/mute), pan and the extra Sibelius Player knobs in the Mixer; all other staff-strip settings need playback stopped (Ref p.615).

---

## 2. Playback Devices dialog (Play > Setup > Playback Devices)

### 2.1 Concepts

| Term | Meaning | Source |
|---|---|---|
| Playback device | Hardware or software that makes sound: VST/AU virtual instruments (incl. built-in Sibelius Player), internal MIDI hardware (soundcard synth), external MIDI hardware | Ref p.596 |
| Playback configuration | Named set of: which devices are active, which sound set each uses, preferred sounds, effects. Switchable at any time; the score does not need changes because sounds are re-chosen automatically | Ref p.596–597 |
| Sound set | File listing the sounds of a device and mapping them to real instrument sounds (Sound IDs). Extra sets via online support; custom ones via the separate Sound Set Editor download | Ref p.597; see SOUND_SETS.md |
| Manual sound set | Mini sound set created in the dialog for a device without a sound set (e.g. a one-piano VST) | Ref p.597, 600–603 |

### 2.2 Default configurations (cannot be renamed or deleted)

| Name | What it uses | Notes | Source |
|---|---|---|---|
| `Sibelius Sounds` | Sibelius Player + full Sibelius Sounds library | **Chosen by default**; up to 128 simultaneous instruments; recommended 64-bit OS and ≥ 4 GB RAM | Ref p.597 |
| `Sibelius Sounds (Lite)` | Sibelius Player + "lite" versions of the sounds | Faster load, less RAM; for 32-bit OS / < 4 GB RAM | Ref p.597 |
| `Sibelius Sounds (Chamber)` | full library | Ensemble strings default to the chamber string sounds | Ref p.597 |
| `Sibelius Sounds (Jazz)` | full library | Wind and brass default to patches with jazz techniques (doits, falls, mutes…) | Ref p.597 |
| `General MIDI (basic)` | OS built-in sounds | Windows: Microsoft GS Wavetable Synth (16 instruments). Mac: two instances of Apple DLS Music Device (32 instruments) | Ref p.597 |
| `Sibelius 6 Essentials` | legacy | Created only if the Sibelius 6 Essentials library is installed | Ref p.597 |
| `Sibelius 5 Essentials (16 sounds)`, `Sibelius 5 Essentials (32 Sounds)` | legacy | Created only if Sibelius 5 Essentials installed | Ref p.597–598 |

### 2.3 Configuration controls (top of dialog)

| Control | Behaviour | Source |
|---|---|---|
| `Configuration` menu | Chooses the current configuration (switching may take a moment while VIs load) | Ref p.598 |
| `New` | Creates a configuration based on the one selected; prompts for a name | Ref p.598 |
| `Rename` / `Delete` | Not available for the built-in defaults; Delete asks Yes/No | Ref p.598 |
| `Save` | Saves edits; an asterisk is appended to the name while unsaved | Ref p.598 |
| Editing defaults | Only the sound set of active devices and the separate effects can be changed in defaults; otherwise make a new configuration | Ref p.598 |
| Pages | Four pages: Active Devices, Manual Sound Sets, Preferred Sounds, Effects | Ref p.598 |
| `Audio Engine Options` button | At the bottom of the dialog (see 2.8) | Ref p.605 |

### 2.4 Active Devices page

| Control | Behaviour | Source |
|---|---|---|
| `Available devices` list (Name, Type) | Devices on the system; disabled for the default configurations | Ref p.599 |
| Type values | `Sibelius` (built-in Sibelius Player), `Kontakt` (Kontakt / Kontakt Player; Mac shows VST or AU), `Aria` (Garritan ARIA player), `VST`, `AU` (Mac), `MIDI` (soundcard synth, external modules/keyboards) | Ref p.599 |
| `Activate` | Sibelius Player and MIDI devices are *moved* to Active (one instance only); Kontakt/Aria/VST/AU are *copied* (multiple instances allowed) | Ref p.599 |
| `Active devices` list (Name, Type, `Sound set`) | Double-click Sound set to choose from available sets, or `(none)` to use a manual sound set; double-click a name to rename (original name is appended) | Ref p.600 |
| `Deactivate` | Removes the selected active device | Ref p.600 |

### 2.5 Manual Sound Sets page

| Control | Behaviour | Source |
|---|---|---|
| `Device` menu | Device to describe. Not available for Sibelius Player; not available for Kontakt unless "Allow manual sound sets" is on in Preferences > Playback | Ref p.601 |
| `Show` | Opens the VI's own window (disabled for MIDI devices) | Ref p.601 |
| `Sound set` menu | Sound set for the device, or `(none)` | Ref p.601 |
| `Use manual sound set` | Makes Sibelius follow the manual set; when off the settings are kept in the configuration but unused | Ref p.601 |
| `No. channels` | Number of channels/slots/sounds the device plays at once (1 for single-instrument VIs; 8 or 16 for multi-timbral). Table on the right gets that many rows | Ref p.602 |
| `Sound Settings` group: `Channel` spin control / click a table row | Picks the channel being described | Ref p.602 |
| `Program` menu (+ `Apply`) | Enabled when a sound set is chosen: pick the loaded program's name | Ref p.602 |
| `Send program change` | Sends the sound set's program change at start, or (no sound set) enables `Program number` to specify one | Ref p.602 |
| `Send bank change` (needs Send program change) | Sends the set's bank change, or enables `Bank high` / `Bank low` | Ref p.602 |
| `Sound ID` menu (`...` button, + `Apply`) | Enabled when no sound set: choose closest Sound ID, as specific as possible (e.g. `strings.violin.ensemble`, `keyboard.piano.grand.steinway`) | Ref p.602 |
| `General MIDI-compatible drum map` | Marks the channel as a GM unpitched percussion map | Ref p.602 |
| Empty manual sound set | Set No. channels + Use manual sound set only; then assign each staff's device and channel by hand in the Mixer | Ref p.602–603 |

### 2.6 Preferred Sounds page

| Control | Behaviour | Source |
|---|---|---|
| `Sound IDs` tree (left) | Selecting a branch implicitly includes all sub-branches (e.g. Strings → Strings.Violin, Strings.Violoncello…) | Ref p.604 |
| `For this sound ID` | Shows the full Sound ID chosen | Ref p.604 |
| `Prefer this device` + `Add` | Adds a preference (device to use for that branch) | Ref p.604 |
| List (right) + `Remove` | Existing preferences | Ref p.604 |
| Optional page | Sibelius chooses the best sound anyway; preferences can be as specific as `keyboard.organ.drawbar.percussive.with rotary speaker` | Ref p.603–604 |

### 2.7 Effects page

| Bus | Slots | Behaviour | Source |
|---|---|---|---|
| Master Insert Effects | up to **4** chained | Applied to the whole audio output (compressor, limiter, reverb for everything) | Ref p.605 |
| Effects send buses | **4** buses × up to **2** effects each | Post-fader sends; send amount per VI set in the Mixer (FX1–FX4 knobs) | Ref p.605 |
| Slot controls | drop-down per slot + `Show` button | Effect GUI changes are saved with the configuration | Ref p.605 |
| Limitations | Effects only affect virtual instruments, not MIDI devices. Sibelius Player has its own reverb and chorus master effects which do not appear on this page | Ref p.605 |

### 2.8 Audio Engine Options (button at bottom of Playback Devices)

| Option | Values / default | Behaviour | Source |
|---|---|---|---|
| `Use virtual instruments and effects` (top) | on (*inferred*: default on, since VIs are the default configuration) | Off = only MIDI devices; needs restart | Ref p.608 |
| `Interface` | Win: devices tagged `(ASIO)`, `(WASAPI)`, `(DS)`, `(MME)`; auto-pick order ASIO > WASAPI > DirectSound > MME. Mac: `(CoreAudio)`, default = output device in System Settings > Sound | Audio output device | Ref p.607 |
| `ASIO Setup` | Windows, ASIO only | Opens the driver's control panel | Ref p.607 |
| `Outputs` | e.g. `1/2` | Output pair used | Ref p.607 |
| `Buffer size` | hardware-dependent; **1024 samples** suggested for most ASIO/Core Audio devices | Larger = more latency | Ref p.607 |
| `Sample rate` | normally **44100 Hz** | Output sample rate | Ref p.607 |
| `Latency` (read-only, ms) | computed from buffer size and sample rate | | Ref p.607 |
| `Release device when Sibelius is in the background` | checkbox | Releases audio device when minimised/unfocused, unless playing | Ref p.607 |
| VST folder + `Browse` (Windows) | default `C:\Program Files\Avid\VSTPlugins` | Where VIs/effects are loaded from (Mac uses the OS location) | Ref p.607 |
| `Rescan` | — | Re-examines VIs/effects at next restart (new ones are detected automatically anyway) | Ref p.607–608 |
| `ReWire` group | see section 13 | | Ref p.608 |
| `Close` | — | | Ref p.608 |

Latency formula (*inferred*, standard audio arithmetic): latency ms ≈ buffer / sampleRate × 1000 → 1024 / 44100 ≈ 23.2 ms.

### 2.9 Presets for virtual instruments and effects

| Control | Behaviour | Source |
|---|---|---|
| Preset menu (top-left of a VI/effect window) | Built-in presets of the plug-in; empty or one item = none. Save the playback configuration to keep the choice | Ref p.608 |
| Load / Save buttons | Load/save `.fxp` VST preset files (full plug-in state) | Ref p.608 |

---

## 3. Playback Preferences (File > Preferences > Playback; Mac: Sibelius menu)

| Group | Option | Default | Behaviour | Source |
|---|---|---|---|---|
| Default Playback Configuration | configuration to load at startup | — (not stated) | Always loads the named configuration | Ref p.609 |
| Opening Files | `Let me choose whether to change to the new configuration` / `Always change to the new configuration` / `Never change to the new configuration` | **Let me choose…** | What to do when a score was saved with another configuration (Yes = switch) | Ref p.609 |
| Sample Player Options | `Load sounds immediately` | on (*inferred*: manual says switch it off to defer) | Off = load only at playback start or note selection | Ref p.609 |
| Sample Player Options | `Re-use already loaded sounds` | on ("leave this switched on") | Avoids reloading when switching scores | Ref p.609 |
| Sibelius Player Options | `Maximum number of channels` | — | Simultaneous sounds Sibelius Player may load | Ref p.609 |
| Sibelius Player Options | `Use convolution reverb (sounds better, uses more CPU)` + `But not during Flexi-time input (for lowest latency)` | — | High-quality convolution reverb; second box uses the standard reverb while recording | Ref p.609 |
| Sibelius Player Options | `Unload sounds when switching between scores` | off (*inferred*: "only need to switch on if…") | Frees memory between dissimilar large scores | Ref p.609 |
| Audio Engine Balancing | `Balance virtual instruments and effects between CPU cores` | on | Multicore load balancing | Ref p.609 |
| Audio Engine Balancing | `Specify number of CPU cores to use` + number | off (all cores used) | | Ref p.609 |
| Kontakt and Kontakt Player | `Allow manual sound sets` | off (leave off) | Allows manual sound sets for Kontakt devices | Ref p.609 |
| Display | `Sound IDs` / `Program names` | **Program names** | Which name the Mixer and Edit Instruments show | Ref p.609 |
| Slot and Channel Sharing | `Use same slot for all staves of keyboard instruments` | on (*inferred*: "switch off to…") | Off = per-staff sound/volume/pan for piano, organ… | Ref p.609 |
| Slot and Channel Sharing | `Use same slot for similar instruments` | off (*inferred*: "switch on to limit…") | Families share a slot/channel | Ref p.609 |
| Slot and Channel Sharing | `Use variant sounds for identical instruments` | — | Picks different equivalent sounds for e.g. Violin I/II to reduce homogeneity | Ref p.610 |
| Slot and Channel Sharing | `Automatically allocate slot for click track` | on (recommended) | Off frees the click's slot, but the click then has no sound | Ref p.610 |
| MIDI Messages | `Send reset controllers at start` | on (*inferred*: "switch off for Proteus 2") | Reset all controllers at playback start | Ref p.610 |
| MIDI Messages | `Send bank high (controller 0)` / `Send bank low (controller 32)` | on (*inferred*) | Send bank select with program changes (also per staff in Mixer) | Ref p.610 |
| MIDI Messages | `Send program changes` | on (*inferred*) | Send program changes at start | Ref p.610 |
| MIDI Messages | `Convert Live Playback velocities to dynamics on sustaining instruments` | — | For sound sets whose sustaining instruments use mod wheel for volume (e.g. Garritan Personal Orchestra): velocities become dynamics instead of attack | Ref p.610 |
| MIDI Messages | `Send note offs for all notes` | off (*inferred*: "brute force" option to switch on) | On stop, explicit note-off for every sounding note | Ref p.610 |
| Error Reporting | `Warn when MIDI devices return errors` | on (recommended) | Windows codes MMSYSTEM/OUT (playback), MMSYSTEM/IN (input) | Ref p.610 |

---

## 4. Mixer (Play > Setup > Mixer, shortcut `M`)

Docked at the bottom by default; can be undocked by dragging its title bar. Four preset heights; the controls visible depend on the height (Ref p.611–613).

### 4.1 Sections

| # | Strip | Purpose | Source |
|---|---|---|---|
| 1 | Button strip | CPU meter, switch between 4 heights, show/hide each strip type. By default only staff and master strips are shown; VI/FX buttons disabled when the configuration has no VIs/effects | Ref p.611–612 |
| 2 | Master volume strip | Overall volume of all VIs and effects; access to master insert effect windows | Ref p.611, 620 |
| 3 | Staff strips | Per staff: volume, solo/mute, pan, MIDI channel, initial sound | Ref p.611 |
| 4 | Click track strip | Metronome click during playback / Flexi-time | Ref p.611 |
| 5 | Group strips | Volume/solo/mute per instrument family | Ref p.611 |
| 6 | Virtual instrument strips | VI window, solo/mute all its staves, send amounts | Ref p.611 |
| 7 | Effects bus strips | Effect windows, output level, trim | Ref p.611 |

CPU meter: audio-engine CPU only; red = rendering slower than real time → glitches (export audio instead) (Ref p.612).

### 4.2 Staff strip controls

| Control | Values / default | Behaviour | Source |
|---|---|---|---|
| Staff name read-out | short instrument name, read-only | | Ref p.613 |
| Volume fader | 0–127, **default 95** ("sticky"; double-click resets) | Output meter beside it; use to balance sections (e.g. full Violin I louder than solo flute) | Ref p.613 |
| Solo button | toggle | Disables all mute buttons; multiple solos allowed; turning all off re-enables mutes | Ref p.613 |
| Mute button | 3-state cycle: **unmuted → half-muted → muted → unmuted** | Half = plays at half volume | Ref p.614, 621 |
| Pan (rotary) | sticky centre | Stereo position; some VIs (VSL Vienna Instruments) ignore it — use the VI strip pan | Ref p.614 |
| `Test Sound` | — | Plays the staff's current sound | Ref p.614 |
| `Show`/`Hide` | enabled only for VI devices other than Sibelius Player | Shows the VI window | Ref p.614 |
| Sound read-out / menu | abbreviated program name (default) or Sound ID; in parentheses = automatic | Only reflects the start of the score; tooltip shows full program name and Sound ID. Menu (program names): sound set > group > family > program; (sound IDs): S3W tree + device extras. `(Auto)` resets; Shift+`(Auto)` resets all staves | Ref p.614 |
| Device menu | `(Auto)` + devices of the configuration | Prefer the Preferred Sounds page instead; Shift+choose applies to all staves | Ref p.615 |
| MIDI channel / slot read-out | normally read-only | Editable only with a specific device using a manual sound set (arrows at the right) | Ref p.615, 603 |
| Sibelius Player extra knobs | up to 6, sound-dependent (intonation, timbre, distortion, tremolo speed…) | Respond to **MIDI CC 91, 93, 74, 71, 73, 72** in that order; double-click resets; Shift+click the arrow under the meter shows/hides them on all staves | Ref p.613, 615 |

### 4.3 Click track strip and Click Settings

| Control | Behaviour | Source |
|---|---|---|
| Strip | Always right of the last staff strip; like a staff strip but with a `Settings` button instead of sound choice; has solo/mute | Ref p.615–616 |
| `Subdivide beats` | e.g. in 6/8 clicks lightly on every eighth | Ref p.617 |
| `Stress irregular beat groups` | Accents per the beat groups of irregular time signatures (e.g. 7/8) | Ref p.617 |
| First-beat sound / other-beats sound | Percussion sound by Sound ID or program name (per Display preference) | Ref p.617 |
| Play > Transport > `Click` | Mutes/unmutes the click track | Ref p.617 |

### 4.4 Group, VI, FX bus and master strips

| Strip | Controls | Source |
|---|---|---|
| Group strip | Group name (automatic, not editable); fader (keeps relative balance inside the group); solo; mute/half-mute. Changes reflect on the staff strips | Ref p.617 |
| VI strip | Name; `Show`/`Hide` (not for Sibelius Player); output volume fader; solo/mute all its staves; pan (for VIs ignoring MIDI pan); four rotary sends `FX1`–`FX4` → Effects Bus 1–4. Sibelius Player strip also has `Reverb` and `Chorus` return faders | Ref p.618–619 |
| FX bus strip | Bus name + output gain fader; taller: `TRIM` (input level), effect names, `Show`/`Hide` per effect | Ref p.619–620 |
| Master volume strip | Volume fader + meter (only affects VIs, not MIDI devices); expanded: `Show`/`Hide` for each of the 4 master insert effects | Ref p.620 |

### 4.5 Mute / solo, input device, SoundStage

| Topic | Fact | Source |
|---|---|---|
| Mute levels | full volume / half volume / silent — use half for "music minus one" learning, silent for practising your own part | Ref p.621 |
| Selection overrides mute | playing a passage selection plays the selected staves even if muted | Ref p.621 |
| Control from input device | MIDI control surfaces / keyboards with faders can drive the Mixer via Input Maps (see midi-input-maps.json) | Ref p.621 |
| SoundStage | Always on. New instruments get automatic pan and volume positions as on a concert stage (distance → volume and reverb), with layouts for orchestra, brass band, choir, string ensemble | Ref p.621–622 |
| Avoiding "organ" sound with many instruments | Balance volumes; set Espressivo to `Espressivo` or `Molto espressivo`; avoid unison phasing with Inspector `Play on pass` checkboxes; spread pan | Ref p.622 |

---

## 5. Transport (Play > Transport group and the Transport panel)

The manual has no dedicated chapter for the Transport panel; controls below are assembled from the shortcut table (Ref p.831), feature pages, the Ribbon command IDs and tooltips in the app binary (`strings` on `Contents/MacOS/Sibelius`, marked **bin**).

### 5.1 Play > Transport ribbon group

| Control | Behaviour | Shortcut (Win / Mac) | Source |
|---|---|---|---|
| `Play` (split button) | Starts from the playback line | Space (toggles Play/Stop) | Ref p.831; bin tooltip |
| Play menu > `Play From Selection` | From start of the current selection | P | Ref p.831, 208 |
| Play menu > `Replay` | From the previous starting position (replay line) | Ctrl+Space / Option+Space | Ref p.831, 595 |
| Play menu > `Play at Half-Speed` | Half the defined tempo, needs passage selection | Shift+Space | Ref p.594; bin |
| Play menu > `Move Playback Line to Selection` | | Y | Ref p.831 |
| Play menu > Loop (toggle loop mode) | Loops the selection | Alt+P / Option+P | Ref p.594; bin "Toggles loop mode." |
| `Stop` (split button) | Stops playback | Esc (Mac also Cmd+.); Space while playing | Ref p.831 |
| Stop menu > `All Notes Off` | Kills hanging notes | Shift+O | Ref p.831, 596 |
| Record | Flexi-time record (Note Input > Flexi-time > Record) | Ctrl+Shift+F / Cmd+Shift+F | Ref p.345; bin `transportRecord` |
| `Click` | Toggles the metronome click during playback | — | Ref p.617; bin tooltip |
| Rewind / Fast-forward | Moves the playback line; 0.2 s per press, accelerates when held | `[` / `]` (shortcut table) | Ref p.831, 666 |
| Move to Start / Move to End | Playback line to score start / end | Ctrl+[ / Cmd+[ and Ctrl+] / Cmd+] | Ref p.831; bin |
| Go to Playback Line | Scrolls view to the playback line | Shift+Y | Ref p.831 |
| Single-frame step | (video) | Shift+[ / Shift+] | Ref p.831, 666 |
| Live Playback toggle | | Ctrl+Alt+Shift+L / Cmd+Option+Shift+L | Ref p.831 |
| Mixer | show/hide | M | Ref p.831 |

Shortcut conflict: Ref p.666 prints rewind/fast-forward as Alt+[ / Option+[ and Alt+] / Option+], while the shortcut table (Ref p.831) lists plain `[` / `]`, which Ref p.594 also assigns to Ultimate's scrub. Treat the table as authoritative (*inferred*).

### 5.2 Transport panel (View > Panels > Transport, Ctrl+Alt+Y / Cmd+Option+Y)

| Element | Behaviour | Source |
|---|---|---|
| Buttons | Play, stop, record, click, rewind, fast-forward, to start, to end, loop (bin resource names `transportPlay`, `transportStop`, `transportRecord`, `transportClick`, `transportRewind`, `transportFastForward`, `transportToStart`, `transportToEnd`, `transportLoop`) | bin |
| Tempo slider | Temporarily changes playback speed (also Flexi-time recording speed); **not saved** with the score; ignored by timecode; disabled in ReWire. Range not documented (*gap*) | Ref p.638, 674, 693, 345 |
| Tempo read-out | current tempo in bpm | Ref p.670 |
| Timeline slider | Moves the playback line (and video) to any point | Ref p.824 (glossary), 666 |
| Timecode read-out (bottom left) | Score time incl. Timecode of first bar, not elapsed time | Ref p.671 |
| ReWire logo | in the blue panel at the bottom in ReWire mode | Ref p.692 |
| Panel tooltip | start/stop playback, tempo and timeline sliders, timecode of the current position | bin |
| Hardware | Control surfaces map their transport buttons to the Transport window; Loop+Rewind = to start, Loop+Fast-forward = to end | Ref p.392 |

---

## 6. Live Tempo (Play > Live Tempo group)

Live Tempo = conduct the tempo by tapping (computer key, MIDI key or MIDI pedal); Sibelius follows like an orchestra, keeps the last tempo when you stop tapping (Ref p.622).

### 6.1 Commands

| Command | Behaviour | Source |
|---|---|---|
| `Calibrate` | Dialog: radio buttons for input device (computer keyboard / MIDI keyboard / MIDI pedal), `Start Calibration`, tap along to a click; OK enabled once beats are received. Measures system latency + your reaction time. Recalibrate when changing input device or playback configuration | Ref p.622–623 |
| Live Tempo Options (dialog launcher of the group) | See 6.2; saved in the score | Ref p.623–624 |
| `Record` | Playback line turns red, a red count-in box appears; waits for first tap. Continues to end of score or next final barline / Fine. Stop with Esc or the Transport stop button. Warns if not calibrated | Ref p.625 |
| `Display` | Panorama-only graph above the top staff; vertical lines = barlines, centre line = written tempo, curve = recorded deviation; selection blocks out what Clear would remove | Ref p.625 |
| `Tap Points` dialog | See 6.3 | Ref p.626–627 |
| `Tap Point` (click mode) | Click the Live Tempo display to add a tap point snapped to the nearest rhythmic position (Mouse preferences); double-click display adds/removes | Ref p.627 |
| `Live Tempo` (toggle) | Must be on to hear the recorded performance; also preserved in MIDI/audio export when on | Ref p.628 |
| `Clear` | No selection: asks to clear whole score. Selection: clears that passage (playback then continues at the last recorded tempo until next Live Tempo data or tempo marking) | Ref p.628 |

### 6.2 Live Tempo Options

| Option | Default | Behaviour | Source |
|---|---|---|---|
| `Count-in` | **one bar** of beats (e.g. 3 taps in 3/4, plays on the 4th) | Includes pick-up bar beats | Ref p.624 |
| `Allow beat multiples` | **on** | Taps may be subdivisions or multiples of the beat | Ref p.624 |
| `Sensitivity` (slider) | — (not stated) | Left = smooth/consistent beat; right = follow each tap closely (lumpier during recording) | Ref p.624 |

### 6.3 Tap Points dialog

| Control | Behaviour | Source |
|---|---|---|
| `Add tap points` / `Remove tap points` | Mode | Ref p.626 |
| Range of Operation: `Use rhythm of top staff of selection` (+ `Include rests`) | Default when there is a selection: one tap point per note (and rest) of the top selected staff | Ref p.627 |
| `Apply to range of selection` | Uses Frequency settings in the selection | Ref p.627 |
| `Apply to entire score` | Ignores selection | Ref p.627 |
| `Replace existing tap points` | On = replace; off = add | Ref p.627 |
| Frequency of tap points | every beat / start of every bar / every half-bar | Ref p.627 |
| Behaviour | Sibelius waits at each tap point (no flywheel); a full bar without tap points returns to automatic interpretation. Tap points do not follow later rhythm edits | Ref p.627–628 |

### 6.4 Tap interpretation rules

| Situation | Rule | Source |
|---|---|---|
| Simple meter subdivision | multiples of 2 (8ths or 16ths in 4/4) | Ref p.628 |
| Compound meter subdivision | multiples of 3 or 6 | Ref p.628 |
| Fewer taps | half speed in duple = half notes; a third in triple = dotted halves; never less than once per bar (otherwise = stopped) | Ref p.628 |
| Irregular / additive meters | use the time signature's beam groups (Appearance > Reset Notes > Beam Groups to change) | Ref p.628 |
| Irregular bars | bar is examined for regular/irregular beat pattern | Ref p.629 |
| Fermata | held until next tap; if a gap follows (Dictionary/Inspector) tap 3 times: pause, gap, next beat | Ref p.629 |
| Repeats | a separate performance per pass; Clear removes all passes | Ref p.629 |
| New tempo markings | ignored while Live Tempo is on (performance wins); clear Live Tempo to apply | Ref p.629 |
| ReWire | Live Tempo disabled in ReWire mode | Ref p.629 |

---

## 7. Live Playback (Play > Live Playback group)

Live Playback stores per-note **velocity, duration and start offset** from Flexi-time recording or MIDI import (even per chord note) (Ref p.629).

| Item | Fact | Source |
|---|---|---|
| `Live Playback` toggle | **On by default in new scores**; remembered per score | Ref p.630 |
| Precedence | With Live Playback data present and the toggle on, dynamics, hairpins, MIDI-message text, Espressivo, Rubato and Rhythmic feel are NOT applied to those notes. Tempo text, metronome marks, rit./accel. and repeats are always observed | Ref p.630 |
| `Velocities` toggle | Bar-graph columns above the staff: full height = 127, filled part = velocity. Only when Live Playback on and note has `Live velocity` checked | Ref p.630 |
| Inspector `Live velocity` | 0–127 | Ref p.631 |
| Inspector `Live start position` | ticks; **256 ticks = quarter note**; −64 = a 16th early, +128 = an 8th late; may cross barlines | Ref p.631 |
| Inspector `Live duration` | ticks; independent of notated value | Ref p.632 |
| Multi-selection | shows blank when values differ; setting a value makes all equal | Ref p.632 |
| Graphical editing | drag a column; with a passage selected, clicking one bar sets all; drag across bars to draw a curve (chords get one value); filter a voice first to edit just that voice; Ctrl/Cmd-drag moves the columns up to 20 spaces above/below the staff | Ref p.632 |
| Creating data | Inspector checkboxes Velocity, Position, Duration create defaults: start 0, duration = notated ticks, **velocity 80** | Ref p.635 |
| Partial disable | Switch off Live duration + Live start position → Rubato/Rhythmic feel apply; switch off Live velocity → Espressivo and Expression text apply | Ref p.635 |

### 7.1 Transform Live Playback (Play > Live Playback > Transform)

No selection → asks whether to apply to the whole score. Two pages; one transformation per page, both can run together (Ref p.633).

| Page | Option | Parameters | Source |
|---|---|---|---|
| Velocities | `Leave unchanged` | | Ref p.633 |
| Velocities | `Constant velocity` | 0–127 | Ref p.633 |
| Velocities | `Louder` / `Softer` | add / subtract n, clamped to 127 / 0 | Ref p.633 |
| Velocities | `Crescendo/Diminuendo` | first and last velocity, linear scaling between (*inferred*: "scale") | Ref p.634 |
| Velocities | `Scale dynamic range` | min and max | Ref p.634 |
| Timings | `Leave unchanged` | | Ref p.634 |
| Timings | `Scale live durations` | % | Ref p.634 |
| Timings | `Set live durations n% of the notated durations` | % | Ref p.635 |
| Timings | `Constant live durations` | ticks (256 = quarter) | Ref p.635 |
| Timings | `Move earlier` / `Move later` | ticks (ahead / behind the beat) | Ref p.635 |
| Timings | `Scale start positions relative to notation` + `Keep durations constant` (**on** by default) | % | Ref p.635 |

---

## 8. Interpretation of your score

### 8.1 What Sibelius reads (Ref p.636)

Notes, chords, rests, accidentals, ties; clefs, key and time signatures; instruments (sound choice); ornaments (trills, mordents, turns); grace notes (appoggiaturas, acciaccaturas); standard articulations; tremolos and buzz rolls (z on stem); dynamic text (pp, sfz, "loud"); tempo text (Allegro, A Tempo, Come prima, Tempo primo), metronome marks and metric modulations; pauses (fermatas, caesuras, breath marks); other text (con sord., pizz., legato); repeats (endings, repeat barlines, codas, segnos); lines (slurs, trills, 8va, pedal, rit./accel., gliss., hairpins); guitar tab, bends, slides; percussion noteheads; transposing instruments (always sounding pitch); MIDI message text; hidden objects (hidden notes/dynamics/tempo still play).

### 8.2 Rules per notation

| Notation | Default playback | Per-item override (Inspector > Playback) | Source |
|---|---|---|---|
| Dynamics (Expression text) | Value from the Playback Dictionary (e.g. ff = maximum); final level also depends on Espressivo and articulations. Apply only to the attached staff and voice(s); voice assignment Alt/Option+1–4, Alt/Option+5 = all voices | — | Ref p.636–637 |
| Hairpins | End dynamic = written dynamic at the right end if present, else **one level up/down** (f cresc → ff; ff dim → f). Sustaining instruments (wind, brass, strings, voice) get a smooth in-note change on capable devices (Sibelius Sounds); percussive ones (piano, timpani, harp) change only at note starts | End dynamic drop-down: `auto` (default) or % with `Change` (from initial) or `Maximum velocity`; explicit value wins over later text | Ref p.637 |
| Trills | **12 alternations per second**, diatonic step (semitone or tone from the key signature), with tiny rhythmic variations | `Diatonic` off + `Half-steps` (0 = one-note tremolo); `Speed` (notes/s); `Play straight`; `Start on upper note`. Small accidental symbols above trill are not read | Ref p.637–638 |
| Mordents / turns | Per Dictionary Symbols page (`Play upper note first` setting per ornament); needs `Play back mordents` in Performance | — | Ref p.638, 645 |
| Tempo text / metronome marks | Tempo text words → bpm from the Dictionary; `q = 120` in Metronome mark text | Tempo slider only temporary (not saved) | Ref p.638 |
| Metric modulations | Played if typed in a system text style; any tied/`+` combinations, but left-hand combos need dictionary words | — | Ref p.638 |
| Rit./accel. lines | Default final tempo: **molto rit./molto rall. 50%**, **rit./rall. 75%**, **poco rit./poco rall. 90%**, **poco accel. 110%**, **accel. 133%**, **molto accel. 150%** of the initial tempo; line end = end of change; can be invisible | `Final tempo` (bpm or %), curve `Early` / `Late` / `Linear` | Ref p.638–639 |
| A tempo | **Not interpreted** automatically: add a hidden metronome mark | — | Ref p.639 |
| Fermatas | Length from Dictionary Articulations page; extends the note then resumes original tempo; must be on every staff with notes, otherwise that staff plays as written and holds its last coinciding note | `Fermata` checkbox on the last-ending note, `Extend duration` % (200 on a whole note = 8 quarters), `Add gap` % (25 on a whole note = 1 quarter) | Ref p.629, 639 |
| Caesura (system-attached) | Inserts silence per Dictionary Symbols page | Gap `After current note` / `After current beat` / `At symbol position` | Ref p.639–640 |
| Breath mark (staff-attached) | Shortens the preceding notes | Shorten by n beats or n quarters, plus maximum adjustment | Ref p.640 |
| Gliss./port. lines | Instrument default: chromatic steps for winds, continuous slide for strings | `Glissando type` (default `Instrument default`); Continuous: `Early` / `Late` / `Linear` | Ref p.640 |
| Harmonics | **Not played automatically**; use Play > Plug-ins > Harmonics or silent notehead + hidden sounding note in another voice | — | Ref p.640 |
| Pedaling | Plays only if written as **lines** (not text/symbols); applies to both staves when `Use same slot for all staves of keyboard instruments` is on (default) | — | Ref p.640 |
| Multi-staff instruments | A dynamic between the two staves of a piano/harp (or any 2-staff instrument) applies to both; place it near one staff or outside to restrict; `Affect adjacent staff` + distance threshold in Performance. Effects are tracked per staff: after divisi changes add hidden dynamics/techniques | — | Ref p.640–641 |
| Silencing | Switch off all `Play on pass` boxes; silent notehead (Alt/Option+Shift+9); text style option `Interpret during playback` off | — | Ref p.641 |

---

## 9. Performance dialog (Play > Interpretation > Performance)

Applies to playback and to MIDI/audio export (Ref p.641).

### 9.1 Espressivo

| Setting | Meaning | Default | Source |
|---|---|---|---|
| `Use Espressivo 2` | Newer algorithm: compares pitch/dynamic with more preceding notes and emphasises rhythmic contrasts | **on for new scores**, off for older scores | Ref p.641 |
| `Meccanico` | Literal; no dynamics/articulations except as marked | | Ref p.641 |
| `Senza Espressivo` | Tiny volume fluctuations, slight accents at bar/group starts | | Ref p.641 |
| `Poco Espressivo` | Slight dynamics following the contour (fast, Baroque) | | Ref p.641 |
| `Espressivo` | More dynamics | **default** | Ref p.642 |
| `Molto Espressivo` | Lots; good for large ensembles to separate lines | | Ref p.642 |

### 9.2 Rubato

| Setting | Meaning | Source |
|---|---|---|
| `Meccanico` | **Default**: no tempo variation except marked | Ref p.642 |
| `Senza Rubato` | Barely perceptible fluctuations | Ref p.642 |
| `Poco Rubato` | Small variation over a phrase | Ref p.642 |
| `Rubato` | Moderate; **recommended setting** (middle) | Ref p.642 |
| `Più Rubato` | Quite a lot | Ref p.642 |
| `Molto Rubato` | Maximum; may "lurch" | Ref p.642 |

Rubato follows phrase shapes; less in repetitive music and in large ensembles (Ref p.642).

### 9.3 Rhythmic feel

Default `Straight`. The manual gives tempo ranges and qualitative ratios, not numeric swing percentages; numeric values live in the Dictionary Rhythmic Feel effect (section 10.6) and were not printed (Ref p.642–643).

| Feel (Espressivo 2 list) | Manual description | Source |
|---|---|---|
| `Straight` | default | Ref p.642 |
| `Ballad swing` | gentle swing, 60–100 bpm, double-time 16ths | Ref p.642 |
| `Bebop` | lighter swing, 120–260 bpm | Ref p.642 |
| `Cool` | laid-back hard swing, 60–180 bpm | Ref p.642 |
| `Dotted eighths` | extreme swing (dotted 8th + 16th, *inferred* from name = 3:1) | Ref p.642 |
| `Fast Bop` | very light swing, 260–360 bpm | Ref p.642 |
| `Hard Bop` | hard swing, 120–260 bpm | Ref p.643 |
| `Heavy Swing` | 60–180 bpm, longer than triplet swing (> 2:1) | Ref p.643 |
| `Jazz Waltz` | easy swing in triple meter | Ref p.643 |
| `Light Waltz` / `Viennese Waltz` | shortens beat 1 (less / more) | Ref p.643 |
| `Light swing` | 180–220 bpm, small groups | Ref p.643 |
| `Minuet` | waltz feel, less variation than Light waltz | Ref p.643 |
| `Neo-bop` | 120–260 bpm, slightly heavier than regular swing | Ref p.643 |
| `Notes Inégales` / `Inégal` | triplet quarter + eighth (2:1) | Ref p.643 |
| `Swing sixteenths` | Regular swing applied to 16ths | Ref p.643 |
| `Triplet swing` | exact triplet quarter + eighth (**2:1**) | Ref p.643 |

| Legacy feel (old Espressivo) | Description | Source |
|---|---|---|
| `Light swing` / `Regular swing` / `Heavy swing` | pair of 8ths ≈ triplet quarter + eighth (approx. 2:1, lighter/heavier) | Ref p.643 |
| `Triplet swing` | exact 2:1 | Ref p.643 |
| `Shuffle` | light 16th swing | Ref p.643 |
| `Swung sixteenths` | regular swing on 16ths | Ref p.643 |
| `Dotted eighths` | extreme swing | Ref p.643 |
| `Notes Inégales` | 2:1 | Ref p.643 |
| `Light waltz` / `Viennese waltz` | shortened beat 1 | Ref p.643 |
| `Samba` | 16th feel, stresses beats 1 and 4 | Ref p.643 |
| `Rock` / `Pop` | stress 1 and 3, lighter 2 and 4, lighter still off-beats (Rock more) | Ref p.643 |
| `Reggae` | 16th pattern, strong 3rd and 4th 16ths | Ref p.643 |
| `Funk` | like Pop, beat 2 slightly early (4/4) | Ref p.643 |

Change feel mid-score with (hidden) Tempo text "Swing" / "Straight"; to swing 8ths vs 16ths in different passages, put hidden text where the fastest note value changes (Ref p.643–644).

### 9.4 Other Performance options

| Option | Values | Default | Source |
|---|---|---|---|
| Reverb (`Use reverb` checkbox + preset) | 7 presets: `Dry`, `Small room`, `Medium room`, `Large room`, `Ambient hall`, `Concert hall`, `Cathedral` (middle five from bin `IDS_REVERBTYPE_2…7`; ends from Ref) | not stated | Ref p.644; bin |
| Reverb mapping for MIDI devices | presets map to CC 91: Dry = 0 (no reverb), Cathedral ≈ max | | Ref p.644 |
| Sibelius Player reverb type | convolution (default) vs standard (Preferences) | convolution | Ref p.644 |
| `Gap after final barlines` | duration of pause after each final barline in multi-movement scores | not stated | Ref p.644 |
| `Also play gaps after section ends` | applies the gap at bars with Inspector `Section end` | **on** | Ref p.644 |
| Emphasize Meter: `Pitched instruments` | `Light` / `Medium` / `Heavy` (or disabled) | **Light** (new scores); disabled in old scores | Ref p.645 |
| Emphasize Meter: `Unpitched instruments` | same | **Medium** (new scores) | Ref p.645 |
| `Play back mordents` | checkbox | not stated | Ref p.645 |
| `Unslurred notes` (note length %) | % of written length | **100%** (full length, legato) | Ref p.645 |
| `Play ties between different voices` | don't re-strike the tied second note in another voice | **on** | Ref p.645 |
| `Affect adjacent staff` + minimum distance | dynamics between keyboard staves | **on** (*inferred*: default behaviour is to apply) | Ref p.645 |
| ReWire options | see section 13 | | Ref p.645 |
| `Play back single appoggiaturas at the attached note position` | distinguishes appoggiatura vs acciaccatura (pitched only) | not stated | Ref p.645 |
| `Velocity reduction for grace notes on unpitched staves` | `None` / `Small` / `Medium` / `Large` | not stated | Ref p.646 |

Performance dialog labels found only in the binary (bin, `PERFORMANCEDIALOG` resource strings; not described in the manual): group boxes `Style`, `Reverb`, `Emphasize Meter`, `Ornaments`, `Note Durations`, `Grace Notes`, `Dynamics between keyboard staves`, `Hidden Items`, `Mixer Faders`, `ReWire`; options `Play back hidden notes`, `Mixer faders scale note velocity as well as volume`, `Minimum distance from center of staff:` (unit `spaces`), `ReWire mode:` `Fixed tempo` / `Tempo track`, `Unpitched percussion:`. A note in the dialog says slurred-note lengths are set on the Dictionary Lines page.

Metric emphasis: strong beats slightly louder; in 4/4 beat 1 most, beat 3 a little less (Ref p.645).

Appoggiatura timing (Ref p.645–646): steals **half** of an undotted following note; before a dotted note it takes the undotted value (dotted quarter → quarter + eighth); several appoggiaturas share equally (two before a quarter = two 16ths + eighth); scaled inside tuplets; rhythmic feel applies to them; their own written value is ignored. Unpitched flams/drags/ruffs: grace notes get progressively louder up to the main note. Inspector `Grace note` menu: `acciaccatura - Before the beat`, `appoggiatura - On the beat, rhythmic`, `short appoggiatura - On the beat, arhythmic` (Inspector shortcut Ctrl+Shift+I / Cmd+Shift+I).

---

## 10. Playback Dictionary (Play > Interpretation > Dictionary; Sibelius Ultimate only)

Six pages: `Staff Text`, `System Text`, `Staff Lines`, `Articulations`, `Noteheads`, `Symbols` (Ref p.646). Edits travel with house styles / manuscript paper (Ref p.660).

### 10.1 Word list controls (Staff Text and System Text)

| Control | Behaviour | Source |
|---|---|---|
| `Up` / `Down` | Reorder (no playback effect) | Ref p.647 |
| `Rename` / `New` (copies selected word's effect) / `Duplicate` / `Delete` | Word management | Ref p.647 |
| `Case sensitive` | normally off ("swing" = "Swing" = "SWING") | Ref p.647 |
| `Whole word` | off = prefix match (any text starting "pizz" → pizzicato: "pizz", "pizz.", "pizzicato"); don't add a trailing period to abbreviations | Ref p.648 |
| `Regular expression` | see 10.9; only the predefined Repeat words use it | Ref p.648, 650 |
| `Effect` + `Effect Values` group | see tables below | Ref p.648 |

### 10.2 Staff Text effects

| Effect | Values | Source |
|---|---|---|
| `Control change` | `MIDI controller` (e.g. 1 modulation, 64 sustain, 91 reverb) + `Controller value` 0–127 | Ref p.648 |
| `Dynamic` | `Dynamic` 0–127 (realised as velocity, CC11 expression, CC1 modulation… per device), `Attack` 0–127, optional `Sound ID change` | Ref p.648 |
| `Dynamic change` | `Dynamic n% of current dynamic`, `Attack n% of current attack`, optional Sound ID change, `Change for` = `one note only` / `all subsequent notes` | Ref p.648 |
| `Dynamic envelope` (sfz, fp) | `Initial dynamic`, `Decay` (% of note length), optional `End dynamic` | Ref p.648 |
| `Program change` (discouraged) | `Program` 0–127, `Send bank change` → `Bank High` / `Bank Low` | Ref p.649 |
| `Sound ID change` | add/remove technique elements (10.7) | Ref p.649 |
| `Rhythmic Feel` | per staff; staff-attached feel overrides system feel | Ref p.649 |

The manual names words (ff, mf, loud, legato, pizz., arco, swing…) but **does not print the default dictionary velocity values per dynamic**; only "ff equates to the maximum dynamic" (Ref p.637). Values must be read from a score's dictionary (not available statically; *gap*).

### 10.3 System Text effects

| Effect | Values / defaults given | Source |
|---|---|---|
| `Metronome` | meaning of the note glyph before "=": `q =` → **1** beat (quarter), `e =` → **0.5**; all standard (incl. dotted) values predefined | Ref p.650 |
| `Repeat` | jump semantics, e.g. `D.C. al Coda`, `To Coda`, `Coda`; predefined with regular expressions | Ref p.650–651 |
| `Rhythmic Feel` | see 10.6; system-wide | Ref p.651 |
| `Rit./Accel.` (words; lines preferred) | `Scale tempo to n% of current tempo`, `Over n beats (quarters)` | Ref p.652 |
| `Tempo` | `Set tempo to n quarters/min`: **Allegro = 120**, **Lento = 60** (only these two printed) | Ref p.652 |
| `Tempo Scale` | **Slower = 90%**, **Faster = 110%** of current tempo | Ref p.652 |
| `Reset Tempo` | `Reset tempo to`: `Previous tempo marking` (default for **A tempo**), `Tempo marking at start of movement/section` (default for **Come prima**, **Tempo primo**), `Tempo marking at very start of score` | Ref p.652 |

Note: Ref p.639 says A tempo is not auto-interpreted (add a hidden metronome mark), while Ref p.652 lists a Reset Tempo effect whose default for A tempo is "Previous tempo marking" — the later page reflects the newer feature (*inferred*: the p.639 sentence is older text).

Predefined Technique-text feels: "ahead of the beat" / "behind the beat" (Ref p.651).

### 10.4 Staff Lines page

Each line type: optional Sound ID change with scope `Until end of line` (trills) or `Until end of last note under line` (slurs, 8va, hairpins); else the effect under "If no matching sound ID is available" (Ref p.653, 659).

| Effect | Parameters / defaults | Source |
|---|---|---|
| `Adjust durations of notes under line` (slurs) | `Adjust durations by n%` (>100 longer), `Adjust last note by n%` (shorten last note) — legato lengthening, last note shortened; default numbers not printed | Ref p.653–654 |
| `Transpose up/down 1/2 octaves` | octave lines (8va, 15mb…) | Ref p.654 |
| `Spread chord up/down for n milliseconds` | arpeggio lines | Ref p.654 |
| `Play crescendo or diminuendo` | hairpins | Ref p.654 |
| `Play trill` | trill lines | Ref p.654 |
| `Play sustain pedal` | pedal lines | Ref p.654 |
| `Play glissando/portamento` | gliss./port. lines | Ref p.654 |
| `Play guitar bend` | bend lines | Ref p.654 |
| `No playback effect` | ignore | Ref p.654 |

Any effect can be given to any line type, but Inspector per-item tuning only works on the native line type (Ref p.654).

### 10.5 Articulations page

| Effect | Defaults | Source |
|---|---|---|
| Sound ID change (e.g. up-bow → `+upbow`, down-bow → `+downbow`) | | Ref p.655 |
| `Play repeated notes` (tremolos, buzz rolls) | `Subdivide` n times (measured) or `Unmeasured` (as fast as possible) | Ref p.655 |
| `Adjust dynamic, attack and/or duration`: `Adjust dynamic to n% of current dynamic`, `Adjust attack to n% of current attack`, `Adjust duration to n% of the written duration` | **staccato: duration −50% (50%)**, **accent: dynamic +50% (150%)**, **down-bow: dynamic +10% and slightly shorter** | Ref p.655–656 |
| `Extend duration by n times written duration` (+ `Add gap of n% of written duration`) | fermatas: **regular 1.5×**, **long (square) 1.75×**, **short (triangular) 1.25×** | Ref p.656 |
| `No playback effect` | | Ref p.656 |

### 10.6 Rhythmic Feel effect parameters

| Control | Meaning | Source |
|---|---|---|
| `Shift all notes by n ticks` | + ahead / − behind the beat (e.g. drum kit ahead 8–16 ticks) | Ref p.651 |
| `Adjust quarter/eighth/sixteenth subdivisions of the beat` | value being swung (8ths for swing, quarters for waltz) | Ref p.651 |
| `Smaller note values` | `unchanged` / `double-time` / `proportional` (legacy; can make 16ths uneven) | Ref p.651–652 |
| `First subdivision` / `Second subdivision` / optional `Third subdivision` | `Swing (ticks)` and `Dynamic emphasis` (%). Example: pair of 8ths = 256 ticks; first 160 → second 96 (**ratio 160:96 = 5:3 ≈ 62.5%**), second emphasis 105% | Ref p.652 |

### 10.7 Noteheads and Symbols pages

| Page | Effect | Defaults | Source |
|---|---|---|---|
| Noteheads | Sound ID change (e.g. diamond → `+harmonic`) or adjust current dynamic only (ghost / cross notes quieter) | | Ref p.657 |
| Symbols | Sound ID change with scope (e.g. fall → `+fall`) | | Ref p.657 |
| Symbols | `Insert silence` (caesura): at end of current beat / end of shortest currently-sounding note / notated position of the symbol | | Ref p.658 |
| Symbols | `Duration of silence`: multiple of beat (0.5 × beat = 8th in 4/4, dotted 8th in 6/8) or n quarters | | Ref p.658 |
| Symbols | `Shorten prevailing notes' durations by` (breath mark): beats or quarters; `Prevent notes from being shortened to less than n% of their notated durations` **60%**; `Notes on all staves should end together` | | Ref p.658 |
| Symbols | `Play ornament`: `Trill`, `Mordent`, `Long Mordent`, `Turn`; `Play upper-note first` (inverted mordent / turn) | | Ref p.658 |
| Symbols | `No playback effect` | other ornaments (shakes, tremblements) have none by default | Ref p.658 |

### 10.8 Sound ID changes and timing

| Rule | Detail | Source |
|---|---|---|
| Syntax | `+element` adds, `-element` removes (no space), several allowed (`-mute +sul ponticello`), `[reset]` removes all | Ref p.658 |
| Examples | "pizz" → `+pizzicato`; "arco" → `-pizzicato` | Ref p.658 |
| Scope (Staff Text, Symbols) | `Until the next sound ID change` / `Until the start of the next note` / `Until the end of the next note` | Ref p.659 |
| Scope (Staff Lines) | `Until end of line` / `Until end of last note under line` | Ref p.659 |
| Availability | played only if a device in the configuration has the sound; device-independent | Ref p.659 |
| When items take effect | System text: at the **start of the bar** it is attached to. Staff text: at the **note** it is attached to. Staff lines: from attachment to line end | Ref p.659 |

### 10.9 Regular expressions (dictionary)

| Token | Meaning | Source |
|---|---|---|
| `^` / `$` | anchor start / end | Ref p.659 |
| `.` | any char (`\.` literal) | Ref p.659 |
| `*` / `+` | 0+ / 1+ of previous char or `[ ]` group | Ref p.659 |
| `[ ]` | character class, punctuation literal inside (e.g. `D[.$S]* al Coda`) | Ref p.659 |
| `\xNN` | hex character | Ref p.660 |
| `(x)\|(y)` | alternation | Ref p.660 |
| Notes | matches anywhere unless anchored; escape `. $ ^ [ ] ( ) * + \` | Ref p.660 |

---

## 11. Repeats (Play > Interpretation > Repeats)

| Item | Fact | Source |
|---|---|---|
| Dialog options | `Don't play repeats` / `Automatic repeats playback` (**default**) / `Manual repeats playback` | Ref p.661 |
| Manual order | comma-separated bar ranges (internal bar numbers, first bar incl. pick-up = 1); blank line = gap between movements; `Restore Default Order`; must be updated after adding/deleting bars | Ref p.665–666 |
| Repeat barline | repeats **once** by default (played twice); more passes via `Play on pass` checkboxes on the end repeat barline (1,2,3 on → played 4 times); ending lines at the same bar take precedence | Ref p.661–662 |
| Text override | system text "Play 3 times" / "Repeat 2 times" above the barline overrides checkboxes | Ref p.662 |
| Ending lines | number text sets Play on pass automatically ("1.–3." → 1,2,3; "1, 3, 5"); open right end sets `Last time ending` | Ref p.662 |
| D.C./D.S./Fine/To Coda | use the `Repeat (D.C./D.S./To Coda)` text style (attaches to bar end); exact case matters ("Fine" not "fine") | Ref p.663 |
| Segno | Notations > Symbols > Symbol (Z), top of Common category | Ref p.663 |
| Repeat bars | played back automatically | Ref p.663 |
| `Play on pass` (Inspector) | up to **8** passes; for notes, staff text, staff lines; all off = silent | Ref p.664 |
| `Last time ending` | open-ended ending lines only | Ref p.664 |
| `Jump at bar end` | **on** by default (jump at bar end, not at text position) | Ref p.664 |
| System text / system lines | ignore Play on pass (rit./accel. play every pass) | Ref p.664 |
| Skip bars (markers) | `jump to <name>` in Repeat text at end of previous bar + `marker <name>` in Tempo text at target; hide with Hide or a leading `~` | Ref p.664–665 |
| Repeat to fade | end repeat with several passes + hidden dim. hairpin on last pass set to **0% of maximum** | Ref p.665 |
| Debugging | Timecode `Above every bar` shows stacked timecodes per pass | Ref p.665 |

---

## 12. Video, Timecode and Hit Points (Play > Video group)

### 12.1 Video

| Item | Fact | Source |
|---|---|---|
| Add / Remove | Play > Video > Video > `Add Video` / `Remove Video` (warns) | Ref p.666 |
| Sync | follows playback line; seek with the Transport timeline, Rewind/Fast-forward (**0.2 s per press**, accelerate when held), Shift+[ / Shift+] = one frame | Ref p.666 |
| Formats | any OS-supported (Windows DirectShow/QMultimedia; Mac AVFoundation) | Ref p.667 |
| Storage | only the file path is saved; looked for first in the score's folder | Ref p.667 |
| Window | View > Panels > Video (Ctrl+Alt+V / Cmd+Option+V); hiding still plays audio; volume slider (left = silent); sizes `Half Size`, `Full Size`, `Double Size`, Full Screen (Esc restores); translucency switchable separately | Ref p.667–668 |
| Audio-only tracks | Add Video with file type `All files` (.wav, .mp3, .aiff…); window shrinks to controls; tempo slider changes the audio's pitch | Ref p.670 |
| Start settings | `Timecode of first bar`, `Start video at` (≥ first-bar timecode, or `start of score`), `Start video from` (skip lead-in) | Ref p.670 |
| Time entry formats | `1'00"`, `00:01:00:00`, `1:00'` all = one minute; a single integer = seconds (18 → 00:00:18:00) | Ref p.670 |

### 12.2 Timecode (Play > Video > Timecode dialog, saved in score)

| Option | Values | Source |
|---|---|---|
| Transport read-out | score time incl. Timecode of first bar offset (not elapsed playback time) + tempo in bpm | Ref p.670–671 |
| No external sync | no incoming SMPTE/MTC sync | Ref p.671 |
| `Above every bar` / `At start of every system` + `Position` (staff) | timecode text in the score (Timecode text style) | Ref p.672–673 |
| Units | `Frames` (01:23:04:13), `0.1 seconds` (1:23'4.5''), `Seconds` (1:23'4) | Ref p.673 |
| Frames per second | **15, 24, 25, 29.97 (non-drop), 29.97 (drop), 30 (non-drop), 100 (centiseconds)** | Ref p.673 |
| `Timecode of first bar` | HH:MM:SS:FF offset | Ref p.673 |
| `Duration at end of score` | writes total duration (e.g. 4'33'') on the last page, plus start offset | Ref p.673 |
| Calculation | includes repeats, tempo text, metronome marks, fermatas, rit./accel.; **excludes** the tempo slider | Ref p.673–674 |
| Parts | not shown in parts by default (Multiple Part Appearance > House Style) | Ref p.673 |

### 12.3 Hit points

| Item | Fact | Source |
|---|---|---|
| Create | Video window `Add Hit Point` button or Play > Video > Hit Point > `Create Hit Point` — at the playback line position | Ref p.674 |
| `Edit Hit Points` dialog | shortcut **Alt+Shift+P / Option+Shift+P**; columns `Timecode` (editable), `Bar.beat.100ths` (read-only, e.g. 64.2.96; hundredths omitted on a beat), `Name` (editable, Return to commit); `New` (adds at score start), `Delete`, `Delete All`, `Shift All` (± offset, integers = seconds, e.g. −4) | Ref p.674–676 |
| Related plug-ins | Fit Selection to Time; Add Hit Point Staff | Ref p.676 |
| Text styles | `Timecode`, `Hit points`, `Duration at end of score` | Ref p.676 |

---

## 13. Playback plug-ins, Sibelius Sounds / Player, virtual instruments, ReWire

### 13.1 Playback plug-ins (Play > Plug-ins; Ultimate only)

| Plug-in | What it does | Key options / defaults | Source |
|---|---|---|---|
| Add Continuous Control Changes | Writes MIDI CC messages under horizontal lines from Notations > Lines | Presets for third-party libraries (`Load Preset`, `Add Preset`, `Save Preset`); `Signal Type` sine, square, triangle, sawtooth, exponential… | Ref p.676 |
| Cresc./Dim. Playback | Inserts hidden CC7/CC11 ramps for hairpins on devices that can't change dynamics within a note | every hairpin or first only; start/end dynamic; **CC 7 (volume) default**, or CC 11 | Ref p.677 |
| Harmonics Playback | Uses Live Playback + MIDI messages to sound harmonics | needs Live Playback on; rerun after transposing | Ref p.677 |
| Ornament Playback (legacy) | Inserts MIDI messages for mordents/turns | `Mordent` (`Lower`/`Upper`) or `Turn` (`Inverted`), `Chromatic` (off = diatonic), `At end of note` (turns), `Add symbol` | Ref p.677–678 |
| Quarter-Tone Playback | Pitch-bend messages for quarter tones | pitch-bend amount (leave default) | Ref p.678 |
| Strummer | Spreads chord notes via Live Playback | which chords (≥ 4 notes best), down/up pattern: half/quarter/eighth-beat, strictly alternating, all down, all up, `Use pattern` (string of d/u repeated, e.g. "dud" over 8 chords → dudduddu); spread in ticks (256 = quarter); annotation none / text d,u / bowing articulations | Ref p.678 |

### 13.2 Sibelius Sounds and Sibelius Player

| Item | Fact | Source |
|---|---|---|
| Library | Avid Orchestra (all orchestral instruments; legato, détaché/portato, staccato, accent, trills; mutes, flutter, unmeasured tremolo; solo/chamber/tutti strings; Wagner tuba, alto flute, heckelphone, lithophone; Baroque trumpet, oboe d'amore), jazz/rock/pop/world (saxes with doits/falls, vintage keys, synths, guitars, basses, percussion), Hauptwerk pipe organ (> 20 stops), Fanfare and Rumble marching | Ref p.679 |
| Engine | Sibelius Player, based on Pro Tools' Structure sampler | Ref p.679 |
| Requirements | > 35 GB disk, 64-bit OS, ideally ≥ 4 GB RAM, SSD recommended; large orchestral score > 3 GB RAM for sounds | Ref p.679 |
| Low memory | warning at ~**400 MB** free (offer Lite/fewer slots/continue); error and stop loading at ~**200 MB** free | Ref p.680 |
| Loading | background loading on open (½–2 min), % in status bar; starting playback early shows a progress bar; Cancel cancels playback only | Ref p.680 |
| Channels | up to **128**; RAM < 1 GB → 32, 2 GB → 64, > 2 GB → 128; override in Preferences | Ref p.680 |
| Channel sharing | sounds reachable by switches (keyswitch, CC value, velocity) share a channel (violin arco/pizz/tremolo; trumpet open/muted); a different instrument needs another channel. When out of channels, staves in the same family are doubled onto one channel (e.g. woodwinds all on bassoon) | Ref p.680 |
| Estimates | 2 GB RAM ≈ 32–40 simultaneous sounds, 4 GB ≈ 50–60 | Ref p.687 |
| Latency guidance | > ~20 ms is too high for input; good interfaces ≤ 5 ms | Ref p.687 |
| Export trick | File > Export > Audio renders slower than real time to avoid glitches | Ref p.687 |

### 13.3 MIDI / virtual-instrument background

| Item | Fact | Source |
|---|---|---|
| Program numbers | 0–127 (GM: 0 piano … 127 gunshot); flute = GM program 73; Sibelius usually corrects 0/1-based numbering | Ref p.681–682 |
| GM2 | adds 128 sounds | Ref p.681 |
| Banks | MSB/LSB (CC0/CC32); bank = MSB×128 + LSB | Ref p.682, 697 |
| Channels | 16 timbres per MIDI device; volume, pan, pedal apply per channel | Ref p.682 |
| MIDI files | lack slurs, articulations, layout, enharmonic spelling; use MusicXML for notation transfer | Ref p.682–683 |
| VI formats | VST (Win+Mac), AU (Mac). AAX, DXi, MAS not supported | Ref p.685 |
| Auto-loading VIs | Sibelius Player, Kontakt / Kontakt Player, ARIA Player; others need manual loading | Ref p.688 |
| Garritan GPO | GPO3 = KontaktPlayer2 + "Garritan Personal Orchestra" set; GPO4 = ARIA Player + "Garritan Personal Orchestra 4.0"; each extra instance = 16 more slots | Ref p.688–689 |
| Single-channel VI recipe | base config on Sibelius Sounds, activate VI, Sound set `(none)`, manual sound set Sound ID `keyboard.piano.grand`, Preferred Sounds Keyboard > Piano > Grand → that device | Ref p.691 |
| Soundfonts | Win: via a VI such as Cakewalk sfz; Mac: copy .sf2/.dls into `/Library/Audio/Sound/Banks`, pick it in DLSMusicDevice's Sound Bank menu (one bank per instance) | Ref p.691–692 |
| Effect suggestion | limiter at −3 dB or −6 dB on the master to avoid clipping | Ref p.686 |

### 13.4 ReWire

| Item | Fact | Source |
|---|---|---|
| Role | Sibelius is a ReWire *synth* (client) app; DAW is the mixer (host); audio goes to the DAW; ReWire logo appears in the Transport window; audio interface controls disabled | Ref p.692 |
| Tempo modes (Performance dialog, saved in score) | `Fixed tempo` (**default**) / `Tempo track` (share tempo map via MIDI file) | Ref p.693 |
| Disabled in ReWire | tempo slider, Live Tempo recording, rewind/fast-forward; Flexi-time click can't follow | Ref p.693–694 |
| Audio Engine Options buttons | `Repair` (fix ReWire association), `Clean Up` (stop starting in ReWire mode) | Ref p.694 |
| MIDI devices | produce no audio in the DAW | Ref p.694 |

---

## 14. MIDI messages (text commands)

Typed in any **staff** text style (Technique / Expression), alone or after visible text; everything from `~` on is auto-hidden (gray with View > Invisibles > Hidden Objects, Alt+Shift+H / Option+Shift+H). Values 0–127 decimal, binary `b0111101`, or hex `h5C` (≤ 7F; `h` lowercase, digits any case). Command letters are case-sensitive. Several messages after one tilde separated by space/Return: `~P43 A65 C64,127`. Turn off `Transpose chord/note names` for that text style so letters aren't transposed. Numbers count from 0 (Ref p.693–695).

| Syntax | Message | Notes | Source |
|---|---|---|---|
| `~P program` | Program change (0-based) | e.g. `~P76` | Ref p.696 |
| `~P bank,program` | Bank + program | bank < 128 → LSB only; ≥ 128 → MSB/LSB via bank = MSB×128+LSB | Ref p.696 |
| `~P MSB,LSB,program` | Bank MSB/LSB + program | −1 = don't send that byte; e.g. `~P64,2,36` | Ref p.696 |
| `~p …` | Same as `~P` but program numbers 1-based | SC-88 dog: `~p1,0,124` = `~p128,124` = `~P1,0,123`; XG PianoStr `~p0,40,1` | Ref p.696 |
| `~C controller,value` | Control change | e.g. `~C64,127` | Ref p.697 |
| `~B lsb,msb` (`~B0,bend-by`) | Pitch bend | 64 = no bend; each unit = 1/32 semitone at ±2 st range; `~B0,96` +1 st, `~B0,32` −1 st; first byte = fine (1/128 of a unit), e.g. `~B127,64`. Persists until reset with `~B0,64` | Ref p.697–698 |
| `~C101,0 C100,0 C6,n` | Pitch-bend range n semitones (0–12) via RPN 0 | then bend-by step = 64/n per semitone (n=12: +4 st = `~B0,85`); close with `~C101,127 ~C100,127` | Ref p.698 |
| `~A pressure` | Channel aftertouch | `~A64` | Ref p.698 |
| `~a pitch,pressure` | Polyphonic aftertouch | `~a60,64` | Ref p.698 |
| `~N note,velocity` | NoteOn | 60 = middle C; needs a NoteOff | Ref p.700 |
| `~O note,velocity` | NoteOff | velocity often ignored; use 64 | Ref p.700 |
| `~X bytes` | System exclusive | end with `hf7` unless followed by `~D` | Ref p.700 |
| `~D bytes` | SysEx continuation data | | Ref p.700 |
| `~S bytes` | System real-time | `~ShFA` start, `~ShFB` continue, `~ShFC` stop. System common not supported | Ref p.700 |

Common controllers (Ref p.697–700):

| CC | Name | Values / notes |
|---|---|---|
| 0 / 32 | Bank MSB / LSB | |
| 1 | Modulation (vibrato) | 0 none – 127 max |
| 2 | Breath | wind synths |
| 5 | Portamento time | 0 fastest – 127 slowest |
| 6 / 38 | Data entry | with 96–101 (RPN/NRPN) |
| 7 | Volume | Mixer faders drive this; 0–127 |
| 10 | Pan | 0 left, 64 centre, 127 right |
| 11 | Expression | fraction of CC7: 127 = 100%, 64 = 50% |
| 64 | Sustain pedal | 127 on, 0 off, intermediate = half-pedal on some devices; Ped. lines generate it automatically |
| 64–67 | Switches (portamento, sustain, sostenuto, soft) | |
| 67 | Soft pedal (una corda) | 127 on / 0 off |
| 84 | Portamento control | < 60 from below, > 60 from above |
| 91 | Reverb depth | Performance reverb presets map here |
| 91–95 | Effect depths | reverb, chorus… |
| 121 | Reset all controllers | |
| 122 | Local control | |
| 124–127 | Omni / mono / poly modes | |
| 91, 93, 74, 71, 73, 72 | Sibelius Player extra staff knobs (order) | Ref p.615 |

Volume vs velocity: velocity is per note (how hard struck, may change timbre); CC7 is like an amplifier knob (Ref p.699).

---

## 15. SoundWorld and Sound IDs

| Concept | Fact | Source |
|---|---|---|
| SoundWorld | Avid's patented, device-independent naming scheme for timbres | Ref p.701 |
| Sound ID | dotted path: family.instrument[.techniques], e.g. `woodwind.flutes.flute`, `woodwind.flutes.piccolo.flutter-tongue`, `strings.violin.ensemble.pizzicato` | Ref p.701 |
| S3W | *Sibelius Standard SoundWorld* — the tree of all Sound IDs Sibelius knows (full list: [`sound-ids.json`](sound-ids.json)) | Ref p.701 |
| Sound set | XML per device: Sound IDs it can play + MIDI messages (program, CC, keyswitches) + capabilities (polyphony, special channels like GM ch. 10) | Ref p.701; [`SOUND_SETS.md`](SOUND_SETS.md) |
| Where Sound IDs appear | instrument preferred Sound ID (Edit Instruments), Mixer, per percussion notehead, playing techniques/articulations in the Dictionary | Ref p.701 |
| Resolution | staff starts with its initial Sound ID (solo violin = `strings.violin`); dictionary items add/remove elements as the score proceeds | Ref p.701 |

### 15.1 Substitution (fall-back) rule (Ref p.702)

Given an unavailable ID (e.g. `strings.violin.staccato.mute`):
1. Depth-first search of its **descendants** in tree order: first child, its first child… then siblings of leaves (e.g. `…mute.stradivarius`).
2. If none playable, go to the **parent** (`strings.violin.staccato`), try it, then its descendants in order.
3. Then the grandparent (`strings.violin`), and so on up the tree, until a playable sound is found.
Sibling order (e.g. `strings.violin` before `strings.viola`) is a defined priority. Unavailability can also be caused by running out of slots/channels.

### 15.2 Element order in an ID (descending priority) (Ref p.702–703)

| # | Group | Examples |
|---|---|---|
| 1 | Macro quality | pizzicato, pizzicato.snap, pizzicato.secco, bisbigliando, col legno, snares on, snares off |
| 2 | Ensemble | `ensemble` present = section; absent = solo |
| 3 | Duration | staccato, staccato.wedge, staccato.detaché, spiccato, legato |
| 4 | Attack / dynamics | accent, crescendo, diminuendo, fortepiano, sforzato, sforzato.sforzatissimo, non vibrato, vibrato |
| 5 | Micro quality | sul tasto, sul pont, sul tasto.flautando, mute, mute.harmon, mute.cup, mute.straight, open |
| 6 | Ornament | trill, tremolo, mordent, turn, flutter-tongue, glissando, scoop, fall |
| 7 | Players | e.g. `2 players` |
| 8 | Repetition speed | slow, fast |
| 9 | Length modifier | long, short |
| 10 | Variant n | `.1`, `.2` for near-identical sounds |

Consequences: `strings.violin.staccato` is preferred over `strings.violin.mute` as a substitute for `staccato.mute`. Elements within one group are **mutually exclusive**: adding `col legno` to `strings.violin.pizzicato` replaces pizzicato → `strings.violin.col legno` (Ref p.703).

---

## 16. NotePerformer, VST3 and playback data export (newer than the manual text)

The Reference manual never mentions NotePerformer. Evidence below is from *What's New* and from strings in the app binary (bin = `strings` on `Contents/MacOS/Sibelius`; static only).

| Item | Fact | Source |
|---|---|---|
| VST3 | Sibelius 2026.5 adds VST3 (alongside AU on macOS and VST2) for instruments in playback configurations and for audio processing in the Mixer; plug-in folders are scanned at first launch; set up via Playback Devices > Available devices > Activate > choose sound set > Save | WN p.13 |
| NotePerformer export trim | hidden preference `/Sibelius/Application/NotePerformerExportAudioTrim`: when exporting audio with a NotePerformer configuration, trims **1 second** from the start to compensate NotePerformer's one-second playback delay (look-ahead) | bin |
| Playback Data Export | hidden preference `/Sibelius/Application/EnablePlaybackDataExport`: per-staff JSON export plus a debounced auto-export trigger for "playback-data consumers" (the string names one such consumer); only active with a sound set declaring `PlaybackDataExport`; JSON contains `track_id` | bin |
| Sound set side | SoundSet.dtd version 50004 (Jan 2026) adds `PlaybackDataExport`, `TrackIdEncoding`, `InitController`: each staff gets an integer id sent as two CCs ((HighCC<<7)\|LowCC) so a plug-in can match MIDI to the exported JSON | [`SOUND_SETS.md`](SOUND_SETS.md) |
| Other flags | `EnableStepTimePlayback` ("Enables step-time playback"), `ADueSoundIDSupport` ("a due" Sound ID parsing), `VSTPlayPosFix` (report the real playback cursor position to VSTs), `CopyPasteMIDI` (copy/paste MIDI to the system clipboard; Pro Tools 2024.3+ interop, Ref p.155) | bin |

*Inferred:* look-ahead players (NotePerformer-style) need a fixed latency compensation; Sibelius handles it at export only by trimming 1 s.

---

## 17. Export Audio / Video / MIDI (File > Export)

### 17.1 Audio (Ref p.144–145)

| Option | Values / default | Notes |
|---|---|---|
| Requirement | configuration must use virtual instruments; MIDI-device staves are not rendered (yellow triangle = some staves skipped, red circle = none) | Ref p.144 |
| Playback configuration | choosable in the export page | Ref p.144 |
| `Omit muted instruments` | checkbox | Ref p.144 |
| Start | from score start or from the playback line | Ref p.144 |
| Formats | **WAV**, **AIFF**, **MP3** | Ref p.144 |
| WAV/AIFF | bit depth + sample rate; **16-bit / 44.1 kHz** normally sufficient (CD quality) | Ref p.145 |
| MP3 | `Bit Rate` (kbps) + sample rate **44.1 or 48 kHz**; ID3 tags from score info | Ref p.145 |
| Info | shows duration and approximate file size | Ref p.145 |
| Rendering | offline (silent), faster or slower than real time, glitch-free; Cancel keeps the partial file | Ref p.145 |
| Plug-ins | `Export Selection as Audio` (passage); `Export Each Staff as Audio` (stems; `Export multi-staff instruments together` / `Export each staff separately`); `Rehearsal Recordings` (one track per part with that part forward via half-mute or volume scaling and pan; `Set/Clear` part list) | Ref p.145 |
| Live Tempo | preserved in export when Live Tempo is on | Ref p.628 |

### 17.2 Video (Ref p.146–148)

| Option | Values / default |
|---|---|
| Format | WMV (Windows) / MOV (Mac); needs VI configuration; `Omit muted instruments` |
| Display | show playback line (yes/no); score paper texture or plain white background; choose staves shown (all by default) or preserve exact layout; Preview |
| Resolution | `Fastest (360p)` 480×360 4:3; `Standard (480p)` 640×480 4:3 (normally sufficient); `HD (720p)` 1280×720 16:9; `Full HD (1080p)` 1920×1080 16:9 |
| Page size tips for manual layout | 360p/480p: 297 × 222.8 mm; 720p/1080p: 297 × 167 mm (11.69 × 6.58 in) |
| Other | `Filename`, `Save to folder` + `Browse`; offline render; parts: export from the part tab (only its staves shown, all instruments audible) |

### 17.3 MIDI (Ref p.154–155)

| Option | Values / default |
|---|---|
| Target | `The current playback device` / `A different playback device` (sound set list); **default: General MIDI** (writes the right CCs and keyswitches for the chosen set) |
| File type | `Type 0` / `Type 1` (**Type 1 recommended/default**) |
| `Tick resolution` | **256 PPQN** default = Sibelius internal resolution (higher values add no precision) |
| `Export pick-up bars as full bars padded with rests` | **on**; switch off for DAW tempo-track / ReWire use |
| `Omit muted instruments` | **on** |
| Included | Espressivo, Rubato and Rhythmic feel are baked in ("MIDI file improver"); repeats unrolled unless `Don't play repeats` |
| Rubato warning | Rubato moves note start times (no tempo events) → set `Meccanico` for quantized MIDI |
| Batch | Convert Folder of Scores to MIDI; Export Each Instrument as MIDI |
| Copy/paste MIDI | with Pro Tools 2024.3+ via clipboard |

Local preference keys observed (names exact from `~/Library/Preferences/com.avid.sibelius.plist`; values are this machine's current values, which match the documented defaults where one exists): `MIDIExportIsType1` True, `MIDIExportResolution` 256, `MIDIExportPadPickupBars` True, `MIDIExportOmitsMutedInstruments` True, `MIDIExportOverrideSoundSet` "General MIDI", `AudioExportOmitsMutedInstruments` True, `VideoExportOmitsMutedInstruments` True, `BytesPerSampleForExport` 2 (= 16-bit), `UseConvolutionReverb` True, `UseConvolutionReverbInFlexiTime` False, `FollowScore` True, `DisplayProgramNames` True, `AutomaticallyAllocateSlotForClick` True, click: `ClickHighDrumSoundID` `unpitched.wood.high.woodblock`, `ClickLowDrumSoundID` `unpitched.wood.low.woodblock`, `ClickInPlayback` False, `ClickInRecord` True, `ClickOffbeats` True, `ClickUseGroups` True, `NoteOffsForAllPitches` False, `ConvertLiveVelocitiesToDynamics` True.

---

## 18. Keyboard shortcuts (playback and related)

| Command | Windows | Mac | Source |
|---|---|---|---|
| Play / Stop | Space | Space | Ref p.831 |
| Replay | Ctrl+Space | Option+Space | Ref p.831 |
| Play From Selection | P | P | Ref p.831 |
| Play at Half-speed | Shift+Space | Shift+Space | Ref p.594 |
| Loop Selection | Alt+P | Option+P | Ref p.594 |
| Rewind / fast-forward (0.2 s steps) | [ / ] | [ / ] | Ref p.831 |
| Back / forward one video frame | Shift+[ / Shift+] | Shift+[ / Shift+] | Ref p.831 |
| Stop | Esc | Esc / Cmd+. | Ref p.831 |
| All Notes Off | Shift+O | Shift+O | Ref p.831 |
| Playback line to start / end | Ctrl+[ / Ctrl+] | Cmd+[ / Cmd+] | Ref p.831 |
| Playback line to selection | Y | Y | Ref p.831 |
| Go to playback line | Shift+Y | Shift+Y | Ref p.831 |
| Live Playback on/off | Ctrl+Alt+Shift+L | Cmd+Option+Shift+L | Ref p.831 |
| Mixer | M | M | Ref p.831 |
| Edit Hit Points | Alt+Shift+P | Option+Shift+P | Ref p.831, 674 |
| Transport panel | Ctrl+Alt+Y | Cmd+Option+Y | Ref p.594, 813 |
| Video panel | Ctrl+Alt+V | Cmd+Option+V | Ref p.667 |
| Flexi-time record | Ctrl+Shift+F | Cmd+Shift+F | Ref p.345 |
| Inspector (Playback panel) | Ctrl+Shift+I | Cmd+Shift+I | Ref p.646 |
| Show hidden objects (MIDI messages) | Alt+Shift+H | Option+Shift+H | Ref p.677 |
| Silent notehead | Alt+Shift+9 | Option+Shift+9 | Ref p.641 |
| Dynamic voice assignment | Alt+1–4 / Alt+5 all | Option+1–4 / Option+5 | Ref p.637 |
| Scrub (Ultimate) | [ / ] | [ / ] | Ref p.594 |

---

## 19. Values Piano Trainer can adopt

Sibelius values are **exact** with source; rows marked *proposal* are our own defaults where the manual gives none.

| Area | Value | Source |
|---|---|---|
| Tick resolution | **256 ticks per quarter** (MIDI export PPQN 256) | Ref p.631, 155 |
| Transport keys | Space play/stop, P play from selection, Ctrl/Option+Space replay, Shift+Space half speed, Alt/Option+P loop, `[`/`]` step 0.2 s, Ctrl/Cmd+[ / ] to start/end, Y line to selection, Shift+Y go to line, Esc stop, Shift+O all notes off, M mixer | Ref p.594, 831 |
| Default staff volume | **95 / 127**, pan centre, mute cycle full → half → off | Ref p.613–614, 621 |
| Performance defaults (new score) | Espressivo 2 on, Espressivo `Espressivo`, Rubato `Meccanico` (recommended `Rubato`), Rhythmic feel `Straight`, metric emphasis pitched `Light` / unpitched `Medium`, unslurred notes 100%, play ties between voices on, gap after section ends on | Ref p.641–645 |
| Espressivo levels | Meccanico, Senza Espressivo, Poco Espressivo, Espressivo, Molto Espressivo | Ref p.641–642 |
| Rubato levels | Meccanico, Senza Rubato, Poco Rubato, Rubato, Più Rubato, Molto Rubato | Ref p.642 |
| Swing ratios | Triplet swing 2:1 (≈ 66.7%); Dictionary example 160:96 ticks (62.5%); Dotted eighths 3:1 (75%, *inferred*); Heavy swing > 2:1 | Ref p.643, 652 |
| Articulation effects | staccato 50% duration; accent +50% dynamic; down-bow +10% dynamic, slightly shorter | Ref p.655–656 |
| Fermata length | normal 1.5×, long 1.75×, short 1.25× written value; optional gap % | Ref p.656 |
| Breath mark | minimum 60% of notated duration after shortening | Ref p.658 |
| Rit./accel. targets | molto rit 50%, rit 75%, poco rit 90%, poco accel 110%, accel 133%, molto accel 150%; curve Early / Late / Linear | Ref p.639 |
| Tempo words | Allegro 120, Lento 60; Slower ×0.9, Faster ×1.1; A tempo → previous tempo marking; Tempo primo / Come prima → start of movement | Ref p.652 |
| Hairpin end | written dynamic, else one dynamic level up/down; sustaining instruments ramp inside the note, piano only at note starts | Ref p.637 |
| Trills | 12 notes/s, diatonic upper neighbour, slight humanisation; options start on upper note, semitone count, speed | Ref p.637–638 |
| Appoggiatura | takes half of an undotted note / the undotted value of a dotted note; acciaccatura before the beat | Ref p.645–646 |
| Live Playback defaults | new data velocity **80**, start offset 0, duration = notated ticks | Ref p.635 |
| Pedal | only pedal *lines* play; applies to both piano staves; CC64 127/0 | Ref p.640, 699 |
| Dynamics between piano staves | apply to both staves; `Affect adjacent staff` + distance threshold | Ref p.640–641 |
| Pitch bend | 64 = centre, 32 units per semitone at ±2 st | Ref p.697 |
| Click sounds | high/low woodblock (`unpitched.wood.high.woodblock` / `unpitched.wood.low.woodblock`), subdivide beats, stress irregular beat groups | local prefs; Ref p.617 |
| Audio export | 16-bit / 44.1 kHz WAV default; offline render | Ref p.145 |
| Audio engine | 44100 Hz, buffer 1024 (≈ 23 ms); input latency target < 20 ms | Ref p.607, 687 |
| Dynamics → velocity | *proposal* (manual only says ff = maximum): ppp 16, pp 33, p 49, mp 64, mf 80, f 96, ff 112, fff 127 — keep in one editable dictionary table like Sibelius's | *proposal*; Ref p.637 |
| Sound fallback | resolve a sound by dotted ID with parent-walk fallback (Sound ID tree) | Ref p.702 |
