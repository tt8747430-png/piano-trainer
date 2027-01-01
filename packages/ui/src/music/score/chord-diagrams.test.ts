import { expect, it } from 'vitest'
import { C_MAJOR } from '@piano/music'
import { notate } from '@piano/music/notation'
import { chordList, chordsUsed, diagramsAbove } from './chord-diagrams'

it.each([
  ['far apart', [0, 200, 400]],
  ['close together', [0, 30, 60]],
  ['up to the end of the line', [0, 200, 480]],
])('keeps the diagrams above chords %s off each other and on the line', (_, places) => {
  const drawn = diagramsAbove(
    places.map((left) => ({ symbol: 'C7', left })),
    500,
  )
  expect(drawn).toHaveLength(places.length)
  drawn.forEach(({ left, width }, at) => {
    expect(left + width).toBeLessThanOrEqual((drawn[at + 1]?.left ?? 500) + 0.001)
  })
})

it.each([
  ['a transposing part', 'staff1', ['A7']],
  ['the staff at concert pitch', 'staff0', ['G7']],
] as const)('lists the chords as %s on top reads them', (_, top, symbols) => {
  const score = notate(
    {
      key: C_MAJOR,
      meter: '4/4',
      bars: [{ startTick: 0, beats: 4 }],
      chords: [{ startTick: 0, symbol: 'G7' }],
      notes: [],
      staves: [{ clef: 'treble' }, { clef: 'treble', transposition: 2 }],
    },
    { staves: ['staff0', 'staff1'] },
  )
  expect(chordsUsed([score], top, false)).toEqual(symbols)
})

it('leaves out a symbol that names no chord', () => {
  expect(diagramsAbove([{ symbol: '?', left: 0 }], 500)).toEqual([])
  expect(chordList(['?'], { width: 480, most: 400, name: 16 }).height).toBe(0)
})

it('makes a long list smaller so that it leaves half the page to the music', () => {
  const roots = ['C', 'D', 'E', 'F', 'G', 'A', 'B']
  const many = roots.flatMap((root) => ['', 'm', '7', 'm7', 'maj7', '9'].map((end) => root + end))
  const { chords, height } = chordList(many, { width: 600, most: 400, name: 16 })
  expect(chords.map(({ symbol }) => symbol)).toEqual(many)
  expect(height).toBeLessThanOrEqual(400)
  expect(Math.max(...chords.map(({ left, width }) => left + width))).toBeLessThanOrEqual(600)
})
