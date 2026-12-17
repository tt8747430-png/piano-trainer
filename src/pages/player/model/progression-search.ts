import {
  defaultPattern,
  LEFT_FIGURES,
  playableFigure,
  playablePattern,
  RIGHT_FIGURES,
  type PatternBook,
  type PatternFit,
} from '@/entities/pattern'
import { PROGRESSION, walkingFit, type ProgressionChoice } from '@/features/playback'
import { keyFromParam, parseNumerals, type KeyParam, type KeyWalk } from '@/shared/lib/music'
import type { FigureChange, SetupChange, SetupParams } from '@/widgets/player-setup'
import type { PracticeView } from '@/widgets/player'
import { ownLeftOut } from './own-left-out'

export interface ProgressionSearch
  extends PracticeView, Omit<SetupParams, 'transpose' | 'tkey' | 'tchords' | 'clef'> {
  readonly p: string
  readonly key: KeyParam
}

export interface ProgressionChange extends FigureChange, Pick<SetupChange, 'chordSize' | 'walk'> {
  readonly key?: KeyParam
}

export const progressionFit = (walk: KeyWalk | null): PatternFit =>
  walkingFit(PROGRESSION.fit, walk)

export function progressionChoice(
  search: Pick<
    ProgressionSearch,
    'p' | 'key' | 'pattern' | 'rh' | 'lh' | 'inversion' | 'nearest' | 'chordSize' | 'walk'
  >,
  book: PatternBook,
): ProgressionChoice {
  const walk = search.walk ?? null
  const fit = progressionFit(walk)
  return {
    numerals: parseNumerals(search.p) ?? [],
    key: keyFromParam(search.key),
    pattern: playablePattern(book, search.pattern, defaultPattern('chords'), fit),
    rh: playableFigure(search.rh, RIGHT_FIGURES, fit),
    lh: playableFigure(search.lh, LEFT_FIGURES, fit),
    inversion: search.inversion ?? null,
    nearest: search.nearest !== false,
    chordSize: search.chordSize ?? PROGRESSION.chordSize,
    walk,
  }
}

export function progressionPatch({
  key,
  ...change
}: ProgressionChange): Partial<ProgressionSearch> {
  return {
    ...ownLeftOut(change, { ...PROGRESSION, pattern: defaultPattern('chords') }),
    ...(key ? { key } : {}),
  }
}
