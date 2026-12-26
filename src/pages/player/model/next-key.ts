import { pitchClass, pitchClassOf, tonicSpelling, type SpelledNote } from '@/shared/lib/music'

const FIFTH = 7
const KEYS = 12

const stepOf = (order?: 'chromatic') => (order === 'chromatic' ? 1 : FIFTH)

export const nextKey = (root: SpelledNote, minor: boolean, order?: 'chromatic'): SpelledNote =>
  tonicSpelling(pitchClass(pitchClassOf(root) + stepOf(order)), minor)

export const keyPlace = (root: SpelledNote, first: SpelledNote, order?: 'chromatic'): number =>
  (((pitchClassOf(root) - pitchClassOf(first) + KEYS) * stepOf(order)) % KEYS) + 1
