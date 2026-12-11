import { BUILT_IN_PATTERNS } from '@/entities/pattern'
import type { ChartPiece } from '@/entities/piece'
import { arrangePiece, ownChoice } from '@/features/playback'
import { writeDraft, type Draft } from '@/features/score-editor'
import type { Performance } from '@/shared/lib/arrangement'

export function arrangeDraft(
  draft: Draft,
  { unfold = false, again = false }: { readonly unfold?: boolean; readonly again?: boolean } = {},
): Performance {
  const piece: ChartPiece = { id: 'draft', kind: 'song', title: '', ...writeDraft(draft) }
  return arrangePiece(piece, { ...ownChoice(piece), tune: true }, BUILT_IN_PATTERNS, {
    unfold,
    again,
  })
}
