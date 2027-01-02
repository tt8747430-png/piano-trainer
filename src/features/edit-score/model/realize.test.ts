import { expect, it } from 'vitest'
import { TICKS_PER_BEAT } from '@piano/music'
import { readDraft } from '@/entities/piece'
import { createEditorStore } from './store'

const BEAT = TICKS_PER_BEAT

it('ends a note held over the barline where the written-out chord strikes the same key', () => {
  const plain = readDraft({
    key: 'C',
    meter: '4/4',
    tempo: 80,
    pattern: 'r1',
    lines: ['{verse} C C'],
    hands: { rh: 'r/3 C4/1 | r/4', lh: 'C3/4 | C3/4' },
  })
  const held = plain.hands.rh.map((n) => ({ ...n, durationTicks: 3 * BEAT }))
  const store = createEditorStore(
    { ...plain, hands: { ...plain.hands, rh: held } },
    () => undefined,
  )
  store.dispatch({ type: 'place', tick: 4 * BEAT, layer: 'rh' })
  store.dispatch({ type: 'realize' })
  const { rh } = store.getState().draft.hands
  expect(
    rh.filter((n) => n.midi === 60).map((n) => [n.startTick / BEAT, n.durationTicks / BEAT]),
  ).toEqual([
    [3, 1],
    [4, 4],
  ])
})
