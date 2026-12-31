import { flowCasts, focusFlow, readDraft, type FlowId, type PieceMusic } from '@/entities/piece'
import { draftChanges } from '@/features/edit-score'

interface Compared {
  readonly source: PieceMusic
  readonly movement: FlowId
  readonly bars: readonly number[]
}

const compared = new WeakMap<PieceMusic, Compared>()

const hasMovement = (music: PieceMusic, movement: FlowId): boolean =>
  flowCasts(music).some((cast) => cast.id === movement)

export function barsDiffering(
  source: PieceMusic | undefined,
  music: PieceMusic | undefined,
  movement: FlowId,
): readonly number[] | undefined {
  if (!source || !music) return undefined
  if (!hasMovement(source, movement) || !hasMovement(music, movement)) return undefined
  const known = compared.get(music)
  if (known?.source === source && known.movement === movement) return known.bars
  const { bars } = draftChanges(
    readDraft(focusFlow(source, movement)),
    readDraft(focusFlow(music, movement)),
  )
  compared.set(music, { source, movement, bars })
  return bars
}
