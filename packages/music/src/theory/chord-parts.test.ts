import { expect, it } from 'vitest'
import { qualityIntervals, type ChordKind } from './chord'
import {
  ADDED_TONES,
  ALTERATIONS,
  BUILT_SIZES,
  fitParts,
  partsSuffix,
  SEVENTHS,
  TRIADS,
} from './chord-parts'
import { readQualitySuffix } from './chord-symbol'

it('reads every chord it can build back as the same chord', () => {
  const subsets = <T>(list: readonly T[]): T[][] =>
    list.reduce<T[][]>((all, each) => [...all, ...all.map((some) => [...some, each])], [[]])
  const sounding = (kind: ChordKind) => qualityIntervals(kind).map(({ semitones }) => semitones)
  const changed = new Set<string>()
  for (const triad of TRIADS)
    for (const size of BUILT_SIZES)
      for (const seventh of SEVENTHS)
        for (const added of subsets(ADDED_TONES))
          for (const alterations of [[], ...ALTERATIONS.map((each) => [each])]) {
            const parts = fitParts({ triad, size, seventh, added, alterations })
            const suffix = partsSuffix(parts)
            const read = readQualitySuffix(suffix)
            if (!read || sounding(read).join() !== sounding(parts).join()) changed.add(suffix)
          }
  expect([...changed]).toEqual([])
})
