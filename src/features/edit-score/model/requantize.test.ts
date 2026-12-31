import { expect, it } from 'vitest'
import { TICKS_PER_BEAT } from '@piano/music'
import { readDraft, writeDraft } from '@/entities/piece'
import { requantized } from './grid'

const EIGHTH = TICKS_PER_BEAT / 2

it.each([
  ['C5/.5 D5/.25 E5/.25 F5/1 r/2', 'C5/.5 D5/.5 E5+F5/1'],
  ['C5/1 D5/.75 E5/.25 F5/2', 'C5/1 D5/1 E5+F5/2'],
  ['C5/.75 D5/1.25 r/2', 'C5/1 D5/1'],
])('writes %s to the eighth as one line of chords', (before, after) => {
  const draft = readDraft({
    key: 'C',
    meter: '4/4',
    tempo: 80,
    pattern: 'r1',
    lines: ['{verse} C'],
    hands: { rh: before, lh: 'r/4' },
  })
  const next = requantized(draft, 'rh', { from: 0, to: 4 * TICKS_PER_BEAT }, EIGHTH)
  expect(writeDraft(next).hands?.rh).toBe(after)
})
