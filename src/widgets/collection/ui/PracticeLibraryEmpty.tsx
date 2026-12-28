import { Heart, History, Inbox, ListFilter } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useSetSearch } from '@/shared/lib'
import { StatusMessage } from '@piano/ui'
import { Button } from '@piano/ui/primitives/button'
import {
  ALL,
  LIBRARY_FILTERS_OFF,
  FAVOURITES,
  PERSONAL,
  RECENT,
  type PracticeLibraryView,
  type LibraryKind,
} from '@/features/manage-items'

export function PracticeLibraryEmpty({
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
      <StatusMessage
        kind="no-match"
        icon={searched ? undefined : ListFilter}
        title={
          searched
            ? t(`library.kinds.${kind}.noMatch`, { query: searched })
            : t('library.noneFiltered')
        }
        action={
          <Button
            size="lg"
            variant="outline"
            onClick={() => set({ q: '', ...LIBRARY_FILTERS_OFF })}
          >
            {searched ? t('common:clearSearch') : t('common:library.clearFilters')}
          </Button>
        }
      />
    )
  }
  if (place === RECENT)
    return (
      <StatusMessage
        icon={History}
        title={t('library.noRecent')}
        description={t('library.noRecentHint')}
        action={
          <Button size="lg" variant="outline" onClick={() => set({ place: ALL })}>
            {t(`library.kinds.${kind}.all`)}
          </Button>
        }
      />
    )
  if (place === FAVOURITES)
    return (
      <StatusMessage
        icon={Heart}
        title={t('library.noFavourites')}
        description={t(`library.kinds.${kind}.favouritesHint`)}
        action={
          <Button size="lg" variant="outline" onClick={() => set({ place: ALL })}>
            {t(`library.kinds.${kind}.all`)}
          </Button>
        }
      />
    )
  return (
    <StatusMessage
      icon={Inbox}
      title={place === PERSONAL ? t(`library.kinds.${kind}.personalEmpty`) : t('library.empty')}
      action={place === PERSONAL ? personal : undefined}
    />
  )
}
