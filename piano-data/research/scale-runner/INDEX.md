# scale-runner: every research file and its headings

Written by `scripts/research-index.mjs`; read a section by its line, never a file whole.

## ANALYTICS_PRIVACY.md (27 lines)

- Scale Runner: analytics, backend, privacy (line 1)
  - SDKs (exact: Dart packages in the snapshot, native bundles in `Contents/Resources`) (line 3)
  - Backend data (exact table names; see `data/backend.json`) (line 12)
  - Privacy policy (in-app, exact) (line 16)

## COMPONENTS_AND_THEME.md (43 lines)

- Scale Runner: components, theme, fonts (line 1)
  - Fonts (exact, FontManifest.json + name tables) (line 3)
  - Theme (`theme/app_theme.dart`, class `AppTheme`) (line 9)
  - Widget inventory (exact class names) (line 17)
  - Motion (line 35)

## GAME_AND_SCORING.md (215 lines)

- Scale Runner: practice modes, rules, scoring, streaks (line 1)
  - 1. Source layout (exact, from `package:scale_runner/...` paths) (line 10)
  - 2. The eight practice modes (exact names and subtitles) (line 28)
  - 3. Scales (quiz and Scale Running) (line 45)
    - Quiz rules (line 56)
  - 4. Scale Running (`ScaleRunController`, `scale_running.dart`) (line 75)
  - 5. Timing, beat judging and difficulty (`beat_judge.dart`, `timing_difficulty_selector.dart`) (line 114)
  - 6. Inversion Running (`InversionRunController`, `inversion_running.dart`) (line 123)
  - 7. Jam Mode (`JamModeController`, `jam_mode.dart`) (line 130)
  - 8. Voicings (`VoicingRunController`, voicing capture and drill) (line 141)
  - 9. Per-mode score and tiers (line 168)
  - 10. Daily streak (`streak_service.dart`, `streak_sheets.dart`) (line 177)
  - 11. Reminders (`notification_service.dart`, flutter_local_notifications) (line 192)
  - 12. Stats screen (`stats_screen.dart`) (line 207)

## MIDI_AND_SOUND.md (42 lines)

- Scale Runner: MIDI, Bluetooth, latency, sound, metronome (line 1)
  - MIDI input (`midi/midi_service.dart`, exact) (line 3)
  - Latency (`midi/ble_latency.dart`, `latency_calibration_screen.dart`) (line 13)
  - Sound (line 24)
  - Metronome (`widgets/metronome_bar.dart`, `runner/meter.dart`, exact) (line 31)
  - Wake lock (line 39)

## PAYWALL_AND_GATING.md (40 lines)

- Scale Runner: paywall, Pro gating, cross-promo (line 1)
  - Purchase model (exact) (line 3)
  - Paywall sheet (`paywall_sheet.dart`, `_PaywallSheetState`, exact) (line 10)
  - What is gated (line 24)
  - Groove Runner cross-promo (`promo/`, exact) (line 34)

## PIANO_TRAINER_TAKEAWAYS.md (75 lines)

- Piano Trainer takeaways from Scale Runner (line 1)
  - Adopt (line 5)
  - Avoid or adapt (line 68)

## README.md (61 lines)

- Scale Runner 1.0.4 (build 28): reverse-engineering notes (line 1)
  - Files (line 11)
  - Method (line 35)
  - Limits (not determined) (line 47)

## RESOURCES_AND_LICENCES.md (36 lines)

- Scale Runner: bundled resources and licences (line 1)
  - Flutter assets (`App.framework/Resources/flutter_assets/`, exact listing) (line 3)
  - macOS bundle (`Contents/Resources`, exact) (line 21)
  - Licences of Dart packages (from NOTICES, keyword-detected) (line 30)

## SETTINGS.md (60 lines)

- Scale Runner: settings (line 1)
  - Settings screen (`_SettingsScreenState`, lib @868335159) (line 7)
  - Per-mode settings sheets (exact strings) (line 27)
  - Sync of settings (line 56)

## STRINGS_EN.md (717 lines)

- Scale Runner: English UI strings (line 1)
  - Practice modes, prompts and feedback (305) (line 11)
  - Streak, reminders, sharing (47) (line 319)
  - Paywall, Pro, promo (26) (line 369)
  - Account, friends, sync (45) (line 398)
  - Privacy policy (8) (line 446)
  - Other labels (258) (line 457)

## UI_FLOWS.md (110 lines)

- Scale Runner: screens, sheets and flows (line 1)
  - App shell (line 5)
  - Home (`_HomeScreenState`, lib @26014561, exact members) (line 12)
  - Onboarding (line 31)
  - Practice screens (exact builders) (line 46)
  - Paywall flow (see PAYWALL_AND_GATING.md) (line 83)
  - Social (optional account) (line 90)

## export/README.md (19 lines)

- Exports from Scale Runner 1.0.4 (line 1)
  - Not exported (line 10)
