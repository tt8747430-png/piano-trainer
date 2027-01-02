import { expect, it } from 'vitest'
import { TICKS_PER_BEAT, type Tick } from '@piano/music'
import { readDraft, writeDraft } from '@/entities/piece'
import { requantized } from './grid'

const EIGHTH = TICKS_PER_BEAT / 2

function written(before: string, meter: '3/4' | '4/4', step: Tick) {
  const beats = meter === '3/4' ? 3 : 4
  const draft = readDraft({
    key: 'C',
    meter,
    tempo: 80,
    pattern: meter === '3/4' ? 'r1-3' : 'r1',
    lines: ['{verse} C'],
    hands: { rh: before, lh: `r/${beats}` },
  })
  const next = requantized(draft, 'rh', { from: 0, to: beats * TICKS_PER_BEAT }, step)
  return writeDraft(next).hands?.rh
}

it.each([
  ['C5/.5 D5/.25 E5/.25 F5/1 r/2', 'C5/.5 D5/.5 E5+F5/1'],
  ['C5/1 D5/.75 E5/.25 F5/2', 'C5/1 D5/1 E5+F5/2'],
  ['C5/.75 D5/1.25 r/2', 'C5/1 D5/1'],
])('writes %s to the eighth as one line of chords', (before, after) => {
  expect(written(before, '4/4', EIGHTH)).toBe(after)
})

it('keeps the last note of a song inside its last bar', () => {
  expect(written('C5/3 D5/.75 E5/.25', '4/4', EIGHTH)).toBe('C5/3 D5/.5 E5/.5')
})

it('holds no note past the end of a song', () => {
  expect(written('C5/3', '3/4', 2 * TICKS_PER_BEAT)).toBe('C5/3')
})

it.each([
  ['on other keys', 'C4/.25', 'E4/.25', 'one two three', ['one‿two', 'three']],
  ['on one key', 'C4/.25', 'C4/.25', 'one two three', ['one‿two', 'three']],
  ['of one word', 'C4/.25', 'E4/.25', 'hel- lo there', ['hello', 'there']],
])('keeps both syllables where two notes %s meet', (_name, first, second, lyrics, sung) => {
  const draft = readDraft({
    key: 'C',
    meter: '4/4',
    tempo: 80,
    pattern: 'r1',
    lines: ['{verse} _'],
    hands: { rh: `r/.25 ${first} ${second} r/.25 G4/3`, lh: 'r/4' },
    lyrics: [lyrics],
  })
  const met = requantized(draft, 'rh', { from: 0, to: 4 * TICKS_PER_BEAT }, TICKS_PER_BEAT / 2)
  const words = (of: typeof met) =>
    of.hands.rh.flatMap((n) => n.lyrics?.flatMap((each) => each?.text ?? []) ?? [])
  expect(words(met)).toEqual(sung)
  expect(words(readDraft(writeDraft(met)))).toEqual(sung)
})
