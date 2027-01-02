import { expect, it } from 'vitest'
import { arpeggioFingering } from './fingering'
import { midi } from './pitch'

const THIRD = { major: 4, minor: 3 }

it.each([
  ['major', 'rh', '1231235', ['C', 'D', 'E', 'F', 'G', 'A', 'B', 'F#']],
  ['minor', 'rh', '1231235', ['C', 'D', 'E', 'F', 'G', 'A', 'B', 'Eb']],
  ['major', 'rh', '4124124', ['Db', 'Eb', 'Ab', 'Bb']],
  ['minor', 'rh', '4124124', ['C#', 'F#', 'G#']],
  ['minor', 'rh', '2312312', ['Bb']],
  ['major', 'lh', '5421421', ['C', 'F', 'G']],
  ['major', 'lh', '5321321', ['D', 'E', 'A', 'B', 'F#']],
  ['minor', 'lh', '5421421', ['C', 'D', 'E', 'F', 'G', 'A', 'B', 'Eb']],
  ['major', 'lh', '2142142', ['Db', 'Eb', 'Ab']],
  ['minor', 'lh', '2142142', ['C#', 'F#', 'G#']],
  ['major', 'lh', '3213213', ['Bb']],
  ['minor', 'lh', '3213213', ['Bb']],
] as const)('fingers the %s arpeggio over two octaves, %s, %s', (quality, hand, fingers, roots) => {
  const ROOTS = 'C C# D Eb E F F# G G# A Bb B'.split(' ')
  const SAME: Record<string, string> = { Db: 'C#', Ab: 'G#' }
  const played = roots.map((root) => {
    const bottom = 48 + ROOTS.indexOf(SAME[root] ?? root)
    const keys = [0, THIRD[quality], 7, 12, 12 + THIRD[quality], 19, 24].map((up) =>
      midi(bottom + up),
    )
    return [root, arpeggioFingering(keys, hand).join('')]
  })
  expect(played).toEqual(roots.map((root) => [root, fingers]))
})

it.each([
  ['F# A D', [54, 57, 62, 66, 69, 74, 78], '3213213'],
  ['A D F#', [57, 62, 66, 69, 74, 78, 81], '5321321'],
  ['E G# C#', [52, 56, 61, 64, 68, 73, 76], '5421421'],
])('fingers the left hand’s inversion from %s', (_, keys, fingers) => {
  expect(arpeggioFingering(keys.map(midi), 'lh').join('')).toBe(fingers)
})

it.each([
  ['Eb Gb A B', [63, 66, 69, 71, 75], '34123'],
  ['Eb Gb A B over two octaves', [63, 66, 69, 71, 75, 78, 81, 83, 87], '341234123'],
  ['Eb Gb Bb B', [63, 66, 70, 71, 75], '23412'],
  ['Ab Db F', [68, 73, 77, 80], '2412'],
  ['Ab Db F over two octaves', [68, 73, 77, 80, 85, 89, 92], '2412412'],
])('gives each key before the thumb its own finger from %s', (_, keys, fingers) => {
  expect(arpeggioFingering(keys.map(midi), 'rh').join('')).toBe(fingers)
})
