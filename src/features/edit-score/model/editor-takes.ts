import type { PieceId } from '@/entities/piece'
import type { HandSplit, QuantiseChoice, Take, TakeId } from '@/entities/take'
import type { Duration } from '@piano/music/notation'
import type { RecorderProgressSource, RecorderStage } from '../use-recorder'
import type { TakeInto } from './take-edits'

export interface WriteChoice {
  readonly into: TakeInto
  readonly split: HandSplit
  readonly grid: Duration
  readonly notate: QuantiseChoice
  readonly overdub: boolean
}

export interface WrittenBars {
  readonly first: number
  readonly last: number
}

export type TakesPage =
  | { readonly kind: 'takes'; readonly nothingPlayed: boolean }
  | { readonly kind: 'write'; readonly id: TakeId }

export const TAKES_PAGE: TakesPage = { kind: 'takes', nothingPlayed: false }

export interface EditorTakes {
  readonly pieceId: PieceId
  readonly stage: RecorderStage
  readonly progress: RecorderProgressSource
  readonly elapsed: () => number
  readonly fromBar: number
  readonly open: boolean
  readonly page: TakesPage
  readonly show: (page: TakesPage | null) => void
  readonly leave: () => void
  readonly asked: boolean
  readonly answered: () => void
  readonly record: () => void
  readonly recall: () => void
  readonly stop: () => void
  readonly write: (take: Take, choice: WriteChoice) => WrittenBars | null
  readonly download: (take: Take) => void
  readonly remove: (id: TakeId) => () => void
}
