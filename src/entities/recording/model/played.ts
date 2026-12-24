import { playedRecording, type Piece } from '@/entities/piece/@x/recording'
import type { Recording } from '@/shared/lib/schedule'
import type { SongRecordings } from './types'

type Recorded = Pick<Piece, 'recordings' | 'defaultRecording'>

export const allRecordings = (piece: Recorded, song: SongRecordings): readonly Recording[] => [
  ...(piece.recordings ?? []),
  ...song.added,
]

export const playedOf = (piece: Recorded, song: SongRecordings): Recording | undefined =>
  allRecordings(piece, song).find(({ id }) => id === song.chosen) ??
  playedRecording(piece) ??
  song.added[0]
