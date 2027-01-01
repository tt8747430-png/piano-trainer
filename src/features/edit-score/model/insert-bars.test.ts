import { expect, it } from 'vitest'
import { TICKS_PER_BEAT } from '@piano/music'
import { barsOf, readDraft } from '@/entities/piece'
import type { InsertPlace } from './state'
import { createEditorStore } from './store'

const BAR = 4 * TICKS_PER_BEAT

const opened = () =>
  createEditorStore(
    readDraft({
      key: 'C',
      meter: '4/4',
      tempo: 80,
      pattern: 'r1',
      lines: ['{verse} C F G'],
      staves: [{ notes: 'C5/4 | F5/4 | G5/4' }],
    }),
    () => undefined,
  )

it.each<readonly [InsertPlace, string, number]>([
  ['start', '- - - C F G', 1],
  ['before', 'C - - - F G', 2],
  ['after', 'C F - - - G', 3],
  ['end', 'C F G - - -', 2],
])('inserts three bars at once, %s, and one Undo takes them out', (place, expected, caretBar) => {
  const store = opened()
  const bars = () => {
    const { draft } = store.getState()
    return barsOf(draft)
      .map(({ start }) => {
        const note = draft.staves[0]?.notes.find((each) => each.startTick === start)
        return note ? { 72: 'C', 77: 'F', 79: 'G' }[Number(note.midi)] : '-'
      })
      .join(' ')
  }
  store.dispatch({ type: 'place', tick: BAR, layer: 'staff0' })
  store.dispatch({ type: 'insertBars', place, count: 3 })
  expect(bars()).toBe(expected)
  expect(store.getState().caret / BAR + 1).toBe(caretBar)
  store.dispatch({ type: 'undo' })
  expect(bars()).toBe('C F G')
})
