import type { ScoreAnnotation } from '@piano/music/notation'
import { expect, it } from 'vitest'
import { createPiecesStore } from '@/entities/piece'
import { createMemoryStorage } from '@/shared/lib'
import { clearAnnotations, setAnnotation } from './annotate'

const MARKS: readonly ScoreAnnotation[] = [
  { at: 0, staff: 'treble', kind: 'text', value: 'sing out' },
  { at: 0, staff: 'treble', kind: 'pause' },
  { at: 4, staff: 'treble', kind: 'breath' },
]

it('clears the marks of one place, and brings them back on Undo beside what was marked since', () => {
  const store = createPiecesStore({
    storage: createMemoryStorage(),
    otherTabs: new EventTarget(),
  })
  const [text, pause, breath] = MARKS
  for (const mark of MARKS) setAnnotation(store, 'amazing', mark)
  const undo = clearAnnotations(store, 'amazing', 0, 'treble')
  expect(store.getState().annotations.amazing).toEqual([breath])
  const circle: ScoreAnnotation = { at: 8, staff: 'treble', kind: 'circle' }
  setAnnotation(store, 'amazing', circle)
  undo()
  expect(store.getState().annotations.amazing).toEqual([breath, circle, text, pause])
})
