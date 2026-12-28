import { describe, expect, it } from 'vitest'
import { sameKey } from './circle'
import { keyMovedTo, keySymbol } from './key'
import { note } from './note'
import { keyNamed } from './testing'

describe('two keys are the same when their tonic, their third and their mode agree', () => {
  it.each([
    ['C', 'C', true],
    ['C', 'Am', false],
    ['C#', 'Db', false],
    ['Dm', 'D dorian', false],
    ['D dorian', 'D dorian', true],
    ['D dorian', 'D phrygian', false],
    ['G', 'G mixolydian', false],
    ['C', 'open', false],
  ])('%s and %s: %s', (a, b, same) => {
    expect(sameKey(keyNamed(a), keyNamed(b))).toBe(same)
  })
})

describe('a key moved to another tonic keeps everything else', () => {
  it.each([
    ['C', 'E♭'],
    ['Am', 'Cm'],
    ['D dorian', 'E dorian'],
    ['G mixolydian', 'B♭ mixolydian'],
  ])('%s to the tonic of %s', (from, to) => {
    expect(keySymbol(keyMovedTo(keyNamed(from), keyNamed(to).tonic))).toBe(to)
  })

  it('leaves an open key open', () => {
    expect(keyMovedTo(keyNamed('open'), note('E'))).toEqual(keyNamed('open'))
  })
})
