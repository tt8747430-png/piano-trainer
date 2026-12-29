import { useCallback, useEffect, useRef, useState } from 'react'
import { selectMidi, useSettingsStoreApi } from '@/entities/settings'
import type { Played } from '@/entities/take'
import { useServices } from '@/shared/lib/services'
import {
  startRecorder,
  type Along,
  type RecorderPlan,
  type RecorderProgress,
  type RecorderSession,
} from './model/recorder'
import { startRecall, type Recall } from './model/recall'

export type RecorderStage = 'idle' | RecorderProgress['stage']

type TakeEnding = 'stopped' | 'left'

export interface RecorderProgressSource {
  readonly subscribe: (onChange: () => void) => () => void
  readonly current: () => RecorderProgress | null
}

interface Recorder {
  readonly stage: RecorderStage
  readonly progress: RecorderProgressSource
  readonly elapsed: () => number
  readonly start: (plan: RecorderPlan) => void
  readonly stop: () => void
  readonly along: (along: Along) => void
  readonly recall: (plan: RecorderPlan) => void
}

function createProgressSource(): RecorderProgressSource & {
  set: (progress: RecorderProgress | null) => void
} {
  const listeners = new Set<() => void>()
  let current: RecorderProgress | null = null
  return {
    subscribe: (onChange) => {
      listeners.add(onChange)
      return () => listeners.delete(onChange)
    },
    current: () => current,
    set: (progress) => {
      current = progress
      for (const listener of listeners) listener()
    },
  }
}

export function useRecorder(
  onTake: (played: Played, plan: RecorderPlan, ending: TakeEnding) => void,
): Recorder {
  const { audio, midi } = useServices()
  const settings = useSettingsStoreApi()
  const [stage, setStage] = useState<RecorderStage>('idle')
  const [progress] = useState(createProgressSource)
  const session = useRef<RecorderSession | null>(null)
  const recalled = useRef<Recall | null>(null)
  const left = useRef(false)
  const latestOnTake = useRef(onTake)
  useEffect(() => {
    latestOnTake.current = onTake
  })
  useEffect(() => {
    if (!midi) return
    const recall = startRecall(audio, midi)
    recalled.current = recall
    return () => {
      recall.stop()
      recalled.current = null
    }
  }, [audio, midi])
  useEffect(() => {
    left.current = false
    const onHidden = () => {
      if (document.visibilityState === 'hidden') session.current?.stop()
    }
    document.addEventListener('visibilitychange', onHidden)
    return () => {
      document.removeEventListener('visibilitychange', onHidden)
      left.current = true
      session.current?.stop()
    }
  }, [])

  const start = (plan: RecorderPlan) => {
    if (session.current || !midi) return
    setStage('counting')
    progress.set({ stage: 'counting', beat: 1 })
    session.current = startRecorder(
      audio,
      midi,
      plan,
      {
        progress: (now) => {
          progress.set(now)
          setStage(now.stage)
        },
        ended: (played) => {
          session.current = null
          recalled.current?.forget()
          progress.set(null)
          setStage('idle')
          if (played) latestOnTake.current(played, plan, left.current ? 'left' : 'stopped')
        },
      },
      selectMidi(settings.getState()).latency,
    )
  }
  const stop = () => session.current?.stop()
  const elapsed = useCallback(() => session.current?.elapsed() ?? 0, [])
  const along = (next: Along) => session.current?.along(next)
  const recall = (plan: RecorderPlan) => {
    if (session.current) return
    const played = recalled.current?.take(plan) ?? null
    recalled.current?.forget()
    latestOnTake.current(played ?? { notes: [], pedals: [], length: 0, bars: [0] }, plan, 'stopped')
  }
  return { stage, progress, elapsed, start, stop, along, recall }
}
