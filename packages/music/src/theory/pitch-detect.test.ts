import { expect, it } from 'vitest'
import { detectPitchSoon, nearestNote } from './pitch-detect'

const RATES = [44_100, 48_000]

const stringOf = (key: number, sampleRate: number, silent = 0) => {
  const frequency = 440 * 2 ** ((key - 69) / 12)
  return Float32Array.from({ length: 4096 }, (_, at) =>
    at < silent
      ? 0
      : [1, 2, 3, 4, 5, 6].reduce(
          (sum, part) =>
            sum + (0.2 * Math.sin((2 * Math.PI * frequency * part * at) / sampleRate)) / part,
          0,
        ),
  )
}
const heard = (samples: Float32Array, sampleRate: number) =>
  nearestNote(detectPitchSoon(samples, sampleRate) ?? 0)

it.each(RATES)('hears every key from the lowest A up at %s Hz', (rate) => {
  const keys = Array.from({ length: 64 }, (_, at) => 21 + at)
  expect(keys.map((key) => heard(stringOf(key, rate), rate))).toEqual(keys)
})

it('hears a note from its newest half, before the whole window is full', () => {
  expect(heard(stringOf(60, 48_000, 2048), 48_000)).toBe(60)
})
