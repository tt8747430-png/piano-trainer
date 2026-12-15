import { chartOf } from './chart'
import { writeBar } from './write-chart'
import type { ChartPiece, DegreePiece, Section } from './types'

const charts = new WeakMap<DegreePiece, ChartPiece>()

export function asChartPiece(piece: DegreePiece): ChartPiece {
  const known = charts.get(piece)
  if (known) return known
  const { progression, chordSize: _size, ...common } = piece
  const headings: readonly Omit<Section, 'lines'>[] =
    typeof progression === 'string'
      ? [{ kind: 'verse' }]
      : progression.map(({ lines: _lines, ...heading }) => heading)
  const chart = chartOf(piece)
  const written: ChartPiece = {
    ...common,
    sections: chart.sections.map((section, s) => ({
      ...(headings[s] ?? { kind: 'verse' }),
      lines: section.lines.map((line) => line.map((bar) => writeBar(bar, piece.meter)).join(' ')),
    })),
  }
  charts.set(piece, written)
  return written
}
