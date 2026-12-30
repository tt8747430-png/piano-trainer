import { expect, it } from 'vitest'
import { arrangePiece, ownChoice, type ChartPiece } from '@/entities/piece'
import { catalogPatterns } from '@/entities/pattern'
import { handReach } from './hand-reach'

const song = (rh: string, lines = ['{verse} C C']) => {
  const piece: ChartPiece = {
    id: 'reach',
    kind: 'song',
    title: 'Reach',
    key: 'C',
    meter: '4/4',
    tempo: 80,
    pattern: 'r1',
    lines,
    hands: { rh, lh: 'C3/4 | C3/4' },
  }
  return handReach(arrangePiece(piece, ownChoice(piece), catalogPatterns))
}

it.each([
  ['every chord fits', 'C4+E4+G4/4 | C4/4', { count: 0, bar: 1 }],
  ['two octaves in bar 2', 'C4/4 | C4+C6/4', { count: 1, bar: 2 }],
  ['the same two octaves rolled', 'C4/4 | C4+C6/4[arp]', { count: 0, bar: 1 }],
])('%s', (_, rh, said) => {
  expect(song(rh)).toEqual(said)
})

it('counts a repeated chord once', () => {
  expect(song('C4/4 | C4+C6/4', ['{verse} |: C C :|'])).toEqual({ count: 1, bar: 2 })
})
