import { catalogPatterns } from '@/entities/pattern'
import { type ChartPiece, arrangePiece, ownChoice, writeDraft, type Draft } from '@/entities/piece'
import type { Performance } from '@piano/music/arrangement'
import { perDraft } from './per-draft'

interface Unfolding {
  readonly unfold?: boolean
  readonly again?: boolean
}

const arranged = ({ unfold = false, again = false }: Unfolding) =>
  perDraft((draft): Performance => {
    const piece: ChartPiece = { id: 'draft', kind: 'song', title: '', ...writeDraft(draft) }
    return arrangePiece(piece, { ...ownChoice(piece), tune: true }, catalogPatterns, {
      unfold,
      again,
    })
  })

const asWritten = arranged({})
const unfolded = arranged({ unfold: true })
const unfoldedAgain = arranged({ unfold: true, again: true })

export function arrangeDraft(
  draft: Draft,
  { unfold = false, again = false }: Unfolding = {},
): Performance {
  if (!unfold) return asWritten(draft)
  return again ? unfoldedAgain(draft) : unfolded(draft)
}
