import { describe, expect, it } from 'vitest'
import { hear, levelOf, NOTHING_HEARD, type Hearing } from './hear-notes'
import { midi, type Midi } from './pitch'

const A4 = midi(69)
const C5 = midi(72)

const onsets = (readings: readonly (readonly [Midi | null, number])[]) => {
  let hearing: Hearing = NOTHING_HEARD
  const heard: Midi[] = []
  for (const [reading, level] of readings) {
    const next = hear(hearing, reading, level)
    hearing = next.hearing
    if (next.onset !== null) heard.push(next.onset)
  }
  return heard
}

describe('hear', () => {
  it('counts a note once it holds two readings, and only once while it sounds', () => {
    expect(onsets([[A4, 0.2]])).toEqual([])
    expect(
      onsets([
        [A4, 0.2],
        [A4, 0.18],
        [A4, 0.15],
      ]),
    ).toEqual([A4])
  })

  it('counts a new note as soon as it holds', () => {
    expect(
      onsets([
        [A4, 0.2],
        [A4, 0.2],
        [C5, 0.2],
        [C5, 0.2],
      ]),
    ).toEqual([A4, C5])
  })

  it('counts the same note again after a silence, once it holds again', () => {
    const struck: readonly (readonly [Midi | null, number])[] = [
      [A4, 0.2],
      [A4, 0.2],
      [null, 0.001],
      [A4, 0.2],
    ]
    expect(onsets(struck)).toEqual([A4])
    expect(onsets([...struck, [A4, 0.2]])).toEqual([A4, A4])
  })

  it('counts the same note again when it is struck while still sounding', () => {
    expect(
      onsets([
        [A4, 0.2],
        [A4, 0.2],
        [A4, 0.1],
        [A4, 0.05],
        [A4, 0.12],
      ]),
    ).toEqual([A4, A4])
  })

  it('counts a louder strike once while its sound still fills the window', () => {
    for (const first of [A4, null])
      expect(
        onsets([
          [A4, 0.2],
          [A4, 0.2],
          [A4, 0.05],
          [A4, 0.16],
          [first, 0.42],
          [A4, 0.5],
          [A4, 0.45],
        ]),
      ).toEqual([A4, A4])
  })

  it('keeps a sounding note through a loud reading it cannot name', () => {
    expect(
      onsets([
        [A4, 0.2],
        [A4, 0.2],
        [null, 0.15],
        [A4, 0.14],
        [A4, 0.13],
      ]),
    ).toEqual([A4])
  })
})

describe('levelOf', () => {
  it('is the root mean square of the samples', () => {
    expect(levelOf(new Float32Array([0.5, -0.5, 0.5, -0.5]))).toBeCloseTo(0.5)
    expect(levelOf(new Float32Array([]))).toBe(0)
  })
})
