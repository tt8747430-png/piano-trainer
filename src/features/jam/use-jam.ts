import { useCallback, useEffect, useEffectEvent, useRef, useState } from 'react'
import { selectMetronome, selectMidi, useSettingsStoreApi } from '@/entities/settings'
import { onBeatMs } from '@/entities/take'
import { PLAY_DELAY } from '@/shared/api/audio'
import { lessLatency, useWakeLock } from '@/shared/lib'
import type { Key, Midi } from '@/shared/lib/music'
import { beatSounds, clicksAtVolume } from '@/shared/lib/schedule'
import { useServices } from '@/shared/lib/services'
import { judgeBar, strikeReach, type JamBar, type Struck } from './model/judge'
import {
  beatSeconds,
  downbeatOf,
  JAM_BEATS,
  jamPlace,
  type JamLength,
  type JamPlace,
} from './model/place'
import { jamPool, jamPrompts, type JamChord, type JamFamily } from './model/pool'

const LEAD_IN = 0.2

export interface JamSetup {
  readonly key: Key
  readonly families: readonly JamFamily[]
  readonly own: boolean
  readonly length: JamLength
  readonly tempo: number
}

type JamPhase = 'ready' | 'playing' | 'done'

interface Jam {
  readonly phase: JamPhase
  readonly prompts: readonly (JamChord | null)[]
  readonly bars: readonly JamBar[]
  readonly place: JamPlace
  start(): void
  stop(): void
  press(key: Midi, device: string | null): void
}

interface Session {
  readonly start: number
  readonly setup: JamSetup
  readonly pool: readonly JamChord[]
  readonly prompts: readonly (JamChord | null)[]
  readonly notes: Struck[]
  readonly bars: JamBar[]
}

const NO_PLACE: JamPlace = { chord: 0, beat: 0 }

const previousOf = (session: Session): number | null => session.bars.at(-1)?.played?.degree ?? null

export function useJam(
  setup: JamSetup,
  onBar: (bar: JamBar, setup: JamSetup) => void,
  random: () => number = Math.random,
): Jam {
  const { audio, midi } = useServices()
  const settings = useSettingsStoreApi()
  const session = useRef<Session | null>(null)
  const [phase, setPhase] = useState<JamPhase>('ready')
  const [prompts, setPrompts] = useState<readonly (JamChord | null)[]>([])
  const [bars, setBars] = useState<readonly JamBar[]>([])
  const [place, setPlace] = useState<JamPlace>(NO_PLACE)
  useWakeLock(phase === 'playing')
  const barJudged = useEffectEvent(onBar)

  const stop = useCallback(() => {
    session.current = null
    audio.stop()
    setPhase('ready')
    setPrompts([])
    setBars([])
    setPlace(NO_PLACE)
  }, [audio])

  const start = () => {
    void audio.unlock()
    audio.stop()
    const pool = jamPool(setup.key, setup.families)
    const chosen = setup.own
      ? Array.from({ length: setup.length }, () => null)
      : jamPrompts(pool, setup.length, random)
    const begin = audio.now() + PLAY_DELAY + LEAD_IN
    const metronome = selectMetronome(settings.getState())
    const voice = {
      meter: '4/4',
      sound: metronome.sound,
      levels: null,
      subdivision: 'none',
    } as const
    const beat = beatSeconds(setup.tempo)
    for (let at = 0; at <= setup.length * JAM_BEATS; at += 1)
      audio.play(
        clicksAtVolume(beatSounds(voice, at % JAM_BEATS, beat), metronome.volume),
        begin + at * beat,
      )
    session.current = { start: begin, setup, pool, prompts: chosen, notes: [], bars: [] }
    setPrompts(chosen)
    setBars([])
    setPlace(NO_PLACE)
    setPhase('playing')
  }

  const strike = (key: Midi, at: number) => {
    session.current?.notes.push({ midi: key, at })
  }

  useEffect(
    () =>
      midi?.onNote((event) => {
        if (!event.on || !session.current) return
        const latency = selectMidi(settings.getState()).latency
        strike(event.midi, lessLatency(audio.audioTimeAt(event.time), event.device, latency))
      }),
    [midi, audio, settings],
  )

  useEffect(() => {
    if (phase !== 'playing') return
    let frame = requestAnimationFrame(function follow() {
      const current = session.current
      if (!current) return
      const now = audio.now()
      const { tempo, length } = current.setup
      const next = current.bars.length
      if (next < length && now >= downbeatOf(current.start, next, tempo) + strikeReach(tempo)) {
        const bar = judgeBar({
          asked: current.prompts[next] ?? null,
          pool: current.pool,
          previous: previousOf(current),
          notes: current.notes,
          downbeat: downbeatOf(current.start, next, tempo),
          tempo,
          onBeat: onBeatMs(tempo),
        })
        current.bars.push(bar)
        setBars([...current.bars])
        barJudged(bar, current.setup)
        if (current.bars.length === length) {
          session.current = null
          setPhase('done')
          return
        }
      }
      const at = jamPlace(now, current.start, tempo)
      setPlace((shown) => (shown.chord === at.chord && shown.beat === at.beat ? shown : at))
      frame = requestAnimationFrame(follow)
    })
    return () => cancelAnimationFrame(frame)
  }, [phase, audio])

  useEffect(() => () => audio.stop(), [audio])

  return {
    phase,
    prompts,
    bars,
    place,
    start,
    stop,
    press: (key, device) => {
      const latency = selectMidi(settings.getState()).latency
      strike(key, device === null ? audio.now() : lessLatency(audio.now(), device, latency))
    },
  }
}
