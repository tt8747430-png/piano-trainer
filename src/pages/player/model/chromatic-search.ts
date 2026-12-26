import {
  defaultPattern,
  figureBook,
  playableFigure,
  playablePattern,
  type Patterns,
} from '@/entities/pattern'
import {
  chordsParam,
  CHROMATIC,
  readChords,
  type ChromaticChoice,
  type ChromaticChords,
  type ChromaticDirection,
} from '@/features/playback'
import { noteFromParam, type NoteParam } from '@/shared/lib/music'
import type { FigureChange, SetupParams } from '@/widgets/player-setup'
import type { PracticeView } from '@/widgets/player'
import { ownLeftOut } from './own-left-out'

export interface ChromaticSearch
  extends
    PracticeView,
    Omit<SetupParams, 'transpose' | 'tonic' | 'tkey' | 'tchords' | 'clef' | 'chordSize' | 'walk'> {
  readonly chords: string
  readonly root: NoteParam
  readonly direction: ChromaticDirection
}

export function chromaticChoice(
  search: Pick<
    ChromaticSearch,
    'chords' | 'root' | 'direction' | 'pattern' | 'rh' | 'lh' | 'inversion' | 'nearest'
  >,
  patterns: Patterns,
): ChromaticChoice {
  return {
    root: noteFromParam(search.root),
    chords: readChords(search.chords),
    direction: search.direction,
    pattern: playablePattern(patterns, search.pattern, defaultPattern('chords'), CHROMATIC.fit),
    rh: playableFigure(search.rh, figureBook().rh, CHROMATIC.fit),
    lh: playableFigure(search.lh, figureBook().lh, CHROMATIC.fit),
    inversion: search.inversion ?? null,
    nearest: search.nearest !== false,
  }
}

export interface ChromaticChange extends FigureChange {
  readonly chords?: ChromaticChords
  readonly root?: NoteParam
  readonly direction?: ChromaticDirection
}

export function chromaticPatch({ chords, ...change }: ChromaticChange): Partial<ChromaticSearch> {
  return {
    ...ownLeftOut(change, { ...CHROMATIC, pattern: defaultPattern('chords') }),
    ...(chords ? { chords: chordsParam(chords) } : {}),
  }
}
