import { describe, expect, it } from 'vitest'
import { dateSaid, weekdayMark } from './day-said'

const CHRISTMAS = new Date(2026, 11, 25)

describe('a date said in full', () => {
  it('ends in a whole word in Russian, so a sentence can close after it', () => {
    expect(dateSaid(CHRISTMAS, 'ru')).toBe('25 декабря 2026 года')
  })

  it('stays as it is in English', () => {
    expect(dateSaid(CHRISTMAS, 'en')).toBe('25 December 2026')
  })
})

describe('weekdayMark', () => {
  const week = (locale: string) =>
    Array.from({ length: 7 }, (_, i) => weekdayMark(new Date(2026, 0, 5 + i, 12), locale)).join(' ')

  it('heads a calendar column as each language writes it', () => {
    expect(week('ru')).toBe('Пн Вт Ср Чт Пт Сб Вс')
    expect(week('en')).toBe('M T W T F S S')
  })
})
