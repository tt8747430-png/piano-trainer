import type { SongRange } from '@/shared/lib'
import type { Performance, PerformanceNote } from '@/shared/lib/arrangement'
import { keyboardRange, midi, printedNote, type KeyRange, type Midi } from '@/shared/lib/music'
import { isAudible, pedalSpanAt, type Audible } from '@/shared/lib/schedule'
import type { KeyMark } from '@/shared/ui'
import type { DiagramChord } from './chord-diagram'

export function practiceMarks(
  performance: Performance,
  beatGroup: number,
  options: {
    readonly hands: Audible
    readonly received?: readonly Midi[]
  },
): Map<Midi, KeyMark> {
  const marks = new Map<Midi, KeyMark>()
  const notes = (performance.beatGroups[beatGroup]?.notes ?? [])
    .map((index) => performance.notes[index])
    .filter((n): n is PerformanceNote => n !== undefined && isAudible(n, options.hands))
    .sort((a, b) => Number(b.hand === 'staff') - Number(a.hand === 'staff'))
  for (const played of notes) {
    const label = options.received?.includes(played.midi) ? '✓' : printedNote(played.spelled)
    marks.set(played.midi, { tone: played.hand, label })
  }
  return marks
}

export function diagramMarks(chord: DiagramChord): Map<Midi, KeyMark> {
  return new Map(
    chord.keys.flatMap((key, i) => {
      const spelled = chord.notes[i]
      if (!spelled) return []
      const mark: KeyMark = { tone: key === chord.ring ? 'lh' : 'rh', label: printedNote(spelled) }
      return [[key, mark] as const]
    }),
  )
}

const AT_LEAST: KeyRange = { from: midi(48), to: midi(71) }

export const keysRange = (keys: readonly Midi[]): KeyRange => keyboardRange(keys, AT_LEAST)

export const playerRange = (performance: Performance): KeyRange =>
  keysRange(performance.notes.map((n) => n.midi))

const SPANS: Readonly<Record<Exclude<SongRange, 'song'>, KeyRange>> = {
  '61': { from: midi(36), to: midi(96) },
  '76': { from: midi(28), to: midi(103) },
  '88': { from: midi(21), to: midi(108) },
}

export const songRange = (performance: Performance, range: SongRange): KeyRange =>
  range === 'song' ? playerRange(performance) : SPANS[range]

export function pedalKeys(
  performance: Pick<Performance, 'notes' | 'beatGroups' | 'pedal'>,
  beatGroup: number,
): ReadonlySet<Midi> {
  const tick = performance.beatGroups[beatGroup]?.tick
  const span = tick === undefined ? null : pedalSpanAt(performance.pedal, tick)
  if (tick === undefined || span === null) return new Set()
  const held = performance.notes.filter(
    (n) => n.startTick <= tick && n.startTick + n.durationTicks > tick,
  )
  const keys = performance.notes
    .filter(
      (n) =>
        n.silent !== true &&
        n.startTick >= span.from &&
        n.startTick < tick &&
        n.startTick + n.durationTicks <= tick,
    )
    .map((n) => n.midi)
    .filter((key) => !held.some((n) => n.midi === key))
  return new Set(keys.toSorted((a, b) => a - b))
}
