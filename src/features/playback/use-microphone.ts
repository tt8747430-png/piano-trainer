import { useCallback, useEffect, useEffectEvent, useState } from 'react'
import {
  openBrowserMicrophone,
  type MicrophoneProblem,
  type OpenMicrophone,
} from '@/shared/api/audio'
import { usePageVisible } from '@/shared/lib'

type MicrophoneListening =
  | { readonly kind: 'off' }
  | { readonly kind: 'on' }
  | { readonly kind: 'refused'; readonly problem: MicrophoneProblem }

export interface MicrophoneInput {
  readonly listening: MicrophoneListening
  turn(on: boolean): void
}

interface Reading<Heard> {
  readonly frames: number
  readonly everyMs: number
  readonly nothing: Heard
  readonly onAtOnce?: boolean
  readonly cancelEcho?: boolean
}

export function useMicrophone<Heard>(
  active: boolean,
  { frames, everyMs, nothing, onAtOnce = false, cancelEcho = true }: Reading<Heard>,
  read: (heard: Heard, samples: Float32Array, sampleRate: number) => Heard,
  microphone: OpenMicrophone = openBrowserMicrophone,
): MicrophoneInput {
  const [listening, setListening] = useState<MicrophoneListening>({
    kind: onAtOnce ? 'on' : 'off',
  })
  const readNow = useEffectEvent(read)
  const on = listening.kind === 'on'
  const visible = usePageVisible()
  useEffect(() => {
    if (!on || !active || !visible) return
    let closed = false
    let release = () => {}
    let timer: ReturnType<typeof setInterval> | undefined
    const onLost = () => {
      if (!closed) setListening({ kind: 'refused', problem: 'missing' })
    }
    void microphone({ cancelEcho, frames, onLost }).then((opened) => {
      if (!opened.ok) {
        if (!closed) setListening({ kind: 'refused', problem: opened.problem })
        return
      }
      const mic = opened.microphone
      if (closed) return mic.close()
      release = () => mic.close()
      const buffer = new Float32Array(frames)
      let heard = nothing
      timer = setInterval(() => {
        mic.read(buffer)
        heard = readNow(heard, buffer, mic.sampleRate)
      }, everyMs)
    })
    return () => {
      closed = true
      clearInterval(timer)
      release()
    }
  }, [on, active, visible, microphone, frames, everyMs, nothing, cancelEcho])
  const turn = useCallback(
    (next: boolean) => setListening(next ? { kind: 'on' } : { kind: 'off' }),
    [],
  )
  return { listening, turn }
}
