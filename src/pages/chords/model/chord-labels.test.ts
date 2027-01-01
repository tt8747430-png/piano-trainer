import { expect, it } from 'vitest'
import {
  CHORD_PARTS,
  HANDS,
  INVERSIONS,
  note,
  noteParam,
  VOICINGS,
  type ChordQuality,
} from '@piano/music'
import { partsParams, qualityParams } from '@/shared/lib'
import { chordMarks } from './chord-labels'
import { changedView, viewChord, type ChordView } from './chord-view'

const C7: ChordView = {
  root: noteParam(note('C')),
  ...qualityParams('d7'),
  voicing: 'close',
  inversion: 0,
  hands: 'rh',
}

const labelled = (view: ChordView) => {
  const { placed, fingers } = viewChord(view)
  return [...chordMarks(placed, fingers, 'intervals').values()].flatMap(({ text }) =>
    text === undefined ? [] : [text],
  )
}

const LABELLED: readonly [string, ChordQuality, readonly string[]][] = [
  ['C7', 'd7', ['M3', 'm3', 'm3']],
  ['C7♯5', 's5', ['M3', 'M3', 'd3']],
  ['C7♯9', 's9', ['m3', 'm3', 'A3']],
]

it.each(LABELLED)('names the intervals between the keys of %s', (_, quality, named) => {
  expect(labelled({ ...C7, ...qualityParams(quality) })).toEqual(named)
})

it('leaves no interval of any chord without a name', () => {
  const views = CHORD_PARTS.flatMap((parts) =>
    VOICINGS.flatMap((voicing) =>
      INVERSIONS.flatMap((inversion) =>
        HANDS.map((hands) => changedView(C7, { ...partsParams(parts), voicing, inversion, hands })),
      ),
    ),
  )
  const unnamed = views.filter((view) => labelled(view).includes(''))
  expect([...new Set(unnamed.map((view) => viewChord(view).symbol))]).toEqual([])
})
