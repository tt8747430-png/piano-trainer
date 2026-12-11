import { useNavigate } from '@tanstack/react-router'
import { useEffect, useEffectEvent } from 'react'
import { useTranslation } from 'react-i18next'
import type { PieceId } from '@/entities/piece'
import { useProgressStoreApi } from '@/entities/progress'
import { selectRecorder, useSettings, useSettingsStoreApi } from '@/entities/settings'
import { feedbackOf, selectRoomLeft, useTakesStoreApi } from '@/entities/take'
import { isMidiConnected, useMidiConnection } from '@/features/connect-midi'
import { saveTake } from '@/features/manage-takes'
import { recordTakeAccuracy } from '@/features/record-practised'
import { tuneFrom, useRecorder } from '@/features/record-take'
import type { Performance } from '@/shared/lib/arrangement'
import { say } from '@/shared/ui'
import type { BandRecord } from '@/widgets/score-band'

export function usePlayerRecording(
  pieceId: PieceId,
  performance: Performance,
  tempo: number,
  bar: number,
  quiet: () => void,
): BandRecord {
  const { t } = useTranslation(['player', 'editor'])
  const takes = useTakesStoreApi()
  const settings = useSettingsStoreApi()
  const progress = useProgressStoreApi()
  const connected = isMidiConnected(useMidiConnection().connection)
  const navigate = useNavigate()
  const recorder = useRecorder((played, plan, ending) => {
    if (played.notes.length === 0) {
      if (ending === 'stopped') say(t('editor:recorder.nothing'))
      return
    }
    const take = {
      pieceId,
      made: Date.now(),
      tempo: plan.tempo,
      meter: plan.meter,
      fromBar: plan.from + 1,
      ...played,
    }
    const saved = saveTake(takes, take)
    recordTakeAccuracy(progress, feedbackOf(performance, { id: saved, ...take }).percent)
    if (ending === 'stopped')
      say(t('band.recordingKept'), {
        label: t('band.openRecording'),
        onClick: () =>
          void navigate({
            to: '/edit/$pieceId/takes/$takeId',
            params: { pieceId, takeId: saved },
          }),
      })
  })
  const along = useSettings(selectRecorder)
  const follow = useEffectEvent(() => recorder.along(along))
  useEffect(() => follow(), [along])
  const on = recorder.stage !== 'idle'
  const record = () => {
    const room = selectRoomLeft(takes.getState())
    if (room === 0) return say(t('editor:recorder.full'))
    if (!connected) return say(t('editor:recorder.needsMidi'))
    quiet()
    const from = Math.max(0, Math.min(bar, performance.bars.length - 1))
    recorder.start({
      bars: performance.bars.map(({ startTick, beats, meter }) => ({
        startTick,
        beats,
        ...(meter ? { meter } : {}),
      })),
      meter: performance.meter,
      from,
      tempo,
      room,
      tune: tuneFrom(performance, tempo, performance.bars[from]?.startTick ?? 0),
      along: settings.getState().recorder,
      countIn: settings.getState().recorder.countIn,
    })
    say(t('band.recordingNow'))
  }
  return { on, onToggle: on ? recorder.stop : record }
}
