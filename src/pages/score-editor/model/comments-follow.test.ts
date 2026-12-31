import { expect, it } from 'vitest'
import { createPiecesStore, layerStaff, readDraft } from '@/entities/piece'
import { createEditorStore, type EditorAction } from '@/features/edit-score'
import { createComment } from '@/features/manage-items'
import { createMemoryStorage } from '@/shared/lib'
import { singleStaff } from '@piano/music/notation'
import { commentsFollow } from './comments-follow'

const BAR = 4 * 10_080

function commented(...bars: readonly number[]) {
  const pieces = createPiecesStore({ storage: createMemoryStorage(), otherTabs: new EventTarget() })
  const store = createEditorStore(
    readDraft({
      key: 'C',
      meter: '4/4',
      tempo: 100,
      pattern: 'r1',
      lines: ['{verse} C F G C'],
    }),
    commentsFollow(pieces, 'song'),
  )
  for (const bar of bars)
    createComment(pieces, 'song', { at: (bar - 1) * BAR, staff: layerStaff('rh') }, `bar ${bar}`)
  return {
    pieces,
    does: (...actions: readonly EditorAction[]) => {
      for (const action of actions) store.dispatch(action)
      return (pieces.getState().comments?.song ?? []).map(({ at }) => at / BAR + 1)
    },
  }
}

const at = (bar: number): EditorAction => ({ type: 'place', tick: (bar - 1) * BAR, layer: 'rh' })
const bars = (edit: 'insert' | 'insertBefore' | 'delete'): EditorAction => ({ type: 'bars', edit })

it('keeps a comment on its music when bars are inserted or deleted before it', () => {
  const { does } = commented(1, 3)
  expect(does(at(1), bars('insert'))).toEqual([1, 4])
  expect(does(at(1), bars('insertBefore'))).toEqual([2, 5])
  expect(does(at(3), bars('delete'))).toEqual([2, 4])
})

it('takes comments back and forth with Undo and Redo', () => {
  const { does } = commented(2, 3)
  expect(does(at(2), bars('delete'))).toEqual([2, 2])
  expect(does({ type: 'undo' })).toEqual([2, 3])
  expect(does({ type: 'redo' })).toEqual([2, 2])
})

it('keeps a comment in the song when its last bar is deleted', () => {
  const { does } = commented(4)
  expect(does(at(4), bars('delete'))).toEqual([3])
})

it('takes the comments after a split into the new movement, and back with Undo', () => {
  const { does, pieces } = commented(1, 4)
  const split: EditorAction = { type: 'movement', edit: { kind: 'split', bar: 2 } }
  const places = () =>
    Object.entries(pieces.getState().comments ?? {}).map(([song, own]) => [
      song,
      own.map((comment) => comment.at / BAR + 1),
    ])
  does(split)
  expect(places()).toEqual([
    ['song', [1]],
    ['song/f2', [2]],
  ])
  does(at(1), bars('insertBefore'))
  expect(places()).toEqual([
    ['song', [1]],
    ['song/f2', [3]],
  ])
  does({ type: 'undo' }, { type: 'undo' })
  expect(places()).toEqual([['song', [1, 4]]])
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
    commentsFollow(pieces, 'song'),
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
