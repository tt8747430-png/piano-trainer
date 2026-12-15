import { useCallback, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { localText, useLocale, type Locale } from '@/shared/i18n'
import { shortStaffName, type PrintedName } from '@/shared/lib/notation'
import type { StaffName } from '../model/types'

const NO_STAVES: readonly { readonly name?: StaffName }[] = []

export const staffNamesOf = (
  staves: readonly { readonly name?: StaffName }[],
  locale: Locale,
): (string | undefined)[] =>
  staves.map(({ name }) =>
    name === undefined ? undefined : typeof name === 'string' ? name : localText(name, locale),
  )

export function useStaffNames(
  staves: readonly { readonly name?: StaffName }[] = NO_STAVES,
): readonly (string | undefined)[] {
  const locale = useLocale()
  const names = staffNamesOf(staves, locale)
  const key = JSON.stringify(names)
  return useMemo(() => {
    const read: unknown = JSON.parse(key)
    return Array.isArray(read)
      ? read.map((name: unknown) => (typeof name === 'string' ? name : undefined))
      : []
  }, [key])
}

export function useStaffTitle(): (name: string | undefined, place: number) => string {
  const { t } = useTranslation('music')
  return useCallback(
    (name, place) => name ?? (place === 0 ? t('sheet.melody') : t('sheet.staff', { n: place + 1 })),
    [t],
  )
}

export function usePrintedNames(names: readonly (string | undefined)[]): readonly PrintedName[] {
  const title = useStaffTitle()
  return useMemo(
    () =>
      names.map((name, place) =>
        name === undefined
          ? { text: title(undefined, place), placeholder: true }
          : { text: name, short: shortStaffName(name) },
      ),
    [names, title],
  )
}
