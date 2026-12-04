import {
  LEFT_FIGURES,
  playableFigure,
  playablePattern,
  RIGHT_FIGURES,
  type PatternBook,
} from '@/entities/pattern'
import {
  chordsParam,
  CHROMATIC,
  readChords,
  type ChromaticChoice,
  type ChromaticChords,
  type ChromaticDirection,
} from '@/features/practice'
import { noteFromParam, type NoteParam } from '@/shared/lib/music'
import type { FigureChange, SetupParams } from '@/widgets/player-setup'
import type { PracticeView } from '@/widgets/practice-player'
import { ownLeftOut } from './own-left-out'

export type ChromaticSearch = PracticeView & {
  readonly chords: string
  readonly root: NoteParam
  readonly direction: ChromaticDirection
} & Omit<SetupParams, 'transpose' | 'tkey' | 'tchords' | 'clef' | 'chordSize' | 'walk'>

export function chromaticChoice(
  search: Pick<
    ChromaticSearch,
    'chords' | 'root' | 'direction' | 'pattern' | 'rh' | 'lh' | 'inversion' | 'nearest'
  >,
  book: PatternBook,
): ChromaticChoice {
  return {
    root: noteFromParam(search.root),
    chords: readChords(search.chords),
    direction: search.direction,
    pattern: playablePattern(book, search.pattern, CHROMATIC.pattern, CHROMATIC.fit),
    rh: playableFigure(search.rh, RIGHT_FIGURES, CHROMATIC.fit),
    lh: playableFigure(search.lh, LEFT_FIGURES, CHROMATIC.fit),
    inversion: search.inversion ?? null,
    nearest: search.nearest !== false,
  }
}

export type ChromaticChange = FigureChange & {
  readonly chords?: ChromaticChords
  readonly root?: NoteParam
  readonly direction?: ChromaticDirection
}

export function chromaticPatch({ chords, ...change }: ChromaticChange): Partial<ChromaticSearch> {
  return { ...ownLeftOut(change, CHROMATIC), ...(chords ? { chords: chordsParam(chords) } : {}) }
}
