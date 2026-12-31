import { expect, it } from 'vitest'
import { readDraft } from '@/entities/piece'
import { noteName } from '@piano/music'
import { addIntervals, shiftNotes, type AddedInterval, type IntervalBase } from './notes'

const song = (rh: string) =>
  readDraft({
    key: 'C',
    meter: '4/4',
    tempo: 80,
    pattern: 'r1',
    lines: ['{verse} C'],
    hands: { rh, lh: 'C3/4' },
  })

const said = ({ hands }: ReturnType<typeof song>) =>
  hands.rh.toSorted((a, b) => a.midi - b.midi).map((n) => `${noteName(n.spelled)} ${n.midi}`)

const M3 = { steps: 2, semitones: 4 }
const M2_BELOW = { steps: -1, semitones: -2 }

it.each<[string, string, readonly AddedInterval[], IntervalBase | undefined, readonly string[]]>([
  ['a third of the key', 'C5/4', [{ steps: 2 }], undefined, ['C 72', 'E 76']],
  ['two at once', 'C5/4', [{ steps: 2 }, { steps: 4 }], undefined, ['C 72', 'E 76', 'G 79']],
  ['one below', 'C5/4', [{ steps: 2 }, { steps: -5 }], undefined, ['E 64', 'C 72', 'E 76']],
  ['a major third out of the key', 'E5/4', [M3], undefined, ['E 76', 'G# 80']],
  ['above the top note', 'C5+E5/4', [M3], undefined, ['C 72', 'E 76', 'G# 80']],
  ['above the bottom note', 'D5+A5/4', [M3], 'bottom', ['D 74', 'F# 78', 'A 81']],
  ['below the top note', 'C5+E5/4', [M2_BELOW], 'top', ['C 72', 'D 74', 'E 76']],
])('adds %s', (_, notes, intervals, base, keys) => {
  expect(said(addIntervals(song(notes), 'rh', 0, intervals, base))).toEqual(keys)
})

it('transposes by an exact interval and spells it so, in the key or not', () => {
  const up = shiftNotes(song('C5+E5+G5/4'), 'rh', 0, 3, 2)
  expect(said(up)).toEqual(['E♭ 75', 'G 79', 'B♭ 82'])
})
