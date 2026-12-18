import { Link } from '@tanstack/react-router'
import { Heart, HeartOff } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import {
  selectFavouritesOf,
  usePracticeLibrary,
  usePracticeLibraryStoreApi,
} from '@/entities/practice-library'
import {
  progressionLine,
  progressionMode,
  progressionNumerals,
  progressionStyles,
  useProgressions,
} from '@/entities/progression-library'
import {
  togglePracticeFavourite,
  type KeyMode,
  type LibraryGroup,
  type LibraryItem,
} from '@/features/manage-items'
import { localText, useLocale } from '@/shared/i18n'
import type { RowAction } from '@/shared/ui'

export function useProgressionLibrary(mode: KeyMode | 'any'): {
  groups: readonly LibraryGroup[]
  items: readonly LibraryItem[]
} {
  const { t } = useTranslation(['practice', 'common', 'music'])
  const locale = useLocale()
  const favourites = usePracticeLibrary(selectFavouritesOf('progressions'))
  const progressions = useProgressions()
  const store = usePracticeLibraryStoreApi()
  const styles = progressionStyles().filter(({ key }) =>
    progressions.some((progression) => progression.style === key),
  )
  const favouriteAction = (id: string, favourite: boolean): RowAction => ({
    key: 'favourite',
    label: t(favourite ? 'common:library.unfavourite' : 'common:library.favourite'),
    icon: favourite ? HeartOff : Heart,
    paint: 'sand',
    onSelect: () => togglePracticeFavourite(store, 'progressions', id),
  })
  const items = progressions.map((progression): LibraryItem => {
    const minor = progressionMode(progression, mode === 'minor')
    const numerals = progressionLine(progression, minor)
    const favourite = favourites.includes(progression.id)
    return {
      id: progression.id,
      name: localText(progression.name, locale),
      detail: numerals,
      third: t(minor ? 'music:key.minorMode' : 'music:key.majorMode'),
      modes: [
        ...(progression.major === undefined ? [] : ['major' as const]),
        ...(progression.minor === undefined ? [] : ['minor' as const]),
      ],
      group: progression.style,
      words: [
        progression.name.en,
        progression.name.ru,
        ...(progression.character ? [progression.character.en, progression.character.ru] : []),
        numerals,
      ],
      picture: { chords: progressionNumerals(progression, minor), minor },
      link: (
        <Link
          to="/practice/progressions/$progressionId"
          params={{ progressionId: progression.id }}
        />
      ),
      favourite,
      actions: [favouriteAction(progression.id, favourite)],
    }
  })
  return {
    groups: styles.map(({ key, name }) => ({ id: key, name: localText(name, locale) })),
    items,
  }
}
