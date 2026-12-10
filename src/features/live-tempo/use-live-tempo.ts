import { useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { usePieces, usePiecesStoreApi, type PieceId } from '@/entities/piece'
import type { Performance } from '@/shared/lib/arrangement'
import { TICKS_PER_BEAT, type Tick } from '@/shared/lib/music'
import { audibleHands, schedule } from '@/shared/lib/schedule'
import { useServices } from '@/shared/lib/services'
import { useShortcuts } from '@/shared/lib/shortcuts'
import { say } from '@/shared/ui'
import { liveBeatsOf, type LiveTap } from './live-beats'
import { liveGraphOf, type LiveGraph } from './live-graph'
import { setLiveTempo, switchLiveTempo } from './set-live-tempo'

const SECONDS_A_MINUTE = 60

export interface LiveTempoControls {
  readonly performance: Performance
  readonly kept: boolean
  readonly on: boolean
  readonly recording: boolean
  readonly graph: LiveGraph | null
  record(): void
  stop(): void
  tap(): void
  clear(): void
  switchOn(on: boolean): void
}

export function useLiveTempo(
  pieceId: PieceId,
  performance: Performance,
  tempo: number,
): LiveTempoControls {
  const { t } = useTranslation(['player', 'common'])
  const { audio } = useServices()
  const store = usePiecesStoreApi()
  const live = usePieces((state) => state.liveTempo?.[pieceId])
  const [recording, setRecording] = useState(false)
  const taps = useRef<LiveTap[]>([])
  const beatSeconds = SECONDS_A_MINUTE / tempo
  const end = performance.totalTicks

  const played = useMemo(
    () => (live?.on ? { ...performance, liveTempo: live.beats } : performance),
    [live, performance],
  )
  const graph = useMemo(
    () => (live ? liveGraphOf(live.beats, tempo, performance.bars) : null),
    [live, tempo, performance.bars],
  )

  const stop = () => {
    setRecording(false)
    const beats = liveBeatsOf(taps.current, beatSeconds, TICKS_PER_BEAT, end)
    taps.current = []
    if (beats.length === 0) {
      say(t('audio.live.tooFew'))
      return
    }
    const was = live ?? null
    setLiveTempo(store, pieceId, { on: true, beats })
    const lastTick = beats.at(-2)?.until ?? beats[0]?.until ?? 0
    const bars = Math.max(1, performance.bars.findLastIndex((bar) => bar.startTick < lastTick) + 1)
    say(t('audio.live.kept', { count: bars }), {
      label: t('common:undo'),
      onClick: () => setLiveTempo(store, pieceId, was),
    })
  }

  const tap = () => {
    const at = audio.now()
    const held = taps.current
    const last = held.at(-1)
    const tick: Tick = last ? last.tick + TICKS_PER_BEAT : 0
    if (tick >= end) {
      stop()
      return
    }
    const seconds = last ? Math.min(beatSeconds * 4, at - last.at) : beatSeconds
    taps.current = [...held, { tick, at }]
    const beat = schedule(performance, {
      tempo: SECONDS_A_MINUTE / seconds,
      hands: audibleHands('both'),
      fromTick: tick,
      toTick: tick + TICKS_PER_BEAT,
      clicks: false,
    })
    audio.play(beat.sounds, at)
  }

  const record = () => {
    taps.current = []
    setRecording(true)
    void audio.unlock()
    say(t('audio.live.tapping'))
  }

  useShortcuts(
    'live-tempo',
    [
      { label: t('audio.live.tap'), combo: { key: ' ' }, run: tap },
      { label: t('audio.live.stop'), combo: { key: 'Escape' }, run: stop },
    ],
    { enabled: recording },
  )

  return {
    performance: played,
    kept: live !== undefined,
    on: live?.on ?? false,
    recording,
    graph,
    record,
    stop,
    tap,
    clear: () => {
      const was = live ?? null
      setLiveTempo(store, pieceId, null)
      say(t('audio.live.cleared'), {
        label: t('common:undo'),
        onClick: () => setLiveTempo(store, pieceId, was),
      })
    },
    switchOn: (on) => switchLiveTempo(store, pieceId, on),
  }
}
