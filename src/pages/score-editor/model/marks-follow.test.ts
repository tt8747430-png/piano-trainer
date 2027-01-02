import { expect, it } from 'vitest'
import { createPiecesStore, flowKey, flowOf, layerStaff, readDraft } from '@/entities/piece'
import { createEditorStore, type EditorAction } from '@/features/edit-score'
import { createComment, setAnnotation } from '@/features/manage-items'
import { createMemoryStorage } from '@/shared/lib'
import { singleStaff } from '@piano/music/notation'
import { marksFollow } from './marks-follow'

const BAR = 4 * 10_080

function commented(bars: readonly number[], shownInPlayer = true) {
  const pieces = createPiecesStore({ storage: createMemoryStorage(), otherTabs: new EventTarget() })
  const store = createEditorStore(
    readDraft({
      key: 'C',
      meter: '4/4',
      tempo: 100,
      pattern: 'r1',
      lines: ['{verse} C F G C'],
    }),
    marksFollow(pieces, 'song', shownInPlayer),
  )
  for (const bar of bars)
    createComment(pieces, 'song', { at: (bar - 1) * BAR, staff: layerStaff('rh') }, `bar ${bar}`)
  return {
    pieces,
    shown: () => flowOf(store.getState().draft).id,
    does: (...actions: readonly EditorAction[]) => {
      for (const action of actions) store.dispatch(action)
      return (pieces.getState().comments?.song ?? []).map(({ at }) => at / BAR + 1)
    },
  }
}

const at = (bar: number): EditorAction => ({ type: 'place', tick: (bar - 1) * BAR, layer: 'rh' })
const bars = (edit: 'insert' | 'insertBefore' | 'delete'): EditorAction => ({ type: 'bars', edit })

it('keeps a comment on its music when bars are inserted or deleted before it', () => {
  const { does } = commented([1, 3])
  expect(does(at(1), bars('insert'))).toEqual([1, 4])
  expect(does(at(1), bars('insertBefore'))).toEqual([2, 5])
  expect(does(at(3), bars('delete'))).toEqual([2, 4])
  expect(does({ type: 'insertBars', place: 'start', count: 3 })).toEqual([5, 7])
})

it('takes comments back and forth with Undo and Redo', () => {
  const { does } = commented([2, 3])
  expect(does(at(2), bars('delete'))).toEqual([2, 2])
  expect(does({ type: 'undo' })).toEqual([2, 3])
  expect(does({ type: 'redo' })).toEqual([2, 2])
})

it('leaves a comment where it is when renaming a movement is undone', () => {
  const { does, pieces, shown } = commented([])
  does(at(1), bars('insertBefore'))
  does({ type: 'movement', edit: { kind: 'rename', id: shown(), title: 'Adagio' } })
  createComment(pieces, 'song', { at: BAR, staff: layerStaff('rh') }, 'softer')
  expect(does({ type: 'undo' })).toEqual([2])
  expect(does({ type: 'redo' })).toEqual([2])
})

it('keeps a comment in the song when its last bar is deleted', () => {
  const { does } = commented([4])
  expect(does(at(4), bars('delete'))).toEqual([3])
})

it('takes the comments after a split into the new movement, and back with Undo', () => {
  const { does, pieces, shown } = commented([1, 4])
  const split: EditorAction = { type: 'movement', edit: { kind: 'split', bar: 2 } }
  const places = () =>
    Object.entries(pieces.getState().comments ?? {}).map(([song, own]) => [
      song,
      own.map((comment) => comment.at / BAR + 1),
    ])
  does(split)
  const second = `song/${shown()}`
  expect(places()).toEqual([
    ['song', [1]],
    [second, [2]],
  ])
  does(at(1), bars('insertBefore'))
  expect(places()).toEqual([
    ['song', [1]],
    [second, [3]],
  ])
  does({ type: 'undo' }, { type: 'undo' })
  expect(places()).toEqual([['song', [1, 4]]])
})

it('shows no comment of a deleted movement on a new one, and Undo brings it back', () => {
  const { does, pieces, shown } = commented([])
  const texts = () =>
    (pieces.getState().comments?.[flowKey('song', shown())] ?? []).map(({ text }) => text)
  does({ type: 'movement', edit: { kind: 'add' } })
  const deleted = shown()
  createComment(pieces, flowKey('song', deleted), { at: 0, staff: 'treble' }, 'softer')
  does(
    { type: 'movement', edit: { kind: 'delete', id: deleted } },
    { type: 'movement', edit: { kind: 'add' } },
  )
  expect(texts()).toEqual([])
  does({ type: 'undo' }, { type: 'undo' })
  expect(shown()).toBe(deleted)
  expect(texts()).toEqual(['softer'])
})

it('keeps a comment on its staff when a staff is added above it or taken away', () => {
  const pieces = createPiecesStore({ storage: createMemoryStorage(), otherTabs: new EventTarget() })
  const store = createEditorStore(
    readDraft({
      key: 'C',
      meter: '4/4',
      tempo: 100,
      pattern: 'r1',
      lines: ['{verse} C'],
      staves: [{ name: 'Flute', notes: 'C5/4' }],
    }),
    marksFollow(pieces, 'song', true),
  )
  createComment(pieces, 'song', { at: 0, staff: singleStaff(0) }, 'breathe')
  const after = (action: EditorAction) => {
    store.dispatch(action)
    return pieces.getState().comments?.song?.[0]?.staff
  }
  expect(after({ type: 'addStaff', place: 0 })).toBe(singleStaff(1))
  expect(after({ type: 'removeStaff', place: 0 })).toBe(singleStaff(0))
  expect(after({ type: 'removeStaff', place: 0 })).toBe('treble')
  expect(after({ type: 'undo' })).toBe(singleStaff(0))
})

it.each([
  ['move with the music the Player shows', true, { fingers: [3], beats: [3, 4] }],
  ['stay while another version is edited', false, { fingers: [2], beats: [2, 3] }],
])('lets the marks and tapped tempo of the Player %s', (_, shown, expected) => {
  const { does, pieces } = commented([], shown)
  setAnnotation(pieces, 'song', { at: BAR, staff: 'treble', kind: 'fingering', value: 3 })
  const beats = [{ tick: BAR, until: 2 * BAR, factor: 2, time: 0 }]
  pieces.setState({ liveTempo: { song: { on: true, beats } } })
  const found = () => {
    const { annotations, liveTempo } = pieces.getState()
    return {
      fingers: (annotations.song ?? []).map((mark) => mark.at / BAR + 1),
      beats: (liveTempo?.song?.beats ?? []).flatMap(({ tick, until }) => [
        tick / BAR + 1,
        until / BAR + 1,
      ]),
    }
  }
  does(at(1), bars('insert'))
  expect(found()).toEqual(expected)
})

it('takes a mark away with its bar, and Undo brings it back', () => {
  const { does, pieces } = commented([])
  setAnnotation(pieces, 'song', { at: BAR, staff: 'treble', kind: 'breath' })
  does(at(2), bars('delete'))
  expect(pieces.getState().annotations).toEqual({})
  does({ type: 'undo' })
  expect(pieces.getState().annotations.song).toHaveLength(1)
})
