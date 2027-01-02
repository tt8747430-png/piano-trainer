import { expect, it } from 'vitest'
import { TICKS_PER_BEAT } from '@piano/music'
import { readDraft, writeDraft, type PieceMusic } from '@/entities/piece'
import type { MarkChoice } from './marks'
import type { EditorAction } from './state'
import { createEditorStore } from './store'

const CHOIR: PieceMusic = {
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C C'],
  staves: [
    { notes: 'C5/2 D5/1 E5/1 | F5/4' },
    { notes: 'E4/4 | C4/2 v2:A3/2@5 D4/2 v2:B3/2@7' },
    { notes: 'C4/2 r/2' },
  ],
  leadSheet: true,
}

const beat = (number: number) => number * TICKS_PER_BEAT
const FERMATA: MarkChoice = { kind: 'articulation', articulation: 'fermata' }

const written = (...notes: readonly string[]) =>
  writeDraft(readDraft({ ...CHOIR, staves: notes.map((each) => ({ notes: each })) })).staves?.map(
    (staff) => staff.notes,
  )

function after(tick: number, ...actions: readonly EditorAction[]) {
  const store = createEditorStore(readDraft(CHOIR), () => undefined)
  store.dispatch({ type: 'layer', layer: 'staff0', tick })
  actions.forEach((action) => store.dispatch(action))
  return writeDraft(store.getState().draft).staves?.map(({ notes }) => notes)
}

it('puts a fermata on every staff, on the note or rest that sounds there', () => {
  expect(after(beat(3), { type: 'mark', mark: FERMATA })).toEqual(
    written(
      'C5/2 D5/1 E5/1[ferm] | F5/4',
      'E4/4[ferm] | C4/2 v2:A3/2@5 D4/2 v2:B3/2@7',
      'C4/2 r/2[ferm] | r/4',
    ),
  )
})

it('marks both voices of a staff and leaves a bar’s rest whole', () => {
  expect(after(beat(4), { type: 'mark', mark: FERMATA })).toEqual(
    written(
      'C5/2 D5/1 E5/1 | F5/4[ferm]',
      'E4/4 | C4/2[ferm] v2:A3/2@5[ferm] D4/2 v2:B3/2@7',
      'C4/2 r/2 | r/4[ferm]',
    ),
  )
})

it('changes and takes away the fermata on every staff at once', () => {
  const plain = written(...(CHOIR.staves ?? []).map(({ notes }) => notes))
  const mark = { type: 'mark', mark: FERMATA } as const
  expect(after(beat(3), mark, mark)).toEqual(plain)
  const long = { kind: 'articulation', articulation: 'fermata-long' } as const
  expect(after(beat(3), mark, { type: 'mark', mark: long })?.join()).not.toContain('[ferm]')
  expect(after(beat(3), mark, { type: 'mark', mark: long })).toHaveLength(3)
})

it('takes away the fermata on beat four with the one on the bar’s rest below it', () => {
  const store = createEditorStore(readDraft(CHOIR), () => undefined)
  const mark = { type: 'mark', mark: FERMATA } as const
  store.dispatch({ type: 'layer', layer: 'staff0', tick: beat(3) })
  store.dispatch(mark)
  store.dispatch({ type: 'layer', layer: 'staff1', tick: 0 })
  store.dispatch({ type: 'mark', mark: { kind: 'articulation', articulation: 'fermata-long' } })
  const notes = () =>
    writeDraft(store.getState().draft)
      .staves?.map((staff) => staff.notes)
      .join()
  expect(notes()?.match(/\[[^\]]*ferm[^\]]*\]/g)).toEqual(Array(3).fill('[lferm]'))
  store.dispatch({ type: 'mark', mark: { kind: 'articulation', articulation: 'fermata-long' } })
  expect(notes()).not.toContain('ferm')
})

it('puts one fermata on a staff that rests, where the caret stands', () => {
  const store = createEditorStore(
    readDraft({ ...CHOIR, staves: [{ notes: 'r/4 | r/4' }, { notes: 'E4/4 | E4/4' }] }),
    () => undefined,
  )
  store.dispatch({ type: 'layer', layer: 'staff0', tick: beat(2) })
  store.dispatch({ type: 'mark', mark: FERMATA })
  const { rests } = store.getState().draft
  expect(rests.map(({ startTick, durationTicks }) => [startTick, durationTicks])).toEqual([
    [beat(2), beat(2)],
  ])
})
