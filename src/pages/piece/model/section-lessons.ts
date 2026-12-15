import type { PieceId } from '@/entities/piece'
import {
  barsLessonKey,
  chordLessonKey,
  type ChordLessonKey,
  type LessonKey,
} from '@/entities/progress'
import type { BarRange } from '@/features/playback'
import type { PerformedChord, Performance } from '@/shared/lib/arrangement'

interface Looped {
  readonly bars: BarRange
  readonly key: LessonKey
}
export interface ChordLesson {
  readonly kind: 'chord'
  readonly symbol: string
  readonly chord: number
  readonly key: ChordLessonKey
}
export interface SequenceLesson extends Looped {
  readonly kind: 'sequence'
  readonly symbols: readonly string[]
}
export interface ChangeLesson extends Looped {
  readonly kind: 'change'
  readonly from: string
  readonly to: string
}
export interface PatternLesson extends Looped {
  readonly kind: 'pattern'
  readonly pattern: string
  readonly symbol: string
}
type SongLesson = ChordLesson | SequenceLesson | ChangeLesson | PatternLesson

export interface SectionLessons {
  readonly bars: BarRange
  readonly chords: readonly ChordLesson[]
  readonly rounds: number
  readonly sequences: readonly SequenceLesson[]
  readonly changes: readonly ChangeLesson[]
  readonly patterns: readonly PatternLesson[]
}

interface RunChord {
  readonly symbol: string
  readonly first: number
  readonly last: number
}

export function sectionBarsPlayed(performance: Performance, section: number): BarRange | null {
  const first = performance.bars.findIndex((bar) => bar.section === section)
  if (first < 0) return null
  let last = first
  while (performance.bars[last + 1]?.section === section) last++
  return { first, last }
}

function chordRun(performance: Performance, bars: BarRange): RunChord[] {
  const run: RunChord[] = []
  for (const chord of performance.chords) {
    if (chord.bar < bars.first || chord.bar > bars.last) continue
    const before = run.at(-1)
    if (before?.symbol === chord.symbol) run[run.length - 1] = { ...before, last: chord.bar }
    else run.push({ symbol: chord.symbol, first: chord.bar, last: chord.bar })
  }
  return run
}

const barsOf = ({ first, last }: BarRange): number[] =>
  Array.from({ length: last - first + 1 }, (_, i) => first + i)

function barShape(performance: Performance, played: number): string {
  const bar = performance.bars[played]
  if (!bar) return ''
  const chords = bar.chords.flatMap((index) => performance.chords[index] ?? [])
  return [
    bar.beats,
    ...chords.map(
      (chord) => `${chord.symbol}@${chord.startTick - bar.startTick}+${chord.durationTicks}`,
    ),
  ].join(' ')
}

function roundsOf(
  performance: Performance,
  bars: BarRange,
  run: readonly RunChord[],
): { readonly rounds: number; readonly bars: BarRange } | null {
  const shapes = barsOf(bars).map((bar) => barShape(performance, bar))
  for (let size = 1; size <= shapes.length / 2; size++) {
    if (shapes.length % size !== 0) continue
    if (!shapes.every((shape, i) => shape === shapes[i % size])) continue
    const round = { first: bars.first, last: bars.first + size - 1 }
    if (chordRun(performance, round).length > 1)
      return { rounds: shapes.length / size, bars: round }
  }
  for (let size = 2; size <= run.length / 2; size++) {
    if (run.length % size !== 0) continue
    if (!run.every((chord, i) => chord.symbol === run[i % size]?.symbol)) continue
    const [first, last] = [run[0], run[size - 1]]
    if (first && last)
      return { rounds: run.length / size, bars: { first: first.first, last: last.last } }
  }
  return null
}

function linesOf(performance: Performance, bars: BarRange): BarRange[] {
  const lines = new Map<number, BarRange>()
  const ended = new Set<number>()
  for (const played of barsOf(bars)) {
    const line = performance.bars[played]?.line ?? 0
    const sofar = lines.get(line)
    if (!sofar) lines.set(line, { first: played, last: played })
    else if (!ended.has(line) && sofar.last === played - 1)
      lines.set(line, { ...sofar, last: played })
    else ended.add(line)
  }
  return [...lines.values()]
}

const symbolsOf = (run: readonly RunChord[]) => run.map((chord) => chord.symbol)

function sequencesOf(
  performance: Performance,
  pieceId: PieceId,
  bars: BarRange,
  round: BarRange | null,
): SequenceLesson[] {
  const lines = round ? [round] : linesOf(performance, bars)
  const seen = new Set<string>()
  return lines.flatMap((line) => {
    const symbols = symbolsOf(chordRun(performance, line))
    const run = symbols.join(' ')
    if (symbols.length === 0 || seen.has(run)) return []
    seen.add(run)
    return [{ kind: 'sequence', symbols, bars: line, key: barsLessonKey(pieceId, line) }]
  })
}

function changesOf(pieceId: PieceId, run: readonly RunChord[]): ChangeLesson[] {
  const seen = new Set<string>()
  return run.slice(1).flatMap((to, i) => {
    const from = run[i]
    const change = `${from?.symbol} ${to.symbol}`
    if (!from || seen.has(change)) return []
    seen.add(change)
    const bars = { first: from.last, last: to.first }
    return [
      { kind: 'change', from: from.symbol, to: to.symbol, bars, key: barsLessonKey(pieceId, bars) },
    ]
  })
}

function patternsOf(performance: Performance, pieceId: PieceId, bars: BarRange): PatternLesson[] {
  const within = performance.chords.filter(({ bar }) => bar >= bars.first && bar <= bars.last)
  const opening = within[0]?.symbol
  const alone = (bar: number) => performance.bars[bar]?.chords.length === 1
  const played = new Map<string, PerformedChord[]>()
  for (const chord of within) {
    if (chord.pattern === undefined) continue
    played.set(chord.pattern, [...(played.get(chord.pattern) ?? []), chord])
  }
  return [...played].flatMap(([pattern, chords]) => {
    const chord =
      chords.find((each) => each.symbol === opening && alone(each.bar)) ??
      chords.find((each) => alone(each.bar)) ??
      chords[0]
    if (!chord) return []
    const looped = { first: chord.bar, last: chord.bar }
    return [
      {
        kind: 'pattern',
        pattern,
        symbol: chord.symbol,
        bars: looped,
        key: barsLessonKey(pieceId, looped),
      },
    ]
  })
}

function chordsOf(performance: Performance, pieceId: PieceId, bars: BarRange): ChordLesson[] {
  const firsts = new Map<string, number>()
  performance.chords.forEach(({ symbol, bar }, chord) => {
    if (bar >= bars.first && bar <= bars.last && !firsts.has(symbol)) firsts.set(symbol, chord)
  })
  return [...firsts].map(([symbol, chord]) => ({
    kind: 'chord',
    symbol,
    chord,
    key: chordLessonKey(pieceId, symbol),
  }))
}

export function sectionLessons(
  performance: Performance,
  pieceId: PieceId,
  section: number,
): SectionLessons | null {
  const bars = sectionBarsPlayed(performance, section)
  if (!bars) return null
  const run = chordRun(performance, bars)
  const round = roundsOf(performance, bars, run)
  return {
    bars,
    chords: chordsOf(performance, pieceId, bars),
    rounds: round?.rounds ?? 1,
    sequences: sequencesOf(performance, pieceId, bars, round?.bars ?? null),
    changes: changesOf(pieceId, run),
    patterns: patternsOf(performance, pieceId, bars),
  }
}

export const lessonsOf = (lessons: SectionLessons): readonly SongLesson[] => [
  ...lessons.chords,
  ...lessons.sequences,
  ...lessons.changes,
  ...lessons.patterns,
]

export const lessonKeys = (lessons: SectionLessons): readonly LessonKey[] => [
  ...new Set(lessonsOf(lessons).map((lesson) => lesson.key)),
]
