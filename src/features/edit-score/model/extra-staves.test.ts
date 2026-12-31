import { describe, expect, it } from 'vitest'
import { TICKS_PER_BEAT } from '@piano/music'
import { readDraft, writeDraft } from '@/entities/piece'
import { noteRows } from './chord-note'
import type { EditorAction } from './state'
import { createEditorStore } from './store'

const BAR = 4 * TICKS_PER_BEAT

const select = (from: number, to: number): EditorAction[] => [
  { type: 'place', tick: from * BAR, layer: 'rh' },
  { type: 'place', tick: to * BAR, layer: 'rh', extend: true },
]

const edited = (...actions: readonly EditorAction[]) => {
  const store = createEditorStore(
    readDraft({
      key: 'C',
      meter: '4/4',
      tempo: 80,
      pattern: 'r1',
      lines: ['{verse} C C C C'],
      hands: { rh: 'C5/4 | D5/4 | E5/4 | F5/4', lh: 'C3/4 | D3/4 | E3/4 | F3/4' },
    }),
    () => undefined,
  )
  for (const action of actions) store.dispatch(action)
  return store
}

const above: EditorAction = { type: 'addExtraStaff', hand: 'rh', side: 'above' }
const lifted: EditorAction[] = [
  { type: 'place', tick: BAR, layer: 'rh' },
  { type: 'moveToStaff', by: -1 },
]

describe('an extra staff for the chosen bars', () => {
  it('is added to them, ready to write on, and grows when added again beside them', () => {
    const once = edited(...select(1, 2), above).getState()
    expect(once.draft.staves[0]?.extra).toEqual({
      hand: 'rh',
      side: 'above',
      bars: [{ first: 1, last: 2 }],
    })
    expect([once.layer, once.caret]).toEqual(['staff0', BAR])
    const again = edited(...select(1, 2), above, ...select(3, 3), above).getState().draft
    expect(again.staves.map(({ extra }) => extra?.bars)).toEqual([[{ first: 1, last: 3 }]])
  })

  it('takes notes from the hand, only where it stands', () => {
    const { draft } = edited(...select(1, 2), above, ...lifted).getState()
    expect(writeDraft(draft).staves?.[0]?.notes).toBe('r/4 | D5/4')
    expect(noteRows(draft, 0)).toEqual(['rh', 'lh'])
    expect(noteRows(draft, BAR)).toEqual(['staff0', 'rh', 'lh'])
  })

  it('leaves the caret on its hand past its last bar', () => {
    const { layer } = edited(...select(1, 1), above, {
      type: 'place',
      tick: 2 * BAR,
      layer: 'staff0',
    }).getState()
    expect(layer).toBe('rh')
  })

  it('is removed from the chosen bars with its notes there, and undone in one step', () => {
    const store = edited(...select(1, 2), above, ...lifted, ...select(1, 1), {
      type: 'removeExtraStaff',
    })
    const [staff] = store.getState().draft.staves
    expect(staff?.extra?.bars).toEqual([{ first: 2, last: 2 }])
    expect(staff?.notes).toEqual([])
    store.dispatch({ type: 'undo' })
    expect(store.getState().draft.staves[0]?.notes).toHaveLength(1)
  })

  it('goes for good with its last bar', () => {
    const store = edited(...select(1, 2), above, ...select(0, 3), { type: 'removeExtraStaff' })
    expect(store.getState().draft.staves).toEqual([])
  })
})
