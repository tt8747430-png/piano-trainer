import type { Recording } from '@/shared/lib/schedule'
import type { Piece } from './types'

export const FIRST_RECORDING = 'r1'

export const playedRecording = (
  piece: Pick<Piece, 'recordings' | 'defaultRecording'>,
): Recording | undefined =>
  piece.recordings?.find((each) => each.id === piece.defaultRecording) ?? piece.recordings?.[0]
