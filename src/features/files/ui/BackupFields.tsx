import { useFileChooser, useLocale } from '@piano/ui/lib'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  dateSaid,
  dotExtension,
  downloadFile,
  FILE_FORMATS,
  keepsSaves,
  mediaType,
  safeLocalStorage,
} from '@/shared/lib'
import { ConfirmDialog, FieldError, Row } from '@piano/ui'
import {
  backupTitle,
  hasOtherVersions,
  openBackup,
  restoreBackup,
  writeBackup,
  type Backup,
  type BackupFileProblem,
} from '../model/backup'
import { announceRestore } from '../model/restore-channel'

const keepStorage = () => void navigator.storage?.persist().catch(() => {})

export function BackupFields({
  storage = safeLocalStorage(),
  onRestored = () => window.location.reload(),
}: {
  storage?: Storage
  onRestored?: () => void
}) {
  const { t } = useTranslation('settings')
  const locale = useLocale()
  const [found, setFound] = useState<Backup | null>(null)
  const [failed, setFailed] = useState<BackupFileProblem | 'noRoom' | 'notKept' | null>(null)

  const save = () => {
    const now = new Date()
    downloadFile(
      new TextEncoder().encode(writeBackup(storage, now)),
      backupTitle(now, (date) => t('backup.fileName', { date })),
      FILE_FORMATS.json,
    )
    keepStorage()
  }
  const open = async (chosen: File) => {
    const opened = await openBackup(chosen)
    setFailed(opened.ok ? null : opened.problem)
    setFound(opened.ok ? opened.backup : null)
  }
  const file = useFileChooser({
    accept: `${mediaType(FILE_FORMATS.json)},${dotExtension(FILE_FORMATS.json)}`,
    onChoose: ([chosen]) => void open(chosen),
  })
  const restore = () => {
    if (!found) return
    if (!keepsSaves(storage)) {
      setFailed('notKept')
      setFound(null)
      return
    }
    if (!restoreBackup(storage, found)) {
      setFailed('noRoom')
      setFound(null)
      return
    }
    keepStorage()
    announceRestore()
    onRestored()
  }
  const made = found?.made ? new Date(found.made) : null
  const madeText = made && !Number.isNaN(made.getTime()) ? dateSaid(made, locale) : null

  return (
    <>
      <Row tone="link" title={t('backup.save')} onClick={save} />
      <Row tone="link" title={t('backup.restore')} onClick={file.open} />
      {file.input}
      {failed ? <FieldError className="px-4 py-3">{t(`backup.${failed}`)}</FieldError> : null}
      <ConfirmDialog
        open={found !== null}
        onOpenChange={(opened) => (opened ? null : setFound(null))}
        title={t('backup.title')}
        body={
          <>
            {madeText ? t('backup.body', { made: madeText }) : t('backup.bodyUndated')}
            {found && hasOtherVersions(found) ? ` ${t('backup.otherVersions')}` : null}
          </>
        }
        cancel={t('backup.cancel')}
        action={t('backup.confirm')}
        destructive={false}
        onConfirm={restore}
      />
    </>
  )
}
