import { Link, useParams } from '@tanstack/react-router'
import { RotateCcw } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { playlistArchive, usePlaylistName, useLibraryLayout } from '@/entities/library'
import { useLibraryActs } from '@/features/manage-items'
import { StatusMessage, Button } from '@piano/ui'
import { ArchiveEmpty } from './ArchiveEmpty'
import { ShelfList, type ShelfItem } from './ShelfList'

export function PlaylistArchivedPage() {
  const { t } = useTranslation(['songs', 'common'])
  const { playlistId } = useParams({ from: '/shell/songs/playlists/$playlistId/archived' })
  const layout = useLibraryLayout()
  const nameOf = usePlaylistName()
  const acts = useLibraryActs()
  const playlist = layout.playlists.find((each) => each.id === playlistId)
  if (!playlist)
    return (
      <StatusMessage
        look="screen"
        kind="missing"
        action={
          <Button tone="outline" size="large" render={<Link to="/songs" />}>
            {t('common:notFound.toSongs')}
          </Button>
        }
      />
    )
  const songs = playlistArchive(layout, playlist.id)
  const items: ShelfItem[] = songs.map((entry) => ({
    key: `song:${entry.id}`,
    entry,
    at: entry.at,
    actions: [
      {
        key: 'restore',
        label: t('shelf.restore'),
        icon: RotateCcw,
        onSelect: () => acts.restore([entry.id]),
      },
    ],
  }))
  return (
    <ShelfList
      title={t('playlist.archived')}
      back={{ label: t('playlist.up', { name: nameOf(playlist) }) }}
      when={t('table.archived')}
      search={t('archive.search')}
      items={items}
      count={t('playlist.songCount', { count: items.length })}
      empty={<ArchiveEmpty />}
      acts={{
        restoreIcon: RotateCcw,
        restore: (keys) =>
          acts.restore(
            songs.filter((entry) => keys.includes(`song:${entry.id}`)).map((entry) => entry.id),
          ),
      }}
    />
  )
}
