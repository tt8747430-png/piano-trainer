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
  close(): void
}

interface RecordingPlayer {
  play(src: string, play: RecordingPlay, volume?: () => number): void
  stop(): void
  readonly playing: boolean
}

const TICK_MS = 50

interface Queued extends RecordingPlay {
  readonly src: string
  readonly volume: (() => number) | undefined
}

interface Kept {
  readonly loading: Promise<RecordingVoice | null>
  voice: RecordingVoice | null
}

const volumeOf = (play: Queued): number => Math.min(1, Math.max(0, play.volume?.() ?? 1))

export function createRecordingPlayer({
  now,
  voiceFor,
}: {
  now: () => number
  voiceFor: (src: string) => Promise<RecordingVoice | null>
}): RecordingPlayer {
  const voices = new Map<string, Kept>()
  let latest: Queued | null = null
  let timer: ReturnType<typeof setInterval> | null = null

  const voice = (src: string): Promise<RecordingVoice | null> => {
    const known = voices.get(src)
    if (known) return known.loading
    const loading = voiceFor(src).catch(() => null)
    const kept: Kept = { loading, voice: null }
    voices.set(src, kept)
    void loading.then((made) => {
      if (voices.get(src) !== kept) made?.close()
      else if (made) kept.voice = made
      else voices.delete(src)
    })
    return loading
  }
  const closeAllBut = (...wanted: readonly (string | undefined)[]) => {
    for (const [src, kept] of voices) {
      if (wanted.includes(src)) continue
      voices.delete(src)
      kept.voice?.close()
    }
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
    const target = voices.get(play.src)?.voice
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
    play(src, play, volume) {
      const queued: Queued = { ...play, src, volume }
      const before = latest
      latest = queued
      if (before && before.src !== src)
        voices.get(before.src)?.voice?.pause(play.legs[0]?.at ?? now())
      closeAllBut(src, before?.src)
      void voice(src).then((target) => {
        if (target && latest === queued) schedule(target, queued)
      })
      timer ??= setInterval(tick, TICK_MS)
    },
    stop() {
      latest = null
      const time = now()
      for (const { voice } of voices.values()) voice?.pause(time)
      if (timer !== null) clearInterval(timer)
      timer = null
    },
    get playing() {
      return latest !== null
    },
  }
}
