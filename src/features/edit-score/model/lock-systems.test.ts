import { expect, it } from 'vitest'
import { barsOf, readDraft, systemStarts, writeDraft } from '@/entities/piece'
import { createEditorStore } from './store'

const opened = (...lines: readonly string[]) =>
  createEditorStore(
    readDraft({
      key: 'C',
      meter: '4/4',
      tempo: 80,
      pattern: 'r1',
      lines,
      staves: [{ notes: 'C5/4 | D5/4 | E5/4 | F5/4 | G5/4 | A5/4' }],
    }),
    () => undefined,
  )

it('keeps the lines of the page as system breaks, which the layout then follows', () => {
  const store = opened('{verse} C C C C C C')
  store.dispatch({ type: 'lockSystems', starts: [0, 2, 5] })
  const { draft } = store.getState()
  expect(systemStarts(draft)).toEqual([2, 5])
  const saved = readDraft(writeDraft(draft))
  expect(systemStarts(saved)).toEqual([2, 5])
  expect(saved.layouts.score?.barsPerSystem).toBe('breaks')
  store.dispatch({ type: 'undo' })
  expect(systemStarts(store.getState().draft)).toEqual([])
})

it('adds no break where a section starts its own line', () => {
  const store = opened('{verse} C C C', '{chorus} C C C')
  store.dispatch({ type: 'lockSystems', starts: [0, 3] })
  expect(writeDraft(store.getState().draft).lines).toHaveLength(2)
})

it('puts away the breaks a fixed number of bars had overruled', () => {
  const store = opened('{verse} C C C C', 'C C')
  store.dispatch({ type: 'layout', layout: { barsPerSystem: 3 } })
  expect(systemStarts(store.getState().draft, 3)).toEqual([3])
  store.dispatch({ type: 'lockSystems', starts: [0, 3] })
  expect(systemStarts(store.getState().draft)).toEqual([3])
})

it('is reset with every system and page break, and the sections keep their lines', () => {
  const store = opened('{verse} C C', '{frame} C C', '{chorus} C C')
  store.dispatch({ type: 'lockSystems', starts: [0, 1, 2, 4] })
  store.dispatch({ type: 'bars', edit: 'resetSystems' })
  const { draft } = store.getState()
  expect(systemStarts(draft)).toEqual([4])
  expect(barsOf(draft).some(({ bar }) => bar.frameBreak)).toBe(false)
  expect(draft.layouts.score?.barsPerSystem).toBeUndefined()
})
