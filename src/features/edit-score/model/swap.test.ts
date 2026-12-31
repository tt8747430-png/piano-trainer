import { expect, it } from 'vitest'
import { readDraft, writeDraft } from '@/entities/piece'
import { createEditorStore } from './store'

const swapping = (rh: string, at: number, direction: -1 | 1) => {
  const draft = readDraft({
    key: 'C',
    meter: '4/4',
    tempo: 80,
    pattern: 'r1',
    lines: ['{verse} C'],
    hands: { rh, lh: 'r/4' },
  })
  const store = createEditorStore(draft, () => undefined)
  store.dispatch({ type: 'place', tick: at * 10080, layer: 'rh' })
  store.dispatch({ type: 'swap', direction })
  return writeDraft(store.getState().draft).hands?.rh
}

it.each([
  ['a note after it', 'r/1[ferm] C5/1 D5/2', 0, 1, 'C5/1 r/1[ferm] D5/2'],
  ['a note before it', 'C5/1 r/2[ferm] D5/1', 1, -1, 'r/2[ferm] C5/1 D5/1'],
  ['only its own marks', 'r/1[ferm] r/1[p] C5/2', 1, 1, 'r/1[ferm] C5/2 r/1[p]'],
] as const)('a rest takes its marks along past %s', (_, rh, at, direction, after) => {
  expect(swapping(rh, at, direction)).toBe(after)
})
