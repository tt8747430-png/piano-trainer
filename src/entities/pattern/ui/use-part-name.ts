import { useLocale } from '@piano/ui/lib'
import { useTranslation } from 'react-i18next'
import { methodBookOf } from '@/entities/book/@x/pattern'
import { localText } from '@/shared/i18n'
import type { AccompanimentPart } from '../model/parts'

export function usePartName(): (part: AccompanimentPart) => string {
  const { t } = useTranslation('music')
  const locale = useLocale()
  return (part) => {
    const book = methodBookOf(part)
    if (book) return localText(book.name, locale)
    return part === 'styles' || part === 'personal' ? t(`patternPart.${part}`) : part
  }
}
