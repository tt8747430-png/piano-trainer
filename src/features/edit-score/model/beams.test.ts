import { expect, it } from 'vitest'
import { readDraft, writeDraft, type PieceMusic } from '@/entities/piece'
import { TICKS_PER_BEAT } from '@/shared/lib/music'
import { createEditorStore } from './store'

const MUSIC: PieceMusic = {
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C'],
  staves: [{ notes: 'E4/1 D4/1 C4/2' }],
}

it('turns two quarters into beamed eighths in one step, and one undo brings them back', () => {
  const store = createEditorStore(readDraft(MUSIC), () => undefined)
  const before = writeDraft(store.getState().draft).staves
  store.dispatch({ type: 'beamAsEighths', layer: 'staff0', first: 0, last: TICKS_PER_BEAT })
  const notes = store.getState().draft.staves[0]?.notes ?? []
  expect(notes.map((n) => [n.startTick, n.durationTicks, n.marks?.beam])).toEqual([
    [0, TICKS_PER_BEAT / 2, undefined],
    [TICKS_PER_BEAT / 2, TICKS_PER_BEAT / 2, 'join'],
    [2 * TICKS_PER_BEAT, 2 * TICKS_PER_BEAT, undefined],
  ])
  store.dispatch({ type: 'undo' })
  expect(writeDraft(store.getState().draft).staves).toEqual(before)
})
