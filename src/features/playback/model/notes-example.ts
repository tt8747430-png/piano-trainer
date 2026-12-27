import { type Midi, type SpelledNote, type Tick } from '@/shared/lib/music'
import type { TimedMusic } from '@/shared/lib/notation'
import type { KeyMark, ShownKeys } from '@/shared/ui'

export function notesShown(line: TimedMusic): ShownKeys {
  const marks = new Map<Midi, KeyMark>()
  for (const n of line.notes) marks.set(n.midi, { tone: 'scale', label: n.spelled })
  return { keys: [...marks.keys()].sort((a, b) => a - b), marks }
}

export const lineNotes = (line: TimedMusic): SpelledNote[] =>
  line.notes.toSorted((a, b) => a.startTick - b.startTick).map((n) => n.spelled)

interface BarRow {
  readonly from: number
  readonly to: number
  readonly fills: boolean
}

function symbolsIn(line: TimedMusic, start: Tick, end: Tick = Number.POSITIVE_INFINITY): number {
  const ends = line.notes
    .filter((n) => n.startTick < start)
    .map((n) => n.startTick + n.durationTicks)
  let sounded = Math.max(start, ...ends)
  let symbols = 0
  const own = line.notes
    .filter((n) => n.startTick >= start && n.startTick < end)
    .toSorted((a, b) => a.startTick - b.startTick)
  own.forEach((n, i) => {
    if (n.startTick > sounded) symbols += 1
    if (n.startTick !== own[i - 1]?.startTick) symbols += 1
    sounded = Math.max(sounded, n.startTick + n.durationTicks)
  })
  if (Number.isFinite(end) && sounded < end) symbols += 1
  return Math.max(1, symbols)
}

export function rowsOf(line: TimedMusic, room: number): BarRow[] {
  const drawn = line.bars.map((bar, i) =>
    symbolsIn(line, bar.startTick, line.bars[i + 1]?.startTick),
  )
  const rows: BarRow[] = []
  let from = 0
  let used = 0
  drawn.forEach((count, bar) => {
    if (bar > from && used + count > room) {
      rows.push({ from, to: bar, fills: true })
      from = bar
      used = 0
    }
    used += count
  })
  if (drawn.length > 0)
    rows.push({ from, to: drawn.length, fills: rows.length > 0 && used >= room / 2 })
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
