import { expect, it } from 'vitest'
import { TICKS_PER_BEAT } from '@piano/music'
import { readDraft } from '@/entities/piece'
import type { MarkRef } from './mark-edits'
import { notesOf } from './notes'
import type { EditorAction } from './state'
import { createEditorStore } from './store'

const BAR = 4 * TICKS_PER_BEAT

function changed(mark: MarkRef, action: EditorAction) {
  const store = createEditorStore(
    readDraft({
      key: 'C',
      meter: '4/4',
      tempo: 80,
      pattern: 'r1',
      lines: ['{verse} C C'],
      staves: [{ notes: 'C5/2[p] r/1 C5+E5/5 | | E5/4[tr]' }],
    }),
    () => undefined,
  )
  store.setState(({ draft }) => ({
    draft: {
      ...draft,
      spans: [{ kind: 'slur', layer: 'staff0', from: 0, to: BAR - TICKS_PER_BEAT }],
    },
  }))
  store.dispatch({ type: 'chooseMark', mark })
  store.dispatch(action)
  const { draft, mark: inHand } = store.getState()
  return { inHand, draft }
}

const slur: MarkRef = { layer: 'staff0', tick: 0, kind: 'slur', to: BAR - TICKS_PER_BEAT }
const dynamic: MarkRef = { layer: 'staff0', tick: 0, kind: 'dynamic' }
const trill: MarkRef = { layer: 'staff0', tick: 2 * BAR, kind: 'ornament' }
const tie: MarkRef = { layer: 'staff0', tick: BAR, kind: 'tie76' }

it.each<[string, MarkRef, EditorAction]>([
  ['a dashed slur', slur, { type: 'spanFlag', flag: 'dashed' }],
  ['a dashed tie', tie, { type: 'flag', flag: 'tieDashed' }],
  ['the size of a dynamic', dynamic, { type: 'markSize', size: 75 }],
  ['the note of a trill', trill, { type: 'trillAccidental', accidental: 'sharp' }],
])('keeps the mark selected while Properties changes it: %s', (_, mark, action) => {
  const { inHand, draft } = changed(mark, action)
  expect(inHand).toEqual(mark)
  expect(draft).not.toEqual(changed(mark, { type: 'moveScope', scope: 'global' }).draft)
})

it('dashes only the selected tie of a chord', () => {
  const { draft } = changed(tie, { type: 'flag', flag: 'tieDashed' })
  expect(
    notesOf(draft, 'staff0')
      .filter((note) => note.marks?.tieDashed)
      .map((note) => note.midi),
  ).toEqual([76])
})
