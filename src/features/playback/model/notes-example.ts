import { printedNote, type Midi, type Tick } from '@/shared/lib/music'
import type { TimedMusic } from '@/shared/lib/notation'
import type { KeyMark, ShownKeys } from '@/shared/ui'

export function notesShown(line: TimedMusic): ShownKeys {
  const marks = new Map<Midi, KeyMark>()
  for (const n of line.notes) marks.set(n.midi, { tone: 'scale', label: printedNote(n.spelled) })
  return { keys: [...marks.keys()].sort((a, b) => a - b), marks }
}

export const lineLetters = (line: TimedMusic): string =>
  line.notes
    .toSorted((a, b) => a.startTick - b.startTick)
    .map((n) => printedNote(n.spelled))
    .join(' ')

interface BarRow {
  readonly from: number
  readonly to: number
}

export function rowsOf(line: TimedMusic, room: number): BarRow[] {
  const struck = line.bars.map((bar, i) => {
    const to = line.bars[i + 1]?.startTick ?? Number.POSITIVE_INFINITY
    const onsets = new Set(
      line.notes
        .filter((n) => n.startTick >= bar.startTick && n.startTick < to)
        .map((n) => n.startTick),
    )
    return Math.max(1, onsets.size)
  })
  const rows: BarRow[] = []
  let from = 0
  let used = 0
  struck.forEach((count, bar) => {
    if (bar > from && used + count > room) {
      rows.push({ from, to: bar })
      from = bar
      used = 0
    }
    used += count
  })
  if (struck.length > 0) rows.push({ from, to: struck.length })
  return rows
}

export function barsOf(line: TimedMusic, from: number, to: number): TimedMusic {
  const start = line.bars[from]?.startTick ?? 0
  const end = line.bars[to]?.startTick ?? Number.POSITIVE_INFINITY
  const within = (tick: Tick) => tick >= start && tick < end
  return {
    ...line,
    bars: line.bars.slice(from, to).map((bar) => ({ ...bar, startTick: bar.startTick - start })),
    notes: line.notes
      .filter((n) => within(n.startTick))
      .map((n) => ({ ...n, startTick: n.startTick - start })),
    chords: line.chords
      .filter((chord) => within(chord.startTick))
      .map((chord) => ({ ...chord, startTick: chord.startTick - start })),
  }
}
