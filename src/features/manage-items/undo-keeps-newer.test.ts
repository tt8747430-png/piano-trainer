import { expect, it } from 'vitest'
import { createPiecesStore } from '@/entities/piece'
import { createTakesStore } from '@/entities/take'
import { createMemoryStorage } from '@/shared/lib'
import { midi } from '@piano/music'
import type { ScoreAnnotation } from '@piano/music/notation'
import { clearAnnotations, setAnnotation } from './annotate'
import { createComment, deleteComments, editComment, restoreComments } from './comments'
import { keepTakeBars } from './keep-take-bars'
import { renameTake } from './rename-take'
import { saveTake } from './save-take'

const saving = () => ({ storage: createMemoryStorage(), otherTabs: new EventTarget() })

it('keeps a mark written after Clear when Clear is undone', () => {
  const store = createPiecesStore(saving())
  const finger = (value: 1 | 3): ScoreAnnotation => ({
    at: 0,
    staff: 'treble',
    kind: 'fingering',
    value,
  })
  setAnnotation(store, 'minuet-g', finger(1))
  const undo = clearAnnotations(store, 'minuet-g', 0, 'treble')
  setAnnotation(store, 'minuet-g', finger(3))
  undo()
  expect(store.getState().annotations['minuet-g']).toEqual([finger(3)])
})

it('keeps a name given to a recording after Keep bars when that is undone', () => {
  const store = createTakesStore(saving())
  const id = saveTake(store, {
    pieceId: 'minuet-g',
    made: 1,
    tempo: 80,
    meter: '4/4',
    fromBar: 0,
    notes: [{ midi: midi(60), at: 100, held: 50, velocity: 80 }],
    pedals: [],
    length: 4000,
    bars: [0, 1000, 2000, 3000],
  })
  const undo = keepTakeBars(store, id, 0, 1)
  renameTake(store, id, 'Good one')
  undo()
  expect(store.getState().takes[0]).toMatchObject({ name: 'Good one', length: 4000 })
})

it('brings a deleted comment back once, and as it was last written', () => {
  const store = createPiecesStore(saving())
  const id = createComment(store, 'minuet-g', { at: 0, staff: 'treble' }, 'Softer')
  const removed = store.getState().comments?.['minuet-g'] ?? []
  deleteComments(store, 'minuet-g', [id])
  restoreComments(store, 'minuet-g', removed)
  editComment(store, 'minuet-g', id, 'Much softer')
  restoreComments(store, 'minuet-g', removed)
  expect(store.getState().comments?.['minuet-g']).toMatchObject([{ id, text: 'Much softer' }])
})
