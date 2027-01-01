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
    const settle = (each: RecordingVoice | null) => {
      if (each) ready.set(src, each)
      else voices.delete(src)
      return each
    }
    const made = voiceFor(src).then(settle, () => settle(null))
    voices.set(src, made)
    return made
  }
  const schedule = (target: RecordingVoice, play: Queued) => {
    const [first] = play.legs
    if (!first) return
    const output = Math.max(first.at, now())
    const current = play.legs.findLast((leg) => leg.at <= output) ?? first
    target.play({
      output,
      input: current.offset + (output - current.at) * current.rate,
      rate: current.rate,
      semitones: play.semitones,
    })
    for (const leg of play.legs.filter((each) => each.at > output))
      target.play({ output: leg.at, input: leg.offset, rate: leg.rate, semitones: play.semitones })
    target.volume(volumeOf(play))
  }
  const tick = () => {
    const play = latest
    if (!play) return
    const target = ready.get(play.src)
    if (now() >= play.until) {
      target?.pause(play.until)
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
      if (before && before.src !== src) ready.get(before.src)?.pause(play.legs[0]?.at ?? now())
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
