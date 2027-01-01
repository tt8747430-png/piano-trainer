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

it('leaves a bar a note is held into as it is', () => {
  const draft = readDraft({
    key: 'C',
    meter: '4/4',
    tempo: 80,
    pattern: 'r1',
    lines: ['{verse} C C C'],
    hands: { rh: 'C5/6 | r/2 | r/4', lh: 'C3/4 | C3/4 | C3/4' },
  })
  const { rh } = fillSlashes(draft, 'rh', { from: 0, to: 2 }).hands
  const slashes = rh.filter((n) => n.marks?.slash)
  expect(slashes.map((n) => n.startTick / TICKS_PER_BEAT)).toEqual([8, 9, 10, 11])
})
