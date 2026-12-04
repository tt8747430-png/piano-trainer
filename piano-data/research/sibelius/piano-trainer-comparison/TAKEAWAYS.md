# Takeaways: Sibelius 26.8 → Piano Trainer (top 15, ordered by value ÷ effort)

These items come from `PIANO_TRAINER_VS_SIBELIUS.md`, compared at Piano Trainer `46ff893e6`. "Ref p.N" is a page of the Sibelius Reference manual (PDF page marker). File paths are relative to `src/`. The ordering is my judgement.

| # | Do this | Sibelius value / evidence | Touchpoint | Effort |
|---|---|---|---|---|
| 1 | **Make fermatas stop time.** Stretch the timeline for every staff, not only the note: fermata 1.5×, long 1.75×, short 1.25×, plus an optional gap %. | Ref p.639, p.656 | `shared/lib/schedule/marks.ts:72-87`, `schedule/tempo-marks.ts` | S |
| 2 | **Give rit./accel. words their own targets and let a line's length set the span.** Values: molto rit/rall 50 %, rit/rall 75 %, poco rit 90 %, poco accel 110 %, accel 133 %, molto accel 150 %. Curve Early / Late / Linear. Today every rit. is 0.75 over 2 beats. | Ref p.638–639 | `schedule/tempo-marks.ts:3-70` | S |
| 3 | **Add Replay and one-key half speed to the Player.** Replay = Ctrl/Option+Space (from the last start). Half speed = Shift+Space. Neither key is taken today. | Ref p.594–595, p.831 | `widgets/practice-player/model/player-keys.ts:3-16` | S |
| 4 | **Add a half-mute to the mixer** (unmuted → half → muted) for "music minus one". Also consider pan. | Ref p.614, p.621 | `features/practice/mix.ts`, `widgets/player-setup/ui/AudioPanel.tsx` | S |
| 5 | **Let the user set the step-chord window** ("Tight … Loose") instead of the fixed `STRUCK_TOGETHER_MS = 100`. Beginners spread chords. | Ref p.336 | `features/score-editor/model/keys-played.ts:9` | S |
| 6 | **Filter wrong notes in takes**: minimum velocity, minimum length (Sibelius 10 ticks of 256 per quarter ≈ 20 ms at 120 bpm), optional pitch range. | Ref p.336 | `features/record-take/model/take-of.ts`, `shared/api/midi/parse-message.ts:36` | S |
| 7 | **Turn the take's pedal into notation** when saving to the score. Takes already store pedal spans; `quantise` drops them. | Ref p.347–348 | `entities/take/model/quantise.ts`, `features/score-editor/model/take-edits.ts` | S–M |
| 8 | **Detect staccato and tenuto on record.** Released before 35 % of the value → staccato; held past 110 % → tenuto (Sibelius defaults, both on). | Ref p.351 | `entities/take/model/quantise.ts:35-57` | M |
| 9 | **Play appoggiaturas on the beat.** An appoggiatura takes half of an undotted note, or 2/3 of a dotted one. Keep acciaccaturas before the beat (today all graces are 0.06 s before the beat). | Ref p.645–646 | `schedule/marks.ts:46,89-94` | S |
| 10 | **Add metric emphasis**: pitched Light by default. Beat 1 strongest; in 4/4, beat 3 a little less. Cheap musicality for example playback. | Ref p.645 | `shared/lib/schedule/schedule.ts`, `schedule/velocity.ts` | S |
| 11 | **Fix chord-symbol entry gaps.** Read `N.C.`/`nc`, `%`, a bare `/` and "/E" (reuse the previous type), `halfdim`, `omit5`, `sus2/4`, `add13`. Make Space advance after a MIDI-played chord. Today `dim9`/`dim11` are misread as m9♭5/m11♭5. | Ref p.541–543; §4.2 test | `shared/lib/music/chord-symbol.ts:58-85`, `chord-grammar.ts`, `keys-played.ts:26-44` | S |
| 12 | **Add Equivalent Chord Text and Respell Chord Symbol cycles.** The aliases already exist in `qualitySpellings`. Pick a key other than Mod+Shift+K (taken by Roman numerals). | Ref p.543–544 | `shared/lib/music/chord-quality.ts:257` | S |
| 13 | **Export audio from the score Player.** `audio.bounce` (OfflineAudioContext) and `wavFile` (16-bit) already exist for the chord player; Sibelius's default is WAV 16-bit 44.1 kHz. | Ref p.144–145 | `shared/api/audio/web-audio.ts:713-758`, `widgets/chord-player/ui/ChordPlayer.tsx:545-566` | S–M |
| 14 | **Bind the numeric keypad as an optional second duration set.** Sibelius layout: 1 = 32nd … 6 = whole, 7/8/9 = ♮/♯/♭, 0 = rest, `.` = dot, Enter = tie, `/ * −` = accent/staccato/tenuto. `Numpad*` codes clash with nothing, not even the "a letter alone is the piano's" rule. | Ref p.826; bin Keypad table | `pages/score-editor/model/shortcuts.ts:36-112` | S |
| 15 | **Move the playback numbers into one editable "playback dictionary" table**: dynamics, articulations, tempo words, fermatas, swing. Add Espressivo/Rubato levels later on top of it. | Ref p.646–660 | `schedule/marks.ts:18-47`, `tempo-marks.ts`, `swing.ts` | M |

## Also worth knowing
- **Same QWERTY piano.** Sibelius's QWERTY keys are identical to Piano Trainer's (A W S E D F T G Y H U J K, Z/X octave; Ref p.827–828). A switcher's muscle memory carries over, which is a strong argument to keep `typing-keys.ts` as it is.
- **Keys that clash for Sibelius users.**
  - Shift+T is Transpose in Sibelius, but trill here. Shift+P is Panorama there, pedal here.
  - I is Instruments there; here it cycles modes.
  - Mod+Shift+K is Equivalent Chord Text there, a Roman numeral here.
  - Mod+Shift+Z is Undo History there, redo here.
  - Mod+0 is fit page there, 100 % here.
  - `[` `]` rewind and fast-forward there; here they are repeat barlines.
  - Esc stops playback there; in the Player it clears the loop.
  - The letters A–G write those notes in Sibelius but different pitches here (E writes D♯).
- **Settings scope.** Sibelius keeps MIDI devices, MIDI Thru and the playback configuration per computer. Piano Trainer syncs `midi.*` and `sound.*` to every device (`app/composition-root.ts:129-142`), so a device-only scope is missing.
- **Mixer scope.** Mixer volumes are per score in Sibelius. In Piano Trainer `sound.staves` is global by StaffId, so one song's balance leaks into every other song.
- **Correction to the Dorico comparison.** It listed latency calibration, a MIDI log, pedal polarity, a touch curve and a MIDI octave shift as present. None of them exist at `46ff893e6`. The chord window is 100 ms, not 80.
- **Piano Trainer is ahead on:** chord-symbol playback (Sibelius plays none), bar-wise loop keys, speed training, pedal hysteresis, per-hand volumes, and Replace/Insert/Chord modes.
- **Chord vocabulary.**
  - Sibelius has 767 chord types. Piano Trainer names 282 of the 764 that have pitches: 102 through its 47-entry table and 180 through generated `CHORD_PARTS`.
  - The missing 482 are mostly omit-3/omit-5 forms, dim9–dim13, sus2/4 and deep altered 11ths/13ths. These are low priority for piano learners, except `omit5` and `N.C.`.
