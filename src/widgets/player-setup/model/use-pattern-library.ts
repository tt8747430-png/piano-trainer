import { nameOrder } from '@/shared/lib'
import { useLocale } from '@piano/ui/lib'
import { useTranslation } from 'react-i18next'
import type { BookPattern, PatternChoice } from '@/entities/pattern'
import { selectRecent, usePracticeLibrary } from '@/entities/practice-library'
import {
  FAVOURITES,
  HIDDEN,
  libraryShown,
  PERSONAL,
  patternItemId,
  RECENT,
  useAccompanimentLibrary,
  useLibraryArrangement,
  type LibraryGroup,
  type LibraryShown,
  type PracticeLibraryView,
} from '@/features/manage-items'

interface PatternLibrary {
  readonly groups: readonly LibraryGroup[]
  readonly shown: LibraryShown
  readonly patterns: ReadonlyMap<string, BookPattern>
  readonly names: Readonly<Record<string, string>>
}

export function usePatternLibrary(
  view: PracticeLibraryView,
  chosen: PatternChoice,
): PatternLibrary {
  const { t } = useTranslation(['practice', 'common'])
  const locale = useLocale()
  const library = useAccompanimentLibrary()
  const arranged = useLibraryArrangement({
    kind: 'accompaniment',
    items: library.items,
    groups: library.groups,
  })
  const recent = usePracticeLibrary(selectRecent('accompaniment'))
  const playing = chosen === 'chart' ? null : patternItemId(chosen)
  const items = arranged.items.map((item) =>
    item.id === playing && item.group === HIDDEN ? { ...item, group: item.home } : item,
  )
  const names = {
    [RECENT]: t('practice:library.recent'),
    [FAVOURITES]: t('common:library.favourites'),
    [PERSONAL]: t('practice:library.personal'),
    [HIDDEN]: t('practice:library.hidden'),
  }
  const shown = libraryShown(items, view, {
    groups: arranged.groups,
    personal: library.personal,
    compare: nameOrder(locale),
    names,
    recent,
  })
  return { groups: arranged.groups, shown, patterns: library.patterns, names }
}
