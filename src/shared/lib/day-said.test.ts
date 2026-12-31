import { describe, expect, it } from 'vitest'
import { dateSaid, daySaid, monthDaySaid, weekdayMark, weekdaySaid } from './day-said'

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

describe('a day of another year', () => {
  const said = (now: Date, locale: string) => [
    daySaid(CHRISTMAS.getTime(), locale, now.getTime()),
    monthDaySaid(CHRISTMAS, locale, now.getTime()),
    weekdaySaid(CHRISTMAS, locale, now.getTime()),
  ]

  it('is said with its year', () => {
    const later = new Date(2027, 0, 8)
    expect(said(later, 'en')).toEqual([
      '25 Dec 2026',
      '25 December 2026',
      'Friday, 25 December 2026',
    ])
    expect(said(later, 'ru')[1]).toBe('25 декабря 2026 года')
  })

  it('goes without it in its own year, and yesterday stays yesterday', () => {
    expect(said(new Date(2026, 11, 31, 12), 'en')[1]).toBe('25 December')
    expect(daySaid(new Date(2026, 11, 31).getTime(), 'en', new Date(2027, 0, 1).getTime())).toBe(
      'Yesterday',
    )
  })
})
