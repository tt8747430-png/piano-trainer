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
   2b. `songOfProgression(progression, key, chordSize, walk)` gives a degree song; the progression player plays it
       through `arrangePiece`; `arrangeProgression` goes; the sound test in progression.test.ts holds.
3. (Moved after T8's bar-level marks, decided 2026-12-18.) A chord sheet's bars carry marks a song cannot hold yet
   (variation, fill, break, ending, section repeats); T8 makes sections optional labels on bars and gives bars
   marks. Moving sheets into songs before that would add sheet-only fields to the song and reshape them again in
   T8. The two-way conversion already exists (`chartToSheet`, `sheetToChart`; the chord player lists built-in
   songs as sheets through `widgets/player/model/app-songs.ts`). After T8: Chord sheets: the chord-track song model, the text notation reading and writing it, pt-chord-sheets → pt-pieces
   step, the chord player on songs; `ChordSheetEntry` deleted.
