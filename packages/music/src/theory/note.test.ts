import { expect, it } from 'vitest'
import { noteFromParam, noteName, noteParam, type SpelledNote } from './note'

it.each<[SpelledNote, string]>([
  [{ letter: 'C', accidental: 0 }, 'C'],
  [{ letter: 'E', accidental: -1 }, 'Eb'],
  [{ letter: 'F', accidental: 2 }, 'F##'],
  [{ letter: 'F', accidental: 3 }, 'G#'],
  [{ letter: 'B', accidental: -3 }, 'Ab'],
])('%j is %s in an address', (spelled, param) => {
  expect(noteParam(spelled)).toBe(param)
  expect(noteName(noteFromParam(noteParam(spelled)))).not.toBe('')
})
