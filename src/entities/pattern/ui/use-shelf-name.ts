import { useLocale } from '@piano/ui/lib'
import { useTranslation } from 'react-i18next'
import { localText } from '@/shared/i18n'
import { shelfOf } from '../model/groups'
import type { PatternShelf } from '../model/shelves'

export function useShelfName(): (shelf: PatternShelf) => string {
  const { t } = useTranslation('music')
  const locale = useLocale()
  return ({ shelf }) => {
    if (shelf === 'favourites' || shelf === 'personal' || shelf === 'hidden')
      return t(`patternShelf.${shelf}`)
    const found = shelfOf(shelf)
    return found ? localText(found.name, locale) : shelf
  }
}
