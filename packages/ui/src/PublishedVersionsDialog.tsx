import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { formatLocale } from './lib/format-locale'
import { Dialog } from './Dialog'
import { Button } from './Button'
import { Group } from './Group'
import { StatusMessage } from './StatusMessage'

interface KeptVersion {
  readonly version: string
  readonly publishedAt: string
}

export type VersionsFound =
  | { readonly ok: true; readonly value: readonly KeptVersion[] }
  | { readonly ok: false; readonly reason: string }

type Listed =
  | { readonly state: 'loading' }
  | { readonly state: 'failed'; readonly offline: boolean }
  | { readonly state: 'ready'; readonly versions: readonly KeptVersion[] }

export function PublishedVersionsDialog({
  open,
  onOpenChange,
  title,
  busy,
  versions,
  onRestore,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  busy: boolean
  versions: () => Promise<VersionsFound>
  onRestore: (version: string) => void
}) {
  const { t, i18n } = useTranslation('editor')
  const moment = new Intl.DateTimeFormat(formatLocale(i18n.language), {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
  const [listed, setListed] = useState<Listed>({ state: 'loading' })
  useEffect(() => {
    if (!open) return
    let current = true
    void versions().then((result) => {
      if (!current) return
      setListed(
        result.ok
          ? { state: 'ready', versions: result.value }
          : { state: 'failed', offline: result.reason === 'offline' },
      )
    })
    return () => {
      current = false
      setListed({ state: 'loading' })
    }
  }, [open, versions])
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={t('original.versionsTitle', { title })}
      dismiss="close"
    >
      <p className="text-sm text-pretty text-muted-foreground">{t('original.versionsBody')}</p>
      {listed.state === 'loading' ? (
        <Group loading={t('original.versionsLoading')} loadingRows={2} />
      ) : listed.state === 'failed' ? (
        <StatusMessage
          look="line"
          title={t(listed.offline ? 'original.actionOffline' : 'original.actionFailed')}
        />
      ) : listed.versions.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t('original.versionsNone')}</p>
      ) : (
        <ul className="flex flex-col rows-line">
          {listed.versions.map((kept, index) => (
            <li key={kept.version} className="flex min-h-14 items-center gap-3 py-2">
              <span className="min-w-0 flex-1 text-sm">
                {t('original.publishedOn', { date: moment.format(new Date(kept.publishedAt)) })}
              </span>
              {index === 0 ? (
                <span className="text-sm text-muted-foreground">{t('original.latest')}</span>
              ) : (
                <Button tone="outline" disabled={busy} onClick={() => onRestore(kept.version)}>
                  {t('original.restore')}
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}
    </Dialog>
  )
}
