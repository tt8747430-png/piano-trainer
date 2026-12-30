import { describe, expect, it } from 'vitest'
import { TICKS_PER_BEAT } from '@piano/music'
import { readDraft } from '@/entities/piece'
import { selectedStaves } from './chord-note'
import { selectionSpan } from './caret-moves'
import type { EditorAction } from './state'
import { createEditorStore } from './store'

const at = (beat: number, layer: 'rh' | 'lh', extend = false): EditorAction => ({
  type: 'place',
  tick: beat * TICKS_PER_BEAT,
  layer,
  extend,
})
const right: EditorAction = { type: 'move', by: 'step', direction: 1, extend: true }

const reached = (actions: readonly EditorAction[]) => {
  const store = createEditorStore(
    readDraft({
      key: 'C',
      meter: '4/4',
      tempo: 80,
      pattern: 'r1',
      lines: ['{verse} C C'],
      hands: { rh: 'C5/1 D5/1 E5/1 F5/1 | G5/4', lh: 'C3/1 D3/1 E3/1 F3/1 | G3/4' },
    }),
    () => undefined,
  )
  for (const action of actions) store.dispatch(action)
  const { draft, layer, selection } = store.getState()
  if (!selection) return null
  const { from, to } = selectionSpan(selection)
  const staves = selectedStaves(draft, layer, selection)
  return [[...staves].sort().join(' '), from / TICKS_PER_BEAT, to / TICKS_PER_BEAT]
}

describe('Shift reaches across the staves, as in Dorico', () => {
  it.each<[string, EditorAction[], [string, number, number]]>([
    ['down to a note at the same beat', [at(1, 'rh'), at(1, 'lh', true)], ['lh rh', 1, 2]],
    ['down to a later note', [at(1, 'rh'), at(3, 'lh', true)], ['lh rh', 1, 4]],
    ['up to an earlier note', [at(2, 'lh'), at(0, 'rh', true)], ['lh rh', 0, 3]],
    ['back to its own staff', [at(1, 'rh'), at(1, 'lh', true), at(2, 'rh', true)], ['rh', 1, 3]],
    ['and an arrow keeps both', [at(1, 'rh'), at(1, 'lh', true), right], ['lh rh', 1, 3]],
  ])('%s', (_how, actions, expected) => {
    expect(reached(actions)).toEqual(expected)
  })
})
