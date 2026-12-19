import type { PatternId } from '@/entities/pattern/@x/piece'
import type { ChartBar } from '@/shared/lib/arrangement'
import {
  noteName,
  numeralReadings,
  opensOnPickup,
  playOrder,
  qualitySuffix,
  sameKey,
  type BarMarks,
  type Chord,
  type ChordKind,
  type Key,
  type Numeral,
  type SpelledNote,
} from '@/shared/lib/music'
import { chartOf, chordsOf, patternsOfPiece } from './chart'
import type { Piece } from './types'

interface ChordStretch {
  readonly key: Key
  readonly chords: readonly Chord[]
  readonly bars: readonly number[]
  readonly readings: readonly (readonly Numeral[])[]
}

export interface PieceFacts {
  readonly chords: readonly { readonly root: SpelledNote; readonly quality: ChordKind }[]
  readonly patterns: readonly PatternId[]
  readonly stretches: readonly ChordStretch[]
  readonly order: readonly number[]
  readonly pickup: boolean
  readonly bars: readonly BarMarks[]
}

function chordsOnce(chords: readonly Chord[]): PieceFacts['chords'] {
  const seen = new Map<string, { root: SpelledNote; quality: ChordKind }>()
  for (const { root, quality } of chords) {
    const name = noteName(root) + qualitySuffix(quality)
    if (!seen.has(name)) seen.set(name, { root, quality })
  }
  return [...seen.values()]
}

function stretchesOf(sections: ReturnType<typeof chartOf>['sections'], key: Key) {
  const stretches: ChordStretch[] = []
  const all: ChartBar[] = []
  let open: { key: Key; chords: Chord[]; bars: number[] } | null = null
  const close = () => {
    if (open && open.chords.length > 0)
      stretches.push({
        key: open.key,
        chords: open.chords,
        bars: open.bars,
        readings: numeralReadings(open.chords, open.key),
      })
    open = null
  }
  let inKey = key
  for (const section of sections) {
    for (const bar of section.systems.flat()) {
      if (bar.keyChange) inKey = bar.keyChange
      if (open && !sameKey(open.key, inKey)) close()
      const at = all.length
      all.push(bar)
      if (bar.chords.length === 0) {
        close()
        continue
      }
      open ??= { key: inKey, chords: [], bars: [] }
      for (const chord of bar.chords) {
        open.chords.push(chord)
        open.bars.push(at)
      }
    }
  }
  close()
  return { stretches, order: playOrder(all) }
}

const known = new WeakMap<Piece, PieceFacts>()

export function factsOf(piece: Piece): PieceFacts {
  const found = known.get(piece)
  if (found) return found
  const chart = chartOf(piece)
  const bars = chart.sections.flatMap((section) => section.systems.flat())
  const facts: PieceFacts = {
    bars,
    chords: chordsOnce(chordsOf(chart)),
    patterns: [...patternsOfPiece(piece)],
    ...stretchesOf(chart.sections, chart.key),
    pickup: opensOnPickup(bars, bars[0]?.meterChange?.meter ?? chart.meter),
  }
  known.set(piece, facts)
  return facts
}
