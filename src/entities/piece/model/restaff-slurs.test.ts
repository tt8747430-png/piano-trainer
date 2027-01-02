import { expect, it } from 'vitest'
import { readDraft, type Draft } from './draft'
import { restaffed } from './restaff'

type PlaceOf = Parameters<typeof restaffed>[1]

const draft: Draft = {
  ...readDraft({
    key: 'C',
    meter: '4/4',
    tempo: 80,
    pattern: 'r1',
    lines: ['{verse} C'],
    staves: [{ notes: 'C5/4' }, { notes: 'C4/4' }, { notes: 'C3/4' }],
  }),
  spans: [{ kind: 'slur', layer: 'staff1', from: 0, to: 1, endsOn: 'below' }],
}
const spansAfter = (placeOf: PlaceOf) => restaffed(draft, placeOf).spans

it.each<[string, PlaceOf, unknown[]]>([
  [
    'the staff above goes',
    (place) => (place === 0 ? null : place - 1),
    [{ kind: 'slur', layer: 'staff0', from: 0, to: 1, endsOn: 'below' }],
  ],
  [
    'its two staves change places',
    (place) => [0, 2, 1][place] ?? null,
    [{ kind: 'slur', layer: 'staff2', from: 0, to: 1, endsOn: 'above' }],
  ],
  ['the staff it ends on goes', (place) => (place === 2 ? null : place), []],
  ['its staves come apart', (place) => [1, 0, 2][place] ?? null, []],
])('a slur between two staves when %s', (_when, placeOf, spans) => {
  expect(spansAfter(placeOf)).toEqual(spans)
})
