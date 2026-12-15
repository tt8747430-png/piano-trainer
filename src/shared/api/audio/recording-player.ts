import type { RecordingPlay } from '@/shared/lib/schedule'

export interface RecordingVoice {
  play(change: {
    readonly output: number
    readonly input: number
    readonly rate: number
    readonly semitones: number
  }): void
  pause(output: number): void
  volume(level: number): void
}

interface RecordingPlayer {
  load(src: string): void
  play(src: string, play: RecordingPlay, volume?: () => number): void
  stop(): void
  readonly playing: boolean
}

const TICK_MS = 50

interface Queued extends RecordingPlay {
  readonly src: string
  readonly volume: (() => number) | undefined
}

const volumeOf = (play: Queued): number => Math.min(1, Math.max(0, play.volume?.() ?? 1))

export function createRecordingPlayer({
  now,
  voiceFor,
}: {
  now: () => number
  voiceFor: (src: string) => Promise<RecordingVoice | null>
}): RecordingPlayer {
  const voices = new Map<string, Promise<RecordingVoice | null>>()
  const ready = new Map<string, RecordingVoice>()
  let latest: Queued | null = null
  let timer: ReturnType<typeof setInterval> | null = null

  const voice = (src: string) => {
    const known = voices.get(src)
    if (known) return known
    const made = voiceFor(src).then((each) => {
      if (each) ready.set(src, each)
      return each
    })
    voices.set(src, made)
    return made
  }
  const schedule = (target: RecordingVoice, play: Queued) => {
    const output = Math.max(play.at, now())
    target.play({
      output,
      input: play.offset + (output - play.at) * play.rate,
      rate: play.rate,
      semitones: play.semitones,
    })
    target.volume(volumeOf(play))
  }
  const tick = () => {
    const play = latest
    if (!play) return
    const target = ready.get(play.src)
    if (target && now() >= play.until) {
      target.pause(play.until)
      latest = null
    } else target?.volume(volumeOf(play))
    if (!latest && timer !== null) {
      clearInterval(timer)
      timer = null
    }
  }

  return {
    load: (src) => void voice(src),
    play(src, play, volume) {
      const queued: Queued = { ...play, src, volume }
      const before = latest
      latest = queued
      if (before && before.src !== src) ready.get(before.src)?.pause(play.at)
      void voice(src).then((target) => {
        if (target && latest === queued) schedule(target, queued)
      })
      timer ??= setInterval(tick, TICK_MS)
    },
    stop() {
      latest = null
      const time = now()
      for (const target of ready.values()) target.pause(time)
      if (timer !== null) clearInterval(timer)
      timer = null
    },
    get playing() {
      return latest !== null
    },
  }
}
