import { spellRests, voiceGrid, writtenBar } from '@piano/music/notation'
import type { Tick } from '@piano/music'
import { barAt, barsInTime, type Draft, type NoteLayer } from '@/entities/piece'
import { notesOf } from './notes'

export function printedRestAt(draft: Draft, layer: NoteLayer, at: Tick): Tick {
  const { start: opens, bar, index } = barAt(draft, at)
  const { meter, from: before, beats } = writtenBar(barsInTime(draft), index, draft.meter)
  const start = opens - before
  const end = opens + bar.ticks
  const spans = notesOf(draft, layer)
    .filter((n) => n.startTick < end && n.startTick + n.durationTicks > opens)
    .map((n) => ({
      start: Math.max(n.startTick, opens) - start,
      end: Math.min(n.startTick + n.durationTicks, end) - start,
    }))
  const from = Math.max(before, ...spans.filter((s) => s.end <= at - start).map((s) => s.end))
  const to = Math.min(beats.ticks, ...spans.filter((s) => s.start > at - start).map((s) => s.start))
  const pieces = spellRests(
    { start: from, end: to },
    { meter, bar: beats, grid: voiceGrid(spans, meter, beats.ticks) },
  )
  const piece = pieces.findLast((p) => p.tick <= at - start)
  return start + (piece?.tick ?? from)
}
