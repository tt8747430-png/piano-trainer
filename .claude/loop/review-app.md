# Review 4: the app's own components (widgets, features, pages)

Read by hand, with scans for hand-made controls, copied code, contexts and unused exports. "Read" means seen in the
code and not yet reproduced. Still being written.

## Bugs

1. **A toast's Undo undoes the latest change, not the one it names** (read). It runs one step of the history, so an edit
   made while the toast is up is undone instead: `ChordPlayer.tsx` (`undoable`), `ChordPlayerPanels.tsx:152`,
   `LayoutPanel.tsx:434`, `NotationPanel.tsx:73`, `document/ui/menus.ts:139`. Others put back a whole older state and lose
   the edit made since: `PlayersPanel.tsx` (`undone`, `removePlayer`), `RecordReview.tsx:193`, `AudioRecordings.tsx:114`,
   `LayoutPanel.tsx` (`copyFrom`, `reset`). One rule for all: the toast goes as soon as the thing it would undo changes
   again.
2. **A chord heard twice stops early** (read). `ChordPlayer.tsx` `hear` starts a 750 ms timer per press and never clears
   it: the first press's timer lets go the second press's note, and it still runs after the page is left.

## Not the kit's part

3. **Text fields made by hand** beside `Field`: `admin/ui/text/TranslationRow.tsx:201` (own ring in three states, no
   `--focus-ring`), `ProgressionEditor.tsx` `LineRow` (no visible edge in focus), `files/ui/PasteSheet.tsx:40`,
   `document/ui/StyleEditor.tsx:238`.
4. **`SlashMenu.tsx`** draws its own list, rows and chosen look beside `Listbox`.
5. **Buttons made by hand** that have a kit part: `ArrangeTable.tsx:33` (a fold heading: `Group`'s), `TakeRow.tsx:60` (a
   row's title), `ChordPlayer.tsx:915` (a menu's button), `EditProfilePage.tsx:249`, `ImportSheet.tsx:176` (a choice card),
   `TranslationRow.tsx:152`. The ones on the score, a staff or a grid are targets on music, not buttons: left.
6. **Raw layers** (`z-10` to `z-60`) where the named ones exist: `AppShell`, `RootLayout`, `use-song-drop`, `ScoreEditor`,
   `AnnotateBar`, `MetronomePage`, `TakesPage`, `PropertiesPanel`, `ChordPlayer` (`z-60`), `Playlists`, `StaffList`,
   `LayoutTabs`, and the score's overlays.

## Unclear interfaces

7. **The palette's look comes from seven hidden contexts** (`palette-form.ts`: `PaletteFormContext`, `WrittenTools`,
   `ToolbarHere`, `InZone`, `FreeTiles`, `TypedOnTop`, `RecentTools`), read in seven files, and some contradict each other
   (`RecentTools` switches others off in five places). One value that names the place: the panel, the zone, the toolbar,
   the recent row, each with its columns and names. The recent row also draws the whole palette a second time
   (`palette-tools.tsx`, `RecentKeys`) and every key hides itself unless it is recent: draw only the recent tools.
8. **`ChordPlayer.tsx` is one component of 1,150 lines** with some 30 pieces of state. Its laptop bar, phone bar and chart
   are three parts; exporting (MIDI, chart, audio), importing and printing are a hook each. Four popovers in the bar are the
   same `Sheet` and button written out four times. The three export commands are listed twice.
9. **`PlayerLayout` takes 41 options, `SheetSystems` 33, `PlayableScore` 25.** Most pass straight through to one child.
10. **`SongChartView` takes options that work in one view only:** `diagramsStrip` and `words` in diagrams, `lyricsStrip`,
    `pinned` and `textSize` in lyrics. The view should carry its own: `{ kind: 'lyrics', strip, pinned, textSize }`.

## Written twice

11. **The setup sheet of a run and of a Jam** (`RunLayout.tsx:235`, `JamPlayerPage.tsx:143`): transport, count-in, sheet and
    Start button. One `RunSetup`.
12. **The new-song and record sheets' tempo row** (`NewSongSheet.tsx:131`, `RecordSheet.tsx:106`), limits 30, 240 and 4
    included. One `TempoRow`.
13. **The four MusicXML duration tables** (`musicxml/read.ts:210`, `write.ts:127`, `music-xml-of.ts:37`) and the field list in
    `fields.ts:14` and `TypedFields.tsx:67`.
14. **99 exports nothing imports** (`npx knip`): made private, or deleted where unused in their own file too.

## Too much in one part

15. **`SystemOverlay.tsx` is one component of 1,080 lines** with 45 options: chord row, syllables, rests, bar taps, the open
    field and every drag. Each printed kind becomes its own part, given the line's layout and its own gestures.
16. **`PlayerPage.tsx`** keeps movements, versions, sharing, export, recording and layouts in one function of 370 lines, then
    hands 41 options to `PlayerLayout` (9). A hook per subject, and the layout takes those as they are.
17. **`use-score-editor.ts`** is the same in the editor: opening, saving, playing, takes, keys and dialogs in one hook of
    430 lines.

## Fixed

1, 2, 3 (the colour picker in `StyleEditor` is no text field: left), 4, 6 (`src`; the kit after the agents), 11 (`RunControls`, `useRunKeys`),
12 (`TempoRow`), 13 (a 128th note from MuseScore came in as a quarter note; the field list was no copy),
14 (the kit after the agents), 8 (menu, bars, rail, chart, drag, foot, title and print are parts; the edits are `useChartEdits`), 10 (one `look`), 5, 16 and the Player's half of 9 (`PrintedSong`, `SongActions`, a hook per subject), 17 (seven hooks).
7 (one table of key pictures, the recent row draws only its tools). Read since: Properties (one table), the router (its context passed on).
15 and 9 (the overlay by printed kind, gestures in one place, the played score's options), `LayoutPanel` (one typed table of choices), `EditorScreen`, the router (routes by area; the exercise player was registered under the wrong layout).
