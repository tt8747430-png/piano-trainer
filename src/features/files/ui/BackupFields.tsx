import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useLocale } from '@/shared/i18n'
import {
  dateSaid,
  dotExtension,
  downloadFile,
  FILE_FORMATS,
  keepsSaves,
  mediaType,
  safeLocalStorage,
} from '@/shared/lib'
import { RowButton, ConfirmDialog, Problem } from '@/shared/ui'
import {
  backupTitle,
  hasOtherVersions,
  readBackup,
  restoreBackup,
  writeBackup,
  type Backup,
} from '../model/backup'
import { announceRestore } from '../model/restore-channel'

const LARGEST_BACKUP = 50 * 1024 * 1024

const keepStorage = () => void navigator.storage?.persist?.().catch(() => {})

export function BackupFields({
  storage = safeLocalStorage(),
  onRestored = () => window.location.reload(),
}: {
  storage?: Storage
  onRestored?: () => void
}) {
  const { t } = useTranslation('settings')
  const locale = useLocale()
  const file = useRef<HTMLInputElement>(null)
  const [found, setFound] = useState<Backup | null>(null)
  const [failed, setFailed] = useState<'notBackup' | 'noRoom' | 'notKept' | 'tooLarge' | null>(null)

  const save = () => {
    const now = new Date()
    downloadFile(
      new TextEncoder().encode(writeBackup(storage, now)),
      backupTitle(now),
      FILE_FORMATS.json,
    )
    keepStorage()
  }
  const open = async (chosen: File | undefined) => {
    if (!chosen) return
    if (chosen.size > LARGEST_BACKUP) {
      setFailed('tooLarge')
      setFound(null)
      return
    }
    const backup = readBackup(await chosen.text().catch(() => ''))
    setFailed(backup === null ? 'notBackup' : null)
    setFound(backup)
  }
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
      <RowButton tone="link" title={t('backup.save')} onClick={save} />
      <RowButton tone="link" title={t('backup.restore')} onClick={() => file.current?.click()} />
      <input
        ref={file}
        type="file"
        accept={`${mediaType(FILE_FORMATS.json)},${dotExtension(FILE_FORMATS.json)}`}
        aria-hidden
        className="sr-only"
        tabIndex={-1}
        onChange={(event) => {
          void open(event.target.files?.[0])
          event.target.value = ''
        }}
      />
      {failed ? <Problem className="px-4 pb-3">{t(`backup.${failed}`)}</Problem> : null}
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
