import { useNavigate } from '@tanstack/react-router'
import { useEffect, useEffectEvent } from 'react'
import { useTranslation } from 'react-i18next'
import type { PieceId } from '@/entities/piece'
import { useProgressStoreApi } from '@/entities/progress'
import {
  selectRecorder,
  useSettings,
  useSettingsStoreApi,
  type RecorderCountIn,
} from '@/entities/settings'
import { feedbackOf, selectRoomLeft, useTakesStoreApi } from '@/entities/take'
import { isMidiConnected, useMidiConnection } from '@/features/connect-midi'
import { saveTake } from '@/features/manage-takes'
import { recordTakeAccuracy } from '@/features/record-practised'
import { tuneFrom, useRecorder } from '@/features/record-take'
import type { Performance } from '@/shared/lib/arrangement'
import { useShortcuts } from '@/shared/lib/shortcuts'
import { say } from '@/shared/ui'
import { RECALL_COMBO, type BandRecord } from '@/widgets/score-band'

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
  const planOf = (room: number, countIn: RecorderCountIn) => {
    const from = Math.max(0, Math.min(bar, performance.bars.length - 1))
    return {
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
      countIn,
    }
  }
  const ready = (): number | null => {
    const room = selectRoomLeft(takes.getState())
    if (room === 0) say(t('editor:recorder.full'))
    else if (!connected) say(t('editor:recorder.needsMidi'))
    return room > 0 && connected ? room : null
  }
  const record = () => {
    const room = ready()
    if (room === null) return
    quiet()
    recorder.start(planOf(room, settings.getState().recorder.countIn))
    say(t('band.recordingNow'))
  }
  const recall = () => {
    const room = ready()
    if (room === null || on) return
    recorder.recall(planOf(room, 0))
  }
  useShortcuts(t('shortcuts.recording'), [
    { label: t('band.recall'), combo: RECALL_COMBO, run: recall },
  ])
  return { on, onToggle: on ? recorder.stop : record, onRecall: recall }
}
