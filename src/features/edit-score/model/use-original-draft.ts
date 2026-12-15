import { useMemo } from 'react'
import {
  originalPiece,
  originalWith,
  pieceRecordBody,
  pieceRecordMeta,
  type ChartPiece,
  type PieceMusic,
} from '@/entities/piece'
import { useContentDraft, type DraftSpec } from './use-content-draft'

export function useOriginalDraft(piece: ChartPiece) {
  const spec = useMemo<DraftSpec<ChartPiece>>(
    () => ({
      kind: 'piece',
      id: piece.id,
      read: (body) => originalPiece(piece, body),
      write: (original) => ({ body: pieceRecordBody(original), meta: pieceRecordMeta(original) }),
      fallback: piece,
    }),
    [piece],
  )
  return useContentDraft(spec)
}

export const draftWithMusic = (draft: ChartPiece, music: PieceMusic): ChartPiece =>
  originalWith(draft, music)
