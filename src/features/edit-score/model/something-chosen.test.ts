import { expect, test } from 'vitest'
import { readDraft } from '@/entities/piece'
import { somethingChosen } from './chosen'
import type { EditorAction } from './state'
import { createEditorStore } from './store'

const STACCATO = { layer: 'rh', tick: 0, kind: 'staccato' } as const

test.each<[string, EditorAction[]]>([
  ['a sign', [{ type: 'chooseMark', mark: STACCATO }]],
  ['notes', [{ type: 'place', tick: 0, layer: 'rh', extend: true }]],
  ['a grace note', [{ type: 'grace' }]],
])('%s can be let go, and then nothing is chosen', (_what, choose) => {
  const draft = readDraft({
    key: 'C',
    meter: '4/4',
    tempo: 80,
    pattern: 'r1',
    lines: ['{verse} C'],
    hands: { rh: 'C5/2[stacc] D5/2', lh: 'C3/4' },
  })
  const store = createEditorStore(draft, () => undefined)
  expect(somethingChosen(store.getState())).toBe(false)
  for (const action of choose) store.dispatch(action)
  expect(somethingChosen(store.getState())).toBe(true)
  store.dispatch({ type: 'deselect' })
  expect(somethingChosen(store.getState())).toBe(false)
})
