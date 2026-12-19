import { describe, expect, it } from 'vitest'
import { readHarmony } from './harmony'
import { parseXml } from './xml'

const harmony = (kind: string, step = 'C', alter = 0) =>
  readHarmony(
    parseXml(
      `<harmony><root><root-step>${step}</root-step>${alter ? `<root-alter>${alter}</root-alter>` : ''}</root><kind>${kind}</kind></harmony>`,
    ),
  )?.quality

describe('reading every MusicXML chord kind', () => {
  it('reads 11ths and 13ths', () => {
    expect(harmony('dominant-11th')).toBe('n11')
    expect(harmony('minor-11th')).toBe('m11')
    expect(harmony('major-11th')).toBe('maj11')
    expect(harmony('dominant-13th')).toBe('n13')
    expect(harmony('minor-13th')).toBe('m13')
    expect(harmony('major-13th')).toBe('maj13')
  })

  it('reads the named chords as the chords they sound', () => {
    expect(harmony('Neapolitan', 'D', -1)).toBe('maj')
    expect(harmony('Tristan', 'F')).toBe('hd')
    expect(harmony('German', 'A', -1)).toBe('d7')
    expect(harmony('Italian', 'A', -1)).toBe('d7')
  })
})
