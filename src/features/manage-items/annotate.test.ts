import type { ScoreAnnotation } from '@piano/music/notation'
import { expect, it } from 'vitest'
import { createPiecesStore } from '@/entities/piece'
import { createMemoryStorage } from '@/shared/lib'
import { clearAnnotations, pressAnnotation, setAnnotation } from './annotate'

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

it('takes off a mark pressed again, puts another finger in its place, and never takes off typed text', () => {
  const store = createPiecesStore({
    storage: createMemoryStorage(),
    otherTabs: new EventTarget(),
  })
  const marks = () => store.getState().annotations['amazing']
  const finger = (value: 1 | 3): ScoreAnnotation => ({
    at: 0,
    staff: 'treble',
    kind: 'fingering',
    value,
  })
  const text: ScoreAnnotation = { at: 0, staff: 'treble', kind: 'text', value: 'slower' }
  pressAnnotation(store, 'amazing', text)
  pressAnnotation(store, 'amazing', text)
  pressAnnotation(store, 'amazing', finger(1))
  pressAnnotation(store, 'amazing', finger(3))
  expect(marks()).toEqual([text, finger(3)])
  pressAnnotation(store, 'amazing', finger(3))
  expect(marks()).toEqual([text])
})
