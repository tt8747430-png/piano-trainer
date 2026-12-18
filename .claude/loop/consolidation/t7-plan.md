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
