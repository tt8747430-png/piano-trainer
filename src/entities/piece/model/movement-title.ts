import { flowOf } from './flows'
import type { PieceMusic } from './music'
import type { ScoreHeader } from './score-header'
import { layoutOf, type LayoutRef } from './song-layouts'

type InMovement = Parameters<typeof layoutOf>[0] & Pick<PieceMusic, 'flow'>

export interface SheetHeader extends ScoreHeader {
  readonly movement?: string
}

export const movementTitle = (music: InMovement, ref?: LayoutRef): string | undefined =>
  layoutOf(music, ref).format?.flowHeading === false ? undefined : flowOf(music).title

export function sheetHeader(
  music: InMovement,
  header: ScoreHeader | undefined,
): SheetHeader | undefined {
  const movement = movementTitle(music)
  return movement === undefined ? header : { ...header, movement }
}
