import { expect, it } from 'vitest'
import { chordSymbol, readChordSymbol } from '@piano/music'
import { builderChord, builderOf, type BuilderChoice } from './chord-builder'

it.each<[string, Partial<BuilderChoice>, string]>([
  ['C/F', {}, 'C/F'],
  ['C/F', { quality: 'min' }, 'Cm/F'],
  ['C/F', { letter: 'F' }, 'F'],
  ['C/F', { letter: 'D', quality: 'min' }, 'Dm/F'],
  ['C/E', { letter: 'F' }, 'F/A'],
])('%s with %j is %s', (symbol, change, next) => {
  const chord = builderChord({ ...builderOf(readChordSymbol(symbol)), ...change })
  expect(chordSymbol(chord)).toBe(next)
})
