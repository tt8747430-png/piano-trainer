# Sibelius 26.8 MIDI input, MIDI import and MIDI export: every option, with UI label and default

Sources (tag in each row):
- **Ref p.N**: Sibelius Reference Guide (`Sibelius Reference.txt` text extraction). N is the PDF page marker; the printed page number is N − 56.
- **bin**: UI strings in the app binary `/Applications/Sibelius.app/Contents/MacOS/Sibelius` (static `strings` only), with the dialog resource ID they belong to (for example `IDD_PREFERENCESDIALOG_INPUTDEVICES`). An `&` in a label marks the mnemonic (underlined) letter and is left out here.
- **plist**: the stored value on this Mac in `~/Library/Preferences/com.avid.sibelius.plist` (key path under `PreferencesAll`). Sibelius has been used a little on this Mac, so a plist value is the **current** value, not necessarily the factory default. Where the manual and the plist disagree, both are given.
- **json**: `midi-input-maps.json` in this folder (parsed from `Components/Input Maps/*.xml`).

Each row is tagged **exact** (taken directly from the source named) or **inferred** (with the reasoning). "not documented" means no source above gives the value.

Where the MIDI settings live in Sibelius:
- **App-wide preferences** (File > Preferences, shortcut Command+,): the **Input Devices** page (devices, MIDI thru, latency) and the **Note Input** page (step-time, pitch-before-duration, editing); in Sibelius Ultimate some of these are on a separate **Step-time and Flexi-time** page (chord window, transposing staves, percussion, wrong-note filter). Ref p.179, p.333–338, exact.
- **Flexi-time Options** dialog (Note Input > Flexi-time dialog launcher, shortcut Command+Shift+O): two tabs, **Flexi-time** and **Notation**. The **Notation** tab is shared with the Open MIDI File dialog. Ref p.348–351, p.92, exact.
- **Open MIDI File** dialog (File > Open a .mid) with tabs **MIDI File** and **Notation**; and the **Import MIDI** page (File > Import) for importing into an existing score. Ref p.90–101, exact.
- **MIDI Export Options** (File > Export > MIDI). Ref p.154–155, exact.

---

## 1 Connecting MIDI devices

| # | Item | Detail | Source | Tag |
|---|---|---|---|---|
| 1.1 | Three setup steps | Connect the hardware, install any driver software, then set up MIDI in Sibelius on the Input Devices page (section 2). | Ref p.72 | exact |
| 1.2 | USB MIDI devices | Modern controller keyboards connect with one USB cable; no separate MIDI interface is needed. Install any driver the maker supplies. | Ref p.72–73 | exact |
| 1.3 | Power on before launch | Switch USB MIDI devices on **before** starting Sibelius, or Sibelius may not detect them at launch. | Ref p.73 | exact |
| 1.4 | Bus-powered devices | Some only work reliably when plugged straight into the computer, not into an unpowered USB hub. | Ref p.73 | exact |
| 1.5 | MIDI interface (5-pin DIN) | Only needed for devices with no USB. For note input: keyboard **Out** to interface **In**. For playback to an external sound module: interface **Out** to device **In**. | Ref p.73 | exact |
| 1.6 | Device connected while Sibelius is running | Click **Find New Input Devices** on the Input Devices page. If the device still does not appear, save, quit and restart Sibelius with the device switched on. | Ref p.338 | exact |
| 1.7 | Troubleshooting | Keyboard MIDI OUT must go to computer MIDI IN (and computer MIDI OUT to keyboard MIDI IN if the keyboard has its own sounds), never OUT to OUT; if there are two MIDI IN ports, try the other one. | Ref p.338 | exact |
| 1.8 | Test indicator | While the preferences dialog is open, play notes: the small indicator labelled **Test** lights up green. If it does not, check the connection and the selected device. | Ref p.337; label `Test:` bin `IDD_PREFERENCESDIALOG_INPUTDEVICES` | exact |
| 1.9 | Sibelius Connect | Lets other applications control Sibelius remotely (documented in the ManuScript Language Guide). Preference "Allow Sibelius to be remotely controlled by other applications" with "Network port". plist `RemoteControlEnabled` = `False`, `RemoteControlNetworkPort` = `1898`. | Ref p.343; bin; plist | exact |

## 2 Input Devices preferences (File > Preferences > Input Devices)

Dialog resource `IDD_PREFERENCESDIALOG_INPUTDEVICES` (bin). Available in all three editions (Ultimate, Artist, First). Ref p.179.

### 2a Device table (one row per MIDI input port)

| # | Column (exact label) | Control | Values | Default | Source | Tag |
|---|---|---|---|---|---|---|
| 2.1 | Use | checkbox | on / off | **on** for every input device | Ref p.337; bin `IDS_PREFS_INPUTDEVICES_USE_COLUMN` | exact |
| 2.2 | Device Name | read-only text | port name as reported by the OS (MIDI interface port name, or the device name for USB devices) | — | Ref p.337; bin `IDS_PREFS_INPUTDEVICES_DEVICENAME_COLUMN` | exact |
| 2.3 | Type | drop-down | `Keyboard`, `Guitar` | **Keyboard** | Ref p.337; bin `IDS_PREFS_INPUTDEVICES_TYPE_COLUMN`, `…_KEYBOARD_TYPE`, `…_GUITAR_TYPE` | exact |
| 2.4 | Input Map | drop-down | the 17 maps in section 8 (plus `M-Audio HyperControl`, set automatically for the Axiom Pro HyperControl port) | "try **MIDI keyboard**" (the generic map); maps with an `AutoMatchRegExp` are picked automatically when the device name matches | Ref p.338, p.391; bin `IDS_PREFS_INPUTDEVICES_INPUTMAP_COLUMN`; json | exact (auto-pick by regexp: inferred from the XML field name) |
| 2.5 | MIDI Thru | column (per device) | on / off | see 2.7 | bin `IDS_PREFS_INPUTDEVICES_MIDITHRU_COLUMN` | exact (label); the manual describes only the single checkbox in 2.7 |
| 2.6 | (inactive device) | text | `Inactive` shown in Type / Input Map for an inactive device | — | bin `IDS_PREFS_INPUTDEVICES_INPUT_MAP_FOR_INACTIVE_DEVICE`, `…_TYPE_FOR_INACTIVE_DEVICE` | exact |

### 2b Options below the table

| # | Exact label | Control | Default | Meaning | Source | Tag |
|---|---|---|---|---|---|---|
| 2.7 | MIDI Thru | checkbox | plist `MIDIThru` = `True` (on). Manual gives no default; it says switch it on **only if** the keyboard has no built-in sounds. | Sibelius sounds the notes you play through the current playback device. | Ref p.337; bin; plist | exact |
| 2.8 | Use low-latency MIDI input | checkbox; hint text "(Switch this off if you encounter problems during step-time or Flexi-time input)" | **on** ("should be left switched on") | Uses the input driver's low-latency features. Probably stored as plist `UseNewInputDevices` = `True`. | Ref p.337; bin; plist | exact (label, default); key name inferred |
| 2.9 | Echo notes when in background | checkbox | **on** (plist `EchoNotesInBackground` = `True`) | Keep sounding notes played on the keyboard when Sibelius is not the front app. Only works if MIDI Thru is on. | Ref p.338; bin; plist | exact |
| 2.10 | Release MIDI devices on exit | checkbox (Windows only) | on ("Normally you should leave this switched on"); plist `ReleaseMidiDriversOnExit` = `True` | Releases MIDI input ports on quit. | Ref p.338; bin; plist | exact |
| 2.11 | Record system exclusive messages | checkbox; hint "(required for HyperControl devices. Requires restart of Sibelius)" | plist `RecordSysExMessages` = `True`; manual: not documented | Lets Sibelius receive SysEx; required for HyperControl. | Ref p.338; bin; plist | exact |
| 2.12 | Find New Input Devices | button | — | Re-scans the OS for MIDI inputs. | Ref p.338; bin | exact |
| 2.13 | Test: | indicator | — | Lights green on incoming MIDI. | Ref p.337; bin | exact |

### 2c MIDI Guitar Channels (enabled only when Type = Guitar)

| # | Exact label | Control | Default | Meaning | Source | Tag |
|---|---|---|---|---|---|---|
| 2.14 | Number of strings: | number | not documented; plist `MIDIChannelToStringNumMap` = `1,2,3,4,5,6` suggests 6 | Strings on the guitar. | Ref p.344; bin; plist | exact (label); default inferred |
| 2.15 | MIDI channel of highest pitched string | number | not documented; the plist map above suggests channel 1 = string 1 (highest) | Sibelius assumes strings are on consecutive channels. | Ref p.344; bin; plist | exact (label); default inferred |
| 2.16 | (string map in use) | — | plist `UseMIDIChannelToStringNumMap` = `False` | — | plist | exact (key); meaning inferred |

When Type = Guitar, the Guitar Tab Fingering options on the Note Input page are ignored during input. Ref p.344, exact.

### 2d Other input-related preference keys seen in the plist (no UI label found)

| # | Key | Value on this Mac | Meaning | Tag |
|---|---|---|---|---|
| 2.17 | `MidiThruFromDriverCallback` | `True` | MIDI thru sent from the driver callback (low latency path) | inferred from the name |
| 2.18 | `WarnAboutMIDIFailures` / `WarnOnMIDIFailure` | `True` / `True` | warn when a MIDI device fails | inferred from the name |

## 3 Note Input preferences (File > Preferences > Note Input, and Step-time and Flexi-time)

All labels in this section belong to dialog resource `IDD_PREFERENCESDIALOG_MIDI` (bin). In Sibelius Ultimate the controls are split over the **Note Input** page and the **Step-time and Flexi-time** page; Artist and First show one combined Note Input page. Ref p.179, p.333–336, exact.

### 3a Note Input Options group

| # | Exact label | Control | Values | Default | plist key = value | Source | Tag |
|---|---|---|---|---|---|---|---|
| 3.1 | Note input preset: | drop-down | `Duration before pitch`, `Pitch before duration`, `Custom` | **Duration before pitch** ("Sibelius's default setting") | (preset name not stored; follows from 3.4–3.8) | Ref p.301, p.334; bin | exact (`Custom` appears in bin next to the two presets: inferred that it shows when the settings are mixed) |
| 3.2 | Move caret with arrow keys | checkbox | on/off | not documented in manual; off under Duration before pitch (Left/Right then move between notes, Ref p.305) | `NavigateCaretPosWithArrowKeys` = `False` | Ref p.334; bin; plist | exact (label, plist); default inferred |
| 3.3 | Show shadow note | checkbox | on/off | not documented; plist on | `NoteInputShowGhostItems` = `True` | Ref p.334; bin; plist | exact (label); key mapping inferred |
| 3.4 | Move shadow note with the arrow keys | checkbox (only when 3.5 = Specify pitch, then duration) | on/off | off | `NoteInputChangePitchWithArrowKeys` = `False` | Ref p.334; bin; plist | exact (label, plist); key mapping inferred |
| 3.5 | To specify pitch before duration: → Specify duration, then pitch / Specify pitch, then duration | radio pair | 2 | **Specify duration, then pitch** | `NoteInputPitchBeforeDuration` = `False` | Ref p.334; bin; plist | exact |
| 3.6 | To specify pitch for shadow note: → Use MIDI Keyboard / Use QWERTY Keyboard | radio pair (only when 3.5 = pitch first) | 2 | **Use MIDI Keyboard** (manual: with the Pitch before duration preset "Sibelius will expect you to be using a MIDI keyboard") | `NoteInputUseMIDIKeyboardForPitchBeforeDuration` = `True` | Ref p.303, p.335; bin; plist | exact |
| 3.7 | Use letter names (A-G) / Use piano arrangement (A=C, S=D, D=E etc.) | radio pair (only with QWERTY) | 2 | **Use letter names (A-G)** | `NoteInputUsePianoQWERTYInput` = `False` | Ref p.304, p.335; bin; plist | exact. The binary label reads "D=E"; the manual's "D = F" is a typo. |
| 3.8 | (To enter a quarter note (crotchet) type:) 4 on Keypad / 5 on Keypad | radio pair | 2 | **4 on Keypad** (Sibelius standard). The Pitch before duration preset switches to 5 (Finale arrangement). | `NoteInputCrotchetIsKeypad5` = `False` | Ref p.303, p.335; bin; plist | exact |
| 3.9 | Lock duration (pitch-before-duration only) | shortcut, not a preference | Option+Shift+L toggles | off | — | Ref p.304, p.334 | exact |

### 3b Editing group

| # | Exact label | Control | Default | plist key = value | Source | Tag |
|---|---|---|---|---|---|---|
| 3.10 | Play notes as you edit | checkbox | on (implied: "switch this option off if you don't want to hear notes") | `SoundNoteDrags` = `True` (inferred mapping) | Ref p.335; bin | exact (label); default inferred |
| 3.11 | Volume (0-127): | number 0–127 (MIDI velocity used for note audition) | **100** | `SoundNoteVolume` = `100` | Ref p.335; bin; plist | exact |
| 3.12 | Play all notes in chord when any note selected | checkbox | not documented; plist off | `SoundAllNotesInChord` = `False` | Ref p.335; bin; plist | exact (label, plist) |
| 3.13 | Restore original item after single-bar selections (hint: "(For time signatures, key signatures, clefs, etc.)") | checkbox | not documented; plist on | `AddStopperForOneBarSelections` = `True` (inferred mapping) | Ref p.335; bin | exact (label); key inferred |
| 3.14 | Truncate notes at end of bars when using Repeat | checkbox | **off** | `TruncateRepeatedNotesAtEndOfBar` = `False` | Ref p.335; bin; plist | exact |
| 3.15 | Left arrow in note input hides caret and selects previous note | checkbox | **off** per manual | `LeftArrowInNoteInputSelectsPreviousNote` = `True` on this Mac | Ref p.335; bin; plist | exact; manual and plist differ (the key name may mean the opposite sense: inferred) |
| 3.16 | Replace subsequent notes with rests when extending duration | checkbox | not documented | — | bin | exact (label only) |
| 3.17 | Respace multi-voice passages during note input and editing | checkbox | not documented; plist on | `AutoMultiVoiceRespace` = `True` (inferred mapping) | bin; plist | exact (label) |
| 3.18 | Respace includes hidden notes and rests | checkbox | not documented; plist off | `RespaceIncludesHiddenNotes` = `False` | bin; plist | exact |

### 3c Snap Positions group (mouse and tab input; listed for completeness)

| # | Exact label | Default | plist | Source | Tag |
|---|---|---|---|---|---|
| 3.19 | Rhythmic positions to snap to: | **quarter note (crotchet)** | `SnapValue` = `256` (ticks; 256 = quarter) | Ref p.335; bin; plist | exact |
| 3.20 | Snap in guitar tab input | not documented; plist on | `ApplySnapValueToTabInput` = `True` | Ref p.335; bin; plist | exact |
| 3.21 | Snap in note input | not documented; plist on | `ApplySnapValueToMouseInput` = `True` | Ref p.335; bin; plist | exact |

### 3d Guitar Tab Fingering group (only used when the device Type is Keyboard)

| # | Exact label | Default | plist | Source | Tag |
|---|---|---|---|---|---|
| 3.22 | Preferred fret range for fingerings: Lowest fret: … Highest fret: … frets | not documented | `MinPreferredFret` = `0`, `MaxPreferredFret` = `5` | bin; plist; Ref p.335 points to p.309 | exact (labels, plist) |
| 3.23 | Maximum stretch in chords: | not documented | not found | bin | exact (label) |
| 3.24 | Prefer to use open strings | not documented | `UseOpenStrings` = `True` | bin; plist | exact |
| 3.25 | Remember fingering when copying to a notation staff | not documented | not found | bin | exact (label) |

### 3e Step-time and Flexi-time page (MIDI-specific)

| # | Group | Exact label | Control / values | Default | plist key = value | Source | Tag |
|---|---|---|---|---|---|---|---|
| 3.26 | Step-time Chords | Accuracy when you input chords: | slider `Loose` … `Tight` | "quite a long way towards **Tight**" (good for keyboards; move towards Loose for MIDI guitar) | `StepTimeChordTiming` = `80` (unit not documented; probably milliseconds of chord window: inferred) | Ref p.336; bin; plist | exact (label, ends, plist); unit inferred |
| 3.27 | Transposing Staves | For step-time and Flexi-time input into transposing instruments: Input sounding pitches / Input written pitches | radio pair | **Input sounding pitches** | `RecordTransposingPitch` = `False` | Ref p.336; bin; plist | exact |
| 3.28 | Percussion Staves | Step-time and Flexi-time input convert the note you input into a different pitch and notehead on the staff. This is defined in: The instrument / The MIDI device's drum map | radio pair | not documented in the manual; plist `UseStaveDrumMap` = `True` → **The instrument** (inferred mapping) | `UseStaveDrumMap` = `True` | Ref p.336, p.392; bin; plist | exact (labels); default inferred |
| 3.29 | Omit Wrong Notes | When inputting via step-time or Flexi-time, only notate: | heading | — | — | bin | exact |
| 3.30 | Omit Wrong Notes | Pitches sounding between [Lowest] and [Highest] | checkbox + two pitch fields | **off** | `MIDIInputFilter.g_UseFilterPitch` = `False`; `g_PitchMin` = `80`, `g_PitchMax` = `160` (units not documented; if half-steps × 2, that is MIDI 40 = E2 to MIDI 80 = G#5, a guitar range: inferred) | Ref p.336; bin; plist | exact (label, on/off, stored numbers); unit inferred |
| 3.31 | Omit Wrong Notes | Notes with velocities higher than [n] (0 - 127) | checkbox + number 0–127 | not documented in the manual; plist on, **10** | `g_UseFilterVelocity` = `True`, `g_VelocityMin` = `10`, `g_VelocityMax` = `128` | Ref p.336; bin; plist | exact (plist); default inferred |
| 3.32 | Omit Wrong Notes | Notes longer than [n] ticks; 256 ticks = 1 quarter note (crotchet) | checkbox + number (ticks) | **10 ticks** ("a little shorter than a 64th note") | `g_UseFilterDuration` = `True`, `g_DurationMin` = `10`, `g_DurationMax` = `32767` | Ref p.336; bin; plist | exact |

## 4 Step-time input with a MIDI keyboard

Step-time input = choose note values on the Keypad and give pitches by playing notes or chords on a MIDI keyboard, with no click and no timing. Ref p.301, p.823 (glossary), exact.

### 4a Duration before pitch (default)

| # | Step / action | Detail | Source | Tag |
|---|---|---|---|---|
| 4.1 | Start | Select a rest (or a text object or line), then Note Input > Note Input > Input Notes (shortcut **N**). A caret appears, coloured by voice. | Ref p.301 | exact |
| 4.2 | Choose duration | Pick a note value on the Keypad (numeric keypad 1–6 on the first layout). It stays selected for the next notes. | Ref p.301, p.826 | exact |
| 4.3 | Sticky Keypad buttons | Articulations, ties, dots etc. stay pressed for following notes; accidentals do not. Accidentals are not needed in step-time (the played key gives the pitch). | Ref p.301 | exact |
| 4.4 | Give pitch | Play a note or chord on the MIDI keyboard; the note/chord is input and the caret moves on. | Ref p.302 | exact |
| 4.5 | Chord | Play all notes together. How close together counts as one chord is set by 3.26 Accuracy when you input chords. | Ref p.336 | exact |
| 4.6 | Rest | 0 on the first Keypad layout (F7). Bar rest: 0 on the second layout (F8). | Ref p.302 | exact |
| 4.7 | Fix the last note | Up/Down Arrow changes pitch diatonically; with Command: by octave; Shift+Page Up/Down (Mac also Control+Up/Down): by a half-step. | Ref p.302 | exact |
| 4.8 | Respell | Note Input > Note Input > Respell (Return on the main keyboard) after a played black key. Sibelius guesses the spelling first. | Ref p.302, p.351 | exact |
| 4.9 | Tie / tuplet after a note | Tie: Enter on numeric keypad. Tuplet: Command+2–9 after the first note. Sticky tuplets: Option+Shift+K. | Ref p.302, p.305 | exact |
| 4.10 | Stop | Esc or N. | Ref p.305 | exact |

### 4b Pitch before duration with a MIDI keyboard

| # | Step / action | Detail | Source | Tag |
|---|---|---|---|---|
| 4.11 | Setting | Note Input preset = Pitch before duration (3.1); Use MIDI Keyboard (3.6). | Ref p.303 | exact |
| 4.12 | Start | N; with nothing selected the caret starts at bar 1 of the top staff. | Ref p.303 | exact |
| 4.13 | Move caret | Left/Right Arrow between beats; Command+Left/Right to previous/next bar; Command+Option+Up/Down to the staff above/below. | Ref p.303 | exact |
| 4.14 | Play freely | Held notes appear as **shadow notes** at the caret; nothing is written until a duration key is pressed. | Ref p.303, p.335 | exact |
| 4.15 | Commit | While holding the note/chord, press a duration on the numeric keypad (Finale layout: 5 = quarter by default with this preset). Pressing another duration while still holding writes it again. | Ref p.303 | exact |
| 4.16 | Rest | Input any note/chord, then 0 (F7 layout) turns it into a rest. | Ref p.303 | exact |
| 4.17 | Keypad markings | Non-duration Keypad buttons (articulations, dots, ties) apply to the note just input, not the next one. | Ref p.334 | exact |
| 4.18 | Lock duration | Option+Shift+L after the first note: the duration stays lit and each note played is written immediately. Press again to unlock. | Ref p.304 | exact |
| 4.19 | Mouse | Mouse note input is not possible in pitch-before-duration mode. | Ref p.301 | exact |

### 4c Chords from the computer keyboard while step-timing

| # | Action | Keys | Source | Tag |
|---|---|---|---|---|
| 4.20 | Add note by letter above | Shift+A–G | Ref p.302, p.826 | exact |
| 4.21 | Add interval above | 1–9 on the main keyboard (also works on a selected passage, e.g. octaves) | Ref p.302, p.826 | exact |
| 4.22 | Add interval below | Shift+1–9 on the main keyboard | Ref p.302, p.826 | exact |
| 4.23 | Menu equivalent | Note Input > Intervals > Above / Below | Ref p.302 | exact |

### 4d Re-input Pitches (keep rhythm, replace pitches)

| # | Step | Detail | Source | Tag |
|---|---|---|---|---|
| 4.24 | Start | Select the first note/chord; Note Input > Note Input > Re-input Pitches. The caret becomes **dotted**. Shortcut not legible in the manual's table (Command+Shift+I in the default feature set: inferred). | Ref p.306, p.827 | exact (command, caret); shortcut inferred |
| 4.25 | Enter pitch | Type A–G or **play a note or chord on the MIDI keyboard**; the pitch changes and the next note is selected (rests and grace notes are skipped). | Ref p.306 | exact |
| 4.26 | Chords | Shift+A–G, 1–9, Shift+1–9 work as in note input. | Ref p.306 | exact |
| 4.27 | Accidentals / articulations | With the computer keyboard, type them after the letter (opposite of normal input). | Ref p.306 | exact |
| 4.28 | Skip a note | 0 on the keypad. | Ref p.306 | exact |
| 4.29 | Note to rest / rest to note | Right Arrow then 0 (F7 layout) / Left or Right Arrow onto the rest, then give a pitch. | Ref p.306 | exact |
| 4.30 | Stop | Re-input Pitches again, Esc, or N (go on inputting). | Ref p.306 | exact |

### 4e Transposing instruments

| # | Item | Detail | Source | Tag |
|---|---|---|---|---|
| 4.31 | Ribbon control | Note Input > Note Input > **Input pitches**: `Written` / `Sounding`. Set Written to play a transposed part as it is printed. Respected by both step-time and Flexi-time. | Ref p.306, p.351 | exact |
| 4.32 | Preference | Transposing Staves (3.27), default Input sounding pitches. | Ref p.336 | exact |
| 4.33 | Keyboard window | Always shows sounding pitch, even with Transposing Score on. | Ref p.309 | exact |

### 4f MIDI thru during input

| # | Item | Detail | Source | Tag |
|---|---|---|---|---|
| 4.34 | Hearing what you play | Only through MIDI Thru (2.7) if the keyboard has no sounds of its own; Echo notes when in background (2.9) keeps it working when Sibelius is in the background. | Ref p.337–338 | exact |
| 4.35 | Hearing what is written | Play notes as you edit (3.10) at Volume 100 (3.11) plays each input/selected note. | Ref p.335 | exact |

### 4g Keyboard window (on-screen piano, for mouse or computer keys)

| # | Item | Detail | Source | Tag |
|---|---|---|---|---|
| 4.36 | Show/hide | View > Panels > Keyboard (Command+Option+B). Docked at the bottom by default; three sizes (Change Size button). Middle C labelled **C4**. | Ref p.307, p.835 | exact |
| 4.37 | Chord mode | Toolbar button: clicked notes build one chord; a right-arrow button advances the caret. plist `ChordMode` = `False`. | Ref p.307; plist | exact |
| 4.38 | QWERTY mode | Toolbar button or Option+Shift+Q: computer keys act as one piano octave (A=C, W=C#, S=D, E=Eb, D=E, F=F, T=F#, G=G, Y=Ab, H=A, U=Bb, J=B, K=C above; Z octave down, X octave up). Works only while the window is shown. plist `QWERTYMode` = `False`, `QWERTYOctave` = `4`. | Ref p.308, p.827–828; plist | exact |
| 4.39 | Follow during playback | Toolbar menu, default `Auto` (all staves except unpitched percussion, or the selected staves). Keys light in voice colours. | Ref p.309 | exact |

## 5 Flexi-time (real-time MIDI recording)

Flexi-time records a MIDI-keyboard performance against a click, follows tempo changes (rubato), and quantizes with a context-dependent algorithm (short notes get a shorter unit than long notes) instead of one fixed grid. The exact timing and velocity are kept separately for **Live Playback**. Ref p.345, exact.

### 5a Recording procedure

| # | Step | Detail | Source | Tag |
|---|---|---|---|---|
| 5.1 | Put the time signature in first | So the click marks beats correctly. | Ref p.345 | exact |
| 5.2 | Select start | Click a bar/note/rest. Two staves (piano): click the top staff, Shift-click the lower one. Two adjacent different instruments work the same way (no hidden staves between). Nothing needs selecting for a one-instrument score starting at bar 1. | Ref p.345, p.347 | exact |
| 5.3 | Record | Note Input > Flexi-time > Record, **Command+Shift+F**. The playback line turns red while recording. | Ref p.345, p.820, p.826 | exact |
| 5.4 | Count-in | One full bar of clicks by default (Introduction = 1 bar, 5.9); start playing after it, in time with it. | Ref p.345, p.346 | exact |
| 5.5 | Tempo | Drag the Transport tempo slider. To record slower: start, set the slider, stop, start again; the tempo is remembered. | Ref p.345 | exact |
| 5.6 | Following | The click speeds up/slows down to follow you (unless Flexibility = None). Sibelius reacts within about one beat; avoid sudden jumps. | Ref p.345, p.346 | exact |
| 5.7 | Stop | **Space**. | Ref p.345, p.826 | exact |
| 5.8 | Existing music on other staves | Plays back while you record a new staff. | Ref p.345 | exact |
| 5.8a | Wait for first note before starting | Not offered: recording always starts after the Introduction bars. | Ref p.345 | not documented (no such option in the manual or the binary's Flexi-time page strings) |

### 5b Flexi-time Options > Flexi-time tab (`IDD_FLEXITIMEPAGE`)

Open with the dialog launcher in Note Input > Flexi-time, or **Command+Shift+O**. Ref p.348.

| # | Group | Exact label | Control / values | Default | plist key = value (`QuantizeOptions.*` unless noted) | Source | Tag |
|---|---|---|---|---|---|---|---|
| 5.9 | Flexi-time | Flexibility of tempo: | drop-down: `None (non rubato)`, `Low (poco rubato)`, `Medium (rubato)`, `High (molto rubato)` | **Low (poco rubato)** | `Flexibility` = `1` (0 = None, 1 = Low, 2 = Medium, 3 = High: inferred order) | Ref p.349, p.351; bin `IDS_FLEXIBILITY_*`; plist | exact (values, default); index order inferred |
| 5.10 | Flexi-time | Introduction [n] bars | number of bars of count-in | **1** | `BarsIntro` = `1` | Ref p.345, p.349; bin; plist | exact |
| 5.11 | Flexi-time | Record up to [n] bars | number; adds bars at record start if the score is too short | not documented in the manual; plist **100** | `MinimumBars` = `100` (mapping inferred from name) | Ref p.349; bin; plist | exact (label); value mapping inferred |
| 5.12 | Metronome Click | Click when recording | checkbox | on (plist) | `PlayingOptions.ClickInRecord` = `True` (key also has `ClickInPlayback` = `False`) | bin; plist | exact (label, plist) |
| 5.13 | Metronome Click | Click Settings... | button → Mixer click strip settings | — | click sounds: `ClickHighDrumSoundID` = `unpitched.wood.high.woodblock`, `ClickLowDrumSoundID` = `unpitched.wood.low.woodblock`, `ClickOffbeats` = `True`, `ClickUseGroups` = `True` | Ref p.346, p.349; bin; plist | exact |
| 5.14 | Metronome Click | Internal MIDI time stamps (for dual processors or timing problems) | checkbox | not documented | not found | bin | exact (label only) |
| 5.15 | Voices | Record into one voice: [1–4] | radio + voice number | not documented; plist `Voice` = `0` | `Voice` = `0` | Ref p.350; bin; plist | exact (label); value meaning inferred |
| 5.16 | Voices | Record into multiple voices | radio: split into two voices where appropriate | manual: **on** ("by default Sibelius splits the notes into two voices"); plist `UseMultipleVoices` = `False` on this Mac | `UseMultipleVoices` = `False` | Ref p.350, p.352; bin; plist | exact; manual and plist differ |
| 5.17 | Existing Music | Replace / Overdub | radio pair: Replace clears existing music first; Overdub adds new notes to existing ones as chords | not documented in the manual; plist **Replace** | `Replace` = `True` | Ref p.350; bin; plist | exact (labels, plist) |
| 5.18 | (no label) | Convolution reverb during Flexi-time | — | off | `PlayingOptions.UseConvolutionReverbInFlexiTime` = `False` | plist | exact (key); meaning inferred |

### 5c Flexi-time Options > Notation tab (`IDD_NOTATIONPAGE`; also the Notation tab of Open MIDI File)

| # | Group | Exact label | Control / values | Default | plist key = value (`QuantizeOptions.*`) | Source | Tag |
|---|---|---|---|---|---|---|---|
| 5.19 | Note Values | Adjust rhythms | checkbox | **on** ("Leave this on!") | `AdjustRhythms` = `True` | Ref p.351, p.94; bin; plist | exact |
| 5.20 | Note Values | Minimum duration: (manual calls it "Minimum note value") | drop-down of note values; a guide for the shortest note written, not a fixed quantize grid | **sixteenth note (semiquaver)** | `MinNoteValue` = `64` (ticks; 64 = sixteenth at 256 per quarter) | Ref p.351, p.94; bin; plist | exact |
| 5.21 | Note Values | Notate: Staccato, When shorter than: [n] % | checkbox + percent of the notated value | **on, 35%** | `Staccato` = `True`, `StaccatoThreshold` = `0.350000` | Ref p.351; bin; plist | exact |
| 5.22 | Note Values | Notate: Tenuto, When longer than: [n] % | checkbox + percent | manual: **on, 110%**; plist: `Tenuto` = `False`, `TenutoThreshold` = `1.200000` (120%) | `Tenuto`, `TenutoThreshold` | Ref p.351; bin; plist | exact; manual and plist differ |
| 5.23 | Note Values | Remove rests between notes on drum staves | checkbox | **on** | `JoinNotesOnDrumStaves` = `True` | Ref p.351; bin; plist | exact |
| 5.24 | Keyboard Staves | Split point between two keyboard staves: Automatic / Fixed: [pitch] | radio + pitch; notes on or above the split go to the top staff | **Automatic** (plist); fixed pitch stored `120` | `AutoSplitPoint` = `True`, `SplitPitch` = `120` (if half-steps × 2, 120 = MIDI 60 = C4 = middle C: inferred) | Ref p.351; bin; plist | exact (labels, plist); unit inferred |
| 5.25 | Tuplets | Allow these tuplets: | one drop-down per tuplet: `None`, `Simple`, `Moderate`, `Complex` | see rows 5.26–5.34 | `Tuplet2`…`Tuplet10` (0 = None, 1 = Simple, 2 = Moderate, 3 = Complex: inferred) | Ref p.351, p.94; bin; plist | exact (levels); index order inferred |
| 5.26 | Tuplets | 2 (duplet) | None/Simple/Moderate/Complex | None | `Tuplet2` = `0` | plist | exact (stored); default inferred |
| 5.27 | Tuplets | 3 (triplet) | None/Simple/Moderate/Complex | **Simple** (manual recommends Simple or Moderate) | `Tuplet3` = `1` | Ref p.351; plist | exact |
| 5.28 | Tuplets | 4 | None/Simple/Moderate/Complex | None | `Tuplet4` = `0` | plist | exact (stored) |
| 5.29 | Tuplets | 5 | None/Simple/Moderate/Complex | None | `Tuplet5` = `0` | plist | exact (stored) |
| 5.30 | Tuplets | 6 | None/Simple/Moderate/Complex | None (manual: "maybe 6 as well") | `Tuplet6` = `0` | Ref p.351; plist | exact (stored) |
| 5.31 | Tuplets | 7 | None/Simple/Moderate/Complex | None | `Tuplet7` = `0` | plist | exact (stored) |
| 5.32 | Tuplets | 8 | None/Simple/Moderate/Complex | None | `Tuplet8` = `0` | plist | exact (stored) |
| 5.33 | Tuplets | 9 | None/Simple/Moderate/Complex | None | `Tuplet9` = `0` | plist | exact (stored) |
| 5.34 | Tuplets | 10 | None/Simple/Moderate/Complex | None | `Tuplet10` = `0` | plist | exact (stored); that the dialog lists exactly 2–10 is inferred from the keys |
| 5.35 | Tuplet levels | Simple = equal notes only; Moderate = mixed values (quarter + eighth); Complex = with rests or dotted rhythms | — | — | — | Ref p.351, p.94 | exact |
| 5.36 | MIDI Messages | Keep program/bank messages | checkbox; written into the score as hidden MIDI-message text | not documented in the manual for Flexi-time; plist on (import key) | `MIDIImport.KeepProgBanks` = `True` | Ref p.351; bin; plist | exact (label); default inferred |
| 5.37 | MIDI Messages | Keep controller messages | checkbox; pitch bend, sustain pedal, volume etc. as hidden messages. Sustain pedal is recorded this way. | not documented; plist on | `MIDIImport.KeepControllers` = `True` | Ref p.348, p.351; bin; plist | exact (label); default inferred |
| 5.38 | MIDI Messages | Keep other messages | checkbox | not documented; plist on | `MIDIImport.KeepOtherMessages` = `True` | Ref p.351; bin; plist | exact (label); default inferred |
| 5.39 | (Import MIDI only) | Filter keyswitches: Above: [pitch] Below: [pitch] | two pitch fields | stored `220` / `34` | `KeySwitchFilterAbovePitch` = `220`, `KeySwitchFilterBelowPitch` = `34` (units as 5.24: inferred) | Ref p.100; bin; plist | exact (labels, stored) |
| 5.40 | (no label) | Tempo scale | — | `TempoScale` = `100` | plist | exact (key); meaning not documented |

Manual's own summary of the defaults: Adjust rhythms on, Minimum note value sixteenth, Flexibility Low, Staccato on at 35%, Tenuto on at 110%, triplets Simple or Moderate, others None. Ref p.351, exact.

### 5d Accidentals, voices, Live Playback after recording

| # | Item | Detail | Source | Tag |
|---|---|---|---|---|
| 5.41 | Spelling | Black keys are spelled by guess; Return respells, or use the accidentals plug-ins. | Ref p.351 | exact |
| 5.42 | Transposing pitch | Flexi-time respects Note Input > Input pitches (Written/Sounding). | Ref p.351 | exact |
| 5.43 | Recording into another voice | Choose the voice in Flexi-time Options, or select a rest already in that voice and record. | Ref p.353 | exact |
| 5.44 | Live Playback | On by default: playback uses the recorded timing and velocity. Turn off with Play > Live Playback > Live Playback (Command+Option+Shift+L) to hear the notation literally. | Ref p.348, p.831 | exact |
| 5.45 | Spread chords | Written literally (no arpeggio line added). | Ref p.346 | exact |

### 5e Renotate Performance (Note Input > Flexi-time > Renotate Performance)

Rewrites Flexi-time or imported-MIDI notation more legibly by re-voicing and re-quantizing the whole performance (uses the sustain pedal as a hint to lengthen notes). Ref p.346–347, exact.

| # | Exact label | Meaning | Default | Source | Tag |
|---|---|---|---|---|---|
| 5.46 | Quantization unit | Smallest note value in the new notation; also decides which triplets are written (eighth unit → eighth triplets; quarter unit needed for quarter triplets). | not documented | Ref p.347 | exact (label) |
| 5.47 | Notate using triplets | Keep/write triplets; off rewrites them as straight notes. | not documented | Ref p.347 | exact (label) |
| 5.48 | Notate using two voices per staff | Two voices where needed; off = one voice per staff. | not documented | Ref p.347 | exact (label) |
| 5.49 | Notate using arpeggio lines | Spread chords get an arpeggio line. | not documented | Ref p.347 | exact (label) |
| 5.50 | Notate using grace notes | Grace notes written as small notes. | not documented | Ref p.347 | exact (label) |
| 5.51 | Create new instrument | Writes to a new two-staff keyboard instrument instead of overwriting. | not documented | Ref p.347 | exact (label) |

### 5f Live Tempo (brief; full detail in PLAYBACK.md)

| # | Item | Detail | Source | Tag |
|---|---|---|---|---|
| 5.52 | What it is | Tap the beat on the computer keyboard, any MIDI key, or a MIDI pedal during playback; Sibelius follows and records the tempo. | Ref p.622 | exact |
| 5.53 | Calibrate | Play > Live Tempo > Calibrate: choose the input device, tap along with a click; redo when changing input device or playback configuration. | Ref p.623 | exact |
| 5.54 | Record | Play > Live Tempo > Record; the playback line turns red and a count-in readout appears. | Ref p.625 | exact |

## 6 MIDI file import

Two routes. **File > Open** a .mid creates a new score through the **Open MIDI File** dialog (tabs: **MIDI File**, **Notation**). **File > Import** shows the **Import MIDI** page, which maps tracks into instruments of the open score. Sibelius reads MIDI file types **0 and 1**; it guesses instruments from track names (else from sounds) and the range of each track, cleans rhythm with the Flexi-time algorithm, and shrinks the staff size if there are many instruments. Ref p.90, p.95–96, exact.

### 6a Open MIDI File > MIDI File tab (`IDD_MIDIFILEPAGE`)

| # | Group | Exact label | Control / values | Default | plist key = value (`MIDIImport.*`) | Source | Tag |
|---|---|---|---|---|---|---|---|
| 6.1 | Instruments | MIDI file uses this sound set: | checkbox + drop-down of sound sets | **on, General MIDI** ("Normally you can leave this option at General MIDI"); switch off to import "as is" | not found | Ref p.91, p.94; bin | exact |
| 6.2 | Instruments | Only one staff per track | checkbox (a 2-track piano becomes two 1-staff instruments) | not documented; plist off | `OneStavePerTrack` = `False` | Ref p.91; bin; plist | exact (label, plist) |
| 6.3 | Instruments | Keep track order | checkbox | **off** | `KeepTrackOrder` = `False` | Ref p.92; bin; plist | exact |
| 6.4 | Instruments | Keep track names | checkbox (track name becomes instrument name) | not documented; plist on | `KeepTrackNames` = `True` | Ref p.92; bin; plist | exact (label, plist) |
| 6.5 | Instruments | Use tab for guitars | checkbox (guitar tracks onto tab staves) | not documented; plist off | `ImportAsTab` = `False` | Ref p.92; bin; plist | exact (label, plist) |
| 6.6 | Transcription | Hide empty staves | checkbox | manual: **on**; plist `HideEmptyStaves` = `False` on this Mac | `HideEmptyStaves` | Ref p.92; bin; plist | exact; manual and plist differ |
| 6.7 | Transcription | Use multiple voices | checkbox ("normally this option should be switched on") | **on** (recommended) | shares `QuantizeOptions.UseMultipleVoices` = `False`? (inferred) | Ref p.92; bin | exact (label, recommendation); key inferred |
| 6.8 | Transcription | Show metronome marks | checkbox (off hides tempo-change marks but still plays them) | not documented; plist on | `ShowMetronomeMarks` = `True` | Ref p.92; bin; plist | exact (label, plist) |
| 6.9 | Transcription | Round metronome marks | checkbox (round to whole numbers) | not documented; plist on | `RoundMetronomeMarks` = `True` | Ref p.101; bin; plist | exact (label, plist) |
| 6.10 | Timecode and Hit Points | Import markers as hit points | checkbox; off imports markers as plain text | not documented | not found | Ref p.92; bin | exact (label) |
| 6.11 | Timecode and Hit Points | Use frame rate from SMPTE header | radio; sets Play > Video and Time > Timecode and Duration frame rate. The SMPTE offset event always sets Start Time. | plist selected | `UseFrameRateFromSMPTEHeader` = `True` | Ref p.92, p.95; bin; plist | exact |
| 6.12 | Timecode and Hit Points | Set frame rate: [menu] | radio + frame-rate drop-down (list not documented) | not selected | `ManualSMPTEFrameRate` = `0` | Ref p.95; bin; plist | exact (label, plist) |
| 6.13 | Document Setup | Paper size: | drop-down | not documented | not found | Ref p.92; bin | exact (label) |
| 6.14 | Document Setup | House style: | drop-down | not documented; plist template `Blank` | `Template` = `Blank` (mapping inferred) | Ref p.92; bin; plist | exact (label) |
| 6.15 | Document Setup | Portrait / Landscape | radio pair | not documented (Portrait: inferred) | not found | Ref p.92; bin | exact (labels) |

### 6b Open MIDI File > Notation tab

Identical to the Flexi-time Notation tab, rows 5.19–5.38 (Adjust rhythms, Minimum duration, Staccato/Tenuto thresholds, Remove rests between notes on drum staves, Split point Automatic/Fixed, Allow these tuplets 2–10, Keep program/bank / controller / other messages). Ref p.92, exact. Recommended for clean notation from a file: switch Staccato and Tenuto **off**, try several Minimum duration values, switch Adjust rhythms off if the file is already quantized; any tuplet used in the file must be at least Simple. Ref p.93–94, exact.

### 6c Import MIDI page (File > Import; window `ImportFileWindow`)

| # | Section | Exact label | Control / values | Default | plist key = value (`MIDIImport.*`) | Source | Tag |
|---|---|---|---|---|---|---|---|
| 6.16 | File | Browse... | file picker; drag-and-drop from Finder also works | — | — | Ref p.96–97; bin | exact |
| 6.17 | Instruments | MIDI Track / Instrument columns | one row per track; Instrument = `Don't import` or one or more score instruments; extra columns Articulation and Technique | `Don't import` | — | Ref p.98 | exact |
| 6.18 | Instruments | Clear All | button: all rows back to Don't import | — | — | Ref p.98; bin | exact |
| 6.19 | Instruments | Auto Assign | button (Ultimate only): match track names; `#hashtag` groups matched first | — | — | Ref p.98–99; bin | exact |
| 6.20 | Auto Assign articulation names | Staccato ← `staccato`; Staccatisimo ← `staccatisimo`; Tenuto ← `tenuto`; Marcato ← `marcato`; wedge ← `wedge`; tremolo ← `trem` or `tremolo` | — | — | — | Ref p.98 | exact |
| 6.21 | Auto Assign technique names | Con sord ← `Mute`, `sord`, `con sord`, `con sordino`, `sordino`; pizzicato ← `Pizz` or `pizzicatto`; Col legno ← `col legno` or `legno` | — | — | — | Ref p.98–99 | exact |
| 6.22 | Notation | Minimum duration: | checkbox + note value | not documented | `QuantizeOptions.MinNoteValue` = `64` (shared: inferred) | Ref p.100; bin | exact (label) |
| 6.23 | Notation | Remove rests between notes on drum staves | checkbox | not documented | `QuantizeOptions.JoinNotesOnDrumStaves` = `True` (shared: inferred) | Ref p.100; bin | exact (label) |
| 6.24 | Notation | Use multiple voices | checkbox (off = all notes in one voice) | not documented | — | Ref p.100; bin | exact (label) |
| 6.25 | Notation | Hide empty staves | checkbox | not documented | `HideEmptyStaves` = `False` | Ref p.100; bin; plist | exact (label, plist) |
| 6.26 | Notation | Respace after import | checkbox | not documented; plist on | `RespaceAfterImport` = `True` | Ref p.100; bin; plist | exact (label, plist) |
| 6.27 | Notation | Explode music when arranging to multiple instruments | checkbox (top/middle/bottom notes to separate staves; off copies whole chords to each) | not documented; plist on | `ExplodeOneToMany` = `True` | Ref p.100; bin; plist | exact (label, plist) |
| 6.28 | Notation | Split point for multi-stave instruments: Automatic / Fixed: [note + octave] | radio + pitch | plist Automatic | `QuantizeOptions.AutoSplitPoint` = `True`, `SplitPitch` = `120` | Ref p.100; bin; plist | exact (labels, plist) |
| 6.29 | Notation | Filter keyswitches: Above: / Below: | checkbox + two pitch thresholds | not documented; stored `220` / `34` | `QuantizeOptions.KeySwitchFilterAbovePitch`, `…BelowPitch` | Ref p.100; bin; plist | exact (labels, stored) |
| 6.30 | Notation | Allow these tuplets: | Simple / Moderate / Complex per tuplet | as 5.26–5.34 | `QuantizeOptions.Tuplet*` | Ref p.100–101; bin | exact |
| 6.31 | Include | Program / bank messages | checkbox ("should usually be disabled") | **off** (recommended) | `KeepProgBanks` = `True` on this Mac (key may belong to the Open dialog only: inferred) | Ref p.101; bin; plist | exact |
| 6.32 | Include | Controller messages | checkbox ("should usually be disabled") | **off** (recommended) | `KeepControllers` = `True` (as 6.31) | Ref p.101; bin; plist | exact |
| 6.33 | Include | System Exclusive messages | checkbox ("should usually be disabled") | **off** (recommended) | not found | Ref p.101; bin | exact |
| 6.34 | Include | Markers as hitpoints | checkbox; off = markers become text | not documented | not found | Ref p.101; bin | exact (label) |
| 6.35 | Include | Metronome marks | checkbox | not documented | `ShowMetronomeMarks` = `True` (inferred mapping) | Ref p.101; bin | exact (label) |
| 6.36 | Include | Round metronome marks | checkbox | not documented; plist on | `RoundMetronomeMarks` = `True` | Ref p.101; bin; plist | exact (label, plist) |
| 6.37 | Include | Use frame rate from SMPTE header / Set frame rate: | radio pair | plist header | `UseFrameRateFromSMPTEHeader` = `True` | Ref p.101; bin; plist | exact |
| 6.38 | Preview | Generate preview after every change / Generate Preview | checkbox + button; turn off for big scores | not documented | — | Ref p.100; bin | exact (labels) |
| 6.39 | Import | Import | button | — | — | Ref p.96; bin | exact |
| 6.40 | Precondition | Score must contain at least one instrument ("The current score is empty. Add at least one instrument."). Time signature of an empty or one-instrument score is replaced by the file's. | — | — | — | Ref p.89, p.96; bin | exact |

### 6d Related

| # | Item | Detail | Source | Tag |
|---|---|---|---|---|
| 6.41 | Batch conversion | Home > Plug-ins > Batch Processing > Convert Folder of MIDI Files. | Ref p.94 | exact |
| 6.42 | Clean-up | Renotate Performance (5e); Simplify Notation > Remove Rests / Remove Unison Notes plug-ins. | Ref p.94–95 | exact |
| 6.43 | Drums | Each drum sound maps to the notehead/position of the `5 lines (drum set)` instrument; unknown sounds get normal, cross or diamond heads in empty positions. | Ref p.95 | exact |
| 6.44 | Playback | Imported files play with the original timing and velocity (Live Playback). | Ref p.90 | exact |

## 7 MIDI export (File > Export > MIDI; dialog `IDD_MIDIEXPORTOPTIONSDIALOG`)

No MIDI hardware is needed to export. Ref p.154, exact.

| # | Group | Exact label | Control / values | Default | plist key = value | Source | Tag |
|---|---|---|---|---|---|---|---|
| 7.1 | Target Device | This MIDI file will be played back using: The current playback device(s) / A different playback device: [sound set] | radio pair + sound-set list | **A different playback device: General MIDI** ("By default, Sibelius will choose to export a MIDI file suitable for playback on a General MIDI device") | `MIDIExportOverrideSoundSet` = `General MIDI`; `MIDIExportUsesRackDevices` = `False` (= not "current devices": inferred) | Ref p.154; bin; plist | exact (labels, plist); radio mapping inferred |
| 7.2 | MIDI File Type | Type 0 / Type 1 | radio pair | **Type 1** ("if in doubt, choose Type 1") | `MIDIExportIsType1` = `True` | Ref p.154; bin; plist | exact |
| 7.3 | Tick resolution | Tick resolution: [n] PPQN | number field | **256** PPQN (Sibelius's fixed internal resolution; higher values add no accuracy). Minimum **96** ("Tick resolution must not be lower than 96 PPQN."). Maximum not documented. | `MIDIExportResolution` = `256` | Ref p.154; bin; plist | exact |
| 7.4 | (options) | Export pick-up bars as full bars padded with rests | checkbox; off writes the upbeat as a short bar with its own time signature (for DAW tempo maps) | **on** | `MIDIExportPadPickupBars` = `True` | Ref p.154; bin; plist | exact |
| 7.5 | (options) | Omit muted instruments | checkbox | **on** | `MIDIExportOmitsMutedInstruments` = `True` | Ref p.154–155; bin; plist | exact |
| 7.6 | — | Export | button; then choose file name and folder. The last folder is remembered per score for the session. | — | `UseMIDIExportPath` = `False` | Ref p.155; bin; plist | exact |
| 7.7 | Content | Playback interpretation (Espressivo, Rubato, Rhythmic feel) is written into the file. Rubato moves note start times (not tempo events), so set Rubato to Meccanico for a quantized file. | — | — | — | Ref p.155 | exact |
| 7.8 | Content | Repeats are played out in the file unless Play > Interpretation > Repeats is set to Don't play repeats. | — | repeats included | `PlayRepeats` = `True` | Ref p.155; plist | exact |
| 7.9 | Content | With "a different playback device", controller changes and keyswitches for that sound set are written. | — | — | — | Ref p.154 | exact |
| 7.10 | Batch | Convert Folder of Scores to MIDI; Export Each Instrument as MIDI (Batch Processing plug-ins). | — | — | — | Ref p.155 | exact |
| 7.11 | Clipboard | Commands > Copy MIDI to Clipboard: paste between Sibelius and Pro Tools 2024.3+. | — | — | — | Ref p.155 | exact |

## 8 Controller input maps (`Components/Input Maps/*.xml`)

Full data: [`midi-input-maps.json`](midi-input-maps.json) (17 maps, every controller row; parsed from the XML files against `InputMap.dtd`, FileVersion `10001`). An input map tells Sibelius what the extra knobs, faders and buttons on a controller keyboard do; it is chosen per device in the **Input Map** column (2.4). Piano keys themselves are always note input and are not in the maps. Ref p.337–338, exact; json, exact.

### 8a The 17 maps

Columns are XML fields; "Input kinds" counts controller rows by MIDI message kind (CC = control change, PC = program change, NOTE = note). All json, exact.

| # | File | Name | Description | AutoMatchRegExp | ControllerProtocol | OutputDeviceRegExp | Default controller set | Controller sets (controls) | Input kinds |
|---|---|---|---|---|---|---|---|---|---|
| 8.1 | Axiom 25.xml | Axiom 25 | Basic mapping for Axiom 25 using its default Program | `Axiom 25` | — | — | StaveSettings | StaveSettings (13) | CC 13 |
| 8.2 | Axiom 49+61.xml | Axiom 49+61 | Basic (non-HyperControl) mapping for Axiom 49 or 61 using its default Program | `Axiom (49\|61)` | — | — | StaveSettings | Global (7), StaveSettings (25), VSTInstSettings (17) | CC 31, PC 18 |
| 8.3 | Axiom Pro 25 HyperControl.xml | Axiom Pro 25 HyperControl | Basic mapping for M-Audio HyperControl devices | `Axiom.*25.*(HyperControl\|Port 2)` | `HyperControl.25` | `Axiom.*25.*(HyperControl.*Out\|Port 2)` | Global | Global (6) | NOTE 5, CC 1 |
| 8.4 | Axiom Pro 49+61 HyperControl.xml | Axiom Pro 49+61 HyperControl | Basic mapping for M-Audio HyperControl devices | `Axiom.*(49\|61).*(HyperControl\|Port 2)` | `HyperControl.4961` | `Axiom.*(49\|61).*(HyperControl.*Out\|Port 2)` | — | none (header only) | — |
| 8.5 | Axiom Pro 49+61.xml | Axiom Pro 49+61 | Basic mapping for Axiom Pro 49 + 61 using Program 1: GMPatch | `Axiom Pro (49\|61).*(USB\|Port 1)` | — | — | StaveSettings1_8 | Global (10), StaveSettings1_8 (16), StaveSettings9_16 (16), InstSettings1_8 (8), InstSettings9_16 (8) | CC 58 |
| 8.6 | Frontier Tranzport Native.xml | Frontier Tranzport Native | Basic mapping for Frontier Tranzport in Native mode | `TranzPort` | `Tranzport` | `TranzPort` | — | none (header only) | — |
| 8.7 | KeyStudio 49i.xml | KeyStudio 49i | Basic mapping for KeyStudio 49i | `KeyStudio 49` | — | — | Default | Default (1) | CC 1 |
| 8.8 | Keystation Pro 88.xml | Keystation Pro 88 | Basic mapping for Keystation Pro 88 - use preset 7 | `Keystation Pro` | — | — | StaveSettings | Global (8), StaveSettings (27), VSTInstSettings (11) | CC 44, PC 2 |
| 8.9 | MIDI Keyboard.xml | MIDI Keyboard | Basic mapping for a MIDI Keyboard | — | — | — | Default | Default (2) | CC 2 |
| 8.10 | MK-425.xml | MK-425 | Basic mapping for MK-425 using its default Program | — | — | — | StaveSettings | StaveSettings (16) | CC 8, PC 8 |
| 8.11 | MK-449 + 461.xml | MK-449 + 461 | Basic mapping for MK-449 and MK-461 using its default Program | — | — | — | StaveSettings | Global (2), StaveSettings (25), VSTInstSettings (17) | PC 18, CC 26 |
| 8.12 | O2.xml | O2 | Basic mapping for O2 using its default Program | — | — | — | StaveSettings | StaveSettings (16) | CC 8, PC 8 |
| 8.13 | Oxygen 25 3G.xml | Oxygen 25 3G | Basic mapping for Oxygen 25 using its default Program | `Oxygen 25` | — | — | StaveSettings | Global (7), StaveSettings (9), VSTInstSettings (9) | CC 23, PC 2 |
| 8.14 | Oxygen 49+61 MkII.xml | Oxygen 49+61 mkII | Basic mapping for Oxygen 49 or 61 using its default Program | — | — | — | StaveSettings | Global (9), StaveSettings (25), StaveSettings2 (25), VSTInstSettings (17) | CC 50, PC 26 |
| 8.15 | Oxygen 49+61.xml | Oxygen 49+61 | Basic mapping for Oxygen 49 or 61 using its default Program | — | — | — | StaveSettings | Global (7), StaveSettings (25), VSTInstSettings (17) | CC 31, PC 18 |
| 8.16 | Oxygen 8.xml | Oxygen 8 | Basic mapping for Oxygen 8 using its default Program | `Oxygen 8` | — | — | StaveSettings | StaveSettings (13) | CC 13 |
| 8.17 | UC33.xml | UC33 | Basic mapping for UC33 and UC33e | `UC33` | — | — | StaveSettings | Global (8), StaveSettings (28), VSTInstSettings (12), NumericKeypad (10) | CC 55, PC 3 |

Notes on the maps:
- The manual describes Axiom 25, Axiom 49 + 61, Axiom Pro 49 + 61, KeyStudio 49i (ProKeys Sono 49), Keystation Pro 88, MK-425c, MK-449 + 461, Oxygen 8, Oxygen 49 + 61 and UC-33 (Ref p.339–343, exact). `O2.xml`, `Oxygen 25 3G.xml`, `Oxygen 49+61 MkII.xml`, `Axiom Pro 25 HyperControl.xml` and `Frontier Tranzport Native.xml` ship but are not described there. The manual names the map "MK-425c"; the file says "MK-425" (json, exact).
- **Header-only maps:** `Axiom Pro 49+61 HyperControl.xml` and `Frontier Tranzport Native.xml` have no controller rows, only a `ControllerProtocol` (`HyperControl.4961`, `Tranzport`). Their behaviour must be built into the app's protocol handlers (inferred). The HyperControl behaviour the manual describes (Mixer/Selection modes, F1–F7, soft-keys, encoders E1–E7, soft take-over, drum pads using the GM drum map, LCD feedback) is in Ref p.391–393, exact.
- **Program-change bank switching:** on most M-Audio maps, sending program change 1 selects the `StaveSettings` set (faders = staff volumes) and program change 2 selects `VSTInstSettings` (faders = virtual-instrument volumes). Exceptions: MK-449 + 461 uses PC 10 / PC 11; UC33 adds PC 3 → `NumericKeypad`; Axiom Pro 49+61 switches sets with CC 85–88; Oxygen 49+61 MkII also uses CC 110/111 for `StaveSettings` / `StaveSettings2`. json, exact; Ref p.339–343, exact.
- **Data typo:** 4 maps contain the output `META:v:5:V2` (input CC 72 in the `VSTInstSettings` set): Axiom 49+61, Oxygen 25 3G, Oxygen 49+61, Oxygen 49+61 MkII. `v` is not a command name; it is probably a truncated `MIXER_VI_VOL` or similar, so that knob probably does nothing (inferred). json, exact (the string itself).

### 8b Input syntax

| # | Part | Values | Meaning | Source | Tag |
|---|---|---|---|---|---|
| 8.18 | Prefix | `MIDI` | MIDI input | json | exact |
| 8.19 | Message kind | `CC`, `PC`, `NOTE` | control change, program change, note-on | json | exact |
| 8.20 | Channel | `*` or `0`–`15` | `*` = any channel; numbers seen: `0` (Keystation Pro 88, UC33) | json | exact; 0-based channel numbering inferred |
| 8.21 | Number | 0–127 | controller, program or note number | json | exact |
| 8.22 | Control type | `Value` (continuous: fader, knob) or `Switch` (button) | first field of each row | json | exact |
| 8.23 | Full form | `MIDI:<CC\|PC\|NOTE>:<channel\|*>:<number>`, e.g. `MIDI:CC:*:7` | — | json | exact |

### 8c Output syntax

Form: `META:<COMMAND>[:<index or C>][:V2]`. `<index>` is 0-based (staff 1 = `0`); `C` = the currently selected staff or instrument; `V2` marks the second (newer) value format (inferred meaning). Some commands carry extra fields: `MIXER_VI_FX:<n>:C:V2` (effect slot n of the current instrument), `COMM_KP_<k>:0:0`, `CONTROLLER_SET_SWITCH:<set name>`. json, exact (strings); meanings inferred from names and from Ref p.339–343.

| # | Output command | Uses (across 17 maps) | Arguments seen | Type | Meaning | Tag |
|---|---|---|---|---|---|---|
| 8.24 | COMM_KP_0 | 1 | `:0:0` | Value | Numeric Keypad key 0 (UC33 `NumericKeypad` set) | exact (string, count); meaning inferred |
| 8.25 | COMM_KP_1 | 1 | `:0:0` | Value | Keypad key 1 | as 8.24 |
| 8.26 | COMM_KP_2 | 1 | `:0:0` | Value | Keypad key 2 | as 8.24 |
| 8.27 | COMM_KP_3 | 1 | `:0:0` | Value | Keypad key 3 | as 8.24 |
| 8.28 | COMM_KP_4 | 1 | `:0:0` | Value | Keypad key 4 | as 8.24 |
| 8.29 | COMM_KP_5 | 1 | `:0:0` | Value | Keypad key 5 | as 8.24 |
| 8.30 | COMM_KP_6 | 1 | `:0:0` | Value | Keypad key 6 | as 8.24 |
| 8.31 | COMM_KP_7 | 1 | `:0:0` | Value | Keypad key 7 | as 8.24 |
| 8.32 | COMM_KP_8 | 1 | `:0:0` | Value | Keypad key 8 | as 8.24 |
| 8.33 | COMM_KP_9 | 1 | `:0:0` | Value | Keypad key 9 | as 8.24 |
| 8.34 | CONTROLLER_SET_SWITCH | 21 | `:<set name>` | Switch | Switch the active controller set (bank) | exact (string, count); meaning inferred |
| 8.35 | JOG | 1 | — | Switch | Jog wheel (Axiom Pro 25 HyperControl, CC 60) | exact (string); meaning inferred |
| 8.36 | MIXER_MASTER_VOL | 15 | `:0:V2` | Value | Mixer master volume fader | exact (string, count); Ref p.339–343 |
| 8.37 | MIXER_SHOW | 3 | — | Switch | Show/hide the Mixer (Keystation Pro 88 button 9; UC33) | exact; Ref p.340 |
| 8.38 | MIXER_STAVE_PAN | 75 | `:0`–`:15`, `:C` + `:V2` | Value | Pan of staff 1–16 or current staff | exact (string, count); meaning per Ref p.339–343 |
| 8.39 | MIXER_STAVE_SOLO | 72 | `:0`–`:15` + `:V2` | Value | Solo of staff 1–16 | as 8.38 |
| 8.40 | MIXER_STAVE_VOL | 115 | `:0`–`:15`, `:C` + `:V2` | Value | Volume fader of staff 1–16 or current staff | as 8.38 |
| 8.41 | MIXER_VI_FX | 4 | `:0` or `:1`, then `:C:V2` | Value | Effect send 1 or 2 of the current virtual instrument (inferred) | exact (string, count); meaning inferred |
| 8.42 | MIXER_VI_SOLO | 48 | `:0`–`:7` + `:V2` | Value | Solo of virtual-instrument strip 1–8 | as 8.38 |
| 8.43 | MIXER_VI_VOL | 54 | `:0`–`:15`, `:C` + `:V2` | Value | Volume of virtual-instrument strip 1–16 or current | as 8.38 |
| 8.44 | TRANSPORT_FWD | 10 | — | Switch | Transport fast-forward | exact; Ref p.339 |
| 8.45 | TRANSPORT_RECORD | 10 | — | Switch | Transport record (starts Flexi-time) | exact; Ref p.339, p.393 |
| 8.46 | TRANSPORT_REW | 10 | — | Switch | Transport rewind | exact; Ref p.339 |
| 8.47 | TRANSPORT_START | 10 | — | Switch | Transport play | exact; Ref p.339 |
| 8.48 | TRANSPORT_STOP | 10 | — | Switch | Transport stop | exact; Ref p.339 |
| 8.49 | `v` (typo) | 4 | `:5:V2` | Value | Not a real command (see 8a notes) | exact (string, count); meaning inferred |

### 8d The generic "MIDI Keyboard.xml" map, in full

The default choice for an unlisted keyboard (Ref p.338, exact). FileVersion `10001`, Name `MIDI Keyboard`, Description "Basic mapping for a MIDI Keyboard", no AutoMatchRegExp, DefaultControllerSet `Default`. json, exact.

| # | Set | Type | Input | Output | Effect | Tag |
|---|---|---|---|---|---|---|
| 8.50 | Default | Value | `MIDI:CC:*:7` (CC 7 Channel Volume, any channel) | `META:MIXER_STAVE_VOL:C:V2` | Volume fader of the currently selected staff | exact (map); effect inferred from command name |
| 8.51 | Default | Value | `MIDI:CC:*:10` (CC 10 Pan, any channel) | `META:MIXER_STAVE_PAN:C:V2` | Pan of the currently selected staff | exact (map); effect inferred |

Contrast: `KeyStudio 49i.xml` maps the same CC 7 to `META:MIXER_MASTER_VOL:0:V2` (master volume), matching the manual's "volume knob adjusts the master volume fader". json; Ref p.340, exact.

## 9 Keyboard shortcuts for MIDI input (Mac; Windows uses Control for Command and Alt for Option)

| # | Command (menu path / feature) | Mac shortcut | Windows shortcut | Source | Tag |
|---|---|---|---|---|---|
| 9.1 | Note Input > Note Input > Input Notes (start/stop) | N | N | Ref p.301, p.826 | exact |
| 9.2 | Note values on the first Keypad layout | 1 / 2 / 3 / 4 / 5 / 6 on the numeric keypad (4 = quarter by default) | same | Ref p.826, p.335 | exact (keys); 1 = 32nd, 2 = 16th, 3 = 8th, 5 = half, 6 = whole inferred from the glyph row and 4 = quarter |
| 9.3 | Natural / sharp / flat | 7 / 8 / 9 on the numeric keypad | same | Ref p.826 | exact |
| 9.4 | Rhythm dot | . (period) on the numeric keypad | same | Ref p.826 | exact |
| 9.5 | Tie | Enter on the numeric keypad | same | Ref p.826 | exact |
| 9.6 | Rest | 0 on the numeric keypad (first layout); bar rest: 0 on the second layout | same | Ref p.302, p.826 | exact |
| 9.7 | Create note | A–G, or play a note/chord on the MIDI keyboard | same | Ref p.826 | exact |
| 9.8 | Add pitch above by letter | Shift+A–G | same | Ref p.826 | exact |
| 9.9 | Add interval above / below | 1–9 / Shift+1–9 on the main keyboard | same | Ref p.826 | exact |
| 9.10 | Start a new voice | N, then Option+2 / 3 / 4 | N, then Alt+2 / 3 / 4 | Ref p.826 | exact |
| 9.11 | Voice 1 / 2 / 3 / 4 / all voices | Option+1 / 2 / 3 / 4 / 5 | Alt+1 / 2 / 3 / 4 / 5 | Ref p.352, p.832 | exact |
| 9.12 | Swap voices 1 and 2 | Shift+V | Shift+V | Ref p.827 | exact |
| 9.13 | Respell (Note Input > Input Notes > Respell) | Return (main keyboard) | Return | Ref p.827 | exact |
| 9.14 | Pitch of last/selected note up/down | Up / Down Arrow; by octave Command+Up/Down; by half-step Shift+Page Up/Down or Control+Up/Down | Up/Down; Control+Up/Down; Shift+Page Up/Down | Ref p.302 | exact |
| 9.15 | Re-input Pitches | not legible in the manual's table; Command+Shift+I in the default set | Control+Shift+I | Ref p.827 | inferred |
| 9.16 | Lock duration (pitch before duration) | Option+Shift+L | Alt+Shift+L | Ref p.304 | exact |
| 9.17 | Sticky tuplets on/off | Option+Shift+K | Alt+Shift+K | Ref p.305 | exact |
| 9.18 | Triplet / other tuplet | Command+3 / Command+2–9 (main keyboard) | Control+3 / Control+2–9 | Ref p.828 | exact |
| 9.19 | Flexi-time record (Note Input > Flexi-time > Record) | Command+Shift+F | Control+Shift+F | Ref p.345, p.826 | exact |
| 9.20 | Stop Flexi-time | Space | Space | Ref p.826 | exact |
| 9.21 | Flexi-time Options | Command+Shift+O | Control+Shift+O | Ref p.348, p.826 | exact |
| 9.22 | Transpose dialog | Shift+T | Shift+T | Ref p.827 | exact |
| 9.23 | Keyboard window show/hide | Command+Option+B | Control+Alt+B | Ref p.307, p.835 | exact |
| 9.24 | QWERTY input in Keyboard window | Option+Shift+Q; Z / X octave down / up; A W S E D F T G Y H U J K = C … C | Alt+Shift+Q; same keys | Ref p.827–828 | exact |
| 9.25 | Keypad layouts / next layout / first layout | F7–F12 / + on keypad / F7 | same | Ref p.836 | exact |
| 9.26 | Play or Stop | Space | Space | Ref p.831 | exact |
| 9.27 | Replay | Option+Space | Control+Space | Ref p.831 | exact |
| 9.28 | Play From Selection | P | P | Ref p.831 | exact |
| 9.29 | All Notes Off | Shift+O | Shift+O | Ref p.831 | exact |
| 9.30 | Move playback line to start / end | Command+[ / Command+] | Control+[ / Control+] | Ref p.831 | exact |
| 9.31 | Live Playback on/off | Command+Option+Shift+L | Control+Alt+Shift+L | Ref p.831 | exact |
| 9.32 | Mixer show/hide | M | M | Ref p.831 | exact |
| 9.33 | Preferences | Command+, | Control+, | Ref p.179 | exact |

## 10 Values Piano Trainer can adopt

Each value below is Sibelius's (with the row it comes from). The "use in Piano Trainer" column is a suggestion for a Web MIDI PWA, not a Sibelius fact.

| # | Setting | Sibelius value | From | Use in Piano Trainer |
|---|---|---|---|---|
| 10.1 | Internal timing resolution | 256 ticks per quarter note; MIDI export default 256 PPQN, minimum 96 | 3.32, 7.3 | Use 256 ticks/quarter as the score time unit and default export PPQN; reject PPQN < 96. |
| 10.2 | Default step-input order | Duration before pitch; pitch-before-duration offered as a preset with MIDI keyboard pitch | 3.1, 3.5, 3.6 | Default to duration-first; offer a "pitch first (hold chord, press duration)" mode for MIDI keyboards, with a duration-lock toggle. |
| 10.3 | Chord grouping in step input | slider Loose–Tight, set near Tight; stored 80 | 3.26 | Group notes whose note-ons fall within ~80 ms into one chord (unit inferred); make it adjustable. |
| 10.4 | Wrong-note filter | ignore notes shorter than 10 ticks; ignore velocity ≤ 10 (stored); pitch-range filter off | 3.30–3.32 | Drop note-ons with velocity ≤ 10 and notes shorter than 10/256 of a quarter during recording; optional pitch range. |
| 10.5 | Audition velocity | Play notes as you edit, Volume 100 (0–127) | 3.10, 3.11 | Preview notes at velocity 100 by default. |
| 10.6 | MIDI thru | on (only useful when the keyboard has no sounds); also echo while in background | 2.7, 2.9 | Sound incoming notes through the app synth by default, with an off switch for keyboards with speakers. |
| 10.7 | Real-time recording count-in | 1 bar of click (high woodblock on beat 1, low woodblock on other beats; compound meters subdivided) | 5.10, 5.13 | 1-bar count-in default; accent beat 1. |
| 10.8 | Tempo following | Flexibility of tempo: None / Low / Medium / High, default Low | 5.9 | Offer "strict click" (None) and a gentle follow (Low) as default; four levels. |
| 10.9 | Quantization | Adjust rhythms on; Minimum duration = sixteenth (64 ticks); context-dependent, not a fixed grid | 5.19, 5.20 | Default smallest written value = 16th; allow 8th/32nd. |
| 10.10 | Tuplet detection | per tuplet 2–10: None/Simple/Moderate/Complex; only triplets = Simple by default | 5.25–5.35 | Detect triplets (equal notes) by default; others off. |
| 10.11 | Articulation from touch | Staccato when held < 35% of the written value (on); Tenuto when > 110% (manual) | 5.21, 5.22 | Optional: mark staccato when held < 35%; keep tenuto off by default (Sibelius's own stored value is off). |
| 10.12 | Grand-staff split | Automatic split (hand tracking); fixed split default middle C (C4, stored 120 = MIDI 60 inferred) | 5.24 | Automatic hand split, fallback fixed at MIDI 60 with notes ≥ split in the treble staff. |
| 10.13 | Voices | Record into multiple voices (manual default) vs one voice | 5.15, 5.16 | For beginner pieces default to one voice per staff; allow two. |
| 10.14 | Existing music | Replace (default) or Overdub | 5.17 | Default replace when re-recording a passage. |
| 10.15 | Sustain pedal and controllers | kept as hidden MIDI messages for playback; used as a hint to lengthen notes on renotation | 5.37, 5e | Record CC64 for playback and use it when cleaning up durations; do not draw pedal marks unless asked. |
| 10.16 | Performance vs notation | Live Playback keeps recorded timing and velocity separately from the quantized notation | 5.44 | Store raw performance (ms, velocity) next to the quantized score so playback can use either. |
| 10.17 | MIDI import | Types 0 and 1; GM sound set; Keep track names on; Keep track order off; Use multiple voices on; Hide empty staves on (manual) | 6.1–6.7 | Same defaults when importing .mid files. |
| 10.18 | MIDI export | Type 1; 256 PPQN; pad pick-up bar to a full bar; omit muted instruments; repeats played out | 7.2–7.8 | Same defaults for .mid export. |
| 10.19 | Generic controller map | CC 7 → current staff volume; CC 10 → current staff pan | 8.50, 8.51 | Optional: map CC 7/10 from any keyboard to the selected track's volume/pan. |
| 10.20 | Transposing input | Input sounding pitches by default; Written as an option | 3.27, 4.31 | Not needed for piano; keep sounding pitch. |
| 10.21 | Device handling | all devices enabled by default; manual "find new devices" rescan; a Test light that flashes on input | 2.1, 2.12, 2.13 | Enable every Web MIDI input by default, listen to `statechange` for hot-plug, show an activity light. |
