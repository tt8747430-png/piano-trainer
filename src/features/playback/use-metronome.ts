import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { selectMetronome, useSettings, useSettingsStoreApi } from '@/entities/settings'
import type { MetronomeSettings } from '@/entities/settings'
import { setMetronome } from './set-metronome'
import { PLAY_DELAY } from '@/shared/api/audio'
import { useWakeLock } from '@/shared/lib'
import {
  beatHeard,
  beatSounds,
  goOnFrom,
  mutedBar,
  plannedBeats,
  beatLevels,
  nextLevel,
  parseMeter,
  speedAt,
  type BeatLevel,
  type MetronomeBeat,
  type Subdivision,
  type MetronomeTime,
} from '@/shared/lib/schedule'
import { useServices } from '@/shared/lib/services'
import { steadyTicker } from '@/shared/lib/ticker'
import { useTapTempo } from './use-tap-tempo'

const AHEAD = 1.5
const TOP_UP = 250
const KEPT = 2

const meterOf = (meter: string) => parseMeter(meter) ?? '4/4'

const timeOf = ({ bpm, meter, speed }: MetronomeSettings, climbFrom: number): MetronomeTime =>
  speed.on
    ? { bpm, meter, bpmAt: (bar) => speedAt(Math.max(0, bar - climbFrom), speed) }
    : { bpm, meter }
const tempoOf = (time: MetronomeTime, bar: number) => (time.bpmAt ? time.bpmAt(bar) : time.bpm)

const tempoSet = ({ bpm, speed }: MetronomeSettings) => (speed.on ? speed.from : bpm)

const trainerOf = ({ on, play, mute }: MetronomeSettings['trainer']) => (on ? { play, mute } : null)

const PLANNED = ['bpm', 'meter', 'sound', 'levels', 'subdivision', 'speed', 'trainer'] as const

interface Run {
  next: MetronomeBeat
  planned: readonly MetronomeBeat[]
  climbFrom: number
  stopTicking: () => void
}

export interface Metronome extends MetronomeSettings {
  readonly playing: boolean
  readonly beat: number | null
  readonly bar: number | null
  readonly muted: boolean
  toggle(): void
  nudge(step: number): void
  setBpm(bpm: number): void
  setMeter(meter: MetronomeSettings['meter']): void
  setSound(sound: MetronomeSettings['sound']): void
  readonly beatLevels: readonly BeatLevel[]
  tapBeat(beat: number): void
  setSubdivision(subdivision: Subdivision): void
  setSpeed(change: Partial<MetronomeSettings['speed']>): void
  setVolume(volume: number): void
  setFlash(flash: boolean): void
  readonly tempoNow: number
  setTrainer(change: Partial<MetronomeSettings['trainer']>): void
  tap(): void
}

export function useMetronome(): Metronome {
  const { audio } = useServices()
  const store = useSettingsStoreApi()
  const settings = useSettings(selectMetronome)
  const latest = useRef(settings)
  const run = useRef<Run | null>(null)
  const waiting = useRef<symbol | null>(null)
  const tapTempo = useTapTempo()
  const [playing, setPlaying] = useState(false)
  useWakeLock(playing)

  const sound = useCallback(
    (beat: MetronomeBeat, time: MetronomeTime, from = beat.at) => {
      const settings = latest.current
      if (mutedBar(beat.bar, trainerOf(settings.trainer))) return
      audio.play(
        beatSounds(settings, beat.beat, 60 / tempoOf(time, beat.bar)).filter(
          ({ at }) => beat.at + at >= from,
        ),
        beat.at,
        () => latest.current.volume / 100,
      )
    },
    [audio],
  )

  const queue = useCallback(() => {
    const current = run.current
    if (!current) return
    const now = audio.now()
    const time = timeOf(latest.current, current.climbFrom)
    const { beats, next } = plannedBeats(current.next, now + AHEAD, time)
    for (const beat of beats) sound(beat, time)
    current.next = next
    current.planned = [...current.planned.filter((beat) => beat.at > now - KEPT), ...beats]
  }, [audio, sound])

  const stop = useCallback(() => {
    waiting.current = null
    const current = run.current
    if (!current) return
    current.stopTicking()
    run.current = null
    audio.stop()
    setPlaying(false)
  }, [audio])

  const start = useCallback(async () => {
    const ask = Symbol('start')
    waiting.current = ask
    await audio.unlock()
    if (waiting.current !== ask) return
    waiting.current = null
    run.current = {
      next: { at: audio.now() + PLAY_DELAY, beat: 0, bar: 0 },
      planned: [],
      climbFrom: 0,
      stopTicking: steadyTicker(TOP_UP)(queue),
    }
    queue()
    setPlaying(true)
  }, [audio, queue])

  useEffect(() => {
    const before = latest.current
    latest.current = settings
    const current = run.current
    if (!current || PLANNED.every((name) => before[name] === settings[name])) return
    const now = audio.now()
    audio.stop()
    const time = timeOf(settings, current.climbFrom)
    const sounding = beatHeard(current.planned, now)
    const newMeter = before.meter !== settings.meter
    if (sounding && !newMeter) sound(sounding, time, now)
    current.next = goOnFrom(sounding, now, time, newMeter)
    current.planned = current.planned.filter((beat) => beat.at <= now)
    queue()
  }, [audio, queue, sound, settings])

  useEffect(() => stop, [stop])

  const everyFrame = useCallback(
    (look: () => void) => {
      if (!playing) return () => {}
      let frame = requestAnimationFrame(function follow() {
        look()
        frame = requestAnimationFrame(follow)
      })
      return () => cancelAnimationFrame(frame)
    },
    [playing],
  )
  const heard = () => (run.current ? beatHeard(run.current.planned, audio.now()) : undefined)
  const beat = useSyncExternalStore(everyFrame, () => heard()?.beat ?? null)
  const bar = useSyncExternalStore(everyFrame, () => heard()?.bar ?? null)

  const levels = beatLevels(meterOf(settings.meter), settings.levels)
  const save = useCallback(
    (change: Partial<MetronomeSettings>) => setMetronome(store, change),
    [store],
  )
  const climbAgain = () => {
    if (run.current) run.current.climbFrom = heard()?.bar ?? 0
  }
  const readTempo = () => {
    const now = store.getState().metronome
    const at = heard()
    return run.current && at ? tempoOf(timeOf(now, run.current.climbFrom), at.bar) : tempoSet(now)
  }
  const tempoNow = useSyncExternalStore(everyFrame, readTempo)
  const setTempo = (bpm: number) => {
    const now = store.getState().metronome
    climbAgain()
    save(now.speed.on ? { speed: { ...now.speed, from: bpm } } : { bpm })
  }
  return {
    ...settings,
    playing,
    beat: playing ? beat : null,
    bar: playing && bar !== null ? bar + 1 : null,
    muted: playing && bar !== null && mutedBar(bar, trainerOf(settings.trainer)),
    toggle: () => (run.current || waiting.current ? stop() : void start()),
    nudge: (step) => setTempo(readTempo() + step),
    setBpm: (bpm) => setTempo(bpm),
    setMeter: (meter) => save({ meter, levels: null }),
    setSound: (sound) => save({ sound }),
    setTrainer: (change) => save({ trainer: { ...store.getState().metronome.trainer, ...change } }),
    beatLevels: levels,
    tapBeat(beat) {
      const now = store.getState().metronome
      const shown = beatLevels(meterOf(now.meter), now.levels)
      const level = shown[beat]
      if (!level) return
      save({ levels: shown.map((each, i) => (i === beat ? nextLevel(each) : each)) })
    },
    setSubdivision: (subdivision) => save({ subdivision }),
    setSpeed(change) {
      const now = store.getState().metronome.speed
      const next = { ...now, ...change }
      if (next.on !== now.on || next.from !== now.from) climbAgain()
      save({ speed: next })
    },
    setVolume: (volume) => save({ volume }),
    setFlash: (flash) => save({ flash }),
    tempoNow,
    tap() {
      const bpm = tapTempo()
      if (bpm !== null) setTempo(bpm)
    },
  }
}
