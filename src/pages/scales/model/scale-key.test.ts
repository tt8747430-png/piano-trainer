import { keySymbol, note, noteParam } from '@piano/music'
import { expect, it } from 'vitest'
import { keyOfScale } from './scale-key'

it.each([
  [note('A', -1), 'harmonic', 'A♭m'],
  [note('G', 1), 'harmonic', 'G#m'],
  [note('C', 1), 'major', 'C#'],
  [note('D', -1), 'major', 'D♭'],
  [note('D', 1), 'major', 'E♭'],
] as const)(
  'keeps the spelling of the scale when it can be a key signature (%#)',
  (root, kind, symbol) => {
    const key = keyOfScale(noteParam(root), kind)
    expect(key && keySymbol(key)).toBe(symbol)
  },
)
