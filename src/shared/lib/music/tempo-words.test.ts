import { describe, expect, it } from 'vitest'
import { TEMPO_TERMS, tempoTermWritten, tempoWord } from './tempo-words'

describe('the tempo words', () => {
  it('holds each word once, named in both languages, with a playable speed', () => {
    const ids = TEMPO_TERMS.map((term) => term.word)
    expect(new Set(ids).size).toBe(ids.length)
    for (const term of TEMPO_TERMS) {
      expect(term.word).toMatch(/^[a-z]+(-[a-z]+)*$/)
      expect(term.bpm).toBeGreaterThanOrEqual(20)
      expect(term.bpm).toBeLessThanOrEqual(220)
      expect(term.name.en && term.name.ru && term.meaning.en && term.meaning.ru).toBeTruthy()
      if (term.to !== undefined) expect(term.from).toBeLessThanOrEqual(term.to)
    }
  })

  it('names a speed by the ladder of common words', () => {
    expect([40, 70, 90, 110, 130, 200].map(tempoWord)).toEqual([
      'largo',
      'adagio',
      'andante',
      'moderato',
      'allegro',
      'prestissimo',
    ])
  })

  it('finds a word as it is written', () => {
    expect(tempoTermWritten('Allegro moderato')?.bpm).toBe(120)
  })
})
