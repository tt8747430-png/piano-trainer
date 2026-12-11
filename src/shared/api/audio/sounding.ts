import type { Midi } from '@/shared/lib/music'
import {
  keysSoundingAt,
  keysStruckAt,
  keyWindows,
  QUIET_DAMPER,
  type Damper,
  type KeyWindow,
  type Sound,
} from '@/shared/lib/schedule'
import type { PlayHandle } from './types'

interface SoundingKeys {
  add(sounds: readonly Sound[], at: number): PlayHandle
  clear(): void
  current(): ReadonlySet<Midi>
  struck(): ReadonlySet<Midi>
  isPlaying(play: PlayHandle): boolean
  subscribe(onChange: () => void): () => void
  update(): void
  setLive(live: Pick<Damper, 'sounding' | 'pedals'>): void
  live(): ReadonlySet<Midi>
}

export const NOTHING_PLAYED: PlayHandle = { from: 0, until: 0 }

const NONE: ReadonlySet<Midi> = new Set()

const sameKeys = (a: ReadonlySet<Midi>, b: ReadonlySet<Midi>) =>
  a.size === b.size && [...a].every((key) => b.has(key))

export function createSoundingKeys({
  now,
  frame,
}: {
  now: () => number
  frame?: (look: () => void) => void
}): SoundingKeys {
  let windows: readonly KeyWindow[] = []
  let current = NONE
  let struck = NONE
  let live = NONE
  let pedals = QUIET_DAMPER.pedals
  const playing = new Set<PlayHandle>()
  let looking = false
  const listeners = new Set<() => void>()

  const look = (stopped: boolean) => {
    const time = now()
    windows = windows.filter((window) => window.to > time)
    const ended = [...playing].filter((play) => play.until <= time)
    for (const play of ended) playing.delete(play)
    const sounding = keysSoundingAt(windows, time)
    const soundingChanged = !sameKeys(sounding, current)
    if (soundingChanged) current = sounding.size === 0 ? NONE : sounding
    const last = keysStruckAt(windows, time)
    const struckChanged = !sameKeys(last, struck)
    if (struckChanged) struck = last.size === 0 ? NONE : last
    if (stopped || ended.length > 0 || soundingChanged || struckChanged)
      for (const listener of listeners) listener()
  }
  const update = () => look(false)

  const follow = () => {
    if (!frame || looking || playing.size === 0 || listeners.size === 0) return
    looking = true
    frame(() => {
      looking = false
      update()
      follow()
    })
  }

  return {
    add(sounds, at) {
      const added = keyWindows(sounds, at)
      if (added.length === 0) return NOTHING_PLAYED
      const play: PlayHandle = { from: at, until: Math.max(...added.map((window) => window.to)) }
      windows = [...windows, ...added]
      playing.add(play)
      update()
      follow()
      return play
    },
    clear() {
      windows = []
      const stopped = playing.size > 0
      playing.clear()
      look(stopped)
    },
    current: () => current,
    struck: () => struck,
    isPlaying: (play) => playing.has(play),
    subscribe(onChange) {
      listeners.add(onChange)
      follow()
      return () => {
        listeners.delete(onChange)
      }
    },
    update,
    setLive({ sounding, pedals: now }) {
      const changed = now !== pedals || !sameKeys(sounding, live)
      pedals = now
      if (!sameKeys(sounding, live)) live = sounding.size === 0 ? NONE : sounding
      if (changed) for (const listener of listeners) listener()
    },
    live: () => live,
  }
}
