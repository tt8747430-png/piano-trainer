import type { Chord } from './chord'
import type { ChordQuality } from './chord-quality'
import { hasMinorThird } from './numerals'

export const simplifyChord = (chord: Chord): Chord<ChordQuality> => ({
  root: chord.root,
  quality: hasMinorThird(chord.quality) ? 'min' : 'maj',
})

export const isSimpleChord = (chord: Chord): boolean =>
  chord.bass === undefined && (chord.quality === 'maj' || chord.quality === 'min')
