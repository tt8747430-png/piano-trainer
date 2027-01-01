import { describe, expect, it } from 'vitest'
import { catalogPatterns } from '@/entities/pattern'
import { arrangePiece, ownChoice, type ChartPiece } from '@/entities/piece'
import { AudioUnavailableError, exportAudio, heardInOrder } from './export-audio'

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
    const ring = 2
    const end = first.seconds - ring
    const second = both.sounds.filter((sound) => sound.at > end)
    expect(second.length).toBeGreaterThan(0)
    expect(Math.min(...second.map((sound) => sound.at))).toBeCloseTo(end + 3)
    expect(both.seconds).toBeGreaterThan(first.seconds + 3)
  })

  it.each([
    [true, 4],
    [false, 0],
  ])('has the metronome only where it is asked for: %s', (click, clicks) => {
    const { sounds } = heardInOrder([heard(piece('a', 'C5/4'))], click)
    expect(sounds.filter(({ kind }) => kind === 'click')).toHaveLength(clicks)
  })
})

it.each([
  ['samples that did not load', () => Promise.resolve(null), AudioUnavailableError],
  ['audio that stopped', () => Promise.reject(new RangeError('too long')), RangeError],
])('tells of %s instead of ending in silence', async (_, bounce, problem) => {
  await expect(exportAudio({ bounce }, { sounds: [], seconds: 1 }, 'Song')).rejects.toBeInstanceOf(
    problem,
  )
})
