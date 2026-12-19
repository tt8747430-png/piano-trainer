import { describe, expect, it } from 'vitest'
import { note, TICKS_PER_BEAT } from '@/shared/lib/music'
import { scoreToMei } from './mei'
import { notate } from './notate'
import { NOTATION_STYLE, type KeyCancellation } from './beams'
import type { TimedMusic } from './types'

const G_MAJOR = { tonic: note('G'), minor: false }
const changingTo = (tonic: Parameters<typeof note>[0]): TimedMusic => ({
  key: G_MAJOR,
  meter: '4/4',
  bars: [
    { startTick: 0, beats: 4 },
    { startTick: 4 * TICKS_PER_BEAT, beats: 4, key: { tonic: note(tonic), minor: false } },
  ],
  notes: [],
  chords: [],
})

const cancelled = (tonic: Parameters<typeof note>[0], keyCancellation: KeyCancellation) =>
  scoreToMei(notate(changingTo(tonic)), { style: { ...NOTATION_STYLE, keyCancellation } }).includes(
    'keysig.cancelaccid="before"',
  )

describe('cancellation naturals at a key change, as Dorico’s option', () => {
  it('cancels only into a key without sharps or flats, by default', () => {
    expect(cancelled('C', 'toOpen')).toBe(true)
    expect(cancelled('D', 'toOpen')).toBe(false)
  })

  it('cancels at every change, or never', () => {
    expect(cancelled('D', 'always')).toBe(true)
    expect(cancelled('C', 'never')).toBe(false)
  })
})
