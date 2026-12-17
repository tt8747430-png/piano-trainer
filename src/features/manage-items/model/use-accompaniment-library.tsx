import { Link } from '@tanstack/react-router'
import { AudioWaveform, Heart, HeartOff, UserRound } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { methodBooks, methodBookOf } from '@/entities/book'
import { courseById } from '@/entities/course'
import {
  LEFT_FIGURES,
  partOfShelf,
  patternGroups,
  patternsIn,
  RIGHT_FIGURES,
  selectFavourites,
  selectHidden,
  usePartName,
  usePatternBook,
  usePatterns,
  usePatternsStoreApi,
  useShelfName,
  type AccompanimentPart,
  type BookPattern,
  type PatternId,
  type PatternRef,
} from '@/entities/pattern'
import { localText, useLocale } from '@/shared/i18n'
import type { RowAction } from '@/shared/ui'
import { togglePatternFavourite } from '../toggle-pattern-favourite'
import { toggleHidden } from '../toggle-hidden'
import { MINE, type LibraryGroup, type LibraryItem } from './library-view'

export const patternItemId = (ref: PatternRef): string => `pattern:${ref}`

export function useAccompanimentLibrary(): {
  groups: readonly LibraryGroup[]
  items: readonly LibraryItem[]
  patterns: ReadonlyMap<string, BookPattern>
  mine: boolean
} {
  const { t } = useTranslation(['practice', 'common'])
  const locale = useLocale()
  const partName = usePartName()
  const shelfName = useShelfName()
  const book = usePatternBook()
  const favourites = usePatterns(selectFavourites)
  const hidden = usePatterns(selectHidden)
  const store = usePatternsStoreApi()
  const parts: readonly AccompanimentPart[] = [...methodBooks().map((book) => book.id), 'styles']
  const groups = parts.map((part): LibraryGroup => ({ id: part, name: partName(part) }))
  const favouriteAction = (favourite: boolean, onSelect: () => void): RowAction => ({
    key: 'favourite',
    label: t(favourite ? 'common:library.unfavourite' : 'common:library.favourite'),
    icon: favourite ? HeartOff : Heart,
    paint: 'sand',
    onSelect,
  })
  const hands = (pattern: BookPattern) =>
    t('practice:library.handsLine', {
      left: localText(LEFT_FIGURES[pattern.lh].name, locale),
      right: localText(RIGHT_FIGURES[pattern.rh].name, locale),
    })
  const patternItem = (
    pattern: BookPattern,
    group: string,
    shelf: string,
    stage: LibraryItem['stage'],
    builtIn?: PatternId,
  ): LibraryItem => {
    const favourite = favourites.includes(pattern.ref)
    return {
      id: patternItemId(pattern.ref),
      name: localText(pattern.name, locale),
      detail: localText(pattern.idea, locale),
      group,
      ...(stage ? { stage } : {}),
      extra: hands(pattern),
      words: [shelf],
      picture:
        group === MINE
          ? { icon: UserRound, paint: 'sand' }
          : { icon: AudioWaveform, paint: 'lilac' },
      link: (
        <Link
          to="/practice/accompaniment/patterns/$patternRef"
          params={{ patternRef: pattern.ref }}
        />
      ),
      favourite,
      actions: [favouriteAction(favourite, () => togglePatternFavourite(store, pattern.ref))],
      ...(builtIn
        ? {
            hide: {
              hidden: hidden.includes(builtIn),
              toggle: () => toggleHidden(store, builtIn),
            },
          }
        : {}),
    }
  }
  const patterns = new Map<string, BookPattern>()
  const builtInItems = patternGroups().flatMap((group) => {
    const part = partOfShelf(group)
    if (part === 'yours') return []
    const stage = methodBookOf(part) ? courseById(part)?.stage : undefined
    const shelf = shelfName({ shelf: group })
    return patternsIn(group).flatMap((id) => {
      const pattern = book.get(id)
      if (!pattern) return []
      patterns.set(patternItemId(pattern.ref), pattern)
      return [patternItem(pattern, part, shelf, stage, id)]
    })
  })
  const own = book.own.map((pattern) => {
    patterns.set(patternItemId(pattern.ref), pattern)
    return patternItem(pattern, MINE, shelfName({ shelf: 'own' }), undefined)
  })
  const byBook = parts.flatMap((part) => builtInItems.filter((item) => item.group === part))
  return { groups, items: [...byBook, ...own], patterns, mine: true }
}
