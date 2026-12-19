import { describe, expect, it } from 'vitest'
import { readDraft, writeDraft, type PieceMusic } from '@/entities/piece'
import { answerState } from './answers'
import { createEditorStore } from './store'

const MUSIC: PieceMusic = {
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C F'],
  hands: { rh: 'E5/2[p] D5/2 | C5/1', lh: 'C3/1 | -' },
}

const opened = () => createEditorStore(readDraft(MUSIC), () => undefined)
type Store = ReturnType<typeof opened>
const written = (store: Store) => writeDraft(store.getState().draft)

describe('marking answers for a student copy', () => {
  it('marks the chosen notes as an answer, and Not an answer takes it back', () => {
    const store = opened()
    store.dispatch({ type: 'place', tick: 0, layer: 'rh' })
    store.dispatch({ type: 'answer' })
    expect(written(store).hands?.rh).toBe('E5/2[p,ans:notes] D5/2 | C5/1')
    expect(answerState(store.getState())).toEqual({ can: true, on: true })
    store.dispatch({ type: 'answer' })
    expect(written(store).hands?.rh).toBe('E5/2[p] D5/2 | C5/1')
  })

  it('marks a chosen mark as an answer, beside Hide', () => {
    const store = opened()
    store.dispatch({ type: 'chooseMark', mark: { layer: 'rh', tick: 0, kind: 'dynamic' } })
    store.dispatch({ type: 'answer' })
    store.dispatch({ type: 'hide' })
    expect(written(store).hands?.rh).toBe('E5/2[p,hide:dynamic,ans:dynamic] D5/2 | C5/1')
  })

  it('marks a chord symbol as an answer, written ?C in the chart', () => {
    const store = opened()
    store.dispatch({ type: 'place', tick: 0, layer: 'chords' })
    store.dispatch({ type: 'answer' })
    expect(written(store).lines).toEqual(['{verse} ?C F'])
    expect(readDraft(written(store)).sections[0]?.lines[0]?.[0]?.chords[0]?.look).toBe('answer')
  })
})
