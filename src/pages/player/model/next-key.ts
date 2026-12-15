import { pitchClass, pitchClassOf, tonicSpelling, type SpelledNote } from '@/shared/lib/music'

const FIFTH = 7

export const nextKey = (root: SpelledNote, minor: boolean, order?: 'chromatic'): SpelledNote =>
  tonicSpelling(pitchClass(pitchClassOf(root) + (order === 'chromatic' ? 1 : FIFTH)), minor)
