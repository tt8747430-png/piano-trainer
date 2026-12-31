import { expect, it } from 'vitest'
import { midi } from '@piano/music'
import { readDraft } from '@/entities/piece'
import { setSyllable, verseText } from './lyrics'
import { addToChord, writeNotes } from './notes'

const TUNE = readDraft({
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C'],
  hands: { rh: 'C5/1 D5/1 E5/1 F5/1', lh: 'C3/4' },
})
const starts = [...new Set(TUNE.hands.rh.map((n) => n.startTick))]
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
const BAR = (starts[1] ?? 0) - (starts[0] ?? 0)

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
