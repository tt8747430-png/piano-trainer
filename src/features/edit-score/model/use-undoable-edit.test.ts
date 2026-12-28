import { expect, it, vi } from 'vitest'
import { readDraft } from '@/entities/piece'
import { createEditorStore, type EditorStore } from './store'
import { draftWatch, stepsBackTo } from './use-undoable-edit'

const song = () =>
  createEditorStore(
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

const writeChord = (store: EditorStore, letter: 'F' | 'G') => {
  store.dispatch({ type: 'layer', layer: 'chords' })
  store.dispatch({ type: 'chord', chord: { root: { letter, accidental: 0 }, quality: 'maj' } })
}

it('counts every step of the edit, and none when nothing was written', () => {
  const store = song()
  const before = store.getState().draft
  expect(stepsBackTo(store, before)).toBe(0)
  writeChord(store, 'F')
  writeChord(store, 'G')
  expect(stepsBackTo(store, before)).toBe(2)
  store.dispatch({ type: 'undoTo', steps: stepsBackTo(store, before) })
  expect(store.getState().draft).toBe(before)
})

it('tells of a change to the music, not of the caret moving', () => {
  const store = song()
  const changed = vi.fn()
  draftWatch(store)(changed)
  store.dispatch({ type: 'place', tick: 0, layer: 'lh' })
  expect(changed).not.toHaveBeenCalled()
  writeChord(store, 'F')
  expect(changed).toHaveBeenCalledOnce()
})
