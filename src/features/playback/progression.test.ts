import { describe, expect, it } from 'vitest'
import { catalogPatterns, defaultPattern } from '@/entities/pattern'
import { parseKey, parseNumerals, TICKS_PER_BEAT } from '@piano/music'
import { arrangeProgression } from './progression'

const numerals = parseNumerals('I-V-vi-IV') ?? []
const BAR = 4 * TICKS_PER_BEAT
const key = parseKey('C')
if (!key) throw new Error('no key')

describe('a progression played', () => {
  it('plays each chord for a bar, its root in the left hand and the nearest inversion in the right', () => {
    const performance = arrangeProgression(
      {
        numerals,
        key,
        chordSize: 'triads',
        walk: null,
        pattern: defaultPattern('chords'),
        rh: null,
        lh: null,
        inversion: null,
        nearest: true,
      },
      catalogPatterns,
    )
    const inHand = (hand: 'lh' | 'rh', bar: number) =>
      performance.notes
        .filter((note) => note.hand === hand && note.startTick === bar * BAR)
        .map((note) => note.midi)
    expect(numerals.map((_, bar) => [inHand('lh', bar), inHand('rh', bar)])).toEqual([
      [[36], [60, 64, 67]],
      [[31], [59, 62, 67]],
      [[33], [60, 64, 69]],
      [[41], [60, 65, 69]],
    ])
    expect(performance.notes.every((note) => note.durationTicks === BAR)).toBe(true)
  })
})
