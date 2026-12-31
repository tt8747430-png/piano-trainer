import type { ExtraStaff } from '@piano/music'
import { useLocale, type Locale } from '@piano/ui/lib'
import { useCallback, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { localText } from '@/shared/i18n'
import { isSingleStaff, shortStaffName, staffPlace, type PrintedName } from '@piano/music/notation'
import { playersOf, type Cast } from '../model/players'
import type { LayoutWords } from '../model/song-layouts'
import { extraStaffName, unnamedStaff } from '../model/unnamed-staff'
import { ownStavesOf, type PlayerId, type StaffName } from '../model/types'

interface NamedStaff {
  readonly name?: StaffName
  readonly extra?: ExtraStaff
}

const NO_STAVES: readonly NamedStaff[] = []

export const staffNamesOf = (
  staves: readonly NamedStaff[],
  locale: Locale,
): (string | undefined)[] =>
  staves.map(({ name, extra }) => {
    const own = extra ? extraStaffName(extra) : name
    return own === undefined || typeof own === 'string' ? own : localText(own, locale)
  })

export function useStaffNames(
  staves: readonly NamedStaff[] = NO_STAVES,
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
  const locale = useLocale()
  return useCallback((name, place) => name ?? localText(unnamedStaff(place), locale), [locale])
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

export function usePlayerNames(cast: Cast): ReadonlyMap<PlayerId, string> {
  const { t } = useTranslation('music')
  const locale = useLocale()
  const title = useStaffTitle()
  const staves = staffNamesOf(cast.staves ?? [], locale)
  return new Map(
    playersOf(cast).map((player) => {
      const own = staffNamesOf([player], locale)[0]
      const [first] = ownStavesOf(player)
      const name =
        own ??
        (first !== undefined && isSingleStaff(first)
          ? title(staves[staffPlace(first)], staffPlace(first))
          : t('sheet.staves.piano'))
      return [player.id, name]
    }),
  )
}

export function useLayoutWords(): LayoutWords {
  const { t } = useTranslation(['music', 'editor'])
  const locale = useLocale()
  return useMemo(
    () => ({
      name: (name) => (typeof name === 'string' ? name : localText(name, locale)),
      kind: (instrument) => t(`editor:instruments.instrumentNames.${instrument}`),
      to: (name) => t('music:sheet.instrumentTo', { name }),
      divisi: t('music:sheet.divisi'),
      unison: t('music:sheet.unison'),
    }),
    [locale, t],
  )
}
