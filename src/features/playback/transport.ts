import { PLAY_DELAY, type AudioOutput } from '@/shared/api/audio'
import type { Performance } from '@/shared/lib/arrangement'
import type { Tick } from '@/shared/lib/music'
import { steadyTicker } from '@/shared/lib/ticker'
import {
  advanceLoop,
  loopOver,
  beatGroupAt,
  countAt,
  recordingPlay,
  startLoop,
  tempoAt,
  tickAt,
  type LoopOptions,
  type Pass,
  type RecordingAlong,
} from '@/shared/lib/schedule'
import { mixGain, mixPan, partGain, type Mix } from './mix'

const FOLLOW_INTERVAL_MS = 25

export interface Transport {
  stop(): void
  tickAt(time: number): Tick | null
}

interface TransportEvents {
  readonly reach: (beatGroup: number) => void
  readonly tempo: (tempo: number) => void
  readonly count: (left: number | null) => void
  readonly end: () => void
  readonly pass?: (pass: Pass) => void
}

interface Along {
  readonly recording: RecordingAlong | null
  readonly mix: () => Mix
}

export function startTransport(
  audio: AudioOutput,
  performance: Performance,
  options: LoopOptions,
  on: TransportEvents,
  { recording: along, mix }: Along,
): Transport {
  const gain = mixGain(mix)
  const pan = mixPan(mix)
  const play = (pass: Pass) => {
    audio.play(pass.sounds, pass.start, gain, pan)
    on.pass?.(pass)
    if (along)
      audio.playRecording(along.recording.src, recordingPlay(along, pass), () =>
        partGain(mix(), 'recording'),
      )
  }
  let loop = startLoop(performance, options, audio.now() + PLAY_DELAY)
  loop.passes.forEach(play)

  let reached: number | null = null
  let tempo: number | null = null
  let counted: number | null = null
  const follow = () => {
    const now = audio.now()
    const next = advanceLoop(loop, now)
    next.passes.filter((pass) => !loop.passes.includes(pass)).forEach(play)
    loop = next
    const beatGroup = beatGroupAt(loop, now)
    if (beatGroup !== null && beatGroup !== reached) {
      reached = beatGroup
      on.reach(beatGroup)
    }
    const sounding = tempoAt(loop, now)
    if (sounding !== null && sounding !== tempo) {
      tempo = sounding
      on.tempo(sounding)
    }
    if (loopOver(loop)) {
      stopTicking()
      on.end()
      return
    }
    const left = countAt(loop, now)
    if (left !== counted) {
      counted = left
      on.count(left)
    }
  }
  const stopTicking = steadyTicker(FOLLOW_INTERVAL_MS)(follow)

  return {
    stop() {
      stopTicking()
      audio.stop()
    },
    tickAt: (time) => tickAt(loop, time),
  }
}
