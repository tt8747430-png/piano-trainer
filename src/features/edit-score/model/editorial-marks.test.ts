import { expect, it } from 'vitest'
import { readDraft, writeDraft } from '@/entities/piece'
import { TICKS_PER_BEAT } from '@piano/music'
import type { EditorAction } from './state'
import { createEditorStore } from './store'

const after = (actions: readonly EditorAction[]) => {
  const store = createEditorStore(
    readDraft({
      key: 'C',
      meter: '4/4',
      tempo: 80,
      pattern: 'r1',
      lines: ['{verse} C'],
      staves: [{ notes: 'C5/2 D5/2' }],
    }),
    () => undefined,
  )
  store.setState({
    layer: 'staff0',
    selection: {
      anchor: { from: 0, to: 1 },
      head: { from: 2 * TICKS_PER_BEAT, to: 2 * TICKS_PER_BEAT + 1 },
    },
  })
  for (const action of actions) store.dispatch(action)
  return writeDraft(readDraft(writeDraft(store.getState().draft))).staves?.[0]
}

const ROUND = { type: 'courtesy' } as const
const SQUARE = { type: 'courtesy', look: 'square' } as const

it.each<[string, readonly EditorAction[], string]>([
  ['round brackets', [ROUND], 'C5?/2 D5?/2'],
  ['square brackets', [SQUARE], 'C5??/2 D5??/2'],
  ['square brackets in place of round ones', [ROUND, SQUARE], 'C5??/2 D5??/2'],
  ['round brackets in place of square ones', [SQUARE, ROUND], 'C5?/2 D5?/2'],
  ['square brackets, and takes them off again', [SQUARE, SQUARE], 'C5/2 D5/2'],
  [
    'a notehead in square brackets',
    [{ type: 'notehead', head: 'square-bracketed' }],
    'C5/2[head:square-bracketed] D5/2[head:square-bracketed]',
  ],
])('writes %s, and reads them back', (_, actions, notes) => {
  expect(after(actions)?.notes).toBe(notes)
})

const SLUR = { type: 'line', line: 'slur' } as const
const DASHED = { type: 'spanFlag', flag: 'dashed' } as const
const EDITORIAL = { type: 'spanFlag', flag: 'editorial' } as const

it.each<[string, readonly EditorAction[], object]>([
  ['a stroke', [EDITORIAL], { editorial: true }],
  ['a stroke in place of dashes', [DASHED, EDITORIAL], { editorial: true }],
  ['dashes in place of a stroke', [EDITORIAL, DASHED], { dashed: true }],
  ['neither once the stroke is taken off', [EDITORIAL, EDITORIAL], {}],
])('gives a slur %s', (_, actions, look) => {
  const [slur] = after([SLUR, ...actions])?.spans ?? []
  expect(slur).toEqual({
    kind: 'slur',
    from: { bar: 1, beat: '0' },
    to: { bar: 1, beat: '2' },
    ...look,
  })
})
