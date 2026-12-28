import { expect, it } from 'vitest'
import { midi, note, noteSpeller } from '@piano/music'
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
  keyLook(midi(67), { marks: new Map([[midi(67), mark]]) }, { namedKeys: 'c', spell }).label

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
    {
      marks: new Map([[midi(67), { tone: '5th', label: '5', note: note('G'), state: 'missing' }]]),
    },
    { namedKeys: 'c', spell: syllables },
  )
  expect(missing).toMatchObject({
    fill: 'white',
    state: 'missing',
    label: { text: '5', note: 'Sol' },
  })
})

it('shows the finger beside the note only when the hands are shown', () => {
  const states = {
    marks: new Map([
      [
        midi(67),
        { tone: 'rh', label: note('G'), finger: { hand: 'rh', number: 5 } } satisfies KeyMark,
      ],
    ]),
  }
  const text = { namedKeys: 'c', spell: syllables } as const
  expect(keyLook(midi(67), states, { ...text, fingers: true })).toMatchObject({
    fill: 'rh',
    label: { text: 'Sol' },
    finger: { hand: 'rh', number: 5 },
  })
  expect(keyLook(midi(67), states, text).finger).toBeUndefined()
})
