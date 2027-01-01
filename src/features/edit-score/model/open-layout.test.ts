import { expect, it } from 'vitest'
import { layoutOf, readDraft, staffScale, type LayoutRef, type PieceMusic } from '@/entities/piece'
import { createEditorStore } from './store'

const MUSIC: PieceMusic = {
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C C C C'],
  staves: [{ notes: 'C5/4[p] | D5/4 | E5/4 | F5/4', name: 'Flute' }],
}

const PART = 'part:staff0'

function openedAt(layoutRef: LayoutRef) {
  const store = createEditorStore(readDraft(MUSIC), () => undefined)
  store.dispatch({ type: 'openLayout', layoutRef })
  return store
}

it('moves a mark in the open part alone, and leaves the full score as it was', () => {
  const store = openedAt(PART)
  store.dispatch({ type: 'moveScope', scope: 'local' })
  store.dispatch({ type: 'chooseMark', mark: { layer: 'staff0', tick: 0, kind: 'dynamic' } })
  store.dispatch({ type: 'nudge', by: 4 })
  const { layouts } = store.getState().draft
  expect(layouts.parts?.staff0?.moves).toEqual({ 'staff0@0': { dynamic: { x: 0, y: 4 } } })
  expect(layouts.score).toBeUndefined()
})

it('locks the lines of the open part, and resets them there', () => {
  const store = openedAt(PART)
  store.dispatch({ type: 'lockSystems', starts: [0, 2] })
  expect(store.getState().draft.layouts.parts?.staff0?.barsPerSystem).toBe('breaks')
  expect(store.getState().draft.layouts.score).toBeUndefined()
  store.dispatch({ type: 'bars', edit: 'resetSystems' })
  expect(store.getState().draft.layouts).toEqual({})
})

it('writes the tempo look in the open part', () => {
  const store = openedAt(PART)
  store.dispatch({ type: 'tempo', mark: 80, unit: '4', text: 'Andante', to: null, look: 'words' })
  expect(store.getState().draft.layouts.parts?.staff0?.tempoLook).toBe('words')
  expect(store.getState().draft.layouts.score).toBeUndefined()
})

it.each(['closed', 'open', 'staff:staff0'] satisfies LayoutRef[])(
  'changes the full score in the %s view, which has no format of its own',
  (layoutRef) => {
    const store = openedAt(layoutRef)
    store.dispatch({ type: 'layout', layout: { barsPerSystem: 3 } })
    expect(store.getState().draft.layouts).toEqual({ score: { barsPerSystem: 3 } })
  },
)

it('keeps the open part when the song is read again', () => {
  const store = openedAt(PART)
  store.replace(readDraft(MUSIC))
  expect(store.getState().layoutRef).toBe(PART)
})

it('draws a part at the staff size the Layout panel names for it', () => {
  const part = layoutOf(readDraft(MUSIC), PART)
  expect(part.format?.staffSize).toBe(part.full.staffSize)
  expect(staffScale(part.format)).toBeGreaterThan(staffScale(undefined))
})
