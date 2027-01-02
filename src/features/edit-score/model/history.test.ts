import { expect, it } from 'vitest'
import { readDraft } from '@/entities/piece'
import { TICKS_PER_BEAT } from '@piano/music'
import { createEditorStore } from './store'

const written = () => {
  const store = createEditorStore(
    readDraft({
      key: 'C',
      meter: '4/4',
      tempo: 80,
      pattern: 'r1',
      lines: ['{verse} C'],
      hands: { rh: 'C5/1 D5/1 E5/1 F5/1', lh: 'C3/4' },
    }),
    () => undefined,
  )
  store.dispatch({ type: 'place', tick: 2 * TICKS_PER_BEAT, layer: 'rh' })
  store.dispatch({ type: 'layer', layer: 'chords' })
  store.dispatch({ type: 'chord', chord: { root: { letter: 'F', accidental: 0 }, quality: 'maj' } })
  store.dispatch({ type: 'layer', layer: 'rh', tick: 2 * TICKS_PER_BEAT })
  return store
}

it('goes back to the place among the notes that the chord row was opened from', () => {
  expect(written().getState()).toMatchObject({ layer: 'rh', caret: 2 * TICKS_PER_BEAT })
})

it('leaves the caret among the notes when a chord is undone or redone from there', () => {
  const store = written()
  const { draft } = store.getState()
  store.dispatch({ type: 'undo' })
  expect(store.getState().draft).not.toBe(draft)
  expect(store.getState()).toMatchObject({ layer: 'rh', caret: 2 * TICKS_PER_BEAT })
  store.dispatch({ type: 'redo' })
  expect(store.getState()).toMatchObject({ layer: 'rh', caret: 2 * TICKS_PER_BEAT })
})

it('adds no step to Undo, and keeps Redo, when an edit changes nothing', () => {
  const store = written()
  store.dispatch({ type: 'undo' })
  const before = store.getState()
  store.dispatch({ type: 'figures', text: '' })
  store.dispatch({ type: 'time', bar: 0, time: { meter: '4/4' } })
  store.dispatch({ type: 'tempoChange', tempo: null })
  const { draft, past, future } = store.getState()
  expect({ draft, past, future }).toEqual({
    draft: before.draft,
    past: before.past,
    future: before.future,
  })
})

it('goes back to the chord row when the staff the caret moved to is undone', () => {
  const store = written()
  store.dispatch({ type: 'layer', layer: 'chords' })
  store.dispatch({ type: 'addStaff', place: 0, clef: 'treble' })
  store.dispatch({ type: 'undo' })
  expect(store.getState().layer).toBe('chords')
})
