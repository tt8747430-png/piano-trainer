# Sibelius 26.8 — Preferences

Machine-readable twin: [`preferences.json`](preferences.json). Opened with File > Preferences (Command+,). Citation: "Reference p.N" = printed page (PDF page = N+56).

## Sources and tags

| Tag | Meaning |
|---|---|
| exact | manual states the default, or a structural fact read from the .ui file |
| plist | default not documented; value shown is what the local plist holds (an essentially untouched install, but may be user-changed) |
| inferred | reasoned, reason given |
| ui design value | checked state saved in Qt Designer file; NOT a proven runtime default |

Controls and labels are *exact* (Qt Designer `.ui` files embedded in the binary, one per page). Labels are given without the `&` mnemonic markers. Personal values were redacted: Paths/* (folder paths); AudioDevice names; recent files / pinned items; comment user name override; window geometry; licence/account/trial/news timestamps; Mixer state; plug-in paths.

## Pages per tier

| Tier | Pages | Source |
|---|---|---|
| Sibelius First | General, Input Devices, Note Input, Textures (4) | exact, Reference p.123 |
| Sibelius Artist | Accessibility, General, Input Devices, Note Input, Textures (5) | exact, Reference p.123 |
| Sibelius Ultimate | Accessibility, Appearance, Display, Files, Font Equivalents, Ideas, Input Devices, Keyboard Shortcuts, Language, Mouse, Music Fonts, Note Input, Paste as Cue, Playback, Saving and Exporting, Score Position, Status Bar, Step-time and Flexi-time, Timeline, Versions, Word Menus, Other | exact: manual says "18 pages" but lists 21 names; 26.8 has 22 page classes in the binary (Textures merged into Appearance, Status Bar added) |

## General

Tiers: First, Artist only (Ultimate spreads these over other pages). UI class: `IDD_PREFERENCESDIALOG_GENERAL`. Reference p.124.

| Group | Label (exact) | Control | Options | Default | Default tag | Plist key | Observed plist value | Source |
|---|---|---|---|---|---|---|---|---|
| During Play and Flexi-time | Use different zoom: | checkbox + combo | zoom levels (see View > Zoom) | off | not documented; plist | `PlayingOptions/UseDifferentZoomForPlayback` | PlayingOptions/UseDifferentZoomForPlayback=False | Reference p.136 |
| Warning Messages | Show All Messages | button | — | — | exact | — | — | Reference p.141 |
| Default Page Size | When creating new scores, use: European sizes (A4, A3, etc.) / US sizes (Letter, Tabloid, etc.) | radio | European; US | follows OS regional settings | exact | `DocumentSetupOptions/DefaultPageSizeLocale` | DocumentSetupOptions/DefaultPageSizeLocale=1 | Reference p.127 |
| Auto-Completion | Chord symbol suggestions | checkbox | — | not documented | plist | `ChordSymbols/ChordSymbolAIAutocompletion` | ChordSymbols/ChordSymbolAIAutocompletion=True | Reference p.493 |
| Auto-Completion | Display confidence values | checkbox | — | not documented | plist | `ChordSymbols/ChordSymbolAIAutocompletionConfidence` | ChordSymbols/ChordSymbolAIAutocompletionConfidence=True | Reference p.493 |
| Auto-Completion | as percentage / as category (high, medium, low) | radio | as percentage; as category (high, medium, low) | not documented | plist | `ChordSymbols/ChordSymbolAIAutocompletionConfidenceAsPercentage` | ChordSymbols/ChordSymbolAIAutocompletionConfidenceAsPercentage=False | Reference p.493 |
| Auto-Completion | Suggest only on new chord symbols (not during navigation) | checkbox | — | not documented | plist | `ChordSymbols/ChordSymbolAIAutocompletionOnRequest` | ChordSymbols/ChordSymbolAIAutocompletionOnRequest=False | Reference p.493 |
| Tool Windows | Minimize Keypad to floating button | checkbox | — | not documented | plist | `MinimizeKeypadToButton` | MinimizeKeypadToButton=True | Reference p.236 |
| Comments | Override default username: / Use: | checkbox + text | — | off | inferred (empty string in plist) | `CommentUsernameOverride` | CommentUsernameOverride=(empty) | Reference p.730 |
| Menus and Shortcuts | Use: (feature set) | combo | Standard menus and shortcuts; Notebook (laptop) shortcuts (binary strings IDS_MENUS_AND_SHORTCUTS_STANDARD / _LAPTOP) | Standard menus and shortcuts | exact | `CommandSet` | CommandSet=Notebook (laptop) shortcuts | Reference p.146 |
| Menus and Shortcuts | Automatically detect my keyboard language / My keyboard language is: | radio + combo | keyboard layouts (runtime list, not documented) | language of the running UI | exact | `KeyboardSettings/KeyboardLanguage + KeyboardSettings/KeyboardType` | KeyboardSettings/KeyboardLanguage=65535; KeyboardSettings/KeyboardType=10000 | Reference p.145 |
| Language | Automatically detect my application language / My application language is: | radio + combo | installed UI languages (runtime list) | OS language | exact | `LanguageOverride` | LanguageOverride=(empty) | Reference p.130 |
| Launch Options | When Sibelius starts: Open most recent score / Open to a blank score / Show Quick Start | radio | Open most recent score; Open to a blank score; Show Quick Start | not documented | plist | `SibeliusStartupOption` | SibeliusStartupOption=0 | Reference p.141 |
| Launch Options | Play music | checkbox | — | not documented | plist | `StartupSound` | StartupSound=True | Reference p.141 |
| Launch Options | Show Quick Start again after closing last score | checkbox | — | on | exact (Reference p.14 "By default … Quick Start window opens again") | `ShowQuickStartOnClose` | ShowQuickStartOnClose=True | Reference p.14 |
| Feature Discovery | Show all features | checkbox | — | not documented | plist | `ShowAllFeatures` | ShowAllFeatures=True | not documented |

## Accessibility

Tiers: Artist, Ultimate. UI class: `IDD_PREFERENCESDIALOG_ACCESSIBILITY`. Reference p.124.

| Group | Label (exact) | Control | Options | Default | Default tag | Plist key | Observed plist value | Source |
|---|---|---|---|---|---|---|---|---|
| Verbosity | High / Low / Custom | radio | High; Low; Custom | Custom | .ui design value (checked="true") | `AccessibilityOptions/Verbosity` | AccessibilityOptions/Verbosity=1 | Reference p.124 |
| Verbosity | Read Ribbon tooltips on focus | checkbox | — | on | .ui design value | `AccessibilityOptions/GlobalVerbositySettings/ReadRibbonTips` | AccessibilityOptions/GlobalVerbositySettings/ReadRibbonTips=True | Reference p.124 |
| Verbosity | Include property changes in prompt | checkbox | — | off (.ui) — plist shows True | .ui design value | `AccessibilityOptions/GlobalVerbositySettings/ReadKeypadProps` | AccessibilityOptions/GlobalVerbositySettings/ReadKeypadProps=True | Reference p.124 |
| Verbosity (Custom) | Harmonic information: | combo | High: "Chord Cm"; Medium: "Cm"; None | not documented | plist index | `AccessibilityOptions/CustomVerbositySettings/Harmonic` | AccessibilityOptions/CustomVerbositySettings/Harmonic=1 | Reference p.124 |
| Verbosity (Custom) | Pitch information: | combo | High: "Pitch C4"; Medium: "C4"; Low: "C"; None | not documented | plist index | `AccessibilityOptions/CustomVerbositySettings/Pitch` | AccessibilityOptions/CustomVerbositySettings/Pitch=0 | Reference p.124 |
| Verbosity (Custom) | Duration information: | combo | High: "Quarter note in a 3 note tuplet"; Medium: "Quarter in a 3 note tuplet"; Low: "Quarter"; None | not documented | plist index | `AccessibilityOptions/CustomVerbositySettings/Duration` | AccessibilityOptions/CustomVerbositySettings/Duration=0 | Reference p.124 |
| Verbosity (Custom) | Read caret position | checkbox | — | on | .ui design value | `AccessibilityOptions/CustomVerbositySettings/ReadCaret` | AccessibilityOptions/CustomVerbositySettings/ReadCaret=True | Reference p.124 |
| Verbosity (Custom) | Always include bar number in prompt | checkbox | — | on | .ui design value | `AccessibilityOptions/CustomVerbositySettings/IncludeBarNum` | AccessibilityOptions/CustomVerbositySettings/IncludeBarNum=True | Reference p.124 |
| Verbosity (Custom) | Include out-of-range and professional range warning in prompt | checkbox | — | on | .ui design value | `AccessibilityOptions/CustomVerbositySettings/IncludeRangeWarning` | AccessibilityOptions/CustomVerbositySettings/IncludeRangeWarning=True | Reference p.124 |
| Verbosity (Custom) | Include notehead style in prompt | checkbox | — | on | .ui design value | `AccessibilityOptions/CustomVerbositySettings/IncludeNoteheadStyle` | AccessibilityOptions/CustomVerbositySettings/IncludeNoteheadStyle=True | Reference p.124 |
| Verbosity (Custom) | Exclude action types in prompt: | checklist | Edit Properties; Move Selection; Note Input (plist sub-keys) | none excluded | plist | `AccessibilityOptions/CustomVerbositySettings/ExcludeTransactions/Note Input` | AccessibilityOptions/CustomVerbositySettings/ExcludeTransactions/Note Input=False | Reference p.124 |
| Color Preset | (preset combo) + New... / Rename... / Delete.... | combo + buttons | Grayscale; Monochromatic; Vivid; Working Late (bundled Music Color Presets XML) + user presets | not documented | plist | `CustomColorOptions/CurrentPreset` | CustomColorOptions/CurrentPreset=(empty) | Reference p.124 |
| Color Preset | Choose default colors for objects: | table | 10 object types (see ui-flow/music-color-presets.json) | — | exact (bundle XML) | — | — | Reference p.124 |
| Color Preset | Display color names: | combo | Dec: "rgb(255,255,255)"; Hex: "#ffffffff"; None | not documented | plist index | `CustomColorOptions/NameFormat` | CustomColorOptions/NameFormat=0 | Reference p.124 |

## Appearance

Tiers: all (Textures page in First/Artist). UI class: `IDD_PREFERENCESDIALOG_APPEARANCE`. Reference p.125.

| Group | Label (exact) | Control | Options | Default | Default tag | Plist key | Observed plist value | Source |
|---|---|---|---|---|---|---|---|---|
| Color Theme | Light / Dark | radio | Light; Dark | Light ("Sibelius appears as it always has") | exact | `ColorTheme` | ColorTheme=light | Reference p.125 |
| Textures | Edit textures for | combo | Score; Parts; Ideas; Versions (Reference p.143); plist groups Score, Parts, Ideas, VersionsPaper and *Background | not documented | — | — | — | Reference p.143 |
| Textures | Paper: | combo + Color... | "Use color, not texture" + 66 bundled textures (Components/Textures, see ui-flow/LAYOUT_AND_MOTION.md) | Score: Paper, white cotton; Parts: Paper, cream fine laid; Ideas: Paper, white cotton; Versions: Paper, white crumpled | plist TextureFile values (inferred defaults; Restore Defaults target) | `TheColourScheme/Score/TextureFile + TheColourScheme/Parts/TextureFile + TheColourScheme/Ideas/TextureFile + TheColourScheme/VersionsPaper/TextureFile` | TheColourScheme/Score/TextureFile=Paper, white cotton; TheColourScheme/Parts/TextureFile=Paper, cream fine laid; TheColourScheme/Ideas/TextureFile=Paper, white cotton; TheColourScheme/VersionsPaper/TextureFile=Paper, white crumpled | Reference p.143 |
| Textures | Desk: | combo + Color... | same list | Sibelius stripe (Parts, Ideas, Versions backgrounds) | plist (inferred defaults) | `TheColourScheme/Background/TextureFile + TheColourScheme/PartsBackground/TextureFile` | TheColourScheme/Background/TextureFile=(empty); TheColourScheme/PartsBackground/TextureFile=Sibelius stripe | Reference p.143 |
| Textures | Restore Defaults | button | — | — | exact | — | — | Reference p.143 |

## Display

Tiers: Ultimate. UI class: `IDD_PREFERENCESDIALOG_DISPLAY`. Reference p.126.

| Group | Label (exact) | Control | Options | Default | Default tag | Plist key | Observed plist value | Source |
|---|---|---|---|---|---|---|---|---|
| Tool Windows | Translucent tool windows | checkbox | — | recommended on | exact (recommendation) | `TranslucentWindows` | TranslucentWindows=True | Reference p.143 |
| Tool Windows | Translucency: (slider 0–100) | slider | 0 = opaque … 100 = invisible | not documented | plist | `TranslucentWindowsPercent` | TranslucentWindowsPercent=10 | Reference p.143 |
| Tool Windows | Except video window | checkbox | — | not documented | plist | `TranslucentWindowsExcludeVideo` | TranslucentWindowsExcludeVideo=True | Reference p.143 |
| Tool Windows | Minimize Keypad to floating button | checkbox | — | not documented | plist | `MinimizeKeypadToButton` | MinimizeKeypadToButton=True | Reference p.236 |
| Panorama | Expand note spacing to: … % | number | percent | not documented | plist (factor) | `PanoramicViewOptions/JustificationFactor` | PanoramicViewOptions/JustificationFactor=0.200000 | Reference p.750 |
| Panorama | Expand default staff spacing to: … % | number | percent | not documented | plist (multiplier) | `PanoramicViewOptions/StaveSpacingMultiplier` | PanoramicViewOptions/StaveSpacingMultiplier=1.300000 | Reference p.750 |
| Staff Names and Bar Numbers | Show bar numbers on all staves | checkbox | — | not documented | plist | `ShowBarNumbersOnAllStaves` | ShowBarNumbersOnAllStaves=False | Reference p.754 |
| Default View Options | Open scores using: View options saved in score / Custom View options | radio | View options saved in score; Custom View options | View options saved in score | exact (Custom is chosen automatically only after Set Custom View Options) | `UseCustomViewOptions` | UseCustomViewOptions=False | Reference p.142 |
| Default View Options | Set Custom View Options | button | — | — | exact | — | — | Reference p.142 |
| Smoothing | Smooth staff lines, barlines and stems | checkbox | — | not documented | plist (inferred key) | `V7ScoreAntiAliasLevel` | V7ScoreAntiAliasLevel=2 | Reference p.126 |
| Scroll Bars | Show scroll bars | checkbox | — | not documented | plist | `ShowScrollbars` | ShowScrollbars=True | not documented |

## Files

Tiers: Ultimate. UI class: `IDD_PREFERENCESDIALOG_FILES`. Reference p.127.

| Group | Label (exact) | Control | Options | Default | Default tag | Plist key | Observed plist value | Source |
|---|---|---|---|---|---|---|---|---|
| Opening Files | Open at zoom level: | checkbox + combo | zoom levels | off (opens at zoom saved in score) | exact | `OpenAtDefaultZoom + DefaultZoomType + DefaultZoomFactor` | OpenAtDefaultZoom=False; DefaultZoomType=0; DefaultZoomFactor=1.000000 | Reference p.142 |
| Opening Files | Open scores using: View last used for score / Normal view / Panorama | radio | View last used for score; Normal view; Panorama | View last used for score | exact ("the default") | `OpenWithDefaultViewType + DefaultViewType` | OpenWithDefaultViewType=False; DefaultViewType=0 | Reference p.142 |
| Opening Files | For page view, use: View last used for score / Spreads horizontally / Spreads vertically / Single pages horizontally / Single pages vertically | radio | 5 options as listed | not documented | plist | `OpenWithDefaultPageArrangement + DefaultPageArrangement` | OpenWithDefaultPageArrangement=False; DefaultPageArrangement=0 | Reference p.142 |
| Opening Files | If score uses Magnetic Layout, also use it in Panorama | checkbox | — | not documented | plist | `PanoramicViewOptions/UseDodger` | PanoramicViewOptions/UseDodger=True | Reference p.666 |
| Opening Files | Warn about missing fonts | checkbox | — | not documented | plist | `WarnOfMissingFonts` | WarnOfMissingFonts=True | not documented |
| Window Sizes and Positions | When starting a new score…: Open at page width / Open maximized / Open to custom size and position | radio | 3 options (custom only after Set Custom Size and Position) | not documented | plist | `OpenNewScoreWithPageWidth + AlwaysOpenNewScoresMaximized + AlwaysOpenNewScoresAtCustomSize` | OpenNewScoreWithPageWidth=False; AlwaysOpenNewScoresMaximized=True; AlwaysOpenNewScoresAtCustomSize=False | Reference p.141 |
| Window Sizes and Positions | When re-opening an existing score: Restore saved window sizes and positions / Open maximized / Open to custom size and position | radio | 3 options | Restore saved window sizes and positions ("By default, Sibelius keeps track…") | exact | `RestoreExistingScoreSizeAndPosition + AlwaysOpenExistingScoresMaximized + AlwaysOpenExistingScoresAtCustomSize` | RestoreExistingScoreSizeAndPosition=True; AlwaysOpenExistingScoresMaximized=False; AlwaysOpenExistingScoresAtCustomSize=False | Reference p.141 |
| Window Sizes and Positions | Clear History | button | — | — | exact | — | — | Reference p.142 |
| Window Sizes and Positions | Set Custom Size and Position | button | — | — | exact | — | — | Reference p.142 |
| Print Date and Time Footer | Use date of: Printing / Last save | checkbox + radio | Printing; Last save | not documented | plist | `PrintFooterSettings/DateSetting` | PrintFooterSettings/DateSetting=1 | Reference p.81 |
| Print Date and Time Footer | Format: | combo | date/time formats (runtime list, not documented) | not documented | plist index | `PrintFooterSettings/DatePrintFormat` | PrintFooterSettings/DatePrintFormat=2 | Reference p.81 |
| Print Date and Time Footer | Use filename / Include full path | checkbox | — | not documented | plist | `PrintFooterSettings/FileNameSetting` | PrintFooterSettings/FileNameSetting=1 | Reference p.81 |
| Print Date and Time Footer | Use username | checkbox | — | not documented | plist | `PrintFooterSettings/Username` | PrintFooterSettings/Username=False | Reference p.81 |
| Default Page Size | When creating new scores, use: European sizes (A4, A3, etc.) / US sizes (Letter, Tabloid, etc.) | radio | European; US | from OS regional settings | exact | `DocumentSetupOptions/DefaultPageSizeLocale` | DocumentSetupOptions/DefaultPageSizeLocale=1 | Reference p.127 |
| Default Page Size | Default measurement units: | combo | inches; mm; points | not documented | plist index | `DocumentUnits` | DocumentUnits=0 | not documented |
| Repair File Associations | Repair | button | Windows only | — | exact | — | — | Reference p.127 |

## Font Equivalents

Tiers: Ultimate. UI class: `IDD_TEXTFONTEQUIVALENTS`. Reference p.128 → p.535.

| Group | Label (exact) | Control | Options | Default | Default tag | Plist key | Observed plist value | Source |
|---|---|---|---|---|---|---|---|---|
| — | Font: + Choose... + Add Font / Remove | list editor | user fonts | empty | inferred | — | — | Reference p.535 |
| — | If font is not available, replace it with one of these (in decreasing order of priority): + Choose... / Add Substitute / Move Up / Move Down / Remove | ordered list | user fonts | empty | inferred | — | — | Reference p.535 |
| — | Automatically switch font to match chosen input source (in the input menu) | checkbox | Mac only (inferred) | not documented | plist | `TextEditorUseKeyboardSyncMask` | TextEditorUseKeyboardSyncMask=False | not documented |

## Ideas

Tiers: Ultimate. UI class: `IDD_PREFERENCESDIALOG_IDEAS`. Reference p.128 → p.157.

| Group | Label (exact) | Control | Options | Default | Default tag | Plist key | Observed plist value | Source |
|---|---|---|---|---|---|---|---|---|
| Capturing Ideas | Add captured ideas to: Current score / Library | radio | Current score; Library | not documented | plist | `AddNewIdeasToLibrary` | AddNewIdeasToLibrary=False | Reference p.157 |
| Pasting Ideas | Transpose to match current key signature | checkbox | — | not documented | plist | `IdeaPasteOptions/TransposeToMatchKeySig` | IdeaPasteOptions/TransposeToMatchKeySig=True | Reference p.157 |
| Pasting Ideas | Transpose by octaves to fit within instrument range | checkbox | — | not documented | plist | `IdeaPasteOptions/TransposeToMatchRange` | IdeaPasteOptions/TransposeToMatchRange=True | Reference p.157 |
| Pasting Ideas | Create colored highlight | checkbox | — | not documented | plist | `IdeaPasteOptions/CreateHighlight` | IdeaPasteOptions/CreateHighlight=True | Reference p.157 |
| Pasting Ideas | Create instrument changes for unpitched ideas | checkbox | — | not documented | plist | `IdeaPasteOptions/CreateInstrumentChangesForUnpitchedIdeas` | IdeaPasteOptions/CreateInstrumentChangesForUnpitchedIdeas=True | Reference p.157 |
| Ideas Window | Show notation preview in Ideas window | checkbox | — | not documented | — | — | — | Reference p.157 |
| Ideas Window | Show built-in ideas | checkbox | — | not documented | plist | `LoadAppFolderIdeas` | LoadAppFolderIdeas=True | Reference p.157 |
| Ideas Window | Automatically repeat ideas when auditioned | checkbox | — | not documented | plist | `RepeatIdeasWhenAuditioning` | RepeatIdeasWhenAuditioning=True | Reference p.157 |

## Input Devices

Tiers: all. UI class: `IDD_PREFERENCESDIALOG_INPUTDEVICES`. Reference p.129 → pp.280–281.

| Group | Label (exact) | Control | Options | Default | Default tag | Plist key | Observed plist value | Source |
|---|---|---|---|---|---|---|---|---|
| Device table | Use (column) | checkbox per device | — | on for all devices | exact | `Configuration/PlaybackSystemRackOptions/UseNewInputDevices (inferred)` | Configuration/PlaybackSystemRackOptions/UseNewInputDevices=True | Reference p.281 |
| Device table | Device Name (column) | read-only | — | — | exact | — | — | Reference p.281 |
| Device table | Type (column) | combo | Keyboard; Guitar | Keyboard | exact | — | — | Reference p.281 |
| Device table | Input Map (column) | combo | bundled Input Maps XML (Components/Input Maps) | not documented | — | — | — | Reference p.281 |
| Device table | Test: (indicator) | meter | lights green on input | — | exact | — | — | Reference p.281 |
| — | Find New Input Devices | button | — | — | exact | — | — | Reference p.281 |
| Sibelius Connect | Allow Sibelius to be remotely controlled by other applications | checkbox | — | not documented | plist | `RemoteControlEnabled` | RemoteControlEnabled=False | not documented |
| Sibelius Connect | Network port | number | — | not documented | plist | `RemoteControlNetworkPort` | RemoteControlNetworkPort=1898 | not documented |
| MIDI Guitar Channels | MIDI channel of highest pitched string | number | 1–16 | not documented | plist | `MIDIChannelToStringNumMap` | MIDIChannelToStringNumMap=1,2,3,4,5,6 | Reference p.287 |
| MIDI Guitar Channels | Number of strings: 6 / 4 | radio | 6; 4 | not documented | — | — | — | Reference p.287 |
| MIDI Device Settings | Echo notes when in background | checkbox | — | not documented | plist | `Configuration/PlaybackSystemRackOptions/EchoNotesInBackground` | Configuration/PlaybackSystemRackOptions/EchoNotesInBackground=True | not documented |
| MIDI Device Settings | Use low-latency MIDI input | checkbox | — | on ("should be left switched on") | exact | `—` | — | Reference p.281 |
| MIDI Device Settings | MIDI Thru | checkbox | — | on only if keyboard has no built-in sounds | exact (guidance; actual default not documented) | `MIDIThru` | MIDIThru=True | Reference p.281 |
| MIDI Device Settings | Release MIDI devices on exit | checkbox | — | not documented | plist | `Configuration/PlaybackSystemRackOptions/ReleaseMidiDriversOnExit` | Configuration/PlaybackSystemRackOptions/ReleaseMidiDriversOnExit=True | not documented |
| MIDI Device Settings | Send default dynamic for sustaining instruments | checkbox | — | not documented | plist | `ShouldSendDefaultDynamicController` | ShouldSendDefaultDynamicController=True | not documented |
| MIDI Device Settings | Record system exclusive messages | checkbox | (required for HyperControl devices. Requires restart of Sibelius) | not documented | plist | `Configuration/PlaybackSystemRackOptions/RecordSysExMessages` | Configuration/PlaybackSystemRackOptions/RecordSysExMessages=True | not documented |

## Keyboard Shortcuts

Tiers: Ultimate. UI class: `IDD_COMMANDSETDIALOG`. Reference p.130 → pp.144–147.

| Group | Label (exact) | Control | Options | Default | Default tag | Plist key | Observed plist value | Source |
|---|---|---|---|---|---|---|---|---|
| — | Current feature set: | combo | Standard menus and shortcuts; Notebook (laptop) shortcuts; School shortcuts; user sets | Standard menus and shortcuts | exact | `CommandSet` | CommandSet=Notebook (laptop) shortcuts | Reference p.146 |
| — | Add Feature Set... | button → New Feature Set dialog ("Enter the name of the new feature set:", Base on default set) | — | Base on default set: on | exact | `—` | — | Reference p.146 |
| — | Edit Feature Sets... | button (delete / rename / duplicate) | — | — | exact | — | — | Reference p.147 |
| — | Keyboard language: | combo | keyboard layouts | UI language layout | exact | `KeyboardSettings/KeyboardLanguage` | KeyboardSettings/KeyboardLanguage=65535 | Reference p.145 |
| — | Search feature... + Search | text + button | — | — | exact | — | — | Reference p.146 |
| — | Tab or category: | list | categories (see ui-flow/SHORTCUTS.md §5) | — | exact | — | — | Reference p.146 |
| — | Feature: | list | commands of the category | — | exact | — | — | Reference p.146 |
| Keyboard Shortcuts | (shortcut list) + Add... / Delete | list + buttons | first listed shortcut is shown in menus | — | exact | — | — | Reference p.146 |
| Enable or Disable | Enable feature | checkbox | — | on (cannot disable in default set) | exact | — | — | Reference p.147 |
| Enable or Disable | All '%1' features: Enable All / Disable All | buttons | — | — | exact (.ui) | — | — | not documented |
| — | Export Shortcut List + Group by category + Sort by: Shortcut / Feature | button + checkbox + radio | Shortcut; Feature | Sort by Shortcut | .ui design value | `—` | — | Reference p.147 |
| — | Fix Mac Shortcuts | button + log | — | — | .ui only | — | — | not documented |

## Language

Tiers: Ultimate. UI class: `IDD_PREFERENCESDIALOG_LANGUAGE`. Reference p.130.

| Group | Label (exact) | Control | Options | Default | Default tag | Plist key | Observed plist value | Source |
|---|---|---|---|---|---|---|---|---|
| — | Automatically detect my application language / My application language is: | radio + combo | installed UI languages | Automatically detect (OS language) | exact | `LanguageOverride` | LanguageOverride=(empty) | Reference p.130 |

## Mouse

Tiers: Ultimate. UI class: `IDD_PREFERENCESDIALOG_MOUSE`. Reference p.131.

| Group | Label (exact) | Control | Options | Default | Default tag | Plist key | Observed plist value | Source |
|---|---|---|---|---|---|---|---|---|
| Creating Objects | When you create an object: It appears near the current selection / Click the mouse to position it | radio | 2 options | It appears near the current selection | exact | `CreateWithMouse` | CreateWithMouse=False | Reference p.131 |
| Creating Objects | Enable copying with mouse | checkbox | — | not documented | plist | `MiddleButtonPaste` | MiddleButtonPaste=False | Reference p.131 |
| Dragging the Paper | To drag the paper (instead of making a selection box): Drag / Hold Shift and drag | radio | Drag; Hold Shift and drag (Hold Command and drag on Mac) | Drag | exact | `DragDragsPaper` | DragDragsPaper=True | Reference p.131 |
| Navigator | Automatically scroll when dragging close to the edges | checkbox | — | not documented | plist | `UseRadarEdgeThresh` | UseRadarEdgeThresh=True | Reference p.131 |
| Mouse Note Input | When note input caret is visible, clicking mouse: Inputs notes / Moves caret / Selects object and leaves note input / Selects object and stays in note input | radio | 4 options | Inputs notes | exact | `NoteInputMouseBehaviour` | NoteInputMouseBehaviour=0 | Reference p.131 |
| Mouse Note Input | Use voice 2 when rhythms conflict | checkbox (under Inputs notes) | — | not documented | plist | `AutoVoicesInMouseInput` | AutoVoicesInMouseInput=False | Reference p.131 |

## Music Fonts

Tiers: Ultimate. UI class: `IDD_MUSICFONTEQUIVALENTS`. Reference p.132 → p.701.

| Group | Label (exact) | Control | Options | Default | Default tag | Plist key | Observed plist value | Source |
|---|---|---|---|---|---|---|---|---|
| — | Music font: + Choose... + Add Font / Remove | list editor | installed music fonts | — | exact (.ui) | — | — | Reference p.701 |
| Substitutions (per selected music font) | Common Symbols: | text + Choose... | font name | font-specific | not documented | — | — | Reference p.701 |
| Substitutions (per selected music font) | Special Symbols: | text + Choose... | font name | font-specific | not documented | — | — | Reference p.701 |
| Substitutions (per selected music font) | Special Symbols (Extra): | text + Choose... | font name | font-specific | not documented | — | — | Reference p.701 |
| Substitutions (per selected music font) | Special Noteheads: | text + Choose... | font name | font-specific | not documented | — | — | Reference p.701 |
| Substitutions (per selected music font) | Note Name Noteheads: | text + Choose... | font name | font-specific | not documented | — | — | Reference p.701 |
| Substitutions (per selected music font) | Ornaments: | text + Choose... | font name | font-specific | not documented | — | — | Reference p.701 |
| Substitutions (per selected music font) | Note Flags: | text + Choose... | font name | font-specific | not documented | — | — | Reference p.701 |
| Substitutions (per selected music font) | Tuplets: | text + Choose... | font name | font-specific | not documented | — | — | Reference p.701 |
| Substitutions (per selected music font) | Multirests: | text + Choose... | font name | font-specific | not documented | — | — | Reference p.701 |
| Substitutions (per selected music font) | Time Signatures: | text + Choose... | font name | font-specific | not documented | — | — | Reference p.701 |
| Substitutions (per selected music font) | Time Signatures (Large): | text + Choose... | font name | font-specific | not documented | — | — | Reference p.701 |
| Substitutions (per selected music font) | Time Signatures (Huge): | text + Choose... | font name | font-specific | not documented | — | — | Reference p.701 |
| Substitutions (per selected music font) | Time Signatures (Film Score): | text + Choose... | font name | font-specific | not documented | — | — | Reference p.701 |
| Substitutions (per selected music font) | Time Signatures (one staff only): | text + Choose... | font name | font-specific | not documented | — | — | Reference p.701 |
| Substitutions (per selected music font) | Chord Symbols: | text + Choose... | font name | font-specific | not documented | — | — | Reference p.701 |
| Substitutions (per selected music font) | Function Symbols: | text + Choose... | font name | font-specific | not documented | — | — | Reference p.701 |
| Substitutions (per selected music font) | Metric Modulations: | text + Choose... | font name | font-specific | not documented | — | — | Reference p.701 |
| Substitutions (per selected music font) | Percussion Instruments: | text + Choose... | font name | font-specific | not documented | — | — | Reference p.701 |
| Substitutions (per selected music font) | Text Font: | text + Choose... | font name | font-specific | not documented | — | — | Reference p.701 |
| Substitutions | Set Substitutions | button | — | — | exact (.ui) | — | — | Reference p.701 |
| Automatic Music Font Substitution | Automatically stylize dynamics when using Expression text style | checkbox | — | not documented | plist | `AutoSubstituteDynamics` | AutoSubstituteDynamics=True | Reference p.701 |

## Note Input

Tiers: all (Artist/First have a reduced version). UI class: `IDD_PREFERENCESDIALOG_MIDI (r285)`. Reference p.133 → pp.277–279.

| Group | Label (exact) | Control | Options | Default | Default tag | Plist key | Observed plist value | Source |
|---|---|---|---|---|---|---|---|---|
| Note Input Options | Note input preset: | combo | Duration before pitch; Pitch before duration; (Custom — IDS_NOTE_INPUT_PRESET_SPEEDY_CUSTOM, inferred label) | Duration before pitch | exact (standard method) | — | — | Reference p.278 |
| Note Input Options | Move caret with arrow keys | checkbox | — | not documented | plist | `NavigateCaretPosWithArrowKeys` | NavigateCaretPosWithArrowKeys=False | Reference p.278 |
| Note Input Options | Show shadow note | checkbox | — | not documented | plist | `NoteInputShowGhostItems` | NoteInputShowGhostItems=True | Reference p.278 |
| Note Input Options | Move shadow note with the arrow keys | checkbox (only with Specify pitch, then duration) | — | not documented | plist | `NoteInputChangePitchWithArrowKeys` | NoteInputChangePitchWithArrowKeys=False | Reference p.278 |
| Note Input Options | When inputting notes: Specify duration, then pitch / Specify pitch, then duration | radio | 2 options | Specify duration, then pitch | exact (standard Sibelius method) | `NoteInputPitchBeforeDuration` | NoteInputPitchBeforeDuration=False | Reference p.278 |
| Note Input Options | Use MIDI Keyboard / Use QWERTY Keyboard | radio (pitch-first only) | 2 options | not documented | plist | `NoteInputUseMIDIKeyboardForPitchBeforeDuration` | NoteInputUseMIDIKeyboardForPitchBeforeDuration=True | Reference p.279 |
| Note Input Options | To specify pitch for shadow note: Use letter names (A-G) / Use piano arrangement (A=C, S=D, D=E etc.) | radio | 2 options | not documented | plist | `NoteInputUsePianoQWERTYInput` | NoteInputUsePianoQWERTYInput=False | Reference p.279 |
| Note Input Options | To enter a quarter note (crotchet) type: 4 on Keypad / 5 on Keypad | radio | 4 on Keypad; 5 on Keypad | 4 on Keypad | exact ("By default…") | `NoteInputCrotchetIsKeypad5` | NoteInputCrotchetIsKeypad5=False | Reference p.242 |
| Guitar Tab Fingering | Lowest fret: | number | — | not documented | plist | `FretAllocator/MinPreferredFret` | FretAllocator/MinPreferredFret=0 | Reference p.253 |
| Guitar Tab Fingering | Highest fret: | number | — | not documented | plist | `FretAllocator/MaxPreferredFret` | FretAllocator/MaxPreferredFret=5 | Reference p.253 |
| Guitar Tab Fingering | Prefer to use open strings | checkbox | — | not documented | plist | `FretAllocator/UseOpenStrings` | FretAllocator/UseOpenStrings=True | Reference p.253 |
| Guitar Tab Fingering | Maximum stretch in chords: … frets | number | — | not documented | plist | `FretAllocator/MaxSpan` | FretAllocator/MaxSpan=4 | Reference p.253 |
| Guitar Tab Fingering | Remember fingering when copying to a notation staff | checkbox | — | not documented | plist | `KeepFingering` | KeepFingering=True | Reference p.253 |
| Editing | Play notes as you edit | checkbox | — | not documented | plist | `SoundNoteDrags` | SoundNoteDrags=True | Reference p.279 |
| Editing | Play all notes in chord when any note selected | checkbox | — | not documented | plist | `SoundAllNotesInChord` | SoundAllNotesInChord=False | Reference p.279 |
| Editing | Volume (0-127): | spinbox 0–127 | — | 100 | exact | `SoundNoteVolume` | SoundNoteVolume=100 | Reference p.279 |
| Editing | Replace subsequent notes with rests when extending duration | checkbox | — | not documented | plist (inferred key) | `OldErosionBehaviourPreference` | OldErosionBehaviourPreference=False | not documented |
| Editing | Left arrow in note input hides caret and selects previous note | checkbox | — | off | exact | `LeftArrowInNoteInputSelectsPreviousNote` | LeftArrowInNoteInputSelectsPreviousNote=True | Reference p.279 |
| Editing | Truncate notes at end of bars when using Repeat | checkbox | — | off | exact | `TruncateRepeatedNotesAtEndOfBar` | TruncateRepeatedNotesAtEndOfBar=False | Reference p.279 |
| Editing | Respace multi-voice passages during note input and editing | checkbox | — | not documented | plist | `AutoMultiVoiceRespace` | AutoMultiVoiceRespace=True | not documented |
| Editing | Restore original item after single-bar selections (For time signatures, key signatures, clefs, etc.) | checkbox | — | not documented | plist | `AddStopperForOneBarSelections` | AddStopperForOneBarSelections=True | Reference p.279 |
| Editing | Respace includes hidden notes and rests | checkbox | — | not documented | plist | `RespaceIncludesHiddenNotes` | RespaceIncludesHiddenNotes=False | not documented |
| Snap Positions | Rhythmic positions to snap to: | combo | note values (runtime list) | quarter notes (crotchets) | exact | `SnapValue (ticks; 256 = quarter)` | SnapValue=256 | Reference p.279 |
| Snap Positions | Snap in guitar tab input | checkbox | — | not documented | plist | `ApplySnapValueToTabInput` | ApplySnapValueToTabInput=True | Reference p.279 |
| Snap Positions | Snap in note input | checkbox | — | not documented | plist | `ApplySnapValueToMouseInput` | ApplySnapValueToMouseInput=True | Reference p.279 |

## Paste as Cue

Tiers: Ultimate. UI class: `IDD_PREFERENCESDIALOG_PASTEASCUE`. Reference p.134 → pp.156–157.

| Group | Label (exact) | Control | Options | Default | Default tag | Plist key | Observed plist value | Source |
|---|---|---|---|---|---|---|---|---|
| Pitch of Cue | Change clef if necessary / Add octave line if necessary / Neither | radio | 3 options | not documented | plist index | `PasteAsCueOptions/AdjustmentType` | PasteAsCueOptions/AdjustmentType=0 | Reference p.156 |
| Copy into Cue | Slurs | checkbox | — | not documented | plist | `PasteAsCueOptions/IncludeSlurs` | PasteAsCueOptions/IncludeSlurs=True | Reference p.156 |
| Copy into Cue | Articulations | checkbox | — | not documented | plist | `PasteAsCueOptions/IncludeArticulations` | PasteAsCueOptions/IncludeArticulations=False | Reference p.156 |
| Copy into Cue | Dynamics | checkbox | — | not documented | plist | `PasteAsCueOptions/IncludeDynamics` | PasteAsCueOptions/IncludeDynamics=False | Reference p.156 |
| Copy into Cue | Lyrics | checkbox | — | not documented | plist | `PasteAsCueOptions/IncludeLyrics` | PasteAsCueOptions/IncludeLyrics=True | Reference p.156 |
| Copy into Cue | Technique text | checkbox | — | not documented | plist | `PasteAsCueOptions/IncludeTechniqueText` | PasteAsCueOptions/IncludeTechniqueText=False | Reference p.156 |
| — | Show bar rests with cue (in parts) | checkbox | — | on | exact | `PasteAsCueOptions/IncludeRestsInCues` | PasteAsCueOptions/IncludeRestsInCues=True | Reference p.157 |
| — | Write 'Play' after cue | checkbox | — | off | exact | `PasteAsCueOptions/AddPlayText` | PasteAsCueOptions/AddPlayText=False | Reference p.157 |
| — | Hide cues in full score | checkbox | — | on | exact | `PasteAsCueOptions/HideInScore` | PasteAsCueOptions/HideInScore=True | Reference p.157 |

## Playback

Tiers: Ultimate. UI class: `IDD_PREFERENCESDIALOG_PLAYBACK`. Reference p.134 → pp.552–554.

| Group | Label (exact) | Control | Options | Default | Default tag | Plist key | Observed plist value | Source |
|---|---|---|---|---|---|---|---|---|
| Default Playback Configuration | When starting Sibelius, load this playback configuration: + combo | checkbox + combo | playback configurations | not documented | plist | `Configuration/PlaybackSystemRackOptions/UseStartupConfig` | Configuration/PlaybackSystemRackOptions/UseStartupConfig=False | Reference p.553 |
| Opening Files | If playback configuration used in score is different…: Let me choose whether to change to the new configuration / Always change… / Never change… | radio | 3 options | Let me choose whether to change to the new configuration | exact | — | — | Reference p.553 |
| Sample Player Options | Load sounds immediately | checkbox | — | not documented | plist | `Configuration/PlaybackSystemRackOptions/LoadSoundsWithScore` | Configuration/PlaybackSystemRackOptions/LoadSoundsWithScore=True | Reference p.553 |
| Sample Player Options | Re-use already loaded sounds | checkbox | — | on (recommended) | exact (guidance) | `Configuration/PlaybackSystemRackOptions/ReuseLanesIfSoundAlreadyLoaded` | Configuration/PlaybackSystemRackOptions/ReuseLanesIfSoundAlreadyLoaded=True | Reference p.553 |
| Sibelius Player Options | Use convolution reverb (sounds better, uses more CPU) | checkbox | — | not documented | plist | `PlayingOptions/UseConvolutionReverb` | PlayingOptions/UseConvolutionReverb=True | Reference p.553 |
| Sibelius Player Options | But not during Flexi-time input (for lowest latency) | checkbox | — | not documented | plist | `PlayingOptions/UseConvolutionReverbInFlexiTime` | PlayingOptions/UseConvolutionReverbInFlexiTime=False | Reference p.553 |
| Sibelius Player Options | Unload sounds when switching between scores | checkbox | — | off (switch on only if needed) | exact (guidance) | `Configuration/PlaybackSystemRackOptions/UnloadWhenSwitching` | Configuration/PlaybackSystemRackOptions/UnloadWhenSwitching=True | Reference p.553 |
| Sibelius Player Options | Maximum number of channels: | combo | channel counts (runtime list) | not documented | plist | `SibeliusPlayer/NumSlots` | SibeliusPlayer/NumSlots=128 | Reference p.624 |
| Audio Engine Balancing | Balance virtual instruments and effects between CPU cores | checkbox | — | on | exact | `Configuration/PlaybackSystemRackOptions/UsePlogueEngine` | Configuration/PlaybackSystemRackOptions/UsePlogueEngine=True | Reference p.553 |
| Audio Engine Balancing | Specify number of CPU cores to use: (1–16) | checkbox + spinbox | 1–16 | off (all cores) | exact | `Configuration/PluginEngineOptions/NumberOfCoresToUse` | Configuration/PluginEngineOptions/NumberOfCoresToUse=0 | Reference p.553 |
| Display | When a sound set is available, display: Sound IDs / Program names | radio | 2 options | Program names | exact | `PlayingOptions/DisplayProgramNames` | PlayingOptions/DisplayProgramNames=True | Reference p.553 |
| Slot and Channel Sharing | Use same slot for all staves of keyboard instruments | checkbox | — | on (inferred: "Switch off … to adjust each staff") | inferred | `Configuration/PlaybackSystemRackOptions/GrandStaffLaneSharing` | Configuration/PlaybackSystemRackOptions/GrandStaffLaneSharing=True | Reference p.553 |
| Slot and Channel Sharing | Use same slot for similar instruments | checkbox | — | off (inferred: "Switch on …") | inferred | `Configuration/PlaybackSystemRackOptions/SameInstrumentSharing` | Configuration/PlaybackSystemRackOptions/SameInstrumentSharing=False | Reference p.553 |
| Slot and Channel Sharing | Use variant sounds for identical instruments | checkbox | — | not documented | plist | `Configuration/PlaybackSystemRackOptions/UseVariantSounds` | Configuration/PlaybackSystemRackOptions/UseVariantSounds=True | Reference p.554 |
| Slot and Channel Sharing | Automatically allocate slot for click track | checkbox | — | on (recommended) | exact (guidance) | `Kontakt/AutomaticallyAllocateSlotForClick` | Kontakt/AutomaticallyAllocateSlotForClick=True | Reference p.554 |
| MIDI Messages | Send reset controllers after playback | checkbox | — | not documented | plist | `Configuration/PlaybackSystemRackOptions/OutputResetControllers` | Configuration/PlaybackSystemRackOptions/OutputResetControllers=True | Reference p.554 |
| MIDI Messages | Send bank high (controller 0) | checkbox | — | not documented | plist | `Configuration/PlaybackSystemRackOptions/SendBankChangeMSB` | Configuration/PlaybackSystemRackOptions/SendBankChangeMSB=True | Reference p.554 |
| MIDI Messages | Send bank low (controller 32) | checkbox | — | not documented | plist | `Configuration/PlaybackSystemRackOptions/SendBankChangeLSB` | Configuration/PlaybackSystemRackOptions/SendBankChangeLSB=True | Reference p.554 |
| MIDI Messages | Send program changes | checkbox | — | not documented | plist | `Configuration/PlaybackSystemRackOptions/SendProgramChanges` | Configuration/PlaybackSystemRackOptions/SendProgramChanges=True | Reference p.554 |
| MIDI Messages | Convert Live Playback velocities to dynamics | checkbox | — | not documented | plist | `PlayingOptions/ConvertLiveVelocitiesToDynamics` | PlayingOptions/ConvertLiveVelocitiesToDynamics=True | Reference p.554 |
| MIDI Messages | Send note offs for all notes | checkbox | — | not documented | plist | `PlayingOptions/NoteOffsForAllPitches` | PlayingOptions/NoteOffsForAllPitches=False | Reference p.554 |
| Error Reporting | Warn when MIDI devices return errors | checkbox | — | not documented | plist | `Configuration/PlaybackSystemRackOptions/WarnAboutMIDIFailures` | Configuration/PlaybackSystemRackOptions/WarnAboutMIDIFailures=True | not documented |
| Kontakt and Kontakt Player | Allow manual sound sets | checkbox | — | off ("leave this switched off") | exact (guidance) | `Kontakt/AllowManualSoundsets` | Kontakt/AllowManualSoundsets=True | Reference p.553 |

## Saving and Exporting

Tiers: Ultimate. UI class: `IDD_PREFERENCESDIALOG_PATHS`. Reference p.135.

| Group | Label (exact) | Control | Options | Default | Default tag | Plist key | Observed plist value | Source |
|---|---|---|---|---|---|---|---|---|
| Saving Scores | By default, save scores in: + Set... | path | — | Scores folder (path redacted) | exact (path not copied) | `Paths/Scores (redacted)` | — | Reference p.135 |
| Auto-save | Auto-save every … minutes | checkbox + number | — | on, 10 minutes | exact | `AutoSaveEnabled + AutoSaveInterval` | AutoSaveEnabled=True; AutoSaveInterval=10 | Reference p.20 |
| Auto-backup | Back up to: + Set... | path | — | Backup Scores in the Scores folder | exact | `BackupPath` | BackupPath=Backup Scores | Reference p.20 |
| Auto-backup | Keep … backups in total | number | — | 200 | exact | `BackupNum` | BackupNum=200 | Reference p.20 |
| Exporting Files | Audio export: + Set... | checkbox + path | — | off (same folder as the score) | exact (.ui blurb "By default … use the same folder as the score") | `UseAudioExportPath` | UseAudioExportPath=False | Reference p.135 |
| Exporting Files | Video export: + Set... | checkbox + path | — | off (same folder as the score) | exact (.ui blurb "By default … use the same folder as the score") | `UseVideoExportPath` | UseVideoExportPath=False | Reference p.135 |
| Exporting Files | PDF export: + Set... | checkbox + path | — | off (same folder as the score) | exact (.ui blurb "By default … use the same folder as the score") | `UsePDFExportPath` | UsePDFExportPath=False | Reference p.135 |
| Exporting Files | Graphics export: + Set... | checkbox + path | — | off (same folder as the score) | exact (.ui blurb "By default … use the same folder as the score") | `UseGraphicsExportPath` | UseGraphicsExportPath=False | Reference p.135 |
| Exporting Files | Avid Scorch export: + Set... | checkbox + path | — | off (same folder as the score) | exact (.ui blurb "By default … use the same folder as the score") | `UseAvidScorchExportPath` | UseAvidScorchExportPath=(absent) | Reference p.135 |
| Exporting Files | MusicXML export: + Set... | checkbox + path | — | off (same folder as the score) | exact (.ui blurb "By default … use the same folder as the score") | `UseMusicXMLExportPath` | UseMusicXMLExportPath=False | Reference p.135 |
| Exporting Files | MIDI export: + Set... | checkbox + path | — | off (same folder as the score) | exact (.ui blurb "By default … use the same folder as the score") | `UseMIDIExportPath` | UseMIDIExportPath=False | Reference p.135 |
| Exporting Files | Previous version export: + Set... | checkbox + path | — | off (same folder as the score) | exact (.ui blurb "By default … use the same folder as the score") | `UsePreviousVersionExportPath` | UsePreviousVersionExportPath=False | Reference p.135 |

## Score Position

Tiers: Ultimate. UI class: `IDD_PREFERENCESDIALOG_SCORE_POSITION`. Reference pp.135–136.

| Group | Label (exact) | Control | Options | Default | Default tag | Plist key | Observed plist value | Source |
|---|---|---|---|---|---|---|---|---|
| During Input and Editing | Follow selection | checkbox | — | not documented | plist (inferred key) | `ScoreScrollBehaviour/LockView (inverse, inferred)` | ScoreScrollBehaviour/LockView=False | Reference p.136 |
| During Input and Editing | During note input, follow caret | checkbox | — | not documented | plist | `ScoreScrollBehaviour/FollowCaret` | ScoreScrollBehaviour/FollowCaret=True | Reference p.136 |
| During Input and Editing | Center selection | checkbox | — | not documented | plist | `ScoreScrollBehaviour/KeepCentred` | ScoreScrollBehaviour/KeepCentred=False | Reference p.136 |
| During Input and Editing | Avoid tool windows | checkbox | — | not documented | plist | `ScoreScrollBehaviour/AvoidToolWindows` | ScoreScrollBehaviour/AvoidToolWindows=True | Reference p.136 |
| During Input and Editing | When moving onto a new system, preferably: View whole width of system | checkbox | — | not documented | plist | `ScoreScrollBehaviour/SnapHorizontallyAfterPagBreak` | ScoreScrollBehaviour/SnapHorizontallyAfterPagBreak=True | Reference p.136 |
| During Input and Editing | View whole height of system | checkbox | — | not documented | plist | `ScoreScrollBehaviour/SnapVerticallyAfterSystemBreak` | ScoreScrollBehaviour/SnapVerticallyAfterSystemBreak=True | Reference p.136 |
| During Play and Flexi-time | Hide unnecessary tool windows | checkbox | — | on | exact ("switched on by default") | `PlayingOptions/PlaybackShowKeypad (inferred related key)` | PlayingOptions/PlaybackShowKeypad=False | Reference p.136 |
| During Play and Flexi-time | Use different zoom: + combo | checkbox + combo | zoom levels | not documented | plist | `PlayingOptions/UseDifferentZoomForPlayback + PlayingOptions/PlaybackZoomType + PlayingOptions/PlaybackZoomFactor` | PlayingOptions/UseDifferentZoomForPlayback=False; PlayingOptions/PlaybackZoomType=1; PlayingOptions/PlaybackZoomFactor=1.000000 | Reference p.136 |
| During Play and Flexi-time | Move … beats early | number | — | not documented | plist | `PlayingOptions/NumBeatsLookAhead` | PlayingOptions/NumBeatsLookAhead=0 | Reference p.136 |
| During Play and Flexi-time | Follow playback line | checkbox | — | on (implied: "If you'd rather … switch off") | inferred | `PlayingOptions/FollowScore` | PlayingOptions/FollowScore=True | Reference p.136 |

## Status Bar

Tiers: Ultimate. UI class: `IDD_PREFERENCESDIALOG_STATUSBAR`. Reference p.136.

| Group | Label (exact) | Control | Options | Default | Default tag | Plist key | Observed plist value | Source |
|---|---|---|---|---|---|---|---|---|
| — | Choose the objects you want to appear on the Status Bar: (table) | checklist | page; bars; instrument; selection range; timecode; pitches; harmony; operation; concert/transposing; Focus on Staves; Magnetic Layout; text font/size; view buttons; zoom (Reference p.9) | all shown | inferred | `StatusBarOptions/Controls` | StatusBarOptions/Controls=(empty) | Reference p.9 |
| — | Clear All / Select All | buttons | — | — | exact (.ui) | — | — | Reference p.136 |
| — | Show Status Bar | checkbox | — | on | plist | `StatusBarOptions/ShowStatusBar` | StatusBarOptions/ShowStatusBar=True | Reference p.13 |

## Step-time and Flexi-time

Tiers: Ultimate. UI class: `IDD_PREFERENCESDIALOG_MIDI (r458)`. Reference p.137 → p.280.

| Group | Label (exact) | Control | Options | Default | Default tag | Plist key | Observed plist value | Source |
|---|---|---|---|---|---|---|---|---|
| Step-time Chords | Accuracy when you input chords: Tight … Loose | slider | Tight–Loose | "quite a long way towards Tight" | exact | `StepTimeChordTiming` | StepTimeChordTiming=80 | Reference p.280 |
| Transposing Staves | For step-time and Flexi-time input into transposing instruments: Input sounding pitches / Input written pitches | radio | 2 options | Input sounding pitches | exact | `RecordTransposingPitch` | RecordTransposingPitch=False | Reference p.280 |
| Percussion Staves | …defined in: The instrument / The MIDI device's drum map | radio | 2 options | not documented | plist | `PlayingOptions/UseStaveDrumMap` | PlayingOptions/UseStaveDrumMap=True | Reference p.280 |
| Omit Wrong Notes | Pitches sounding between Lowest … Highest … | checkbox + 2 combos | pitches | off | exact | `MIDIInputFilter/g_UseFilterPitch + MIDIInputFilter/g_PitchMin + MIDIInputFilter/g_PitchMax` | MIDIInputFilter/g_UseFilterPitch=False; MIDIInputFilter/g_PitchMin=80; MIDIInputFilter/g_PitchMax=160 | Reference p.280 |
| Omit Wrong Notes | Notes with velocities higher than … (0 - 127) | checkbox + number | 0–127 | not documented | plist | `MIDIInputFilter/g_UseFilterVelocity + MIDIInputFilter/g_VelocityMin` | MIDIInputFilter/g_UseFilterVelocity=True; MIDIInputFilter/g_VelocityMin=10 | Reference p.280 |
| Omit Wrong Notes | Notes longer than … ticks; 256 ticks = 1 quarter note (crotchet) | checkbox + number | ticks | 10 ticks | exact | `MIDIInputFilter/g_UseFilterDuration + MIDIInputFilter/g_DurationMin` | MIDIInputFilter/g_UseFilterDuration=True; MIDIInputFilter/g_DurationMin=10 | Reference p.280 |

## Timeline

Tiers: Ultimate. UI class: `IDD_PREFERENCESDIALOG_TIMELINE`. Reference p.138 → pp.752–753.

| Group | Label (exact) | Control | Options | Default | Default tag | Plist key | Observed plist value | Source |
|---|---|---|---|---|---|---|---|---|
| Presets | (preset combo) + New... / Rename... / Delete... | combo + buttons | default (not editable) + user presets | default | exact | `Timeline/CurrentTimelinePreset` | Timeline/CurrentTimelinePreset=(empty) | Reference p.753 |
| — | Choose the order in which you want objects to appear in the Timeline: (table: Show, Object Type, colour) + Move Up / Move Down | table | lane list | — | exact | — | — | Reference p.753 |
| Display | Font Size | spinbox 5–72 pt, step 0.5 | — | 10 pt | .ui value | `—` | — | Reference p.753 |
| Display | Show Timecode Ruler | checkbox | — | not documented | — | — | — | Reference p.753 |
| Display | Show Replay Line | checkbox | — | not documented | — | — | — | not documented |
| Display | Show Repeats | checkbox | — | not documented | — | — | — | Reference p.753 |

## Versions

Tiers: Ultimate. UI class: `IDD_PREFERENCESDIALOG_VERSIONS`. Reference p.138 → p.731.

| Group | Label (exact) | Control | Options | Default | Default tag | Plist key | Observed plist value | Source |
|---|---|---|---|---|---|---|---|---|
| Creating Versions | Create a new version when closing the score | checkbox | — | not documented | plist | `ScoreVersioningOptions/MarkNewVersionsWhenScoreClosed` | ScoreVersioningOptions/MarkNewVersionsWhenScoreClosed=True | Reference p.731 |
| Viewing Versions | View versions in new windows | checkbox | — | not documented | plist | `ScoreVersioningOptions/OpenVersionsInNewWindows` | ScoreVersioningOptions/OpenVersionsInNewWindows=False | Reference p.731 |
| Comparing Versions | Tile windows when comparing versions | checkbox | — | not documented | plist | `ScoreVersioningOptions/TileComparedVersions` | ScoreVersioningOptions/TileComparedVersions=True | Reference p.731 |
| Comparing Versions | Show simple summary of differences | checkbox | — | not documented | plist | `ScoreVersioningOptions/ShowSimpleSummaryOfDifferences` | ScoreVersioningOptions/ShowSimpleSummaryOfDifferences=True | Reference p.731 |
| Comments | When creating a new version: Don't prompt for a comment / Prompt for an optional comment / Require a comment | radio | 3 options | not documented | plist index | `ScoreVersioningOptions/PromptForCommentWhenMarkingVersion` | ScoreVersioningOptions/PromptForCommentWhenMarkingVersion=1 | Reference p.731 |
| (hidden) | auto-version thresholds | — | — | — | plist only | `ScoreVersioningOptions/MinimumNumEditsForAutoVersion + ScoreVersioningOptions/MinimumTimeBetweenAutoVersions` | ScoreVersioningOptions/MinimumNumEditsForAutoVersion=20; ScoreVersioningOptions/MinimumTimeBetweenAutoVersions=60 | not documented |

## Word Menus

Tiers: Ultimate. UI class: `IDD_PREFERENCESDIALOG_MUSICTERMS`. Reference p.139 → p.446.

| Group | Label (exact) | Control | Options | Default | Default tag | Plist key | Observed plist value | Source |
|---|---|---|---|---|---|---|---|---|
| Word Menus | (menu list) + New / Delete | list | bundled word menus | — | exact (.ui) | — | — | Reference p.446 |
| Word Menus | Menu name: / Menu font size: + Apply | text + combo | font sizes | not documented | — | — | — | Reference p.446 |
| Edit Words | Words: (table) + New / Delete / Move Up / Move Down | table | — | — | exact (.ui) | — | — | Reference p.446 |
| Edit Words | Text: / Shortcut: + Apply | text + hotkey field | — | — | exact (.ui) | — | — | Reference p.446 |
| Edit Words | Use music text font | checkbox | — | not documented | — | — | — | Reference p.446 |

## Other

Tiers: Ultimate. UI class: `IDD_PREFERENCESDIALOG_OTHER`. Reference pp.139–141.

| Group | Label (exact) | Control | Options | Default | Default tag | Plist key | Observed plist value | Source |
|---|---|---|---|---|---|---|---|---|
| Rulers | Staff rulers: | combo | units (runtime list; inferred: spaces, mm, inches, points) | not documented | plist index | `StaffUnits` | StaffUnits=0 | Reference p.756 |
| Rulers | Selection and object rulers: | combo | units (runtime list) | not documented | plist index | `PropertiesUnits` | PropertiesUnits=3 | Reference p.756 |
| Undo | Approx. number of notes: (slider 0 – 30,000) | slider | 0–30,000 | not documented | plist | `MaxUndoActions` | MaxUndoActions=300000 | Reference p.14 |
| Comments | Show username in comments | checkbox | — | not documented | plist | `ViewCommentUsername` | ViewCommentUsername=True | Reference p.730 |
| Comments | Override default username: | checkbox + text | — | off | plist (empty) | `CommentUsernameOverride` | CommentUsernameOverride=(empty) | Reference p.730 |
| Comments | Show date and time in comments | checkbox | — | not documented | plist | `ViewCommentDate` | ViewCommentDate=True | Reference p.730 |
| Comments | Order of text in comment header: Username, date and time / Date and time, username | radio | 2 options | not documented | plist | `CommentUsernameFirst` | CommentUsernameFirst=True | Reference p.730 |
| Chord Symbols | Use legacy chord symbol input | checkbox | — | not documented | plist | `ChordSymbols/UseLegacyChordSymbolInput` | ChordSymbols/UseLegacyChordSymbolInput=False | Reference p.494 |
| Chord Symbols | Revoice Chord Diagram should prefer user-defined chord diagrams | checkbox | — | not documented | plist | `ChordSymbols/PreferUserDiagramsWhenCycling` | ChordSymbols/PreferUserDiagramsWhenCycling=False | Reference p.494 |
| KeyTips | Enable KeyTips to access the ribbon | checkbox | — | not documented | plist | `EnableKeyTipsInRibbon/EnableKeyTipsInRibbon` | EnableKeyTipsInRibbon/EnableKeyTipsInRibbon=True | not documented |
| Auto-Completion | Chord symbol suggestions / Display confidence values / as percentage / as category (high, medium, low) / Suggest only on new chord symbols (not during navigation) | checkboxes + radio | as General page | not documented | plist | `ChordSymbols/ChordSymbolAIAutocompletion` | ChordSymbols/ChordSymbolAIAutocompletion=True | Reference p.493 |
| Warning Messages | Show All Messages | button | — | — | exact | — | — | Reference p.141 |
| Paste Graphics into Other Programs | Monochrome (uses less memory) | checkbox | — | not documented | plist | `PasteAsGraphicMonochrome` | PasteAsGraphicMonochrome=True | Reference p.140 |
| Paste Graphics into Other Programs | Dots per inch | combo | dpi values (runtime list) | not documented | plist | `PasteAsGraphicDPI` | PasteAsGraphicDPI=300 | Reference p.140 |
| Paste Lyrics from Clipboard | Automatically syllabify pasted lyrics | checkbox | — | not documented | plist | `SyllabificationOptions/AutoSyllabifyPastedLyrics` | SyllabificationOptions/AutoSyllabifyPastedLyrics=True | Reference p.472 |
| Paste Lyrics from Clipboard | If language of lyrics is ambiguous, assume: | combo | syllabification dictionary languages (Components/Syllabification Dictionaries) | not documented | plist | `SyllabificationOptions/DefaultLyricsPastingLanguage` | SyllabificationOptions/DefaultLyricsPastingLanguage=English | Reference p.472 |
| Paste Lyrics from Clipboard | Favor abbreviations for ambiguous words | checkbox | — | not documented | plist | `SyllabificationOptions/FavourAbbreviationsWhenPastingLyrics` | SyllabificationOptions/FavourAbbreviationsWhenPastingLyrics=False | Reference p.472 |
| Paste Lyrics from Clipboard | Use apostrophes to show combined syllables | checkbox | — | not documented | plist | `SyllabificationOptions/AbbreviateUsingApostrophe` | SyllabificationOptions/AbbreviateUsingApostrophe=True | Reference p.472 |
| Launch Options | When Sibelius starts: Open most recent score / Open to a blank score / Show Quick Start | radio | 3 options | not documented | plist index | `SibeliusStartupOption` | SibeliusStartupOption=0 | Reference p.141 |
| Launch Options | Play music | checkbox | — | not documented | plist | `StartupSound` | StartupSound=True | Reference p.141 |
| Launch Options | Show Quick Start again after closing last score | checkbox | — | on | exact | `ShowQuickStartOnClose` | ShowQuickStartOnClose=True | Reference p.14 |
| Global Preferences | Set Global Preferences | button (network site licence, Windows) | — | — | exact | — | — | Reference p.141 |

## Preferences (simplified dialog)

Tiers: First (IDD_SIMPLE_PREFERENCES_DIALOG, inferred). UI class: `IDD_SIMPLE_PREFERENCES_DIALOG`. Reference p.123.

| Group | Label (exact) | Control | Options | Default | Default tag | Plist key | Observed plist value | Source |
|---|---|---|---|---|---|---|---|---|
| When Sibelius starts | Play music | checkbox | — | not documented | plist | `StartupSound` | StartupSound=True | Reference p.124 |
| Snap Positions | Rhythmic positions to snap to: | combo | note values | quarter notes | exact | `SnapValue` | SnapValue=256 | Reference p.279 |
| Textures | Edit textures for / Paper: / Desk: / Color... | combos | as Appearance | as Appearance | — | — | — | Reference p.143 |
| Textures | Alternative texture drawing (Faster on some computers…) | checkbox | — | not documented | plist (inferred key) | `UseSymbolCache` | UseSymbolCache=False | not documented |
| During Play and Flexi-time | Use different zoom: | checkbox + combo | zoom levels | not documented | plist | `PlayingOptions/UseDifferentZoomForPlayback` | PlayingOptions/UseDifferentZoomForPlayback=False | Reference p.136 |
| Mouse Input of Notes | Show shadow note | checkbox | — | not documented | plist | `NoteInputShowGhostItems` | NoteInputShowGhostItems=True | Reference p.278 |
| Comments | Override default username: | checkbox + text | — | off | plist | — | — | Reference p.730 |
| Warning Messages | Show All Messages | button | — | — | exact | — | — | Reference p.141 |
| Input Devices | Select the device or devices you want to use for input: + Test: + Input device is a MIDI guitar with 6 strings / 4 strings + Find New Input Devices | list + checkbox + radio | 6 strings; 4 strings | not documented | — | — | — | Reference p.281 |
| Menus and Shortcuts | Use: + Automatically detect my keyboard language / My keyboard language is: | combo + radio | Standard menus and shortcuts; Notebook (laptop) shortcuts | Standard menus and shortcuts | exact | `CommandSet` | CommandSet=Notebook (laptop) shortcuts | Reference p.146 |

## Plist keys behind other dialogs

*exact key names*; values are what the local plist holds (defaults not documented unless noted in DIALOGS.md).

### QuantizeOptions

| Key | Observed value |
|---|---|
| `QuantizeOptions/StaccatoThreshold` | 0.350000 |
| `QuantizeOptions/JoinNotesOnDrumStaves` | True |
| `QuantizeOptions/Tuplet2` | 0 |
| `QuantizeOptions/Tuplet9` | 0 |
| `QuantizeOptions/BarsIntro` | 1 |
| `QuantizeOptions/Flexibility` | 1 |
| `QuantizeOptions/Tenuto` | False |
| `QuantizeOptions/Staccato` | True |
| `QuantizeOptions/Tuplet3` | 1 |
| `QuantizeOptions/AutoSplitPoint` | True |
| `QuantizeOptions/KeySwitchFilterBelowPitch` | 34 |
| `QuantizeOptions/Voice` | 0 |
| `QuantizeOptions/Tuplet4` | 0 |
| `QuantizeOptions/UseMultipleVoices` | False |
| `QuantizeOptions/Tuplet10` | 0 |
| `QuantizeOptions/SplitPitch` | 120 |
| `QuantizeOptions/Tuplet5` | 0 |
| `QuantizeOptions/KeySwitchFilterAbovePitch` | 220 |
| `QuantizeOptions/AdjustRhythms` | True |
| `QuantizeOptions/Tuplet6` | 0 |
| `QuantizeOptions/MinimumBars` | 100 |
| `QuantizeOptions/Replace` | True |
| `QuantizeOptions/TempoScale` | 100 |
| `QuantizeOptions/Tuplet7` | 0 |
| `QuantizeOptions/TenutoThreshold` | 1.200000 |
| `QuantizeOptions/MinNoteValue` | 64 |
| `QuantizeOptions/Tuplet8` | 0 |

### MIDIImport

| Key | Observed value |
|---|---|
| `MIDIImport/RespaceAfterImport` | True |
| `MIDIImport/ShowMetronomeMarks` | True |
| `MIDIImport/UseFrameRateFromSMPTEHeader` | True |
| `MIDIImport/KeepTrackNames` | True |
| `MIDIImport/KeepOtherMessages` | True |
| `MIDIImport/KeepTrackOrder` | False |
| `MIDIImport/ExplodeOneToMany` | True |
| `MIDIImport/KeepProgBanks` | True |
| `MIDIImport/ImportAsTab` | False |
| `MIDIImport/HideEmptyStaves` | False |
| `MIDIImport/RoundMetronomeMarks` | True |
| `MIDIImport/ManualSMPTEFrameRate` | 0 |
| `MIDIImport/KeepControllers` | True |
| `MIDIImport/OneStavePerTrack` | False |
| `MIDIImport/Template` | Blank |

### MusicXMLImport

| Key | Observed value |
|---|---|
| `MusicXMLImport/RespaceAfterImport` | True |
| `MusicXMLImport/ExplodeOneToMany` | True |
| `MusicXMLImport/UseLayoutAndFormatting` | True |
| `MusicXMLImport/DeduceInstruments` | True |
| `MusicXMLImport/UsePageAndStaffSize` | True |
| `MusicXMLImport/ImportInitialClef` | True |
| `MusicXMLImport/UseInstrumentNames` | True |

### ExportGraphics

| Key | Observed value |
|---|---|
| `ExportGraphics/CreateSubFolder` | True |
| `ExportGraphics/CompressionType` | 0 |
| `ExportGraphics/SubstituteBraces` | True |
| `ExportGraphics/AppSig` | 0 |
| `ExportGraphics/IncludeViewOptions` | False |
| `ExportGraphics/IncludeHalos` | False |
| `ExportGraphics/GraphicFormat` | 7 |
| `ExportGraphics/ZoomType` | 0 |
| `ExportGraphics/IncludeComments` | False |
| `ExportGraphics/IncludeAnnotations` | False |
| `ExportGraphics/SubstituteLines` | True |
| `ExportGraphics/Monochrome` | False |
| `ExportGraphics/ZoomFactor` | 1.000000 |
| `ExportGraphics/Antialiased` | True |
| `ExportGraphics/AdjustDPIToImproveAppearance` | True |
| `ExportGraphics/DrawPageBorders` | False |
| `ExportGraphics/MonochromePreview` | True |
| `ExportGraphics/CalculateBoundingBox` | True |
| `ExportGraphics/IncludePreview` | True |
| `ExportGraphics/DPI` | 0 |
| `ExportGraphics/IncludeObjectColours` | True |

### PlayingOptions

| Key | Observed value |
|---|---|
| `PlayingOptions/UseDifferentZoomForPlayback` | False |
| `PlayingOptions/ClickLowDrumSoundID` | unpitched.wood.low.woodblock |
| `PlayingOptions/MIDIExportResolution` | 256 |
| `PlayingOptions/FollowScore` | True |
| `PlayingOptions/ClickUseGroups` | True |
| `PlayingOptions/PlaybackShowKeypad` | False |
| `PlayingOptions/ImmediateProgramChanges` | True |
| `PlayingOptions/MIDIExportIsType1` | True |
| `PlayingOptions/MIDIExportPadPickupBars` | True |
| `PlayingOptions/VideoExportOmitsMutedInstruments` | True |
| `PlayingOptions/ClickHighDrumSoundID` | unpitched.wood.high.woodblock |
| `PlayingOptions/ListSoundsMode` | 0 |
| `PlayingOptions/UseStaveDrumMap` | True |
| `PlayingOptions/DisplayProgramNumbersFrom0` | True |
| `PlayingOptions/PlaybackZoomType` | 1 |
| `PlayingOptions/MIDIExportOmitsMutedInstruments` | True |
| `PlayingOptions/UseConvolutionReverbInFlexiTime` | False |
| `PlayingOptions/AudioExportOmitsMutedInstruments` | True |
| `PlayingOptions/ConvertLiveVelocitiesToDynamics` | True |
| `PlayingOptions/LinkedFaders` | True |
| `PlayingOptions/ClickInRecord` | True |
| `PlayingOptions/DisplayProgramNames` | True |
| `PlayingOptions/NumBeatsLookAhead` | 0 |
| `PlayingOptions/UseConvolutionReverb` | True |
| `PlayingOptions/ClickInPlayback` | False |
| `PlayingOptions/MIDIExportOverrideSoundSet` | General MIDI |
| `PlayingOptions/PlaybackZoomFactor` | 1.000000 |
| `PlayingOptions/ClickOffbeats` | True |
| `PlayingOptions/NoteOffsForAllPitches` | False |
| `PlayingOptions/MIDIExportUsesRackDevices` | False |

### UpdateScoreOptions

| Key | Observed value |
|---|---|
| `UpdateScoreOptions/UseAutoCautionaryAccidentals` | False |
| `UpdateScoreOptions/V4BeamAngleRule` | False |
| `UpdateScoreOptions/NewConflictingVoicesRule` | False |
| `UpdateScoreOptions/NewStemLengthRule` | False |
| `UpdateScoreOptions/PreferPatchesOverInstruments` | True |
| `UpdateScoreOptions/RespaceScore` | False |
| `UpdateScoreOptions/PlayRepeats` | True |
| `UpdateScoreOptions/ConvertSlurs` | False |
| `UpdateScoreOptions/ExtendTupletsToLastNote` | False |
| `UpdateScoreOptions/USOPreserveCustomBeamGroups` | True |
| `UpdateScoreOptions/UseMagneticLayout` | False |
| `UpdateScoreOptions/ContractSpacings` | False |
| `UpdateScoreOptions/ConvertSlursOnCross` | False |
| `UpdateScoreOptions/ConvertChordSymbolText` | False |
| `UpdateScoreOptions/UseNewV6SlurDirectionRule` | False |
| `UpdateScoreOptions/V2VoicePositioningRule` | False |
| `UpdateScoreOptions/V4TieOptions` | False |
| `UpdateScoreOptions/MagneticTuplets` | False |
| `UpdateScoreOptions/FixEnharmonics` | False |
| `UpdateScoreOptions/CreateVirtualParts` | True |
| `UpdateScoreOptions/V5NewTextYPosRule` | False |
| `UpdateScoreOptions/UseNormalStemLengthsForBeamedRests` | False |

### KeyboardWindow

| Key | Observed value |
|---|---|
| `KeyboardWindow/StartNote` | 0 |
| `KeyboardWindow/KeySize` | 1 |
| `KeyboardWindow/QWERTYOctave` | 4 |
| `KeyboardWindow/NumWhiteKeys` | 10 |
| `KeyboardWindow/ChordMode` | False |
| `KeyboardWindow/StartOctave` | 4 |

### FretWindow

| Key | Observed value |
|---|---|
| `FretWindow/PrefGuitarBitmap` | 0 |
| `FretWindow/PrefBassBitmap` | 3 |
| `FretWindow/Bitmap` | 0 |
| `FretWindow/WinSize` | 1 |

### SibeliusPlayer

| Key | Observed value |
|---|---|
| `SibeliusPlayer/NumSlots` | 128 |
| `SibeliusPlayer/PreloadPercent` | 100 |

### SyllabificationOptions

| Key | Observed value |
|---|---|
| `SyllabificationOptions/SyllabifyConsistently` | False |
| `SyllabificationOptions/DeleteExistingLyricsFirst` | True |
| `SyllabificationOptions/AbbreviateUsingApostrophe` | True |
| `SyllabificationOptions/FavourAbbreviationsWhenPastingLyrics` | False |
| `SyllabificationOptions/WarnWhenLyricsDoNotFitMusic` | True |
| `SyllabificationOptions/AutoSyllabifyPastedLyrics` | True |
| `SyllabificationOptions/SyllabifyIntelligently` | True |
| `SyllabificationOptions/DefaultLyricsPastingLanguage` | English |

### PanoramicViewOptions

| Key | Observed value |
|---|---|
| `PanoramicViewOptions/StaveSpacingMultiplier` | 1.300000 |
| `PanoramicViewOptions/UseDodger` | True |
| `PanoramicViewOptions/ShowMargin` | True |
| `PanoramicViewOptions/JustificationFactor` | 0.200000 |

### PrinterCollationSettings

| Key | Observed value |
|---|---|
| `PrinterCollationSettings/SibeliusHandlesCollation` | True |
| `PrinterCollationSettings/SibeliusHandlesNonCollation` | False |

### Configuration/PlaybackSystemRackOptions

| Key | Observed value |
|---|---|
| `Configuration/PlaybackSystemRackOptions/LowMemoryErrorThresholdMb` | 200 |
| `Configuration/PlaybackSystemRackOptions/SendBankChangeMSB` | True |
| `Configuration/PlaybackSystemRackOptions/DelayForLoadingMAudioGMPatch` | 0 |
| `Configuration/PlaybackSystemRackOptions/SendProgramChanges` | True |
| `Configuration/PlaybackSystemRackOptions/RecordSysExMessages` | True |
| `Configuration/PlaybackSystemRackOptions/EchoNotesInBackground` | True |
| `Configuration/PlaybackSystemRackOptions/UnloadWhenSwitching` | True |
| `Configuration/PlaybackSystemRackOptions/OffsetForResetKeyswitches` | 2 |
| `Configuration/PlaybackSystemRackOptions/OffsetForResetControllerSwitches` | 0 |
| `Configuration/PlaybackSystemRackOptions/LowMemoryWarningThresholdMb` | 400 |
| `Configuration/PlaybackSystemRackOptions/OffsetForSetControllerSwitches` | 0 |
| `Configuration/PlaybackSystemRackOptions/ReleaseMidiDriversOnExit` | True |
| `Configuration/PlaybackSystemRackOptions/SameInstrumentSharing` | False |
| `Configuration/PlaybackSystemRackOptions/UsePlogueEngine` | True |
| `Configuration/PlaybackSystemRackOptions/WarnAboutMIDIFailures` | True |
| `Configuration/PlaybackSystemRackOptions/StartupConfig` |  |
| `Configuration/PlaybackSystemRackOptions/OffsetForSetKeyswitches` | 1 |
| `Configuration/PlaybackSystemRackOptions/GrandStaffLaneSharing` | True |
| `Configuration/PlaybackSystemRackOptions/ReuseLanesIfSoundAlreadyLoaded` | True |
| `Configuration/PlaybackSystemRackOptions/OutputResetControllers` | True |
| `Configuration/PlaybackSystemRackOptions/UseNewInputDevices` | True |
| `Configuration/PlaybackSystemRackOptions/UseVariantSounds` | True |
| `Configuration/PlaybackSystemRackOptions/MidiThruFromDriverCallback` | True |
| `Configuration/PlaybackSystemRackOptions/SendBankChangeLSB` | True |
| `Configuration/PlaybackSystemRackOptions/UseStartupConfig` | False |
| `Configuration/PlaybackSystemRackOptions/LoadSoundsWithScore` | True |

### TheColourScheme (colours are signed 32-bit ARGB ints; hex given)

| Key | Observed value |
|---|---|
| `TheColourScheme/Background/ShowTexture` | False |
| `TheColourScheme/Background/Colour` | -13027015 = #FF393939 |
| `TheColourScheme/Ideas/ShowTexture` | False |
| `TheColourScheme/Ideas/TextureFile` | Paper, white cotton |
| `TheColourScheme/Ideas/Colour` | -1296 = #FFFFFAF0 |
| `TheColourScheme/VersionsBackground/ShowTexture` | False |
| `TheColourScheme/VersionsBackground/TextureFile` | Sibelius stripe |
| `TheColourScheme/VersionsBackground/Colour` | -9210506 = #FF737576 |
| `TheColourScheme/Score/ShowTexture` | False |
| `TheColourScheme/Score/TextureFile` | Paper, white cotton |
| `TheColourScheme/Score/Colour` | -1644826 = #FFE6E6E6 |
| `TheColourScheme/Parts/ShowTexture` | False |
| `TheColourScheme/Parts/TextureFile` | Paper, cream fine laid |
| `TheColourScheme/Parts/Colour` | -394759 = #FFF9F9F9 |
| `TheColourScheme/IdentifyTranslatedTextureNames` | False |
| `TheColourScheme/PartsBackground/ShowTexture` | False |
| `TheColourScheme/PartsBackground/TextureFile` | Sibelius stripe |
| `TheColourScheme/PartsBackground/Colour` | -12434878 = #FF424242 |
| `TheColourScheme/VersionsPaper/ShowTexture` | False |
| `TheColourScheme/VersionsPaper/TextureFile` | Paper, white crumpled |
| `TheColourScheme/VersionsPaper/Colour` | -524297 = #FFF7FFF7 |
| `TheColourScheme/IdeasBackground/ShowTexture` | False |
| `TheColourScheme/IdeasBackground/TextureFile` | Sibelius stripe |
| `TheColourScheme/IdeasBackground/Colour` | -13421516 = #FF333434 |

## Not recovered

| Item | Why |
|---|---|
| Items of runtime-filled combos (zoom, snap values, date formats, ruler units, channel counts, dpi, keyboard languages) | filled in code, not in `.ui`; strings not adjacent in the binary |
| True runtime defaults where the manual is silent | only a used plist is available; Sibelius was not launched (static-only rule) |
| DefaultPositions (152 keys) | per-object default positions; belongs to engraving research, omitted here |
