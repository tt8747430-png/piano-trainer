import { useCallback } from 'react'
import type { Locale } from './locale'
import { useLocale } from './use-locale'

const formatList = (locale: Locale, items: readonly string[]): string =>
  new Intl.ListFormat(locale, { type: 'conjunction', style: 'narrow' }).format(items)

export function useListFormat(): (items: readonly string[]) => string {
  const locale = useLocale()
  return useCallback((items) => formatList(locale, items), [locale])
}
