import { useTranslation } from 'react-i18next'
import { useCollections, usePlaylistName, type ShelvedPlaylist } from '@/entities/library'
import { useSongsRepository } from '@/entities/piece'
import { ConfirmDialog } from '@piano/ui'

export function DeletePlaylistDialog({
  playlist,
  onOpenChange,
  onDeleted,
}: {
  playlist: ShelvedPlaylist | null
  onOpenChange: (open: boolean) => void
  onDeleted?: () => void
}) {
  const { t } = useTranslation('songs')
  const songs = useSongsRepository()
  const editing = useCollections('songs').editing(playlist?.id ?? '')
  const nameOf = usePlaylistName()
  const personal = playlist?.items.filter((id) => songs.editing(id) !== undefined).length ?? 0
  const app = (playlist?.items.length ?? 0) - personal
  const says = playlist
    ? [
        editing ? t('playlist.deleting.personal') : t('playlist.deleting.builtIn', { count: app }),
        personal > 0 ? t('playlist.deleting.personalSongs', { count: personal }) : null,
        editing && app > 0 ? t('playlist.deleting.appSongs', { count: app }) : null,
      ].filter((line) => line !== null)
    : []
  return (
    <ConfirmDialog
      open={playlist !== null}
      onOpenChange={onOpenChange}
      title={t('playlist.deleting.title', { name: playlist ? nameOf(playlist) : '' })}
      body={says.join(' ')}
      action={t('playlist.deleting.confirm')}
      cancel={t('playlist.deleting.cancel')}
      onConfirm={() => {
        if (!playlist) return
        onDeleted?.()
        editing?.remove(playlist.id)
      }}
    />
  )
}
