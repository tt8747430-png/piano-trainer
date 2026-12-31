import { sentenceStart } from './sentence-start'
import { formatLocale } from '@piano/ui/lib'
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

const yearUnlessNow = (at: string | number | Date, now: number): Intl.DateTimeFormatOptions =>
  new Date(at).getFullYear() === new Date(now).getFullYear() ? {} : { year: 'numeric' }

const wholeYear = (text: string): string => text.replace(/г\.$/, 'года')

export const monthDaySaid = (
  at: string | number | Date,
  locale: string,
  now: number = Date.now(),
): string =>
  wholeYear(said(at, locale, { day: 'numeric', month: 'long', ...yearUnlessNow(at, now) }))

export const weekdaySaid = (
  at: string | number | Date,
  locale: string,
  now: number = Date.now(),
): string =>
  wholeYear(
    said(at, locale, { weekday: 'long', day: 'numeric', month: 'long', ...yearUnlessNow(at, now) }),
  )

const TWO_LETTERS = 2

export function weekdayMark(at: string | number | Date, locale: string): string {
  const short = said(at, locale, { weekday: 'short' })
  return short.length === TWO_LETTERS
    ? sentenceStart(short, locale)
    : said(at, locale, { weekday: 'narrow' })
}

export const dateSaid = (at: string | number | Date, locale: string): string =>
  wholeYear(said(at, locale, { dateStyle: 'long' }))

export const momentSaid = (at: string | number | Date, locale: string): string =>
  said(at, locale, { dateStyle: 'medium', timeStyle: 'short' })

export const clockSaid = (at: string | number | Date, locale: string): string =>
  said(at, locale, { timeStyle: 'short' })

export const agoSaid = (
  { value, unit }: { readonly value: number; readonly unit: Intl.RelativeTimeFormatUnit },
  locale: string,
): string =>
  new Intl.RelativeTimeFormat(formatLocale(locale), { numeric: 'auto', style: 'short' }).format(
    value,
    unit,
  )

export function daySaid(at: string | number, locale: string, now: number, opens = true): string {
  const then = new Date(at)
  const days = Math.round(
    (new Date(now).setHours(0, 0, 0, 0) - new Date(then).setHours(0, 0, 0, 0)) / DAY,
  )
  const text =
    days < 7
      ? new Intl.RelativeTimeFormat(formatLocale(locale), { numeric: 'auto' }).format(-days, 'day')
      : said(then, locale, { day: 'numeric', month: 'short', ...yearUnlessNow(then, now) })
  return opens ? sentenceStart(text, locale) : text
}
