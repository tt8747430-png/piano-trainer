import { useTranslation } from 'react-i18next'
import { useCollections, useFolderName, type ShelvedFolder } from '@/entities/library'
import { useSongsRepository } from '@/entities/piece'
import { ConfirmDialog } from '@/shared/ui'

export function DeleteFolderAsk({
  folder,
  onOpenChange,
  onDeleted,
}: {
  folder: ShelvedFolder | null
  onOpenChange: (open: boolean) => void
  onDeleted?: () => void
}) {
  const { t } = useTranslation('songs')
  const songs = useSongsRepository()
  const editing = useCollections('songs').editing(folder?.id ?? '')
  const nameOf = useFolderName()
  const personal = folder?.items.filter((id) => songs.editing(id) !== undefined).length ?? 0
  const app = (folder?.items.length ?? 0) - personal
  const says = folder
    ? [
        editing ? t('folder.deleting.personal') : t('folder.deleting.builtIn', { count: app }),
        personal > 0 ? t('folder.deleting.personalSongs', { count: personal }) : null,
        editing && app > 0 ? t('folder.deleting.appSongs', { count: app }) : null,
      ].filter((line) => line !== null)
    : []
  return (
    <ConfirmDialog
      open={folder !== null}
      onOpenChange={onOpenChange}
      title={t('folder.deleting.title', { name: folder ? nameOf(folder) : '' })}
      body={says.join(' ')}
      action={t('folder.deleting.confirm')}
      cancel={t('folder.deleting.cancel')}
      onConfirm={() => {
        if (!folder) return
        onDeleted?.()
        editing?.remove(folder.id)
      }}
    />
  )
}
