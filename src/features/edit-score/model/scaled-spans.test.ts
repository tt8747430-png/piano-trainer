import { expect, it } from 'vitest'
import { TICKS_PER_BEAT } from '@piano/music'
import { readDraft, type Draft } from '@/entities/piece'
import type { DurationScale } from './scale'
import { createEditorStore } from './store'

const BEAT = TICKS_PER_BEAT
const DRAFT: Draft = {
  ...readDraft({
    key: 'C',
    meter: '4/4',
    tempo: 80,
    pattern: 'r1',
    lines: ['{verse} C C'],
    hands: { rh: 'C5/1 r/1[p] E5/1 F5/1 | G5/1 A5/1 r/2', lh: 'C3/4 | C3/4' },
  }),
  spans: [
    { kind: 'slur', layer: 'rh', from: 0, to: 2 * BEAT },
    { kind: 'hairpin', form: 'cresc', layer: 'rh', from: 0, to: 3 * BEAT },
    { kind: 'slur', layer: 'rh', from: 4 * BEAT, to: 5 * BEAT },
  ],
}

function scaled(by: DurationScale, to: number) {
  const store = createEditorStore(DRAFT, () => undefined)
  store.dispatch({ type: 'place', tick: 0, layer: 'rh' })
  store.dispatch({ type: 'place', tick: to * BEAT, layer: 'rh', extend: true })
  store.dispatch({ type: 'scale', by })
  const { spans, rests } = store.getState().draft
  return [
    ...spans.map((span) => `${span.kind} ${span.from / BEAT}-${span.to / BEAT}`).sort(),
    ...rests.map((rest) => `rest ${rest.startTick / BEAT}+${rest.durationTicks / BEAT}`),
  ]
}

it.each<[string, DurationScale, number, string[]]>([
  ['doubled', 2, 2, ['hairpin 0-6', 'slur 0-4', 'rest 2+2']],
  ['halved', 0.5, 2, ['hairpin 0-1.5', 'slur 0-1', 'slur 4-5', 'rest 0.5+0.5']],
  [
    'halved with the note after them',
    0.5,
    3,
    ['hairpin 0-1.5', 'slur 0-1', 'slur 4-5', 'rest 0.5+0.5'],
  ],
])(
  'slurs, hairpins and signed rests keep to their notes when these are %s',
  (_how, by, to, all) => {
    expect(scaled(by, to)).toEqual(all)
  },
)

it('ends a held note where a halved note of its voice strikes the same key', () => {
  const plain = readDraft({
    key: 'C',
    meter: '4/4',
    tempo: 80,
    pattern: 'r1',
    lines: ['{verse} C'],
    hands: { rh: 'C5/1 D5/1 C5/1 r/1', lh: 'C3/4' },
  })
  const held = plain.hands.rh.map((n) =>
    n.startTick === 0 ? { ...n, durationTicks: 2 * BEAT } : n,
  )
  const store = createEditorStore(
    { ...plain, hands: { ...plain.hands, rh: held } },
    () => undefined,
  )
  store.dispatch({ type: 'place', tick: BEAT, layer: 'rh' })
  store.dispatch({ type: 'place', tick: 2 * BEAT, layer: 'rh', extend: true })
  store.dispatch({ type: 'scale', by: 0.5 })
  expect(
    store.getState().draft.hands.rh.map((n) => [n.startTick / BEAT, n.durationTicks / BEAT]),
  ).toEqual([
    [0, 1.5],
    [1, 0.5],
    [1.5, 0.5],
  ])
})

it('leaves one slur where two come to lie between the same notes', () => {
  const draft = readDraft({
    key: 'C',
    meter: '4/4',
    tempo: 80,
    pattern: 'r1',
    lines: ['{verse} C C'],
    hands: { rh: 'C5/1 D5/1 E5/1 F5/1 | G5/1 A5/1 B5/1 C6/1', lh: 'C3/4 | C3/4' },
  })
  const store = createEditorStore(
    {
      ...draft,
      spans: [
        { kind: 'slur', layer: 'rh', from: 2 * BEAT, to: 3 * BEAT },
        { kind: 'slur', layer: 'rh', from: 4 * BEAT, to: 6 * BEAT },
      ],
    },
    () => undefined,
  )
  store.dispatch({ type: 'place', tick: 0, layer: 'rh' })
  store.dispatch({ type: 'place', tick: 3 * BEAT, layer: 'rh', extend: true })
  store.dispatch({ type: 'scale', by: 2 })
  expect(store.getState().draft.spans.map(({ from, to }) => [from / BEAT, to / BEAT])).toEqual([
    [4, 6],
  ])
})
