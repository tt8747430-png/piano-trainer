import { Link, useParams, useSearch } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { useLibraryLayout } from '@/entities/library'
import { ButtonLink, PageFailure } from '@piano/ui'
import { LibraryScreen } from './LibraryScreen'

export function PlaylistPage() {
  const { t } = useTranslation('common')
  const { playlistId } = useParams({ from: '/shell/songs/playlists/$playlistId' })
  const search = useSearch({ from: '/shell/songs/playlists/$playlistId' })
  const playlist = useLibraryLayout().playlists.find((each) => each.id === playlistId)
  if (!playlist)
    return (
      <PageFailure kind="missing">
        <ButtonLink render={<Link to="/songs" />}>{t('notFound.toSongs')}</ButtonLink>
      </PageFailure>
    )
  return (
    <LibraryScreen key={playlist.id} playlist={playlist} filter={search} inEdit={search.edit} />
  )
}
