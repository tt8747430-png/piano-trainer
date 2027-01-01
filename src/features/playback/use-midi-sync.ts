import { say } from '@piano/ui'
import { useReportError } from '@piano/ui/lib'
import { useEffect, useEffectEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { selectMidi, useSettings } from '@/entities/settings'
import type { Midi } from '@piano/music'
import type { MidiStatus } from '@/shared/api/midi'
import { useServices } from '@/shared/lib/services'

const pluggedIn = (status: MidiStatus): readonly string[] =>
  status.state === 'connected' || status.state === 'away' ? status.devices : []

function useKeyboardGoneOrBack(chosen: string | null): void {
  const { midi } = useServices()
  const { t } = useTranslation()
  const tell = useEffectEvent((device: string, happened: 'gone' | 'back') => {
    if (chosen === null || chosen === device) say(t(`midi.${happened}`, { device }))
  })
  useEffect(() => {
    let here: readonly string[] = pluggedIn(midi?.current() ?? { state: 'off' })
    const lost = new Set<string>()
    return midi?.onStatus((status) => {
      const now = pluggedIn(status)
      if (status.state === 'off') lost.clear()
      else
        for (const device of here)
          if (!now.includes(device)) {
            lost.add(device)
            tell(device, 'gone')
          }
      for (const device of now) if (lost.delete(device)) tell(device, 'back')
      here = now
    })
  }, [midi])
}

export function useMidiSync(): void {
  const { audio, midi } = useServices()
  const report = useReportError()
  const { device, sound, suspend, filterControllers, softest } = useSettings(selectMidi)
  useKeyboardGoneOrBack(device)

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

  useEffect(
    () => midi?.onPedal(({ pedal }) => audio.pedal(pedal, midi.pedalsDown().has(pedal))),
    [midi, audio],
  )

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
    }, 'always')
    return () => {
      stop()
      for (const [key, held] of sounded) for (let i = 0; i < held; i++) audio.release(key)
    }
  }, [midi, audio, sound])
}
