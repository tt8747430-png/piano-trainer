import { Heart, History, Inbox, ListFilter, SearchX } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useSetSearch } from '@/shared/lib'
import { Said } from '@/shared/ui'
import { Button } from '@/shared/ui/primitives/button'
import {
  ALL,
  LIBRARY_FILTERS_OFF,
  FAVOURITES,
  PERSONAL,
  RECENT,
  type PracticeLibraryView,
  type LibraryKind,
} from '@/features/manage-items'

export function LibraryEmpty({
  kind,
  view,
  place,
  filtering,
  personal,
}: {
  kind: LibraryKind
  view: PracticeLibraryView
  place: string
  filtering: boolean
  personal?: ReactNode
}) {
  const { t } = useTranslation(['practice', 'common'])
  const set = useSetSearch<PracticeLibraryView>()
  if (filtering) {
    const searched = view.q.trim()
    return (
      <Said
        quiet
        icon={searched ? SearchX : ListFilter}
        title={
          searched
            ? t(`library.kinds.${kind}.noMatch`, { query: searched })
            : t('library.noneFiltered')
        }
        action={
          <Button onClick={() => set({ q: '', ...LIBRARY_FILTERS_OFF })}>
            {searched ? t('common:clearSearch') : t('common:library.clearFilters')}
          </Button>
        }
      />
    )
  }
  if (place === RECENT)
    return (
      <Said
        icon={History}
        title={t('library.noRecent')}
        description={t('library.noRecentHint')}
        action={
          <Button variant="ghost" onClick={() => set({ place: ALL })}>
            {t(`library.kinds.${kind}.all`)}
          </Button>
        }
      />
    )
  if (place === FAVOURITES)
    return (
      <Said
        icon={Heart}
        title={t('library.noFavourites')}
        description={t(`library.kinds.${kind}.favouritesHint`)}
        action={
          <Button variant="ghost" onClick={() => set({ place: ALL })}>
            {t(`library.kinds.${kind}.all`)}
          </Button>
        }
      />
    )
  return (
    <Said
      icon={Inbox}
      title={place === PERSONAL ? t(`library.kinds.${kind}.personalEmpty`) : t('library.empty')}
      action={place === PERSONAL ? personal : undefined}
    />
  )
}
