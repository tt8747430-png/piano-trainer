import { useLocale } from '@piano/ui/lib'
import { Link } from '@tanstack/react-router'
import { AudioWaveform, UserRound } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { methodBooks, methodBookOf } from '@/entities/book'
import { courseById } from '@/entities/course'
import {
  figureBook,
  partOfShelf,
  patternFacts,
  patternGroups,
  patternsIn,
  selectHidden,
  usePartName,
  usePatternMaking,
  useEditablePatterns,
  usePatternsRepository,
  usePatternsState,
  usePatternsStateApi,
  useShelfName,
  type AccompanimentPart,
  type BookPattern,
} from '@/entities/pattern'
import { localText } from '@/shared/i18n'
import { favouriteAction } from './favourite-action'
import { toggleHidden } from '../toggle-hidden'
import { usePatternFavourites } from './favourites'
import { PERSONAL, type LibraryGroup, type LibraryItem } from './library-view'

export const patternItemId = (id: string): string => `pattern:${id}`

export function useAccompanimentLibrary(): {
  groups: readonly LibraryGroup[]
  items: readonly LibraryItem[]
  patterns: ReadonlyMap<string, BookPattern>
  personal: boolean
} {
  const { t } = useTranslation(['practice', 'common'])
  const locale = useLocale()
  const partName = usePartName()
  const shelfName = useShelfName()
  const repository = usePatternsRepository()
  const editablePatterns = useEditablePatterns()
  const making = usePatternMaking()
  const favourites = usePatternFavourites()
  const hidden = usePatternsState(selectHidden)
  const store = usePatternsStateApi()
  const parts: readonly AccompanimentPart[] = [...methodBooks().map((book) => book.id), 'styles']
  const groups = parts.map((part): LibraryGroup => ({ id: part, name: partName(part) }))
  const hands = (pattern: BookPattern) =>
    t('practice:library.handsLine', {
      left: localText(figureBook().lh.get(pattern.lh).name, locale),
      right: localText(figureBook().rh.get(pattern.rh).name, locale),
    })
  const patternItem = (
    pattern: BookPattern,
    group: string,
    shelf: string,
    stage: LibraryItem['stage'],
  ): LibraryItem => {
    const favourite = favourites.of(pattern.id)
    const editing = repository.editing(pattern.id)
    const { texture, feel } = patternFacts(pattern.pattern)
    return {
      id: patternItemId(pattern.id),
      name: localText(pattern.name, locale),
      detail: localText(pattern.idea, locale),
      group,
      ...(stage ? { stage } : {}),
      extra: hands(pattern),
      ...(texture ? { texture } : {}),
      feel,
      words: [
        shelf,
        ...(texture ? [t(`practice:library.texture.${texture}`)] : []),
        t(`practice:library.feel.${feel}`),
      ],
      picture: editing
        ? { kind: 'icon', icon: UserRound, paint: 'sand' }
        : { kind: 'icon', icon: AudioWaveform, paint: 'lilac' },
      link: (
        <Link to="/practice/accompaniment/patterns/$patternId" params={{ patternId: pattern.id }} />
      ),
      favourite: favourite.on,
      actions: [favouriteAction(favourite)],
      ...(editing
        ? { remove: () => editing.remove(pattern.id) }
        : {
            hide: {
              hidden: hidden.includes(pattern.id),
              toggle: () => toggleHidden(store, pattern.id),
            },
          }),
    }
  }
  const patterns = new Map<string, BookPattern>()
  const shelved = patternGroups().flatMap((group) => {
    const part = partOfShelf(group)
    if (part === PERSONAL) return []
    const stage = methodBookOf(part) ? courseById(part)?.stage : undefined
    const shelf = shelfName({ shelf: group })
    return patternsIn(group).flatMap((id) => {
      const pattern = repository.item(id)
      if (!pattern) return []
      patterns.set(patternItemId(pattern.id), pattern)
      return [patternItem(pattern, part, shelf, stage)]
    })
  })
  const personal = editablePatterns.map((pattern) => {
    patterns.set(patternItemId(pattern.id), pattern)
    return patternItem(pattern, PERSONAL, shelfName({ shelf: PERSONAL }), undefined)
  })
  const byBook = parts.flatMap((part) => shelved.filter((item) => item.group === part))
  return { groups, items: [...byBook, ...personal], patterns, personal: making !== undefined }
}
