import { useLocale } from '@piano/ui/lib'
import { useTranslation } from 'react-i18next'
import type { DeviceStorage } from '@/shared/api/device-storage'
import { Group, Row } from '@piano/ui'
import { Spinner } from '@piano/ui/primitives/spinner'
import { useDeviceStorage } from '../model/use-device-storage'

const megabytes = (bytes: number, locale: string) =>
  new Intl.NumberFormat(locale, {
    style: 'unit',
    unit: 'megabyte',
    maximumFractionDigits: 1,
  }).format(bytes === 0 ? 0 : Math.max(0.1, bytes / 1_000_000))

export function KeepOnDeviceFields({
  storage,
  piano = 0,
}: {
  storage?: DeviceStorage
  piano?: number
}) {
  const { t } = useTranslation('settings')
  const locale = useLocale()
  const { kept, refused, keepSafe } = useDeviceStorage(storage)
  if (kept.state === 'unknown')
    return (
      <Group title={t('storage.label')} info={t('storage.info')}>
        <div aria-busy className="flex flex-col gap-2 p-4">
          <p className="flex items-center gap-2 font-semibold text-muted-foreground">
            <Spinner />
            {t('storage.reading')}
          </p>
          <span aria-hidden className="h-1.5 rounded-full bg-muted" />
          <p aria-hidden className="text-footnote">
            &nbsp;
          </p>
        </div>
        <Row
          as="switch"
          title={t('storage.keepSafe')}
          checked={false}
          disabled
          reason={t('storage.reading')}
          onCheckedChange={() => undefined}
        />
      </Group>
    )
  const used = kept.used ?? 0
  const pianoPart = Math.min(piano, used)
  const appAndSongs = used - pianoPart
  const share = (bytes: number) => `${used > 0 ? (bytes / used) * 100 : 0}%`
  return (
    <Group
      title={t('storage.label')}
      info={t('storage.info')}
      footnote={kept.safe ? t('storage.safe') : refused ? t('storage.refused') : undefined}
    >
      {kept.used === null ? null : (
        <div className="flex flex-col gap-2 p-4">
          <p className="font-semibold tabular-nums">
            {t('storage.used', { size: megabytes(used, locale) })}
          </p>
          <span aria-hidden className="flex h-1.5 overflow-hidden rounded-full bg-muted">
            <span className="h-full bg-tint-sky-strong" style={{ width: share(appAndSongs) }} />
            <span className="h-full bg-success" style={{ width: share(pianoPart) }} />
          </span>
          <p className="flex flex-wrap gap-x-4 gap-y-1 text-footnote text-muted-foreground tabular-nums">
            <span className="flex items-center gap-1.5">
              <span aria-hidden className="size-2 shrink-0 rounded-full bg-tint-sky-strong" />
              {t('storage.appAndSongs', { size: megabytes(appAndSongs, locale) })}
            </span>
            <span className="flex items-center gap-1.5">
              <span aria-hidden className="size-2 shrink-0 rounded-full bg-success" />
              {t('storage.piano', { size: megabytes(pianoPart, locale) })}
            </span>
          </p>
        </div>
      )}
      <Row
        as="switch"
        title={t('storage.keepSafe')}
        checked={kept.safe}
        disabled={kept.safe}
        reason={t('storage.safe')}
        onCheckedChange={(on) => {
          if (on) void keepSafe()
        }}
      />
    </Group>
  )
}
