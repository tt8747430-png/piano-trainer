import { useEffect, useRef, useState } from 'react'
import { selectMidi, useSettings } from '@/entities/settings'
import type { Played } from '@/entities/take'
import { useServices } from '@/shared/lib/services'
import {
  startRecorder,
  type Along,
  type RecorderPlan,
  type RecorderProgress,
  type RecorderSession,
} from './model/recorder'

export type RecorderStage = 'idle' | RecorderProgress['stage']

type TakeEnding = 'stopped' | 'left'

export interface RecorderProgressSource {
  readonly subscribe: (onChange: () => void) => () => void
  readonly current: () => RecorderProgress | null
}

interface Recorder {
  readonly stage: RecorderStage
  readonly progress: RecorderProgressSource
  readonly start: (plan: Omit<RecorderPlan, 'late'>) => void
  readonly stop: () => void
  readonly along: (along: Along) => void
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
  const latency = useSettings((state) => selectMidi(state).latency)
  const [stage, setStage] = useState<RecorderStage>('idle')
  const [progress] = useState(createProgressSource)
  const session = useRef<RecorderSession | null>(null)
  const left = useRef(false)
  const latestOnTake = useRef(onTake)
  useEffect(() => {
    latestOnTake.current = onTake
  })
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

  const start = (asked: Omit<RecorderPlan, 'late'>) => {
    if (session.current || !midi) return
    const plan: RecorderPlan = { ...asked, late: latency / 1000 }
    setStage('counting')
    progress.set({ stage: 'counting', beat: 1 })
    session.current = startRecorder(audio, midi, plan, {
      progress: (now) => {
        progress.set(now)
        setStage(now.stage)
      },
      ended: (played) => {
        session.current = null
        progress.set(null)
        setStage('idle')
        if (played) latestOnTake.current(played, plan, left.current ? 'left' : 'stopped')
      },
    })
  }
  const stop = () => session.current?.stop()
  const along = (next: Along) => session.current?.along(next)
  return { stage, progress, start, stop, along }
}
