import { useNavigate } from '@tanstack/react-router'
import { useEffect, useEffectEvent, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { PieceId } from '@/entities/piece'
import { useProgressStoreApi } from '@/entities/progress'
import {
  selectRecorder,
  useSettings,
  useSettingsStoreApi,
  type RecorderCountIn,
} from '@/entities/settings'
import {
  feedbackOf,
  selectRoomLeft,
  takeBarCount,
  useTakesStoreApi,
  writtenBars,
} from '@/entities/take'
import { isMidiConnected, useMidiConnection } from '@/features/playback'
import { saveTake } from '@/features/manage-items'
import { recordTakeAccuracy } from '@/features/progress'
import { tuneFrom, useRecorder } from '@/features/edit-score'
import type { Performance } from '@piano/music/arrangement'
import type { StaffId } from '@piano/music/notation'
import { useShortcuts } from '@piano/ui/lib'
import { say } from '@piano/ui'
import { RECALL_COMBO, type PlayerBarRecord } from '@/widgets/player'
import type { RecordingRun } from './use-recorded-player'

interface PlayerRecording {
  readonly record: PlayerBarRecord
  readonly run: RecordingRun
}

export function usePlayerRecording(
  pieceId: PieceId,
  performance: Performance,
  tempo: number,
  bar: number,
  quiet: () => void,
  mine: readonly StaffId[] | null = null,
): PlayerRecording {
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
      written: writtenBars(performance.bars, plan.from, takeBarCount(played)),
      ...played,
      ...(mine ? { staves: mine } : {}),
    }
    const saved = saveTake(takes, take)
    recordTakeAccuracy(
      progress,
      feedbackOf(performance, { id: saved, ...take }, { staves: take.staves }).percent,
    )
    if (ending === 'stopped')
      say(t('playerBar.recordingKept'), {
        label: t('playerBar.openRecording'),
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
  const [begun, setBegun] = useState({ from: 0, tempo })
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
    const plan = planOf(room, settings.getState().recorder.countIn)
    setBegun({ from: plan.from, tempo: plan.tempo })
    recorder.start(plan)
  }
  const recall = () => {
    const room = ready()
    if (room === null || on) return
    recorder.recall(planOf(room, 0))
  }
  useShortcuts(t('shortcuts.recording'), [
    { label: t('playerBar.recall'), combo: RECALL_COMBO, run: recall },
  ])
  return {
    record: { on, onToggle: on ? recorder.stop : record, onRecall: recall },
    run: {
      progress: recorder.progress,
      elapsed: recorder.elapsed,
      stop: recorder.stop,
      ...begun,
    },
  }
}
