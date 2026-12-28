import { cn, useLocale } from '@piano/ui/lib'
import { useTranslation } from 'react-i18next'
import type { DeviceStorage } from '@/shared/api/device-storage'
import { Group, Row } from '@piano/ui'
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
  const known = kept.state === 'known' ? kept : null
  const safe = known?.safe ?? false
  const used = known?.used ?? 0
  const pianoPart = Math.min(piano, used)
  const parts = [
    { name: t('storage.appAndSongs'), bytes: used - pianoPart, colour: 'bg-primary' },
    { name: t('storage.piano'), bytes: pianoPart, colour: 'bg-tint-violet-solid' },
  ]
  return (
    <Group
      title={t('storage.label')}
      info={t('storage.info')}
      footnote={refused && !safe ? t('storage.refused') : undefined}
    >
      {known?.used === null ? null : (
        <div aria-busy={known === null} className="flex flex-col gap-2 p-4">
          <p className="font-semibold tabular-nums">
            {known ? t('storage.used', { size: megabytes(used, locale) }) : t('storage.reading')}
          </p>
          <span
            aria-hidden
            className="flex h-2 overflow-hidden rounded-full bg-track forced-color-adjust-none"
          >
            {parts.map(({ name, bytes, colour }) => (
              <span
                key={name}
                className={cn('h-full', colour)}
                style={{ width: `${used > 0 ? (bytes / used) * 100 : 0}%` }}
              />
            ))}
          </span>
          <dl className="flex flex-col gap-1 text-sm text-muted-foreground">
            {parts.map(({ name, bytes, colour }) => (
              <div key={name} className="flex items-center gap-1.5">
                <span
                  aria-hidden
                  className={cn('size-2 shrink-0 rounded-full forced-color-adjust-none', colour)}
                />
                <dt className="min-w-0 flex-1">{name}</dt>
                <dd className="shrink-0 whitespace-nowrap tabular-nums">
                  {known ? megabytes(bytes, locale) : '–'}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      )}
      <Row
        as="switch"
        title={t('storage.keepSafe')}
        description={t('storage.keepSafeLine')}
        checked={safe}
        disabled={known === null || safe}
        onCheckedChange={(on) => {
          if (on) void keepSafe()
        }}
      />
    </Group>
  )
}
