import { arrangePiece, ownChoice, type ChartPiece } from '@/entities/piece'
import { catalogPatterns } from '@/entities/pattern'
import type { HeardMusic } from './export-audio'
import { songMovements } from './song-movements'

export const heard = (chart: ChartPiece) => ({
  performance: arrangePiece(chart, { ...ownChoice(chart), tune: true }, catalogPatterns),
  tempo: chart.tempo,
})

export function heardSong(chart: ChartPiece, title: string): HeardMusic {
  const [first, ...rest] = songMovements(chart)
  return {
    ...heard(first?.chart ?? chart),
    title,
    followedBy: rest.map((movement) => heard(movement.chart)),
  }
}
