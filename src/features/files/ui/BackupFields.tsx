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
  saveNow,
} from '@/shared/lib'
import { confirm, Row, StatusMessage } from '@piano/ui'
import {
  backupTitle,
  isFromNewerApp,
  openBackup,
  restoreBackup,
  writeBackup,
  type Backup,
  type BackupFileProblem,
} from '../model/backup'
import { useAccount, useSync } from '@/shared/lib/account'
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
  const { noteRestored } = useSync()
  const { account } = useAccount()
  const [failed, setFailed] = useState<BackupFileProblem | 'noRoom' | 'notKept' | null>(null)

  const save = () => {
    saveNow()
    const now = new Date()
    downloadFile(
      new TextEncoder().encode(writeBackup(storage, now)),
      backupTitle(now, (date) => t('backup.fileName', { date })),
      FILE_FORMATS.json,
    )
    keepStorage()
  }
  const restore = (found: Backup) => {
    if (!keepsSaves(storage)) {
      setFailed('notKept')
      return
    }
    saveNow()
    if (!restoreBackup(storage, found)) {
      setFailed('noRoom')
      return
    }
    noteRestored()
    keepStorage()
    announceRestore()
    onRestored()
  }
  const open = async (chosen: File) => {
    const opened = await openBackup(chosen)
    setFailed(opened.ok ? null : opened.problem)
    if (!opened.ok) return
    const { backup } = opened
    const made = backup.made ? new Date(backup.made) : null
    const body =
      made && !Number.isNaN(made.getTime())
        ? t('backup.body', { made: dateSaid(made, locale) })
        : t('backup.bodyUndated')
    const yes = await confirm({
      title: t('backup.title'),
      body: [
        body,
        account && t('backup.everywhere'),
        isFromNewerApp(backup) && t('backup.newerApp'),
      ]
        .filter(Boolean)
        .join(' '),
      action: t('backup.confirm'),
      destructive: false,
    })
    if (yes) restore(backup)
  }
  const file = useFileChooser({
    accept: `${mediaType(FILE_FORMATS.json)},${dotExtension(FILE_FORMATS.json)}`,
    onChoose: ([chosen]) => void open(chosen),
  })

  return (
    <>
      <Row setting="backup.save" tone="link" title={t('backup.save')} onClick={save} />
      <Row setting="backup.restore" tone="link" title={t('backup.restore')} onClick={file.open} />
      {file.input}
      {failed ? (
        <StatusMessage look="line" className="px-4 py-3" title={t(`backup.${failed}`)} />
      ) : null}
    </>
  )
}
