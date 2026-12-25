import { describe, expect, it } from 'vitest'
import { unbroken } from './unbroken'

describe('text kept from breaking badly', () => {
  it('keeps a dash with the word before it', () => {
    expect(unbroken('Доминанта — пятая ступень')).toBe('Доминанта\u00a0— пятая ступень')
  })

  it('keeps a row of numbers in one piece', () => {
    expect(unbroken('Play 3–5–8 and 1-2-3.')).toBe(
      'Play 3\u2060–\u20605\u2060–\u20608 and 1\u2060-\u20602\u2060-\u20603.',
    )
  })

  it('leaves hyphenated words and chord names alone', () => {
    expect(unbroken('двух-трёх нот, C-dur')).toBe('двух-трёх нот, C-dur')
  })
})
