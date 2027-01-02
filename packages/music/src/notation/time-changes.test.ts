import { expect, it } from 'vitest'
import { C_MAJOR, beatsPerBar, TICKS_PER_BEAT, type Meter } from '@piano/music'
import { scoreToMei } from './mei'
import { notate } from './notate'
import type { TimedMusic } from './types'

const printed = (first: Meter, second: Meter, openAt?: number) => {
  const beats = beatsPerBar(first)
  const bars: TimedMusic['bars'] = [
    { startTick: 0, beats },
    { startTick: beats * TICKS_PER_BEAT, beats: beatsPerBar(second), meter: second },
  ]
  const mei = scoreToMei(
    notate({
      key: C_MAJOR,
      meter: first,
      bars: bars.map((bar, at) =>
        at === openAt ? { ...bar, meterChange: { meter: bar.meter ?? first, hidden: 'x' } } : bar,
      ),
      notes: [],
      chords: [],
    }),
  )
  return [...mei.matchAll(/meter\.count="([^"]+)" meter\.unit="(\d+)"/g)]
    .map(([, count, unit]) => `${count}/${unit}`)
    .join(' ')
}

it.each<[Meter, Meter, string]>([
  ['2+3/8', '3+2/8', '2+3/8 3+2/8'],
  ['5/8', '2+3/8', '5/8 2+3/8'],
  ['4/4', '3/4', '4/4 3/4'],
  ['3+2/8', '3+2/8', '3+2/8'],
])('%s to %s prints %s', (first, second, expected) => {
  expect(printed(first, second)).toBe(expected)
})

it.each<[Meter, Meter, string]>([
  ['6/8', '4/4', '0/8 4/4'],
  ['4/4', '3/8', '4/4 0/8'],
  ['3/2', '4/4', '0/2 4/4'],
])('an X for the time signature from %s to %s keeps the beat unit', (first, second, expected) => {
  const at = expected.startsWith('0') ? 0 : 1
  expect(printed(first, second, at)).toBe(expected)
})
