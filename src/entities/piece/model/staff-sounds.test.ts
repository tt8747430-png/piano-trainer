import { describe, expect, it } from 'vitest'
import { soundOfInstrument, staffSounds } from './staff-sounds'
import { INSTRUMENTS } from './types'

describe('soundOfInstrument', () => {
  it('sounds a score’s organ as a pipe organ, as Dorico’s Organ does', () => {
    expect(soundOfInstrument('organ')).toBe('churchOrgan')
  })

  it('sounds every other instrument as the piano until it has its own samples', () => {
    for (const instrument of INSTRUMENTS.filter((each) => each !== 'organ'))
      expect(soundOfInstrument(instrument)).toBe('piano')
  })
})

describe('staffSounds', () => {
  it('gives each staff its player’s instrument, the piano’s grand staff included', () => {
    const sounds = staffSounds({
      staves: [{ name: 'Organ' }, { name: 'Organ' }, { name: 'Flute' }],
    })
    expect(Object.fromEntries(sounds)).toEqual({
      staff0: 'churchOrgan',
      staff1: 'churchOrgan',
      staff2: 'piano',
      treble: 'piano',
      bass: 'piano',
    })
  })
})
