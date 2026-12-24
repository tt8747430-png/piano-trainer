import { describe, expect, it } from 'vitest'
import { note } from '@/shared/lib/music'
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

  it('hides only what the lesson marks to be heard first', () => {
    expect(isHeardFirst({ kind: 'chords', symbols: ['C'], listen: true })).toBe(true)
    expect(isHeardFirst({ kind: 'chords', symbols: ['C'] })).toBe(false)
  })
})
