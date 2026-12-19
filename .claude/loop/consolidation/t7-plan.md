# T7: progressions and chord sheets become songs

Task: `tasks.md` T7, consolidation plan A1 ("three models reach one performance today"). Starts after T6 and its
deploy. This file is the plan's start; the end state is written in full before any code.

## Today (2026-12-18, read in the code)

- **Songs:** `PieceMusic` (entities/piece) → `arrange-piece.ts` → `arrange(chart, options)`
  (`shared/lib/arrangement/arrange.ts:589`) → `Performance`.
- **Progressions** (one `Progression` type since T6, catalog and personal): `arrangeProgression(choice, patterns)`
  (`features/playback/progression.ts:27`) builds a `Chart` from the numeral line and arranges it.
- **Chord sheets** (`ChordSheetEntry`, text in the chord-sheet notation, entities/chord-sheet): the chord player
  parses the text to a `ChordSheet` and calls `arrange` (`widgets/player/ui/ChordPlayer.tsx`), or
  `writtenPiano(sheet, style, block)` (`widgets/player/model/engine.ts:211`).
- Walk, chromatic and pattern samples also build charts and call `arrange`; they are drills, not songs, and stay.

## Questions to settle in the end state

1. What a progression is once it is a song: a song with chords and no melody (a lead sheet), with its numeral line
   kept as the source of its chords in any key?
2. A chord sheet's text notation: stays the way to type one, and becomes the song's chords and sections (as the
   free-text chart import already does), or stays a separate saved text?
3. Where each lives after: the progression library and the chord player as views of songs, and their saves moved by
   steps into the pieces save.
4. What happens to `ChordSheetEntry` settings (style, tempo, settings) and online links (shared chord sheets table
   keyed by `sheet-N`).

## Read further (2026-12-18)

- The chord player has the richer engine: `widgets/player/model/engine.ts` (`arranged`, `arrangeStyle`) plays a
  band (piano, bass, drums) from a `ChordSheet` with variations per section, fills, breaks, endings and an
  imitated take; `writtenPiano` is its piano alone. Songs and progressions use `arrange(chart, options)` with a
  pattern, piano only.
- Callers: `arrangeProgression` (features/playback/progression.ts) from `use-progression-player`;
  `writtenPiano` from `ChordSheetScore`; `arrange(sheetToChart(...))` in `ChordPlayer` for the piano part.

## End state (settled 2026-12-18)

1. **One music model.** A chord sheet is a song whose music is a chord track (sections, bars, the sheet's marks:
   variation, fill, break, ending) with no melody; its text notation is how that track is typed and read, as the
   pasted-chart import already reads free text into a song. Chord sheets move into pt-pieces by a tested step; the
   sheet's style, tempo and band settings become the song's playback settings. `ChordSheetEntry` goes.
2. **One engine.** The band engine becomes the song player's accompaniment for any song played from its chords:
   a pattern is a band style with piano only, so `arrange` and `arrangeStyle` merge into one, and the chord player
   becomes the song player's band view. Walk, chromatic, exercise and voicing drills keep their own makers (they
   are drills, not songs).
3. **Progressions stay key-free lines** in their library (catalog and personal, as T6 left them), and open as a
   song in the chosen key (`songOfProgression(progression, key, chordSize)`), played and shown by the song
   player; "Save as song" keeps a copy in the learner's songs. `arrangeProgression` goes.
4. Online chord sheets (`shared_chord_sheets`, `sheet-N`): shared as songs' chord tracks; the table keeps its rows
   and the text column, read through the same notation.
5. **Screens stay as the canvas draws them** (boards ChordPlayer, Progression): the chord player keeps its own
   screen, its sheet list ("My chord sheets", Save as my chord sheet…, Rename) and band controls (Tempo, Style,
   Undo); its list is the learner's songs that are chord tracks. The progression screen keeps its numeral line,
   key and walk. What changes is the model and the engine under them, not what the learner sees.

## Build order (one commit each, suites green between)

1. Engine (corrected after reading): the piano is already one engine, since `arrangeStyle` plays its piano through
   `arrange(chart, …)` and only adds bass and drums. The split is the input: the band reads a `ChordSheet`
   (`sheetToChart` inside), songs and progressions hand `arrange` a `Chart`. Step 1 makes the band take a chart
   with per-bar plays, so a song or a progression can have a band too, and `writtenPiano` is the band's piano for
   any chart. Characterisation tests on today's output (piano notes of a progression, a song chart and a sheet;
   the band's bass and drums for a sheet) come first and must not change.
2. Progressions. Found 2026-12-18: songs already have a numeral form, the degree piece (`DegreePiece.progression`,
   read by `entities/piece/model/parse-progression.ts`), but in a second notation: tokens `I:maj:4`
   (major-scale degree, function, beats), read against the piece's key only (a section's own key is ignored). The
   progression library's `Numeral` (`shared/lib/music/numerals.ts`: minor keys, church modes, applied chords,
   bass, read by `parseNumerals`, sounded by `numeralChord`) is the richer one. So:
   2a. One numeral notation: the degree piece is written in the library's numerals with a beat count
   (`V7:2`-style), read by `parseNumerals` and `numeralChord`; a section's key is honoured (key walks are
   sections in keys); the catalog's degree songs move by a content migration (backup first) and any saved
   degree song by a pt-pieces step; the old token reader goes.
   **Decided (2026-12-18):** a degree song's chord is `numeral:beats`, the numeral exactly as the progression
   library writes it (`parseNumeral`, `numeralChord`) and the beats as `readBeats` reads them (`2`, `1.5`,
   `1:2`), e.g. `i:4 iv:2 Vsus4:2 V/iv:1 I(no7)/3:2`. A bare numeral (`I`, `iv`, `ii°`) is a function and
   grows with the chord size by the key, as in the library; anything spelled after it (`V7`, `Vsus4`, `i6`)
   is fixed. One thing the old tokens could say had no numeral: a function that stops growing (`iv:=min`,
   a triad at every size; `ii:hd`, dim → ø7 → ø7 with no ninth). numerals.ts now reads `(no7)` (stays a
   triad) and `(no9)` (grows to the seventh, never the ninth) on a bare numeral, before its bass:
   `iv(no7)`, `ii°(no9)`, `I(no7)/3`. The old functions map as `X:min`/`X:maj` → `X` where the key grows
   them the same way, `domb9` on I in minor → `V/iv` (D, D7, D7♭9 in D minor), `=q` → `Xq`, `=maj`/`=min`
   → `X(no7)`, `hd` → `ii°(no9)`. A section's `key` (and `meter`) is honoured. Romashki, the one catalog
   degree song, moves by `supabase/migrations/20261218180000_content_romashki_numerals.sql` (backup row in
   `private.content_rollback`, batch `t7-degree-numerals`); `parse-progression.test.ts` checks its chart
   chord for chord against the old reader's output (`romashki-before.fixture.json`) at all three sizes.
   No pt-pieces step: a learner cannot make or hold a degree song (saved songs and versions are
   `PieceMusic`, read by `musicOfSaved`, which needs `sections` and keeps no `progression`; duplicating,
   editing and publishing refuse a degree piece).
   2b. `songOfProgression(progression, key, chordSize, walk)` gives a degree song; the progression player plays it
       through `arrangePiece`; `arrangeProgression` goes; the sound test in progression.test.ts holds.
3. (Moved after T8's bar-level marks, decided 2026-12-18.) A chord sheet's bars carry marks a song cannot hold yet
   (variation, fill, break, ending, section repeats); T8 makes sections optional labels on bars and gives bars
   marks. Moving sheets into songs before that would add sheet-only fields to the song and reshape them again in
   T8. The two-way conversion already exists (`chartToSheet`, `sheetToChart`; the chord player lists built-in
   songs as sheets through `widgets/player/model/app-songs.ts`). After T8: Chord sheets: the chord-track song model, the text notation reading and writing it, pt-chord-sheets → pt-pieces
   step, the chord player on songs; `ChordSheetEntry` deleted.

## T8b done (2026-12-19)

- **The model.** A chord sheet is one of the learner's songs (`PersonalSong`, pt-pieces) whose music is a chord
  track: no staves, hands or words, one movement, and lines the chord-sheet notation reads back exactly
  (`entities/piece/model/chord-track.ts`: `chordTrackOf(sheet)`, `sheetOfTrack(track)`, `chordTrackOfSong`).
  A sheet section is a section mark on its first bar, its arranger marks as the mark's fields in the sheet
  notation's own letters (`{verse v=2 i=1 m=AB- into=fill e=2}`), its repeats as repeat barlines (`|: … :|x3`),
  an empty section a bar of no chord (`{verse} _`), four bars to a line; a bar's chords `D@2-Em@1`. The text
  notation stays the way to type and read it; the online body stays sheet text.
- **Band and tempo.** The sheet's tempo is the song's `tempo`. Its style and band settings (parts and levels,
  count-in, click, plays, volume, transpose) are a new song-level field `band` on the learner's song
  (`SongBand`, `song-band.ts`), not in `playback`: `playback` is the score's Dorico-style interpretation, part of
  the music that versions, history and the content schema carry; the band is the accompaniment the learner chose
  to play the chords with, so it sits beside `author` and `note` and needs no content-schema change.
- **The chord player's own state** is `chordTracks` in pt-pieces: the track in hand (name, track, tempo, band),
  unsaved edits per song (`drafts`, each a track), online links per song (`links`) and the recent list.
- **Saved data.** pt-pieces 45 → 46, step 45 `chordSheetsBecomeSongs`: the pt-chord-sheets save (carried to its
  version 5 by its own steps, now `chord-sheets-save.ts`) is read into the pieces save by `createSavedStore`'s
  new `takes` option and becomes songs numbered after the learner's songs, their drafts, links, the track in
  hand and the recent list. pt-chord-sheets is removed and kept as `pt-chord-sheets.v<n>`, pt-pieces kept as
  `pt-pieces.v45`. A chord-sheets save that turns up later (an old tab, an older backup) is read in by the
  same step. Older backups' chord sheets are restored and read in; new backups no longer hold them.
- **Online sheets.** `shared_chord_sheets` unchanged: rows are read and written as sheet text. A song shared for
  the first time is keyed `sheet-<100000000 + n>` so it can never meet an older sheet's `sheet-n` key under the
  table's check; no migration.
- **Proof.** `band-of-sheets.test.ts` (written first, on the old code): the band (piano, bass, drums, MIDI) and
  the written piano of every built-in and hand-written sheet and of a saved sheet read through the step are
  unchanged; on the real content snapshot all 93 built-in sheets × 84 styles gave identical MIDI before and
  after.
- **The cloud `chord_sheets` row.** No longer synced as a save (pt-pieces carries the songs), but read in: on
  every sync the runner's `taken` saves fetch the learner's row; `cloudChordSheetsTakenIn` carries it through the
  chord-sheets steps and step 45 into pt-pieces, leaving out sheets already a song (same name, key, meter and
  lines). Once every sheet in the row is a song, the row is pushed back marked deleted through `push_documents`
  (its data stays in the row); no migration, RLS unchanged.
- **Not done.** Engine end state 2 (one `arrange`/band engine for songs) and the browser check of the chord player.
