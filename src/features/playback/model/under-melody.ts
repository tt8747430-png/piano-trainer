import { midi, pitchClass, type Midi, type PitchClass, type Tone } from '@/shared/lib/music'
import { toneMark, type KeyMark, type ShownKeys } from '@/shared/ui'

const MELODY_FROM = 67
const UNDER = 3

export function voicedUnder(tones: readonly Tone[], melody: PitchClass, mark: KeyMark): ShownKeys {
  const top = midi(MELODY_FROM + pitchClass(melody - MELODY_FROM))
  const others = tones.filter((each) => each.pitchClass !== melody)
  const thinned =
    tones.length >= 5
      ? others.filter((each) => each.role !== '5th' && each.role !== 'root')
      : others
  const under = (thinned.length >= UNDER ? thinned : others).slice(-UNDER)
  const below = under
    .map((each) => ({ each, key: midi(top - (pitchClass(melody - each.pitchClass) || 12)) }))
    .toSorted((a, b) => a.key - b.key)
  const marks = new Map<Midi, KeyMark>([[top, mark]])
  for (const { each, key } of below) marks.set(key, toneMark(each))
  return { keys: [...below.map(({ key }) => key), top], marks }
}
