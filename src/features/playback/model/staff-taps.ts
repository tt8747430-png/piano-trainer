import { TICKS_PER_BEAT, type Tick, type NoteSpeller } from '@/shared/lib/music'
import type { StaffId, TimedMusic } from '@/shared/lib/notation'

interface NoteColumn {
  readonly tick: Tick
  readonly left: number
  readonly width: number
}

const EDGE = 20
const LEAST = 44

export function noteColumns(
  onsets: readonly { readonly tick: Tick; readonly x: number }[],
): NoteColumn[] {
  return onsets.map((onset, i) => {
    const before = onsets[i - 1]
    const after = onsets[i + 1]
    const left = before ? (before.x + onset.x) / 2 : onset.x - EDGE
    const right = after ? (onset.x + after.x) / 2 : onset.x + EDGE
    const width = Math.max(LEAST, right - left)
    return { tick: onset.tick, left: right - left < LEAST ? onset.x - LEAST / 2 : left, width }
  })
}

export function passage(music: TimedMusic, from: Tick, to: Tick): TimedMusic {
  return {
    ...music,
    bars: [],
    chords: [],
    notes: music.notes
      .filter((n) => n.startTick >= from && n.startTick < to)
      .map((n) => ({ ...n, startTick: n.startTick - from })),
  }
}

export const namesAt = (music: TimedMusic, tick: Tick, spell: NoteSpeller): string =>
  music.notes
    .filter((n) => n.startTick === tick)
    .toSorted((a, b) => a.midi - b.midi)
    .map((n) => spell(n.spelled))
    .join(' ')

export function onsetsOf(
  music: TimedMusic,
  tempo: number,
): { readonly ticks: readonly Tick[]; readonly seconds: readonly number[] } {
  const ticks = [...new Set(music.notes.map((n) => n.startTick))].toSorted((a, b) => a - b)
  const perTick = 60 / (tempo * TICKS_PER_BEAT)
  return { ticks, seconds: ticks.map((tick) => tick * perTick) }
}

export const staffAt = (music: TimedMusic, tick: Tick): StaffId =>
  music.notes.some((n) => n.startTick === tick && n.hand === 'rh') ? 'treble' : 'bass'
