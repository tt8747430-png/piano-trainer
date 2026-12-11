import {
  accompanimentOptions,
  type PatternBook,
  type Accompaniment,
  type PatternFit,
  type PatternId,
} from '@/entities/pattern'
import { fourToALine, wholeBar } from '@/entities/piece'
import { arrange, type Chart, type Performance } from '@/shared/lib/arrangement'
import {
  scaleChordAt,
  scaleKey,
  type ScaleKind,
  type SpelledNote,
  SIZE_NOTES,
  type ChordSize,
} from '@/shared/lib/music'

export const WALK = {
  tempo: 72,
  pattern: 'block',
  chordSize: 'triads',
  fit: { methodCodes: false, tune: false, key: true, simpleTime: true },
} as const satisfies {
  readonly tempo: number
  readonly pattern: PatternId
  readonly chordSize: ChordSize
  readonly fit: PatternFit
}

const WALK_DEGREES = [0, 1, 2, 3, 4, 5, 6, 0, 6, 5, 4, 3, 2, 1, 0]

export interface WalkChoice extends Accompaniment {
  readonly root: SpelledNote
  readonly kind: ScaleKind
  readonly chordSize: ChordSize
}

export function walkChart(root: SpelledNote, kind: ScaleKind, chordSize: ChordSize): Chart {
  const bars = WALK_DEGREES.map((degree) =>
    wholeBar(scaleChordAt(root, kind, degree, SIZE_NOTES[chordSize])),
  )
  return { key: scaleKey(root, kind), meter: '4/4', sections: [{ lines: fourToALine(bars) }] }
}

export function arrangeWalk(choice: WalkChoice, book: PatternBook): Performance {
  const chart = walkChart(choice.root, choice.kind, choice.chordSize)
  return arrange(chart, { tonic: chart.key.tonic, ...accompanimentOptions(book, choice) })
}
