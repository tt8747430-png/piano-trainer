import {
  defaultPattern,
  LEFT_FIGURES,
  playableFigure,
  playablePattern,
  RIGHT_FIGURES,
  type PatternBook,
} from '@/entities/pattern'
import { WALK, type WalkChoice } from '@/features/playback'
import { noteFromParam, type NoteParam, type ScaleKind } from '@/shared/lib/music'
import type { FigureChange, SetupChange, SetupParams } from '@/widgets/player-setup'
import type { PracticeView } from '@/widgets/player'
import { ownLeftOut } from './own-left-out'

export interface WalkSearch
  extends PracticeView, Omit<SetupParams, 'transpose' | 'tkey' | 'tchords' | 'clef' | 'walk'> {
  readonly root: NoteParam
  readonly kind: ScaleKind
}

export interface WalkChange extends FigureChange, Pick<SetupChange, 'chordSize'> {
  readonly root?: NoteParam
}

export function walkChoice(
  search: Pick<
    WalkSearch,
    'root' | 'kind' | 'pattern' | 'rh' | 'lh' | 'inversion' | 'nearest' | 'chordSize'
  >,
  book: PatternBook,
): WalkChoice {
  return {
    root: noteFromParam(search.root),
    kind: search.kind,
    pattern: playablePattern(book, search.pattern, defaultPattern('chords'), WALK.fit),
    rh: playableFigure(search.rh, RIGHT_FIGURES, WALK.fit),
    lh: playableFigure(search.lh, LEFT_FIGURES, WALK.fit),
    inversion: search.inversion ?? null,
    nearest: search.nearest !== false,
    chordSize: search.chordSize ?? WALK.chordSize,
  }
}

export const walkPatch = (change: WalkChange): Partial<WalkSearch> =>
  ownLeftOut(change, { ...WALK, pattern: defaultPattern('chords') })
