import { expect, it } from 'vitest'
import {
  fingeringsOf,
  note,
  noteParam,
  placeScale,
  runFingering,
  SCALE_KINDS,
  spellScale,
  type Finger,
  type Hand,
} from '@/shared/lib/music'

const ROOTS = [
  note('C'),
  note('D', -1),
  note('D'),
  note('E', -1),
  note('E'),
  note('F'),
  note('F', 1),
  note('G'),
  note('A', -1),
  note('A'),
  note('B', -1),
  note('B'),
]

function stepFault(fingers: readonly Finger[], hand: Hand): string | null {
  for (let i = 1; i < fingers.length; i += 1) {
    const before = fingers[i - 1] ?? 1
    const after = fingers[i] ?? 1
    const turn =
      hand === 'rh'
        ? after === 1 && before >= 2 && before <= 4
        : before === 1 && after >= 2 && after <= 4
    const onward = hand === 'rh' ? after > before : after < before
    if (!onward && !turn) return `${before} then ${after} at note ${i + 1}`
  }
  return null
}

it('fingers every scale going up from the thumb outward, turning only over or under the thumb', () => {
  const faults: string[] = []
  for (const kind of SCALE_KINDS)
    for (const root of ROOTS) {
      const name = noteParam(root)
      const degrees = spellScale(root, kind).length
      for (let start = 0; start < degrees; start += 1)
        for (const fingering of fingeringsOf(kind, start))
          for (const octaves of [1, 2]) {
            const keys = placeScale(root, kind, start, octaves).map((key) => key.midi)
            for (const hand of ['rh', 'lh'] as const) {
              const fault = stepFault(runFingering(root, kind, start, keys, hand, fingering), hand)
              if (fault)
                faults.push(
                  `${name} ${kind} from ${start + 1}, ${fingering}, ${octaves}, ${hand}: ${fault}`,
                )
            }
          }
    }
  expect(faults).toEqual([])
}, 120_000)
