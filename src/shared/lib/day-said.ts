import { formatLocale } from './format-locale'
const DAY = 86_400_000

const formats = new Map<string, Intl.DateTimeFormat>()
function said(at: string | number | Date, locale: string, options: Intl.DateTimeFormatOptions) {
  const key = `${locale} ${JSON.stringify(options)}`
  let format = formats.get(key)
  if (!format) {
    format = new Intl.DateTimeFormat(formatLocale(locale), options)
    formats.set(key, format)
  }
  return format.format(new Date(at))
}

export const shortDateSaid = (at: string | number | Date, locale: string): string =>
  said(at, locale, { day: 'numeric', month: 'short' })

export const monthDaySaid = (at: string | number | Date, locale: string): string =>
  said(at, locale, { day: 'numeric', month: 'long' })

export const weekdaySaid = (at: string | number | Date, locale: string): string =>
  said(at, locale, { weekday: 'long', day: 'numeric', month: 'long' })

const TWO_LETTERS = 2

export function weekdayMark(at: string | number | Date, locale: string): string {
  const short = said(at, locale, { weekday: 'short' })
  return short.length === TWO_LETTERS
    ? short.charAt(0).toLocaleUpperCase(locale) + short.slice(1)
    : said(at, locale, { weekday: 'narrow' })
}

export const dateSaid = (at: string | number | Date, locale: string): string =>
  said(at, locale, { dateStyle: 'long' }).replace(/г\.$/, 'года')

export const momentSaid = (at: string | number | Date, locale: string): string =>
  said(at, locale, { dateStyle: 'medium', timeStyle: 'short' })

export const clockSaid = (at: string | number | Date, locale: string): string =>
  said(at, locale, { timeStyle: 'short' })

export function daySaid(at: string | number, locale: string, now: number, opens = true): string {
  const then = new Date(at)
  const days = Math.round(
    (new Date(now).setHours(0, 0, 0, 0) - new Date(then).setHours(0, 0, 0, 0)) / DAY,
  )
  const text =
    days < 7
      ? new Intl.RelativeTimeFormat(formatLocale(locale), { numeric: 'auto' }).format(-days, 'day')
      : shortDateSaid(then, locale)
  return opens ? text.charAt(0).toLocaleUpperCase(locale) + text.slice(1) : text
}
