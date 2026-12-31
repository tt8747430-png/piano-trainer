import { expect, it } from 'vitest'
import { incipitOf } from './incipit'
import type { Piece } from './types'

const piece = (rh: string): Piece => ({
  id: rh,
  title: 'Late',
  kind: 'song',
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C C C C'],
  hands: { rh, lh: 'C3/4 | C3/4 | C3/4 | C3/4' },
})

const notesIn = (rh: string) => {
  const { measures, staves } = incipitOf(piece(rh))()
  return measures.flatMap((bar) =>
    staves.flatMap((staff) =>
      (bar.staves[staff] ?? []).flatMap(({ events }) =>
        events.flatMap((event) => (event.kind === 'notes' ? event.notes.map((n) => n.midi) : [])),
      ),
    ),
  )
}

it('opens a piece with its first two bars, and with the bar the tune enters in when they rest', () => {
  expect(notesIn('C4/4 | D4/4 | E4/4 | F4/4')).toEqual([60, 62])
  expect(notesIn('r/4 | r/4 | r/4 | B4/2 C5/2')).toEqual([71, 72])
})
