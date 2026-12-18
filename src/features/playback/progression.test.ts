import { describe, expect, it } from 'vitest'
import { catalogPatterns, defaultPattern } from '@/entities/pattern'
import { parseKey, parseNumerals } from '@/shared/lib/music'
import { arrangeProgression } from './progression'

const numerals = parseNumerals('I-V-vi-IV') ?? []
const key = parseKey('C')
if (!key) throw new Error('no key')

describe('a progression played', () => {
  it('sounds as it did before the engines were joined', () => {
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
    expect(
      performance.notes.map((note) => [note.midi, note.startTick, note.durationTicks, note.hand]),
    ).toMatchSnapshot()
  })
})
