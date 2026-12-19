import { useTranslation } from 'react-i18next'
import { libraryCatalog, useCollections, useLibraryStoreApi } from '@/entities/library'
import { editableSongs, useSongsRepository } from '@/entities/piece'
import { trashSongs } from '@/features/manage-items'
import { ConfirmDialog } from '@/shared/ui'
import type { LibraryPage } from '../model/use-library-page'

export function DeleteAsk({ page }: { page: LibraryPage }) {
  const { t } = useTranslation('songs')
  const library = useLibraryStoreApi()
  const repository = useSongsRepository()
  const collections = useCollections('songs')
  const { pending, select } = page
  const open = pending?.kind === 'delete-chosen'
  const songs = open ? select.songs : []
  const playlists = open ? select.playlists : []
  const [only] = songs
  const title =
    songs.length === 1 && playlists.length === 0 && only
      ? t('deleting.one', { title: page.titleOf(only) })
      : t('deleting.many', { count: songs.length + playlists.length })
  const says = [
    songs.length > 0 ? t('deleting.songs', { count: songs.length }) : null,
    playlists.length > 0 ? t('deleting.playlists', { count: playlists.length }) : null,
  ].filter((line) => line !== null)
  return (
    <ConfirmDialog
      open={open}
      onOpenChange={(next) => (next ? undefined : page.close())}
      title={title}
      body={says.join(' ')}
      action={t('deleting.confirm')}
      cancel={t('deleting.cancel')}
      onConfirm={() => {
        const catalog = libraryCatalog(editableSongs(repository))
        for (const playlist of playlists) collections.editing(playlist.id)?.remove(playlist.id)
        trashSongs(library, catalog, songs)
        select.exit()
        page.close()
      }}
    />
  )
}
