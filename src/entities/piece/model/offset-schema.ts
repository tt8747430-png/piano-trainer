import * as v from 'valibot'
import { isRecord } from '@/shared/lib'
import type { Offset, PartOffsets } from '@/shared/lib/music'
import { ITEM_REF, MOVE_REACH, MOVE_STEP, PART, type Moves } from '@/shared/lib/notation'

const reach = v.pipe(
  v.number(),
  v.multipleOf(MOVE_STEP),
  v.minValue(-MOVE_REACH),
  v.maxValue(MOVE_REACH),
)

export const offsetSchema = v.strictObject({ x: reach, y: reach })

export const partOffsetsSchema = v.record(v.pipe(v.string(), v.regex(PART)), offsetSchema)

export const movesSchema = v.record(v.pipe(v.string(), v.regex(ITEM_REF)), partOffsetsSchema)

const fits = (by: unknown): by is number =>
  typeof by === 'number' && by % MOVE_STEP === 0 && Math.abs(by) <= MOVE_REACH

const savedOffset = (saved: unknown): Offset | undefined =>
  isRecord(saved) && fits(saved.x) && fits(saved.y) ? { x: saved.x, y: saved.y } : undefined

export function savedPartOffsets(saved: unknown): PartOffsets | undefined {
  if (!isRecord(saved)) return undefined
  const kept = Object.entries(saved).flatMap(([part, value]) => {
    const offset = savedOffset(value)
    return PART.test(part) && offset ? [[part, offset] as const] : []
  })
  return kept.length > 0 ? Object.fromEntries(kept) : undefined
}

export function savedMoves(saved: unknown): Moves | undefined {
  if (!isRecord(saved)) return undefined
  const kept = Object.entries(saved).flatMap(([ref, value]) => {
    const parts = savedPartOffsets(value)
    return ITEM_REF.test(ref) && parts ? [[ref, parts] as const] : []
  })
  return kept.length > 0 ? Object.fromEntries(kept) : undefined
}
