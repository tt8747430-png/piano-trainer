import { expect, it } from 'vitest'
import { chordSymbol } from '.'
import { chordsHolding } from './chords-holding'
import { C_MAJOR } from './key'
import { midi } from './pitch'

const holding = (...keys: number[]) => {
  const { inKey, others } = chordsHolding(
    keys.map((key) => midi(key)),
    C_MAJOR,
  )
  const shown = (found: typeof inKey) =>
    found.map(
      ({ root, quality, keys: whole }) => `${chordSymbol({ root, quality })} ${whole.join(' ')}`,
    )
  return { inKey: shown(inKey), others: shown(others) }
}

it('two notes are completed to the chords of the key first, triads before sevenths', () => {
  expect(holding(60, 64).inKey).toEqual([
    'C 60 64 67',
    'Am 60 64 69',
    'Cmaj7 60 64 67 71',
    'Fmaj7 60 64 65 69',
    'Am7 60 64 67 69',
  ])
  expect(holding(60, 64).others).toContain('C7 60 64 67 70')
})

it('a whole triad is completed to its sevenths and never offers itself', () => {
  expect(holding(67, 71, 74).inKey).toEqual(['Em7 67 71 74 76', 'G7 67 71 74 77'])
})

it('one note alone offers nothing', () => {
  expect(holding(60, 72)).toEqual({ inKey: [], others: [] })
})
