import { Link } from '@tanstack/react-router'
import { Heart, Music } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { StatusMessage, ButtonLink } from '@piano/ui'
import { Button } from '@piano/ui/primitives/button'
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
  const { t: common } = useTranslation('common')
  if (page.view.filtering && filter.key !== 'any')
    return (
      <StatusMessage
        kind="no-match"
        title={t('filter.empty')}
        description={t('filter.emptyLine')}
        action={
          <Button size="lg" variant="outline" onClick={onClear}>
            {common('library.clearFilters')}
          </Button>
        }
      />
    )
  if (page.view.filtering)
    return (
      <StatusMessage
        kind="no-match"
        title={t('emptyQuery', { query: filter.q.trim() })}
        description={t('emptyQueryLine')}
        action={
          <Button size="lg" variant="outline" onClick={onClear}>
            {common('clearSearch')}
          </Button>
        }
      />
    )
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
            <Button size="lg" onClick={() => page.open({ kind: 'add-songs', to: place })}>
              {' '}
              {t('playlist.addSongs')}{' '}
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
        <ButtonLink size="lg" render={<Link to="/songs" search={{ view: 'explore' }} />}>
          {' '}
          {t('homeEmpty.explore')}{' '}
        </ButtonLink>
      }
    />
  )
}
