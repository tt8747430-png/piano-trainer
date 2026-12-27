import { Link, useParams, useSearch } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { useLibraryLayout } from '@/entities/library'
import { ButtonLink } from '@piano/ui'
import { NotFound } from '@/shared/ui'
import { LibraryScreen } from './LibraryScreen'

export function PlaylistPage() {
  const { t } = useTranslation('common')
  const { playlistId } = useParams({ from: '/shell/songs/playlists/$playlistId' })
  const search = useSearch({ from: '/shell/songs/playlists/$playlistId' })
  const playlist = useLibraryLayout().playlists.find((each) => each.id === playlistId)
  if (!playlist)
    return (
      <NotFound>
        <ButtonLink render={<Link to="/songs" />}>{t('notFound.toSongs')}</ButtonLink>
      </NotFound>
    )
  return (
    <LibraryScreen key={playlist.id} playlist={playlist} filter={search} inEdit={search.edit} />
  )
}
