import { tonicSpelling, type Key } from './key'
import { pitchClassOf, sameNote } from './note'
import { pitchClass, type PitchClass } from './pitch'
import { relativeKey } from './scale'

interface CirclePlace {
  readonly major: Key
  readonly minor: Key
}
export type CircleRing = keyof CirclePlace

export const CIRCLE_OF_FIFTHS: readonly CirclePlace[] = Array.from({ length: 12 }, (_, i) => {
  const major: Key = { tonic: tonicSpelling(pitchClass(7 * i), false), minor: false }
  return { major, minor: relativeKey(major) }
})

export const CIRCLE_KEYS: readonly Key[] = [
  ...CIRCLE_OF_FIFTHS.map((place) => place.major),
  ...CIRCLE_OF_FIFTHS.map((place) => place.minor),
]

export function circleKey(pc: PitchClass, minor: boolean): Key {
  const ring: CircleRing = minor ? 'minor' : 'major'
  const place = CIRCLE_OF_FIFTHS.find((at) => pitchClassOf(at[ring].tonic) === pc)
  if (!place) throw new RangeError(`The circle has every key, not ${pc}`)
  return place[ring]
}

export const sameKey = (a: Key, b: Key): boolean =>
  a.minor === b.minor && a.mode === b.mode && a.open === b.open && sameNote(a.tonic, b.tonic)
