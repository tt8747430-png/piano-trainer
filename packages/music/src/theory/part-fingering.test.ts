import { describe, expect, it } from 'vitest'
import { fingerPart } from './part-fingering'
import { midi } from './pitch'
import { TICKS_PER_BEAT } from './time'

const EIGHTH = TICKS_PER_BEAT / 2

const together = (keys: readonly number[], start = 0) =>
  keys.map((key) => ({ key: midi(key), start, end: start + EIGHTH }))

describe('fingerPart', () => {
  it('gives the left hand its fifth finger on the lower note of a fifth', () => {
    expect(fingerPart(together([48, 55]), 'lh')[0]).toBeGreaterThan(2)
  })

  it('gives the left hand its thumb on the upper note of a fifth', () => {
    expect(fingerPart(together([48, 55]), 'lh')[1]).toBe(1)
  })

  it('numbers every two-note chord toward the thumb in the left hand', () => {
    for (let low = 36; low < 60; low += 1)
      for (let gap = 1; gap <= 12; gap += 1) {
        const [lower = 0, upper = 0] = fingerPart(together([low, low + gap]), 'lh')
        expect(lower, `${low}+${gap}`).toBeGreaterThan(upper)
      }
  })

  it('numbers every two-note chord away from the thumb in the right hand', () => {
    for (let low = 55; low < 80; low += 1)
      for (let gap = 1; gap <= 12; gap += 1) {
        const [lower = 0, upper = 0] = fingerPart(together([low, low + gap]), 'rh')
        expect(lower, `${low}+${gap}`).toBeLessThan(upper)
      }
  })

  it('keeps the order through a run of dyads in either hand', () => {
    const run = [0, 2, 4, 5, 7].flatMap((step, i) => together([48 + step, 52 + step], i * EIGHTH))
    const lh = fingerPart(run, 'lh')
    for (let i = 0; i < lh.length; i += 2) expect(lh[i] ?? 0).toBeGreaterThan(lh[i + 1] ?? 0)
    const rh = fingerPart(
      run.map((note) => ({ ...note, key: midi(note.key + 12) })),
      'rh',
    )
    for (let i = 0; i < rh.length; i += 2) expect(rh[i] ?? 0).toBeLessThan(rh[i + 1] ?? 0)
  })

  const line = (keys: readonly number[], hand: 'rh' | 'lh') =>
    fingerPart(
      keys.map((key, i) => ({ key: midi(key), start: i * EIGHTH, end: (i + 1) * EIGHTH })),
      hand,
    ).join('')

  it('turns the thumb under after the third finger in a C major scale', () => {
    expect(line([60, 62, 64, 65, 67, 69, 71, 72], 'rh')).toBe('12312345')
  })

  it('opens the left hand over a spread chord, with the little finger on the bass', () => {
    expect(line([43, 50, 59, 50], 'lh')).toMatch(/^521/)
  })

  it('keeps an Alberti bass in one place of the hand', () => {
    const fingers = line([48, 55, 52, 55, 48, 55, 52, 55], 'lh')
    expect(fingers.slice(0, 4)).toBe(fingers.slice(4))
    expect(fingers).toMatch(/^51[23]1/)
  })

  it('never puts one finger on two keys, or crosses fingers inside a chord', () => {
    for (const hand of ['rh', 'lh'] as const) {
      const chords = [
        [60, 64, 67],
        [59, 62, 67],
        [60, 65, 69],
        [59, 62, 65, 67],
      ]
      const notes = chords.flatMap((keys, i) => together(keys, i * EIGHTH))
      const fingers = fingerPart(notes, hand)
      let at = 0
      for (const keys of chords) {
        const own = fingers.slice(at, at + keys.length)
        at += keys.length
        const fromThumb = hand === 'rh' ? own : own.toReversed()
        expect(fromThumb).toEqual([...new Set(fromThumb)].sort())
      }
    }
  })

  it.each([
    ['lh', [43, 48, 43, 43, 45, 43, 50, 43], '52554515'],
    ['rh', [62, 69, 66, 62, 67, 64, 69, 62], '15314251'],
  ] as const)(
    'keeps the %s in one position while it never leaves five keys',
    (hand, keys, fingers) => {
      expect(line(keys, hand)).toEqual(fingers)
    },
  )

  it.each([
    ['lh', 5, [54, 54, 59, 54, 58], '55253'],
    ['rh', 3, [66, 62, 64, 62, 67], '31214'],
    ['rh', 1, [61, 65, 68, 66, 61, 63], '135412'],
  ] as const)(
    'keeps the %s over the five keys its written finger %i puts it on',
    (hand, finger, keys, fingers) => {
      const notes = keys.flatMap((key, i) => together([key], i * EIGHTH))
      const written = notes.map((note, i) => (i === 0 ? { ...note, finger } : note))
      expect(fingerPart(written, hand).join('')).toBe(fingers)
    },
  )

  it('keeps the fingers of a chord struck again', () => {
    for (const keys of [
      [61, 65, 68],
      [37, 49],
      [60, 64, 67, 72],
    ])
      for (const hand of ['rh', 'lh'] as const) {
        const after = hand === 'rh' ? [63, 66, 70] : [36, 48]
        const notes = [keys, keys, keys, after].flatMap((each, i) => together(each, i * EIGHTH))
        const fingers = fingerPart(notes, hand)
        const [first, second, third] = [0, 1, 2].map((i) =>
          fingers.slice(i * keys.length, (i + 1) * keys.length),
        )
        expect(second).toEqual(first)
        expect(third).toEqual(first)
      }
  })

  it('plays triads as the books do, 1-3-5 in root position, among other chords too', () => {
    const chords = [
      [57, 60, 64],
      [55, 60, 64],
      [55, 59, 62],
      [55, 59, 64],
      [61, 65, 68],
    ]
    const notes = chords.flatMap((keys, i) => together(keys, i * EIGHTH))
    expect(fingerPart(notes, 'rh').join('')).toBe('135135135125135')
    expect(fingerPart(notes, 'lh').join('')).toBe('531521531531531')
  })

  it('leaves a written finger as it is and fingers the rest around it', () => {
    const notes = together([60]).concat(together([62], EIGHTH), together([64], 2 * EIGHTH))
    const written = notes.map((note, i) => (i === 1 ? { ...note, finger: 3 as const } : note))
    expect(fingerPart(written, 'rh')).toEqual([2, 3, 4])
  })

  it('moves the hand over a wide leap and plays the line after it in one position', () => {
    const line = [74, 67, 69, 71, 72, 74, 67, 67, 76, 72, 74, 76, 78, 79, 67, 67]
    const played = line.flatMap((key, i) => together([key], i * EIGHTH))
    expect(fingerPart(played, 'rh')).toEqual([5, 1, 2, 3, 4, 5, 1, 1, 3, 1, 2, 3, 4, 5, 1, 1])
  })

  it('gives the note after a chord a finger of its own, not one that slides from inside the chord', () => {
    const played = [
      together([55, 59, 62]),
      ...[57, 59, 60, 59].map((key, i) => together([key], (i + 1) * EIGHTH)),
    ]
    expect(fingerPart(played.flat(), 'lh').slice(0, 4)).toEqual([5, 3, 1, 4])
  })
})
