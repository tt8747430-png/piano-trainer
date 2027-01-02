import { describe, expect, it } from 'vitest'
import { midi } from '@piano/music'
import { readDraft, type Draft } from '@/entities/piece'
import {
  chorusAt,
  chorusToggled,
  setSyllable,
  setVerseText,
  syllableAt,
  verseText,
  withLyrics,
} from './lyrics'
import { addToChord, writeNotes } from './notes'

const TUNE = readDraft({
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C'],
  hands: { rh: 'C5/1 D5/1 E5/1 F5/1', lh: 'C3/4' },
})
const LINE = { layer: 'rh' } as const
const starts = [...new Set(TUNE.hands.rh.map((n) => n.startTick))]
const BAR = (starts[1] ?? 0) - (starts[0] ?? 0)
const sung = (...typed: readonly (readonly [note: number, text: string])[]) =>
  verseText(
    typed.reduce((draft, [note, text]) => setSyllable(draft, starts[note] ?? 0, 0, text), TUNE),
    0,
  )

it('holds a syllable over one more note with each underscore', () => {
  expect(sung([0, 'la_'], [3, 'word'], [2, '_'])).toBe('la__ word')
})

it('keeps the words when an underscore has no syllable to hold', () => {
  expect(sung([3, 'word'], [1, '_'])).toBe('word')
})

describe('a word held while another voice moves', () => {
  const TWO_VOICES = readDraft({
    key: 'C',
    meter: '4/4',
    tempo: 80,
    pattern: 'r1',
    lines: ['{verse} C'],
    hands: { rh: 'C5/1 D5/2 E5/1 v2:G4/1@3', lh: 'C3/4' },
  })
  const heldIn = ({ hands }: Draft) => hands.rh.flatMap((n) => n.lyrics?.[0]?.held ?? [])

  it.each([
    ['the word with its underscores', () => setSyllable(TWO_VOICES, 0, 0, 'men__')],
    [
      'an underscore on a later note',
      () => setSyllable(setSyllable(TWO_VOICES, 0, 0, 'men'), 2 * BAR, 0, '_'),
    ],
    ['the whole verse', () => setVerseText(TWO_VOICES, 0, 'men__')],
  ])('counts the notes of its own voice when typed as %s', (_, type) => {
    const typed = type()
    expect(heldIn(typed)).toEqual([1])
    expect(syllableAt(typed, 0, 0)).toBe('men_')
  })

  it('shows an underscore under every note it is held over', () => {
    const word = [{ text: 'men', hyphen: false, held: 2 }]
    const draft = withLyrics(TWO_VOICES, LINE, new Map([[0, word]]))
    expect([syllableAt(draft, 0, 0), verseText(draft, 0)]).toEqual(['men___', 'men___'])
  })
})

const WORDS = [
  [0, 'A-'],
  [1, 'ma-'],
  [2, 'zing'],
  [3, 'grace'],
] as const
const SUNG = WORDS.reduce(
  (draft, [note, text]) => setSyllable(draft, starts[note] ?? 0, 0, text),
  TUNE,
)
it.each([
  ['a note at another pitch', [79], BAR, 'A- ma- zing grace'],
  ['a chord', [67, 72, 76], BAR, 'A- ma- zing grace'],
  ['a note that covers the next one', [79], 2 * BAR, 'A- zing grace'],
])('keeps the word of the beat under %s written over it', (_, keys, ticks, words) => {
  const { draft } = writeNotes(SUNG, 'rh', starts[0] ?? 0, keys.map(midi), ticks)
  expect(verseText(draft, 0)).toBe(words)
})

it('keeps the word when a higher note joins the chord', () => {
  const { draft } = writeNotes(SUNG, 'rh', starts[0] ?? 0, [midi(67)], BAR)
  expect(verseText(addToChord(draft, 'rh', starts[0] ?? 0, midi(84), BAR), 0)).toBe(
    'A- ma- zing grace',
  )
})
it('marks the words of the chosen notes as chorus, and takes the mark off again', () => {
  const chosen = { from: starts[1] ?? 0, to: starts[3] ?? 0 }
  const chorus = chorusToggled(SUNG, 'rh', chosen)
  expect(verseText(chorus, 0)).toBe('A- *ma- zing* grace')
  expect(verseText(chorusToggled(chorus, 'rh', chosen), 0)).toBe('A- ma- zing grace')
})

it('goes on writing the chorus after a chorus word, until a word is taken out of it', () => {
  const one = chorusAt(setSyllable(TUNE, starts[0] ?? 0, 0, 'Glo-'), starts[0] ?? 0, 0, LINE)
  const two = setSyllable(setSyllable(one, starts[1] ?? 0, 0, 'ri-'), starts[2] ?? 0, 0, 'a')
  expect(verseText(two, 0)).toBe('*Glo- ri- a*')
  const out = setSyllable(chorusAt(two, starts[2] ?? 0, 0, LINE), starts[3] ?? 0, 0, 'now')
  expect(verseText(out, 0)).toBe('*Glo- ri-* a now')
})

it('joins two syllables on one note with a tilde inside the word', () => {
  expect(sung([0, 'ria~in'], [1, 'ex-'])).toBe('ria‿in ex-')
  expect(sung([0, 'ria‿'], [1, '‿ex-'])).toBe('ria ex-')
  expect(verseText(setVerseText(TUNE, 0, 'glo- ria~in ~ ex'), 0)).toBe('glo- ria‿in ~ ex')
})
