import { expect, it } from 'vitest'
import { note, pitchClass, type Midi } from '@piano/music'
import { CADENCE_LEVEL, cadenceIn, voiceCadence } from './cadences'

const EVERY = [false, true].flatMap((minor) => {
  const key = { tonic: note('C'), minor }
  return (['authentic', ...CADENCE_LEVEL.all.cadences] as const)
    .filter((cadence) => cadenceIn(cadence, key))
    .map((cadence) => ({ key, cadence }))
})

const PERFECT = new Set([0, 7])

function parallels(from: readonly Midi[], to: readonly Midi[]): string[] {
  return from.flatMap((low, i) =>
    from.slice(i + 1).flatMap((high, n) => {
      const j = i + 1 + n
      const [nextLow, nextHigh] = [to[i], to[j]]
      if (nextLow === undefined || nextHigh === undefined || low === nextLow) return []
      const was = pitchClass(high - low)
      return PERFECT.has(was) && was === pitchClass(nextHigh - nextLow) ? [`${i}-${j}`] : []
    }),
  )
}

it('moves no two voices of a cadence in parallel fifths or octaves', () => {
  const found = EVERY.flatMap(({ key, cadence }) => {
    const [first, last] = voiceCadence(cadence, key).chords
    const keys = (chord: typeof first) => chord.keys.map(({ midi }) => midi)
    return parallels(keys(first), keys(last)).map(
      (at) => `${cadence} ${key.minor ? 'minor' : 'major'} ${at}`,
    )
  })
  expect(found).toEqual([])
})
