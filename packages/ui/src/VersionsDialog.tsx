import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from './primitives/alert-dialog'
import { Button } from './primitives/button'
import { Group } from './Group'
import { Problem } from './Problem'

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

export function VersionsDialog({
  open,
  onOpenChange,
  title,
  busy,
  versions,
  dateSaid,
  onRestore,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  busy: boolean
  versions: () => Promise<VersionsFound>
  dateSaid: (publishedAt: string) => string
  onRestore: (version: string) => void
}) {
  const { t } = useTranslation('editor')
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
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{t('original.versionsTitle', { title })}</AlertDialogTitle>
          <AlertDialogDescription>{t('original.versionsBody')}</AlertDialogDescription>
        </AlertDialogHeader>
        {listed.state === 'loading' ? (
          <Group loading={t('original.versionsLoading')} loadingRows={2} />
        ) : listed.state === 'failed' ? (
          <Problem>
            {t(listed.offline ? 'original.actionOffline' : 'original.actionFailed')}
          </Problem>
        ) : listed.versions.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t('original.versionsNone')}</p>
        ) : (
          <ul className="flex max-h-72 flex-col rows-hairline overflow-y-auto">
            {listed.versions.map((kept, index) => (
              <li key={kept.version} className="flex min-h-14 items-center gap-3 py-1.5">
                <span className="min-w-0 flex-1 text-sm">
                  {t('original.publishedOn', { date: dateSaid(kept.publishedAt) })}
                </span>
                {index === 0 ? (
                  <span className="text-sm text-muted-foreground">{t('original.latest')}</span>
                ) : (
                  <Button
                    variant="outline"
                    className="min-h-11"
                    disabled={busy}
                    onClick={() => onRestore(kept.version)}
                  >
                    {t('original.restore')}
                  </Button>
                )}
              </li>
            ))}
          </ul>
        )}
        <AlertDialogFooter>
          <AlertDialogCancel>{t('original.cancel')}</AlertDialogCancel>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
