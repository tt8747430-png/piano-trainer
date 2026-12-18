import { describe, expect, it } from 'vitest'
import { lowerClefOf, transpositionOf, INSTRUMENT_IDS, instrumentInfo } from './make-song'

describe('the instruments a new song offers', () => {
  it('reads each from the data, named in both languages', () => {
    expect(INSTRUMENT_IDS).toHaveLength(13)
    for (const voice of INSTRUMENT_IDS) {
      const { name, range } = instrumentInfo(voice)
      expect(name.en && name.ru).toBeTruthy()
      expect(range.comfortable[0]).toBeGreaterThanOrEqual(range.professional[0])
    }
  })

  it('knows the clarinet sounds a tone lower and the organ has a bass staff', () => {
    expect(transpositionOf('clarinet')).toBe(2)
    expect(lowerClefOf('organ')).toBe('bass')
    expect(lowerClefOf('flute')).toBeUndefined()
  })
})
