import { expect, it } from 'vitest'
import { readDraft } from '@/entities/piece'
import { TICKS_PER_BEAT } from '@piano/music'
import { spellNotes } from './chosen'
import { chosenSpans } from './span-flags'
import type { EditorState } from './state'
import { createEditorStore } from './store'

const BEAT = TICKS_PER_BEAT

function slursInHand(at: Partial<EditorState>) {
  const store = createEditorStore(
    readDraft({
      key: 'C',
      meter: '4/4',
      tempo: 80,
      pattern: 'r1',
      lines: ['{verse} C'],
      staves: [{ notes: 'C5/1 D5/1 E5/2' }, { notes: 'C4/1 D4/1 E4/2' }],
    }),
    () => undefined,
  )
  store.setState(({ draft }) => ({
    draft: {
      ...draft,
      spans: (['staff0', 'staff1'] as const).flatMap((layer) => [
        { kind: 'slur', layer, from: 0, to: BEAT },
        { kind: 'slur', layer, from: 2 * BEAT, to: 3 * BEAT },
        { kind: 'slur', layer, from: BEAT, to: 2 * BEAT },
      ]),
    },
    layer: 'staff0',
    ...at,
  }))
  const state = store.getState()
  return {
    notes: spellNotes(state).map((note) => note.startTick / BEAT),
    slurs: chosenSpans(state).map(({ layer, from }) => `${layer}@${from / BEAT}`),
  }
}

it('takes the slur of the note just written, which Properties names, not of the next one', () => {
  expect(
    slursInHand({
      caret: BEAT,
      caretShown: true,
      enteringAt: { layer: 'staff0', tick: BEAT },
    }),
  ).toEqual({ notes: [0], slurs: ['staff0@0'] })
})

it('takes the slur of the note at the caret, also from inside the note', () => {
  expect(slursInHand({ caret: BEAT })).toEqual({ notes: [1], slurs: ['staff0@1'] })
  expect(slursInHand({ caret: 3 * BEAT })).toEqual({ notes: [2], slurs: ['staff0@2'] })
})

it('takes the slurs of every staff in a selection', () => {
  const selection = {
    anchor: { from: 0, to: 1 },
    head: { from: 0, to: 1 },
    staffHead: 'staff1',
  } as const
  expect(slursInHand({ selection }).slurs).toEqual(['staff0@0', 'staff1@0'])
})
