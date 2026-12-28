import { describe, expect, it } from 'vitest'
import { harmonicFunction } from './harmony'
import { numeralsLine, type Numeral } from './numerals'
import { randomProgression } from './progression-random'
import { keyNamed } from './testing'

const KEYS = ['C', 'F#', 'Eb', 'Am', 'Bbm', 'D dorian']
const SEEDS = Array.from({ length: 40 }, (_, seed) => seed + 1)

const seeded = (seed: number) => {
  let state = seed
  return () => {
    state = (state * 1103515245 + 12345) % 2147483648
    return state / 2147483648
  }
}

const drawn = (key: string, bars: number): Numeral[][] =>
  SEEDS.map((seed) => randomProgression(keyNamed(key), bars, seeded(seed)))

describe('a random progression', () => {
  it.each([
    ['C', 0, ''],
    ['C', 1, 'I'],
    ['C', 2, 'I – V'],
    ['Am', 1, 'i'],
    ['Am', 2, 'i – V'],
  ])('in %s of %i bars is always "%s"', (key, bars, line) => {
    expect(new Set(drawn(key, bars).map(numeralsLine))).toEqual(new Set([line]))
  })

  it.each([
    ['C', 'I – ii – V – I', 'I – IV – V – I', 'I – vi – V – I', 'I – iii – V – I'],
    ['Am', 'i – ii° – V – i', 'i – iv – V – i', 'i – VI – V – i', 'i – III – V – i'],
  ])(
    'in %s of four bars has one chord between home and the dominant, never the vii°',
    (key, ...lines) => {
      expect([...new Set(drawn(key, 4).map(numeralsLine))].sort()).toEqual([...lines].sort())
    },
  )

  it.each(KEYS)('in %s starts at home and ends with the dominant and home', (key) => {
    for (const line of drawn(key, 8)) {
      expect(line).toHaveLength(8)
      expect([0, 6, 7].map((at) => line[at]?.degree)).toEqual([0, 4, 0])
    }
  })

  it.each(KEYS)(
    'in %s never repeats a chord, or goes from the dominant to a subdominant',
    (key) => {
      const { minor } = keyNamed(key)
      const moves = drawn(key, 8).flatMap((line) =>
        line.slice(1).map((to, at) => [line[at], to] as const),
      )
      for (const [from, to] of moves) {
        expect(from).not.toEqual(to)
        if (from && harmonicFunction(from, minor) === 'dominant')
          expect(harmonicFunction(to, minor)).toBe('tonic')
      }
    },
  )
})
