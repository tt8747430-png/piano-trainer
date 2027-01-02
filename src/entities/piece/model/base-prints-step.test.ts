import { expect, it } from 'vitest'
import { basePrintsNamed, linePrintsListBars } from './base-prints-step'

const prints = { 1: 'a1', 2: 'b2' }

it('carries the prints of the music each version is based on to their new name', () => {
  expect(
    basePrintsNamed({
      songVersions: {
        house: { list: [], next: 2, madeOn: { original: prints } },
        minuet: { list: [], next: 1 },
      },
      versions: { house: {} },
      versionsMadeOn: { house: prints },
      songs: [],
    }),
  ).toEqual({
    songVersions: {
      house: { list: [], next: 2, basePrints: { original: prints } },
      minuet: { list: [], next: 1 },
    },
    versions: { house: {} },
    versionBasePrints: { house: prints },
    songs: [],
  })
})

it('lists the prints of each line, the line known only as a whole', () => {
  const flow = (lines: readonly unknown[]) => ({ f1: { lines, staves: [['a1', 'b2']] } })
  const saved = (lines: readonly unknown[]) => ({
    songVersions: {
      house: { list: [], next: 2, basePrints: { original: flow(lines) } },
      minuet: { list: [], next: 1 },
    },
    versionBasePrints: { house: flow(lines) },
    songs: [],
  })
  expect(linePrintsListBars(saved(['c3', 'd4']))).toEqual(saved([['c3'], ['d4']]))
  expect(linePrintsListBars({ songs: [] })).toEqual({ songs: [] })
})

it('leaves a save it cannot read as it is', () => {
  expect(basePrintsNamed('broken')).toBe('broken')
  expect(linePrintsListBars('broken')).toBe('broken')
})
