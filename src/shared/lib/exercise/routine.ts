import type { Performance } from '@/shared/lib/arrangement'
import type { Hand, NoteMarks, PlacedSpan, ScaleKind, SpelledNote } from '@/shared/lib/music'
import type { Played } from './line'
import { inEighths } from './line'
import type { LineNote } from './performance'
import { overTonic, scaleRunHands } from './scales'
import { BAR } from './time'

const ROUTINE_PARTS = ['rh', 'lh', 'together', 'staccato', 'dynamics'] as const
type RoutinePart = (typeof ROUTINE_PARTS)[number]

const OCTAVES = 2

const HANDS: Readonly<Record<RoutinePart, readonly Hand[]>> = {
  rh: ['rh'],
  lh: ['lh'],
  together: ['rh', 'lh'],
  staccato: ['rh', 'lh'],
  dynamics: ['rh', 'lh'],
}

const STACCATO: NoteMarks = { articulations: ['staccato'] }

function marksOf(part: RoutinePart, hand: Hand, at: number, top: number, last: number) {
  if (part === 'staccato') return STACCATO
  if (part !== 'dynamics' || hand !== 'rh') return undefined
  if (at === 0) return { dynamic: 'p' } satisfies NoteMarks
  if (at === top) return { dynamic: 'f' } satisfies NoteMarks
  if (at === last) return { dynamic: 'p' } satisfies NoteMarks
  return undefined
}

function swells(written: readonly LineNote[]): PlacedSpan[] {
  const ticks = written.filter((n) => n.hand === 'rh').map((n) => n.startTick)
  const first = ticks[0]
  const top = ticks[(ticks.length - 1) / 2]
  const last = ticks.at(-1)
  if (first === undefined || top === undefined || last === undefined) return []
  return [
    { kind: 'hairpin', form: 'cresc', from: first, to: top, hand: 'rh' },
    { kind: 'hairpin', form: 'dim', from: top, to: last, hand: 'rh' },
  ]
}

export function scaleRoutine(choice: {
  readonly root: SpelledNote
  readonly kind: ScaleKind
}): Performance {
  const run = { ...choice, octaves: OCTAVES, start: 0, fingering: 'scale' as const }
  const hands = scaleRunHands(run)
  const notes: LineNote[] = []
  const spans: PlacedSpan[] = []
  let from = 0
  for (const part of ROUTINE_PARTS) {
    const played: Partial<Record<Hand, Played[]>> = {}
    for (const hand of HANDS[part]) {
      const keys = hands[hand]
      const top = (keys.length - 1) / 2
      played[hand] = keys.map((key, at) => {
        const marks = marksOf(part, hand, at, top, keys.length - 1)
        return marks ? { ...key, marks } : key
      })
    }
    const written = inEighths(played, from)
    notes.push(...written)
    if (part === 'dynamics') spans.push(...swells(written))
    from = Math.max(...written.map((n) => n.startTick + n.durationTicks))
    from = Math.ceil(from / BAR) * BAR
  }
  return { ...overTonic(run, notes), spans }
}
