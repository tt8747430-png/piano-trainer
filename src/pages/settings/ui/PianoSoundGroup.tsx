import { useLocale } from '@piano/ui/lib'
import { CircleCheck } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useOnline } from '@/shared/lib'
import { ConfirmDialog, Group, Row } from '@piano/ui'
import type { PianoSoundControl } from '../model/use-piano-sound'

const megabytes = (bytes: number, locale: string) =>
  new Intl.NumberFormat(locale, {
    style: 'unit',
    unit: 'megabyte',
    maximumFractionDigits: 1,
  }).format(bytes / 1_000_000)

export function PianoSoundGroup({ piano }: { piano: PianoSoundControl }) {
  const { t } = useTranslation(['settings', 'common', 'player'])
  const locale = useLocale()
  const online = useOnline()
  const { sound } = piano
  if (sound.state === 'none') return null
  const known = sound.state === 'known' ? sound : null
  const downloading = known?.downloading ?? null
  const kept =
    known === null
      ? 0
      : downloading === null
        ? known.kept
        : Math.max(known.kept, downloading * known.total)
  const whole = known !== null && known.kept >= known.total
  const percent = (share: number) =>
    new Intl.NumberFormat(locale, { style: 'percent' }).format(Math.floor(share * 100) / 100)
  const state =
    known === null
      ? t('pianoSound.reading')
      : downloading !== null
        ? t('pianoSound.downloading')
        : t(known.kept > 0 ? 'pianoSound.partly' : 'pianoSound.none')
  return (
    <Group title={t('piano.sound')} info={t('pianoSound.info')}>
      <div aria-busy={known === null} className="flex flex-col gap-2 p-4">
        <p className="font-semibold">{t('player:pianoSheet.grand')}</p>
        <span
          role="progressbar"
          aria-label={t('player:pianoSheet.grand')}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={known ? Math.floor((kept / Math.max(1, known.total)) * 100) : undefined}
          className="h-1.5 overflow-hidden rounded-full bg-muted"
        >
          <span
            className="block h-full origin-left rounded-control bg-success transition-transform duration-move ease-out"
            style={{
              transform: `scaleX(${known ? Math.min(1, kept / Math.max(1, known.total)) : 0})`,
            }}
          />
        </span>
        <div className="flex min-h-5 items-center justify-between gap-3 text-sm text-muted-foreground large-text:flex-col large-text:items-start large-text:gap-0">
          <p
            role="status"
            className="flex max-w-full min-w-0 items-center gap-2 truncate large-text:whitespace-normal"
          >
            {whole ? <CircleCheck aria-hidden className="size-4 shrink-0 text-success" /> : null}
            {whole ? t('pianoSound.ready') : state}
          </p>
          {known ? (
            <span className="shrink-0 whitespace-nowrap tabular-nums">
              {downloading === null
                ? t('pianoSound.kept', {
                    kept: megabytes(kept, locale),
                    total: megabytes(known.total, locale),
                  })
                : percent(downloading)}
            </span>
          ) : null}
        </div>
      </div>
      {whole ? null : (
        <Row
          tone="link"
          title={t('pianoSound.download')}
          detail={online ? undefined : t('pianoSound.needsInternet')}
          disabled={known === null || downloading !== null || !online}
          onClick={() => void piano.download()}
        />
      )}
      {known?.failed ? (
        <p role="alert" className="px-4 pt-1 pb-3 text-sm text-muted-foreground">
          {t('pianoSound.failed')}
        </p>
      ) : null}
    </Group>
  )
}

export function RemovePianoRow({ piano }: { piano: PianoSoundControl }) {
  const { t } = useTranslation('settings')
  const [removing, setRemoving] = useState(false)
  if (piano.sound.state !== 'known' || piano.sound.kept === 0) return null
  return (
    <>
      <Row tone="destructive" title={t('pianoSound.remove')} onClick={() => setRemoving(true)} />
      <ConfirmDialog
        open={removing}
        onOpenChange={setRemoving}
        title={t('pianoSound.title')}
        body={t('pianoSound.body')}
        action={t('pianoSound.confirm')}
        cancel={t('pianoSound.cancel')}
        onConfirm={() => void piano.remove()}
      />
    </>
  )
}
