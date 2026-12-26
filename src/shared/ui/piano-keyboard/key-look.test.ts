import { expect, it } from 'vitest'
import { midi, note, noteSpeller } from '@/shared/lib/music'
import { keyLook, type KeyMark } from './key-look'

const syllables = noteSpeller('syllables', {
  C: 'Do',
  D: 'Re',
  E: 'Mi',
  F: 'Fa',
  G: 'Sol',
  A: 'La',
  B: 'Ti',
})

const shown = (mark: KeyMark, spell = syllables) =>
  keyLook(
    midi(67),
    { marks: new Map([[midi(67), mark]]) },
    { namedKeys: 'c', markNotes: true, spell },
  ).label

it('names a lit key the way the learner names notes', () => {
  expect(shown({ tone: 'scale', label: note('G') })?.text).toBe('Sol')
  expect(
    shown(
      { tone: 'scale', label: note('B') },
      noteSpeller('german', {
        C: '',
        D: '',
        E: '',
        F: '',
        G: '',
        A: '',
        B: '',
      }),
    )?.text,
  ).toBe('H')
})

it('keeps a degree or a finger as it is, with the note under it', () => {
  expect(shown({ tone: '5th', label: '5', note: note('G') })).toMatchObject({
    text: '5',
    note: 'Sol',
  })
})

it('names a missing key inside its ring without painting it as played', () => {
  const missing = keyLook(
    midi(67),
    { marks: new Map([[midi(67), { tone: '5th', label: '5', note: note('G'), missing: true }]]) },
    { namedKeys: 'c', markNotes: true, spell: syllables },
  )
  expect(missing).toMatchObject({
    fill: 'white',
    outlined: true,
    label: { text: '5', note: 'Sol' },
  })
})
