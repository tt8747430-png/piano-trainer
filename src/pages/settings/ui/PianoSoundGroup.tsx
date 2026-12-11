import { CircleCheck } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useLocale } from '@/shared/i18n'
import { useOnline } from '@/shared/lib'
import { RowButton, ConfirmDialog, SettingsGroup } from '@/shared/ui'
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
  return (
    <SettingsGroup flush title={t('piano.sound')} info={t('pianoSound.info')}>
      {sound.state === 'reading' ? (
        <div aria-busy className="flex flex-col gap-2 p-4">
          <p className="flex items-baseline justify-between gap-3">
            <span className="font-semibold">{t('player:pianoSheet.grand')}</span>
          </p>
          <span aria-hidden className="h-1.5 rounded-pill bg-muted" />
          <p className="text-sm text-muted-foreground">{t('pianoSound.reading')}</p>
        </div>
      ) : null}
      {sound.state === 'reading' ? (
        <RowButton
          tone="link"
          title={t('pianoSound.download')}
          disabled
          onClick={() => undefined}
        />
      ) : sound.state === 'known' ? (
        <>
          <div className="flex flex-col gap-2 p-4">
            <p className="flex items-baseline justify-between gap-3 tabular-nums">
              <span className="font-semibold">{t('player:pianoSheet.grand')}</span>
              <span className="text-sm whitespace-nowrap text-muted-foreground">
                {t('pianoSound.kept', {
                  kept: megabytes(sound.kept, locale),
                  total: megabytes(sound.total, locale),
                })}
              </span>
            </p>
            <span aria-hidden className="h-1.5 overflow-hidden rounded-pill bg-muted">
              <span
                className="block h-full rounded-pill bg-learned"
                style={{
                  width: `${Math.min(100, (sound.kept / Math.max(1, sound.total)) * 100)}%`,
                }}
              />
            </span>
            {sound.kept >= sound.total ? (
              <p role="status" className="flex items-center gap-2 text-sm font-medium">
                <CircleCheck aria-hidden className="size-4 shrink-0 text-learned" />
                {t('pianoSound.ready')}
              </p>
            ) : (
              <p className="text-sm text-muted-foreground">
                {t(sound.kept > 0 ? 'pianoSound.partly' : 'pianoSound.none')}
              </p>
            )}
          </div>
          {sound.kept >= sound.total ? null : (
            <>
              <RowButton
                tone="link"
                title={t('pianoSound.download')}
                value={
                  sound.downloading !== null
                    ? t('pianoSound.downloading', {
                        percent: Math.floor(sound.downloading * 100),
                      })
                    : online
                      ? undefined
                      : t('pianoSound.needsInternet')
                }
                disabled={sound.downloading !== null || !online}
                onClick={() => void piano.download()}
              />
              {sound.failed ? (
                <p role="alert" className="px-4 pt-1 pb-3 text-sm text-muted-foreground">
                  {t('pianoSound.failed')}
                </p>
              ) : null}
            </>
          )}
        </>
      ) : null}
    </SettingsGroup>
  )
}

export function RemovePianoRow({ piano }: { piano: PianoSoundControl }) {
  const { t } = useTranslation('settings')
  const [removing, setRemoving] = useState(false)
  if (piano.sound.state !== 'known' || piano.sound.kept === 0) return null
  return (
    <>
      <RowButton tone="danger" title={t('pianoSound.remove')} onClick={() => setRemoving(true)} />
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
