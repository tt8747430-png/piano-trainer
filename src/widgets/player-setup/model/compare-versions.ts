import { readDraft, type PieceMusic } from '@/entities/piece'
import { draftChanges } from '@/features/edit-score'

const compared = new WeakMap<PieceMusic, { source: PieceMusic; bars: readonly number[] }>()

export function barsDiffering(
  source: PieceMusic | undefined,
  music: PieceMusic | undefined,
): readonly number[] | undefined {
  if (!source || !music) return undefined
  const known = compared.get(music)
  if (known?.source === source) return known.bars
  const bars = draftChanges(readDraft(source), readDraft(music)).bars
  compared.set(music, { source, bars })
  return bars
}
