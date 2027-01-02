import type { SongRange } from '@piano/ui/lib'
import type { KeyMark, KeyMarks } from '@piano/ui/music'
import {
  noteFingers,
  playedBy,
  type Performance,
  type PerformanceNote,
} from '@piano/music/arrangement'
import {
  keyboardRange,
  midi,
  PIANO,
  type Hand,
  type KeyRange,
  type Midi,
  type Tick,
} from '@piano/music'
import type { StaffId } from '@piano/music/notation'
import { noteStaff } from '@/entities/piece'
import { isAudible, pedalledIn, pedalSpanAt, type Audible } from '@/shared/lib/schedule'
import type { DiagramChord } from './chord-diagram'
import { withFingers } from './model/marks'

const heldAt = (notes: readonly PerformanceNote[], tick: Tick): PerformanceNote[] =>
  notes.filter(
    (n) => n.silent !== true && n.startTick <= tick && n.startTick + n.durationTicks > tick,
  )

export function learnersMusic(
  performance: Performance,
  mine: readonly StaffId[] | null,
): Performance {
  if (!mine) return performance
  const handOf = (note: PerformanceNote): Hand => {
    const hand = playedBy(note)
    if (hand !== 'staff') return hand
    const { staff = 0 } = note
    return performance.staves?.[staff]?.clef.startsWith('bass') ? 'lh' : 'rh'
  }
  return {
    ...performance,
    notes: performance.notes.map((note) =>
      mine.includes(noteStaff(note)) ? { ...note, hand: handOf(note) } : { ...note, silent: true },
    ),
  }
}

export function practiceMarks(
  performance: Performance,
  beatGroup: number,
  options: {
    readonly hands: Audible
    readonly received?: readonly Midi[]
    readonly held?: boolean
  },
): Map<Midi, KeyMark> {
  const marks = new Map<Midi, KeyMark>()
  const fingers = noteFingers(performance.notes)
  const group = performance.beatGroups[beatGroup]
  const struck = (group?.notes ?? [])
    .map((index) => performance.notes[index])
    .filter((n): n is PerformanceNote => n !== undefined)
  const held = options.held && group ? heldAt(performance.notes, group.tick) : []
  const inOrder = (notes: readonly PerformanceNote[]) =>
    notes
      .filter((n) => isAudible(n, options.hands))
      .sort((a, b) => Number(playedBy(b) === 'staff') - Number(playedBy(a) === 'staff'))
  for (const played of [...inOrder(held), ...inOrder(struck)]) {
    const number = fingers.get(played)
    const hand = playedBy(played)
    marks.set(played.midi, {
      tone: hand,
      ...(options.received?.includes(played.midi) ? { text: '✓' } : { note: played.spelled }),
      ...(number && hand !== 'staff' ? { finger: { hand, number } } : {}),
    })
  }
  return marks
}

export function diagramMarks(chord: DiagramChord): KeyMarks {
  const marks = new Map(
    chord.keys.flatMap((key, i) => {
      const spelled = chord.notes[i]
      if (!spelled) return []
      const mark: KeyMark = { tone: key === chord.ring ? 'lh' : 'rh', note: spelled }
      return [[key, mark] as const]
    }),
  )
  return withFingers(marks)
}

const AT_LEAST: KeyRange = { from: midi(48), to: midi(71) }

const keysRange = (keys: readonly Midi[]): KeyRange => keyboardRange(keys, AT_LEAST)

const playerRange = (performance: Performance): KeyRange =>
  keysRange(performance.notes.map((n) => n.midi))

const SPANS: Readonly<Record<Exclude<SongRange, 'song'>, KeyRange>> = {
  '61': { from: midi(36), to: midi(96) },
  '76': { from: midi(28), to: midi(103) },
  '88': PIANO,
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
  const held = heldAt(performance.notes, tick)
  const pedalled = pedalledIn(performance.notes)
  const keys = performance.notes
    .filter(
      (n) =>
        n.silent !== true &&
        pedalled(n) &&
        n.startTick >= span.from &&
        n.startTick < tick &&
        n.startTick + n.durationTicks <= tick,
    )
    .map((n) => n.midi)
    .filter((key) => !held.some((n) => n.midi === key))
  return new Set(keys.toSorted((a, b) => a - b))
}
