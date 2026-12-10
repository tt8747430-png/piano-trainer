# suggester-2: every research file and its headings

Written by `scripts/research-index.mjs`; read a section by its line, never a file whole.

## COMPONENTS_LAYOUT_MOTION.md (94 lines)

- Components, layout, colours, typography, icons, motion (line 1)
  - 1. Modules inside DocumentEditor.framework (exact) (line 5)
  - 2. Layout constants (line 17)
  - 3. Colours (exact, from Assets.car) (line 43)
  - 4. Typography (line 60)
  - 5. Icons (line 67)
  - 6. Motion (animations) (line 73)

## DOCUMENT_FORMAT.md (74 lines)

- Document format (line 1)
  - 1. File types (Info.plist, exact) (line 3)
  - 2. Encoding (line 16)
  - 3. Structure (field names exact; nesting inferred from the serialiser classes and `toString` templates) (line 22)

## LOCALISATION.md (310 lines)

- Localisation (line 1)
  - Localizable.strings (256 keys) (line 10)
  - InfoPlist.strings (line 271)
  - AppShortcuts.strings (line 280)
  - Intents (line 295)
  - Package bundles (line 300)
  - Engine terms (Kotlin) — selected exact pairs (line 305)

## PIANO_TRAINER_TAKEAWAYS.md (56 lines)

- Takeaways for a TypeScript web piano trainer (line 1)
  - A. Data model and theory core (line 5)
  - B. Suggestion features to reuse in lessons (line 14)
  - C. Detection and practice (line 23)
  - D. Score/progression editor (line 31)
  - E. Playback (line 39)
  - F. UI and learning flow (line 47)

## PLAYER_AND_MIDI.md (82 lines)

- Player, sound, MIDI (line 1)
  - 1. Architecture (exact class names) (line 5)
  - 2. Instruments and sound banks (line 18)
  - 3. Playback options (document level) (line 43)
  - 4. MIDI (line 59)
  - 5. AudioUnit plug-in (line 71)
  - 6. Ableton Link (line 79)

## README.md (59 lines)

- Suggester 2 — static reverse-engineering reference (line 1)
  - Big picture (exact) (line 9)
  - Files (line 16)
  - Method (how to reproduce) (line 46)
  - Known gaps (line 56)

## RESOURCES_AND_LICENCES.md (60 lines)

- Resources and licences (line 1)
  - 1. Media and data files (line 7)
  - 2. Code (binaries) and third-party components (line 37)
  - 3. Using these in a web piano trainer (line 55)

## SETTINGS.md (115 lines)

- Settings (line 1)
  - 1. Storage (line 5)
  - 2. Settings window structure (line 12)
  - 3. All settings (line 38)
  - 4. Legacy UserDefaults keys (exact) (line 83)
  - 5. Document-level settings (line 103)
  - 6. Launch logic and review prompt (line 112)

## THEORY_ENGINE.md (418 lines)

- Theory engine (line 1)
  - 1. Intervals (line 26)
  - 2. Chord types (64) (line 79)
    - 2.1 Chord naming (symbols) (line 152)
    - 2.2 Inversions, voicings, octave shift, rootless (line 171)
    - 2.3 Roman numerals (line 188)
    - 2.4 Note spelling (line 201)
  - 3. Scale types (31) (line 211)
  - 4. Scale degrees (36) (line 256)
  - 5. Chord functions (roles) (line 260)
  - 6. Chord suggestions (`ChordPalette`) (line 279)
    - 6.1 Diatonic sets used by progressions (line 315)
  - 7. Alterations panel (`ChordAlterations`) (line 319)
    - 7.1 Voice leading ("Closest Voicing to Preceding Chord") (line 333)
  - 8. Scale suggestions, borrowing and modulation (line 337)
  - 9. Detection (line 347)
  - 10. Text input (Chord Reader / Scale Reader) (line 358)
  - 11. Classic progressions (line 362)
  - 12. Transposition (line 399)
  - 13. Guitar and ukulele engine (line 403)
  - 14. What could not be read (line 412)

## UI_FLOWS_AND_MENUS.md (137 lines)

- UI flows, windows, menus (line 1)
  - 1. Scenes and windows (line 7)
  - 2. Document editor layout (line 37)
  - 3. Workspace sections (the side panel) (line 52)
  - 4. Sheets and dialogs (line 73)
  - 5. Song item context menu (macOS: `CustomListContextualMenu`, `SongItemContextualMenuItems`; built with `MenuBuilder`) (line 95)
  - 6. Main menu (macOS) (line 111)
  - 7. Purchases (store) (line 124)
  - 8. About / links (exact URLs) (line 130)
  - 9. Document model (line 134)
