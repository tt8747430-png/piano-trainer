import { describe, expect, it } from 'vitest'
import { midi, TICKS_PER_BEAT, type NoteVoice } from '@piano/music'
import { readDraft, type Draft } from '@/entities/piece'
import type { EditorAction } from './state'
import { createEditorStore } from './store'

const BEAT = TICKS_PER_BEAT
const DRAFT: Draft = {
  ...readDraft({
    key: 'C',
    meter: '4/4',
    tempo: 80,
    pattern: 'r1',
    lines: ['{verse} C C'],
    hands: { rh: 'C5/1 D5/1 E5/1 F5/1 | r/4', lh: 'C3/1 D3/1 E3/1 F3/1 | r/4' },
  }),
  spans: [
    { kind: 'slur', layer: 'rh', from: 0, to: BEAT },
    { kind: 'hairpin', form: 'cresc', layer: 'rh', from: 0, to: 2 * BEAT },
    { kind: 'slur', layer: 'lh', from: 2 * BEAT, to: 3 * BEAT },
  ],
}

function moved(chosenBeats: number | null, ...actions: readonly EditorAction[]) {
  const store = createEditorStore(DRAFT, () => undefined)
  store.dispatch({ type: 'place', tick: 0, layer: 'rh' })
  if (chosenBeats !== null)
    store.dispatch({ type: 'place', tick: (chosenBeats - 1) * BEAT, layer: 'rh', extend: true })
  for (const action of actions) store.dispatch(action)
  return store
    .getState()
    .draft.spans.map(
      ({ kind, layer, voice, from }) => `${kind} ${layer} ${voice ?? 1} ${from / BEAT}`,
    )
    .sort()
}

const LEFT = 'slur lh 1 2'
const toVoice = (to: NoteVoice): EditorAction => ({ type: 'changeVoice', to })

describe('slurs and hairpins go with their notes', () => {
  it.each<[string, string[], string[]]>([
    ['into another voice', moved(2, toVoice(2)), ['hairpin rh 2 0', LEFT, 'slur rh 2 0']],
    ['and back again', moved(2, toVoice(2), toVoice(1)), ['hairpin rh 1 0', LEFT, 'slur rh 1 0']],
    ['only when all of them go', moved(1, toVoice(2)), ['hairpin rh 1 0', LEFT, 'slur rh 1 0']],
    [
      'as voices are exchanged',
      moved(null, { type: 'exchangeVoices', pair: [1, 2] }),
      ['hairpin rh 2 0', LEFT, 'slur rh 2 0'],
    ],
    [
      'as the hands are swapped',
      moved(null, { type: 'swapHands' }),
      ['hairpin lh 1 0', 'slur lh 1 0', 'slur rh 1 2'],
    ],
    [
      'to the staff below',
      moved(2, { type: 'moveToStaff', by: 1 }),
      ['hairpin lh 1 0', 'slur lh 1 0', LEFT],
    ],
  ])('%s', (_how, spans, expected) => {
    expect(spans).toEqual(expected)
  })
})

it('keeps the notes moved to another staff chosen, so they can be moved on', () => {
  const store = createEditorStore(DRAFT, () => undefined)
  store.dispatch({ type: 'place', tick: 0, layer: 'rh' })
  store.dispatch({ type: 'place', tick: BEAT, layer: 'rh', extend: true })
  const { selection } = store.getState()
  store.dispatch({ type: 'moveToStaff', by: 1 })
  expect(store.getState()).toMatchObject({ layer: 'lh', selection })
  store.dispatch({ type: 'moveToStaff', by: -1 })
  expect(store.getState()).toMatchObject({ layer: 'rh', selection })
})

it('a note held over the barline ends where the hands are swapped and its key is struck again', () => {
  const held = DRAFT.hands.lh.map((n) =>
    n.startTick === 3 * BEAT ? { ...n, durationTicks: 3 * BEAT } : n,
  )
  const struck = DRAFT.hands.rh
    .slice(0, 1)
    .map((n) => ({ ...n, midi: midi(53), startTick: 4 * BEAT }))
  const store = createEditorStore(
    { ...DRAFT, spans: [], hands: { rh: struck, lh: held } },
    () => undefined,
  )
  store.dispatch({ type: 'place', tick: 4 * BEAT, layer: 'rh' })
  store.dispatch({ type: 'swapHands' })
  expect(
    store
      .getState()
      .draft.hands.lh.slice(-2)
      .map((n) => [n.startTick / BEAT, n.durationTicks / BEAT]),
  ).toEqual([
    [3, 1],
    [4, 1],
  ])
})
