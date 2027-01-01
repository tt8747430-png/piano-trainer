import { expect, it } from 'vitest'
import { TICKS_PER_BEAT } from '@piano/music'
import {
  barsOf,
  ownChoice,
  readDraft,
  writeDraft,
  type Draft,
  type PieceMusic,
} from '@/entities/piece'
import { catalogPatterns } from '@/entities/pattern'
import { accompany } from './accompany'
import { setTime } from './meters'

const song = (rh: string, lh: string, lines = ['{verse} C F'], more = {}): PieceMusic => ({
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines,
  hands: { rh, lh },
  ...more,
})
const rh = (draft: Draft) => writeDraft(draft).hands?.rh
const beats = (draft: Draft) => barsOf(draft).map(({ bar }) => bar.ticks / TICKS_PER_BEAT)

const SUNG = readDraft(
  song('C5/1 D5/1 E5/1 F5/1 | G5/4', 'C3/4 | F3/4', undefined, {
    lyrics: ['one two three four five'],
  }),
)

it.each([0, 1])('changes the time of a song with words at bar %i', (bar) => {
  const next = setTime(SUNG, bar, { meter: '3/4' })
  expect(writeDraft(next).lyrics).toEqual(['one two three four five'])
  expect(next.hands.rh.map((n) => n.midi)).toEqual([72, 74, 76, 77, 79])
})

it('writes an accompaniment into a song with words', () => {
  const choice = ownChoice({ id: 'draft', kind: 'song', title: '', ...writeDraft(SUNG) })
  const next = accompany(SUNG, 4 * TICKS_PER_BEAT, 8 * TICKS_PER_BEAT, choice, catalogPatterns)
  expect(writeDraft(next).lyrics?.[0]).toContain('one two three four')
})

it.each([
  ['three beats into 3/4', 'C5/1 D5/1 E5/1 | G5/4', 3, '3/4', [3, 3, 3], 'C5/1 D5/1 E5/1 | G5/4'],
  ['three beats into 2/4', 'C5/1 D5/1 E5/1 | G5/4', 3, '2/4', [1, 2, 2, 2], 'C5/1 | D5/1 E5/1'],
  ['one beat into 3/4', 'C5/1 | G5/4', 1, '3/4', [1, 3, 3], 'C5/1 | G5/4'],
  ['an empty start', 'r/1 D5/1 E5/1 | G5/4', 3, '3/4', [2, 3, 3], 'D5/1 E5/1 | G5/4'],
] as const)(
  'keeps the notes of a pickup in a new time: %s',
  (_what, notes, ticks, meter, lengths, start) => {
    const draft = readDraft(song(notes, '- | -', [`{verse} C@${ticks} F`]))
    const next = setTime(draft, 0, { meter })
    expect(beats(next)).toEqual(lengths)
    expect(rh(next)?.startsWith(start)).toBe(true)
  },
)
