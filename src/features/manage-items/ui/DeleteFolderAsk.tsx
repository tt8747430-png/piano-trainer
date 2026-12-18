import { useTranslation } from 'react-i18next'
import {
  libraryCatalog,
  useFolderName,
  useLibraryStoreApi,
  type ShelvedFolder,
} from '@/entities/library'
import { useRepertoire, useSongsRepository } from '@/entities/piece'
import { ConfirmDialog } from '@/shared/ui'
import { deleteFolder } from '../delete-folder'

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
  const library = useLibraryStoreApi()
  const repertoire = useRepertoire()
  const songs = useSongsRepository()
  const nameOf = useFolderName()
  const personal = folder?.songs.filter((id) => songs.editing(id) !== undefined).length ?? 0
  const app = (folder?.songs.length ?? 0) - personal
  const says = folder
    ? [
        folder.builtIn
          ? t('folder.deleting.builtIn', { count: app })
          : t('folder.deleting.personal'),
        personal > 0 ? t('folder.deleting.personalSongs', { count: personal }) : null,
        !folder.builtIn && app > 0 ? t('folder.deleting.appSongs', { count: app }) : null,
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
        deleteFolder(library, libraryCatalog(repertoire), folder.id)
      }}
    />
  )
}
