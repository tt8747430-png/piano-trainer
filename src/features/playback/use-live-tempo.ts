import { useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  LIVE_TEMPO_OPTIONS,
  usePieces,
  usePiecesStoreApi,
  type LiveTempoOptions,
  type PieceId,
} from '@/entities/piece'
import type { Performance } from '@piano/music/arrangement'
import { barTicks, beatIsDotted, TICKS_PER_BEAT, type Tick } from '@piano/music'
import { audibleHands, schedule } from '@/shared/lib/schedule'
import { useServices } from '@/shared/lib/services'
import { useShortcuts } from '@piano/ui/lib'
import { say, sayUndo } from '@piano/ui'
import { liveBeatsOf, startTapping, tapAt, tapPoints, type Tapping } from './live-beats'
import { withLiveTempo, writtenBeats } from './live-places'
import { liveGraphOf, type LiveGraph } from './live-graph'
import {
  setLiveTempo,
  setLiveTempoOptions,
  switchLiveTempo,
  watchLiveTempo,
} from './set-live-tempo'

const SECONDS_A_MINUTE = 60
const LEAST_COUNT = 2
const COMPOUND_SUBDIVISION = 3
const SIMPLE_SUBDIVISION = 2

export interface LiveTempoControls {
  readonly performance: Performance
  readonly kept: boolean
  readonly on: boolean
  readonly recording: boolean
  readonly graph: LiveGraph | null
  readonly options: LiveTempoOptions
  setOptions(options: LiveTempoOptions): void
  record(): void
  stop(): void
  tap(): void
  clear(): void
  switchOn(on: boolean): void
}

export function useLiveTempo(
  pieceId: PieceId,
  performance: Performance,
  starts: readonly Tick[],
  tempo: number,
): LiveTempoControls {
  const { t } = useTranslation(['player', 'common'])
  const { audio } = useServices()
  const store = usePiecesStoreApi()
  const live = usePieces((state) => state.liveTempo?.[pieceId])
  const [recording, setRecording] = useState(false)
  const end = performance.totalTicks
  const options = live?.options ?? LIVE_TEMPO_OPTIONS
  const kept = (live?.beats.length ?? 0) > 0
  const bar = barTicks(performance.meter)
  const pointTicks =
    options.points === 'bar' ? bar : options.points === 'half' ? bar / 2 : TICKS_PER_BEAT
  const pointSeconds = (SECONDS_A_MINUTE / tempo) * (pointTicks / TICKS_PER_BEAT)
  const tapping = useRef<Tapping>(startTapping(pointSeconds))
  const grid = {
    points: tapPoints(performance, options.points),
    beatTicks: pointTicks,
    countBeats: Math.max(LEAST_COUNT, Math.round(bar / pointTicks)),
    subdivision: beatIsDotted(performance.meter) ? COMPOUND_SUBDIVISION : SIMPLE_SUBDIVISION,
    end,
  }

  const played = useMemo(
    () => withLiveTempo(performance, live, starts),
    [live, performance, starts],
  )
  const graph = useMemo(
    () =>
      live && kept
        ? liveGraphOf(
            withLiveTempo(performance, { ...live, on: true }, starts).liveTempo ?? [],
            tempo,
            performance.bars,
          )
        : null,
    [live, kept, tempo, performance, starts],
  )

  const stop = () => {
    setRecording(false)
    const beats = liveBeatsOf(tapping.current.taps, pointSeconds, end)
    tapping.current = startTapping(pointSeconds)
    if (beats.length === 0) {
      say(t('audio.live.tooFew'))
      return
    }
    const was = live ?? null
    setLiveTempo(store, pieceId, {
      ...live,
      on: true,
      beats: writtenBeats(beats, performance, starts),
    })
    const lastTick = beats.at(-2)?.until ?? beats[0]?.until ?? 0
    const bars = Math.max(1, performance.bars.findLastIndex((bar) => bar.startTick < lastTick) + 1)
    sayUndo(
      t('audio.live.kept', { count: bars }),
      () => setLiveTempo(store, pieceId, was),
      watchLiveTempo(store, pieceId),
    )
  }

  const tap = () => {
    const at = audio.now()
    const next = tapAt(tapping.current, at, options, grid)
    tapping.current = next.tapping
    const { result } = next
    if (result.kind === 'end') {
      stop()
      return
    }
    if (result.kind === 'count') {
      audio.play([{ kind: 'click', at: 0, accent: result.first }], at)
      return
    }
    const beat = schedule(performance, {
      tempo: (SECONDS_A_MINUTE / result.beat) * (pointTicks / TICKS_PER_BEAT),
      hands: audibleHands('both'),
      fromTick: result.tick,
      toTick: result.until,
      ringsOn: true,
      clicks: false,
    })
    audio.play(beat.sounds, at)
  }

  const record = () => {
    audio.stop()
    tapping.current = startTapping(pointSeconds)
    setRecording(true)
    void audio.unlock()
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
    kept,
    on: kept && (live?.on ?? false),
    recording,
    graph,
    options,
    setOptions: (next) => setLiveTempoOptions(store, pieceId, next),
    record,
    stop,
    tap,
    clear: () => {
      const was = live ?? null
      setLiveTempo(
        store,
        pieceId,
        live?.options ? { on: false, beats: [], options: live.options } : null,
      )
      sayUndo(
        t('audio.live.cleared'),
        () => setLiveTempo(store, pieceId, was),
        watchLiveTempo(store, pieceId),
      )
    },
    switchOn: (on) => switchLiveTempo(store, pieceId, on),
  }
}
