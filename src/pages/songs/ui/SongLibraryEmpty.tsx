import { Link } from '@tanstack/react-router'
import { Heart, Music } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { NothingFound } from '@/widgets/collection'
import { StatusMessage, Button } from '@piano/ui'
import type { SongsFilter } from '../model/songs-filter'
import type { AddTo, LibraryPage } from '../model/use-library-page'

export function SongLibraryEmpty({
  page,
  place,
  filter,
  onClear,
}: {
  page: LibraryPage
  place: AddTo | 'home'
  filter: SongsFilter
  onClear: () => void
}) {
  const { t } = useTranslation('songs')
  if (page.view.filtering) {
    const filtered = filter.key !== 'any'
    const query = filter.q.trim()
    return (
      <NothingFound
        title={query ? t('emptyQuery', { query }) : t('filter.empty')}
        description={t(filtered ? 'filter.emptyLine' : 'emptyQueryLine')}
        query={query}
        filtered={filtered}
        onClear={onClear}
      />
    )
  }
  if (place !== 'home')
    return (
      <StatusMessage
        icon={place === 'favourites' ? Heart : Music}
        title={t(place === 'favourites' ? 'places.emptyFavourites' : 'playlist.emptyTitle')}
        description={t(
          place === 'favourites' ? 'places.emptyFavouritesLine' : 'playlist.emptyDescription',
        )}
        action={
          page.may('moveIn') ? (
            <Button
              tone="outline"
              onClick={() => page.open({ kind: 'add-songs', to: place })}
              size="large"
            >
              {t('playlist.addSongs')}
            </Button>
          ) : undefined
        }
      />
    )
  return (
    <StatusMessage
      icon={Music}
      title={t('homeEmpty.title')}
      description={t('homeEmpty.description')}
      action={
        <Button
          tone="outline"
          render={<Link to="/songs" search={{ view: 'explore' }} />}
          size="large"
        >
          {t('homeEmpty.explore')}
        </Button>
      }
    />
  )
}
