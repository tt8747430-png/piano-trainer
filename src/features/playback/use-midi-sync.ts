import { useEffect } from 'react'
import { selectMidi, useSettings } from '@/entities/settings'
import type { Midi } from '@/shared/lib/music'
import { useReportError } from '@/shared/lib/error-reports'
import { useServices } from '@/shared/lib/services'

export function useMidiSync(): void {
  const { audio, midi } = useServices()
  const report = useReportError()
  const { device, sound, suspend, filterControllers, softest } = useSettings(selectMidi)

  useEffect(() => {
    midi?.configure({ device, suspend, filterControllers, softest })
  }, [midi, device, suspend, filterControllers, softest])

  useEffect(
    () =>
      midi?.onStatus((status) => {
        if (status.state === 'failed') report(status.error, window.location.pathname)
      }),
    [midi, report],
  )

  useEffect(() => midi?.onPedal((event) => audio.pedal(event.pedal, event.down)), [midi, audio])

  useEffect(() => {
    if (!midi || !sound) return
    const sounded = new Map<Midi, number>()
    const stop = midi.onNote((event) => {
      const held = sounded.get(event.midi) ?? 0
      if (event.on) {
        sounded.set(event.midi, held + 1)
        audio.press(event.midi, event.velocity)
        return
      }
      if (held === 0) return
      if (held === 1) sounded.delete(event.midi)
      else sounded.set(event.midi, held - 1)
      audio.release(event.midi)
    })
    return () => {
      stop()
      for (const [key, held] of sounded) for (let i = 0; i < held; i++) audio.release(key)
    }
  }, [midi, audio, sound])
}
