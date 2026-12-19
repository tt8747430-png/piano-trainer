import { inForce } from '@/shared/lib/arrangement'
import { chartOf } from './chart'
import { sectionMarks, sectionToken, type SectionMark } from './section-mark'
import { writeBar } from './write-chart'
import type { ChartPiece, DegreePiece } from './types'

const charts = new WeakMap<DegreePiece, ChartPiece>()

export function asChartPiece(piece: DegreePiece): ChartPiece {
  const known = charts.get(piece)
  if (known) return known
  const { progression, chordSize: _size, ...common } = piece
  const marks: readonly SectionMark[] =
    typeof progression === 'string' ? [{ kind: 'verse' }] : sectionMarks(progression)
  const chart = chartOf(piece)
  const forces = inForce(chart)
  let at = 0
  const written: ChartPiece = {
    ...common,
    lines: chart.sections.flatMap((section, s) =>
      section.systems.map((system, l) => {
        const bars = system
          .map((bar) => writeBar(bar, forces[at++]?.meter ?? piece.meter))
          .join(' ')
        return l === 0 ? `${sectionToken(marks[s] ?? { kind: 'verse' })} ${bars}` : bars
      }),
    ),
  }
  charts.set(piece, written)
  return written
}
