import { expect, it } from 'vitest'
import { midi, note, noteName, type SpelledNote } from '@piano/music'
import { playedInterval } from './played-interval'

const played = (from: SpelledNote, ...keys: number[]) => {
  const found = playedInterval(
    keys.map((key) => midi(key)),
    from,
  )
  return found && [noteName(found.root), found.name]
}
const C = note('C')

it.each([
  ['in either order, from the lower key', [67, 60], ['C', 'P5']],
  ['as a tritone that reads with naturals', [59, 65], ['B', 'd5']],
  ['as an augmented 4th when the upper key is a sharp', [60, 66], ['C', 'A4']],
  ['from a black key', [61, 65], ['D♭', 'M3']],
  ['wider than an octave', [60, 76], ['C', 'M10']],
])('names two keys played together %s', (_, keys, expected) => {
  expect(played(C, ...keys)).toEqual(expected)
})

it('keeps the spelling of the note chosen on the page', () => {
  expect(played(note('C', 1), 61, 68)).toEqual(['C#', 'P5'])
})

it('is silent about one key, three keys and more than two octaves', () => {
  expect(played(C, 60)).toBeUndefined()
  expect(played(C, 60, 64, 67)).toBeUndefined()
  expect(played(C, 48, 75)).toBeUndefined()
})
