# Player tests to green: report

`npx vitest run src/pages/player`: 82 red before, 0 after (19 files, 204 tests, on the merged branch).

| File | Red → green | Rewritten | App fixes | Deleted (ruling) |
| ---- | ----------- | --------- | --------- | ---------------- |
| PlayerPage | 39 → 0 | band (phone and laptop), View, Playback options, Audio, Piano keys, ☰, rail | Parts in the View | floating toolbar, its step-aside, ‹ › (item 24); Swing (no Voicing, no Swing); Sync (on no board); gear Accompaniment (ruling 213) |
| PlayerActs | 13 → 0 | ☰ rows, Export page, Share link, Piano keys, MIDI keyboard | | MIDI time aligned (item 14) |
| PlayerViews | 8 → 0 | View cards, Pause, ☰ Edit | | Diagrams summary (item 4b) |
| PlayerPrint | 7 → 0 | Print from ☰ | | |
| PlayerBarAndFoot | 6 → 0 | phone band, ☰, View, Versions, Transpose, Annotate | | |
| PlayerSections | 4 → 0 | | | whole file (R74, no Section page) |
| PlayerShortcuts | 3 → 0 | Pause, speed 0.9×, phone tips | | |
| PlayerSettingsPages | 2 → 0 | Metronome in Playback options | | Dim, Metronome tool link (on no board) |

Left for the lead: the laptop band's tips without keys (board "Play · Space"), Practice · Edit 40 tall on a tablet,
`otherHand.look` homed on the Player with no control, `openPlayerGear` used only by `settings-pages.test.tsx`.
