import { describe, expect, it } from 'vitest'
import { catalogPatterns } from '@/entities/pattern'
import { arrangePiece, ownChoice, type ChartPiece } from '@/entities/piece'
import { heardInOrder } from './export-audio'

const piece = (id: string, notes: string): ChartPiece => ({
  id,
  kind: 'song',
  title: id,
  key: 'C',
  meter: '4/4',
  tempo: 60,
  pattern: 'r1',
  lines: ['{verse} C'],
  staves: [{ notes }],
})
const heard = (each: ChartPiece) => ({
  performance: arrangePiece(each, ownChoice(each), catalogPatterns),
  tempo: 60,
})

describe('audio of a song in movements', () => {
  it('plays the movements one after another with a pause between them', () => {
    const first = heardInOrder([heard(piece('a', 'C5/4'))])
    const both = heardInOrder([heard(piece('a', 'C5/4')), heard(piece('b', 'A5/4'))])
    const second = both.sounds.filter((sound) => sound.at > first.end)
    expect(second.length).toBeGreaterThan(0)
    expect(Math.min(...second.map((sound) => sound.at))).toBeCloseTo(first.end + 3)
    expect(both.end).toBeGreaterThan(first.end + 3)
  })
})
