import type { Sound } from '@/shared/lib/schedule'
import type { Ticker } from '@/shared/lib/ticker'
import type { SoundGain, SoundPan } from './types'

interface Lookahead {
  add(sounds: readonly Sound[], at: number, gain?: SoundGain, pan?: SoundPan): void
  clear(): void
  readonly pending: number
}

const STALE = 1

interface Queued {
  readonly sound: Sound
  readonly at: number
  readonly gain: SoundGain | undefined
  readonly pan: SoundPan | undefined
}

export function createLookahead({
  now,
  render,
  horizon = 0.25,
  ticker,
}: {
  now: () => number
  render: (sound: Sound, at: number, gain: number, pan: number) => void
  horizon?: number
  ticker: Ticker
}): Lookahead {
  let queue: readonly Queued[] = []
  let stopTicking: (() => void) | null = null

  const stopTimer = () => {
    stopTicking?.()
    stopTicking = null
  }

  const renderDue = () => {
    const time = now()
    const ahead = queue.findIndex((queued) => queued.at >= time + horizon)
    if (ahead === 0) return
    const due = ahead === -1 ? queue : queue.slice(0, ahead)
    queue = ahead === -1 ? [] : queue.slice(ahead)
    for (const { sound, at, gain, pan } of due)
      if (at >= time - STALE) render(sound, at, gain ? gain(sound) : 1, pan ? pan(sound) : 0)
    if (queue.length === 0) stopTimer()
  }

  return {
    add(sounds, at, gain, pan) {
      const added = sounds.map((sound) => ({ sound, at: at + sound.at, gain, pan }))
      queue = [...queue, ...added].sort((a, b) => a.at - b.at)
      renderDue()
      if (queue.length > 0 && stopTicking === null) stopTicking = ticker(renderDue)
    },
    clear() {
      queue = []
      stopTimer()
    },
    get pending() {
      return queue.length
    },
  }
}
