import { useCallback, useEffect, useEffectEvent, useState } from 'react'
import { selectTuner, useSettings } from '@/entities/settings'
import {
  openBrowserMicrophone,
  type MicrophoneProblem,
  type OpenMicrophone,
} from '@/shared/api/audio'
import {
  detectPitch,
  hear,
  levelOf,
  midi,
  nearestNote,
  NOTHING_HEARD,
  type Hearing,
  type Midi,
} from '@/shared/lib/music'

const FRAMES = 2048
const EVERY_MS = 50

type MicrophoneListening =
  | { readonly kind: 'off' }
  | { readonly kind: 'on' }
  | { readonly kind: 'refused'; readonly problem: MicrophoneProblem }

export interface MicrophoneInput {
  readonly listening: MicrophoneListening
  turn(on: boolean): void
}

export function useMicrophoneNotes(
  active: boolean,
  onKey: (key: Midi) => void,
  microphone: OpenMicrophone = openBrowserMicrophone,
): MicrophoneInput {
  const { a4 } = useSettings(selectTuner)
  const [listening, setListening] = useState<MicrophoneListening>({ kind: 'off' })
  const heard = useEffectEvent(onKey)
  const on = listening.kind === 'on'
  useEffect(() => {
    if (!on || !active) return
    let closed = false
    let release = () => {}
    let timer: ReturnType<typeof setInterval> | undefined
    void microphone({ cancelEcho: true, frames: FRAMES }).then((opened) => {
      if (!opened.ok) {
        if (!closed) setListening({ kind: 'refused', problem: opened.problem })
        return
      }
      const mic = opened.microphone
      if (closed) return mic.close()
      release = () => mic.close()
      const buffer = new Float32Array(FRAMES)
      let hearing: Hearing = NOTHING_HEARD
      timer = setInterval(() => {
        mic.read(buffer)
        const frequency = detectPitch(buffer, mic.sampleRate)
        const next = hear(
          hearing,
          frequency === null ? null : midi(nearestNote(frequency, a4)),
          levelOf(buffer),
        )
        hearing = next.hearing
        if (next.onset !== null) heard(next.onset)
      }, EVERY_MS)
    })
    return () => {
      closed = true
      clearInterval(timer)
      release()
    }
  }, [on, active, microphone, a4])
  const turn = useCallback(
    (next: boolean) => setListening(next ? { kind: 'on' } : { kind: 'off' }),
    [],
  )
  return { listening, turn }
}
