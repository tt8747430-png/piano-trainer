# tiny-instrument: every research file and its headings

Written by `scripts/research-index.mjs`; read a section by its line, never a file whole.

## 01_CONTENT_MODEL.md (72 lines)

- Content model and bundled content (statistics only) (line 1)
  - 1. The 249 SHA-256-named JSON files are a code graph, not songs (exact) (line 3)
  - 2. Song JSON (`Resources/Songs/*.json`, 73 files) — app's own melody format (exact) (line 19)
  - 3. Bundled MIDI files (33 `.mid`, copyrighted; statistics only, not exported) (line 53)
  - 4. Scores (line 59)
  - 5. Chord charts (Songbook, module MusicCharts) (line 64)
  - 6. Saved user content (SwiftData / Codable) (line 67)
  - 7. Widget theory cards (WidgetShared bundle) (line 70)

## 02_GAMIFICATION.md (153 lines)

- Gamification: XP, levels, challenges, achievements, Game Center (line 1)
  - 1. Session outcome (input to XP) (line 7)
  - 2. XP formula (exact, `XPCalculator` at 0x1011d50c8) (line 24)
  - 3. Level curve (exact, `LevelCurve` at 0x1011d3a6c / 0x1011d3960) (line 53)
  - 4. Daily, weekly and consistency challenges (exact, `ChallengeProvider` 0x1011d1d2c–0x1011d2c50) (line 83)
  - 5. Achievements (badges): 50 entries, 540 Game Center points (line 100)
  - 6. Leaderboards (5) (line 131)
  - 7. Streaks, goals, reminders (line 142)
  - 8. Celebrations and hidden songs (line 149)

## 03_LEARNING_PRACTICE.md (62 lines)

- Learning, practice and theory engine (line 1)
  - 1. App modes and navigation (exact) (line 5)
  - 2. Learn: chapters, lessons, steps (line 12)
  - 3. Courses (multi-day plans, newest feature) (line 27)
  - 4. Play & Explore (guided free play) (line 31)
  - 5. Warm-ups / bonus mini-games (11 games, 30 warm-ups) (line 34)
  - 6. Ear training (line 37)
  - 7. Practice (Scales, Chords, Progressions, MIDI songs, Songbook) (line 40)
  - 8. Compose (piano-roll composer with feedback) (line 52)
  - 9. Input (line 55)
  - 10. Aria: on-device AI tutor (FoundationModels, weak-linked) (line 60)

## 04_DESIGN_SYSTEM.md (59 lines)

- DesignSystem bundle, colours, fonts, effects, shaders (line 1)
  - 1. Colour tokens (exact, `DesignSystem_DesignSystem.bundle/Contents/Resources/Assets.car`, `assetutil --info`) (line 3)
    - Semantic (line 6)
    - Mode ramps (base, 50, 300, 700, 900; dark mode swaps 50↔900 and 300↔700) (line 22)
  - 2. Other DesignSystem tokens (names exact; numeric values live in code and were not decompiled) (line 35)
  - 3. Keyboard themes and key effects (line 41)
  - 4. Metal shaders (exact, `default.metallib`, 18 functions) (line 46)
  - 5. Notation fonts and engraving (line 49)
  - 6. Icons (line 54)
  - 7. Motion (names exact; timings not decompiled) (line 57)

## 05_SOUND_MIDI.md (46 lines)

- Sound, instruments, MIDI (line 1)
  - 1. Engine (line 3)
  - 2. Bundled SoundFonts (INFO chunk read from each file; exact) (line 6)
  - 3. SoundFont catalog (`soundfont_catalog.json`, 14 entries; downloadable ones fetched from GitHub releases `Kevin-4Spaces/tiny-instrument-soundfonts`) (line 20)
  - 4. MIDI (line 40)

## 06_SETTINGS_UI_PAYWALL.md (48 lines)

- Settings, UI surfaces, paywall, intents, widgets (line 1)
  - 1. Settings (exact property names of `SettingsManager`, 280 stored properties) (line 3)
  - 2. Paywall: one-time packs (StoreKit config `TinyInstrument.storekit`, no subscriptions) (line 19)
  - 3. Shortcuts / App Intents (exact, `Metadata.appintents`) (line 32)
  - 4. Widgets and deep links (line 43)
  - 5. Screens (view names from metadata and code graph; flows inferred from names) (line 46)

## 07_ANALYTICS_PRIVACY_LOCALISATION.md (16 lines)

- Analytics, privacy, localisation (line 1)
  - Analytics (Aptabase) (line 3)
  - Permissions (Info.plist) (line 11)
  - Localisation (line 14)

## PIANO_TRAINER_TAKEAWAYS.md (43 lines)

- Piano Trainer takeaways from Tiny Instrument 2.7.0 (line 1)
  - Profile (badges, streak, XP) (line 5)
  - Learn (levels, courses, lessons) (line 13)
  - Practice tools / Player (line 21)
  - Score editor / Songs (line 28)
  - Settings / design (line 33)
  - Avoid (line 38)

## README.md (56 lines)

- Tiny Instrument 2.7.0 (build 5978) — static reverse-engineering (line 1)
  - Files (line 5)
  - Bundle inventory and status (line 20)
  - Method (line 46)
  - Limits (line 51)

## export/LICENSES.md (16 lines)

- Exported items and licences (line 1)
