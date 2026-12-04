import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useLocale } from '@/shared/i18n'
import { dateSaid, downloadFile, keepsSaves, safeLocalStorage } from '@/shared/lib'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/shared/ui/primitives/alert-dialog'
import { ActionRow, Problem } from '@/shared/ui'
import {
  backupName,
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
      backupName(now),
      'application/json',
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
      <ActionRow title={t('backup.save')} onClick={save} />
      <ActionRow title={t('backup.restore')} onClick={() => file.current?.click()} />
      <input
        ref={file}
        type="file"
        accept="application/json,.json"
        aria-hidden
        className="sr-only"
        tabIndex={-1}
        onChange={(event) => {
          void open(event.target.files?.[0])
          event.target.value = ''
        }}
      />
      {failed ? <Problem className="px-4 pb-3">{t(`backup.${failed}`)}</Problem> : null}
      <AlertDialog
        open={found !== null}
        onOpenChange={(opened) => (opened ? null : setFound(null))}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('backup.title')}</AlertDialogTitle>
            <AlertDialogDescription>
              {madeText ? t('backup.body', { made: madeText }) : t('backup.bodyUndated')}
              {found && hasOtherVersions(found) ? ` ${t('backup.otherVersions')}` : null}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('backup.cancel')}</AlertDialogCancel>
            <AlertDialogAction onClick={restore}>{t('backup.confirm')}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
