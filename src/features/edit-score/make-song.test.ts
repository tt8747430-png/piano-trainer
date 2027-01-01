import { describe, expect, it } from 'vitest'
import { instrumentNamed, soundOfInstrument } from '@/entities/piece'
import { lowerClefOf, INSTRUMENT_IDS, instrumentInfo, instrumentStaff } from './make-song'

describe('the instruments a new song offers', () => {
  it('reads each from the data, named in both languages', () => {
    expect(INSTRUMENT_IDS).toHaveLength(14)
    for (const voice of INSTRUMENT_IDS) {
      const { name, range } = instrumentInfo(voice)
      expect(name.en && name.ru).toBeTruthy()
      expect(range.comfortable[0]).toBeGreaterThanOrEqual(range.professional[0])
    }
  })

  it('knows the clarinet sounds a tone lower and the organ has a bass staff', () => {
    expect(instrumentStaff('clarinet').transposition).toBe(2)
    expect(lowerClefOf('organ')).toBe('bass')
    expect(lowerClefOf('flute')).toBeUndefined()
  })
})

describe('the player of each instrument a new song offers', () => {
  it('is a singer only for the voices, though «Альт» is both the alto and the viola', () => {
    const sung = INSTRUMENT_IDS.filter((id) => instrumentNamed(instrumentInfo(id).name) === 'voice')
    const voices = INSTRUMENT_IDS.filter((id) => instrumentInfo(id).family === 'voices')
    expect(sung).toEqual(voices)
  })
})

describe('the sound of each instrument a new song offers', () => {
  it('plays the Organ as a church organ and, until they have samples, the rest as a piano', () => {
    const sounds = Object.fromEntries(
      INSTRUMENT_IDS.map((id) => [id, soundOfInstrument(instrumentNamed(instrumentInfo(id).name))]),
    )
    for (const id of INSTRUMENT_IDS)
      expect(sounds[id]).toBe(id === 'organ' ? 'churchOrgan' : 'piano')
  })
})
