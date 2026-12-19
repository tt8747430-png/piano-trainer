import { Link } from '@tanstack/react-router'
import { Heart, Music, SearchX } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Said } from '@/shared/ui'
import { Button } from '@/shared/ui/primitives/button'
import type { SongsFilter } from '../model/songs-filter'
import type { LibraryPage } from '../model/use-library-page'

export function LibraryEmpty({
  page,
  place,
  filter,
  onClear,
}: {
  page: LibraryPage
  place: 'playlist' | 'favourites' | 'home'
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
        icon={place === 'playlist' ? Music : Heart}
        title={t(place === 'playlist' ? 'playlist.emptyTitle' : 'places.emptyFavourites')}
        description={t(
          place === 'playlist' ? 'playlist.emptyDescription' : 'places.emptyFavouritesLine',
        )}
        action={<Link to="/songs/all">{t('playlist.addSongs')}</Link>}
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
