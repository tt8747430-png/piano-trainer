import { describe, expect, it } from 'vitest'
import { readDraft } from '@/entities/piece'
import { midi, TICKS_PER_BEAT, type PedalEvent } from '@piano/music'
import { writeTake } from './take-edits'

const beat = (n: number) => (n - 1) * TICKS_PER_BEAT
const at = (n: number, kind: PedalEvent['kind']): PedalEvent => ({ tick: beat(n), kind })

const draft = (pedal: readonly PedalEvent[]) => ({
  ...readDraft({
    key: 'C',
    meter: '4/4',
    tempo: 80,
    pattern: 'r1',
    lines: ['{verse} C C C C'],
    hands: { rh: 'C5/4 | C5/4 | C5/4 | C5/4', lh: 'C3/4 | C3/4 | C3/4 | C3/4' },
  }),
  pedal: [...pedal],
})
const bar = {
  layer: 'rh',
  notes: [{ midi: midi(72), startTick: 0, durationTicks: 4 * TICKS_PER_BEAT }],
} as const
const PRESSED_TO_THE_END = [at(1, 'down'), at(6, 'up')]

describe('the pedal of a recording', () => {
  it('is lifted at the last bar line when it was held past it', () => {
    expect(writeTake(draft([]), beat(5), [bar], PRESSED_TO_THE_END).pedal).toEqual([
      at(5, 'down'),
      at(9, 'up'),
    ])
  })

  it('takes the place of the pedal in its bars, and leaves the one on each side whole', () => {
    const before = [at(3, 'down'), at(7, 'up'), at(10, 'down'), at(12, 'up')]
    const { pedal } = writeTake(draft(before), beat(5), [bar], [at(2, 'down'), at(3, 'up')])
    expect(pedal).toEqual([
      at(3, 'down'),
      at(5, 'up'),
      at(6, 'down'),
      at(7, 'up'),
      at(10, 'down'),
      at(12, 'up'),
    ])
  })
})
