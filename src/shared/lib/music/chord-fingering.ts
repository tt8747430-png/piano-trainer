import type { Finger, Hand } from './fingering'
import { chordInversions, placeChord, TWO_HANDS_FROM, type PlacedChord } from './place'
import type { Midi } from './pitch'
import type { Tone } from './tone'

export type ChordFingers = Readonly<Record<Hand, readonly Finger[]>>

const FOURTH = 5
const SECOND = 2

function pairFinger(gap: number): Finger {
  if (gap <= SECOND) return 2
  if (gap <= 4) return 3
  if (gap <= 6) return 4
  return 5
}

function fromThumb(gaps: readonly number[]): Finger[] {
  const [first = 0, second = 0, third = 0] = gaps
  switch (gaps.length) {
    case 0:
      return [1]
    case 1:
      return [1, pairFinger(first)]
    case 2:
      if (first + second < FOURTH) return [1, 2, 3]
      return [1, second >= FOURTH ? 2 : 3, 5]
    case 3:
      if (third <= SECOND && second <= SECOND) return [1, 3, 4, 5]
      return third <= SECOND ? [1, 2, 4, 5] : [1, 2, 3, 5]
    default:
      return [1, 2, 3, 4, 5]
  }
}

export function handFingers(keys: readonly Midi[], hand: Hand): Finger[] {
  const sorted = [...keys].sort((a, b) => a - b)
  if (sorted.length === 0) return []
  const gaps = sorted.slice(1).map((key, i) => key - (sorted[i] ?? key))
  if (hand === 'rh') return fromThumb(gaps)
  if (sorted.length === 1) return [5]
  return fromThumb(gaps.toReversed()).toReversed()
}

export function blockFingering(tones: readonly Tone[]): ChordFingers[] {
  const bothHands = tones.length >= TWO_HANDS_FROM
  return chordInversions(tones).map((inversion) => {
    const placed = placeChord(tones, { inversion, bothHands })
    if (bothHands) {
      return {
        lh: handFingers(
          placed.lh.map((key) => key.midi),
          'lh',
        ),
        rh: handFingers(
          placed.rh.map((key) => key.midi),
          'rh',
        ),
      }
    }
    const keys = placed.rh.map((key) => key.midi)
    return { rh: handFingers(keys, 'rh'), lh: handFingers(keys, 'lh') }
  })
}

const OCTAVE = 12

export function placedFingering(placed: PlacedChord): ChordFingers {
  const [lone, ...more] = placed.lh
  const [lowest] = placed.rh
  const voice = lone && more.length === 0 && lowest && lowest.midi - lone.midi < OCTAVE
  return {
    lh: voice
      ? [1]
      : handFingers(
          placed.lh.map((key) => key.midi),
          'lh',
        ),
    rh: handFingers(
      placed.rh.map((key) => key.midi),
      'rh',
    ),
  }
}
