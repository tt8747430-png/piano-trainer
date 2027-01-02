import { PLAY_DELAY, type AudioOutput } from '@/shared/api/audio'
import type { Performance } from '@piano/music/arrangement'
import type { Tick } from '@piano/music'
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
  audio: Pick<AudioOutput, 'now' | 'play' | 'playRecording' | 'stop' | 'onSounding'>,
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
    const { passes } = loop
    loop = advanceLoop(loop, now)
    loop.passes.filter((pass) => !passes.includes(pass)).forEach(play)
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
      stopFollowing()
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
  const stopListening = audio.onSounding(follow)
  const stopFollowing = () => {
    stopTicking()
    stopListening()
  }
  let stopped = false

  return {
    stop() {
      if (stopped) return
      stopped = true
      stopFollowing()
      audio.stop()
    },
    tickAt: (time) => tickAt(loop, time),
  }
}
