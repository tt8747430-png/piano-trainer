import { expect, it } from 'vitest'
import { C_MAJOR, beatsPerBar, TICKS_PER_BEAT, type Meter } from '@piano/music'
import { scoreToMei } from './mei'
import { notate } from './notate'

const printed = (first: Meter, second: Meter) => {
  const beats = beatsPerBar(first)
  const mei = scoreToMei(
    notate({
      key: C_MAJOR,
      meter: first,
      bars: [
        { startTick: 0, beats },
        { startTick: beats * TICKS_PER_BEAT, beats: beatsPerBar(second), meter: second },
      ],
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
