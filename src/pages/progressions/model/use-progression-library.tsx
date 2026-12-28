import { useLocale } from '@piano/ui/lib'
import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import {
  progressionLine,
  progressionMode,
  progressionNumerals,
  progressionStyles,
  useProgressions,
  useProgressionsRepository,
} from '@/entities/progression-library'
import {
  favouriteAction,
  usePracticeFavourites,
  type KeyMode,
  type LibraryGroup,
  type LibraryItem,
} from '@/features/manage-items'
import { localText } from '@/shared/i18n'

export function useProgressionLibrary(mode: KeyMode | 'any'): {
  groups: readonly LibraryGroup[]
  items: readonly LibraryItem[]
} {
  const { t } = useTranslation(['practice', 'common', 'music'])
  const locale = useLocale()
  const favourites = usePracticeFavourites('progressions')
  const progressions = useProgressions()
  const repository = useProgressionsRepository()
  const styles = progressionStyles().filter(({ key }) =>
    progressions.some((progression) => progression.style === key),
  )
  const items = progressions.map((progression): LibraryItem => {
    const minor = progressionMode(progression, mode === 'minor')
    const numerals = progressionLine(progression, minor)
    const editing = repository.editing(progression.id)
    const favourite = favourites.list.includes(progression.id)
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
      picture: { kind: 'functions', chords: progressionNumerals(progression, minor), minor },
      link: (
        <Link
          to="/practice/progressions/$progressionId"
          params={{ progressionId: progression.id }}
        />
      ),
      favourite,
      actions: [favouriteAction(favourite, () => favourites.toggle(progression.id))],
      ...(editing ? { remove: () => editing.remove(progression.id) } : {}),
    }
  })
  return {
    groups: styles.map(({ key, name }) => ({ id: key, name: localText(name, locale) })),
    items,
  }
}
