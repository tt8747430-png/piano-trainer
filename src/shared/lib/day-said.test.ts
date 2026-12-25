import { describe, expect, it } from 'vitest'
import { dateSaid } from './day-said'

const CHRISTMAS = new Date(2026, 11, 25)

describe('a date said in full', () => {
  it('ends in a whole word in Russian, so a sentence can close after it', () => {
    expect(dateSaid(CHRISTMAS, 'ru')).toBe('25 декабря 2026 года')
  })

  it('stays as it is in English', () => {
    expect(dateSaid(CHRISTMAS, 'en')).toBe('25 December 2026')
  })
})
