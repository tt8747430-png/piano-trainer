import { useLocale } from '@piano/ui/lib'
import { useTranslation } from 'react-i18next'
import type { DraftListing } from '@/shared/api/content-editing'
import { isLocalText, localText } from '@/shared/i18n'

type Listed = Pick<DraftListing, 'kind' | 'id' | 'title'>

export function useContentWords() {
  const { t } = useTranslation('admin')
  const locale = useLocale()
  return ({ kind, id, title }: Listed, ...details: readonly string[]) => {
    const kindName = t(`drafts.kinds.${kind}`)
    if (kind === 'catalog') return { title: kindName, detail: details.join(' · ') }
    const written = isLocalText(title) ? localText(title, locale) : title
    const name: string = typeof written === 'string' ? written.trim() : ''
    return { title: name || id, detail: [kindName, ...details].join(' · ') }
  }
}
