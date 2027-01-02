import { describe, expect, it } from 'vitest'
import { note } from '@piano/music'
import { heardSounds, isHeardFirst, type HeardBlock } from './listen-sounds'

const keys = (block: HeardBlock) => heardSounds(block).map(({ midi }) => midi)

describe('what a listen-first example plays', () => {
  it('plays an interval from its lower note up', () => {
    expect(keys({ kind: 'interval', root: note('C'), interval: 'P5' })).toEqual([60, 67])
  })

  it('plays a line of notes in order', () => {
    expect(keys({ kind: 'notes', clef: 'treble', notes: 'C4/1 D4/1 E4/1' })).toEqual([60, 62, 64])
  })

  it('plays each chord of a row', () => {
    const sounds = heardSounds({ kind: 'chords', symbols: ['C', 'F'] })
    expect(new Set(sounds.map(({ at }) => at)).size).toBe(2)
  })

  it('plays chords that stand apart as they are written', () => {
    expect(keys({ kind: 'chords', symbols: ['C', 'Cm'], apart: true })).toEqual([
      60, 64, 67, 60, 63, 67,
    ])
  })

  it('keeps the melody note on top of every chord', () => {
    const sounds = heardSounds({ kind: 'chords', symbols: ['C', 'Am'], melody: note('E') })
    const starts = [...new Set(sounds.map(({ at }) => at))]
    const tops = starts.map((start) =>
      Math.max(...sounds.filter(({ at }) => at === start).map(({ midi }) => midi)),
    )
    expect(tops).toEqual([76, 76])
  })

  it('hides only what the lesson marks to be heard first', () => {
    expect(isHeardFirst({ kind: 'chords', symbols: ['C'], listen: true })).toBe(true)
    expect(isHeardFirst({ kind: 'chords', symbols: ['C'] })).toBe(false)
  })
})
