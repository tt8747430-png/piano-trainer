import { TICKS_PER_BEAT, type Tick } from '@/shared/lib/music'
import { copyNotes, pasteNotes } from './clip'
import { type Draft, type NoteLayer } from '@/entities/piece'
import { notesOf, withNotes } from './notes'
import type { TickSpan } from './state'

export const GRID_STEPS = [
  TICKS_PER_BEAT / 32,
  TICKS_PER_BEAT / 16,
  TICKS_PER_BEAT / 8,
  TICKS_PER_BEAT / 4,
  TICKS_PER_BEAT / 2,
  TICKS_PER_BEAT,
  TICKS_PER_BEAT * 2,
  TICKS_PER_BEAT * 4,
] as const satisfies readonly Tick[]

export const GRID_VALUES = [128, 64, 32, 16, 8, 4, 2, 1] as const

export const isGridStep = (tick: Tick): boolean => GRID_STEPS.some((step) => step === tick)

export const DEFAULT_GRID: Tick = TICKS_PER_BEAT / 2

export function nextGrid(grid: Tick, direction: -1 | 1): Tick {
  const index = GRID_STEPS.findIndex((step) => step >= grid)
  const here = index < 0 ? GRID_STEPS.length - 1 : index
  return GRID_STEPS[Math.max(0, Math.min(GRID_STEPS.length - 1, here + direction))] ?? grid
}

export function movedByGrid(
  draft: Draft,
  layer: NoteLayer,
  span: TickSpan,
  by: Tick,
): Draft | null {
  const to = span.from + by
  if (to < 0 || by === 0) return null
  const clip = copyNotes(draft, layer, span)
  if (clip.notes.length === 0) return null
  const kept = notesOf(draft, layer).filter(
    (n) => n.startTick < span.from || n.startTick >= span.to,
  )
  return pasteNotes(withNotes(draft, layer, kept), layer, to, clip, false).draft
}

export function requantized(draft: Draft, layer: NoteLayer, span: TickSpan, step: Tick): Draft {
  const snap = (tick: Tick) => Math.round(tick / step) * step
  const notes = notesOf(draft, layer)
  const seen = new Set<string>()
  let changed = false
  const next = notes.flatMap((n) => {
    if (n.startTick < span.from || n.startTick >= span.to) return [n]
    const startTick = snap(n.startTick)
    const end = Math.max(snap(n.startTick + n.durationTicks), startTick + step)
    const key = `${n.midi} ${startTick} ${n.voice ?? 1}`
    if (seen.has(key)) {
      changed = true
      return []
    }
    seen.add(key)
    if (startTick === n.startTick && end - startTick === n.durationTicks) return [n]
    changed = true
    return [{ ...n, startTick, durationTicks: end - startTick }]
  })
  return changed ? withNotes(draft, layer, next) : draft
}
