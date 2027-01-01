import { expect, it } from 'vitest'
import { midi, note, noteSpeller } from '@piano/music'
import { keyDescription, keyLook, leansFlat, type KeyMark, type KeyStateWords } from './key-look'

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
  expect(shown({ tone: 'scale', note: note('G') })?.text).toBe('Sol')
  expect(
    shown(
      { tone: 'scale', note: note('B') },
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
  expect(shown({ tone: '5th', text: '5', note: note('G') })).toMatchObject({
    text: '5',
    note: 'Sol',
  })
})

it('names a missing key inside its ring without painting it as played', () => {
  const missing = keyLook(
    midi(67),
    {
      marks: new Map([[midi(67), { tone: '5th', text: '5', note: note('G'), state: 'missing' }]]),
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
        { tone: 'rh', note: note('G'), finger: { hand: 'rh', number: 5 } } satisfies KeyMark,
      ],
    ]),
  }
  const text = { namedKeys: 'c', spell: syllables } as const
  expect(keyLook(midi(67), states, { ...text, hands: true })).toMatchObject({
    fill: 'rh',
    label: { text: 'Sol' },
    finger: { hand: 'rh', number: 5 },
  })
  expect(keyLook(midi(67), states, text).finger).toBeUndefined()
})

it.each([
  ['flats', note('E', -1), 'G♭'],
  ['sharps', note('C', 1), 'F♯'],
  ['neither', note('G'), 'F♯'],
])('names the keys not lit in %s when the lit ones have them', (_, lit, name) => {
  const marks = new Map([[midi(63), { tone: 'scale', note: lit } satisfies KeyMark]])
  const look = keyLook(midi(66), { marks }, { namedKeys: 'all', flats: leansFlat(marks) })
  expect(look.label).toEqual({ kind: 'name', text: name })
})

const WORDS: KeyStateWords = {
  right: 'Correct',
  wrong: 'Wrong',
  missing: 'Missing',
  pedal: 'Pedal',
  played: 'Played',
  tonic: 'Tonic',
  lower: 'Lower',
  roles: {
    root: 'Root',
    '3rd': 'Third',
    '5th': 'Fifth',
    '7th': 'Seventh',
    '9th': 'Ninth',
    '11th': 'Eleventh',
    '13th': 'Thirteenth',
  },
  finger: ({ number }) => `Finger ${number}`,
  list: (items) => items.join(', '),
}

it.each([
  ['alone', { tone: 'right' }, 'Correct'],
  ['with its note', { tone: 'right', note: note('G') }, 'G, Correct'],
] satisfies [string, KeyMark, string][])('says that a right key is right, %s', (_, mark, said) => {
  const look = keyLook(midi(67), { marks: new Map([[midi(67), mark]]) }, { namedKeys: 'none' })
  expect(keyDescription(look, WORDS)).toBe(said)
})
