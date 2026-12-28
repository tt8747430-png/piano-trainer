import { useTranslation } from 'react-i18next'
import {
  libraryCatalog,
  useCollections,
  useLibraryStoreApi,
  type ShelvedPlaylist,
} from '@/entities/library'
import { editableSongs, useSongsRepository, type PieceId } from '@/entities/piece'
import { trashSongs } from '@/features/manage-items'
import { confirm } from '@piano/ui'

export function useDeleteChosen() {
  const { t } = useTranslation('songs')
  const library = useLibraryStoreApi()
  const repository = useSongsRepository()
  const collections = useCollections('songs')
  return async (
    {
      songs,
      playlists,
      titleOf,
    }: {
      songs: readonly PieceId[]
      playlists: readonly ShelvedPlaylist[]
      titleOf: (id: PieceId) => string
    },
    onDelete: () => void,
  ) => {
    const [only] = songs
    const says = [
      songs.length > 0 ? t('deleting.songs', { count: songs.length }) : null,
      playlists.length > 0 ? t('deleting.playlists', { count: playlists.length }) : null,
    ].filter((line) => line !== null)
    const yes = await confirm({
      title:
        songs.length === 1 && playlists.length === 0 && only
          ? t('deleting.one', { title: titleOf(only) })
          : t('deleting.many', { count: songs.length + playlists.length }),
      body: says.join(' '),
      action: t('deleting.confirm'),
      cancel: t('deleting.cancel'),
    })
    if (!yes) return
    const catalog = libraryCatalog(editableSongs(repository))
    for (const playlist of playlists) collections.editing(playlist.id)?.remove(playlist.id)
    trashSongs(library, catalog, songs)
    onDelete()
  }
}
