import { useTranslation } from 'react-i18next'
import { useCollections, usePlaylistName, type ShelvedPlaylist } from '@/entities/library'
import { useSongsRepository } from '@/entities/piece'
import { confirm } from '@piano/ui'

export function useDeletePlaylist() {
  const { t } = useTranslation('songs')
  const songs = useSongsRepository()
  const collections = useCollections('songs')
  const nameOf = usePlaylistName()
  return async (playlist: ShelvedPlaylist, onDelete?: () => void) => {
    const editing = collections.editing(playlist.id)
    const personal = playlist.items.filter((id) => songs.editing(id) !== undefined).length
    const app = playlist.items.length - personal
    const says = [
      editing ? t('playlist.deleting.personal') : t('playlist.deleting.builtIn', { count: app }),
      personal > 0 ? t('playlist.deleting.personalSongs', { count: personal }) : null,
      editing && app > 0 ? t('playlist.deleting.appSongs', { count: app }) : null,
    ].filter((line) => line !== null)
    const yes = await confirm({
      title: t('playlist.deleting.title', { name: nameOf(playlist) }),
      body: says.join(' '),
      action: t('playlist.deleting.confirm'),
      cancel: t('playlist.deleting.cancel'),
    })
    if (!yes) return
    onDelete?.()
    editing?.remove(playlist.id)
  }
}
