import { expect, it } from 'vitest'
import { TICKS_PER_BEAT, type Meter } from '@piano/music'
import { readDraft } from '@/entities/piece'
import { fillSlashes } from './slashes'

it.each<[Meter, readonly number[]]>([
  ['4/4', [1, 1, 1, 1]],
  ['2/2', [2, 2]],
  ['6/8', [1, 1]],
  ['12/8', [1, 1, 1, 1]],
])('fills an empty bar of %s with a slash on every beat', (meter, beats) => {
  const draft = readDraft({ key: 'C', meter, tempo: 80, pattern: 'r1', lines: ['{verse} C'] })
  const { rh } = fillSlashes({ ...draft, hands: { rh: [], lh: [] } }, 'rh', {
    from: 0,
    to: 0,
  }).hands
  expect(rh.map((slash) => slash.durationTicks / TICKS_PER_BEAT)).toEqual(beats)
})
