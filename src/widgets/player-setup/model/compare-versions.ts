import { readDraft, type PieceMusic } from '@/entities/piece'
import { draftChanges } from '@/features/edit-score'

const compared = new WeakMap<PieceMusic, { source: PieceMusic; bars: number }>()

export function barsDiffering(
  source: PieceMusic | undefined,
  music: PieceMusic | undefined,
): number | undefined {
  if (!source || !music) return undefined
  const known = compared.get(music)
  if (known?.source === source) return known.bars
  const bars = draftChanges(readDraft(source), readDraft(music)).bars.length
  compared.set(music, { source, bars })
  return bars
}
