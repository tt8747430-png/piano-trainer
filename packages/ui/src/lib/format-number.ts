import type { Locale } from './locale'

export const formatDecimal = (locale: Locale, value: number): string =>
  new Intl.NumberFormat(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(
    value,
  )

export const formatPercent = (locale: Locale, percent: number): string =>
  new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 0 }).format(
    percent / 100,
  )

export const formatMegabytes = (locale: Locale, bytes: number): string =>
  new Intl.NumberFormat(locale, { style: 'unit', unit: 'megabyte', maximumFractionDigits: 1 })
    .format(bytes === 0 ? 0 : Math.max(0.1, bytes / 1_000_000))
    .replace(/\s/g, '\u00a0')
