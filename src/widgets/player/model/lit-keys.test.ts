import { expect, it } from 'vitest'
import { parseChordSymbol } from '@piano/music'
import { litKeys } from './lit-keys'

const fingers = (symbol: string) => {
  const chord = parseChordSymbol(symbol)
  if (!chord) throw new Error(symbol)
  const { keys, marks } = litKeys(chord)
  return keys.map((key) => {
    const mark = marks.get(key)
    return [key, mark?.tone, mark?.finger?.hand, mark?.finger?.number]
  })
}

it('gives the bass to the left hand and the chord to the right', () => {
  expect(fingers('C')).toEqual([
    [48, 'lh', 'lh', 1],
    [52, 'rh', 'rh', 1],
    [55, 'rh', 'rh', 2],
    [60, 'rh', 'rh', 5],
  ])
})

it.each(['Cm', 'F#7', 'C/G', 'Am9', 'C11', 'C13'])(
  '%s: the hand that plays a key is the hand it is coloured for',
  (symbol) => {
    for (const [, tone, hand] of fingers(symbol)) expect(hand).toBe(tone)
  },
)
