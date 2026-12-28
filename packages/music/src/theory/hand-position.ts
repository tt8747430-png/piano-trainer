import { spellChord, type Chord } from './chord'
import { pitchClass } from './pitch'
import { MOST_INVERSIONS } from './inversion'
import type { ChordRole } from './tone'

type FromTone = Exclude<ChordRole, 'root'>

export type HandPosition = { readonly inversion: number } | { readonly from: FromTone }

const isFromTone = (role: ChordRole): role is FromTone => role !== 'root'

export function handPosition(chord: Chord, hand: readonly number[]): HandPosition | null {
  if (hand.length === 0) return null
  const tones = spellChord(chord.root, chord.quality)
  const roleOf = (key: number) => tones.find((tone) => tone.pitchClass === pitchClass(key))?.role
  const lowest = pitchClass(Math.min(...hand))
  const at = tones.findIndex((tone) => tone.pitchClass === lowest)
  const role = tones[at]?.role
  if (!role) return null
  if (hand.some((key) => roleOf(key) === 'root'))
    return { inversion: Math.min(at, MOST_INVERSIONS) }
  return isFromTone(role) ? { from: role } : null
}
