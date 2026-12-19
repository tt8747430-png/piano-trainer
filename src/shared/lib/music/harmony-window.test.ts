import { describe, expect, it } from 'vitest'
import { harmonyIn, type SoundingNote } from './harmony-window'
import { midi } from './pitch'
import { TICKS_PER_BEAT } from './time'

const SIXTEENTH = TICKS_PER_BEAT / 4
const played = (keys: number[], each = SIXTEENTH): SoundingNote[] =>
  keys.map((key, i) => ({ midi: midi(key), start: i * each, duration: each }))
const window = { from: 0, to: TICKS_PER_BEAT }

describe('the harmony of a stretch of music', () => {
  it('hears an Alberti bass as its chord: C G E G is C', () => {
    expect(harmonyIn(played([48, 55, 52, 55]), window)?.symbol).toBe('C')
  })

  it('drops a short passing tone when the rest is a plain chord: C E G and a D is C', () => {
    const notes: SoundingNote[] = [
      ...[48, 52, 55].map((key) => ({ midi: midi(key), start: 0, duration: TICKS_PER_BEAT })),
      { midi: midi(62), start: 0, duration: SIXTEENTH },
    ]
    expect(harmonyIn(notes, window)?.symbol).toBe('C')
  })

  it('keeps a held added tone: C E G D all through is Cadd9', () => {
    const notes = [48, 52, 55, 62].map((key) => ({
      midi: midi(key),
      start: 0,
      duration: TICKS_PER_BEAT,
    }))
    expect(harmonyIn(notes, window)?.symbol).toBe('Cadd9')
  })

  it('hears nothing in silence', () => {
    expect(harmonyIn([], window)).toBeUndefined()
  })
})
