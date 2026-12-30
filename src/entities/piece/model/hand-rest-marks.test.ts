import { expect, it } from 'vitest'
import { TICKS_PER_BEAT } from '@piano/music'
import { readDraft, writeDraft, type Draft, type DraftRest } from './draft'

const EMPTY = readDraft({
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C C'],
  hands: { rh: 'C5/1 D5/1 v2:E4/2@3 | r/4', lh: 'C3/4 | C3/4' },
})
const rest = (from: number, beats: number, voice?: 2 | 3): DraftRest => ({
  layer: 'rh',
  startTick: from * TICKS_PER_BEAT,
  durationTicks: beats * TICKS_PER_BEAT,
  marks: { dynamic: 'p' },
  ...(voice === undefined ? {} : { voice }),
})

it.each<[string, DraftRest]>([
  ['after the last note of its bar', rest(2, 2)],
  ['on an empty bar', rest(4, 4)],
  ['in the second voice, before its notes', rest(0, 2, 2)],
  ['in a voice with no notes, where the first voice plays', rest(1, 1, 3)],
  ['in the second voice of an empty bar', rest(4, 4, 2)],
])('keeps a sign on a rest of a hand %s when the song is saved', (_where, marked) => {
  const draft: Draft = { ...EMPTY, rests: [marked] }
  const again = readDraft(writeDraft(draft))
  expect(again.rests).toEqual([marked])
  expect(writeDraft({ ...again, rests: [] })).toEqual(writeDraft(EMPTY))
})
