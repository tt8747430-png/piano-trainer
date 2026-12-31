import { Link, useParams, useSearch } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { useLibraryLayout } from '@/entities/library'
import { StatusMessage, Button } from '@piano/ui'
import { LibraryScreen } from './LibraryScreen'

export function PlaylistPage() {
  const { t } = useTranslation('common')
  const { playlistId } = useParams({ from: '/shell/songs/playlists/$playlistId' })
  const search = useSearch({ from: '/shell/songs/playlists/$playlistId' })
  const playlist = useLibraryLayout().playlists.find((each) => each.id === playlistId)
  if (!playlist)
    return (
      <StatusMessage
        look="screen"
        kind="missing"
        action={
          <Button tone="outline" size="large" render={<Link to="/songs" />}>
            {t('notFound.toSongs')}
          </Button>
        }
      />
    )
  return (
    <LibraryScreen key={playlist.id} playlist={playlist} filter={search} inEdit={search.edit} />
  )
}
