import { expect, it } from 'vitest'
import { incipitSteps } from './incipit'
import type { Piece } from './types'

it('shows the notes the tune enters with when its first bars are rests', () => {
  const piece: Piece = {
    id: 'late',
    title: 'Late',
    kind: 'song',
    key: 'C',
    meter: '4/4',
    tempo: 80,
    pattern: 'r1',
    lines: ['{verse} C C C C'],
    hands: { rh: 'r/4 | r/4 | r/4 | B4/2 C5/2', lh: 'C3/4 | C3/4 | C3/4 | C3/4' },
  }
  expect(incipitSteps(piece)).toEqual([0, 1])
})
