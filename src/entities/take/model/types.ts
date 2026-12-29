import type { PieceId } from '@/entities/piece/@x/take'
import type { Meter, Midi } from '@piano/music'
import type { StaffId } from '@piano/music/notation'
import type { PedalKind } from '@/shared/lib/schedule'

export type TakeId = `take-${number}`

const TAKE_ID = /^take-[1-9]\d*$/

export const isTakeId = (value: unknown): value is TakeId =>
  typeof value === 'string' && TAKE_ID.test(value)

export const takeId = (number: number): TakeId => `take-${number}`

export const takeNumber = (id: TakeId): number => Number(id.slice('take-'.length))

export interface TakeNote {
  readonly midi: Midi
  readonly at: number
  readonly held: number
  readonly velocity: number
}

export interface PedalPress {
  readonly pedal: PedalKind
  readonly down: number
  readonly up: number
}

export interface Played {
  readonly notes: readonly TakeNote[]
  readonly pedals: readonly PedalPress[]
  readonly length: number
  readonly bars: readonly number[]
}

export interface Take extends Played {
  readonly id: TakeId
  readonly pieceId: PieceId
  readonly name?: string
  readonly made: number
  readonly tempo: number
  readonly meter: Meter
  readonly fromBar: number
  readonly written?: readonly number[]
  readonly staves?: readonly StaffId[]
}

export const TAKE_NAME_MAX = 40

export const LONGEST_TAKE_MS = 10 * 60 * 1000

export const NOTES_ROOM = 60_000
