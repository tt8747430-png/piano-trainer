import { useEffect, useState } from 'react'
import { PLAY_DELAY } from '@/shared/api/audio'
import {
  CALIBRATION_TAPS,
  CALIBRATION_TEMPO,
  calibrationOf,
  COMPUTER_KEYBOARD,
  tapOffset,
  type Calibration,
} from '@/shared/lib'
import type { ClickSound } from '@/shared/lib/schedule'
import { useServices } from '@/shared/lib/services'

const CLICKS = 96
const BAR = 4

interface Taps {
  readonly device: string | null
  readonly offsets: readonly number[]
}

const NO_TAPS: Taps = { device: null, offsets: [] }

const isTap = (event: KeyboardEvent) =>
  !event.repeat &&
  !event.ctrlKey &&
  !event.metaKey &&
  !event.altKey &&
  event.key.length === 1 &&
  event.key !== ' '

interface Calibrating {
  readonly device: string | null
  readonly taps: number
  readonly result: Calibration | null
  retry(): void
}

export function useCalibration(on: boolean): Calibrating {
  const { audio, midi } = useServices()
  const [run, setRun] = useState(0)
  const [taps, setTaps] = useState<Taps>(NO_TAPS)
  const done = taps.offsets.length >= CALIBRATION_TAPS
  useEffect(() => {
    if (!on || done) return
    void audio.unlock()
    const beat = 60 / CALIBRATION_TEMPO
    const first = audio.now() + PLAY_DELAY
    const clicks = Array.from({ length: CLICKS }, (_, index): ClickSound => ({
      kind: 'click',
      at: index * beat,
      accent: index % BAR === 0,
    }))
    let next = first
    const playOn = () => {
      audio.play(clicks, next)
      next += CLICKS * beat
    }
    playOn()
    playOn()
    const playing = setInterval(playOn, CLICKS * beat * 1000)
    const tap = (at: number, device: string) =>
      setTaps((was) =>
        was.offsets.length >= CALIBRATION_TAPS || (was.device !== null && was.device !== device)
          ? was
          : { device, offsets: [...was.offsets, tapOffset(at, first, beat)] },
      )
    const stopNotes = midi?.onNote((event) => {
      if (event.on) tap(audio.audioTimeAt(event.time), event.device)
    })
    const onKey = (event: KeyboardEvent) => {
      if (isTap(event)) tap(audio.audioTimeAt(event.timeStamp), COMPUTER_KEYBOARD)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      clearInterval(playing)
      stopNotes?.()
      window.removeEventListener('keydown', onKey)
      audio.stop()
    }
  }, [audio, midi, on, run, done])
  return {
    device: taps.device,
    taps: taps.offsets.length,
    result: done ? calibrationOf(taps.offsets) : null,
    retry: () => {
      setTaps(NO_TAPS)
      setRun((was) => was + 1)
    },
  }
}
