import { expect, it } from 'vitest'
import { TICKS_PER_BEAT } from '@piano/music'
import type { PlacedNote } from '@piano/music/arrangement'
import { readDraft, type NoteLayer } from '@/entities/piece'
import { markOffsetOf } from './mark-edits'
import type { EditorAction } from './state'
import { createEditorStore } from './store'

const at = (beat: number, layer: NoteLayer, extend = false): EditorAction => ({
  type: 'place',
  tick: beat * TICKS_PER_BEAT,
  layer,
  extend,
})

it.each<[string, EditorAction, (n: PlacedNote) => unknown, unknown]>([
  ['a courtesy accidental', { type: 'courtesy' }, (n) => n.courtesy, true],
  ['an answer', { type: 'answer' }, (n) => n.marks?.answers, ['notes']],
  ['a sharp', { type: 'accidental', accidental: 1 }, (n) => n.spelled.accidental, 1],
  ['a beam', { type: 'beam', beam: 'join' }, (n) => n.marks?.beam !== undefined, true],
])('%s already on one hand goes on the other, and then off both', (_what, action, read, on) => {
  const store = createEditorStore(
    readDraft({
      key: 'C',
      meter: '4/4',
      tempo: 80,
      pattern: 'r1',
      lines: ['{verse} C'],
      hands: { rh: 'C5/0.5 D5/0.5 E5/3', lh: 'C3/0.5 D3/0.5 E3/3' },
    }),
    () => undefined,
  )
  const both = () =>
    (['rh', 'lh'] as const).map((hand) => store.getState().draft.hands[hand].slice(0, 2).map(read))
  const bare = both()
  store.dispatch(at(0, 'rh'))
  store.dispatch(at(0.5, 'rh', true))
  store.dispatch(action)
  const one = both()[0]
  expect(one).toContainEqual(on)
  store.dispatch(at(0, 'rh'))
  store.dispatch(at(0.5, 'lh', true))
  store.dispatch(action)
  expect(both()).toEqual([one, one])
  store.dispatch(action)
  expect(both()).toEqual(bare)
})

it('deleting another movement leaves the caret where it is', () => {
  const store = createEditorStore(
    readDraft({ key: 'C', meter: '4/4', tempo: 80, pattern: 'r1', lines: ['{verse} C F'] }),
    () => undefined,
  )
  store.dispatch({ type: 'movement', edit: { kind: 'add' } })
  const added = store.getState().draft.flow?.id
  store.dispatch({ type: 'undo' })
  store.dispatch({ type: 'redo' })
  const first = store.getState().draft.flow?.before?.[0]?.id
  if (!first || !added) throw new Error('two movements')
  store.dispatch({ type: 'movement', edit: { kind: 'show', id: first } })
  store.dispatch(at(4, 'rh'))
  const { caret } = store.getState()
  expect(caret).toBeGreaterThan(0)
  store.dispatch({ type: 'movement', edit: { kind: 'delete', id: added } })
  expect(store.getState().caret).toBe(caret)
})

it.each<[string, EditorAction, (n: PlacedNote) => unknown, readonly unknown[]]>([
  ['hiding', { type: 'hide' }, (n) => n.marks?.hidden, [['dynamic'], ['dynamic']]],
  ['a level louder', { type: 'intensity', direction: 1 }, (n) => n.marks?.dynamic, ['ff', 'ff']],
  ['a size', { type: 'markSize', size: 150 }, (n) => n.marks?.markSize, [150, 150]],
])('%s reaches every chosen mark, and is undone in one step', (_what, action, read, after) => {
  const store = createEditorStore(
    readDraft({
      key: 'C',
      meter: '4/4',
      tempo: 80,
      pattern: 'r1',
      lines: ['{verse} C'],
      hands: { rh: 'C5/2 D5/2', lh: '-' },
    }),
    () => undefined,
  )
  for (const beat of [0, 2]) {
    store.dispatch(at(beat, 'rh'))
    store.dispatch({ type: 'mark', mark: { kind: 'dynamic', dynamic: 'f' } })
  }
  const choose = (beat: number, more: boolean): EditorAction => ({
    type: 'chooseMark',
    mark: { layer: 'rh', tick: beat * TICKS_PER_BEAT, kind: 'dynamic' },
    more,
  })
  store.dispatch(choose(0, false))
  store.dispatch(choose(2, true))
  const before = store.getState().draft
  store.dispatch(action)
  expect(store.getState().draft.hands.rh.map(read)).toEqual(after)
  expect(store.getState().moreMarks).toHaveLength(1)
  store.dispatch({ type: 'undo' })
  expect(store.getState().draft).toEqual(before)
})

it('dragging one of several chosen marks moves them all by as much, in one step', () => {
  const store = createEditorStore(
    readDraft({
      key: 'C',
      meter: '4/4',
      tempo: 80,
      pattern: 'r1',
      lines: ['{verse} C'],
      hands: { rh: 'C5/2 D5/2', lh: '-' },
    }),
    () => undefined,
  )
  const dynamic = (beat: number) =>
    ({ layer: 'rh', tick: beat * TICKS_PER_BEAT, kind: 'dynamic' }) as const
  for (const beat of [0, 2]) {
    store.dispatch(at(beat, 'rh'))
    store.dispatch({ type: 'mark', mark: { kind: 'dynamic', dynamic: 'f' } })
  }
  const places = () =>
    [0, 2].map((beat) => {
      const { draft, layoutRef } = store.getState()
      const { x, y } = markOffsetOf(draft, dynamic(beat), layoutRef)
      return [x, y]
    })
  store.dispatch({ type: 'chooseMark', mark: dynamic(2) })
  store.dispatch({ type: 'nudge', by: 3 })
  store.dispatch({ type: 'chooseMark', mark: dynamic(0), more: true })
  store.dispatch({ type: 'holdMark', mark: dynamic(0) })
  store.dispatch({ type: 'placeMark', along: 1, by: 1 })
  store.dispatch({ type: 'placeMark', along: 4, by: -2, joins: true })
  expect(places()).toEqual([
    [4, -2],
    [4, 1],
  ])
  expect(store.getState().moreMarks).toEqual([dynamic(2)])
  store.dispatch({ type: 'undo' })
  expect(places()).toEqual([
    [0, 0],
    [0, 3],
  ])
})
