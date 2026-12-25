import {
  flowCasts,
  focusFlow,
  musicOf,
  originalWith,
  type ChartPiece,
  type PieceMusic,
} from '@/entities/piece'

interface MovementMusic {
  readonly title?: string
  readonly music: PieceMusic
}

export const movementMusic = (music: PieceMusic): readonly MovementMusic[] =>
  flowCasts(music).map(({ id, title }) => ({
    ...(title ? { title } : {}),
    music: focusFlow(music, id),
  }))

export interface SongMovement {
  readonly title?: string
  readonly chart: ChartPiece
}

export const songMovements = (chart: ChartPiece): readonly SongMovement[] =>
  movementMusic(musicOf(chart)).map(({ title, music }) => ({
    ...(title ? { title } : {}),
    chart: originalWith(chart, music),
  }))
