import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { UNSYNCED, withSyncPoint } from '@/entities/recording'
import { clockTime } from '@/features/edit-score'
import type { Recording, SyncPoint } from '@/shared/lib/schedule'
import { PlayButton, Dialog, Button } from '@piano/ui'
import { barToTap, tapped, type SyncTaps } from '../../model/sync-taps'
import { useSyncPlayback } from './use-sync-playback'
import { Waveform } from './Waveform'

const isUnsynced = ({ sync }: Recording): boolean =>
  sync.length === 1 && sync[0]?.bar === 1 && sync[0].at === 0

export function SyncDialog({
  recording,
  bars,
  onSave,
  onClose,
}: {
  recording: Recording
  bars: readonly number[]
  onSave: (sync: readonly SyncPoint[]) => void
  onClose: () => void
}) {
  const { t } = useTranslation('player')
  const playback = useSyncPlayback(recording.src)
  const [taps, setTaps] = useState<SyncTaps>(() => ({
    points: isUnsynced(recording) ? [] : recording.sync,
    lastTapped: null,
  }))
  const [picked, setPicked] = useState<number | null>(null)
  const { waveform, playing, time } = playback
  const barName = (bar: number) => bars[bar - 1] ?? bar
  const next = barToTap(taps, time)
  const chosen = taps.points.find((point) => point.bar === picked)
  const edited = (points: readonly SyncPoint[]) => setTaps({ points, lastTapped: null })
  const remove = (point: SyncPoint) => {
    edited(taps.points.filter((each) => each !== point))
    setPicked(null)
  }
  const allMarked = next > bars.length
  const tapWaits = allMarked
    ? t('audio.recordings.waits.allMarked')
    : playing
      ? undefined
      : t('audio.recordings.waits.play')
  const tap = () => {
    if (tapWaits) return
    const at = playback.now()
    setPicked(barToTap(taps, at))
    setTaps(tapped(taps, at, bars.length))
  }
  const play = () => {
    setTaps((now) => ({ ...now, lastTapped: null }))
    playback.play()
  }
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
      title={t('audio.recordings.sync')}
      size="large"
      submit={{
        label: t('audio.recordings.save'),
        onSubmit: () => {
          onSave(taps.points.length > 0 ? taps.points : UNSYNCED)
          onClose()
        },
      }}
    >
      {waveform === 'loading' ? (
        <div className="h-36 rounded-control bg-card" />
      ) : waveform === 'missing' ? (
        <p className="flex h-36 items-center justify-center rounded-control bg-card px-6 text-center text-muted-foreground">
          {t('audio.recordings.missing')}
        </p>
      ) : (
        <Waveform
          waveform={waveform}
          points={taps.points}
          picked={picked}
          time={time}
          playing={playing}
          barName={barName}
          onSeek={(at) => {
            setTaps((now) => ({ ...now, lastTapped: null }))
            playback.seek(at)
          }}
          onPick={setPicked}
          onMove={(point, at) => edited(withSyncPoint(taps.points, { ...point, at }))}
          onRemove={remove}
        />
      )}
      <div className="flex items-center gap-3">
        <PlayButton
          label={t('audio.recordings.play')}
          playing={playing}
          onPlay={playing ? playback.pause : play}
          size="large"
        />
        <Button
          tone="quiet"
          reason={tapWaits}
          size="large"
          className="min-w-0 flex-1 touch-manipulation tabular-nums"
          onPointerDown={(event) => {
            if (event.button === 0) tap()
          }}
          onKeyDown={(event) => {
            if (event.repeat || (event.key !== ' ' && event.key !== 'Enter')) return
            event.preventDefault()
            tap()
          }}
        >
          {t('audio.recordings.tap', { bar: barName(Math.min(next, bars.length)) })}
        </Button>
        <span className="w-12 text-end text-sm text-muted-foreground tabular-nums">
          {clockTime(time * 1000)}
        </span>
      </div>
      <div className="flex min-h-11 flex-wrap items-center gap-2">
        <Button
          tone="quiet"
          reason={chosen ? undefined : t('audio.recordings.waits.choose')}
          onClick={() => chosen && remove(chosen)}
        >
          {chosen
            ? t('audio.recordings.removeMarker', { bar: barName(chosen.bar) })
            : t('audio.recordings.remove')}
        </Button>
        <Button
          tone="quiet"
          reason={taps.points.length === 0 ? t('audio.recordings.waits.none') : undefined}
          onClick={() => {
            edited([])
            setPicked(null)
          }}
        >
          {t('audio.recordings.reset')}
        </Button>
      </div>
    </Dialog>
  )
}
