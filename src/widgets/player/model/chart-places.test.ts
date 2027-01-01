import { expect, it } from 'vitest'
import { lineSheet, type ChordSheet } from '@piano/music/arrangement'
import { note, type Letter } from '@piano/music'
import { chordBefore, nextPlace } from './chart-places'

const C = { root: note('C'), quality: 'maj' } as const
const section = (chords: number) =>
  lineSheet(
    Array.from({ length: chords }, () => C),
    { tonic: note('C'), minor: false },
    '4/4',
  )
const sheet: ChordSheet = {
  ...section(1),
  sections: [2, 0, 3].flatMap((chords) => section(chords).sections),
}

it.each([
  ['inside its section', { section: 0, index: 0 }, 1, { section: 0, index: 1 }],
  ['on into the next section', { section: 0, index: 1 }, 1, { section: 1, index: 0 }],
  ['back to the end of an empty section', { section: 2, index: 0 }, -1, { section: 1, index: 0 }],
  ['nowhere before the first chord', { section: 0, index: 0 }, -1, null],
  ['nowhere after the last chord', { section: 2, index: 2 }, 1, null],
] as const)('a chord moves %s', (_, from, step, to) => {
  expect(nextPlace(sheet, from, step)).toEqual(to)
})

it('the chord before is the one a new or chosen chord follows, across sections', () => {
  const named = (root: Letter) => ({ root: note(root), quality: 'maj' }) as const
  const line = (...roots: Letter[]) =>
    lineSheet(roots.map(named), { tonic: note('C'), minor: false }, '4/4')
  const song: ChordSheet = {
    ...line('C'),
    sections: [line('C', 'F'), line('G')].flatMap((each) => each.sections),
  }
  expect(chordBefore(song, null)?.root).toEqual(note('G'))
  expect(chordBefore(song, { section: 1, index: 0 })?.root).toEqual(note('F'))
  expect(chordBefore(song, { section: 0, index: 0 })).toBeUndefined()
})
