import { Link } from '@tanstack/react-router'
import { Heart, Music, SearchX } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Said } from '@/shared/ui'
import { Button } from '@/shared/ui/primitives/button'
import type { SongsFilter } from '../model/songs-filter'
import type { AddTo, LibraryPage } from '../model/use-library-page'

export function LibraryEmpty({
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
      <Said
        quiet
        icon={SearchX}
        title={t('filter.empty')}
        description={t('filter.emptyLine')}
        action={<Button onClick={onClear}>{common('library.clearFilters')}</Button>}
      />
    )
  if (page.view.filtering)
    return (
      <Said
        quiet
        icon={SearchX}
        title={t('emptyQuery', { query: filter.q.trim() })}
        description={t('emptyQueryLine')}
        action={<Button onClick={onClear}>{common('clearSearch')}</Button>}
      />
    )
  if (place !== 'home')
    return (
      <Said
        icon={place === 'favourites' ? Heart : Music}
        title={t(place === 'favourites' ? 'places.emptyFavourites' : 'playlist.emptyTitle')}
        description={t(
          place === 'favourites' ? 'places.emptyFavouritesLine' : 'playlist.emptyDescription',
        )}
        action={
          page.may('moveIn') ? (
            <Button onClick={() => page.open({ kind: 'add-songs', to: place })}>
              {t('playlist.addSongs')}
            </Button>
          ) : undefined
        }
      />
    )
  return (
    <Said
      icon={Music}
      title={t('homeEmpty.title')}
      description={t('homeEmpty.description')}
      action={
        <Link to="/songs" search={{ view: 'explore' }}>
          {t('homeEmpty.explore')}
        </Link>
      }
    />
  )
}
