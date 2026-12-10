# chordio: every research file and its headings

Written by `scripts/research-index.mjs`; read a section by its line, never a file whole.

## ACCOMPANIMENT_SOUND_MIDI.md (148 lines)

- Accompaniment, sound and MIDI (line 1)
  - 1. Backing Rhythm (drums) (line 3)
    - 1a. Current GM step-pattern library (exact; `DrumPatterns.json` + `ARBDrumPatternLibrary`) (line 6)
    - 1b. Legacy kit-specific loops (still bundled) (line 29)
  - 2. Bassline tool (exact; `BasslineManager`, `BasslineGenerator`) (line 49)
  - 3. Chord Pattern (rhythm of the chord instrument; `ChordPatternGenerator`) (line 72)
  - 4. Swing feel for scores (exact; `SwingFeelCatalog` table @0x10061c418) (line 77)
  - 5. Instruments and sound engine (line 91)
  - 6. MIDI (exact strings; MIKMIDI + CoreMIDI, `TBMIDIManager`, `TBMIDIOutputRouter`, `TBMIDISyncManager`) (line 136)

## ANALYTICS_PRIVACY.md (14 lines)

- Analytics and privacy (line 1)

## CIRCLE_OF_FIFTHS.md (36 lines)

- Circle of fifths by mode (line 1)
  - 1. Modes workspace: rotating "code wheel" over a mode-ring image (`ModesViewController`, `CodeWheelView`) (line 5)
    - Ring images (structure and colours) (line 11)
  - 2. Chord Voicings panel: two-ring pie (`CircleOfFifthViewController`) (line 30)

## CONTENT_FORMATS.md (183 lines)

- Chordio content formats: .cla, .sheetmusicpack, .chordpack, .csm, .cpl (line 1)
  - 1. Lesson `.cla` (`ExportDataModel`), shown as "Lessons" / "Listening Session" (line 19)
    - Schema (line 23)
    - `LessonAsset` (line 42)
    - Statistics (bundled lessons) (line 55)
  - 2. Sheet-music pack `.sheetmusicpack` (`SheetMusicPackTransferModel`) (line 69)
    - Pack fields (line 71)
    - Item fields (`SheetMusicPackTransferSheetMusicItemModel`, which is also the Core Data `SheetMusicItem`) (line 74)
    - Statistics (line 95)
    - `.csm` single score (line 114)
  - 3. Chord pack `.chordpack` (`ChordPackTransferModel`) (line 119)
    - Pack fields (line 121)
    - Playlist (= one progression; Core Data `Playlist`) (line 124)
    - `ChordModel` (one chord cell), 43 keys (line 142)
    - Statistics (7 chord packs) (line 163)
  - 4. Core Data storage (line 181)

## DATA_MODEL.md (198 lines)

- Core Data model (Chordio.momd / Chordio.mom) (line 1)
  - ChordPack (class `ChordPack`) (line 7)
  - LessonPack (class `LessonPack`) (line 33)
  - LessonPackMarker (class `LessonPackMarker`) (line 60)
  - Playlist (class `Playlist`) (line 72)
  - SheetMusicItem (class `SheetMusicItem`) (line 113)
  - SheetMusicPack (class `SheetMusicPack`) (line 155)
  - Trash (class `Trash`) (line 182)
  - Notes (line 192)

## LOCALISATION.md (10 lines)

- Localisation (line 1)

## PIANO_TRAINER_TAKEAWAYS.md (54 lines)

- Piano Trainer takeaways from Chordio 3.3.0 (line 1)
  - Practice tools: Chords, Chord finder (line 5)
  - Player (Wait mode, hands, Listen) (line 17)
  - Practice ▸ Accompaniment, Metronome (line 25)
  - Practice ▸ Circle of fifths, Scales and keys (line 33)
  - Learn, Profile (line 38)
  - Songs, score editor (line 43)
  - Settings, platform (line 49)

## PRACTICE_LESSON_PLAYER.md (98 lines)

- Practice and learning: lesson player, sheet-music player, Wait Mode, quizzes, feedback (line 1)
  - 1. Workspaces (the app's top-level modes) (line 5)
  - 2. Lesson player (`.cla`, the Lessons workspace) (line 19)
  - 3. Sheet-music player (scores from `.sheetmusicpack` / `.csm` / imported MIDI) (line 26)
    - Wait Mode algorithm (exact; `MidiPlayer` @0x1001c9480–0x1001ca8e4, `SheetMusicView` @0x10008d2e4–0x10008d5d0) (line 54)
  - 4. Quizzes (Learn Theory ▸ "Switch between Lessons and Quizzes"), `QuizLessonPickerView` (line 69)
  - 5. Composition practice aids (line 90)

## README.md (51 lines)

- Chordio 3.3.0 (com.oneinabillion.chordmaster): static reverse-engineering (line 1)
  - Target (line 5)
  - Files (line 12)
  - Method (line 36)
  - Limits (line 45)

## RESOURCES_LICENCES.md (37 lines)

- Resources and licences (Contents/Resources, 151 MB, 125 top-level items) (line 1)
  - Third-party code identified in the binary (licence texts are not bundled; status from class and string evidence) (line 32)

## SETTINGS.md (32 lines)

- Settings (line 1)
  - In-app Settings sections (exact titles, in order as in the binary) (line 5)
  - Keys by area (line 8)

## THEORY_ENGINE.md (131 lines)

- Theory engine: chord detection, chord naming and display, scales, harmony, ML suggester (line 1)
  - 1. Pipeline from played notes to chord name (exact) (line 5)
  - 2. ChordNameRanker scoring (exact; FUN_10012515c @0x10012515c, 1904 bytes) (line 16)
  - 3. Chord display (exact strings / classes) (line 88)
  - 4. Voicings and transforms (exact names) (line 96)
  - 5. Scales and modes (line 104)
  - 6. Harmony Explorer (Swift `HarmonyExplorer`; strings exact, method bodies not decompiled) (line 109)
  - 7. Key detection for MIDI import (exact; `TBMIDIPerformanceAnalyzer`) (line 114)
  - 8. Progression generator and ML chord suggester (line 122)
  - 9. Circle of fifths: see CIRCLE_OF_FIFTHS.md. (line 130)

## UI_FLOWS.md (109 lines)

- UI flows, windows, menus, onboarding, paywall (line 1)
  - 1. Windows (scene configurations, from Info.plist; exact) (line 5)
  - 2. Mac menu bar (`MenuController`, decompiled; exact titles, shortcuts and selectors) (line 23)
  - 3. Main window (line 70)
  - 4. Onboarding and help (line 83)
  - 5. Store, pack pages and paywall (exact strings) (line 88)
  - 6. Feedback (line 99)
  - 7. Visual system (line 102)

## export/README.md (15 lines)

- Exports from Chordio 3.3.0 (openly licensed items only) (line 1)
