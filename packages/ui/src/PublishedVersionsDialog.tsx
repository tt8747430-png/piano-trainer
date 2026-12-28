import { useEffect, useId, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { formatLocale } from './lib/format-locale'
import { useReportError } from './lib/report-error'
import { Dialog } from './Dialog'
import { Button } from './Button'
import { Group } from './Group'
import { Row } from './Row'
import { StatusMessage } from './StatusMessage'

interface KeptVersion {
  readonly version: string
  readonly publishedAt: string
}

type VersionsFound =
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
  const { t, i18n } = useTranslation('common')
  const moment = new Intl.DateTimeFormat(formatLocale(i18n.language), {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
  const [listed, setListed] = useState<Listed>({ state: 'loading' })
  const [tries, setTries] = useState(0)
  const [asked, setAsked] = useState<string | null>(null)
  const id = useId()
  const report = useReportError()
  useEffect(() => {
    if (!open) return
    let current = true
    const read = async (): Promise<Listed> => {
      try {
        const result = await versions()
        return result.ok
          ? { state: 'ready', versions: result.value }
          : { state: 'failed', offline: result.reason === 'offline' }
      } catch (thrown) {
        report(thrown, window.location.pathname)
        return { state: 'failed', offline: false }
      }
    }
    void read().then((found) => {
      if (current) setListed(found)
    })
    return () => {
      current = false
      setListed({ state: 'loading' })
      setAsked(null)
    }
  }, [open, versions, tries, report])
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={t('publishedVersions.title', { title })}
      dismiss="close"
    >
      <p className="text-sm text-pretty text-muted-foreground">{t('publishedVersions.about')}</p>
      {listed.state === 'loading' ? (
        <Group loading={t('publishedVersions.loading')} loadingRows={2} />
      ) : listed.state === 'failed' ? (
        <StatusMessage
          kind={listed.offline ? 'offline' : 'failed'}
          onRetry={() => setTries(tries + 1)}
        />
      ) : listed.versions.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t('publishedVersions.none')}</p>
      ) : (
        <Group list label={t('publishedVersions.title', { title })}>
          {listed.versions.map((kept, index) => (
            <li key={kept.version}>
              <Row
                as="static"
                title={
                  <span id={`${id}-${kept.version}`}>
                    {t('publishedVersions.publishedOn', {
                      date: moment.format(new Date(kept.publishedAt)),
                    })}
                  </span>
                }
                {...(index === 0
                  ? { value: t('publishedVersions.latest') }
                  : {
                      control: (
                        <Button
                          tone="outline"
                          aria-describedby={`${id}-${kept.version}`}
                          waiting={busy && asked === kept.version}
                          disabled={busy}
                          onClick={() => {
                            setAsked(kept.version)
                            onRestore(kept.version)
                          }}
                        >
                          {t('publishedVersions.restore')}
                        </Button>
                      ),
                    })}
              />
            </li>
          ))}
        </Group>
      )}
    </Dialog>
  )
}
