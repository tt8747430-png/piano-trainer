import { RotateCcw, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  useCollections,
  useLibraryLayout,
  type ShelvedEntry,
  type ShelvedPlaylist,
} from '@/entities/library'
import { useSongsRepository, type PieceId } from '@/entities/piece'
import { DeletePlaylistDialog, useLibraryActs } from '@/features/manage-items'
import { ArchiveEmpty } from './ArchiveEmpty'
import { ShelfList, type ShelfItem } from './ShelfList'

const keyOf = (entry: ShelvedEntry) =>
  entry.kind === 'song' ? `song:${entry.id}` : `playlist:${entry.playlist.id}`

export function ArchivePage() {
  const { t } = useTranslation('songs')
  const { archive } = useLibraryLayout()
  const acts = useLibraryActs()
  const songs = useSongsRepository()
  const collections = useCollections('songs')
  const removable = (entry: ShelvedEntry) =>
    entry.kind === 'song'
      ? songs.editing(entry.id) !== undefined
      : collections.editing(entry.playlist.id) !== undefined
  const [deletingPlaylist, setDeletingPlaylist] = useState<ShelvedPlaylist | null>(null)
  const restore = (entry: ShelvedEntry) =>
    entry.kind === 'song' ? acts.restore([entry.id]) : acts.restorePlaylist(entry.playlist)
  const items: ShelfItem[] = archive.map((entry) => ({
    key: keyOf(entry),
    entry,
    at: entry.at,
    actions: [
      {
        key: 'restore',
        label: t('shelf.restore'),
        icon: RotateCcw,
        onSelect: () => restore(entry),
      },
      ...(removable(entry)
        ? [
            {
              key: 'trash',
              label: entry.kind === 'song' ? t('shelf.toTrash') : t('library.delete'),
              icon: Trash2,
              destructive: true,
              onSelect: () =>
                entry.kind === 'song'
                  ? acts.trash([entry.id])
                  : setDeletingPlaylist(entry.playlist),
            },
          ]
        : []),
    ],
  }))
  const deletable = (entry: ShelvedEntry) => entry.kind === 'song' && removable(entry)
  const entriesOf = (keys: readonly string[]) =>
    archive.filter((entry) => keys.includes(keyOf(entry)))
  return (
    <>
      <ShelfList
        title={t('archive.title')}
        when={t('table.archived')}
        search={t('archive.search')}
        items={items}
        count={t('shelf.itemCount', { count: items.length })}
        empty={<ArchiveEmpty />}
        acts={{
          restoreIcon: RotateCcw,
          restore: (keys) => {
            const chosen = entriesOf(keys)
            const songs = chosen.flatMap((entry): PieceId[] =>
              entry.kind === 'song' ? [entry.id] : [],
            )
            if (songs.length > 0) acts.restore(songs)
            for (const entry of chosen)
              if (entry.kind === 'playlist') acts.restorePlaylist(entry.playlist)
          },
          ...(archive.some(deletable)
            ? {
                loss: {
                  label: t('shelf.toTrash'),
                  allLabel: t('shelf.toTrashAll'),
                  icon: Trash2,
                  can: (keys) => {
                    const chosen = entriesOf(keys)
                    return chosen.length > 0 && chosen.every(deletable)
                  },
                  run: (keys, done) => {
                    acts.trash(
                      entriesOf(keys).flatMap((entry) => (entry.kind === 'song' ? [entry.id] : [])),
                    )
                    done()
                  },
                },
              }
            : {}),
        }}
      />
      <DeletePlaylistDialog
        playlist={deletingPlaylist}
        onOpenChange={(open) => (open ? undefined : setDeletingPlaylist(null))}
      />
    </>
  )
}
